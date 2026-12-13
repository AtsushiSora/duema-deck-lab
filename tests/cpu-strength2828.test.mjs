import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
const WATER='dm01-083',LARGE='dm01-004',GUARD='dm01-076';
function position(p=0,mana=8){
 const s=setup();s.active=p;s.phase='main';s.turn=6;
 for(const who of [0,1]){give(s,who,'hand',[]);give(s,who,'battle',[]);give(s,who,'mana',[]);}
 give(s,p,'mana',Array(mana).fill(WATER));give(s,p,'hand',[LARGE]);give(s,p,'battle',[WATER]);give(s,1-p,'shields',[]);return s;
}
for(const p of [0,1])for(const mana of [8,12])test('CPU advances to a ready direct finish instead of another large summon seat'+p+' mana'+mana,()=>{
 let s=position(p,mana);const before=structuredClone(s),ids=e.physicalCards(s).map(x=>x.uid).sort(),a=e.chooseAI(s);
 assert.equal(a.kind,'toAttack');assert.deepEqual(s,before);s=JSON.parse(JSON.stringify(s));assert.deepEqual(e.chooseAI(s),a);e.step(s,a);
 const attack=e.chooseAI(s);assert.equal(attack.kind,'attack');assert.equal(attack.target,'player');e.step(s,attack);
 for(let n=0;!e.gameFinished(s);n++){assert.ok(n<12);const actions=e.getLegalActions(s);assert.equal(actions.length,1);e.step(s,actions[0]);}
 assert.equal(s.winner,p);assert.equal(s.players[p].hand[0].cardId,LARGE);assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);
});
for(const p of [0,1])for(const reason of ['tapped','fresh','blocker','attack-lock','loss-protection'])test('CPU does not invent an immediate direct finish through '+reason+' seat'+p,()=>{
 const s=position(p),x=s.players[p].battle[0];
 if(reason==='tapped')x.tapped=true;
 if(reason==='fresh')x.entered=s.turn;
 if(reason==='blocker')give(s,1-p,'battle',[GUARD]);
 if(reason==='attack-lock')s.extLimits=[{kind:'attack',player:p,uid:x.uid,incarnation:0,expires:'end',who:p}];
 if(reason==='loss-protection')s.g12NoLose=[{p:1-p,turn:s.turn}];
 const before=structuredClone(s),plan=e.analyzeAI(s);assert.equal(plan.action.kind,'play');assert.equal(plan.action.cardId,LARGE);assert.deepEqual(s,before);
});
test('main finish priority ignores hidden identities and does not consume live RNG',()=>{
 const s=position(),expected=e.chooseAI(s),t=structuredClone(s);t.seed=99;t.rng=3;give(t,1,'hand',[LARGE,GUARD]);t.players[1].knownDeck=[{id:LARGE,count:40}];
 for(const own of t.players){own.deck.reverse();own.deck.forEach(x=>x.cardId=GUARD);own.shields.forEach(x=>x.cardId=LARGE);}
 const before=structuredClone(t);let calls=0;e.setRandomSource(()=>{calls++;return .9;});
 try{assert.deepEqual(e.chooseAI(t),expected);assert.equal(calls,0);assert.deepEqual(t,before);}finally{e.setRandomSource(null);}
});
test('direct finish preflight retains deterministic bounds for oversized hands and boards',()=>{
 for(const variant of ['hand','own-battle','opponent-battle']){
  const s=position();
  if(variant==='hand')give(s,0,'hand',Array(13).fill(LARGE));
  else give(s,variant==='own-battle'?0:1,'battle',Array(13).fill(WATER));
  const before=structuredClone(s),plan=e.analyzeAI(s);assert.equal(plan.nodes,0,variant);assert.ok(e.getLegalActions(s).some(a=>JSON.stringify(a)===JSON.stringify(plan.action)));assert.deepEqual(s,before);
 }
});
