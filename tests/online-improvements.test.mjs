import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {setup,player,deck} from './arena-fixture.mjs';
import {createDuelService} from '../server/duel-core.mjs';
import {arenaPanel,arenaTools,clockLabel} from '../dist/arena-ui.js';
import {onlineObserver,onlineReceipt,onlineRecordsHTML,onlineTotals} from '../dist/online-insights.js';
import {onlineWaitStatus,queueStatus} from '../dist/online-ui.js';
import {activityClient} from '../dist/growth.js';
import {withActivity} from '../guide/activity.mjs';
import {PRESETS} from '../dist/decks.js';
const sql=f=>readFileSync(new URL('../guide/'+f+'.sql',import.meta.url),'utf8');

async function privateMatch(){
 const h=setup(),now=()=>h.advance(0);
 const rooms=new Map();
 const service=createDuelService({key:h.key,now,store:{
  getSession:async()=>null,getRoom:async code=>rooms.get(code),
  async commit({doc}){
   rooms.set(doc.code,{doc,version:String(doc.revision)});
   h.docs.set('duelRooms/'+doc.code,{...doc,expiresAt:{toMillis:()=>doc.expiresAt}});
  }
 }});
 const {code}=await service.create({requestId:randomUUID(),deck},player(1));
 const joined=await service.join({requestId:randomUUID(),deck:PRESETS[1],code},player(2));
 return {...h,code,service,joined};
}
test('private game allows only the waiting seat to close after three minutes and does not award a win',async()=>{
 const {code,service,joined,advance}=await privateMatch();
 const actor=player(1+joined.game.actor),waiting=player(2-joined.game.actor);
 const end=who=>service.endIdle({code,revision:joined.revision,requestId:randomUUID()},who);
 advance(179999);
 await assert.rejects(end(waiting));
 advance(1);
 await assert.rejects(end(actor));
 assert.equal((await service.get(code,waiting)).canEndIdle,true);
 const finished=await end(waiting);
 assert.equal(finished.phase,'finished');
 assert.equal(finished.game.outcome.kind,'unresolved');
 assert.equal(finished.game.winner,null);
 assert.equal(finished.ownDeckName,waiting.uid===player(1).uid?deck.name:PRESETS[1].name);
});
for(const join of [true,false])test('private rematch by '+(join?'accepting a ticket':'reciprocal requests')+' verifies players and preserves both decks',async()=>{
 const {code,service,joined,call,lobby,game}=await privateMatch();
 const args={code,privateRoom:true};
 await assert.rejects(call(1,'rematch',args));
 await service.resign({code,revision:joined.revision,requestId:randomUUID()},player(1));
 await assert.rejects(call(3,'rematch',args));
 const waiting=(await call(1,'rematch',args)).lobby.waiting;
 assert.equal(waiting.mode,'rematch');
 assert.doesNotMatch(JSON.stringify(await lobby(3)),/secret-|privateCode/);
 await assert.rejects(call(3,'join',{ticket:waiting.key,deck}));
 assert.equal((await lobby(2)).invitations[0].reuseDeck,true);
 const result=join?await call(2,'join',{ticket:waiting.key}):await call(2,'rematch',args);
 const current=result.lobby.current;
 assert.ok(current&&current!==code);
 assert.equal((await lobby(1)).current,current);
 const playing=await game(2,current);
 assert.equal(playing.arena.mode,'rematch');
 assert.equal(playing.arena.friendMatch,true);
 assert.equal(playing.ownBuild,undefined);
 const ended=await game(2,current,'resign',{revision:playing.revision});
 assert.deepEqual(ended.ownBuild.cards,PRESETS[1].cards.map(({id,count})=>({id,count})));
 assert.doesNotMatch(JSON.stringify(ended),/secret-/);
});
test('private presence is hidden from friends and no stale false zero is displayed',async()=>{
 const {call,lobby,game,match,advance}=setup();
 const code=await match(),r=await game(1,code);
 await game(1,code,'resign',{revision:r.revision});
 await call(1,'request',{code});
 const peer=(await lobby(2,'friends')).incoming[0].id;
 await call(2,'accept',{peer});
 await call(2,'presence',{visible:false});
 assert.equal((await lobby(1,'friends')).friends[0].online,null);
 await call(2,'presence',{visible:true});
 assert.equal((await lobby(1,'friends')).friends[0].online,true);
 const waiting=await call(1,'random',{deck,style:'any'});
 advance(64000);
 const data=await lobby(1);
 assert.equal(data.waiting.elapsed,64000);
 assert.equal(clockLabel(0,64000),'1分04秒');
 assert.match(arenaPanel({data,waitSince:Date.now()-64000},'original',true),/待ち時間/);
 assert.match(queueStatus({data:waiting.lobby,checkedAt:1},{format:'advance'}),/待ち/);
 assert.match(queueStatus({data:{counts:[{format:'advance',mode:'random'}]},checkedAt:1},deck),/アドバンス/);
});
test('peer heartbeat and own recovery have distinct states, new stamps respect old servers',async()=>{
 const {advance,game,match}=setup(),code=await match();
 const room=await game(1,code);
 const waiting=room.game.actor?1:2;
 advance(91000);
 const quiet=await game(waiting,code);
 assert.equal(quiet.arena.peerQuiet,true);
 assert.match(onlineWaitStatus({room:quiet,connected:true}),/相手の接続/);
 assert.match(onlineWaitStatus({room:quiet,connected:false}),/再接続/);
 assert.match(arenaTools(quiet),/少し考えます/);
 assert.doesNotMatch(arenaTools({...quiet,arena:{mode:'random'}}),/少し考えます/);
 await game(3-waiting,code,'stamp',{index:5});
 assert.equal((await game(waiting,code)).arena.peerQuiet,false);
});
test('online records isolate accounts, preserve unknown fields and escape visible names',()=>{
 const rows=['勝ち','勝ち','負け','引き分け','中断・未決着'].map(result=>({result,uid:'a',date:'2026-01-02',mode:'invite',deckName:'<img>',opponent:'<script>'}));
 assert.deepEqual(onlineTotals(rows),{wins:2,losses:1,best:2,rate:'66.7%',draws:1,other:1});
 const page=onlineRecordsHTML([...rows,{uid:'b',opponent:'private-name'}],'a');
 assert.match(page,/66.7%/);assert.doesNotMatch(page,/private-name|<img>|<script>|ランク/);
 assert.equal(onlineRecordsHTML(rows,null),'');
 assert.deepEqual(onlineReceipt({game:{},arena:{mode:'random'}},[],()=>''),{mode:'random'});
});
test('online telemetry needs fresh consent, separates retries, never includes account or game secrets',async()=>{
 let value=JSON.stringify({browser:randomUUID(),screens:true}),time=100;
 const events=[];
 const client=activityClient({getItem:()=>value,setItem:(_,v)=>value=v},async data=>{events.push(data);return {ok:true}});
 const o=onlineObserver(()=>client,()=>time);
 const user='secret-account',waiting={waiting:{mode:'random',elapsed:0}};
 o.lobby(user,waiting);assert.equal(events.length,0);
 client.set(true);o.lobby(user,waiting);time+=34000;o.lobby(user,waiting);
 o.lobby(user,{current:'secret-code'});
 const r={code:'secret-code',phase:'playing',game:{},seat:0,arena:{mode:'rematch'}};
 o.game(user,{room:r,connected:true});
 o.game(user,{room:r,connected:false,retry:{automatic:true}});
 o.game(user,{room:r,connected:true});
 r.phase='finished';r.game.winner=1;
 for(let i=0;i<2;i++)o.game(user,{room:r,connected:true});
 client.set(false);o.lobby(user,waiting);
 assert.deepEqual(events.map(x=>x.stage),['start','paired','start','disconnect','finish']);
 assert.doesNotMatch(JSON.stringify(events),/secret-/);
 const db=new DatabaseSync(':memory:');db.exec(sql('activity-schema'));
 const env={ACTIVITY:{prepare:q=>({run:()=>db.prepare(q).run(),bind:(...args)=>({run:()=>db.prepare(q).run(...args)})}),batch:statements=>statements.map(s=>s.run())}};
 const site=withActivity({}),origin='https://duema-deck-lab.com';
 const send=data=>site.fetch(new Request(origin+'/api/activity',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)}),env);
 for(const e of [...events,...events.slice().reverse()])assert.equal((await send(e)).status,204);
 assert.equal((await send({...events[0],room:'secret'})).status,400);
 assert.equal((await send({...events[0],kind:'invalid'})).status,400);
 const [report,byHour]=sql('online-activity-report').split(';');
 const rows=db.prepare(report).all();
 assert.equal(rows.length,2);
 assert.deepEqual(Object.values(rows[0]),[7,1,1,1,100,34,1,100,100,100,100]);
 assert.deepEqual(db.prepare(byHour).all(),[]);
 assert.equal(db.prepare('SELECT count(*) n FROM activity').get().n,0);
 db.close();
});

