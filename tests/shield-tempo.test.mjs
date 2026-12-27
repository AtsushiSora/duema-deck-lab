import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e,drain} from './strongest-cpu-fixture.mjs';
import {arrangeStrongestCPU,analyzeStrongestTarget} from '../dist/strongest-cpu.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
const chakra='dm26rp1-S002',red='dm25rp3-DM1',redirect='dm22ex1-086',pp='dm25rp3-006';
const water='dm01-083',dark='dm01-090',light='dm01-075',vt='dm23ex1-003',guard='dm24ex1-028';
function use(s,id){
 const a=e.getLegalActions(s).find(x=>x.kind==='play'&&x.cardId===id);
 assert.ok(a,id);
 e.step(s,a);
 drain(s);
 return a;
}
for(const p of [0,1]) {
 for(const redirectOwner of [null,p,1-p])test('shield placement and tap under deck replacement, seat '+p+' owner '+redirectOwner,()=>{
  const s=setup();s.active=p;
  for(const i of [0,1])give(s,i,'battle',[...(i!==p?[water]:[]),...(i===redirectOwner?[redirect]:[])]);
  give(s,p,'mana',[light,water,dark]);
  give(s,p,'hand',[chakra]);
  give(s,p,'deck',[water,dark,light]);
  const top=s.players[p].deck[0].uid,prior=s.players[p].shields.length;
  use(s,chakra);
  const placed=redirectOwner===null;
  assert.equal(s.players[p].shields.length,prior+Number(placed));
  assert.ok(s.players[p][placed?'shields':'grave'].some(x=>x.uid===top));
  assert.equal(s.players[1-p].battle[0].tapped,placed);
  assert.equal(e.physicalCards(s).filter(x=>x.uid===top).length,1);
 });
 for(const sources of [4,7,8])test('PP compares printed cost, not the discounted summon cost, seat '+p+' mana '+sources,()=>{
  const s=setup();s.active=p;
  give(s,p,'mana',Array(sources).fill(water));
  give(s,p,'hand',[vt]);
  give(s,1-p,'battle',[pp,light,dark,water]);
  const uid=s.players[p].hand[0].uid;
  assert.equal(use(s,vt).cost,4);
  assert.ok(s.players[p][sources<8?'mana':'battle'].some(x=>x.uid===uid));
  assert.equal(s.players[1-p].battle.length,sources<8?4:0);
  assert.equal(e.physicalCards(s).filter(x=>x.uid===uid).length,1);
 });
}
test('counter plan uses printed abilities, not deck labels, and preserves all private zones',()=>{
 const cards=[chakra,red,pp,water,light,dark,'dm01-097','dm01-100','dm01-108','dm22ex1-037'].map(id=>({id,count:4}));
 const profile=analyzeStrongestTarget({name:'test',cards});
 assert.equal(profile.counts.shieldTap,4);
 assert.equal(profile.counts.attackLockBypass,4);
 const s=setup();s.active=1;
 give(s,1,'hand',[water,dark,light,vt,guard]);
 give(s,1,'deck',[water,dark,redirect,water,dark,light,guard,vt,light,dark]);
 const baseline=structuredClone(s);
 const before=structuredClone(s.players[0]);
 const ids=e.physicalCards(s).map(x=>x.uid).sort();
 arrangeStrongestCPU(s,profile);
 assert.equal(s.cpuShieldDenial,true);
 assert.ok(s.players[1].hand.some(x=>x.cardId===redirect));
 const payment=s.players[1].hand.filter(x=>x.cardId!==redirect);
 assert.ok(e.manaPayment(payment,e.card(redirect)),'anti-shield answer must be payable');
 assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);
 assert.deepEqual(s.players[0],before);
 assert.deepEqual(s.players[1].shields,baseline.players[1].shields);
 assert.equal(decodeBattleData(encodeBattleData(s)).cpuShieldDenial,true);
 for(const mode of [null,{...profile,counts:{...profile.counts,grave:12}},analyzeStrongestTarget({name:'レッドゾーン',cards:cards.slice(1)})]){
  const other=structuredClone(baseline);
  arrangeStrongestCPU(other,mode);
  assert.ok(!other.cpuShieldDenial);
 }
});

