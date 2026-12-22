// Synthetic operations only. No credentials or live Firebase calls.
import assert from 'node:assert/strict';
import {setup,deck} from '../tests/arena-fixture.mjs';
const {usage,call,advance,game}=setup();
const ticket=(await call(1,'host',{deck})).lobby.waiting;
for(let tick=1;tick<=60;tick++){
 advance(5000);
 await call(1,'status',tick%6?{waitKey:ticket.key}:{});
}
const queue={...usage};
const code=(await call(2,'join',{deck,ticket:ticket.key})).lobby.current;
const start=await game(1,code);
assert.ok(start.game);
const seen=[start,start];
for(let tick=1;tick<=120;tick++){
 advance(5000);
 for(const n of [1,2]){
  const current=seen[n-1],known=current.revision;
  const res=await call(n,'game',{command:{op:'get',code,known,idleChecked:current.arena.idleChecked,stampTime:0}});
  if(res.room)seen[n-1]=res.room;
  assert.ok(res.unchanged||res.room?.revision===known);
 }
}
await game(2,code,'resign',{revision:start.revision});
// Estimate an additional 60 board actions and peer refreshes. Each action
// touches the participant, match and room and updates the latter two.
const estimate={reads:usage.reads+60*(3+3),writes:usage.writes+60*2};
const limit=Math.floor(Math.min(25000/estimate.reads,10000/estimate.writes));
console.log({queue,combined:usage,estimate,halfBudgetScenarios:limit});
assert.ok(queue.reads<=80&&usage.reads<420&&usage.writes<90);
