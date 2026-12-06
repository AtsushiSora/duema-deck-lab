// Declare every zone cost before revealing shields; native mana is paid first.
export function createFourZoneCosts2707(api,h){
 const {card,effective,put,task,choice,opt,cast}=api;
 const zones=['hand','shields','creature','seed'];
 const ref=(x,slot)=>({uid:x.uid,slot,origin:['creature','seed'].includes(slot)?'battle':slot,serial:x.zoneSerial||0,incarnation:x.incarnation||0});
 function source(s,p,c){return s.players[p][c.summonOrigin||'hand']?.find(x=>x.uid===c.executionUid);}
 function enabled(s,p,c){const x=source(s,p,c);return c.g2707FourCost&&c.type==='creature'&&!c.crossing&&(!x||!api.handAbilityIgnored(s,x))&&!api.creatures(s,1-p).some(y=>effective(y,s).noCostReduction);}
 function rows(s,p,c,slot){const z=['creature','seed'].includes(slot)?'battle':slot;if(!api.canMoveZone(s,p,z))return[];
  const actor=c.executionUid??s.players[p][c.summonOrigin||'hand']?.find(x=>x.cardId===c.id)?.uid;
  return s.players[p][z].filter(x=>x.uid!==actor&&!x.sealed&&(slot==='shields'?api.shieldCards(x).some(y=>!y.g37ShieldHeld&&!card(y).gCastle):!x.faceDown)&&
   (slot==='creature'?api.isCreature(s,x):slot==='seed'?h.matches(s,p,x,{g295Tamaseed:true}):true));
 }
 function discount(s,p,c){if(!enabled(s,p,c)||c.g2707Handled)return 0;const a=rows(s,p,c,'creature'),b=rows(s,p,c,'seed'),battle=a.length&&b.length&&(a.length>1||b.length>1||a[0].uid!==b[0].uid)?2:a.length||b.length?1:0;return Number(!!rows(s,p,c,'hand').length)+Number(!!rows(s,p,c,'shields').length)+battle;}
 function valid(s,t){const x=source(s,t.p,t.c);return x&&(x.zoneSerial||0)===t.serial&&t.selected.every(r=>rows(s,t.p,t.c,r.slot).some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial&&(r.origin!=='battle'||(x.incarnation||0)===r.incarnation)));}
 function quote(t){const old=t.args[4];return {...t.c,...(typeof old==='object'?old:old!==null?{cost:old}:{}),g2707Handled:true,g2707Refs:t.selected,g39Reduction:(old?.g39Reduction||0)+t.selected.length};}
 function begin(s,p,c,args){if(!enabled(s,p,c)||args[1]||args[4]?.fixedPayment||args[4]?.g2707Handled)return false;const x=source(s,p,c);if(!x)return false;put(s,task('g34_FourCost2707',p,c.id,{c,args,serial:x.zoneSerial||0,selected:[]}));return true;}
 function validRefs(s,p,c,refs){return (!refs.length||enabled(s,p,c))&&refs.every(r=>rows(s,p,c,r.slot).some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial&&(r.origin!=='battle'||(x.incarnation||0)===r.incarnation)));}
 function pay(s,p,x,c,execution){const refs=execution.alternativeCost?.g2707Refs;if(execution.free||!refs?.length)return false;
  (s.players[p].g34Holding??=[]).push(x);put(s,task('g34_FourFinish2707',p,c.id,{uid:x.uid,c,execution}));
  api.move(s,refs.filter(r=>r.origin==='battle').map(r=>({player:p,uid:r.uid,to:'grave',toOwnerGrave:true,destroy:true,controller:p})),{kind:'g2707MixedCost',g2707Costs:{p,source:c.id,refs}});return true;
 }
 // The battlefield replacement plans and leave LKI exist before off-board
 // costs move. Replacement payments reserve overlapping hand/shield cards.
 function prepare(s,batch){const t=batch.after?.g2707Costs;if(!t||batch.after.g2707Prepared)return false;batch.after.g2707Prepared=true;batch.after.snapshot401=batch.snapshot;
  const reservedHand=batch.rows.filter(r=>r.plan.kind==='jashin').flatMap(r=>r.plan.cards||[]),reservedShields=batch.rows.filter(r=>['ex','escape'].includes(r.plan.kind)).map(r=>r.plan.shield);
  s.leaving=null;put(s,task('g34_FourOffboard2707',t.p,t.source,{batch,refs:t.refs,reservedHand,reservedShields,stage:0}));return true;
 }
 function finish(s,t,baseUid){const own=s.players[t.p],x=api.remove(own.g34Holding||[],t.uid);if(x)api.resumeBads2016(s,t.p,x,t.c,{...t.execution,baseUid});}
 function run(s,t){switch(t.op){
  case'g34_FourCost2707':{
   if(!valid(s,t))break;const available=zones.filter(slot=>!t.selected.some(r=>r.slot===slot)).flatMap(slot=>rows(s,t.p,t.c,slot).filter(x=>!t.selected.some(r=>r.uid===x.uid)).map(x=>({x,r:ref(x,slot)})));
   choice(s,t,'召喚コストを減らすカードを各1つまで選ぶ（全て選んでから同時に墓地へ）',[
    ...available.map(({x,r})=>opt(({hand:'手札',shields:'シールド',creature:'クリーチャー',seed:'タマシード'})[r.slot]+': '+(r.slot==='shields'?'シールド'+(s.players[t.p].shields.indexOf(x)+1):card(x).name),r,5,r.slot==='shields'?undefined:x.cardId)),
    ...(api.canPay(s,t.p,quote(t))?[opt(t.selected.length+'つを選んで召喚（'+api.summonCost(s,t.p,quote(t))+'マナ）','finish',10)]:[]),opt('召喚をやめる',null,-1000)]);break;
  }
  case'g34_FourOffboard2707':{
   const own=s.players[t.p];if(t.stage===0){put(s,{...t,stage:1});const r=t.refs.find(r=>r.origin==='hand'),x=r&&own.hand.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);if(x&&!t.reservedHand.includes(x.uid))api.discardSelected(s,t.p,[x.uid],t.source,t.p);}
   else if(t.stage===1){put(s,{...t,stage:2});const r=t.refs.find(r=>r.origin==='shields'),x=r&&own.shields.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);if(x&&!t.reservedShields.includes(x.uid))api.moveShield(s,t.p,x.uid,'grave',{handEffects:false,toOwnerGrave:true});}
   else api.resumeCostBatch2707(s,t.batch);break;
  }
  case'g34_FourFinish2707':{
   const x=s.players[t.p].g34Holding?.find(x=>x.uid===t.uid);if(!x)break;const bases=api.evolutionBases(s,t.p,t.c);
   if(!bases.length){api.remove(s.players[t.p].g34Holding,t.uid);s.players[t.p][t.execution.origin].push(x);api.log(s,t.p,'summonFailed',card(x).name+'は進化元がなくなったため元のゾーンに残る（支払い済みマナは戻らない）',{cardId:x.cardId});break;}
   choice(s,t,'コスト支払い後の進化元を選ぶ',bases.map(x=>opt(card(x).name,{uid:x.uid,incarnation:x.incarnation||0},10,x.cardId)));break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){if(t.op==='g34_FourCost2707'){
  if(!valid(s,t))return true;if(v==='finish'){if(api.canPay(s,t.p,quote(t))){const args=[...t.args];args[4]=quote(t);cast(s,t.p,...args);}}
  else if(v&&!t.selected.some(r=>r.slot===v.slot||r.uid===v.uid)&&validRefs(s,t.p,t.c,[v]))put(s,{...t,selected:[...t.selected,v]});return true;
 }if(t.op==='g34_FourFinish2707'){if(v&&api.evolutionBases(s,t.p,t.c).some(x=>x.uid===v.uid&&(x.incarnation||0)===v.incarnation))finish(s,t,v.uid);return true;}return false;}
 return{discount,begin,validRefs,pay,prepare,run,chosen};
}
