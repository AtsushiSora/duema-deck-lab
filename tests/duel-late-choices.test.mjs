import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,cast,act,inst} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

const vogen='dm22ex2-016',voga='dmrp04m-005',gal='dmrp06-m02',lab='dmrp05-046';
const karaku='dm23rp3-006',complex='dm23rp4-S02',world='dmrp08-005',zome='dmex08-293';
const dark='dmrp12-s08',shako='dmrp03-s03',brain='dmbd08-b-001',leaf='dm01-108';
function fixture(p,n){
 const s=setup();s.active=p;s.turn=6;
 give(s,p,'deck',Array(n).fill(leaf));
 return s;
}
function select(s,value){
 act(s,'extended',a=>s.decision.choices[a.choice].value===value);
}
for(const p of [0,1])for(const [label,choose] of [['normal',e.chooseAI],['easy',chooseBeginnerCPU]]){
 const check=(title,fn)=>test(label+' seat '+p+' '+title,fn);
 function pick(s,op){
  if(op)assert.equal(s.decision?.task?.op,op);
  const before=structuredClone(s),a=choose(s,p);
  assert.deepEqual(s,before);
  assert.ok(e.getLegalActions(s).some(x=>x.id===a.id&&x.player===p));
  const alt=structuredClone(s);
  for(const x of alt.players[p].deck)x.cardId=karaku;
  for(const x of alt.players[1-p].hand)x.cardId=dark;
  assert.deepEqual(choose(alt,p),a);
  return a;
 }
 check('Vogen can leave as a gate material on the opposing end step before next mill',()=>{
  for(const n of [13,14,23]){
   const s=fixture(p,n);s.active=1-p;s.phase='attack';
   give(s,p,'hand',[gal]);give(s,p,'battle',[vogen]);give(s,p,'grave',Array(6).fill(zome));
   act(s,'endTurn');select(s,true);
   const a=pick(s,'g4_Gate');
   assert.equal(a.cardId,n<=14?vogen:zome);
   e.step(s,a);
   for(let i=1;i<6;i++)e.step(s,pick(s,'g4_Gate'));
   assert.equal(s.players[p].battle.some(x=>x.cardId===vogen),n>14);
   assert.equal(s.winner,null);
  }
 });
 check('Darkness avoids a fatal forced revive before committing to the mode',()=>{
  for(const n of [13,20]){
   const s=fixture(p,n);give(s,p,'grave',[vogen]);give(s,1-p,'hand',[leaf,leaf]);
   cast(s,dark);
   const a=pick(s,'s6Modes');
   assert.equal(s.decision.choices[a.choice].value,n<=13?0:1);
  }
 });
 check('Darkness reserves a separate survivor per revival, then avoids Vogen',()=>{
  const s=fixture(p,9);
  give(s,p,'grave',[vogen,lab]);give(s,1-p,'hand',[leaf,leaf]);
  cast(s,dark);select(s,1);
  const second=pick(s,'s6Modes');
  assert.equal(s.decision.choices[second.choice].value,0);
  e.step(s,second);
  assert.equal(s.decision.task.op,'discard');
  act(s,'extended');
  assert.equal(pick(s,'s6DarkRevive').cardId,lab);
 });
 check('two revivals account for both end-step mills',()=>{
  for(const n of [26,27]){
   const s=fixture(p,n);give(s,p,'grave',[vogen,vogen]);give(s,1-p,'hand',[leaf]);
   cast(s,dark);select(s,1);
   const a=pick(s,'s6Modes');
   assert.equal(s.decision.choices[a.choice].value,n===26?0:1);
  }
 });
 check('the first target leaves enough for the second forced revival',()=>{
  const s=fixture(p,16);
  give(s,p,'grave',[vogen,voga,voga]);
  cast(s,dark);select(s,1);select(s,1);
  const a=pick(s,'s6DarkRevive');
  assert.equal(a.cardId,voga);
 });
 check('New World can still win via Shako on the last draw',()=>{
  const s=fixture(p,1);give(s,p,'battle',[world,shako]);
  cast(s,zome);e.step(s,pick(s,'g4_Store'));
  assert.equal(s.winner,p);
 });
 check('two forced mills cannot consume the final card',()=>{
  for(const n of [8,9]){
   const s=fixture(p,n);give(s,p,'grave',[voga,voga]);give(s,1-p,'hand',[leaf]);
   cast(s,dark);select(s,1);
   const a=pick(s,'s6Modes');
   assert.equal(s.decision.choices[a.choice].value,n===8?0:1);
  }
 });
 for(const [id,cost] of [[voga,4],['dm26ex1-N019',3],[brain,1],['dm26rp3-017',3]]){
  check('no voluntary lethal play of '+id,()=>{
   const s=fixture(p,cost);give(s,p,'hand',[id]);
   const face=id===brain?1:0;
   assert.ok(e.getLegalActions(s).some(a=>a.kind==='play'&&a.cardId===id&&(a.face??0)===face));
   const a=pick(s);
   assert.ok(a.kind!=='play'||(a.face??0)!==face);
   e.step(s,a);assert.equal(s.winner,null);
  });
 }
 check('Karaku skips the last draw except when Shako wins instead',()=>{
  for(const win of [false,true]){
   const s=fixture(p,1);if(win)give(s,p,'battle',[shako]);
   cast(s,karaku);const a=pick(s,'g9Karaku');
   assert.equal(!!s.decision.choices[a.choice].value,win);
   e.step(s,a);assert.equal(s.winner,win?p:null);
  }
 });
 check('COMPLEX never treats the last card placed underneath as a Shako draw',()=>{
  for(const n of [1,4]){
   const s=fixture(p,n);give(s,p,'battle',[complex,shako]);give(s,1-p,'battle',[leaf]);
   cast(s,'dm01-027');act(s,'effect',a=>a.targets[0].uid===s.players[1-p].battle[0].uid);
   const a=pick(s,'g32_AddTop');
   assert.equal(!!s.decision.choices[a.choice].value,n>1);
   e.step(s,a);assert.equal(s.winner,null);
  }
 });
 check('New World conserves the next draw, including after a used gate',()=>{
  for(const [n,used] of [[1,false],[2,true],[7,false]]){
   const s=fixture(p,n);give(s,p,'battle',[world]);const x=s.players[p].battle[0];
   if(used){x.under=Array.from({length:4},()=>inst(zome));x.g4WorldUsed=true;}
   cast(s,zome);const a=pick(s,'g4_Store');e.step(s,a);
   assert.equal(s.players[p].deck.length,n>2?n-1:n);
   assert.equal(s.winner,null);
  }
 });
}
