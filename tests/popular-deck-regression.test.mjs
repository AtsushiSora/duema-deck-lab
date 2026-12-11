import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as e from '../dist/engine.js';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
const read=f=>JSON.parse(fs.readFileSync(new URL('../dist/'+f+'.json',import.meta.url)));
const data=read('cards'),registry=createCatalogue(read('catalogue'),data.cards,read('details'));
e.setCards(data.cards);e.setRandomSource(null);
const decks=new Map(resolveEnvironmentDecks(registry).map(d=>[d.id,d]));
// Curated existing tournament/practice snapshots, not a claim about current popularity.
const pairs=[['env-gp2026-grimoire','env-gp2026-pinky'],['env-scs9-niigata-rose','env-gospel-practice']];
for(const [left,right]of pairs)for(const first of[0,1])test('paired deck opening and saved continuation '+left+' / '+right+' first='+first,()=>{
 const pair=[decks.get(left),decks.get(right)],original=structuredClone(pair);for(const d of pair)assert.deepEqual(e.validateDeck(d),[]);
 let s=e.createGame(pair,{seed:277400+first,first});const ids=e.physicalCards(s).map(x=>x.uid).sort();
 for(let n=0;n<32&&!e.gameFinished(s);n++){
  const before=e.getLegalActions(s);assert.ok(before.length,'a nonterminal game must offer an action');const a=e.chooseHeuristicAI(s);assert.ok(a,'the chosen decks must not require out-of-app input');assert.ok(before.some(x=>JSON.stringify(x)===JSON.stringify(a)));
  e.step(s,a);assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);
  if(n%8===7){const copy=decodeBattleData(encodeBattleData(s));assert.deepEqual(e.getLegalActions(copy),e.getLegalActions(s));const next=e.getLegalActions(s)[0];if(next){const one=decodeBattleData(encodeBattleData(s));e.step(one,next);e.step(copy,next);assert.equal(encodeBattleData(copy),encodeBattleData(one));}s=decodeBattleData(encodeBattleData(s));}
 }
 assert.deepEqual(pair,original);assert.ok(s.actions>0);assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);
});
