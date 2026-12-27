import {expectation} from './duel-observations.mjs';
// Offline smoke run. Completeness of a match does not prove the text of every card.
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import assert from 'node:assert/strict';
import {e,data,snapshot,details} from '../tests/target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {librarySources} from '../dist/deck-library.js';
import {reportDiagnostic} from '../dist/duel-diagnostic.js';
const live=process.env.DUEL_DIAGNOSTIC==='1';
import {gameOutcome} from '../dist/game-outcome.js';

const registry=createCatalogue(snapshot,data.cards,details);
const signature=d=>JSON.stringify(registry.resolveRows(d.cards).map(x=>[x.id,x.count]).sort());
const {environment,new:recent,media}=librarySources({environment:resolveEnvironmentDecks(registry),signature,champions:[],saved:{}});
const assembly=media.filter(d=>d.cards.some(x=>e.card(x.id)?.dimensionParts));
const cs=process.env.DUEL_FIELD==='cs1226';
const decks=cs?(await import('./fixtures/cs-2026-12-26.json',{with:{type:'json'}})).default:[...environment,...recent,...assembly];
// The paired sweep covers all built-in decks on both starts without
// counting a reversed pair twice. Keep the historical full schedule intact.
const paired=cs||process.env.DUEL_FIELD==='paired';
if(cs){
 assert.equal(new Set(decks.map(d=>d.id)).size,36);
 for(const d of decks){
  assert.deepEqual(e.validateDeck(d),[],d.id);
  assert.equal(registry.coverage(d).unsupported,0,d.name);
 }
}else if(paired||process.env.DUEL_FIELD==='full'){
 const {resolveChampions}=await import('../dist/champions.js');
 const {readFileSync}=await import('node:fs');
 const champions=resolveChampions(JSON.parse(readFileSync(new URL('../dist/champion-decks.json',import.meta.url))),registry);
 const seen=new Set(decks.map(signature));
 for(const d of [...media,...champions.records.filter(r=>r.playable).map(r=>r.deck)]){
  const key=signature(d);
  if(!seen.has(key)){decks.push(d);seen.add(key);}
 }
 if(paired){
  const {PRESETS}=await import('../dist/decks.js');
  const {resolveStarter25Decks}=await import('../dist/starter25.js');
  const {resolveHeroDecks,resolveRivalDecks}=await import('../dist/hero-challenge.js');
  const {resolveCharacterDecks}=await import('../dist/character-challenge.js');
  const load=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'-decks.json',import.meta.url)));
  decks.push(...PRESETS,...resolveStarter25Decks(registry),
   ...resolveHeroDecks(load('hero'),registry),...resolveRivalDecks(load('rival'),registry),
   ...resolveCharacterDecks(load('character'),registry));
  assert.equal(new Set(decks.map(d=>d.id)).size,decks.length,'duplicate deck ID');
  for(const d of decks){
   assert.deepEqual(e.validateDeck(d),[],d.id);
   assert.equal(registry.coverage(d).unsupported,0,d.name);
  }
 }
}
if(process.env.DUEL_LIST==='1'){console.log(JSON.stringify(decks.map(d=>d.id)));process.exit(0);}
const checks={},unverified={},errors=[];
const checkResume=process.env.DUEL_VERIFY_RESUME==='1';
let replayedUnverified=0;
// Save consistency is useful for moves with no independent rule assertion.
// Never add these replays to checks, moves or the match count.
function replayUnverified(before,a,after){
 const restored=decodeBattleData(before);
 const legal=e.getLegalActions(restored).find(x=>x.id===a.id&&x.kind===a.kind);
 assert.deepEqual(legal,a,'selected action changed on resume');
 e.step(restored,legal);
 assert.ok(encodeBattleData(restored)===encodeBattleData(after),'outcome changed on resume');
 replayedUnverified++;
}
assert.ok(environment.length>1&&recent.length>0&&assembly.length>0);
const identities=s=>e.physicalCards(s).map(x=>x.uid).sort();
// Optional zero-based shard and shard count split long runs without changing seeds.
const shard=Number(process.argv[2]??0),shards=Number(process.argv[3]??1);
const pairs=Math.ceil(decks.length/2);
assert.ok(Number.isInteger(shard)&&Number.isInteger(shards)&&shard>=0&&shard<shards&&shards<=(paired?pairs:2*decks.length));
// Paired mode only changes the shuffle. Other modes also rotate opponents.
const round=Number(process.env.DUEL_ROUND??0);
assert.ok(Number.isInteger(round)&&round>=0&&round<decks.length-1);
// Multiplication by a coprime stride permutes the complete pool before
// pairing adjacent entries. Leave historical seed schedules untouched.
const stride=Number(process.env.DUEL_STRIDE??0);
const gcd=(a,b)=>b?gcd(b,a%b):a;
assert.ok(stride===0||(paired&&Number.isSafeInteger(stride)&&stride>0&&stride<decks.length&&gcd(stride,decks.length)===1));
const schedule=stride?decks.map((_,i)=>decks[(2*i*stride)%decks.length]):decks;
const profile=process.env.DUEL_CPU||'normal';
assert.ok(['normal','expert','endurance'].includes(profile));
if(profile!=='normal')await import('../tests/strongest-cpu-fixture.mjs');
const strong=profile==='normal'?null:await import('../dist/strongest-cpu.js');
const planOnly=process.env.DUEL_SCHEDULE==='1';
const plays={};
let resumes=0;
let count=0,failed=0,moves=0,firstWins=0;
const ids=new Set(process.argv.slice(4));
const completed=new Set();
if(process.env.DUEL_COMPLETED){
 const {readFileSync}=await import('node:fs');
 for(const line of readFileSync(process.env.DUEL_COMPLETED,'utf8').trim().split('\n')){
  if(!line.trim())continue;
  const m=JSON.parse(line);
  if(m.outcome&&!m.error&&m.covered+m.missing===m.moves&&m.alerts?.length===0)
   completed.add(JSON.stringify([m.deck,m.rival,m.first,m.seed,m.profile||'normal']));
 }
}
for(const id of ids)assert.ok(decks.some(d=>d.id===id),'Unknown deck '+id);
// For an odd pool the first deck appears twice so the last has an opponent.
for(const [i,d] of schedule.entries()){
 if(paired&&i>=pairs)break;
 const pool=round?decks:environment;
 const rival=stride?decks[((2*i+1)*stride)%decks.length]:paired?decks[(i+pairs)%decks.length]:pool[(i+1+(Math.floor(environment.length/3)+round*7)%(pool.length-1))%pool.length];
 if(ids.size&&!ids.has(d.id)&&!(paired&&ids.has(rival.id)))continue;
 assert.deepEqual(e.validateDeck(d),[],d.name);
 assert.equal(registry.coverage(d).unsupported,0,d.name);
 assert.notEqual(d.id,rival.id);
 for(const first of [0,1]){
  if((paired?i:2*i+first)%shards!==shard)continue;
  const seed=128000+i+1000*round;
  const key={deck:d.id,rival:rival.id,first,seed,profile};
  if(planOnly){console.log(JSON.stringify(key));continue;}
  if(completed.has(JSON.stringify(Object.values(key))))continue;
  let s=e.createGame([d,rival],{first,seed});
  if(strong){
   if(profile==='endurance')s.enduranceCPU=true;
   else s.strongestCPU={expert:true};
   strong.arrangeStrongestCPU(s,strong.analyzeStrongestTarget(d));
  }
  const initial=identities(s);
  assert.equal(initial.length,80);assert.equal(new Set(initial).size,80);
  let n=0,assemblies=0,resumed=false;
  const trail=[],monitor={state:s},alerts=new Set();
  let covered=0,missing=0;
  const startErrors=errors.length;
  try{
   while(!e.gameFinished(s)&&n<2500&&s.turn<160){
    const legal=e.getLegalActions(s);
    if(round&&!resumed&&s.decision&&legal.length>1){
     const restored=decodeBattleData(encodeBattleData(s));
     assert.equal(encodeBattleData(e.getLegalActions(restored)),encodeBattleData(legal),'choices changed on resume');
     s=restored;resumed=true;resumes++;
    }
    if(live){
     monitor.state=s;
     const issue=reportDiagnostic(monitor,null,legal);
     if(issue)alerts.add(issue);
    }
    const a=e.chooseAI(s);
    trail.push([s.turn,s.phase,s.decision?.type,a?.kind,a?.cardId,a?.id]);if(trail.length>8)trail.shift();
    assert.ok(a&&legal.some(x=>x.id===a.id&&x.kind===a.kind&&x.player===a.player&&x.uid===a.uid&&x.target===a.target&&x.shield===a.shield),'CPU did not choose a current legal move');
    plays[a.kind]=(plays[a.kind]||0)+1;
    if(a.alternative==='combatKing'&&e.card(a.cardId)?.dimensionParts)assemblies++;
    const op=s.decision?.task?.op||a.kind,verify=expectation(s,a,e);
    const before=checkResume||process.env.DUEL_TRACE==='1'?encodeBattleData(s):null;
    e.step(s,a);n++;moves++;
    try{
     if(verify&&verify()!==false){checks[a.kind]=(checks[a.kind]||0)+1;covered++;}
     else{
      missing++;
      if(process.env.DUEL_TRACE==='1'){
       const old=decodeBattleData(before);
       console.error(JSON.stringify({missing:op,n,seed,task:old.decision?.task,action:a,value:old.decision?.choices?.[a.choice]?.value,next:s.decision?.task,log:s.log.slice(old.log.length).map(x=>x.text)}));
      }
      unverified[op]=(unverified[op]||0)+1;
      if(checkResume)replayUnverified(before,a,s);
     }
    }catch(error){
     if(process.env.DUEL_TRACE==='1'){
      const old=decodeBattleData(before);
      console.error(JSON.stringify({n,seed,op,task:old.decision?.task,value:old.decision?.choices?.[a.choice]?.value,next:s.decision?.task,log:s.log.slice(old.log.length).map(row=>row.text)}));
     }
     errors.push({id:d.id,first,seed,n,kind:a.kind,op,card:a.cardId,at:error.stack?.split('\n').find(line=>line.includes('/tools/duel-'))?.split('/tools/').pop()?.replace(')',''),error:error.message.slice(0,140)});}
    if(!s.decision&&!s.attack&&s.phase==='charge')assert.deepEqual(identities(s),initial);
   }
   assert.ok(['win','draw','mutual-loss'].includes(gameOutcome(s)),s.reason||'incomplete');
   assert.deepEqual(identities(s),initial);
   assert.deepEqual(e.getLegalActions(s),[]);
   assert.equal(e.chooseAI(s),null);
   count++;firstWins+=Number(s.winner===first);
   console.log(JSON.stringify({...key,ai:e.AI_VERSION,resumed,winner:s.winner,turn:s.turn,moves:n,covered,missing,assemblies,...(errors.length>startErrors?{differences:errors.slice(startErrors)}:{}),...(live?{alerts:[...alerts]}:{}),outcome:gameOutcome(s)}));
  }catch(error){
   failed++;
   console.error(JSON.stringify({...key,ai:e.AI_VERSION,resumed,trail,turn:s.turn,moves:n,phase:s.phase,decision:s.decision?.type,op:s.decision?.task?.op,error:error.message.slice(0,210)}));
  }
 }
}
if(planOnly)process.exit(0);
if(errors.length){console.error(JSON.stringify(errors));process.exitCode=1;}
console.log(JSON.stringify({checks,unverified,...(checkResume?{replayedUnverified}:{}),errors:errors.length,decks:decks.length}));
console.log(JSON.stringify({ai:e.AI_VERSION,round,stride,resumes,shard,shards,environment:environment.length,new:recent.length,assembly:assembly.length,count,failed,moves,firstWins,kinds:Object.keys(plays).length}));
if(failed)process.exitCode=1;
