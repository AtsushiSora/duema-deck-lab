import test from 'node:test';
import assert from 'node:assert/strict';
import {arenaController} from '../dist/arena-client.js';
import {arenaPanel,arenaBanner,arenaTools,arenaStamp} from '../dist/arena-ui.js';

function client(){
 const requests=[],notifications=[],timers=new Map();
 let i=0,visible=true,renders=0;
 const hub=arenaController({
  timer:(cb,delay)=>{timers.set(++i,{cb,delay});return i;},cancel:id=>timers.delete(id),
  visible:()=>visible,notify:x=>notifications.push(x),refresh:()=>renders++,
  send:task=>new Promise((resolve,reject)=>requests.push({task,resolve,reject}))
 });
 hub.reset('first');
 return {hub,notifications,requests,timers,renders:()=>renders,
  visible:v=>{visible=v;hub.visibility();},
  reply:async(data={},index=0)=>{
   requests.splice(index,1)[0].resolve({lobby:{invitations:[],...data}});
   await new Promise(resolve=>setImmediate(resolve));
  }};
}
test('waiting refresh pauses while hidden, resumes on return and surfaces a match without navigating',async()=>{
 const c=client(),waiting={key:'only'};
 void c.hub.open();await c.reply({waiting});
 const first=[...c.timers.values()][0];assert.equal(first.delay,5000);
 const views=c.renders();
 first.cb();await c.reply({waiting});assert.equal(c.renders(),views);
 c.visible(false);assert.equal(c.timers.size,0);
 c.visible(true);await c.reply({current:'ABCDE'});
 assert.match(c.notifications[0],/対戦相手/);
 assert.match(arenaBanner(c.hub.state.data),/arena-enter/);
 c.hub.entered();assert.equal(c.timers.size,0);
 assert.equal(c.hub.state.data,null);
});
test('stale polls cannot undo cancellation or expose a previous account',async()=>{
 const c=client(),waiting={key:'ticket'};
 void c.hub.open();await c.reply({waiting});
 void c.hub.update('status',{},true);void c.hub.update('cancel',{ticket:waiting.key});
 await c.reply({waiting:null},1);await c.reply({waiting});
 assert.equal(c.hub.state.data.waiting,null);
 void c.hub.update('status',{},true);c.hub.reset('next');
 await c.reply({current:'old'});
 assert.equal(c.hub.state.data,null);assert.equal(c.timers.size,0);
 assert.deepEqual(c.notifications,[]);
});
test('public aliases render as text, mismatched formats disable entry and stamps are fixed choices',()=>{
 const data={me:{name:'<script>'},rooms:[],incoming:[],friends:[],history:[],blocked:[],invitations:[{name:'<img>',mode:'invite',key:'k',style:'any',format:'advance'}]};
 const html=arenaPanel({tab:'friends',data},'original',true);
 assert.doesNotMatch(html,/<img>|<script>/);
 assert.match(html,/data-action="arena-join"[^>]*disabled/);
 assert.doesNotMatch(arenaTools({arena:{mode:'random'},phase:'playing'}),/textarea|input/);
 assert.match(arenaStamp({arena:{stamp:{index:1}}}),/ありがとう/);
});

test('ignore obsolete waiting buttons and reconcile missing replies without repeating invitations',async()=>{
 const c=client();
 void c.hub.open();await c.reply({waiting:{key:'replacement'}});
 assert.equal(await c.hub.update('cancel',{ticket:'previous'}),null);
 assert.equal(await c.hub.update('random'),null);
 assert.equal(c.requests.length,0);
 const cancel=c.hub.update('cancel',{ticket:'replacement'});
 c.requests.shift().resolve({});
 assert.equal(await cancel,null);
 assert.match(c.hub.state.error,/反映/);
 const check=c.hub.update('cancel',{ticket:'replacement'});
 assert.equal(c.requests[0].task,'status');
 await c.reply({current:'joined'});await check;
 assert.equal(c.hub.state.data.current,'joined');
});