import {publicReportDraft,arenaUsage} from '../dist/online-insights.js';
import {card} from '../dist/engine.js';
import {friendQR} from '../dist/deck-qr.js';

test('friend links require approval, do not expose private IDs, support favorites, rotation and hidden presence',async()=>{
 const {call,lobby,advance,game}=setup();
 const {friendCode}= (await call(1,'friend-code')).lobby.me;
 assert.match(friendCode,/^[A-F0-9]{12}$/);
 const qr=await friendQR('https://duema-deck-lab.com/?view=online#friend='+friendCode);
 assert.match(qr,/<svg/);
 await assert.rejects(friendQR('https://duema-deck-lab.com/?view=online#friend=bad'));
 await assert.rejects(call(1,'request',{friendCode}));
 await call(2,'request',{friendCode:friendCode.toLowerCase()});
 const sender=(await lobby(1,'friends')).incoming[0];
 assert.equal((await lobby(2,'friends')).friends.length,0);
 await assert.rejects(call(1,'favorite',{peer:sender.id,on:true}));
 await call(1,'accept',{peer:sender.id});
 await call(1,'favorite',{peer:sender.id,on:true});
 assert.equal((await lobby(1,'friends')).friends[0].favorite,true);
 const friend=(await lobby(2,'friends')).friends[0];
 assert.equal(friend.favorite,false);
 assert.equal(friend.friendCode,undefined);
 await assert.rejects(call(1,'friend-code',{rotate:true}));
 advance(60001);
 assert.notEqual((await call(1,'friend-code',{rotate:true})).lobby.me.friendCode,friendCode);
 await assert.rejects(call(3,'request',{friendCode}));
 const wait=(await call(1,'invite',{deck,peer:sender.id})).lobby.waiting;
 assert.equal((await lobby(2,'friends')).friends[0].status,'waiting');
 assert.deepEqual(await call(2,'inbox'),{invited:true});
 assert.deepEqual(await call(3,'inbox'),{invited:false});
 const code=(await call(2,'join',{ticket:wait.key,deck})).lobby.current;
 assert.equal((await lobby(2,'friends')).friends[0].status,'playing');
 assert.deepEqual(await call(2,'inbox'),{invited:false});
 await call(1,'presence',{visible:false});
 assert.equal((await lobby(2,'friends')).friends[0].status,'hidden');
 const playing=await game(1,code);await game(1,code,'resign',{revision:playing.revision});
 await call(1,'block',{peer:sender.id});
 assert.equal((await lobby(1,'friends')).friends.length,0);
 assert.equal((await lobby(2,'friends')).friends.length,0);
});

