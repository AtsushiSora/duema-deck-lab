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
if(process.env.DUEL_FIELD==='full'){
 const {resolveChampions}=await import('../dist/champions.js');
 const {readFileSync}=await import('node:fs');
 const champions=resolveChampions(JSON.parse(readFileSync(new URL('../dist/champion-decks.json',import.meta.url))),registry);
 const seen=new Set(decks.map(signature));
 for(const d of [...media,...champions.records.filter(r=>r.playable).map(r=>r.deck)]){
  const key=signature(d);
  if(!seen.has(key)){decks.push(d);seen.add(key);}
 }
}
// Compare concrete transitions with their expected postconditions. Count each
// checked move once. An unrecognized action is never a passing observation.
function expectation(s,a){
 const own=s.players[a.player],turn=s.turn;
 if(!s.decision&&['toAttack','skipCharge'].includes(a.kind)){
  const target=a.kind==='toAttack'?'attack':'main';
  return ()=>{assert.equal(s.phase,target);assert.equal(s.turn,turn);assert.equal(s.active,a.player);};
 }
 if(a.kind==='charge'&&a.origin!=='grave'&&!s.decision){
  const x=own.hand.find(c=>c.uid===a.uid);assert.ok(x);
  const count=s.metrics[a.player].charges,printed=e.card(x),colors=e.manaCivilizations(printed);
  // Compare the printed hand-to-mana trigger independently of the engine flag.
  const untaps=/自分の手札からマナゾーンに置いた時、アンタップする/.test(printed.text);
  return ()=>{
   assert.equal(s.metrics[a.player].charges,count+1);
   assert.equal(own.hand.some(c=>c.uid===a.uid),false);
   if(turn===1&&s.players.every(p=>!p.battle.length)&&!s.decision){
    const mana=own.mana.find(c=>c.uid===a.uid);
    assert.ok(mana);assert.equal(!!mana.tapped,colors.length>1&&!untaps,printed.name);
   }
  };
 }
 if(a.kind==='attack'&&!s.decision){
  const source=own.battle.find(x=>x.uid===a.uid);assert.ok(source);
  if(a.target!=='player')assert.ok(s.players[1-a.player].battle.some(c=>c.uid===a.target));
  const prior=s.actions;
  return ()=>{
   if(s.attack){assert.equal(s.active,a.player);assert.equal(s.turn,turn);}
   assert.ok(s.actions>prior);
  };
 }
}
if(process.env.DUEL_LIST==='1'){console.log(JSON.stringify(decks.map(d=>d.id)));process.exit(0);}
const checks={},errors=[];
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
    const verify=expectation(s,a);
    e.step(s,a);n++;moves++;
    if(verify){
     checks[a.kind]=(checks[a.kind]||0)+1;
     try{verify();}catch(error){errors.push({id:d.id,first,seed,n,kind:a.kind,card:a.cardId,error:error.message.slice(0,140)});}
    }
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
if(errors.length){console.error(JSON.stringify(errors.slice(0,4)));process.exitCode=1;}
console.log(JSON.stringify({checks,errors:errors.length,decks:decks.length}));
console.log(JSON.stringify({ai:e.AI_VERSION,round,resumes,shard,shards,environment:environment.length,new:recent.length,assembly:assembly.length,count,failed,moves,firstWins,kinds:Object.keys(plays).length}));
if(failed)process.exitCode=1;
