import {officialPreviewDefinition} from '../tools/official-product-preview-evidence.mjs';
import {abilityProbe} from './ability-execution.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {physicalCards,setCards,card,createGame,step,getLegalActions,validateDeck,runGame,runSummary,aggregate,observation,chooseAI,power} from '../dist/engine.js';
import {PRESETS} from '../dist/decks.js';
const {cards,supportExpansion}=JSON.parse(await readFile(new URL('../dist/cards.json',import.meta.url),'utf8'));setCards(cards);
const game=()=>createGame([PRESETS[0],PRESETS[1]],{seed:42,first:0});
const action=(s,kind,predicate=()=>true)=>{const a=getLegalActions(s).find(a=>a.kind===kind&&predicate(a));assert.ok(a,`missing ${kind}`);return step(s,a);};
let unique=100;
const inst=id=>({cardId:typeof id==='string'?id:`dm01-${String(id).padStart(3,'0')}`,uid:'fixture-'+unique++,tapped:false,entered:0,buff:0,unblocked:false});
const give=(s,p,zone,ids)=>s.players[p][zone]=ids.map(inst);
test('all practice decks contain exactly forty legal supported cards',()=>{for(const d of PRESETS)assert.deepEqual(validateDeck(d),[]);assert.equal(cards.length,supportExpansion.totalCount);});
test('non-database sources match individually reviewed publisher previews',async()=>{
 const previews=JSON.parse(await readFile(new URL('../tools/official-product-preview-definitions.json',import.meta.url),'utf8'));
 for(const c of cards){
  if(c.source.startsWith('https://dm.takaratomy.co.jp/'))continue;
  assert.ok(previews[c.id],c.id);
  officialPreviewDefinition({...previews[c.id],source:c.source,name:c.name,spec:c});
 }
});
test('rejects unknown cards, duplicate rows over the limit and invalid quantities',()=>{const d=structuredClone(PRESETS[0]);d.cards[0].id='unknown';assert.match(validateDeck(d).join(),/未対応/);d.cards=structuredClone(PRESETS[0].cards);d.cards.push({id:d.cards[0].id,count:1});assert.match(validateDeck(d).join(),/4枚/);d.cards[0].count=NaN;assert.ok(validateDeck(d).length);});
test('opening setup and first-player draw: five shields, five cards, thirty in deck',()=>{const s=game();for(const p of s.players){assert.equal(p.shields.length,5);assert.equal(p.hand.length,5);assert.equal(p.deck.length,30);}action(s,'skipCharge');action(s,'toAttack');action(s,'endTurn');assert.equal(s.active,1);assert.equal(s.players[1].hand.length,6);assert.equal(s.players[1].deck.length,29);});
test('charge happens once before main and rejects actions from another phase',()=>{const s=game();assert.ok(!getLegalActions(s).some(a=>a.kind==='play'));action(s,'charge');assert.equal(s.players[0].mana.length,1);assert.ok(!getLegalActions(s).some(a=>a.kind==='charge'));assert.throws(()=>step(s,{kind:'charge'}));});
test('casting needs untapped mana including the right civilization',()=>{const s=game();s.phase='main';give(s,0,'hand',[97]);give(s,0,'mana',[108,108]);assert.ok(!getLegalActions(s).some(a=>a.kind==='play'));s.players[0].mana[0]=inst(100);action(s,'play');assert.equal(s.players[0].battle.length,1);assert.ok(s.players[0].mana.every(x=>x.tapped));});
test('summoning sickness and mandatory attack are enforced',()=>{const s=game();s.phase='attack';give(s,0,'battle',[100]);s.players[0].battle[0].entered=s.turn;assert.ok(!getLegalActions(s).some(a=>a.kind==='attack'));s.players[0].battle[0].entered=0;assert.ok(getLegalActions(s).some(a=>a.kind==='attack'));assert.ok(!getLegalActions(s).some(a=>a.kind==='endTurn'));});
test('attack-only power is not defensive power',()=>{const c=inst(98);assert.equal(power(c),1000);assert.equal(power(c,true),3000);});
test('cannot attack untapped creatures, creatures forbidden from attacking cannot attack',()=>{const s=game();s.phase='attack';give(s,0,'battle',[97,84]);give(s,1,'battle',[75]);assert.ok(!getLegalActions(s).some(a=>a.target===s.players[1].battle[0].uid));assert.ok(!getLegalActions(s).some(a=>a.uid===s.players[0].battle[1].uid));s.players[1].battle[0].tapped=true;assert.ok(getLegalActions(s).some(a=>a.target===s.players[1].battle[0].uid));});
test('blockers can block in the turn they entered and equal power destroys both',()=>{const s=game();s.phase='attack';give(s,0,'battle',[97]);give(s,1,'battle',[84]);s.players[1].battle[0].entered=s.turn;action(s,'attack');assert.ok(getLegalActions(s).some(a=>a.kind==='block'));action(s,'block');assert.equal(s.players[0].battle.length,0);assert.equal(s.players[1].battle.length,0);});
test('unblockable creatures do not offer blocker actions',()=>{const s=game();s.phase='attack';give(s,0,'battle',[81]);give(s,1,'battle',[84]);action(s,'attack');assert.deepEqual(getLegalActions(s).map(a=>a.kind),['noBlock']);});
test('last shield break is not victory; next unblocked attack is',()=>{const s=game();s.phase='attack';give(s,0,'battle',[97,108]);give(s,1,'battle',[]);give(s,1,'shields',[75]);action(s,'attack');action(s,'noBlock');assert.equal(s.winner,null);assert.equal(s.players[1].shields.length,0);action(s,'attack');action(s,'noBlock');assert.equal(s.winner,0);});
test('shield triggers are optional, free, and resolve for the defending player',()=>{const s=game();s.phase='attack';give(s,0,'battle',[97]);give(s,1,'battle',[]);give(s,1,'shields',[86]);action(s,'attack');action(s,'noBlock');assert.equal(s.decision.type,'trigger');assert.equal(getLegalActions(s)[0].player,1);assert.ok(getLegalActions(s).some(a=>a.kind==='skipTrigger'));action(s,'useTrigger');assert.equal(s.decision.type,'effect');action(s,'effect');assert.equal(s.players[0].battle.length,0);assert.equal(s.metrics[1].triggers,1);assert.equal(s.players[1].mana.length,0);});
test('graveyard replacements return Aqua Soldier to hand and Roar to mana',()=>{const s=game();s.phase='attack';give(s,0,'battle',[50]);give(s,1,'battle',[75]);s.players[1].battle[0].tapped=true;action(s,'attack',a=>a.target!=='player');action(s,'noBlock');assert.ok(s.players[0].hand.some(x=>x.cardId==='dm01-050'));const t=game();t.phase='attack';give(t,0,'battle',[105]);give(t,1,'battle',[42]);t.players[1].battle[0].tapped=true;action(t,'attack',a=>a.target!=='player');action(t,'noBlock');assert.ok(t.players[0].mana.some(x=>x.cardId==='dm01-105'));});
test('slayer and Bloody Squito after-battle destruction apply',()=>{const s=game();s.phase='attack';give(s,0,'battle',[88]);give(s,1,'battle',[89]);action(s,'attack');action(s,'block');assert.equal(s.players[0].battle.length,0);assert.equal(s.players[1].battle.length,0);});
test('bronze arm ramps and optional Harcus draw can be declined',()=>{const s=game();s.phase='main';give(s,0,'hand',[106]);give(s,0,'mana',[108,108,108]);action(s,'play');assert.equal(s.players[0].mana.length,4);assert.equal(s.players[0].deck.length,29);const t=game();t.phase='main';give(t,0,'hand',[80]);give(t,0,'mana',[83,83,83]);action(t,'play');assert.equal(t.decision.type,'draw');action(t,'draw',a=>a.n===0);assert.equal(t.players[0].hand.length,0);assert.equal(t.players[0].deck.length,30);});
test('empty library loses immediately even when caused by mana acceleration',()=>{const s=game();s.phase='main';give(s,0,'hand',[106]);give(s,0,'mana',[108,108,108]);give(s,0,'deck',[97]);action(s,'play');assert.equal(s.winner,1);});
test('AI observation hides opponent hand, shields, and library contents',()=>{const s=game(),v=observation(s,0);assert.ok(v.players[1].hand.every(c=>c.hidden&&!c.cardId));assert.equal(typeof v.players[0].shields,'number');assert.ok(!('deck'in v.players[0]));assert.ok(!('deck'in v.players[1]));const old=chooseAI(s);s.players[1].hand=Array(5).fill(0).map(()=>inst(52));s.players[1].deck.reverse();s.players[0].shields.reverse();assert.deepEqual(chooseAI(s),old);});
test('same seed and decks reproduce every action and result',()=>{const a=runGame([PRESETS[0],PRESETS[2]],{seed:891,first:1}),b=runGame([PRESETS[0],PRESETS[2]],{seed:891,first:1});assert.deepEqual(a,b);});
test('all pairings finish legally and conserve every card over every action',()=>{for(let p=0;p<3;p++)for(let q=0;q<3;q++)for(let seed=0;seed<8;seed++){const s=createGame([PRESETS[p],PRESETS[q]],{seed,first:seed%2});while(s.winner===null&&s.actions<2500){const a=chooseAI(s);assert.ok(a);step(s,a);const all=physicalCards(s);assert.equal(all.length,80);assert.equal(new Set(all.map(c=>c.uid)).size,80);}assert.notEqual(s.winner,null);}});
const checkAbilityExecution=abilityProbe(cards);

test('all supported spell effects and creature abilities have legal execution paths',()=>{
 for(const c of cards)checkAbilityExecution(c);
});
test('aggregate excludes unresolved games from wins and reports sample interval',()=>{const a=runSummary(runGame([PRESETS[0],PRESETS[1]],{seed:50})),b=structuredClone(a);a.winner=0;b.winner=null;const s=aggregate([a,b]);assert.equal(s.rate,1);assert.equal(s.unresolved,1);assert.equal(s.completed,1);assert.ok(s.interval[0]<1);});
// Exercise auxiliary start-set definitions without rerunning the catalogue-wide aggregate.
for(const c of cards.filter(c=>c.ritual))test('ritual start-set legal execution '+c.name,()=>checkAbilityExecution(c));
