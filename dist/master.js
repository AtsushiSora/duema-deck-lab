// Nothing private is bundled with the client. The Worker authorizes every read and write.
import {importReviews,reviews} from './duel-accuracy.js';
const products={S01:'KMC ブラック',S02:'ケース ANS-TC036',S03:'ストレージ HG400',S07:'mini2x マット',S08:'クリアソフト',S09:'マグネットケース',S10:'ストレージ HG800'};
const sections={overview:'利用者',battles:'対戦',popular:'人気',reach:'集客',shop:'楽天',support:'お問い合わせ',site:'サイト管理'};
const menuIcons={
 eye:'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 play:'M7 4L20 12 7 20Z',
 signup:'M13 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2 M19 7v6m-3-3h6',
 clock:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0 M12 6v6l4 2',
 chart:'M4 20V9m8 11V4m8 16v-7',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 people:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M8 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7 M15 3.5a3.5 3.5 0 0 1 0 6.8 M17 13a5 5 0 0 1 5 5v2',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 refresh:'M20 11a8 8 0 1 0-2 6 M20 4v7h-7',
 close:'M5 5l14 14 M19 5L5 19',
 down:'M5 9l7 7 7-7'
};
const icon=k=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${menuIcons[k]}"/></svg>`;
const labels={cpu:'CPU戦',streak:'連勝チャレンジ',legend:'レジェンド',strongest:'最強CPU',cup:'大会',rank:'CPUランク戦',event:'大会・新弾',friend:'友達',random:'ランダム',online:'オンライン',simulation:'自動対戦',manual:'手動対戦',app:'対戦アプリ',guide:'紹介サイト',card:'カード詳細',cards:'カード一覧',decks:'デッキ',products:'サプライ',other:'その他',home:'ホーム',duel:'対戦メニュー',endurance:'連勝チャレンジ',offline:'大会・新弾',records:'戦績',tournament:'トーナメント',deck:'デッキ詳細',account:'アカウント','online-match':'オンライン対戦中',editor:'編集',challenge:'レジェンド',beginner:'初心者',practice:'練習',battle:'対戦準備',analysis:'分析',history:'履歴',replay:'リプレイ'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,unit='')=>v==null?'未計測':Number(v).toLocaleString('ja-JP')+unit;
const pct=(a,b)=>b&&a!=null?fmt(Math.round(1000*a/b)/10,'%'):'—';
const note=s=>`<p class="ml-note">${esc(s)}</p>`;
const box=(title,body)=>`<section><h3>${esc(title)}</h3>${body}</section>`;
const numbers=rows=>'<dl>'+rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')+'</dl>';
const list=(rows,name='項目',value='件数')=>!rows.length?note('この期間の記録はありません。'):
 `<table><thead><tr><th>${esc(name)}</th><th>${esc(value)}</th></tr></thead><tbody>${rows.map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
const day=n=>new Date(Date.now()+32400000-n*86400000).toISOString().slice(0,10);
const opts=(options,selected)=>options.map(x=>`<option${x===selected?' selected':''}>${esc(x)}</option>`).join('');
const settings={
 members:[['at','確認日'],['total','Firebase 登録総数（マスター含む）']],
 sales:[['since','集計開始日'],['until','終了日'],['clicks','クリック数'],['orders','注文数'],['sales','売上（円）'],['rewards','報酬（円）']],
 quota:[['at','確認日（UTC）'],['requests','Workers リクエスト'],['reads','D1 読み取り行数'],['writes','D1 書き込み行数']]
};
function form(name,v={},tracking=null,caption=''){
 const notice=name==='notice';
 const html=notice?`<label>掲載の種類<select name="type">${opts(['非掲載','お知らせ','メンテナンス','アップデート'],v.type)}</select></label>
 <label>タイトル<input name="title" maxlength="60" value="${esc(v.title)}"></label><label>本文<textarea name="body" rows="4" maxlength="400">${esc(v.body)}</textarea></label>
 ${note('掲載するとアプリのトップに全員向けに表示されます。メンテナンスは告知のみです。')}`:
 settings[name].map(([k,label])=>{
  const date=['at','since','until'].includes(k);
  return `<label>${label}<input name="${k}" required ${date?'type="date"':'type="number" inputmode="numeric" min="0" max="1000000000"'} value="${esc(v[k]??(date?day(k==='since'?6:0):''))}"></label>`;
 }).join('');
 return `<details><summary>${notice?'掲載内容を編集':name==='members'?'登録数を編集':tracking===''?'別の計測IDを追加':'集計値を入力・更新'}</summary>${caption?note(caption):''}<form data-save="${name}" data-rev="${v.revision||0}">${name==='members'?'<a href="https://console.firebase.google.com/project/duema-deck-lab/authentication/users" target="_blank" rel="noopener noreferrer">Firebaseで総数を確認 ↗</a>':''}${tracking===null?'':`<label>計測ID<input name="tracking" required maxlength="32" pattern="[A-Za-z0-9_\\-]{1,32}" value="${esc(tracking)}" ${tracking?'readonly':''}></label>`}${html}<button type="submit">${notice?'掲載設定を保存':'集計値を保存'}</button></form></details>`;
}
// Both columns use their own scale. Missing dates stay selectable, never counted as zero.
function dailyHistory(rows,today){
 const map=new Map(rows.map(r=>[r.day,{...r,uniques:r.screenedUsers??r.uniques}]));
 const days=Array.from({length:14},(_,i)=>offsetDay(today,-i));
 const peak=(key,floor)=>Math.max(floor,...days.map(d=>map.get(d)?.[key]??0));
 const users=peak('uniques',100),views=peak('views',1);
 const value=(n,max,unit)=>n==null?'<span aria-label="未計測">—</span>':
  `<span style="--fill:${100*n/max}%">${fmt(n,unit)}</span>`;
 return `<div class="ml-series">
  <div aria-hidden="true"><span>日付</span><span>利用者数</span><span>ページ閲覧数</span></div>
  ${days.map(date=>{
   const row=map.get(date),label=Number(date.slice(5,7))+'/'+Number(date.slice(8));
   return `<button type="button" data-day="${date}" aria-label="${date}　利用者数（推定）${fmt(row?.uniques,'人')}　ページ閲覧数${fmt(row?.views,'回')}の日別表示">
    <time datetime="${date}">${date===today?'今日':label}</time>
    ${value(row?.uniques,users,'人')}${value(row?.views,views,'回')}
    <span aria-hidden="true">›</span>
   </button>`;
  }).join('')}
 </div>`;
}
const offsetDay=(iso,n)=>new Date(Date.parse(iso)+n*86400000).toISOString().slice(0,10);
const channels=[['xUsers','X（旧Twitter）'],['googleUsers','Google検索'],['bingUsers','Bing検索'],['directUsers','直接・不明'],['otherUsers','その他']];
const destinations=[
 ['対戦アプリ','/'],['すぐにCPU対戦','/#quick-cpu'],['連勝チャレンジ','/#start=endurance'],
 ['レジェンドデュエル','/#start=legend'],['CPUと対戦','/#start=manual'],['オンライン対戦','/#start=online'],
 ['自動シミュレーション','/#start=auto'],['紹介サイト','/guide/'],['カード一覧','/cards/'],['大会デッキ','/decks/practice/']
];
export function xLink(day,number,target){
 if(!/^20\d\d-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||offsetDay(day,0)!==day||
  !Number.isInteger(number)||number<1||number>99||!destinations.some(([,url])=>url===target))return '';
 const link=new URL(target,'https://duema-deck-lab.com');
 link.searchParams.set('dlx',day.replaceAll('-','')+'-'+String(number).padStart(2,'0'));
 return link.href;
}
function xPanel(today,rows,posts){
 if(!today)return '';
 return `<section class="ml-x"><h3>Xからの利用状況</h3>
  <div class="ml-periods">${[[1,'日別'],[7,'7日間'],[30,'30日間']].map(([n,label])=>`<button type="button" data-span="${n}" aria-pressed="${n===1}">${label}</button>`).join('')}</div>
  <label class="ml-end">集計の最終日<input type="date" min="${offsetDay(today,-59)}" max="${today}" value="${today}" data-until></label>
  <div data-x-stats aria-live="polite">${xStats(rows,posts,today,today,1)}</div>
  <details data-x-maker><summary>投稿用リンクを作る</summary>
   <label>リンク先<select data-target>${destinations.map(([name,path])=>`<option value="${path}">${name}</option>`).join('')}</select></label>
   <label>投稿日<input type="date" value="${today}" data-post-day></label>
   <label>その日の投稿番号（1〜99）<input type="number" min="1" max="99" value="1" inputmode="numeric" data-number></label>
   <input readonly aria-label="X投稿用リンク" data-url><button type="button" data-copy-link>リンクをコピー</button>
   <p class="ml-note" role="status"></p>
   ${note('別の投稿には別の番号を指定してください。同じ日付と番号のリンクは、リンク先が違っても合算されます。コピーしても投稿はされません。')}
  </details>
  <details><summary>集計の見方</summary>
   ${note('Xの参照元または専用リンクを確認できた訪問が対象です。転載を含み、参照元のない通常リンクは判別できません。')}
   ${note('日本時間で同じブラウザを1日1人と推定。全体比は同じ日のサイト内利用者数に占める割合です。対戦開始は、その日最初のX経由の訪問後にCPU戦やオンライン対戦を始めた人数です。観戦・練習・自動対戦は除きます。')}
   ${note('投稿別の人数と対戦開始はその日最初のX流入に割り当てます。訪問はその後に開いたリンクごとに集計します。複数日の人数は日別の延べ人数で、今日は途中経過です。')}
  </details></section>`;
}
export function xStats(rows,posts,today,end,span){
 const start=offsetDay(end,1-span),stamp=d=>d.slice(5).replace('-','/');
 const measured=rows.filter(r=>r.day>=start&&r.day<=end&&r.xUsers!=null);
 const sum=k=>measured.length?measured.reduce((n,r)=>n+(r[k]??0),0):null;
 const users=sum('xUsers'),starts=sum('starts'),count=span===1?'':'延べ';
 const share=measured.every(r=>r.uniques!=null)?pct(users,sum('uniques')):'—';
 const heading=span===1?(end===today?'今日 · ':'')+stamp(end):stamp(start)+' 〜 '+stamp(end);
 const view=`<div class="ml-x-hero"><small>${heading}　${count}利用者数（推定）</small>
  <strong>${users==null?'—':fmt(users,'人')}</strong><span>全体比　${share}</span></div>`+
  numbers([['訪問回数',fmt(sum('xVisits'),'回')],[count+'対戦開始人数',fmt(starts,'人')],['対戦開始率',pct(starts,users)]])+
  (measured.length===span?'':note('計測できた日だけを集計（'+measured.length+' / '+span+'日）。— は未計測または算出不可です。'));
 const byPost=new Map();
 for(const r of posts.slice(0,1500)){
  if(r.day<start||r.day>end)continue;
  const item=byPost.get(r.subject)||{visits:0,users:0,starts:0};
  for(const k of ['visits','users','starts'])item[k]+=r[k];
  byPost.set(r.subject,item);
 }
 const table=(key,lines)=>`<table><thead><tr><th>${key}</th><th>利用者</th><th>訪問</th><th>対戦開始</th></tr></thead><tbody>${lines.join('')}</tbody></table>`;
 const line=(name,n,v,b)=>`<tr><th scope="row">${esc(name)}</th>${[[n,'人'],[v,'回'],[b,'人']].map(([x,u])=>'<td>'+(x==null?'—':fmt(x,u))+'</td>').join('')}</tr>`;
 const breakdown=Array.from(byPost).sort((a,b)=>b[1].users-a[1].users||b[1].visits-a[1].visits)
  .map(([id,r])=>line((id==='untagged'?'番号なし':id)+' ・ '+(r.starts<=r.users?pct(r.starts,r.users):'要確認'),r.users,r.visits,r.starts));
 const history=new Map(rows.map(r=>[r.day,r]));
 const dates=Array.from({length:span===1?7:span},(_,i)=>offsetDay(end,-i)).filter(d=>d>=offsetDay(today,-59));
 const daily=dates.map(d=>{const r=history.get(d);return line(stamp(d),r?.xUsers,r?.xVisits,r?.starts)});
 const leaders=Array.from(byPost).filter(([id,v])=>id!=='untagged'&&v.users>=5&&v.starts<=v.users)
  .sort((a,b)=>b[1].starts/b[1].users-a[1].starts/a[1].users||b[1].users-a[1].users);
 const trend=leaders.length&&posts.length<=1500?note('対戦開始率の上位（延べ5人以上）　'+leaders.slice(0,3).map(([id,v])=>id+' '+pct(v.starts,v.users)).join(' ／ ')):note('投稿の比較には番号ごとに延べ5人以上の記録が必要です。');
 return view+'<h4>投稿別の効果</h4>'+trend+(breakdown.length?table('投稿番号・開始率',breakdown):note(measured.length?'この期間に記録されたX経由の訪問はありません。':'この期間には計測データがありません。'))+
  (posts.length>1500?note('投稿別は最新1,500件の日別記録まで表示しています。'):'')+
  '<details><summary>日別の推移（'+dates.length+'日分）</summary>'+table('日付',daily)+'</details>';
}
function bindReach(body,[,dates,rows,posts]){
 const panel=body.querySelector('.ml-x');
 if(!panel)return;
 const today=dates[0].day,until=panel.querySelector('[data-until]');
 let span=1;
 const update=()=>{
  if(!until.value||!until.validity.valid)until.value=today;
  panel.querySelector('[data-x-stats]').innerHTML=xStats(rows,posts,today,until.value,span);
 };
 until.onchange=update;
 const buttons=panel.querySelectorAll('[data-span]');
 for(const button of buttons)button.onclick=()=>{
  span=Number(button.dataset.span);
  for(const b of buttons)b.setAttribute('aria-pressed',String(button===b));
  update();
 };
 const maker=panel.querySelector('[data-x-maker]'),pick=k=>maker.querySelector('[data-'+k+']');
 const url=pick('url'),copy=pick('copy-link'),status=maker.querySelector('[role=status]');
 const generate=()=>{
  url.value=xLink(pick('post-day').value,pick('number').valueAsNumber,pick('target').value);
  copy.disabled=!url.value;
  status.textContent=!url.value?'投稿日と番号を確認してください。':
   posts.some(r=>r.subject===new URL(url.value).searchParams.get('dlx'))?'この番号には既に訪問記録があります。':'';
 };
 maker.oninput=generate;
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(url.value);status.textContent='コピーしました。'}
  catch{url.focus();url.select();status.textContent='リンクを選択しました。手動でコピーしてください。'}
 };
 generate();
}

const trafficMetrics=[['uniques','利用者数（推定）'],['visits','訪問回数'],['views','ページ閲覧数'],['xVisits','X経由の訪問'],['google','Google検索'],['bing','Bing検索'],['direct','直接・参照元不明']];
function trafficShare(row,date){
 if(!row||!row.visits||![row.google,row.bing,row.direct].every(Number.isSafeInteger))return '';
 const x=row.xVisits??0,continued=row.continued??0,rest=row.visits-row.google-row.bing-row.direct-x-continued;
 if(rest<0)return '';
 const sources=[['Google',row.google],['Bing',row.bing],['直接・不明',row.direct],['その他',rest],['X',x],['継続',continued]];
 // Keep each source's colour when its ranking changes.
 const ranked=sources.map(([label,n],i)=>({label,n,i})).filter(s=>s.n).sort((a,b)=>b.n-a.n);
 const bars=ranked.map(({n,i})=>`<i class="ml-source-${i}" style="flex:${n}"></i>`).join('');
 const legend=ranked.map(({label,n,i})=>`<span><i class="ml-source-${i}"></i>${label} <b>${pct(n,row.visits)}</b><em>${fmt(n,'回')}</em></span>`).join('');
 return `<div class="ml-share"><h4>訪問元の内訳 <small>${esc(date.slice(5).replace('-','/'))} ・ 計${fmt(row.visits,'回')}</small></h4><div aria-hidden="true">${bars}</div><div>${legend}</div></div>`;
}
function comparison(rows,today,selected,metrics,title){
 const previous=offsetDay(selected,-1),live=selected===today;
 const col=(label,date)=>`<th scope="col">${label}<time datetime="${date}">${Number(date.slice(5,7))}/${Number(date.slice(8))}</time></th>`;
 const data=new Map(rows.map(r=>[r.day,r]));

 const cell=(key,date)=>{
  const people=key==='uniques'||key.endsWith('Users');
  const n=data.get(date)?.[key];
  return `<td>${n==null?'<span aria-label="未計測">—</span>':fmt(n,people?'人':'回')}</td>`;
 };
 return `<table aria-label="${title}"><thead><tr><th scope="col">項目</th>${col(live?'昨日':'前日',previous)}${col(live?'今日':'選択日',selected)}</tr></thead>
 <tbody>${metrics.map(([key,label])=>`<tr><th scope="row">${label}</th>${cell(key,previous)}${cell(key,selected)}</tr>`).join('')}</tbody></table>`;

}
export function trafficWarnings(row){
 if(!row)return [];
 const {uniques,visits,views,classified,newUsers,returningUsers,unclassifiedUsers,xUsers,xVisits}=row;
 const issues=[];
 const exceeds=(a,b)=>Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&a>b;
 if(exceeds(uniques,visits))issues.push('利用者数が訪問回数を上回っています。');
 if(exceeds(visits,views))issues.push('訪問回数がページ閲覧数を上回っています。');
 if(exceeds(uniques,views)&&visits==null)issues.push('利用者数がページ閲覧数を上回っています。');
 if(classified!=null&&views!=null&&classified!==views)issues.push('参照元の記録数とページ閲覧数が一致しません。');
 if([newUsers,returningUsers,unclassifiedUsers,uniques].every(Number.isSafeInteger)&&
    newUsers+returningUsers+unclassifiedUsers!==uniques)issues.push('新規・リピーター・未分類の合計が利用者数と一致しません。');
 if(exceeds(row.firstPlays,row.entrants??0))issues.push('初日の対戦開始人数に対応する新規記録が不足しています。');
 if(exceeds(xUsers,xVisits))issues.push('X経由の利用者数がX経由の訪問回数を上回っています。');
 const sources=[row.google,row.bing,row.direct,xVisits,row.continued];
 if(exceeds(sources.reduce((n,v)=>n+(v??0),0),visits))issues.push('流入元の合計が訪問回数を上回っています。');
 return issues;
}
function trafficAlerts(rows,selected){
 const notices=[selected,offsetDay(selected,-1)].map(day=>{
  const issues=trafficWarnings(rows.find(r=>r.day===day));
  return issues.length?`<p>${esc(day.slice(5).replace('-','/'))}　${esc(issues.join(''))}</p>`:'';
 }).join('');
 return notices?`<div class="ml-warning" role="status"><b>サイト内集計の要確認項目</b>${notices}</div>`:'';
}
export function cloudTrafficHTML(rows,today,selected=today,local=[]){
 const differences=[];
 for(const day of [selected,offsetDay(selected,-1)]){
  const site=local.find(r=>r.day===day),cloud=rows.find(r=>r.day===day);
  const large=trafficMetrics.slice(1,3).filter(([key])=>{
   const a=site?.[key],b=cloud?.[key];
   return Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&Math.abs(a-b)>=5&&Math.max(a,b)>=2*Math.min(a,b);
  });
  if(large.length)differences.push(day.slice(5).replace('-','/')+' '+large.map(([,label])=>label).join('・'));
 }
 return comparison(rows,today,selected,trafficMetrics.slice(1),'Cloudflareの前日比較')+
  (differences.length?note('サイト内集計との差が大きい項目　'+differences.join('、')):'')+
  note('参考値です。サイト内集計とは計測方法や反映時刻が異なります。Xは参照元で判定します。データのない日は — で表示します。');
}
function flowMetrics(records){
 const app=records.find(r=>r.grouping==='area'&&r.area==='app');
 const total=key=>records.find(r=>r.grouping===key)?.views??(app?0:null);
 return {players:total('player'),signups:total('signup'),games:total('battle'),app};
}
// All outcomes use the selected first-visit cohort, never the total of later days.
function dailyOutcomes(rows,today,row){
 if(!row?.cohort)return '';
 function rate(key,delay=0,base=row.cohort){
  const date=offsetDay(row.day,delay);
  if(date>today)return '集計待ち';
  const target=rows.find(r=>r.day===date);
  if(!target?.views||base==null)return '—';
  const n=target[key]??0;
  if(n>base)return '要確認';
  if(!base)return '—';
  return pct(n,base)+'（'+fmt(n)+' / '+fmt(base)+'）'+(date===today?' 途中':'');
 }
 const starts=row.entrants===row.cohort;
 return '<h4>この日に初めて訪れた人の行動</h4>'+
  numbers([['初日の対戦開始率',starts?rate('firstPlays'):'—'],
   ['初回対戦完了率',starts&&row.firstPlays<=row.cohort?rate('finishes',0,row.firstPlays):'—'],
   ['初日登録率',rate('registrations')],['翌日再訪率',rate('dayOne',1)],['7日後再訪率',rate('daySeven',7)]])+
  note('対象は初訪問を計測できたブラウザ '+fmt(row.cohort,'人')+'。初回対戦完了率は初日に対戦を始めた人が分母です。再訪は指定日ちょうどの利用を数えます。');
}
const botLabels={reflection:'Reflectionbot',ai:'その他のAI',search:'検索・調査',preview:'リンクプレビュー',browser:'自動操作',other:'その他の巡回'};
function flowReport(records,row={},name,outcomes=''){
 const group=key=>records.filter(r=>r.grouping===key);
 const hours=group('hour').sort((a,b)=>a.label.localeCompare(b.label));
 const pages=group('page').sort((a,b)=>b.views-a.views);
 const areas=group('area').sort((a,b)=>b.visits-a.visits);
 const entries=group('entry').sort((a,b)=>b.visits-a.visits);
 const directEntries=group('directEntry').sort((a,b)=>b.direct-a.direct||b.visits-a.visits);
 const sum=key=>hours.reduce((n,r)=>n+r[key],0);
 const measured=sum('visits'),views=sum('views');
 const bots=group('bot').sort((a,b)=>b.visits-a.visits||b.views-a.views);
 const legacyFlags=sum('flagged');
 const {players,signups,games,app}=flowMetrics(records);
 const lines=(title,items,cols)=>`<table aria-label="${esc(title)}"><thead><tr>${[title,...cols].map(k=>`<th scope="col">${esc(k)}</th>`).join('')}</tr></thead>
  <tbody>${items.map(([label,...values])=>`<tr><th scope="row">${esc(label)}</th>${values.map(n=>`<td>${fmt(n)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const botReport=row.excludedVisits==null?'':note('除外した訪問 '+fmt(row.excludedVisits,'回')+' ／ ページ閲覧 '+fmt(row.botViews??0,'回')+'。サイト内の移動は閲覧にのみ含めます。')+
  (bots.length?lines('種類',bots.map(b=>[botLabels[b.label]||'その他',b.visits,b.direct,b.views]),['訪問','直接・不明','閲覧']):'');
 const peak=Math.max(...hours.map(h=>h.visits),1);
 const chart=hours.length?`<div class="ml-hours" aria-hidden="true">${Array.from({length:24},(_,i)=>{
  const h=hours.find(r=>Number(r.label)===i);
  return `<div><i style="height:${(h?.visits||0)*100/peak}%"><b style="height:${h?.visits?100*h.direct/h.visits:0}%"></b></i></div>`;
 }).join('')}</div><div class="ml-ticks" aria-hidden="true"><span>0時</span><span>6時</span><span>12時</span><span>18時</span></div>`:'';
 const entryTitle=r=>r.title||(r.area==='card'?name?.('card',r.label):null)||r.label;
 const coverage=views!==row.views||measured!==row.visits;
 const legacy=pages[0],internal=row.views-row.visits;
 const directMin=(legacy?.views||0)-(row.views-row.direct);
 const bound=legacy&&row.views!=null&&row.visits!=null&&internal>=0&&legacy.views>internal?
  '全閲覧のうち訪問に含まれない表示は'+fmt(internal,'回')+'です。'+labels[legacy.label]+'から始まった訪問は少なくとも'+fmt(legacy.views-internal,'回')+'と推定できます。'+
  (row.direct!=null&&row.direct<=row.visits&&directMin>0?'うち直接・参照元不明は少なくとも'+fmt(directMin,'回')+'です。':''):'';
 return `<details data-flow><summary>${icon('clock')}時間帯・入口ページ</summary>
  <div class="ml-flow">
   <h4>時間帯別アクセス</h4>
   ${hours.length?note('日本時間。計測した訪問 '+fmt(measured,'回')+'（うち直接・不明 '+fmt(sum('direct'),'回')+'）。'+(coverage?'一部の閲覧は旧版などのため対象外です。':''))+
    chart+note('棒全体が訪問数、緑が直接・参照元不明です。記録のある時間帯だけ表に表示します。')+
    '<details><summary>時間ごとの件数</summary>'+lines('時間帯',hours.map(h=>[h.label+'時台',h.views,h.visits,h.direct]),['閲覧','訪問','直接・不明'])+'</details>':note('時間帯は未計測です。')}
   <h4>最初に開いたページ</h4>
   ${measured?lines('入口',areas.filter(r=>r.visits).map(r=>[labels[r.area],r.visits,r.direct]),['訪問','直接・不明'])+
    (entries.length?lines('上位5件',entries.map(r=>[entryTitle(r),r.visits,r.direct]),['訪問','直接・不明']):'')+
    note('各訪問で最初に表示したページです。日付をまたいだ継続も含みます。上位5件はカード・記事が対象です。'):note(hours.length?'計測範囲内に訪問はありません。':'入口は未計測です。'+bound)}
   ${directEntries.length?'<h4>直接・参照元不明の入口</h4>'+(legacyFlags?lines('上位5件',directEntries.map(r=>[entryTitle(r),r.direct,r.flaggedDirect]),['訪問','旧・自動の可能性']):lines('上位5件',directEntries.map(r=>[entryTitle(r),r.direct]),['訪問']))+
    note('カード・記事への直接・参照元不明の訪問だけを集計。共有リンクやアプリからの訪問も含まれるため、URLの直接入力とは限りません。'):''}
   ${pages.length?'<details><summary>ページ別の全閲覧（移動を含む）</summary>'+lines('ページ',pages.map(r=>[labels[r.label],r.views]),['閲覧'])+'</details>':''}
  </div></details>
  <details data-actions><summary>${icon('play')}対戦と登録の内訳</summary><div class="ml-flow">
   ${outcomes}
   <h4>対戦を始めた人数（推定）</h4>
   ${numbers([['対戦開始',fmt(players,'人')],['初日の開始',fmt(row.firstPlays,'人')],['終了試合',fmt(games,'戦')]])}
   ${note('CPU戦とオンライン戦を合わせ、1ブラウザにつき1日1回。練習・観戦・自動対戦は除きます。初日の開始は新規利用者のみです。')}
   <h4>アカウント登録</h4>
   ${numbers([['新規登録',fmt(signups,'件')],['初日の登録',fmt(row.registrations??(app&&row.cohort?0:null),'件')]])}
   ${note('Googleで新しく登録した件数です。再ログインは除きます。Firebase登録総数は確認日時点の累計です。')}
   ${!app||pages.find(p=>p.label==='app')?.views!==app.views?note('対戦開始・新規登録は新版アプリで計測します。旧版の利用分は含みません。'):''}
  </div></details>
  <details data-automation><summary>${icon('pulse')}自動アクセスの内訳<span>${fmt(row.excludedVisits,'回')}</span></summary><div class="ml-flow">
   ${botReport}
   ${legacyFlags?lines('旧集計（除外前）',[['自動の可能性',legacyFlags,sum('flaggedDirect')]],['訪問','直接・不明']):''}
   ${row.excludedVisits==null?note('除外開始前の記録です。当時の自動アクセス数は確定できません。'):''}
   ${note('既知のクローラー名やブラウザの自動操作の信号で判定します。参照元不明だけでは除外しません。検出漏れや誤判定の可能性があります。')}
  </div></details>`;
}
export function trafficHTML(rows,today,selected=today,webAnalytics=false,flow=[],name){
 const start=offsetDay(today,-59),live=selected===today;
 const breakdown=[['newUsers','新規'],['returningUsers','リピーター']];
 if(rows.some(r=>(r.day===selected||r.day===offsetDay(selected,-1))&&r.unclassifiedUsers>0))breakdown.push(['unclassifiedUsers','未分類']);
 const table=comparison(rows,today,selected,[trafficMetrics[0],['screenedUsers','目標の対象'],['activeUsers','操作した人'],['excludedVisits','自動訪問（除外）'],...breakdown,...trafficMetrics.slice(1,3),
  ['xUsers','X経由の利用者'],...trafficMetrics.slice(3)],'前日とのアクセス比較');
 const row=rows.find(r=>r.day===selected);
 const records=flow.filter(r=>r.day===selected);
 const {players,signups}=flowMetrics(records);
 const previous=offsetDay(selected,-1),prior=rows.find(r=>r.day===previous);
 const last=flowMetrics(flow.filter(r=>r.day===previous));
 const tile=(symbol,label,n,unit,before)=>`<div><h3>${icon(symbol)}${label}</h3>
  <strong>${n==null?'<span aria-label="未計測">—</span>':fmt(n)+'<small>'+unit+'</small>'}</strong>
  ${changeTag('前日比',n,before,unit)}</div>`;
 const share=trafficShare(row,selected);
 return `<div class="ml-dates">
  <button data-offset="-1" aria-label="前の日へ" ${selected===start?'disabled':''}>‹</button>
  <input type="date" aria-label="比較する日付" min="${start}" max="${today}" value="${selected}">
  <button data-offset="1" aria-label="次の日へ" ${live?'disabled':''}>›</button>
  ${live?'':'<button data-today>今日へ</button>'}</div>
  ${trafficAlerts(rows,selected)}
  <div class="ml-day-grid">
   <div class="ml-main">
    <section class="ml-summary" data-uniques>${uniqueSummary(rows,today,selected)}</section>
    <div class="ml-kpis">
     ${tile('people','操作した人',row?.activeUsers,'人',prior?.activeUsers)}
     ${tile('pulse','自動訪問（除外）',row?.excludedVisits,'回',prior?.excludedVisits)}
     ${tile('pulse',live?'今日の訪問回数':'訪問回数',row?.visits,'回',prior?.visits)}
     ${tile('eye','ページ閲覧数',row?.views,'回',prior?.views)}
     ${tile('play','対戦開始（推定）',players,'人',last.players)}
     ${tile('signup','新規登録',signups,'件',last.signups)}
    </div>
    ${(row?.activeUsers!=null&&row.interactiveViews!==row.views?note('操作人数は対応版で計測した分のみです。'):'')}
    ${note('日本時間'+(live?'・本日は途中経過':'')+'　— は未計測')}
   </div>
   <section class="ml-breakdown">
    ${share||'<h4>訪問元の内訳</h4>'+note(row?.visits===0?'訪問はありません。':'訪問元は未計測です。')}
    <details data-compare><summary>${icon('chart')}前日との比較</summary>${table}</details>
    ${flowReport(records,row,name,dailyOutcomes(rows,today,row))}
    <details data-referrers><summary>${icon('people')}訪問元別の利用者数</summary>
     ${comparison(rows,today,selected,channels,'流入元別の利用者数')}
     ${note('各流入元で1日1回。同じ人が複数の経路で訪れると重複します。Xの投稿別の効果は「集客」で確認できます。')}
    </details>
    ${webAnalytics?'<details data-cloud><summary>Cloudflare Web Analytics（参考）</summary><div data-cloud-report></div></details>':''}
    </section>
   </div>
    <details class="ml-definitions"><summary>集計の見方</summary>
   ${note('日本時間で直近60日分のサイト内集計を表示します。')}
   <h4>利用者数（推定）</h4>
   ${note('対戦アプリと紹介サイトを合わせ、同じブラウザを日本時間で1日1回数えます。端末やブラウザを変えたり、保存データを消したりすると、同じ人でも別に数えます。')}
   ${note('新規はこのブラウザに過去の利用記録がない人、リピーターは前日以前の記録がある人です。同日中の再訪では人数は増えません。分類開始前や旧版で数えた人は未分類です。')}
   ${note('目標の対象は自動アクセスの除外開始後に初回表示を記録したブラウザです。旧集計の人数や自動アクセスの件数からは逆算しません。')}
   <h4>操作した人</h4>
   ${note('画面上でクリック・タップ、またはキー操作があったブラウザを1日1回数えます。入力内容は送信しません。読むだけの人は含まれず、人間であることの証明ではありません。')}
   <h4>訪問回数</h4>
   ${note('X経由の訪問には専用リンクからの訪問も含みます。')}
   ${note('検索や外部リンク、ブックマークなどからサイトに来た回数です。同じ人の再訪も含みます。その日最初の表示がサイト内の移動や再読み込みなら「継続」として1回数えます。同日中のサイト内移動は閲覧だけに含みます。')}
   <h4>ページ閲覧数</h4>
   ${note('ページが表示された合計回数です。サイト内の移動や再読み込みも含みます。1回の訪問で3ページを開くと3回です。')}
   <h4>登録アカウント数</h4>
   ${note('Firebaseで最後に確認した登録総数からマスター1件を除いた数です。手動で更新するため、日付を切り替えても変わりません。')}
   ${note('マスターや集計を停止したブラウザを除くサイト内の記録です。')}</details>`;
}
function changeTag(label,n,prior,unit){
 const diff=n==null||prior==null?null:n-prior;
 const trend=diff>0?'up':diff<0?'down':'flat';
 const text=diff==null?'—':(diff>0?'+':'')+fmt(diff,unit);
 return `<span class="ml-change" data-trend="${trend}">${label} <b>${text}</b></span>`;
}
function uniqueSummary(rows,today,date=today){
 const row=rows.find(r=>r.day===date),goal=row?.screenedUsers,n=goal??row?.uniques;
 const mixed=goal!=null&&row.views>(row.screenedViews||0);
 const prior=days=>rows.find(r=>r.day===offsetDay(date,-days))?.screenedUsers;
 const label=date===today?'今日の':'';
 const audience=[['新規',row?.newUsers],['リピーター',row?.returningUsers]];
 if(row?.unclassifiedUsers)audience.push(['未分類',row.unclassifiedUsers]);
 return `<div class="ml-primary"><h3>${label}利用者数（推定）</h3>
   <strong>${n==null?'<span aria-label="未計測">—</span>':fmt(n)+'<small>人</small>'}</strong>
  </div>${n==null?'<small>この日の利用記録はありません</small>':`
  ${goal==null?'<small>旧集計 · 自動アクセスを含むため目標判定の対象外</small>':`
  <small>判定した自動アクセスを除外${mixed?' · 切り替え後の初回訪問のみ':''}</small>
  <div class="ml-delta">${changeTag('前日比',n,prior(1),'人')}${changeTag('前週同曜日比',n,prior(7),'人')}</div>
  <div class="ml-goal" style="--progress:${Math.min(100,n)}%">
   <span>${n>=100?'1日100人の目標達成':'目標の100人まであと'+fmt(100-n,'人')}</span><b>${fmt(n,'%')}</b>
  </div>
  `}
  ${mixed?'<small>以下の内訳と訪問数は旧集計を含む参考値です</small>':''}
  <div class="ml-audience">${audience.map(([k,v])=>`<span>${k} <b>${v==null?'—':fmt(v,'人')}</b></span>`).join('')}</div>`}`;
}
export function weekReport(rows,today,modes=[]){
 const from=offsetDay(today,-7),until=offsetDay(today,-1);
 const days=rows.filter(r=>r.day>=from&&r.day<=until);
 const known=days.filter(r=>r.screenedUsers!=null&&r.views===(r.screenedViews??0));
 const total=(set,k)=>set.reduce((sum,r)=>sum+(r[k]??0),0);
 const avg=known.length?fmt(Math.round(10*total(known,'screenedUsers')/known.length)/10,'人'):'—';
 const classified=total(days,'newUsers')+total(days,'returningUsers');
 const entrants=total(days,'entrants'),starts=total(days,'firstPlays');
 const issues=days.filter(r=>trafficWarnings(r).length);
 const date=d=>d.slice(5).replace('-','/');
 const trend=days.filter(r=>r.entrants>0).reverse().map(r=>[date(r.day),fmt(r.firstPlays,'人')+' / '+fmt(r.entrants,'人')]);
 const valid=days.every(r=>(r.firstPlays??0)<=(r.entrants??0));
 return box('昨日までの7日間',note(date(from)+' 〜 '+date(until)+'　自動除外後の記録 '+known.length+' / 7日（旧集計を含む日は目標判定から除外）')+
  numbers([['1日平均 / 目標100人',avg],['100人達成',known.length?fmt(known.filter(r=>r.screenedUsers>=100).length,'日'):'—'],
   ['リピーター率',pct(total(days,'returningUsers'),classified)],['初日の対戦開始率',valid?pct(starts,entrants):'要確認']])+
  (issues.length?note('集計を確認してください　'+issues.map(r=>date(r.day)).join('、')):'')+
  `<details><summary>対戦開始と人気モードの内訳</summary>
   ${numbers([['新規の割合',pct(total(days,'newUsers'),classified)],['未分類（延べ）',known.length?fmt(total(days,'unclassifiedUsers'),'人'):'—']])}
   ${note('平均は記録のある日が対象です。新規とリピーターの割合は日ごとの人数を合計し、未分類を除いて計算します。')}
   <h4>初日に対戦を開始した人数 / 計測対象の新規</h4>
   ${entrants?note(fmt(starts,'人')+' / '+fmt(entrants,'人')):''}
   ${list(trend,'日付','開始 / 新規')}
   ${note('新しい集計に対応したブラウザで、初めて訪れた日（日本時間）にCPU戦またはオンライン戦を始めた人を1回だけ数えます。練習や観戦は除きます。')}
   <h4>人気の対戦モード</h4>${list(modes.map(r=>[labels[r.mode]||r.mode,fmt(r.n,'戦')]),'モード','終了した対戦')}
  </details>`);
}
// Denominators use the first-visit day. Never divide today's returns by today's new users.
export function returnReport(rows,today){
 const byDay=new Map(rows.map(r=>[r.day,r]));
 function windowRate(key,delay=0){
  let n=0,base=0,seen=0;
  for(let i=1;i<=7;i++){
   const end=offsetDay(today,-i),from=byDay.get(offsetDay(end,-delay)),to=byDay.get(end);
   if(!from?.cohort||!to||to.views==null)continue;
   const eligible=key==='finishes'?from.firstPlays:from.cohort;
   if(eligible==null||key==='finishes'&&from.entrants!==from.cohort)continue;
   if((to[key]||0)>eligible)return '要確認';
   base+=eligible;n+=to[key]||0;seen++;
  }
  return base&&seen?pct(n,base)+'（'+n+' / '+base+'）':'—';
 }
 return box('初日の行動と再訪・推定',numbers([['初日登録率',windowRate('registrations')],['初回対戦完了率',windowRate('finishes')],['翌日再訪率',windowRate('dayOne',1)],['7日後再訪率',windowRate('daySeven',7)]])+
  note('昨日までの7日間に判定できた分。新規ブラウザに対する初日のGoogle新規登録と、指定日ちょうどの再訪です。初回対戦は初日に開始し、同じ画面を読み直さず当日中に決着した割合。分母がない期間は — です。'));
}
function shopPages(rows,name){
 const label=r=>r.title||name('card',r.subject);
 const ranking=(title,filter)=>box(title,list(rows.filter(r=>r.clicks>0&&filter(r)).slice(0,8).map(r=>[label(r),fmt(r.clicks)+' / '+fmt(r.views)+' ・ '+(r.clicks<=r.views?pct(r.clicks,r.views):'要確認')]),'紹介ページ','楽天移動 / 閲覧 ・ 率'));
 const low=rows.filter(r=>r.views>=10&&!r.clicks).sort((a,b)=>b.views-a.views);
 return ranking('楽天へ移動したカード・7日間',r=>!r.title)+ranking('楽天へ移動したデッキ・7日間',r=>r.title&&!r.subject.startsWith('guides-'))+
 box('購入先を要確認・7日間',list(low.slice(0,5).map(r=>[label(r),fmt(r.views,'回')]),'10閲覧以上・移動なし','閲覧数')+note('リンク先・絵柄・在庫表示を確認する候補です。'));
}
function overview(one,record,rows,modes,flow,name){
 // The private setting stores the full Firebase count, including the single master.
 const total=record.total,known=Number.isSafeInteger(total)&&total>=0;
 const members=known?fmt(Math.max(0,total-1)):'—';
 const verified=known&&record.at?`<time datetime="${esc(record.at)}">${esc(record.at.replaceAll('-','/'))}</time> 確認`:'確認日未登録';
 const account=`<section class="ml-members"><div><h3>${icon('people')}登録アカウント数</h3>
   <strong>${members}${known?'<small>件</small>':''}</strong></div>
  <div class="ml-register">
   <span>${known?verified:'登録数は未入力'} · 手入力<small>累計・マスターを除く</small></span>
   ${form('members',record,null,known?'Firebase 総数 '+fmt(total,'件'):'')}
  </div>
 </section>`;
 const sum=days=>{
  const values=rows.filter(r=>r.day>=offsetDay(one.day,1-days)&&r.day<=one.day&&r.views!=null);
  return values.length?fmt(values.reduce((n,r)=>n+r.views,0),'回'):'—';
 };
 const channels=['Google','X','直接・不明'];
 const sources=rows.filter(r=>r.day>=offsetDay(one.day,-14)&&r.day<one.day);
 const comparison=box('訪問元の比較',list(['google','xVisits','direct'].map((key,i)=>{
  const count=recent=>{
   const days=sources.filter(r=>(r.day>=offsetDay(one.day,-7))===recent&&r[key]!=null);
   return days.length?fmt(days.reduce((n,r)=>n+r[key],0),'回')+'（'+days.length+'日）':'—';
  };
  return [channels[i],count(true)+' / '+count(false)];
 }),'訪問元','昨日までの7日 / その前の7日')+note('記録のある日だけを合計します。未計測の日は0回に含めません。'));
 const timeline=box('日別の推移',note('直近14日間。日付を選ぶと詳細を表示します。')+
  dailyHistory(rows,one.day)+note('利用者数は推定です。除外開始前は旧集計、切り替え日は除外開始後の人数です。— は未計測です。'));
 return `<div class="ml-overview">
  <div data-traffic>${trafficHTML(rows,one.day,one.day,false,flow,name)}</div>
  ${account}
  <div class="ml-history" hidden>
   <div>${weekReport(rows,one.day,modes)}
    <details><summary>登録率・再訪率と訪問元の比較</summary>${returnReport(rows,one.day)}${comparison}</details>
   </div>
   ${timeline}
   ${box('ページ閲覧数',numbers([['今日',sum(1)],['直近7日',sum(7)],['直近30日',sum(30)]])+
    note('サイト内集計・日本時間。記録のある日だけの合計です。Cloudflareとは集計方法が異なります。'))}
  </div></div>`;
}

function reviewEvidence(row){
 const parts=[row.turn?'ターン '+row.turn:'',row.version?'v'+row.version:''];
 if(row.shields)parts.push('シールド 自分 / 相手 '+row.shields.join(' / '));
 if(row.before&&row.after)for(const [i,label] of ['自分','相手'].entries()){
  const diff=Object.entries({hand:'手札',deck:'山札',battle:'場',mana:'マナ',shields:'シールド',grave:'墓地'})
   .filter(([z])=>row.before[i][z]!==row.after[i][z])
   .map(([z,name])=>name+row.before[i][z]+'→'+row.after[i][z]);
  parts.push(label+' '+(diff.join('、')||'枚数変化なし'));
 }
 return parts.filter(Boolean).join(' · ')||'詳細なし';
}
export function reviewPanel(rows,warnings=[]){
 const result=reviews(rows);
 const metric=r=>r.reviewed?Math.floor(10000*r.accuracy)/100+'%（'+r.correct+'/'+r.reviewed+'）':'未測定';
 const modes=['offline','online'].map((mode,i)=>[i?'オンライン':'オフライン',metric(reviews(rows.filter(r=>r.mode===mode)))]);
 const pending=rows.filter(x=>x.verdict==='pending');
 const issues=rows.filter(x=>x.verdict==='incorrect');
 const versions=[...new Set(rows.map(x=>x.version).filter(Boolean))].sort((a,b)=>b.localeCompare(a,'en',{numeric:true}));
 const compare=versions.map(v=>{
  const group=reviews(rows.filter(r=>r.version===v));
  return ['v'+v,metric(group)+' · 未照合 '+group.pending+'件'];
 });
 return box('実戦の対戦精度 · 目標98%以上',
  numbers([['照合済みの一致率',metric(result)],['判定',result.status],['未照合',fmt(result.pending,'件')],['不一致',fmt(result.incorrect,'件')+'（重大 '+result.critical+'件）']])+
  note('照合済み '+fmt(result.reviewed)+' / '+fmt(result.target)+'件以上。両形式で98%以上、重大な不一致と未照合が各0件で達成。')+
  list(modes,'対戦形式','一致率（件数）')+
  note('目標の照合件数まであと '+fmt(result.remaining,'件')+'。判定には元の操作記録と公式Q&Aが必要です。')+
  (compare.length?'<details class="duel-versions"><summary>更新前後の比較</summary>'+list(compare,'アプリの版','一致率・未照合')+'</details>':'')+
  '<details><summary>実戦記録を照合する</summary>'+
  note('このタブで読み込んだ操作だけを集計します。自動対戦は含みません。ログアウトや再読み込みで消えるため、終了前に書き出してください。')+
  '<label>実戦記録（JSON・JSONL）<input type="file" accept=".json,.jsonl"></label><p role="status"></p>'+
  (pending.length?'<form><label>元の記録と照合する操作<select name="id">'+pending.map(r=>`<option value="${esc(r.id)}">${r.mode==='online'?'オンライン':'オフライン'} · ${esc(r.action)} · ${esc(r.id)}</option>`).join('')+
   '</select></label><p data-review-facts>'+esc(reviewEvidence(pending[0]))+'</p><label>判定<select name="verdict" required><option value="">選択してください</option><option value="correct">一致</option><option value="incorrect">不一致</option><option value="critical">重大な不一致</option></select></label>'+
   '<label>照合した公式Q&amp;AのURL<input type="url" name="qa" required placeholder="https://dm.takaratomy.co.jp/rule/qa/…/"></label><button>判定を反映</button></form>':'')+
  (issues.length?'<details><summary>調査中 '+issues.filter(r=>r.resolution!=='resolved').length+'件 ・ 修正済み '+issues.filter(r=>r.resolution==='resolved').length+'件</summary>'+
   note('修正後の再現確認が済んだら変更します。当時の一致率は変わりません。状態は書き出した記録に保存されます。')+
   issues.map(r=>'<label>'+esc(r.id)+' · '+esc(r.action)+(r.critical?'（重大）':'')+'<select data-case="'+esc(r.id)+'"><option value="investigating">調査中</option><option value="resolved" '+(r.resolution==='resolved'?'selected':'')+'>修正済み</option></select></label>').join('')+'</details>':'')+
  (rows.length?'<button type="button" data-review-download>記録を書き出す</button>':'')+'</details>'+
  '<details><summary>このタブの自動検出 · '+fmt(warnings.reduce((n,w)=>n+w.count,0),'件')+'</summary>'+
  note('端末内の対戦・観戦中の警告です。実戦の一致率には含めません。')+
  (warnings.length?list(warnings.map(w=>[w.label,fmt(w.count,'件')]),'内容','警告'):'')+'</details>');
}

export function reportHTML(section,{sets,setting:v={},quota:q={}},name=(k,x)=>x,queue=null,page=0){
 const [a,b,c,d]=sets,one=a[0]||{};
 const ranks=(kind,title)=>{
  const items=a.filter(x=>x.kind===kind).map(x=>[x.title||name(kind,x.subject),fmt(x.n)]);
  return box(title,list(items.slice(0,5))+(items.length>5?`<details><summary>6位以降を見る</summary>${list(items.slice(5))}</details>`:''));
 };
 if(section==='overview')return overview(one,v,b,c,d,name);
 if(section==='battles'){
  const total=a.reduce((t,r)=>t+r.today,0);
  return numbers([['今日の終了対戦',fmt(total,'戦')],['ランダム対戦待ち',queue??'取得できません']])+
   box('終了した対戦モード',list(a.map(r=>[labels[r.mode]||r.mode,fmt(r.today)+' / '+fmt(r.n)]),'モード','今日 / 7日間')+
   note('オンラインは部屋を作った側からのみ集計します。'))+
   '<div data-duel-review>'+reviewPanel([])+'</div>';
 }
 if(section==='popular')return note('直近7日間。紹介ページの閲覧数と、公開構築の40枚を使った対戦数は別々に集計します。')+
  ranks('card','よく見られたカード')+ranks('recipe','よく見られたデッキ')+ranks('supply','よく見られたサプライの選び方')+ranks('deck','対戦に使われた公開デッキ')+ranks('search','検索結果から選ばれたカード')+
  box('レジェンド撃破率',list(b.map(x=>[name('legend',x.subject),pct(x.wins,x.games)+'（'+x.wins+'/'+x.games+'）']),'対戦相手','勝利 / 挑戦'))+
  box('連勝チャレンジ終了時の記録',list(a.filter(x=>x.kind==='streak').sort((x,y)=>parseInt(x.subject)-parseInt(y.subject)).map(x=>[x.subject+'勝',fmt(x.n)])));
 if(section==='reach'){
  const sources={x:'X（旧Twitter）',direct:'直接・参照元不明',google:'Google検索',bing:'Bing検索',other:'その他のサイト',continued:'当日最初のサイト内表示'};
  const referrals=a.filter(x=>x.kind==='source'&&x.subject!=='internal');
  return xPanel(b?.[0]?.day,c,d)+box('検索から開かれたページ・7日間',list((sets[4]||[]).map(r=>[r.title||name('card',r.subject),fmt(r.n,'回')]),'Google・Bing','流入'))+box('訪問元・7日間',list(referrals.map(x=>[sources[x.subject]||x.subject,fmt(x.n,'回')]),'参照元','訪問回数')+
   note('サイト内集計。同日のサイト内移動は除き、日をまたいだ最初の表示や外部からの再訪は含みます。'))+
   box('閲覧されたページ・7日間',list(a.filter(x=>x.kind==='page').map(x=>[labels[x.subject]||x.subject,fmt(x.n,'回')]),'ページ','ページ閲覧数'));
 }
 if(section==='shop'){
  const {views,shop,app}=c?.[0]||{};
  const groups={guide:'紹介トップ',card:'カード詳細',cards:'カード一覧・特集',decks:'デッキ',products:'サプライ',other:'その他'};
  const paths=(d||[]).map(row=>[groups[row.subject]||'その他',fmt(row.clicks,'回')+' / '+fmt(row.views,'回')+' ・ '+(row.clicks>row.views?'要確認':pct(row.clicks,row.views))]);
  const placements={top:'カード上部',detail:'購入先タブ',list:'不足・購入リスト'};
  const buttonRows=sets[5]||[];
  const report=(id,row)=>box('楽天レポート · '+id,note(row.since?row.since+' 〜 '+row.until+' の手入力値':'楽天の計測ID「decklab」の期間合計を入力してください。')+
   numbers([['クリック',fmt(row.clicks)],['注文',fmt(row.orders)],['購入率',pct(row.orders,row.clicks)],['売上',fmt(row.sales,'円')],['報酬',fmt(row.rewards,'円')]])+form('sales',row,id==='decklab'?null:id));
  const rate=n=>n>views?'要確認':pct(n??0,views);
  return box('紹介サイトからの移動・7日間',numbers([['閲覧数',fmt(views,'回')],['楽天クリックあり',fmt(views==null?null:shop??0,'回')],['楽天クリック率',rate(shop)],['対戦アプリへの移動率',rate(app)]])+
   note('新しい計測を開始した後の閲覧が対象です。1ページ表示につき各移動先を1回まで数えます。リンクの操作を集計し、購入や対戦開始は含みません。'))+
   box('購入ボタン別クリック率・7日間',(buttonRows.length?`<table class="ml-rates"><thead><tr><th>位置</th><th>クリック</th><th>表示</th><th>割合</th></tr></thead><tbody>
    ${buttonRows.map(r=>`<tr><th scope="row">${placements[r.subject]||'その他'}</th><td>${fmt(r.clicks)}</td><td>${fmt(r.views)}</td><td>${r.clicks>r.views?'要確認':pct(r.clicks,r.views)}</td></tr>`).join('')}
   </tbody></table>`:note('この期間の記録はありません。'))+
    note('ボタンが半分以上見えたページとクリックしたページを、位置ごとに各1回集計します。商品画像は含みません。'))+
   box('楽天に移動したページ・7日間',list(paths,'ページの種類','クリックあり / 閲覧 ・ 割合')+
    note('クリックがあったページ表示を数えます。売上や購入者の特定はできません。'))+
   shopPages(sets[4]||[],name)+box('楽天へのクリック・7日間',numbers([['サイト内の計測',fmt(b[0]?.n)]])+list(a.map(x=>[Object.hasOwn(products,x.subject)?products[x.subject]:name('item',x.subject),fmt(x.n)]),'商品・カード','クリック'))+
  report('decklab',v)+(sets[6]||[]).map(r=>report(r.id,{...JSON.parse(r.value),revision:r.revision})).join('')+
  box('計測ID別の成果',note('楽天レポートの期間合計をIDごとに保存できます。同じIDの更新は前の集計を置き換えます。リンクの計測IDは変更されません。')+form('sales',{},''));
 }
 if(section==='support')return box('対応状況・90日間',list(d.map(x=>[x.status,fmt(x.n)])))+
  box('受信一覧',note('サイト内で直接送信された報告のみ。メールは含みません。')+
   a.slice(0,50).map(x=>`<details><summary>${esc(x.status)}　${esc(x.card||x.category)}<small>${esc(x.created)}　${esc(x.category)}</small></summary><p class="ml-copy">${esc(x.detail)}</p>
    <form data-ticket="${esc(x.id)}" data-prev="${esc(x.status)}"><label>対応状況<select name="status">${opts(['未対応','調査中','修正済み'],x.status)}</select></label><button>更新</button></form></details>`).join('')+
   (page?`<button data-page="${page-1}">前の50件</button>`:'')+(a.length>50?`<button data-page="${page+1}">次の50件</button>`:''))+
  box('報告の多いカード',list(b.map(x=>[x.card,x.n])))+box('対戦エラー・7日間',list(c.map(x=>[labels[x.subject]||x.subject,x.n])));
 if(section==='site')return box('トップのお知らせ',note(v.type&&v.type!=='非掲載'?v.type+' ｜ '+v.title:'現在は非掲載')+`<p class="ml-copy">${esc(v.body)}</p>`+form('notice',v))+
  box('無料枠の確認',note(q.at?q.at+'（UTC）の手入力値。プランや利用上限は変更できません。':'Cloudflareのダッシュボードで確認したアカウント全体の使用量を入力できます。')+
  list([['Workers リクエスト',q.requests,100000],['D1 読み取り行',q.reads,5000000],['D1 書き込み行',q.writes,100000]].map(([label,n,limit])=>[label,fmt(n)+' / '+fmt(limit)+(n!=null?'（'+pct(n,limit)+'）':'')]),'項目','使用量 / 1日の上限')+form('quota',q))+
  box('公開情報',`<a href="/updates/" target="_blank" rel="noopener">最新の更新履歴を開く ↗</a>`+note('集計テーブル '+one.tables_count+' / 5'));
 return '';
}

export function createMaster({diagnosticCounts=()=>[],token,waiting,resolveName,fetcher=fetch,onAccess=()=>{}}){
 let reviewRows=[];
 let uid='',allowed=false,epoch=0,dialog=null,entry=null,generation=0,lastCheck=0;
 function clear(){
  reviewRows=[];allowed=false;epoch++;generation++;
  entry?.remove();entry=null;
  dialog?.close();dialog?.remove();dialog=null;
 }
 async function call(body){
  const rev=epoch;
  const jwt=await token();
  if(!jwt||!uid||rev!==epoch)throw Error('ログインを確認してください。');
  const res=await fetcher('/api/master',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
   headers:{Authorization:'Bearer '+jwt,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  if(rev!==epoch)throw Error('アカウントが変更されました。');
  if(res.status===403||res.status===401){
   clear();
   if(body.action==='access'&&res.status===403)onAccess(false);
   throw Error('権限を確認できません。')}
  if(!res.ok)throw Error(res.status===409?'別の画面で変更されました。最新の情報に更新してください。':res.status===400?'日付や入力内容を確認してください。':'通信できませんでした。しばらくしてから更新してください。');
  const data=await res.json();
  if(rev!==epoch)throw Error('アカウントが変更されました。');
  return data;
 }
 function mount(){
  if(!allowed)return;
  const title=document.querySelector('.dashboard-title');
  if(!title||entry?.isConnected)return;
  entry=document.createElement('button');
  entry.type='button';entry.className='ml-entry';
  entry.innerHTML=icon('grid')+'管理者メニュー <span aria-hidden="true">›</span>';
  entry.onclick=open;
  title.after(entry);
 }
 async function identity(id){
  if(!id||uid!==id){clear();uid=id||'';lastCheck=0}
  if(!uid)return;
  if(lastCheck&&Date.now()-lastCheck<60000){mount();return;}
  lastCheck=Date.now();
  const rev=epoch;
  try{
   const result=await call({action:'access'});
   if(rev!==epoch||result.ok!==true)return;
   allowed=true;onAccess(true);mount();
  }catch{if(rev===epoch){clear();lastCheck=0}}
 }
 function open(){
  if(!allowed||dialog)return;
  const el=document.createElement('dialog');
  dialog=el;
  el.className='ml-dialog';el.setAttribute('aria-labelledby','ml-title');
  const items=Object.entries(sections),visibleCount=5;
  const buttons=rows=>rows.map(([k,s])=>`<button data-section="${k}">${s}</button>`).join('');
  el.innerHTML=`<header class="ml-head">
    <div class="ml-top"><h2 id="ml-title">${icon('grid')}管理者メニュー</h2>
     <button data-reload aria-label="更新">${icon('refresh')}</button><button aria-label="閉じる" data-dismiss>${icon('close')}</button></div>
    <nav aria-label="管理項目">${buttons(items.slice(0,visibleCount))}
     <button data-more aria-controls="ml-extra" aria-expanded="false" aria-label="その他の管理項目"><span aria-hidden="true">•••</span></button>
     <div id="ml-extra">${buttons(items.slice(visibleCount))}</div>
    </nav>
   </header>
   <div class="ml-bar"><strong aria-live="polite"></strong>
    <div class="ml-views" role="group" aria-label="利用者の表示" hidden>
     <button data-view="daily">日別</button><button data-view="trends">${icon('chart')}推移・定着</button>
    </div><div class="ml-calendar" hidden></div><span class="ml-msg" role="status"></span></div>
   <div class="ml-body"></div>`;
  document.body.append(el);
  const body=el.querySelector('.ml-body'),msg=el.querySelector('.ml-msg');
  const more=el.querySelector('[data-more]');
  function expand(open){
   more.setAttribute('aria-expanded',String(open));
  }
  let current='overview',page=0;
  let selected='',view='daily';
  const views=el.querySelector('.ml-views'),calendar=el.querySelector('.ml-calendar');
  const folds=['data-compare','data-flow','data-actions','data-automation','data-referrers'];
  const openedIn=panel=>folds.filter(k=>panel.querySelector('['+k+']')?.open);
  let savedFolds=[];
  function bindTraffic(data,turn){
   const panel=body.querySelector('[data-traffic]'),today=data.sets[0][0].day;
   const local=data.sets[1]||[];
   const history=body.querySelector('.ml-history'),members=body.querySelector('.ml-members');
   function switchView(next){
    view=next;
    panel.hidden=calendar.hidden=view!=='daily';history.hidden=view!=='trends';
    views.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    el.scrollTop=0;
   }
   views.onclick=e=>{
    const option=e.target.closest('[data-view]');
    if(option)switchView(option.dataset.view);
   };
   history.onclick=e=>{
    const date=e.target.closest('[data-day]')?.dataset.day;
    if(!date)return;
    switchView('daily');
    show(date,'input');
    calendar.querySelector('input').focus({preventScroll:true});
   };
   const start=offsetDay(today,-59);
   if(!selected||selected<start||selected>today)selected=today;
   function show(date,focus=''){
    if(!date||date<start||date>today){calendar.querySelector('input').value=selected;return}
    selected=date;
    el.querySelector('.ml-bar strong').textContent=date+'の利用者数（推定）'+fmt(local.find(r=>r.day===date)?.uniques,'人');
    const calendarHadFocus=calendar.contains(document.activeElement);
    const expanded=panel.querySelector('[data-cloud]')?.open;
    const opened=focus?openedIn(panel):savedFolds;
    panel.innerHTML=trafficHTML(local,today,date,data.webAnalytics,data.sets[3],resolveName.basic);
    calendar.replaceChildren(panel.querySelector('.ml-dates'));
    panel.querySelector('.ml-main').append(members);
    history.querySelectorAll('[data-day]').forEach(b=>{
     if(b.dataset.day===date)b.setAttribute('aria-current','date');else b.removeAttribute('aria-current');
    });
    for(const key of opened)panel.querySelector('['+key+']').open=true;
    const cloud=panel.querySelector('[data-cloud]');
    if(cloud){
     const report=cloud.querySelector('[data-cloud-report]');
     const active=()=>turn===generation&&dialog===el&&allowed&&panel.contains(cloud);
     cloud.ontoggle=async()=>{
      if(!cloud.open||!active()||report.hasAttribute('aria-busy')||report.querySelector('table'))return;
      report.setAttribute('aria-busy','true');
      report.textContent='参考値を取得中…';
      try{
       const result=await call({action:'traffic',date});
       if(active())report.innerHTML=cloudTrafficHTML(result.rows,today,date,local);
      }catch{
       if(active())report.textContent='参考値を取得できませんでした。閉じて開き直すと再試行できます。';
      }finally{report.removeAttribute('aria-busy')}
     };
     if(expanded)cloud.open=true;
    }
    if(focus&&calendarHadFocus)(calendar.querySelector(focus+':not(:disabled)')||calendar.querySelector('input')).focus({preventScroll:true});
   }
   calendar.onchange=e=>{if(e.target.matches('input[type=date]'))void show(e.target.value,'input')};
   calendar.onclick=e=>{
    const button=e.target.closest('button');
    if(button?.hasAttribute('data-today'))void show(today,'input');
    else if(button?.dataset.offset)void show(offsetDay(selected,Number(button.dataset.offset)),`[data-offset="${button.dataset.offset}"]`);
   };
   show(selected);switchView(view);views.hidden=false;
  }
  async function load(section=current,index=page,saved=false){
   if(!allowed||dialog!==el)return;
   if(current==='overview'&&body.querySelector('[data-traffic]'))savedFolds=openedIn(body);
   views.hidden=calendar.hidden=true;
   views.onclick=calendar.onchange=calendar.onclick=null;
   calendar.replaceChildren();
   el.querySelector('.ml-bar strong').classList.toggle('ml-sr',section==='overview');
   current=section;page=index;body.dataset.report=section;
   el.scrollTop=0;
   if(more.offsetWidth&&el.querySelector('#ml-extra').contains(document.activeElement))more.focus({preventScroll:true});
   expand(false);
   more.classList.toggle('ml-current',items.slice(visibleCount).some(([k])=>k===section));
   const turn=++generation;
   el.querySelector('.ml-bar strong').textContent=section==='overview'?'利用状況':sections[section];
   el.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===section)));
   msg.textContent='読み込み中…';body.replaceChildren();
   try{
    const data=await call({action:'read',section,page:index});
    if(turn!==generation)return;
    const caption=section==='battles'?await waiting().catch(()=>null):null;
    if(turn!==generation)return;
    const names=section==='popular'?await resolveName().catch(()=>null):null;
    if(turn!==generation||!allowed||el!==dialog)return;
    body.innerHTML=reportHTML(section,data,names||((k,x)=>resolveName.basic(k,x)),caption,index);
    if(section==='battles'){
     const host=body.querySelector('[data-duel-review]');
     const valid=()=>turn===generation&&allowed&&dialog===el&&host.isConnected;
     const paint=(message='',open=false)=>{
      host.innerHTML=reviewPanel(reviewRows,diagnosticCounts());
      const details=host.querySelector('details:not(.duel-versions)');
      details.open=open;
      host.querySelector('[role=status]').textContent=message;
      const field=host.querySelector('[type=file]');
      field.onchange=async()=>{
       const file=field.files[0];if(!file)return;
       field.disabled=true;
       try{
        if(file.size>4000000)throw Error();
        const text=await file.text();if(!valid())return;
        reviewRows=importReviews(reviewRows,text).rows;
        paint('実戦記録を読み込みました。',true);
       }catch{if(valid())paint('形式、重複、判定と公式Q&AのURLを確認してください（4MBまで）。',true);}
      };
      for(const select of host.querySelectorAll('[data-case]'))select.onchange=()=>{
       if(!valid())return;
       const row=reviewRows.find(r=>r.id===select.dataset.case&&r.verdict==='incorrect');
       if(!row||!['investigating','resolved'].includes(select.value))return;
       row.resolution=select.value;
       const fixed=reviewRows.filter(r=>r.verdict==='incorrect'&&r.resolution==='resolved').length;
       select.closest('details').querySelector('summary').textContent='調査中 '+(reviewRows.filter(r=>r.verdict==='incorrect').length-fixed)+'件 ・ 修正済み '+fixed+'件';
       host.querySelector('[role=status]').textContent='状態を変更しました。終了前に記録を書き出してください。';
      };
      const download=host.querySelector('[data-review-download]');
      if(download)download.onclick=()=>{
       if(!valid())return;
       const a=document.createElement('a');
       a.href=URL.createObjectURL(new Blob([reviewRows.map(r=>JSON.stringify(r)).join('\n')],{type:'application/x-ndjson'}));
       a.download='duel-reviews.jsonl';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      };
      const form=host.querySelector('form');
      if(form)form.elements.namedItem('id').onchange=e=>{
       const row=reviewRows.find(x=>x.id===e.target.value);
       if(valid()&&row)form.querySelector('[data-review-facts]').textContent=reviewEvidence(row);
      };
      if(form)form.onsubmit=e=>{
       e.preventDefault();e.stopPropagation();if(!valid())return;
       const {id,qa,verdict}=Object.fromEntries(new FormData(form));
       const original=reviewRows.find(x=>x.id===id&&x.verdict==='pending');
       if(!original)return;
       try{
        reviewRows=importReviews(reviewRows,JSON.stringify({...original,qa:qa.trim(),
         verdict:verdict==='critical'?'incorrect':verdict,critical:verdict==='critical'})).rows;
        paint('判定を反映しました。終了前に記録を書き出してください。',true);
       }catch{host.querySelector('[role=status]').textContent='公式Q&Aの個別ページのURLを入力してください。';}
      };
     };
     paint();
    }
    if(section==='reach')bindReach(body,data.sets);
    if(section==='overview')bindTraffic(data,turn);
    msg.textContent=(saved?'保存しました。 ':'')+new Date().toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit'})+' 更新';
   }catch(err){if(turn===generation)msg.textContent=err.message}
  }
  el.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&more.getAttribute('aria-expanded')==='true'){
    e.preventDefault();expand(false);more.focus();
   }
  });
  el.addEventListener('click',e=>{
   if(!more.contains(e.target)&&!e.target.closest('#ml-extra'))expand(false);
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-dismiss'))el.close();
   else if(b===more)expand(more.getAttribute('aria-expanded')!=='true');
   else if(b.hasAttribute('data-reload'))void load();
   else if(b.dataset.section)void load(b.dataset.section,0);
   else if(b.dataset.page)void load(current,Number(b.dataset.page));
  });
  el.addEventListener('submit',async event=>{
   event.preventDefault();
   const f=event.target,submit=f.querySelector('button');
   if(submit.disabled||!allowed||el!==dialog)return;
   const value=Object.fromEntries(new FormData(f));
   for(const input of f.querySelectorAll('input[type=number]'))value[input.name]=input.valueAsNumber;
   if(f.dataset.save==='notice'&&!confirm(value.type==='非掲載'?'現在のお知らせを非掲載にしますか？':'次の内容を全員のトップに掲載しますか？\n\n'+value.title+'\n'+value.body))return;
   let key=f.dataset.save;
   if(key==='sales'&&Object.hasOwn(value,'tracking')){
    if(!/^[a-zA-Z0-9_-]{1,32}$/.test(value.tracking)||value.tracking==='decklab'){
     msg.textContent='decklab 以外の計測IDを半角英数字・ハイフン・下線で指定してください。';return;
    }
    key+=':'+value.tracking;
    delete value.tracking;
   }
   const turn=generation;
   submit.disabled=true;msg.textContent='保存中…';
   try{
    await call(f.dataset.ticket?{action:'resolve',id:f.dataset.ticket,status:value.status,previous:f.dataset.prev}:
     {action:'save',name:key,value,revision:Number(f.dataset.rev)});
    if(f.dataset.save==='notice')window.dispatchEvent(new Event('lab-notice'));
    if(turn===generation)await load(current,page,true);
   }catch(e){if(turn===generation){msg.textContent=e.message;submit.disabled=false;msg.scrollIntoView({block:'nearest'})}}
  });
  el.onclose=()=>{if(dialog===el){dialog=null;generation++}el.remove()};
  el.showModal();void load();
 }
 return {identity,mount};
}
