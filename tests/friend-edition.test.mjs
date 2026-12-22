import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdtempSync,writeFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildFriendEdition,marker} from '../guide/friend-edition.mjs';
import {bulletin} from '../guide/updates.mjs';
import {verifyBattleRelease} from '../guide/domain-preflight.mjs';
import {verifyFriendCatalogue,friendVersion} from '../dist/friend-catalogue.js';
import {createOnlineClient} from '../dist/online.js';
import {ONLINE_COMPATIBILITY as local} from '../dist/online-compatibility.js';
import {createDeckValidator,validateDeck,setCards,card} from '../dist/engine.js';
import {PRESETS} from '../dist/decks.js';

const root=fileURLToPath(new URL('..',import.meta.url));
const metadata=JSON.parse(readFileSync(join(root,'dist/cards.json')));
const updates=JSON.parse(readFileSync(join(root,'guide/updates.json')));
const release=JSON.parse(readFileSync(join(root,'dist/release.json')));
const script=await buildFriendEdition(metadata,friendVersion);
const edition=JSON.parse(script.slice(marker.length,-'</script>'.length));
// Recorded from the 0.722.104 server snapshot, independent of the staged client.
const originalHash='72acea5d4ca568d60c682836bf08d263e773d86ce0c5f173db01a8f900db64fc';
const versionError=/友達対戦のカード情報/;

test('友達対戦の全定義は現行サーバーとバイト単位で一致し、CPUの文明・手札処理とデッキは独立',async()=>{
 setCards(metadata.cards);
 const {cards,rules}=await verifyFriendCatalogue(metadata,local,edition);
 assert.equal(rules.supportedCards,11930);
 assert.notEqual(local.rulesHash,rules.rulesHash);
 assert.equal(createHash('sha256').update(JSON.stringify({...metadata,cards},null,2)+'\n').digest('hex'),originalHash);
 const online=cards.find(c=>c.id==='dm26rp4-S004');
 assert.match(online.text,/手札を２枚/);
 assert.deepEqual(online.g568Alt.paymentColors,[]);
 assert.match(card(online.id).text,/手札を１枚/);
 assert.deepEqual(card(online.id).g568Alt.paymentColors,['闇']);
 const check=createDeckValidator(cards);
 for(const deck of PRESETS)assert.deepEqual(check(deck),validateDeck(deck));
 assert(check({cards:[{id:'missing',count:40}]}).length);
 assert.equal(edition.records.length,13);
 assert.equal(card('dmsp02-008').manaValue,1);
 assert.equal(cards.find(c=>c.id==='dmsp02-008').manaValue,5);
 assert(script.length<16000);
});

test('欠落・重複・異なるCPU版は認証に進まず、相手サーバーの版違いは送信前に止まる',async()=>{
 const bad=structuredClone(edition);
 bad.records[1]=bad.records[0];
 await assert.rejects(verifyFriendCatalogue(metadata,local,bad),versionError);
 await assert.rejects(verifyFriendCatalogue(metadata,{...local,engineVersion:'1.0.0'},edition),versionError);
 for(const valid of [false,true]){
  let auth=0,reads=0,writes=0;
  const client=createOnlineClient({friendSource:()=>({metadata,edition:valid?edition:{...edition,records:[]}}),
   getToken:async()=>{auth++;return 'test';},fetcher:async(url,options)=>{
    if(options.method==='GET')reads++;else writes++;
    return Response.json({room:null},{headers:{'X-Duema-Rules':local.rulesHash}});
   }});
  client.setIdentity('test');
  await client.create(PRESETS[0]);
  assert.equal(writes,0);
  assert.equal(auth,valid?1:0);
  assert.equal(reads,auth);
  assert.equal(client.getState().retry.automatic,false);
  assert.equal(client.getState().connected,false);
 }
});

test('二つの版を使う時だけ該当する5件を友達対戦で対応中と表示',()=>{
 const path='/cards/'+updates.release.id+'/';
 const mixed=bulletin(updates,path,release.version,friendVersion);
 assert.equal(mixed.match(/友達対戦は対応中/g).length,5);
 for(const id of ['EX-01','GS-01','MG-01','NR-01','JD-01'])assert(mixed.includes(updates.issues.find(c=>c.id===id).friendNote));
 assert.doesNotMatch(bulletin(updates,path,release.version),/友達対戦は対応中/);
 assert.match(mixed,/CPU対戦のシールド・フォース/);
});

test('統合後も両方のカード定義を検証し、CPU版への誤接続や差分・読み込み先の混在を拒否',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'friend-edition-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 for(const file of ['engine.js','app.js','online.js','online-ui.js','friend-catalogue.js','online-compatibility.js','app-updates.js','index.html']){
  copyFileSync(join(root,'dist',file),join(dir,file));
 }
 copyFileSync(join(root,'dist/cards.json'),join(dir,'game-cards.json'));
 mkdirSync(join(dir,'updates'));
 const news=join(dir,'updates/index.html');
 writeFileSync(news,bulletin(updates,'/cards/'+updates.release.id+'/',release.version,friendVersion));
 const index=join(dir,'index.html'),app=readFileSync(index,'utf8');
 writeFileSync(index,app+script);
 writeFileSync(join(dir,'release.json'),JSON.stringify({...release,friendVersion}));
 const send=rulesHash=>async()=>new Response(null,{status:401,headers:{'x-duema-rules':rulesHash}});
 const {rules}=await verifyFriendCatalogue(metadata,local,edition);
 assert.equal(await verifyBattleRelease(dir,send(rules.rulesHash)),rules.rulesHash);
 await assert.rejects(verifyBattleRelease(dir,send(local.rulesHash)),/公開を保留/);
 const notCalled=()=>assert.fail('invalid stage must fail before the request');
 for(const value of ['',script+script,script.replace('２枚','３枚')]){
  writeFileSync(index,app+value);
  await assert.rejects(verifyBattleRelease(dir,notCalled),versionError);
 }
 writeFileSync(index,app+script);
 const correct=readFileSync(news,'utf8');
 writeFileSync(news,correct.replace('友達対戦は対応中','修正済み'));
 await assert.rejects(verifyBattleRelease(dir,notCalled),versionError);
 writeFileSync(news,correct);
 writeFileSync(join(dir,'online.js'),'');
 await assert.rejects(verifyBattleRelease(dir,notCalled),versionError);
});
