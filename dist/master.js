// Nothing private is bundled with the client. The Worker authorizes every read and write.
const sections={overview:'利用者',battles:'対戦',popular:'人気',reach:'集客',shop:'楽天',support:'お問い合わせ',site:'サイト管理'};
const menuIcons={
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
function form(name,v={}){
 const notice=name==='notice';
 const html=notice?`<label>掲載の種類<select name="type">${opts(['非掲載','お知らせ','メンテナンス','アップデート'],v.type)}</select></label>
 <label>タイトル<input name="title" maxlength="60" value="${esc(v.title)}"></label><label>本文<textarea name="body" rows="4" maxlength="400">${esc(v.body)}</textarea></label>
 ${note('掲載するとアプリのトップに全員向けに表示されます。メンテナンスは告知のみです。')}`:
 settings[name].map(([k,label])=>{
  const date=['at','since','until'].includes(k);
  return `<label>${label}<input name="${k}" required ${date?'type="date"':'type="number" inputmode="numeric" min="0" max="1000000000"'} value="${esc(v[k]??(date?day(k==='since'?6:0):''))}"></label>`;
 }).join('');
 return `<details><summary>${notice?'掲載内容を編集':name==='members'?'登録数を編集':'集計値を入力・更新'}</summary><form data-save="${name}" data-rev="${v.revision||0}">${name==='members'?'<a href="https://console.firebase.google.com/project/duema-deck-lab/authentication/users" target="_blank" rel="noopener noreferrer">Firebaseで総数を確認 ↗</a>':''}${html}<button type="submit">${notice?'掲載設定を保存':'集計値を保存'}</button></form></details>`;
}
function chart(rows,end){
 const map=new Map(rows.map(r=>[r.day,r.n]));
 const max=Math.max(1,...map.values());
 return '<div class="ml-chart">'+Array.from({length:14},(_,i)=>{
  const date=new Date(Date.parse(end)-(13-i)*86400000).toISOString().slice(0,10),n=map.get(date);
  return `<div title="${date}　${fmt(n)}" aria-label="${date}　${fmt(n)}" role="img"><small>${n??'–'}</small><i style="height:${n?Math.max(3,52*n/max):0}px"></i><small>${date.slice(-2)}</small></div>`;
 }).join('')+'</div>';
}
const offsetDay=(iso,n)=>new Date(Date.parse(iso)+n*86400000).toISOString().slice(0,10);
const trafficMetrics=[['uniques','利用者数（推定）'],['visits','訪問回数'],['views','ページ閲覧数'],['google','Google検索'],['bing','Bing検索'],['direct','直接・参照元不明']];
function trafficShare(row,date){
 if(!row||!row.visits||![row.google,row.bing,row.direct].every(Number.isSafeInteger))return '';
 const rest=row.visits-row.google-row.bing-row.direct;
 if(rest<0)return '';
 const sources=[['Google',row.google],['Bing',row.bing],['直接・不明',row.direct],['その他',rest]];
 const bars=sources.map(([,n],i)=>n?`<i class="ml-source-${i}" style="flex:${n}"></i>`:'').join('');
 const legend=sources.map(([label,n],i)=>n?`<span><i class="ml-source-${i}"></i>${label} <b>${pct(n,row.visits)}</b></span>`:'').join('');
 return `<div class="ml-share"><h4>${esc(date.slice(5).replace('-','/'))} の訪問元</h4><div aria-hidden="true">${bars}</div><div>${legend}</div></div>`;
}
export function trafficHTML(rows,today,selected=today,source='local',local=rows){
 const previous=offsetDay(selected,-1),start=offsetDay(today,-59),live=selected===today;
 const col=(label,date)=>`<th scope="col">${label}<time datetime="${date}">${Number(date.slice(5,7))}/${Number(date.slice(8))}</time></th>`;
 const data=new Map(rows.map(r=>[r.day,r]));
 // A Cloudflare row may be absent even though first-party counts are available.
 const uniques=new Map(local.map(r=>[r.day,r.uniques]));
 const cell=(key,date)=>{
  const n=key==='uniques'?uniques.get(date):data.get(date)?.[key];
  return `<td>${n==null?'<span aria-label="未計測">—</span>':fmt(n,key==='uniques'?'人':'回')}</td>`;
 };
 const table=`<table aria-label="前日とのアクセス比較"><thead><tr><th scope="col">項目</th>${col(live?'昨日':'前日',previous)}${col(live?'今日':'選択日',selected)}</tr></thead>
 <tbody>${trafficMetrics.map(([key,label])=>`<tr><th scope="row">${label}</th>${cell(key,previous)}${cell(key,selected)}</tr>`).join('')}</tbody></table>`;
 const caption=source==='cloud'?'Cloudflare Web Analytics':source==='error'?'Cloudflare取得失敗・サイト内集計を表示':'サイト内集計';
 return `<div class="ml-dates">
  <button data-offset="-1" aria-label="前の日へ" ${selected===start?'disabled':''}>‹</button>
  <input type="date" aria-label="比較する日付" min="${start}" max="${today}" value="${selected}">
  <button data-offset="1" aria-label="次の日へ" ${live?'disabled':''}>›</button>
  </div><div class="ml-traffic-meta"><span>${caption}</span>${live?'':'<button data-today>今日へ</button>'}</div>
  ${table}${trafficShare(data.get(selected),selected)}${note('利用者数はサイト内集計による推定です。日本時間・直近60日。— は未計測。'+(live?'今日は途中経過です。':''))}
  <details class="ml-definitions"><summary>集計の見方</summary>
   <h4>利用者数（推定）</h4>
   ${note('対戦アプリと紹介サイトを合わせ、同じブラウザを日本時間で1日1回数えます。端末やブラウザを変えたり、保存データを消したりすると、同じ人でも別に数えます。')}
   <h4>訪問回数</h4>
   ${note('検索や外部リンク、ブックマークなどからサイトに来た回数です。同じ人の再訪も含みます。サイト内でのページ移動は含みません。')}
   <h4>ページ閲覧数</h4>
   ${note('ページが表示された合計回数です。サイト内の移動や再読み込みも含みます。1回の訪問で3ページを開くと3回です。')}
   <h4>登録アカウント数</h4>
   ${note('Firebaseで最後に確認した登録総数からマスター1件を除いた数です。手動で更新するため、日付を切り替えても変わりません。')}
   ${note(source==='cloud'?'マスターと確認したブラウザは次のページ読み込みから集計を停止します。過去の集計や判定前のアクセスは含まれます。データがない日や取得できない日は — で表示します。':'マスターや集計を停止したブラウザを除くサイト内の記録です。')}</details>`;
}
function uniqueSummary(rows,today,date=today){
 const n=rows.find(r=>r.day===date)?.uniques;
 const label=date===today?'今日':date.slice(5).replace('-','/');
 return `<h3>利用者数（推定）<small>${label}</small></h3>
  <strong>${n==null?'<span aria-label="未計測">—</span>':fmt(n)+'<small>人</small>'}</strong>`;
}
function visitSummary(rows,today,date=today){
 const visits=rows.find(r=>r.day===date)?.visits;
 const label=date===today?'今日':date.slice(5).replace('-','/');
 return `<h3>${icon('pulse')}${label}の訪問回数</h3>
  <strong>${visits==null?'—':fmt(visits)+'<small>回</small>'}</strong>
  <span>のべ・再訪を含む</span>`;
}
function overview(one,record,rows){
 // The private setting stores the full Firebase count, including the single master.
 const total=record.total,known=Number.isSafeInteger(total)&&total>=0;
 const members=known?fmt(Math.max(0,total-1)):'—';
 const verified=known&&record.at?`<time datetime="${esc(record.at)}">${esc(record.at.replaceAll('-','/'))}</time> 確認`:'確認日未登録';
 const account=`<div class="ml-summary">
  <div data-uniques>${uniqueSummary(rows,one.day)}</div>
  <div class="ml-pair">
   <div class="ml-members"><h3>${icon('people')}登録アカウント数</h3>
    <strong>${members}${known?'<small>件</small>':''}</strong>
    <span>マスターを除く</span>
   </div>
   <div class="ml-visits" data-visits>${visitSummary(rows,one.day)}</div>
  </div>
  <div class="ml-register">
   <span>${known?'Firebase 総数 '+fmt(total,'件'):'登録数は未入力'}<small>${verified} · 手入力</small></span>
   ${form('members',record)}
  </div>
 </div>`;
 const sum=days=>{
  const values=rows.filter(r=>r.day>=offsetDay(one.day,1-days)&&r.day<=one.day&&r.views!=null);
  return values.length?fmt(values.reduce((n,r)=>n+r.views,0),'回'):'—';
 };
 const timeline=box('日別の推移',
  '<h4>利用者数（推定）・直近14日間</h4>'+chart(rows.map(r=>({day:r.day,n:r.uniques})),one.day)+
  '<h4>ページ閲覧数</h4>'+
  numbers([['今日',sum(1)],['直近7日',sum(7)],['直近30日',sum(30)]])+
  '<h4>ページ閲覧数・直近14日間</h4>'+chart(rows.map(r=>({day:r.day,n:r.views})),one.day)+
  note('サイト内集計・日本時間。記録のある日だけの合計です。Cloudflareとは集計方法が異なります。'));
 return `<div class="ml-overview">${account}<section class="ml-daily"><h3>日別アクセス</h3>
  <div data-traffic aria-live="polite">${trafficHTML(rows,one.day)}</div></section>${timeline}</div>`;
}
export function reportHTML(section,{sets,setting:v={},quota:q={}},name=(k,x)=>x,queue=null,page=0){
 const [a,b,c,d]=sets,one=a[0]||{};
 const ranks=(kind,title)=>box(title,list(a.filter(x=>x.kind===kind).map(x=>[name(kind,x.subject),fmt(x.n)])));
 if(section==='overview')return overview(one,v,b);
 if(section==='battles'){
  const total=a.reduce((t,r)=>t+r.today,0);
  return numbers([['今日の終了対戦',fmt(total,'戦')],['ランダム対戦待ち',queue??'取得できません']])+
   box('終了した対戦モード',list(a.map(r=>[labels[r.mode]||r.mode,fmt(r.today)+' / '+fmt(r.n)]),'モード','今日 / 7日間')+
   note('オンラインは部屋を作った側からのみ集計します。'));
 }
 if(section==='popular')return note('直近7日間。デッキは公開構築と40枚が一致したときだけ集計します。')+
  ranks('card','よく見られたカード')+ranks('deck','対戦に使われた公開デッキ')+ranks('search','検索結果から選ばれたカード')+
  box('レジェンド撃破率',list(b.map(x=>[name('legend',x.subject),pct(x.wins,x.games)+'（'+x.wins+'/'+x.games+'）']),'対戦相手','勝利 / 挑戦'))+
  box('連勝チャレンジ終了時の記録',list(a.filter(x=>x.kind==='streak').sort((x,y)=>parseInt(x.subject)-parseInt(y.subject)).map(x=>[x.subject+'勝',fmt(x.n)])));
 if(section==='reach'){
  const sources={direct:'直接・参照元不明',google:'Google検索',bing:'Bing検索',other:'その他のサイト'};
  const referrals=a.filter(x=>x.kind==='source'&&x.subject!=='internal');
  return box('訪問元・7日間',list(referrals.map(x=>[sources[x.subject]||x.subject,fmt(x.n,'回')]),'参照元','訪問回数')+
   note('サイト内集計。サイト内の移動を除き、同じ人の再訪も数えます。'))+
   box('閲覧されたページ・7日間',list(a.filter(x=>x.kind==='page').map(x=>[labels[x.subject]||x.subject,fmt(x.n,'回')]),'ページ','ページ閲覧数'));
 }
 if(section==='shop')return box('楽天へのクリック・7日間',numbers([['サイト内の計測',fmt(b[0]?.n)]])+list(a.map(x=>[name('item',x.subject),fmt(x.n)]),'商品・カード','クリック'))+
  box('楽天レポート · decklab',note(v.since?v.since+' 〜 '+v.until+' の手入力値':'楽天の計測ID「decklab」の期間合計を入力してください。')+
  numbers([['クリック',fmt(v.clicks)],['注文',fmt(v.orders)],['購入率',pct(v.orders,v.clicks)],['売上',fmt(v.sales,'円')],['報酬',fmt(v.rewards,'円')]])+form('sales',v));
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

export function createMaster({token,waiting,resolveName,fetcher=fetch,onAccess=()=>{}}){
 let uid='',allowed=false,epoch=0,dialog=null,entry=null,generation=0,lastCheck=0;
 function clear(){
  allowed=false;epoch++;generation++;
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
  const items=Object.entries(sections);
  const buttons=rows=>rows.map(([k,s])=>`<button data-section="${k}">${s}</button>`).join('');
  el.innerHTML=`<header class="ml-head">
    <div class="ml-top"><h2 id="ml-title">${icon('grid')}管理者メニュー</h2>
     <button data-reload aria-label="更新">${icon('refresh')}</button><button aria-label="閉じる" data-dismiss>${icon('close')}</button></div>
    <nav aria-label="管理項目">${buttons(items.slice(0,4))}
     <button data-more aria-controls="ml-extra" aria-expanded="false">その他${icon('down')}</button>
     <div id="ml-extra">${buttons(items.slice(4))}</div>
    </nav>
   </header>
   <div class="ml-bar"><strong></strong><span class="ml-msg" role="status"></span></div>
   <div class="ml-body"></div>`;
  document.body.append(el);
  const body=el.querySelector('.ml-body'),msg=el.querySelector('.ml-msg');
  const more=el.querySelector('[data-more]');
  function expand(open){
   more.setAttribute('aria-expanded',String(open));
  }
  let current='overview',page=0;
  let selected='',trafficRequest=0;
  function bindTraffic(data,turn){
   const panel=body.querySelector('[data-traffic]'),visits=body.querySelector('[data-visits]'),today=data.sets[0][0].day;
   const unique=body.querySelector('[data-uniques]'),local=data.sets[1]||[];
   const start=offsetDay(today,-59);
   if(!selected||selected<start||selected>today)selected=today;
   async function show(date,focus=''){
    if(!date||date<start||date>today){panel.querySelector('input').value=selected;return}
    selected=date;
    unique.innerHTML=uniqueSummary(local,today,date);
    const request=++trafficRequest;
    const renderTraffic=(rows,source)=>{
     if(request!==trafficRequest||turn!==generation||el!==dialog||!allowed)return;
     const panelHadFocus=panel.contains(document.activeElement);
     panel.removeAttribute('aria-busy');
     visits.innerHTML=visitSummary(rows,today,date);
     panel.innerHTML=trafficHTML(rows,today,date,source,local);
     if(focus&&panelHadFocus)(panel.querySelector(focus+':not(:disabled)')||panel.querySelector('input')).focus({preventScroll:true});
    };
    if(!data.webAnalytics){renderTraffic(local,'local');return}
    visits.innerHTML=visitSummary([],today,date);
    panel.setAttribute('aria-busy','true');
    const caption=panel.querySelector('.ml-traffic-meta span');
    if(caption)caption.textContent='アクセスを取得中…';
    try{
     const result=await call({action:'traffic',date});
     renderTraffic(result.rows,'cloud');
    }catch{renderTraffic(local,'error')}
   }
   panel.onchange=e=>{if(e.target.matches('input[type=date]'))void show(e.target.value,'input')};
   panel.onclick=e=>{
    const button=e.target.closest('button');
    if(button?.hasAttribute('data-today'))void show(today,'input');
    else if(button?.dataset.offset)void show(offsetDay(selected,Number(button.dataset.offset)),`[data-offset="${button.dataset.offset}"]`);
   };
   void show(selected);
  }
  async function load(section=current,index=page,saved=false){
   if(!allowed||dialog!==el)return;
   current=section;page=index;
   el.scrollTop=0;
   if(more.offsetWidth&&el.querySelector('#ml-extra').contains(document.activeElement))more.focus({preventScroll:true});
   expand(false);
   more.classList.toggle('ml-current',items.slice(4).some(([k])=>k===section));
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
    if(section==='overview'){
     const date=data.sets[0][0].day;
     el.querySelector('.ml-bar strong').textContent='利用状況　'+Number(date.slice(5,7))+'月'+Number(date.slice(8))+'日';
     bindTraffic(data,turn);
    }
    msg.textContent=(saved?'保存しました。 ':'')+new Date().toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit'})+' 更新';
   }catch(err){if(turn===generation)msg.textContent=err.message}
  }
  el.addEventListener('click',e=>{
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
   const turn=generation;
   submit.disabled=true;msg.textContent='保存中…';
   try{
    await call(f.dataset.ticket?{action:'resolve',id:f.dataset.ticket,status:value.status,previous:f.dataset.prev}:
     {action:'save',name:f.dataset.save,value,revision:Number(f.dataset.rev)});
    if(f.dataset.save==='notice')window.dispatchEvent(new Event('lab-notice'));
    if(turn===generation)await load(current,page,true);
   }catch(e){if(turn===generation){msg.textContent=e.message;submit.disabled=false;msg.scrollIntoView({block:'nearest'})}}
  });
  el.onclose=()=>{if(dialog===el){dialog=null;generation++}el.remove()};
  el.showModal();void load();
 }
 return {identity,mount};
}
