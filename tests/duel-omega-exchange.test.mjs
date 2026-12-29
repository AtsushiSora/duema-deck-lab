import test from 'node:test';
import assert from 'node:assert/strict';
import {attack} from './target-fixture.mjs';
import {pick} from './target10000-fixture.mjs';
import {board,add,act,has,restore} from './duelist-family-fixture.mjs';

for(const p of [0,1]){
 for(const [outgoing,incoming] of [['dm26rp2-S001','dm26rp2-S001'],['dmr06-s02','dm23rp3-001']]){
  for(const blocked of [false,true])test('701.26b Ω returns to hand, check incoming replacement separately '+outgoing+' p'+p+' blocked='+blocked,()=>{
   let s=board(p);
   const x=add(s,p,'battle',outgoing),y=add(s,p,'hand',incoming);
   if(blocked)add(s,1-p,'battle','dmrp18-083');
   attack(s,x.uid);
   pick(s,true);
   if(s.decision?.type==='effectOrder')act(s,'orderEffect',a=>a.uid===y.uid);
   assert.equal(s.decision.task.op,'revResolve');
   s=restore(s);
   pick(s,x.uid);
   const continuing=blocked?x:y;
   assert.ok(has(s,p,'battle',continuing));
   assert.ok(has(s,p,'hand',blocked?y:x));
   assert.ok(s.players[p].battle.find(z=>z.uid===continuing.uid).tapped);
   if(s.attack)assert.equal(s.attack.attacker,continuing.uid);
  });
 }
}
