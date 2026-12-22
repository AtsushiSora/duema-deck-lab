// Run bounded, zero-based, half-open ranges. A prompt for real-world facts is
// reported separately from an automatically completed operation.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {abilityProbe} from '../tests/ability-execution.mjs';
import {AI_VERSION,ENGINE_VERSION,setCards} from '../dist/engine.js';

const {cards}=JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url)));
setCards(cards);
const probe=abilityProbe(cards);
const [start,end]=process.argv.slice(2).map(Number);
assert.ok(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&start<end&&end<=cards.length);
let automatic=0,failed=0;
const requiresInput=[];
for(let index=start;index<end;index++){
 const c=cards[index];
 try{
  if(probe(c)?.requiresInput)requiresInput.push(c.id);
  else automatic++;
 }catch(err){
  failed++;
  process.exitCode=1;
  console.log(JSON.stringify({index,id:c.id,name:c.name,error:err.message.slice(0,120),at:err.stack.split('\n').slice(1,3)}));
 }
}
console.log(JSON.stringify({start,end,ai:AI_VERSION,engine:ENGINE_VERSION,automatic,requiresInput,failed,total:end-start}));