test('a changed rematch uses validated builds for both seats, frozen at invitation time',async()=>{
 const {code,service,joined,call,game}=await privateMatch();
 await service.resign({code,revision:joined.revision,requestId:randomUUID()},player(1));
 const options={code,privateRoom:true,changeDeck:true};
 await assert.rejects(call(1,'rematch',{...options,deck:{cards:[]}}));
 const edited=structuredClone(PRESETS[1]);
 const waiting=(await call(1,'rematch',{...options,deck:edited})).lobby.waiting;
 edited.cards=[];
 assert.equal(waiting.changed,true);
 const ticket=waiting.key;
 await assert.rejects(call(2,'join',{ticket,changeDeck:true,deck:{cards:[]}}));
 const current=(await call(2,'join',{ticket,changeDeck:true,deck})).lobby.current;
 const playing=await game(2,current);
 await game(2,current,'resign',{revision:playing.revision});
 for(const n of [1,2]){
  const end=await game(n,current);
  assert.deepEqual(end.ownBuild.cards,(n===1?PRESETS[1]:deck).cards.map(({id,count})=>({id,count})));
 }
});

test('public move report and own-only review survive a real charge, main phase and resignation',async()=>{
 const {game,match}=setup(),code=await match();
 const actor=(await game(1,code)).game.actor+1;
 const play=async kind=>{
  const r=await game(actor,code);
  const action=r.game.actions.find(x=>x.kind===kind);
  assert.ok(action,kind);
  return game(actor,code,'move',{revision:r.revision,actionId:action.id});
 };
 const charged=await play('charge');
 const event=charged.events.at(-1);
 assert.equal(event.cardId,charged.game.players[actor-1].mana[0].id);
 assert.equal(event.action,'charge');
 const other=await game(3-actor,code);
 assert.deepEqual(other.events.at(-1),event);
 const draft=publicReportDraft(other,other.events.length-1,card);
 assert.match(draft.context,/ターン 1 · 相手 · マナチャージ/);
 assert.equal(draft.card,card(event.cardId).name);
 assert.doesNotMatch(JSON.stringify(draft),/secret-|uid|actionId|player/);
 const main=await play('toAttack');
 assert.equal(main.review,undefined);
 const finish=await game(actor,code,'resign',{revision:main.revision});
 assert.equal(finish.review.samples,1);
 assert.equal((await game(3-actor,code)).review.samples,undefined);
 const receipt=onlineReceipt(finish,[],null,card);
 assert.match(receipt.review.join(''),/序盤.*調整案/);
});
test('report ignores a hidden choice and arbitrary client fields, statistics escape all fields',()=>{
 const room={seat:0,events:[{action:'effect',text:'secret-text',cardId:'secret-id',hand:['secret-card'],uid:'secret-uid',turn:5,player:1,shields:[5,3]}]};
 const draft=publicReportDraft(room,0,()=>{throw Error('private lookup');});
 assert.doesNotMatch(JSON.stringify(draft),/secret-/);
 assert.match(draft.problem,/ターン 3.*\n処理後のシールド/);
 assert.equal(publicReportDraft(room,42),null);
 const receipt=onlineReceipt({...room,game:{},review:{samples:2,expensive:1,empty:1,swing:{round:3,own:true,before:5,after:2},star:{id:'x',count:3}}},[],null,id=>({id,name:'<bad>'}));
 const html=onlineRecordsHTML([{uid:'me',date:new Date().toISOString(),opponent:'<peer>',result:'負け',...receipt}],'me');
 assert.match(html,/転機の候補.*5枚から2枚/);
 assert.match(html,/活躍したカード.*&lt;bad&gt;/);
 assert.doesNotMatch(html,/<bad>|<peer>/);
});
test('optional transaction meter counts actual operations without another lookup and clears at day rollover',async()=>{
 const {call,usage}=setup();
 const r=await call(1,'random',{deck,style:'any',meter:true});
 const {requests,...counts}=usage;
 assert.equal(requests,1);
 assert.deepEqual(r.usage,counts);
 const check=await call(1,'status',{waitKey:r.lobby.waiting.key,meter:true});
 assert.deepEqual(check,{unchanged:true,usage:{reads:1,writes:0,deletes:0}});
 let raw=null;
 const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};
 arenaUsage(storage,r.usage,'today');
 assert.equal(arenaUsage(storage,check.usage,'today').reads,counts.reads+1);
 assert.equal(arenaUsage(storage,null,'tomorrow').reads,0);
 assert.doesNotMatch(raw,/uid|secret|deck|friend/);
});

test('private friendship uses the authenticated finished room exclusively and requires acceptance',async()=>{
 const {code,service,joined,call,lobby}=await privateMatch();
 const args={code,privateRoom:true};
 await assert.rejects(call(1,'request',args));
 await service.resign({code,revision:joined.revision,requestId:randomUUID()},player(1));
 await assert.rejects(call(3,'request',args));
 await assert.rejects(call(1,'request',{...args,peer:'another'}));
 await call(1,'request',args);
 await assert.rejects(call(1,'request',args));
 const response=await lobby(2,'friends');
 assert.equal(response.friends.length,0);
 assert.equal(response.incoming.length,1);
 await call(2,'accept',{peer:response.incoming[0].id});
 assert.equal((await lobby(1,'friends')).friends.length,1);
});
