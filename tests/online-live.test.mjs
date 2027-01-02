import test from 'node:test';import assert from 'node:assert/strict';
import {createOnlineClient} from '../dist/online.js';import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
import {createAccountClient,createFirebaseAdapter} from '../dist/account.js';
const tick=()=>new Promise(r=>setImmediate(r)),reply=room=>Response.json({room},{headers:{'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}});
function harness({watchSupported=true,phase='playing',fetcher}={}){
 let id=0,reads=0,posts=0,room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',seat:0,revision:0,phase};const tasks=new Map(),watches=[];
 const h={tasks,watches,get reads(){return reads;},get posts(){return posts;},get room(){return room;},set room(value){room=value;}};
 h.client=createOnlineClient({getToken:async()=> 'token',timer:(fn,delay)=>{tasks.set(++id,{fn,delay});return id;},cancel:id=>tasks.delete(id),watchRoom:watchSupported?(code,update,error)=>{const w={code,update,error,stopped:0};watches.push(w);return()=>{w.stopped++;};}:()=>null,fetcher:async(url,options)=>{options.method==='POST'?posts++:reads++;return fetcher?fetcher(h,url,options):reply(room);}});
 h.start=async()=>{h.client.setIdentity('a');h.client.setActive(true);await tick();};
 h.hint=async(revision,fromCache=false)=>{watches.at(-1).update({revision,fromCache});await tick();};
 h.fire=async delay=>{const [key,task]=[...tasks].find(([,t])=>t.delay===delay)||[];assert.ok(task,'scheduled '+delay);tasks.delete(key);task.fn();await tick();};return h;
}
test('live sync removes the fixed polling wait after a server revision notification',async()=>{
 const h=harness();await h.start();await h.hint(0);assert.ok([...h.tasks.values()].some(t=>t.delay===15000));h.room={...h.room,revision:1};const before=h.reads;await h.hint(1);assert.equal(h.reads,before+1);assert.equal(h.client.getState().room.revision,1);assert.equal(h.posts,0);h.client.dispose();assert.equal(h.tasks.size,0);assert.equal(h.watches[0].stopped,1);
});
test('live sync suppresses duplicate, stale and invalid hints and coalesces a revision burst',async()=>{
 const h=harness();await h.start();await h.hint(0);const initial=h.reads;for(const revision of [0,-1,null,'1',NaN])await h.hint(revision);assert.equal(h.reads,initial);h.room={...h.room,revision:4};for(const revision of [1,2,3,4])h.watches[0].update({revision,fromCache:false});await tick();assert.equal(h.reads,initial+1);assert.equal(h.client.getState().room.revision,4);h.client.dispose();
});
test('live sync waits for server confirmation and falls back promptly when the listener goes offline',async()=>{
 const h=harness();await h.start();await h.hint(8,true);assert.equal(h.reads,1);assert.ok([...h.tasks.values()].some(t=>t.delay===3000));await h.hint(0,false);assert.ok([...h.tasks.values()].some(t=>t.delay===15000));await h.hint(0,true);assert.ok([...h.tasks.values()].some(t=>t.delay===3000));h.client.dispose();
});
test('live sync unsupported listener retains the existing polling interval',async()=>{const h=harness({watchSupported:false});await h.start();assert.ok([...h.tasks.values()].some(t=>t.delay===3000));await h.fire(3000);assert.equal(h.reads,2);h.client.dispose();});
test('live sync error keeps normal polling and stale callbacks cannot revive it; manual refresh resubscribes',async()=>{
 const h=harness();await h.start();await h.hint(0);const old=h.watches[0];old.error(Error('listener denied'));assert.equal(old.stopped,1);assert.ok([...h.tasks.values()].some(t=>t.delay===3000));old.update({revision:100,fromCache:false});await tick();assert.equal(h.reads,1);await h.fire(3000);assert.equal(h.watches.length,1);await h.client.refresh();assert.equal(h.watches.length,2);await h.hint(0);assert.ok([...h.tasks.values()].some(t=>t.delay===15000));h.client.dispose();
});
for(const transition of ['leave','clear','identity','dispose'])test('live sync '+transition+' detaches the old room and ignores delayed hints',async()=>{
 const h=harness();await h.start();await h.hint(0);const old=h.watches[0],before=h.reads;
 if(transition==='leave')h.client.setActive(false);else if(transition==='identity')h.client.setIdentity(null);else h.client[transition]();old.update({revision:5,fromCache:false});old.error(Error('late error'));await tick();assert.equal(h.reads,before);assert.equal(old.stopped,1);assert.equal(h.tasks.size,0);h.client.dispose();
});
test('live sync returning to the match reattaches only one room subscription',async()=>{const h=harness();await h.start();h.client.setActive(false);h.client.setActive(true);await tick();assert.equal(h.watches.length,2);assert.equal(h.watches[0].stopped,1);h.client.setActive(true);assert.equal(h.watches.length,2);h.client.dispose();});
for(const phase of ['finished','expired','cancelled'])test('live sync '+phase+' rooms keep no active listener',async()=>{const h=harness({phase});await h.start();assert.equal(h.watches.length,0);h.client.dispose();});
test('live sync catches a notification arriving during an older in-flight GET without losing the newest revision',async()=>{
 let release,hold=false;const wait=new Promise(r=>release=r),h=harness({fetcher:async h=>{const snapshot=structuredClone(h.room);if(hold){hold=false;await wait;}return reply(snapshot);}});await h.start();hold=true;const pending=h.client.refresh();await tick();h.room={...h.room,revision:2};await h.hint(2);assert.equal(h.reads,2);release();await pending;await tick();assert.equal(h.reads,3);assert.equal(h.client.getState().room.revision,2);h.client.dispose();
});
test('live sync own write notifications do not cause duplicate GETs or POSTs',async()=>{
 let release;const wait=new Promise(r=>release=r),h=harness({fetcher:async(h,_,options)=>{if(options.method==='POST'){h.room={...h.room,revision:1};await wait;}return reply(h.room);}});await h.start();await h.hint(0);const move=h.client.move(0);await tick();await h.hint(1);assert.equal(h.reads,1);release();await move;await tick();assert.equal(h.reads,1);assert.equal(h.posts,1);assert.equal(h.client.getState().room.revision,1);h.client.dispose();
});
test('live sync notifications respect quota backoff and never replay uncertain writes',async()=>{
 let fail=true;const h=harness({fetcher:async(h,_,options)=>options.method==='POST'&&fail?Response.json({error:'room/quota',message:'busy'},{status:429,headers:{'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}}):reply(h.room)});await h.start();await h.hint(0);await h.client.move(0);h.room={...h.room,revision:1};await h.hint(1);assert.equal(h.reads,1);assert.equal(h.posts,1);fail=false;await h.fire(6000);assert.equal(h.client.getState().room.revision,1);assert.equal(h.reads,2);assert.equal(h.posts,1);h.client.dispose();
});
test('live sync subscription exceptions retain polling without breaking a valid room',async()=>{const h=harness();h.client.dispose();const tasks=[],c=createOnlineClient({getToken:async()=> 'token',fetcher:async()=>reply(h.room),watchRoom:()=>{throw Error('SDK failed');},timer:(fn,delay)=>{tasks.push({fn,delay});return tasks.length;},cancel(){}});c.setIdentity('a');c.setActive(true);await tick();assert.equal(c.getState().connected,true);assert.ok(tasks.some(x=>x.delay===3000));c.dispose();});
test('live notifications never postpone a scheduled recovery GET, even on a busy board',async()=>{
 const h=harness({fetcher:async(h,_,options)=>{
  if(options.method==='POST')throw TypeError('Failed to fetch');
  return reply(h.room);
 }});
 await h.start();await h.hint(0);
 await h.client.move(0);assert.equal(h.client.getState().connected,false);
 const retry=[...h.tasks.keys()];
 assert.equal(retry.length,1);
 h.room={...h.room,revision:4};
 for(const rev of [1,2,3,4]){
  await h.hint(rev,true);await h.hint(rev);
  assert.deepEqual([...h.tasks.keys()],retry,'keep the original recovery deadline');
 }
 assert.equal(h.reads,1);
 await h.fire(6000);
 assert.equal(h.reads,2);assert.equal(h.posts,1);
 assert.equal(h.client.getState().room.revision,4);
 assert.equal(h.client.getState().transport.phase,'restored');
 h.client.dispose();
});
test('network errors explain pending writes and stale views in Japanese until the room recovers',async()=>{
 let down=false;
 const h=harness({fetcher:async(h,_,options)=>{
  if(down)throw TypeError(options.method==='POST'?'Load failed':'Failed to fetch');
  return reply(h.room);
 }});
 h.room={...h.room,game:{}};
 await h.start();down=true;
 await h.client.move(0);
 assert.match(h.client.getState().error,/操作の反映.*再送せず/);
 await h.fire(6000);
 assert.match(h.client.getState().error,/操作の反映.*再送せず/);
 down=false;await h.fire(12000);
 assert.equal(h.client.getState().error,null);
 down=true;await h.client.refresh();
 assert.match(h.client.getState().error,/最新の盤面/);
 assert.equal(h.posts,1);h.client.dispose();
});
for(const op of ['create','join'])test('a lost '+op+' reply resumes the current session instead of polling the previous room',async()=>{
 const paths=[];
 const h=harness({phase:'finished',fetcher:async(h,url,options)=>{
  if(options.method==='POST'){
   h.room={...h.room,code:'BBBBBBBBBBBBBBBB',revision:0,phase:'waiting'};
   if(op==='join')return new Response('{"room":');
   throw TypeError('Load failed');
  }
  paths.push(url);
  return reply(h.room);
 }});
 await h.start();
 if(op==='create')await h.client.create([]);else await h.client.join('BBBBBBBBBBBBBBBB',[]);
 assert.equal(h.client.getState().room.code,'AAAAAAAAAAAAAAAA');
 await h.fire(6000);
 assert.deepEqual(paths,['/api/duel','/api/duel']);
 assert.equal(h.client.getState().room.code,'BBBBBBBBBBBBBBBB');
 await h.client.refresh();
 assert.equal(paths.at(-1),'/api/duel?code=BBBBBBBBBBBBBBBB');
 assert.equal(h.posts,1);h.client.dispose();
});
const config={schemaVersion:1,firebase:{projectId:'duema-example',apiKey:'AIza'+'x'.repeat(35),appId:'1:123:web:abc123',authDomain:'duema-example.firebaseapp.com'}};
async function sdk(){
 const watches=[],auth={currentUser:{uid:'a',providerData:[{providerId:'google.com'}]}},modules={'firebase-app.js':{initializeApp:()=>({})},'firebase-auth.js':{getAuth:()=>auth,GoogleAuthProvider:class{setCustomParameters(){}},onAuthStateChanged:(_,cb)=>{cb(auth.currentUser);return()=>{};}},'firebase-firestore.js':{getFirestore:()=>({}),doc:(_,collection,id)=>collection+'/'+id,onSnapshot:(ref,options,next,error)=>{const w={ref,options,next,error,stopped:0};watches.push(w);return()=>{w.stopped++;};}}};
 const adapter=await createFirebaseAdapter(config.firebase,{loadModule:async url=>modules[url.split('/').at(-1)]});return{adapter,auth,watches,snapshot:(revision,metadata={fromCache:false,hasPendingWrites:false})=>({exists:()=>true,data:()=>({revision,ciphertext:'ENCRYPTED-STATE',hostUid:'private-a',guestUid:'private-b'}),metadata})};
}
test('live SDK subscription emits revision hints only and detaches through the official unsubscribe function',async()=>{const h=await sdk(),updates=[],errors=[],stop=h.adapter.watchRoom('AAAAAAAAAAAAAAAA',x=>updates.push(x),e=>errors.push(e)),w=h.watches[0];assert.equal(w.ref,'duelRooms/AAAAAAAAAAAAAAAA');assert.deepEqual(w.options,{includeMetadataChanges:true});w.next(h.snapshot(7));assert.deepEqual(updates,[{revision:7,fromCache:false}]);assert.deepEqual(errors,[]);assert.doesNotMatch(JSON.stringify(updates),/ENCRYPTED|private/);stop();assert.equal(w.stopped,1);});
test('live SDK subscription filters pending local writes and rejects malformed or missing room revisions',async()=>{const h=await sdk(),updates=[],errors=[];h.adapter.watchRoom('AAAAAAAAAAAAAAAA',x=>updates.push(x),e=>errors.push(e));const w=h.watches[0];w.next(h.snapshot(4,{hasPendingWrites:true,fromCache:true}));w.next(h.snapshot('4'));w.next({exists:()=>false});assert.equal(updates.length,0);assert.equal(errors.length,2);});
test('live SDK subscription rejects invalid room paths and prevents hints after an identity change',async()=>{const h=await sdk(),updates=[],errors=[];assert.throws(()=>h.adapter.watchRoom('../other',()=>{},()=>{}));h.adapter.watchRoom('AAAAAAAAAAAAAAAA',x=>updates.push(x),e=>errors.push(e));h.auth.currentUser={uid:'b',providerData:[{providerId:'google.com'}]};h.watches[0].next(h.snapshot(1));assert.equal(updates.length,0);assert.equal(errors[0].code,'cloud/session-changed');});
for(const event of ['signout','switch','dispose'])test('live account wrapper '+event+' detaches listeners and discards callbacks from the old session',async()=>{
 let notify,watch;const c=createAccountClient({fetchConfig:async()=>config,createAdapter:async()=>({watch:cb=>{notify=cb;return()=>{};},read:async()=>null,watchRoom:(code,next,error)=>{watch={code,next,error,stopped:0};return()=>watch.stopped++;}})});await c.init();await notify({uid:'a',name:'A'});const hints=[],errors=[];c.watchOnlineRoom('AAAAAAAAAAAAAAAA',x=>hints.push(x),e=>errors.push(e));watch.next({revision:1,fromCache:false});assert.equal(hints.length,1);if(event==='dispose')c.dispose();else await notify(event==='signout'?null:{uid:'b',name:'B'});watch.next({revision:2,fromCache:false});watch.error(Error('late'));assert.equal(watch.stopped,1);assert.equal(hints.length,1);assert.equal(errors.length,0);c.dispose();
});
test('a delayed background read cannot block reconnection or replace the resumed board',async()=>{
 let release;
 const h=harness({fetcher:async c=>{
  if(c.reads===2)return new Promise(resolve=>{release=()=>resolve(reply({...c.room,revision:1}));});
  return reply(c.room);
 }});
 await h.start();await h.hint(1);
 h.client.setActive(false);h.room={...h.room,revision:3};h.client.setActive(true);await tick();
 assert.equal(h.client.getState().room.revision,3);
 release();await tick();assert.equal(h.client.getState().room.revision,3);
 assert.equal(h.posts,0);assert.equal(h.reads,3);h.client.dispose();
});

test('unlock forces a fresh projection, repairs a same-revision mismatch and rejects a seat change',async()=>{
 const h=harness();
 h.room={...h.room,game:{turn:1}};
 await h.start();
 h.client.setActive(false);
 await h.client.move(0);
 assert.equal(h.posts,0);
 h.room={...h.room,game:{turn:2}};
 h.client.setActive(true);await tick();
 assert.equal(h.client.getState().transport.phase,'repaired');
 assert.equal(h.client.getState().room.game.turn,2);
 h.room={...h.room,seat:1,revision:2};
 await h.client.refresh();
 assert.equal(h.client.getState().connected,false);
 assert.equal(h.client.getState().room.seat,0);
 assert.equal(h.posts,0);
 h.client.dispose();
});
test('a newer hint during POST keeps input locked until one read confirms the winner',async()=>{
 let ack,read;
 const h=harness({fetcher:(h,url,options)=>{
  if(options.method==='POST')return new Promise(r=>{ack=r;});
  if(h.posts)return new Promise(r=>{read=r;});
  return reply(h.room);
 }});
 await h.start();await h.hint(0);
 const sending=h.client.move(0);await tick();await h.hint(2);
 ack(reply({...h.room,revision:1}));await sending;await tick();
 assert.equal(h.client.getState().connected,false);assert.equal(h.reads,2);
 await h.client.move(0);assert.equal(h.posts,1);
 read(reply({...h.room,phase:'finished',revision:2,game:{winner:1}}));await tick();
 const state=h.client.getState();assert.equal(state.connected,true);
 assert.equal(state.room.game.winner,1);assert.equal(state.room.revision,2);
 assert.equal(h.reads,2);assert.equal(h.posts,1);h.client.dispose();
});

for(const duringRead of [false,true])test('a newer live revision blocks stale taps without interrupting recovery '+duringRead,async()=>{
 let release;
 const held=new Promise(resolve=>{release=resolve;});
 const h=harness({fetcher:async h=>{
  if(h.reads===2)await held;
  return reply(h.room);
 }});
 try{
  await h.start();
  const displayed=h.client.getState().room;
  h.room={...h.room,revision:1};
  h.watches[0].update({revision:1,fromCache:false});
  if(duringRead)await tick();
  assert.equal(await h.client.move(0,undefined,displayed),null);
  assert.equal(await h.client.move(0,undefined,displayed),null);
  assert.equal(h.posts,0);
  release();await tick();await tick();
  assert.equal(h.reads,2);
  assert.equal(h.client.getState().room.revision,1);
  assert.equal(h.client.getState().connected,true);
  h.room={...h.room,revision:2};
  await h.client.move(0);
  assert.equal(h.posts,1);assert.equal(h.client.getState().room.revision,2);
 }finally{release();h.client.dispose();}
});

test('a newer revision during token refresh cancels the old tap before transmission',async()=>{
 let release,hint,posts=0,reads=0,rev=1,delay=false;
 const pending=new Promise(resolve=>{release=resolve;});
 const c=createOnlineClient({
  getToken:()=>delay?pending:'token',
  watchRoom:(_,notify)=>{hint=notify;return ()=>{};},
  fetcher:async(_,o)=>{
   if(o.method==='POST')posts++;else reads++;
   return reply({code:'AAAAAAAAAAAAAAAA',schemaVersion:1,seat:0,revision:rev,phase:'playing'});
  }
 });
 try{
  c.setIdentity('host');c.setActive(true);await tick();
  delay=true;const sent=c.move(2);await tick();
  rev++;hint({revision:rev});release('token');
  assert.equal(await sent,null);assert.equal(posts,0);
  assert.equal(c.getState().connected,false);
  await c.refresh();assert.equal(reads,2);assert.equal(c.getState().room.revision,2);
  assert.equal(c.getState().connected,true);
 }finally{release('token');c.dispose();}
});

test('partial move acknowledgement keeps the visible board locked until the full read, without another POST',async()=>{
 const h=harness(),player={battle:[],handCount:4,shieldCount:5,deckCount:30};
 h.room={...h.room,game:{players:[player,player]}};
 await h.start();
 h.room={...h.room,revision:1,game:{players:[player]}};
 await h.client.move(1);
 const current=()=>h.client.getState();
 assert.equal(current().room.revision,0);assert.equal(current().connected,false);
 assert.ok(current().retry.automatic);
 h.room={...h.room,game:{players:[player,{...player,deckCount:-1}]}};
 await h.client.refresh();assert.equal(current().room.revision,0);
 h.room={...h.room,game:{players:[player,player]}};
 await h.client.refresh();assert.equal(current().room.revision,1);assert.ok(current().connected);
 assert.equal(h.posts,1);h.client.dispose();
});
test('a join response for a different room is never displayed',async()=>{
 const h=harness();await h.start();
 assert.equal(await h.client.join('BBBBBBBBBBBBBBBB',{}),null);
 assert.equal(h.client.getState().connected,false);assert.equal(h.posts,1);h.client.dispose();
});
test('an unchanged reply cannot replace a full read on wake',async()=>{
 let empty=false;
 const h=harness({fetcher:h=>empty?Response.json({room:null,unchanged:true},{headers:{'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}}):reply(h.room)});
 await h.start();h.client.setActive(false);empty=true;h.client.setActive(true);await tick();
 assert.equal(h.client.getState().connected,false);assert.equal(h.client.getState().room.code,h.room.code);
 empty=false;await h.client.refresh();assert.equal(h.client.getState().connected,true);h.client.dispose();
});

test('server hint survives suspension and ignores older recovery reads',async()=>{
 const h=harness();await h.start();await h.hint(4);
 h.client.setActive(false);h.room={...h.room,revision:2};h.client.setActive(true);await tick();
 assert.equal(h.client.getState().connected,false);
 assert.equal(h.client.getState().room.revision,0);
 h.room={...h.room,revision:4};await h.client.refresh();
 assert.equal(h.client.getState().room.revision,4);
 assert.equal(h.client.getState().connected,true);
 assert.equal(h.posts,0);h.client.dispose();
});
test('a playing room cannot silently go back to waiting',async()=>{
 const h=harness();await h.start();h.room={...h.room,phase:'waiting',revision:1};
 await h.client.refresh();assert.equal(h.client.getState().connected,false);
 assert.equal(h.client.getState().room.phase,'playing');h.client.dispose();
});

test('wake with mixed hand, field or shield revisions retains the last complete position',async()=>{
 const h=harness(),own={handCount:1,deckCount:26,shieldCount:1,shieldGroups:[{}],battle:[{uid:'a'}],hand:[{}]};
 const rival={...own,hand:[],battle:[{uid:'b'}]};
 h.room={...h.room,game:{players:[own,rival]}};await h.start();
 for(const [i,delta] of [[0,{hand:[]}],[1,{hand:[{}]}],[0,{shieldGroups:[]}],[1,{battle:[{uid:'a'}]}]]){
  const players=[own,rival];players[i]={...players[i],...delta};
  h.room={...h.room,revision:1,game:{players}};await h.client.refresh();
  assert.equal(h.client.getState().room.revision,0);assert.equal(h.client.getState().connected,false);
 }
 h.room={...h.room,game:{players:[own,rival]}};await h.client.refresh();
 assert.ok(h.client.getState().connected);assert.equal(h.posts,0);h.client.dispose();
});
test('a second tap during an ambiguous move performs only a reconciliation read even at unchanged revision',async()=>{
 const h=harness({fetcher:(h,_,opt)=>{if(opt.method==='POST')throw TypeError('lost');return reply(h.room);}});
 await h.start();await h.client.move(0);await h.client.move(0);assert.equal(h.posts,1);assert.equal(h.reads,2);
 h.room={...h.room,revision:1};await h.client.refresh();assert.equal(h.client.getState().room.revision,1);h.client.dispose();
});

test('empty create acknowledgement and a second tap recover the session without creating twice',async()=>{
 const h=harness({fetcher:(h,_,opt)=>opt.method==='POST'?reply(null):reply(h.room)});
 await h.start();await h.client.create([]);await h.client.create([]);
 assert.equal(h.posts,1);assert.equal(h.reads,2);assert.equal(h.client.getState().room.code,h.room.code);h.client.dispose();
});
test('reject a partial charge snapshot with the same card still in hand',async()=>{
 const h=harness(),own={handCount:1,hand:[{uid:'x'}],mana:[],grave:[],battle:[],deckCount:27,shieldCount:5};
 const rival={...own,hand:[]};
 h.room={...h.room,game:{players:[own,rival]}};await h.start();
 h.room={...h.room,revision:1,game:{players:[{...own,mana:own.hand},rival]}};
 await h.client.refresh();assert.equal(h.client.getState().room.revision,0);
 h.room={...h.room,game:{players:[{...own,hand:[],handCount:0,mana:own.hand},rival]}};
 await h.client.refresh();assert.equal(h.client.getState().room.revision,1);h.client.dispose();
});
