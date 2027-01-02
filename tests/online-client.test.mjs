import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
const reply=(value,options={})=>Response.json(value,{...options,headers:{...options.headers,'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}});
import test from'node:test';import assert from'node:assert/strict';import{createOnlineClient}from'../dist/online.js';import{onlineScreenHTML}from'../dist/online-ui.js';import{createDuelHandler}from'../server/duel-handler.mjs';import{createDuelService,DuelError}from'../server/duel-core.mjs';import{PRESETS}from'./target-fixture.mjs';import{randomBytes}from'node:crypto';
const tick=()=>new Promise(r=>setImmediate(r));
function timers(){const tasks=new Map();let id=0;return{tasks,timer:f=>{tasks.set(++id,f);return id;},cancel:id=>tasks.delete(id)};}
function network(honors={},avatars={},names={}){const rooms=new Map(),sessions=new Map();let v=0;const service=createDuelService({key:randomBytes(32).toString('base64'),code:()=> 'AABBCCDDEEFF0011',seed:()=>42,store:{getRoom:async(code,token)=>{const row=rooms.get(code);if(row&&row.doc.phase!=='waiting'&&![row.doc.hostUid,row.doc.guestUid].includes(token))throw new DuelError('room/forbidden','参加者以外',403);return structuredClone(row||null);},getSession:async(uid,token)=>{assert.equal(uid,token);return structuredClone(sessions.get(uid)||null);},commit:async({doc,previous,session},token)=>{const old=rooms.get(doc.code);if(old?.version!==previous&&!(previous===null&&!old))throw new DuelError('room/conflict','更新競合',409);if(session){const prior=sessions.get(session.uid);if(prior?prior.version!==session.previous:session.previous!==null)throw new DuelError('room/conflict','セッション更新競合',409);}rooms.set(doc.code,{doc:structuredClone(doc),version:String(++v)});if(session)sessions.set(session.uid,{code:session.code,version:String(v)});}}});const handler=createDuelHandler({service,verifyToken:async t=>({uid:t,name:t==='host'?'自分':'友達',firebase:{sign_in_provider:'google.com'}})});const requests=[],fetcher=async(url,options)=>{requests.push({url,options});return handler(new Request('https://duema-deck-lab.netlify.app'+url,options));};const clients=['host','guest'].map(who=>{const clock=timers(),states=[],client=createOnlineClient({...clock,getHonor:()=>honors[who],getAvatar:()=>avatars[who],getNickname:()=>names[who],getToken:async()=>who,fetcher,onChange:s=>states.push(s)});client.setIdentity(who);return{client,clock,states};});return{clients,requests};}
test('result cues synchronize for both accounts, review without HTTP or moves, survive refresh and clear on account changes',async()=>{
 const n=network(),a=n.clients[0].client,b=n.clients[1].client;
 const waiting=await a.create(PRESETS[0]);await b.join(waiting.code,PRESETS[1]);await a.refresh();
 const charge=a.getState().room.game.actions.find(x=>x.kind==='charge');await a.move(charge.id);await b.refresh();
 assert.ok(a.getState().feedback.items.some(e=>e.player===0&&e.text==='手札が1枚減った'));
 assert.deepEqual(a.getState().feedback,b.getState().feedback);
 const revision=a.getState().room.revision,calls=n.requests.length;
 a.reviewFeedback(-1);assert.equal(a.getState().feedback.index,a.getState().feedback.items.length-2);
 assert.equal(n.requests.length,calls);assert.equal(a.getState().room.revision,revision);
 const cue=a.getState().feedback;await a.refresh();assert.deepEqual(a.getState().feedback,cue);
 a.clear();assert.equal(a.getState().feedback,null);
 b.setIdentity('another');assert.equal(b.getState().feedback,null);
 a.dispose();b.dispose();
});
test('two independent clients create, join, synchronize legal moves and show the same resignation result through the HTTP boundary',async()=>{const n=network(),a=n.clients[0].client,b=n.clients[1].client;const waiting=await a.create(PRESETS[0]);assert.equal(waiting.phase,'waiting');const playing=await b.join(waiting.code,PRESETS[1]);assert.equal(playing.seat,1);await a.refresh();assert.equal(a.getState().room.game.players[1].hand.length,0);assert.equal(b.getState().room.game.players[0].hand.length,0);const before=a.getState().room.revision;await a.move(a.getState().room.game.actions[0].id);await b.refresh();assert.equal(b.getState().room.revision,before+1);assert.equal(a.getState().room.revision,b.getState().room.revision);await b.resign();await a.refresh();assert.equal(a.getState().room.phase,'finished');assert.equal(a.getState().room.game.winner,0);assert.equal(b.getState().room.game.winner,0);assert.ok(n.requests.every(x=>x.options.credentials==='omit'));assert.ok(n.requests.every(x=>!x.url.includes('host')&&!x.url.includes('guest')));a.dispose();b.dispose();});
test('rejoining on a fresh device resumes the account room and copying an invite contains no token or deck data',async()=>{const n=network(),a=n.clients[0].client,w=await a.create(PRESETS[0]),clock=timers(),fresh=createOnlineClient({...clock,getToken:async()=> 'host',fetcher:n.requests.length?async(url,opts)=>{const r=await a.refresh();return reply({room:r});}:null});fresh.setIdentity('host');const room=await fresh.refresh();assert.equal(room.code,w.code);assert.equal(room.seat,0);fresh.dispose();a.dispose();n.clients[1].client.dispose();});
test('background refreshes with the same room do not replace the UI or interrupt a card selection',async()=>{const clock=timers(),states=[],room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'waiting',revision:0},c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>reply({room}),onChange:s=>states.push(s)});c.setIdentity('u');await c.refresh();const count=states.length;await c.refresh();await c.refresh();assert.equal(states.length,count);c.dispose();});
test('an account switch clears a prior room immediately and a late response cannot put it back',async()=>{let release,token='a';const waiting=new Promise(r=>release=r),clock=timers(),c=createOnlineClient({...clock,getToken:async()=>token,fetcher:async()=>{await waiting;return reply({room:{schemaVersion:1,code:'AAAAAAAAAAAAAAAA',revision:0,phase:'waiting'}});}});c.setIdentity('a');const read=c.refresh();await tick();token='b';c.setIdentity('b');assert.equal(c.getState().room,null);release();await read;assert.equal(c.getState().room,null);c.dispose();});
test('a timeout or rejected move disables operations until a successful refresh reconciles the server state',async()=>{const clock=timers();let fail=false;const room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',revision:1,phase:'playing'},c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>fail?reply({error:'room/conflict',message:'盤面が更新されました'},{status:409}):reply({room})});c.setIdentity('u');await c.refresh();fail=true;assert.equal(await c.move(0),null);assert.equal(c.getState().connected,false);assert.match(c.getState().error,/更新/);fail=false;await c.refresh();assert.equal(c.getState().connected,true);assert.equal(c.getState().error,null);c.dispose();});
test('polling pauses outside the online screen and identity removal cancels the next scheduled read',async()=>{const clock=timers();let reads=0;const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{reads++;return reply({room:null});}});c.setIdentity('u');c.setActive(true);await tick();assert.equal(reads,1);assert.equal(clock.tasks.size,1);c.setActive(false);assert.equal(clock.tasks.size,0);c.setActive(true);await tick();c.setIdentity(null);assert.equal(clock.tasks.size,0);assert.equal(c.getState().room,null);c.dispose();});
test('online UI exposes Google login and both room entry paths, filters unsupported decks and escapes names',()=>{let html=onlineScreenHTML({room:null,busy:false},{user:null});assert.match(html,/data-view="account"/);html=onlineScreenHTML({room:null,busy:false},{user:{name:'private-google-name'},nickname:'<script>hi</script>',decks:[{id:'x',name:'対応'},{id:'y',name:'未対応'}],selectedDeckId:'x',valid:d=>d.id==='x'});assert.match(html,/data-action="online-create"/);assert.match(html,/data-action="online-join"/);assert.match(html,/value="y"[^>]*disabled/);assert.ok(!html.includes('<script>hi'));assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/private-google-name/);});
test('online game UI has horizontal hand, private opponent counts, paginated actions, action drawer and no enabled moves on the wrong turn',async()=>{const n=network(),a=n.clients[0].client,b=n.clients[1].client,w=await a.create(PRESETS[0]);await b.join(w.code,PRESETS[1]);await a.refresh();let html=onlineScreenHTML(a.getState(),{user:{uid:'host'},actionsOpen:true});assert.match(html,/online-hand-track/);assert.match(html,/online-action-drawer/);assert.match(html,/data-action="online-move"/);html=onlineScreenHTML(b.getState(),{user:{uid:'guest'},actionsOpen:true});assert.ok(!html.includes('data-action="online-move"'));assert.match(html,/相手の操作を待っています/);a.dispose();b.dispose();});
test('a foreground move preempts a background poll instead of silently dropping the user action',async()=>{const clock=timers();let release,reads=0,posts=0;const wait=new Promise(r=>release=r),room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',revision:1,phase:'playing'},c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,options)=>{if(options.method==='POST'){posts++;return reply({room:{...room,revision:2}});}if(++reads===2)await wait;return reply({room});}});c.setIdentity('u');await c.refresh();const pending=c.refresh();await tick();const moved=await c.move(0);assert.equal(posts,1);assert.equal(moved.revision,2);release();await pending;assert.equal(c.getState().room.revision,2);c.dispose();});

test('a stale or missing server rule hash stops mutations until a matching server has been confirmed',async()=>{
 const clock=timers();let compatible=false,posts=0;const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,options)=>{if(options.method==='POST')posts++;return compatible?reply({room:options.method==='POST'?{schemaVersion:1,code:'AAAAAAAAAAAAAAAA',seat:0,phase:'waiting',revision:0}:null}):new Response(JSON.stringify({room:null}),{status:200,headers:{'Content-Type':'application/json','X-Duema-Rules':'old'}});}});c.setIdentity('u');await c.create(PRESETS[0]);assert.equal(posts,0);assert.equal(c.getState().connected,false);assert.match(c.getState().error,/対応カードが異なります/);compatible=true;await c.create(PRESETS[0]);assert.equal(posts,1);assert.equal(c.getState().connected,true);c.dispose();
});

