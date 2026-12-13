import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {e,ready,add,give,physical,restore,online,N,L,W,D,F} from './requested-rest-preview-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {createCatalogue} from '../dist/catalogue.js';import {resolveEnvironmentDecks} from '../dist/environment.js';
const manifest=JSON.parse(fs.readFileSync('tools/card-review-cases2825.json')),data=JSON.parse(fs.readFileSync('dist/cards.json')),catalogue=createCatalogue(JSON.parse(fs.readFileSync('dist/catalogue.json')),data.cards,JSON.parse(fs.readFileSync('dist/details.json'))),decks=new Map(resolveEnvironmentDecks(catalogue).map(d=>[d.id,d]));e.setRandomSource(null);
const dir='tmp/duema-older-cards2825';fs.mkdirSync(dir,{recursive:true});
function check(s,initial,label){
 assert.deepEqual(physical(s),initial,label+' physical cards');const before=encodeBattleData(s),actions=e.getLegalActions(s);assert.equal(encodeBattleData(s),before,label+' legal action purity');const copy=restore(s);assert.deepEqual(e.getLegalActions(copy),actions,label+' encrypted saved continuation');return copy;
}
for(const seat of[0,1])for(const [index,row] of manifest.cards.entries())for(const face of row.faces)test('older entry group'+(index<36?'A':'B')+' seat'+seat+' '+row.id+' face'+face,()=>{
 let s=ready(seat);give(s,seat,'mana',Array(8).fill([N,L,W,D,F]).flat());give(s,seat,'hand',[]);give(s,seat,'grave',[N,W,D,F]);give(s,1-seat,'grave',[N,W,D,F]);
 const x=add(s,seat,'hand',row.id);for(const id of[N,L,W,D,F])add(s,seat,'hand',id);for(const p of[0,1]){add(s,p,'battle',N,{entered:0});add(s,p,'battle','dm01-082',{entered:0});}
 const initial=physical(s),name='entry-'+seat+'-'+row.id+'-'+face;fs.writeFileSync(dir+'/'+name+'-latest.json',encodeBattleData(s));
 const action=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===x.uid&&(a.face||0)===face&&!a.alternative&&!a.manaPermit);assert.ok(action,row.name+' can use its ordinary paid face');e.step(s,action);s=check(s,initial,name+' after play');let decisions=0;
 while(s.decision&&!e.gameFinished(s)){assert.ok(decisions++<180,'effect choices must resolve');fs.writeFileSync(dir+'/'+name+'-latest.json',encodeBattleData(s));const a=e.chooseHeuristicAI(s);assert.ok(a,'entry effect offers a choice');e.step(s,a);s=check(s,initial,name+' decision'+decisions);}
 assert.deepEqual(physical(s),initial);fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify({id:row.id,name:row.name,seat,face,decisions,status:'passed',physicalCards:initial.length}));
});
for(const [pairIndex,pairIds] of manifest.pairs.entries())for(const first of[0,1])test('older full pair'+pairIndex+' first'+first,()=>{
 const pair=pairIds.map(id=>decks.get(id));for(const d of pair)assert.deepEqual(e.validateDeck(d),[]);const inputs=structuredClone(pair),seed=282500+pairIndex*100+first;let s=e.createGame(pair,{seed,first});const initial=physical(s),played=new Set(),kinds={},name='game-'+pairIndex+'-'+first;let resumedFrom=0;
 if(process.env.DUEMA_REVIEW_RESUME){const loaded=decodeBattleData(fs.readFileSync(process.env.DUEMA_REVIEW_RESUME,'utf8'));assert.equal(loaded.seed,seed);assert.equal(loaded.first,first);assert.equal(loaded.version,s.version);assert.deepEqual(physical(loaded),initial);assert.deepEqual(loaded.players.map(p=>p.name),s.players.map(p=>p.name));resumedFrom=loaded.actions;s=loaded;}
 for(let n=resumedFrom;!e.gameFinished(s)&&n<1100;n++){
  if(n%10===0)fs.writeFileSync(dir+'/'+name+'-latest.json',encodeBattleData(s));const before=e.getLegalActions(s);assert.ok(before.length,'nonterminal match has legal actions');const a=n<12?e.chooseAI(s):e.chooseHeuristicAI(s);assert.ok(a,'policy returns an action');assert.ok(before.some(x=>JSON.stringify(x)===JSON.stringify(a)),'policy action is legal');if(a.cardId)played.add(a.cardId);kinds[a.kind]=(kinds[a.kind]||0)+1;
  e.step(s,a);assert.deepEqual(physical(s),initial,'physical cards after action'+n);
  if(s.decision||n%9===8){const original=decodeBattleData(encodeBattleData(s)),copy=restore(s),next=e.getLegalActions(s)[0];if(next&&!e.gameFinished(s)){e.step(original,next);e.step(copy,next);assert.equal(encodeBattleData(original),encodeBattleData(copy),'raw save and encrypted save resolve same action identically');}s=check(s,initial,name+' action'+n);}
 }
 assert.ok(e.gameFinished(s),'must finish within1100 actions');assert.deepEqual(pair,inputs);fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify({name,pairIndex,pairIds,first,seed,resumedFrom,status:'passed',winner:s.winner,outcome:s.outcome??null,reason:s.reason,actions:s.actions,turn:s.turn,physicalCards:initial.length,played:[...played],kinds},null,2));
});

