import {avatarField} from '../dist/avatar.js';
import {countMoves,fieldPeak,higher} from '../dist/duel-review.js';
import {findHonor} from '../dist/honor-book.js';
import {manaConfirmationLabel} from '../dist/battle-interaction-ui.js';
import {shieldChoiceSummary} from '../dist/choice-summary.js';
import {selectionProgressModel} from '../dist/selection-progress.js';
import {captureActionExplanation,finishActionExplanation,actionExplanationText} from '../dist/action-explanation.js';
import {externalConditionStatus2750} from '../dist/engine.js';
import {gameOutcome,endWithoutWinner} from '../dist/game-outcome.js';
import {readOfficialQrAbility2713} from './official-qr-ability.mjs';
import {cardPrinting,deckArtFields} from '../dist/card-printings.js';
import {handUnavailableReason} from '../dist/card-use-status.js';
import {creatureStatusModel} from '../dist/battle-insights.js';
import {copyExtraDeck,deckFormat,sameDeckFormat} from '../dist/deck-format.js';
import {displayTurn} from '../dist/turn-count.js';
import {historicalMetadata} from '../dist/historical-regulations.js';
import {shieldCards} from '../dist/shield-state.js';
import {randomBytes,randomUUID,randomInt,createCipheriv,createDecipheriv} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import cardData from '../dist/cards.json' with {type:'json'};
import {setCards,setRandomSource,createGame,getLegalActions,gameFinished,step,validateDeck,card,playFaces,effectiveCard,power,peekDeckTop,publicDeckTop2028,visibleOpponentHand,manaSelectionStatus,manaValue,manaColors,manaValueAt,ENGINE_VERSION} from '../dist/engine.js';
setCards(cardData.cards);
// Every online shuffle and random choice uses server-side entropy. Browser simulations keep their seeded RNG.
setRandomSource(()=>randomInt(0x100000000)/0x100000000);
export const PROTOCOL=1,ROOM_LIFETIME=6*60*60*1000;
export class DuelError extends Error{constructor(code,message,status=400){super(message);this.code=code;this.status=status;}}
const fail=(code,message,status)=>{throw new DuelError(code,message,status);};
export function roomCode(value){const c=String(value||'').toUpperCase().replace(/[\s-]/g,'');if(!/^[A-F0-9]{16}$/.test(c))fail('room/code','ルームコードは16文字です。コピーしたコードを入力してください。');return c;}
const headers=d=>({schemaVersion:d.schemaVersion,code:d.code,hostUid:d.hostUid,guestUid:d.guestUid,phase:d.phase,revision:d.revision,expiresAt:d.expiresAt});
export function sealRoom(state,key){const d=headers(state),nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',Buffer.from(key,'base64'),nonce);cipher.setAAD(Buffer.from(JSON.stringify(d)));const bytes=Buffer.concat([cipher.update(gzipSync(Buffer.from(JSON.stringify(state)))),cipher.final()]);return {...d,ciphertext:Buffer.concat([nonce,cipher.getAuthTag(),bytes]).toString('base64')};}
export function openRoom(doc,key){try{if(doc.schemaVersion!==PROTOCOL||typeof doc.ciphertext!=='string'||doc.ciphertext.length>750000)throw Error();const b=Buffer.from(doc.ciphertext,'base64'),decipher=createDecipheriv('aes-256-gcm',Buffer.from(key,'base64'),b.subarray(0,12));decipher.setAAD(Buffer.from(JSON.stringify(headers(doc))));decipher.setAuthTag(b.subarray(12,28));const json=gunzipSync(Buffer.concat([decipher.update(b.subarray(28)),decipher.final()]),{maxOutputLength:8*1024*1024}),state=JSON.parse(json);if(JSON.stringify(headers(state))!==JSON.stringify(headers(doc)))throw Error();return state;}catch{fail('room/integrity','対戦データを確認できません。このルームの操作を停止しました。',409);}}
export function deckInput(d){if(!d||typeof d.name!=='string'||d.name.length>120||!Array.isArray(d.cards)||d.cards.length>60)fail('deck/invalid','使用枚数を満たした対戦対応デッキを選んでください。');const deck={name:d.name.trim()||'デッキ',format:deckFormat(d),cards:d.cards.map(x=>({id:x?.id,count:x?.count})),...historicalMetadata(d)};
 const errors=validateDeck({...deck,extraCards:d.extraCards,grCards:d.grCards,startCards:d.startCards});
 if(errors.length)fail('deck/invalid',errors[0]);return {...deck,...deckArtFields(d),...copyExtraDeck(d,rows=>rows.map(({id,count})=>({id,count})))};}
// Cosmetic, client-selected ID only. Never used for ranks, eligibility or rewards.
const honorField=id=>findHonor(id)?{honorId:id}:{};
const profile=(user,honorId,avatar)=>({...avatarField(avatar),...honorField(honorId),uid:user.uid,publicName:true,name:String(user.name||'プレイヤー').slice(0,80)});
const indexOf=(s,u)=>s.hostUid===u.uid?0:s.guestUid===u.uid?1:-1;
function publicCard(s,x,owner,viewer,actions=null){if(x.sealOf)return {uid:x.uid,hidden:true,sealOf:x.sealOf,...(x.forbiddenCorner!==undefined?{forbiddenCorner:x.forbiddenCorner}:{})};if(x.faceDown&&owner!==viewer)return {uid:x.uid,hidden:true,tapped:!!x.tapped};const c=x.sealed?card(x.cardId):effectiveCard(x,s)||card(x),value=power(x,false,s),status=s.players[owner].battle.includes(x)&&!x.sealed&&!x.faceDown?creatureStatusModel(s,owner,x.uid,{viewer,actions}):null;return {uid:x.uid,...(x.faceDown&&owner===viewer&&s.players[owner].mana.includes(x)?{privateFace:{id:x.cardId,name:card(x.cardId).name,...(cardPrinting(x.cardId,x.artId)?{artId:x.artId}:{})}}:{}),id:c.id||x.cardId,...(!x.faceDown&&!x.sealed&&cardPrinting(c.id||x.cardId,x.artId)?{artId:x.artId}:{}),name:c.name,
 // A cell has no cost of its own. In hand the player uses its spell face.
 cost:c.type==='cell'&&c.spellFace&&s.players[owner].hand.includes(x)?c.spellFace.cost:c.cost,
 type:c.type,...(c.dimensionGeld&&!x.faceDown&&!x.sealed?{dimensionGeld:true}:{}),...(x.ritualLinked?{ritualLinked:true}:{}),...(x.g2387Field?{dragheartField:true}:{}),...((x.g1085Awakened||x.startFlipped||x.dragheartFlipped)?{awakened:true}:{}),...(x.auraTo1352?{auraTo:{...x.auraTo1352}}:{}),...(x.weaponTo?{weaponTo:{...x.weaponTo}}:{}),...(x.sealed?{sealed:true,sealCount:(s.players[owner].seals||[]).filter(y=>y.sealOf===x.uid).length,...(x.g2694NameIgnored?{nameIgnored:true}:{})}:{}),...(c.newWorld?{worldUsed:!!x.g4WorldUsed}:{}),...((card(x.cardId).g2744Happiness||c.g2744Happiness)?{happinessSwitched:!!x.g1175DSwitched}:{}),...(x.crossedTo&&s.players[owner].battle.some(y=>y.uid===x.crossedTo.uid&&(y.incarnation||0)===x.crossedTo.incarnation)?{crossedTo:{...x.crossedTo}}:{}),power:Number.isFinite(value)?value:value<0?'-∞':'∞',tapped:!!x.tapped,...(status?{status:{rows:status.rows,effects:status.effects}}:{}),under:(x.under||[]).map(y=>publicCard(s,y,owner,viewer,actions))};}
function manaPaymentView(d){
 const {amount,cost,colors}=manaSelectionStatus(d);
 return {
  amount,cost,colors,
  confirmLabel:manaConfirmationLabel(d.use?.type,d.action?.kind),
  source:d.use?.name||null,
  cards:d.pool.filter(x=>!x.tapped).map(x=>{
   const definition=card(x);
   return {
    uid:x.uid,
    name:x.faceDown?'裏向きのマナ（'+card(x.cardId).name+'）':definition.name,
    value:x.paymentValue??manaValue(definition),
    colors:x.paymentColors??(x.paymentBird||x.paymentAllColors?['光','水','闇','火','自然']:manaColors(definition)),
    selected:d.selected.includes(x.uid),
    fromBattle:!!x.paymentBird
   };
  })
 };
}
function visibleActionCards(s,seat,publicHand){
 const layers=x=>[x,...(x.under||[]).flatMap(layers)];
 return new Set([...s.players.flatMap(p=>[
  ...p.battle.flatMap(layers),...p.mana,...p.grave,...(p.extra||[]),
  ...(p.seals||[]),...(p.abyss||[]),...p.shields.flatMap(shieldCards).filter(x=>x.faceUp)
 ]),...s.players[seat].hand,...publicHand].map(x=>x.uid));
}
function actionCardRefs(a,decision,visible){
 const choice=decision?.choices?.[a.choice]?.value;
 const refs=[a.uid,a.target,...(a.targets||[]).map(x=>x.uid),typeof choice==='string'?choice:choice?.uid];
 return [...new Set(refs.filter(uid=>typeof uid==='string'&&visible.has(uid)))];
}
// Capture only facts visible to both seats. Never serialize an action, a choice,
// a hand, a UID or the engine log into a report or a review.
function publicSource(game,seat,uid,zones){
 if(!uid)return;
 const p=game.players[seat];
 for(const zone of zones){
  const x=p[zone].find(x=>x.uid===uid);
  if(x&&!x.faceDown&&!x.sealOf&&!x.sealed){
   const visible=publicCard(game,x,seat,1-seat,[]);
   if(!visible.hidden&&visible.id===x.cardId)return visible.id;
  }
 }
}
function observeMove(room,seat,a,legal){
 const g=room.game,p=g.players[seat],round=displayTurn(g);
 const review=(room.review??=[{},{}])[seat];
 if(round<=4&&g.active===seat&&!g.decision&&g.phase==='main'&&review.last!==g.turn){
  review.last=g.turn;review.samples=(review.samples||0)+1;
  if(!legal.some(x=>x.kind==='play')){
   const high=p.hand.length&&p.hand.every(x=>playFaces(card(x.cardId)).every(f=>Number(f.cost)>p.mana.length));
   const key=!p.hand.length?'empty':high?'expensive':'other';
   review[key]=(review[key]||0)+1;
  }
 }
 const act=a.kind==='confirmMana'?g.decision?.action:a;
 const action=['charge','play','confirmMana','attack','block','endTurn','skipCharge','toAttack'].includes(a.kind)?a.kind:'effect';
 const attacking=['attack','block'].includes(action);
 const source=attacking?publicSource(g,seat,a.uid,['battle']):undefined;
 const shields=g.players.map(p=>p.shields.length),startIndex=g.log.length;
 return ()=>{
  const cardId=source||(['charge','play'].includes(act?.kind)?publicSource(g,seat,act.uid,['battle','mana','grave']):undefined);
  if(cardId&&action!=='charge'){
   const counts=review.uses??={};
   counts[cardId]=(counts[cardId]||0)+1;
  }
  for(const [side,before] of shields.entries()){
   const after=g.players[side].shields.length;
   if(before>after)for(const [i,r] of room.review.entries()){
    if(!r.swing||before-after>r.swing.before-r.swing.after)r.swing={round,own:i===side,before,after};
   }
  }
  for(const [side,r] of room.review.entries()){
   r.stats={peak:higher(r.stats?.peak,fieldPeak(g,side,power,effectiveCard))};
  }
  const current=g.log.slice(startIndex);
  const signal=current.some(e=>e.type==='break')?'break':current.some(e=>e.type==='trigger')?'trigger':a.kind==='endTurn'&&current.some(e=>e.type==='draw')?'draw':null;
  return {action,...(signal?{signal}:{}),...(cardId?{cardId}:{}),shields:g.players.map(p=>p.shields.length)};
 };
}
export function projectRoom(room,user,now=Date.now()){
 const seat=indexOf(room,user),expired=now>=room.expiresAt&&['waiting','playing'].includes(room.phase);
 if(seat<0&&room.phase!=='waiting')fail('room/forbidden','このルームには参加できません。',403);
 const publicName=p=>p.publicName===true?p.name:'プレイヤー';
 const v={publicNames:true,schemaVersion:PROTOCOL,engineVersion:room.engineVersion,code:room.code,phase:expired?'expired':room.phase,revision:room.revision,expiresAt:room.expiresAt,updatedAt:room.updatedAt,seat,...(room.decks?.[0]?.format==='advance'?{format:'advance'}:{}),players:room.profiles.map(p=>p?{name:publicName(p),...(seat>=0?avatarField(p.avatar):{}),...(seat>=0&&room.game?honorField(p.honorId):{})}:null),canJoin:seat<0&&room.phase==='waiting'&&!expired,events:room.events.slice(-40),...(room.phase==='playing'&&room.drawOffer?{drawOffer:{seat:room.drawOffer.seat,id:room.drawOffer.id}}:{})};
 if(seat<0||!room.game)return v;
 const s=room.game,actions=getLegalActions(s),actor=actions[0]?.player??null;
 if(v.phase==='finished'&&room.review?.[seat]){
  const {uses,last,...summary}=room.review[seat];
  const star=Object.entries(uses||{}).sort((a,b)=>b[1]-a[1])[0];
  v.review={...summary,...(summary.stats?{stats:{...summary.stats,...countMoves(s.log,seat)}}:{}),...(star?{star:{id:star[0],count:star[1]}}:{})};
 }
 if(v.phase==='finished'&&room.decks?.[seat]?.name){
  const {name,format,cards,extraCards,grCards,startCards}=room.decks[seat];
  v.ownDeckName=name;v.ownBuild={format,cards,extraCards,grCards,startCards};
 }
 if(v.phase==='playing'&&actor===1-seat)v.canEndIdle=now-(room.progressAt??room.updatedAt)>=180000;
 const canAct=actor===seat&&!expired&&room.phase==='playing';
 const inspection=s.decision?.task?.g1660PublicPeek||(canAct?s.decision?.task?.g585Peek:null);
 const payment=canAct&&s.decision?.type==='manaPayment'?manaPaymentView(s.decision):null;
 if(payment)payment.left=s.players[seat].mana.reduce((n,x)=>n+(x.tapped||s.decision.selected.includes(x.uid)?0:manaValueAt(s,seat,x)),0);
 const effectId=s.decision?.source||s.decision?.task?.source;
 const originUids=[s.decision?.uid,s.decision?.task?.sourceUid,s.decision?.task?.uid].filter(Boolean);
 const effectSource=canAct&&typeof effectId==='string'&&s.players.some(p=>[...p.battle,...p.mana,...p.grave].some(x=>originUids.includes(x.uid)&&x.cardId===effectId&&!x.sealed&&!x.faceDown&&!x.hidden&&!x.sealOf))?card(effectId).name:null;
 const publicHand=actor===seat&&s.decision?.task?.op==='g13_Murder'?s.players[1-seat].hand:visibleOpponentHand(s,seat);
 const publicRefs=visibleActionCards(s,seat,publicHand);
 const conditionStatus2750=externalConditionStatus2750(s,seat);
 v.game={...(effectSource?{effectSource}:{}),...(canAct&&s.decision?{selectionProgress:selectionProgressModel(s,seat,actions)}:{}),...(conditionStatus2750.length?{externalConditions2750:conditionStatus2750}:{}),...(s.decision?.task?.op==='g34_NoelSubscribers2749'?{actualNumberInput2749:true}:{}),turn:s.turn,round:displayTurn(s),phase:s.phase,active:s.active,first:s.first,attack:s.attack?{attacker:s.attack.attacker,target:s.attack.target,...(s.attack.shield?{shieldIndex:s.players[1-s.active].shields.findIndex(x=>x.uid===s.attack.shield)}:{}),player:s.players.findIndex(p=>p.battle.some(x=>x.uid===s.attack.attacker))}:null,actor,winner:s.winner,reason:room.profiles.some(p=>p&&!p.publicName&&s.reason===p.name+'が投了しました')?'投了しました':s.reason,draw:gameOutcome(s)==='draw'||room.draw||false,...(s.outcome?{outcome:{...s.outcome}}:{}),decision:actor===seat||s.decision?.task?.op==='g34_Narration2724'?s.decision?.title||'':null,...(s.decision?{waitingForChoice:true}:{}),...(payment?{manaPayment:payment}:{}),...(publicHand.length||actor===seat&&s.decision?.task?.op==='g13_Murder'?{revealedHand:publicHand.map(x=>publicCard(s,x,1-seat,seat))}:{}),...(inspection?.length?{inspectedCards:inspection.map(({id,label,artId})=>({id,label,name:card(id).name,...(artId?{artId}:{})})),...(s.decision?.task?.g1660PublicPeek?{publicInspection:true}:{})}:{}),numberChoice:actor===seat&&s.decision?.task?.op==='g9Number',...(actor===seat&&s.decision?.task?.op==='g9Number'?{numberMinimum:s.decision.task.minNumber??0}:{}),players:s.players.map((p,i)=>({name:publicName(room.profiles[i]),deckCount:p.deck.length,...(p.gr?{grCount:p.gr.length}:{}),sidewaysPositions:p.deck.flatMap((x,j)=>x.g11Sideways?[j+1]:[]),grSidewaysPositions:(p.gr||[]).flatMap((x,j)=>x.g11Sideways?[j+1]:[]),...((i===seat?peekDeckTop(s,i):publicDeckTop2028(s,i))?{deckTop:publicCard(s,i===seat?peekDeckTop(s,i):publicDeckTop2028(s,i),i,seat)}:{}),manaSummary:{available:p.mana.filter(x=>!x.tapped).reduce((n,x)=>n+manaValueAt(s,i,x),0)},handCount:p.hand.length,shieldCount:p.shields.length,shieldGroups:p.shields.map(x=>({cardCount:shieldCards(x).length,...(x.g2766ShieldPacket?{virtualPack:true,packedCardCount:5}:{})})),faceUpShields:p.shields.flatMap(shieldCards).filter(x=>x.faceUp).map(x=>publicCard(s,x,i,seat,actions)),hand:i===seat?p.hand.map(x=>{const visible=publicCard(s,x,i,seat,actions);if(canAct&&!s.decision&&s.phase==='main'&&!actions.some(a=>a.uid===x.uid))visible.unavailableReason=playFaces(card(x)).map(face=>handUnavailableReason(s,x,face,i)).filter((value,index,all)=>all.indexOf(value)===index).join(' / ');return visible;}):[],battle:p.battle.map(x=>publicCard(s,x,i,seat,actions)),mana:p.mana.map(x=>publicCard(s,x,i,seat,actions)),grave:p.grave.map(x=>publicCard(s,x,i,seat,actions)),...(p.abyss?.length?{abyss:p.abyss.map(x=>publicCard(s,x,i,seat,actions))}:{}),extra:(p.extra||[]).map(x=>publicCard(s,x,i,seat,actions)),seals:(p.seals||[]).map(x=>publicCard(s,x,i,seat,actions))})),actions:canAct?actions.map(a=>{const refs=actionCardRefs(a,s.decision,publicRefs),hint=shieldChoiceSummary(s,a);return {id:a.id,kind:a.kind,label:hint?a.label+'（'+hint+'）':a.label,...(a.number!==undefined?{number:a.number}:{}),...(a.kind==='play'?{playType:playFaces(card(a.cardId))[a.face||0].type,...(a.cost!==undefined?{cost:Number.isFinite(a.cost)?a.cost:'∞'}:{}),...(a.requiresMethod||a.alternative||a.freeSummon||a.g7Payment||a.g18Reducers||a.g26Reducers?{requiresMethod:true}:{})}:{}),...(a.kind==='attack'&&a.target==='player'?{target:'player',...(a.shield?{shieldIndex:s.players[1-seat].shields.findIndex(x=>x.uid===a.shield)}:{})}:{}),...(refs.length?{targetUids:refs}:{}),uid:a.uid||(refs.length===1?refs[0]:null)||(['g29_Bases','g29_Destroy','g29_Arc','g29_RevivePick','g29_ReviveNext','g29_Danger','g29_BTSelect','g29_LandPick','g28_PizzaPick','g28_ManaDeploy','g28_GyaiRecover','g28_Dagra','g28_Deploy','g28_ExecuteBase','g28_TapPick','g28_ElementMana','g27_Recover','g27_Untap','g27_HandTop','g27_Shield','g27_KanDeath','g27_Tap','g26_Ever','g26_Tap','g26_Deploy','g23_Unseal','g13_Seal','g13_Sis','g13_Murder','g13_Borrow','g13_JagaRevive','g13_FootRecover','g13_ManaHand'].includes(s.decision?.task?.op)?s.decision.choices[a.choice]?.value:['g29_JuraPick','g29_InvPick','g28_Execute','g28_HandDeck','g13_Lord','g26_Select','g26_Order'].includes(s.decision?.task?.op)?s.decision.choices[a.choice]?.value?.uid:['g4_Airvo','g8_Savak'].includes(s.decision?.task?.op)?s.decision.choices[a.choice]?.value?.uid:null)};}):[]};return v;
}
export function createDuelService({store,key,now=()=>Date.now(),code=()=>randomBytes(8).toString('hex').toUpperCase(),seed=()=>randomBytes(4).readUInt32LE(),uid=randomUUID,readQrAbility=()=>readOfficialQrAbility2713()}={}){
 if(!key||Buffer.from(key,'base64').length!==32)throw Error('DUEL_STATE_KEY must be configured');
 async function load(c,user,token){const row=await store.getRoom(roomCode(c),token);if(!row)fail('room/not-found','ルームが見つかりません。コードを確認してください。',404);const s=openRoom(row.doc,key);if(s.engineVersion!==ENGINE_VERSION)fail('room/version','対戦処理が更新されました。新しいルームを作成してください。',409);return {...row,state:s};}
 const writable=s=>{if(s.expiresAt<=now())fail('room/expired','ルームの有効期限が切れました。新しく作成してください。',410);};
 async function active(user,token,withSession=false){
  const ref=await store.getSession(user.uid,token);let row=null;
  if(ref){
   if(typeof ref.version!=='string'||!ref.version)throw Error('Session version is required');
   try{const candidate=await load(ref.code,user,token);if(indexOf(candidate.state,user)>=0&&candidate.state.expiresAt>now()&&['waiting','playing'].includes(candidate.state.phase))row=candidate;}
   catch(e){if(!['room/not-found','room/integrity','room/version','room/forbidden'].includes(e.code))throw e;}
  }
  return withSession?{row,sessionVersion:ref?.version??null}:row;
 }
 async function save(s,previous,user,token,session=false){s.updatedAt=now();const doc=sealRoom(s,key);if(doc.ciphertext.length>750000)fail('room/size','対戦データの保存上限に達しました。',409);await store.commit({doc,previous,session:session?{uid:user.uid,code:s.code,previous:session.previous}:null},token);return projectRoom(s,user,now());}
 const requestId=b=>{if(typeof b.requestId!=='string'||!/^[A-Za-z0-9-]{16,80}$/.test(b.requestId))fail('request/id','送信内容を確認して、もう一度操作してください。');return b.requestId;};
 function remember(s,b,user){s.requests.push({uid:user.uid,id:b.requestId});s.requests=s.requests.slice(-32);s.revision++;}
 function already(s,b,user){requestId(b);return s.requests.some(x=>x.uid===user.uid&&x.id===b.requestId);}
 async function resume(user,token){const row=await active(user,token);return row?projectRoom(row.state,user,now()):null;}
 async function create(b,user,token){requestId(b);const {row:existing,sessionVersion}=await active(user,token,true);if(existing){if(existing.state.requests.some(x=>x.uid===user.uid&&x.id===b.requestId))return projectRoom(existing.state,user,now());fail('room/active','進行中のルームがあります。「対戦を再開」から戻ってください。',409);}const deck=deckInput(b.deck),time=now(),s={schemaVersion:PROTOCOL,engineVersion:ENGINE_VERSION,code:roomCode(code()),hostUid:user.uid,guestUid:'',phase:'waiting',revision:0,expiresAt:time+ROOM_LIFETIME,updatedAt:time,profiles:[profile(user,b.honorId,b.avatar),null],decks:[deck,null],game:null,requests:[{uid:user.uid,id:b.requestId}],events:[]};return save(s,null,user,token,{previous:sessionVersion});}
 async function join(b,user,token){const row=await load(b.code,user,token),s=row.state;if(indexOf(s,user)>=0){if(s.hostUid===user.uid)fail('room/self','同じアカウント同士では対戦できません。友達にコードを共有してください。',409);return projectRoom(s,user,now());}writable(s);if(s.phase!=='waiting'||s.guestUid)fail('room/full','このルームは既に対戦を開始しています。',409);const {row:existing,sessionVersion}=await active(user,token,true);if(existing)fail('room/active','進行中のルームを終了してから参加してください。',409);requestId(b);const deck=deckInput(b.deck);
 if(!sameDeckFormat(s.decks[0],deck))fail('deck/format','ルームと同じフォーマットのデッキを選んでください。',409);
 s.decks[1]=deck;s.guestUid=user.uid;s.profiles[1]=profile(user,b.honorId,b.avatar);s.phase='playing';s.progressAt=now();s.game=createGame(s.decks,{seed:seed(),first:seed()%2,externalFactActors2742:[0,1]});
 const openingUids=new Map();
 for(const p of s.game.players)for(const zone of ['deck','hand','shields','extra','gr','seals',...(s.game.g2765Opening?['g34Holding']:[])])for(const x of p[zone]||[]){const prior=x.uid;x.uid=uid();openingUids.set(prior,x.uid);}
 // Opening hand abilities are queued before private instance IDs are randomized.
 for(const entry of s.game.pendingEffects||[])if(entry.task?.op==='g34_FirstField2123'){
  entry.uid=openingUids.get(entry.uid)??entry.uid;entry.task.uid=openingUids.get(entry.task.uid)??entry.task.uid;
 }
 s.events.push({player:s.game.first,turn:1,text:'対戦開始。先攻の最初のドローはありません。'});remember(s,b,user);return save(s,row.version,user,token,{previous:sessionVersion});}
 async function mutate(b,user,token,kind){const row=await load(b.code,user,token),s=row.state,seat=indexOf(s,user);if(seat<0)fail('room/forbidden','参加者だけが操作できます。',403);if(already(s,b,user))return projectRoom(s,user,now());writable(s);if(!Number.isSafeInteger(b.revision)||b.revision!==s.revision)fail('room/conflict','盤面が更新されました。最新の状態を確認してください。',409);
  if(kind==='cancel'){if(s.phase!=='waiting'||seat!==0)fail('room/phase','待機中の自分のルームだけを閉じられます。',409);s.phase='cancelled';}
  else{if(s.phase!=='playing')fail('room/phase','この対戦は終了しています。',409);
   if(kind==='endIdle'){
    if(gameFinished(s.game)||getLegalActions(s.game)[0]?.player!==1-seat||now()-(s.progressAt??s.updatedAt)<180000)
     fail('room/active','盤面が変わったか、まだ中断できません。',409);
    endWithoutWinner(s.game,'unresolved','3分以上操作がなかったため中断・未決着','idle');
    s.phase='finished';
    s.events.push({player:seat,turn:s.game.turn,round:displayTurn(s.game),text:'対戦を未決着で中断しました。'});
   }else if(['offerDraw','acceptDraw','declineDraw','withdrawDraw'].includes(kind)){
    if(gameFinished(s.game))fail('room/phase','この対戦は終了しています。',409);
    if(kind==='offerDraw'){
     if(s.drawOffer)fail('draw/pending','引き分けの提案は既に届いています。',409);
     s.drawOffer={seat,id:b.requestId};
    }else{
     if(!s.drawOffer||b.offerId!==s.drawOffer.id)fail('draw/stale','引き分けの提案が更新されました。盤面を確認してください。',409);
     const own=s.drawOffer.seat===seat;
     if(kind==='withdrawDraw'?!own:own)fail('draw/forbidden','相手の提案への返答、または自分の提案の取消を選んでください。',409);
     if(kind==='acceptDraw'){endWithoutWinner(s.game,'draw','両プレイヤーの合意による引き分け','agreement');s.phase='finished';s.draw=true;}
     delete s.drawOffer;
    }
    s.events.push({player:seat,turn:s.game.turn,round:displayTurn(s.game),text:{offerDraw:'引き分けを提案しました。',acceptDraw:'引き分けに合意しました。',declineDraw:'引き分けの提案を辞退しました。',withdrawDraw:'引き分けの提案を取り消しました。'}[kind]});
   }
   else if(kind==='externalCondition2750'){
    if(gameFinished(s.game))fail('room/phase','この対戦は終了しています。',409);
    try{step(s.game,{kind:'requestExternalCondition2750',owner:b.owner,key:b.condition,player:seat});}catch(e){fail('condition/unavailable',e.message,409);}
    s.events.push({player:seat,turn:s.game.turn,round:displayTurn(s.game),text:'場外の状況の更新確認を開始しました。'});s.events=s.events.slice(-80);
   }
   else if(kind==='resign'){s.game.winner=1-seat;s.game.reason=s.profiles[seat].publicName?s.profiles[seat].name+'が投了しました':'投了しました';s.game.decision=null;s.phase='finished';s.events.push({player:seat,turn:s.game.turn,round:displayTurn(s.game),text:'投了しました。'});}
   else{
    const legal=getLegalActions(s.game),a=legal[b.actionId];
    if(!Number.isSafeInteger(b.actionId)||!a||a.player!==seat)fail('move/illegal','今はこの操作を選べません。',409);
    let chosen=a;
    if(b.number!==undefined){
     if(s.game.decision?.task?.op!=='g9Number'||!(b.number==='∞'||Number.isSafeInteger(b.number)&&b.number>=(s.game.decision.task.minNumber??0)))
      fail('move/number','宣言する数字を確認してください。');
     chosen={...a,number:b.number};
    }
    const finishReview=observeMove(s,seat,a,legal);
    const explanationBefore=captureActionExplanation(s.game,a),actionTurn=s.game.turn,actionRound=displayTurn(s.game),logStart=s.game.log.length,actionsBefore=s.game.actions;
    let officialQrReading=null;
    if(a.kind==='readQr2713')try{officialQrReading=await readQrAbility();}catch{fail('qr/unavailable','公式の能力を読み取れませんでした。もう一度試すか、読み取らずに召喚してください。',503);}
    step(s.game,chosen,{manualMana:true,...(officialQrReading?{officialQrReading}:{})});
    if(officialQrReading)s.events.push({player:seat,turn:actionTurn,round:actionRound,text:'ロックマンエグゼ＆勝太：'+officialQrReading.text});
    for(const entry of s.game.log.slice(logStart)){
     if(['narrationRule','narrationResult','godName2466','g2465DrawDeclare','g1333PublicHandReturn','vividDraw','g1686ZeroReveal','g2123FieldReveal'].includes(entry.type)||entry.type==='reveal'&&entry.g2464Public===true)
      s.events.push({player:entry.player,turn:entry.turn,round:entry.round,text:entry.text});
    }
    // Pending payments and their selections are private. Record the operation only after it commits.
    const paying=s.game.decision?.type==='manaPayment'||['selectMana','confirmMana','cancelMana'].includes(a.kind);
    if(!paying||s.game.actions>actionsBefore){
     const text={
      charge:'カードをマナに置きました。',play:'カードを使いました。',confirmMana:'マナを支払いました。',
      attack:'攻撃しました。',block:'ブロックしました。',endTurn:'ターンを終了しました。',skipCharge:'マナに置かずに進みました。'
     }[a.kind]||'効果の選択を進めました。';
     const explanation=finishActionExplanation(explanationBefore,s.game,a);s.events.push({player:seat,turn:actionTurn,round:actionRound,...finishReview(),text:explanation?text+' '+actionExplanationText(explanation):text,...(explanation?{explanation}:{})});
    }
    s.events=s.events.slice(-80);
    if(gameFinished(s.game))s.phase='finished';
    else if(s.game.actions>=2500||s.game.turn>=160){s.phase='finished';endWithoutWinner(s.game,'unresolved','処理上限のため中断・未決着','processing-limit');}
   }
  }if(kind==='move'||kind==='externalCondition2750')s.progressAt=now();if(s.phase==='finished')delete s.drawOffer;remember(s,b,user);return save(s,row.version,user,token);
 }
 return {endIdle:(b,u,t)=>mutate(b,u,t,'endIdle'),externalCondition2750:(b,u,t)=>mutate(b,u,t,'externalCondition2750'),offerDraw:(b,u,t)=>mutate(b,u,t,'offerDraw'),acceptDraw:(b,u,t)=>mutate(b,u,t,'acceptDraw'),declineDraw:(b,u,t)=>mutate(b,u,t,'declineDraw'),withdrawDraw:(b,u,t)=>mutate(b,u,t,'withdrawDraw'),resume,create,join,get:async(c,u,t)=>projectRoom((await load(c,u,t)).state,u,now()),move:(b,u,t)=>mutate(b,u,t,'move'),resign:(b,u,t)=>mutate(b,u,t,'resign'),cancel:(b,u,t)=>mutate(b,u,t,'cancel')};
}
