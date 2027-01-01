import {windowExpectation} from './duel-window-observations.mjs';
import {fieldExpectation} from './duel-field-observations.mjs';
import {continuationExpectation} from './duel-continuation-observations.mjs';
import {followupExpectation} from './duel-followup-observations.mjs';
import {protectionExpectation} from './duel-protection-observations.mjs';
import {multistepExpectation} from './duel-multistep-observations.mjs';
import {interactionExpectation} from './duel-interaction-observations.mjs';
import {alternateEntry,pendingDeparture,stagedExpectation} from './duel-staged-observations.mjs';
import {chainExpectation} from './duel-chain-observations.mjs';
import {choiceExpectation} from './duel-choice-observations.mjs';
import {zoneExpectation} from './duel-zone-observations.mjs';
import {batchExpectation} from './duel-batch-observations.mjs';
import {sequenceExpectation} from './duel-sequence-observations.mjs';
import {resolutionExpectation} from './duel-resolution-observations.mjs';
import assert from 'node:assert/strict';
// Compare concrete transitions with their expected postconditions. Count each
// checked move once. An unrecognized action is never a passing observation.
export function expectation(s,a,e){
 const boundary=windowExpectation(s,a);
 const fieldCheck=fieldExpectation(s,a,e);
 const continuation=continuationExpectation(s,a,e);
 const check=followupExpectation(s,a,e);
 const primary=primaryExpectation(s,a,e);
 if(!boundary&&!fieldCheck&&!continuation&&!check)return primary;
 return ()=>{
  if(boundary&&boundary()!==false)return true;
  if(fieldCheck&&fieldCheck()!==false)return true;
  if(continuation&&continuation()!==false)return true;
  if(check&&check()!==false)return true;
  return primary?primary():false;
 };
}

function primaryExpectation(s,a,e){
 const pending=pendingDeparture(s,a)??alternateEntry(s,a);
 const extra=protectionExpectation(s,a,e)??multistepExpectation(s,a,e)??interactionExpectation(s,a,e);
 const standard=stagedExpectation(s,a,e)??normalExpectation(s,a,e);
 // If the continuation is outside this rule, retain the original assertions.
 const verify=extra&&standard?()=>extra()===false?standard():true:extra??standard;
 if(!pending)return verify;
 return ()=>{
  if(pending()===false)return verify?verify():false;
 };
}

function normalExpectation(s,a,e){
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
 if(a.kind==='useTrigger'||a.kind==='skipTrigger'){
  const queue=s.triggers,choice=s.decision,uid=choice?.uid;
  assert.equal(choice?.type,'trigger');assert.equal(choice.player,a.player);
  assert.ok(uid&&queue.undeclared[0]===uid);
  const use=a.kind==='useTrigger';
  if(use){assert.equal(a.uid,uid);assert.equal(a.cardId,choice.source);}
  const prior=queue.declared.slice(),next=queue.undeclared[1];
  return ()=>{
   assert.notEqual(s.decision,choice);
   if(s.triggers===queue){
    assert.ok(!queue.undeclared.includes(uid));
    if(next){
     assert.equal(queue.undeclared[0],next);
     assert.deepEqual(queue.declared,use?[...prior,uid]:prior);
     if(use)assert.equal(queue.faceByUid[uid],a.face||0);
    }
   }
  };
 }
 if(a.kind==='orderTrigger'||a.kind==='orderGS'){
  const queue=a.kind==='orderGS'?s.triggers.gsDeclared:s.triggers.declared;
  assert.equal(s.decision?.type,'triggerOrder');assert.equal(s.decision.player,a.player);
  const before=queue.filter(id=>id===a.uid).length;
  assert.ok(before>0);
  return ()=>assert.ok(queue.filter(id=>id===a.uid).length<before,'selected trigger was not consumed');
 }
 if(a.kind==='orderEntry'||a.kind==='orderEffect'){
  const entry=a.kind==='orderEntry',queue=entry?s.triggers.entries:s.pendingEffects;
  assert.equal(s.decision?.type,entry?'entryOrder':'effectOrder');
  const selected=queue.find(x=>x.effectId===a.effectId);
  assert.ok(selected&&selected.player===a.player&&selected.source===a.cardId);
  return ()=>assert.ok(!queue.includes(selected),'selected effect was not consumed');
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
 const chain=chainExpectation(s,a,e);
 if(chain)return chain;
 const prior=zoneExpectation(s,a,e)??choiceExpectation(s,a,e);
 if(!prior)return resolutionExpectation(s,a,e)??sequenceExpectation(s,a,e)??batchExpectation(s,a,e);
 // Only use a second contract when the primary explicitly defers. An
 // assertion failure must always propagate, even if another check could pass.
 const op=s.decision?.task?.op??a.kind;
 if(!['judgeCost','optionalDrawOne','revDeclare','g48_MercuryBounce','destroyCost','g34_Select','modes','s6Bounce','attackBlock','elementBounce','deploy','g18_Bui','tensaiCost'].includes(op))return prior;
 const alternate=resolutionExpectation(s,a,e)??batchExpectation(s,a,e);
 if(!alternate)return prior;
 return ()=>{
  if(prior()===false)return alternate();
 };
}
