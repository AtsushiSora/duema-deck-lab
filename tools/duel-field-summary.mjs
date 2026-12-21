// Validate a complete run, including the game indices and both first-player orders.
// Usage: node tools/duel-field-summary.mjs tmp/field/*.jsonl
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {ENGINE_VERSION,AI_VERSION} from '../dist/engine.js';
import {ENVIRONMENT_LISTS} from '../dist/environment.js';

const lists=ENVIRONMENT_LISTS.map(d=>d.id);
const games=process.argv.slice(2).flatMap(file=>readFileSync(file,'utf8').trim().split('\n').filter(Boolean).map(line=>JSON.parse(line)));
const tests=144,seen=new Set(),stats=new Map(),events={},winners={},failures=[];
assert.equal(lists.length,24);
for(const g of games){
 const {index:i,first,seed,decks,passed}=g;
 assert.ok(Number.isInteger(i)&&i>=0&&i<tests&&!seen.has(i),'Bad or duplicate match '+i);
 seen.add(i);
 assert.equal(g.engine,ENGINE_VERSION);
 assert.equal(g.ai,AI_VERSION);
 assert.equal(first,i%2);
 assert.equal(seed,952100+Math.floor(i/2));
 const j=Math.floor(i/2)%24;
 assert.deepEqual(decks,[lists[j],lists[(j+[1,5,11][Math.floor(i/48)])%24]]);
 if(passed!==true){failures.push(i);continue;}
 assert.ok(['win','draw','mutual-loss'].includes(g.outcome)&&g.actions>0);
 const result=g.outcome==='win'?(g.winner===first?'first':'second'):g.outcome;
 winners[result]=(winners[result]||0)+1;
 for(const d of decks)stats.set(d,(stats.get(d)||0)+1);
 for(const [key,n] of Object.entries(g.events))events[key]=(events[key]||0)+n;
}
const missing=Array.from({length:tests},(_,i)=>i).filter(i=>!seen.has(i));
const passed=games.length-failures.length;
const summary={engine:ENGINE_VERSION,ai:AI_VERSION,passed,tests,percent:+(100*passed/tests).toFixed(2),
 targetMet:passed>=0.95*tests,missing,failures,winners,events,passesByDeck:Object.fromEntries(stats),
 actions:games.reduce((sum,g)=>sum+(g.actions||0),0)};
console.log(JSON.stringify(summary,null,2));
if(!summary.targetMet||missing.length||failures.length)process.exitCode=1;
