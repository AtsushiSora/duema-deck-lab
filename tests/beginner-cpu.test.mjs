import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,data} from './target-fixture.mjs';
import {chooseBeginnerCPU,beginnerCPUOptions} from '../dist/beginner-cpu.js';
import {createBeginnerBattle,beginnerModel,beginnerMenuHTML} from '../dist/beginner-practice.js';
import {createAIPlayback} from '../dist/ai-playback.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {saveUpdateResume,readUpdateResume,validateBattleResume} from '../dist/app-updates.js';
const battle=(options={})=>{const b=createBeginnerBattle('beginner-free',options);return{state:b.state,decks:b.decks,practice:true,practiceScenario:b.scenario};};
const legalChoice=s=>{const before=structuredClone(s),a=chooseBeginnerCPU(s);assert.deepEqual(s,before);assert.ok(e.getLegalActions(s).some(x=>JSON.stringify(x)===JSON.stringify(a)));return a;};
const position=()=>{const s=setup();s.active=1;s.turn=4;s.phase='main';give(s,1,'mana',Array(6).fill('dm01-097'));return s;};
test('tutorial free practice offers easy by default and normal explicitly, while legacy and fixed lessons retain normal AI',()=>{
 const easy=battle(),normal=battle({cpu:'normal'});assert.equal(easy.practiceScenario.cpu,'easy');assert.equal(beginnerCPUOptions(easy).choose,chooseBeginnerCPU);assert.equal(beginnerModel(easy).cpuLabel,'やさしいCPU');assert.deepEqual(easy.state,normal.state);
 for(const b of[normal,{...easy,practiceScenario:{...easy.practiceScenario,cpu:undefined}},{...easy,practiceScenario:{...easy.practiceScenario,beginner:false}},{state:easy.state},...['beginner-mana','beginner-block'].map(id=>{const x=createBeginnerBattle(id);return{state:x.state,practiceScenario:x.scenario};})])assert.deepEqual(beginnerCPUOptions(b),{});
 assert.equal(beginnerModel(normal).cpuLabel,'通常CPU');assert.throws(()=>battle({cpu:'invalid'}));assert.match(beginnerMenuHTML([],()=>''),/やさしいCPU（おすすめ）/);assert.match(beginnerMenuHTML([],()=>''),/通常CPU/);
});
test('saved and update-restored free practice keeps CPU choice without changing native legal actions or physical cards',()=>{
 for(const cpu of['easy','normal']){const b=battle({cpu}),round=decodeBattleData(encodeBattleData(b));assert.equal(round.practiceScenario.cpu,cpu);assert.deepEqual(e.getLegalActions(round.state),e.getLegalActions(b.state));assert.deepEqual(e.physicalCards(round.state),e.physicalCards(b.state));
  const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};saveUpdateResume(storage,{view:'manual',engineVersion:e.ENGINE_VERSION,battle:b});const restored=readUpdateResume(storage).battle;validateBattleResume(restored,e.ENGINE_VERSION,e.getLegalActions);assert.equal(beginnerModel(restored).cpuLabel,beginnerModel(b).cpuLabel);assert.equal(!!beginnerCPUOptions(restored).choose,cpu==='easy');}
});
test('easy CPU summons inexpensive creatures first and uses removal only with a public valid target',()=>{
 const s=position();give(s,1,'hand',['dm01-095','dm36-063','dm01-101']);assert.equal(legalChoice(s).cardId,'dm36-063');
 give(s,1,'hand',['dm01-101']);assert.equal(legalChoice(s).kind,'toAttack');give(s,0,'battle',['dm01-097']);assert.equal(legalChoice(s).cardId,'dm01-101');
});
test('easy CPU attacks shields directly and respects blockers, triggers and manual mana decisions',()=>{
 const s=position();s.phase='attack';give(s,1,'battle',['dm01-097']);give(s,0,'battle',['dm01-097']);s.players[0].battle[0].tapped=true;assert.equal(legalChoice(s).target,'player');
 give(s,0,'battle',['dm01-013']);e.step(s,legalChoice(s));assert.equal(s.decision.type,'block');const block=chooseBeginnerCPU(s,0);assert.equal(block.kind,'block');e.step(s,block);
 const payment=position();give(payment,1,'hand',['dm36-063']);e.step(payment,legalChoice(payment),{manualMana:true});assert.equal(payment.decision.type,'manaPayment');
 for(let n=0;payment.decision?.type==='manaPayment';n++){assert.ok(n<5);const a=legalChoice(payment);if(a.kind==='selectMana')assert.ok(!payment.decision.selected.includes(a.uid));e.step(payment,a,{manualMana:true});}assert.equal(payment.players[1].battle.length,1);
 const x=createBeginnerBattle('beginner-trigger');e.step(x.state,e.chooseAI(x.state));e.step(x.state,e.getLegalActions(x.state).find(a=>a.kind==='noBlock'));assert.equal(x.state.decision.type,'trigger');const trigger=chooseBeginnerCPU(x.state,0);assert.equal(trigger.kind,'useTrigger');e.step(x.state,trigger);assert.ok(x.state.players[1].battle.every(c=>c.tapped));
});
test('easy choices ignore opponent private identities, library order and RNG and never execute human actions',()=>{
 const b=battle();assert.equal(chooseBeginnerCPU(b.state),null);b.state.active=1;const a=legalChoice(b.state),changed=structuredClone(b.state);changed.players[0].hand.forEach(x=>x.cardId='dm01-077');changed.players[0].deck.reverse();changed.players[1].deck.reverse();changed.rng=989898;assert.deepEqual(legalChoice(changed),a);
});
test('easy playback bypasses worker search, validates one move and cancels paused or stale callbacks',()=>{
 const b=battle();b.state.active=1;const jobs=new Map();let serial=0,workers=0;const old=globalThis.Worker;globalThis.Worker=class{constructor(){workers++;throw Error('unexpected worker');}};
 try{const clock=createAIPlayback({...beginnerCPUOptions(b),cards:data.cards,getState:()=>b.state,timer:fn=>{jobs.set(++serial,fn);return serial},cancelTimer:id=>jobs.delete(id)});const before=structuredClone(b.state);clock.start();assert.equal(workers,0);assert.deepEqual(b.state,before);const queued=[...jobs.values()][0];clock.togglePause();queued();assert.deepEqual(b.state,before);clock.next();assert.equal(b.state.actions,before.actions+1);clock.reset();const after=structuredClone(b.state);queued();assert.deepEqual(b.state,after);clock.dispose();}finally{globalThis.Worker=old;}
});
for(const deck of['fire','light'])test('easy '+deck+' native game finishes with all80 cards and deterministic saved continuation',t=>{
 const b=battle({deck,seed:283602}),ids=e.physicalCards(b.state).map(x=>x.uid).sort();let restored=null,moves=0;const started=performance.now();
 while(!e.gameFinished(b.state)&&moves<500){const s=b.state,as=e.getLegalActions(s),a=chooseBeginnerCPU(s,as[0]?.player);assert.ok(a);assert.ok(as.some(x=>JSON.stringify(x)===JSON.stringify(a)));e.step(s,a);moves++;
  if(moves===40){restored=decodeBattleData(encodeBattleData(b));break;}
 }
 // Continue both copies from the same real midgame checkpoint.
 assert.ok(restored);while(!e.gameFinished(b.state)&&moves<500){const s=b.state,actor=e.getLegalActions(s)[0]?.player,a=chooseBeginnerCPU(s,actor),ra=chooseBeginnerCPU(restored.state,actor);assert.deepEqual(ra,a);assert.ok(a);e.step(s,a);e.step(restored.state,ra);moves++;}
 assert.ok(e.gameFinished(b.state),'easy practice must terminate');assert.deepEqual(restored.state,b.state);assert.deepEqual(e.physicalCards(b.state).map(x=>x.uid).sort(),ids);assert.equal(ids.length,80);t.diagnostic(JSON.stringify({deck,moves,winner:b.state.winner,turn:b.state.turn,seconds:(performance.now()-started)/1000}));
});

