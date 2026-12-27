import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,PRESETS,data} from './strongest-cpu-fixture.mjs';
import {arrangeStrongestCPU,buildStrongestCPU,validStrongestBuild,strongestDeckKey} from '../dist/strongest-cpu.js';

function position(id){
 const s=setup();
 s.active=1;
 s.strongestCPU={expert:true};
 give(s,1,'mana',['dm01-090','dm01-090','dm01-090','dm01-083','dm01-083']);
 give(s,1,'hand',[id]);
 give(s,0,'battle',['dm01-097','dm01-100']);
 give(s,0,'grave',['dm01-097']);
 give(s,1,'grave',['dm01-097']);
 give(s,1,'battle',['dm01-097']);
 return s;
}

test('expert uses grave disruption against a small graveyard unless recycling for survival',()=>{
 for(const rescue of [true,false]){
  const s=position('dmex02-009');
  if(rescue)s.players[1].deck.length=3;
  e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));
  assert.equal(s.decision.task.op,'g22Shuffle');
  const regular=structuredClone(s);
  regular.strongestCPU.expert=false;
  assert.equal(regular.decision.choices[e.chooseAI(regular).choice].value,1);
  const a=e.chooseAI(s);
  assert.equal(s.decision.choices[a.choice].value,rescue?1:0);
  e.step(s,a);
  assert.equal(s.players[rescue?1:0].grave.length,0);
 }
});

test('expert selects two reductions for two attackers instead of attempting two revivals from one card',()=>{
 const s=position('dm23rp3-S03');
 const a=e.chooseAI(s);
 assert.equal(a.kind,'play');
 e.step(s,a);
 for(let i=0;i<4;i++){
  assert.equal(s.decision.task.op,i<2?'modes':'powerMinus');
  e.step(s,e.chooseAI(s));
 }
 assert.equal(s.players[0].battle.length,0);
});
test('expert keeps an available attack instead of ending the turn with Clock',()=>{
 const s=position('dmr09-021');
 assert.ok(e.getLegalActions(s).some(a=>a.kind==='play'));
 assert.equal(e.chooseAI(s).kind,'toAttack');
});
for(const expert of [true,false])test('ordinary duplicate charges are evaluated once, without losing legal choices, expert='+expert,()=>{
 const s=position('dm01-097');
 s.strongestCPU.expert=expert;
 s.phase='charge';
 give(s,1,'mana',[]);
 give(s,1,'hand',Array(4).fill('dm01-097'));
 const before=structuredClone(s),a=e.analyzeAI(s);
 assert.deepEqual(s,before);
 assert.equal(a.action.kind,'charge');
 assert.equal(e.getLegalActions(s).filter(x=>x.kind==='charge').length,4);
 assert.equal(a.fallbacks,0);
 // Both CPU levels merge equivalent charges. Use the same search
 // depth for the control and distinguish the physical instances.
 const distinct=structuredClone(s);
 distinct.players[1].hand.forEach((x,i)=>x.zoneSerial=i+1);
 const control=e.analyzeAI(distinct);
 assert.equal(control.fallbacks,0);
 assert.equal(e.getLegalActions(distinct).filter(x=>x.kind==='charge').length,4);
 assert.ok(a.nodes<control.nodes);
});
test('expert uses the same action if private opponent cards, order or submitted recipe differ',()=>{
 const s=position('dm23rp3-S03');
 const before=e.analyzeAI(s);
 give(s,0,'hand',s.players[0].hand.map(()=> 'dm01-075'));
 s.players[0].knownDeck=[{id:'dm01-075',count:40}];
 s.players[0].deck.reverse();
 s.players[1].deck.reverse();
 for(const x of s.players[0].shields)x.cardId='dmr09-021';
 assert.deepEqual(e.analyzeAI(s),before);
});

test('expert avoids refilling an opponent close to running out of cards',()=>{
 const s=position('dmex02-009');
 s.players[0].deck.length=2;
 give(s,0,'grave',Array(12).fill('dm01-097'));
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));
 e.step(s,e.chooseAI(s));
 assert.equal(s.players[0].deck.length,2);
 assert.equal(s.players[0].grave.length,12);
});

