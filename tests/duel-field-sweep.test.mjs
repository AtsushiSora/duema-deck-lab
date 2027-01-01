import test from 'node:test';
import assert from 'node:assert/strict';
import {field,fixtures,fieldProgress,exercise} from '../tools/duel-field-sweep.mjs';
test('19 unique rivals for each of 282 validated decks, swapping first player',()=>{
 const decks=field(),rivals=new Map(decks.map(d=>[d.id,new Set()]));
 const rows=[...fixtures(decks)].map(({left,right,round,seed,first})=>{
  rivals.get(left.id).add(right.id);rivals.get(right.id).add(left.id);
  return {deck:left.id,rival:right.id,round,seed,first,outcome:'win',winner:0,moves:1,resumed:true};
 });
 assert.equal(decks.length,282);assert.equal(rows.length,5358);
 for(const [id,others] of rivals){assert.equal(others.size,19);assert.ok(!others.has(id));}
 const {summary}=fieldProgress(decks,rows);
 assert.equal(summary.bothStarts,282);assert.equal(summary.remaining,0);
 assert.equal(fieldProgress(decks,[{...rows[0],error:'stop'}]).summary.remaining,5358);
 assert.throws(()=>fieldProgress(decks,[rows[0],rows[0]]));
 assert.throws(()=>fieldProgress(decks,[{...rows[0],rival:rows[0].deck}]));
});

test('unaudited matches, unsupported steps and failed checks stay separate',()=>{
 const decks=[{id:'left'},{id:'right'}];
 const pair=[...fixtures(decks,1)].map(({left,right,first,round,seed})=>({deck:left.id,rival:right.id,first,round,seed,outcome:'win',winner:1,moves:4,resumed:true}));
 const checks={covered:2,missing:{custom:1},differences:[{n:3,op:'test'}]};
 const tally=c=>fieldProgress(decks,[pair[0],{...pair[1],checks:c}],1).summary;
 assert.deepEqual(tally(checks).audit,{matches:1,moves:4,covered:2,missing:1,differences:1});
 assert.equal(tally(checks).moves,8);
 assert.throws(()=>tally({...checks,covered:3}));
 assert.throws(()=>tally({...checks,covered:1,differences:[{n:2},{n:2}]}));
 assert.throws(()=>tally({...checks,missing:{custom:-1}}));
});

test('all pairings are unique and isolated rounds keep seeds and seats',()=>{
 const decks=Array.from({length:282},(_,id)=>({id}));
 const all=[...fixtures(decks,281)];
 assert.equal(new Set(all.map(({left,right,first})=>first?[right.id,left.id].join('/'): [left.id,right.id].join('/'))).size,282*281);
 assert.deepEqual([...fixtures(decks,23,22)],all.filter(g=>g.round===22));
 assert.throws(()=>[...fixtures(decks,23,23)]);
});
test('endTurn can pause for a draw replacement without losing the match',()=>{
 const match=[...fixtures(field(),23,22)].find(x=>x.seed===1463215&&x.first===0);
 const result=exercise(match,{audit:true});
 assert.ok(result.outcome&&result.resumed,result.error);
});

import {fieldExpectation} from '../tools/duel-field-observations.mjs';
import {setup,give,e} from './target-fixture.mjs';
for(const p of [0,1]){
 const q=1-p;
 test('before-break queue requires the exact original shields and order, seat '+p,()=>{
  const s=setup(),shields=s.players[q].shields.slice(0,2).map(x=>x.uid);
  assert.equal(shields.length,2);
  s.breakContext={source:'dm24rp2-S02'};
  s.decision={type:'breakChoice',defender:q};
  const verify=fieldExpectation(s,{kind:'breakShields',player:p,shields},e);
  s.decision={task:{op:'g19Shield'}};s.breakContext.g2457PendingUids=shields;
  s.extTasks=[{op:'g19BeforeCommit',defender:q,p,uids:shields}];
  verify();s.extTasks[0].uids=shields.slice().reverse();assert.throws(verify);
 });
 test('Fuujin protects against an illegal shield addition only on the active side '+p,()=>{
  const s=setup();s.active=p;
  const [target]=give(s,p,'battle',['dm26ex1-N017']);
  give(s,q,'battle',['dmrp22-037']);
  s.decision={task:{op:'g15_PeaceElement',p},choices:[{value:target.uid}]};
  const a={player:p,choice:0};
  const verify=fieldExpectation(s,a,e);verify();
  s.active=q;assert.equal(fieldExpectation(s,a,e),undefined);
  s.players[p].shields.push(target);assert.throws(verify);
 });
}
