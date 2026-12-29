import assert from 'node:assert/strict';
import test from 'node:test';
import {setup,e,give} from './target-fixture.mjs';
import {interactionExpectation} from '../tools/duel-interaction-observations.mjs';
import {auditAlternatives} from '../tools/duel-resume-audit.mjs';

function checker(s,p,task,value){
 s.decision={type:'extended',player:p,task:{p,...task},choices:[{value}]};
 const check=interactionExpectation(s,{kind:'extended',choice:0,player:p},e);
 assert.equal(typeof check,'function');
 return check;
}

for(const p of [0,1]){
 test('one-turn permissions belong to the selected instance and zone '+p,()=>{
  const s=setup(),[a,b]=give(s,p,'grave',['dm01-108','dm01-108']);
  const source='dm26rp4-043',origin='grave',serial=3;
  a.zoneSerial=serial;
  const check=checker(s,p,{op:'g34_ZoneSummon2725',source},{uid:a.uid,origin,serial});
  const permit={kind:'g2725ZoneSummon',source,origin,player:p,turn:s.turn,permit:'test',expires:'end',ref:{uid:a.uid,serial}};
  s.extLimits=[permit];
  check();
  permit.ref.uid=b.uid;
  assert.throws(check);
  permit.ref.uid=a.uid;permit.ref.serial++;
  assert.throws(check);
 });
 test('Dededam with a mana replacement checks all three physical cards '+p,()=>{
  const s=setup();s.active=p;
  const [a,b,c]=give(s,p,'deck',Array(3).fill('dm01-108'));
  give(s,1-p,'battle',['dmrp22-033']);
  const check=checker(s,p,{op:'g2_ChooseMana',source:'dmbd10-010',uids:[b.uid,c.uid],hand:a.uid},b.uid);
  const own=s.players[p];own.deck=[];own.hand=[a];own.grave=[b,c];
  check();
  own.hand=[c];own.grave=[a,b];
  assert.throws(check);
 });
 test('pending leave retains ordered Oni choices on the exact row '+p,()=>{
  const s=setup(),[x,a,b,c]=give(s,p,'battle',Array(4).fill('dm01-108'));
  const row={uid:x.uid,player:p,to:'hand'};
  s.leaving={rows:[row]};
  const check=checker(s,p,{op:'g25_Oni',source:'dmrp22-2B',uid:x.uid,mode:'leave',selected:[a.uid,b.uid]},c.uid);
  row.plan={kind:'oni',cards:[a.uid,b.uid,c.uid]};
  s.decision={type:'leaveReplace',uid:'other'};
  check();
  row.plan.cards[2]=a.uid;
  assert.throws(check);
 });
 test('choosing a copy effect must preserve both source and host '+p,()=>{
  const s=setup(),source='dm26rp3-S003',copy='dm26ex4-092',combined='ability-copy:'+copy+':'+source;
  const check=checker(s,p,{op:'g35_Custom',name:'copyEntry',uid:'host',source,copy,entries:[{source:combined,effect:'entry'}]},0);
  s.decision={player:p,source:combined,uid:'host',type:'fight'};
  check();
  s.decision.source=copy;
  assert.throws(check);
  s.decision.source=combined;s.decision.uid='other';
  assert.throws(check);
 });
}

test('alternative audit isolates options and reports exceptions, lost cards and dead ends',()=>{
 const s={cards:[{uid:'A'},{uid:'B'}]};
 const actions=['normal','skip','missing','stuck','finish'].map(kind=>({kind,player:0}));
 const dummy={
  physicalCards:g=>g.cards,gameFinished:g=>g.done,
  getLegalActions:g=>g.done||g.stuck?[]:actions,
  step(g,x){
   if(x.kind==='skip')throw Error('skip failed');
   if(x.kind==='missing')g.cards.pop();
   if(x.kind==='stuck')g.stuck=true;
   if(x.kind==='finish')g.done=true;
  }
 };
 const result=auditAlternatives(dummy,s,actions[0]);
 assert.equal(result.attempted,4);
 assert.deepEqual(result.failures.map(x=>x.index),[1,2,3]);
 assert.deepEqual(auditAlternatives(dummy,s,actions[0],{start:4,end:5}),{attempted:1,failures:[]});
 assert.deepEqual(s,{cards:[{uid:'A'},{uid:'B'}]});
});
