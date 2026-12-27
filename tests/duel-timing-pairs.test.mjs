import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,act,attack,cast,e} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
const restore=s=>decodeBattleData(encodeBattleData(s));
const ids=s=>e.physicalCards(s).map(x=>x.uid).sort();

for(const p of [0,1]){
 // https://dm.takaratomy.co.jp/rule/qa/39356/
 for(const op of ['revResolve','g23_Invade','g34_Sequence'])test('attack declarations resolve separately '+[p,op],()=>{
  const s=setup();s.active=p;s.turn=5;
  const [base]=give(s,p,'battle',['dmr17-s08']);
  const [change,invade]=give(s,p,'hand',['dmr21-l02','dmr17-l02']);
  const initial=ids(s);
  attack(s);
  for(const declare of ['revDeclare','g23_Declare']){
   assert.equal(s.decision.task.op,declare);
   act(s,'extended',a=>s.decision.choices[a.choice].value===true);
  }
  assert.equal(s.decision.type,'effectOrder');
  assert.deepEqual(s.pendingEffects.map(x=>x.task.op).sort(),['g23_Invade','g34_Sequence','revResolve']);
  const id=s.pendingEffects.find(x=>x.task.op===op).effectId;
  for(const state of [s,restore(s)]){
   act(state,'orderEffect',a=>a.effectId===id);
   const own=state.players[p];
   assert.equal(state.attack.attacker,base.uid);
   assert.deepEqual(own.hand.map(x=>x.uid),[change.uid,invade.uid]);
   if(op!=='g34_Sequence'){
    assert.equal(state.decision.task.op,op);
    act(state,'extended',a=>state.decision.choices[a.choice].value===(op==='revResolve'?base.uid:true));
    const swap=op==='revResolve';
    assert.equal(state.attack.attacker,swap?change.uid:invade.uid);
    assert.ok(own.hand.some(x=>x.uid===(swap?invade:change).uid));
    assert.ok((swap?own.hand:own.battle[0].under).some(x=>x.uid===base.uid));
   }else assert.equal(state.decision.task.op,'g34_ManaColorsLock1054');
   assert.deepEqual(ids(state),initial);
  }
 });
 // https://dm.takaratomy.co.jp/rule/qa/49860/
 for(const linked of [true,false])test('Escape never spends one shield twice '+[p,linked],()=>{
  const s=setup();s.active=p;s.turn=5;
  const [escape]=give(s,p,'battle',['dm25rp4-012']);
  cast(s,'dm26ex4-037');
  const life=s.players[p].battle[1],shield=life.exLifeShieldUid;
  assert.ok(shield);
  for(const target of [escape,life])act(s,'extended',a=>a.cardId===target.cardId);
  const initial=ids(s);
  for(const state of [s,restore(s)]){
   const own=state.players[p];
   const cost=linked?shield:own.shields.find(x=>x.uid!==shield).uid;
   act(state,'replaceEscape',a=>a.shield===cost);
   assert.ok(own.hand.some(x=>x.uid===cost));
   assert.ok(own.battle.some(x=>x.uid===escape.uid));
   assert.ok(own.grave.some(x=>x.uid===(linked?life.uid:shield)));
   assert.equal(own.battle.some(x=>x.uid===life.uid),!linked);
   assert.deepEqual(ids(state),initial);
  }
 });
}
