import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,cast,give,drain,e} from './target-fixture.mjs';

const cases=['dmrp12-037','dmrp09-002','dmrp10-003','dmrp11-027'];
for(const p of [0,1])for(const id of cases)for(const mode of ['original','advance-empty','advance-one']){
 test([id,p,mode].join(' '),()=>{
  const s=setup(),own=s.players[p];
  s.active=p;
  if(mode!=='original'){
   s.format='advance';
   give(s,p,'gr',mode==='advance-one'?['dmsd08-016']:[]);
  }
  give(s,p,'battle',['dm01-076','dm01-076']);
  give(s,1-p,'battle',Array(5).fill('dm01-108'));
  cast(s,id);
  drain(s);
  assert.equal(s.winner,null);
  assert.equal(s.decision,null);
  assert.ok(e.getLegalActions(s).some(a=>a.kind==='toAttack'));
  if(mode==='original')assert.equal(own.gr,undefined);
  else assert.deepEqual(own.gr,[]);
  assert.equal(own.battle.filter(x=>x.cardId==='dmsd08-016').length,Number(mode==='advance-one'));
 });
}
for(const p of [0,1])test('Bobobo is the last GR card '+p,()=>{
 const s=setup();s.format='advance';s.active=p;
 const [last]=give(s,p,'gr',['dmrp12-064']);
 cast(s,'dmsd11-018');
 drain(s);
 assert.ok(s.players[p].battle.includes(last));
 assert.deepEqual(s.players[p].gr,[]);
 assert.equal(s.decision,null);
});
