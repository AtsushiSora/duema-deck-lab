import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,attack,act} from './target-fixture.mjs';
import {board,add,restore,has} from './duelist-family-fixture.mjs';
import {pick} from './target10000-fixture.mjs';
import {reportDiagnostic,diagnosticCounts} from '../dist/duel-diagnostic.js';

test('phase checkpoints catch a duplicate and a loss before the next turn, ignoring resolving effects',()=>{
 const s=setup(),battle={state:s},inspect=()=>reportDiagnostic(battle,null,[{player:s.active}]);
 s.phase='charge';assert.equal(inspect(),null);
 s.phase='main';const held=s.players[0].deck.pop();
 s.pendingEffects=[{}];assert.equal(inspect(),null);
 s.pendingEffects=[];s.actions++;assert.equal(inspect(),'missing-card');
 s.players[0].deck.unshift(held);s.phase='attack';assert.equal(inspect(),null);
 s.players[1].hand.push(held);s.actions++;assert.equal(inspect(),'duplicate-card');
 battle.state=setup();assert.equal(inspect(),null);
});
for(const p of [0,1]){
 for(const when of ['declare','resolve','unchanged'])test('Revolution hand visit survives restore but not a zone change '+when+' seat '+p,()=>{
  let s=board(p);
  const source=add(s,p,'battle','dm26rp2-S001'),incoming=add(s,p,'hand','dm26rp2-S001');
  const ids=e.physicalCards(s).map(x=>x.uid).sort();
  attack(s,source.uid);
  if(when==='declare')incoming.zoneSerial=2;
  pick(s,true);
  if(s.decision?.type==='effectOrder')act(s,'orderEffect',a=>a.uid===incoming.uid);
  if(when!=='declare')assert.equal(s.decision?.task?.op,'revResolve');
  s=restore(s);
  if(when==='resolve')s.players[p].hand.find(x=>x.uid===incoming.uid).zoneSerial=2;
  if(s.decision?.task?.op==='revResolve')pick(s,source.uid);
  assert.ok(has(s,p,'battle',when==='unchanged'?incoming:source));
  assert.ok(has(s,p,'hand',when==='unchanged'?source:incoming));
  assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);
 });
}

import {inferPlan} from '../dist/strategic-ai.js';
for(const p of [0,1]){
 test('spare attack through a blocker is taken before an optional costly summon, seat '+p,()=>{
  const s=setup();s.active=p;
  give(s,p,'hand',['dm01-008']);give(s,p,'battle',['dm01-097','dm01-097']);
  give(s,1-p,'shields',[]);give(s,1-p,'battle',['dm05-s01']);
  const before=structuredClone(s);
  assert.equal(e.chooseAI(s).kind,'toAttack');assert.deepEqual(s,before);
  act(s,'toAttack');
  for(let k=0;k<20&&!e.gameFinished(s);k++)e.step(s,e.chooseAI(s));
  assert.equal(s.winner,p);
 });
 test('preserve only early ramp and never look at the rival hand, seat '+p,()=>{
  const s=setup();s.phase='charge';s.active=p;
  give(s,p,'mana',[]);give(s,p,'hand',['dm06-110','dm01-108','dm01-108']);
  const choice=e.chooseAI(s);assert.equal(choice.cardId,'dm01-108');
  s.players[1-p].deck.reverse();s.players[1-p].shields.reverse();s.rng=3;
  assert.deepEqual(e.chooseAI(s),choice);
 });
}
test('custom builds distinguish light blockers, early acceleration and cheap pressure',()=>{
 const make=(...ids)=>ids.map(id=>({id,count:4})),rest=make('dm01-075','dm01-083','dm01-090','dm01-097','dm01-108','dm01-027','dm01-076');
 for(const [expected,...ids] of [['guard','dm16-007','dm05-s01','dm01-001'],['ramp','dm06-110','dm01-008','dm05-s01'],['rush','dmrp08-083','dm01-008','dm05-s01']]){
  const rows=rest.concat(make(...ids)),plan=inferPlan(rows,e.card);
  assert.equal(plan.style,expected);assert.deepEqual(inferPlan(rows.reverse(),e.card),plan);
 }
 assert.equal(inferPlan(rest,e.card),null);
});

test('automatic checks count once per action, including stable final boards',()=>{
 const s=setup(),battle={state:s},inspect=()=>reportDiagnostic(battle,null,[{player:s.active}]);
 s.phase='main';assert.equal(inspect(),null);
 s.players[1].deck.push({...s.players[1].deck[0],uid:'hidden-do-not-log'});s.actions++;
 assert.equal(inspect(),'extra-card');assert.equal(inspect(),'extra-card');
 assert.equal(diagnosticCounts().find(x=>x.code==='extra-card').count,1);
 assert.ok(!JSON.stringify(diagnosticCounts()).includes('hidden-do-not-log'));
 s.players[1].deck.pop();s.actions++;assert.equal(inspect(),null);
 s.winner=0;s.players[0].deck.pop();assert.equal(inspect(),'missing-card');
});
