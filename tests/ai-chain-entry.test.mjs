import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,e,give,cast} from './target-fixture.mjs';
import {visibleFinishRoutes} from '../dist/attack-plan.js';
import {expectation} from '../tools/duel-observations.mjs';
for(const p of [0,1])for(const capped of [true,false]){
 test('Chain respects entry limits without removing manual choices '+[p,capped],()=>{
  const s=setup();s.active=p;
  const [top]=give(s,p,'deck',['dm01-108','dm01-108','dm01-097']);
  s.players[p].entryLimitThisTurn=capped;
  cast(s,'dm36-049');
  assert.equal(s.decision.task.op,'g84_Pick');
  const actions=e.getLegalActions(s);
  const chosen=e.chooseAI(s);
  assert.equal(s.decision.choices[chosen.choice].value,capped?null:top.uid);
  assert.deepEqual(e.getLegalActions(s),actions);
  const manual=actions.find(a=>s.decision.choices[a.choice].value===top.uid);
  const verify=expectation(s,manual,e);
  e.step(s,manual);assert.notEqual(verify(),false);
  assert.equal(s.players[p].battle.some(x=>x.uid===top.uid),!capped);
  if(capped){
   assert.equal(s.players[p].deck[0].uid,top.uid);
   s.players[p].deck.reverse();assert.throws(verify);
  }
 });
}
test('ineligible blockers do not conceal a win or invalidate a defensive reserve',()=>{
 const guards=['a','b','c','d','e','f'];
 const hits=[{uid:'large',damage:2,blockers:[]},{uid:'small',damage:1,blockers:[]}];
 assert.deepEqual([...visibleFinishRoutes(hits,guards,2).winning],['large']);
 assert.equal(visibleFinishRoutes(hits,guards,2,{protectedPlayer:true}).winning.size,0);
 hits[0].blockers=['f'];
 assert.equal(visibleFinishRoutes(hits,guards,2).winning.size,0);
});

for(const p of [0,1])test('charge the duplicate without sacrificing a lone setup card '+p,()=>{
 const s=setup();s.active=p;s.phase='charge';
 const starter='dmr14-019',spare='dm25ex1-065';
 s.players[p].knownDeck=[starter,'dmex12-072','dm24ex1-045','dm24rp4-051',spare].map(id=>({id,count:2}));
 give(s,p,'mana',[]);
 const [key]=give(s,p,'hand',[starter,spare,spare]);
 const choice=e.chooseAI(s);
 assert.equal(choice.kind,'charge');assert.equal(choice.cardId,spare);
 e.step(s,choice);
 assert.ok(s.players[p].hand.some(x=>x.uid===key.uid));
 assert.ok(e.getLegalActions(s).some(a=>a.kind==='play'&&a.cardId===starter));
});
