import assert from 'node:assert/strict';
// Compare concrete transitions with their expected postconditions. Count each
// checked move once. An unrecognized action is never a passing observation.
export function expectation(s,a,e){
 const own=s.players[a.player],turn=s.turn;
 if(!s.decision&&['toAttack','skipCharge'].includes(a.kind)){
  const target=a.kind==='toAttack'?'attack':'main';
  return ()=>{assert.equal(s.phase,target);assert.equal(s.turn,turn);assert.equal(s.active,a.player);};
 }
 if(a.kind==='charge'&&a.origin!=='grave'&&!s.decision){
  const x=own.hand.find(c=>c.uid===a.uid);assert.ok(x);
  const count=s.metrics[a.player].charges,printed=e.card(x),colors=e.manaCivilizations(printed);
  // Compare the printed hand-to-mana trigger independently of the engine flag.
  const untaps=/自分の手札からマナゾーンに置いた時、アンタップする/.test(printed.text);
  return ()=>{
   assert.equal(s.metrics[a.player].charges,count+1);
   assert.equal(own.hand.some(c=>c.uid===a.uid),false);
   if(turn===1&&s.players.every(p=>!p.battle.length)&&!s.decision){
    const mana=own.mana.find(c=>c.uid===a.uid);
    assert.ok(mana);assert.equal(!!mana.tapped,colors.length>1&&!untaps,printed.name);
   }
  };
 }
 if(a.kind==='attack'&&!s.decision){
  const source=own.battle.find(x=>x.uid===a.uid);assert.ok(source);
  if(a.target!=='player')assert.ok(s.players[1-a.player].battle.some(c=>c.uid===a.target));
  const prior=s.actions;
  return ()=>{
   if(s.attack){assert.equal(s.active,a.player);assert.equal(s.turn,turn);}
   assert.ok(s.actions>prior);
  };
 }
 if(a.kind==='block'||a.kind==='noBlock'){
  const attack=s.attack;
  assert.ok(attack&&s.active!==a.player,'block outside opponent attack');
  const choice=s.decision;
  if(a.kind==='block')assert.ok(own.battle.some(x=>x.uid===a.uid&&!x.sealed&&!x.faceDown));
  return ()=>{assert.notEqual(s.decision,choice,'block choice did not resolve');};
 }
 if(a.kind==='endTurn'&&!s.decision){
  assert.equal(s.active,a.player);
  return ()=>assert.ok(e.gameFinished(s)||s.turn>turn||s.decision||s.phase==='end','turn did not advance');
 }
 if(a.kind==='declareDDD'||a.kind==='skipDDD'){
  const source=s.decision?.source;
  const picked=s.decision?.uid;
  assert.equal(s.decision?.type,'dddDeclare');
  assert.ok(picked&&source);
  return ()=>assert.ok(!(s.decision?.type==='dddDeclare'&&s.decision.uid===picked),'same DDD declaration twice');
 }
 if(a.kind==='skipDDDSummon'){
  const choice=s.decision;
  assert.equal(choice?.type,'dddSummon');
  return ()=>assert.notEqual(s.decision,choice,'DDD choice did not resolve');
 }
}
