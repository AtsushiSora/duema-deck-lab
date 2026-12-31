import test from 'node:test';
import assert from 'node:assert/strict';
import {board,add,act,restore,physical,has} from './duelist-family-fixture.mjs';
import {finish} from './target10000-fixture.mjs';

for(const p of [0,1])for(const protect of [true,false]){
 test('block status follows a reconstructed blocker until combat ends '+[p,protect],()=>{
  const q=1-p;
  let s=board(q);
  const base=add(s,q,'battle',protect?'dmrp22-029':'dm01-075',{entered:1});
  const top=add(s,q,'hand','dmrp17-058');
  const attacker=add(s,p,'battle','promoy3-028',{entered:1});
  const second=add(s,p,'battle','promoy3-028',{entered:1});
  const shields=s.players[q].shields.length,ids=physical(s);
  act(s,'play',a=>a.uid===top.uid);
  act(s,'evolve',a=>a.baseUid===base.uid);
  s.active=p;s.turn++;
  act(s,'toAttack');
  act(s,'attack',a=>a.uid===attacker.uid&&a.target==='player');
  s=restore(s);
  act(s,'block',a=>a.uid===top.uid);
  finish(s);
  assert.ok(has(s,q,'grave',top));
  assert.ok(has(s,p,'battle',attacker));
  assert.equal(has(s,q,'battle',base),protect);
  assert.equal(s.players[q].shields.length,shields);
  assert.deepEqual(physical(s),ids);
  if(protect){
   assert.ok(!s.attackLifecycle);
   assert.ok(s.players[q].battle.find(x=>x.uid===base.uid).tapped);
   act(s,'attack',a=>a.uid===second.uid&&a.target===base.uid);
   finish(s);
   assert.ok(has(s,q,'grave',base));
   assert.deepEqual(physical(s),ids);
  }
 });
}
