// Opt-in per browser, never send account, deck or room identifiers.
const screens=['home','duel','endurance','offline','records','tournament','deck','account','online','online-match','editor','challenge','strongest','beginner','practice','battle','analysis','history','manual','replay'];
const key='decklab.activity.v1';
export function activityClient(storage,send,uuid=()=>crypto.randomUUID(),now=Date.now){
 const read=()=>{try{return JSON.parse(storage.getItem(key))}catch{return null}};
 const save=value=>{try{storage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 const pending=new Set();
 async function mark(member,mode='visit',game=''){
  try{
   const entry=read();
   if(!entry?.browser)return;
   const day=new Date(now()+32400000).toISOString().slice(0,10),audience=member?'member':'guest';
   const unique=day+audience;
   if(mode==='visit'&&(entry[unique]||pending.has(unique)))return;
   if(mode==='visit')pending.add(unique);
   try{
    const result=await send({browser:entry.browser,audience,mode,game:mode==='visit'?audience:game||uuid()});
    const current=read();
    if(result.ok&&mode==='visit'&&current?.browser===entry.browser){
     const fresh={browser:entry.browser,screens:current.screens===true,online:current.online===true,[unique]:true};
     if(current.funnel?.day===day)fresh.funnel=current.funnel;
     for(const k of ['member','guest'])if(current[day+k])fresh[day+k]=true;
     if(current.guide===true){
      fresh.guide=true;
      for(const k of ['guide-open','guide-arrival'])if(current[k]===day)fresh[k]=day;
     }
     save(fresh);
    }
   }finally{if(mode==='visit')pending.delete(unique)}
  }catch{/* Metrics must never interrupt play. */}
 }
 // Older consents cover only visits and matches until explicitly extended.
 let hidden=false;
 function visibility(isHidden,screen,member){
  if(!isHidden){hidden=false;return;}
  if(hidden||read()?.screens!==true||!screens.includes(screen))return;
  hidden=true;
  return mark(member,'last-'+screen,'last');
 }
 async function online(sample,kind,stage,seconds=0,rematch=false){
  try{
   const entry=read();
   if(entry?.browser&&entry.online===true)await send({browser:entry.browser,sample,kind,stage,seconds,rematch});
  }catch{/* Optional, no automatic retries. */}
 }
 function setGuide(on){
  const entry=read();
  if(!entry?.browser)return false;
  if(on)entry.guide=true;
  else {delete entry.guide;delete entry['guide-open'];delete entry['guide-arrival'];}
  return save(entry);
 }
 async function guide(arrival=false){
  const entry=read();
  if(!entry?.browser||entry.guide!==true)return;
  const day=new Date(now()+32400000).toISOString().slice(0,10);
  const mode=arrival?'guide-arrival':'guide-open';
  if(entry[mode]===day||entry['guide-arrival']===day||pending.has(mode))return;
  pending.add(mode);
  try{
   const result=await send({browser:entry.browser,game:'guide',audience:'guide',mode});
   const current=read();
   if(result.ok&&current?.guide===true&&entry.browser===current.browser)save({...current,[mode]:day});
  }catch{/* Navigation and play do not depend on this request. */}
  finally{pending.delete(mode)}
 }
 // Only new opt-ins. Scope to their first JST day. Session tokens stay local.
 let firstOnline=null;
 const today=()=>new Date(now()+32400000).toISOString().slice(0,10);
 function enroll(member){
  const entry=read();
  if(!entry?.browser||entry.funnel)return;
  firstOnline=null;
  if(save({...entry,funnel:{day:today()}}))return milestone('eligible',member);
 }
 async function milestone(mode,member,id='',onlineMatch=false){
  const entry=read(),f=entry?.funnel;
  if(!entry?.browser||f?.day!==today()||!['eligible','start','finish','save'].includes(mode)||f[mode])return;
  if(mode==='start'){
   if(!id)return;
   if(onlineMatch)firstOnline=id;
   f.first=onlineMatch?'online':id;
  }
  if(mode==='finish'&&(!id||!f.start||(onlineMatch?f.first!=='online'||firstOnline!==id:f.first!==id)))return;
  f[mode]=true;
  if(!save(entry))return;
  try{
   await send({browser:entry.browser,audience:member?'member':'guest',mode,game:'funnel'});
  }catch{/* This optional sample cannot block a match or a deck save. */}
 }
 return {enroll,milestone,mark,visibility,online,guide,setGuide,guideEnabled:()=>read()?.guide===true,onlineEnabled:()=>read()?.online===true,enabled:()=>!!read()?.browser,screensEnabled:()=>read()?.screens===true,
  set(on){hidden=false;return save(on?{...read(),browser:read()?.browser||uuid(),screens:true,online:true}:null)}};

}
export function fromGuide(referrer,origin){
 try{
  const url=new URL(referrer);
  return url.origin===origin&&/^\/(guide|cards|decks|guides|about|privacy|contact|terms|faq|updates)\//.test(url.pathname);
 }catch{return false}
}
export function siteActivity(){
 if(!globalThis.document?.querySelector('meta[name="decklab-activity"]')||location.origin!=='https://duema-deck-lab.com')return null;
 try{
  if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return null;
  return activityClient(window.localStorage,data=>fetch('/api/activity',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}));
 }catch{return null}
}
export function matchMode(b){
 return b.endurance?'streak':b.challengeId?'legend':b.strongestCPU?'strongest':b.tournamentId?'cup':b.ranked?'rank':b.offline?'event':'cpu';
}
