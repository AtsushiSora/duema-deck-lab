import {homeAccountInvite} from '../dist/account-ui.js';
import * as layout from '../dist/battle-layout.js';
import * as visuals from '../dist/battle-visuals.js';
import * as insights from '../dist/battle-insights.js';
import * as fit from '../dist/board-fit.js';
import {shieldCards} from '../dist/shield-state.js';
import * as playback from '../dist/ai-playback.js';
import * as playmat from '../dist/playmat.js';
import * as appFeatures from './app-features-fixture.mjs';
import * as characterRoster from '../dist/character-roster.js';
import * as extraCharacters from '../dist/character-challenge.js';
import {routeToAction} from './navigation-route-helper.mjs';
import * as championLibrary from '../dist/champions.js';
import * as opponentProgress from '../dist/opponent-progress.js';
import * as updates from '../dist/app-updates.js';
import {createCardArt} from '../dist/card-art.js';
import test from'node:test';import assert from'node:assert/strict';import vm from'node:vm';import fs from'node:fs';import{e,PRESETS,data,details,snapshot}from'./target-fixture.mjs';import*as info from'../dist/card-info.js';import*as manual from'../dist/manual-ui.js';import*as environment from'../dist/environment.js';import*as starter from'../dist/starter25.js';import{createCatalogue}from'../dist/catalogue.js';import{prepareDeckCopy}from'../dist/deck-copy.js';import{createAccountClient}from'../dist/account.js';import{accountScreenHTML}from'../dist/account-ui.js';import{mergeAccountSnapshot}from'../dist/account-data.js';import{createOnlineClient}from'../dist/online.js';import{onlineScreenHTML,onlinePrimaryAction,onlinePendingMove}from'../dist/online-ui.js';import{createDuelService,DuelError,openRoom,sealRoom}from'../server/duel-core.mjs';import{createDuelHandler}from'../server/duel-handler.mjs';import{randomBytes}from'node:crypto';import{bindFittedBoard}from'../dist/board-fit.js';
const source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(/\bboot\(\);\s*$/,'').replaceAll('import.meta.url',JSON.stringify(new URL('../dist/app.js',import.meta.url).href)),tick=()=>new Promise(r=>setImmediate(r));
import {setup as arenaFixture,deck as arenaDeck,player as arenaPlayer} from './arena-fixture.mjs';
function harness({arena,origin='https://duema-deck-lab.netlify.app',roomCode=()=> '1122334455667788',live=false}={}){const liveWatches=new Set();const dialogEvents={},key=randomBytes(32).toString('base64'),root={innerHTML:''},dialog={innerHTML:'',open:false,addEventListener:(name,fn)=>dialogEvents[name]=fn,showModal(){this.open=true;},close(){this.open=false;}},listeners={},errors=[],writes=[],copied=[],nodes={},classes=new Set(),registry=createCatalogue(snapshot,data.cards,details),local={decks:[{...structuredClone(PRESETS[0]),id:'mine',name:'自分の40枚'}],friends:[],history:[{id:'existing-result'}],selected:'mine'},rooms=new Map(),sessions=new Map();let version=0,watch,activeIdentity='u1';
 // Model native input replacement when the real application replaces its root HTML.
 let rendered='';Object.defineProperty(root,'innerHTML',{get:()=>rendered,set:value=>{rendered=value;const field=value.match(/id="online-number"[^>]*value="([^"]*)"/);if(field)nodes['#online-number']={value:field[1]};else delete nodes['#online-number'];const code=value.match(/id="online-code"[^>]*value="([^"]*)"/);if(code)nodes['#online-code']={value:code[1]};else delete nodes['#online-code'];}});
 const service=createDuelService({key,code:roomCode,seed:()=>42,store:{getRoom:async c=>structuredClone(rooms.get(c)||null),getSession:async uid=>structuredClone(sessions.get(uid)||null),commit:async({doc,previous,session})=>{const old=rooms.get(doc.code);if(old?old.version!==previous:previous!==null)throw new DuelError('room/conflict','競合',409);if(session){const prior=sessions.get(session.uid);if(prior?prior.version!==session.previous:session.previous!==null)throw new DuelError('room/conflict','セッション更新競合',409);}rooms.set(doc.code,{doc:structuredClone(doc),version:String(++version)});if(session)sessions.set(session.uid,{code:session.code,version:String(version)});if(live)for(const w of [...liveWatches])if(w.code===doc.code)queueMicrotask(()=>w.next({revision:doc.revision,fromCache:false}));}}}),handler=createDuelHandler({service,arena,verifyToken:async t=>({uid:t,name:t==='u1'?'自分':'友達',firebase:{sign_in_provider:'google.com'}})}),onlineFactory=options=>createOnlineClient({...options,timer:()=>1,cancel(){},fetcher:(url,opts)=>handler(new Request('https://duema-deck-lab.netlify.app'+url,opts))}),accountFactory=options=>createAccountClient({...options,fetchConfig:async()=>({schemaVersion:1,firebase:{projectId:'duema-example',authDomain:'duema-example.firebaseapp.com',apiKey:'AIza'+'x'.repeat(35),appId:'1:123:web:abc123'}}),createAdapter:async()=>({watch(cb){watch=cb;queueMicrotask(()=>cb(null));return()=>{};},signIn:()=>watch({uid:'u1',name:'自分',email:'u@example.com'}),signOut:()=>watch(null),getIdToken:async()=>activeIdentity,read:async()=>null,watchRoom:live?(code,next,error)=>{const w={code,next,error};liveWatches.add(w);queueMicrotask(()=>next({revision:rooms.get(code).doc.revision,fromCache:false}));return()=>liveWatches.delete(w);}:undefined})});
 const ctx=vm.createContext({homeAccountInvite,...appFeatures,...layout,...visuals,...insights,...fit,shieldCards,...playback,createAIPlayback:options=>playback.createAIPlayback({...options,timer:()=>1,cancelTimer(){}}),arenaController:options=>appFeatures.arenaController({...options,timer:()=>1,cancel(){}}),...playmat,...characterRoster,...extraCharacters,...championLibrary,...opponentProgress,...updates,createCardArt,...e,...info,...manual,...environment,...starter,bindFittedBoard,createAccountClient:accountFactory,createOnlineClient:onlineFactory,onlineScreenHTML,onlinePrimaryAction,onlinePendingMove,accountScreenHTML,mergeAccountSnapshot,battleCard:e.card,createCatalogue,prepareDeckCopy,PRESETS,fixtureRegistry:registry,fixtureData:data,fixtureSaved:local,console:{error:e=>errors.push(e)},structuredClone,btoa,atob,crypto:globalThis.crypto,TextDecoder,TextEncoder,URL,URLSearchParams,Intl,Date,fetch:async url=>({ok:true,json:async()=>structuredClone(url.startsWith('cards.json')?data:url.startsWith('catalogue.json')?snapshot:details)}),navigator:{clipboard:{writeText:async s=>copied.push(s)}},localStorage:{getItem:()=>null,setItem:(key,v)=>writes.push({key,value:JSON.parse(v)})},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},document:{documentElement:{setAttribute(){},style:{setProperty(){}}},querySelector:q=>q==='#app'?root:q==='#dialog'?dialog:q==='#toast'?{textContent:'',classList:{add(){},remove(){}}}:nodes[q]||null,querySelectorAll:()=>[],body:{classList:{toggle(c,value){value?classes.add(c):classes.delete(c);}}},addEventListener:(k,f)=>listeners[k]=f},window:{addEventListener(){},scrollTo(){}},location:{hash:'',pathname:'/',origin,reload(){}},history:{replaceState(){}}});vm.runInContext(source,ctx);vm.runInContext('registry=fixtureRegistry;cards=registry.cards;battleCards=fixtureData.cards;metadata=fixtureData;environmentDecks=resolveEnvironmentDecks(registry);starterDecks=resolveStarter25Decks(registry);saved=fixtureSaved;view="battle";render();',ctx);const read=c=>vm.runInContext(c,ctx),click=async(action,extra={})=>{if(!('context' in extra)){const html=dialog.open?dialog.innerHTML:root.innerHTML,button=[...html.matchAll(/<button\b([^>]*)>/g)].find(m=>m[1].includes(`data-action="${action}"`)&&Object.entries(extra).every(([k,v])=>m[1].includes(`data-${k}="${v}"`))),context=button?.[1].match(/data-context="([^"]+)"/);if(context)extra={...extra,context:context[1]};}if(action==='online-resign'&&!('confirmation' in extra)){const token=dialog.innerHTML.match(/data-action="online-resign" data-confirmation="([^"]+)"/);if(token)extra={...extra,confirmation:token[1]};}if(await routeToAction({action,extra,getHTML:()=>dialog.open?dialog.innerHTML:root.innerHTML,fire:(action,extra)=>listeners.click({target:{closest:()=>({dataset:{action,...extra},closest:()=>null})}})}))return;const html=dialog.open?dialog.innerHTML:root.innerHTML;assert.ok([...html.matchAll(/<button\b([^>]*)>/g)].some(m=>m[1].includes(`data-action="${action}"`)&&!/\bdisabled\b/.test(m[1])&&Object.entries(extra).every(([k,v])=>m[1].includes(`data-${k}="${v}"`))),'visible '+action);await listeners.click({target:{closest:()=>({dataset:{action,...extra},closest:()=>null})}});for(let n=0;n<4;n++)await tick();assert.deepEqual(errors,[]);};return{setUser:async user=>{activeIdentity=user?.uid||'u1';await watch(user);for(let n=0;n<4;n++)await tick();},root,dialog,read,click,nativeClose:()=>{dialog.open=false;dialogEvents.close?.();},input:(id,value)=>{nodes['#'+id].value=value;listeners.input({target:{id,value}});},change:async(id,value)=>{await listeners.change({target:{id,value,matches:()=>false}});assert.deepEqual(errors,[]);},dispatch:async(action,extra={})=>{await listeners.click({target:{closest:()=>({dataset:{action,...extra},closest:()=>null})}});await tick();assert.deepEqual(errors,[]);},writes,copied,nodes,classes,service,game:()=>openRoom(rooms.get(read('onlineState.room.code')).doc,key).game,async editGame(fn){const row=rooms.get(read('onlineState.room.code')),state=openRoom(row.doc,key);fn(state.game);state.revision++;row.doc=sealRoom(state,key);row.version=String(++version);await read('onlineClient.refresh()');},async login(){await click('nav',{view:'online'});await click('nav',{view:'account'});await click('account-login');await click('nav',{view:'online'});},async friend(){const code=read('onlineState.room.code');await service.join({code,deck:PRESETS[1],requestId:'friend-join-123456789'}, {uid:'u2',name:'友達'},'u2');await click('online-refresh');}};
}

function moveIndex(h,kind){
 const room=h.read('onlineState.room'),uid=h.read('onlineSelected');
 const actions=room.game.actions.filter(a=>a.kind===kind&&(!uid||a.uid===uid));
 assert.equal(actions.length,1,kind);
 return String(actions[0].id);
}
async function reviewTarget(h,index){
 const revision=String(h.read('onlineState.room.revision'));
 await h.click('online-move',{index,revision});
 assert.equal(String(h.read('onlineState.room.revision')),revision);
 assert.equal(String(h.read('onlinePending.action.id')),index);
 await h.click('online-confirm-move',{index,revision});
}
test('switching hand cards invalidates the primary action captured before selection',async()=>{
 const h=await actionContextFixture(),old=captureOnlineAction(h,'online-primary');
 const revision=h.read('onlineState.room.revision'),[one,two]=h.game().players[0].hand;
 await h.click('online-card',{uid:one.uid});await h.click('online-card',{uid:two.uid});
 assert.notEqual(h.read('onlineActionScope.token'),old.context);
 await h.dispatch('online-primary',old);
 assert.equal(h.read('onlineState.room.revision'),revision);
 assert.equal(h.read('onlineSelected'),two.uid);
 await h.click('online-move',{index:moveIndex(h,'charge'),revision:String(revision)});
 assert.ok(h.game().players[0].mana.some(c=>c.uid===two.uid));
 h.read('onlineClient.dispose()');
});
test('actual app offers online entry, Google login, deck-backed room creation and an invitation with no token',async()=>{const h=harness();await h.login();assert.match(h.root.innerHTML,/data-action="online-create"/);await h.click('online-create');assert.match(h.root.innerHTML,/友達を待っています/);assert.equal(h.read('onlineState.room.phase'),'waiting');await h.click('online-copy-link');assert.equal(h.copied[0],'https://duema-deck-lab.netlify.app/?view=online&room=1122334455667788');assert.equal(h.read('saved.history[0].id'),'existing-result');h.read('onlineClient.dispose()');});
test('actual app receives the second player, renders a fixed board, sends legal moves and keeps the persisted room after navigation',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();assert.equal(h.classes.has('online-playing'),true);assert.match(h.root.innerHTML,/online-hand-track/);assert.ok(!h.root.innerHTML.includes('id="online-controls"'));await h.click('online-card',{uid:h.read('onlineState.room.game.players[0].hand[0].uid')});const index=String(h.read('onlineState.room.game.actions[0].id')),revision=h.read('onlineState.room.revision');await h.click('online-move',{index,revision:String(revision)});assert.equal(h.read('onlineState.room.revision'),revision+1);await h.click('online-menu');await h.click('online-leave');assert.equal(h.read('view'),'battle');assert.equal(h.classes.has('online-playing'),false);await h.click('nav',{view:'online'});assert.equal(h.read('onlineState.room.phase'),'playing');h.read('onlineClient.dispose()');});
test('actual app requires resignation confirmation, records the online result separately and preserves AI history',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();await h.click('online-menu');await h.click('online-confirm-resign');assert.match(h.dialog.innerHTML,/投了しますか/);assert.equal(h.read('onlineState.room.phase'),'playing');await h.click('online-resign');assert.equal(h.read('onlineState.room.phase'),'finished');assert.equal(h.read('saved.onlineHistory[0].result'),'負け');assert.equal(h.read('saved.history[0].id'),'existing-result');assert.equal(h.writes.at(-1).key,'duema-deck-lab-v1');h.read('onlineClient.dispose()');});

test('online card selection and field overview use an overlay without replacing the board or revealing the opposing hand',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();const uid=h.read('onlineState.room.game.players[0].hand[0].uid');assert.ok(!h.root.innerHTML.includes('online-hand-list'));assert.ok(!h.root.innerHTML.includes('手札一覧'));await h.click('online-card',{uid});assert.equal(h.dialog.open,false);assert.equal(h.read('onlineSelected'),uid);assert.match(h.root.innerHTML,/class="online-controls"/);assert.match(h.root.innerHTML,/class="online-board play-board"/);assert.match(h.root.innerHTML,/data-action="card-detail"/);await h.click('online-actions-close');assert.ok(!h.root.innerHTML.includes('id="online-controls"'));await h.click('online-field',{player:'1'});assert.match(h.dialog.innerHTML,/友達のバトルゾーン/);assert.match(h.dialog.innerHTML,/クリーチャーはまだいません/);h.read('onlineClient.dispose()');});

