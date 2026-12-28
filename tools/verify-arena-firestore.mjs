// Run only against a fresh, loopback-only demo emulator. No live project or keys.
import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {createArena} from '../server/arena.mjs';
import {arenaHandler} from '../server/arena-auth.mjs';
import {arenaMaintenance} from '../server/arena-maintenance.mjs';
import {manageReports} from './arena-reports.mjs';
import {arenaStore} from '../server/arena-store.mjs';
import {PRESETS} from '../dist/decks.js';

process.env.METADATA_SERVER_DETECTION='none';
const host=process.env.FIRESTORE_EMULATOR_HOST;
const projectId='demo-decklab-arena';
assert.match(host||'',/^127\.0\.0\.1:[1-9]\d{0,4}$/,'Set FIRESTORE_EMULATOR_HOST to an IPv4 loopback emulator.');
assert.ok(Number(host.split(':')[1])<=65535);
const base='http://'+host+'/v1/projects/'+projectId+'/databases/(default)/documents/';
const app=initializeApp({projectId},'arena-local-check');
const db=getFirestore(app);
const deck={...PRESETS[0],name:'private-deck'};
let offset=0;
const key=randomBytes(32).toString('base64');
const arena=createArena({transaction:arenaStore(db),key,now:()=>Date.now()+offset});
const call=(n,task='status',args={})=>arena({task,...args},{uid:'local-user-'+n,name:'private-user'});
const game=async(n,code,op='get',extra={})=>(await call(n,'game',{command:{op,code,requestId:randomUUID(),...extra}})).room;
try{
 for(const c of ['arenaPlayers','arenaLists','arenaRooms','duelSessions']){
  assert.ok((await db.collection(c).limit(1).get()).empty,'Start a fresh demo emulator before running this check.');
 }
 const hostRoom=await call(1,'host',{style:'any',deck});
 const ticket=hostRoom.lobby.waiting.key;
 const joins=await Promise.allSettled(Array.from({length:12},(_,i)=>i+20).map(n=>call(n,'join',{ticket,deck})));
 for(const j of joins)if(j.status==='rejected'&&j.reason.code!=='arena/request')throw j.reason;
 const accepted=joins.filter(j=>j.status==='fulfilled');
 assert.equal(accepted.length,1);
 const other=joins.findIndex(j=>j.status==='fulfilled')+20;
 const code=accepted[0].value.lobby.current;
 assert.equal((await call(1)).lobby.current,code);
 const first=await game(1,code);
 assert.equal(first.game.players[1].hand.length,0);
 assert.doesNotMatch(JSON.stringify(first),/private-deck|private-user/);
 const actor=first.game.actor===0?1:other;
 const turn=await game(actor,code);
 const moved=await game(actor,code,'move',{actionId:turn.game.actions[0].id,revision:turn.revision});
 assert.equal(moved.revision,turn.revision+1);
 await game(1,code,'resign',{revision:moved.revision});
 await call(1,'request',{code});
 const peer=(await call(other,'status',{tab:'friends'})).lobby.incoming[0].id;
 await call(other,'accept',{peer});
 assert.equal((await call(1,'status',{tab:'friends'})).lobby.friends.length,1);
 await call(1,'publish',{deck});
 assert.equal((await call(other,'practice',{peer})).recipe.cards.length,deck.cards.length);
 await call(1,'unpublish');
 assert.equal((await db.doc('arenaDecks/'+peer).get()).exists,false);
 console.log('PASS concurrent public join, private projections, legal move, friendship and deck sharing');
 const rank=()=>call(4,'status',{tab:'rank'});
 await call(4,'ranked',{deck});
 const ranked=(await call(5,'ranked',{deck})).lobby.current;
 const end={requestId:randomUUID(),revision:(await game(4,ranked)).revision};
 await Promise.all([game(4,ranked,'resign',end),game(4,ranked,'resign',end)]);
 const {lobby}=await rank();
 assert.equal(lobby.score.games,1);
 assert.deepEqual(lobby.top.map(x=>x.rating),[1516,1484]);
 await call(4,'report',{code:ranked,index:0});
 const report=(await db.collection('arenaReports').limit(1).get()).docs[0];
 assert.ok(report.get('expiresAt').toMillis()>Date.now());
 const rid=report.id;
 assert.equal((await manageReports(db,['list']))[0].status,'open');
 assert.deepEqual(await manageReports(db,['list',rid]),[]);
 for(const state of ['reviewing','closed']){
  await manageReports(db,['set',rid,state]);
  assert.equal((await manageReports(db,['show',rid])).status,state);
 }
 await assert.rejects(manageReports(db,['set',rid,'ban']));
 await assert.rejects(manageReports(db,['show',rid],Date.now()+92*86400000));
 console.log('PASS report review lifecycle and expiry');
 await call(4,'block',{code:ranked});
 assert.equal((await rank()).lobby.top.length,1);
 console.log('PASS concurrent result replay, single settlement, ranked query, report and block');
 const legacy='ABCDEF0123456789';
 await db.doc('duelSessions/local-user-6').set({code:legacy});
 await db.doc('duelRooms/'+legacy).set({hostUid:'local-user-6',guestUid:'',phase:'waiting',expiresAt:new Date(Date.now()+60000)});
 await assert.rejects(call(6,'random',{deck,style:'any'}),/コード対戦/);
 for(const path of ['arenaPlayers/'+peer,'arenaLists/queue','arenaRooms/'+code,'arenaMatches/'+code,'arenaSessions/'+peer,report.ref.path,'arenaSeasons/'+lobby.month+'/scores/'+lobby.score.id]){
  const res=await fetch(base+path,{redirect:'error'});
  assert.equal(res.status,403,path);
 }
 console.log('PASS legacy room guard and anonymous access denial');
 // No TTL policy on Spark. Check logical expiration with documents still present.
 for(const path of ['arenaRooms/'+code,'arenaMatches/'+code,'arenaSessions/'+peer]){
  const expires=(await db.doc(path).get()).get('expiresAt').toMillis();
  assert.ok(expires>Date.now()&&expires<=Date.now()+6*3600000,path);
 }
 await call(7,'host',{style:'any',deck});
 offset=91000;
 assert.equal((await call(8)).lobby.rooms.length,0);
 offset=7*3600000;
 assert.equal((await call(1)).lobby.finished,undefined);
 await assert.rejects(call(1,'rematch',{code}),/対戦した相手/);
 console.log('PASS expired listings, finished game visibility and rematch cutoff without TTL');
 // Synthetic expired entries stay in the demo database. Check that a normal
 // status call starts a bounded sweep, without exposing an admin HTTP action.
 const scopes=['arenaRooms','arenaSessions','arenaMatches','arenaReports'];
 const protectedDocs=['arenaPlayers/test','arenaLists/test','arenaDecks/test',
  'arenaSeasons/2000-01/scores/test','deckLabAccounts/test','duelRooms/test','duelSessions/test'];
 const seed=db.batch(),past=new Date(Date.now()-3600000),future=new Date(Date.now()+3600000);
 for(const collection of scopes){
  for(let n=0;n<10;n++)seed.set(db.doc(collection+'/past-'+n),{expiresAt:past});
  seed.set(db.doc(collection+'/future'),{expiresAt:future});
  seed.set(db.doc(collection+'/undated'),{payload:'{}'});
  seed.set(db.doc(collection+'/invalid'),{expiresAt:new Date(0)});
 }
 for(const path of protectedDocs)seed.set(db.doc(path),{expiresAt:past});
 await seed.commit();
 const remaining=async()=>Promise.all(scopes.map(async name=>
  (await db.collection(name).where('expiresAt','>',new Date(0)).where('expiresAt','<=',new Date()).get()).size));
 const status=arenaHandler(key,'local-fixture',async()=>db);
 const result=await status({task:'status'},{uid:'cleanup-check'});
 assert.ok(result.lobby.me.id);
 assert.deepEqual(await remaining(),[2,2,2,2]);
 assert.equal(await arenaMaintenance(db)(),0,'a second instance honors the shared interval');
 assert.deepEqual(await remaining(),[2,2,2,2]);
 const [renew]=await db.collection('arenaSessions').where('expiresAt','>',new Date(0)).where('expiresAt','<=',new Date()).limit(1).get().then(s=>s.docs);
 await renew.ref.set({expiresAt:future});
 const next=arenaMaintenance(db,{now:()=>Date.now()+11*60000});
 assert.equal(await next(),7);
 assert.ok((await renew.ref.get()).exists);
 assert.deepEqual(await remaining(),[0,0,0,0]);
 for(const path of protectedDocs.concat(scopes.flatMap(n=>[n+'/future',n+'/undated',n+'/invalid']))){
  assert.ok((await db.doc(path).get()).exists,path);
 }
 console.log('PASS bounded sweep, shared cooldown, session renewal and protected collections');
}finally{
 await db.terminate();
 await deleteApp(app);
}
