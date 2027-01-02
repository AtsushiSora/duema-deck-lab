import assert from 'node:assert/strict';
import {pendingEntry,protectedFromLeaving} from './duel-resolution-observations.mjs';

const ids=rows=>rows.map(x=>x.uid);
// One selection can drain several queues before the next decision. Snapshot
// the selected physical cards and expected order before calling step().
export function continuationExpectation(s,a,e){
 const d=s.decision,t=d?.task;
 if(!t)return;
 const {op,p,source}=t,q=1-p,v=d.choices?.[a.choice]?.value;
 const zone=(z,i=p)=>s.players[i][z],at=(z,k,i=p)=>zone(z,i).find(x=>x.uid===k);
 const live=card=>zone('battle',q).some(x=>x.cardId===card&&!x.faceDown&&!x.sealed);
 const start=s.log.length,turn=s.turn,attacker=s.attack?.attacker;
 const events=type=>s.log.slice(start).filter(x=>x.type===type);
 const follow=()=>s.decision?.task??{};
 const transfer=(from,to,k,i=p)=>{
  const card=at(from,k,i)?.cardId;
  return ()=>{
   assert.ok(card&&!at(from,k,i),op+' origin '+k);
   assert.equal(at(to,k,i)?.cardId,card,op+' destination '+k);
  };
 };
 const block=()=>{
  assert.equal(s.turn,turn);
  assert.equal(s.attack?.attacker,attacker);
  assert.equal(s.decision?.type,'block');
 };
 // Selecting a NEO creature is distinct from choosing its evolution base.
 if(op==='g29_LandPick'&&t.ids?.includes(v)&&at('deck',v)&&e.card(at('deck',v)).neoEvolution){
  const before=ids(zone('deck'));
  return ()=>{
   if(follow().op!=='g29_Deploy')return false;
   const n=follow();
   assert.deepEqual([n.p,n.source,n.uid,n.origin,n.land],[p,source,v,'deck',true]);
   assert.deepEqual(ids(zone('deck')),before);
   assert.deepEqual(s.extTasks.find(x=>x.op==='g29_Order'&&x.source===source)?.ids,t.ids.filter(k=>k!==v));
  };
 }
 if(op==='g29_Deploy'&&t.land&&t.origin==='deck'&&at('deck',t.uid)&&at('battle',v)){
  const deploy=transfer('deck','battle',t.uid),base=at('battle',v).cardId;
  return ()=>{
   if(follow().op!=='g29_Order')return false;
   deploy();assert.ok(!at('battle',v));
   assert.ok(at('battle',t.uid).under?.some(x=>x.uid===v&&x.cardId===base));
   assert.deepEqual(follow().ids,t.ids.filter(k=>k!==t.uid));
  };
 }
 if(op==='g29_Order'&&t.ids.length===2&&t.ids.includes(v)&&s.extTasks?.[0]?.op==='finishSpell'&&s.extTasks[0].uid===t.uid){
  const rest=t.ids.find(k=>k!==v);
  return ()=>{
   if(zone('deck').at(-1)?.uid!==t.uid)return false;
   assert.deepEqual(ids(zone('deck').slice(-3)),[v,rest,t.uid]);
   assert.equal(at('deck',t.uid).cardId,source);
  };
 }
 if(op==='g34_GoldShield2688'&&t.selected?.length===1&&v?.refs){
  const selected=[...t.selected,v],keys=selected.flatMap(x=>x.refs.map(r=>r.uid));
  if(keys.length===2&&keys.every(k=>at('shields',k,q))){
   const cards=keys.map(k=>at('shields',k,q).cardId);
   return ()=>{
    const n=follow();
    if(n.op!=='g34_NightmareOrder1651')return false;
    assert.equal(n.owner,q);assert.deepEqual(n.selected,selected);
    assert.ok(n.refs.length&&n.refs.every(r=>r.p===q&&keys.includes(r.uid)));
    assert.equal(new Set(ids(n.refs)).size,n.refs.length);
    for(const r of n.refs){
     const before=selected.flatMap(x=>x.refs).find(x=>x.uid===r.uid);
     assert.equal(r.serial,before.serial+1);
     assert.equal(at('g34Holding',r.uid,q)?.zoneSerial,r.serial);
    }
    assert.deepEqual(n.remaining,n.refs);
    keys.forEach((k,i)=>{
     assert.ok(!at('shields',k,q));
     const zoneName=n.refs.some(r=>r.uid===k)?'g34Holding':'grave';
     assert.equal(at(zoneName,k,q)?.cardId,cards[i]);
    });
   };
  }
 }
 if(op==='g35_Custom'&&t.name==='alternative'&&v===null&&at('hand',t.uid)){
  const card=at('hand',t.uid).cardId;
  return ()=>pendingEntry(s,p,t.uid,card,'hand');
 }
 if(op==='g41_Charge'&&Array.isArray(v)&&v.length===1&&v[0]==='水'){
  const targets=zone('battle',q).filter(x=>!x.sealed&&e.isCreature(s,x));
  if(targets.length&&targets.every(x=>x.justDiverActive)){
   const field=ids(zone('battle',q)),hand=ids(zone('hand',q)),mana=ids(zone('mana',q));
   const giant=s.pendingEffects?.length===1&&s.pendingEffects[0].effect==='entry'&&s.pendingEffects[0].source==='dmrp13-km3';
   return ()=>{
    assert.notEqual(follow().op,'g41_Water');
    assert.deepEqual(ids(zone('battle',q)),field);
    if(giant){
     assert.deepEqual(ids(zone('hand',q)),[]);
     assert.deepEqual(ids(zone('mana',q)),[...mana,...hand]);
    }else assert.deepEqual(ids(zone('hand',q)),hand);
   };
  }
 }
 if(op==='g41_Charge'&&v===null&&s.active===q&&s.phase==='attack'&&zone('deck').length>1){
  const [first,...rest]=ids(zone('deck')),hand=ids(zone('hand')),shields=ids(zone('shields'));
  return ()=>{
   if(s.turn===turn)return false;
   assert.equal(s.turn,turn+1);assert.equal(s.active,p);
   assert.deepEqual(ids(zone('deck')),rest);assert.deepEqual(ids(zone('hand')),[...hand,first]);
   assert.deepEqual(ids(zone('shields')),shields);
   assert.deepEqual(s.log.slice(start).map(x=>x.type),['turn','draw']);
  };
 }
 if(op==='g35_Custom'&&source==='dm26rp3-S002'&&t.name==='chief'&&v===0){
  return ()=>{
   const n=follow();
   assert.deepEqual([n.op,n.p,n.source,n.uid,n.origin,n.n,n.deploy],['g34_Select',p,source,t.uid,'hand',1,true]);
   assert.deepEqual(n.filter,{race:'ジョーカーズ',max:5});
  };
 }
 if(op==='g35_Custom'&&source==='dm24ex4-012'&&t.name==='terminal'&&v===null&&zone('deck').length>1&&s.phase==='start'&&s.active===p&&s.turn>1){
  const top=zone('deck')[0].uid;
  return ()=>{
   assert.equal(events('draw').length,1);
   assert.ok(at('hand',top)&&!at('deck',top));
  };
 }
 if(op==='g24_GraveHand'&&source==='dmrp06-s06'&&live('dmrp22-042')&&at('grave',v)){
  const before=ids(zone('grave'));
  return ()=>{
   assert.deepEqual(ids(zone('grave')).slice(0,-1),before);
   assert.equal(zone('grave').at(-1)?.cardId,source);
   assert.ok(!at('hand',v));
  };
 }
 if(op==='g19BojiMill'&&source==='dm23rp3-S06'&&v===null&&attacker){
  const deck=ids(zone('deck')),grave=ids(zone('grave'));
  return ()=>{
   block();assert.deepEqual(ids(zone('deck')),deck);assert.deepEqual(ids(zone('grave')),grave);
  };
 }
 if(op==='g11_SSDTarget'&&source==='dmrp07-m01'&&at('battle',v,q)&&zone('deck',q).length>=3){
  const top=ids(zone('deck',q).slice(0,3)),card=at('battle',v,q).cardId;
  return ()=>{
   const moved=zone('deck',q)[3];
   assert.deepEqual(ids(zone('deck',q).slice(0,3)),top);
   assert.ok(!at('battle',v,q)&&moved?.uid===v&&moved.cardId===card&&moved.g11Sideways);
  };
 }
 if(op==='g14_Breaker'&&source==='dm24rp2-S01'&&v==='normal'&&s.attack?.target==='player'&&zone('shields',q).length===3){
  const shields=ids(zone('shields',q));
  return ()=>{
   assert.equal(events('break').length,1);
   assert.equal(zone('shields',q).length,0);
   for(const k of shields)assert.ok(at('hand',k,q));
  };
 }
 // Preserve both the physical target and the reason an ordinary move is replaced.
 const target=at('battle',v?.uid??v,q);
 if(target&&!target.sealed&&!target.faceDown){
  const {uid,incarnation,cardId}=target;
  const protectedChoice=op==='g17_Bounce'&&protectedFromLeaving(s,q,target,e)||
   op==='g34_Target'&&t.to==='hand'&&cardId==='dm23rp4-OR1'&&s.g34ShieldLeftTurn!==turn||
   op==='destroyPower'&&s.extLimits?.some(x=>x.kind==='g627Stay'&&x.ref.uid===uid&&x.ref.incarnation===incarnation&&x.spellCost===undefined);
  if(protectedChoice)return ()=>{
   const kept=at('battle',uid,q);
   assert.ok(kept&&kept.cardId===cardId&&kept.incarnation===incarnation);
   if(op==='g17_Bounce')assert.equal(follow().op,'g17_Lock');
  };
  if(op==='g40_SonkunTarget'&&cardId==='dm22rp1-012'&&zone('battle',q).filter(x=>{
   if(x.sealed||x.faceDown)return false;
   const card=e.effectiveCard(x,s);
   return ['creature','seed'].includes(card.type)&&card.civilizations?.includes('水');
  }).length>=3){
   const bounce=transfer('battle','hand',uid,q);
   return ()=>{
    bounce();assert.ok(!at('grave',uid,q));
    assert.ok(events('leave').some(x=>x.player===q&&x.cardId===cardId&&!x.destroyed));
   };
  }
 }
 if(op==='g34_Break278'&&at('shields',v,q)?.faceUp&&at('shields',v,q).cardId==='dm26rp1-047'){
  const replace=transfer('shields','grave',v,q);
  return ()=>{replace();assert.ok(!at('hand',v,q));};
 }
 if(op==='g34_Choose'&&source==='dmr23-024'&&v===0&&zone('battle',q).length===1){
  // The top card stays when protected. The eligible cards below it return individually.
  const [top]=zone('battle',q),below=top.under||[];
  if(top.cardId==='dm23rp4-S02'&&below.length<8&&!top.faceDown&&!top.sealed&&below.every(x=>!x.under?.length)){
   const returned=below.filter(x=>e.card(x).cost<=5),kept=below.filter(x=>e.card(x).cost>5);
   return ()=>{
    const actual=at('battle',top.uid,q);
    assert.ok(actual&&actual.cardId===top.cardId);
    assert.deepEqual(ids(actual.under||[]),ids(kept));
    for(const x of returned)assert.equal(at('hand',x.uid,q)?.cardId,x.cardId);
    assert.equal(at('grave',t.uid)?.cardId,source);
   };
  }
 }
 if(op==='g34_Choose'&&source==='dm26rp4-S011'&&v===2&&!zone('grave').some(x=>e.card(x).type==='creature'&&e.card(x).cost<=zone('mana').length)){
  const grave=ids(zone('grave')),field=ids(zone('battle'));
  return ()=>{
   if(follow().op==='g34_Choose')return false;
   assert.deepEqual(ids(zone('battle')),field);
   assert.deepEqual(ids(zone('grave')),[...grave,t.uid]);
  };
 }
 if(op==='g34_Select'&&t.deploy&&t.origin==='mana'&&at('mana',v?.uid)?.cardId==='dm26rp4-006'&&live('dm22rp2-016')&&s.active===p&&zone('deck').length>2){
  const ramp=ids(zone('deck').slice(0,2)),destroy=transfer('mana','grave',v.uid);
  return ()=>{
   if(!events('leave').some(x=>x.player===p&&x.cardId==='dm26rp4-006'&&x.destroyed))return false;
   destroy();
   for(const k of ramp)assert.ok(at('mana',k)?.tapped);
  };
 }
 if(op==='g34_Select'&&source==='dm24ex4-012'&&v?.uid&&t.origin==='hand'&&t.selected?.length&&s.players[p].entryLimitThisTurn&&s.players[p].enteredThisTurn===0){
  const [first,...held]=[...t.selected,v.uid],put=transfer('hand','battle',first);
  return ()=>{
   if(follow().op==='g34_Select'&&follow().uid===t.uid)return false;
   put();assert.equal(s.players[p].enteredThisTurn,1);
   for(const k of held)assert.ok(at('hand',k)&&!at('battle',k));
  };
 }
 const entered=s.players[p]?.enteredThisTurn;
 if(op==='g159C_JBig'&&t.entries?.[v]?.borrowedFrom==='dmrp06-s01'){
  const copy=t.entries[v].source,top=ids(zone('deck').slice(0,3));
  return ()=>{
   if(!events('reveal').some(x=>x.cardId===copy))return false;
   const n=follow();
   assert.equal(n.name,'slotPick');assert.equal(n.source,copy);assert.equal(n.uid,t.uid);
   assert.deepEqual(n.ids,top);
  };
 }
 if(op==='g26_Tap'&&at('battle',v,q)?.tapped&&s.pendingEffects?.some(x=>
  x.task?.op==='g34_Untap'&&x.task.p===q&&x.uid===v&&x.incarnation===at('battle',v,q).incarnation)){
  const ref=v+'@'+at('battle',v,q).incarnation;
  return ()=>{
   if(!s.g472Untapped?.groups?.some(g=>g.includes(ref)))return false;
   const x=at('battle',v,q);
   assert.equal(x.tapped,false);assert.ok(x.skipUntap);
  };
 }
 if(op==='g34_Select'&&t.g195HandDeploy&&t.optional&&v===null&&!t.selected.length&&at('hand',t.uid)){
  const hand=ids(zone('hand'));
  return ()=>{
   if(s.log.length!==start||s.turn!==turn)return false;
   assert.notEqual(s.decision,d);assert.deepEqual(ids(zone('hand')),hand);
   assert.ok(!at('battle',t.uid));assert.equal(s.players[p].enteredThisTurn,entered);
  };
 }
 if((op==='g34_TargetDestination467'&&t.g472EffectPlayer===q&&v==='deckTop')||(op==='destroyUntapped'&&v)){
  const owner=t.target?.p??q,id=t.target?.uid??v,x=at('battle',id,owner);
  if(x&&s.g26Extreme?.[owner]&&e.isCreature(s,x)){
   const inc=x.incarnation,shields=ids(zone('shields',owner));
   return ()=>{
    assert.equal(at('battle',id,owner)?.incarnation,inc);assert.ok(at('battle',id,owner));
    assert.deepEqual(ids(zone('shields',owner)),shields);
    assert.ok(!at('grave',id,owner)&&!at('deck',id,owner));
   };
  }
 }
 if(op==='g34_Select'&&t.g183Return&&t.to==='deckTop'&&t.n===2&&t.selected.length===1&&v?.uid&&
    s.pendingEffects?.some(x=>x.source==='dm25rp4-S06')){
  const first=transfer('hand','shields',t.selected[0]),second=transfer('hand','deck',v.uid);
  return ()=>{
   if(!events('shieldAdd').some(x=>x.cardId==='dm25rp4-S06'))return false;
   first();second();assert.equal(zone('deck')[0].uid,v.uid);
  };
 }
 if(op==='g34_Offer'&&v&&t.defs?.[0]?.name==='finalRemove'&&attacker&&!zone('battle',q).length){
  return ()=>{
   if(s.decision?.type!=='block')return false;
   block();assert.equal(zone('battle',q).length,0);assert.equal(events('leave').length,0);
  };
 }
 if(op==='endJagan'&&v===null&&s.endStep?.remaining?.length&&s.endStep.player===q){
  const next=s.endStep.remaining[0],hand=ids(zone('hand')),deck=ids(zone('deck'));
  return ()=>{
   if(s.decision?.type!=='gaiaDeclare')return false;
   assert.equal(s.turn,turn);assert.equal(s.decision.player,q);assert.equal(s.decision.uid,next);
   assert.deepEqual(ids(zone('hand')),hand);assert.deepEqual(ids(zone('deck')),deck);
  };
 }
 if(op==='discard'&&v&&t.n===1&&s.triggers?.entries?.length>1){
  const moved=transfer('hand','grave',v),card=at('hand',v)?.cardId;
  return ()=>{
   if(s.decision?.type!=='entryOrder')return false;
   moved();
   // The next simultaneous entry belongs to the active player first.
   const entries=s.triggers.entries,first=entries.some(x=>x.player===s.active)?s.active:1-s.active;
   assert.equal(s.decision.player,first);
   assert.ok(entries.filter(x=>x.player===first).length>1);
   assert.ok(events('discard').some(x=>x.cardId===card&&x.player===p));
  };
 }
 if(op==='g34_Order'&&t.rest==='bottom'&&!t.ordered.length&&t.ids.length===2&&t.ids.includes(v)&&
    zone('deck').length===2&&s.pendingEffects?.some(x=>x.source==='dm26rp4-022')){
  const order=[v,t.ids.find(x=>x!==v)];
  return ()=>{
   if(!events('draw').length)return false;
   assert.deepEqual(ids(zone('hand').slice(-2)),order);assert.equal(zone('deck').length,0);
   assert.equal(s.winner,q);assert.equal(events('finish').length,1);
  };
 }
 // とこしえの超人 replaces entry from outside the hand. The last
 // remaining object in a two-card ordering is processed automatically.
 const reveal=op==='g34_Offer'&&v&&t.defs?.[0]?.op==='RevealMove514'&&t.defs[0].to==='battle';
 if((op==='g7Next'&&v||reveal)&&live('dmrp17-025')){
  const rows=reveal?[{value:t.defs[0].target,cardId:zone('deck')[0]?.cardId}]:
   d.choices.filter(x=>x.value===v||d.choices.length===2);
  return ()=>{
   const logs=events('entryReplace').filter(x=>x.player===p);
   if(!logs.length)return false;
   assert.ok(rows.length);
   for(const {value:id,cardId} of rows){
    assert.ok(cardId&&logs.some(x=>x.cardId===cardId));
    assert.equal(at('mana',id)?.cardId,cardId);
    assert.ok(!at('battle',id)&&!at('deck',id));
   }
   assert.equal(s.players[p].enteredThisTurn,entered);
  };
 }
 if(op==='g28_PizzaPick'&&v===null&&zone('deck').length&&s.pendingEffects?.some(x=>x.source==='dm26rp1-S002')){
  const top=transfer('deck','shields',zone('deck')[0].uid);
  return ()=>{
   if(!events('shieldAdd').some(x=>x.cardId==='dm26rp1-S002'))return false;
   top();assert.equal(s.turn,turn);
  };
 }
 if(op==='g34_Custom'&&t.name==='nightmare'&&v&&zone('deck').length&&at('hand',t.uid)){
  const deck=ids(zone('deck')),bottom=transfer('deck','grave',deck.pop());
  return ()=>{
   if(s.decision?.type!=='block')return false;
   block();bottom();assert.deepEqual(ids(zone('deck')),deck);
   assert.ok(events('reveal').some(x=>x.cardId===source));assert.ok(at('hand',t.uid));
  };
 }
 if(op==='g34_PayOnce464'&&v===null&&t.args?.[5]==='grave'&&t.g2739Costs?.length){
  const pay=t.g2739Costs.flatMap(x=>x.cards.map(y=>transfer('shields','grave',y.uid)));
  const summon=transfer('grave','battle',t.args[0]);
  return ()=>{
   if(!events('play').some(x=>x.cardId===source))return false;
   pay.forEach(check=>check());summon();assert.equal(at('battle',t.args[0]).summonedTurn,turn);
  };
 }
 if(op==='g16RecyclePlayer'&&v===p&&!zone('grave').length){
  const deck=ids(zone('deck'));
  return ()=>{
   if(!events('shuffleGrave').some(x=>x.player===p))return false;
   assert.deepEqual(ids(zone('deck')),deck);assert.equal(zone('grave').length,0);
  };
 }
 if(op==='g34_GoldShield2688'&&!t.selected?.length&&v?.refs?.length===1&&at('shields',v.refs[0].uid,q)){
  const [{uid,serial}]=v.refs;
  return ()=>{
   const n=follow();if(n.op!=='g34_NightmareOrder1651')return false;
   assert.equal(n.source,source);assert.equal(n.owner,q);assert.ok(!at('shields',uid,q));
   assert.deepEqual(n.selected[0],v);assert.ok(n.remaining.some(x=>x.uid===uid&&x.serial===serial+1&&x.p===q));
  };
 }
 if(op==='g50_DimensionBottom'&&t.origin==='mana'&&v&&t.refs?.length===2){
  const [b,h]=t.refs,x=at('battle',b.uid,q);
  if(b.origin==='battle'&&h.origin==='hand'&&x?.cardId==='dm23rp4-S02'&&(x.under?.length??0)<8&&!x.sealed&&!x.faceDown){
   const hand=transfer('hand','deck',h.uid,q),mana=transfer('mana','deck',v,q),inc=x.incarnation;
   return ()=>{
    const n=follow();if(n.op!=='g78_BottomOrder')return false;
    hand();mana();assert.equal(at('battle',b.uid,q)?.incarnation,inc);
    assert.equal(n.p,q);assert.deepEqual(ids(n.rows),[h.uid,v]);
   };
  }
 }
 if(op==='g34_Select'&&t.after?.[0]?.name==='terminalCount'&&v?.uid&&d.choices.length===2&&
    t.selected.length>=2&&entered===0&&live('dm26ex1-N017')){
  const chosen=[...t.selected,v.uid],put=chosen.slice(0,2).map(k=>transfer('hand','battle',k));
  return ()=>{
   if(s.decision?.type!=='effectOrder')return false;
   put.forEach(check=>check());assert.equal(s.players[p].enteredThisTurn,2);
   for(const k of chosen.slice(2))assert.ok(at('hand',k)&&!at('battle',k));
  };
 }
 if(op==='g50_HandDragon'&&v?.origin==='hand'){
  const put=transfer('hand','battle',v.uid);
  return ()=>{
   if(!['g3_Declare','g27_RaidPick','g50_DuelPut'].includes(follow().op))return false;
   put();assert.equal(at('battle',v.uid).entered,turn);assert.ok(s.players[p].enteredThisTurn>entered);
  };
 }
 if(op==='g42_BigGuard'&&v&&zone('deck')[0]?.uid===t.target){
  const card=zone('deck')[0].cardId,depart=transfer('deck','grave',t.target);
  return ()=>{
   if(!events('leave').some(x=>x.cardId===card&&x.destroyed)||s.decision?.type!=='block')return false;
   block();depart();assert.ok(s.players[p].enteredThisTurn>entered);assert.ok(!at('battle',t.target));
  };
 }
 if(op==='ninjaResolve'&&source==='dm23rp2-OR01'&&at('battle',v)&&at('hand',t.uid)){
  const take=transfer('battle','hand',v),put=transfer('hand','battle',t.uid);
  return ()=>{
   if(s.decision?.type!=='block')return false;
   if(events('swapFailed').some(x=>x.cardId===source&&x.player===p)){
    block();assert.ok(at('battle',v)&&at('hand',t.uid));
    assert.ok(!events('effect').some(x=>x.cardId===source&&x.attackContinues===attacker));
    return;
   }
   block();take();put();assert.ok(events('effect').some(x=>x.cardId===source&&x.attackContinues===attacker));
  };
 }
 if(op==='g24_Minus'&&t.amount===4000){
  const x=at('battle',v,q),base=x?.under?.[0];
  if(x?.cardId==='dm22ex1-011'&&x.under?.length===1&&base.cardId==='dmr17-081'){
   const top=transfer('battle','grave',v,q);
   return ()=>{
    const split=events('reconstruct').find(y=>y.cardId===x.cardId&&y.destroyed);
    if(!split)return false;
    top();assert.equal(at('grave',base.uid,q)?.cardId,base.cardId);
    assert.ok(events('leave').some(y=>y.destroyed&&y.index>split.index&&y.cardId===base.cardId));
   };
  }
 }
 if(op==='g5Dolsuzaku'&&v?.origin==='grave'&&t.selected?.length===3&&t.selected.every(x=>x.origin==='hand')){
  const put=t.selected.map(x=>transfer('hand','battle',x.uid)),card=at('grave',v.uid)?.cardId;
  return ()=>{
   if(follow().op!=='g22Replace')return false;
   assert.ok(pendingEntry(s,p,v.uid,card,'grave'));
   put.forEach(check=>check());assert.equal(events('gaiaSummon').length,4);
  };
 }
 if(op==='g25_Oni'&&t.mode==='loss'&&t.selected?.length===2&&v&&!zone('deck').length){
  const cards=[...t.selected,v];if(!cards.every(k=>at('battle',k)))return;
  const costs=cards.map(k=>transfer('battle','grave',k));
  return ()=>{
   if(!events('lossReplace').length||!events('finish').length)return false;
   costs.forEach(check=>check());assert.equal(s.winner,q);
   assert.ok(events('lossReplace')[0].index<events('finish')[0].index);
  };
 }
}
