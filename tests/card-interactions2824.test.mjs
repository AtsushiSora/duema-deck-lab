// Additional integration coverage for the 39 cards published in v0.722.57.
// No external production service is called; persistence uses the real encrypted room codec.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {e,ready,add,give,physical,restore,online,task,pick,N,L,W,D,F} from './requested-rest-preview-fixture.mjs';
const all=JSON.parse(fs.readFileSync('dist/cards.json')).cards,recentIds=Array.from({length:12},(_,i)=>JSON.parse(fs.readFileSync('tools/support-phase-'+(2809+i)+'.json')).cards.map(c=>c.canonicalId||c.id)).flat(),recent=recentIds.map(id=>all.find(c=>c.id===id));assert.equal(recent.length,39);assert.equal(new Set(recentIds).size,39);assert.ok(recent.every(Boolean));e.setRandomSource(null);
const dir='tmp/duema-card-audit2824';fs.mkdirSync(dir,{recursive:true});
function checkpoint(s,initial,label){
 assert.deepEqual(physical(s),initial,'physical card IDs: '+label);
 const before=encodeBattleData(s),actions=e.getLegalActions(s);assert.equal(encodeBattleData(s),before,'legal action generation must not alter state: '+label);
 const restored=restore(s);assert.deepEqual(e.getLegalActions(restored),actions,'encrypted continuation: '+label);return restored;
}
for(const seat of [0,1])for(const card of recent)test('opening smoke seat'+seat+' '+card.id+' '+card.name,()=>{
 let s=ready(seat);give(s,seat,'mana',Array(8).fill([N,L,W,D,F]).flat());give(s,seat,'hand',[]);
 const target=add(s,seat,'hand',card.id);for(const id of[N,'dmrp20-km3','dm26rp4-DM1','dm26rp4-039'])add(s,seat,'hand',id);
 for(const p of[0,1]){add(s,p,'battle',N,{entered:0});add(s,p,'battle','dm15-008');add(s,p,'grave','dm26rp4-031');}
 const initial=physical(s);const start=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===target.uid&&!a.alternative&&!a.manaPermit);assert.ok(start,'ordinary hand play');
 e.step(s,start);s=checkpoint(s,initial,card.id+' after play');let decisions=0;
 while(s.decision&&!e.gameFinished(s)){
  assert.ok(decisions++<120,'entry choice chain must finish');const a=e.chooseHeuristicAI(s);assert.ok(a,'a legal entry decision is available');e.step(s,a);s=checkpoint(s,initial,card.id+' decision '+decisions);
 }
 assert.ok(!s.decision||e.gameFinished(s));assert.deepEqual(physical(s),initial);
 const result={id:card.id,seat,decisions,phase:s.phase,turn:s.turn,physicalCards:initial.length,status:'passed'};fs.writeFileSync(dir+'/smoke-'+seat+'-'+card.id+'.json',JSON.stringify(result));
});
const decks=Array.from({length:4},(_,g)=>{const members=recent.slice(g*10,g*10+10).map(c=>c.id);if(members.length<10)members.push(N);return{id:'audit2824-'+g,name:'New-card integration '+g,format:'original',cards:members.map(id=>({id,count:4}))};});
for(const [left,right] of [[0,3],[1,2]])for(const first of[0,1])for(const variant of[0,1])test('full game '+left+'-'+right+' first'+first+' seed'+variant,()=>{
 const pair=[decks[left],decks[right]],seed=282400+left*100+first*10+variant;for(const d of pair)assert.deepEqual(e.validateDeck(d),[]);
 const source=structuredClone(pair);let s=e.createGame(pair,{seed,first});const initial=physical(s),executed=new Set(),kinds={},name='game-'+left+'-'+right+'-'+first+'-'+variant;
 for(let n=0;!e.gameFinished(s)&&n<900;n++){
  if(n%10===0)fs.writeFileSync(dir+'/'+name+'-latest.json',encodeBattleData(s));
  const actions=e.getLegalActions(s);assert.ok(actions.length,'nonterminal game has legal actions');
  const a=n<24?e.chooseAI(s):e.chooseHeuristicAI(s);assert.ok(a,'AI returns a legal action');assert.ok(actions.some(x=>JSON.stringify(x)===JSON.stringify(a)),'chosen action belongs to legal set');
  if(a.kind==='play'&&a.cardId)executed.add(a.cardId);kinds[a.kind]=(kinds[a.kind]||0)+1;
  e.step(s,a);assert.deepEqual(physical(s),initial,'card identities conserved after action '+n);
  if(n%7===6||s.decision){
   const copy=decodeBattleData(encodeBattleData(s));assert.deepEqual(e.getLegalActions(copy),e.getLegalActions(s),'saved decision retains every legal action');
   const action=e.getLegalActions(s)[0];if(action&&!e.gameFinished(s)){const one=decodeBattleData(encodeBattleData(s));e.step(one,action);e.step(copy,action);assert.equal(encodeBattleData(copy),encodeBattleData(one),'same checkpoint and action produce identical continuation');}
   s=checkpoint(s,initial,name+' action '+n);
  }
 }
 assert.ok(e.gameFinished(s),'must finish within900 actions');assert.deepEqual(pair,source,'source decks unchanged');
 const out={name,seed,first,left,right,status:'passed',actions:s.actions,turn:s.turn,winner:s.winner,outcome:s.outcome??null,reason:s.reason,physicalCards:initial.length,executed:[...executed],kinds,policy:'native chooseAI for first24 actions, heuristic continuation; encrypted checkpoints throughout'};fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(out,null,2));
});

