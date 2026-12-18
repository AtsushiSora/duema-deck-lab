// Isolate complete matches so a slow deck cannot hide the other results.
import {readFileSync, mkdirSync, appendFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {availableParallelism} from 'node:os';
const file='tests/online-server.test.mjs';
const names=[...readFileSync(file,'utf8').matchAll(/^test\('([^']+)'/gm)]
  .map(m=>m[1]).filter(name=>/^(a complete two-account game|(?:new )?No\d+ (?:is accepted|accepts)|Viride accepts|Golgy accounts complete)/.test(name));
if(!names.length)throw Error('No full matches found');
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const args=process.argv.slice(2);
const seeded=args.includes('--seeded');
const [arg,...unexpected]=args.filter(value=>value!=='--seeded');
if(unexpected.length)throw Error('Expected one case selector');
const ids=arg?.startsWith('--only=')?arg.slice(7).split(',').map(Number):null;
if(ids&&ids.some(i=>!Number.isInteger(i)||i<0||i>names.length))throw Error('Unknown case');
const filter=arg&&!ids&&arg!=='--list'?new RegExp(arg):null;
const cases=names.map(name=>({name,pattern:'^'+escape(name)+'$'}));
cases.unshift({name:'server-unit',pattern:'^(?:'+names.map(escape).join('|')+')$'});
if(arg==='--list'){
  cases.forEach((c,id)=>console.log(id,c.name));
  process.exit(0);
}
const queue=cases.filter((c,id)=>ids?ids.includes(id):!filter||filter.test(c.name));
const unfinished=new Set(queue.map(c=>cases.indexOf(c)));
if(!queue.length)throw Error('No matches selected');
const logs=join('tmp','online-games',String(Date.now()));
mkdirSync(logs,{recursive:true});
console.log(logs);
if(seeded)console.log('Isolated test matches use fixture seed 42. Room keys and UIDs still use crypto.');
const deadline=Date.now()+540000;
const active=new Set();
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{
  queue.length=0;process.exitCode=1;
  for(const child of active)child.kill('SIGKILL');
});
async function worker(){
 while(queue.length&&Date.now()<deadline){
  const c=queue.shift(),start=Date.now(),id=cases.indexOf(c);
  const child=spawn(process.execPath,['--test-reporter=tap',(id?'--test-name-pattern=':'--test-skip-pattern=')+c.pattern,file],{env:{...process.env,REPORT_MATCH_TIMES:'1',SEEDED_MATCH:seeded&&id?'1':'0'},timeout:Math.max(1,deadline-start),killSignal:'SIGKILL'});
  active.add(child);
  const path=join(logs,id+'.log');
  let output='';
  for(const stream of [child.stdout,child.stderr])stream.on('data',b=>{appendFileSync(path,b);output+=b});
  const code=await new Promise(resolve=>child.once('close',resolve));
  active.delete(child);
  const count=Number(output.match(/^# pass (\d+)/m)?.[1]);
  const ok=code===0&&(id===0?count>0:count===1);
  if(ok)unfinished.delete(id);
  console.log(ok?'PASS':'FAIL',id,Math.round((Date.now()-start)/1000)+'s',count||0,c.name,child.signalCode||'');
  if(!ok)process.exitCode=1;
 }
}
await Promise.all(Array.from({length:Math.min(3,availableParallelism())},worker));
if(queue.length){console.error('Timed out before starting',queue.map(c=>c.name));process.exitCode=1;}
if(unfinished.size)console.error('Incomplete cases: --only='+[...unfinished].join(','));
