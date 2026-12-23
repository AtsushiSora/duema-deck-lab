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
 const data={me:{name:'<script>'},invitations:[],rooms:[{name:'<img>',mode:'host',key:'k',style:'any',format:'advance'}]};
 const html=arenaPanel({tab:'rooms',data},'original',true);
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

test('home shows a timestamped public count and lets active seats return without starting another match',async()=>{
 const {homeWaiting,arenaTools}=await import('../dist/arena-ui.js');
 assert.doesNotMatch(homeWaiting(),/0人/);
 assert.match(homeWaiting({data:{publicWaiting:2},checkedAt:100000},101000),/2人/);
 assert.match(homeWaiting({data:{current:'active'}}),/arena-enter/);
 assert.match(homeWaiting({data:{waiting:{}}}),/arena-open/);
 const menu=arenaTools({arena:{mode:'ranked'},players:[{}, {name:'<script>'}],seat:0});
 assert.match(menu,/&lt;script&gt;/);
 assert.doesNotMatch(menu,/<script>/);
});