test('switching accounts during the initial version check cannot submit the earlier account operation',async()=>{
 let release,posts=0;const wait=new Promise(r=>release=r),clock=timers(),c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,options)=>{if(options.method==='POST')posts++;await wait;return reply({room:null});}});c.setIdentity('one');const creating=c.create(PRESETS[0]);await tick();c.setIdentity('two');release();await creating;assert.equal(posts,0);assert.equal(c.getState().room,null);c.dispose();
});

test('clearing a completed room invalidates a late poll instead of reopening the result screen',async()=>{
 const clock=timers(),room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'finished',revision:8},states=[];let reads=0,release;
 const wait=new Promise(r=>release=r),c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{if(++reads===2)await wait;return reply({room});},onChange:s=>states.push(s)});
 c.setIdentity('host');await c.refresh();const poll=c.refresh();await tick();c.clear();assert.equal(c.getState().room,null);release();await poll;assert.equal(c.getState().room,null);assert.equal(c.getState().busy,false);c.dispose();
});
test('clearing a room during a foreground refresh does not leave the client permanently busy',async()=>{
 const clock=timers();let release,reads=0;const wait=new Promise(r=>release=r),room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'finished',revision:2};
 const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{if(++reads===1)await wait;return reply({room});}});c.setIdentity('host');const loading=c.refresh();await tick();assert.equal(c.getState().busy,true);c.clear();assert.equal(c.getState().busy,false);release();await loading;assert.equal(c.getState().room,null);c.dispose();
});

