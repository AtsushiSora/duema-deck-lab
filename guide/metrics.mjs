// Offline report from aggregate counts only. Never ingest browser logs or order details.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {origin,paths} from './layout.mjs';
import {cardPath} from './assets/shared.js';
import {metaDecks,metaPath} from './meta.mjs';
import {setPath} from './set-index.mjs';
import products from './set-catalog.json' with {type:'json'};

const count=n=>n===null||(Number.isSafeInteger(n)&&n>=0);
const display=(n,unit='')=>n===null?'未集計':n+unit;
const descending=(a,b)=> (b??-1)-(a??-1);
export function guidePaths(map){
  // The combined deployment serves the game at / and the guide at /guide/.
  const paths=new Set();
  for(const [,url] of map.matchAll(/<loc>([^<]+)<\/loc>/g)){
    if(!url.startsWith(origin+'/'))continue;
    const path=url.slice(origin.length);
    if(!/^\/(?!\/)[^?#\s]*$/.test(path)||!path.endsWith('/'))continue;
    paths.add(path==='/'?'/guide/':path);
  }
  return paths;
}
// Search visibility and article traffic have different coverage. Expand only
// from public catalogues. A URL or a display name supplied by a visitor is never a source.
export function reportPages(map,cards){
  const known=new Map([...guidePaths(map)].map(path=>[path,'']));
  for(const {id,name} of cards){
    if(!/^[a-z0-9_+$-]+$/i.test(id)||!name)throw Error('カード一覧の収録番号と名前を確認してください');
    known.set(cardPath(id),name);
  }
  for(const [slug,[,number,name]] of Object.entries(products))known.set(setPath(slug),number+' '+name);
  for(const [slug,deck] of Object.entries(metaDecks))known.set(metaPath(slug),deck.name);
  known.set(paths[15],products.dm24sd2[2]);
  return known;
}
export function builtPages(){
  const map=readFileSync(new URL('public/sitemap.xml',import.meta.url),'utf8');
  return reportPages(map,JSON.parse(readFileSync(new URL('public/cards.json',import.meta.url),'utf8')));
}
function pageLabel(path,known){
  const name=known?.get?.(path);
  return name?name.replace(/[\r\n|]/g,' ')+'（'+path+'）':path;
}
const ratio=(n,d,unit)=>n===null||d===null?'未集計':d?(n/d*100).toFixed(2)+unit:'—';
const scopeName=scope=>({account:'アカウント全体',decklab:'計測ID decklab',site:'サイト全体'})[scope??'site'];
// Use the explicit whole-guide count, never a top-pages CSV or requests to the game.
function progress(guideViews,rakuten,periods){
  const {clicks,orders,confirmedYen,scope='site'}=rakuten;
  const {views:v,rakuten:r}=periods;
  const aligned=v&&r&&v.from===r.from&&v.to===r.to;
  const lines=['## 紹介サイトの月間目標と実績','閲覧数　'+display(guideViews,' PV')+' ／ 3,000 PV'];
  if(scope==='account')return [...lines,'楽天の集計範囲を確認してください。サイト別の売上は未集計です。',''];
  const target=(n,goal,unit)=>display(n,unit)+' ／ '+goal+unit;
  lines.push(scopeName(scope)+'　楽天クリック '+target(clicks,150,'件')+'、注文 '+target(orders,5,'件')+'、確定報酬 '+target(confirmedYen,'1,000','円'),
    '楽天クリック数 ÷ 紹介サイトPV　'+(aligned?ratio(clicks,guideViews,'%'):'比較不可（期間未確認または不一致）')+
    '　注文数 ÷ 楽天クリック数　'+ratio(orders,clicks,'%'),
    '延べ回数の比率です。ユーザーごとの購入率は算出していません。');
  if(scope==='decklab')lines.push('計測ID付きリンクの集計です。未切替のリンクや通常検索からの注文は含みません。');
  return [...lines,''];
}
const sections=new Set([...Object.values(paths),'/cards/events/','/cards/sets/','/cards/ranking/']);
const cardDetail=p=>/^\/cards\/[^/]+\/$/.test(p)&&!sections.has(p);
const deckDetail=p=>/^\/decks\/(meta\/[^/]+|dm[\da-z]+-[\da-z-]+)\/$/i.test(p);
export function reviewQueue(pages){
  return pages.filter(p=>cardDetail(p.path)&&p.clicks!=null&&p.impressions>p.clicks)
    .toSorted((a,b)=>(b.impressions-b.clicks)-(a.impressions-a.clicks)||a.path.localeCompare(b.path)).slice(0,10);
}
const setDetail=p=>p===paths[21]||/^\/cards\/sets\/[^/]+\/$/.test(p);
export function leaders(pages,known){
  const groups=[['カード',cardDetail],['デッキ',deckDetail]];
  if(pages.some(p=>setDetail(p.path)))groups.push(['商品特集',setDetail]);
  return groups.flatMap(([title,match])=>[['views','閲覧数'],['clicks','検索クリック数']].map(([key,label])=>{
    const measured=pages.filter(p=>match(p.path)&&p[key]!=null);
    const sorted=measured.filter(p=>p[key]>0).sort((a,b)=>b[key]-a[key]||a.path.localeCompare(b.path));
    const empty=measured.length?'該当データなし（取得した全ページが0件）':'該当データなし（未集計）';
    return title+'の'+label+'上位（取得済み '+measured.length+'ページ）　'+(sorted.length?
      sorted.slice(0,5).map(p=>pageLabel(p.path,known)+' '+p[key]+'件').join('、'):empty);
  }));
}
export function compareMonths(current,previous,known){
  report(current,known);report(previous,known);
  const from=new Date(current.month+'-01T00:00Z');
  from.setUTCMonth(from.getUTCMonth()-1);
  if(from.toISOString().slice(0,7)!==previous.month)throw Error('連続した2か月を指定してください');
  if(current.asOf||previous.asOf)throw Error('集計途中の月は比較できません');
  if((current.rakuten.scope??'site')!==(previous.rakuten.scope??'site'))throw Error('楽天の集計範囲が違います');
  const matching=(oldRows,newRows,key)=>{
    const before=new Map(oldRows.map(p=>[p[key],p]));
    return newRows.filter(p=>before.has(p[key])).map(p=>[before.get(p[key]),p]);
  };
  const pairs=matching(previous.pages,current.pages,'path');
  const items=matching(previous.rakuten.products??[],current.rakuten.products??[],'id');
  const scope=scopeName(current.rakuten.scope);
  const diff=(a,b,u)=>a===null||b===null?'未集計':a+u+' → '+b+u+'（'+(b>a?'+':'')+(b-a)+u+'）';
  const pageChange=(field,label)=>{
    const rows=pairs.filter(pair=>pair.every(p=>p[field]!=null));
    const value=i=>rows.length?rows.reduce((s,r)=>s+r[i][field],0):null;
    return label+'（両月の取得済み '+rows.length+'ページ）　'+diff(value(0),value(1),'件');
  };
  // Compare the same pages in both months, weighting by actual impressions.
  // A measured zero contributes to totals. A missing field excludes the pair.
  const searchRatio=()=>{
    const rows=pairs.filter(pair=>pair.every(p=>p.impressions!=null&&p.clicks!=null));
    const label='検索CTR（両月とも表示・クリック取得済み '+rows.length+'ページ）　';
    if(!rows.length)return label+'未集計';
    const rates=[0,1].map(i=>{
      const total=key=>rows.reduce((sum,r)=>sum+r[i][key],0);
      const impressions=total('impressions');
      return impressions?total('clicks')/impressions*100:null;
    });
    const change=rates.includes(null)?null:Number((rates[1]-rates[0]).toFixed(2));
    const delta=change===null?'比較不可':(change>0?'+':'')+change.toFixed(2)+'ポイント';
    return label+rates.map(rate=>rate===null?'表示0件':rate.toFixed(2)+'%').join(' → ')+'（'+delta+'）';
  };
  const movements=(field,label,data=pairs,kind='ページ',unit='件')=>{
    const measured=data.filter(([a,b])=>a[field]!=null&&b[field]!=null);
    if(!measured.length)return [label+'の増減　比較できる'+kind+'なし'];
    const changes=measured.map(([a,b])=>({name:kind==='商品'?b.id:pageLabel(b.path,known),delta:b[field]-a[field],text:diff(a[field],b[field],unit)}));
    return [1,-1].map(direction=>{
      const rows=changes.filter(r=>direction*r.delta>0)
        .sort((a,b)=>direction*(b.delta-a.delta)||a.name.localeCompare(b.name)).slice(0,5);
      return label+(direction>0?'が増えた':'が減った')+kind+'　'+
        (rows.map(r=>r.name+' '+r.text).join('、')||'該当なし');
    });
  };
  return ['## '+previous.month+' → '+current.month+' の比較',
    pageChange('views','閲覧'),pageChange('impressions','検索表示'),pageChange('clicks','検索クリック'),searchRatio(),
    ...movements('views','閲覧数'),...movements('clicks','検索クリック数'),
    ...[['clicks','クリック','件'],['orders','注文','件'],['confirmedYen','確定報酬','円']].map(([key,label,u])=>
      '楽天（'+scope+'）'+label+'　'+diff(previous.rakuten[key],current.rakuten[key],u)),
    ...movements('clicks','楽天（'+scope+'）のクリック数',items,'商品'),
    ...movements('orders','楽天（'+scope+'）の注文数',items,'商品'),
    ...movements('confirmedYen','楽天（'+scope+'）の確定報酬',items,'商品','円')
  ].join('\n');
}
export function report({month,pages,guideViews=null,rakuten,searchConsole,cloudflare,asOf,periods={}},known){
  if(typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!Array.isArray(pages))throw Error('対象月・ページを確認してください');
  const date=value=>typeof value==='string'&&value.startsWith(month+'-')&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value);
  const validPosition=({position,impressions})=>position==null||(impressions>0&&Number.isFinite(position)&&position>=1);
  if(asOf!==undefined&&!date(asOf))throw Error('集計日を確認してください');
  const observed=value=>date(value)&&(!asOf||value<=asOf);
  const last=new Date(month+'-01T00:00Z');
  last.setUTCMonth(last.getUTCMonth()+1,0);
  const fullEnd=last.toISOString().slice(0,10);
  const labels={views:'閲覧',search:'ページ別検索',rakuten:'楽天'};
  const span=({from,to})=>from===to?from:from+'〜'+to;
  const periodsText=Object.entries(periods).map(([key,range])=>{
    if(!Object.hasOwn(labels,key)||!range||!observed(range.from)||!observed(range.to)||range.from>range.to||
       (!asOf&&(range.from!==month+'-01'||range.to!==fullEnd)))throw Error('対象期間を確認してください。月の一部だけなら集計日が必要です');
    return labels[key]+' '+span(range);
  });
  const validSearch=s=>[s.clicks,s.impressions].every(count)&&validPosition(s)&&(s.impressions===null||s.clicks<=s.impressions);
  if(searchConsole&&(!observed(searchConsole.date)||!validSearch(searchConsole)||(searchConsole.from!==undefined&&
    (!observed(searchConsole.from)||searchConsole.from>searchConsole.date))))throw Error('検索データを確認してください');
  if(cloudflare&&((cloudflare.date!==undefined&&!observed(cloudflare.date))||![cloudflare.visitors24h,cloudflare.requests24h].every(count)))throw Error('ドメインの集計値を確認してください');
  const unique=new Set();
  for(const {path,views,impressions,clicks,position} of pages){
    if(!validPosition({position,impressions})||!known.has(path)||unique.has(path)||![views,impressions,clicks].every(count)||(impressions!==null&&clicks>impressions))
      throw Error('紹介サイトの記事パスと集計値を確認してください');
    unique.add(path);
  }
  if(!count(guideViews)||(guideViews!==null&&(!periods.views||guideViews<pages.reduce((sum,p)=>sum+(p.views??0),0))))throw Error('紹介サイト全体のPVと期間を確認してください');
  const {clicks,orders,confirmedYen,provisionalYen=null,scope='site'}=rakuten;
  if(!['site','account','decklab'].includes(scope)||![clicks,orders,confirmedYen,provisionalYen].every(count))throw Error('楽天の集計値を確認してください');
  const items=rakuten.products??[];
  if(!Array.isArray(items)||items.some(r=>!r||!/^[-a-z0-9_]{1,80}$/i.test(r.id)||typeof r.id!=='string'||!count(r.clicks)||!count(r.orders??null)||!count(r.confirmedYen??null))||
    new Set(items.map(r=>r.id)).size!==items.length)throw Error('商品番号と集計値を確認してください');
  const productSection=(field,title,unit)=>{
    if(field!=='clicks'&&!items.some(r=>r[field]!=null))return [];
    const rows=items.toSorted((a,b)=>descending(a[field],b[field])).map(r=>'- '+r.id+'　'+display(r[field]??null,unit));
    return ['商品別'+title+'（楽天の集計資料がある商品だけを表示）',...(rows.length?rows:['未集計']),''];
  };
  const queue=reviewQueue(pages);
  const popular=pages.toSorted((a,b)=>descending(a.views,b.views)||descending(a.clicks,b.clicks));
  const total=field=>pages.length&&pages.every(p=>p[field]!==null)?pages.reduce((s,p)=>s+p[field],0):null;
  const search=pages.toSorted((a,b)=>b.impressions-a.impressions).find(p=>p.impressions&&p.clicks===0);
  return [
    '# '+month+'　紹介サイトの集計'+(asOf?'（'+asOf+'時点）':''),'',
    ...(periodsText.length?['集計期間　'+periodsText.join('、')+'。']:[]),
    ...progress(guideViews,rakuten,periods),
    ...(cloudflare?['Cloudflare　'+(cloudflare.date?cloudflare.date+'時点の':'')+'ドメイン全体の直近24時間のユニーク訪問者数 '+display(cloudflare.visitors24h)+'、リクエスト 約'+display(cloudflare.requests24h,'件')+'。自動アクセスを含むため、記事の閲覧数には加算しません。']:[]),
    ...(searchConsole?['Search Console　'+span({from:searchConsole.from??searchConsole.date,to:searchConsole.date})+'のドメイン全体の検索表示 '+display(searchConsole.impressions,'件')+'、クリック '+display(searchConsole.clicks,'件')+'、平均掲載順位 '+display(searchConsole.position??null,'位')+'。']:[]),
    ...(pages.some(p=>p.impressions!=null)?['検索のページ別合計は同じ検索で複数ページが表示される場合があり、ドメイン全体の表示回数とは異なります。']:[]),
    '集計対象 '+pages.length+'ページのうち、閲覧数を取得済み '+pages.filter(p=>p.views!==null).length+
      'ページ、検索表示とクリックを両方取得済み '+pages.filter(p=>p.impressions!==null&&p.clicks!==null).length+'ページ。',
    '対象ページ合計　閲覧 '+display(total('views'),'件')+'、検索表示 '+display(total('impressions'),'件')+'、検索クリック '+display(total('clicks'),'件')+'、検索CTR '+ratio(total('clicks'),total('impressions'),'%')+'。',
    ...(search?['検索で表示されてもクリックがなかったページのうち、表示回数が最も多い '+pageLabel(search.path,known)+' の見出しと説明文を確認しましょう。']:[]),
    '楽天の'+scopeName(scope)+'の集計　クリック '+display(clicks,'件')+'、注文 '+display(orders,'件')+'、確定報酬 '+display(confirmedYen,'円')+'。',
    '未確定報酬 '+display(provisionalYen,'円')+'。同月の注文数とクリック数の比率 '+ratio(orders,clicks,'%')+'。個別記事の成果や特定のクリックとの対応は示しません。','',
    ...productSection('clicks','クリック','件'),...productSection('orders','注文','件'),...productSection('confirmedYen','確定報酬','円'),
    ...leaders(pages,known),'',
    '解説の見直し候補（検索表示回数とクリック数の差が大きいカードから最大10件）',
    ...(queue.length?queue.map(p=>'- '+pageLabel(p.path,known)+'　表示 '+p.impressions+'件、クリック '+p.clicks+'件、CTR '+ratio(p.clicks,p.impressions,'%')+'、平均 '+display(p.position??null,'位')):['対象データなし']),'',
    '|閲覧数順|閲覧数|検索表示回数|検索クリック|検索CTR|平均掲載順位|','|---|---:|---:|---:|---:|---:|',
    ...popular.map(p=>'|'+pageLabel(p.path,known)+'|'+display(p.views)+'|'+display(p.impressions)+'|'+display(p.clicks)+'|'+ratio(p.clicks,p.impressions,'%')+'|'+display(p.position??null,'位')+'|')
  ].join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const known=builtPages();
  const source=process.argv[2]||new URL('metrics.private.json',import.meta.url);
  const current=JSON.parse(readFileSync(source,'utf8'));
  const summary=report(current,known);
  const comparison=process.argv[3]&&compareMonths(current,JSON.parse(readFileSync(process.argv[3],'utf8')),known);
  console.log(summary);
  if(comparison)console.log(comparison);
}
