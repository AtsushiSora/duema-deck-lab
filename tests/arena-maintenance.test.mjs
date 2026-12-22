import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {arenaCredential,arenaHandler} from '../server/arena-auth.mjs';
import {arenaMaintenance} from '../server/arena-maintenance.mjs';

test('only the dedicated arena service identity can be configured, with sanitized errors',()=>{
 const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 const identity={type:'service_account',client_id:'110772706090933543763',project_id:'duema-deck-lab',
  client_email:'decklab-arena@duema-deck-lab.iam.gserviceaccount.com',
  private_key:privateKey.export({type:'pkcs8',format:'pem'}).toString()};
 assert.equal(typeof arenaCredential(JSON.stringify(identity)).getAccessToken,'function');
 for(const change of [{project_id:'other'},{type:'other'},{client_email:'another@example.com'},{client_id:'999'},{private_key:'secret-bad-data'}]){
  assert.throws(()=>arenaCredential(JSON.stringify({...identity,...change})),{message:'Arena server credential is invalid'});
 }
 assert.throws(()=>arenaCredential('secret-bad-data'),{message:'Arena server credential is invalid'});
 assert.equal(arenaHandler('any',''),undefined);
});

test('failed maintenance is nonfatal, rate limited and reports no private details',async()=>{
 let now=1000,attempts=0;
 const errors=[];
 const clean=arenaMaintenance({runTransaction(){attempts++;throw Error('sensitive details');}},
  {now:()=>now,onError:(...args)=>errors.push(args)});
 assert.equal(await clean(),0);
 assert.equal(await clean(),0);
 assert.deepEqual(errors,[[]]);
 now+=600000;
 assert.equal(await clean(),0);
 assert.equal(attempts,2);
});
