import assert from 'node:assert/strict';
import test from 'node:test';
import {setup,deck} from './arena-fixture.mjs';
import {arenaController} from '../dist/arena-client.js';
import {randomUUID} from 'node:crypto';

test('64 simultaneous challengers, one seat, no duplicate or leaked private invitations',async()=>{
 const {call,lobby,advance}=setup();
 const {key}= (await call(1,'host',{deck})).lobby.waiting;
 const burst=await Promise.allSettled(Array.from({length:64},(_,i)=>call(i+2,'join',{ticket:key,deck})));
 assert.equal(burst.filter(r=>r.status==='fulfilled').length,1);
 assert.ok(burst.every(r=>r.status==='fulfilled'||r.reason.code==='arena/request'));
 assert.equal((await lobby(1)).current,(await lobby(2)).current);
 assert.equal((await lobby(3)).publicWaiting,0);
 advance(91000);
 assert.equal((await lobby(4)).online,1);
});
test('queue short check is bound to owner, duplicate request cannot reopen a cancelled room',async()=>{
 const {call,usage}=setup(),requestId=randomUUID();
 const {key:waitKey}=(await call(1,'host',{deck,requestId})).lobby.waiting;
 const n=usage.reads;
 assert.deepEqual(await call(1,'status',{waitKey}),{unchanged:true});
 assert.equal(usage.reads-n,1);
 assert.equal((await call(2,'status',{waitKey})).lobby.publicWaiting,1);
 await call(1,'cancel',{ticket:waitKey});
 await assert.rejects(call(1,'host',{deck,requestId}),/処理済み/);
 assert.equal((await call(1,'status',{waitKey})).lobby.waiting,null);
});
test('board polls save reads without concealing stamps, expiry, changes or the final state',async()=>{
 const {match,call,game,usage,advance}=setup(),code=await match();
 const known=(await game(1,code)).revision;
 const poll=(n=1,stampTime=0)=>call(n,'game',{command:{op:'get',known,stampTime,code}});
 const reads=usage.reads;
 assert.equal((await poll()).unchanged,true);
 assert.equal(usage.reads-reads,1);
 await assert.rejects(poll(3));
 await game(2,code,'stamp',{index:1});
 const stamp=(await poll()).room.arena.stamp;
 assert.equal(stamp.index,1);
 advance(13000);
 assert.equal((await poll(1,stamp.at)).room.arena.stamp,null);
 await game(2,code,'resign',{revision:known});
 assert.equal((await poll()).room.phase,'finished');
});
test('network loss after successful host reconciles once on unlock without replay',async()=>{
 const {call}=setup(),ops=[];
 let online=true;
 const hub=arenaController({timer:()=>0,cancel(){},refresh(){},notify(){},visible:()=>online,
  send:async(task,args)=>{
   ops.push(task);
   const reply=await call(1,task,args);
   if(task==='host')throw new TypeError('offline');
   return reply;
  }});
 hub.reset('one');await hub.open();
 await Promise.all([hub.update('host',{deck}),hub.update('host',{deck})]);
 assert.match(hub.state.error,/確認中/);
 online=false;hub.visibility();online=true;hub.visibility();hub.visibility();
 await new Promise(r=>setImmediate(r));
 assert.ok(hub.state.data.waiting);
 assert.equal(hub.state.error,'');
 assert.deepEqual(ops,['status','host','status']);
});
test('automatic checks retain rank data only until expiry and manual refresh bypasses cache',async()=>{
 const tabs=[];
 let clock=0;
 const hub=arenaController({timer:()=>0,cancel(){},visible:()=>true,refresh(){},notify(){},now:()=>clock,
  send:async(task,{tab})=>{
   tabs.push(tab);
   return {lobby:{me:{id:'one'},month:'1970-01',invitations:[],...(tab==='rank'?{score:{rating:1500}}:{})}};
  }});
 hub.reset('one');await hub.open();await hub.tab('rank');
 await hub.update('status',{},true);assert.equal(hub.state.data.score.rating,1500);
 clock=121000;await hub.update('status',{},true);await hub.update();
 assert.deepEqual(tabs,['rooms','rank','rooms','rank','rank']);
});


test('stalled match only ends on explicit request by the waiting player, no loss or ranking bonus',async()=>{
 const {game,match,advance,call,lobby}=setup();
 const code=await match('ranked');
 const first=await game(1,code),actor=first.game.actor+1,waiting=3-actor;
 const revision=first.revision;
 await assert.rejects(game(waiting,code,'endIdle',{revision}));
 advance(180001);
 await assert.rejects(game(actor,code,'endIdle',{revision}));
 await assert.rejects(game(waiting,code,'endIdle',{revision:0}));
 assert.equal((await game(waiting,code)).arena.canEndIdle,true);
 const ended=await game(waiting,code,'endIdle',{revision});
 assert.equal(ended.phase,'finished');
 assert.equal(ended.game.outcome.kind,'unresolved');
 assert.equal((await lobby(actor,'rank')).score.games,0);
 assert.equal((await lobby(waiting,'friends')).history[0].result,'未決着');
 await assert.rejects(call(actor,'host',{deck}),/1分/);
 advance(60001);await call(actor,'host',{deck});
});
test('same pairing has a daily rating cap and history is restricted to participants and expires',async()=>{
 const {match,game,lobby,call,advance}=setup();
 const codes=[];
 for(let i=0;i<4;i++){
  const code=await match('ranked');codes.push(code);
  const end=await game(1,code,'resign',{revision:1});
  if(i===3)assert.match(end.arena.excluded,/3戦/);
 }
 assert.equal((await lobby(1,'rank')).score.games,3);
 assert.equal((await lobby(2,'friends')).history.length,4);
 assert.deepEqual((await lobby(3,'friends')).history,[]);
 const code=codes[0];
 await assert.rejects(call(3,'request',{code}));
 await call(1,'request',{code});
 assert.equal((await lobby(2,'friends')).incoming.length,1);
 advance(7*3600000);
 assert.deepEqual((await lobby(1,'friends')).history,[]);
 await assert.rejects(call(1,'request',{code}));
});

test('idle strikes require confirmed server interruptions and decay after an hour',async()=>{
 const {game,match,advance,call}=setup();
 const strikes=[0,0,0];
 // Seat order is random. Five games guarantee at least three strikes
 // for one player. After an hour both players start over.
 for(let i=0;i<6;i++){
  const code=await match('ranked');
  const g=await game(1,code),actor=g.game.actor+1;
  advance(180001);
  await game(3-actor,code,'endIdle',{revision:g.revision});
  const delay=i===5?1:[0,1,3,5][Math.min(3,++strikes[actor])];
  await assert.rejects(call(actor,'host',{deck}),new RegExp(delay+'分'));
  advance(i===4?3600001:delay*60000+1);
 }
});
