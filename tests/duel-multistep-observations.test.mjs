import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {multistepExpectation} from '../tools/duel-multistep-observations.mjs';
function check(s,task,value){
 s.decision={type:'extended',player:task.p,task,choices:[{value}]};
 const fn=multistepExpectation(s,{kind:'extended',player:task.p,choice:0},e);
 assert.equal(typeof fn,'function');
 return fn;
}
for(const p of [0,1]){
 const q=1-p;
 test('Extreme Metal holds the exact mana card until the field is selected '+p,()=>{
  const s=setup(),source='dmex17-059';
  const [x,y]=give(s,q,'mana',['dm01-108','dm01-108']);
  give(s,q,'battle',['dm23ex2-071']);
  const mana={uid:x.uid,player:q,serial:0,owner:q};
  const verify=check(s,{p,op:'g34_ExtremeMetalMana2642',source},mana);
  s.decision.task={p,source,op:'g34_ExtremeMetalBattle2642',mana:{...mana}};
  verify();
  s.decision.task.mana.uid=y.uid;
  assert.throws(verify);
  s.decision.task.mana.uid=x.uid;
  s.players[q].mana.shift();
  assert.throws(verify);
 });
 test('Mekraid must forward the picked face and instance without removing the card yet '+p,()=>{
  const s=setup(),source='dm23rp1-S8';
  const [x,y]=give(s,p,'deck',['dm25rp4-050','dm25rp4-050']);
  const verify=check(s,{op:'g17_Mekraid',p,source,uids:[x.uid,y.uid]},{uid:x.uid,face:0});
  s.decision.task={op:'g17_MekUse',p,source,uid:x.uid,face:0};verify();
  s.decision.task.face=1;assert.throws(verify);
  s.decision.task.face=0;s.decision.task.uid=y.uid;assert.throws(verify);
 });
 test('Ater cannot move a low-power card through the active entry limit '+p,()=>{
  const s=setup(),[x]=give(s,p,'grave',['dm01-108']);
  s.extLimits=[{kind:'entryPower',player:p,max:5000,active:true}];
  const verify=check(s,{op:'modes',p,source:'dm23rp3-S03',selected:[2],remaining:1,family:'ater'},2);
  s.decision=null;
  verify();
  s.players[p].grave.pop();s.players[p].battle.push(x);
  assert.throws(verify);
 });
}
