import {normalizeNickname,protectRoomNames} from './nickname.js';
import {avatarField} from './avatar.js';
import {findHonor} from './honor-book.js';
import {updateOnlineFeedback} from './online-feedback.js';
import {ONLINE_COMPATIBILITY} from './online-compatibility.js?v=0.722.138';
import {verifyFriendCatalogue} from './friend-catalogue.js?v=0.722.138';
const needsUserAction=e=>['room/version','room/schema','room/integrity'].includes(e.code)
 ||[400,401,403,404,405,410,413,415].includes(e.status)
 ||/^auth\//.test(String(e.code||''))&&!['auth/network-request-failed','auth/internal-error'].includes(e.code);
export function createOnlineClient({getToken,getHonor=()=>null,getAvatar=()=>null,getNickname=()=>'',onNickname=()=>{},friendSource=null,onCatalogue=()=>{},fetcher=fetch,onChange=()=>{},onLobby=null,onUsage=null,interval=3000,liveInterval=15000,watchRoom=null,timeout=15000,timer=setTimeout,cancel=clearTimeout,now=()=>Date.now()}={}){
 // Verify the actual room definitions before authentication, once per app load.
 let rulesReady,unconfirmedOp=null,arenaCode=null;
 function roomRules(){
  return rulesReady??=(async()=>{
   const {metadata,edition}=friendSource();
   const verified=await verifyFriendCatalogue(metadata,ONLINE_COMPATIBILITY,edition);
   onCatalogue(verified.cards);
   return verified.rules;
  })().catch(()=>{throw Object.assign(Error('友達対戦のカード情報を確認できません。ページを再読み込みしてください。'),{code:'room/version'});});
 }
 let needsResume=false,suspended=false,needsFull=false,nextLobby=0,identity=null,epoch=0,handle=null,controller=null,active=false,reading=false,verifiedRules=false,failures=0,live=null;
 const state={room:null,busy:false,connected:false,error:null,loaded:false,feedback:null,retry:null,transport:null};
 const emit=()=>onChange(structuredClone(state));
 const later=()=>{
  cancel(handle);handle=null;
  if(!active||!identity||state.retry?.automatic===false||['finished','cancelled','expired'].includes(state.room?.phase)&&!state.retry)return;
  const room=state.room;
  const delay=onLobby&&!room&&!arenaCode?60000:arenaCode?(room?.game?.actor===room?.seat?12000:5000):live?.ready?Math.max(interval,liveInterval):interval;
  handle=timer(()=>{void refresh({automatic:true});},state.retry?.delay??delay);
 };
 // Server hints survive a temporary unsubscribe, never a change of user or room.
 let latest=null;
 const notifiedRevision=code=>latest?.code===code?latest?.revision:-1;
 function stopWatching(){const previous=live;live=null;previous?.stop?.();}
 function flushLive(){
  const scope=live;
  if(!scope?.pending||!active||reading||state.busy||state.retry)return;
  scope.pending=false;
  if(scope.revision>=(state.room?.revision??0)+1)void refresh({automatic:true,notified:true});
 }
 function syncWatch(){
  const room=state.room;
  if(arenaCode||!active||!identity||typeof watchRoom!=='function'||!room||![0,1].includes(room.seat)||!['waiting','playing'].includes(room.phase)||state.retry?.automatic===false){stopWatching();return;}
  if(live?.uid===identity&&live.code===room.code)return;
  stopWatching();const scope={uid:identity,code:room.code,ready:false,pending:false,revision:room.revision,stop:null,failed:false};live=scope;
  const current=()=>live===scope&&active&&identity===scope.uid&&state.room?.code===scope.code;
  // Notifications may arrive while the HTTP service is unreachable.
  // They must not move the retry deadline forward on every board change.
  const schedulePoll=()=>{if(!state.retry)later();};
  const failed=()=>{if(!current())return;if(scope.failed)return;scope.failed=true;scope.retryAt=now()+60000;scope.ready=false;scope.pending=false;scope.stop?.();scope.stop=null;schedulePoll();};
  try{
   const stop=watchRoom(room.code,hint=>{
    if(!current()||scope.failed)return;
    if(hint?.fromCache){scope.ready=false;schedulePoll();return;}
    if(!Number.isSafeInteger(hint?.revision)||hint.revision<0)return;
    scope.ready=true;scope.revision=Math.max(scope.revision,hint.revision,notifiedRevision(scope.code));
    latest={code:scope.code,revision:scope.revision};
    if(hint.revision>(state.room?.revision??-1)){scope.pending=true;queueMicrotask(flushLive);}
    schedulePoll();
   },failed);
   if(typeof stop==='function'){if(current()&&!scope.failed)scope.stop=stop;else stop();}else if(current())live=null;
  }catch{failed();}
 }
 async function request(body,code,lobby=false){
  // Keep lobby heartbeats independent of the board's cancellation scope.
  const cached=!needsFull&&arenaCode&&!lobby&&!body&&state.connected&&state.room?.code===arenaCode&&state.room.phase==='playing'?state.room:null;
  if(arenaCode&&!lobby)body={op:'arena',task:'game',command:body||{op:'get',code:arenaCode,
    ...(cached?{known:cached.revision,...(cached.arena?.peerQuiet?{peerQuiet:true}:{}),idleChecked:!!cached.arena?.idleChecked,stampTime:cached.arena?.stamp?.at||0}:{})}};
  const generation=epoch,account=identity;
  const ownController=new AbortController();if(!lobby)controller=ownController;const limit=timer(()=>ownController.abort(),timeout);
  try{
   const interrupted=new Promise((_,reject)=>ownController.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));
   const rules=friendSource?await Promise.race([roomRules(),interrupted]):ONLINE_COMPATIBILITY;
   if(ownController.signal.aborted)throw new DOMException('Aborted','AbortError');
   const token=await Promise.race([getToken(),interrupted]);
   if(account!==identity||(!lobby&&generation!==epoch))throw new DOMException('Aborted','AbortError');
   // The live listener may advance while authentication is in flight.
   // No POST has left yet. Reconcile by reading instead of sending an old tap.
   const command=body?.op==='arena'?body.command:body;
   if(!lobby&&Number.isSafeInteger(command?.revision)&&
      (suspended||live?.code===command.code&&live.revision>command.revision))
    throw Object.assign(Error('相手の操作を受信しました。盤面を更新します。'),{status:409});
   const entering=['create','join'].includes(body?.op)||(body?.op==='arena'&&['host','join','random','ranked','invite','rematch'].includes(body.task));
   const nickname=normalizeNickname(getNickname());
   if(nickname&&['create','join'].includes(body?.op))body={...body,nickname};
   const honor=entering&&findHonor(getHonor());
   if(entering||(body?.op==='arena'&&body.task==='status'&&!body.waitKey))body={...body,...avatarField(getAvatar())};
   if(honor)body={...body,honorId:honor.id};
   if(onUsage&&body?.op==='arena')body={...body,meter:true};
   const url='/api/duel'+(!body&&code?'?code='+encodeURIComponent(code):''),r=await fetcher(url,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'X-Duema-Rules':rules.rulesHash,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify({schemaVersion:1,...body}):undefined,cache:'no-store',credentials:'omit',signal:ownController.signal});
   let data;try{data=await r.json();}catch{throw Object.assign(Error('対戦サーバーの応答を読み取れません。再接続してください。'),{status:r.status,missingReply:r.ok});}
   if(!r.ok)throw Object.assign(Error(data?.message||'対戦サーバーに接続できません。'),{code:data?.error,status:r.status});
   if(r.headers.get('x-duema-rules')!==rules.rulesHash)throw Object.assign(Error('アプリと対戦サーバーの対応カードが異なります。更新してから再接続してください。'),{code:'room/version'});
   if(data.room&&data.room.engineVersion&&data.room.engineVersion!==rules.engineVersion)throw Object.assign(Error('対戦処理が異なります。アプリを更新してください。'),{code:'room/version'});
   if(data.room&&data.room.schemaVersion!==1)throw Object.assign(Error('アプリを再読込してください。'),{code:'room/schema'});
   if(body?.meter&&data.usage&&account===identity){try{onUsage?.(data.usage);}catch{}}
   if(data.unchanged===true&&!data.room){
    if(!cached)throw Object.assign(Error('盤面を再取得しています。'),{missingReply:true});
    if(data.revision!=null&&data.revision!==cached.revision)
     throw Object.assign(Error('盤面を再確認しています。'),{missingReply:true});
    return cached;
   }
   if(!lobby&&!Object.hasOwn(data,'room'))throw Object.assign(Error('盤面を再取得しています。'),{missingReply:true});
   protectRoomNames(data.room,nickname);
   return lobby?data:data.room;
  }finally{cancel(limit);if(controller===ownController)controller=null;}
 }
 async function run(body,code,{notified=false}={}){
  if(!identity||state.busy)return null;
  if(reading){if(!body)return null;epoch++;controller?.abort();reading=false;cancel(handle);}
  const generation=epoch,foreground=!!body||!state.loaded,started=now();let changed=false;reading=true;
  if(foreground){state.busy=true;state.error=null;state.transport={phase:body?'sending':'connecting'};emit();}
  else if(notified){state.transport={phase:'receiving'};emit();}
  try{
   const room=await request(body,code);if(generation!==epoch)return null;
   // A lost or cross-room reply is not confirmation that the game ended.
   if(!body&&(code||arenaCode)&&(!room||room.code!==(code||arenaCode)))
    throw Object.assign(Error('対戦ルームを再確認しています。'),{missingReply:true});
   // A delayed read must not roll back the board or re-enable obsolete moves.
   if(room&&room.code===state.room?.code&&Number.isSafeInteger(state.room.revision)&&
      (!Number.isSafeInteger(room.revision)||room.revision<state.room.revision)){
    throw Object.assign(Error('古い盤面を受信しました。最新の状態を再確認します。'),{missingReply:true});
   }
   // A successful move must acknowledge this room and advance its revision.
   // Treat ambiguous replies like a lost response; never retry the mutation.
   if(body&&Number.isSafeInteger(body.revision)&&(!room||room.code!==body.code||!Number.isSafeInteger(room.revision)||room.revision<=body.revision))
    throw Object.assign(Error('操作後の盤面を確認できません。'),{missingReply:true});
   if(body?.op==='create'&&(!room||!room.code||room.seat!==0||!['waiting','playing'].includes(room.phase)))
    throw Object.assign(Error('作成したルームを再確認しています。'),{missingReply:true});
   if(body?.op==='join'&&(!room||room.code!==body.code))
    throw Object.assign(Error('参加したルームを再確認しています。'),{missingReply:true});
   const previous=state.room,same=!!room&&previous?.code===room.code;
   // A higher revision alone cannot confirm a move if its public board was truncated.
   if((room?.phase==='playing'||room?.phase==='finished')&&(room.game?.players!=null||same&&previous.game?.players)){
    const players=room.game?.players;
    const visible=new Set();
    const valid=(p,i)=>{
     if(!Array.isArray(p?.battle)||!['handCount','deckCount','shieldCount'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0))return false;
     // Counts and arrays must come from the same snapshot, including at
     // match end. A concealed hand never contains public card instances.
     if((p.hand!==undefined||same&&previous.game?.players?.[i]?.hand)&&
        (!Array.isArray(p.hand)||p.hand.length!==(room.seat===i?p.handCount:0)))return false;
     if((p.shieldGroups!==undefined||same&&previous.game?.players?.[i]?.shieldGroups)&&
        (!Array.isArray(p.shieldGroups)||p.shieldGroups.length!==p.shieldCount))return false;
     // A card cannot be in two visible zones or controlled by two seats at once.
     for(const zone of ['hand','mana','grave','battle']){
      const cards=p[zone];
      if(cards===undefined&&(!same||previous.game?.players?.[i]?.[zone]===undefined))continue;
      if(!Array.isArray(cards))return false;
      for(const x of cards){
       if(!x)return false;
       if(x.uid==null||x.hidden||x.faceDown||x.sealed)continue;
       if(visible.has(x.uid))return false;
       visible.add(x.uid);
      }
     }
     return true;
    };
    if(!Array.isArray(players)||players.length!==2||!players.every(valid))
     throw Object.assign(Error('盤面の情報が不足しています。再取得します。'),{missingReply:true});
   }
   if(same&&[0,1].includes(previous.seat)&&room.seat!==previous.seat)
    throw Object.assign(Error('対戦席を再確認しています。'),{missingReply:true});
   if(same&&((previous.phase==='playing'&&room.phase==='waiting')||
     (previous.phase==='finished'&&['waiting','playing'].includes(room.phase))))
    throw Object.assign(Error('対戦の進行状況を再確認しています。'),{missingReply:true});
   if(!body&&room&&notifiedRevision(room.code)>room.revision){
    // Consume one queued notification immediately. Back off on repeated stale reads.
    if(live?.code===room.code&&live.pending){needsFull=true;state.connected=false;changed=true;return null;}
    throw Object.assign(Error('更新された盤面を再取得しています。'),{missingReply:true});
   }
   if(!same)latest=null;
   const differs=room!==previous&&(!same||previous.revision!==room.revision||JSON.stringify(room)!==JSON.stringify(previous));
   const repaired=differs&&same&&previous.revision===room.revision&&JSON.stringify(previous.game)!==JSON.stringify(room.game);
   needsFull=false;verifiedRules=!suspended;unconfirmedOp=null;failures=0;changed=differs||!state.connected||!!state.error;
   // A reply to a pre-suspension move can be older than the opponent's
   // next move. Use it as an acknowledgement, then reconcile by read only.
   // A live update can overtake the acknowledgement without a tab switch.
   // Keep input locked until the notified revision is fetched from the server.
   if(body&&room?.phase==='playing'&&notifiedRevision(room.code)>room.revision){
    needsResume=true;if(live)live.pending=false;
   }
   if(body&&needsResume&&['waiting','playing'].includes(room?.phase)){
    state.feedback=updateOnlineFeedback(previous,room,state.feedback);state.room=room;
    needsFull=true;verifiedRules=false;state.connected=false;state.retry=null;
    state.transport={phase:active?'connecting':'paused'};
    return room;
   }
   const restored=(!!state.retry||needsResume)&&!body&&!!room;needsResume=false;
   if(body||changed||notified){state.transport={phase:repaired?'repaired':body?'sent':restored?'restored':'received',revision:room?.revision??null,durationMs:Math.max(0,now()-started)};}if(notified)changed=true;
   state.feedback=updateOnlineFeedback(state.room,room,state.feedback);state.room=room;state.connected=true;state.loaded=true;state.error=null;state.retry=null;return room;
  }catch(e){
   if(generation===epoch){
    needsFull=true;failures=Math.min(failures+1,10);
    const interrupted=e.missingReply||e.name==='AbortError'||e.code==='auth/network-request-failed'||(e.name==='TypeError'&&!e.status&&!e.code);
    if(body&&(interrupted||e.status>=500))unconfirmedOp=body.op;
    const error=interrupted
     ?unconfirmedOp?'操作の反映を確認できません。再送せず、接続の復旧をお待ちください。'
      :state.room?.game?'最新の盤面を取得できません。最後に受信した盤面を表示しています。':'ルーム情報を取得できません。通信環境をご確認ください。'
     :e.message||'通信が切れました。再接続してください。';
    const retry={automatic:!needsUserAction(e),delay:e.status===409&&body?.revision!=null?500:
     !body&&!e.status&&failures===1&&state.room?.phase==='playing'?Math.min(interval,2000):Math.min(interval*2**failures,Math.max(interval,60000))};
    changed=state.connected||state.error!==error||JSON.stringify(state.retry)!==JSON.stringify(retry);
    state.transport={phase:retry.automatic?'reconnecting':'blocked'};state.error=error;state.retry=retry;state.connected=false;verifiedRules=false;
   }
   return null;
  }finally{if(generation===epoch){reading=false;state.busy=false;if(foreground||changed)emit();
   if(body&&needsResume&&active&&!state.retry){void refresh({automatic:true});}
   else{syncWatch();later();flushLive();}
   // Share the private-room check's timer. Manual refreshes cannot multiply polls.
   if(onLobby&&active&&state.connected&&!state.room&&(now()>=nextLobby||body?.op==='cancel')){
    nextLobby=now()+60000;onLobby();
   }
  }}
 }
 // Automatic retries only reconcile with GET. Uncertain game moves are never replayed.
 async function refresh({automatic=false,notified=false}={}){if(!automatic&&live?.failed)stopWatching();if(automatic&&state.retry?.automatic===false)return null;
  if(automatic&&live?.failed&&now()>=live.retryAt&&active&&!reading&&!state.busy)stopWatching();
  // A lost create/join reply may have replaced a previously finished room.
  const resumeSession=unconfirmedOp==='create'||unconfirmedOp==='join';
  return run(null,resumeSession?undefined:state.room?.code,{notified});
 }
 function reset(){latest=null;needsFull=needsResume=false;nextLobby=0;arenaCode=null;unconfirmedOp=null;failures=0;Object.assign(state,{room:null,busy:false,connected:false,error:null,loaded:false,feedback:null,retry:null,transport:null});}
 function setIdentity(uid){if(uid===identity)return;stopWatching();epoch++;identity=uid||null;verifiedRules=false;controller?.abort();cancel(handle);reading=false;reset();emit();if(identity&&active)void refresh({automatic:true});}
 function setActive(value){if(active===value)return;active=value;
  suspended=!value;
  if(!active&&['waiting','playing'].includes(state.room?.phase)){
   needsFull=needsResume=true;verifiedRules=false;
   state.connected=false;state.transport={phase:'paused'};
  }
  if(active)nextLobby=0;
  // Invalidate the old background read before reconnecting. Mutations
  // are kept alive and reconciled by revision, never replayed.
  if(!active&&reading&&!state.busy){
   epoch++;controller?.abort();reading=false;verifiedRules=false;state.connected=false;
   if(state.transport?.phase==='receiving')state.transport=null;
  }
  if(!active)stopWatching();else{syncWatch();if(needsResume&&!state.busy){state.transport={phase:'connecting'};emit();}}cancel(handle);if(active&&identity&&!state.busy)void refresh({automatic:true});}
 let submitting=null;
 const mutation=async(op,body={})=>{
  const generation=epoch,who=identity;
  if(!who||suspended&&['waiting','playing'].includes(state.room?.phase)||state.busy||submitting?.epoch===generation)return null;
  if(unconfirmedOp){
   // A tap on an unconfirmed board can request reconciliation only.
   if(!reading&&state.retry?.automatic!==false)await refresh();
   return null;
  }
  const ticket={epoch:generation};
  submitting=ticket;
  try{
   if(!verifiedRules){
    await refresh();
    if(generation!==epoch||who!==identity||!state.connected||!verifiedRules)return null;
   }
   if(suspended&&['waiting','playing'].includes(state.room?.phase)||'revision' in body&&(body.code!==state.room?.code||body.revision!==state.room?.revision))return null;
   // A notification can precede its queued GET or arrive during the GET.
   // Do not let a tap cancel that read and POST an already stale action.
   if(Number.isSafeInteger(body.revision)&&live&&live.code===body.code&&live.revision>body.revision)return null;
   return await run({op,requestId:crypto.randomUUID(),...body});
  }finally{if(submitting===ticket)submitting=null;}
 };
 async function arena(task,details={}){
  if(!identity)throw Error('ログインしてください。');
  const account=identity,previous=getNickname();
  const response=await request({...details,op:'arena',task,...(task==='status'?{}:{requestId:crypto.randomUUID()})},null,true);
  if(account!==identity)throw new DOMException('Aborted','AbortError');
  const name=normalizeNickname(response.lobby?.me?.name);
  if(name&&(task==='rename'||getNickname()===previous))onNickname(name,account);
  return response;
 }
 function openArena(code){
  if(!identity||state.busy||!/^([0-9A-F]{16})$/.test(code))return null;
  epoch++;controller?.abort();cancel(handle);stopWatching();reading=false;reset();
  verifiedRules=false;arenaCode=code;active=true;suspended=false;
  return refresh();
 }
 return{arena,openArena,endIdle:()=>(arenaCode?state.room?.arena?.canEndIdle:state.room?.canEndIdle)?mutation('endIdle',{code:state.room.code,revision:state.room.revision}):null,stamp:index=>arenaCode?mutation('stamp',{code:arenaCode,index}):null,setIdentity,setActive,refresh,externalCondition2750:(owner,condition)=>mutation('externalCondition2750',{code:state.room?.code,revision:state.room?.revision,owner,condition}),draw:op=>{if(!['offerDraw','acceptDraw','declineDraw','withdrawDraw'].includes(op))return null;return mutation(op,{code:state.room?.code,revision:state.room?.revision,offerId:state.room?.drawOffer?.id});},reviewFeedback(delta){const f=state.feedback;if(!f||![-1,1].includes(delta))return;const next=Math.max(0,Math.min(f.items.length-1,f.index+delta));if(next!==f.index){f.index=next;emit();}},getState:()=>structuredClone(state),create:deck=>mutation('create',{deck}),join:(code,deck)=>mutation('join',{code,deck}),move:(actionId,number,expected=state.room)=>mutation('move',{code:expected?.code,revision:expected?.revision,actionId,...(number!==undefined?{number}:{})}),resign:()=>mutation('resign',{code:state.room?.code,revision:state.room?.revision}),cancel:()=>mutation('cancel',{code:state.room?.code,revision:state.room?.revision}),clear(){stopWatching();epoch++;controller?.abort();cancel(handle);reading=false;verifiedRules=false;reset();emit();},dispose(){stopWatching();epoch++;identity=null;active=false;controller?.abort();cancel(handle);}};
}
