import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFirebaseAdapter} from '../dist/account.js';
import {equipHonor,applyHonors,mergeHonors,nextHonors,unlockHonors} from '../dist/honor-book.js';
import {loadCareer,recordCareer} from '../dist/lab-career.js';
import {collectionHTML} from '../dist/honor-ui.js';
import {playerStats,cleanProfile} from '../dist/player-profile.js';
import {setup,give,e} from './target-fixture.mjs';
function mockGoogle(){
 const auth={currentUser:{uid:'one',providerData:[{providerId:'google.com'}]}};
 let doc,writes=0;
 const get=async()=>({exists:()=>!!doc,data:()=>structuredClone(doc)});
 const modules={
  'firebase-app.js':{initializeApp:()=>({})},
  'firebase-auth.js':{getAuth:()=>auth,GoogleAuthProvider:class{setCustomParameters(){}}},
  'firebase-firestore.js':{getFirestore:()=>({}),doc:(_,name,uid)=>name+'/'+uid,getDocFromServer:get,
   serverTimestamp:()=>null,runTransaction:(_,fn)=>fn({get,set:(path,row)=>{assert.equal(path,'deckLabAccounts/one');doc=row;writes++}})}
 };
 return {adapter:createFirebaseAdapter({},{loadModule:async u=>modules[u.split('/').pop()]}),auth,getDoc:()=>doc,count:()=>writes};
}
test('explicit title sync merges devices, isolates accounts and preserves play time and deck revisions',async()=>{
 const h=mockGoogle(),a=await h.adapter;
 const first=equipHonor(unlockHonors(loadCareer(),{wins:1},20),'first');
 const b=equipHonor(unlockHonors(loadCareer(),{hours:1},15),'hours-1');
 await a.syncHonors('one',{...first,secret:'local',games:['secret']},false);
 assert.equal(await a.read('one'),null);
 assert.doesNotMatch(h.getDoc().payload,/secret|honorStats/);
 const payload=JSON.stringify({schemaVersion:1,decks:[{name:'keep'}],friends:[]});
 await a.write('one',payload,0);
 await a.syncPlayTime('one','device-one-00000001',24000);
 const result=await a.syncHonors('one',b,true);
 assert.deepEqual(result.achievements,['first','hours-1']);
 assert.equal(result.equipped,'first');
 assert.equal(applyHonors(b,result).equipped,'first');
 assert.equal(h.count(),4);
 await a.syncHonors('one',b,true);
 assert.equal(h.count(),4);
 const next=await a.syncHonors('one',b,false);
 assert.equal(next.equipped,'hours-1');
 assert.equal(next.earnedAt.first,20);
 const current=await a.read('one');
 assert.equal(current.revision,1);
 assert.equal(JSON.parse(current.payload).decks[0].name,'keep');
 assert.equal(JSON.parse(current.payload)._playTime.devices['device-one-00000001'],24000);
 h.auth.currentUser.uid='two';
 await assert.rejects(a.syncHonors('one',first,false));
 assert.equal(h.count(),5);
});
test('history and recommendations never reveal hidden or arbitrary names',()=>{
 const d=unlockHonors(loadCareer(),{games:9,wins:4},Date.parse('2026-12-21T10:00:00Z'));
 const next=nextHonors(d,{games:9,wins:4});
 assert.equal(next.length,3);
 assert.ok(next.every(x=>!x.secret&&x.left>0&&!d.achievements.includes(x.id)));
 assert.equal(next[0].id,'games-10');
 const html=collectionHTML(d,{games:9,wins:4});
 assert.match(html,/2026\/12\/21/);
 assert.doesNotMatch(html,/鉄壁の城塞/);
 assert.deepEqual(mergeHonors({achievements:['first','<bad>'],equipped:'<bad>',earnedAt:{first:-1}}),{version:1,achievements:['first'],equipped:'',earnedAt:{}});
 assert.deepEqual(cleanProfile({icon:'<bad>',frame:'<bad>'}),{icon:'star',frame:'silver'});
});
test('XP, level, favorite civilization and deck use derive only from real outcomes',()=>{
 let d=loadCareer();
 for(let i=0;i<10;i++)d=recordCareer(d,{id:String(i),winner:i%2,deck:i<7?'a':'b',colors:i%2?['火']:['水','水'],opponent:'cpu'});
 const stats=playerStats(d,{});
 assert.equal(stats.level,2);assert.equal(stats.xp,200);
 assert.deepEqual(stats.best,['水',{games:5,wins:5}]);assert.deepEqual(stats.top,[['a',7],['b',3]]);
 assert.equal(playerStats(d,{games:20,wins:8}).xp,360);
});
test('expert considers more projected actions without looking at the hidden hand or changing the live game',()=>{
 const s=setup();s.active=1;s.phase='main';
 give(s,1,'mana',Array(7).fill('dm01-100'));
 give(s,1,'hand',['dm01-100','dm01-100','dm01-100','dm01-100','dm26rp4-065','dm26rp4-066']);
 const regular=e.analyzeAI(s);
 s.strongestCPU={expert:true};
 const before=structuredClone(s),extra=e.analyzeAI(s);
 assert.deepEqual(s,before);
 assert.ok(extra.nodes>regular.nodes&&extra.nodes<=140);
 give(s,0,'hand',s.players[0].hand.map(()=> 'dm01-108'));
 assert.deepEqual(e.analyzeAI(s).action,extra.action);
 assert.ok(e.getLegalActions(s).some(a=>a.id===extra.action.id));
});
