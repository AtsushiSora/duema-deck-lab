// Offline smoke run. Completeness of a match does not prove the text of every card.
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import assert from 'node:assert/strict';
import {e,data,snapshot,details} from '../tests/target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {librarySources} from '../dist/deck-library.js';
import {gameOutcome} from '../dist/game-outcome.js';

const registry=createCatalogue(snapshot,data.cards,details);
const signature=d=>JSON.stringify(registry.resolveRows(d.cards).map(x=>[x.id,x.count]).sort());
const {environment,new:recent,media}=librarySources({environment:resolveEnvironmentDecks(registry),signature,champions:[],saved:{}});
const assembly=media.filter(d=>d.cards.some(x=>e.card(x.id)?.dimensionParts));
const decks=[...environment,...recent,...assembly];
assert.ok(environment.length>1&&recent.length>0&&assembly.length>0);
const identities=s=>e.physicalCards(s).map(x=>x.uid).sort();
// Optional zero-based shard and shard count split long runs without changing seeds.
const shard=Number(process.argv[2]??0),shards=Number(process.argv[3]??1);
assert.ok(Number.isInteger(shard)&&Number.isInteger(shards)&&shard>=0&&shard<shards&&shards<=2*decks.length);
// Each additional round changes both the opponent and shuffle. Keep both starts paired.
const round=Number(process.env.DUEL_ROUND??0);
assert.ok(Number.isInteger(round)&&round>=0&&round<decks.length-1);
const plays={};
let resumes=0;
let count=0,failed=0,moves=0,firstWins=0;
const ids=new Set(process.argv.slice(4));
for(const id of ids)assert.ok(decks.some(d=>d.id===id),'Unknown deck '+id);
for(const [i,d] of decks.entries()){
 if(ids.size&&!ids.has(d.id))continue;
 assert.deepEqual(e.validateDeck(d),[],d.name);
 assert.equal(registry.coverage(d).unsupported,0,d.name);
 const pool=round?decks:environment;
 const rival=pool[(i+1+(Math.floor(environment.length/3)+round*7)%(pool.length-1))%pool.length];
 assert.notEqual(d.id,rival.id);
 for(const first of [0,1]){
  if((2*i+first)%shards!==shard)continue;
  const seed=128000+i+1000*round;
  let s=e.createGame([d,rival],{first,seed});
  const initial=identities(s);
  assert.equal(initial.length,80);assert.equal(new Set(initial).size,80);
  let n=0,assemblies=0,resumed=false;
  const trail=[];
  try{
   while(!e.gameFinished(s)&&n<2500&&s.turn<160){
    const legal=e.getLegalActions(s);
    if(round&&!resumed&&s.decision&&legal.length>1){
     const restored=decodeBattleData(encodeBattleData(s));
     assert.equal(encodeBattleData(e.getLegalActions(restored)),encodeBattleData(legal),'choices changed on resume');
     s=restored;resumed=true;resumes++;
    }
    const a=e.chooseAI(s);
    trail.push([s.turn,s.phase,s.decision?.type,a?.kind,a?.cardId,a?.id]);if(trail.length>8)trail.shift();
    assert.ok(a&&legal.some(x=>x.id===a.id&&x.kind===a.kind&&x.player===a.player&&x.uid===a.uid&&x.target===a.target&&x.shield===a.shield),'CPU did not choose a current legal move');
    plays[a.kind]=(plays[a.kind]||0)+1;
    if(a.alternative==='combatKing'&&e.card(a.cardId)?.dimensionParts)assemblies++;
    e.step(s,a);n++;moves++;
    if(!s.decision&&!s.attack&&s.phase==='charge')assert.deepEqual(identities(s),initial);
   }
   assert.ok(['win','draw','mutual-loss'].includes(gameOutcome(s)),s.reason||'incomplete');
   assert.deepEqual(identities(s),initial);
   assert.deepEqual(e.getLegalActions(s),[]);
   assert.equal(e.chooseAI(s),null);
   count++;firstWins+=Number(s.winner===first);
   console.log(JSON.stringify({deck:d.id,rival:rival.id,first,seed,resumed,winner:s.winner,turn:s.turn,moves:n,assemblies,outcome:gameOutcome(s)}));
  }catch(error){
   failed++;
   console.error(JSON.stringify({deck:d.id,rival:rival.id,first,seed,trail,turn:s.turn,moves:n,phase:s.phase,decision:s.decision?.type,op:s.decision?.task?.op,error:error.message.slice(0,210)}));
  }
 }
}
console.log(JSON.stringify({ai:e.AI_VERSION,round,resumes,shard,shards,environment:environment.length,new:recent.length,assembly:assembly.length,count,failed,moves,firstWins,kinds:Object.keys(plays).length}));
if(failed)process.exitCode=1;
