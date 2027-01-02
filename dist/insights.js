import {excluded,postCode} from './growth.js?v=reach6';
// The popup may complete before or after the master check. Match only in memory.
export function registrationGate(current){
 let created,verified;
 function flush(){
  if(!created||created!==verified)return;
  created=null;
  const count=current();
  count?.('signup','google');
  count?.('milestone','registration');
 }
 return {
  created(id){created=id;flush()},
  access(id,master){
   verified=master?null:id;
   if(!verified||created!==id)created=null;
   flush();
  },
  reset(){created=verified=null}
 };
}
// Day flags are shared by the guide and app. No account or browser identifier.
const countedDay='decklab.insights.day',channels='decklab.insights.sources';
export function counter(storage,send,guide=false,referrer=()=>document.referrer,allowed=()=>!excluded(storage),now=Date.now,search=()=>globalThis.location?.search||''){
 // Match tokens stay in memory. No game, room or account key is sent.
 let openingGame;
 const cohortKey='decklab.insights.cohort';
 const enabled=()=>allowed()&&storage.getItem('decklab.activity.v1')!=='null';
 const today=()=>new Date(now()+32400000).toISOString().slice(0,10);
 function read(day){
  try{
   const v=JSON.parse(storage.getItem(channels));
   if(v?.day===day&&Array.isArray(v.seen))return v;
  }catch{}
  return {day,seen:[]};
 }
 async function record(data,game){
  if(!enabled())return;
  const day=today(),state=read(day),start=data.kind!=='page';
  const previous=storage.getItem(countedDay);
  if(data.kind==='interaction'){
   if(previous!==day||data.subject!=='active')return;
   if(state.interacted)return true;
   state.interacted=true;
  }else if(data.kind==='player'){
   if(guide||state.player||data.subject!=='start')return;
   state.player=true;
  }else if(data.kind==='milestone'){
   if(guide||previous!==day||!state.entrant||!state.cohort)return;
   if(data.subject==='registration'&&!state.registered)state.registered=true;
   else if(data.subject==='finish'&&state.played&&!state.finished&&game&&game===openingGame)state.finished=true;
   else return;
  }else if(data.kind==='debut'){
   if(guide||previous!==day||!state.entrant||state.played)return;
   state.played=true;openingGame=game;
   data.subject='start';
  }else if(start){
   if(guide||!state.seen.includes('x')||state.started)return;
   data.subject=postCode(state.post)||'untagged';
   state.started=true;
  }else{
   if(previous!==day){
    try{
     storage.setItem(countedDay,day);
     data.first=true;
     if(previous==null){data.visitor='new';state.entrant=true;data.funnel=true;
      storage.setItem(cohortKey,day);state.cohort=true;data.followup='first';}
     else if(/^\d{4}-\d{2}-\d{2}$/.test(previous)&&previous<day&&
       new Date(previous).toISOString().slice(0,10)===previous){
       data.visitor='returning';
       const age=(Date.parse(day)-Date.parse(storage.getItem(cohortKey)))/86400000;
       if(age===1||age===7)data.followup='d'+age;
       if(age>7)storage.removeItem(cohortKey);
     }
    }catch{/* Storage unavailable or an unreadable prior date. */}
   }
   if(data.source!=='internal'&&!state.seen.includes(data.source)){
    state.seen.push(data.source);
    data.firstSource=true;
    if(data.source==='x')state.post=data.post||'';
   }
  }
  const before=storage.getItem(channels),after=JSON.stringify(state);
  try{if(after!==before)storage.setItem(channels,after)}
  catch{if(start)return;delete data.firstSource;delete data.funnel;delete data.followup}
  try{
   const result=await send(data);
   if(result?.ok!==false)return data.kind==='interaction'?true:undefined;
  }catch{/* A later visit can retry failed marks. */}
  if(data.first&&storage.getItem(countedDay)===day){
   if(previous==null)storage.removeItem(countedDay);else storage.setItem(countedDay,previous);
  }
  if(storage.getItem(channels)===after){
   if(before===null)storage.removeItem(channels);else storage.setItem(channels,before);
  }
 }
 return (kind,subject,topic,area)=>{
  try{
   if(!enabled())return;
   if(kind==='interaction'||kind==='player'||kind==='page'||kind==='xStart'||kind==='debut'||kind==='milestone'){
    const game=kind==='debut'?subject:kind==='milestone'?topic:null;
    const data={kind,subject:kind==='debut'?'start':subject};
    if(kind==='page'){
     if(guide&&topic!==undefined){
      data.guide=true;
      if(topic)data.topic=topic;
      if(subject==='card'&&area)data.card=area;
     }
     const params=new URLSearchParams(search()),post=postCode(params.get('dlx'));
     data.source=visitSource(referrer());
     if(data.source!=='internal'&&(post||['x','twitter'].includes(params.get('utm_source')?.toLowerCase())))data.source='x';
     if(data.source==='x'&&post)data.post=post;
    }
    // Background requests only. Resolve the first X arrival before an immediate quick game.
    const locks=globalThis.navigator?.locks;
    return (locks?.request?locks.request(countedDay,()=>record(data,game)):record(data,game)).catch(()=>{});
   }
   if(kind==='signup'&&!guide&&subject==='google')return Promise.resolve(send({kind,subject})).catch(()=>{});
   if(!['battle','card','search','item','deck','victory','loss','streak','error','guideExit','buyView','buyClick'].includes(kind)||
     typeof subject!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(subject))return;
   const extra=guide&&kind==='guideExit'&&area?{area,...(topic?{context:topic}:{})}:{};
   return Promise.resolve(send({kind,subject,...extra})).catch(()=>{});
  }catch{/* Counters must never interrupt navigation or play. */}
 };
}
// Only the first trusted action per browser/day is sent. Never transmit the
// target, typed text, pointer position or a browser identifier.
export function observeInteraction(doc,count){
 let busy=false,done='';
 async function onAction(event){
  if(!event.isTrusted||doc.visibilityState!=='visible'||busy||
    (event.type==='keydown'&&(event.repeat||event.ctrlKey||event.metaKey||event.altKey||
     ['Shift','Control','Alt','Meta','CapsLock','Tab'].includes(event.key))))return;
  const day=new Date(Date.now()+32400000).toISOString().slice(0,10);
  if(done===day)return;
  busy=true;
  try{if(await count('interaction','active'))done=day}finally{busy=false}
 }
 for(const type of ['click','keydown'])doc.addEventListener(type,onAction,{capture:true,passive:true});
}
export function tracking(guide=false,allowed){
 try{
  if(!document.querySelector('meta[name="decklab-activity"]')||location.origin!=='https://duema-deck-lab.com')return;
  // Discard obsolete identifiers. Keep the explicit stop marker from older versions.
  const old=localStorage.getItem('decklab.activity.v1');
  if(old&&old!=='null')localStorage.removeItem('decklab.activity.v1');
  try{
   sessionStorage.removeItem('decklab.activity.v1.post');
   sessionStorage.removeItem('decklab.online.sample');
  }catch{}
  if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  const nav=performance.getEntriesByType('navigation')[0]?.type;
  const repeat=nav==='reload'||nav==='back_forward';
  const query=repeat?'':location.search;
  const count=counter(window.localStorage,data=>{
   if(data.kind==='page'){
    data.automated=navigator.webdriver===true;
    data.interactive=true;
   }else if(navigator.webdriver===true)return {ok:true};
   return post('/api/insights',data);
  },guide,
   ()=>repeat?location.origin:document.referrer,allowed,Date.now,()=>query);
  if(navigator.webdriver!==true)observeInteraction(document,count);
  return count;
 }catch{}
}
function post(url,data){
 return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,signal:AbortSignal.timeout(8000),body:JSON.stringify(data)});
}
// Only a category leaves the browser. The server distinguishes a new day's first internal view.
export function visitSource(referrer){
 try{
  const host=new URL(referrer).hostname.toLowerCase().replace(/\.$/,'');
  if(!host)return 'direct';
  if(host==='duema-deck-lab.com')return 'internal';
  if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host))return 'x';
  if(/^(www\.)?google\.(com|co\.jp)$/.test(host))return 'google';
  if(/(^|\.)bing\.com$/.test(host))return 'bing';
  return 'other';
 }catch{return 'direct'}
}
// A placement contributes at most one impression and one click per page.
export function observeBuyButtons(doc,count){
 const seen=new Set(),clicked=new Set();
 const slot=a=>a.id==='quick-product'?'top':a.id==='product'?'detail':a.matches?.('.buy-row .store-link')?'list':null;
 const show=key=>{if(key&&!seen.has(key)){seen.add(key);count('buyView',key)}};
 const click=a=>{
  const key=slot(a);
  if(!key||clicked.has(key)||!observer)return;
  show(key);clicked.add(key);count('buyClick',key);
 };
 let observer;
 if(typeof IntersectionObserver==='function'){
  observer=new IntersectionObserver(rows=>{
   if(doc.visibilityState!=='visible')return;
   for(const r of rows)if(r.isIntersecting&&r.intersectionRatio>=.5&&r.target.href){
    show(slot(r.target));observer.unobserve(r.target);
   }
  },{threshold:.5});
  const scan=()=>{
   observer.disconnect();
   if(doc.visibilityState==='visible')for(const a of doc.querySelectorAll('#quick-product,#product,.buy-row .store-link')){
    if(!seen.has(slot(a)))observer.observe(a);
   }
  };
  scan();
  doc.addEventListener('visibilitychange',scan);
  const basket=doc.getElementById('shopping');
  if(basket&&typeof MutationObserver==='function')new MutationObserver(scan).observe(basket,{childList:true});
 }
 return click;
}
export function setupGuide(){
 directContact();
 const count=tracking(true);
 if(!count)return;
 const card=document.querySelector('.name-row .bookmark[data-card]')?.dataset.card;
 const category=location.pathname.split('/')[1];
 const area=card?'card':['guide','cards','decks'].includes(category)?category:category==='guides'?'products':'other';
 const article=document.querySelector('meta[name="guide-topic"]')?.content||'';
 function visible(){
  if(document.visibilityState!=='visible')return;
  document.removeEventListener('visibilitychange',visible);
  count('page',area,article,card);
  if(card)count('card',card);
 }
 document.addEventListener('visibilitychange',visible);visible();
 const buyClick=observeBuyButtons(document,count);
 const exits=new Set();
 function exit(kind){
  if(exits.has(kind))return;
  exits.add(kind);
  count('guideExit',kind,card||article,area);
 }
 function activate(event){
  // Red buttons may delegate to a signed image. Count the trusted gesture only.
  if(!event.isTrusted||(event.type==='auxclick'&&event.button!==1))return;
  const link=event.target.closest?.('a[href]');
  if(!link)return;
  if(link.origin===location.origin&&link.pathname==='/')exit('app');
  const row=link.closest('.result-row'),id=row?.querySelector('.bookmark')?.dataset.card;
  if(id&&link.matches('#results a.tile')&&document.querySelector('#filters [name=q]')?.value.trim())count('search',id);
  if(/^(?:hb|hbb|afl|item|search)\.(?:afl\.)?rakuten\.co\.jp$/.test(link.hostname)){
   buyClick(link);exit('shop');
   const product=link.closest('[data-sku]')?.dataset.sku||link.closest('[data-photo]')?.dataset.photo||
    link.closest('.spot')?.querySelector('[data-card]')?.dataset.card||
    (card&&document.getElementById('edition')?.value)||id||card||link.closest('[data-id]')?.dataset.id;
   count('item',product||'other');
  }
 }
 document.addEventListener('click',activate,true);
 document.addEventListener('auxclick',activate,true);
}
function directContact(){
 const form=document.getElementById('report-fields');
 if(!form||!document.querySelector('meta[name="decklab-activity"]'))return;
 const section=document.createElement('details');
 section.className='contact-info';
 section.innerHTML=`<summary>メールを使わずに送信する</summary>
 <p>返信不要の報告・お問い合わせ専用です。連絡先、名前、ルームコードなどの個人情報は入力しないでください。管理者が確認し、90日間保管します。</p>
 <form><label>種類<select name="category"><option>カード不具合</option><option>対戦エラー</option><option>お問い合わせ</option></select></label>
 <label>カード名<input name="card" maxlength="160"></label>
 <label>内容<textarea name="detail" rows="5" maxlength="1200" required></textarea></label>
 <label><input type="checkbox" required> この欄の内容を運営者に送信することに同意します</label>
 <button type="submit">サイトから送信</button><p role="status"></p></form>`;
 form.after(section);
 const input=section.querySelector('form'),button=input.querySelector('button'),status=input.querySelector('[role=status]');
 section.ontoggle=()=>{
  if(!section.open||input.elements.detail.value||input.elements.card.value)return;
  input.elements.card.value=form.elements.card.value;
  input.elements.detail.value=form.elements.problem.value;
 };
 input.onsubmit=async e=>{
  e.preventDefault();
  if(button.disabled)return;
  const data=Object.fromEntries(new FormData(input));
  if(!data.detail.trim()||data.category==='カード不具合'&&!data.card.trim()){
   status.textContent='内容と、カード不具合の場合はカード名を入力してください。';return;
  }
  button.disabled=true;status.textContent='送信中…';
  try{
   const res=await post('/api/inbox',data);
   if(!res.ok||!(await res.json()).ok)throw Error();
   input.reset();status.textContent='送信しました。ありがとうございます。';
  }catch{status.textContent='送信を確認できませんでした。時間をおくか、メールでお送りください。'}
  finally{button.disabled=false}
 };
}
export function streakGroup(n){
 return n>=100?'100':n>=50?'50-99':n>=20?'20-49':n>=10?'10-19':n>=5?'5-9':n>=1?'1-4':'0';
}
export function homeNotice(){
 let last=0,data=null,turn=0;
 function mount(){
  document.querySelector('.ml-news')?.remove();
  const title=document.querySelector('.dashboard-title');
  if(!data||!title)return;
  const el=document.createElement('aside'),head=document.createElement('strong'),text=document.createElement('p');
  el.className='ml-news';head.textContent=data.type+'　'+data.title;text.textContent=data.body;
  el.append(head,text);title.after(el);
 }
 async function load(){
  mount();
  if(Date.now()-last<60000)return;
  const current=++turn;last=Date.now();
  try{
   const res=await fetch('/api/notice',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
   if(!res.ok)return;
   const v=await res.json();
   if(turn===current){data=v;mount()}
  }catch{}
 }
 window.addEventListener('lab-notice',()=>{last=0;void load()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.querySelector('.dashboard-title'))void load()});
 return load;
}
