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
