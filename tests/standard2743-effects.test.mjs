import test from 'node:test';import assert from 'node:assert/strict';
import {verifyBatch,pick} from './target10000-fixture.mjs';import {e,board,add,give,N,act,legal,restore,physical,has,online} from './duelist-family-fixture.mjs';import {GEN,data} from './target-fixture.mjs';
verifyBatch(2743);const GIFT='promoy12-1225',FIRE='dmx12b-013',JISAN='promoy15-049',BIRD='dmrp14-077',EMBER='dmr20-061',EVO='dm32-095',PILDOR='dm32-096',BASE=data.cards.find(c=>c.race==='アーマード・ドラゴン'&&!c.evolution).id;
function settle(s){for(let n=0;s.decision&&!s.decision.externalFact2742;n++){assert.ok(n<80);e.step(s,legal(s).find(a=>a.kind==='noBlock')||e.chooseAI(s));}}
function play(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid);if(s.decision?.type==='evolution')act(s,'evolve');return x;}
function answer(s,value){assert.ok(s.decision.externalFact2742);pick(s,value);}
function danger(p,{actors=null,shields=5}={}){const s=board(1-p);if(actors)s.externalFactActors2742=actors;give(s,p,'shields',Array(shields).fill(N));const x=add(s,p,'battle',JISAN),attacker=add(s,1-p,'battle',N);s.phase='attack';act(s,'attack',a=>a.uid===attacker.uid&&a.target==='player');return{s,x,attacker};}
for(const p of [0,1])for(const value of [false,true]){
 test('Katta actual shout and two sealed gifts control drawing, never import fictional pack cards '+[p,value],()=>{
  let s=board(p),x=play(s,GIFT);settle(s);const ids=physical(s);assert.equal(s.decision.task.fact,'gift');assert.equal(s.players[p].hand.length,0);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,3);s=restore(s);answer(s,value);settle(s);assert.equal(s.players[p].hand.length,value?2:0);assert.ok(has(s,p,'grave',x));assert.deepEqual(physical(s),ids);
 });
 test('Firebird mandatory nonevolutions all deploy before the actual Duel Road question '+[p,value],()=>{
  let s=board(p),base=add(s,p,'battle',BASE),bird=add(s,p,'mana',BIRD),ember=add(s,p,'mana',EMBER),evo=add(s,p,'mana',EVO);const x=play(s,FIRE),ids=physical(s);assert.ok(!s.decision.choices.some(x=>x.value===null),'mandatory all has no decline');pick(s,bird.uid);pick(s,ember.uid);settle(s);assert.ok(has(s,p,'battle',bird)&&has(s,p,'battle',ember));assert.ok(has(s,p,'mana',evo));assert.equal(s.decision.task.fact,'duelroad');assert.equal(e.card(FIRE).breaker,3);assert.equal(s.players[p].battle.find(y=>y.uid===x.uid).under[0].uid,base.uid);s=restore(s);answer(s,value);
  if(value){assert.equal(s.decision.task.op,'g34_Select');pick(s,evo.uid);settle(s);assert.ok(has(s,p,'battle',evo));}else assert.ok(has(s,p,'mana',evo));assert.deepEqual(physical(s),ids);
 });
 test('Jisan actual complete motion cancels only after result; otherwise the native attack proceeds '+[p,value],()=>{
  let{s,x,attacker}=danger(p);const ids=physical(s);assert.equal(s.decision.task.fact,'danger');assert.equal(s.players[p].shields.length,5);assert.ok(s.attack);s=restore(s);answer(s,value);
  if(value){assert.equal(s.attack,null);assert.equal(s.players[1-p].shields.length,5);pick(s,s.players[1-p].shields[0].uid);settle(s);assert.equal(s.players[p].shields.length,5);assert.equal(s.players[1-p].shields.length,4);assert.ok(has(s,p,'grave',x));}else{settle(s);assert.equal(s.players[p].shields.length,4);assert.equal(s.players[1-p].shields.length,5);assert.ok(has(s,p,'battle',x));}assert.ok(s.players[1-p].battle.find(y=>y.uid===attacker.uid).tapped);assert.deepEqual(physical(s),ids);
 });
 for(const id of [GIFT,FIRE,JISAN])test('two-seat actual report/confirm preserves spell, evolution and attack continuation '+[p,value,id],async()=>{
  let s;if(id===JISAN)({s}=danger(p,{actors:[0,1]}));else{s=board(p);s.externalFactActors2742=[0,1];if(id===FIRE)add(s,p,'battle',BASE);play(s,id);settle(s);}
  const io=await online(s,2743),ids=physical(io.get()),before=io.get().players.map(x=>x.shields.length);
  await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===value));assert.equal(io.get().decision.player,1-p);assert.equal(io.get().decision.task.op,'g34_ExternalFactReview2742');assert.deepEqual(io.get().players.map(x=>x.shields.length),before);
  await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===true));for(let n=0;io.get().decision;n++){assert.ok(n<80);await io.move(legal(io.get()).find(a=>a.kind==='noBlock')||e.chooseAI(io.get()));}
  const after=io.get();assert.deepEqual(physical(after),ids);assert.equal(after.log.filter(x=>x.type==='externalFactConfirmed').length,1);if(id===GIFT)assert.equal(after.players[p].hand.length,value?2:0);if(id===JISAN){assert.equal(after.players[p].shields.length,value?5:4);assert.equal(after.players[1-p].shields.length,value?4:5);}
 });
}
for(const p of [0,1]){
 test('Firebird evolution requires an actual Armored Dragon base and eight fire-capable mana '+p,()=>{
  const s=board(p),x=add(s,p,'hand',FIRE);assert.ok(!legal(s).some(a=>a.uid===x.uid));add(s,p,'battle',N);assert.ok(!legal(s).some(a=>a.uid===x.uid));const base=add(s,p,'battle',BASE),a=legal(s).find(a=>a.uid===x.uid);assert.ok(a);give(s,p,'mana',Array(8).fill(N));assert.ok(!legal(s).some(a=>a.uid===x.uid));give(s,p,'mana',Array(7).fill('dm01-097'));assert.ok(!legal(s).some(a=>a.uid===x.uid));
 });
 test('Duel Road confirmed still allows zero evolution birds and never forces one '+p,()=>{
  const s=board(p);add(s,p,'battle',BASE);add(s,p,'battle',BIRD);const evo=add(s,p,'mana',EVO);play(s,FIRE);settle(s);answer(s,true);assert.ok(s.decision.choices.some(x=>x.value===null));pick(s,null);settle(s);assert.ok(has(s,p,'mana',evo));assert.equal(s.decision,null);
 });
 test('multiple evolution birds use native evolution bases and selection order '+p,()=>{
  const s=board(p);add(s,p,'battle',BASE);const bird=add(s,p,'battle',BIRD),first=add(s,p,'mana',PILDOR),second=add(s,p,'mana',EVO);play(s,FIRE);settle(s);answer(s,true);pick(s,first.uid);pick(s,second.uid);settle(s);assert.ok(s.players[p].battle.some(x=>[first.uid,second.uid].includes(x.uid)));assert.equal(s.players[p].mana.some(x=>[first.uid,second.uid].includes(x.uid)),false);assert.ok(e.physicalCards(s).some(x=>x.uid===bird.uid));
 });
 test('mana movement prohibition prevents both mandatory birds and extra evolution birds '+p,()=>{
  const s=board(p);add(s,p,'battle',BASE);add(s,1-p,'battle','dmrp22-042');const bird=add(s,p,'mana',BIRD),evo=add(s,p,'mana',EVO);play(s,FIRE);settle(s);assert.equal(s.decision.task.fact,'duelroad');answer(s,true);settle(s);assert.ok(has(s,p,'mana',bird)&&has(s,p,'mana',evo));
 });
 test('ignored low-cost abilities never ask, while cost-eight Firebird remains active under Genmu '+p,()=>{
  const s=board(p);add(s,1-p,'battle',GEN);play(s,GIFT);assert.equal(s.decision,null);add(s,p,'battle',BASE);play(s,FIRE);settle(s);assert.equal(s.decision.task.fact,'duelroad');answer(s,false);assert.equal(s.decision,null);
  const t=board(1-p),x=add(t,p,'battle',JISAN,{g35Ignored:t.turn}),a=add(t,1-p,'battle',N);t.phase='attack';act(t,'attack',v=>v.uid===a.uid&&v.target==='player');settle(t);assert.equal(t.decision,null);assert.ok(has(t,p,'battle',x));assert.equal(t.players[p].shields.length,4);
 });
 test('attacking another creature does not trigger the player-only physical danger switch '+p,()=>{
  const s=board(1-p),x=add(s,p,'battle',JISAN,{tapped:true}),a=add(s,1-p,'battle',BASE);s.phase='attack';act(s,'attack',v=>v.uid===a.uid&&v.target===x.uid);settle(s);assert.equal(s.decision,null);assert.ok(!s.log.some(x=>x.type==='externalFactReported'));
 });
 test('danger switch can prevent a declared direct attack before it wins '+p,()=>{
  const {s,x}=danger(p,{shields:0});answer(s,true);pick(s,s.players[1-p].shields[0].uid);settle(s);assert.equal(s.winner,null);assert.equal(s.players[p].shields.length,0);assert.ok(has(s,p,'grave',x));
 });
 test('Jisan with no opposing shield still cancels attack and destroys itself without a fabricated direct win '+p,()=>{
  const {s,x}=danger(p);give(s,1-p,'shields',[]);answer(s,true);settle(s);assert.equal(s.winner,null);assert.ok(has(s,p,'grave',x));assert.equal(s.players[p].shields.length,5);
 });
 test('Jisan break source is a creature, S-trigger resolves and physical source destruction is not duplicated '+p,()=>{
  const {s,x}=danger(p);give(s,1-p,'shields',['dm05-024']);answer(s,true);settle(s);assert.equal(s.players[1-p].shields.length,0);assert.ok(s.players[1-p].battle.some(x=>x.cardId==='dm05-024'));assert.ok(has(s,p,'grave',x)||has(s,p,'hand',x));assert.equal(e.physicalCards(s).filter(y=>y.uid===x.uid).length,1);assert.equal(s.winner,null);
 });
}
