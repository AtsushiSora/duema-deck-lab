// Single local batch. Run again to continue. No timers or hosted jobs between runs.
import {field,fixtures,exercise,fieldProgress} from './duel-field-sweep.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync,mkdirSync,existsSync,readdirSync,unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import assert from 'node:assert/strict';
const key=r=>r.seed*2+r.first;
export const cleanGame=r=>!r.error&&r.resumed===true&&r.moves>0&&r.checks?.covered===r.moves&&
 r.checks.differences.length===0&&!Object.keys(r.checks.missing).length;
export function league(decks,rows){
 const rounds=decks.length-1,latest=new Map();
 for(const r of rows){
  const old=latest.get(key(r));
  assert.ok(!old||(!cleanGame(old)&&old.deck===r.deck&&old.rival===r.rival&&old.round===r.round),'Conflicting replay');
  latest.set(key(r),r);
 }
 const records=[...latest.values()];
 const {summary}=fieldProgress(decks,records,rounds);
 const issues=records.filter(x=>!cleanGame(x));
 return {summary:{...summary,untested:summary.planned-latest.size,issues:issues.length,
  passed:latest.size===summary.planned&&!issues.length},issues,latest};
}
function fingerprint(){
 const h=createHash('sha256');
 for(const dir of ['dist','tools','tests']){
  const root=new URL('../'+dir+'/',import.meta.url);
  for(const name of readdirSync(root).sort()){
   if(dir==='dist'?!/^[a-z0-9_-]+\.js$|^(cards|details|catalogue|[a-z-]+-decks)\.json$/.test(name):
      dir==='tests'?name!=='target-fixture.mjs':
      !/^duel-(field-sweep|round-robin|.*observations)\.mjs$/.test(name))continue;
   h.update(name);h.update(readFileSync(new URL(name,root)));
  }
 }
 return h.digest('hex');
}
if(!isMainThread&&workerData?.league){
 const decks=field();
 parentPort.on('message',({i,j,first,seed,round})=>{
  const left=decks[i],right=decks[j];
  parentPort.postMessage({deck:left.id,rival:right.id,first,seed,round,...exercise({left,right,first,seed},{audit:true})});
 });
}else if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 const decks=field(),dir=resolve(process.argv[2]||'tmp/duel-league');
 const duration=Number(process.env.DUEL_SECONDS??480),workers=Number(process.env.DUEL_WORKERS??3);
 assert.ok(Number.isInteger(workers)&&workers>=1&&workers<=6&&duration>=0&&duration<=540);
 mkdirSync(dir,{recursive:true});
 const lock=dir+'/running.lock';
 writeFileSync(lock,String(process.pid),{flag:'wx'});
 process.once('exit',()=>{if(existsSync(lock))unlinkSync(lock);});
 const meta=dir+'/plan.json',file=dir+'/matches.jsonl';
 const spec=JSON.stringify({hash:fingerprint(),decks:decks.map(d=>[d.id,d.cards])});
 if(existsSync(meta))assert.equal(readFileSync(meta,'utf8')===spec,true,'Use a new directory after rules or deck changes');
 else writeFileSync(meta,spec,{flag:'wx'});
 const rows=existsSync(file)?readFileSync(file,'utf8').split('\n').filter(Boolean).map(line=>JSON.parse(line)):[];
 const status=league(decks,rows),retry=process.argv.includes('--retry');
 // Prioritize selected historical failures in a fresh plan after a fix.
 // Only the pairing is imported. Old results never count toward this run.
 const source=process.argv.slice(3).find(arg=>arg.startsWith('--recheck='));
 const priority=new Map();
 if(source){
  const prior=JSON.parse(readFileSync(source.slice(10),'utf8'));
  for(const row of prior)priority.set(key(row),row);
 }
 const schedule=Array.from(fixtures(decks,decks.length-1));
 for(const g of schedule){
  const row=priority.get(key(g));
  if(row)assert.ok(row.deck===g.left.id&&row.rival===g.right.id&&row.round===g.round,'Recheck pairing changed');
 }
 assert.equal(schedule.filter(g=>priority.has(key(g))).length,priority.size);
 const queue=schedule.filter(g=>!source||priority.has(key(g))).filter(g=>retry?status.latest.has(key(g))&&!cleanGame(status.latest.get(key(g))):!status.latest.has(key(g)));
 const deadline=Date.now()+duration*1000;
 let index=0;
 async function batch(){
  const worker=new Worker(new URL(import.meta.url),{workerData:{league:true}});
  try{
   await new Promise((done,fail)=>{
    const assign=()=>{
     if(index===queue.length||Date.now()>=deadline)return done();
     const {left,right,first,round,seed}=queue[index++];
     worker.postMessage({i:decks.indexOf(left),j:decks.indexOf(right),first,round,seed});
    };
    worker.on('error',fail);
    worker.on('message',row=>{
     appendFileSync(file,JSON.stringify(row)+'\n');rows.push(row);assign();
    });
    assign();
   });
  }finally{await worker.terminate();}
 }
 if(duration&&queue.length)await Promise.all(Array.from({length:Math.min(workers,queue.length)},batch));
 const {summary,issues}=league(decks,rows);
 writeFileSync(dir+'/issues.json',JSON.stringify(issues,null,2));
 writeFileSync(dir+'/summary.json',JSON.stringify(summary,null,2));
 console.log(summary);
 if(issues.length)process.exitCode=1;
}
