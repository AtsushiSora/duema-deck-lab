import test from 'node:test';import assert from 'node:assert/strict';
import{e,give,ids,legends,legend,route}from './legend-route-fixture2830.mjs';
import{legendPlanBonus}from '../dist/legend-strategy.js';
const physical=s=>e.physicalCards(s).map(x=>x.uid).sort();
function choose(s){const before=structuredClone(s),r=e.analyzeAI(s);assert.ok(r.nodes<=80);assert.equal(r.fallbacks,0);assert.ok(e.getLegalActions(s).some(a=>JSON.stringify(a)===JSON.stringify(r.action)));assert.deepEqual(s,before);assert.deepEqual(e.analyzeAI(JSON.parse(JSON.stringify(s))),r);return r.action;}
function resolve(s){for(let n=0;s.decision&&!e.gameFinished(s);n++){assert.ok(n<100);e.step(s,choose(s));}}
for(const p of [0,1])for(const id of ['lucifer','tenchi','izumo','zero'])test('legend route retains or plays its actual combo '+id+' seat'+p,()=>{
 const s=route(id,p),before=physical(s),a=choose(s);assert.equal(a.kind,['lucifer','tenchi'].includes(id)?'charge':'play');
 if(id==='lucifer'){assert.equal(a.cardId,ids.light);e.step(s,a);assert.ok(s.players[p].hand.some(x=>x.cardId===ids.sign));}
 if(id==='tenchi'){assert.equal(a.cardId,ids.pegasus);e.step(s,a);assert.ok(s.players[p].hand.some(x=>x.cardId===ids.shinbo));assert.ok(s.players[p].hand.some(x=>x.cardId===ids.kenji));}
 if(id==='izumo'){assert.equal(a.cardId,ids.metal);e.step(s,a);resolve(s);assert.ok(s.players[p].battle.some(x=>x.cardId===ids.heavy&&x.godLinks?.some(y=>y.cardId===ids.metal)));}
 if(id==='zero'){assert.equal(a.cardId,ids.device);e.step(s,a);resolve(s);const x=s.players[p].battle.find(x=>x.cardId===ids.desu);assert.equal(x?.under?.length,4);assert.ok(e.effectiveCard(x,s).madoDeSuzaku);}
 assert.deepEqual(physical(s),before);
});
for(const p of [0,1])test('Lucifer charges its fifth mana and resolves Dragon Sign into Love seat'+p,()=>{const s=route('lucifer',p);give(s,p,'mana',Array(4).fill(ids.light));const before=physical(s);e.step(s,choose(s));assert.equal(choose(s).cardId,ids.sign);e.step(s,choose(s));resolve(s);assert.ok(s.players[p].battle.some(x=>x.cardId===ids.love));assert.deepEqual(physical(s),before);});
for(const p of [0,1])test('Tenchi deploys a legal base then actually evolves through Shinbo seat'+p,()=>{
 const s=route('tenchi',p),before=physical(s);e.step(s,choose(s));assert.equal(choose(s).cardId,ids.toko);e.step(s,choose(s));resolve(s);
 // The next turn has four untapped mana and its retained ordinary evolution.
 const attack=e.getLegalActions(s).find(a=>a.kind==='toAttack');e.step(s,attack);resolve(s);e.step(s,e.getLegalActions(s).find(a=>a.kind==='endTurn'));resolve(s);
 // Empty opposing field/hand: pass the opponent's actual turn using legal actions.
 for(let n=0;s.active!==p&&!e.gameFinished(s);n++){assert.ok(n<30);const legal=e.getLegalActions(s),a=legal.find(a=>['skipCharge','toAttack','endTurn'].includes(a.kind))||choose(s);e.step(s,a);resolve(s);}
 if(s.phase==='charge'){e.step(s,e.getLegalActions(s).find(a=>a.kind==='skipCharge'));resolve(s);}
 let evolved=false;
 for(let n=0;n<70&&!e.gameFinished(s)&&!evolved;n++){
  const actions=e.getLegalActions(s),a=s.active===p||s.decision?choose(s):actions.find(a=>['skipCharge','toAttack','endTurn'].includes(a.kind))||choose(s);
  e.step(s,a);resolve(s);evolved=e.physicalCards(s).some(x=>x.cardId===ids.shinbo&&x.under?.some(y=>e.card(y).civilizations?.includes('自然')));
 }
 assert.ok(evolved,'retained Shinbo must reach an actual legal evolution, with useful ramp allowed first');assert.deepEqual(physical(s),before);
});
for(const p of [0,1])for(const id of ['lucifer','tenchi','izumo','zero'])test('legend '+id+' still takes an immediate direct win seat'+p,()=>{const s=route(id,p);s.phase='main';give(s,1-p,'shields',[]);give(s,p,'battle',[ids.fire]);assert.equal(choose(s).kind,'toAttack');e.step(s,choose(s));const a=choose(s);assert.equal(a.target,'player');e.step(s,a);resolve(s);assert.equal(s.winner,p);});
for(const p of [0,1])test('legend routes ignore private identities and live RNG seat'+p,()=>{
 for(const id of ['lucifer','tenchi','izumo','zero']){const s=route(id,p);give(s,1-p,'hand',[ids.fire,ids.light]);const a=choose(s),t=structuredClone(s);t.seed=87;t.rng=991;t.players[1-p].knownDeck=[{id:ids.desu,count:40}];t.players[1-p].hand.forEach(x=>x.cardId=ids.desu);for(const own of t.players){own.deck.reverse();own.deck.forEach(x=>x.cardId=ids.desu);own.shields.forEach(x=>x.cardId=ids.shinbo);}let calls=0;e.setRandomSource(()=>{calls++;return .1;});try{assert.deepEqual(choose(t),a);assert.equal(calls,0);}finally{e.setRandomSource(null);}}
});
test('legend route scoring excludes invalid evolution, self gate recipients and sealed engines',()=>{
 const pos={heroId:'tenchi',mana:4,hand:[{id:ids.kenji,uid:'ace',faces:[e.card(ids.kenji)]}],battle:[{...e.card(ids.toko)}]};assert.equal(legendPlanBonus(pos),0);
 pos.battle=[{...e.card(ids.shinbo),sealed:true}];assert.equal(legendPlanBonus(pos),0);pos.battle[0].sealed=false;assert.ok(legendPlanBonus(pos)>0);
 const self={heroId:'lucifer',mana:6,hand:[{uid:'one',faces:[{type:'spell',effect:'heavensGate',cost:6},{type:'creature',blocker:true,civ:'光',cost:7}]}],battle:[]};assert.equal(legendPlanBonus(self),0);
 const zero={heroId:'zero',hand:[],battle:[{madoDeSuzaku:true,underCount:3}]};assert.equal(legendPlanBonus(zero),0);zero.battle[0].underCount=4;assert.ok(legendPlanBonus(zero)>0);zero.battle[0].sealed=true;assert.equal(legendPlanBonus(zero),0);
 assert.equal(legendPlanBonus({...pos,heroId:'win'}),0);
});
