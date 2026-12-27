import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';

const fire='dm01-097',guard='dm05-s01',white='dm01-075',gate='dm16-007',wellkius='dmrp09-s03';
for(const p of [0,1]){
 for(const n of [3,5])test('keeps the only essential blocker even at '+n+' shields, seat '+p,()=>{
  const s=setup();s.active=p;s.phase='attack';
  give(s,p,'battle',[guard]);give(s,1-p,'battle',Array(n+1).fill(fire));
  give(s,p,'shields',Array(n).fill(fire));
  assert.equal(e.chooseAI(s).kind,'endTurn');
  s.players[1-p].battle.pop();
  assert.equal(e.chooseAI(s).kind,'attack');
 });
 test('charges to keep a playable gate and recipient, seat '+p,()=>{
  const s=setup();s.active=p;s.phase='charge';
  give(s,p,'mana',Array(5).fill(white));give(s,p,'hand',[wellkius,gate,white]);
  const a=e.chooseAI(s);assert.equal(a.kind,'charge');assert.equal(a.cardId,white);e.step(s,a);
  const next=e.chooseAI(s);assert.equal(next.kind,'play');assert.equal(next.cardId,gate);
 });
 test('takes visible shield finish before optional draws with a large mana pool, seat '+p,()=>{
  const s=setup();s.active=p;
  give(s,p,'battle',[guard,fire]);give(s,p,'hand',[wellkius]);give(s,1-p,'shields',Array(3).fill(fire));
  const before=structuredClone(s);
  const a=e.chooseAI(s);assert.equal(a.kind,'toAttack');assert.deepEqual(s,before);
  give(s,1-p,'hand',[wellkius,gate]);s.players[1-p].deck.reverse();
  assert.deepEqual(e.chooseAI(s),a);
  e.step(s,a);assert.equal(e.chooseAI(s).uid,s.players[p].battle[0].uid);
  for(let i=0;i<32&&!e.gameFinished(s)&&s.active===p;i++)e.step(s,e.chooseAI(s));
  assert.equal(s.winner,p);
 });
 test('a blocker invalidates the apparent two-hit finish, seat '+p,()=>{
  const s=setup();s.active=p;
  give(s,p,'battle',[guard,fire]);give(s,p,'hand',[wellkius]);give(s,1-p,'shields',Array(3).fill(fire));give(s,1-p,'battle',[guard]);
  assert.equal(e.chooseAI(s).kind,'play');
 });
}
