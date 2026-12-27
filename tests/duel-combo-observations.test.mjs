import assert from 'node:assert/strict';
import test from 'node:test';
import {setup,attack,give,e} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {expectation} from '../tools/duel-observations.mjs';

const save=s=>decodeBattleData(encodeBattleData(s));
const physical=s=>e.physicalCards(s).map(x=>x.uid).sort();
const has=(cards,id)=>cards.some(x=>x.uid===id);
function step(s,kind,select=()=>true){
 const a=e.getLegalActions(s).find(x=>x.kind===kind&&select(x));
 assert.ok(a,'no legal '+kind);
 const verify=expectation(s,a,e);
 assert.ok(verify,'missing observation '+s.decision?.task?.op);
 e.step(s,a);
 assert.notEqual(verify(),false);
 return verify;
}
function pick(s,op,value){
 assert.equal(s.decision?.task?.op,op);
 return step(s,'extended',a=>s.decision.choices[a.choice].value===value);
}
function order(s,op){
 step(s,'orderEffect',a=>s.pendingEffects.find(x=>x.effectId===a.effectId)?.task?.op===op);
}
function field(p){
 const s=setup();s.turn=5;s.active=p;
 for(const who of [0,1])give(s,who,'deck',Array(15).fill('dm01-108'));
 return s;
}

for(const p of [0,1]){
 // https://dm.takaratomy.co.jp/rule/qa/48937/
 for(const invadeFirst of [true,false])test('QA48937 DMR and SSS Invasion, seat '+p+', invade first '+invadeFirst,()=>{
  const s=field(p),dog='dm26rp2-DM001';
  const [original]=give(s,p,'battle',[dog]);
  const [replacement,damd]=give(s,p,'hand',[dog,'dmbd10-002']);
  const before=physical(s);
  attack(s);
  pick(s,'revDeclare',true);
  pick(s,'g2_Declare',true);
  assert.equal(s.decision.type,'effectOrder');
  const resumed=save(s);
  for(const state of [s,resumed]){
   order(state,invadeFirst?'g2_Invade':'revResolve');
   pick(state,'g2_Invade',true);
   assert.equal(state.attack.attacker,damd.uid);
   if(invadeFirst){
    order(state,'revResolve');
    pick(state,'revResolve',damd.uid);
    assert.equal(state.attack.attacker,replacement.uid);
    assert.ok(has(state.players[p].hand,original.uid)&&has(state.players[p].hand,damd.uid));
    assert.ok(has(state.players[p].battle,replacement.uid));
   }else{
    // The same-name DMR blocked the exchange before the invasion.
    assert.ok(has(state.players[p].hand,replacement.uid));
    assert.ok(has(state.players[p].battle[0].under,original.uid));
   }
   assert.deepEqual(physical(state),before);
  }
  assert.deepEqual(save(resumed),save(s));
 });

 test('Jadenca waits for both choices across a save, seat '+p,()=>{
  const s=field(p),j='dm26rp4-S004';
  const [one,other]=give(s,p,'hand',['dm01-108','dm01-108',j]);
  const [two]=give(s,1-p,'hand',['dm01-108','dm01-108']);
  const before=physical(s);
  step(s,'play',a=>a.cardId===j&&!a.alternative);
  const op='g34_JadencaDiscards2731';
  const check=pick(s,op,one.uid);
  assert.ok(has(s.players[p].hand,one.uid));
  const resumed=save(s);
  s.decision.task.picks[0].uids[0]=other.uid;
  assert.throws(check,assert.AssertionError);
  pick(resumed,op,two.uid);
  assert.ok(has(resumed.players[p].grave,one.uid)&&has(resumed.players[1-p].grave,two.uid));
  assert.ok(has(resumed.players[p].hand,other.uid));
  assert.deepEqual(physical(resumed),before);
 });

 test('Momoking JO: evolution, end of attack, untap and draw, seat '+p,()=>{
  const s=field(p);
  const [base]=give(s,p,'battle',['dmrp20-km1']);
  const [top]=give(s,p,'hand',['promoy20-cp08']);
  const before=physical(s);
  attack(s);
  pick(s,'g50_JoEvolve',top.uid);
  for(let i=0;s.decision?.task?.op!=='g50_JoEnd';i++){
   assert.ok(i<32&&s.decision);
   e.step(s,e.chooseAI(s));
  }
  const restored=save(s),draw=restored.players[p].deck[0].uid;
  const check=pick(restored,'g50_JoEnd',true);
  const own=restored.players[p];
  assert.ok(has(own.hand,draw)&&has(own.grave,top.uid));
  assert.equal(own.battle[0].uid,base.uid);
  assert.deepEqual(physical(restored),before);
  own.battle[0].tapped=true;
  assert.throws(check,assert.AssertionError);
 });
}