test('only actual matchmaking sessions need a return banner, never public counts',async()=>{
 assert.equal(arenaBanner({publicWaiting:2}),'');
 assert.match(arenaBanner({current:'active'}),/arena-enter/);
 assert.match(arenaBanner({waiting:{}}),/arena-open/);
 const menu=arenaTools({arena:{mode:'ranked'},players:[{}, {name:'<script>'}],seat:0});
 assert.match(menu,/&lt;script&gt;/);
 assert.doesNotMatch(menu,/<script>/);
});
test('a stale heartbeat cannot poll a replacement queue and transient failures recover before expiry',async()=>{
 const c=client();void c.hub.open();await c.reply({waiting:{key:'first'}});
 const old=[...c.timers.values()][0];c.visible(false);old.cb();assert.equal(c.requests.length,0);
 c.visible(true);await c.reply({waiting:{key:'next'}});
 old.cb();assert.equal(c.requests.length,0);
 for(let i=0;i<3;i++){
  const t=[...c.timers.values()][0];t.cb();
  const r=c.requests.shift();assert.equal(r.task,'status');r.reject(new TypeError('network'));await new Promise(resolve=>setImmediate(resolve));
  assert.ok([...c.timers.values()][0].delay<=15000);
 }
 c.hub.entered();
});

test('a sparse inbox check shows one off-lobby banner, clearing it on expiry or logout',async()=>{
 const c=client();
 await c.hub.inbox();
 assert.equal(c.requests.length,0);
 const pending=c.hub.open();
 await c.reply({me:{checkInbox:true}});
 await pending;
 for(const invited of [true,true,false]){
  const promise=c.hub.inbox();
  assert.equal(c.requests[0].task,'inbox');
  c.requests.shift().resolve({invited});
  await promise;
  const {data,error,invited:received}=c.hub.state;
  assert.equal(!!arenaBanner(data,error,received),invited);
 }
 assert.equal(c.notifications.length,1);
 const beforeLogout=c.hub.inbox();
 c.hub.reset(null);
 c.requests.shift().resolve({invited:true});
 await beforeLogout;
 assert.equal(c.hub.state.invited,false);
 assert.equal(c.notifications.length,1);
});

test('an unreadable rematch response requires a status check before another invitation',async()=>{
 const c=client();
 const op=c.hub.update('rematch',{code:'ABCD001122334455'});
 c.requests.shift().reject(Object.assign(Error('lost'),{status:200,missingReply:true}));await op;
 const retry=c.hub.update('rematch',{code:'ABCD001122334455'});
 assert.deepEqual(c.requests.map(x=>x.task),['status']);
 await c.reply({waiting:{mode:'rematch',key:'pending'}});await retry;
 assert.equal(c.hub.state.data.waiting.key,'pending');
});

import {lobbyShortcut} from '../dist/online-ui.js';
test('single invitation and same-deck rematch have a short path, never use an expired or wrong-format ticket',()=>{
 const deck={id:'a'},other={id:'b',name:'B',format:'advance'};
 const invite={key:'k',name:'<peer>',format:'original'};
 const q={data:{invitations:[invite]},checkedAt:10};
 const html=()=>lobbyShortcut(q,deck,[deck,other],()=>true,20);
 assert.match(html(),/arena-quick-join.*&lt;peer&gt;さんの招待に参加/);
 invite.format='advance';assert.equal(html(),'');
 invite.reuseDeck=true;assert.match(html(),/前のデッキで再戦/);
 q.data.invitations.push(invite);assert.equal(html(),'');
 q.data.invitations=[];q.data.counts=[{mode:'random',format:'advance'}];
 assert.match(html(),/arena-switch-format/);assert.doesNotMatch(html(),/online-random/);
 assert.equal(lobbyShortcut(q,deck,[other],()=>true,90011),'');
 q.data.counts.push({mode:'random',format:'original'});assert.equal(html(),'');
});
test('reconnect reconciles an unconfirmed rematch without repeating the mutation',async()=>{
 const c=client();
 const op=c.hub.update('rematch',{code:'ABCD001122334455'});
 c.visible(false);c.requests.shift().reject(Error('offline'));await op;
 assert.equal(c.timers.size,0);
 c.visible(true);c.visible(true);
 assert.deepEqual(c.requests.map(x=>x.task),['status']);
 await c.reply({waiting:{mode:'rematch',key:'k'}});
 assert.equal(c.hub.state.data.waiting.key,'k');
 await c.hub.update('join',{ticket:'expired'});assert.equal(c.requests.length,0);
});
