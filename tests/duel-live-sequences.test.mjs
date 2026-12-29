import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,e,act,give,attack,drain} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {expectation} from '../tools/duel-observations.mjs';
const restore=s=>decodeBattleData(encodeBattleData(s));
const ids=s=>e.physicalCards(s).map(x=>x.uid).sort();

for(const p of [0,1]){
 const q=1-p;
 for(const use of [[],[0],[1]])test('skip either identical trigger and resume between declarations '+[p,...use],()=>{
  let s=setup();s.active=q;s.turn=5;
  give(s,q,'battle',['dmx22b-010']);
  give(s,p,'shields',['dm24bd5-006','dm24bd5-006']);
  give(s,p,'deck',Array(6).fill('dm01-108'));
  const original=ids(s);
  attack(s);act(s,'noBlock');
  if(s.decision?.type==='breakChoice')act(s,'breakShields');
  const choices=[];
  for(let i=0;i<2;i++){
   s=restore(s);assert.equal(s.decision.player,p);
   choices.push(s.decision.uid);
   assert.equal(s.players[p].battle.length,0);
   act(s,use.includes(i)?'useTrigger':'skipTrigger');
  }
  // The declined copy reaches the hand. Eringi's subsequent mana choice
  // can use that copy, so check the two steps separately.
  for(const [i,uid] of choices.entries())if(!use.includes(i))assert.ok(s.players[p].hand.some(x=>x.uid===uid));
  drain(s);
  assert.equal(new Set(choices).size,2);
  for(const [i,uid] of choices.entries()){
   assert.ok(s.players[p][use.includes(i)?'battle':use.length?'mana':'hand'].some(x=>x.uid===uid));
  }
  assert.equal(s.players[p].deck.length,6-2*use.length);
  assert.deepEqual(ids(s),original);
 });
 test('long game with no plays ends at the last draw after repeated resume '+p,()=>{
  let s=setup();s.active=p;s.phase='attack';
  for(const i of [p,q])give(s,i,'deck',Array(25).fill('dm01-108'));
  const original=ids(s);
  for(let i=0;i<180&&!e.gameFinished(s);i++){
   s=restore(s);
   act(s,{charge:'skipCharge',main:'toAttack',attack:'endTurn'}[s.phase]);
  }
  assert.equal(s.winner,p);assert.equal(s.players[q].deck.length,0);
  assert.equal(s.players[p].deck.length,1);assert.deepEqual(ids(s),original);
  assert.deepEqual(e.getLegalActions(restore(s)),[]);
 });
 test('shield selections from two copies of the same source are independent '+p,()=>{
  const s=setup();s.active=p;
  const [first,other]=give(s,p,'shields',['dm01-100','dm01-100']);
  const source='dmex16-068',task={op:'g40_ShieldPick',p,source,selected:[],n:1};
  s.pendingEffects=[{source,player:p,task:{op:'g40_ShieldOne',p,source}}];
  s.decision={type:'extended',task,player:p,choices:[{value:first.uid}]};
  const check=expectation(s,{kind:'extended',player:p,choice:0},e);
  s.players[p].hand.push(s.players[p].shields.shift());
  s.decision=structuredClone(s.decision);assert.notEqual(check(),false);
  s.players[p].hand=[other];assert.throws(check);
 });
}