test('online contextual phase button submits one current move and stale revisions are ignored',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();const revision=String(h.read('onlineState.room.revision'));assert.match(h.root.innerHTML,/マナを置かずに進む/);await h.click('online-primary',{revision});assert.equal(h.read('onlineState.room.game.phase'),'main');assert.equal(h.read('onlineState.room.revision'),Number(revision)+1);assert.match(h.root.innerHTML,/ターン終了へ/);const before=h.read('onlineState.room.revision');await h.dispatch('online-primary',{context:h.read('onlineActionScope?.token'),revision});assert.equal(h.read('onlineState.room.revision'),before);await h.click('online-menu');await h.click('online-all-actions');assert.equal(h.dialog.open,false);assert.match(h.root.innerHTML,/online-action-drawer/);h.read('onlineClient.dispose()');});

test('online end turn reviews remaining attacks, cancels safely and rejects a duplicate confirmation',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='attack';s.active=0;s.decision=null;s.players[0].battle=[{cardId:'dm01-108',uid:'ready',entered:0,tapped:false}];s.players[1].battle=[];});
 const revision=String(h.read('onlineState.room.revision')),before=h.game().actions;await h.click('online-primary',{revision});assert.equal(h.game().actions,before);assert.match(h.root.innerHTML,/攻撃せずにターンを終了しますか/);await h.click('online-cancel-move');assert.equal(h.game().actions,before);
 await h.click('online-move',{index:moveIndex(h,'endTurn'),revision});const index=String(h.read('onlinePending.action.id'));await h.click('online-confirm-move',{index,revision});assert.equal(h.game().actions,before+1);assert.equal(h.game().active,1);await h.dispatch('online-confirm-move',{context:h.read('onlineActionScope?.token'),index,revision});assert.equal(h.game().actions,before+1);h.read('onlineClient.dispose()');
});
test('online attack selection previews its target before the contextual attack button submits it',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='attack';s.active=0;s.decision=null;s.players[0].battle=[{cardId:'dm01-108',uid:'ready',entered:0,tapped:false}];s.players[1].battle=[];});
 const revision=String(h.read('onlineState.room.revision')),before=h.game().actions;await h.click('online-card',{uid:'ready'});assert.match(h.root.innerHTML,/攻撃先を選ぶ/);const index=String(h.read('onlineState.room.game.actions.find(a=>a.kind==="attack").id'));await h.click('online-move',{index,revision});assert.equal(h.game().actions,before);assert.match(h.root.innerHTML,/攻撃内容を確認/);assert.match(h.root.innerHTML,/>この相手に攻撃する<\/button>/);await h.click('online-confirm-move',{index,revision});assert.equal(h.game().actions,before+1);assert.equal(h.game().attack.attacker,'ready');await h.dispatch('online-primary',{context:h.read('onlineActionScope?.token'),revision});assert.equal(h.game().actions,before+1);h.read('onlineClient.dispose()');
});

test('online result button can reopen the local result panel after connection loss without sending a move',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();const before=h.game().actions;h.read("onlineState.room.phase='finished';onlineState.connected=false;onlineActionsOpen=false;render()");await h.click('online-primary',{revision:String(h.read('onlineState.room.revision'))});assert.match(h.root.innerHTML,/online-controls/);assert.equal(h.game().actions,before);h.read('onlineClient.dispose()');});

test('custom domain uses the local deck, same-domain invitation and the existing room service',async()=>{
 const origin='https://duema-deck-lab.com',h=harness({origin});
 await h.click('nav',{view:'duel'});
 await h.click('nav',{view:'online'});
 assert.doesNotMatch(h.root.innerHTML,/対戦用ページを開く|netlify[.]app/);
 assert.match(h.root.innerHTML,/Google/);
 await h.login();
 assert.match(h.root.innerHTML,/自分の40枚/);
 await h.click('online-create');
 await h.click('online-copy-link');
 assert.deepEqual(h.copied,[origin+'/?view=online&room=1122334455667788']);
 await h.friend();
 assert.equal(h.read('onlineState.room.phase'),'playing');
 assert.equal(h.read('saved.history[0].id'),'existing-result');
 h.read('onlineClient.dispose()');
});
test('friend report from the menu omits room details and leaves the live turn and deck untouched',async()=>{
 const h=harness({origin:'https://duema-deck-lab.com'});
 await h.login();await h.click('online-create');await h.friend();
 const before=h.read('JSON.stringify([onlineState.room,saved])');
 await h.click('online-menu');
 const match=h.dialog.innerHTML.match(/href="(\/contact\/#card-report\?[^"]+)"/);
 assert(match);
 assert.equal(match[1],'/contact/#card-report?version='+updates.APP_VERSION+'&amp;scene=friend');
 const link=h.read('onlineReportLink({textContent:JSON.stringify({version:"1.2.3",records:["SECRET"]})})');
 assert.match(link,/scene=friend&amp;rules=1\.2\.3"/);
 assert.doesNotMatch(link,/SECRET|1122334455667788|自分の40枚/);
 assert.doesNotMatch(h.read('onlineReportLink({textContent:"invalid"})'),/rules=/);
 await h.click('close-dialog');
 assert.equal(h.read('JSON.stringify([onlineState.room,saved])'),before);
 h.read("location.origin='https://duema-deck-lab.netlify.app'");
 assert.equal(h.read('onlineReportLink()'),'');
 h.read('onlineClient.dispose()');
});
test('GitHub Pages forwards invitations to the room server and keeps CPU play in home navigation',async()=>{
 const origin='https://atsushisora.github.io';
 const h=harness({origin});h.read("onlineCode='1122334455667788';const savedBefore=JSON.stringify(saved)");await h.click('nav',{view:'online'});
 assert.match(h.root.innerHTML,/対戦用ページを開く/);assert.match(h.root.innerHTML,/href="https:\/\/duema-deck-lab.netlify.app\/\?view=online&amp;room=1122334455667788"/);assert.match(h.root.innerHTML,/版が異なる場合/);
 assert.doesNotMatch(h.root.innerHTML,/アカウント・デッキ保存|コンピュータと対戦する|data-view="(?:account|battle)"/);assert.equal(h.read('onlineClient'),null);assert.equal(h.read('JSON.stringify(saved)===savedBefore'),true);
 await h.click('nav',{view:'home'});await h.click('nav',{view:'duel'});await h.click('prepare-match',{mode:'manual'});assert.match(h.root.innerHTML,/start-match/);await h.click('choose-opponent');assert.match(h.dialog.innerHTML,/相手の環境デッキを選ぶ/);
});


test('reorganized lobby joins a friend room with the selected deck and preserves saved decks and AI history',async()=>{
 const h=harness();await h.service.create({deck:PRESETS[0],requestId:'friend-host-123456789'},{uid:'u2',name:'友達'},'u2');await h.login();
 h.read("saved.decks.push({...structuredClone(PRESETS[1]),id:'second',name:'参加用デッキ'});onlineCode='1122334455667788';const savedBefore=JSON.stringify(saved);const originalJoin=onlineClient.join;let joinedDeck;onlineClient.join=(code,deck)=>{joinedDeck=structuredClone(deck);return originalJoin(code,deck)};render()");
 assert.doesNotMatch(h.root.innerHTML,/AI対戦へ/);assert.ok(h.root.innerHTML.indexOf('data-action="online-join"')<h.root.innerHTML.indexOf('data-action="online-create"'));
 await h.change('online-deck','second');h.nodes['#online-code']={value:'1122334455667788'};await h.click('online-join');
 assert.equal(h.read('onlineState.room.phase'),'playing');assert.equal(h.read('onlineState.room.seat'),1);assert.equal(h.read('joinedDeck.id'),'second');
 assert.equal(h.read('JSON.stringify(joinedDeck.cards)===JSON.stringify(saved.decks[1].cards)'),true);assert.equal(h.read('JSON.stringify(saved)===savedBefore'),true);h.read('onlineClient.dispose()');
});

test('account duel pays only chosen mana after confirmation and keeps pending selections private across refresh',async()=>{
 const h=harness();
 await h.login();
 await h.click('online-create');
 await h.friend();
 await h.editGame(s=>{
  s.phase='main';
  s.active=0;
  s.decision=null;
  const card=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});
  s.players[0].hand=[card('dm06-085','spell')];
  s.players[0].mana=[
   card('dm01-083','water-first'),card('dm01-108','nature-a'),
   card('dm01-108','nature-b'),card('dm01-108','nature-c'),card('dm01-083','water-chosen')
  ];
 });
 const revision=()=>String(h.read('onlineState.room.revision'));
 const choose=async(kind,uid)=>{
  const index=String(h.read(`onlineState.room.game.actions.find(a=>a.kind===${JSON.stringify(kind)}${uid?`&&a.uid===${JSON.stringify(uid)}`:''}).id`));
  await h.click('online-pay-mana',{index,revision:revision()});
 };
 const cast=async()=>{
  await h.click('online-card',{uid:'spell'});
  await h.click('online-move',{index:moveIndex(h,'play'),revision:revision()});
  assert.match(h.root.innerHTML,/選択 0 \/ 必要 3マナ/);
  assert.ok(h.game().players[0].mana.every(c=>!c.tapped));
  assert.deepEqual(h.game().players[0].hand.map(c=>c.uid),['spell']);
 };
 await cast();
 await choose('selectMana','water-first');
 await choose('cancelMana');
 assert.equal(h.game().decision,null);
 assert.ok(h.game().players[0].mana.every(c=>!c.tapped));
 await cast();
 for(const uid of ['nature-a','nature-b','nature-c'])await choose('selectMana',uid);
 assert.match(h.root.innerHTML,/選択 3 \/ 必要 3マナ/);
 assert.match(h.root.innerHTML,/○ 水/);
 assert.equal(h.read('onlineState.room.game.actions.some(a=>a.kind==="confirmMana")'),false);
 const staleRevision=revision();
 await choose('selectMana','nature-c');
 const waterIndex=String(h.read('onlineState.room.game.actions.find(a=>a.uid==="water-chosen").id'));
 await h.dispatch('online-pay-mana',{context:h.read('onlineActionScope?.token'),index:waterIndex,revision:staleRevision});
 assert.equal(h.read('onlineState.room.game.manaPayment.amount'),2);
 await choose('selectMana','water-chosen');
 await h.click('online-refresh');
 assert.match(h.root.innerHTML,/✓ 水/);
 const hostView=await h.service.get(h.read('onlineState.room.code'),{uid:'u1'},'u1');
 const guestView=await h.service.get(hostView.code,{uid:'u2'},'u2');
 assert.equal(hostView.game.manaPayment.cards.find(c=>c.uid==='water-chosen').selected,true);
 assert.equal(hostView.game.manaPayment.confirmLabel,'このマナで唱える');
 assert.equal(guestView.game.manaPayment,undefined);
 assert.deepEqual(guestView.game.actions,[]);
 assert.deepEqual(guestView.game.players[0].hand,[]);
 assert.ok(!JSON.stringify(hostView.game.manaPayment).includes('randomTape'));
 await choose('confirmMana');
 assert.deepEqual(h.game().players[0].mana.filter(c=>c.tapped).map(c=>c.uid),['nature-a','nature-b','water-chosen']);
 assert.ok(h.game().players[0].grave.some(c=>c.uid==='spell'));
 assert.equal(h.read('onlineState.room.game.manaPayment'),undefined);
 h.read('onlineClient.dispose()');
});

for(const method of['self','granted','abyss'])test('account duel can select a grave card from its actual zone dialog, choose mana, refresh, and summon through encrypted storage '+method,async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 const granted=method==='granted',id=granted?'dm01-083':method==='abyss'?'dm22rp1-060':'dm24rp1-064';
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;const card=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});s.players[0].hand=[];s.players[0].grave=[card(id,'grave-summon')];s.players[0].battle=granted?[card('dm23rp3-016','grave-authority')]:[];s.players[1].battle=[];s.players[0].mana=[card('dm01-090','dark'),card('dm01-083','water'),card('dm01-108','nature')];});
 const code=h.read('onlineState.room.code'),revision=()=>String(h.read('onlineState.room.revision'));
 await h.click('online-zone',{player:'0',zone:'grave'});assert.match(h.dialog.innerHTML,/data-action="online-pick-card"[^>]*data-uid="grave-summon"/);
 await h.click('online-pick-card',{uid:'grave-summon'});assert.equal(h.dialog.open,false);assert.match(h.root.innerHTML,/data-action="online-move"/);
 await h.click('online-move',{index:moveIndex(h,'play'),revision:revision()});assert.equal(h.game().decision.type,'manaPayment');assert.ok(h.game().players[0].grave.some(x=>x.uid==='grave-summon'));
 const choose=async(kind,uid)=>{const index=String(h.read(`onlineState.room.game.actions.find(a=>a.kind===${JSON.stringify(kind)}${uid?`&&a.uid===${JSON.stringify(uid)}`:''}).id`));await h.click('online-pay-mana',{index,revision:revision()});};
 await choose('selectMana',granted?'water':'dark');await choose('selectMana','nature');await h.click('online-refresh');
 const guest=await h.service.get(code,{uid:'u2'},'u2');assert.equal(guest.game.manaPayment,undefined);assert.deepEqual(guest.game.actions,[]);
 await choose('confirmMana');const game=h.game();assert.ok(!game.players[0].grave.some(x=>x.uid==='grave-summon'));assert.equal(game.players[0].battle.filter(x=>x.uid==='grave-summon').length,1);assert.deepEqual(game.players[0].mana.filter(x=>x.tapped).map(x=>x.uid),[granted?'water':'dark','nature']);
 const otherView=await h.service.get(code,{uid:'u2'},'u2');assert.ok(otherView.game.players[0].battle.some(x=>x.uid==='grave-summon'));h.read('onlineClient.dispose()');
});

test('an ordinary grave creature without permission stays inspectable but never offers a summon or advances the phase',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.players[0].hand=[];s.players[0].battle=[];s.players[1].battle=[];s.players[0].grave=[{cardId:'dm01-083',uid:'no-permission',tapped:false,entered:0}];});
 await h.click('online-zone',{player:'0',zone:'grave'});await h.click('online-pick-card',{uid:'no-permission'});assert.match(h.root.innerHTML,/このカードで選べる操作はありません/);assert.equal(h.read('onlineState.room.game.actions.some(a=>a.kind==="play"&&a.uid==="no-permission")'),false);
 const revision=h.read('onlineState.room.revision');await h.click('online-primary',{revision:String(revision)});assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.game().phase,'main');assert.ok(h.game().players[0].grave.some(x=>x.uid==='no-permission'));h.read('onlineClient.dispose()');
});