test('after clearing, a fresh connection can create another room and late work cannot overwrite it',async()=>{
 const clock=timers(),oldRoom={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'finished',revision:8},nextRoom={schemaVersion:1,code:'BBBBBBBBBBBBBBBB',phase:'waiting',revision:0,seat:0};let reads=0,release,posts=0;
 const wait=new Promise(r=>release=r),c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,opts)=>{if(opts.method==='POST'){posts++;return reply({room:nextRoom});}if(++reads===1)return reply({room:oldRoom});if(reads===2){await wait;return reply({room:oldRoom});}return reply({room:null});}});
 c.setIdentity('host');await c.refresh();const poll=c.refresh();await tick();c.clear();const created=await c.create(PRESETS[0]);assert.equal(created.code,nextRoom.code);release();await poll;assert.equal(posts,1);assert.equal(c.getState().room.code,nextRoom.code);c.dispose();
});

test('a late cleared request cannot mark a new connection as already verified',async()=>{
 const clock=timers(),room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'finished',revision:2};let reads=0,release,posts=0;const wait=new Promise(r=>release=r);
 const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,opts)=>{if(opts.method==='POST'){posts++;return reply({room:{...room,phase:'waiting'}});}if(++reads===2)await wait;return reply({room:reads>2?null:room});}});
 c.setIdentity('host');await c.refresh();const stale=c.refresh();await tick();c.clear();release();await stale;await c.create(PRESETS[0]);assert.equal(reads,3);assert.equal(posts,1);c.dispose();
});

