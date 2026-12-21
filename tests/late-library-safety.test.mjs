import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,act} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

function late(p,n){
 const s=setup();
 s.active=p;s.turn=4;
 give(s,p,'deck',Array(n).fill('dm01-108'));
 return s;
}
for(const p of [0,1])for(const [mode,choose] of [['normal',s=>e.chooseAI(s)],['easy',s=>chooseBeginnerCPU(s,p)]]){
 for(const [id,n] of [['dm25rp3-S06',3],['dmex17-021',2],['dm25rp4-050',1]]){
  test(`${mode} P${p} avoids exhausting the deck on entry with ${id}`,()=>{
   for(const count of [n,n+1]){
    const s=late(p,count);
    give(s,p,'hand',[id]);
    const play=a=>a.kind==='play'&&a.cardId===id;
    assert.ok(e.getLegalActions(s).some(play));
    assert.equal(play(choose(s)),count>n);
   }
  });
 }
 test(`${mode} P${p} reserves both blockers' draws before resolving Heavens Gate`,()=>{
  for(const n of [1,3,4,6,7]){
   const s=late(p,n);
   give(s,p,'hand',['dm16-007','dm25rp3-S06','dm25rp3-S06']);
   act(s,'play',a=>a.cardId==='dm16-007');
   let count=0;
   while(s.decision?.task?.op==='g20Select'){
    const a=choose(s);
    if(s.decision.choices[a.choice].value!=null)count++;
    assert.ok(count<=2);
    e.step(s,a);
   }
   assert.equal(count,Math.floor((n-1)/3),'remaining '+n);
   for(let i=0;s.decision&&!e.gameFinished(s);i++){
    assert.ok(i<40);
    e.step(s,choose(s));
   }
   assert.equal(s.winner,null);
   assert.equal(s.players[p].deck.length,n-3*count);
  }
 });
 test(`${mode} P${p} draws the last card with Shako but avoids a non-draw move`,()=>{
  for(const id of ['dmex17-021','dm25rp4-050']){
   const s=late(p,1);
   give(s,p,'battle',['dmrp03-s03']);
   give(s,p,'hand',[id]);
   assert.equal(choose(s).kind==='play',id==='dmex17-021');
  }
 });
 test(`${mode} P${p} declines a raid attachment only at the last card`,()=>{
  for(const count of [1,2]){
   const s=late(p,count);
   const [x]=give(s,p,'battle',['dm25rp2-S01']);
   give(s,p,'deck',['dm25rp2-013',...Array(count-1).fill('dm01-108')]);
   s.extTasks=[{op:'g27_Raid',p,source:x.cardId,uid:x.uid}];
   act(s,'toAttack');
   assert.equal(s.decision?.task?.op,'g27_RaidPick');
   assert.ok(s.decision.choices.some(c=>c.value!=null));
   const a=choose(s);
   assert.equal(s.decision.choices[a.choice].value==null,count===1);
   e.step(s,a);
   assert.equal(s.players[p].deck.length,1);
   assert.equal(s.winner,null);
  }
 });
}
