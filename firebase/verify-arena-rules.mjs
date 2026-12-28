// Run after tools/verify-arena-firestore.mjs against the same demo instance.
import assert from 'node:assert/strict';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {setLogLevel} from 'firebase/firestore';
setLogLevel('silent');
const endpoint=process.env.FIRESTORE_EMULATOR_HOST;
assert.match(endpoint||'',/^127\.0\.0\.1:[1-9]\d{0,4}$/,'Set FIRESTORE_EMULATOR_HOST to the demo emulator.');
const port=Number(endpoint.split(':')[1]);
assert.ok(port<=65535);
const env=await initializeTestEnvironment({projectId:'demo-decklab-arena',firestore:{host:'127.0.0.1',port}});
try{
 const db=env.authenticatedContext('local-user-6',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const stranger=env.authenticatedContext('stranger',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const guest=env.unauthenticatedContext().firestore();
 const pass=env.authenticatedContext('local-user-6',{firebase:{sign_in_provider:'password'}}).firestore();
 const groups=['arenaMaintenance','arenaFriendCodes','arenaPlayers','arenaLists','arenaRooms','arenaMatches','arenaSessions','arenaReports','arenaDecks','arenaSeasons/'+new Date(Date.now()+9*3600000).toISOString().slice(0,7)+'/scores'];
 let denied=0;
 for(const client of [guest,db,pass]){
  for(const group of groups){
   const doc=client.doc(group+'/'+(group==='arenaLists'?'queue':'local-user-6'));
   const deny=async p=>{const error=await assertFails(p);assert.equal(error.code,'permission-denied');denied++};
   await deny(doc.get({source:'server'}));
   await deny(client.collection(group).limit(1).get({source:'server'}));
   await deny(doc.set({payload:'local-test'}));
  }
 }
 console.log('PASS',denied,'access denials for unauthenticated, Google and password users');
 const read=(client,path)=>client.doc(path).get({source:'server'});
 for(const p of ['duelSessions/local-user-6','deckLabAccounts/local-user-6']){
  await assertSucceeds(read(db,p));
  for(const client of [guest,stranger,pass])await assertFails(read(client,p));
 }
 assert.equal((await assertSucceeds(read(db,'duelRooms/ABCDEF0123456789'))).data().phase,'waiting');
 await assertFails(read(guest,'duelRooms/ABCDEF0123456789'));
 console.log('PASS 10 legacy ownership and provider checks');
}finally{await env.cleanup()}
