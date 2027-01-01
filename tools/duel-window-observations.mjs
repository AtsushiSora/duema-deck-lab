// A choice may stop at the next prompt, or resolve several queued effects
// before control returns. Validate that boundary without assuming a one-step
// move. Return false outside these cases so the ordinary checks still run.
import assert from 'node:assert/strict';
const ids=zone=>zone.map(x=>x.uid);
const positions=s=>s.players.map(p=>['battle','mana','hand','grave','shields','deck'].map(z=>ids(p[z])));
const samples=new Set(['g34_Draw','g45_BruceRevive','play','orderEntry','discardDraw']);
export function windowExpectation(s,a){
 const d=s.decision,t=d?.task||{},v=d?.choices?.[a.choice]?.value,op=t.op||a.kind;
 const p=a.player,q=1-p,own=s.players[p],other=s.players[q],n=s.log.length;
 const at=(z,id,i=p)=>s.players[i][z].find(x=>x.uid===id);
 const logged=(type,id)=>s.log.slice(n).some(x=>x.type===type&&(!id||x.cardId===id));
 const next=()=>s.decision?.task;
 const draw=(count,hand,deck)=>{
  assert.deepEqual(ids(s.players[p].hand),hand.concat(deck.slice(0,count)));
  assert.deepEqual(ids(s.players[p].deck),deck.slice(count));
 };
 if(samples.has(op)&&own.battle.some(x=>x.cardId==='dm32-021'&&!x.sealed&&!x.faceDown)){
  const before=positions(s),actions=s.actions,original=a.kind==='discardDraw'?d.action:a;
  return ()=>{
   const r=s.decision;
   if(r?.type!=='drawReplacement'||r.stage!=='replace'||r.source!=='dm32-021'||r.player!==p)return false;
   assert.equal(s.actions,actions);assert.deepEqual(positions(s),before);
   assert.ok(r.replacementSources.some(x=>at('battle',x.uid)?.cardId===r.source));
   for(const k of ['kind','player','uid','choice','face','cardId','effectId'])assert.equal(r.action[k],original[k]);
   if(a.kind==='discardDraw'){
    assert.equal(r.drawIndex,d.drawIndex+1);
    assert.equal(r.drawChoices[d.drawIndex].discard,a.uid);
   }else assert.equal(r.drawIndex,0);
  };
 }
 if(op==='g34_Draw'&&v===2&&t.n===2&&t.source==='dmex17-111'&&own.deck.length>2||
    op==='g34_ChrisUse2632'&&t.entries?.[v]){
  const hand=ids(own.hand),deck=ids(own.deck),copy=t.entries?.[v];
  return ()=>{
   const x=next();
   if(!x||x.p!==p||x.source!==(copy?.source??t.source))return false;
   if(copy&&x.op==='g34_Mill'&&copy.original==='dm25rp1-S10'){
    assert.equal(x.n,3);assert.ok(x.optional);assert.equal(x.uid,copy.uid);draw(0,hand,deck);return;
   }
   if(x.op!==(copy?'discardSelect':'discard'))return false;
   assert.equal(x.causedBy,p);assert.equal(x.n,copy?2:1);draw(2,hand,deck);
  };
 }
 if(['g34_InspectHand','s6Inspect'].includes(op)&&at('hand',v,q)){
  const hand=ids(other.hand);
  return ()=>{
   const x=next();if(x?.op!=='discardChosen')return false;
   assert.equal(x.source,t.source);assert.equal(x.uid,v);assert.equal(x.p,q);assert.equal(x.causedBy,p);
   assert.deepEqual(ids(s.players[q].hand),hand);
  };
 }
 if(op==='g34_BolshackMana1856'&&at('mana',v?.uid)){
  return ()=>{
   const x=next();if(x?.op!=='g34_Put')return false;
   assert.equal(x.origin,'mana');assert.equal(x.source,t.source);assert.equal(x.target,v.uid);
   assert.equal(x.p,p);assert.ok(at('mana',v.uid));assert.ok(!at('battle',v.uid));
  };
 }
 if(['g45_ManaSpell','g28_Execute'].includes(op)&&v?.uid){
  const zone=op==='g45_ManaSpell'?'mana':v.origin;
  const card=own[zone]?.find(x=>x.uid===v.uid);
  if(card)return ()=>{
   const x=next();if(!['g34_Target','s6Bounce'].includes(x?.op))return false;
   assert.ok(!at(zone,v.uid));assert.equal(x.source,card.cardId);assert.equal(x.p,p);
   assert.ok(s.extSpells.some(f=>f.inst?.uid===v.uid&&f.caster===p));
   assert.ok(logged('gaiaSummon',card.cardId));
  };
 }
 if(op==='g38_Plaisir'&&v?.origin==='hand'&&at('hand',v.uid)){
  const id=at('hand',v.uid).cardId,attacker=s.attack?.attacker;
  return ()=>{
   if(next()?.op!=='revResolve')return false;
   assert.equal(next().attacker,attacker);assert.equal(s.players[p].deck.at(-1)?.uid,v.uid);
   assert.ok(!at('hand',v.uid));assert.ok(logged('gaiaSummon',id));
  };
 }
 if(['g30_Zadan','g50_ManaReturn','g159C_Fight'].includes(op)&&v===null&&s.attack){
  const before=positions(s),attacker=s.attack.attacker;
  return ()=>{
   if(!['block','effectOrder'].includes(s.decision?.type))return false;
   assert.equal(s.attack?.attacker,attacker);assert.deepEqual(positions(s),before);
   if(s.decision.type==='block')assert.equal(s.decision.player,q);
   else assert.ok(s.pendingEffects.length>1);
  };
 }
 if(op==='g50_HandDragon'&&v?.origin==='hand'&&at('hand',v.uid)){
  const attacker=s.attack?.attacker;
  return ()=>{
   if(s.decision?.type!=='block')return false;
   assert.equal(s.attack?.attacker,attacker);assert.equal(s.decision.player,q);
   assert.ok(!at('hand',v.uid));assert.ok(at('battle',v.uid));
  };
 }
 if(op==='g19BojiSelect'&&v===null&&t.handDone&&t.selected?.length===1&&t.selected[0].origin==='hand'){
  const id=t.selected[0].uid,card=at('hand',id)?.cardId;
  return ()=>{
   if(next()?.op!=='g19Shield')return false;
   assert.equal(next().source,card);assert.equal(next().p,p);
   assert.ok(!at('hand',id));assert.equal(at('battle',id)?.cardId,card);
  };
 }
 if(op==='g28_RadioPick'&&at('deck',v)||op==='g15_Deploy'&&at('hand',t.uid)&&at('battle',v)){
  const radio=op==='g28_RadioPick',id=radio?v:t.uid,zone=radio?'deck':'hand',card=at(zone,id).cardId;
  return ()=>{
   if(!logged('entryReplace',card))return false;
   assert.ok(!at(zone,id)&&!at('battle',id));assert.equal(at('mana',id)?.cardId,card);
   if(radio){assert.equal(next()?.op,'g28_Order');assert.deepEqual(next().ids,t.ids.filter(x=>x!==id&&!t.selected.includes(x)));}
   else assert.ok(at('battle',v));
  };
 }
 if(op==='g34_Select'&&t.source==='dmex14-069'&&t.deploy&&t.selected?.length===1&&v?.origin==='grave'&&
    s.creaturesEntered===1&&other.battle.some(x=>x.cardId==='dm25rp4-012'&&!x.sealed&&!x.faceDown)){
  const first=t.selected[0];
  return ()=>{
   if(next()?.op!=='s6Sacrifice')return false;
   assert.equal(next().uid,first);assert.equal(s.creaturesEntered,2);
   assert.ok(at('battle',first)&&!at('grave',first));assert.ok(at('grave',v.uid)&&!at('battle',v.uid));
  };
 }
 if(op==='g34_Select'&&t.g183Return&&t.selected?.length===1&&v?.origin==='hand'&&own.deck.length>1){
  const chosen=[...t.selected,v.uid],hand=ids(own.hand).filter(id=>!chosen.includes(id)),deck=chosen.concat(ids(own.deck));
  return ()=>{
   if(next()?.op!=='discardSelect'||!logged('draw'))return false;
   draw(3,hand,deck);assert.equal(next().p,p);
  };
 }
 if(op==='g159C_JBig'&&t.entries?.[v]?.original==='dm25ex2-008'&&!own.hand.length){
  const before=positions(s);
  return ()=>{if(s.decision)return false;assert.deepEqual(positions(s),before);assert.ok(at('battle',t.uid));};
 }
 if((op==='g37GalaxyMax'&&v==='both'&&!own.hand.length||op==='g34_Choose'&&t.source==='dmd32-008'&&v===1)&&
    !other.battle.length&&s.extSpells?.some(f=>f.inst?.uid===t.uid)){
  const before=positions(s);before[p][3].push(t.uid);
  return ()=>{if(s.decision)return false;assert.deepEqual(positions(s),before);assert.ok(!s.extSpells.some(f=>f.inst?.uid===t.uid));};
 }
 if(op==='g49_InterviewTargets'&&v===null&&!t.selected.length&&t.discardedBird){
  const before=positions(s);
  return ()=>{
   if(next()?.op!=='g49_Deploy')return false;
   assert.equal(next().source,t.source);assert.equal(next().origin,'grave');
   assert.equal(next().budget,t.budget);assert.equal(next().spent,0);assert.deepEqual(positions(s),before);
  };
 }
 if(op==='g36Love'&&v===0&&own.battle.every(x=>!x.under?.length)){
  const pool=ids([...own.deck,...own.hand,...own.grave,...own.battle]).sort();
  const spell=s.extSpells?.find(f=>f.inst?.cardId===t.source)?.inst?.uid;
  return ()=>{
   if(!logged('zoneShuffle')||!spell)return false;
   assert.deepEqual(ids(s.players[p].deck).sort(),pool);
   assert.deepEqual(ids(s.players[p].grave),[spell]);
   assert.equal(s.players[p].hand.length+s.players[p].battle.length,0);
  };
 }
 if(op==='g34_Order'&&t.rest==='bottom'&&own.battle.some(x=>x.cardId==='dmrp03-s03')){
  const pool=ids([...own.deck,...own.grave,...(s.extSpells||[]).filter(f=>f.caster===p).map(f=>f.inst)]).sort();
  return ()=>{
   if(!logged('shuffleGrave')||s.extSpells.length)return false;
   assert.deepEqual(ids(s.players[p].deck).sort(),pool);assert.equal(s.players[p].grave.length,0);
  };
 }
 if(op==='g29_Order'&&t.ids?.length===2&&own.deck.length===2){
  const shield=ids(own.shields),rest=t.ids.filter(id=>id!==v);
  return ()=>{
   if(!logged('shieldAdd','dm26rp1-S002'))return false;
   assert.deepEqual(ids(s.players[p].shields),[...shield,v]);assert.deepEqual(ids(s.players[p].deck),rest);
  };
 }
 if(op==='replaceUltra'&&d.uid===a.uid&&at('battle',a.uid)){
  const board=ids(own.battle).filter(id=>id!==a.uid);
  return ()=>{
   if(!logged('ultraSaver',a.cardId)||s.leaving)return false;
   assert.equal(at('grave',a.uid)?.cardId,a.cardId);assert.deepEqual(ids(s.players[p].battle),board);
  };
 }
 if(op==='g159C_Nyani'&&v==='tap'){
  const star=other.battle.find(x=>x.cardId==='dmrp18-km2'&&x.under?.length===1);
  if(!star)return;
  const targets=other.battle.filter(x=>!x.tapped&&x!==star).map(x=>x.uid+'@'+x.incarnation);
  const base=star.under[0].uid,turn=s.turn;
  return ()=>{
   if(!logged('reconstruct',star.cardId))return false;
   assert.ok(at('grave',star.uid,q)&&at('battle',base,q));
   for(const key of targets)assert.equal(s.g2228TapCounts[key].turn,turn);
   assert.ok(s.players[q].battle.every(x=>!x.tapped));
  };
 }
 // Effects resolving at a turn boundary can expire before the next input.
 const turn=s.turn;
 if(own.deck.length===1&&(op==='modes'&&t.family==='mirage'&&v===0||
    op==='optionalDrawOne'&&v===null&&s.active===q)){
  const hand=ids(own.hand),deck=ids(own.deck);
  return ()=>{
   if(!logged('finish')||!logged('draw'))return false;
   assert.equal(s.winner,q);assert.equal(s.turn,turn+(op==='optionalDrawOne'?1:0));
   assert.equal(s.active,p);draw(1,hand,deck);
  };
 }
 if(op==='sameName'&&at('hand',v)?.cardId===t.nameId){
  const serial=at('hand',v).zoneSerial||0;
  return ()=>{
   if(s.turn===turn||!logged('leave',t.nameId))return false;
   assert.equal(s.turn,turn+1);assert.ok(!at('battle',v));assert.ok(at('hand',v)?.zoneSerial>serial);
  };
 }
 if(op==='g35_Custom'&&t.name==='tapLock'&&at('battle',v,q)){
  const top=other.deck[0]?.uid;
  return ()=>{
   if(s.turn===turn)return false;
   assert.equal(s.turn,turn+1);assert.equal(s.active,q);assert.ok(at('hand',top,q));
   const x=at('battle',v,q);assert.ok(x.tapped&&x.tapLocks.some(lock=>lock.who===q));
  };
 }
 if(op==='g24_Minus'&&at('battle',v,q)&&s.active===q){
  const top=own.deck[0]?.uid;
  return ()=>{
   if(!logged('skipTurn','dmr09-021'))return false;
   assert.equal(s.turn,turn+1);assert.equal(s.active,p);assert.ok(at('hand',top));
   const x=at('battle',v,q);assert.ok(x&&!x.powerModifiers?.some(m=>m.expires==='end'));
  };
 }
 if(op==='summonGaia'&&a.origin==='hand'&&at('hand',a.uid)&&own.deck.length>3){
  const deck=ids(own.deck),hand=ids(own.hand).filter(id=>id!==a.uid);
  return ()=>{
   if(!logged('leave',a.cardId)||s.turn===turn)return false;
   assert.ok(logged('gaiaSummon',a.cardId)&&at('grave',a.uid));
   assert.equal(s.turn,turn+1);assert.equal(s.active,p);draw(3,hand,deck);
  };
 }
 if(op==='g5Dolsuzaku'&&v?.origin==='hand'&&!t.selected?.length&&at('hand',v.uid)){
  const deck=ids(own.deck);
  return ()=>{
   if(!logged('extraTurn')||!logged('leave',a.cardId)||s.turn===turn)return false;
   assert.ok(logged('gaiaSummon',a.cardId));assert.equal(s.turn,turn+1);assert.equal(s.active,p);
   assert.ok(at('hand',deck[0]));assert.deepEqual(ids(s.players[p].deck),deck.slice(1).concat(v.uid));
  };
 }
}
