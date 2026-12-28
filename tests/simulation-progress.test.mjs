import test from 'node:test';
import assert from 'node:assert/strict';
import {createSimulationStore,SIMULATION_KEY,simulationSlot} from '../dist/simulation-progress.js';
const versions={engine:'1',ai:'2',rules:'3'};
const memory=()=>{const values=new Map();return {
 getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)
};};
function fixture(){
 const run={id:'first',deck:{name:'A'},opponents:[{name:'B'},{name:'C'}],seed:123,first:'random',count:2,baseline:null};
 run.games=Array.from({length:3},(_,i)=>({...simulationSlot(run,i),version:'1',aiVersion:'2',winner:i%2,actions:4,turns:2,metrics:[{},{}]}));
 return run;
}
const store=storage=>createSimulationStore(storage,versions);
const restore=(storage,history=[])=>store(storage).restore(history,()=>false);

test('checkpoint roundtrip preserves the exact schedule and omits UI state and the full card database',()=>{
 const storage=memory(),run=fixture();
 assert.equal(store(storage).save({...run,stats:{},cards:['omitted']}),'saved');
 assert.deepEqual(restore(storage),{run});
 assert.deepEqual(run.games.map(g=>g.first),[0,1,0]);
 assert.notEqual(run.games[0].seed,run.games[2].seed);
 for(const first of ['first','second']){
  for(const i of [0,1,2,3])assert.equal(simulationSlot({...run,first},i).first,Number(first==='second'));
 }
});
test('invalid, incompatible, damaged or already completed snapshots never resume as new runs',()=>{
 const storage=memory();
 const invalid=fixture().games[0];invalid.metrics[0].earlyPlayed={constructor:1};
 for(const data of [{games:[invalid]},{ai:'old'},{rules:'unknown'},{engine:'old'},{count:0},{id:'<b>'},{first:'invalid'},{seed:-1},{games:[fixture().games[1]]},{games:[{}]},{opponents:[]}]){
  storage.setItem(SIMULATION_KEY,JSON.stringify({...versions,...fixture(),...data}));
  assert.ok(restore(storage).error);
 }
 storage.setItem(SIMULATION_KEY,'invalid json');
 assert.ok(restore(storage).error);
 store(storage).save(fixture());
 assert.deepEqual(restore(storage,[{id:'first'}]),{});
 assert.equal(storage.getItem(SIMULATION_KEY),null);
 store(storage).save(fixture());
 assert.ok(store(storage).restore([],()=>true).error);
});
test('stale tabs and quota errors cannot overwrite or delete newer progress',()=>{
 const storage=memory(),a=store(storage),b=store(storage),run=fixture();
 const early={...run,games:run.games.slice(0,1)};
 a.save(early);b.restore([],()=>false);a.save(run);
 assert.equal(b.save(early),'changed');
 assert.equal(b.clear(),'changed');
 storage.setItem=()=>{throw Error('quota');};
 assert.equal(a.save(early),'unavailable');
 assert.deepEqual(restore(storage),{run});
 assert.equal(store(null).save(run),'unavailable');
});
test('out-of-order checkpoints retain the real slot, while duplicate and impossible numbers are rejected',()=>{
 const r=fixture();
 r.games=[{...r.games[2],simulationIndex:2},r.games[0]];
 r.games[1].simulationIndex=0;
 const storage=memory();store(storage).save(r);
 assert.deepEqual(restore(storage),{run:r});
 for(const index of [2,4,0.5,-1]){
  r.games[1].simulationIndex=index;
  storage.setItem(SIMULATION_KEY,JSON.stringify({...versions,...r}));
  assert.ok(restore(storage).error);
 }
});

for(const ai of ['2.3.452','2.3.453','2.3.454','2.3.455','2.3.456','2.3.457','2.3.458','2.3.459','2.3.460','2.3.461','2.3.462'])test('previous AI checkpoint stays intact until the user restarts the identical schedule '+ai,()=>{
 const storage=memory(),old={...versions,ai},current={...versions,ai:'2.3.463'};
 const prior=fixture();prior.baseline='previous';
 for(const game of prior.games)game.aiVersion=old.ai;
 createSimulationStore(storage,old).save(prior);
 const raw=storage.getItem(SIMULATION_KEY);
 const next=createSimulationStore(storage,current);
 const {run}=next.restore([],()=>false);
 assert.equal(storage.getItem(SIMULATION_KEY),raw);
 assert.deepEqual(run,{...prior,baseline:null,games:[],previousGames:3});
 assert.deepEqual(simulationSlot(run,2),simulationSlot(prior,2));
 assert.equal(next.save(run),'saved');
 assert.deepEqual(next.restore([],()=>false).run,{...prior,baseline:null,games:[]});
});
