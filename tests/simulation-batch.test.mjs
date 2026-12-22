import test from 'node:test';
import assert from 'node:assert/strict';
import {simulationLanes,simulationPool,simulationBatch} from '../dist/simulation-batch.js';
import {aggregate} from '../dist/engine.js';
import {simulationSlot} from '../dist/simulation-progress.js';

const options={count:3,first:'random',seed:4646,deck:{id:'me'},opponents:['a','b'].map(id=>({name:id,id,cards:[]})),cards:[],played:[]};
const summary=index=>({...simulationSlot(options,index),winner:index%2,actions:10,turns:7,metrics:[{},{}]});
function pool(played=[],failAt=-1){
 const workers=[],messages=[];
 function make(){
  if(workers.length===failAt){failAt=-1;throw Error('out of workers');}
  const w={
   sent:[],stopped:false,terminate(){this.stopped=true;},
   postMessage(data){this.sent.push(data);this.index=data.index;},
   finish(){this.onmessage({data:{index:this.index,game:summary(this.index)}});}
  };
  workers.push(w);
  return w;
 }
 const instance=simulationPool(make,2,aggregate);
 instance.onmessage=e=>{messages.push(e.data);if(e.data.type==='done')instance.terminate();};
 instance.onerror=()=>assert.fail('Unexpected error');
 instance.postMessage({...options,played});
 return {workers,messages,instance};
}
test('short runs and low-resource browsers keep one worker, mobile and larger devices have a cap',()=>{
 assert.equal(simulationLanes(50),1);
 for(const device of [{hardwareConcurrency:2},{hardwareConcurrency:8,deviceMemory:2}])assert.equal(simulationLanes(20,device),1);
 assert.equal(simulationLanes(3,{hardwareConcurrency:12,deviceMemory:8}),1);
 assert.equal(simulationLanes(10,{hardwareConcurrency:6}),2);
 assert.equal(simulationLanes(10,{hardwareConcurrency:20,deviceMemory:8}),3);
});
test('jobs are reassigned on completion, checkpoints are immediate and final results are ordered by opponent and seed',()=>{
 const {workers:[a,b],messages}=pool();
 b.finish();b.finish();a.finish();a.finish();b.finish();a.finish();
 assert.deepEqual(messages.slice(0,-1).map(m=>m.game.simulationIndex),[1,2,0,4,3,5]);
 assert.deepEqual(messages.slice(0,-1).map(m=>m.completed),[1,2,3,4,5,6]);
 assert.deepEqual(messages.at(-1).results.flatMap(r=>r.games),Array.from({length:6},(_,i)=>summary(i)));
 assert.equal(messages[5].stats.wins,3);
 assert.ok(a.stopped&&b.stopped);
 for(const w of [a,b])assert.equal(w.sent.filter(m=>m.setup).length,1);
});
test('resume works across serial and parallel runs without replaying finished slots or keeping late replies',()=>{
 const {workers:[a,b],messages,instance}=pool([summary(0)]);
 b.finish();instance.terminate();a.finish();
 assert.equal(messages.length,1);
 const played=[summary(0),messages[0].game];
 const resumed=pool(played),[c,d]=resumed.workers;
 assert.equal(c.index,1);assert.equal(d.index,3);
 d.finish();d.finish();d.finish();c.finish();
 const serial=[],batch=simulationBatch({...options,played},aggregate,m=>serial.push(m));
 for(let i=batch.next();i!==undefined;i=batch.next())batch.finish(i,summary(i));
 assert.ok(batch.done());
 assert.deepEqual(serial.slice(0,-1).map(m=>m.game.simulationIndex),[1,3,4,5]);
 assert.deepEqual(serial.at(-1),resumed.messages.at(-1));
});
test('worker failure falls back to one worker with the completed slots',()=>{
 const {workers,messages}=pool();
 workers[1].finish();
 workers[0].onerror({});
 assert.ok(workers[0].stopped&&workers[1].stopped);
 assert.deepEqual(workers[2].sent[0].played,[messages[0].game]);
 workers[1].finish();
 assert.equal(messages.length,1);
 const startup=pool([],1);
 assert.ok(startup.workers[0].stopped);
 assert.deepEqual(startup.workers[1].sent[0],options);
});
