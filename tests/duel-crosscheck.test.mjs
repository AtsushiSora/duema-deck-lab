import test from 'node:test';
import assert from 'node:assert/strict';
import {e,attack,act,setup,give} from './target-fixture.mjs';
import {board,add,restore,has} from './duelist-family-fixture.mjs';
import {pick} from './target10000-fixture.mjs';
for(const p of [0,1])for(const [kind,id] of [['change','dm23rp2-OR01'],['strike','dm29-037']]){
 for(const stage of ['declaration','resolution','unchanged'])test('Ninja '+kind+' checks the same hand visit after resume at '+stage+' seat '+p,()=>{
  let s=board(1-p);
  const donor=add(s,p,'battle','dm26rp1-S011'),x=add(s,p,'hand',id),a=add(s,1-p,'battle','dm01-s01');
  give(s,p,'mana',Array(8).fill('dm01-108'));
  x.zoneSerial=4;
  attack(s,a.uid);
  assert.equal(s.decision?.task?.op,'ninjaDeclare');
  if(stage==='declaration')x.zoneSerial+=2;
  pick(s,true);
  if(s.decision?.type==='effectOrder')act(s,'orderEffect',r=>r.uid===x.uid);
  if(stage!=='declaration')assert.equal(s.decision?.task?.op,'ninjaResolve');
  s=restore(s);
  if(stage==='resolution')s.players[p].hand.find(c=>c.uid===x.uid).zoneSerial+=2;
  if(s.decision?.task?.op==='ninjaResolve')pick(s,kind==='change'?donor.uid:'strike');
  assert.ok(has(s,p,stage==='unchanged'?'battle':'hand',x));
  assert.ok(has(s,p,stage==='unchanged'&&kind==='change'?'hand':'battle',donor));
 });
}
for(const p of [0,1])test('a continuous trigger lock leads only if the remaining hits still win, seat '+p,()=>{
 const s=setup();s.phase='attack';s.active=p;
 const [large,lock]=give(s,p,'battle',['dm05-s01','dmr07-022','dm01-097']);
 give(s,1-p,'battle',[]);give(s,1-p,'shields',['dm01-097','dm01-097','dm01-097']);
 const before=structuredClone(s);
 assert.equal(e.chooseAI(s).uid,lock.uid);assert.deepEqual(s,before);
 s.players[1-p].shields.reverse();s.players[1-p].deck.reverse();
 assert.equal(e.chooseAI(s).uid,lock.uid);
 s.players[p].battle.pop();
 assert.equal(e.chooseAI(s).uid,large.uid);
});
