import {excluded} from './growth.js?v=reach6';
// Daily counters only. Never generate a browser, user, session or match identifier.
const countedDay='decklab.insights.day';
export function counter(storage,send,guide=false,referrer=()=>document.referrer,allowed=()=>!excluded(storage),now=Date.now){
 const enabled=()=>allowed()&&storage.getItem('decklab.activity.v1')!=='null';
 async function page(data){
  if(!enabled())return;
  const today=new Date(now()+32400000).toISOString().slice(0,10);
  // The guide and the game share this one local date. It never leaves the device.
  try{
   if(storage.getItem(countedDay)!==today){
    storage.setItem(countedDay,today);
    data.first=true;
   }
  }catch{/* With no writable storage, count the page only. */}
  try{
   const result=await send(data);
   if(result?.ok!==false)return;
  }catch{/* Let the next page retry a failed first view. */}
  if(data.first&&storage.getItem(countedDay)===today)storage.removeItem(countedDay);
 }
 return (kind,subject)=>{
  try{
   if(!enabled())return;
   if(!['page','battle','card','search','item','deck','victory','loss','streak','error'].includes(kind)||
     typeof subject!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(subject))return;
   const data={kind,subject};
   if(kind==='page'){
    data.source=visitSource(referrer());
    const locks=globalThis.navigator?.locks;
    // Serialize first views from simultaneous tabs, without waiting for the network.
    if(locks?.request){
     let pending;
     return locks.request(countedDay,()=>{pending=page(data)}).then(()=>pending,()=>page(data)).catch(()=>{});
    }
    return page(data).catch(()=>{});
   }
   return Promise.resolve(send(data)).catch(()=>{});
  }catch{/* Counters must never interrupt navigation or play. */}
 };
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
  return counter(window.localStorage,data=>post('/api/insights',data),guide,undefined,allowed);
 }catch{}
}
function post(url,data){
 return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,body:JSON.stringify(data)});
}
// Only a category leaves the browser. Internal links count towards page views only.
export function visitSource(referrer){
 try{
  const host=new URL(referrer).hostname.toLowerCase().replace(/\.$/,'');
  if(!host)return 'direct';
  if(host==='duema-deck-lab.com')return 'internal';
  if(/^(www\.)?google\.(com|co\.jp)$/.test(host))return 'google';
  if(/(^|\.)bing\.com$/.test(host))return 'bing';
  return 'other';
 }catch{return 'direct'}
}
export function setupGuide(){
 directContact();
 const count=tracking(true);
 if(!count)return;
 const card=document.querySelector('.name-row .bookmark[data-card]')?.dataset.card;
 function visible(){
  if(document.visibilityState!=='visible')return;
  document.removeEventListener('visibilitychange',visible);
  const category=location.pathname.split('/')[1];
  count('page',card?'card':['guide','cards','decks'].includes(category)?category:category==='guides'?'products':'other');
  if(card)count('card',card);
 }
 document.addEventListener('visibilitychange',visible);visible();
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');
  if(!link)return;
  const row=link.closest('.result-row'),id=row?.querySelector('.bookmark')?.dataset.card;
  if(id&&link.matches('#results a.tile')&&document.querySelector('#filters [name=q]')?.value.trim())count('search',id);
  if(/^(?:hb|hbb|afl|item|search)\.(?:afl\.)?rakuten\.co\.jp$/.test(link.hostname)){
   const product=link.closest('[data-photo]')?.dataset.photo||id||card||link.closest('[data-id]')?.dataset.id;
   count('item',product||'other');
  }
 },true);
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
