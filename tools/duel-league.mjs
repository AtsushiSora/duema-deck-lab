// Offline only. See tools/duel-league.md for seed and pass criteria.
import assert from 'node:assert/strict';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
import {gameOutcome} from '../dist/game-outcome.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import * as e from '../dist/engine.js';
import {readFileSync} from 'node:fs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {resolveChampions} from '../dist/champions.js';
import {resolveStarter25Decks} from '../dist/starter25.js';
import {PRESETS} from '../dist/decks.js';
const read=file=>JSON.parse(readFileSync(new URL('../'+file+'.json',import.meta.url)));
const data=read('dist/cards').cards;
e.setCards(data);
const registry=createCatalogue(read('dist/catalogue'),data,read('dist/details'));
const env=resolveEnvironmentDecks(registry);
const champions=resolveChampions(read('dist/champion-decks'),registry).records.filter(r=>r.playable).map(r=>r.deck);
const products=resolveStarter25Decks(registry);
const small=(id,name,ids,counts)=>({id,name,format:'original',cards:ids.map((id,i)=>({id,count:counts[i]}))});
const red=small('dm24sd1','攻めの王道',['dmrp18-km2','dmrp06-m01','dmrp02-m02','dm22rp1-006','dmrp07-008','dmrp01-024','dm22rp2-043','dmrp18-083','dmrp01-084','dmrp19-084','dmrp18-085','dm01-100'],[4,1,2,4,4,2,4,4,4,3,4,4]);
const white=small('dm24sd2','守りの王道',['dmrp09-s03','dmex16-021','dmrp05-002','dmbd09-009','dmr18-012','dm16-007','dmex16-072','dm22ex1-062','dm23rp2-045','dm23rp1-070','dmr05-110'],[4,2,4,2,4,4,4,4,4,4,4]);
const recipes=read('guide/starter-recipes');
// Two retail starters, two guide lists, the full 25-deck set, three practice decks.
const starters=[red,white,...[17,18].map(i=>({...recipes[i],id:'starter-'+i,format:'original'})),...products,...PRESETS];
assert.deepEqual([env.length,champions.length,starters.length],[24,40,32]);
for(const d of [...env,...champions,...starters])assert.deepEqual(e.validateDeck(d),[],d.id);
e.setRandomSource(null);
const schedule=[];
function pair(group,left,right,easy){
 const seed=963200+schedule.length/2;
 for(const first of [0,1])schedule.push({index:schedule.length,group,seed,first,easy,decks:[left.id,right.id],pair:[left,right]});
}
// All unique pairs, both starting orders. Rotate the seat that runs the beginner policy.
for(let i=0;i<env.length;i++)for(let j=i+1;j<env.length;j++)pair('environment',env[i],env[j],(i+j)%2);
// Each winner faces four other winners, with each recipe on either side twice.
for(const gap of [1,9])for(let i=0;i<champions.length;i++)pair('champions',champions[i],champions[(i+gap)%champions.length],0);
// Every introductory list plays two other introductory lists and two environment decks.
for(let i=0;i<starters.length;i++)pair('starter',starters[i],starters[(i+1)%starters.length],1);
for(const gap of [0,7])for(let i=0;i<starters.length;i++)pair('cross',starters[i],env[(i+gap)%env.length],0);
// Additional cross-era matches.
for(let i=0;i<champions.length;i++)pair('cross-era',champions[i],env[i%env.length],1);
assert.equal(schedule.length,984);
// These repeat a starter style against other product lists, without a live price claim.
for(let i=0;i<8;i++)pair('budget',[red,white][i%2],products[i],0);
assert.equal(schedule.length,1000);
const ids=s=>e.physicalCards(s).map(x=>x.uid).sort();
function run({pair,...job}){
 const {seed,first,easy}=job;
 const record={...job,ai:e.AI_VERSION,engine:e.ENGINE_VERSION};
 let s;
 try{
  s=e.createGame(pair,{seed,first});
  const before=ids(s);
  assert.equal(s.active,first);
  assert.equal(before.length,80);
  assert.equal(new Set(before).size,80);
  const events={};let inputs=0;
  while(!e.gameFinished(s)){
   assert.ok(inputs<2500&&s.turn<160,'Exceeded match limit');
   const p=s.decision?.g1369Resolver??s.decision?.player??s.active;
   const a=p===easy?chooseBeginnerCPU(s,p):e.chooseAI(s);
   assert.ok(a,'Missing action');
   assert.equal(a.player,p);
   assert.ok(e.getLegalActions(s).some(b=>JSON.stringify(b)===JSON.stringify(a)),'Illegal action');
   const key=s.decision?.type||a.kind;
   events[key]=(events[key]||0)+1;
   // A pending payment/replacement is a preview, not a committed engine action.
   const previous=s.actions;
   inputs++;
   e.step(s,a);
   if(s.actions===previous)assert.ok(['manaPayment','drawReplacement','deckMove1365'].includes(s.decision?.type),'No action progress');
   else assert.equal(s.actions,previous+1,'Action counter');
   assert.deepEqual(ids(s),before,'Missing or duplicated card');
   if(!e.gameFinished(s)&&inputs%32===0){
    const restored=decodeBattleData(encodeBattleData(s));
    assert.deepEqual(e.getLegalActions(restored),e.getLegalActions(s));
    s=restored;
   }
  }
  const outcome=gameOutcome(s);
  assert.ok(['win','draw','mutual-loss'].includes(outcome));
  assert.equal(e.getLegalActions(s).length,0);
  assert.equal(s.decision,null);
  if(s.reason==='ダイレクトアタックが成立'){
   assert.equal(s.active,s.winner);assert.equal(s.players[1-s.winner].shields.length,0);
  }
  if(s.reason?.endsWith('の山札がなくなった'))assert.equal(s.players[1-s.winner].deck.length,0);
  Object.assign(record,{passed:true,winner:s.winner,outcome,reason:s.reason,events});
 }catch(err){
  Object.assign(record,{passed:false,error:err.message.slice(0,160),at:err.stack.split('\n').filter(l=>l.trim().startsWith('at ')).slice(0,2),decision:s?.decision?.type,op:s?.decision?.task?.op});
  process.exitCode=1;
 }
 if(!record.passed||s.reason!=='ダイレクトアタックが成立')record.last=s?.log?.slice(-6).map(x=>x.text);
 return {...record,actions:s?.actions,turn:s?.turn};
}
const input=process.argv.slice(2);
if(input[0]==='--summary'){
 const rows=input.slice(1).flatMap(f=>readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)));
 const seen=new Set(),groups={},failures=[],reasons={},versions={},events={};
 const decks=new Set(),cardIds=new Set();
 let restores=0;
 for(const r of rows){
  assert.ok(schedule[r.index]&&!seen.has(r.index),'Unexpected or duplicate match '+r.index);
  seen.add(r.index);
  const {pair,...job}=schedule[r.index];
  for(const key in job)assert.deepEqual(r[key],job[key]);
  assert.equal(r.ai,e.AI_VERSION,'AI mismatch at '+r.index);
  assert.equal(r.engine,e.ENGINE_VERSION,'Engine mismatch at '+r.index);
  for(const d of pair){
   decks.add(d.id);
   for(const c of d.cards)cardIds.add(c.id);
  }
  const g=groups[r.group]??={played:0,passed:0,actions:0};
  g.played++;
  if(!r.passed){failures.push(r.index);continue;}
  assert.ok(r.passed===true&&r.actions>0&&r.turn>0&&['win','draw','mutual-loss'].includes(r.outcome));
  let inputs=0;
  for(const [kind,n] of Object.entries(r.events)){
   assert.ok(Number.isSafeInteger(n)&&n>0);
   inputs+=n;
   events[kind]=(events[kind]||0)+n;
  }
  assert.ok(inputs>=r.actions&&inputs<=2500);
  if(r.outcome==='win')assert.ok(r.winner===0||r.winner===1);
  restores+=Math.floor((inputs-1)/32);
  g.passed++;g.actions+=r.actions;
  const result=r.reason?.endsWith('の山札がなくなった')?'deckOut':r.reason;
  reasons[result]=(reasons[result]||0)+1;
  versions[r.ai]=(versions[r.ai]||0)+1;
 }
 const missing=schedule.filter(x=>!seen.has(x.index)).map(x=>x.index);
 console.log(JSON.stringify({groups,failures,missing,versions,reasons,events,restores,decks:decks.size,cardIds:cardIds.size,passed:seen.size-failures.length,planned:schedule.length},null,2));
 if(missing.length||failures.length)process.exitCode=1;
}else{
 assert.ok(input.length&&input.every(i=>String(Number(i))===i&&schedule[i]),'Specify one or more match IDs 0–999');
 for(const i of input)console.log(JSON.stringify(run(schedule[i])));
}