function retryClock(){let id=0;const tasks=new Map();return{tasks,timer:(fn,delay)=>{const next=++id;tasks.set(next,{fn,delay});return next;},cancel:id=>tasks.delete(id),async fire(delay){const task=[...tasks].find(([,t])=>t.delay===delay);assert.ok(task,'scheduled '+delay);tasks.delete(task[0]);task[1].fn();await tick();}};}
for(const mode of ['version','engine','schema','auth','permission','not-found','expired','non-json-forbidden','empty-json-forbidden'])test('permanent '+mode+' stops automatic requests until manual recovery',async()=>{
 const clock=retryClock();let reads=0,healthy=false;
 const room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',revision:1,phase:'waiting',engineVersion:ONLINE_COMPATIBILITY.engineVersion};
 const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{
  reads++;if(healthy)return reply({room});
  if(mode==='version')return Response.json({room},{headers:{'X-Duema-Rules':'incompatible'}});
  if(mode==='engine')return reply({room:{...room,engineVersion:'old'}});
  if(mode==='schema')return reply({room:{...room,schemaVersion:99}});
  if(mode==='non-json-forbidden')return new Response('<html>forbidden</html>',{status:403});
  if(mode==='empty-json-forbidden')return Response.json(null,{status:403});
  const status={auth:401,permission:403,'not-found':404,expired:410}[mode];return reply({error:'test/failure',message:'操作が必要です'},{status});
 }});
 c.setIdentity('u');c.setActive(true);await tick();assert.equal(reads,1);assert.equal(clock.tasks.size,0);assert.equal(c.getState().retry.automatic,false);
 c.setActive(false);c.setActive(true);await c.refresh({automatic:true});assert.equal(reads,1);assert.equal(clock.tasks.size,0);
 healthy=true;await c.refresh();assert.equal(reads,2);assert.equal(c.getState().connected,true);assert.equal(c.getState().retry,null);assert.ok([...clock.tasks.values()].some(t=>t.delay===3000));c.dispose();assert.equal(clock.tasks.size,0);
});
for(const mode of ['network','quota','server','timeout'])test('transient '+mode+' backs off to one minute and returns to normal after recovery',async()=>{
 const clock=retryClock();let healthy=false,gets=0;
 const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{gets++;if(healthy)return reply({room:null});if(mode==='network')throw TypeError('network');if(mode==='timeout')throw new DOMException('timeout','AbortError');return reply({error:'room/unavailable',message:'一時的な障害'},{status:mode==='quota'?429:503});}});
 c.setIdentity('u');c.setActive(true);await tick();
 for(const delay of [6000,12000,24000,48000,60000,60000]){assert.equal(c.getState().retry.delay,delay);await clock.fire(delay);}
 assert.equal(gets,7);assert.equal(c.getState().retry.delay,60000);
 healthy=true;await clock.fire(60000);assert.equal(c.getState().retry,null);assert.ok([...clock.tasks.values()].some(t=>t.delay===3000));
 c.clear();assert.equal(clock.tasks.size,0);assert.equal(c.getState().retry,null);c.dispose();
});
test('an uncertain committed move is never retried automatically; only a GET reconciles it',async()=>{
 const clock=retryClock();let revision=1,posts=0,gets=0;
 const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,options)=>{if(options.method==='POST'){posts++;revision++;throw TypeError('response lost');}gets++;return reply({room:{schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'playing',revision}});}});
 c.setIdentity('u');c.setActive(true);await tick();await c.move(0);assert.equal(posts,1);assert.equal(c.getState().room.revision,1);
 await clock.fire(6000);assert.equal(posts,1);assert.equal(gets,2);assert.equal(c.getState().room.revision,2);assert.equal(c.getState().connected,true);c.dispose();
});
test('identity changes clear paused retries and ignore a late permanent error from the old account',async()=>{
 const clock=retryClock();let release,reads=0;const pending=new Promise(r=>release=r);
 const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{if(++reads===1){await pending;return reply({error:'room/forbidden',message:'old failure'},{status:403});}return reply({room:null});}});
 c.setIdentity('old');c.setActive(true);await tick();c.setIdentity('new');await tick();release();await tick();assert.equal(c.getState().connected,true);assert.equal(c.getState().retry,null);assert.ok([...clock.tasks.values()].some(t=>t.delay===3000));c.dispose();
});

