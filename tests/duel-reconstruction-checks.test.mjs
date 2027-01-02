import test from 'node:test';
import assert from 'node:assert/strict';
import {e,board,add,N} from './duelist-family-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';

function select(s,task,value){
 s.decision={type:'extended',task,player:task.p,choices:[{value}]};
 const check=expectation(s,{kind:'extended',player:task.p,choice:0},e);
 assert.equal(typeof check,'function');
 return check;
}
for(const p of [0,1]){
 test('A pending evolution must reserve the chosen creature and the correct host '+p,()=>{
  const s=board(p),host=add(s,p,'battle','dm25rp1-018'),x=add(s,p,'grave','dm25rp1-OR1');
  const check=select(s,{op:'g34_SelfManaEvolution1701',uid:host.uid,source:host.cardId,p,origin:'grave'},{uid:x.uid,serial:x.zoneSerial||0});
  s.players[p].grave.pop();
  s.decision.task={op:'g22Replace',p,entryUid:x.uid};
  const row={p,inst:x,baseUid:host.uid,options:{origin:'grave'},choices:[{owner:p}]};
  s.g22Entries=[row];
  check();
  row.baseUid='different';
  assert.throws(check,assert.AssertionError);
 });
 test('Board limit may prevent both Fire deployments but must not discard the held card '+p,()=>{
  const s=board(p),own=s.players[p];
  add(s,p,'hand','dm25ex1-065');
  own.entryLimitThisTurn=true;own.enteredThisTurn=1;
  const check=select(s,{op:'g9FireModes',p,source:'dmrp11-007',remaining:1,selected:[0]},0);
  s.decision=null;
  check();
  own.grave.push(own.hand.pop());
  assert.throws(check,assert.AssertionError);
 });
 test('Deck return verifies exact top order and rejects a reversed pair '+p,()=>{
  const s=board(p),own=s.players[p],a=add(s,p,'hand',N),b=add(s,p,'hand',N);
  const check=select(s,{op:'g34_Select',source:'dm26rp2-035',p,origin:'hand',to:'deckTop',g183Return:true,n:2,selected:[a.uid]},{uid:b.uid,origin:'hand',p});
  own.hand=[];own.deck.unshift(a,b);s.decision=null;
  check();
  own.deck.splice(0,2,b,a);
  assert.throws(check,assert.AssertionError);
 });
 test('Shield relocation checks both physical IDs even during the entry queue '+p,()=>{
  const s=board(p),q=1-p,other=s.players[q];
  other.shields=[];
  const a=add(s,q,'shields',N),b=add(s,q,'shields',N);
  const ref=x=>({group:x.uid,refs:[{uid:x.uid,serial:0}]});
  const task={op:'g34_GoldShield2688',p,source:'dm26rp4-S002',selected:[ref(a)]};
  const check=select(s,task,ref(b));
  other.g34Holding=other.shields.splice(0,2);
  for(const x of other.g34Holding)x.zoneSerial=1;
  const refs=[a,b].map(x=>({p:q,uid:x.uid,serial:1}));
  s.decision.task={...task,op:'g34_NightmareOrder1651',owner:q,selected:[ref(a),ref(b)],refs,remaining:refs,order:[q],index:0};
  check();
  b.zoneSerial=2;
  assert.throws(check,assert.AssertionError);
 });
}
