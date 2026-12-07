import fs from'node:fs';import assert from'node:assert/strict';import{parentPort,workerData}from'node:worker_threads';import * as e from'../dist/engine.js';import{arrangeStrongestCPU}from'../dist/strongest-cpu.js';
const{cards,game,baselineUrl,directory,policy='current'}=workerData,baseline=await import(baselineUrl);e.setCards(cards);baseline.setCards(cards);const s=e.createGame([game.target,game.cpu],{seed:game.seed,first:game.first});arrangeStrongestCPU(s);
const prefix=policy==='baseline'?'baseline-'+game.id:game.id;
const physical=()=>e.physicalCards(s).map(x=>x.uid).sort(),ids=physical(),slow=[];let maxMs=0;
while(s.winner===null&&s.actions<1000&&s.turn<80){
 const actions=e.getLegalActions(s),player=actions[0]?.player;assert.notEqual(player,undefined,'No legal action');
 const position={type:'progress',id:game.id,actions:s.actions,turn:s.turn,phase:s.phase,decision:s.decision?.type,player,battle:s.players.map(x=>x.battle.length),at:new Date().toISOString()};
 parentPort.postMessage(position);const before=JSON.stringify(s);fs.writeFileSync(new URL(prefix+'-latest.json',directory),before);
 const start=performance.now(),a=(player===1&&policy==='current'?e:baseline).chooseAI(s),ms=performance.now()-start;maxMs=Math.max(maxMs,ms);
 assert.equal(JSON.stringify(s),before,'AI mutated state');assert.ok(a&&actions.some(x=>JSON.stringify(x)===JSON.stringify(a)),'Illegal chosen action');
 if(ms>1000){const row={...position,type:undefined,milliseconds:ms,action:a};slow.push(row);if(slow.length<=5||ms>=maxMs)fs.writeFileSync(new URL(prefix+'-slow-'+s.actions+'.json',directory),JSON.stringify({position:row,game:JSON.parse(before)},null,2));}
 e.step(s,a);assert.deepEqual(physical(),ids,'Exact physical identities changed');
}
assert.notEqual(s.winner,null,'Action or turn bound reached');parentPort.postMessage({id:game.id,policy,cpuAiVersion:(policy==='current'?e:baseline).AI_VERSION,status:'passed',winner:s.winner,cpuWon:s.winner===1,actions:s.actions,turn:s.turn,physicalCards:physical().length,maxDecisionMs:maxMs,slowDecisions:slow});
