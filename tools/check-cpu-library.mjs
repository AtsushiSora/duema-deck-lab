// Local check. No user decks, credentials or network. Use --due for a weekly run.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {e,PRESETS,data,snapshot,details} from '../tests/target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {resolveStarter25Decks} from '../dist/starter25.js';
import {resolveChampions,isOriginalChampion} from '../dist/champions.js';
import {resolveHeroDecks,resolveRivalDecks,challengeOptions} from '../dist/hero-challenge.js';
import {resolveCharacterDecks} from '../dist/character-challenge.js';
import {librarySources} from '../dist/deck-library.js';
import {gameOutcome} from '../dist/game-outcome.js';
const shardFlag=process.argv.find(x=>x.startsWith('--shard='));
if(shardFlag&&!/^--shard=[1-4]$/.test(shardFlag))throw Error('Use --shard=1 through --shard=4');
const shard=shardFlag?Number(shardFlag.slice(-1)):0;
const dir=resolve('tmp/cpu-library',shard?'part-'+shard:'.'),file=dir+'/latest.json';
mkdirSync(dir,{recursive:true});
const read=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'-decks.json',import.meta.url)));
const registry=createCatalogue(snapshot,data.cards,details);
const characters=[...resolveHeroDecks(read('hero'),registry),...resolveRivalDecks(read('rival'),registry),...resolveCharacterDecks(read('character'),registry)];
const champions=resolveChampions(read('champion'),registry).records.filter(r=>r.playable&&isOriginalChampion(r));
const signature=d=>JSON.stringify(registry.resolveRows(d.cards).map(x=>[x.id,x.count]).sort());
const {mine,friends,...groups}=librarySources({environment:resolveEnvironmentDecks(registry),starter:resolveStarter25Decks(registry),beginner:PRESETS,champions,characters,saved:{decks:[],friends:[]},signature});
const all=Object.entries(groups).flatMap(([group,decks])=>decks.map(d=>({group,d})));
const indices=all.map((_,i)=>i).filter(i=>!shard||i%4===shard-1);
if(!indices.length)throw Error('検証対象のデッキがありません');
const tag=JSON.stringify(indices.map(i=>[all[i].group,all[i].d.id,signature(all[i].d)]));
let old;
try{old=JSON.parse(readFileSync(file))}catch{}
if(process.argv.includes('--due')&&old?.passed&&old.tag===tag&&Date.now()-old.ended<7*86400000){console.log('今週の同じ構成は検証済みです');process.exit(0)}
import {Worker,parentPort,workerData} from 'node:worker_threads';
function play(i){
 const {group,d}=all[i];
 const seed=720114+i,first=seed%2;
 const row={group,id:d.id,name:d.name,seed,first};
 try{
  const errors=e.validateDeck(d);
  if(errors.length||registry.coverage(d).unsupported)throw Error(errors.join('・')||'効果未対応');
  const opponent=PRESETS[(i+1)%PRESETS.length];
  const s=e.runGame([opponent,d],{seed,first,...(d.hero?{challenge:challengeOptions(d)}:{})});
  const physical=e.physicalCards(s);
  row.kind=gameOutcome(s);row.winner=s.winner;row.actions=s.actions;row.turn=s.turn;
  if(!row.kind||['unresolved','rematch'].includes(row.kind)||physical.length!==80||new Set(physical.map(x=>x.uid)).size!==80)throw Error(s.reason||'未決着またはカード枚数異常');
 }catch(e){row.error=e.message;console.error(JSON.stringify(row))}
 return row;
}
if(parentPort){
 for(const i of workerData)parentPort.postMessage(play(i));
}else{
 const start=Date.now(),results=[];
 if(process.argv.includes('--resume')){
  const prev=JSON.parse(readFileSync(dir+'/progress.json'));
  if(prev.tag!==tag)throw Error('前回からデッキ構成が変わっています');
  for(const row of prev.results)if(!row.error&&all[row.seed-720114]?.d.id===row.id)results.push(row);
 }
 const done=new Set(results.map(x=>x.seed));
 const queue=indices.filter(i=>!done.has(i+720114));
 const jobs=Array.from({length:4},(_,n)=>queue.filter((_,i)=>i%4===n)).filter(xs=>xs.length);
 const workers=jobs.map(workerData=>new Worker(new URL(import.meta.url),{workerData}));
 const timer=setTimeout(()=>{for(const w of workers)w.terminate()},590000);
 try{
  await Promise.all(workers.map(w=>new Promise((ok,fail)=>{
   w.on('message',row=>{
    results.push(row);
    if(results.length%10===0||results.length===indices.length)console.log(results.length+'/'+indices.length,Math.round((Date.now()-start)/1000)+'s');
    writeFileSync(dir+'/progress.json',JSON.stringify({tag,start,results}));
   });
   w.on('error',fail);
   w.on('exit',code=>code?fail(Error('検証中断。残りは --resume で再開できます')):ok());
  })));
 }finally{clearTimeout(timer);for(const w of workers)await w.terminate()}
const passed=results.length===indices.length&&!results.some(x=>x.error);
writeFileSync(file,JSON.stringify({passed,tag,start,ended:Date.now(),results}));
if(!passed)process.exitCode=1;
}