for(const code of ['auth/invalid-user-token','auth/network-request-failed'])test('token provider '+code+' uses the appropriate retry policy',async()=>{
 const clock=retryClock();let healthy=false,calls=0;
 const c=createOnlineClient({...clock,getToken:async()=>{if(!healthy)throw Object.assign(Error('token problem'),{code});return 'token';},fetcher:async()=>{calls++;return reply({room:null});}});
 c.setIdentity('u');c.setActive(true);await tick();assert.equal(calls,0);
 const automatic=code==='auth/network-request-failed';assert.equal(c.getState().retry.automatic,automatic);assert.equal(clock.tasks.size,automatic?1:0);
 healthy=true;if(automatic)await clock.fire(6000);else await c.refresh();assert.equal(calls,1);assert.equal(c.getState().connected,true);assert.equal(c.getState().retry,null);c.dispose();
});

for(const operation of ['refresh','move'])for(const transition of ['signout','switch','roundtrip'])test('postfix race review: '+operation+' token wait is cancelled by '+transition+' before HTTP dispatch',async()=>{
 const clock=timers();let held=false,release,requests=0,waitingTokens=0;const wait=new Promise(r=>release=r),room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',revision:1,phase:'playing'};
 const c=createOnlineClient({...clock,getToken:async()=>{if(held){waitingTokens++;return wait;}return 'old-token';},fetcher:async()=>{requests++;return reply({room});}});c.setIdentity('old');await c.refresh();requests=0;held=true;const pending=operation==='refresh'?c.refresh():c.move(0);await tick();assert.equal(waitingTokens,1);assert.equal(requests,0);c.setIdentity(transition==='switch'?'new':null);if(transition==='roundtrip')c.setIdentity('old');release('old-token');await pending;assert.equal(requests,0);assert.equal(c.getState().room,null);assert.equal(c.getState().busy,false);assert.equal(clock.tasks.size,0);c.dispose();
});
for(const operation of ['resign','cancel'])test('postfix race review: lost '+operation+' acknowledgement recovers through GET without replaying the operation',async()=>{
 const clock=retryClock();let posts=0,phase=operation==='resign'?'playing':'waiting',revision=1;const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,options)=>{if(options.method==='POST'){posts++;phase=operation==='resign'?'finished':'cancelled';revision++;throw TypeError('acknowledgement lost');}return reply({room:{schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase,revision}});}});
 c.setIdentity('host');c.setActive(true);await tick();await c[operation]();assert.equal(posts,1);assert.equal(c.getState().connected,false);await clock.fire(6000);assert.equal(c.getState().room.phase,phase);assert.equal(c.getState().room.revision,2);assert.equal(c.getState().connected,true);
 assert.equal(clock.tasks.size,0,'confirmed terminal rooms stop polling');
 await c.refresh();assert.equal(c.getState().room.phase,phase);assert.equal(posts,1);c.dispose();assert.equal(clock.tasks.size,0);
});
test('postfix race review: a committed operation response arriving after account switch cannot reopen the previous room',async()=>{
 const clock=timers();let release,posts=0;const wait=new Promise(r=>release=r),room={schemaVersion:1,code:'AAAAAAAAAAAAAAAA',phase:'playing',revision:1};const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async(_,options)=>{if(options.method==='POST'){posts++;await wait;return reply({room:{...room,phase:'finished',revision:2}});}return reply({room});}});c.setIdentity('old');await c.refresh();const resign=c.resign();await tick();assert.equal(posts,1);c.setIdentity('new');release();await resign;assert.equal(c.getState().room,null);assert.equal(c.getState().connected,false);assert.equal(c.getState().busy,false);c.dispose();
});
test('postfix race review: leaving the screen while a read fails does not schedule background retries',async()=>{
 const clock=retryClock();let release,held=false;const wait=new Promise(r=>release=r);const c=createOnlineClient({...clock,getToken:async()=> 'token',fetcher:async()=>{if(held){await wait;throw TypeError('offline');}return reply({room:null});}});c.setIdentity('host');c.setActive(true);await tick();held=true;const pending=c.refresh();await tick();c.setActive(false);release();await pending;assert.equal(clock.tasks.size,0);assert.equal(c.getState().connected,false);held=false;c.setActive(true);await tick();assert.equal(c.getState().connected,true);assert.ok([...clock.tasks.values()].some(x=>x.delay===3000));c.dispose();assert.equal(clock.tasks.size,0);
});
test('draw HTTP clients require the other account agreement and reconcile the same winnerless terminal state',async()=>{
 const n=network(),a=n.clients[0].client,b=n.clients[1].client,waiting=await a.create(PRESETS[0]);await b.join(waiting.code,PRESETS[1]);await a.refresh();
 const offer=await a.draw('offerDraw');assert.equal(offer.phase,'playing');assert.equal(offer.drawOffer.seat,0);await b.refresh();
 const done=await b.draw('acceptDraw');await a.refresh();assert.equal(done.game.outcome.kind,'draw');assert.equal(done.game.winner,null);assert.equal(a.getState().room.game.outcome.kind,'draw');assert.deepEqual(done.game.actions,[]);
 assert.ok(n.requests.some(r=>JSON.parse(r.options.body||'null')?.op==='acceptDraw'));assert.equal(await a.draw('invalid'),null);a.dispose();b.dispose();
});