for(const seat of[0,1])test('older encrypted Umakin extra2 retains eight-mana payment and all three hand/mana pairs seat'+seat,async()=>{
 const s=ready(seat);give(s,seat,'mana',[W,N,W,N,W,N,W,N]);give(s,seat,'hand',[]);const x=add(s,seat,'hand','dmrp13-s08'),rock=add(s,1-seat,'battle','dm24ex1-058'),initial=physical(s),before=s.players[seat].deck.length,io=await online(s,2825);
 const a=e.getLegalActions(io.get()).find(a=>a.uid===x.uid&&a.g1411BuzzN===2);assert.ok(a);assert.equal(a.cost,8);await io.move(a);await io.drain();const done=io.get();assert.ok(done.players[seat].battle.some(y=>y.uid===x.uid));assert.ok(done.players[1-seat].battle.some(y=>y.uid===rock.uid));assert.equal(done.players[seat].deck.length,before-6);assert.equal(done.players[seat].hand.length,3);assert.equal(done.players[seat].mana.length,11);assert.ok(done.players[seat].mana.every(y=>y.tapped));assert.deepEqual(physical(done),initial);
});
for(const seat of[0,1])test('older encrypted Arking retains one base per zone and both extra EXLife shields after manual payment seat'+seat,async()=>{
 const s=ready(seat);give(s,seat,'mana',Array(4).fill([N,L,W,D,F]).flat());give(s,seat,'grave',[W]);give(s,seat,'hand',[]);const graveBase=s.players[seat].grave[0],battleBase=add(s,seat,'battle',N),manaIds=new Set(s.players[seat].mana.map(y=>y.uid)),x=add(s,seat,'hand','dm22ex2-S15'),initial=physical(s),shields=s.players[seat].shields.length,io=await online(s,2825);
 const a=e.getLegalActions(io.get()).find(a=>a.kind==='play'&&a.uid===x.uid&&!a.alternative);assert.ok(a);await io.move(a);await io.drain();const done=io.get(),host=done.players[seat].battle.find(y=>y.uid===x.uid);assert.ok(host);assert.equal(host.under.length,3);assert.ok(host.under.some(y=>y.uid===graveBase.uid)&&host.under.some(y=>y.uid===battleBase.uid));assert.equal(host.under.filter(y=>manaIds.has(y.uid)).length,1);assert.equal(done.players[seat].shields.length,shields+2);assert.equal(e.exLifeShields(done,seat,host).length,2);assert.deepEqual(physical(done),initial);
});
