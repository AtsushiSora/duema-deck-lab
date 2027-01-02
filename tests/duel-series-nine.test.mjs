// Replay the original pairings by ID even when more decks enter the rotation.
// On a private copy, corrupt just the observed outcome and require rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import {e,data,snapshot,details} from './target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {offlineDecks} from '../dist/offline-decks.js';
import {exercise} from '../tools/duel-field-sweep.mjs';
import {expectation} from '../tools/duel-observations.mjs';

const decks=[...resolveEnvironmentDecks(createCatalogue(snapshot,data.cards,details)),...offlineDecks];
const deck=id=>decks.find(d=>d.id===id);
function remove(p,zone,uid){
 return state=>{
  const cards=state.players[p][zone],i=cards.findIndex(x=>x.uid===uid);
  assert.notEqual(i,-1);
  cards.splice(i,1);
 };
}
const clearQueue=s=>{s.pendingEffects=[];};
const games=[
 [980780,'env-nationals2025-denne','lab-event-6',[88,'g27_Shield',remove(1,'battle','1-8')]],
 [980781,'env-scs9-niigata-rose','lab-event-7',[100,'g24_DoomRevive',remove(0,'mana','0-5')]],
 [980788,'env-abyss-practice','lab-rp4-14',[63,'g34_Select',s=>{s.extLimits=[];}]],
 [980805,'lab-cs1226-0-0','env-gp2026-pinky',[80,'judgeBreak',remove(0,'grave','0-4')]],
 [980810,'lab-cs1226-5-1','env-scs9-niigata-rose',[112,'g24_Bases',remove(1,'mana','1-7')]],
 [980814,'lab-cs1223-0-2','env-heavens-practice',[103,'g20Deploy',remove(1,'battle','1-4')]],
 [980817,'lab-dahlia-1221-2','env-abyss-practice',[74,'g37Yobirin',s=>{s.players[1].battle.find(x=>x.uid==='1-1').tapped=false;}]],
 [980837,'lab-gp26b-1','lab-cs1226-8-0',[132,'revDeclare',clearQueue],[137,'revDeclare',clearQueue]],
 [980839,'lab-gp26b-4','lab-cs1226-5-1',[113,'g34_Choose',remove(0,'mana','0-5')]]
];
for(const [seed,left,right,...cases] of games)test('reject a corrupted result at '+seed+' '+cases.map(c=>c[1]).join(' / '),()=>{
 let checked=0;
 const result=exercise({left:deck(left),right:deck(right),first:0,seed},{audit:true,capture(state,a,n){
  const check=cases.find(c=>c[0]===n);if(!check)return;
  const [,op,corrupt]=check;
  assert.equal(state.decision?.task?.op||a.kind,op);
  const [copy,move]=structuredClone([state,a]),verify=expectation(copy,move,e);
  e.step(copy,move);
  corrupt(copy);
  assert.throws(verify,assert.AssertionError);
  checked++;
 }});
 assert.ok(!result.error,result.error);
 assert.deepEqual(result.checks.differences,[]);
 assert.equal(checked,cases.length);
});
