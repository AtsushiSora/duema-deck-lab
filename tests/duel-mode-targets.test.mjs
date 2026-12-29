import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,e,give,cast,act} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
const ater='dm23rp3-S03',vt='dm23ex1-003',leaf='dm01-108',fumi='dm24bd4-007',ice='dm23rp4-003';
function play(s,id){
 if(id!==fumi)return cast(s,id);
 give(s,s.active,'hand',[id]);
 act(s,'play',a=>a.cardId===id&&a.face===1);
}
function pick(s,choose=e.chooseAI){
 const state=structuredClone(s),action=choose(s,s.active);
 assert.deepEqual(s,state);
 const clone=structuredClone(s);
 for(const x of clone.players[s.active].deck)x.cardId=vt;
 for(const x of clone.players[1-s.active].hand)x.cardId=ater;
 assert.deepEqual(choose(clone,s.active),action);
 return s.decision.choices[action.choice].value;
}
for(const p of [0,1]){
 function game(n=16){
  const s=setup();s.active=p;s.turn=6;
  give(s,p,'deck',Array(n).fill(leaf));give(s,1-p,'hand',[leaf]);
  return s;
 }
 test('seat '+p+' Ater cannot revive under an active VT limit but can still reduce power',()=>{
  for(const active of [true,false]){
   const s=game();
   give(s,p,'grave',[leaf,leaf]);give(s,1-p,'battle',[vt]);
   s.extLimits=[{kind:'entryPower',active,player:p,max:5000,controller:1-p}];
   cast(s,ater);
   assert.equal(s.decision.task.family,'ater');
   assert.equal(pick(s),active?0:2);
   assert.equal(pick(s,chooseBeginnerCPU),active?0:2);
   assert.deepEqual(s.decision.choices.map(r=>r.value),[0,1,2]);
  }
 });
 test('seat '+p+' Ater does not spend one grave card twice',()=>{
  const s=game();give(s,p,'grave',[leaf]);give(s,1-p,'battle',[vt]);cast(s,ater);
  act(s,'extended',a=>s.decision.choices[a.choice].value===2);
  assert.equal(pick(s),0);
 });
 test('seat '+p+' Just Diver protects against both Ater and Fumi',()=>{
  for(const [id,value] of [[ater,1],[fumi,0],[ice,1]]){
   const s=game();give(s,1-p,'battle',[vt])[0].justDiverActive=true;
   give(s,p,'hand',[vt]);play(s,id);
   assert.equal(pick(s),value,id);
   s.strongestCPU={expert:true};
   assert.equal(pick(s),value,id);
  }
 });
 test('seat '+p+' second Fumi mode reserves the first draw and a single bounce target',()=>{
  for(const n of [2,9]){
   const s=game(n);give(s,1-p,'battle',[vt])[0].justDiverActive=n===2;
   play(s,fumi);
   act(s,'extended',a=>s.decision.choices[a.choice].value===(n===2?0:1));
   assert.equal(pick(s),n===2?1:0);
  }
 });
}

for(const p of [0,1]){
 test('seat '+p+' a cheap spell in hand does not make Icicle deployment useful',()=>{
  const s=setup();s.active=p;
  give(s,p,'hand',['dm25rp2-072']);give(s,1-p,'battle',[vt]);cast(s,ice);
  assert.equal(pick(s),0);
 });
 for(const clinn of [false,true])test('seat '+p+' Fuji cancels before returning allies at cap '+(clinn?2:1),()=>{
  const s=setup();s.active=p;s.turn=6;
  const source='dm26rp3-S003',[fuji]=give(s,p,'hand',[source]);
  const [ally]=give(s,p,'battle',['dmex12-s03']);
  s.players[p].entryLimitThisTurn=!clinn;s.players[p].enteredThisTurn=clinn?2:1;
  if(clinn)give(s,1-p,'battle',['dm26ex1-N017']);
  s.decision={type:'extended',player:p,source,task:{op:'g35_Custom',name:'alternative',role:'fuji',p,source,
   controller:p,uid:fuji.uid,selected:[ally.uid],rows:[{uid:ally.uid,origin:'battle',cost:8}]},
   choices:[{label:'確定する',value:null,score:20},{label:'やめる',value:'cancel',score:0}]};
  assert.equal(pick(s),'cancel');
  assert.equal(pick(s,chooseBeginnerCPU),'cancel');
  e.step(s,e.chooseAI(s));
  assert.equal(s.players[p].hand[0].uid,fuji.uid);
  assert.equal(s.players[p].battle[0].uid,ally.uid);
 });
}