test('a stale ordinary action button cannot use a different card after the room revision changes',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;const card=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});s.players[0].hand=[card('dm01-083','old-action-card')];s.players[0].mana=[card('dm01-083','water'),card('dm01-108','nature')];s.players[0].battle=[];s.players[1].battle=[];});
 await h.click('online-card',{uid:'old-action-card'});const oldRevision=String(h.read('onlineState.room.revision')),index=String(h.read('onlineState.room.game.actions.find(a=>a.kind==="play"&&a.uid==="old-action-card").id'));
 await h.editGame(s=>{s.players[0].hand=[{cardId:'dm01-083',uid:'different-card',tapped:false,entered:0}];});
 const revision=h.read('onlineState.room.revision');await h.dispatch('online-move',{context:h.read('onlineActionScope?.token'),index,revision:oldRevision});assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.game().decision,null);assert.equal(h.game().players[0].hand[0].uid,'different-card');
 await h.dispatch('online-move',{context:h.read('onlineActionScope?.token'),index});assert.equal(h.read('onlineState.room.revision'),revision);h.read('onlineClient.dispose()');
});

for(const [id,face]of[['dm01-027',0],['dmrp07-044',1]])test('an effect target can be selected by tapping its public creature, without losing the server choice '+id,async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;const card=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});s.players[0].battle=[];s.players[1].battle=[card('dm01-004','effect-target'),card('dm01-076','other-target')];s.players[0].hand=[card(id,'effect-source')];s.players[0].mana=['dm01-090','dm01-090','dm01-090','dm01-090','dm01-090','dm01-090','dm01-097','dm01-097'].map((id,i)=>card(id,'pay-'+i));e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid==='effect-source'&&(a.face||0)===face));});
 const index=String(h.read('onlineState.room.game.actions.find(a=>(a.targetUids||[]).includes("effect-target")||a.uid==="effect-target")?.id'));
 await h.click('online-card',{uid:'effect-target'});assert.match(h.root.innerHTML,/data-action="online-move"/);assert.notEqual(index,'undefined');
 await reviewTarget(h,index);assert.ok(h.game().players[1].grave.some(x=>x.uid==='effect-target'));assert.ok(h.game().players[1].battle.some(x=>x.uid==='other-target'));h.read('onlineClient.dispose()');
});

test('a legal face-down opponent mana target remains selectable without revealing its identity',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;const card=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});s.players[0].battle=[];s.players[1].battle=[];s.players[1].grave=[];s.players[1].mana=[{...card('dm26rp1-S002','hidden-mana-target'),faceDown:true},card('dm01-083','other-mana')];s.players[0].mana=Array.from({length:4},(_,i)=>card('dm01-108','pay-'+i));s.players[0].hand=[card('dm02-035','mana-crisis')];e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));});
 await h.click('online-zone',{player:'1',zone:'mana'});assert.ok(!h.dialog.innerHTML.includes(e.card('dm26rp1-S002').name));await h.click('online-pick-card',{uid:'hidden-mana-target'});assert.ok(!h.root.innerHTML.includes(e.card('dm26rp1-S002').name));
 const index=String(h.read('onlineState.room.game.actions.find(a=>(a.targetUids||[]).includes("hidden-mana-target")).id'));const revision=String(h.read('onlineState.room.revision'));await h.click('online-move',{index,revision});assert.ok(h.game().players[1].mana.some(x=>x.uid==='hidden-mana-target'));assert.ok(!h.root.innerHTML.includes(e.card('dm26rp1-S002').name));await h.click('online-confirm-move',{index,revision});assert.ok(h.game().players[1].grave.some(x=>x.uid==='hidden-mana-target'));assert.ok(h.game().players[1].mana.some(x=>x.uid==='other-mana'));h.read('onlineClient.dispose()');
});

test('own face-down mana opens its original details while the opponent receives no original face',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.players[0].hand=[];s.players[0].mana=[{cardId:'dm26rp1-S002',uid:'own-hidden-mana',faceDown:true,tapped:false,entered:0}];});
 await h.click('online-zone',{player:'0',zone:'mana'});assert.ok(h.dialog.innerHTML.includes(e.card('dm26rp1-S002').name));await h.click('online-pick-card',{uid:'own-hidden-mana'});assert.match(h.root.innerHTML,/data-action="card-detail"[^>]*data-id="dm26rp1-S002"/);
 const guest=await h.service.get(h.read('onlineState.room.code'),{uid:'u2'},'u2');assert.equal(guest.game.players[0].mana[0].privateFace,undefined);assert.ok(!JSON.stringify(guest.game.players[0].mana).includes('dm26rp1-S002'));h.read('onlineClient.dispose()');
});

test('actual friend board reviews visible changes and opens the log without changing the game or saved decks',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 const uid=h.read('onlineState.room.game.players[0].hand[0].uid');
 await h.click('online-card',{uid});await h.click('online-move',{index:moveIndex(h,'charge'),revision:String(h.read('onlineState.room.revision'))});
 assert.match(h.root.innerHTML,/マナが1枚増えた/);
 assert.equal(h.root.innerHTML.split('マナが1枚増えた').length-1,1);
 await h.click('online-log');
 assert.match(h.dialog.innerHTML,/通信状況：/);
 assert.doesNotMatch(h.dialog.innerHTML,/data-action="online-log"/);
 assert.match(h.dialog.innerHTML,/あなたの場の変化 · 3\/3/);
 const revision=h.read('onlineState.room.revision'),actions=h.game().actions,saved=h.read('JSON.stringify(saved)');
 await h.click('online-feedback-prev');assert.match(h.dialog.innerHTML,/手札が1枚減った/);
 await h.click('online-feedback-prev');assert.match(h.dialog.innerHTML,/カードをマナに置きました。/);
 await h.click('close-dialog');await h.click('online-refresh');await h.click('online-log');assert.match(h.dialog.innerHTML,/あなたの場の変化 · 1\/3/);
 await h.click('online-feedback-next');assert.match(h.dialog.innerHTML,/あなたの場の変化 · 2\/3/);
 assert.match(h.dialog.innerHTML,/カードをマナに置きました。/);
 assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.game().actions,actions);assert.equal(h.read('JSON.stringify(saved)'),saved);
 h.read('onlineClient.dispose()');
});

async function declarationHarness(min=0){
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 await h.click('online-card',{uid:h.read('onlineState.room.game.players[0].hand[0].uid')});
 await h.click('online-move',{index:moveIndex(h,'charge'),revision:String(h.read('onlineState.room.revision'))});
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.extTasks=[{op:'g9Number',p:0,source:'dm24rp4-002',family:'ignore',minNumber:min}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));});
 return h;
}
for(const number of [0,3,6,'∞'])test('online number candidate commits its own value regardless of the typed draft: '+number,async()=>{
 const h=await declarationHarness(number===6?6:0);h.input('online-number','37');
 const a=h.read(`onlineState.room.game.actions.find(a=>a.number===${JSON.stringify(number)})`);
 assert.ok(a);if(number==='∞')await h.click('online-page',{page:'1'});
 await h.click('online-move',{index:String(a.id),revision:String(h.read('onlineState.room.revision'))});
 assert.equal(h.game().extLimits.at(-1).cost,number);assert.equal(h.read('onlineState.connected'),true);
 h.read('onlineClient.dispose()');
});
for(const [input,want] of [['37',37],['３７',37],['∞','∞']])test('explicit online number submission validates and commits arbitrary input '+input,async()=>{
 const h=await declarationHarness(6);h.input('online-number',input);
 const a=h.read('onlineState.room.game.actions[0]');
 await h.click('online-number-submit',{index:String(a.id),revision:String(h.read('onlineState.room.revision'))});
 assert.equal(h.game().extLimits.at(-1).cost,want);assert.equal(h.read('onlineState.connected'),true);
 h.read('onlineClient.dispose()');
});
test('invalid and stale numeric submissions never send a move, and the server rejects values below its own minimum',async()=>{
 const h=await declarationHarness(6),revision=h.read('onlineState.room.revision'),a=h.read('onlineState.room.game.actions[0]');
 h.read('let numberMoveCalls=0;const actualNumberMove=onlineClient.move;onlineClient.move=(...args)=>{numberMoveCalls++;return actualNumberMove(...args)}');
 for(const input of ['', '5','-1','1.5','9007199254740992','bad']){
  h.input('online-number',input);await h.click('online-number-submit',{index:String(a.id),revision:String(revision)});
 }
 h.input('online-number','37');await h.dispatch('online-number-submit',{context:h.read('onlineActionScope?.token'),index:String(a.id),revision:String(revision-1)});
 assert.equal(h.read('numberMoveCalls'),0);assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.read('onlineState.connected'),true);
 await assert.rejects(h.service.move({schemaVersion:1,code:h.read('onlineState.room.code'),revision,actionId:a.id,number:5,requestId:'below-minimum-123456'},{uid:'u1',name:'自分'},'u1'),err=>err.code==='move/number');
 assert.equal(h.game().decision.task.minNumber,6);h.read('onlineClient.dispose()');
});
test('number drafts survive feedback review, reconnect, pagination and closing the panel, but never cross revisions or identity changes',async()=>{
 const h=await declarationHarness();h.input('online-number','37');
 await h.click('online-log');await h.click('online-feedback-prev');await h.click('close-dialog');assert.equal(h.nodes['#online-number'].value,'37');
 await h.click('online-refresh');assert.equal(h.nodes['#online-number'].value,'37');
 await h.click('online-page',{page:'1'});assert.equal(h.nodes['#online-number'].value,'37');
 await h.click('online-actions-close');assert.equal(h.nodes['#online-number'],undefined);
 await h.click('online-primary',{revision:String(h.read('onlineState.room.revision'))});assert.equal(h.nodes['#online-number'].value,'37');
 await h.editGame(s=>{s.decision=null;s.extTasks=[{op:'g9Number',p:0,source:'dm24rp4-002',family:'ignore'}];s.phase='main';e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));});
 assert.equal(h.nodes['#online-number'].value,'');
 h.input('online-number','99');h.read("onlineClient.setIdentity(null)");assert.equal(h.read('onlineNumberDraft.value'),'');
 assert.equal(h.nodes['#online-number'],undefined);h.read('onlineClient.dispose()');
});
test('online log opens with the newest event first without changing the underlying chronology or saved data',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 h.read('onlineState.room.events=[{player:0,turn:1,text:"old-event"},{player:1,turn:2,text:"latest-event"}];const chronologicalBefore=JSON.stringify(onlineState.room.events);const savedBeforeLog=JSON.stringify(saved)');
 await h.click('online-log');assert.ok(h.dialog.innerHTML.indexOf('latest-event')<h.dialog.innerHTML.indexOf('old-event'));
 const scope={code:h.read('onlineState.room.code'),id:'1',revision:String(h.read('onlineState.room.revision'))};
 await h.dispatch('online-event-report',{...scope,revision:'-1'});
 assert.match(h.dialog.innerHTML,/latest-event/);
 await h.dispatch('online-event-report',scope);
 assert.match(h.dialog.innerHTML,/不具合報告の確認/);
 assert.doesNotMatch(h.dialog.innerHTML,/latest-event|old-event/);
 assert.equal(h.read('JSON.stringify(onlineState.room.events)===chronologicalBefore'),true);assert.equal(h.read('JSON.stringify(saved)===savedBeforeLog'),true);
 h.read('onlineClient.dispose()');
});

test('room-code input survives background recovery before blur and can be cleared without resurrecting an older code',async()=>{
 const h=harness();await h.login();const original=h.service.resume;
 h.service.resume=async()=>{throw Error('synthetic network interruption');};
 await h.read('onlineClient.refresh()');assert.equal(h.read('onlineState.connected'),false);
 h.input('online-code','AABBCCDDEEFF0011');
 h.service.resume=original;await h.read('onlineClient.refresh()');
 assert.equal(h.read('onlineState.connected'),true);assert.equal(h.nodes['#online-code'].value,'AABBCCDDEEFF0011');assert.equal(h.read('onlineCode'),'AABBCCDDEEFF0011');
 h.input('online-code','');await h.read('renderOnline()');assert.equal(h.nodes['#online-code'].value,'');assert.equal(h.read('onlineCode'),'');
 h.read('onlineClient.dispose()');
});
test('selected field Hyper ability opens its choices instead of advancing and resolves through real server moves',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.players[0].battle=[{uid:'field-hyper',cardId:'dm24ex1-028',entered:0,tapped:false},{uid:'donor',cardId:'dm01-108',entered:0,tapped:false}];});
 await h.click('online-card',{uid:'field-hyper'});const before=h.game().actions,revision=String(h.read('onlineState.room.revision'));
 assert.equal(h.read('onlinePrimaryAction(onlineState.room,onlineSelected,onlinePending).label'),'使う方法を選ぶ');
 await h.click('online-primary',{revision});assert.equal(h.game().actions,before);assert.equal(h.game().phase,'main');
 let a=h.read('onlineState.room.game.actions.find(a=>a.kind==="hyper"&&a.uid==="field-hyper")');
 await h.click('online-move',{index:String(a.id),revision});
 a=h.read('onlineState.room.game.actions.find(a=>a.targetUids?.includes("donor"))');assert.ok(a);
 await reviewTarget(h,String(a.id));
 assert.equal(h.game().phase,'main');assert.equal(h.game().players[0].battle.find(c=>c.uid==='field-hyper').hyperActive,true);assert.equal(h.game().players[0].battle.find(c=>c.uid==='donor').tapped,true);
 h.read('onlineClient.dispose()');
});

test('recovery safety: a response lost after a committed charge reconciles without applying the charge twice',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();
 const original=h.service.move,uid=h.read('onlineState.room.game.players[0].hand[0].uid'),before=h.game().actions,revision=h.read('onlineState.room.revision');let calls=0;
 h.service.move=async(...args)=>{calls++;await original(...args);throw Error('synthetic response lost after commit');};
 await h.click('online-card',{uid});await h.click('online-move',{index:moveIndex(h,'charge'),revision:String(revision)});
 assert.equal(h.read('onlineState.connected'),false);assert.equal(h.game().actions,before+1);
 h.service.move=original;await h.click('online-refresh');
 assert.equal(h.read('onlineState.connected'),true);assert.equal(h.read('onlineState.room.revision'),revision+1);assert.equal(h.game().actions,before+1);assert.equal(calls,1);
 assert.ok(h.game().players[0].mana.some(c=>c.uid===uid));assert.ok(!h.game().players[0].hand.some(c=>c.uid===uid));
 console.log('CHECK PASSED committed charge survives lost response and refresh exactly once');h.read('onlineClient.dispose()');
});
test('recovery safety: two simultaneous client mutations commit only once',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=h.game().actions,revision=h.read('onlineState.room.revision');
 const result=await h.read('Promise.all([onlineClient.move(onlineState.room.game.actions.find(a=>a.kind==="charge").id),onlineClient.move(onlineState.room.game.actions.find(a=>a.kind==="charge").id)])');
 assert.equal(result.filter(Boolean).length,1);assert.equal(h.game().actions,before+1);assert.equal(h.read('onlineState.room.revision'),revision+1);
 console.log('CHECK PASSED concurrent same-device mutations apply once');h.read('onlineClient.dispose()');
});