test('easy CPU keeps its cheap creature and charges the missing color',()=>{
 const s=position();s.phase='charge';
 give(s,1,'mana',['dm01-013']);
 give(s,1,'hand',['dm01-013','dm01-097','dm01-101']);
 const choice=legalChoice(s);
 assert.equal(choice.cardId,'dm01-101');
 e.step(s,choice);
 assert.equal(legalChoice(s).cardId,'dm01-097');
});

test('easy CPU uses a legal grave charge to preserve its hand, even without hand cards',()=>{
 for(const hand of [[],['dm01-097','dm01-013']]){
  const s=position();s.phase='charge';
  give(s,1,'battle',['dm26rp4-052']);give(s,1,'mana',['dm01-013']);
  give(s,1,'hand',hand);give(s,1,'grave',['dm01-101']);
  const choice=legalChoice(s);
  assert.equal(choice.origin,'grave');
  assert.equal(choice.uid,s.players[1].grave[0].uid);
  e.step(s,choice);
  assert.equal(s.players[1].grave.length,0);
  assert.deepEqual(s.players[1].hand.map(x=>x.cardId),hand);
  assert.ok(s.players[1].mana.some(x=>x.uid===choice.uid));
  if(hand.length)assert.equal(legalChoice(s).cardId,'dm01-097');
 }
});

test('easy CPU pays each required color separately and can charge or summon a colorless card',()=>{
 for(const [hand,charge,play] of [
  [['dmrp13-050','dm01-101','dm01-013'],'dm01-101','dmrp13-050'],
  [['dm01-100','dmsd01-012'],'dm01-100','dmsd01-012'],
  [['dmsd01-011','dmsd01-012'],'dmsd01-011','dmsd01-012']
 ]){
  const s=position();s.phase='charge';
  give(s,1,'mana',['dm01-013']);give(s,1,'hand',hand);
  const choice=legalChoice(s);assert.equal(choice.cardId,charge);
  e.step(s,choice);assert.equal(legalChoice(s).cardId,play);
 }
});

test('easy CPU leaves unused mana ready instead of selecting every card before the required color',()=>{
 const s=position();give(s,1,'hand',['dm01-097']);
 give(s,1,'mana',['dm01-013','dm01-013','dm01-013','dm01-097']);
 e.step(s,legalChoice(s),{manualMana:true});
 assert.equal(s.decision?.type,'manaPayment');
 for(let n=0;s.decision?.type==='manaPayment';n++){
  assert.ok(n<4);e.step(s,legalChoice(s),{manualMana:true});
 }
 assert.equal(s.players[1].mana.filter(x=>x.tapped).length,2);
 assert.equal(s.players[1].battle[0].cardId,'dm01-097');
});
