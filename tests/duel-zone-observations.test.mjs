import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,attack,act} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {expectation} from '../tools/duel-observations.mjs';

const restore=s=>decodeBattleData(encodeBattleData(s));
const basic='dm01-108',surfer='dm05-024',savvaak='dmrp18-002';
const invader='dm22ex2-S07',base='dmex18-s13';
function field(){
 const s=setup();s.active=0;s.turn=4;
 for(const p of [0,1])give(s,p,'deck',Array(15).fill(basic));
 return s;
}
function observed(s,kind,match=()=>true){
 const a=e.getLegalActions(s).find(x=>x.kind===kind&&match(x));
 assert.ok(a,'no legal '+kind);
 const verify=expectation(s,a,e);
 assert.ok(verify,'missing check for '+kind);
 e.step(s,a);
 assert.notEqual(verify(),false);
 return verify;
}
const choose=(s,v)=>observed(s,'extended',a=>s.decision.choices[a.choice].value===v);
const identities=s=>e.physicalCards(s).map(x=>x.uid).sort();

for(const first of ['orderGS','orderTrigger'])test('double break, G-Strike and Surfer across restore: '+first,()=>{
 const s=field();
 const [,target]=give(s,0,'battle',['dmrp21-012','dm01-097',basic]);
 const shields=give(s,1,'shields',[savvaak,surfer,basic,basic,basic]);
 const all=identities(s),selected=shields.slice(0,2).map(x=>x.uid);
 attack(s);act(s,'noBlock');
 observed(s,'breakShields',a=>selected.every(id=>a.shields.includes(id)));
 observed(s,'useTrigger');
 choose(s,true);
 assert.equal(s.decision.type,'triggerOrder');
 const resumed=restore(s);
 for(const state of [s,resumed]){
  observed(state,first);
  if(first==='orderTrigger'&&state.decision?.type==='triggerOrder')observed(state,'orderGS');
  assert.equal(state.decision.task.op,'gsTarget');
  const verify=choose(state,target.uid);
  assert.equal(state.players[0].battle.find(c=>c.uid===target.uid).tapped,false);
  const lock=state.extLimits.find(l=>l.reason==='gStrike');
  assert.equal(lock.uid,target.uid);
  lock.uid='other';
  assert.throws(verify,assert.AssertionError);
  lock.uid=target.uid;
  if(state.decision?.type==='triggerOrder')observed(state,'orderTrigger');
  assert.equal(state.decision.type,'entryOrder');
  assert.equal(state.triggers.entries.filter(q=>q.source===savvaak).length,1);
  assert.ok(state.players[1].battle.some(c=>c.cardId===surfer));
  assert.deepEqual(identities(state),all);
 }
 assert.deepEqual(restore(s),restore(resumed));
});

for(const origin of ['hand','grave'])test('invasion, evolution stack and seal after restore from '+origin,()=>{
 const s=field();
 const [attacker]=give(s,0,'battle',[base]);
 const [top]=give(s,0,origin,[invader]);
 give(s,1,'battle',[basic]);
 const all=identities(s);
 attack(s);
 choose(s,true);
 assert.equal(s.decision.task.op,'g23_Invade');
 const resumed=restore(s);
 for(const state of [s,resumed]){
  const verify=choose(state,true);
  assert.equal(state.attack.attacker,top.uid);
  assert.equal(state.players[1].seals.length,1);
  assert.deepEqual(identities(state),all);
  const stack=state.players[0].battle.find(x=>x.uid===top.uid);
  const [layer]=stack.under;
  assert.equal(layer.uid,attacker.uid);
  stack.under=[];
  assert.throws(verify,assert.AssertionError);
  stack.under=[layer];
 }
 assert.deepEqual(restore(s),restore(resumed));
});

test('manual payment is pending, not a verified summon',()=>{
 const s=field();
 give(s,0,'hand',[basic]);
 const a=e.getLegalActions(s).find(a=>a.kind==='play');
 const verify=expectation(s,a,e);
 e.step(s,a,{manualMana:true});
 assert.equal(s.decision.type,'manaPayment');
 assert.equal(verify(),false);
});

test('play checks the actual instance even with identical cards',()=>{
 const s=field();
 const [first,second]=give(s,0,'hand',[basic,basic]);
 const verify=observed(s,'play',a=>a.uid===second.uid);
 assert.equal(s.players[0].hand[0].uid,first.uid);
 s.players[0].hand.push(second);
 assert.throws(verify,assert.AssertionError);
});

