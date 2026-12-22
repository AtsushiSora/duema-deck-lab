import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
import test from 'node:test';import assert from 'node:assert/strict';import {randomBytes}from'node:crypto';
import {createDuelService,openRoom,sealRoom,DuelError,ROOM_LIFETIME}from'../server/duel-core.mjs';import{createDuelHandler}from'../server/duel-handler.mjs';import{createFirestoreStore}from'../server/duel-store.mjs';import{e,PRESETS}from'./target-fixture.mjs';
// Only opt in for a single, isolated match process. The server normally uses
// fresh crypto randomness even though setup() supplies the fixture seed.
if(process.env.SEEDED_MATCH==='1'&&process.execArgv.some(arg=>arg.startsWith('--test-name-pattern=^'))){
 e.setRandomSource(null);
}
const key=randomBytes(32).toString('base64'),host={uid:'host-uid',name:'自分'},guest={uid:'guest-uid',name:'友達'},third={uid:'third-uid',name:'第三者'},requestId=n=>'request-'+String(n).padStart(16,'0');
function setup(){const rooms=new Map(),sessions=new Map();let version=0,time=1700000000000,codes=0,writes=0;const store={async getRoom(code,token){const r=rooms.get(code);if(r&&r.doc.phase!=='waiting'&&![r.doc.hostUid,r.doc.guestUid].includes(token))throw new DuelError('room/forbidden','参加者のみ',403);return r?structuredClone(r):null;},async getSession(uid,token){assert.equal(uid,token);return structuredClone(sessions.get(uid)||null);},async commit({doc,previous,session},token){const current=rooms.get(doc.code);if(current?(current.version!==previous):previous!==null)throw new DuelError('room/conflict','更新競合',409);if(session){const prior=sessions.get(session.uid);if(prior?prior.version!==session.previous:session.previous!==null)throw new DuelError('room/conflict','セッション更新競合',409);}assert.ok([doc.hostUid,doc.guestUid].includes(token));rooms.set(doc.code,{doc:structuredClone(doc),version:'v'+ ++version});if(session)sessions.set(session.uid,{code:session.code,version:'v'+version});writes++;}};const service=createDuelService({store,key,now:()=>time,seed:()=>42,code:()=>String(++codes).padStart(16,'A')});return{service,store,rooms,sessions,get writes(){return writes;},advance:ms=>time+=ms,raw:code=>openRoom(rooms.get(code).doc,key),async start(){const waiting=await service.create({deck:PRESETS[0],requestId:requestId('create')},host,host.uid);const joined=await service.join({code:waiting.code,deck:PRESETS[1],requestId:requestId('join')},guest,guest.uid);return {code:waiting.code,joined};}};}
const move=async(h,room,id='move')=>{
 const raw=h.raw(room.code),start=performance.now(),a=e.chooseAI(raw.game),user=a.player?guest:host;
 const chosen=performance.now();
 const result=await h.service.move({code:room.code,revision:room.revision,actionId:a.id,requestId:requestId(id)},user,user.uid);
 if(process.env.REPORT_MATCH_TIMES&&((room.revision%10===0)||performance.now()-start>2000)){
   console.log('revision',room.revision,'turn',raw.game.turn,'ai_ms',Math.round(chosen-start),'move_ms',Math.round(performance.now()-chosen));
 }
 return result;
};
test('room storage is authenticated encryption bound to identity, code, phase, revision and expiration',async()=>{const h=setup(),{code}=await h.start(),doc=h.rooms.get(code).doc,text=JSON.stringify(doc);assert.ok(!text.includes(PRESETS[0].name));assert.ok(!text.includes('cardId'));assert.equal(h.raw(code).game.players.length,2);for(const change of[{revision:100},{code:'1234567890ABCDEF'},{hostUid:'attacker'},{phase:'finished'},{expiresAt:1},{ciphertext:doc.ciphertext.slice(0,-10)+'AAAAAAAAAA'}])assert.throws(()=>openRoom({...doc,...change},key),e=>e.code==='room/integrity');assert.throws(()=>openRoom(doc,randomBytes(32).toString('base64')));});
test('creating, joining and refreshing persists the same room without exposing the opponent hand, deck order or random state',async()=>{const h=setup(),{code,joined}=await h.start();for(const u of[host,guest]){const v=await h.service.get(code,u,u.uid),seat=u===host?0:1,raw=h.raw(code);assert.equal(v.seat,seat);assert.equal(v.game.players[seat].hand.length,5);assert.equal(v.game.players[1-seat].hand.length,0);assert.equal(v.game.players[1-seat].handCount,5);for(const hidden of['seed','rng','decks','ciphertext','hostUid','guestUid'])assert.ok(!Object.hasOwn(v,hidden));for(const x of[...raw.game.players[1-seat].hand,...raw.game.players[0].shields,...raw.game.players[1].shields,...raw.game.players[0].deck,...raw.game.players[1].deck])assert.ok(!JSON.stringify(v).includes(x.uid));assert.equal((await h.service.resume(u,u.uid)).code,code);}assert.equal(joined.phase,'playing');assert.equal(h.rooms.size,1);});
test('self-play, invalid and unsupported decks, and a second active room are rejected',async()=>{const h=setup();await assert.rejects(h.service.create({deck:{name:'bad',cards:[]},requestId:requestId(1)},host,host.uid),e=>e.code==='deck/invalid');const w=await h.service.create({deck:PRESETS[0],requestId:requestId(2)},host,host.uid);await assert.rejects(h.service.join({code:w.code,deck:PRESETS[1],requestId:requestId(3)},host,host.uid),e=>e.code==='room/self');await assert.rejects(h.service.create({deck:PRESETS[0],requestId:requestId(4)},host,host.uid),e=>e.code==='room/active');assert.equal(h.writes,1);});
test('a waiting invitation reveals only the host profile; a third account cannot read or act after joining',async()=>{const h=setup(),w=await h.service.create({deck:PRESETS[0],requestId:requestId(1)},host,host.uid),preview=await h.service.get(w.code,third,third.uid);assert.equal(preview.canJoin,true);assert.equal(preview.game,undefined);assert.ok(!JSON.stringify(preview).includes(PRESETS[0].name));await h.service.join({code:w.code,deck:PRESETS[1],requestId:requestId(2)},guest,guest.uid);await assert.rejects(h.service.get(w.code,third,third.uid),e=>e.code==='room/forbidden');await assert.rejects(h.service.move({code:w.code,revision:1,actionId:0,requestId:requestId(3)},third,third.uid),e=>e.code==='room/forbidden');});
test('two accounts racing for the second seat cannot both join or overwrite the chosen deck',async()=>{const h=setup(),w=await h.service.create({deck:PRESETS[0],requestId:requestId(1)},host,host.uid),out=await Promise.allSettled([guest,third].map((u,i)=>h.service.join({code:w.code,deck:PRESETS[1],requestId:requestId(i+2)},u,u.uid)));assert.equal(out.filter(x=>x.status==='fulfilled').length,1);assert.equal(h.writes,2);assert.ok([guest.uid,third.uid].includes(h.raw(w.code).guestUid));});
test('the server validates turn ownership and stale revisions and never accepts a caller-supplied game state',async()=>{const h=setup(),r=await h.start(),s=h.raw(r.code);assert.equal(s.game.active,0);await assert.rejects(h.service.move({code:r.code,revision:1,actionId:0,requestId:requestId(3)},guest,guest.uid),e=>e.code==='move/illegal');await assert.rejects(h.service.move({code:r.code,revision:0,actionId:0,requestId:requestId(4)},host,host.uid),e=>e.code==='room/conflict');await assert.rejects(h.service.move({code:r.code,revision:1,actionId:9999,requestId:requestId(5)},host,host.uid),e=>e.code==='move/illegal');const v=await h.service.move({code:r.code,revision:1,actionId:0,requestId:requestId(6),game:{winner:0},uid:guest.uid},host,host.uid);assert.equal(v.game.winner,null);assert.equal(v.revision,2);});
test('a repeated move request and an uncertain create response are idempotent',async()=>{const h=setup(),body={deck:PRESETS[0],requestId:requestId('create')},w=await h.service.create(body,host,host.uid);assert.equal((await h.service.create(body,host,host.uid)).code,w.code);assert.equal(h.writes,1);const v=await h.service.join({code:w.code,deck:PRESETS[1],requestId:requestId('join')},guest,guest.uid),b={code:w.code,revision:v.revision,actionId:0,requestId:requestId('move')},first=await h.service.move(b,host,host.uid),second=await h.service.move(b,host,host.uid);assert.equal(second.revision,first.revision);assert.equal(h.writes,3);});
test('concurrent actions from a duplicated tab commit exactly once',async()=>{const h=setup(),{code}=await h.start(),out=await Promise.allSettled([1,2].map(n=>h.service.move({code,revision:1,actionId:0,requestId:requestId(n)},host,host.uid)));assert.equal(out.filter(x=>x.status==='fulfilled').length,1);assert.equal(h.raw(code).game.actions,1);assert.equal(h.writes,3);});
test('resignation works during the other player turn and survives a new client; expired rooms are read only',async()=>{const h=setup(),{code}=await h.start(),done=await h.service.resign({code,revision:1,requestId:requestId(9)},guest,guest.uid);assert.equal(done.game.winner,0);assert.equal(done.phase,'finished');assert.equal((await h.service.get(code,host,host.uid)).game.winner,0);await assert.rejects(h.service.move({code,revision:done.revision,actionId:0,requestId:requestId(10)},host,host.uid),e=>e.code==='room/phase');const next=await h.service.create({deck:PRESETS[0],requestId:requestId(11)},host,host.uid);h.advance(ROOM_LIFETIME+1);assert.equal((await h.service.get(next.code,host,host.uid)).phase,'expired');assert.equal(await h.service.resume(host,host.uid),null);});
test('a complete two-account game passes through encrypted persistence after every action and produces the same winner for both clients',async()=>{const h=setup();let r=(await h.start()).joined;for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,n);const s=h.raw(r.code).game;assert.equal(e.physicalCards(s).length,80);assert.equal(new Set(e.physicalCards(s).map(x=>x.uid)).size,80);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});
test('HTTP middleware rejects anonymous, forged, wrong-provider and cross-origin requests and binds identity to verified claims',async()=>{const calls=[],service={create:async(b,u,t)=>{calls.push({b,u,t});return {schemaVersion:1,code:'test'};},resume:async()=>null};const handler=createDuelHandler({service,verifyToken:async t=>{if(t==='bad')throw Error('private details');return {uid:host.uid,name:host.name,firebase:{sign_in_provider:t==='password'?'password':'google.com'}};}});for(const[token,status]of[[null,401],['bad',401],['password',401]]){const r=await handler(new Request('https://duema-deck-lab.netlify.app/api/duel',{headers:token?{Authorization:'Bearer '+token}:{}}));assert.equal(r.status,status);assert.ok(!(await r.text()).includes('private details'));}const cross=await handler(new Request('https://duema-deck-lab.netlify.app/api/duel',{headers:{Authorization:'Bearer good',Origin:'https://evil.example'}}));assert.equal(cross.status,403);const r=await handler(new Request('https://duema-deck-lab.netlify.app/api/duel',{method:'POST',headers:{'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash,Authorization:'Bearer good','Content-Type':'application/json'},body:JSON.stringify({schemaVersion:1,op:'create',uid:'forged'})}));assert.equal(r.status,200);assert.equal(calls[0].u.uid,host.uid);assert.equal(r.headers.get('cache-control'),'no-store');});
test('Firestore transport uses caller authentication, compare-and-set writes and an atomic session pointer',async()=>{const calls=[],store=createFirestoreStore({fetcher:async(url,options)=>{calls.push({url,options});return Response.json(url.endsWith(':commit')?{writeResults:[]}:{name:'n',fields:{code:{stringValue:'AAAAAAAAAAAAAAAA'},expiresAt:{timestampValue:'2026-10-22T12:00:00Z'},revision:{integerValue:'3'}},updateTime:'2026-10-22T01:02:03.123456789Z'});}});const row=await store.getRoom('AAAAAAAAAAAAAAAA','caller-token');assert.equal(row.doc.revision,3);assert.equal(row.version,'2026-10-22T01:02:03.123456789Z');await store.commit({doc:{code:'AAAAAAAAAAAAAAAA',ciphertext:'encrypted',expiresAt:Date.now(),revision:4},previous:row.version,session:{uid:host.uid,code:'AAAAAAAAAAAAAAAA'}},'caller-token');const b=JSON.parse(calls[1].options.body);assert.equal(b.writes.length,2);assert.deepEqual(b.writes[0].currentDocument,{updateTime:row.version});assert.equal(b.writes[0].updateTransforms[0].setToServerValue,'REQUEST_TIME');assert.equal(calls[1].options.headers.Authorization,'Bearer caller-token');});
test('new No02 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[1],h=setup();const w=await h.service.create({deck,requestId:requestId('zard-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('zard-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'zard-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('new No03 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[2],h=setup();const w=await h.service.create({deck,requestId:requestId('jaou-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('jaou-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'jaou-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});
test('negative infinity during a leave replacement remains visible after online JSON projection',async()=>{const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),x=inst('dmrp17-s07');x.powerModifiers=[{amount:'-infinity',spellCost:4,expires:'end',who:0}];room.game.players[0].battle=[x];const v=JSON.parse(JSON.stringify(projectRoom(room,host)));assert.equal(v.game.players[0].battle[0].power,'-∞');});

test('new No17 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[16],h=setup();const w=await h.service.create({deck,requestId:requestId('giant-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('giant-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'giant-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('new No10 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[9],h=setup();const w=await h.service.create({deck,requestId:requestId('gachi-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('gachi-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'gachi-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});test('Orochi private deck top is projected only to its controlling account during its own turn',async()=>{const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),{onlineScreenHTML}=await import('../dist/online-ui.js'),h=setup(),{code}=await h.start(),room=h.raw(code);room.game.players[0].battle=[inst('dmrp17-s11')];const own=projectRoom(room,host),other=projectRoom(room,guest);assert.equal(own.game.players[0].deckTop.id,room.game.players[0].deck[0].cardId);assert.ok(!other.game.players[0].deckTop);assert.ok(!other.game.players[1].deckTop);assert.match(onlineScreenHTML({room:own,connected:true},{user:host}),/山札の上：/);room.game.active=1;assert.ok(!projectRoom(room,host).game.players[0].deckTop);});

test('new No18 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[17],h=setup();const w=await h.service.create({deck,requestId:requestId('samurai-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('samurai-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'samurai-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('public online gears expose their live attachment and never an opponent private hand',async()=>{const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),g=inst('dm23ex1-058'),x=inst('dm23ex1-033');g.crossedTo={uid:x.uid,incarnation:0};room.game.players[0].battle=[g,x];const v=JSON.parse(JSON.stringify(projectRoom(room,guest)));assert.equal(v.game.players[0].battle[0].type,'gear');assert.deepEqual(v.game.players[0].battle[0].crossedTo,g.crossedTo);assert.equal(v.game.players[0].hand.length,0);x.incarnation=1;assert.ok(!projectRoom(room,guest).game.players[0].battle[0].crossedTo);});

test('new No15 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[14],h=setup();const w=await h.service.create({deck,requestId:requestId('lionel-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('lionel-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'lionel-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('new No25 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[24],h=setup();const w=await h.service.create({deck,requestId:requestId('kenji-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('kenji-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'kenji-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('new No14 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[13],h=setup();const w=await h.service.create({deck,requestId:requestId('travel-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('travel-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'travel-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('new No24 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[23],h=setup();const w=await h.service.create({deck,requestId:requestId('grave-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('grave-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'grave-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('new No01 is accepted by both accounts and all effects survive encrypted online play with private hands',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[0],h=setup();const w=await h.service.create({deck,requestId:requestId('maruru-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('maruru-guest')},guest,guest.uid);for(let n=0;n<800&&r.phase==='playing';n++){r=await move(h,r,'maruru-'+n);const raw=h.raw(r.code).game;assert.equal(e.physicalCards(raw).length,80);assert.equal(new Set(e.physicalCards(raw).map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('No08 accepts both accounts and finishes with80 unique cards after every encrypted move',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[7],h=setup();const w=await h.service.create({deck,requestId:requestId('girls-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('girls-guest')},guest,guest.uid);for(let n=0;n<1200&&r.phase==='playing';n++){r=await move(h,r,'girls-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});
test('online stacked shields expose group size and faceup cards only to either account',async()=>{const h=setup(),{code}=await h.start(),raw=h.raw(code),own=raw.game.players[0],hidden=own.shields[0],face=own.deck.shift();face.faceUp=true;face.shieldCardOnly=true;hidden.shieldGroup=hidden.uid;hidden.shieldStack=[face];h.rooms.get(code).doc=sealRoom(raw,key);for(const user of[host,guest]){const v=await h.service.get(code,user,user.uid),p=v.game.players[0],json=JSON.stringify(v);assert.equal(p.shieldCount,5);assert.equal(p.shieldGroups[0].cardCount,2);assert.deepEqual(p.faceUpShields.map(x=>x.uid),[face.uid]);assert.ok(json.includes(face.uid));assert.ok(!json.includes(hidden.uid));assert.ok(!Object.hasOwn(p.faceUpShields[0],'shieldStack'));}});

test('No04 accepts both accounts and finishes with80 unique cards after every encrypted move',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[3],h=setup();const w=await h.service.create({deck,requestId:requestId('mado-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('mado-guest')},guest,guest.uid);for(let n=0;n<1200&&r.phase==='playing';n++){r=await move(h,r,'mado-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});
test('online forced rematch finishes without a winner or draw and is visible to both players',async()=>{
 const {inst,setup:gameFixture}=await import('./target-fixture.mjs');
 const h=setup(),{code}=await h.start(),raw=h.raw(code),s=raw.game=gameFixture();
 s.active=0;
 const target=inst('dmr20-003'),mondo=inst('dm23rp1-S3'),zero=inst('dmex15-b025');
 s.players[1].battle.push(target);s.players[0].hand.push(mondo);
 s.players[0].deck=Array.from({length:10},()=>inst('dm01-108'));
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===mondo.uid&&a.face===1));
 for(let n=0;s.decision&&n<20;n++)e.step(s,e.chooseAI(s));
 s.players[0].hand.push(zero);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===zero.uid));
 const a=e.getLegalActions(s).find(a=>a.kind==='extended'&&s.decision.choices[a.choice]?.value?.uid===target.uid);
 assert.ok(a);
 h.rooms.get(code).doc=sealRoom(raw,key);
 const finished=await h.service.move({code,revision:raw.revision,actionId:a.id,requestId:requestId('rematch')},host,host.uid);
 assert.equal(finished.phase,'finished');
 for(const user of [host,guest]){
  const view=await h.service.get(code,user,user.uid);
  assert.equal(view.phase,'finished');
  assert.equal(view.game.phase,'rematch');
  assert.equal(view.game.winner,null);
  assert.equal(view.game.draw,false);
  assert.match(view.game.reason,/強制ループ/);
  assert.deepEqual(view.game.actions,[]);
  assert.equal(await h.service.resume(user,user.uid),null);
 }
 await assert.rejects(h.service.move({code,revision:finished.revision,actionId:0,requestId:requestId('end')},host,host.uid),e=>e.code==='room/phase');
});
test('online NewWorld exposes only its public base count and use state to both accounts',async()=>{const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),x=inst('dmrp08-005');x.under=[inst('dmex08-293')];x.g4WorldUsed=true;room.game.players[0].battle=[x];for(const u of[host,guest]){const v=projectRoom(room,u);assert.equal(v.game.players[0].battle[0].type,'field');assert.equal(v.game.players[0].battle[0].worldUsed,true);assert.equal(v.game.players[0].battle[0].under.length,1);assert.equal(v.game.players[1-v.seat].hand.length,0);}});

test('No23 accepts both accounts and finishes with80 unique cards after every encrypted move',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[22],h=setup();const w=await h.service.create({deck,requestId:requestId('redzone-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('redzone-guest')},guest,guest.uid);for(let n=0;n<1200&&r.phase==='playing';n++){r=await move(h,r,'redzone-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});
test('online seals hide their identities from both accounts and extra cards remain public',async()=>{const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),{onlineScreenHTML}=await import('../dist/online-ui.js'),h=setup(),{code}=await h.start(),room=h.raw(code),root=inst('dmex18-s13'),hidden=inst('dmrp15-km1');hidden.sealOf=root.uid;hidden.faceDown=true;root.sealed=true;room.game.players[0].battle=[root];room.game.players[0].seals=[hidden];room.game.players[0].extra=[inst('dm24ex2-036')];for(const u of[host,guest]){const v=JSON.parse(JSON.stringify(projectRoom(room,u))),json=JSON.stringify(v);assert.ok(!json.includes('dmrp15-km1'));assert.ok(!json.includes('∞龍'));assert.equal(v.game.players[0].seals[0].hidden,true);assert.equal(v.game.players[0].seals[0].id,undefined);assert.equal(v.game.players[0].battle[0].sealed,true);assert.equal(v.game.players[0].battle[0].sealCount,1);assert.equal(v.game.players[0].extra[0].id,'dm24ex2-036');const html=onlineScreenHTML({room:v,connected:true},{user:u});assert.match(html,/封印 1枚/);assert.match(html,/超次元 1/);}});

test('No13 accepts both accounts and finishes with80 unique cards after every encrypted move',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[12],h=setup();const w=await h.service.create({deck,requestId:requestId('abyss-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('abyss-guest')},guest,guest.uid);for(let n=0;n<1200&&r.phase==='playing';n++){r=await move(h,r,'abyss-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});

test('Murder hand inspection exposes the whole hand only to its current controller and closes afterwards',async()=>{const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),s=room.game,creature=inst('dm23rp3-S05'),spell=inst('dmex12-035');s.players[1].hand=[creature,spell];s.decision={type:'extended',player:0,source:'dm22rp2-S5',title:'相手の手札を見る',task:{op:'g13_Murder',p:0,source:'dm22rp2-S5'},choices:[{label:'マクアを捨てる',value:creature.uid,cardId:creature.cardId}]};const a=projectRoom(room,host,room.updatedAt),b=projectRoom(room,guest,room.updatedAt);assert.deepEqual(a.game.revealedHand.map(x=>x.id),[creature.cardId,spell.cardId]);assert.equal(a.game.actions[0].uid,creature.uid);assert.equal(b.game.revealedHand,undefined);assert.equal(b.game.actions.length,0);s.decision=null;assert.equal(projectRoom(room,host,room.updatedAt).game.revealedHand,undefined);assert.equal(projectRoom(room,host,room.updatedAt).game.players[1].hand.length,0);});

test('online play labels use the legal twinpact face without exposing the acting hand to its opponent',async()=>{
 const {projectRoom}=await import('../server/duel-core.mjs'),{inst,RS}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),s=room.game;s.phase='main';s.active=0;s.players[0].hand=[inst(RS)];s.players[0].mana=Array.from({length:3},()=>inst('dm01-097'));const own=projectRoom(room,host,room.updatedAt),enemy=projectRoom(room,guest,room.updatedAt),spell=own.game.actions.find(a=>a.kind==='play');assert.equal(spell.playType,'spell');assert.ok(!('face' in spell));assert.equal(enemy.game.actions.length,0);assert.ok(!JSON.stringify(enemy).includes(s.players[0].hand[0].uid));
});

test('No11 accepts both accounts and finishes with80 unique cards after every encrypted move',async()=>{const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveStarter25Decks}=await import('../dist/starter25.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveStarter25Decks(registry)[10],h=setup();const w=await h.service.create({deck,requestId:requestId('hachi-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('hachi-guest')},guest,guest.uid);for(let n=0;n<1200&&r.phase==='playing';n++){r=await move(h,r,'hachi-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);}assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);});
test('QQ online shares only sideways positions and hides library identities and top views',async()=>{const{projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code);room.game.players[0].battle=[inst('dmrp17-s11')];room.game.players[1].battle=[inst('dmrp07-m01')];room.game.players[0].deck[3].g11Sideways=true;for(const user of[host,guest]){const v=projectRoom(room,user),text=JSON.stringify(v);assert.deepEqual(v.game.players[0].sidewaysPositions,[4]);assert.ok(!v.game.players[0].deckTop);for(const x of room.game.players[0].deck)assert.ok(!text.includes(x.uid));}});

test('Viride accepts both accounts and completes encrypted play with eighty unique cards and private shields',async()=>{
 const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveEnvironmentDecks,VIRIDE_TARGET}=await import('../dist/environment.js'),deck=resolveEnvironmentDecks(createCatalogue(snapshot,data.cards,details)).find(d=>d.id===VIRIDE_TARGET),h=setup();
 const w=await h.service.create({deck,requestId:requestId('viride-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('viride-guest')},guest,guest.uid);
 for(let n=0;n<1800&&r.phase==='playing';n++){r=await move(h,r,'viride-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);for(const p of raw.players)for(const x of p.shields)if(!x.faceUp)assert.ok(!JSON.stringify(r).includes(x.uid));}
 assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);
});
test('Viride online choices expose only legal own hand candidates and Garden alternatives retain method selection',async()=>{
 const{projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),s=room.game,x=inst('dm24rp3-S02');s.players[0].hand=[x];s.decision={type:'extended',player:0,source:'dm24rp1-S02',title:'展開するクリーチャーを選ぶ',task:{op:'g26_Deploy',p:0,source:'dm24rp1-S02',max:2},choices:[{label:'ザゼ・ゼーンを出す',value:x.uid,cardId:x.cardId,score:20},{label:'使わない',value:null}]};
 const own=projectRoom(room,host,room.updatedAt),enemy=projectRoom(room,guest,room.updatedAt);assert.equal(own.game.actions[0].uid,x.uid);assert.equal(enemy.game.actions.length,0);assert.ok(!JSON.stringify(enemy).includes(x.uid));
 s.decision=null;s.active=0;s.phase='main';s.players[0].battle=[];s.players[0].mana=Array.from({length:3},()=>inst('dm01-075'));const garden=inst('dm26rp1-024');garden.faceUp=true;s.players[0].shields.push(garden);const choices=projectRoom(room,host,room.updatedAt).game.actions.filter(a=>a.kind==='play'&&a.uid===x.uid);assert.equal(choices.length,2);assert.ok(choices.some(a=>a.requiresMethod));
});

test('Golgy accounts complete encrypted play with eighty unique cards and private hands',async()=>{
 const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveEnvironmentDecks,GOLGY_TARGET}=await import('../dist/environment.js'),deck=resolveEnvironmentDecks(createCatalogue(snapshot,data.cards,details)).find(d=>d.id===GOLGY_TARGET),h=setup();
 const w=await h.service.create({deck,requestId:requestId('golgy-host')},host,host.uid);let r=await h.service.join({code:w.code,deck,requestId:requestId('golgy-guest')},guest,guest.uid);
 for(let n=0;n<1800&&r.phase==='playing';n++){r=await move(h,r,'golgy-'+n);const raw=h.raw(r.code).game,all=e.physicalCards(raw);assert.equal(all.length,80);assert.equal(new Set(all.map(x=>x.uid)).size,80);assert.equal(r.game.players[1-r.seat].hand.length,0);for(const p of raw.players)for(const x of p.shields)if(!x.faceUp)assert.ok(!JSON.stringify(r).includes(x.uid));}
 assert.equal(r.phase,'finished');assert.equal((await h.service.get(r.code,host,host.uid)).game.winner,(await h.service.get(r.code,guest,guest.uid)).game.winner);
});
test('Golgy private library choices and hand selection reach only their current account',async()=>{
 const{projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),s=room.game,x=inst('dm25rp2-S07');s.players[0].hand=[x];s.players[0].deck.unshift(inst('dm25rp2-013'));const top=s.players[0].deck[0];
 for(const[op,source,value,cardId]of[['g27_HandTop','dm25rp1-S02',x.uid,x.cardId],['g27_BigPick','dm25rp4-050',{uid:top.uid,to:'hand'},top.cardId],['g27_WestUse','dm25rp1-S02',{uid:top.uid,face:0,baseUid:null},top.cardId]]){s.decision={type:'extended',player:0,source,title:'確認したカードを選ぶ',task:{op,p:0,source,ids:[top.uid]},choices:[{label:e.card(cardId).name,value,cardId,score:20}]};const own=projectRoom(room,host,room.updatedAt),enemy=projectRoom(room,guest,room.updatedAt);assert.equal(own.game.actions.length,1);if(op==='g27_HandTop')assert.equal(own.game.actions[0].uid,x.uid);assert.equal(enemy.game.actions.length,0);assert.ok(!JSON.stringify(enemy).includes(top.uid));assert.ok(!JSON.stringify(enemy).includes(x.uid));assert.ok(!JSON.stringify(enemy).includes(e.card(cardId).name));}
});

test('historical original forty survives server validation and encrypted room storage',async()=>{
 const {data,snapshot,details}=await import('./target-fixture.mjs'),{createCatalogue}=await import('../dist/catalogue.js'),{resolveEnvironmentDecks}=await import('../dist/environment.js'),registry=createCatalogue(snapshot,data.cards,details),deck=resolveEnvironmentDecks(registry).find(d=>d.id==='env-abyss-practice'),h=setup();
 const invalid=structuredClone(deck);delete invalid.historicalId;await assert.rejects(h.service.create({deck:invalid,requestId:requestId('historical-invalid')},host,host.uid),e=>e.code==='deck/invalid');
 const w=await h.service.create({deck,requestId:requestId('historical-host')},host,host.uid),r=await h.service.join({code:w.code,deck,requestId:requestId('historical-guest')},guest,guest.uid),raw=h.raw(w.code);
 assert.equal(r.phase,'playing');for(const d of raw.decks){assert.equal(d.historicalId,deck.id);assert.deepEqual(e.validateDeck(d),[]);assert.deepEqual(d.cards,deck.cards);}assert.equal(e.physicalCards(raw.game).length,80);
 });

test('HTTP server rejects mismatched client rules before accessing any room or applying a move',async()=>{
 let calls=0;const handler=createDuelHandler({service:{resume:async()=>{calls++;return null;},move:async()=>{calls++;return null;}},verifyToken:async()=>({uid:'one',firebase:{sign_in_provider:'google.com'}})});for(const rules of [null,'old']){const r=await handler(new Request('https://duema-deck-lab.netlify.app/api/duel',{method:'POST',headers:{Authorization:'Bearer valid','Content-Type':'application/json',...(rules?{'X-Duema-Rules':rules}:{})},body:JSON.stringify({schemaVersion:1,op:'move'})}));assert.equal(r.status,409);assert.equal((await r.json()).error,'room/version');assert.equal(r.headers.get('x-duema-rules'),ONLINE_COMPATIBILITY.rulesHash);}assert.equal(calls,0);
});

test('Advance rooms reject Original guests and preserve initial public Psychic cards across reconnect',async()=>{
 const h=setup(),deck={...PRESETS[0],format:'advance',extraCards:[{id:'dm36-s07',count:1}]};
 const waiting=await h.service.create({deck,requestId:requestId(31)},host,host.uid);
 assert.equal(waiting.format,'advance');
 await assert.rejects(h.service.join({code:waiting.code,deck:PRESETS[1],requestId:requestId(32)},guest,guest.uid),e=>e.code==='deck/format');
 assert.equal(h.raw(waiting.code).phase,'waiting');
 const joined=await h.service.join({code:waiting.code,deck,requestId:requestId(33)},guest,guest.uid);
 assert.equal(joined.format,'advance');
 assert.deepEqual(joined.game.players.map(p=>p.extra.map(x=>x.id)),[['dm36-s07'],['dm36-s07']]);
 assert.notEqual(joined.game.players[0].extra[0].uid,joined.game.players[1].extra[0].uid);
 const after=await h.service.get(waiting.code,host,host.uid);
 assert.deepEqual(after.game.players.map(p=>p.extra),joined.game.players.map(p=>p.extra));
});

test('Advance persists the opening cards and hides the GR order and seals from both clients',async()=>{
 const h=setup(),base={...PRESETS[0],format:'advance'};
 const deck={...base,grCards:[{id:'dmex08-251',count:12}],startCards:[{id:'dmr19-fl01',count:1}]};
 const waiting=await h.service.create({deck,requestId:requestId('advance-gr')},host,host.uid);
 await h.service.join({code:waiting.code,deck:base,requestId:requestId('advance-opponent')},guest,guest.uid);
 const raw=h.raw(waiting.code),player=raw.game.players[0];
 assert.equal(player.gr.length,12);
 assert.equal(player.seals.length,6);
 for(const user of [host,guest]){
  const view=await h.service.get(waiting.code,user,user.uid),seen=view.game.players[0],serialized=JSON.stringify(view);
  assert.equal(seen.grCount,12);
  assert.equal(seen.battle[0].id,'dmr19-fl01');
  assert.ok(seen.seals.every(x=>x.hidden&&!x.id&&x.sealOf===seen.battle[0].uid));
  for(const x of player.gr)assert.ok(!serialized.includes(x.uid));
  assert.ok(!serialized.includes('dmex08-251'));
 }
});

test('Advance projects the complete public opening sets across an encrypted reconnect',async()=>{
 const h=setup(),base={...PRESETS[0],format:'advance'};
 const hostDeck={...base,startCards:[{id:'dmr23-ffl01',count:1}]},guestDeck={...base,startCards:[{id:'dmrp12-mz1',count:1}]};
 const waiting=await h.service.create({deck:hostDeck,requestId:requestId('advance-star')},host,host.uid);
 await h.service.join({code:waiting.code,deck:guestDeck,requestId:requestId('advance-zero')},guest,guest.uid);
 const {game:raw}=h.raw(waiting.code);
 for(const user of [host,guest]){
  const {game}=await h.service.get(waiting.code,user,user.uid);
  assert.equal(game.players[0].handCount,6);
  assert.equal(game.players[0].battle[0].under.length,4);
  assert.deepEqual(game.players[0].seals.map(x=>x.forbiddenCorner),[0,1,2,3]);
  assert.ok(game.players[0].seals.every(x=>x.hidden&&!x.id));
  assert.equal(game.players[1].battle.length,5);
  assert.ok(game.players.every((p,i)=>p.hand.length===(user===host?i===0:i===1)*raw.players[i].hand.length));
 }
});

test('Advance projects an equipped Dragheart and its released side across encrypted state restoration',async()=>{
 const {projectRoom}=await import('../server/duel-core.mjs');
 const {inst}=await import('./target-fixture.mjs');
 const h=setup(),deck={...PRESETS[0],format:'advance',extraCards:[{id:'dmr13-045',count:1}]};
 const waiting=await h.service.create({deck,requestId:requestId('dragheart-create')},host,host.uid);
 await h.service.join({code:waiting.code,deck,requestId:requestId('dragheart-join')},guest,guest.uid);
 const room=h.raw(waiting.code),own=room.game.players[0],weapon=own.extra.pop(),holder=inst('dm01-090');
 weapon.weaponTo={uid:holder.uid,incarnation:0};
 own.hasWeapons1361=true;
 own.battle.push(holder,weapon);
 const restored=()=>openRoom(sealRoom(room,key),key);
 for(const player of [host,guest]){
  const field=projectRoom(restored(),player).game.players[0].battle;
  assert.equal(field[1].type,'weapon');
  assert.deepEqual(field[1].weaponTo,{uid:holder.uid,incarnation:0});
 }
 delete weapon.weaponTo;
 weapon.dragheartFlipped=true;
 for(const player of [host,guest]){
  const shown=projectRoom(restored(),player).game.players[0].battle[1];
  assert.equal(shown.name,'神光の精霊龍 ウルティマリア');
  assert.equal(shown.awakened,true);
  assert.equal(shown.weaponTo,undefined);
 }
});

test('online public effect references include every target and never send unexposed private choice UIDs',async()=>{
 const {projectRoom}=await import('../server/duel-core.mjs'),{inst}=await import('./target-fixture.mjs'),h=setup(),{code}=await h.start(),room=h.raw(code),s=room.game;
 s.phase='main';s.active=0;s.players[0].hand=[];s.players[0].battle=[];s.players[1].battle=[inst('dm01-083'),inst('dm01-108')];
 const [a,b]=s.players[1].battle,secret=inst('dm01-097');s.players[0].deck.unshift(secret);
 s.decision={type:'extended',player:0,title:'対象を選ぶ',source:'dmrp07-044',task:{op:'g34_Target',p:0,source:'dmrp07-044'},choices:[{label:'公開された対象',value:{p:1,uid:a.uid}},{label:'非公開の山札選択',value:{uid:secret.uid}}]};
 let own=projectRoom(room,host,room.updatedAt);assert.deepEqual(own.game.actions[0].targetUids,[a.uid]);assert.equal(own.game.actions[1].targetUids,undefined);assert.ok(!JSON.stringify(own).includes(secret.uid));assert.deepEqual(projectRoom(room,guest,room.updatedAt).game.actions,[]);
 // Core multi-target moves use the same public references as extended choices.
 s.decision=null;s.players[0].hand=[inst('dm01-046')];s.players[0].mana=Array.from({length:4},()=>inst('dm01-075'));
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));own=projectRoom(room,host,room.updatedAt);const both=own.game.actions.find(x=>x.targetUids?.includes(a.uid)&&x.targetUids?.includes(b.uid));assert.ok(both);assert.equal(both.uid,null);assert.ok(!JSON.stringify(own.game.actions).includes(secret.uid));
});

test('concurrent room creation on two devices binds an account to only one active room',async()=>{
 const h=setup(),results=await Promise.allSettled([1,2].map(n=>h.service.create({deck:PRESETS[0],requestId:requestId('two-devices-'+n)},host,host.uid)));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal([...h.rooms.values()].filter(r=>r.doc.phase==='waiting').length,1);
});

for(const mode of['join-join','create-join','reuse-finished'])test('an account session is acquired atomically across room operations '+mode,async()=>{
 const h=setup(),waiting=await h.service.create({deck:PRESETS[0],requestId:requestId('wait-a')},host,host.uid);let results;
 if(mode==='join-join'){
  const other=await h.service.create({deck:PRESETS[0],requestId:requestId('wait-b')},third,third.uid);
  results=await Promise.allSettled([waiting.code,other.code].map((code,i)=>h.service.join({code,deck:PRESETS[1],requestId:requestId('double-join-'+i)},guest,guest.uid)));
 }else if(mode==='create-join'){
  results=await Promise.allSettled([h.service.create({deck:PRESETS[0],requestId:requestId('new-host')},guest,guest.uid),h.service.join({code:waiting.code,deck:PRESETS[1],requestId:requestId('guest-join')},guest,guest.uid)]);
 }else{
  await h.service.cancel({code:waiting.code,revision:waiting.revision,requestId:requestId('cancel-old')},host,host.uid);
  results=await Promise.allSettled([1,2].map(n=>h.service.create({deck:PRESETS[0],requestId:requestId('reuse-'+n)},host,host.uid)));
 }
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);const user=mode==='reuse-finished'?host:guest,resumed=await h.service.resume(user,user.uid),success=results.find(r=>r.status==='fulfilled').value;
 assert.equal(resumed.code,success.code);assert.equal([...h.rooms.values()].map(r=>openRoom(r.doc,key)).filter(r=>['waiting','playing'].includes(r.phase)&&[r.hostUid,r.guestUid].includes(user.uid)).length,1);
 assert.ok(results.find(r=>r.status==='rejected').reason instanceof DuelError);
});
test('Firestore session updates compare the read version without adding fields to the saved session document',async()=>{
 const calls=[],version='2026-11-21T00:01:02.123456789Z',store=createFirestoreStore({fetcher:async(url,options)=>{calls.push({url,options});return Response.json(url.endsWith(':commit')?{writeResults:[]}:{fields:{code:{stringValue:'AAAAAAAAAAAAAAAA'}},updateTime:version});}});
 const session=await store.getSession(host.uid,'caller-token');assert.deepEqual(session,{code:'AAAAAAAAAAAAAAAA',version});
 await store.commit({doc:{code:'BBBBBBBBBBBBBBBB',ciphertext:'encrypted',expiresAt:Date.now(),revision:0},previous:null,session:{uid:host.uid,code:'BBBBBBBBBBBBBBBB',previous:session.version}},'caller-token');
 const body=JSON.parse(calls[1].options.body);assert.deepEqual(body.writes[1].currentDocument,{updateTime:version});assert.deepEqual(body.writes[1].update.fields,{code:{stringValue:'BBBBBBBBBBBBBBBB'}});
 await store.commit({doc:{code:'CCCCCCCCCCCCCCCC',ciphertext:'encrypted',expiresAt:Date.now(),revision:0},previous:null,session:{uid:guest.uid,code:'CCCCCCCCCCCCCCCC',previous:null}},'caller-token');assert.deepEqual(JSON.parse(calls[2].options.body).writes[1].currentDocument,{exists:false});
});

for(const p of[0,1])test('only the mana controller can inspect a face-down original across online projection and encrypted reconnect '+p,async()=>{
 const h=setup(),{code}=await h.start(),s=h.raw(code),hidden={cardId:'dm26rp1-S002',uid:'private-mana-face',faceDown:true,tapped:false,entered:0};s.game.players[p].mana=[hidden];const restored=openRoom(sealRoom(s,key),key),{projectRoom}=await import('../server/duel-core.mjs');
 const own=projectRoom(restored,p?guest:host,restored.updatedAt).game.players[p].mana[0],other=projectRoom(restored,p?host:guest,restored.updatedAt).game.players[p].mana[0];
 assert.deepEqual(own.privateFace,{id:hidden.cardId,name:e.card(hidden.cardId).name});assert.equal(own.cost,0);assert.equal(other.hidden,true);assert.equal(other.privateFace,undefined);assert.ok(!JSON.stringify(other).includes(hidden.cardId));
});

test('a face-down mana payment identifies the original only to its controller while retaining one colorless mana',async()=>{
 const h=setup(),{code}=await h.start(),room=h.raw(code),s=room.game,{inst}=await import('./target-fixture.mjs'),{projectRoom}=await import('../server/duel-core.mjs');s.phase='main';s.active=0;s.players[0].hand=[inst('dm01-083')];const hidden=inst('dm26rp1-S002');hidden.faceDown=true;s.players[0].mana=[inst('dm01-083'),hidden,inst('dm01-108')];
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'),{manualMana:true});const own=projectRoom(room,host,room.updatedAt),enemy=projectRoom(room,guest,room.updatedAt),payment=own.game.manaPayment.cards.find(x=>x.uid===hidden.uid);
 assert.ok(payment.name.includes(e.card(hidden.cardId).name));assert.equal(payment.value,1);assert.deepEqual(payment.colors,[]);assert.equal(enemy.game.manaPayment,undefined);assert.equal(enemy.game.players[0].mana.find(x=>x.uid===hidden.uid).privateFace,undefined);
});

for(const seat of [0,1])test('online numeric declaration projects legal numbers and its minimum only to the acting account '+seat,async()=>{
 const h=setup(),{code}=await h.start(),raw=h.raw(code),s=raw.game;
 s.active=seat;s.phase='main';s.decision=null;s.extTasks=[{op:'g9Number',p:seat,source:'dm26ex1-N006',family:'searchCost1134',minNumber:6}];
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));
 const {projectRoom}=await import('../server/duel-core.mjs');
 const actor=projectRoom(raw,seat?guest:host,1700000000000),other=projectRoom(raw,seat?host:guest,1700000000000);
 assert.equal(actor.game.numberChoice,true);assert.equal(actor.game.numberMinimum,6);assert.ok(actor.game.actions.every(a=>a.number==='∞'||a.number>=6));
 assert.equal(other.game.numberChoice,false);assert.equal(Object.hasOwn(other.game,'numberMinimum'),false);assert.deepEqual(other.game.actions,[]);
});
test('online attack projection gives a public shield position without a shield identity',async()=>{
 const h=setup(),{code}=await h.start(),raw=h.raw(code),s=raw.game;
 const attacker=s.players[0].hand.pop();s.players[0].battle=[attacker];s.active=0;
 const shield=s.players[1].shields[2];s.attack={attacker:attacker.uid,target:'player',shield:shield.uid,stage:'block'};
 const {projectRoom}=await import('../server/duel-core.mjs');
 for(const user of [host,guest]){
  const view=projectRoom(raw,user,1700000000000);
  assert.equal(view.game.attack.shieldIndex,2);assert.equal(view.game.attack.player,0);
  assert.equal(Object.hasOwn(view.game.attack,'shield'),false);assert.ok(!JSON.stringify(view.game.attack).includes(shield.uid));
 }
});

for(const seat of [0,1])test('online single fight targets include source and public target without leaking private cards at seat '+seat,async()=>{
 const h=setup(),{code}=await h.start(),raw=h.raw(code),s=raw.game,{inst}=await import('./target-fixture.mjs'),{projectRoom}=await import('../server/duel-core.mjs');
 s.phase='main';s.active=seat;s.decision=null;s.players[seat].battle=[];const source=inst('dmr21-092'),target=inst('dm01-108'),secret=inst('dm01-027');
 s.players[seat].hand=[source];s.players[seat].mana=Array.from({length:15},(_,i)=>inst(i%2?'dm01-027':'dm01-097'));s.players[1-seat].battle=[target];s.players[seat].deck.unshift(secret);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===source.uid));assert.equal(s.decision.type,'fight');
 const view=projectRoom(raw,seat?guest:host,1700000000000),other=projectRoom(raw,seat?host:guest,1700000000000),a=view.game.actions.find(a=>a.kind==='fight');
 assert.deepEqual(a.targetUids,[source.uid,target.uid]);assert.ok(!JSON.stringify(view).includes(secret.uid));assert.deepEqual(other.game.actions,[]);
 const resumed=JSON.parse(JSON.stringify(s));e.step(resumed,e.getLegalActions(resumed).find(a=>a.kind==='fight'&&a.target===target.uid));assert.ok(!resumed.players[1-seat].battle.some(c=>c.uid===target.uid));
});

test('selected printings survive server decks and encryption but only visible physical cards expose their artwork',async()=>{
 const {cardPrintings,setDeckArt}=await import('../dist/card-printings.js'),id='dm28-002',print=cardPrintings(id)[1].id,d={...structuredClone(PRESETS[0]),cards:[{id,count:4},...PRESETS[0].cards.slice(1)]},deck=setDeckArt(d,id,-1,print),h=setup();
 const waiting=await h.service.create({deck,requestId:requestId('art-create')},host,host.uid);await h.service.join({code:waiting.code,deck,requestId:requestId('art-join')},guest,guest.uid);
 let raw=h.raw(waiting.code);assert.ok(raw.game.players[0].deck.some(x=>x.artId===print)||raw.game.players[0].hand.some(x=>x.artId===print)||raw.game.players[0].shields.some(x=>x.artId===print));
 // A public battlefield card, face-down mana and hidden cards share the same physical printing.
 const p=raw.game.players[0],take=()=>{for(const zone of ['deck','hand','shields']){const i=p[zone].findIndex(x=>x.artId===print);if(i>=0)return p[zone].splice(i,1)[0];}throw Error('missing printed copy');};
 const visible=take(),hidden=take();p.battle.push(visible);hidden.faceDown=true;p.mana.push(hidden);
 const entry=h.rooms.get(waiting.code);entry.doc=sealRoom(raw,key);
 const owner=await h.service.get(waiting.code,host,host.uid),opponent=await h.service.get(waiting.code,guest,guest.uid);
 assert.equal(owner.game.players[0].battle.find(x=>x.uid===visible.uid).artId,print);assert.equal(opponent.game.players[0].battle.find(x=>x.uid===visible.uid).artId,print);
 assert.equal(owner.game.players[0].mana.find(x=>x.uid===hidden.uid).privateFace.artId,print);assert.equal(owner.game.players[0].mana.find(x=>x.uid===hidden.uid).artId,undefined);
 assert.deepEqual(opponent.game.players[0].mana.find(x=>x.uid===hidden.uid),{uid:hidden.uid,hidden:true,tapped:false});assert.equal(opponent.game.players[0].hand.length,0);
 raw=h.raw(waiting.code);const battleCard=raw.game.players[0].battle.find(x=>x.uid===visible.uid);battleCard.sealed=true;entry.doc=sealRoom(raw,key);assert.equal((await h.service.get(waiting.code,guest,guest.uid)).game.players[0].battle.find(x=>x.uid===visible.uid).artId,undefined);
});

for(const seat of [0,1])test('Extra EX Life keeps both choices after rejoin and hides their faces from both seats '+seat,async()=>{
 const {projectRoom}=await import('../server/duel-core.mjs');
 const {give,setup:position,act}=await import('./target-fixture.mjs');
 const h=setup(),{code}=await h.start(),room=h.raw(code);
 const s=room.game=position(),actor=seat?guest:host,other=seat?host:guest;
 s.turn=6;s.active=seat;
 give(s,seat,'battle',['dmrp14-006']);
 give(s,seat,'hand',['dm26rp3-S007']);
 give(s,seat,'shields',['dm01-108']);
 const hidden=give(s,seat,'deck',['dm23ex2-019','dmrp18-025','dm16-007','dm01-108']).slice(0,3);
 act(s,'play',a=>a.cardId==='dm26rp3-S007');
 const local=e.getLegalActions(s);
 assert.deepEqual(s.decision.choices.map(c=>c.value),[hidden[0].uid,hidden[1].uid,null]);
 h.rooms.get(code).doc=sealRoom(room,key);
 const restored=h.raw(code);
 const view=user=>projectRoom(restored,user,room.updatedAt);
 assert.deepEqual(view(actor).game.actions.map(a=>a.id),local.map(a=>a.id));
 assert.deepEqual(view(other).game.actions,[]);
 for(const user of [actor,other])for(const x of hidden)assert.equal(JSON.stringify(view(user)).includes(x.cardId),false);
 const chosen=local.find(a=>s.decision.choices[a.choice].value===hidden[1].uid);
 e.step(s,chosen);
 const move={code,revision:room.revision,actionId:chosen.id,requestId:requestId('exlife')};
 await h.service.move(move,actor,actor.uid);
 await h.service.move(move,actor,actor.uid);
 const after=h.raw(code);
 assert.equal(after.revision,room.revision+1);
 assert.deepEqual(after.game.players[seat].shields,s.players[seat].shields);
 for(const user of [actor,other]){
  const visible=projectRoom(after,user,after.updatedAt);
  assert.deepEqual(visible.game.players[seat].shieldGroups.map(x=>x.cardCount),[1,1,2]);
  assert.equal(visible.game.players[seat].deckCount,1);
  for(const x of hidden)assert.equal(JSON.stringify(visible).includes(x.cardId),false);
 }
});
