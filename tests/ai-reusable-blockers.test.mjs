import test from 'node:test';
import assert from 'node:assert/strict';
import {visibleFinishRoutes} from '../dist/attack-plan.js';
import {e,setup,give} from './target-fixture.mjs';

const guard='dm05-001',small='dm01-103',tower='dm01-009',borg='dm01-097';
const lane=(uid,reusable=[],blockers=['b'])=>({uid,damage:1,blockers,reusable});
test('a surviving guard is not consumed, including in crowded zero-shield positions',()=>{
 const one=lane('one',['b']),two=lane('two',['b']);
 assert.deepEqual([...visibleFinishRoutes([one,two],['b'],0).winning],[]);
 assert.deepEqual([...visibleFinishRoutes([one,lane('trade')],['b'],0).winning],['trade']);
 const guards=['b','c','d','e','f','g'];
 const hits=Array.from({length:7},(_,i)=>lane(i,['b'],guards));
 assert.deepEqual([...visibleFinishRoutes(hits,guards,0).winning],[]);
 assert.deepEqual([...visibleFinishRoutes([one,two,lane('bypass',[],[])],['b'],0).winning],['one','two','bypass']);
});
test('finish routes match exhaustive attacker and defender choices with two distinct guards',()=>{
 function win(a,rest,guards,n){
  const can=(gs,s)=>rest.some(b=>win(b,rest.filter(x=>x!==b),gs,s));
  if(n&&!can(guards,n-1))return false;
  return guards.every(g=>!a.blockers.includes(g)||can(a.reusable.includes(g)?guards:guards.filter(x=>x!==g),n));
 }
 const guards=['b','c'];
 for(let k=0;k<729;k++){
  let code=k;
  const hits=[0,1,2].map(i=>{
   const a=lane(i,[],[]);
   for(const g of guards){
    if(code%3)a.blockers.push(g);
    if(code%3===2)a.reusable.push(g);
    code=Math.floor(code/3);
   }
   return a;
  });
  for(const n of [0,1,2]){
   const expected=hits.filter(a=>win(a,hits.filter(x=>x!==a),guards,n)).map(a=>a.uid);
   assert.deepEqual([...visibleFinishRoutes(hits,guards,n).winning],expected);
  }
 }
});
function board(p,second){
 const s=setup();s.turn=6;s.active=p;s.phase='attack';
 give(s,p,'battle',[small,second]);give(s,1-p,'shields',[]);give(s,1-p,'battle',[guard]);
 return s;
}
for(const p of [0,1]){
 test('attack with the trading body first, then finish against the surviving opponent, seat '+p,()=>{
  const s=board(p,tower);
  assert.equal(e.chooseAI(s).uid,s.players[p].battle[1].uid);
  for(let i=0;i<16&&!e.gameFinished(s);i++)e.step(s,e.chooseAI(s));
  assert.equal(s.winner,p);
 });
 test('avoid feeding two small attackers, but a locked guard only blocks once, seat '+p,()=>{
  const s=board(p,borg);
  assert.equal(e.chooseAI(s).kind,'endTurn');
  s.players[1-p].battle[0].g34NoUntap=true;
  assert.equal(e.chooseAI(s).kind,'attack');
 });
 test('defensive AI blocks successive direct attacks with the same guard, seat '+p,()=>{
  const s=board(p,borg),uid=s.players[1-p].battle[0].uid;
  for(let i=0;i<2;i++){
   e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'&&a.target==='player'));
   const a=e.chooseAI(s);
   assert.equal(a.uid,uid);e.step(s,a);
   for(let j=0;s.decision&&j<16;j++)e.step(s,e.chooseAI(s));
   assert.equal(s.players[1-p].battle[0].tapped,false);
   assert.equal(s.players[p].battle.length,1-i);
  }
 });
}
test('preserve the only affordable repeat blocker against multiple small attackers',()=>{
 const s=board(1,borg);s.active=0;s.phase='charge';
 give(s,0,'battle',[]);give(s,0,'hand',[guard,'dm01-076']);
 give(s,0,'mana',Array(e.card(guard).cost-1).fill('dm01-076'));
 const a=e.chooseAI(s);assert.equal(a.kind,'charge');assert.equal(a.cardId,'dm01-076');
});
