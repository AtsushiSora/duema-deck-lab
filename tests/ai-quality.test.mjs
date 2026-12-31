import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
import {visibleFinishRoutes} from '../dist/attack-plan.js';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
import {field,exercise} from '../tools/duel-field-sweep.mjs';

test('fresh mandatory return does not trap CPU or erase the human option',()=>{
 const decks=field(),byId=id=>decks.find(x=>x.id===id);
 const match={left:byId('lab-event-8'),right:byId('lab-cs1223-0-2'),seed:1462827,first:0};
 let seen=false;
 const result=exercise(match,{audit:true,capture(s,a){
  const d=s.decision;
  if(d?.task?.source!=='dmex12-015'||!d.choices?.some(x=>x.value?.uid===d.task.uid))return;
  seen=true;
  for(const choice of [a,e.chooseAI(s),chooseBeginnerCPU(s,d.player)])
   assert.equal(d.choices[choice.choice].value,null);
  const manual=e.getLegalActions(s).find(x=>d.choices[x.choice]?.value?.uid===d.task.uid);
  const copy=structuredClone(s);
  e.step(copy,manual);
  assert.ok(copy.players[d.player].battle.some(x=>x.uid===d.task.uid));
 }});
 assert.ok(seen);assert.ok(!result.error,result.error);assert.ok(result.resumed);assert.equal(result.moves,result.checks.covered);
});
test('crowded board still accounts for every single-use blocker',()=>{
 const b=Array.from({length:6},(_,i)=>i);
 const a=Array.from({length:9},(_,uid)=>({uid,damage:1,blockers:b}));
 assert.equal(visibleFinishRoutes(a,b,2).winning.size,9);
 assert.equal(visibleFinishRoutes(a,b,3).winning.size,0);
 assert.equal(visibleFinishRoutes(a,b,2,{protectedPlayer:true}).winning.size,0);
});
for(const p of [0,1])test('preserve both Gate blockers with a spare light mana source '+p,()=>{
 const s=setup();s.active=p;s.phase='charge';
 give(s,p,'mana',Array(5).fill('dm01-075'));
 const [gate,b1,b2,spare]=give(s,p,'hand',['dm16-007','dm01-001','dm01-001','dm01-075']);
 const action=e.chooseAI(s);
 assert.equal(action.uid,spare.uid);
 e.step(s,action);
 assert.ok(e.getLegalActions(s).some(a=>a.kind==='play'&&a.uid===gate.uid));
 assert.deepEqual(s.players[p].hand.map(x=>x.uid),[gate,b1,b2].map(x=>x.uid));
});
