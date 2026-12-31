// Opt-in per browser, never send account, deck or room identifiers.
const screens=['home','duel','endurance','offline','records','tournament','deck','account','online','online-match','editor','challenge','strongest','beginner','practice','battle','analysis','history','manual','replay'];
const key='decklab.activity.v1';
// Only an opt-out bit is shared with the guide and other tabs. Never use it for access control.
export const exclusionKey='decklab.activity.exclude';
export function excluded(storage){
 try{return storage.getItem(exclusionKey)==='1'}catch{return true}
}
export function measurementGate(storage){
 let blocked=true;
 return {
  pause(){blocked=true},
  resolve(master){
   blocked=master;
   try{
    if(master)storage.setItem(exclusionKey,'1');
    else storage.removeItem(exclusionKey);
   }catch{/* An unavailable store must not interrupt play. */}
  },
  allowed:()=>!blocked&&!excluded(storage)
 };
}
export function activityClient(storage,send,uuid=()=>crypto.randomUUID(),now=Date.now,source='',tab=null,allowed=()=>!excluded(storage)){
 const read=()=>{try{return JSON.parse(storage.getItem(key))}catch{return null}};
 const save=value=>{try{storage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 const pending=new Set();
 async function mark(member,mode='visit',game=''){
  if(!allowed())return;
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
     if(current.journey===true)fresh.journey=true;
     if(current.extras===true)fresh.extras=true;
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
  if(!allowed())return;
  try{
   const entry=read();
   if(entry?.browser&&entry.online===true)await send({browser:entry.browser,sample,kind,stage,seconds,rematch});
  }catch{/* Optional, no automatic retries. */}
 }
 function setGuide(on){
  const entry=read();
  if(!entry?.browser)return false;
  if(on)entry.guide=true;
  else {clearPost();delete entry.guide;delete entry['guide-open'];delete entry['guide-arrival'];}
  return save(entry);
 }
 async function guide(arrival=false){
  if(!allowed())return;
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
 // A public X link can identify a post, never a referrer URL or an X account.
 // Keep attribution in this tab. Only a consented guide arrival may carry it to the app.
 let campaign=postCode(source),landingDay=today();
 const clearPost=()=>{try{tab?.removeItem(key+'.post')}catch{}};
 function rememberPost(continuation=false){
  if(!allowed())return;
  const entry=read();
  if(!entry?.browser||entry.journey!==true||entry.guide!==true){clearPost();return}
  if(continuation)arriveFromGuide();
  if(!campaign||landingDay!==today()){clearPost();return}
  try{tab?.setItem(key+'.post',JSON.stringify({browser:entry.browser,day:today(),code:campaign}))}catch{}
 }
 function arriveFromGuide(){
  if(!allowed())return;
  const entry=read();
  if(campaign||!entry?.browser||entry.guide!==true||entry.journey!==true)return;
  try{
   const from=JSON.parse(tab?.getItem(key+'.post')||'null');
   if(from?.browser===entry.browser&&from.day===today()){
    campaign=postCode(from.code);
    landingDay=today();
   }
  }catch{}
 }
 const delivered=new Set();
 async function journey(stage){
  if(!allowed())return;
  const entry=read();
  if(!entry?.browser||entry.journey!==true||!['guide','app','start'].includes(stage))return;
  const post=landingDay===today()?campaign:'';
  if(stage==='guide'&&entry.guide!==true)return;
  const id=[today(),entry.browser,stage,post].join('/');
  if(delivered.has(id))return;
  delivered.add(id);
  try{
   const result=await send({browser:entry.browser,stage,post});
   if(!result.ok)delivered.delete(id);
  }catch{delivered.delete(id)}
 }
 function enroll(member){
  if(!allowed())return;
  const entry=read();
  if(!entry?.browser||entry.funnel)return;
  firstOnline=null;
  if(save({...entry,funnel:{day:today()}}))return milestone('eligible',member);
 }
 async function milestone(mode,member,id='',onlineMatch=false){
  if(!allowed())return;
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
 return {extrasEnabled:()=>read()?.extras===true,setExtras(on){const old=read();return !!old?.browser&&save({...old,extras:on===true})},journey,rememberPost,arriveFromGuide,journeyEnabled:()=>read()?.journey===true,enroll,milestone,mark,visibility,online,guide,setGuide,guideEnabled:()=>read()?.guide===true,onlineEnabled:()=>read()?.online===true,enabled:()=>!!read()?.browser,screensEnabled:()=>read()?.screens===true,
  set(on,journey=false){
   hidden=false;
   if(!on){delivered.clear();clearPost();campaign='';return save(null)}
   const old=read();
   return save({...old,browser:old?.browser||uuid(),screens:true,online:true,journey:journey||old?.journey===true});
  }};

}
export function postCode(value){
 if(typeof value!=='string'||!/^20\d{6}-(?:0[1-9]|[1-9]\d|(?:deck|legend|streak|result|online|profile|auto)-[a-f0-9]{8})$/.test(value))return '';
 const day=value.slice(0,4)+'-'+value.slice(4,6)+'-'+value.slice(6,8);
 return Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day?value:'';
}
export function fromGuide(referrer,origin){
 try{
  const url=new URL(referrer);
  return url.origin===origin&&/^\/(guide|cards|decks|guides|about|privacy|contact|terms|faq|updates)\//.test(url.pathname);
 }catch{return false}
}
export function siteActivity(allowed){
 if(!globalThis.document?.querySelector('meta[name="decklab-activity"]')||location.origin!=='https://duema-deck-lab.com')return null;
 try{
  if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return null;
  let tab;
  try{tab=window.sessionStorage}catch{}
  return activityClient(window.localStorage,data=>fetch('/api/activity',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true}),undefined,undefined,new URLSearchParams(location.search).get('dlx'),tab,allowed);
 }catch{return null}
}
export function matchMode(b){
 return b.endurance?'streak':b.challengeId?'legend':b.strongestCPU?'strongest':b.tournamentId?'cup':b.ranked?'rank':b.offline?'event':'cpu';
}
// A joining player can receive the opening board after the first move.
// game.actions is an array of legal choices, not a move counter.
export function onlineOpening(room,previous){
 return room?.phase==='playing'&&[0,1].includes(room.seat)&&room.game?.turn===1&&
  (previous?.code!==room.code||previous?.phase!=='playing'||!previous?.game);
}
