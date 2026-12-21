// Run the published duel engine on fixed, intact tournament and practice lists.
// A pass certifies the checked invariants, not agreement with every printed ruling.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as e from '../dist/engine.js';
import {gameOutcome} from '../dist/game-outcome.js';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {encodeBattleData as save,decodeBattleData as load} from '../dist/battle-insights.js';

const read=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'.json',import.meta.url)));
const {cards}=read('cards');
e.setCards(cards);
e.setRandomSource(null);
const decks=resolveEnvironmentDecks(createCatalogue(read('catalogue'),cards,read('details')));
assert.equal(decks.length,24,'Revisit schedule when environment lists change');
for(const d of decks)assert.deepEqual(e.validateDeck(d),[],d.id);
const ids=s=>e.physicalCards(s).map(c=>c.uid).sort();
const schedule=[];
for(const gap of [1,5,11])for(let i=0;i<decks.length;i++){
 const pair=[decks[i],decks[(i+gap)%decks.length]];
 const seed=952100+schedule.length/2;
 for(const first of [0,1])schedule.push({pair,seed,first});
}
function run(index){
 const {pair,seed,first}=schedule[index],original=structuredClone(pair);
 const row={index,seed,first,decks:pair.map(d=>d.id),ai:e.AI_VERSION,engine:e.ENGINE_VERSION};
 let s;
 const start=performance.now(),events={};
 try{
  s=e.createGame(pair,{seed,first});
  const initial=ids(s);
  assert.equal(initial.length,80);
  assert.equal(new Set(initial).size,initial.length);
  assert.equal(s.active,first);
  const replay=e.createGame(pair,{seed,first});
  const history=[];
  while(!e.gameFinished(s)){
   assert.ok(s.actions<2500&&s.turn<160,'No result within engine bounds');
   const before=save(s),actions=e.getLegalActions(s);
   assert.ok(actions.length,'No legal moves');
   const a=e.chooseAI(s);
   assert.ok(a,'Missing CPU choice');
   assert.ok(actions.some(x=>JSON.stringify(x)===JSON.stringify(a)),'Illegal move');
   assert.ok(save(s)===before,'CPU modified game before move');
   const type=s.decision?.type;
   if(type)events[type]=(events[type]||0)+1;
   if(a.kind==='breakShields'&&a.shields.length>1)events.multiBreak=(events.multiBreak||0)+1;
   history.push(a.id);
   e.step(s,a);
   assert.equal(s.actions,history.length,'Action counter');
   assert.deepEqual(ids(s),initial,'Physical cards changed');
   if(history.length%16===0&&!e.gameFinished(s))s=load(save(s));
  }
  const outcome=gameOutcome(s);
  assert.ok(['win','draw','mutual-loss'].includes(outcome),'No definitive result');
  assert.equal(e.getLegalActions(s).length,0);
  assert.equal(s.decision,null);
  if(s.reason==='ダイレクトアタックが成立'){
   assert.equal(s.active,s.winner);
   assert.equal(s.players[1-s.winner].shields.length,0);
  }
  if(s.reason.endsWith('の山札がなくなった'))assert.equal(s.players[1-s.winner].deck.length,0);
  for(const id of history)e.step(replay,id);
  // Object key order may differ after reloading. Keep arrays and game values exact.
  assert.deepEqual(load(save(replay)),load(save(s)),'Replay diverged after save/resume');
  assert.deepEqual(pair,original);
  Object.assign(row,{passed:true,outcome,winner:s.winner,reason:s.reason});
 }catch(error){
  Object.assign(row,{passed:false,error:error.message.slice(0,320),decision:s?.decision?.type,op:s?.decision?.task?.op,log:s?.log.slice(-3).map(l=>l.text)});
  process.exitCode=1;
 }
 return {...row,turn:s?.turn,actions:s?.actions,events,ms:Math.round(performance.now()-start)};
}
const indices=process.argv.slice(2).map(Number);
assert.ok(indices.length&&indices.every(i=>Number.isInteger(i)&&schedule[i]),'Provide match indices 0..143');
for(const i of indices)console.log(JSON.stringify(run(i)));
