// Double-break stress panel. Stop once the declaration/effect window has closed.
// Does not measure the outcome of a later attack or the overall CPU win rate.
import {expectation} from './duel-observations.mjs';
import assert from 'node:assert/strict';
import {e,setup,give,act,attack} from '../tests/target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

const basic='dm01-108',double='dmx22b-010';
const rows=['dm24bd5-006','dm23rp1-046','dm23rp1-050','dm23rp1-019',
 'dm26rp3-015','dm26rp3-017','dmrp03-017','dm01-086'];
const easy=process.argv.includes('--easy'),choose=easy?chooseBeginnerCPU:e.chooseAI;
const failures=[],checks={};
let tested=0,bothUsed=0;
for(const left of rows)for(const right of rows)for(let n=1;n<=7;n++){
 tested++;
 try{
  const s=setup();s.active=0;s.turn=4;
  give(s,0,'battle',[double,basic,basic]);
  give(s,1,'shields',[left,right]);
  give(s,1,'deck',Array(n).fill(basic));
  attack(s);act(s,'noBlock');
  if(s.decision?.type==='breakChoice')act(s,'breakShields');
  assert.equal(s.decision?.type,'trigger');
  assert.equal(s.players[1].shields.length,0);
  for(let i=0;s.decision&&!e.gameFinished(s);i++){
   assert.ok(i<64,'pending choice');
   const a=choose(s,s.decision.player);
   assert.ok(a,'missing choice');
   const check=expectation(s,a,e);
   e.step(s,a);
   if(check&&check()!==false){checks[a.kind]=(checks[a.kind]||0)+1;}
  }
  assert.ok(!e.gameFinished(s),s.reason);
  if(s.metrics[1].triggers===2)bothUsed++;
 }catch(error){failures.push({left,right,n,error:error.message.slice(0,140)});}
}
console.log(JSON.stringify({cpu:easy?'easy':'normal',tested,passed:tested-failures.length,bothUsed,checks,failures}));
if(tested!==448||!bothUsed||failures.length)process.exitCode=1;
