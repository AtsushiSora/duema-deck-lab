// A reproducible CPU smoke test. Never feed these results to the human ruling score.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as engine from '../dist/engine.js';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {offlineDecks} from '../dist/offline-decks.js';
import {reportDiagnostic} from '../dist/duel-diagnostic.js';
import {gameOutcome} from '../dist/game-outcome.js';
import {decodeBattleData,encodeBattleData} from '../dist/battle-insights.js';

const read=file=>JSON.parse(readFileSync(new URL('../dist/'+file+'.json',import.meta.url)));
const {cards}=read('cards');
engine.setCards(cards);
engine.setRandomSource(null);
const tournament=resolveEnvironmentDecks(createCatalogue(read('catalogue'),cards,read('details')));
const decks=[...tournament,...offlineDecks];
assert.ok(tournament.length&&offlineDecks.length);
assert.equal(new Set(decks.map(d=>d.id)).size,decks.length);
const frequency=new Map(),played=new Set();
for(const deck of decks){
 assert.deepEqual(engine.validateDeck(deck),[],deck.id);
 for(const id of new Set(deck.cards.map(row=>row.id)))frequency.set(id,(frequency.get(id)||0)+1);
}
const common=[...frequency].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en')).slice(0,10);
const ids=s=>engine.physicalCards(s).map(c=>c.uid).sort();
// A separate run samples legal choices that the CPU policy would not normally make.
const audit=process.argv.includes('--audit');
const exercise=audit?(await import('./duel-field-sweep.mjs')).exercise:null;
let completed=0,actions=0,resumes=0,checked=0,missing=0,differences=0;
// Vary both opponent and deal for independent follow-up checks. Preserve the original run by default.
const series=Number(process.env.DUEL_SERIES??0);
assert.ok(Number.isSafeInteger(series)&&series>=0&&series<decks.length-1,'DUEL_SERIES must be a valid rotation');
const gap=1+(Math.floor((decks.length-1)/2)-1+series)%(decks.length-1);
const baseSeed=980100+series*decks.length;
for(const [i,d] of decks.entries()){
 // Each deck gets a different opponent on the play and on the draw.
 const pair=[d,decks[(i+gap)%decks.length]],seed=baseSeed+i;
 if(audit){
  const row=exercise({left:pair[0],right:pair[1],seed,first:0},{audit:true});
  if(row.error){console.error({pair:pair.map(d=>d.id),seed,error:row.error});process.exitCode=1;continue;}
  const {covered,missing:unknown,differences:errors}=row.checks;
  const unchecked=Object.values(unknown).reduce((n,k)=>n+k,0);
  assert.equal(covered+unchecked+errors.length,row.moves);
  completed++;actions+=row.moves;resumes+=Number(row.resumed);
  checked+=covered;missing+=unchecked;differences+=errors.length;
  if(unchecked||errors.length){console.error({pair:pair.map(d=>d.id),seed,unknown,errors});process.exitCode=1;}
  continue;
 }
 const battle={state:engine.createGame(pair,{seed,first:0})};
 let state=battle.state;
 try{
  const initial=ids(state);
  assert.equal(new Set(initial).size,80);
  for(let n=0;!engine.gameFinished(state);n++){
   assert.ok(n<2500&&state.turn<160,'no result within bounds');
   const legal=engine.getLegalActions(state);
   assert.equal(reportDiagnostic(battle,null,legal),null);
   const a=engine.chooseAI(state);
   assert.ok(a&&legal.some(candidate=>JSON.stringify(candidate)===JSON.stringify(a)),'illegal CPU choice');
   if(a.cardId&&a.kind==='play')played.add(a.cardId);
   engine.step(state,a);actions++;
   assert.equal(state.actions,n+1);
   assert.deepEqual(ids(state),initial,'card integrity');
   if(state.actions%32===0&&!engine.gameFinished(state)){
    const saved=encodeBattleData(state);
    state=battle.state=decodeBattleData(saved);resumes++;
    assert.deepEqual(encodeBattleData(state),saved);
   }
  }
  assert.ok(['win','draw','mutual-loss'].includes(gameOutcome(state)));
  assert.equal(reportDiagnostic(battle,null,[]),null);
  assert.equal(engine.getLegalActions(state).length,0);
  completed++;
 }catch(error){
  process.exitCode=1;
  console.error({decks:pair.map(x=>x.id),seed,turn:state.turn,step:state.actions,error:error.message.slice(0,180)});
 }
}
console.log(JSON.stringify({engine:engine.ENGINE_VERSION,ai:engine.AI_VERSION,tournament:tournament.length,
 offline:offlineDecks.length,series,gap,baseSeed,scheduled:decks.length,completed,actions,resumes,
 ...(audit?{checked,missing,differences}:{common:common.map(([id,lists])=>({id,lists,played:played.has(id)}))})},null,2));