test('recovery safety: clearing an ended room does not reopen it on resume or delete its result',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const code=h.read('onlineState.room.code');
 await h.click('online-menu');await h.click('online-confirm-resign');await h.click('online-resign');
 assert.equal(h.read('onlineState.room.phase'),'finished');const history=h.read('JSON.stringify(saved.onlineHistory)');
 await h.click('online-back');await h.read('onlineClient.refresh()');assert.equal(h.read('onlineState.room'),null);assert.match(h.root.innerHTML,/data-action="online-create"/);
 const finished=await h.service.get(code,{uid:'u1'},'u1');assert.equal(finished.phase,'finished');assert.equal(finished.game.winner,1);
 assert.equal(h.read('JSON.stringify(saved.onlineHistory)'),history);
 console.log('CHECK PASSED ended room remains stored while normal resume returns to lobby');h.read('onlineClient.dispose()');
});

async function onlineDialogHarness(){const h=harness();await h.login();await h.click('online-create');await h.friend();return h;}
async function opposingDialogAttack(h,id='dialog-opposing-attack-1234'){
 const code=h.read('onlineState.room.code'),opponent=await h.service.get(code,{uid:'u2'},'u2'),attack=opponent.game.actions.find(a=>a.kind==='attack');assert.ok(attack);
 await h.service.move({code,revision:opponent.revision,actionId:attack.id,requestId:id},{uid:'u2',name:'友達'},'u2');await h.read('onlineClient.refresh()');
}
test('online dialog clears private contents when authentication ends, without deleting decks or histories',async()=>{
 const h=await onlineDialogHarness();await h.editGame(s=>{s.players[0].mana=[{uid:'private-dialog-mana',cardId:'dm01-108',faceDown:true,tapped:false,entered:0}];});
 await h.click('online-zone',{player:'0',zone:'mana'});assert.equal(h.dialog.open,true);assert.match(h.dialog.innerHTML,/炎のたてがみ/);
 const before=h.read('JSON.stringify(saved)');await h.read('accountClient.signOut()');await tick();
 assert.equal(h.read('accountState.user'),null);assert.equal(h.read('onlineState.room'),null);assert.equal(h.read('onlineDialog'),null);assert.equal(h.dialog.open,false);assert.equal(h.dialog.innerHTML,'');assert.equal(h.read('JSON.stringify(saved)'),before);
 h.read('onlineClient.dispose()');
});
test('online dialog refreshes the field after a real opposing attack and preserves the list scroll position',async()=>{
 const h=await onlineDialogHarness();await h.editGame(s=>{s.phase='attack';s.active=1;s.decision=null;s.players[1].battle=[{uid:'live-field-attacker',cardId:'dm01-108',entered:0,tapped:false}];});
 await h.click('online-field',{player:'1'});assert.ok(!h.dialog.innerHTML.includes('タップ中'));h.nodes['#dialog .dialog-content']={scrollTop:48};
 await opposingDialogAttack(h);assert.equal(h.read('onlineState.room.game.players[1].battle[0].tapped'),true);assert.equal(h.dialog.open,true);assert.match(h.dialog.innerHTML,/タップ中/);assert.equal(h.nodes['#dialog .dialog-content'].scrollTop,48);
 h.read('onlineClient.dispose()');
});
test('online dialog removes departed creatures, updates open logs and never mutates event chronology',async()=>{
 const h=await onlineDialogHarness();await h.editGame(s=>{s.phase='main';s.active=0;s.players[1].battle=[{uid:'departed-dialog-card',cardId:'dm01-108',entered:0,tapped:false}];});
 await h.click('online-field',{player:'1'});await h.editGame(s=>{s.players[1].grave.push(s.players[1].battle.pop());});
 assert.equal(h.dialog.open,true);assert.ok(!h.dialog.innerHTML.includes('departed-dialog-card'));assert.match(h.dialog.innerHTML,/クリーチャーはまだいません/);
 await h.click('close-dialog');await h.editGame(s=>{s.phase='attack';s.active=1;s.decision=null;s.players[1].battle=[{uid:'log-attacker',cardId:'dm01-108',entered:0,tapped:false}];});
 await h.click('online-log');await opposingDialogAttack(h,'dialog-log-update-12345');assert.equal(h.dialog.open,true);assert.match(h.dialog.innerHTML,/攻撃しました。/);
 assert.ok(h.dialog.innerHTML.indexOf('攻撃しました。')<h.dialog.innerHTML.indexOf('対戦開始'));
 assert.ok(h.read('onlineState.room.events.at(-1).text').includes('攻撃'));h.read('onlineClient.dispose()');
});
test('online dialog marks disconnected data and removes the warning after reconnect',async()=>{
 const h=await onlineDialogHarness();await h.click('online-zone',{player:'0',zone:'mana'});
 const original=h.service.get;h.service.get=async()=>{throw Error('network loss');};await h.read('onlineClient.refresh()');assert.equal(h.dialog.open,true);assert.match(h.dialog.innerHTML,/最後に確認した内容/);
 h.service.get=original;await h.read('onlineClient.refresh()');assert.equal(h.dialog.open,true);assert.ok(!h.dialog.innerHTML.includes('最後に確認した内容'));h.read('onlineClient.dispose()');
});
test('online dialog closes and erases a hand inspection as soon as the server stops revealing it',async()=>{
 const h=await onlineDialogHarness();await h.editGame(s=>{
  const c={uid:'revealed-dialog-hand',cardId:'dm23rp3-S05',entered:0,tapped:false};s.players[1].hand=[c];
  s.decision={type:'extended',player:0,source:'dm22rp2-S5',title:'相手の手札を見る',task:{op:'g13_Murder',p:0,source:'dm22rp2-S5'},choices:[{label:'公開された手札',value:c.uid,cardId:c.cardId}]};
 });
 await h.click('online-zone',{player:'1',zone:'revealedHand'});assert.ok(h.dialog.innerHTML.includes('revealed-dialog-hand'));
 await h.editGame(s=>{s.decision=null;});assert.equal(h.dialog.open,false);assert.equal(h.dialog.innerHTML,'');assert.equal(h.read('onlineDialog'),null);h.read('onlineClient.dispose()');
});
test('online dialog clears when its room is cleared or closed natively and does not overwrite a public card detail',async()=>{
 const h=await onlineDialogHarness();await h.click('online-zone',{player:'0',zone:'grave'});h.nativeClose();assert.equal(h.read('onlineDialog'),null);assert.equal(h.dialog.innerHTML,'');
 await h.click('online-zone',{player:'0',zone:'mana'});h.read('showCard("dm01-108")');const detail=h.dialog.innerHTML;assert.equal(h.read('onlineDialog'),null);
 await h.editGame(s=>{s.players[0].mana=[];});assert.equal(h.dialog.innerHTML,detail);assert.equal(h.dialog.open,true);
 await h.click('close-dialog');await h.click('online-zone',{player:'0',zone:'mana'});h.read('onlineClient.clear()');assert.equal(h.dialog.open,false);assert.equal(h.dialog.innerHTML,'');assert.equal(h.read('onlineDialog'),null);h.read('onlineClient.dispose()');
});
test('online dialog card-target selection offers and resolves a legal fight directly from the target card',async()=>{
 const h=await onlineDialogHarness();await h.editGame(s=>{
  s.phase='main';s.active=0;s.decision=null;const c=(uid,cardId)=>({uid,cardId,entered:0,tapped:false});
  s.players[0].battle=[];s.players[0].hand=[c('dialog-fighter','dmr21-092')];s.players[0].mana=Array.from({length:15},(_,i)=>c('fight-mana-'+i,i%2?'dm01-027':'dm01-097'));s.players[1].battle=[c('dialog-fight-target','dm01-108')];
  e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid==='dialog-fighter'));
 });
 const a=h.read('onlineState.room.game.actions.find(a=>a.kind==="fight")');assert.ok(a.targetUids.includes('dialog-fighter'));assert.ok(a.targetUids.includes('dialog-fight-target'));
 const before=h.game().actions;await h.click('online-card',{uid:'dialog-fight-target'});assert.ok(!h.root.innerHTML.includes('このカードで選べる操作はありません'));assert.equal(h.game().actions,before);
 await reviewTarget(h,String(a.id));assert.ok(!h.game().players[1].battle.some(c=>c.uid==='dialog-fight-target'));h.read('onlineClient.dispose()');
});

async function resignationFixture(){const h=harness();await h.login();await h.click('online-create');await h.friend();return h;}
async function openResignation(h){await h.click('online-menu');await h.click('online-confirm-resign');assert.equal(h.dialog.open,true);return h.read('onlineResignConfirmation.token');}
test('online resignation logout revokes consent before another participant logs in',async()=>{
 const h=await resignationFixture(),token=await openResignation(h),decks=h.read('JSON.stringify(saved.decks)'),history=h.read('JSON.stringify(saved.history)');
 await h.setUser(null);assert.equal(h.dialog.open,false);assert.equal(h.dialog.innerHTML,'');assert.equal(h.read('onlineResignConfirmation'),null);
 await h.setUser({uid:'u2',name:'友達'});assert.equal(h.read('onlineState.room.seat'),1);const revision=h.read('onlineState.room.revision');
 await h.dispatch('online-resign',{confirmation:token});assert.equal(h.game().winner,null);assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.read('JSON.stringify(saved.decks)'),decks);assert.equal(h.read('JSON.stringify(saved.history)'),history);h.read('onlineClient.dispose()');
});
test('online resignation direct account switch rejects old consent and accepts a fresh confirmation',async()=>{
 const h=await resignationFixture(),old=await openResignation(h);await h.setUser({uid:'u2',name:'友達'});assert.equal(h.dialog.open,false);const fresh=await openResignation(h);assert.notEqual(old,fresh);
 await h.dispatch('online-resign',{confirmation:old});assert.equal(h.dialog.open,true);assert.equal(h.read('onlineState.room.phase'),'playing');await h.click('online-resign');assert.equal(h.game().winner,0);assert.equal(h.read('saved.onlineHistory[0].result'),'負け');h.read('onlineClient.dispose()');
});
for(const method of ['button','native'])test('online resignation '+method+' dismissal revokes queued confirmation',async()=>{
 const h=await resignationFixture(),old=await openResignation(h);if(method==='button')await h.click('close-dialog');else h.nativeClose();assert.equal(h.read('onlineResignConfirmation'),null);assert.equal(h.dialog.innerHTML,'');const fresh=await openResignation(h);
 await h.dispatch('online-resign',{confirmation:old});assert.equal(h.read('onlineResignConfirmation.token'),fresh);assert.equal(h.dialog.open,true);await h.click('online-resign');assert.equal(h.game().winner,1);h.read('onlineClient.dispose()');
});
test('online resignation cleared room revokes consent even after resuming the same room',async()=>{
 const h=await resignationFixture(),old=await openResignation(h);h.read('onlineClient.clear()');assert.equal(h.dialog.open,false);assert.equal(h.dialog.innerHTML,'');await h.read('onlineClient.refresh()');await h.dispatch('online-resign',{confirmation:old});assert.equal(h.read('onlineState.room.phase'),'playing');h.read('onlineClient.dispose()');
});
test('online resignation finished room closes confirmation and rejects its queued event',async()=>{
 const h=await resignationFixture(),old=await openResignation(h),code=h.read('onlineState.room.code');await h.service.resign({code,revision:h.read('onlineState.room.revision'),requestId:'opponent-resign-12345678'},{uid:'u2',name:'友達'},'u2');await h.read('onlineClient.refresh()');assert.equal(h.dialog.open,false);const revision=h.read('onlineState.room.revision');await h.dispatch('online-resign',{confirmation:old});assert.equal(h.game().winner,0);assert.equal(h.read('onlineState.room.revision'),revision);h.read('onlineClient.dispose()');
});
test('online resignation replacement by public card details revokes old consent without closing the details',async()=>{
 const h=await resignationFixture(),old=await openResignation(h);h.read('showCard("dm01-108")');const detail=h.dialog.innerHTML;await h.dispatch('online-resign',{confirmation:old});assert.equal(h.dialog.open,true);assert.equal(h.dialog.innerHTML,detail);assert.equal(h.read('onlineResignConfirmation'),null);assert.equal(h.read('onlineState.room.phase'),'playing');h.read('onlineClient.dispose()');
});
test('online resignation connection loss revokes consent and requires fresh confirmation after recovery',async()=>{
 const h=await resignationFixture(),old=await openResignation(h),get=h.service.get;h.service.get=async()=>{throw Error('temporary outage');};await h.read('onlineClient.refresh()');assert.equal(h.dialog.open,false);h.service.get=get;await h.read('onlineClient.refresh()');await h.dispatch('online-resign',{confirmation:old});assert.equal(h.read('onlineState.room.phase'),'playing');await openResignation(h);await h.click('online-resign');assert.equal(h.game().winner,1);h.read('onlineClient.dispose()');
});
test('online resignation confirmation remains valid after an opponent move in the same room',async()=>{
 const h=await resignationFixture();await h.editGame(g=>{g.active=1;g.phase='attack';g.decision=null;g.players[1].battle=[];});const token=await openResignation(h),code=h.read('onlineState.room.code'),opponent=await h.service.get(code,{uid:'u2',name:'友達'},'u2'),action=opponent.game.actions.find(a=>a.kind==='endTurn');assert.ok(action);await h.service.move({code,revision:opponent.revision,actionId:action.id,requestId:'opponent-end-turn-12345678'},{uid:'u2',name:'友達'},'u2');await h.read('onlineClient.refresh()');assert.ok(h.read('onlineState.room.revision')>opponent.revision);assert.equal(h.dialog.open,true);assert.equal(h.read('onlineResignConfirmation.token'),token);await h.click('online-resign');assert.equal(h.game().winner,1);const revision=h.read('onlineState.room.revision');await h.dispatch('online-resign',{confirmation:token});assert.equal(h.read('onlineState.room.revision'),revision);h.read('onlineClient.dispose()');
});
test('online resignation ignores unscoped events and confirmation requests outside a live match',async()=>{
 const h=harness();await h.dispatch('online-resign',{confirmation:'stale'});await h.dispatch('online-confirm-resign');assert.equal(h.dialog.open,false);assert.equal(h.read('onlineResignConfirmation'),null);h.read('onlineClient?.dispose()');
});

