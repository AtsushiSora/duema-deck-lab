import {parseList} from '../dist/deck-import.js';
import {parseCandidates} from '../dist/recognition.js';
import * as appFeatures from './app-features-fixture.mjs';
import * as characterRoster from '../dist/character-roster.js';
import * as extraCharacters from '../dist/character-challenge.js';
import {routeToAction} from './navigation-route-helper.mjs';
import {PHOTO_RECENT_DECKS} from '../tools/fixtures/photo-october-decks.js';
import * as championLibrary from '../dist/champions.js';
import * as opponentProgress from '../dist/opponent-progress.js';
import * as updates from '../dist/app-updates.js';
import {createCardArt} from '../dist/card-art.js';
import {createCardDetailsLoader} from '../dist/card-details-loader.js';
import test from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import fs from'node:fs';import{e,PRESETS,data,details,snapshot}from'./target-fixture.mjs';import*as info from'../dist/card-info.js';import*as manual from'../dist/manual-ui.js';import*as environment from'../dist/environment.js';import*as starter from'../dist/starter25.js';import{createCatalogue}from'../dist/catalogue.js';import{prepareDeckCopy}from'../dist/deck-copy.js';import{createAccountClient}from'../dist/account.js';import{accountScreenHTML,homeAccountInvite}from'../dist/account-ui.js';import{makeAccountSnapshot,encodeAccountSnapshot,mergeAccountSnapshot}from'../dist/account-data.js';
const source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(/\bboot\(\);\s*$/,'').replaceAll('import.meta.url',JSON.stringify(new URL('../dist/app.js',import.meta.url).href)),tick=()=>new Promise(r=>setImmediate(r));
const config={schemaVersion:1,firebase:{projectId:'duema-example',apiKey:'AIza'+'x'.repeat(35),appId:'1:12345:web:abc123',authDomain:'duema-example.firebaseapp.com'}};
function harness({configured=true,remote=null,loginPending=false,introDone=false}={}){const root={innerHTML:''},dialog={innerHTML:'',open:false,addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}},listeners={},errors=[],writes=[],remoteWrites=[],toast={textContent:'',classList:{add(){},remove(){}}},registry=createCatalogue(snapshot,data.cards,details),saved={decks:[{...structuredClone(PRESETS[0]),id:'existing',name:'端末のデッキ',category:'自分'}],friends:[],history:[{id:'history-to-keep',stats:{total:1}}],selected:'existing'};let notify,client,authUid=null,cloud=remote,completeLogin;const loginWait=new Promise(r=>completeLogin=r);
 const adapter={watch(cb){notify=cb;queueMicrotask(()=>cb(null));return()=>{};},signIn(){if(loginPending)return loginWait;authUid='u1';return notify({uid:authUid,name:'テストユーザー',email:'u@example.com'});},currentUser:async()=>authUid?{uid:authUid,name:'テストユーザー',email:'u@example.com'}:null,signOut(){authUid=null;return notify(null);},read:async uid=>{assert.equal(uid,authUid);return structuredClone(cloud);},write:async(uid,payload,revision)=>{assert.equal(uid,authUid);assert.equal(revision,cloud?.revision||0);remoteWrites.push({uid,payload,revision});cloud={payload,revision:revision+1,updatedAt:null};return structuredClone(cloud);}};
 const factory=opts=>client=createAccountClient({...opts,fetchConfig:async()=>configured?config:{schemaVersion:1,firebase:null},createAdapter:async()=>adapter});
 const reviewButton={
  set disabled(value){dialog.innerHTML=dialog.innerHTML.replace(/(data-action="review-deck-deletion")( disabled)?/,'$1'+(value?' disabled':''));},
  set textContent(value){dialog.innerHTML=dialog.innerHTML.replace(/(data-action="review-deck-deletion"[^>]*>)[^<]*/,'$1'+value);}
 };
 const ctx=vm.createContext({parseList,parseCandidates,...appFeatures,...characterRoster,...extraCharacters,...championLibrary,...opponentProgress,...updates,createCardArt,createCardDetailsLoader:opts=>createCardDetailsLoader({...opts,fetcher:async()=>({ok:true,json:async()=>structuredClone(details)})}),...e,...info,...manual,...environment,...starter,createAccountClient:factory,accountScreenHTML,homeAccountInvite,mergeAccountSnapshot,battleCard:e.card,createCatalogue,prepareDeckCopy,PRESETS,fixtureRegistry:registry,fixtureData:data,fixtureSaved:saved,console:{error:e=>errors.push(e)},structuredClone,crypto:globalThis.crypto,TextDecoder,TextEncoder,URL,URLSearchParams,Intl,Date,fetch:async url=>({ok:true,json:async()=>structuredClone(url.startsWith('cards.json')?data:url.startsWith('catalogue.json')?snapshot:details)}),localStorage:{getItem:k=>introDone&&k==='duema-deck-lab-guest-intro-done'?'1':null,setItem:(key,v)=>writes.push({key,value:JSON.parse(v)})},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},document:{documentElement:{setAttribute(){},style:{setProperty(){}}},querySelector:q=>q==='#app'?root:q==='#dialog'?dialog:q==='#toast'?toast:q==='#review-deck-deletion'&&dialog.innerHTML.includes('id="review-deck-deletion"')?reviewButton:null,querySelectorAll:()=>[],body:{classList:{toggle(){}}},addEventListener:(k,f)=>listeners[k]=f},window:{addEventListener(){},scrollTo(){}},location:{hash:'',pathname:'/',reload(){}},sessionStorage:{getItem:()=>null},history:{replaceState(){}}});vm.runInContext(source,ctx);vm.runInContext('registry=fixtureRegistry;cards=registry.cards;battleCards=fixtureData.cards;metadata=fixtureData;environmentDecks=resolveEnvironmentDecks(registry);starterDecks=resolveStarter25Decks(registry);saved=fixtureSaved;view="decks";render();',ctx);
 const read=c=>vm.runInContext(c,ctx),click=async(action,extra={})=>{if(await routeToAction({action,extra,getHTML:()=>dialog.open?dialog.innerHTML:root.innerHTML,fire:(action,extra)=>listeners.click({target:{closest:()=>({dataset:{action,...extra},closest:()=>null})}})}))return;const html=dialog.open?dialog.innerHTML:root.innerHTML,buttons=[...html.matchAll(/<button\b([^>]*)>/g)].map(m=>m[1]);assert.ok(buttons.some(a=>a.includes(`data-action="${action}"`)&&Object.entries(extra).every(([k,v])=>a.includes(`data-${k}="${v}"`))&&!/\bdisabled\b/.test(a)),`visible enabled ${action}`);await listeners.click({target:{closest:()=>({dataset:{action,...extra},closest:()=>null})}});await tick();assert.deepEqual(errors,[]);};return{root,dialog,read,click,checkDeck:(id,checked)=>listeners.change({target:{checked,dataset:{deleteDeckId:id}}}),change:(id,value)=>listeners.change({target:{id,value,dataset:{}}}),writes,remoteWrites,registry,setPendingUser:uid=>authUid=uid,completeLogin,async bootAccount(){vm.runInContext("location.search='?view=account'",ctx);await read('boot()');await tick();assert.doesNotMatch(root.innerHTML,/読み込みできませんでした/);},client:()=>client,switchUser:async uid=>{authUid=uid;await notify(uid?{uid,name:'別のアカウント',email:'other@example.com'}:null);},remote:()=>cloud};
}
test('guest prompts disappear on registration and stay hidden after sign-out and reload',async()=>{
 const h=harness();
 h.read("view='home';render()");
 assert.doesNotMatch(h.root.innerHTML,/quick-duel/);
 await h.read('initAccount()');
 await tick();
 assert.match(h.root.innerHTML,/quick-duel/);
 assert.match(h.root.innerHTML,/home-registration/);
 await h.switchUser('signed-in');
 assert.doesNotMatch(h.root.innerHTML,/quick-duel|すぐにCPU対戦|home-registration/);
 assert.match(h.root.innerHTML,/対戦する/);
 h.read("view='duel';render()");
 assert.doesNotMatch(h.root.innerHTML,/quick-duel/);
 assert.match(h.root.innerHTML,/CPUと対戦/);
 await h.switchUser(null);
 assert.doesNotMatch(h.root.innerHTML,/quick-duel/);
 h.read("view='home';render()");
 assert.doesNotMatch(h.root.innerHTML,/quick-duel/);
 assert.deepEqual(h.writes.filter(w=>w.key==='duema-deck-lab-guest-intro-done'),[{key:'duema-deck-lab-guest-intro-done',value:1}]);
 const next=harness({introDone:true});
 next.read("view='home';render()");
 await next.read('initAccount()');await tick();
 assert.doesNotMatch(next.root.innerHTML,/quick-duel|home-registration/);
 assert.match(next.root.innerHTML,/対戦する/);
});
test('guest guidance follows authentication during a trial without ending the game',async()=>{
 const h=harness();
 await h.read('initAccount()');await tick();
 h.read("view='manual';battle={trial:true};renderManual=()=>{manualUI.trial=guestTrialUI()};renderManual()");
 assert.equal(h.read('manualUI.trial'),true);
 h.read("localStorage.setItem=()=>{throw Error('blocked')}");
 await h.switchUser('member');
 assert.equal(h.read('manualUI.trial'),false);
 assert.equal(h.read('battle.trial'),true);
 await h.switchUser(null);
 assert.equal(h.read('guestTrialUI()'),false);
});
test('actual account navigation shows honest setup guidance and never fabricates a Google session',async()=>{const h=harness({configured:false}),before=h.read('JSON.stringify(saved)');assert.match(h.root.innerHTML,/aria-label="メニューを開く"/);await h.click('nav',{view:'account'});assert.match(h.root.innerHTML,/Googleログインは初期設定待ち/);assert.match(h.root.innerHTML,/data-action="account-login" disabled/);assert.equal(h.read('JSON.stringify(saved)'),before);assert.equal(h.remoteWrites.length,0);});
test('actual Google login and cloud save require the visible confirmation and leave local history intact',async()=>{const h=harness();await h.click('nav',{view:'account'});await h.click('account-login');assert.match(h.root.innerHTML,/Googleでログイン中/);assert.match(h.root.innerHTML,/テストユーザー/);assert.equal(h.remoteWrites.length,0);await h.click('account-save');assert.match(h.dialog.innerHTML,/アカウントにデッキを保存/);assert.equal(h.remoteWrites.length,0);await h.click('account-confirm-save');assert.equal(h.remoteWrites.length,1);assert.equal(h.remoteWrites[0].uid,'u1');assert.equal(h.read('saved.history[0].id'),'history-to-keep');assert.ok(!h.remoteWrites[0].payload.includes('history-to-keep'));await h.click('account-logout');assert.match(h.root.innerHTML,/Googleで登録・ログイン/);assert.equal(h.read('saved.decks[0].id'),'existing');});
test('actual restore preview can cancel, then merges a conflicting remote deck without replacing the device copy',async()=>{const r=createCatalogue(snapshot,data.cards,details),remoteSaved={decks:[{...structuredClone(PRESETS[1]),id:'existing',name:'クラウドのデッキ'}],friends:[],selected:'existing'},h=harness({remote:{payload:encodeAccountSnapshot(makeAccountSnapshot(remoteSaved,r)),revision:4,updatedAt:null}});await h.click('nav',{view:'account'});await h.click('account-login');await h.click('account-import');assert.match(h.dialog.innerHTML,/マイデッキ 1件/);await h.click('close-dialog');assert.equal(h.read('saved.decks.length'),1);await h.click('account-import');await h.click('account-confirm-import');assert.equal(h.read('saved.decks.length'),2);assert.equal(h.read('saved.decks[0].name'),'端末のデッキ');assert.equal(h.read('saved.decks[1].name'),'クラウドのデッキ');assert.notEqual(h.read('saved.decks[1].id'),'existing');assert.equal(h.read('saved.selected'),'existing');assert.equal(h.read('saved.history[0].id'),'history-to-keep');assert.equal(h.remoteWrites.length,0);assert.equal(h.writes.at(-1).key,'duema-deck-lab-v1');});
test('an account change closes a stale save dialog before it can upload to the wrong account',async()=>{const h=harness();await h.click('nav',{view:'account'});await h.click('account-login');await h.click('account-save');assert.equal(h.dialog.open,true);await h.switchUser('u2');assert.equal(h.dialog.open,false);assert.equal(h.read('accountDialog'),null);assert.equal(h.remoteWrites.length,0);assert.match(h.root.innerHTML,/別のアカウント/);});
test('account entry preserves the existing unsaved-editor navigation guard',async()=>{const h=harness();await h.click('new-deck');h.read("edit.name='未保存の編集';");await h.click('nav',{view:'account'});assert.match(h.dialog.innerHTML,/保存していない変更/);assert.equal(h.read('view'),'editor');await h.click('close-dialog');assert.equal(h.read('edit.name'),'未保存の編集');});
test('the published account link boots directly into setup while preserving stored decks and history',async()=>{const h=harness({configured:false}),before=h.read('JSON.stringify(saved)');await h.bootAccount();assert.equal(h.read('view'),'account');await h.read('detailsLoader.load()');assert.equal(h.read('detailsLoader.loaded'),true);assert.match(h.root.innerHTML,/Googleログインは初期設定待ち/);assert.equal(h.read('JSON.stringify(saved)'),before);assert.equal(h.remoteWrites.length,0);});
for(const source of PHOTO_RECENT_DECKS)test('retired list '+source.id+' is absent but previous copies and history survive',async()=>{
 const h=harness();
 const copy={...source,templateId:source.id,id:'saved-copy',name:'保存済み',favorite:true};
 h.read(`saved.decks.push(${JSON.stringify(copy)});saved.friends.push({...structuredClone(saved.decks.at(-1)),id:'saved-rival'});saved.libraryStars=['${source.id}']`);
 const before=h.read('JSON.stringify(saved)');
 await h.click('about');
 assert.doesNotMatch(h.dialog.innerHTML,/デッキの構築例|photo-deck-review|photo-deck-use/);
 assert.equal(h.read("allDecks().some(d=>d.id.startsWith('photo-october'))"),false);
 assert.equal(h.read("allDecks().filter(d=>d.id.startsWith('saved-')).length"),2);
 assert.equal(h.read('JSON.stringify(saved)'),before);
 assert.equal(h.read('saved.history[0].id'),'history-to-keep');
 assert.equal(h.remoteWrites.length,0);
});
test('newly supported utility cards open complete supported details from the release panel',async()=>{const h=harness(),added=data.cards.filter(c=>c.supportBatch==='phase-'+data.supportExpansion.phase);assert.equal(added.length,data.supportExpansion.newEffectCards);for(const c of added){await h.click('about');await h.click('library-history');assert.ok(h.dialog.innerHTML.includes('第'+data.supportExpansion.phase+'段階'));await h.click('card-detail',{id:c.id});assert.ok(h.dialog.innerHTML.includes(c.name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')));assert.ok(!h.dialog.innerHTML.includes('対応済み'));if(c.g2770AppRule)assert.ok(h.dialog.innerHTML.includes('アプリ用暫定仕様'));await h.click('close-dialog');}assert.equal(h.remoteWrites.length,0);});

test('actual login recovery buttons confirm the SDK session and return to the signed-in account',async()=>{const h=harness({loginPending:true});await h.click('nav',{view:'account'});const pending=h.click('account-login');await tick();assert.match(h.root.innerHTML,/data-action="account-check-login"/);assert.match(h.root.innerHTML,/data-action="account-cancel-login"/);h.setPendingUser('u1');await h.click('account-check-login');assert.match(h.root.innerHTML,/Googleでログイン中/);assert.match(h.root.innerHTML,/テストユーザー/);assert.equal(h.remoteWrites.length,0);h.completeLogin();await pending;});
test('actual login retry releases the disabled button without changing local decks or uploading them',async()=>{const h=harness({loginPending:true});await h.click('nav',{view:'account'});const before=h.read('JSON.stringify(saved)'),pending=h.click('account-login');await tick();await h.click('account-cancel-login');assert.match(h.root.innerHTML,/data-action="account-login" >/);assert.ok(!h.root.innerHTML.includes('data-action="account-cancel-login"'));h.completeLogin();await pending;assert.equal(h.read('JSON.stringify(saved)'),before);assert.equal(h.remoteWrites.length,0);});

test('the editor and match screens separate Advance from saved Original decks',async()=>{
 const h=harness();
 h.read("const original=structuredClone(saved.decks[0]);saved.decks.push({...original,id:'advance',name:'超次元デッキ'});startEdit(saved.decks[1]);");
 assert.match(h.root.innerHTML,/id="deck-format"/);
 assert.match(h.root.innerHTML,/data-action="set-deck-format" data-format="original" aria-pressed="true"/);
 await h.click('set-deck-format',{format:'advance'});
 assert.match(h.root.innerHTML,/超次元ゾーン/);
 await h.click('extra-quantity',{id:'dm36-s07',delta:'1'});
 await h.click('set-deck-format',{format:'original'});
 assert.match(h.root.innerHTML,/data-action="set-deck-format" data-format="advance" aria-pressed="true"/);
 assert.match(h.root.innerHTML,/1 \/ 8枚/);
 await h.click('save-deck');
 assert.deepEqual(JSON.parse(h.read('JSON.stringify(saved.decks[1].extraCards)')),[{id:'dm36-s07',count:1}]);
 assert.equal(h.read('saved.decks[0].format'),'original');
 assert.equal(h.read('parseDeckText(JSON.stringify(saved.decks[1])).format'),'advance');
 assert.equal(h.read('parseDeckText(JSON.stringify(saved.decks[1])).extraCards[0].id'),'dm36-s07');
 h.read("saved.friends=[{...saved.decks[0],id:'friend',name:'通常デッキ'},{...saved.decks[1],id:'advance-friend',name:'超次元の相手'}];view='battle';render();");
 assert.match(h.root.innerHTML,/id="match-format"/);
 assert.match(h.root.innerHTML,/data-action="set-match-format" data-format="advance" aria-pressed="true"/);
 await h.click('choose-opponent');
 assert.match(h.dialog.innerHTML,/超次元の相手/);
 assert.doesNotMatch(h.dialog.innerHTML,/通常デッキ/);
 await h.click('pick-opponent',{id:'advance-friend'});
 assert.match(h.root.innerHTML,/デッキの準備ができました/);
 await h.click('set-match-format',{format:'original'});
 assert.match(h.root.innerHTML,/data-action="set-match-format" data-format="original" aria-pressed="true"/);
 assert.match(h.root.innerHTML,/相手デッキを選ぶと/);
 assert.doesNotMatch(h.root.innerHTML,/超次元の相手/);
 assert.equal(h.read('saved.history[0].id'),'history-to-keep');
 h.read("comparisonId=saved.history[0].id;saved.history[0].results=[];render();");
 assert.match(h.root.innerHTML,/<fieldset[^>]+id="match-format"[^>]+disabled>/);
});

test('format buttons show distinct creature art for each editor and match screen',async()=>{
 const h=harness();
 const expectArt=(original,advance)=>{
  const formatArt=[...h.root.innerHTML.matchAll(/class="format-art" src="assets\/page-creatures\/([^"]+)\.jpg"/g)].map(match=>match[1]);
  assert.deepEqual(formatArt,[original,advance]);
 };
 h.read("startEdit(saved.decks[0]);");
 expectArt('dm25ex2-028','dmd18-002b');
 h.read("startEdit(null,{target:'opponent'});");
 expectArt('dm22rp1-OR1','dmx08-s01');
 for(const [mode,original,advance] of [
  ['manual','dmrp05-s07','dmr04-v03'],
  ['spectate','dmrp15-km1','dmx07-v01'],
  ['auto','dmex13-km2','dmc68-001']
 ]){
  h.read("view='duel';render();");
  await h.click('prepare-match',{mode});
  expectArt(original,advance);
 }
});

test('account preview confirms one-card overwrite and records its previous deck list',async()=>{
 const r=createCatalogue(snapshot,data.cards,details);
 const deck={...structuredClone(PRESETS[0]),id:'other-device',name:'端末のデッキ'};
 const newId=['dm01-015','dm01-027','dm01-108','dm06-085'].find(id=>!deck.cards.some(row=>row.id===id));
 assert.ok(newId);
 deck.cards[0].count--;
 deck.cards=deck.cards.filter(row=>row.count>0);
 deck.cards.push({id:newId,count:1});
 const snapshotData=makeAccountSnapshot({decks:[deck],friends:[]},r);
 const h=harness({remote:{payload:encodeAccountSnapshot(snapshotData),revision:1,updatedAt:null}});
 const before=h.read('JSON.stringify(saved.decks[0].cards)');
 await h.click('nav',{view:'account'});
 await h.click('account-login');
 await h.click('account-import');
 assert.match(h.dialog.innerHTML,/上書きします/);
 assert.match(h.dialog.innerHTML,/マイデッキ · 端末のデッキ/);
 assert.equal(h.read('JSON.stringify(saved.decks[0].cards)'),before);
 await h.click('account-confirm-import');
 assert.equal(h.read('saved.decks.length'),1);
 assert.equal(h.read('saved.selected'),'existing');
 assert.equal(h.read('JSON.stringify(saved.decks[0].cards)'),JSON.stringify(snapshotData.decks[0].cards));
 assert.equal(h.read('JSON.stringify(saved.deckRevisions["mine:existing"][0].deck.cards)'),before);
 assert.equal(h.read('saved.history[0].id'),'history-to-keep');
 await h.click('account-import');
 assert.doesNotMatch(h.dialog.innerHTML,/上書きします/);
 await h.click('account-confirm-import');
 assert.equal(h.read('saved.deckRevisions["mine:existing"].length'),1);
 assert.equal(h.remoteWrites.length,0);
});
test('bulk deletion selects same-name decks by ID and saves only after confirming',async()=>{
 const h=harness();
 h.read(`saved.decks.push({...saved.decks[0],id:'duplicate-a'},{...saved.decks[0],id:'duplicate-b'});
 saved.friends=[{...saved.decks[0],id:'opponent'}];
 saved.deckRevisions={'mine:existing':[{id:'old',deck:saved.decks[0]}],'mine:duplicate-a':[{id:'old-dup',deck:saved.decks[1]}]};
 render();`);
 await h.click('manage-deck-deletion');
 assert.match(h.dialog.innerHTML,/review-deck-deletion" disabled/);
 assert.match(h.dialog.innerHTML,/カード構成を確認/);
 assert.doesNotMatch(h.dialog.innerHTML,/data-delete-deck-id="opponent"/);
 await h.checkDeck('existing',true);
 await h.checkDeck('duplicate-a',true);
 await h.checkDeck('duplicate-b',true);
 await h.checkDeck('duplicate-b',false);
 await h.click('review-deck-deletion');
 assert.match(h.dialog.innerHTML,/2件のデッキを削除しますか/);
 assert.equal(h.read('saved.decks.length'),3);
 await h.click('close-dialog');
 assert.equal(h.writes.length,0);
 await h.click('manage-deck-deletion');
 await h.checkDeck('existing',true);
 await h.checkDeck('duplicate-a',true);
 await h.click('review-deck-deletion');
 await h.click('confirm-deck-deletion');
 const saved=h.writes.at(-1).value;
 assert.deepEqual(saved.decks.map(d=>d.id),['duplicate-b']);
 assert.equal(saved.selected,'duplicate-b');
 assert.equal(saved.history[0].id,'history-to-keep');
 assert.equal(saved.friends[0].id,'opponent');
 assert.deepEqual(saved.deckRevisions,{});
 assert.equal(h.remoteWrites.length,0);
});

test('Kizuna exclusion prevents editor additions and JSON imports while keeping legacy removal available',async()=>{
 const h=harness();await h.click('new-deck');h.read("editTab='cards';query='キズナ・チャージャー';render();");assert.ok(!h.root.innerHTML.includes('data-id="dm23bd4-010"'));assert.match(h.root.innerHTML,/該当するカードがありません/);
 const before=h.read('JSON.stringify(edit.cards)');h.read("updateQuantity('dm23bd4-010',1)");assert.equal(h.read('JSON.stringify(edit.cards)'),before);
 assert.throws(()=>h.read("parseDeckText(JSON.stringify({name:'禁止',cards:[{id:'dm23bd4-010',count:40}]}))"),/採用できません/);
 assert.throws(()=>h.read("parseDeckText('40 キズナ・チャージャー')"),/採用できません/);
 h.read("edit.cards=[{id:'dm23bd4-010',count:1}];updateQuantity('dm23bd4-010',-1)");assert.equal(h.read('edit.cards.length'),0);
 assert.equal(h.read("parseOCR('4 キズナ・チャージャー').some(r=>r.id==='dm23bd4-010')"),false);
});

test('home offers Google registration directly, only after auth resolves, without saving local decks',async()=>{
 const h=harness();
 h.read("view='home';career.games=[{winner:0}];render()");
 assert.doesNotMatch(h.root.innerHTML,/home-registration/);
 await h.read('initAccount()');await tick();
 assert.doesNotMatch(h.root.innerHTML,/quick-duel/);
 assert.match(h.root.innerHTML,/Googleで無料登録・ログイン/);
 assert.match(h.root.innerHTML,/<h2 id="registration-title">いつものデッキでオンライン対戦<\/h2>/);
 assert.match(h.root.innerHTML,/友達を招待して遊べるほか、ランダム対戦もできます。/);
 assert.match(h.root.innerHTML,/保存したデッキは、別の端末でも取り込めます/);
 assert.doesNotMatch(h.root.innerHTML.match(/<section class="home-registration"[\s\S]*?<\/section>/)[0],/プレイ時間/);
 await h.click('account-login');
 assert.equal(h.read('view'),'home');
 assert.equal(h.read('accountState.phase'),'signed-in');
 assert.doesNotMatch(h.root.innerHTML,/home-registration/);
 assert.equal(h.remoteWrites.length,0);
 await h.switchUser(null);
 assert.doesNotMatch(h.root.innerHTML,/home-registration/);
});
test('home sign-in allows cancellation and retry, and stays hidden without a configured provider',async()=>{
 const unconfigured=harness({configured:false});
 unconfigured.read("view='home';render()");
 await unconfigured.read('initAccount()');await tick();
 assert.doesNotMatch(unconfigured.root.innerHTML,/home-registration/);
 const h=harness({loginPending:true});
 h.read("view='home';render()");
 await h.read('initAccount()');await tick();
 const attempt=h.click('account-login');await tick();
 assert.match(h.root.innerHTML,/data-action="account-login" disabled/);
 await h.click('account-cancel-login');
 assert.match(h.root.innerHTML,/Googleで無料登録・ログイン/);
 h.completeLogin();await attempt;
 assert.equal(h.read('accountState.phase'),'signed-out');
 assert.equal(h.writes.filter(w=>w.key==='duema-deck-lab-guest-intro-done').length,0);
});
