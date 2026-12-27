import assert from 'node:assert/strict';
import {e,data,details,snapshot,resolveOriginalTournamentDecks} from './target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveStarter25Decks} from '../dist/starter25.js';
const registry=createCatalogue(snapshot,data.cards,details),starters=resolveStarter25Decks(registry),target=starters[19],opponents=[starters[4],starters[5],starters[21],...resolveOriginalTournamentDecks(registry)];
export const lineup=[target,...opponents];
export const workerData={cards:data.cards,deck:target,opponents:lineup,count:20,first:'random',seed:2020};
export function replay(other,seed){
 const s=e.createGame([target,other],{seed,first:seed%2});
 while(s.winner===null&&s.actions<3000){
  const a=e.chooseAI(s);
  assert.ok(a);
  e.step(s,a);
  const all=e.physicalCards(s);
  assert.equal(all.length,80,'80 seed '+seed+' action '+s.actions);
  assert.equal(new Set(all.map(x=>x.uid)).size,80);
 }
 assert.notEqual(s.winner,null);
 assert.deepEqual(e.runGame([target,other],{seed,first:seed%2}),s);
 return s.actions;
}
export function randomMoves(seed){
 const s=e.createGame([target,seed%3?opponents[seed%opponents.length]:target],{seed:seed*211,first:seed%2}),r={rng:seed};
 let n=0;
 for(;n<650&&s.winner===null;n++){
  const opts=e.getLegalActions(s);
  assert.ok(opts.length,'deadlock '+seed+' '+n);
  e.step(s,opts[Math.floor(e.random(r)*opts.length)]);
  const all=e.physicalCards(s);
  assert.equal(all.length,80);
  assert.equal(new Set(all.map(x=>x.uid)).size,80);
  const restored=JSON.parse(JSON.stringify(s));
  assert.deepEqual(e.getLegalActions(restored),e.getLegalActions(s));
  assert.deepEqual(e.chooseAI(restored),e.chooseAI(s));
 }
 assert.notEqual(s.winner,null,'no result after 650 actions at seed '+seed);
 return n;
}
