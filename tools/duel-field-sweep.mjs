// Rotate all but the anchor seat. Each pair plays twice; never reuse a shuffle
// from another pairing. This is legal-action stress testing, NOT an AI benchmark.
import {e,data,snapshot,details,PRESETS} from '../tests/target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {librarySources} from '../dist/deck-library.js';
import {resolveChampions} from '../dist/champions.js';
import {resolveStarter25Decks} from '../dist/starter25.js';
import {resolveHeroDecks,resolveRivalDecks} from '../dist/hero-challenge.js';
import {resolveCharacterDecks} from '../dist/character-challenge.js';
import {readFileSync} from 'node:fs';
import {expectation} from './duel-observations.mjs';
import {gameOutcome} from '../dist/game-outcome.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export function field(){
 const registry=createCatalogue(snapshot,data.cards,details);
 const signature=d=>JSON.stringify(registry.resolveRows(d.cards).map(x=>[x.id,x.count]).sort());
 const {environment,new:recent,media}=librarySources({environment:resolveEnvironmentDecks(registry),signature,champions:[],saved:{}});
 const load=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'-decks.json',import.meta.url)));
 const champions=resolveChampions(load('champion'),registry);
 const decks=[...environment,...recent,...media.filter(d=>d.cards.some(x=>e.card(x.id)?.dimensionParts))];
 const seen=new Set(decks.map(signature));
 for(const d of [...media,...champions.records.filter(r=>r.playable).map(r=>r.deck)]){
  const key=signature(d);if(!seen.has(key)){decks.push(d);seen.add(key);}
 }
 decks.push(...PRESETS,...resolveStarter25Decks(registry),...resolveHeroDecks(load('hero'),registry),
  ...resolveRivalDecks(load('rival'),registry),...resolveCharacterDecks(load('character'),registry));
 assert.equal(new Set(decks.map(d=>d.id)).size,decks.length);
 for(const d of decks){assert.deepEqual(e.validateDeck(d),[],d.id);assert.equal(registry.coverage(d).unsupported,0,d.name);}
 return decks;
}
export function* fixtures(decks,rounds=19,from=0){
 const n=decks.length;
 assert.ok(n%2===0&&Number.isInteger(rounds)&&rounds>0&&rounds<n);
 assert.ok(Number.isInteger(from)&&from>=0&&from<rounds);
 for(let r=from;r<rounds;r++)for(let i=0;i<n/2;i++){
  const left=decks[(r+i)%(n-1)],right=decks[i?(n-1+r-i)%(n-1):n-1];
  for(const first of [0,1])yield {left,right,first,round:r,seed:1460000+r*n/2+i};
 }
}
const ids=s=>e.physicalCards(s).map(x=>x.uid).sort();
export function exercise({left,right,first,seed},{audit=false,capture}={}){
 const checks={covered:0,missing:{},differences:[]};
 let state=e.createGame([left,right],{first,seed}),moves=0,resumed=false;
 const initial=ids(state);assert.equal(initial.length,80);assert.equal(new Set(initial).size,80);
 let random=seed;
 const pick=rows=>rows[(random=Math.imul(1664525,random)+1013904223>>>0)%rows.length];
 const trail=[],attempts=new Map();
 let lastTurn=-1;
 try{
  while(!e.gameFinished(state)&&moves<2500&&state.turn<160){
   const actions=e.getLegalActions(state);assert.ok(actions.length,'no legal move');
   if(!resumed&&(moves===18||state.decision&&actions.length>1)){
    const saved=encodeBattleData(state);
    state=decodeBattleData(saved);
    assert.deepEqual(encodeBattleData(state),saved,'resume state');
    assert.equal(encodeBattleData(e.getLegalActions(state)),encodeBattleData(actions),'resume');
    resumed=true;
   }
   // A legal cancel can return to precisely the same choice indefinitely.
   // Limit retries in this driver only. Never remove a move from the game.
   if(lastTurn!==state.turn){attempts.clear();lastTurn=state.turn;}
   const pass=actions.find(a=>['toAttack','endTurn'].includes(a.kind));
   const key=a=>[a.kind,a.uid??a.cardId].join('/');
   const options=actions.filter(a=>!a.kind.startsWith('cancel')&&a.label!=='キャンセル'&&
    !['skipCharge','toAttack','endTurn'].includes(a.kind)&&(!pass||!attempts.has(key(a))));
   const choices=options.length?options:pass?[pass]:actions;
   const hits=choices.filter(a=>a.kind==='attack'&&a.target==='player');
   const a=state.decision?choices.reduce((x,y)=>(x.score??0)>=(y.score??0)?x:y):pick(hits.length?hits:choices);
   if(pass)attempts.set(key(a),true);
   trail.push([state.turn,state.decision?.task?.op,a.kind,a.cardId]);if(trail.length>6)trail.shift();
   const save=audit&&capture?.(state,a,moves+1);
   let verify,op,issue;
   if(audit){
    op=state.decision?.task?.op||a.kind;
    try{verify=expectation(state,a,e);}catch(error){issue=error;}
   }
   // A replacement prompt can defer the original action until its final choice.
   const before=state.actions,oldChoice=state.decision;
   e.step(state,a);moves++;
   if(state.actions===before){
    assert.ok(['drawReplacement','deckMove1365','manaPayment'].includes(state.decision?.type)&&
     (oldChoice!==state.decision||a.kind==='bayMana2061'),'action stalled');
   }else assert.equal(state.actions,before+1,'unexpected action count');
   if(audit)assert.deepEqual(ids(state),initial,'physical cards changed during action');
   if(audit){
    let passed=false;
    try{
     if(issue)throw issue;
     if(verify&&verify()!==false){checks.covered++;passed=true;}
     else checks.missing[op]=(checks.missing[op]||0)+1;
    }catch(error){
     // A failed comparison must not stop the match or count as a success.
     const at=error.stack?.match(/duel-[a-z-]*observations\.mjs:\d+/)?.[0];
     checks.differences.push({n:moves,op,kind:a.kind,card:a.cardId,at,error:error.message.slice(0,130)});
    }
    if(!passed&&save)save(state);
   }
   if(!state.decision&&state.phase==='charge')assert.deepEqual(ids(state),initial);
  }
  assert.ok(['win','draw','mutual-loss'].includes(gameOutcome(state)),state.reason||'incomplete');
  assert.deepEqual(ids(state),initial);
  assert.deepEqual(e.getLegalActions(state),[]);
  return {moves,resumed,...(audit?{checks}:{}),turn:state.turn,outcome:gameOutcome(state),winner:state.winner};
 }catch(error){return {moves,resumed,trail,error:error.message.slice(0,150)};}
}
const matchKey=({deck,rival,seed,first})=>JSON.stringify([deck,rival,first,seed]);
export function fieldProgress(decks,records,rounds=19,from=0){
 const plan=new Map(),starts=[new Set(),new Set()],done=new Set();
 for(const {left,right,seed,first,round} of fixtures(decks,rounds,from)){
  plan.set(matchKey({deck:left.id,rival:right.id,first,seed}),round);
 }
 let moves=0,resumed=0,failed=0;
 const audit={matches:0,moves:0,covered:0,missing:0,differences:0};
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 for(const row of records){
  const key=matchKey(row);
  assert.ok(plan.has(key)&&plan.get(key)===row.round&&!done.has(key),'Unscheduled or duplicate match '+key);
  if(row.error){failed++;continue;}
  assert.ok(['win','draw','mutual-loss'].includes(row.outcome)&&Number.isSafeInteger(row.moves)&&row.moves>0);
  if(row.outcome==='win')assert.ok([0,1].includes(row.winner));
  if(row.checks){
   const {covered,missing,differences}=row.checks;
   assert.ok(count(covered)&&missing&&!Array.isArray(missing)&&typeof missing==='object'&&Object.values(missing).every(count));
   assert.ok(Array.isArray(differences)&&differences.every(x=>count(x.n)&&x.n>=1&&x.n<=row.moves));
   assert.equal(new Set(differences.map(x=>x.n)).size,differences.length,'duplicate difference');
   const unchecked=Object.values(missing).reduce((total,n)=>total+n,0);
   assert.equal(covered+unchecked+differences.length,row.moves,'incomplete observation counts');
   audit.matches++;audit.moves+=row.moves;audit.covered+=covered;audit.missing+=unchecked;audit.differences+=differences.length;
  }
  starts[row.first].add(row.deck);starts[1-row.first].add(row.rival);
  moves+=row.moves;if(row.resumed===true)resumed++;
  done.add(key);
 }
 const bothStarts=decks.filter(d=>starts.every(s=>s.has(d.id))).length;
 return {done,summary:{planned:plan.size,ended:done.size,remaining:plan.size-done.size,failed,bothStarts,moves,resumed,audit}};
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 const [shard=0,shards=1,rounds=19]=process.argv.slice(2).map(Number);
 assert.ok(Number.isInteger(shard)&&Number.isInteger(shards)&&shard>=0&&shard<shards);
 const decks=field(),log=process.env.DUEL_SKIP,from=Number(process.env.DUEL_FROM_ROUND||0);
 const audit=process.env.DUEL_AUDIT==='1';
 const records=log?readFileSync(log,'utf8').split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x)):[];
 const {done,summary}=fieldProgress(decks,audit?records.filter(x=>x.checks):records,rounds,from);
 console.error(JSON.stringify(summary));
 const start=Date.now(),seconds=Number(process.env.DUEL_SECONDS||480);
 assert.ok(Number.isFinite(seconds)&&seconds>=0&&seconds<=540);
 let i=0;
 for(const game of fixtures(decks,rounds,from)){
  if((Date.now()-start)>=seconds*1000)break;
  if(i++%shards!==shard)continue;
  const {left,right,first,round,seed}=game;
  const fixture={deck:left.id,rival:right.id,first,round,seed};
  if(done.has(matchKey(fixture)))continue;
  const record=exercise(game,{audit});
  console.log(JSON.stringify({...fixture,...record}));
  if(record.error)process.exitCode=1;
 }
}
