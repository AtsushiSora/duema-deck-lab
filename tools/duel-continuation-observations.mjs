import assert from 'node:assert/strict';
import {pendingEntry} from './duel-resolution-observations.mjs';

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
   moved();assert.equal(s.decision.player,p);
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
 if(op==='g34_GoldShield2688'&&v?.refs?.length===1&&at('shields',v.refs[0].uid,q)){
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
