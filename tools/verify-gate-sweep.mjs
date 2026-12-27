// Use a fresh directory per revision. Pass it followed by shard number 0..15,
// then run once with "check" to merge all indexed games through the real worker.
import {mkdirSync,readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs';
import assert from 'node:assert/strict';
import {lineup,workerData,replay,randomMoves} from '../tests/gate-sweep.mjs';
import {AI_VERSION,ENGINE_VERSION} from '../dist/engine.js';
import {simulationSlot} from '../dist/simulation-progress.js';

const [dir,part]=process.argv.slice(2);
assert.ok(dir && (part==='check'||/^(?:[0-9]|1[0-5])$/.test(part)));
assert.equal(lineup.length,8);
mkdirSync(dir,{recursive:true});
globalThis.self={};
let messages=[];
globalThis.postMessage=x=>messages.push(structuredClone(x));
await import('../dist/worker.js?gate-sweep');
function request(data){
 messages=[];
 self.onmessage({data});
 assert.equal(messages.length,1);
 assert.notEqual(messages[0].type,'error',messages[0].message);
 return messages[0];
}
const played=[];
let setup=workerData;
for(const [kind,count] of [['replay',48],['random',35],['worker',160]]){
 for(let i=0;i<count;i++){
  if(part!=='check'&&i%16!==Number(part))continue;
  const key={kind,i,AI_VERSION,ENGINE_VERSION};
  const file=dir+'/'+kind+'-'+i+'.json';
  if(!existsSync(file)){
   assert.notEqual(part,'check','Missing '+file);
   console.log('start',kind,i);
   let value;
   if(kind==='worker'){
    const result=request({index:i,setup});
    setup=undefined;
    assert.equal(result.index,i);
    value=result.game;
   }else value=kind==='replay'?replay(lineup[Math.floor(i/6)],1+i%6):randomMoves(1+i);
   writeFileSync(file+'.tmp',JSON.stringify({key,value}));
   renameSync(file+'.tmp',file);
   console.log('ok',kind,i);
  }
  const saved=JSON.parse(readFileSync(file));
  assert.deepEqual(saved.key,key);
  if(kind==='worker'){
   const slot=simulationSlot(workerData,i);
   assert.equal(saved.value.version,ENGINE_VERSION);
   assert.equal(saved.value.seed,slot.seed);
   assert.equal(saved.value.first,slot.first);
   played.push({...saved.value,simulationIndex:i});
  }else assert.ok(saved.value>0);
 }
}
if(part==='check'){
 const done=request({...workerData,played});
 assert.equal(done.type,'done');
 assert.equal(done.results.length,8);
 for(const r of done.results){
  assert.equal(r.stats.completed,20);
  assert.equal(r.stats.unresolved,0);
 }
 console.log('48 deterministic replays, 35 random runs and 160 worker matches verified.');
}
