import {policyLook} from './champion-zone-policy.js';
// Face-up shields use physical cards and stable shield groups, including stacked shields.
export function createShieldPhotoRules(api){
 const{card,faces,cost,colors,effective,creatures,put,task,choice,opt,skip,remove,clear,enter,cast,move,targetOptions}=api;
 const armored=c=>String(c.race).includes('アーマード'),dragon=c=>String(c.race).includes('ドラゴン'),ad=c=>String(c.race).includes('アーマード・ドラゴン');
 const shields=(s,p)=>{
  const own=s.players[p];
  if(!Array.isArray(own.shields))return own.publicShields||[];
  return own.shields.some(x=>x.shieldStack?.length||x.g2766ShieldPacket)?own.shields.flatMap(api.shieldCards):own.shields;
 };
 // A fortified castle continues to exist until the shield's S-triggers finish (rule304.3).
 const fallingCastles1970=(s,p)=>(s.g1968CastleFalls||[]).filter(r=>r.p===p).flatMap(r=>(s.players[p].g34Holding||[]).filter(x=>x.uid===r.uid&&x.g1968Fortified));
 const up=(s,p)=>[...shields(s,p),...fallingCastles1970(s,p)].filter(x=>x.faceUp);
 const shieldAbilitiesMuted=(s,p)=>s.players[1-p].battle.some(x=>
  card(x).g1343ShieldMute&&!x.faceDown&&api.isCreature(s,x)&&!api.ignored(s,x));
 const activeUp=(s,p)=>shieldAbilitiesMuted(s,p)?[]:up(s,p).filter(x=>!card(x).g1968TraditionalCastle||x.g1968Fortified);
 const castles=(s,p,flag)=>activeUp(s,p).filter(x=>card(x).gCastle&&card(x)[flag]);
 const namedCastle1971=(s,p,c)=>activeUp(s,p).map(x=>card(x).g1971NamedCastle).filter(r=>r&&[c.name,...(c.additionalNames||[])].some(n=>String(n).includes(r.nameIncludes)));
 const shieldGoCount=(s,p)=>activeUp(s,p).filter(x=>card(x).shieldGo).length;
 const on=(s,p,x,op,more={})=>api.enqueue(s,p,{uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:task('g33_'+op,p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,...more})});
 const shieldEffect=(p,x,defs)=>({player:p,uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Sequence',p,x.cardId,{defs:defs.map(d=>d.g2134OtherShield?{...d,g2134ShieldUid:x.uid}:d)})});
 const crestEffect=(p,x,defs)=>({player:p,uid:x.uid,source:x.cardId,effect:'extended',
  task:task('g33_Crest1030',p,x.cardId,{uid:x.uid,serial:x.zoneSerial||0,defs})});
 const activeCrest=(s,c)=>!api.spellIgnored(s,c);
 const judgmentCrest2639=c=>c.type==='spell'&&String(c.race).split('/').some(r=>r==='裁きの紋章'||r==='裁きの紋章Z');
 const diamondSources2639=(s,p)=>[...creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&effective(x,s).g2639Diamond&&!api.ignored(s,x)).map(x=>({x,battle:true})),...activeUp(s,p).filter(x=>card(x).g2639Diamond).map(x=>({x,battle:false}))];
 const momoKey=x=>x.uid+'@'+(x.incarnation||0),momos=(s,p)=>s.players[p].battle.filter(x=>card(x).g41Momo&&!api.ignored(s,x)&&api.isCreature(s,x)&&s.g41MomoUsed?.[momoKey(x)]!==s.turn);
 const replaceable=(s,pending,to)=>!pending.options.virtualArgs||api.canReplaceExecution(s,pending.options.g2587Owner??pending.p,pending.options.virtualArgs[0],to);
 // Execution replacement happens before recordUse/cast triggers. Rule101.5b gives
 // the active player's optional replacement the first opportunity, even on own spells.
 const mercuryUnder=x=>[x,...(x.godLinks||[])].flatMap(y=>(y.under||[]).flatMap(api.layers));
 const mercuries=(s,p)=>creatures(s,p).filter(x=>!api.ignored(s,x)&&effective(x,s).g2437Mercury&&mercuryUnder(x).length);
 // Each physical Super-Soul grant is a separate once-per-turn ability.
 const delFinKey2702=(host,source)=>'delFin2702:'+momoKey(host)+':'+source;
 function delFins2702(s,p){return creatures(s,p).flatMap(x=>{
  if(!x.tapped||x.sealed||x.faceDown||api.ignored(s,x))return[];
  const c=effective(x,s),sources=[...(c.g2702DelFinCounter?[{uid:x.uid,source:x.cardId}]:[]),
   ...(c.g404Inherited||[]).filter(r=>r.grants.g2702DelFinCounter)];
  return sources.map(r=>{const physical=api.allLayers(x).find(y=>y.uid===r.uid);return{x,source:r.source,key:delFinKey2702(x,r.uid+'@'+(physical?.zoneSerial||0))};}).filter(r=>s.once?.[r.key]!==s.turn);
 });}
 function executionChoices(s,p,pending){
  const opts=[];
  if(p===1-pending.p&&replaceable(s,pending,'grave')&&creatures(s,p).some(x=>!api.ignored(s,x)&&effective(x,s).g33Hikari))opts.push(...up(s,p).map(x=>opt(card(x).name+'を裏返し、実行するカードを墓地へ',x.uid,30,x.cardId)));
  if(p===1-pending.p&&replaceable(s,pending,'mana'))opts.push(...momos(s,p).map(x=>opt(card(x).name+'で実行するカードをマナへ',{momo:momoKey(x)},30,x.cardId)));
  if(p===1-pending.p&&replaceable(s,pending,'mana'))opts.push(...delFins2702(s,p).map(r=>opt(card(r.source).name+'：実行するカードをマナへ',{delFin2702:r.key},30,r.source)));
  if(pending.c.type==='spell'&&replaceable(s,pending,'grave'))for(const x of mercuries(s,p))for(const y of mercuryUnder(x))opts.push(opt(card(x).name+'：'+card(y).name+'を墓地に置き、呪文の実行を置き換える',{mercury:momoKey(x),under:y.uid},30,y.cardId));
  return opts;
 }
 const pool=(s,t)=>(t.ids||[]).map(uid=>s.players[t.p].deck.find(x=>x.uid===uid)).filter(Boolean);
 function look(s,t,n){if(api.deckLocked(s,t.p))return[];const own=s.players[t.p],protectedIds=new Set(Object.entries(own).filter(([k,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(k)).flatMap(([,v])=>v)),xs=policyLook(s,t.p,n,own.deck.filter(x=>!protectedIds.has(x.uid)),api);own.g33Protected=[...(own.g33Protected||[]),...xs.map(x=>x.uid)];api.log(s,t.p,'look',card(t.source).name+'：山札の上'+xs.length+'枚を確認',{cardId:t.source});return xs.map(x=>x.uid);}
 function release(s,p,uid){s.players[p].g33Protected=(s.players[p].g33Protected||[]).filter(x=>x!==uid);}
 function addFace(s,p,x,fromDeck=false){
  if(!x)return null;
  clear(x,'shields');
  if(fromDeck&&s.players.some(y=>y.battle.some(x=>effective(x,s).deckRedirect))){
   api.addZone(s,p,'grave',x);
   return null;
  }
  x.faceUp=true;
  api.addZone(s,p,'shields',x);
  api.notifyShieldAdded(s,p,x);
  api.log(s,p,'shieldAdd',card(x).name+'を表向きでシールド化',{cardId:x.cardId});
  return x;
 }
 function faceTop(s,p){
  if(!api.canAddShield(s,p))return null;
  const placed=addFace(s,p,api.takeTop(s,p),true);
  api.deckCheck(s,p);
  return placed;
 }
 function take(s,t,uid,to){if(to==='shields'&&!api.canAddShield(s,t.p)){release(s,t.p,uid);return null;}const x=remove(s.players[t.p].deck,uid);release(s,t.p,uid);if(x){if(to==='shields')addFace(s,t.p,x,true);else{clear(x,to);api.addZone(s,t.p,to,x);}}return x;}
 function run(s,t){if(!t.op.startsWith('g33_'))return false;const own=s.players[t.p],opp=s.players[1-t.p];switch(t.op){
 case'g33_Crest1030':{
  // The face-up condition is checked when the pending ability resolves (rule 603.4).
  const source=up(s,t.p).find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
  if(source&&activeCrest(s,card(source)))put(s,{...t,op:'g34_Sequence'});
  break;
 }
 case'g33_FaceTop':{
  const placed=faceTop(s,t.p);
  if(placed&&t.g654MovedFilter)put(s,{...t,op:'g34_OnShieldMove654',placed:placed.uid});
  break;
 }
 case'g33_Hikari':case'g33_Resolve':{const ids=look(s,t,t.op==='g33_Hikari'?2:3);if(ids.length)put(s,{...t,op:'g33_FacePick',ids,resolve:t.op==='g33_Resolve'});break;}
 case'g33_FacePick':choice(s,t,'表向きでシールド化する1枚を選ぶ',pool(s,t).map(x=>opt(card(x).name,x.uid,armored(card(x))?10:5,x.cardId)));break;
 case'g33_GravePick':choice(s,t,'墓地に置く1枚を選ぶ（そのコスト以下の相手を破壊）',pool(s,t).map(x=>opt(card(x).name,x.uid,cost(card(x)),x.cardId)));break;
 case'g33_Destroy':choice(s,t,'墓地に置いたカードのコスト以下の相手を1体破壊する',targetOptions(s,t.p,creatures(s,1-t.p).filter(x=>cost(effective(x,s))<=t.max)));break;
 case'g33_Bounce':choice(s,t,'相手クリーチャーを1体、手札に戻す？',[...targetOptions(s,t.p,creatures(s,1-t.p)),skip()]);break;
 case'g33_Mirror':if(t.optional)choice(s,t,'山札の上1枚を表向きでシールドの上に置く？',[opt('置く',true,15),skip()]);else put(s,{...t,op:'g33_MirrorShield'});break;
 case'g33_MirrorShield':choice(s,t,'上にカードを置く自分のシールドを選ぶ',own.shields.map((x,i)=>opt('シールド'+(i+1),x.uid,0)));break;
 case'g33_D4':choice(s,t,'見るシールドを選ぶ',[0,1].flatMap(p=>s.players[p].shields.map((x,i)=>opt((p===t.p?'自分':'相手')+'のシールド'+(i+1),{p,uid:x.uid},p===t.p?10:0))));if(!own.shields.length&&!opp.shields.length)api.draw(s,t.p,2);break;
 case'g33_D4Flip':{const root=api.findShield(s.players[t.owner],t.shield);if(root)choice(s,t,'見たシールドのカードを表向き・裏向きにする？',[...api.shieldCards(root).flatMap(x=>[opt(card(x).name+'を表向きにする',{uid:x.uid,faceUp:true},t.owner===t.p&&!x.faceUp?10:0,x.cardId),opt(card(x).name+'を裏向きにする',{uid:x.uid,faceUp:false},t.owner!==t.p&&x.faceUp?10:0,x.cardId)]),skip()]);else api.draw(s,t.p,2);break;}
 case'g33_Parfe':choice(s,t,'「あとはたのんだぞ」：効果を選ぶ',[opt('相手のコスト3以下をシールド化する','remove',creatures(s,1-t.p).some(x=>cost(effective(x,s))<=3)?25:0),opt('山札の上1枚を表向きでシールド化する','add',15)]);break;
 case'g33_ParfeRemove':choice(s,t,'シールド化する相手のコスト3以下を選ぶ',targetOptions(s,t.p,creatures(s,1-t.p).filter(x=>cost(effective(x,s))<=3)));break;
 case'g33_Offer':{const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);if(x&&own.mana.length>=2&&api.canEnter(s,t.p,card(x),{origin:'hand',execution:false}))choice(s,t,'パルフェ・ルピアを手札から出す？',[opt('出す',true,40,x.cardId),skip()]);break;}
 case'g33_TapLock':choice(s,t,'相手1体をタップし、次の自分のターンまでアンタップを封じる',targetOptions(s,t.p,creatures(s,1-t.p)));break;
 case'g33_Draw2':choice(s,t,'カードを2枚引く？',[opt('引く',true,own.deck.length>2?15:-100),skip()]);break;
 case'g33_Deka':{const ids=look(s,t,4);put(s,{...t,op:'g33_DekaPick',ids});break;}
 case'g33_DekaPick':choice(s,t,'ドラゴンまたはファイアー・バードを1枚、手札に加える？',[...pool(s,t).filter(x=>dragon(card(x))||String(card(x).race).includes('ファイアー・バード')).map(x=>opt(card(x).name,x.uid,10+cost(card(x)),x.cardId)),skip()]);break;
 case'g33_Order':{const ids=pool(s,t).map(x=>x.uid);if(!ids.length){const tops=(t.top||[]).map(uid=>remove(own.deck,uid)).filter(Boolean),bottoms=(t.bottom||[]).map(uid=>remove(own.deck,uid)).filter(Boolean);for(const x of [...tops,...bottoms])release(s,t.p,x.uid);own.deck.unshift(...tops);own.deck.push(...bottoms);api.deckCheck(s,t.p);break;}choice(s,{...t,ids},'残りを山札の上・下へ、順に置く',[...pool(s,{...t,ids}).flatMap(x=>[opt(card(x).name+'を山札の上へ',{uid:x.uid,to:'top'},2,x.cardId),opt(card(x).name+'を山札の下へ',{uid:x.uid,to:'bottom'},1,x.cardId)])]);break;}
 case'g33_Charge':{const x=own.mana.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial),xs=own.hand.filter(x=>ad(card(x)));if(x&&xs.length)choice(s,t,'手札のアーマード・ドラゴン・カードを公開して、このマナをアンタップする？',[...xs.map(y=>opt(card(y).name,y.uid,10,y.cardId)),skip()]);break;}
 case'g33_Dogi':(s.extLimits??=[]).push({kind:'entryCost',player:1-t.p,max:7,expires:'end',who:s.active});break;
 case'g33_Final':if(!s.finalUsed?.[t.p]){(s.finalUsed??=[false,false])[t.p]=true;(s.finalHistory??=[false,false])[t.p]=true;api.draw(s,t.p,1);put(s,{...t,op:'g33_FinalPick'});}break;
 case'g33_FinalPick':choice(s,t,'コスト6以下の多色カードを手札かマナから実行する？',[...['hand','mana'].flatMap(origin=>own[origin].flatMap(x=>faces(card(x)).flatMap((c,face)=>cost(c)<=6&&colors(c).length>1&&api.canCast(s,t.p,c,origin)&&(c.type!=='creature'||api.canEnter(s,t.p,c,{origin,execution:true})&&(!c.evolution||api.evolutionBases(s,t.p,c).length))?[opt((origin==='hand'?'手札：':'マナ：')+c.name,{uid:x.uid,origin,face},20+cost(c),x.cardId)]:[]))),skip()]);break;
 case'g33_UntapDragons':for(const x of creatures(s,t.p))if(dragon(effective(x,s)))api.untap(s,t.p,x);break;
 case'g33_UntapArmored':for(const x of creatures(s,t.p))if(armored(effective(x,s)))api.untap(s,t.p,x);break;
 case'g33_Shachi':{const x=own.battle.find(x=>x.uid===t.target&&(x.incarnation||0)===t.targetInc);if(x&&api.isCreature(s,x))move(s,[{player:t.p,uid:x.uid,to:'grave',by:1-t.p}]);break;}
 case'g33_Counter':{const pending=s.g33Executions?.find(x=>x.inst.uid===t.target);if(!pending)break;const opts=executionChoices(s,t.p,pending);if(opts.length)choice(s,t,'「'+pending.c.name+'」の実行を置き換える？',[...opts,skip()]);else finishExecution(s,t.target,null,t.p);break;}
 default:throw Error('未実装の表向きシールド効果：'+t.op);
 }return true;}
 function finishExecution(s,uid,selection,controller){
  const i=s.g33Executions?.findIndex(x=>x.inst.uid===uid);if(i===undefined||i<0)return;
  const pending=s.g33Executions[i],p=controller??1-pending.p;
  if(selection){
   const mercury=selection.mercury&&mercuries(s,p).find(x=>momoKey(x)===selection.mercury),under=mercury&&mercuryUnder(mercury).find(x=>x.uid===selection.under),
    momo=p===1-pending.p&&selection.momo&&momos(s,p).find(x=>momoKey(x)===selection.momo),delFin=p===1-pending.p&&selection.delFin2702&&delFins2702(s,p).find(r=>r.key===selection.delFin2702),shield=p===1-pending.p&&!selection.momo&&!selection.mercury&&!selection.delFin2702&&up(s,p).find(x=>x.uid===selection),to=momo||delFin?'mana':'grave';
   if((under||momo||delFin||shield)&&replaceable(s,pending,to)){
    // The Meteor card and the executed card move as the replacement itself;
    // neither move starts another replacement for this event (rule101.5a).
    s.g33Executions.splice(i,1);
    if(under)api.moveMeteorSources1796(s,p,{uid:mercury.uid,incarnation:mercury.incarnation||0,g2436GodUnder:true,g2437Replacement:true},[{uid:under.uid,to:'grave'}],p);
    if(pending.options.virtualArgs)api.replaceExecutionCard(s,pending.options.g2587Owner??pending.p,pending.options.virtualArgs[0],to);
    else if(!api.wonderReplaced2770(s,pending,to))api.placeExecutionReplacement2437(s,pending.p,pending.inst,to);
    if(momo)(s.g41MomoUsed??={})[momoKey(momo)]=s.turn;if(delFin)(s.once??={})[delFin.key]=s.turn;if(shield)shield.faceUp=false;
    api.log(s,p,'executeReplaced',pending.c.name+'の実行を置き換え、'+(pending.options.alternativeCost?.g2770Dual?'暫定仕様で下面の処理までカードを保留':(momo||delFin?'マナ':'墓地')+'に置いた'),{cardId:pending.inst.cardId});return;
   }
  }
  const next=pending.g2437Players?.[pending.g2437Players.indexOf(p)+1];
  if(next!==undefined){put(s,task('g33_Counter',next,pending.c.id,{target:uid}));return;}
  s.g33Executions.splice(i,1);
  if(pending.options.virtualArgs)api.castBattleSpell(s,pending.p,...pending.options.virtualArgs,true);else api.completeExecution(s,pending.p,pending.inst,pending.c,pending.options);
 }
 function chosen(s,t,v){if(!t.op.startsWith('g33_'))return false;const own=s.players[t.p];switch(t.op){
 case'g33_FacePick':{take(s,t,v,'shields');const ids=t.ids.filter(uid=>uid!==v);if(t.resolve&&ids.length)put(s,{...t,ids,op:'g33_GravePick'});else{for(const uid of ids)take(s,t,uid,'hand');api.deckCheck(s,t.p);}break;}
 case'g33_GravePick':{const x=take(s,t,v,'grave');for(const uid of t.ids.filter(uid=>uid!==v))take(s,t,uid,'hand');put(s,{...t,op:'g33_Destroy',max:x?Math.max(...faces(card(x)).map(cost)):0});api.deckCheck(s,t.p);break;}
 case'g33_Destroy':if(v)move(s,[{player:1-t.p,uid:v,to:'grave'}]);break;
 case'g33_Bounce':if(v)move(s,[{player:1-t.p,uid:v,to:'hand',destroy:false}]);break;
 case'g33_Mirror':if(v)put(s,{...t,op:'g33_MirrorShield'});break;
 case'g33_MirrorShield':{if(!api.canAddShield(s,t.p))break;const x=api.takeTop(s,t.p);if(x){clear(x,'shields');if(s.players.some(y=>y.battle.some(x=>effective(x,s).deckRedirect)))api.addZone(s,t.p,'grave',x);else api.addShieldCard(s,t.p,v,x);}api.deckCheck(s,t.p);break;}
 case'g33_D4':put(s,{...t,op:'g33_D4Flip',owner:v.p,shield:v.uid});break;
 case'g33_D4Flip':if(v){const x=shields(s,t.owner).find(x=>x.uid===v.uid);if(x)x.faceUp=v.faceUp;}api.draw(s,t.p,2);break;
 case'g33_Parfe':put(s,{...t,op:v==='add'?'g33_FaceTop':'g33_ParfeRemove'});break;
 case'g33_ParfeRemove':if(v)move(s,[{player:1-t.p,uid:v,to:'shields',destroy:false}]);break;
 case'g33_Offer':if(v){const x=remove(own.hand,t.uid);if(x)enter(s,t.p,x,null,{origin:'hand',execution:false});}break;
 case'g33_TapLock':{const x=s.players[1-t.p].battle.find(x=>x.uid===v);if(x){api.tap(s,1-t.p,x);(x.tapLocks??=[]).push({who:t.p,afterTurns:own.turns});}break;}
 case'g33_Draw2':if(v)api.draw(s,t.p,2);break;
 case'g33_DekaPick':if(v)take(s,t,v,'hand');put(s,{...t,op:'g33_Order',ids:t.ids.filter(uid=>uid!==v),top:[],bottom:[]});break;
 case'g33_Order':put(s,{...t,ids:t.ids.filter(uid=>uid!==v.uid),[v.to]:[...(t[v.to]||[]),v.uid]});break;
 case'g33_Charge':if(v){const x=own.mana.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial),y=own.hand.find(x=>x.uid===v);if(x&&y){api.log(s,t.p,'reveal',card(y).name+'を公開',{cardId:y.cardId});if(api.canUntapMana(s,x))x.tapped=false;}}break;
 case'g33_FinalPick':if(v){const c=faces(card(own[v.origin].find(x=>x.uid===v.uid)))[v.face];if(c.evolution)put(s,task('putCreature',t.p,t.source,{uid:v.uid,origin:v.origin,execution:true,face:v.face}));else cast(s,t.p,v.uid,true,null,v.face,null,v.origin,'ファイナル革命');}break;
 case'g33_Counter':finishExecution(s,t.target,v,t.p);break;
 default:throw Error('未実装の表向きシールド選択：'+t.op);
 }return true;}
 return{run,chosen,up,activeUp,shieldAbilitiesMuted,shieldGoCount,
 unblocked1974(s,p,x){
  if(s.attack.g484Blocked)return false;
  const sources=activeUp(s,1-p).filter(y=>card(y).g1974CastleUnblockedDeath);
  for(const y of sources)api.enqueue(s,1-p,shieldEffect(1-p,y,[{op:'AfterAttackDestroy',g1197Attacker:true}]));
  return sources.length>0;
 },

 fortifiedST1973(s,p,x){
  if(x.g1968Fortified||shieldAbilitiesMuted(s,p))return false;
  const root=s.players[p].shields.find(root=>api.shieldCards(root).some(y=>y.uid===x.uid));
  return !!root&&api.shieldCards(root).some(y=>y.faceUp&&y.g1968Fortified&&card(y).g1973FortifiedST);
 },
 cannotBreak1973(s,p,root){return creatures(s,p).length>=5&&activeUp(s,p).some(x=>card(x).g1973PerfectCastle)&&api.shieldCards(root).some(x=>x.g1968Fortified);},
 winBattle1973(s,p,x){return api.isCreature(s,x)&&activeUp(s,p).some(x=>card(x).g1973PerfectCastle||card(x).g2411SilverWin);},
 untappedGod1973(s,p,x,target){return dragon(effective(x,s,true))&&String(effective(target,s,true).race).includes('ゴッド')&&activeUp(s,p).some(x=>card(x).g1973NexCastle);},
 battleTasks1973(s,p,x,enemy,opponent){const rose=opponent?activeUp(s,p).filter(y=>card(y).g2214Rose).map(y=>({controller:p,source:y.cardId,player:enemy,ref:{uid:opponent.uid,incarnation:opponent.incarnation||0},amount:-4000})):[];return [...rose,...(dragon(effective(x,s,true))?activeUp(s,p).filter(y=>card(y).g1973NexCastle).map(y=>({controller:p,source:y.cardId,player:p,ref:{uid:x.uid,incarnation:x.incarnation||0},amount:5000,untilEnd:true})):[])];},

 wargenGroups2422(s,p){const ids=new Set(activeUp(s,p).filter(x=>card(x).g2422Wargen).map(x=>x.uid));return s.players[p].shields.filter(root=>api.shieldCards(root).some(x=>ids.has(x.uid))&&!this.cannotBreak1973(s,p,root)).map(api.shieldGroup);},
 forcesCreatureAttack:(s,p)=>activeUp(s,1-p).some(shield=>card(shield).g669ShieldForceCreatureAttack),
 execution(s,p){
  for(const shield of activeUp(s,p))if(card(shield).g668ShieldExecutionDraw)api.enqueue(s,p,shieldEffect(p,shield,[{op:'Draw',n:1,optional:true}]));
 },
 powerModifier(s,x,c=card(x)){
  const p=s.players.findIndex(owner=>owner.battle.some(y=>y.uid===x.uid));
  if(p<0)return 0;
  const allyPower=activeUp(s,p).reduce((power,shield)=>{
   const c=card(shield);
   return power+(c.g1030ShieldAllyPower&&activeCrest(s,c)?c.g1030ShieldAllyPower:0)+(c.g2220Salix&&card(x).g1490Exile?3000:0)+(c.g2414Silver&&s.active!==p?2000:0);
  },0);
  return allyPower+namedCastle1971(s,p,c).reduce((n,r)=>n+(r.power||0),0)+activeUp(s,1-p).reduce((power,shield)=>power+(card(shield).g668ShieldEnemyPower||0),0);
 },
 effect(s,p,c,uid){const effects={shieldFaceTop:'FaceTop',shieldDogi:'Dogi',shieldResolve:'Resolve',shieldBounce:'Bounce',shieldMirror:'Mirror',shieldMirrorSpell:'Mirror',shieldD4:'D4',shieldParfe:'Parfe',shieldDeka:'Deka'};if(!effects[c.effect])return false;put(s,task('g33_'+effects[c.effect],p,c.id,{uid,optional:c.effect==='shieldMirror'}));return true;},
 discount(s,p,c){
  if(judgmentCrest2639(c))return diamondSources2639(s,p).length;
  if(c.type!=='creature'||c.crossing)return 0;
  const n=up(s,p).length;if(!n)return 0;
  const sources=(c.summonOrigin||'hand')==='hand'?creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&!api.ignored(s,x)&&effective(x,s).g1759HandShieldSympathy).length:0;
  return (c.g33FaceDiscount||0)+sources*n*2+namedCastle1971(s,p,c).reduce((n,r)=>n+(r.reduction||0),0)+(c.blocker?activeUp(s,p).filter(x=>card(x).g2413BlockerDiscount).length:0);
 },
 decorate(s,p,x,c){
  if(c.type!=='creature')return c;
  if(armored(c)&&castles(s,p,'g33Mai').length)c={...c,blocker:true,speedAttacker:true};
  if(colors(c).length>1&&s.players[p].battle.some(y=>card(y).g33Dogi&&!api.ignored(s,y)))c={...c,speedAttacker:true};
  const faceUpShields=activeUp(s,p);
  if(namedCastle1971(s,p,c).some(r=>r.blocker))c={...c,blocker:true};
  if(String(c.race).includes('ハンター')&&faceUpShields.some(y=>card(y).g1970HunterSpeed))c={...c,speedAttacker:true};
  for(const source of faceUpShields){const r=card(source).g1972CastleRaceAura;if(r&&String(c.race).includes(r.race))c={...c,attackBonus:(c.attackBonus||0)+(r.attackBonus||0),...(r.machFighter?{machFighter:true}:{})};}
  const attackBonus=faceUpShields.reduce((n,y)=>n+(card(y).g1970CastleAttacker||0),0);
  if(attackBonus)c={...c,attackBonus:(c.attackBonus||0)+attackBonus};

  if(!c.blocker&&faceUpShields.some(y=>card(y).g1850ShieldBlockers))c={...c,blocker:true};
  if(!c.g401ShieldSaver&&faceUpShields.some(y=>card(y).g663ShieldSaver))c={...c,g401ShieldSaver:true};
  if(c.g663ShieldGoAttackUntapped&&shieldGoCount(s,p))c={...c,attackUntapped:true};
  if(c.g666ShieldGoGrants&&shieldGoCount(s,p)){
   const {power,breaker,...grants}=c.g666ShieldGoGrants;
   c={...c,...grants,...(power?{power:c.power+power}:{}),...(breaker&&c.breaker!=='∞'?{breaker:Math.max(c.breaker||1,breaker)}:{})};
  }
  if(!c.speedAttacker&&faceUpShields.some(y=>card(y).g666ShieldSpeed))c={...c,speedAttacker:true};
  if(!c.blocker&&String(c.race).includes('アウトレイジ')&&faceUpShields.some(y=>card(y).shieldGo)&&s.players[p].battle.some(y=>card(y).g668OutrageBlockers&&!api.ignored(s,y)))c={...c,blocker:true};
  return c;
 },
 beforeExecution(s,p,c,inst,options){if(c.type==='creature'||c.ignoreSpellLocks||c.type==='spell'&&api.castingProhibitionIgnored2425(s,p,c))return false;const pending={p,c,inst,options},players=[s.active,1-s.active].filter(q=>executionChoices(s,q,pending).length);if(!players.length)return false;pending.g2437Players=players;(s.g33Executions??=[]).push(pending);put(s,task('g33_Counter',players[0],c.id,{target:inst.uid}));return true;},
 minimumCost1759(s,p,c,n){return n>0&&c.type==='creature'&&!c.crossing&&(c.summonOrigin||'hand')==='hand'&&up(s,p).length&&creatures(s,p).some(x=>!x.sealed&&!x.faceDown&&!api.ignored(s,x)&&effective(x,s).g1759HandShieldSympathy)?Math.max(1,colors(c).length,n):n;},
 spellCast(s,p,c){if(judgmentCrest2639(c))for(const {x,battle}of diamondSources2639(s,p))api.enqueue(s,p,{player:p,uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,controller:p,...(battle?{creatureOrigin:p}:{elementOrigin1411:p}),defs:[{op:'Draw',n:1,optional:true}]})});},
 guard(s,p,x){return ad(effective(x,s))&&creatures(s,p).some(y=>effective(y,s).g33Kaku);},
 shieldAdded(s,p,x,options={}){
  if(options.fortified1746)for(const y of creatures(s,p))if(!y.sealed&&!y.faceDown&&effective(y,s).g1746CastleEntry&&!api.ignored(s,y))api.enqueue(s,p,{uid:y.uid,source:y.cardId,effect:'extended',task:task('g34_Choose',p,y.cardId,{uid:y.uid,incarnation:y.incarnation||0,controller:p,modes:[{label:'カードを1枚引く',defs:[{op:'Draw',n:1}]},{label:'クリーチャーを1体手札に戻す',defs:[{op:'Target',anyOwner:true,to:'hand',toOwnerHand:true}]},{label:'使わない',defs:[]}]})});
  if(!x.faceUp)return;
  for(const y of creatures(s,p))if(!y.sealed&&!y.faceDown&&!api.ignored(s,y)&&effective(y,s).g1759FaceUpDraw)api.enqueue(s,p,shieldEffect(p,y,[{op:'Draw',n:1,optional:true}]));
  const active=!shieldAbilitiesMuted(s,p);
  if(active&&options.fortified1746&&x.g1968Fortified&&card(x).g1971Fortify)api.enqueue(s,p,shieldEffect(p,x,card(x).g1971Fortify));
  if(active&&card(x).g657FaceUpEntry)api.enqueue(s,p,{
   uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Select',p,x.cardId,{
    owner:'opponent',origin:'battle',to:'hand',n:2,optional:true,filter:{creature:true},
    g173Targets:true,g193Select:true,title:'手札に戻す相手のクリーチャーを2体まで選ぶ'
   })
  });
  if(active&&card(x).g2413Lamoon){
   const root=s.players[p].shields.find(r=>api.shieldCards(r).some(y=>y.uid===x.uid));
   if(root)api.enqueue(s,p,shieldEffect(p,x,[{op:'LamoonStack2413',group:api.shieldGroup(root),rootUid:root.uid,rootSerial:root.zoneSerial||0}]));
  }
  const defs=card(x).g658ShieldOrStart||card(x).g660ShieldEntry;
  if(active&&defs)api.enqueue(s,p,shieldEffect(p,x,defs));
  for(const y of s.players[p].hand)if(card(y).g33Parfe&&s.players[p].mana.length>=2)on(s,p,y,'Offer',{serial:y.zoneSerial||0});},
 shieldLeft(s,p,x){
  if(!x.faceUp||shieldAbilitiesMuted(s,p))return;
  if(card(x).g33Mai)on(s,p,x,'FaceTop');
  if(card(x).g2413ShieldLeave)api.enqueue(s,p,shieldEffect(p,x,card(x).g2413ShieldLeave));
 },
 entry(s,p,x,options){if(!api.isCreature(s,x))return;const c=effective(x,s);for(const source of activeUp(s,p))if(card(source).g2415BlackExplode){const root=s.players[p].shields.find(r=>api.shieldCards(r).some(y=>y.uid===source.uid));api.enqueue(s,p,shieldEffect(p,source,[{op:'BlackExplode2415',castleUid:source.uid,castleSerial:source.zoneSerial||0,castleSource:source.cardId,excludeGroup:api.shieldGroup(root),entrant:{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId},lastKnown:structuredClone(c)}]));}for(const source of activeUp(s,p)){const r=card(source).g1972CastleEntry;if(r&&String(c.race).includes(r.race))api.enqueue(s,p,shieldEffect(p,source,r.defs));}if(!options.selfMuted&&!api.selfStopped(s,p)&&!api.ignored(s,x)){if(c.g33Hikari&&options.revolution)on(s,p,x,'Hikari');if(c.g33Dogi&&options.revolution)on(s,p,x,'Final');}if(ad(c))for(const y of creatures(s,p))if(effective(y,s).g33Golgini&&(y.uid!==x.uid||!options.selfMuted&&!api.selfStopped(s,p)))on(s,p,y,'TapLock');for(const castle of castles(s,1-p,'g33Shachi'))if(cost(c)>s.players[p].mana.length)on(s,1-p,castle,'Shachi',{p,target:x.uid,targetInc:x.incarnation||0,controller:1-p});},
 attack(s,p,x){
  for(const shield of activeUp(s,1-p)){const defs=card(shield).g1972EnemyAttack;if(defs)api.enqueue(s,1-p,shieldEffect(1-p,shield,defs));}
  for(const shield of activeUp(s,p)){
   const defs=card(shield).g662ShieldAttack;
   if(defs)api.enqueue(s,p,shieldEffect(p,shield,defs));
   const crest=card(shield);
   if(crest.g1030ShieldAttack&&activeCrest(s,crest))api.enqueue(s,p,crestEffect(p,shield,crest.g1030ShieldAttack));
  }
  if(api.selfStopped(s,p))return;const c=effective(x,s);if(c.g33Hikari)on(s,p,x,'Hikari');if(c.g33Golgini)on(s,p,x,'Draw2');},
 snapshot(s){return[0,1].flatMap(p=>[
  ...creatures(s,p).filter(x=>effective(x,s).g33Deka).map(x=>({p,uid:x.uid,source:x.cardId})),
  ...activeUp(s,p).filter(x=>card(x).g2414Silver).map(x=>{const root=s.players[p].shields.find(r=>api.shieldCards(r).some(y=>y.uid===x.uid));return{p,uid:x.uid,serial:x.zoneSerial||0,source:x.cardId,kind:'silver2414',group:api.shieldGroup(root),rootUid:root.uid,rootSerial:root.zoneSerial||0,victims:creatures(s,p).filter(y=>!y.sealed&&!y.faceDown).map(y=>({uid:y.uid,incarnation:y.incarnation||0,parts:(y.godLinks||[]).map(z=>({uid:z.uid,incarnation:z.incarnation||0})),refs:api.allLayers(y).map(z=>({uid:z.uid,serial:(z.zoneSerial||0)+1}))}))};}),
  ...activeUp(s,p).filter(x=>card(x).g2412Pandora).map(x=>({p,uid:x.uid,source:x.cardId,kind:'pandora2412',
   aliens:creatures(s,p).filter(y=>!y.sealed&&!y.faceDown&&String(effective(y,s).race).includes('エイリアン')).map(y=>({uid:y.uid,incarnation:y.incarnation||0,parts:(y.godLinks||[]).map(z=>({uid:z.uid,incarnation:z.incarnation||0})),cost:cost(effective(y,s))===Infinity?'∞':cost(effective(y,s))}))}))
 ]);},
 leaving(s,p,x,snapshot,to,destroy){
  if(destroy&&to==='grave'&&snapshot?.some(y=>!y.kind&&y.uid===x.uid&&y.p===p))on(s,p,x,'UntapDragons');
  for(const row of snapshot||[]){
   if(row.kind==='silver2414'&&row.p===p&&to==='grave'&&destroy){
    const victim=row.victims.find(r=>r.uid===x.uid&&r.incarnation===(x.incarnation||0)||r.parts.some(z=>z.uid===x.uid&&z.incarnation===(x.incarnation||0)));
    const source=activeUp(s,p).find(y=>y.uid===row.uid&&(y.zoneSerial||0)===row.serial&&card(y).g2414Silver);
    if(victim&&source)api.enqueue(s,p,shieldEffect(p,source,[{op:'SilverGrave2414',group:row.group,rootUid:row.rootUid,rootSerial:row.rootSerial,refs:victim.refs}]));
   }
   if(row.kind!=='pandora2412'||row.p!==p)continue;
   const victim=row.aliens.find(r=>r.uid===x.uid&&r.incarnation===(x.incarnation||0)||r.parts?.some(z=>z.uid===x.uid&&z.incarnation===(x.incarnation||0)));
   const source=activeUp(s,p).find(y=>y.uid===row.uid&&card(y).g2412Pandora);
   if(victim&&source)api.enqueue(s,p,shieldEffect(p,source,[{op:'ExtraElement1990',g2388AnyCost:true,filter:{creature:true,g1085Psychic:true,race:'エイリアン',belowCost:victim.cost},optional:true}]));
  }
 },
 firstDestruction(s){
  for(const p of [s.active,1-s.active])for(const x of castles(s,p,'g658FirstDestruction'))api.enqueue(s,p,shieldEffect(p,x,[{op:'Draw',n:1,optional:true}]));
 },
 start(s,p){return activeUp(s,p).flatMap(x=>{
  const c=card(x);if(c.g1968TraditionalCastle&&!x.g1968Fortified)return [];const defs=c.g662ShieldStart||(c.gCastle&&c.g658ShieldOrStart);
  return defs?[shieldEffect(p,x,defs)]:[];
 });},
 handMana(s,p,x){if(card(x).g33ChargeReveal)on(s,p,x,'Charge',{serial:x.zoneSerial||0});},
 end(s){
  const ownCastles=activeUp(s,s.active).filter(x=>card(x).g1971CastleEnd).map(x=>shieldEffect(s.active,x,card(x).g1971CastleEnd));
  const out=[...ownCastles,...[0,1].flatMap(p=>castles(s,p,'g33Mai').map(x=>({player:p,uid:x.uid,source:x.cardId,effect:'extended',task:task('g33_UntapArmored',p,x.cardId)})))];
  if(s.g481Attackers?.turn===s.turn&&s.g481Attackers.events.length)return out;
  const p=1-s.active;
  for(const shield of activeUp(s,p)){
   const crest=card(shield);
   if(crest.g1030ShieldQuietEnd&&activeCrest(s,crest))out.push(crestEffect(p,shield,crest.g1030ShieldQuietEnd));
  }
  return out;
 },
 };
}