for(const p of [0,1])test('Disaster Tune reserves cards until the third selection, seat '+p,()=>{
 const s=field(p);
 const [spell]=give(s,p,'hand',['dm26ex1-N025']);
 const [a,b,c,d]=s.players[p].deck.map(x=>x.uid);
 const before=physical(s);
 step(s,'play',x=>x.uid===spell.uid);
 const op='g34_LookPick';
 pick(s,op,b);
 const verify=pick(s,op,a);
 const restored=save(s);
 s.decision.task.g255Plans[0].to='mana';
 assert.throws(verify,assert.AssertionError);
 pick(restored,op,d);
 const after=restored.players[p];
 assert.ok(has(after.hand,b)&&has(after.mana,a)&&has(after.grave,d));
 assert.equal(after.deck.at(-1).uid,c);
 assert.deepEqual(physical(restored),before);
});

test('G-Zero still requires a matching summon log and play count',()=>{
 const s=field(0);
 give(s,0,'grave',Array(6).fill('dm01-108'));
 const [x]=give(s,0,'hand',['dmd09-001']);
 const verify=step(s,'play',a=>a.uid===x.uid&&a.freeSummon==='G・ゼロ');
 assert.ok(has(s.players[0].battle,x.uid));
 s.log.find(y=>y.type==='gaiaSummon').cardId='dm01-108';
 assert.throws(verify,assert.AssertionError);
});

for(const count of [3,10])test('Revolution Change into Hatter with '+count+' mana',()=>{
 const s=field(0);
 const [attacker]=give(s,0,'battle',['dm25rp3-S03']);
 const [incoming]=give(s,0,'hand',['dm23rp3-OR1']);
 give(s,0,'mana',Array(count).fill('dm01-090'));
 give(s,1,'battle',['dm24ex1-019']);
 const before=physical(s);
 attack(s);
 pick(s,'revDeclare',true);
 const verify=pick(s,'revResolve',attacker.uid);
 assert.ok(has(s.players[0].hand,attacker.uid));
 assert.ok(has(s.players[0][count===3?'grave':'battle'],incoming.uid));
 assert.deepEqual(physical(s),before);
 if(count===3){
  s.log.pop();
  assert.throws(verify,assert.AssertionError);
 }
});

test('Replacement during Revolution Change cancels the exchange without discarding either card',()=>{
 const s=field(1);
 const [host]=give(s,1,'battle',['dm26rp4-006','dm26rp4-DM1']);
 const [incoming,other]=give(s,1,'hand',['dm23rp3-OR1','dm23rp2-005']);
 const before=physical(s);
 attack(s);
 pick(s,'revDeclare',true);
 if(s.decision.type==='effectOrder')order(s,'revResolve');
 pick(s,'revResolve',host.uid);
 step(s,'replaceJashin');
 step(s,'leaveHand',a=>a.uid===incoming.uid);
 const restored=save(s);
 const verify=step(restored,'leaveHand',a=>a.uid===other.uid);
 const own=restored.players[1];
 assert.ok(has(own.battle,host.uid));
 assert.ok(has(own.hand,incoming.uid)&&has(own.hand,other.uid));
 assert.deepEqual(physical(restored),before);
 own.grave.push(own.hand.pop());
 assert.throws(verify,assert.AssertionError);
});

test('Hatter removes only the Star evolution and JO continues the attack',()=>{
 const s=field(0);
 const [jo]=give(s,0,'battle',['dmrp20-km1']);
 const [top]=give(s,0,'hand',['dmrp18-km1']);
 give(s,0,'mana',Array(5).fill('dm01-097'));
 give(s,1,'battle',['dm24ex1-019']);
 const before=physical(s);
 attack(s);
 const verify=pick(s,'g50_JoEvolve',top.uid);
 assert.equal(s.attack.attacker,jo.uid);
 assert.ok(has(s.players[0].grave,top.uid));
 assert.deepEqual(physical(s),before);
 s.attack.attacker=top.uid;
 assert.throws(verify,assert.AssertionError);
});

test('Adamski replaces the double break with four specific deck cards',()=>{
 const s=field(0);
 give(s,0,'battle',['dmr19-s03']);
 const enemy=s.players[1],top=enemy.deck.slice(0,4).map(x=>x.uid);
 const before=physical(s);
 attack(s);
 if(s.decision?.type==='block')step(s,'noBlock');
 const verify=step(s,'breakShields',a=>a.shields.length===2);
 assert.equal(enemy.shields.length,5);
 for(const uid of top)assert.ok(has(enemy.grave,uid));
 assert.deepEqual(physical(s),before);
 enemy.deck.unshift(enemy.grave.pop());
 assert.throws(verify,assert.AssertionError);
});

test('Hatter remembers the actual Star evolution while another invasion waits',()=>{
 const s=field(0);
 const [jo]=give(s,0,'battle',['dmrp20-km1']);
 const [top]=give(s,0,'hand',['dmrp18-km1','dmrp19-s05']);
 give(s,0,'mana',Array(5).fill('dm01-097'));
 give(s,1,'battle',['dm24ex1-019']);
 attack(s);
 pick(s,'g23_Declare',true);
 order(s,'g50_JoEvolve');
 const verify=pick(s,'g50_JoEvolve',top.uid);
 assert.equal(s.decision.task.op,'g23_Invade');
 const effect=s.pendingEffects.find(x=>x.task?.op==='g49_HatterDestroy');
 assert.equal(effect.task.target,top.uid);
 effect.task.target=jo.uid;
 assert.throws(verify,assert.AssertionError);
});