function captureOnlineAction(h,action){
 const button=[...h.root.innerHTML.matchAll(/<button\b([^>]*)>/g)].find(m=>m[1].includes(`data-action="${action}"`)&&!/\bdisabled\b/.test(m[1]));assert.ok(button,'enabled '+action);
 const data=Object.fromEntries([...button[1].matchAll(/data-([a-z]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));assert.ok(data.context);delete data.action;return data;
}
async function actionContextFixture(kind='move'){
 if(kind==='number'){const h=await declarationHarness(6);h.input('online-number','37');return h;}
 const h=await resignationFixture();
 if(kind==='confirm'){
  await h.editGame(g=>{g.phase='attack';g.active=0;g.decision=null;g.players[0].battle=[{uid:'scope-attacker',cardId:'dm01-108',entered:0,tapped:false}];g.players[1].battle=[];});
  await h.click('online-menu');await h.click('online-all-actions');const a=h.read('onlineState.room.game.actions.find(a=>a.kind==="attack")');await h.click('online-move',{index:String(a.id),revision:String(h.read('onlineState.room.revision'))});
 }else if(kind==='mana'){
  await h.editGame(g=>{g.phase='main';g.active=0;g.decision=null;g.players[0].battle=[];g.players[0].hand=[{cardId:'dm06-085',uid:'scope-spell',tapped:false,entered:0}];g.players[0].mana=Array.from({length:5},(_,i)=>({cardId:i===0?'dm01-083':'dm01-108',uid:'scope-mana-'+i,tapped:false,entered:0}));});
  await h.click('online-card',{uid:'scope-spell'});await h.click('online-move',{index:moveIndex(h,'play'),revision:String(h.read('onlineState.room.revision'))});assert.ok(h.read('onlineState.room.game.manaPayment'));
 }else if(kind==='move'){await h.click('online-menu');await h.click('online-all-actions');}
 return h;
}
for(const [kind,action] of [['move','online-move'],['primary','online-primary'],['number','online-number-submit'],['mana','online-pay-mana'],['confirm','online-confirm-move']]){
 test('online action context '+kind+' rejects delayed events after leaving and returning to the same match',async()=>{
  const h=await actionContextFixture(kind),old=captureOnlineAction(h,action),before=h.read('onlineState.room.revision');
  await h.click('online-menu');await h.click('online-account');assert.equal(h.read('view'),'account');await h.dispatch(action,old);assert.equal(h.read('onlineState.room.revision'),before);
  await h.click('nav',{view:'online'});assert.equal(h.read('onlineState.room.revision'),before);const fresh=captureOnlineAction(h,action);assert.notEqual(fresh.context,old.context);await h.dispatch(action,old);assert.equal(h.read('onlineState.room.revision'),before);
  if(kind==='number')h.input('online-number','37');await h.click(action,fresh);assert.equal(h.read('onlineState.room.revision'),before+1);h.read('onlineClient.dispose()');
 });
 test('online action context '+kind+' requires the original token even when revision and action match',async()=>{
  const h=await actionContextFixture(kind),current=captureOnlineAction(h,action),before=h.read('onlineState.room.revision'),unscoped={...current};delete unscoped.context;
  await h.dispatch(action,unscoped);await h.dispatch(action,{...current,context:'obsolete'});assert.equal(h.read('onlineState.room.revision'),before);await h.click(action,current);assert.equal(h.read('onlineState.room.revision'),before+1);h.read('onlineClient.dispose()');
 });
}
test('online action context old room events cannot affect a new room with identical revision and action IDs',async()=>{
 let number=0;const h=harness({roomCode:()=>String(++number).padStart(16,'0')});await h.login();await h.click('online-create');await h.friend();await h.click('online-menu');await h.click('online-all-actions');const old=captureOnlineAction(h,'online-move'),oldCode=h.read('onlineState.room.code');
 await h.service.resign({code:oldCode,revision:Number(old.revision),requestId:'finish-first-room-12345678'},{uid:'u2',name:'友達'},'u2');await h.read('onlineClient.refresh()');await h.click('online-back');await h.click('online-create');await h.friend();await h.click('online-menu');await h.click('online-all-actions');const fresh=captureOnlineAction(h,'online-move');assert.notEqual(h.read('onlineState.room.code'),oldCode);assert.equal(fresh.revision,old.revision);assert.equal(fresh.index,old.index);
 const before=h.read('onlineState.room.revision');await h.dispatch('online-move',old);assert.equal(h.read('onlineState.room.revision'),before);await h.click('online-move',fresh);assert.equal(h.read('onlineState.room.revision'),before+1);h.read('onlineClient.dispose()');
});
test('online action context auth round trip invalidates old moves even for the same account and room',async()=>{
 const h=await actionContextFixture(),old=captureOnlineAction(h,'online-move'),before=h.read('onlineState.room.revision');await h.setUser(null);await h.setUser({uid:'u1',name:'自分'});await h.click('online-menu');await h.click('online-all-actions');const fresh=captureOnlineAction(h,'online-move');assert.notEqual(fresh.context,old.context);await h.dispatch('online-move',old);assert.equal(h.read('onlineState.room.revision'),before);await h.click('online-move',fresh);assert.equal(h.read('onlineState.room.revision'),before+1);h.read('onlineClient.dispose()');
});
test('online action context another account cannot reuse the previous participant action in another match',async()=>{
 let number=0;const h=harness({roomCode:()=>String(++number).padStart(16,'0')});await h.login();await h.click('online-create');await h.friend();await h.click('online-menu');await h.click('online-all-actions');const old=captureOnlineAction(h,'online-move'),code=h.read('onlineState.room.code');
 await h.service.resign({code,revision:Number(old.revision),requestId:'finish-account-room-123456'},{uid:'u2',name:'友達'},'u2');await h.read('onlineClient.refresh()');const next=await h.service.create({deck:PRESETS[0],requestId:'second-account-host-123456'},{uid:'u2',name:'友達'},'u2');await h.service.join({code:next.code,deck:PRESETS[1],requestId:'third-account-join-1234567'},{uid:'u3',name:'別の友達'},'u3');await h.setUser({uid:'u2',name:'友達'});await h.click('online-menu');await h.click('online-all-actions');const fresh=captureOnlineAction(h,'online-move');assert.equal(fresh.revision,old.revision);assert.equal(fresh.index,old.index);const before=h.read('onlineState.room.revision');await h.dispatch('online-move',old);assert.equal(h.read('onlineState.room.revision'),before);await h.click('online-move',fresh);assert.equal(h.read('onlineState.room.revision'),before+1);h.read('onlineClient.dispose()');
});
for(const action of ['online-create','online-cancel'])test('online action context '+action+' rejects stale lobby controls after navigation',async()=>{
 const h=harness();await h.login();if(action==='online-cancel')await h.click('online-create');const old=captureOnlineAction(h,action);await h.click('nav',{view:'account'});await h.dispatch(action,old);assert.equal(h.read('onlineState.room?.phase??null'),action==='online-cancel'?'waiting':null);await h.click('nav',{view:'online'});await h.dispatch(action,old);assert.equal(h.read('onlineState.room?.phase??null'),action==='online-cancel'?'waiting':null);await h.click(action);assert.equal(h.read('onlineState.room.phase'),action==='online-cancel'?'cancelled':'waiting');h.read('onlineClient.dispose()');
});
test('online action context join requires current consent from the lobby before attaching a deck',async()=>{
 const h=harness();await h.service.create({deck:PRESETS[0],requestId:'friend-lobby-context-123456'},{uid:'u2',name:'友達'},'u2');await h.login();h.input('online-code','1122334455667788');const old=captureOnlineAction(h,'online-join');await h.click('nav',{view:'account'});await h.dispatch('online-join',old);assert.equal(h.read('onlineState.room'),null);await h.click('nav',{view:'online'});await h.dispatch('online-join',old);assert.equal(h.read('onlineState.room'),null);await h.click('online-join');assert.equal(h.read('onlineState.room.phase'),'playing');assert.equal(h.read('onlineState.room.seat'),1);h.read('onlineClient.dispose()');
});
test('online move cannot reuse a prior selection at the same room revision',async()=>{
 const action='online-move';
 const h=await actionContextFixture(),old=captureOnlineAction(h,action),room=h.read('onlineState.room'),different=room.game.players[0].hand.find(c=>c.uid!==room.game.actions.find(a=>String(a.id)===old.index)?.uid);assert.ok(different);await h.click('online-card',{uid:different.uid});const fresh=captureOnlineAction(h,action);assert.equal(h.read('onlineState.room.revision'),room.revision);assert.notEqual(fresh.context,old.context);await h.dispatch(action,old);assert.equal(h.read('onlineState.room.revision'),room.revision);await h.click(action,fresh);assert.equal(h.read('onlineState.room.revision'),room.revision+1);assert.ok(h.game().players[0].mana.some(c=>c.uid===different.uid));h.read('onlineClient.dispose()');
});
test('live app sync receives a friend joining and resigning through revision notifications without manual refresh',async()=>{
 const h=harness({live:true});await h.login();await h.click('online-create');const code=h.read('onlineState.room.code');
 await h.service.join({code,deck:PRESETS[1],requestId:'live-friend-join-123456789'},{uid:'u2',name:'友達'},'u2');for(let n=0;n<4;n++)await tick();assert.equal(h.read('onlineState.room.phase'),'playing');assert.match(h.root.innerHTML,/online-board/);
 await h.service.resign({code,revision:h.read('onlineState.room.revision'),requestId:'live-friend-resign-1234567'},{uid:'u2',name:'友達'},'u2');for(let n=0;n<4;n++)await tick();assert.equal(h.read('onlineState.room.phase'),'finished');assert.match(h.root.innerHTML,/あなたの勝利/);assert.equal(h.read('saved.onlineHistory[0].result'),'勝ち');h.read('onlineClient.dispose()');
});
test('live app sync leaves the current selection and operation token intact for an unchanged notification',async()=>{
 const h=harness({live:true});await h.login();await h.click('online-create');await h.friend();await h.click('online-card',{uid:h.read('onlineState.room.game.players[0].hand[0].uid')});const selected=h.read('onlineSelected'),context=h.read('onlineActionScope.token');await h.read('onlineClient.refresh()');assert.equal(h.read('onlineSelected'),selected);assert.equal(h.read('onlineActionScope.token'),context);await h.click('online-move',{index:moveIndex(h,'charge'),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.game().actions,1);h.read('onlineClient.dispose()');
});

test('phone hand folding and zone display switching stay local and survive fresh room snapshots',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const revision=h.read('onlineState.room.revision');
 await h.click('online-hand-toggle');assert.equal(h.read('onlineHandCollapsed'),true);assert.match(h.root.innerHTML,/is-hand-collapsed/);
 await h.read('onlineClient.refresh()');assert.match(h.root.innerHTML,/is-hand-collapsed/);assert.equal(h.read('onlineState.room.revision'),revision);
 await h.click('online-zone',{player:'0',zone:'grave'});await h.click('online-zone-view',{mode:'list'});assert.equal(h.read('onlineDialog.displayMode'),'list');assert.match(h.dialog.innerHTML,/is-list/);
 await h.read('onlineClient.refresh()');assert.match(h.dialog.innerHTML,/is-list/);assert.equal(h.read('onlineState.room.revision'),revision);
 await h.click('close-dialog');await h.click('online-hand-toggle');assert.equal(h.read('onlineHandCollapsed'),false);h.read('onlineClient.dispose()');
});

test('tabletop online view switches locally without submitting any move or changing server revision',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=structuredClone(h.game()),revision=h.read('onlineState.room.revision');
 await h.click('online-menu');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'tabletop'});assert.equal(h.read('tabletopView'),true);assert.match(h.root.innerHTML,/tabletop-board/);assert.deepEqual(h.game(),before);assert.equal(h.read('onlineState.room.revision'),revision);
 await h.click('online-menu');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'normal'});assert.equal(h.read('tabletopView'),false);assert.doesNotMatch(h.root.innerHTML,/play-board tabletop-board/);assert.deepEqual(h.game(),before);assert.equal(h.read('onlineState.room.revision'),revision);
});

test('deck editor printing controls retain per-copy artwork through undo, save, JSON and shared links',async()=>{
 const h=harness();h.read(`saved.decks[0].cards[0]={id:'dm28-002',count:4};startEdit(saved.decks[0]);`);
 await h.click('edit-card-art',{id:'dm28-002'});assert.match(h.dialog.innerHTML,/全4枚/);assert.match(h.dialog.innerHTML,/data-printing-option disabled/);
 await h.dispatch('choose-art',{print:'dmbd18-se06'});assert.equal(h.read("edit.cardArt['dm28-002'][0]"),'dmbd18-se06');
 await h.click('art-copy',{index:'1'});await h.dispatch('choose-art',{print:'dmc66-026'});await h.click('close-dialog');assert.deepEqual(JSON.parse(h.read('JSON.stringify(edit.cardArt)')),{'dm28-002':['dmbd18-se06','dmc66-026']});
 await h.click('undo-deck-edit');assert.deepEqual(JSON.parse(h.read('JSON.stringify(edit.cardArt)')),{'dm28-002':['dmbd18-se06']});
 await h.click('edit-card-art',{id:'dm28-002'});await h.click('art-copy',{index:'-1'});await h.dispatch('choose-art',{print:'dmc66-026'});await h.click('close-dialog');await h.click('save-deck');
 assert.equal(h.read('saved.decks[0].cards.reduce((n,r)=>n+r.count,0)'),40);assert.equal(h.read("saved.decks[0].cards.find(r=>r.id==='dm28-002').count"),4);assert.deepEqual(JSON.parse(h.read("JSON.stringify(saved.decks[0].cardArt['dm28-002'])")),Array(4).fill('dmc66-026'));
 assert.deepEqual(JSON.parse(h.read('JSON.stringify(parseDeckText(JSON.stringify({deck:saved.decks[0]})).cardArt)')),{'dm28-002':Array(4).fill('dmc66-026')});
 const link=h.read('sharedURL(saved.decks[0])'),payload=JSON.parse(Buffer.from(decodeURIComponent(link.split('#deck=')[1]),'base64').toString());assert.deepEqual(payload.cardArt,{'dm28-002':Array(4).fill('dmc66-026')});
 h.read('startEdit(saved.decks[0])');await h.click('remove-editor-card',{id:'dm28-002'});assert.equal(h.read('edit.cardArt'),undefined);await h.click('undo-deck-edit');assert.equal(h.read("edit.cardArt['dm28-002'].length"),4);
});

