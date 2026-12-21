import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,act,attack,inst} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';

const base='dm01-108',double='dmx22b-010',eringi='dm24bd5-006',gate='dm01-086';
const grimoire='dm26rp3-015',jaw='dm26rp3-017',ramp='dm23rp1-050',shako='dmrp03-s03';

function position(p,shields,n){
 const s=setup();
 s.active=1-p;s.turn=4;
 give(s,1-p,'battle',[double,base,base]);
 give(s,p,'shields',shields);
 give(s,p,'deck',Array(n).fill(base));
 attack(s);act(s,'noBlock');
 if(s.decision?.type==='breakChoice')act(s,'breakShields');
 assert.equal(s.decision.type,'trigger');
 return s;
}
function resolve(s,choose){
 for(let n=0;s.decision&&!e.gameFinished(s);n++){
  assert.ok(n<64);
  const a=choose(s,s.decision.player);
  assert.ok(a);
  e.step(s,a);
 }
}
for(const p of [0,1])for(const [label,choose] of [['normal',e.chooseAI],['easy',chooseBeginnerCPU]]){
 const seat=label+' seat '+p;
 test(seat+' reserves earlier trigger draws across save, with both manual options preserved',()=>{
  for(const n of [3,4,5]){
   let s=position(p,[eringi,eringi],n);
   assert.equal(choose(s,p).kind,'useTrigger');
   act(s,'useTrigger');
   s=decodeBattleData(encodeBattleData(s));
   assert.deepEqual(e.getLegalActions(s).map(a=>a.kind),['useTrigger','skipTrigger']);
   const copy=structuredClone(s);
   copy.players[p].deck.reverse();
   copy.players[1-p].hand.push(inst(shako));
   assert.deepEqual(choose(copy,p),choose(s,p));
   assert.equal(choose(s,p).kind,n===5?'useTrigger':'skipTrigger');
   resolve(s,choose);
   const bodies=n===5?2:1;
   assert.equal(s.winner,null);
   assert.equal(s.players[p].battle.length,bodies);
   assert.equal(s.players[p].deck.length,n-2*bodies);
   assert.equal(s.metrics[p].triggers,bodies);
  }
 });
 test(seat+' leaves both safe defensive spells available after drawing would be lethal',()=>{
  const s=position(p,[gate,gate],1);
  resolve(s,choose);
  assert.equal(s.metrics[p].triggers,2);
  assert.equal(s.players[p].deck.length,1);
  assert.equal(s.players[1-p].battle.length,1);
 });
 test(seat+' budgets mana and grave movements and mandatory recasts',()=>{
  for(const [first,n] of [[ramp,5],[jaw,7],[grimoire,7]]){
   const s=position(p,[first,grimoire],n);
   act(s,'useTrigger');
   assert.equal(choose(s,p).kind,'skipTrigger',first);
   resolve(s,choose);
   assert.equal(s.winner,null);
   assert.equal(s.metrics[p].triggers,1);
  }
 });
 test(seat+' picks a safe opposing grave spell when the other spell would lose',()=>{
  const s=position(p,[grimoire,base],4);
  give(s,p,'grave',[jaw]);
  assert.equal(choose(s,p).kind,'skipTrigger');
  give(s,1-p,'grave',[gate]);
  assert.equal(choose(s,p).kind,'useTrigger');
  resolve(s,choose);
  assert.equal(s.winner,null);
  assert.equal(s.players[p].deck.length,1);
  assert.equal(s.players[1-p].battle.length,2);
  assert.equal(s.players[1-p].deck.at(-1).cardId,gate);
 });
 test(seat+' accounts for two mandatory draws from grave spells on either face',()=>{
  for(const id of ['dm06-085','dmrp17-073','dmex04-071','dmex12-060'])for(const n of [4,5,6]){
   const s=position(p,[grimoire,base],n);
   give(s,p,'grave',[id]);
   assert.equal(choose(s,p).kind,n<=5?'skipTrigger':'useTrigger',id+' deck '+n);
   resolve(s,choose);
   assert.equal(s.winner,null);
   assert.ok(s.players[p].deck.length>0);
  }
 });
 test(seat+' Shako still wins when two safe-looking draws add up to the last card',()=>{
  const s=position(p,[eringi,eringi],4);
  give(s,p,'battle',[shako]);
  resolve(s,choose);
  assert.equal(s.winner,p);
 });
}