for(const replacements of [0,1,2])test('COMPLEX attack with '+replacements+' opposing entry replacements',()=>{
 const s=field();
 const [host]=give(s,0,'battle',['dm23rp4-S02']);
 host.under=give(s,0,'hand',Array(8).fill(basic));
 s.players[0].hand=[];
 host.entered=-1;
 const layer=host.under[2].uid;
 give(s,1,'battle',['dmrp17-025','dmex16-012'].slice(0,replacements));
 const all=identities(s);
 attack(s);
 const verify=choose(s,layer);
 assert.equal(host.under.length,7);
 if(replacements===2){
  assert.equal(s.decision.task.op,'g22Replace');
  assert.equal(s.decision.player,1);
  const pending=s.g22Entries[0];
  assert.equal(pending.inst.uid,layer);
  pending.inst.uid='other';
  assert.throws(verify,assert.AssertionError);
  pending.inst.uid=layer;
  const i=pending.choices.findIndex(x=>x.to==='mana');
  assert.ok(i>=0);
  const resumed=restore(s);
  choose(s,i);
  choose(resumed,i);
  assert.deepEqual(restore(s),restore(resumed));
 }
 const destination=replacements?'mana':'battle';
 assert.ok(s.players[0][destination].some(x=>x.uid===layer));
 assert.deepEqual(identities(s),all);
});

test('G-NEO keeps its host and moves both underlying cards to mana, not grave',()=>{
 const s=field();
 const [host]=give(s,1,'battle',['dm25rp4-S07']);
 const layers=give(s,1,'hand',[basic,'dm25rp4-016']);
 s.players[1].hand=[];
 host.under=layers.slice();
 const allBefore=layers.map(x=>x.uid);
 give(s,0,'hand',['dmrp21-074']);
 observed(s,'play');
 assert.equal(s.decision.task.op,'g34_Target');
 const verify=observed(s,'extended',a=>s.decision.choices[a.choice].value?.uid===host.uid);
 assert.ok(s.players[1].battle.includes(host));
 for(const uid of allBefore)assert.ok(s.players[1].mana.some(x=>x.uid===uid));
 const wrong=s.players[1].mana.find(x=>x.uid===allBefore[0]);
 s.players[1].mana.splice(s.players[1].mana.indexOf(wrong),1);
 s.players[1].grave.push(wrong);
 assert.throws(verify,assert.AssertionError);
});

test('Abyss deployment from grave with immediate unpaid-entry bounce',()=>{
 const s=field();
 give(s,1,'battle',['dm26rp4-032']);
 const [subject]=give(s,0,'grave',['dm25rp1-018']);
 give(s,0,'hand',['dm22rp1-017']);
 const all=identities(s);
 observed(s,'play');
 assert.equal(s.decision.task.op,'g34_Select');
 const verify=observed(s,'extended',a=>s.decision.choices[a.choice].value?.uid===subject.uid);
 assert.ok(s.players[0].hand.some(x=>x.uid===subject.uid));
 assert.deepEqual(identities(s),all);
 s.players[0].grave.push(s.players[0].hand.pop());
 assert.throws(verify,assert.AssertionError);
});

test('Patfall protection prevents Silent Siren from removing the same creature',()=>{
 const s=field(),card='dm23rp3-046';
 const [victim]=give(s,1,'battle',[basic]);
 give(s,0,'hand',[card,card]);
 observed(s,'play',a=>a.face===0);
 act(s,'extended',a=>s.decision.choices[a.choice].value?.uid===victim.uid);
 observed(s,'play',a=>a.face===1);
 const verify=observed(s,'extended',a=>s.decision.choices[a.choice].value?.uid===victim.uid);
 assert.ok(s.players[1].battle.includes(victim));
 victim.incarnation++;
 assert.throws(verify,assert.AssertionError);
});

test('Caddy Beetle replaces destruction with mana',()=>{
 const s=field();
 const [victim]=give(s,1,'battle',['dm22rp1-049']);
 give(s,0,'hand',['dmbd16-009']);
 observed(s,'play',a=>a.face===1);
 const verify=observed(s,'effect',a=>a.targets?.[0]?.uid===victim.uid);
 assert.ok(s.players[1].mana.some(x=>x.uid===victim.uid));
 s.players[1].grave.push(s.players[1].mana.pop());
 assert.throws(verify,assert.AssertionError);
});

test('Magic Abyss Mekraid uses the chosen top card as the evolution host',()=>{
 const s=field();
 const [base]=give(s,0,'battle',['dm25rp1-S10']);
 give(s,0,'hand',['dm26rp4-013']);
 const [top]=give(s,0,'deck',['dm25rp1-OR1',basic,basic,basic,basic]);
 observed(s,'play',a=>a.face===1);
 act(s,'extended',a=>a.cardId===top.cardId);
 assert.equal(s.decision.task.op,'g34_Put');
 observed(s,'extended',a=>s.decision.choices[a.choice].value===base.uid);
 assert.ok(s.players[0].battle.some(x=>x.uid===top.uid&&x.under.some(y=>y.uid===base.uid)));
});