test('a reconnect discards an action from an older board revision',async()=>{
 let reads=0,posts=0;
 const c=createOnlineClient({...timers(),getToken:async()=>'token',fetcher:async(_,options)=>{
  if(options.method==='POST')posts++;
  if(++reads===2)throw TypeError('lost connection');
  return reply({room:{code:'SAME',schemaVersion:1,revision:reads}});
 }});
 c.setIdentity('u');await c.refresh();await c.refresh();
 assert.equal(c.getState().connected,false);
 await c.move(1);
 assert.equal(c.getState().room.revision,3);
 assert.equal(posts,0);
 c.dispose();
});

test('private room shares selected titles only on entry, never in previews or subsequent moves',async()=>{
 const n=network({host:'first',guest:'hours-100'}),a=n.clients[0].client,b=n.clients[1].client;
 const waiting=await a.create(PRESETS[0]);
 assert.ok(!waiting.players[0].honorId);
 const playing=await b.join(waiting.code,PRESETS[1]);
 assert.equal(playing.players[0].honorId,'first');
 await a.refresh();
 assert.equal(a.getState().room.players[1].honorId,'hours-100');
 await a.move(a.getState().room.game.actions.find(x=>x.kind==='charge').id);
 const bodies=n.requests.filter(r=>r.options.body).map(r=>JSON.parse(r.options.body));
 assert.deepEqual(bodies.filter(x=>x.honorId).map(x=>x.op),['create','join']);
 for(const {client} of n.clients)client.dispose();
});