test('expert difficulty leaves decisions for the other seat unchanged',()=>{
 const s=position('dmex02-009');
 s.players.reverse();
 s.active=0;
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));
 const ordinary=structuredClone(s);
 ordinary.strongestCPU.expert=false;
 assert.deepEqual(e.analyzeAI(s),e.analyzeAI(ordinary));
});

test('expert can charge a redundant evolution to keep the early search play',()=>{
 const s=setup();
 s.active=1;
 s.phase='charge';
 s.strongestCPU={expert:true};
 give(s,1,'mana',[]);
 give(s,1,'hand',['dm14-040',...Array(4).fill('promoy20-cp12')]);
 const a=e.chooseAI(s);
 assert.equal(a.kind,'charge');
 assert.equal(a.cardId,'promoy20-cp12');
});

test('expert saves a one-shot grave reset until there is enough to remove',()=>{
 const s=position('dmex02-009');
 give(s,1,'mana',['dm30-013','dmrp01-041','dmrp01-041']);
 give(s,1,'battle',['dmrp01-041']);
 give(s,1,'hand',['dmex02-009','dmrp01-041','dm14-025']);
 give(s,0,'battle',[]);
 give(s,0,'mana',['dmrp06-s06']);
 give(s,0,'grave',['dm01-097']);
 assert.equal(e.chooseAI(s).cardId,'dmrp01-041');
 give(s,0,'grave',Array(5).fill('dm01-097'));
 assert.equal(e.chooseAI(s).cardId,'dmex02-009');
});

test('expert leaves a draw reserve when optional looting would run the deck low',()=>{
 for(const n of [6,16]){
  const s=position('dm23rp2-015');
  give(s,1,'mana',Array(3).fill('dmrp01-041'));
  s.players[1].deck.length=n;
  e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));
  assert.equal(s.decision.task.op,'optionalLoot');
  const a=e.chooseAI(s);
  assert.equal(s.decision.choices[a.choice].value,n===6?null:true);
  e.step(s,a);
  assert.equal(s.players[1].deck.length,n===6?6:14);
 }
});

test('expert responds to revealed haste with an entry lock while reserving the draw engine',()=>{
 const s=position('dm26rp1-014');
 give(s,1,'hand',['dm26rp1-014','dm26rp1-S004']);
 give(s,1,'mana',['dmrp01-041','dmrp01-041']);
 give(s,1,'battle',[]);
 give(s,0,'battle',[]);
 give(s,0,'mana',['dm23ex1-074']);
 const a=e.chooseAI(s);
 assert.equal(a.kind,'play');
 assert.equal(a.cardId,'dm26rp1-014');
});

test('expert can save a lone hit against revealed triggers but takes a direct win',()=>{
 const s=setup();
 s.phase='attack';
 s.active=1;
 s.strongestCPU={expert:true};
 give(s,1,'battle',['dm01-097','dm01-097']);
 s.players[1].battle[1].entered=s.turn;
 assert.equal(e.chooseAI(s).kind,'attack');
 give(s,0,'grave',['dm23rp2-015']);
 assert.equal(e.chooseAI(s).kind,'endTurn');
 s.players[0].shields=[];
 const hit=e.chooseAI(s);
 assert.equal(hit.kind,'attack');
 assert.equal(hit.target,'player');
 e.step(s,hit);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='noBlock'));
 assert.equal(s.winner,1);
});

test('a revealed discard response alone does not stop the only triple breaker',()=>{
 const s=setup();
 s.phase='attack';
 s.active=1;
 s.strongestCPU={expert:true};
 give(s,1,'battle',['dmrp22-2B']);
 give(s,0,'mana',['dm26rp1-S011']);
 s.players[0].shields.length=3;
 for(const id of ['dm01-097','dm29-s02']){
  give(s,0,'hand',[id]);
  const a=e.chooseAI(s);
  assert.equal(a.kind,'attack');
  assert.equal(a.target,'player');
 }
});