for(const p of [0,1])for(const [mana,mode] of [[3,'unavailable'],[4,'skip'],[4,'base'],[4,'evolve']]){
 const evolve=mode==='evolve';
 test('Red Zone DDD after save and restore, seat '+p+' mana '+mana+' '+mode,()=>{
  const s=setup();s.active=p;s.phase='attack';
  give(s,p,'battle',['dm01-097']);
  give(s,1-p,'battle',['dm01-100','dm01-100','dm01-097']);
  give(s,p,'hand',[red]);
  give(s,p,'mana',['dm01-097',dark,'dm01-108','dm01-108'].slice(0,mana));
  const prior=s.players[p].battle[0].uid,uid=s.players[p].hand[0].uid;
  const step=(state,kind,where=()=>true)=>{
   const a=e.getLegalActions(state).find(x=>x.kind===kind&&where(x));
   assert.ok(a,kind);
   e.step(state,a);
  };
  step(s,'attack',x=>x.target==='player');
  step(s,'declareDDD');
  const restored=decodeBattleData(encodeBattleData(s));
  assert.deepEqual(e.getLegalActions(restored),e.getLegalActions(s));
  for(const state of [s,restored]){
   const own=state.players[p],other=state.players[1-p];
   if(mana===3||mode==='skip'){
    if(mana===3)assert.ok(!e.getLegalActions(state).some(x=>x.kind==='summonDDD'));
    step(state,'skipDDDSummon');
    drain(state);
    assert.equal(own.hand[0].uid,uid);
    assert.ok(own.mana.every(x=>!x.tapped));
    assert.equal(other.shields.length,4);
    continue;
   }
   step(state,'summonDDD',x=>!!x.baseUid===evolve&&x.cost===4);
   assert.equal(state.attack.attacker,evolve?uid:prior);
   drain(state);
   assert.ok(own.mana.every(x=>x.tapped));
   assert.equal(own.battle.find(x=>x.uid===uid).tapped,false);
   assert.equal(other.grave.filter(x=>x.cardId==='dm01-100').length,2);
   assert.equal(other.shields.length,evolve?2:4);
  }
  assert.deepEqual(encodeBattleData(s),encodeBattleData(restored));
 });
}

test('expert keeps and plays a payable counter even if hidden cards change',()=>{
 const s=setup();s.active=1;s.phase='charge';
 s.strongestCPU={expert:true};s.cpuShieldDenial=true;
 give(s,1,'mana',[dark,water]);
 give(s,0,'battle',[chakra]);
 give(s,0,'hand',[red,guard]);
 give(s,1,'hand',[redirect,dark,water]);
 const alt=structuredClone(s);
 alt.players[0].hand[0].cardId=light;
 alt.players[0].shields[0].cardId=vt;
 alt.players[0].deck.reverse();
 const charge=e.chooseAI(s);
 assert.deepEqual(e.chooseAI(alt),charge);
 assert.equal(charge.kind,'charge');
 assert.notEqual(charge.cardId,redirect);
 for(const state of [s,alt]){
  e.step(state,charge);
  const play=e.chooseAI(state);
  assert.equal(play.kind,'play');
  assert.equal(play.cardId,redirect);
 }
});

test('expert reserves a playable bounce blocker for a second line against lock bypass',()=>{
 const cards=[chakra,red,pp,water,light,dark,'dm01-097','dm01-100','dm01-108','dm22ex1-037'].map(id=>({id,count:4}));
 const profile=analyzeStrongestTarget({name:'blind',cards});
 const s=setup();s.active=1;
 give(s,1,'hand',[water,dark,light,vt,redirect]);
 give(s,1,'deck',[water,dark,guard,water,light,dark,vt,'dm25rp2-002']);
 const original=structuredClone(s.players[0]),ids=e.physicalCards(s).map(x=>x.uid).sort();
 arrangeStrongestCPU(s,profile);
 const hand=s.players[1].hand;
 assert.ok(hand.some(x=>x.cardId===redirect));
 assert.ok(hand.some(x=>x.cardId===guard)||s.players[1].deck[0].cardId===guard);
 assert.ok(e.manaPayment(hand.filter(x=>![guard,redirect].includes(x.cardId)),e.card(guard)));
 assert.deepEqual(s.players[0],original);
 assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);
});
