import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,act} from './target-fixture.mjs';
import {shieldCards} from '../dist/shield-state.js';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

const justice='dm26rp3-S007',healing='dmrp14-006',gate='dm16-007',lock='dmrp16-028';
const nacht='dmrp04s-s10',nature='dm01-108',mono='dm23ex2-019';
function state(p,n,hand,bodies=[]){
 const s=setup();s.turn=6;s.active=p;
 give(s,p,'hand',hand);give(s,p,'battle',bodies);give(s,p,'deck',Array(n).fill(nature));
 give(s,p,'shields',[nature]);
 return s;
}
for(const p of [0,1]){
 for(const pick of [0,1,null])test('Extra EX Life is one first placement with either new shield eligible '+[p,pick],()=>{
  const s=state(p,6,[justice],[healing]);
  const own=s.players[p],top=own.deck.slice(0,3);
  act(s,'play',a=>a.cardId===justice);
  const source=own.battle.find(x=>x.cardId===justice);
  const ids=top.slice(0,2).map(x=>x.uid);
  assert.deepEqual(e.exLifeShields(s,p,source).map(x=>x.uid),ids);
  assert.equal(s.decision.task.op,'g71_Plus');
  assert.deepEqual(s.decision.choices.map(x=>x.value),[...ids,null]);
  act(s,'extended',a=>s.decision.choices[a.choice].value===(pick===null?null:ids[pick]));
  assert.equal(s.decision,null);
  assert.equal(own.deck.length,pick===null?4:3);
  for(const [i,x] of e.exLifeShields(s,p,source).entries()){
   assert.deepEqual(shieldCards(x).map(y=>y.uid),i===pick?[ids[i],top[2].uid]:[ids[i]]);
   assert.equal(e.exLifeShieldInfo(s,p,x.uid).active,true);
  }
 });
 for(const n of [1,2,3])test('Extra EX Life takes available cards and checks exhaustion '+[p,n],()=>{
  const s=state(p,n,[justice]);
  act(s,'play',a=>a.cardId===justice);
  assert.equal(s.players[p].shields.length,1+Math.min(2,n));
  assert.equal(s.winner,n<=2?1-p:null);
 });
 for(const total of [6,7])test('Oni Time shield threshold agrees for board and public view '+[p,total],()=>{
  const s=state(p,3,[justice],[lock]);
  give(s,p,'shields',Array(total-5).fill(nature));
  assert.equal(e.canAddShield(s,p),total>6);
  assert.equal(e.canAddShield(e.observation(s,p),p),total>6);
  act(s,'play',a=>a.cardId===justice);
  assert.equal(s.players[p].deck.length,total>6?1:3);
 });
}

const single='dmrp18-025',fairy='dm25rp3-029';
for(const p of [0,1])for(const [mode,choose] of [['normal',e.chooseAI],['easy',chooseBeginnerCPU]]){
 const prefix=mode+' seat '+p;
 const pick=s=>{
  const before=structuredClone(s),a=choose(s,p);
  assert.deepEqual(s,before);
  assert.ok(e.getLegalActions(s).some(x=>JSON.stringify(x)===JSON.stringify(a)));
  const hidden=structuredClone(s);
  for(const x of hidden.players[p].deck)x.cardId=gate;
  for(const x of hidden.players[1-p].hand)x.cardId=nacht;
  assert.deepEqual(choose(hidden,p),a);
  return a;
 };
 for(const [id,cost,battle] of [[single,1,[]],[justice,2,[]],[justice,4,[nacht]]]){
  test(prefix+' counts shield and board costs together '+id+' '+cost,()=>{
   for(const n of [cost,cost+1]){
    const s=state(p,n,[id],battle);
    assert.ok(e.getLegalActions(s).some(a=>a.cardId===id));
    const a=pick(s);
    assert.equal(a.kind,n===cost?'toAttack':'play');
    e.step(s,a);
    assert.equal(s.winner,null);
   }
  });
 }
 for(const stop of [lock,fairy])test(prefix+' does not reserve prevented shield placement '+stop,()=>{
  const s=state(p,2,[justice],stop===lock?[lock]:[]);
  if(stop===fairy)give(s,1-p,'battle',[fairy]);
  const a=pick(s);
  assert.equal(a.kind,'play');
  e.step(s,a);
  assert.equal(s.players[p].deck.length,2);
 });
 for(const [first,second] of [[single,justice],[justice,single]])test(prefix+' budgets both Gate targets '+first,()=>{
  for(const n of [3,4]){
   const s=state(p,n,[gate,first,second]);
   act(s,'play',a=>a.cardId===gate);
   act(s,'extended',a=>a.cardId===first);
   const a=pick(s);
   assert.equal(a.cardId,n===3?undefined:second);
   e.step(s,a);
   assert.equal(s.players[p].deck.length,n-(n===4?3:first===single?1:2));
   assert.equal(s.winner,null);
  }
 });
 test(prefix+' may decline an end-step deployment that would empty the deck',()=>{
  for(const n of [2,3]){
   const s=state(p,n,[justice],[mono]);s.phase='attack';
   act(s,'endTurn');
   const a=pick(s);
   assert.equal(a.cardId,n===2?undefined:justice);
   e.step(s,a);
   assert.equal(s.winner,null);
  }
 });
 test(prefix+' declines a first-placement bonus if only one card remains',()=>{
  const s=state(p,3,[justice],[healing]);
  act(s,'play',a=>a.cardId===justice);
  const a=pick(s);
  assert.equal(s.decision.choices[a.choice].value,null);
  e.step(s,a);
  assert.equal(s.players[p].deck.length,1);
 });
}