for(const seat of[0,1])test('encrypted service Moon colors permit Enyas alternative and retain its shield cost seat'+seat,async()=>{
 const s=ready(seat);add(s,seat,'battle','dm26rp4-SPR1');give(s,seat,'mana',Array(4).fill('dm26rp4-032'));give(s,seat,'shields',['dm01-027',N,N,N,N]);
 const x=add(s,seat,'hand','dm26rp4-020'),shield=s.players[seat].shields[0],initial=physical(s),link=await online(s,2824);
 const play=e.getLegalActions(link.get()).find(a=>a.kind==='play'&&a.uid===x.uid&&a.alternative);assert.ok(play,'Moon must supply the missing light civilization');await link.move(play);await link.drain();
 const done=link.get();assert.ok(done.players[seat].battle.some(y=>y.uid===x.uid));assert.equal(done.players[seat].mana.filter(y=>y.tapped).length,4);assert.equal(done.players[seat].shields.length,4);assert.ok(done.players[seat].hand.some(y=>y.uid===shield.uid));assert.equal(done.metrics[seat].triggers,0);assert.deepEqual(physical(done),initial);
});
for(const seat of[0,1])test('encrypted service Navi sacrifice replacement triggers Wild untap discard and draw once seat'+seat,async()=>{
 let s=ready(seat);const navi=add(s,seat,'battle','dm26rp4-004'),wild=add(s,seat,'battle','dm26rp4-S009',{tapped:true}),donor=add(s,seat,'battle','dm26rp4-031');give(s,seat,'hand',[N]);give(s,1-seat,'hand',[N,W,D]);
 const initial=physical(s),draws=s.players[seat].deck.length;task(s,1-seat,[{op:'Target',element:true,to:'grave'}]);pick(s,navi.uid);const link=await online(s,2824);
 await link.move(e.getLegalActions(link.get()).find(a=>a.kind==='replaceAter'&&a.uid===donor.uid));await link.drain();const done=link.get();assert.ok(done.players[seat].battle.some(y=>y.uid===navi.uid));assert.ok(done.players[seat].grave.some(y=>y.uid===donor.uid));assert.equal(done.players[seat].battle.find(y=>y.uid===wild.uid).tapped,false);assert.equal(done.players[1-seat].hand.length,2);assert.equal(done.players[seat].deck.length,draws-1);assert.deepEqual(physical(done),initial);
});
