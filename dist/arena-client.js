// The queue survives changes of screen. It never sends an in-game action
// or discards a local CPU game just because a match has been found.
export function arenaController({send,refresh,notify,visible,timer=setTimeout,cancel=clearTimeout,now=Date.now}){
 let sound=null,checkInbox=false,checking=false;
 let transient=false,failures=0,polling=0,uncertain=false,nextFull=0,detailUntil=0,identity=null,epoch=0,handle,request=0;
 const state={checkedAt:null,open:false,tab:'rooms',style:'any',data:null,busy:false,error:''};
 const emit=()=>refresh(state);
 const clear=()=>{cancel(handle);handle=null;};
 function schedule(){
  clear();
  if(!identity||!visible()||!state.open&&!state.data?.waiting&&!uncertain)return;
  // A waiting ticket expires in about 90s. Recheck quickly after a
  // transient loss, but never accelerate rate-limited responses.
  const delay=state.error?Math.min(state.data?.waiting&&transient?15000:60000,5000*2**failures):state.data?.waiting?5000:30000;
  const generation=request,account=epoch;
  handle=timer(()=>{
   if(generation===request&&account===epoch&&visible()&&(state.open||state.data?.waiting||uncertain))void update('status',{},true);
  },delay);
 }
 function reset(uid){
  if(identity===uid)return;
  clear();checkInbox=false;state.invited=false;sound?.close?.().catch(()=>{});sound=null;state.sound=false;failures=polling=0;uncertain=false;detailUntil=0;identity=uid;epoch++;
  Object.assign(state,{checkedAt:null,open:false,data:null,busy:false,error:'',style:'any',tab:'rooms'});
  emit();
 }
 async function update(task='status',args={},silent=false){
  if(!identity||state.busy||silent&&polling)return null;
  // Do not submit a stale invitation or dismiss a replacement ticket.
  if(['join','decline'].includes(task)&&!state.data?.invitations?.some(x=>x.key===args.ticket)&&
    !(task==='join'&&state.data?.rooms?.some(x=>x.key===args.ticket)))return null;
  if(task==='cancel'&&(!state.data?.waiting?.key||args.ticket!==state.data.waiting.key))return null;
  if(['host','random','ranked','invite','join','rematch'].includes(task)&&
     (state.data?.waiting||state.data?.current))return null;
  // After a lost mutation reply, reconcile first. Never automatically replay it.
  if(uncertain&&task!=='status'){notify('前の操作を確認しています。確認後にもう一度お試しください。');await update();return null;}
  if(silent&&!visible())return null;
  clear();
  const version=epoch,n=++request;
  polling=silent?n:0;
  // Refresh the displayed minute on a full count response even if the
  // count is unchanged. Ticket-only checks do not refresh the timestamp.
  const countMinute=()=>Array.isArray(state.data?.counts)?Math.floor(state.checkedAt/60000):null;
  const snapshot=()=>JSON.stringify([state.data,state.error,countMinute()]);
  const before=silent?snapshot():null;
  if(!silent){state.busy=true;state.error='';emit();}
  try{
   const tab=state.tab;
   const retain=silent&&task==='status'&&state.data?.month===new Date(now()+9*3600000).toISOString().slice(0,7)&&state.data&&!state.error&&now()<detailUntil&&['rank','friends','cpu'].includes(tab);
   const waitKey=silent&&!uncertain&&task==='status'&&!state.error&&now()<nextFull&&state.data?.waiting?.key;
   const response=await send(task,{tab:retain?'rooms':tab,style:state.style,...(waitKey?{waitKey}:{}),...args});
   if(epoch!==version||request!==n)return null;
   if(!(response?.unchanged&&waitKey)&&!Array.isArray(response?.lobby?.invitations)){
    throw Error('対戦状況を確認できません。更新してください。');
   }
   failures=0;uncertain=false;
   if(response.unchanged&&waitKey)return response; // Only the ticket, not the player count, was checked.
   state.checkedAt=now();nextFull=now()+45000;
   const old=state.data;
   state.data=response.lobby;
   checkInbox=!!state.data.me?.checkInbox;
   state.invited=!!state.data.invitations.length;
   if(state.data.waiting){
    const {key,elapsed}=state.data.waiting;
    state.waitSince=Number.isFinite(elapsed)?state.checkedAt-elapsed:
     (old?.waiting?.key===key?state.waitSince:state.checkedAt);
   }else state.waitSince=null;
   if(retain&&old.month===state.data.month&&old.me?.id===state.data.me?.id){
    const keys={rank:['top','score'],friends:['friends','incoming','blocked','history'],cpu:['decks','shared']}[tab];
    for(const key of keys)state.data[key]=old[key];
    if(old.requests!==state.data.requests)detailUntil=0;
   }else detailUntil=retain?0:now()+(tab==='rank'?120000:60000);
   state.error='';
   if(state.data.current&&old?.waiting&&sound&&state.sound){
    try{
     const osc=sound.createOscillator(),volume=sound.createGain(),at=sound.currentTime;
     osc.frequency.value=740;volume.gain.setValueAtTime(.075,at);volume.gain.exponentialRampToValueAtTime(.001,at+.28);
     osc.connect(volume);volume.connect(sound.destination);osc.start(at);osc.stop(at+.3);
    }catch{state.sound=false;}
   }
   if(state.data.current&&old?.current!==state.data.current&&task==='status')notify(old?.waiting?'対戦相手が決まりました！「対戦へ」で移動できます。':'進行中の対戦に戻れます。');
   else if(old?.waiting&&!state.data.waiting&&task==='status')notify('待機が終了しました。');
   else if(state.data.invitations.some(x=>!old?.invitations.some(y=>y.key===x.key)))notify('対戦の招待が届きました。オンライン対戦から確認できます。');
   return response;
  }catch(e){
   if(epoch===version&&request===n){
    transient=!e.status||e.status===502||e.status===504;
    failures=Math.min(failures+1,4);
    if(task!=='status'&&(e.missingReply||!e.status||e.status>=500))uncertain=true;
    state.error=uncertain?'操作の反映を確認中です。通信が戻ると自動で確認します。':e.code==='request/schema'?'ランダム対戦はサーバー更新後に使えます。友達と対戦は利用できます。':e.message||'通信を確認してください。';
    if(!silent)notify(state.error);
   }
   return null;
  }finally{
   if(epoch===version&&request===n){
    polling=0;state.busy=false;
    if(!silent||before!==snapshot())emit();
    schedule();
   }
  }
 }
 return {state,reset,update,
  async inbox(){
   if(!identity||!checkInbox||checking||polling||state.busy||state.data?.waiting||state.data?.current)return;
   const generation=epoch,n=request;
   checking=true;
   try{
    const res=await send('inbox',{});
    if(generation!==epoch||n!==request||typeof res?.invited!=='boolean')return;
    if(res.invited===state.invited)return;
    if(res.invited)notify('対戦の招待が届きました。');
    state.invited=res.invited;
    if(!state.invited&&state.data)state.data.invitations=[];
    emit();
   }catch{}finally{checking=false;}
  },
  async toggleSound(){
   const generation=epoch;
   if(state.sound)state.sound=false;
   else try{
    sound??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
    await sound.resume();
    if(generation!==epoch)return;
    state.sound=sound.state==='running';
   }catch{if(generation===epoch)notify('この端末では通知音を利用できません。');}
   if(generation===epoch)emit();
  },
  open(){state.open=true;return update();},
  tab(value){if(!state.busy){state.tab=value;return update();}},
  close(){polling=0;request++;state.open=false;state.busy=false;state.error='';state.data=null;clear();emit();},
  entered(){state.invited=false;polling=0;clear();request++;state.busy=false;state.data=null;state.open=false;state.error='';emit();},
  visibility(){clear();nextFull=0;
   if(!visible()&&polling){request++;polling=0;}
   if(identity&&visible()&&(state.open||state.data?.waiting||uncertain))void update('status',{},true);}
 };
}