test('expert anticipates the tapped counterattacker, but spends mana on haste for a winning attack',()=>{
 for(const [bodies,incoming,choice] of [[0,0,'dmrp01-041'],[0,1,'dm26rp1-S004'],[1,1,'dm23ex1-074']]){
  const s=setup();
  s.active=1;
  s.strongestCPU={expert:true};
  give(s,1,'mana',['dmrp01-041','dmrp01-041','dmrp01-041','dm01-097']);
  give(s,1,'battle',Array(bodies).fill('dm01-097'));
  give(s,1,'hand',['dmrp01-041','dm23ex1-074','dm26rp1-S004']);
  give(s,0,'battle',Array(incoming).fill('dm01-097'));
  for(const c of s.players[0].battle)c.tapped=true;
  s.players[1].shields=[];
  s.players[0].shields.length=1;
  const before=structuredClone(s),result=e.analyzeAI(s);
  assert.deepEqual(s,before);
  assert.equal(result.fallbacks,0);
  assert.equal(result.action.cardId,choice);
  if(bodies){
   for(let i=0;i<25&&s.winner===null&&s.active===1;i++)e.step(s,e.chooseAI(s));
   assert.equal(s.winner,1);
  }
 }
});

test('expert prepares a payable Command and keeps the matching invasion for its attack',()=>{
 const s=setup(),runner='dmex17-102',invader='dmr17-l02',answer='dmrp01-041';
 give(s,1,'hand',[invader,answer,runner,'dm23rp2-015','dm25rp3-036']);
 give(s,1,'deck',[runner,runner,'dm01-090',answer,'dm01-097','dm01-083']);
 const p=s.players[1],all=()=>[...p.hand,...p.deck].map(x=>x.uid).sort();
 const ids=all(),other=structuredClone(s.players[0]),shields=structuredClone(p.shields);
 const {opening,order}=arrangeStrongestCPU(s,{counts:{},weights:{rush:1,cheat:1}});
 assert.deepEqual(opening.slice(3),[answer,runner]);
 assert.ok(e.manaPayment(p.hand.slice(0,2),e.card(answer)));
 assert.ok(e.manaPayment(p.hand.slice(0,3),e.card(runner)));
 assert.equal(order[0],invader);
 assert.equal(order[1],runner);
 assert.deepEqual(all(),ids);
 assert.deepEqual(s.players[0],other);
 assert.deepEqual(p.shields,shields);
});

test('a Command without hand invasion keeps its existing opening priorities',()=>{
 const s=setup();
 give(s,1,'hand',['dmex17-102','dmex17-102','dmrp01-041','dm01-090','dm01-083']);
 give(s,1,'deck',['dm23rp2-015','dm25rp3-036','dm01-097']);
 const a=arrangeStrongestCPU(structuredClone(s),null);
 const b=arrangeStrongestCPU(structuredClone(s),{weights:{},counts:{}});
 assert.deepEqual(b,a);
});

// Expert builder cache upgrades must not invalidate saved difficulty records.
test('expert construction refresh preserves target keys and ordinary cached builds',()=>{
 const target=PRESETS[0],expert=buildStrongestCPU(target,PRESETS,data.cards,{expert:true});
 const previous=structuredClone(expert);
 delete previous.expertPolicy;
 assert.ok(validStrongestBuild(expert,target));
 assert.equal(validStrongestBuild(previous,target),false);
 assert.equal(previous.key,strongestDeckKey(target));
 assert.ok(validStrongestBuild(buildStrongestCPU(target,PRESETS,data.cards),target));
});

test('a revealed shield response puts the Command first, without peeking at shields',()=>{
 const s=setup();
 s.phase='attack';s.active=1;s.strongestCPU={expert:true};
 const [small,runner]=give(s,1,'battle',['dm01-097','dmex17-102']);
 give(s,1,'hand',['dmr17-l02']);
 give(s,0,'mana',['dm23rp2-015']);
 for(const id of ['dm01-097','dm23rp2-015']){
  give(s,0,'shields',Array(5).fill(id));
  assert.equal(e.chooseAI(s).uid,runner.uid);
 }
 s.strongestCPU.expert=false;
 assert.equal(e.chooseAI(s).uid,small.uid);
 s.enduranceCPU=true;
 assert.equal(e.chooseAI(s).uid,runner.uid);
});

test('a single legal action avoids planning without changing the heuristic API',()=>{
 const s=setup();
 s.phase='main';
 const [only]=e.getLegalActions(s);
 assert.equal(e.getLegalActions(s).length,1);
 assert.deepEqual(e.analyzeAI(s),{action:only,nodes:0,fallbacks:0});
 assert.deepEqual(e.rankHeuristicActions(s)[0].a,only);
});
