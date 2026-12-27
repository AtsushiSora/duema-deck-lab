import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,act,give} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';

const shako='dmrp03-s03',mikado='dmrp20-km2',small='dm01-108';
const resume=s=>decodeBattleData(encodeBattleData(s));
function start(p,n){
 const s=setup();s.active=p;s.phase='attack';
 give(s,p,'battle',[shako,shako]);give(s,p,'deck',Array(n).fill(small));
 return s;
}
for(const p of [0,1]){
 test('active Mikadoreo wins before either waiting Shako or normal draw, seat '+p,()=>{
  const s=start(p,5);
  give(s,1-p,'battle',[mikado,'dmrp09-s03','dmrp09-s03','dmrp04s-s10']);
  const decks=s.players.map(x=>x.deck.length);
  act(s,'endTurn');assert.equal(s.winner,1-p);assert.match(s.reason,/ミカドレオ/);
  assert.deepEqual(s.players.map(x=>x.deck.length),decks);
  assert.deepEqual(e.getLegalActions(s),[]);assert.equal(e.chooseAI(s),null);
 });
 for(const n of [5,6,11])test('two Shako effects, save across ordering and discards, seat '+p+' deck '+n,()=>{
  let s=start(p,n);const before=s.players[1-p].deck.length;
  act(s,'endTurn');s=resume(s);
  const options=e.getLegalActions(s);
  assert.equal(s.decision.type,'effectOrder');assert.equal(s.decision.player,p);
  assert.equal(options.length,2);assert.notEqual(options[0].effectId,options[1].effectId);
  e.step(s,options[p]);
  let discards=0;
  while(s.decision){
   assert.ok(++discards<=6);assert.equal(s.decision.player,p);
   assert.equal(s.players[1-p].deck.length,before);
   s=resume(s);e.step(s,e.getLegalActions(s)[0]);
  }
  assert.equal(discards,n===5?0:n===6?3:6);
  assert.equal(s.players[p].grave.length,discards);
  if(n===11){
   assert.equal(s.phase,'charge');assert.equal(s.players[p].deck.length,1);
   assert.equal(s.players[1-p].deck.length,before-1);assert.ok(!e.gameFinished(s));
  }else{
   assert.equal(s.winner,p);assert.match(s.reason,/シャコガイル/);
   assert.equal(s.players[1-p].deck.length,before);assert.equal(s.players[p].hand.length,n-discards);
   const final=encodeBattleData(s);e.step(s,options[1-p]);assert.equal(encodeBattleData(s),final);
  }
 });
}