test('app artwork switches a selected Psychic printing to its reverse after awakening',()=>{const h=harness(),html=h.read("art('dm36-s07',{artId:'dmc67-s01',awakened:true})");assert.match(html,/cardimage\/dmc67-s01b.jpg/);assert.ok(!html.includes('cardimage/dmc67-s01.jpg'));assert.match(html,/勝利の覚醒者ボルシャック・メビウス/);});
test('draw app menu proposal is approved by the friend and records one reasoned history receipt',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.click('online-menu');assert.match(h.dialog.innerHTML,/引き分けを提案する/);
 await h.click('online-draw-offer',{code:h.read('onlineState.room.code')});assert.equal(h.read('onlineState.room.phase'),'playing');assert.match(h.root.innerHTML,/引き分けを提案中/);
 const room=h.read('onlineState.room');await h.service.acceptDraw({code:room.code,revision:room.revision,offerId:room.drawOffer.id,requestId:'friend-accept-draw-12345'},{uid:'u2',name:'友達'},'u2');await h.click('online-refresh');
 assert.equal(h.read('onlineState.room.game.winner'),null);assert.equal(h.read('onlineState.room.game.outcome.kind'),'draw');assert.equal(h.read('saved.onlineHistory[0].result'),'引き分け');assert.match(h.read('saved.onlineHistory[0].reason'),/合意/);await h.click('online-refresh');assert.equal(h.read('saved.onlineHistory.length'),1);h.read('onlineClient.dispose()');
});
test('draw app accepts the current friend proposal and ignores a replaced proposal button',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();let room=h.read('onlineState.room');await h.service.offerDraw({code:room.code,revision:room.revision,requestId:'friend-offer-draw-12345'},{uid:'u2',name:'友達'},'u2');await h.click('online-refresh');
 const offer=h.read('onlineState.room.drawOffer.id');await h.dispatch('online-draw-accept',{offer:'stale-offer'});assert.equal(h.read('onlineState.room.phase'),'playing');
 await h.click('online-draw-accept',{offer});assert.equal(h.read('onlineState.room.phase'),'finished');assert.equal(h.read('saved.onlineHistory[0].result'),'引き分け');assert.doesNotMatch(h.root.innerHTML,/相手の勝利/);h.read('onlineClient.dispose()');
});

test('real online match menu sends a current owner update and then waits for the other account confirmation',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.players[0].battle.push({uid:'karamatsu2750',cardId:'dmex08-146',tapped:false,entered:0});s.externalConditions2750=[{sunglasses:false},{}];});try{await h.click('online-menu');await h.click('online-conditions');assert.match(h.dialog.innerHTML,/次の変更まで保持/);const revision=String(h.read('onlineState.room.revision'));await h.click('online-condition-update',{player:'0',condition:'sunglasses',revision});assert.equal(h.game().decision.task.op,'g34_ExternalStatus2750');assert.equal(h.game().decision.player,0);const a=e.getLegalActions(h.game()).find(a=>h.game().decision.choices[a.choice].value===true);await h.click('online-move',{index:String(a.id),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.game().decision.task.op,'g34_ExternalStatusReview2750');assert.equal(h.game().decision.player,1);assert.equal(h.game().externalConditions2750[0].sunglasses,false);const before=h.game().actions;await h.dispatch('online-condition-update',{player:'0',condition:'sunglasses',revision});assert.equal(h.game().actions,before);}finally{h.read('onlineClient.dispose()');}});
test('real online event menu requires the other account before granting Bachi protection',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.players[0].battle.push({uid:'bachi2753',cardId:'dmex08-181',tapped:false,entered:0});});try{await h.click('online-menu');await h.click('online-conditions');assert.ok(h.dialog.innerHTML.includes('音が鳴ったことを申告'));await h.click('online-condition-update',{player:'0',condition:'handNoise',revision:String(h.read('onlineState.room.revision'))});assert.equal(h.game().decision.task.key,'handNoise');const a=e.getLegalActions(h.game()).find(a=>h.game().decision.choices[a.choice].value===true);await h.click('online-move',{index:String(a.id),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.game().decision.player,1);assert.ok(!e.effectiveCard(h.game().players[0].battle.find(x=>x.uid==='bachi2753'),h.game()).g2752Stay);}finally{h.read('onlineClient.dispose()');}});

test('ui2775 board target selection previews without sending, then confirms once and rejects stale selection',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='attack';s.active=0;s.decision=null;s.players[0].battle=[{cardId:'dm01-108',uid:'ready',entered:0,tapped:false}];s.players[1].battle=[{cardId:'dm01-097',uid:'foe',entered:0,tapped:true}];});const before=h.game().actions,revision=String(h.read('onlineState.room.revision'));await h.click('online-card',{uid:'ready'});assert.equal(h.read('onlineActionsOpen'),false);assert.match(h.root.innerHTML,/is-target/);await h.click('online-card',{uid:'foe'});assert.equal(h.game().actions,before);assert.match(h.root.innerHTML,/攻撃内容を確認/);assert.match(h.root.innerHTML,/is-attack-destination/);assert.match(h.root.innerHTML,/攻撃先/);const index=String(h.read('onlinePending.action.id'));await h.click('online-confirm-move',{index,revision});assert.equal(h.game().actions,before+1);await h.dispatch('online-confirm-move',{context:h.read('onlineActionScope?.token'),index,revision});assert.equal(h.game().actions,before+1);h.read('onlineClient.dispose()');});
test('ui2775 online selected-card summary removes only a pending choice, preserves private cards and confirms zero cards',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.players[0].hand[0].cardId='dm01-097';s.players[0].hand[1].cardId='dm01-108';s.extTasks=[{op:'g26_Select',p:0,source:'dm26rp2-DM001',selected:[]}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));});assert.match(h.root.innerHTML,/0枚でも確定/);const hand=h.game().players[0].hand.length,uid=h.game().players[0].hand[0].uid;const pick=h.read('onlineState.room.game.actions.find(a=>a.uid==="'+uid+'").id');await h.click('online-move',{index:String(pick),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.read('onlineState.room.game.selectionProgress.count'),1);const remove=h.read('onlineState.room.game.selectionProgress.selected[0].removeAction');await h.click('online-move',{index:String(remove),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.read('onlineState.room.game.selectionProgress.count'),0);assert.equal(h.game().players[0].hand.length,hand);const finish=h.read('onlineState.room.game.selectionProgress.finishAction.id');await h.click('online-move',{index:String(finish),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.game().players[0].hand.length,hand);assert.notEqual(h.game().decision?.task?.op,'g26_Select');h.read('onlineClient.dispose()');});
test('layout2776 three layouts and guide help are local while room revision and current moves are preserved',async()=>{const h=harness();await h.login();await h.click('online-create');await h.friend();const before=structuredClone(h.game()),revision=h.read('onlineState.room.revision');for(const mode of ['guide','normal','tabletop']){await h.click('online-menu');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode});assert.equal(h.read('battleLayoutMode'),mode);assert.deepEqual(h.game(),before);assert.equal(h.read('onlineState.room.revision'),revision);if(mode==='guide'){assert.match(h.root.innerHTML,/guide-board/);await h.click('battle-guide-dismiss');assert.doesNotMatch(h.root.innerHTML,/class="guide-first-help"/);await h.click('online-menu');await h.click('battle-layout-picker');await h.click('battle-guide-help');assert.match(h.root.innerHTML,/class="guide-first-help"/);}}h.read('onlineClient.dispose()');});

test('layout2786 one-tap online cycle changes only the local view while preserving current move and revision',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.click('online-card',{uid:h.read('onlineState.room.game.players[0].hand[0].uid')});
 await h.click('online-menu');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'guide'});
 const before=structuredClone(h.game()),revision=h.read('onlineState.room.revision'),selection=h.read('onlineSelected');
 for(const mode of ['normal','tabletop','guide']){await h.click('battle-view-toggle');assert.equal(h.read('battleLayoutMode'),mode);assert.equal(h.classes.has('expanded-playing'),mode==='normal');assert.equal(h.dialog.open,false);assert.deepEqual(h.game(),before);assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.read('onlineSelected'),selection);}
 h.read('onlineClient.dispose()');
});

test('flow2844 encrypted online final target is local until confirmed and replayed stale confirmation cannot repeat it',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.players[0].mana=[];s.players[1].mana=[];const c=data.cards.find(c=>c.hyperTap===2);s.players[0].battle=[c.id,'dm01-097','dm01-108'].map((cardId,i)=>({uid:'flow-hyper-'+i,cardId,entered:0,tapped:false}));e.step(s,e.getLegalActions(s).find(a=>a.kind==='hyper'));});
 const move=async index=>h.click('online-move',{index:String(index),revision:String(h.read('onlineState.room.revision'))});await move(h.read('onlineState.room.game.actions[0].id'));assert.equal(h.game().decision.task.selected.length,1);const a=h.read('onlineState.room.game.actions.find(a=>a.uid==="flow-hyper-2"||a.targetUids?.includes("flow-hyper-2"))');assert.ok(a);const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision'));await move(a.id);assert.equal(JSON.stringify(h.game()),before);assert.match(h.root.innerHTML,/この内容で確定/);await h.click('online-cancel-move');assert.equal(JSON.stringify(h.game()),before);await move(a.id);await h.click('online-confirm-move',{index:String(a.id),revision});assert.equal(h.game().players[0].battle[0].hyperActive,true);assert.equal(h.game().players[0].battle.filter(x=>x.tapped).length,2);const after=JSON.stringify(h.game());await h.dispatch('online-confirm-move',{index:String(a.id),revision,context:'old-scope'});assert.equal(JSON.stringify(h.game()),after);h.read('onlineClient.dispose()');
});
test('flow2844 online grave card keeps its scoped method dialog open until a method starts payment',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;s.players[0].battle=[{uid:'source',cardId:'dm25rp1-006',entered:0,tapped:false}];s.players[0].grave=[{uid:'from-grave',cardId:'dm01-097'}];s.players[0].mana=['dm01-097','dm01-097','dm01-108'].map((cardId,i)=>({uid:'mana-'+i,cardId,tapped:false}));});
 const before=JSON.stringify(h.game());await h.click('online-zone',{player:'0',zone:'grave'});await h.click('online-pick-card',{uid:'from-grave',player:'0',zone:'grave'});assert.equal(h.dialog.open,true);assert.match(h.dialog.innerHTML,/クリーチャーとして召喚/);assert.match(h.dialog.innerHTML,/data-context=/);assert.equal(JSON.stringify(h.game()),before);const a=h.read('onlineState.room.game.actions.find(a=>a.kind==="play"&&a.uid==="from-grave")');await h.click('online-move',{index:String(a.id),revision:String(h.read('onlineState.room.revision'))});assert.equal(h.dialog.open,false);assert.equal(h.game().decision.type,'manaPayment');assert.ok(h.game().players[0].grave.some(x=>x.uid==='from-grave'));h.read('onlineClient.dispose()');
});

test('flow2845 encrypted friend turn keeps charge and summon in their panel and end warning needs explicit current confirmation',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='charge';s.active=0;s.decision=null;s.players[0].hand=[{uid:'turn-charge',cardId:'dm01-097'},{uid:'turn-summon',cardId:'dm01-108'}];s.players[0].mana=['dm01-097','dm01-108','dm01-075'].map((cardId,i)=>({uid:'turn-mana-'+i,cardId,tapped:false}));s.players[0].battle=[{uid:'turn-attacker',cardId:'dm01-108',entered:0,tapped:false}];});
 const move=async index=>h.click('online-move',{index:String(index),revision:String(h.read('onlineState.room.revision'))});const before=h.game().actions;await h.click('online-card',{uid:'turn-charge'});assert.match(h.root.innerHTML,/online-phase-flow/);assert.match(h.root.innerHTML,/このカードをマナに置く/);assert.equal(h.game().actions,before);await move(h.read('onlineState.room.game.actions.find(a=>a.kind==="charge"&&a.uid==="turn-charge").id'));assert.equal(h.game().phase,'main');await h.click('online-card',{uid:'turn-summon'});assert.match(h.root.innerHTML,/クリーチャーとして召喚/);await move(h.read('onlineState.room.game.actions.find(a=>a.kind==="play"&&a.uid==="turn-summon").id'));assert.equal(h.game().decision.type,'manaPayment');await h.click('online-pay-mana',{index:String(h.read('onlineState.room.game.actions.find(a=>a.kind==="cancelMana").id')),revision:String(h.read('onlineState.room.revision'))});await h.click('online-menu');await h.click('online-all-actions');await move(h.read('onlineState.room.game.actions.find(a=>a.kind==="toAttack").id'));await h.click('online-menu');await h.click('online-all-actions');assert.match(h.root.innerHTML,/攻撃できるクリーチャー：1体/);const end=h.read('onlineState.room.game.actions.find(a=>a.kind==="endTurn").id'),endBefore=h.game().actions;await move(end);assert.match(h.root.innerHTML,/1体残っています/);assert.equal(h.game().actions,endBefore);await h.click('online-cancel-move');assert.equal(h.game().actions,endBefore);await move(end);const revision=String(h.read('onlineState.room.revision'));await h.dispatch('online-confirm-move',{index:String(end),revision,context:'old'});assert.equal(h.game().actions,endBefore);await h.click('online-confirm-move',{index:String(end),revision});assert.equal(h.game().active,1);assert.equal(h.game().actions,endBefore+1);h.read('onlineClient.dispose()');
});

test('next2848 encrypted online central prompt opens choices without sending and rejects consumed and previous-revision taps',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision')),token=h.read('onlineNextActionPrompt.token');assert.match(h.root.innerHTML,/online-next-open/);await h.click('online-next-board',{token,revision});assert.equal(JSON.stringify(h.game()),before);const nextToken=h.read('onlineNextActionPrompt.token');await h.dispatch('online-next-open',{token,revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineActionsOpen'),false);await h.click('online-next-restore',{token:nextToken,revision});await h.click('online-next-open',{token:h.read('onlineNextActionPrompt.token'),revision});assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('onlineActionsOpen'),true);
 const charge=h.read('onlineState.room.game.actions.find(a=>a.kind==="charge").id');await h.click('online-move',{index:String(charge),revision});assert.equal(h.game().phase,'main');assert.equal(h.read('onlineNextActionPrompt.open'),true);const afterCharge=JSON.stringify(h.game());await h.dispatch('online-next-open',{token:nextToken,revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineActionsOpen'),false);assert.equal(JSON.stringify(h.game()),afterCharge);
 const live={token:h.read('onlineNextActionPrompt.token'),revision:String(h.read('onlineState.room.revision'))};
 if(h.game().phase==='main'&&h.read('onlineState.room.game.actions.length')===1){
  assert.match(h.root.innerHTML,/data-action="online-next-phase"/);
  await h.click('online-next-phase',{...live,index:moveIndex(h,'toAttack')});assert.equal(h.game().phase,'attack');
 }else{
  await h.click('online-next-open',live);assert.equal(JSON.stringify(h.game()),afterCharge);assert.equal(h.read('onlineActionsOpen'),true);
 }
 h.read('onlineClient.dispose()');
});

