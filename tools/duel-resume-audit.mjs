import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {expectation} from './duel-observations.mjs';

const saved=value=>decodeBattleData(encodeBattleData(value));
function population(e,state){
 const ids=e.physicalCards(state).map(x=>x.uid);
 assert.ok(ids.every(id=>typeof id==='string'&&id.length>0));
 assert.equal(new Set(ids).size,ids.length,'duplicate physical card');
 return ids.sort();
}

// For ordinary two-deck records with no generated or outside cards. Run the
// stored move through both entry points. Agreement is a transport/integrity
// check only. The effect verdict is independent and cannot be inferred from it.
export function auditMove(e,before,action,expectedCount=80){
 const state=structuredClone(before),restored=saved(before),invalid=structuredClone(before);
 const original=population(e,state);
 assert.equal(original.length,expectedCount);
 const legal=e.getLegalActions(state);
 assert.deepEqual(e.getLegalActions(restored),legal,'legal moves changed on resume');
 const index=legal.findIndex(x=>isDeepStrictEqual(x,action));
 assert.ok(index>=0,'move missing before replay');
 const d=before.decision;
 if(d)assert.equal(d.player,action.player,'wrong decision owner');
 if(action.kind==='extended'){
  const choice=d.choices[action.choice];
  assert.ok(choice&&choice.label===action.label,'wrong selected option');
 }
 assert.throws(()=>e.step(invalid,{...action,player:1-action.player}),/選択できない行動/);
 assert.deepEqual(invalid,before,'invalid action mutated the game');
 let verify,error;
 try{verify=expectation(state,action,e);}catch(err){error=err;}
 e.step(state,action);
 e.step(restored,index);
 assert.deepEqual(population(e,state),original,'changed card identities');
 assert.deepEqual(saved(restored),saved(state),'index and object replay disagree');
 assert.deepEqual(e.getLegalActions(restored),e.getLegalActions(state),'next choices differ');
 // A replacement can ask several questions before committing the original draw.
 if(state.actions===before.actions){
  const pending=state.decision;
  assert.equal(pending?.type,'drawReplacement');
  assert.deepEqual(pending.action,d?.type==='drawReplacement'?d.action:action);
  assert.notDeepEqual(pending,d,'stuck draw prompt');
 }else assert.equal(state.actions,before.actions+1);
 let matched=false;
 if(verify&&!error){
  try{matched=verify()!==false;}catch(err){error=err;}
 }
 return {state,verdict:error?'different':matched?'matched':'unchecked',error};
}

// Try the unchosen moves independently. This catches errors in the "skip"
// path which the main driver rarely takes. A successful branch is NOT an
// effect match. Use slices to split large name-choice prompts across runs.
export function auditAlternatives(e,before,action,{start=0,end=Infinity,verifyResume=false}={}){
 const initial=population(e,before),actions=e.getLegalActions(before);
 const selected=actions.findIndex(x=>isDeepStrictEqual(x,action));
 assert.ok(selected>=0,'missing original choice');
 assert.ok(Number.isSafeInteger(start)&&start>=0&&start<=actions.length);
 assert.ok(end===Infinity||Number.isSafeInteger(end)&&end>=start&&end<=actions.length);
 const failures=[];
 let attempted=0;
 for(let i=start;i<Math.min(end,actions.length);i++){
  if(i===selected)continue;
  const state=structuredClone(before);
  attempted++;
  try{
   e.step(state,actions[i]);
   assert.deepEqual(population(e,state),initial,'card identities changed');
   const next=e.getLegalActions(state);
   if(verifyResume){
    const resumed=saved(before);
    assert.deepEqual(e.getLegalActions(resumed),actions,'alternative choices changed on resume');
    e.step(resumed,i);
    assert.deepEqual(saved(resumed),saved(state),'alternative state changed on resume');
    assert.deepEqual(e.getLegalActions(resumed),next,'alternative continuation changed on resume');
   }
   assert.equal(next.length===0,!!e.gameFinished(state),'no moves before finish or moves after finish');
   if(next.length){
    assert.ok([0,1].includes(next[0].player));
    assert.ok(next.every(x=>x.player===next[0].player),'conflicting decision owners');
   }
  }catch(error){
   failures.push({index:i,kind:actions[i].kind,message:error.message.slice(0,180)});
  }
 }
 return {attempted,failures};
}