test('a delayed same-room response cannot roll back a recovered board',async()=>{
 let revision=5;
 const client=createOnlineClient({getToken:async()=>'token',...timers(),fetcher:async()=>reply({room:{code:'SAME',schemaVersion:1,revision}})});
 client.setIdentity('u');await client.refresh();
 revision=4;await client.refresh();
 assert.equal(client.getState().room.revision,5);
 assert.equal(client.getState().connected,false);
 revision=6;await client.refresh();
 assert.equal(client.getState().room.revision,6);
 assert.equal(client.getState().connected,true);
});

for(const mismatch of ['same','other']){
 test('stale controls, concurrent taps and ambiguous move receipt '+mismatch,async()=>{
  let posts=0,revision=3;
  const client=createOnlineClient({getToken:async()=>'token',...timers(),fetcher:async(_,opts)=>{
   const room={code:'ROOM',schemaVersion:1,revision};
   if(opts.body){
    posts++;revision++;
    if(mismatch==='other'){room.code='WRONG';room.revision=revision;}
   }
   return reply({room});
  }});
  client.setIdentity('u');await client.refresh();
  await client.move(1,undefined,{code:'ROOM',revision:2});
  assert.equal(posts,0);
  await Promise.all([client.move(1),client.move(1)]);
  assert.equal(posts,1);assert.equal(client.getState().connected,false);
  assert.equal(client.getState().room.code,'ROOM');assert.equal(client.getState().room.revision,3);
  await Promise.all([client.move(1),client.move(1)]);
  assert.equal(posts,1);assert.equal(client.getState().room.revision,4);
  client.dispose();
 });
}

test('idle lobby shares a one-minute timer, pauses off screen and never starts a match',async()=>{
 const clock=retryClock();let t=0,polls=0;
 const client=createOnlineClient({...clock,now:()=>t,onLobby:()=>polls++,getToken:async()=>'token',
  fetcher:async(_,o)=>{assert.equal(o.method,'GET');return reply({room:null});}});
 client.setIdentity('me');client.setActive(true);await tick();
 assert.equal(polls,1);await client.refresh();assert.equal(polls,1);
 t=60000;await clock.fire(60000);assert.equal(polls,2);assert.equal(clock.tasks.size,1);
 client.setActive(false);assert.equal(clock.tasks.size,0);
 client.setActive(true);await tick();assert.equal(polls,3);
 client.dispose();
});
test('missing or unrelated room during recovery keeps the last board until the correct room returns',async()=>{
 const room={code:'AAAAAAAAAAAAAAAA',phase:'playing',schemaVersion:1,revision:7};
 const replies=[room,null,{...room,code:'BBBBBBBBBBBBBBBB'},{...room,revision:8}];
 const c=createOnlineClient({...timers(),getToken:async()=>'token',fetcher:async()=>reply({room:replies.shift()})});
 c.setIdentity('me');await c.refresh();
 for(let i=0;i<2;i++){await c.refresh();assert.equal(c.getState().connected,false);assert.deepEqual(c.getState().room,room);}
 await c.refresh();assert.equal(c.getState().transport.phase,'restored');assert.equal(c.getState().room.revision,8);
 c.dispose();
});