test('toggle2856 encrypted friend guidance toggle sends no move, preserves selected cards and remains off after revision updates',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();h.read('let guideWrites=[];const originalGuideStore=localStorage.setItem;localStorage.setItem=(key,value)=>key===NEXT_ACTION_VISIBILITY_KEY?guideWrites.push({key,value}):originalGuideStore(key,value)');const before=JSON.stringify(h.game()),decks=h.read('JSON.stringify(saved.decks)'),revision=String(h.read('onlineState.room.revision')),token=h.read('onlineNextActionPrompt.token');
 await toggleOperationGuide2879(h);assert.equal(h.read('nextPromptEnabled'),false);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action[" ]/);assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);
 await h.dispatch('online-next-open',{token,revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineActionsOpen'),false);
 const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});await toggleOperationGuide2879(h);assert.equal(h.read('onlineSelected'),uid);assert.equal(h.read('onlineActionsOpen'),true);assert.equal(JSON.stringify(h.game()),before);await toggleOperationGuide2879(h);
 const index=String(h.read('onlineState.room.game.actions.find(a=>a.kind==="charge").id'));await h.click('online-move',{index,revision});assert.equal(h.game().phase,'main');assert.equal(h.read('onlineActionsOpen'),false);assert.equal(h.read('nextPromptEnabled'),false);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action[" ]/);assert.equal(h.read('JSON.stringify(saved.decks)'),decks);
 assert.ok(h.read('guideWrites.some(x=>x.key===NEXT_ACTION_VISIBILITY_KEY&&x.value==="off")'));h.read('onlineClient.dispose()');
});

test('commentary2857 encrypted friend narration toggles locally from header and menu without a room write or losing pending choices',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();h.read('let commentaryWrites=[];const originalCommentaryStore=localStorage.setItem;localStorage.setItem=(key,value)=>key===CENTRAL_COMMENTARY_KEY?commentaryWrites.push({key,value}):originalCommentaryStore(key,value)');const before=JSON.stringify(h.game()),revision=h.read('onlineState.room.revision');
 assert.match(h.root.innerHTML,/class="tabletop-status-copy"[^>]*data-action="battle-commentary-toggle"/);await h.click('battle-commentary-toggle');assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.match(h.root.innerHTML,/class="tabletop-status-copy is-commentary-collapse"[^>]*aria-label="実況縮小"/);assert.equal(h.read('nextPromptEnabled'),true);await h.click('online-menu');assert.match(h.dialog.innerHTML,/aria-label="情報ガイドあり" aria-pressed="true"/);await h.click('battle-guide-set',{guide:'information',enabled:'off'});assert.equal(h.dialog.open,true);await h.click('close-dialog');assert.doesNotMatch(h.root.innerHTML,/class="battle-commentary"/);
 const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});await h.click('battle-commentary-toggle');assert.equal(h.read('onlineSelected'),uid);assert.equal(h.read('onlineActionsOpen'),false);assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('commentaryWrites.length'),3);h.read('onlineClient.dispose()');
});
test('guides2867 encrypted friend menu keeps information/operation independent, preserves the room and invalidates old prompt taps',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision')),oldToken=h.read('onlineNextActionPrompt.token');
 for(const information of ['on','off'])for(const operation of ['on','off']){
  await h.click('online-menu');await h.click('battle-guide-set',{guide:'information',enabled:information});await h.click('battle-guide-set',{guide:'operation',enabled:operation});assert.equal(h.dialog.open,true);
  assert.equal(h.read('centralCommentary'),information==='on');assert.equal(h.read('nextPromptEnabled'),operation==='on');assert.equal(/class="battle-commentary"/.test(h.root.innerHTML),information==='on');assert.equal(/class="battle-next-action[" ]/.test(h.root.innerHTML),operation==='on');
  assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);await h.click('close-dialog');
 }
 assert.match(h.root.innerHTML,/操作を開く/);await h.dispatch('online-next-open',{token:oldToken,revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineActionsOpen'),false);
 const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});await h.click('online-menu');await h.click('battle-guide-set',{guide:'information',enabled:'on'});await h.click('battle-guide-set',{guide:'operation',enabled:'on'});assert.equal(h.read('onlineSelected'),uid);assert.equal(h.read('onlineActionsOpen'),true);assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);h.read('onlineClient.dispose()');
});


test('collapse2860 friend header folding sends no move and reopening still requires an explicit current phase action',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision')),token=h.read('onlineNextActionPrompt.token');const bar=()=>h.root.innerHTML.slice(h.root.innerHTML.indexOf('<section class="tabletop-status'),h.root.innerHTML.indexOf('<div class="online-stage"'));
 assert.match(bar(),/data-next-header/);assert.match(bar(),/操作を閉じる/);assert.doesNotMatch(bar(),/data-action="online-primary"/);await h.click('online-next-board',{token,revision});assert.equal(JSON.stringify(h.game()),before);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action/);assert.match(bar(),/aria-label="操作を開く"/);assert.doesNotMatch(bar(),/data-action="online-primary"/);await h.dispatch('online-next-board',{token,revision,context:h.read('onlineActionScope.token')});assert.equal(JSON.stringify(h.game()),before);await h.click('online-next-restore',{token:h.read('onlineNextActionPrompt.token'),revision});assert.equal(h.read('onlineActionsOpen'),false);await h.click('online-next-open',{token:h.read('onlineNextActionPrompt.token'),revision});assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('onlineActionsOpen'),true);assert.match(h.root.innerHTML,/マナを置かずに進む/);h.read('onlineClient.dispose()');
});

test('overview2861 friend whole-board preview hides both central overlays without a server write and survives a display change',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.click('battle-commentary-toggle');const before=JSON.stringify(h.game()),revision=h.read('onlineState.room.revision'),token=h.read('boardOverviewState.token'),settings=h.read('[nextPromptEnabled,centralCommentary].join()');assert.equal((h.root.innerHTML.match(/data-action="battle-board-view"/g)||[]).length,1);await h.click('battle-board-view',{token});assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action|class="battle-commentary"/);assert.match(h.root.innerHTML,/中央表示に戻す/);assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(h.read('[nextPromptEnabled,centralCommentary].join()'),settings);
 await h.click('online-menu');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'tabletop'});assert.equal(h.read('boardOverviewState.active'),true);await h.dispatch('battle-board-view',{token});assert.equal(h.read('boardOverviewState.active'),true);await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});assert.match(h.root.innerHTML,/class="battle-next-action/);assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal(JSON.stringify(h.game()),before);h.read('onlineClient.dispose()');
});

test('guides2869 encrypted friend narration restores from preview and a selected card without writes',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=JSON.stringify(h.game()),revision=h.read('onlineState.room.revision');await h.click('battle-commentary-toggle');await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});assert.doesNotMatch(h.root.innerHTML,/class="commentary-collapse-label"/);await h.click('battle-commentary-toggle');assert.equal(h.read('centralCommentary'),true);assert.equal(h.read('boardOverviewState.active'),false);assert.match(h.root.innerHTML,/class="battle-commentary"/);
 const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});await h.click('battle-commentary-toggle');assert.equal(h.read('onlineSelected'),uid);assert.equal(h.read('onlineActionsOpen'),false);assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('onlineState.room.revision'),revision);h.read('onlineClient.dispose()');
});
test('guides2869 encrypted friend right-side restore opens the same guide and never sends a move',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision'));await h.click('online-next-board',{token:h.read('onlineNextActionPrompt.token'),revision});const old=h.read('onlineNextActionPrompt.token');await h.click('online-next-restore',{token:old,revision});assert.equal(h.read('onlineNextActionPrompt.open'),true);assert.equal(h.read('onlineActionsOpen'),false);await h.click('online-next-board',{token:h.read('onlineNextActionPrompt.token'),revision});await h.dispatch('online-next-restore',{token:old,revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineNextActionPrompt.open'),false);await h.click('online-next-restore',{token:h.read('onlineNextActionPrompt.token'),revision});await h.click('online-next-open',{token:h.read('onlineNextActionPrompt.token'),revision});assert.equal(h.read('onlineActionsOpen'),true);assert.match(h.root.innerHTML,/data-action="online-actions-close"[^>]*>操作を閉じる/);await h.click('online-actions-close');assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);h.read('onlineClient.dispose()');
});

test('guides2869 friend header operation opens the selected card panel without charging or using a card',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});await h.click('battle-commentary-toggle');const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision'));assert.match(h.root.innerHTML,/data-action="online-primary"[^>]*data-header-primary="true"/);await h.dispatch('online-primary',{headerPrimary:'true',revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineActionsOpen'),true);assert.equal(h.read('onlineSelected'),uid);assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);h.read('onlineClient.dispose()');
});

test('selection2870 friend card preview clears on return without changing the encrypted match or revision',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});const before=JSON.stringify(h.game()),revision=h.read('onlineState.room.revision');assert.match(h.root.innerHTML,/aria-label="選択を解除して戻る"/);await h.click('online-actions-close');assert.equal(h.read('onlineSelected'),null);assert.equal(h.read('onlinePending'),null);assert.equal(h.read('onlineActionsOpen'),false);assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('onlineState.room.revision'),revision);h.read('onlineClient.dispose()');
});
test('selection2870 friend mana payment retains its selected mana when the panel returns to the board',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;const card=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});s.players[0].hand=[card('dm06-085','spell')];s.players[0].mana=[card('dm01-083','water'),card('dm01-108','nature-a'),card('dm01-108','nature-b'),card('dm01-108','nature-c'),card('dm01-083','water-extra')];});await h.click('online-card',{uid:'spell'});await h.click('online-move',{index:String(h.read('onlineState.room.game.actions.find(a=>a.kind==="play").id')),revision:String(h.read('onlineState.room.revision'))});const move=h.read('onlineState.room.game.actions.find(a=>a.kind==="selectMana").id');await h.click('online-pay-mana',{index:String(move),revision:String(h.read('onlineState.room.revision'))});const before=JSON.stringify(h.game()),revision=h.read('onlineState.room.revision');assert.ok(h.read('onlineState.room.game.manaPayment'));assert.match(h.root.innerHTML,/aria-label="選択を保って盤面を見る"/);await h.click('online-actions-close');assert.equal(JSON.stringify(h.game()),before);assert.equal(h.read('onlineState.room.revision'),revision);assert.ok(h.read('onlineState.room.game.manaPayment'));h.read('onlineClient.dispose()');
});

test('compact2871 encrypted friend prompt disappears on fold and can restore from header without a room write',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await h.click('battle-commentary-toggle');const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision'));await h.click('online-next-board',{token:h.read('onlineNextActionPrompt.token'),revision});assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action|次の操作を開く/);assert.match(h.root.innerHTML,/battle-commentary-tools/);assert.equal((h.root.innerHTML.match(/data-action="battle-board-view"/g)||[]).length,1);await h.click('online-next-restore',{token:h.read('onlineNextActionPrompt.token'),revision});assert.match(h.root.innerHTML,/class="battle-next-action"/);assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);h.read('onlineClient.dispose()');
});

test('readable2873 friend guide-off header remains navigation-only with fixed open-close labels',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();await toggleOperationGuide2879(h);const before=JSON.stringify(h.game()),revision=String(h.read('onlineState.room.revision'));assert.match(h.root.innerHTML,/data-action="online-primary"[^>]*>操作を開く/);await h.dispatch('online-primary',{headerPrimary:'true',revision,context:h.read('onlineActionScope.token')});assert.equal(h.read('onlineActionsOpen'),true);assert.match(h.root.innerHTML,/data-action="online-actions-close"[^>]*>操作を閉じる/);await h.click('online-actions-close');assert.equal(JSON.stringify(h.game()),before);assert.equal(String(h.read('onlineState.room.revision')),revision);h.read('onlineClient.dispose()');
});

test('mana2877 encrypted friend menu keeps orientation local without room writes, changed revision or lost selection',async()=>{
 const h=harness();await h.login();await h.click('online-create');await h.friend();const uid=h.read('onlineState.room.game.players[0].hand[0].uid');await h.click('online-card',{uid});
 const before=JSON.stringify(h.game()),revision=h.read('onlineState.room.revision'),localBefore=h.writes.length;
 for(const orientation of ['inverted','upright']){await h.click('online-menu');await h.click('battle-mana-orientation',{orientation});assert.equal(h.read('manaOrientation'),orientation);assert.match(h.dialog.innerHTML,new RegExp('data-orientation="'+orientation+'" aria-pressed="true"'));assert.equal(h.read('onlineSelected'),uid);assert.equal(h.read('onlineActionsOpen'),true);assert.equal(h.read('onlineState.room.revision'),revision);assert.equal(JSON.stringify(h.game()),before);await h.click('close-dialog');}
 const writes=h.writes.slice(localBefore);assert.ok(writes.length>=2);assert.ok(writes.every(x=>x.key==='duema-mana-orientation-v1'));await h.dispatch('battle-mana-orientation',{orientation:'inverted'});assert.equal(h.read('manaOrientation'),'upright');assert.equal(h.read('onlineState.room.revision'),revision);h.read('onlineClient.dispose()');
});

async function toggleOperationGuide2879(h){
 assert.doesNotMatch(h.root.innerHTML,/data-action="battle-next-toggle"/);
 const enabled=h.read('nextPromptEnabled')?'off':'on';
 await h.click('online-menu');await h.click('battle-guide-set',{guide:'operation',enabled});await h.click('close-dialog');
 assert.doesNotMatch(h.root.innerHTML,/data-action="battle-next-toggle"/);
}

test('one rematch tap opens exactly one fresh room and keeps only public counts for review',async()=>{
 let code=0;
 const h=harness({roomCode:()=>String(++code).padStart(16,'0')});
 try{
  await h.login();await h.click('online-create');await h.friend();
  await h.click('online-menu');await h.click('online-confirm-resign');await h.click('online-resign');
  const first=h.read('onlineState.room.code');
  const board=JSON.parse(h.read('JSON.stringify(saved.onlineHistory[0].board)'));
  assert.equal(board.length,2);
  assert(board.every(row=>row.length===4&&row.every(n=>Number.isSafeInteger(n)&&n>=0)));
  assert.match(h.root.innerHTML,/終了時の盤面を振り返る/);
  await h.click('online-rematch');
  assert.equal(code,2);
  assert.equal(h.read('onlineState.room.seat'),0);
  assert.equal(h.read('onlineState.room.phase'),'waiting');
  assert.notEqual(h.read('onlineState.room.code'),first);
  assert.deepEqual(h.copied,['https://duema-deck-lab.netlify.app/?view=online&room='+h.read('onlineState.room.code')]);
 }finally{h.read('onlineClient.dispose()')}
});

