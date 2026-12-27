// Opt-in per browser, never send account, deck or room identifiers.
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
     const fresh={browser:entry.browser,[unique]:true};
     for(const k of ['member','guest'])if(current[day+k])fresh[day+k]=true;
     save(fresh);
    }
   }finally{if(mode==='visit')pending.delete(unique)}
  }catch{/* Metrics must never interrupt play. */}
 }
 return {mark,enabled:()=>!!read()?.browser,set(on){return save(on?{browser:read()?.browser||uuid()}:null)}};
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