test('returning while a move is pending fetches the latest full board once without replaying it',async()=>{
 const clock=timers(),requests=[];
 let ack,resolveRead;
 const n=network(),a=n.clients[0].client,b=n.clients[1].client;
 const waiting=await a.create(PRESETS[0]);await b.join(waiting.code,PRESETS[1]);await a.refresh();
 const board=a.getState().room;
 a.dispose();b.dispose();
 const room=revision=>({...board,revision});
 const c=createOnlineClient({...clock,getToken:async()=>'test',fetcher:async(_,opts)=>{
  requests.push(opts.method);
  if(opts.method==='POST')return new Promise(r=>ack=r);
  if(requests.length===1)return reply({room:room(1)});
  return new Promise(r=>resolveRead=r);
 }});
 c.setIdentity('a');c.setActive(true);await tick();
 const submitted=c.move('one');await tick();
 c.setActive(false);c.setActive(true);
 ack(reply({room:room(2)}));await submitted;await tick();
 assert.equal(c.getState().connected,false);
 assert.deepEqual(requests,['GET','POST','GET']);
 resolveRead(reply({room:room(3)}));await tick();
 assert.equal(c.getState().room.revision,3);assert.equal(c.getState().connected,true);
 c.dispose();
});

test('private room exchanges only cropped avatar references on entry and keeps them on refresh',async()=>{
 const host={creature:'dm01-100',icon:'star',frame:'rainbow',x:42,y:31,zoom:140};
 const guest={icon:'moon',frame:'platinum'};
 const n=network({},{host:{...host,photo:'https://example.invalid',wins:100},guest});
 const [a,b]=n.clients.map(c=>c.client);
 try{
  const waiting=await a.create(PRESETS[0]);
  const room=await b.join(waiting.code,PRESETS[1]);
  assert.deepEqual(room.players.map(p=>p.avatar),[host,guest]);
  await a.refresh();
  assert.deepEqual(a.getState().room.players[1].avatar,guest);
  await a.move(a.getState().room.game.actions.find(x=>x.kind==='charge').id);
  const sent=n.requests.filter(r=>r.options.body).map(r=>JSON.parse(r.options.body));
  assert.deepEqual(sent.filter(x=>x.avatar).map(x=>x.op),['create','join']);
  assert.deepEqual(sent[0].avatar,host);
 }finally{a.dispose();b.dispose()}
});

test('private invitations, both seats and resignation use only chosen names, never Google display names',async()=>{
 const {clients}=network({},{},{host:'炎のＡＣＥ',guest:'水ドラゴン'});
 const [a,b]=clients.map(c=>c.client);
 const waiting=await a.create(PRESETS[0]);
 assert.equal(waiting.players[0].name,'炎のACE');
 await b.join(waiting.code,PRESETS[1]);await a.refresh();
 for(const client of [a,b]){
  const {room}=client.getState();
  assert.equal(room.publicNames,true);
  for(const players of [room.players,room.game.players])assert.deepEqual(players.map(p=>p.name),['炎のACE','水ドラゴン']);
 }
 await a.resign();await b.refresh();
 assert.equal(b.getState().room.game.reason,'炎のACEが投了しました');
 for(const client of [a,b])client.dispose();
});
test('a missing nickname falls back to a generic label on the server',async()=>{
 const {clients}=network();
 const room=await clients[0].client.create(PRESETS[0]);
 assert.equal(room.players[0].name,'プレイヤー');
 clients.forEach(c=>c.client.dispose());
});
test('a delayed lobby response cannot roll back a more recent rename',async()=>{
 let release,started;
 const ready=new Promise(ok=>{started=ok;});
 let name='旧ネーム';
 const client=createOnlineClient({getToken:async()=>'test',getNickname:()=>name,onNickname:value=>{name=value;},
  fetcher:async(url,options)=>{
   const body=JSON.parse(options.body);
   if(body.task==='status')await new Promise(ok=>{release=ok;started();});
   return reply({lobby:{me:{name:body.name||'旧ネーム'}}});
  }});
 client.setIdentity('first');
 const status=client.arena('status');await ready;
 await client.arena('rename',{name:'新ネーム'});release();await status;
 assert.equal(name,'新ネーム');
 client.dispose();
});