test('arena: real app waits during a CPU game, enters only on tap, sends stamps and rematches',async()=>{
 const {arena,call,game}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();
 await h.click('online-random');
 assert.equal(h.read('arena.state.data.waiting.style'),'any');
 assert.doesNotMatch(h.root.innerHTML,/online-create|online-random|arena-tab|arena-host/);
 assert.match(h.root.innerHTML,/CPU戦で待つ/);
 await h.click('arena-cpu');
 assert.equal(h.read('view'),'manual');
 const cpu=h.read('battle.manualGame');
 const code=(await call(2,'random',{style:'beginner',deck:arenaDeck})).lobby.current;
 await h.read("arena.update('status',{},true)");
 assert.equal(h.read('view'),'manual');
 assert.equal(h.read('arena.state.data.current'),code);
 assert.match(h.read('arenaBanner(arena.state.data)'),/対戦相手が決まりました/);
 await h.dispatch('arena-enter');
 assert.equal(h.read('onlineState.room.code'),code);
 assert.equal(h.read('battle.manualGame'),cpu);
 await h.click('online-menu');
 await h.click('arena-stamp',{arg:'1'});
 const opponent=await game(2,code);
 assert.equal(opponent.arena.stamp.index,1);
 await game(2,code,'resign',{revision:opponent.revision});
 await h.read('onlineClient.refresh()');
 assert.equal(h.read('onlineState.room.phase'),'finished');
 await h.click('arena-rematch',{arg:code});
 assert.equal(h.read('arena.state.data.waiting.mode'),'rematch');
 await h.click('arena-cancel',{arg:h.read('arena.state.data.waiting.key')});
 assert.match(h.root.innerHTML,/online-random/);
 await h.click('arena-open');
 await h.click('arena-result');
 assert.equal(h.read('onlineState.room.code'),code);
 await h.click('online-back');
 assert.match(h.root.innerHTML,/online-create/);
});
test('arena: deck sharing requires confirmation and login changes clear the lobby',async()=>{
 const {arena,lobby}=arenaFixture(),h=harness({arena});
 await h.login();await h.click('arena-open');
 await h.click('arena-tab',{arg:'cpu'});
 await h.click('arena-publish');
 assert.equal((await lobby(2,'cpu')).decks.length,0);
 await h.click('arena-confirm-publish',{arg:'mine'});
 assert.equal((await lobby(2,'cpu')).decks.length,1);
 await h.click('arena-unpublish');
 assert.equal((await lobby(2,'cpu')).decks.length,0);
 assert.doesNotMatch(h.root.innerHTML,/ランクマッチ|募集する/);
 await h.click('arena-tab',{arg:'friends'});
 assert.match(h.root.innerHTML,/フレンド申請/);
 await h.setUser(null);
 assert.equal(h.read('arena.state.data'),null);
});

test('arena history sends a friend request for an earlier match and the idle action needs confirmation',async()=>{
 const {arena,call,game,advance,lobby}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();
 await h.click('online-random');
 const code=(await call(2,'random',{style:'any',deck:arenaDeck})).lobby.current;
 await h.click('arena-status');await h.click('arena-enter');
 const first=await game(2,code);
 if(first.game.actor===first.seat){
  advance(181000);
  await h.read('onlineClient.refresh()');
  await h.click('online-menu');await h.click('arena-idle');
  assert.match(h.dialog.innerHTML,/未決着/);
  await h.click('arena-idle-confirm',{arg:code+':'+first.revision});
 }else{
  await game(2,code,'resign',{revision:first.revision});
  await h.read('onlineClient.refresh()');
 }
 assert.equal(h.read('onlineState.room.phase'),'finished');
 await h.click('online-back');await h.click('arena-open');
 assert.match(h.root.innerHTML,/arena-history-request/);
 await h.click('arena-history-request',{arg:code});
 assert.equal((await lobby(2,'friends')).incoming.length,1);
 h.read('onlineClient.dispose()');
});

test('one press pairs with an already waiting opponent and keeps stale actions out',async()=>{
 const {arena,call}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await call(2,'random',{style:'any',deck:arenaDeck});
 await h.login();
 const stale=captureOnlineAction(h,'online-random');
 await h.click('online-random');
 assert.equal(h.read('onlineState.room.phase'),'playing');
 assert.equal(h.read('onlineState.room.arena.mode'),'random');
 await h.dispatch('online-random',stale);
 assert.equal(h.read('arena.state.open'),false);
 h.read('onlineClient.dispose()');
});
test('lobby reads waiters once per entry and keeps counts inside the random button',async()=>{
 const {arena,call,usage}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();
 const count=()=>h.root.innerHTML.match(/data-action="online-random"[^>]*>([^]*?)<\/button>/)?.[1];
 assert.match(count(),/待ち 0人/);
 assert.doesNotMatch(h.root.innerHTML,/online-resume/);
 assert.equal(usage.requests,1);
 await call(2,'random',{style:'any',deck:arenaDeck});
 await h.read('onlineClient.refresh()');
 assert.equal(usage.requests,2);
 await h.click('nav',{view:'duel'});
 await h.click('nav',{view:'online'});
 assert.match(count(),/待ち 1人/);
 assert.equal(usage.requests,3);
 assert.equal(h.read('arena.state.data.waiting'),null);
 assert.equal(h.read('onlineState.room'),null);
 await h.click('online-create');
 await h.click('nav',{view:'duel'});
 await h.click('nav',{view:'online'});
 assert.equal(usage.requests,3);
 await h.click('online-cancel');
 assert.match(count(),/待ち 1人/);
 h.read('onlineClient.dispose()');
});
test('unavailable queue does not show a false zero or block a private invitation',async()=>{
 const h=harness({origin:'https://duema-deck-lab.com'});
 await h.login();
 assert.match(h.root.innerHTML,/待ち人数を取得できませんでした/);
 assert.doesNotMatch(h.root.innerHTML,/待ち 0人/);
 await h.click('online-create');
 assert.equal(h.read('onlineState.room.phase'),'waiting');
 h.read('onlineClient.dispose()');
});
test('returning to a matched lobby offers the existing game without joining another queue',async()=>{
 const {arena,call}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();await h.click('online-random');
 const code=(await call(2,'random',{style:'any',deck:arenaDeck})).lobby.current;
 h.read('arena.entered();arena=null;onlineClient.setActive(true);renderOnline()');
 await h.click('nav',{view:'duel'});
 await h.click('nav',{view:'online'});
 assert.match(h.root.innerHTML,/data-action="arena-enter"/);
 await h.click('arena-enter');
 assert.equal(h.read('onlineState.room.code'),code);
 h.read('onlineClient.dispose()');
});
test('resume recovers a random queue after reload and cancellation restores both options',async()=>{
 const {arena,call}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();
 await h.click('online-random');
 h.read('arena.entered();arena=null;onlineClient.setActive(true);renderOnline()');
 await h.click('nav',{view:'duel'});
 await h.click('nav',{view:'online'});
 assert.match(h.root.innerHTML,/対戦相手を探しています/);
 await h.click('arena-cancel',{arg:h.read('arena.state.data.waiting.key')});
 assert.match(h.root.innerHTML,/友達と対戦/);
 assert.match(h.root.innerHTML,/ランダム対戦/);
 await h.click('online-create');
 assert.equal(h.read('onlineState.room.phase'),'waiting');
 h.read('onlineClient.dispose()');
});

test('sole end turn submits once directly on the current online prompt',async()=>{
 const h=harness();
 try{
  await h.login();await h.click('online-create');await h.friend();
  await h.editGame(s=>{s.phase='attack';s.active=0;s.decision=null;s.players[0].battle=[]});
  const end={index:moveIndex(h,'endTurn'),token:h.read('onlineNextActionPrompt.token'),context:h.read('onlineActionScope.token'),revision:String(h.read('onlineState.room.revision'))};
  assert.match(h.root.innerHTML,/data-action="online-next-end"[^>]*>ターンを終了する</);
  const before=h.game().actions;
  await h.dispatch('online-next-end',{...end,revision:'-1'});
  await h.dispatch('online-next-end',{...end,context:'stale'});
  assert.equal(h.game().actions,before);
  await h.click('online-next-end',end);
  assert.equal(h.game().active,1);
  assert.equal(h.game().actions,before+1);
  await h.dispatch('online-next-end',end);
  assert.equal(h.game().actions,before+1);
 }finally{h.read('onlineClient.dispose()')}
});

test('quick128 online physical hand moves verify room, revision and index and preserve payment',async()=>{
 const h=harness();
 try{
  await h.login();await h.click('online-create');await h.friend();
  const attrs=kind=>({index:String(h.read('onlineState.room.game.actions').find(a=>a.kind===kind).id),token:h.read('onlineNextActionPrompt.token'),context:h.read('onlineActionScope.token'),revision:String(h.read('onlineState.room.revision'))});
  const first={...attrs('charge'),uid:h.read('onlineState.room.game.actions.find(a=>a.kind==="charge").uid')};
  await h.dispatch('online-quick-hand',{...first,revision:'-1'});
  await h.dispatch('online-quick-hand',{...first,uid:'absent'});
  assert.equal(h.game().phase,'charge');
  await h.click('online-quick-hand',first);assert.equal(h.game().phase,'main');
  const before=h.game().actions;await h.dispatch('online-quick-hand',first);assert.equal(h.game().actions,before);
  await h.editGame(s=>{s.phase='main';s.active=0;s.decision=null;const c=(cardId,uid)=>({cardId,uid,tapped:false,entered:0});s.players[0].hand=[c('dm06-085','spell')];s.players[0].mana=[0,1,2,3,4].map(i=>c('dm01-083','water-'+i))});
  await h.click('online-quick-hand',{...attrs('play'),uid:'spell'});
  assert.equal(h.game().decision.type,'manaPayment');
  assert.doesNotMatch(h.root.innerHTML,/data-action="online-quick-hand"/);
 }finally{h.read('onlineClient.dispose()')}
});
test('quick128 online sole target only previews, and cancel sends no move',async()=>{
 const h=harness();
 try{
  await h.login();await h.click('online-create');await h.friend();
  await h.editGame(s=>{
   s.phase='attack';s.active=0;s.decision=null;
   s.players[0].battle=[{cardId:'dm01-108',uid:'only',entered:0,tapped:false}];
   s.players[1].battle=[];s.players[1].shields=[];
  });
  const before=h.game().actions;
  await h.click('online-card',{uid:'only'});
  assert.equal(h.read('onlinePending?.action.uid'),'only');
  assert.match(h.root.innerHTML,/攻撃内容を確認/);
  await h.click('online-cancel-move');
  assert.equal(h.game().actions,before);assert.equal(h.read('onlinePending'),null);
 }finally{h.read('onlineClient.dispose()')}
});
test('quick130 online defense pass verifies the revision and acts once',async()=>{
 const h=harness();
 try{
  await h.login();await h.click('online-create');await h.friend();
  await h.editGame(s=>{
   s.phase='attack';s.active=1;s.decision=null;
   s.players[1].battle=[{cardId:'dm01-097',uid:'foe',entered:0,tapped:false}];
   s.players[0].battle=[];s.players[0].shields=[];
   e.step(s,e.getLegalActions(s).find(x=>x.kind==='attack'&&x.target==='player'));
  });
  assert.match(h.root.innerHTML,/online-next-pass/);
  const before=h.game().actions;
  const attrs={index:moveIndex(h,'noBlock'),token:h.read('onlineNextActionPrompt.token'),context:h.read('onlineActionScope.token'),revision:String(h.read('onlineState.room.revision'))};
  await h.dispatch('online-next-pass',{...attrs,revision:'-1'});assert.equal(h.game().actions,before);
  await h.click('online-next-pass',attrs);assert.equal(h.game().winner,1);
  await h.dispatch('online-next-pass',attrs);assert.equal(h.game().actions,before+1);
 }finally{h.read('onlineClient.dispose()');}
});

test('friend visibility, online records and next opponent are reachable without a third lobby mode',async()=>{
 const {arena,call,game}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();
 await h.click('arena-open');
 assert.match(h.root.innerHTML,/接続状況の公開設定/);
 await h.click('arena-presence',{arg:'off'});
 assert.equal(h.read('arena.state.data.me.presence'),false);
 await h.click('arena-close');
 await call(2,'random',{style:'any',deck:arenaDeck});
 await h.click('online-random');
 const code=h.read('onlineState.room.code');
 const first=await game(2,code);
 await game(2,code,'resign',{revision:first.revision});
 await h.read('onlineClient.refresh()');
 assert.match(h.root.innerHTML,/次の相手を探す/);
 assert.equal(h.read('saved.onlineHistory[0].mode'),'random');
 assert.equal(h.read('typeof saved.onlineHistory[0].first'),'boolean');
 await h.click('arena-next',{arg:code});
 assert.match(h.root.innerHTML,/待ち時間/);
 await h.click('arena-cancel',{arg:h.read('arena.state.data.waiting.key')});
 assert.doesNotMatch(h.root.innerHTML,/最高連勝|ランク戦|オンライン戦績/);
 await h.click('nav',{view:'records'});
 assert.match(h.root.innerHTML,/オンライン戦績/);
 assert.match(h.root.innerHTML,/最高 1連勝/);
 h.read('onlineClient.dispose()');
});

test('queue protects the submitted build and leaves an editor draft intact on arrival',async()=>{
 const {arena,call}=arenaFixture(),h=harness({arena,origin:'https://duema-deck-lab.com'});
 await h.login();
 try{
  await h.click('online-random');
  await h.click('arena-wait-decks');
  assert.equal(h.read('view'),'decks');
  h.read("startEdit(saved.decks[0]);edit.name='編集中の名前'");
  const code=(await call(2,'random',{style:'any',deck:arenaDeck})).lobby.current;
  await h.read("arena.update('status',{},true)");
  assert.equal(h.read('view'),'editor');
  assert.equal(h.read('edit.name'),'編集中の名前');
  await h.dispatch('arena-enter');
  assert.equal(h.read('onlineState.room.code'),code);
  assert.equal(h.writes.findLast(x=>x.key==='duema.editorDraft.v1').value.deck.name,'編集中の名前');
 }finally{h.read('onlineClient.dispose()');}
});

test('lobby shortcut accepts a current friend ticket and never joins with a replaced deck',async()=>{
 const {arena,call,lobby,match,game}=arenaFixture(),code=await match();
 await game(1,code,'resign',{revision:(await game(1,code)).revision});
 await call(1,'request',{code});
 const peer=(await lobby(2,'friends')).incoming[0].id;
 await call(2,'accept',{peer});
 await call(2,'invite',{peer,deck:arenaDeck});
 const h=harness({arena:(request,who)=>arena(request,who.uid==='u1'?arenaPlayer(1):who),origin:'https://duema-deck-lab.com'});
 try{
  await h.login();
  await h.read('checkOnlineLobby()');
  h.read('renderOnline()');
  const arg=h.read('arena.state.data.invitations[0].key'),id=h.read('onlineDeck().id');
  assert.match(h.root.innerHTML,/arena-quick-join/);
  const context=h.read('onlineActionScope.token');
  await h.dispatch('arena-quick-join',{arg,id,context:'expired'});
  await h.dispatch('arena-quick-join',{arg,id:'stale',context});
  assert.equal((await lobby(1)).invitations.length,1);
  await h.click('arena-quick-join',{arg,id,context});
  assert.equal(h.read('onlineState.room.phase'),'playing');
  assert.equal(h.read('onlineState.room.code'),(await lobby(2)).current);
 }finally{h.read('onlineClient.dispose()')}
});
