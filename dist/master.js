// Nothing private is bundled with the client. The Worker authorizes every read and write.
const sections={overview:'利用者',battles:'対戦',popular:'人気',reach:'集客',shop:'楽天',support:'お問い合わせ',site:'サイト管理'};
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
 members:[['at','確認日'],['total','Firebase 登録者総数']],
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
 return `<details><summary>${notice?'掲載内容を編集':'管理者が集計値を入力・更新'}</summary><form data-save="${name}" data-rev="${v.revision||0}">${html}<button type="submit">${notice?'掲載設定を保存':'集計値を保存'}</button></form></details>`;
}
function chart(rows,end){
 const map=new Map(rows.map(r=>[r.day,r.n]));
 const max=Math.max(100,...map.values());
 return '<div class="ml-chart">'+Array.from({length:14},(_,i)=>{
  const date=new Date(Date.parse(end)-(13-i)*86400000).toISOString().slice(0,10),n=map.get(date);
  return `<div title="${date}　${fmt(n)}"><small>${n??'–'}</small><i style="height:${n?Math.max(2,90*n/max):0}px"></i><small>${date.slice(-2)}</small></div>`;
 }).join('')+'</div>';
}
const offsetDay=(iso,n)=>new Date(Date.parse(iso)+n*86400000).toISOString().slice(0,10);
const trafficMetrics=[['visits','訪問数'],['views','ページ閲覧数'],['google','Google検索'],['bing','Bing検索'],['direct','直接・参照元不明']];
export function trafficHTML(rows,today,selected=today,source='local'){
 const previous=offsetDay(selected,-1),start=offsetDay(today,-59),live=selected===today;
 const col=(label,date)=>`<th scope="col">${label}<time datetime="${date}">${Number(date.slice(5,7))}/${Number(date.slice(8))}</time></th>`;
 const data=new Map(rows.map(r=>[r.day,r]));
 const cell=(key,date)=>{
  const n=data.get(date)?.[key];
  return `<td>${n==null?'<span aria-label="未計測">—</span>':fmt(n,'回')}</td>`;
 };
 const table=`<table aria-label="前日とのアクセス比較"><thead><tr><th scope="col">項目</th>${col(live?'昨日':'前日',previous)}${col(live?'今日':'選択日',selected)}</tr></thead>
 <tbody>${trafficMetrics.map(([key,label])=>`<tr><th scope="row">${label}</th>${cell(key,previous)}${cell(key,selected)}</tr>`).join('')}</tbody></table>`;
 const caption=source==='cloud'?'Cloudflare Web Analytics':source==='error'?'全体の取得に失敗。追加集計の参加分のみ表示':'追加集計の参加分のみ';
 return `<div class="ml-dates">
  <button data-offset="-1" aria-label="前の日へ" ${selected===start?'disabled':''}>‹</button>
  <input type="date" aria-label="比較する日付" min="${start}" max="${today}" value="${selected}">
  <button data-offset="1" aria-label="次の日へ" ${live?'disabled':''}>›</button>
  </div><div class="ml-traffic-meta"><span>${caption}</span>${live?'':'<button data-today>今日へ</button>'}</div>
  ${table}${note('日本時間・直近60日。— は未計測。'+(live?'今日は途中経過です。':''))}
  <details><summary>集計の見方</summary>${note('訪問数は外部からのアクセスと直接の訪問を数えます。ページ閲覧数はサイト内の移動も含みます。検索経由は参照元で判定するため、他のサイトからの訪問を含む合計とは差が出ます。')}${note(source==='cloud'?'マスターと確認したブラウザは次のページ読み込みから集計を停止します。過去の集計や判定前のアクセスは含まれます。データがない日や取得できない日は — で表示します。':'対戦アプリの追加集計に同意した方が対象です。紹介サイトはその集計にも同意した場合だけ含みます。全体の数値とは異なります。')}</details>`;
}
export function reportHTML(section,{sets,setting:v={},quota:q={}},name=(k,x)=>x,queue=null,page=0){
 const [a,b,c,d,e]=sets,one=a[0]||{};
 const ranks=(kind,title)=>box(title,list(a.filter(x=>x.kind===kind).map(x=>[name(kind,x.subject),fmt(x.n)])));
 if(section==='overview'){
  const n=one.today;
  return `<div class="ml-goal"><span>今日の利用者（参加ブラウザ）　${esc(one.day)}</span><strong>${n?fmt(n):'—'} <small> / 100</small></strong><progress max="100" value="${Math.min(n,100)}"></progress>
   <span>${n>=100?'目標達成！':n?'目標まであと '+(100-n):'今日の記録はまだありません'}</span></div>`+
   box('日別アクセス','<div data-traffic aria-live="polite">'+trafficHTML(d||[],one.day)+'</div>')+
   numbers([['昨日',fmt(one.yesterday||null)],['直近7日',fmt(one.week||null)],['直近30日',fmt(one.month||null)],['今日の初観測',fmt(n?one.fresh:null)],['今日の再訪',fmt(n?one.returning_count:null)],['登録者総数',fmt(v.total,'人')]])+
   box('14日間の推移',chart(b,one.day)+note('日本時間の日付。– は記録なし。最新の日次集計は '+(c[0]?.day||'未確認')+'。'))+
   box('登録者数',note(v.at?v.at+' 時点の手入力値です。':'Firebaseの管理画面で確認した総数を登録できます。')+form('members',v));
 }
 if(section==='battles'){
  const x=c[0],total=b.reduce((t,r)=>t+r.today,0);
  return numbers([['利用中の目安（5分以内）',fmt(one.active)],['ランダム対戦待ち',queue??'取得できません'],['今日の終了対戦',fmt(total)],['オンライン参加数（7日）',fmt(x.sessions)]])+
   box('終了した対戦モード',list(b.map(r=>[labels[r.mode]||r.mode,fmt(r.today)+' / '+fmt(r.n)]),'モード','今日 / 7日間'))+
   box('オンライン・7日間',numbers([['マッチング成功率',pct(x.paired,x.searches)],['成立までの平均',fmt(x.wait,'秒')],['対戦完了率',pct(x.finished,x.sessions)],['通信中断率',pct(x.disconnected,x.sessions)],['再戦率',pct(x.replay,x.sessions)],['参加ブラウザ',fmt(x.players)]])+note('オンラインは参加側ごとの記録です。中断には再接続した対戦も含みます。'));
 }
 if(section==='popular')return note('追加集計の参加者のみ・7日間。デッキは公開構築と40枚が一致したときだけ集計します。')+
  ranks('card','よく見られたカード')+ranks('deck','対戦に使われた公開デッキ')+ranks('search','検索結果から選ばれたカード')+
  box('レジェンド撃破率',list(b.map(x=>[name('legend',x.subject),pct(x.wins,x.games)+'（'+x.wins+'/'+x.games+'）']),'対戦相手','勝利 / 挑戦'))+
  box('連勝チャレンジ終了時の記録',list(a.filter(x=>x.kind==='streak').sort((x,y)=>parseInt(x.subject)-parseInt(y.subject)).map(x=>[x.subject+'勝',fmt(x.n)])));
 if(section==='reach'){
  const f=e[0];
  return numbers([['訪問（7日間）',fmt(one.visits)],['対戦開始率',pct(one.starts,one.visits)],['X専用リンク',fmt(one.via_x)],['Google経由の訪問',fmt(d.filter(x=>x.kind==='google').reduce((s,x)=>s+x.n,0)||null)]])+
   box('初日の対戦',numbers([['初対戦の開始率',pct(f.started,f.eligible)],['開始後の完了率',pct(f.finish,f.started)]])+note('昨日までの7日間に集計参加を始めたブラウザが対象です。'))+
   box('X投稿ごとの実績',list(b.map(x=>[x.post,x.n+' / '+x.starts]),'投稿コード','訪問 / 開始'))+
   box('閲覧されたページ',list(d.filter(x=>x.kind==='page').map(x=>[labels[x.subject]||x.subject,fmt(x.n)])))+
   box('最後に開いていた画面',list(c.map(x=>[labels[x.mode.slice(5)]||x.mode,fmt(x.n)]))+note('非表示になった日の最後の画面です。別タブへの切り替えも含みます。Google流入は参照元を判別できた範囲です。'));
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
  entry.innerHTML='<span aria-hidden="true">♛</span> 管理者メニュー <span aria-hidden="true">›</span>';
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
  el.innerHTML=`<div class="ml-head"><h2 id="ml-title">管理者メニュー</h2><button aria-label="閉じる" data-dismiss>×</button></div>
   <nav aria-label="管理項目">${Object.entries(sections).map(([k,s])=>`<button data-section="${k}">${s}</button>`).join('')}</nav>
   <div class="ml-bar"><strong></strong><button data-reload>更新</button></div>
   <p class="ml-msg" role="status"></p><div class="ml-body"></div>`;
  document.body.append(el);
  const body=el.querySelector('.ml-body'),msg=el.querySelector('.ml-msg');
  let current='overview',page=0;
  let selected='',trafficRequest=0;
  function bindTraffic(data,turn){
   const panel=body.querySelector('[data-traffic]'),today=data.sets[0][0].day;
   const start=offsetDay(today,-59);
   if(!selected||selected<start||selected>today)selected=today;
   async function show(date,focus=''){
    if(!date||date<start||date>today){panel.querySelector('input').value=selected;return}
    selected=date;
    const request=++trafficRequest;
    const renderTraffic=(rows,source)=>{
     if(request!==trafficRequest||turn!==generation||el!==dialog||!allowed)return;
     panel.innerHTML=trafficHTML(rows,today,date,source);
     if(focus)panel.querySelector(focus+':not(:disabled)')?.focus({preventScroll:true});
    };
    if(!data.webAnalytics){renderTraffic(data.sets[3]||[],'local');return}
    panel.innerHTML='<p class="ml-note">アクセスを取得中…</p>';
    try{
     const result=await call({action:'traffic',date});
     renderTraffic(result.rows,'cloud');
    }catch{renderTraffic(data.sets[3]||[],'error')}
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
   const turn=++generation;
   el.querySelector('.ml-bar strong').textContent=sections[section];
   el.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===section)));
   msg.textContent='読み込み中…';body.replaceChildren();
   try{
    const data=await call({action:'read',section,page:index});
    if(turn!==generation)return;
    const caption=section==='battles'?await waiting().catch(()=>null):null;
    if(turn!==generation)return;
    const names=section==='popular'?await resolveName().catch(()=>null):null;
    if(turn!==generation||!allowed||el!==dialog)return;
    body.innerHTML=reportHTML(section,data,names||((k,x)=>resolveName.basic(k,x)),caption,index)+
     (['overview','reach','battles','shop','popular'].includes(section)?note('利用者数は集計に参加したブラウザ単位です。同じ人でも端末が違えば別々に数えます。'):'');
    if(section==='overview')bindTraffic(data,turn);
    msg.textContent=(saved?'保存しました。 ':'')+new Date().toLocaleTimeString('ja-JP')+' 更新';
   }catch(err){if(turn===generation)msg.textContent=err.message}
  }
  el.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-dismiss'))el.close();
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
