import test from 'node:test';import assert from 'node:assert/strict';
import {e,give,act,ids,base,charge,removal,attack,world}from './cpu-archetype-fixture2829.mjs';
const physical=s=>e.physicalCards(s).map(x=>x.uid).sort();
function choose(s){const before=structuredClone(s),a=e.chooseAI(s);assert.ok(e.getLegalActions(s).some(x=>JSON.stringify(x)===JSON.stringify(a)));assert.deepEqual(s,before);assert.deepEqual(e.chooseAI(JSON.parse(JSON.stringify(s))),a);return a;}
function resolve(s){for(let n=0;s.decision&&!e.gameFinished(s);n++){assert.ok(n<80);e.step(s,choose(s));}}
for(const p of [0,1])for(const kind of ['gate','abyss'])test('CPU keeps the '+kind+' pair and charges its spare card seat'+p,()=>{const s=charge(kind,p),before=physical(s),a=choose(s);assert.equal(a.kind,'charge');assert.equal(a.cardId,kind==='gate'?ids.light:ids.dark);e.step(s,a);assert.ok(s.players[p].hand.some(x=>x.cardId===(kind==='gate'?ids.gate:ids.lord)));assert.deepEqual(physical(s),before);});
for(const p of [0,1])test('preserved Gate route pays for the real spell and deploys Welkius seat'+p,()=>{const s=charge('gate',p);give(s,p,'mana',Array(5).fill(ids.light));const all=physical(s);e.step(s,choose(s));const a=choose(s);assert.equal(a.kind,'play');assert.equal(a.cardId,ids.gate);e.step(s,a);resolve(s);assert.ok(s.players[p].battle.some(x=>x.cardId===ids.welkius));assert.deepEqual(physical(s),all);});
for(const p of [0,1])for(const source of ['dm01-027','dm39-029'])test('real '+source+' removes Kurokami ahead of a vanilla large body seat'+p,()=>{const s=removal(p,{source}),before=physical(s),a=choose(s),target=s.players[1-p].battle[0];if(a.kind==='effect')assert.equal(a.targets[0].uid,target.uid);else assert.equal(s.decision.choices[a.choice].value.uid,target.uid);e.step(s,a);resolve(s);assert.ok(s.players[1-p].grave.some(x=>x.uid===target.uid));assert.deepEqual(physical(s),before);});
for(const p of [0,1])for(const inactive of ['ignored','cannot-leave'])test('CPU does not give a removal bonus to an '+inactive+' engine seat'+p,()=>{const s=removal(p),x=s.players[1-p].battle[0];if(inactive==='ignored')x.g35Ignored=s.turn;else x.g26Stay=true;const a=choose(s);assert.equal(a.targets[0].uid,s.players[1-p].battle[1].uid);});
for(const p of [0,1])test('resource-target bonus is reduced when one shield remains seat'+p,()=>{const s=removal(p);give(s,p,'shields',[ids.water]);assert.equal(choose(s).targets[0].uid,s.players[1-p].battle[1].uid);});
for(const p of [0,1])test('a safe battle clears Kurokami before handing over shield cards seat'+p,()=>{const s=attack(p),before=physical(s),target=s.players[1-p].battle[0];const a=choose(s);assert.equal(a.target,target.uid);e.step(s,a);resolve(s);assert.ok(s.players[1-p].grave.some(x=>x.uid===target.uid));assert.equal(s.players[1-p].shields.length,5);assert.deepEqual(physical(s),before);});
for(const p of [0,1])test('visible lethal still comes before engine disruption seat'+p,()=>{const s=attack(p);give(s,1-p,'shields',[]);assert.equal(choose(s).target,'player');});
for(const p of [0,1])test('ready New World ends the turn and casts its actual extra-turn payoff seat'+p,()=>{const s=world(p),before=physical(s),a=choose(s);assert.equal(a.kind,'endTurn');e.step(s,a);resolve(s);assert.equal(s.players[p].battle[0].g4WorldUsed,true);assert.ok(s.players[p].grave.some(x=>x.cardId===ids.payoff));assert.equal(s.active,p);assert.deepEqual(physical(s),before);});
for(const p of [0,1])for(const variant of ['used','not-ready','no-payoff'])test('New World does not delay attacks without a ready unused payoff '+variant+' seat'+p,()=>{const s=world(p,{used:variant==='used',under:variant==='not-ready'?3:4,payoff:variant!=='no-payoff'});assert.equal(choose(s).kind,'attack');});
for(const p of [0,1])test('a ready World does not postpone a visible direct win seat'+p,()=>{const s=world(p);give(s,1-p,'shields',[]);assert.equal(choose(s).kind,'attack');});
test('archetype choices do not inspect enemy private cards or live RNG',()=>{for(const s of [charge('gate'),charge('abyss'),removal(),attack(),world()]){give(s,1,'hand',[ids.water,ids.dark]);const a=choose(s),t=structuredClone(s);t.seed=123;t.rng=456;t.players[1].hand.forEach(x=>x.cardId=ids.lord);t.players[1].knownDeck=[{id:ids.lord,count:40}];for(const own of t.players){own.deck.reverse();own.deck.forEach(x=>x.cardId=ids.kuro);own.shields.forEach(x=>x.cardId=ids.lord);}let calls=0;e.setRandomSource(()=>{calls++;return .2;});try{assert.deepEqual(choose(t),a);assert.equal(calls,0);}finally{e.setRandomSource(null);}}});

for(const p of [0,1])test('preserved Abyss route summons its lord and opens real grave casting seat'+p,()=>{
 const s=charge('abyss',p);give(s,p,'mana',Array(4).fill(ids.dark));const before=physical(s);
 const mana=choose(s);assert.equal(mana.cardId,ids.dark);e.step(s,mana);
 const lord=choose(s);assert.equal(lord.cardId,ids.lord);e.step(s,lord);resolve(s);
 assert.ok(s.players[p].battle.some(x=>x.cardId===ids.lord));
 const grave=choose(s);assert.equal(grave.origin,'grave');assert.equal(grave.cardId,ids.abyss);e.step(s,grave);resolve(s);assert.ok(s.players[p].battle.some(x=>x.cardId===ids.abyss));
 assert.deepEqual(physical(s),before);
});
for(const p of [0,1])test('magic device completes New World and CPU takes the real extra-turn route seat'+p,()=>{
 const s=world(p,{under:3,phase:'main'});give(s,p,'hand',[ids.payoff,ids.device,ids.water]);give(s,p,'mana',Array(2).fill(ids.water));const before=physical(s);
 const a=choose(s);assert.equal(a.cardId,ids.device);e.step(s,a);resolve(s);
 assert.equal(s.players[p].battle[0].under.length,4);assert.equal(choose(s).kind,'toAttack');e.step(s,choose(s));
 assert.equal(choose(s).kind,'endTurn');e.step(s,choose(s));resolve(s);
 assert.ok(s.players[p].battle[0].g4WorldUsed);assert.equal(s.active,p);assert.deepEqual(physical(s),before);
});
for(const p of [0,1])test('self-sacrifice target does not acquire an opponent-engine removal bonus seat'+p,()=>{
 const s=base(p);give(s,p,'battle',[ids.kuro,ids.light]);give(s,1-p,'battle',[ids.large]);
 give(s,p,'mana',['dm01-097']);give(s,p,'hand',['dmrp09-053']);act(s,'play',a=>a.cardId==='dmrp09-053');
 assert.equal(s.decision.task.op,'g34_Target');assert.equal(s.decision.task.owner,'self');
 const a=choose(s);assert.deepEqual(a,e.chooseHeuristicAI(s));
});
