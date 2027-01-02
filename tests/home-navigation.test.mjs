import {deckAdvice,swapDeck} from '../dist/deck-advice.js';
import {offlineDecks} from '../dist/offline-decks.js';
import {adviceHTML,comparisonHTML} from '../dist/deck-advice-ui.js';
import {replayControls} from './replay-controls-fixture.mjs';
import {createPlaymatController,createPlaymatStore} from '../dist/playmat.js';
import * as championLibrary from '../dist/champions.js';
import * as starterLibrary from '../dist/starter25.js';
import * as appFeatures from './app-features-fixture.mjs';
import * as characterRoster from '../dist/character-roster.js';
import * as extraCharacters from '../dist/character-challenge.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile,access} from 'node:fs/promises';
import {e,PRESETS,data,details,snapshot} from './strongest-cpu-fixture.mjs';
import * as progress from '../dist/opponent-progress.js';
import * as tournament from '../dist/local-tournament.js';
import * as info from '../dist/card-info.js';
import * as manual from '../dist/manual-ui.js';
import * as environment from '../dist/environment.js';
import * as updates from '../dist/app-updates.js';
import * as deckHistory from '../dist/deck-history.js';
import * as insights from '../dist/battle-insights.js';
import * as playback from '../dist/ai-playback.js';
import * as accountUI from '../dist/account-ui.js';
import {createCatalogue} from '../dist/catalogue.js';
import {createCardArt} from '../dist/card-art.js';
import {prepareDeckCopy} from '../dist/deck-copy.js';
const appHTML=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const intro=appHTML.match(/<section class="home-intro"[^>]*>.*?<\/section>/s)?.[0];
test('the CPU builder uses the initialized battle engine when entering a match',async()=>{
 const imports=JSON.parse(appHTML.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
 const source=await readFile(new URL('../dist/strongest-cpu.js',import.meta.url),'utf8');
 const specifier=source.match(/from ['"](\.\/engine\.js(?:\?v=[\d.]+)?)['"]/)[1];
 assert.equal(imports[specifier]||specifier,imports['./engine.js']);
});
const championData=JSON.parse(await readFile(new URL('../dist/champion-decks.json',import.meta.url),'utf8'));
const app=(await readFile(new URL('../dist/app.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'').replace(/\bboot\(\);\s*$/,'').replaceAll('import.meta.url',JSON.stringify(new URL('../dist/app.js',import.meta.url).href));
function harness({empty=false,navigate=false}={}){
 const root={innerHTML:''},dialog={open:false,innerHTML:'',addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}},toast={textContent:'',classList:{add(){},remove(){}}},listeners={},writes=[],errors=[],fields={};
 const ctx=vm.createContext({offlineDecks,deckAdvice,swapDeck,adviceHTML,comparisonHTML,createPlaymatController,createPlaymatStore,...championLibrary,...starterLibrary,...appFeatures,...characterRoster,...extraCharacters,...e,...tournament,...progress,...info,...manual,...environment,...updates,...accountUI,...playback,...insights,...deckHistory,battleCard:e.card,PRESETS,createCatalogue,createCardArt,prepareDeckCopy,fixtureRegistry:createCatalogue(snapshot,data.cards,details),fixtureData:data,fetch:async url=>{assert.match(url,/champion-decks\.json/);return {ok:true,json:async()=>structuredClone(championData)};},empty,structuredClone,crypto:globalThis.crypto,Date,Intl,URL,TextEncoder,TextDecoder,console:{error:e=>errors.push(e)},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},localStorage:{getItem:()=>null,setItem:(_k,v)=>writes.push(JSON.parse(v))},document:{documentElement:{setAttribute(){},style:{setProperty(){}}},querySelector:s=>s==='.home-intro'?{outerHTML:intro}:s==='#app'?root:s==='#dialog'?dialog:s==='#toast'?toast:fields[s]||null,querySelectorAll:()=>[],body:{classList:{toggle(){}}},addEventListener:(name,fn)=>listeners[name]=fn},window:{addEventListener(){},scrollTo(){}},location:{origin:'https://atsushisora.github.io',pathname:'/',hash:''},history:{replaceState(){}}});
 if(navigate){
  const states=[null],events={};let i=0;
  root.querySelectorAll=()=>[];
  ctx.window.addEventListener=(event,fn)=>events[event]=fn;
  ctx.window.scrollTo=(_x,y)=>ctx.window.scrollY=y;
  ctx.window.requestAnimationFrame=fn=>fn();
  ctx.window.history=ctx.history={get state(){return states[i]},replaceState(s){states[i]=s},
   pushState(s){states.splice(++i,Infinity,s)},back(){this.go(-1)},go(n){if(i+n>=0&&i+n<states.length){i+=n;events.popstate({state:states[i]});}}};
 }
 vm.runInContext(app,ctx);const read=s=>vm.runInContext(s,ctx);read("registry=fixtureRegistry;cards=registry.cards;battleCards=fixtureData.cards;metadata=fixtureData;environmentDecks=resolveEnvironmentDecks(registry);saved={decks:empty?[]:[{...structuredClone(PRESETS[0]),id:'own',name:'自分の40枚'}],friends:[],history:[],selected:'own'};initAccount=async()=>{};initOnline=async()=>{};scheduleAI=()=>{};render()");
 return {read,root,dialog,fields,writes,errors,async change(id,value){await listeners.change({target:{id,value,checked:!!value,matches:()=>false}});assert.deepEqual(errors,[]);},async click(action,extra={}){const html=dialog.open?dialog.innerHTML:root.innerHTML;assert.ok([...html.matchAll(/<button\b([^>]*)>/g)].some(([,a])=>a.includes(`data-action="${action}"`)&&Object.entries(extra).every(([k,v])=>a.includes(`data-${k}="${v}"`))&&!/\bdisabled\b/.test(a)),`available ${action} ${JSON.stringify(extra)}`);await listeners.click({target:{closest:()=>({dataset:{action,...extra},closest:()=>null})}});assert.deepEqual(errors,[]);}};
}
test('startup introduction survives the handoff to the rendered home only',async()=>{
 const h=harness();
 assert.ok(intro);
 assert.ok(h.root.innerHTML.includes(intro));
 assert.ok(!h.root.innerHTML.includes('class="boot"'));
 await h.click('nav',{view:'duel'});
 assert.ok(!h.root.innerHTML.includes(intro));
});
test('fresh entry is the four-action home with no persistent bottom navigation or sidebar and no saved-data changes',()=>{const h=harness();assert.equal(h.read('view'),'home');for(const target of ['duel','decks','records','account'])assert.match(h.root.innerHTML,new RegExp('data-view="'+target+'"'));assert.ok(!h.root.innerHTML.includes('class="bottom-nav"'));assert.ok(!h.root.innerHTML.includes('class="sidebar"'));assert.equal(h.writes.length,0);assert.match(h.root.innerHTML,/メニューを開く/);});
test('no participation prompt in home, records or account',()=>{
 const h=harness();
 for(const screen of ['home','records','account']){
  h.read(`view='${screen}';render()`);
  assert.doesNotMatch(h.root.innerHTML,/activity-info|activity-toggle|集計に参加|利用状況の集計/);
 }
});
test('home help follows the live counts and reports include only card information and the app version',async()=>{
 const h=harness();
 for(const base of ['https://duema-deck-lab.com','']){
   if(!base)h.read("location.origin='https://duema-deck-lab.com';renderHome()");
   const html=h.root.innerHTML;
   const counts=html.indexOf('class="dashboard-foot"'), install=html.indexOf('class="home-install"');
   assert(counts>=0 && counts<install && install<html.indexOf('class="home-help"'));
   for(const path of ['about','terms','privacy','faq','contact'])assert(html.includes('href="'+base+'/'+path+'/"'));
   assert(html.includes('href="'+base+'/contact/#card-report?version='+updates.APP_VERSION+'"'));
   const link=h.read(`cardReportLink({id:'dm01-100',name:'火 & 光',log:'PRIVATE'},'dm24sd1-012')`);
   assert(link.includes('card='+encodeURIComponent('火 & 光')+'&amp;number=dm24sd1-012'));
   assert(!link.includes('PRIVATE'));
 }
 await h.click('nav',{view:'duel'});
 assert.doesNotMatch(h.root.innerHTML,/home-help|card-report-link/);
 h.read("location.origin='https://duema-deck-lab.netlify.app';renderHome()");
 assert.doesNotMatch(h.root.innerHTML,/home-help|card-report-link/);
});
test('the guide uses the same tab on the custom domain when safe and stays out of play',async()=>{
 const h=harness();
 assert.match(h.root.innerHTML,/class="home-supplies-link" href="https:\/\/duema-deck-lab\.com\/guide\/"/);
 h.read("location.origin='https://duema-deck-lab.com';renderHome()");
 assert.match(h.root.innerHTML,/class="home-supplies-link" href="\/guide\/" aria-label=/);
 await h.click('nav',{view:'duel'});
 assert.doesNotMatch(h.root.innerHTML,/home-supplies-link/);
 for(const host of ['duema-deck-lab.netlify.app','duema-deck-lab.com.example.org']){
   h.read("location.origin='https://"+host+"';renderHome()");
   assert.doesNotMatch(h.root.innerHTML,/home-supplies-link/);
 }
});
test('every battle mode including tournament and new-set decks has bundled creature art',async()=>{
 const h=harness();
 await h.click('nav',{view:'duel'});
 const grid=h.root.innerHTML.match(/<section class="duel-mode-grid"[^>]*>([\s\S]*?)<\/section>/)[1];
 const modes=grid.match(/<button\b[\s\S]*?<\/button>/g);
 assert.ok(modes.some(mode=>mode.includes('data-view="offline"')));
 const offline=h.read('PAGE_CREATURES.offline');
 assert.equal(offline.id,'dm26rp4-011');
 assert.ok(h.read("Object.entries(PAGE_CREATURES).every(([key,art])=>key==='offline'||art.id!==PAGE_CREATURES.offline.id)"));
 for(const mode of modes){
   const image=mode.match(/<image href="(assets\/(?:page-creatures|card-previews)\/[\w-]+\.jpg)"/);
   assert.ok(image,mode.match(/<strong>(.*?)<\/strong>/)?.[1]);
   if(mode.includes('data-view="offline"'))assert.equal(image[1],'assets/card-previews/'+offline.id+'.jpg');
   await access(new URL('../dist/'+image[1],import.meta.url));
 }
});
test('battle menu combines distinct environment lists, filters by event and keeps lab decks separate',async()=>{
 const h=harness();
 await h.click('nav',{view:'duel'});
 assert.match(h.root.innerHTML,/data-view="online"[^>]*>[\s\S]*?<strong>オンライン対戦<\/strong>/);
 assert.match(h.root.innerHTML,/大会・新弾デッキ/);
 await h.click('nav',{view:'offline'});
 assert.equal(h.read('navigationTitle()'),'大会・新弾デッキ');
 const ids=()=>[...h.root.innerHTML.matchAll(/data-action="offline-play" data-id="([^"]+)"/g)].map(m=>m[1]);
 const expected=[...offlineDecks.filter(o=>o.source).map(o=>o.id),...environment.ENVIRONMENT_LISTS.map(o=>o.id)];
 assert.deepEqual(ids(),expected);
 assert.equal(h.read('new Set(offlineOpponents().map(deckSignature)).size'),expected.length);
 assert.doesNotMatch(h.root.innerHTML,/data-action="offline-play"[^>]*disabled/);
 assert.match(h.root.innerHTML,/すべての大会（62件）/);
 await h.change('offline-event','DMGP2026-2nd');
 assert.equal(ids().length,13);
 await h.click('offline-tab',{id:'new'});
 assert.deepEqual(ids(),offlineDecks.filter(o=>!o.source).map(o=>o.id));
 assert.doesNotMatch(h.root.innerHTML,/id="offline-event"/);
 await h.click('offline-tab',{id:'environment'});
 assert.equal(ids().length,13);
 await h.change('offline-event','');
 const o=h.read('environmentDecks.find(o=>o.historicalId)');
 await h.click('offline-list',{id:o.id});
 assert.ok(h.dialog.innerHTML.includes(o.tournament.source));
 assert.equal([...h.dialog.innerHTML.matchAll(/<strong>(\d+)枚<\/strong>/g)].reduce((n,m)=>n+Number(m[1]),0),40);
 h.read('closeDialog();renderManual=()=>{}');
 await h.click('offline-play',{id:o.id});
 assert.equal(h.read('battle.offline'),true);
 assert.equal(h.read('battle.decks[1].historicalId'),o.historicalId);
 assert.equal(h.read('battle.decks[0].id'),'own');
 assert.equal(h.read('saved.decks.length'),1);
});
test('all offline CPU opponents can start a match without replacing my deck',async()=>{
 const h=harness();
 h.read('renderManual=()=>{}');
 for(const category of ['environment','new']){
  h.read(`offlineCategory='${category}'`);
  for(const opponent of h.read('offlineOpponents()')){
   h.read(`view='offline';battle=null;offlineAction('offline-play','${opponent.id}')`);
   assert.equal(h.read('view'),'manual');
   assert.equal(h.read('battle.decks[1].id'),opponent.id);
   assert.equal(h.read('battle.decks[0].id'),'own');
  }
 }
 assert.equal(h.read('saved.decks.length'),1);
});
test('home opens the battle modes and choosing manual or simulation retains deck choices while removing repeated mode controls',async()=>{const h=harness();await h.click('nav',{view:'duel'});assert.match(h.root.innerHTML,/CPUと対戦/);const modes=[...h.root.innerHTML.matchAll(/<button[^>]*class="route-card ([^"]*)"[^>]*data-(?:view|mode)="([^"]*)"/g)];assert.equal(modes.at(-1)[2],'beginner');assert.match(modes.at(-1)[1],/route-primary/);assert.match(h.root.innerHTML,/チュートリアル/);assert.ok(!h.root.innerHTML.includes('初心者練習'));assert.match(h.root.innerHTML,/tournament-open/);assert.match(h.root.innerHTML,/data-view="challenge"/);assert.match(h.root.innerHTML,/data-view="online"/);const before=h.read('JSON.stringify(saved)');await h.click('prepare-match',{mode:'manual'});assert.equal(h.read('view'),'battle');assert.equal(h.read('mode'),'manual');assert.ok(!h.root.innerHTML.includes('match-mode-switch'));assert.ok(!h.root.innerHTML.includes('tournament-entry'));assert.ok(!h.root.innerHTML.includes('online-lobby'));assert.match(h.root.innerHTML,/<details[^>]*match-options/);assert.ok(!/<details[^>]*match-options[^>]*\bopen/.test(h.root.innerHTML));await h.click('nav',{view:'duel'});await h.click('prepare-match',{mode:'auto'});assert.equal(h.read('mode'),'auto');assert.match(h.root.innerHTML,/id="match-count"/);assert.equal(h.read('JSON.stringify(saved)'),before);});
test('header menu reaches each major destination, closes on navigation and gives each child a meaningful parent',async()=>{const h=harness();for(const view of ['decks','duel','records','account','home']){await h.click('app-menu');assert.ok(h.dialog.open);await h.click('nav',{view});assert.equal(h.read('view'),view);assert.equal(h.dialog.open,false);assert.ok(!h.root.innerHTML.includes('bottom-nav'));}h.read("view='battle';render()");assert.equal(h.read('navigationParent()'),'duel');h.read("view='history';render()");assert.equal(h.read('navigationParent()'),'records');h.read("view='editor';editorReturnView='deck'");assert.equal(h.read('navigationParent()'),'deck');});
test('empty users can choose a deck source and still reach all-CPU tournaments through the battle hub',async()=>{const h=harness({empty:true});await h.click('nav',{view:'duel'});assert.match(h.root.innerHTML,/tournament-open/);await h.click('prepare-match',{mode:'manual'});assert.match(h.root.innerHTML,/使うデッキを選ぶ/);assert.ok(/data-action="start-match"[^>]*disabled/.test(h.root.innerHTML));await h.click('select-my-deck');assert.match(h.dialog.innerHTML,/choose-environment/);assert.match(h.dialog.innerHTML,/choose-starter25/);});
test('opponent selection first offers categories then saved decks, preserving marks, selection and the original forty-card deck',async()=>{const h=harness();h.read("saved.friends=[{...structuredClone(PRESETS[1]),id:'friend',name:'相手ドラゴン'}];view='battle';render()");await h.click('choose-opponent');for(const action of ['random-opponent','opponent-saved','choose-environment','choose-champions','choose-starter25'])assert.match(h.dialog.innerHTML,new RegExp('data-action="'+action+'"'));assert.ok(!h.dialog.innerHTML.includes('data-action="pick-opponent"'));const before=h.read('JSON.stringify(saved.decks)');await h.click('opponent-saved');assert.match(h.dialog.innerHTML,/id="opponent-search"/);await h.click('pick-opponent',{id:'friend'});assert.equal(h.read('selectedOpponent().id'),'friend');assert.equal(h.dialog.open,false);assert.equal(h.read('JSON.stringify(saved.decks)'),before);assert.ok(!/data-action="start-match"[^>]*disabled/.test(h.root.innerHTML));});
test('home resume links refer only to actual unfinished matches and tournaments; visiting home preserves decisions and receipts',()=>{const h=harness();h.read("battle={state:createGame([saved.decks[0],saved.decks[0]],{seed:4}),decks:structuredClone([saved.decks[0],saved.decks[0]]),manualGame:'ongoing'};saved.localTournament=createLocalTournament({id:'cup',deck:saved.decks[0],opponents:environmentDecks,size:4,seed:9});const before=JSON.stringify(battle);renderHome()");assert.match(h.root.innerHTML,/中断した対戦を再開/);assert.match(h.root.innerHTML,/トーナメントの続きから/);assert.equal(h.read('JSON.stringify(battle)===before'),true);h.read('battle.state.winner=0;saved.localTournament.champion="done";renderHome()');assert.ok(!h.root.innerHTML.includes('中断した対戦を再開'));assert.ok(!h.root.innerHTML.includes('トーナメントの続きから'));});
test('records aggregate normal and legacy character manual totals once and keep CPU simulation summaries separate',async()=>{const h=harness();h.read("saved.manualResults={normal:{wins:2,losses:1},'character:shobu':{wins:1,losses:1}};saved.heroProgress={shobu:{wins:4,losses:3}};saved.history=[{stats:{total:100}}]");await h.click('nav',{view:'records'});assert.equal(h.read('manualRecordTotals().wins'),6);assert.equal(h.read('manualRecordTotals().losses'),4);assert.match(h.root.innerHTML,/10戦/);assert.match(h.root.innerHTML,/保存中 100戦/);assert.match(h.root.innerHTML,/data-view="analysis"/);assert.match(h.root.innerHTML,/data-view="history"/);});
test('opening navigation while editing does not discard a draft, and cancelling navigation leaves it intact',async()=>{const h=harness();await h.click('nav',{view:'decks'});await h.click('new-deck');h.read("edit.name='編集中の40枚';const before=JSON.stringify(edit)");await h.click('app-menu');await h.click('nav',{view:'home'});assert.equal(h.read('view'),'editor');assert.match(h.dialog.innerHTML,/編集を終了しますか/);await h.click('close-dialog');assert.equal(h.read('JSON.stringify(edit)===before'),true);});
test('app-update backups accept all new landing views without changing saved data or a paused match',()=>{for(const view of ['home','duel','records']){let encoded;const storage={setItem:(_k,v)=>encoded=v,getItem:()=>encoded};updates.saveUpdateResume(storage,{view,engineVersion:e.ENGINE_VERSION});assert.equal(updates.readUpdateResume(storage).view,view);}});
test('changing detailed settings preserves the open panel and the chosen first player and practice preference',async()=>{const h=harness();await h.click('nav',{view:'duel'});await h.click('prepare-match',{mode:'manual'});h.fields['.match-options']={open:true};await h.change('match-first','second');assert.equal(h.read('first'),'second');assert.equal(h.read('matchOptionsOpen'),true);assert.match(h.root.innerHTML,/<details[^>]*match-options[^>]* open>/);await h.change('practice-mode',false);assert.equal(h.read('practice'),false);await h.click('nav',{view:'duel'});await h.click('prepare-match',{mode:'auto'});assert.equal(h.read('matchOptionsOpen'),false);});


test('CPU observation has two selectable decks, no bulk/practice fields, and never records personal wins',async()=>{
 const h=harness();h.read("saved.decks.push({...structuredClone(PRESETS[1]),id:'own2',name:'CPU用の40枚'});saved.friends=[{...structuredClone(PRESETS[0]),id:'cpu2',name:'CPU 2の40枚'}]");
 await h.click('nav',{view:'duel'});await h.click('prepare-match',{mode:'spectate'});assert.equal(h.read('mode'),'spectate');assert.match(h.root.innerHTML,/CPU 1のデッキ/);assert.match(h.root.innerHTML,/CPU 2のデッキ/);assert.ok(!h.root.innerHTML.includes('id="match-count"'));assert.ok(!h.root.innerHTML.includes('id="practice-mode"'));
 await h.click('select-my-deck');await h.click('pick-my-deck',{id:'own2'});await h.click('choose-opponent');await h.click('opponent-saved');await h.click('pick-opponent',{id:'cpu2'});
 h.read("renderManual=()=>{};first='first'");await h.click('start-match');assert.equal(h.read('battle.spectator'),true);assert.equal(h.read('battle.practice'),false);assert.equal(h.read('battle.decks[0].id'),'own2');assert.equal(h.read('battle.decks[1].id'),'cpu2');
 const before=h.read('JSON.stringify(saved)');h.read('const beforeState=JSON.stringify(battle.state);humanAction(0)');assert.equal(h.read('JSON.stringify(battle.state)===beforeState'),true);
 h.read('battle.state.winner=0;recordManualOutcome()');assert.equal(h.read('JSON.stringify(saved)'),before);h.read('retryManualBattle(battle.decks[0])');assert.equal(h.read('battle.spectator'),true);assert.equal(h.read('battle.state.winner'),null);assert.equal(h.read('battle.practice'),false);
});
test('switching from observation to a manual match restores human play and practice preferences',async()=>{
 const h=harness();h.read("saved.friends=[{...structuredClone(PRESETS[1]),id:'cpu',name:'CPU'}];selectedOpp='cpu';mode='spectate';view='battle';render();renderManual=()=>{};first='first'");await h.click('start-match');assert.equal(h.read('battle.spectator'),true);h.read("view='duel';render()");await h.click('prepare-match',{mode:'manual'});await h.click('start-match');assert.equal(h.read('battle.spectator'),false);assert.equal(h.read('battle.practice'),true);
});

test('spectator card status stays read only and replay identifies both CPUs',()=>{
 const h=harness();h.read("renderManual=()=>{};first='first';beginManualBattle(PRESETS[0],PRESETS[1],{spectator:true});scheduleAI=()=>{};manualUI.spectator=true;const piece=battle.state.players[0].hand.shift();battle.state.players[0].battle.push(piece);const stateBeforeInspect=JSON.stringify(battle.state);showManualStatus(0,piece.uid)");
 assert.ok(!h.dialog.innerHTML.includes('data-action="battle-step"'));assert.ok(!h.dialog.innerHTML.includes('data-action="manual-creature"'));assert.equal(h.read('JSON.stringify(battle.state)===stateBeforeInspect'),true);
 const {fields,range,summary,seek}=replayControls();
 Object.assign(h.fields,fields);
 h.read("battle.state.log=[0,1].map(player=>({type:'attack',turn:1,text:'攻撃',player}));replayData={spectator:true,state:battle.state,title:'CPUの観戦記録'};replayIndex=0;renderReplay()");
 assert.equal(range.value,'0');
 assert.match(summary.textContent,/^CPU 1：/);
 seek(1);
 assert.match(summary.textContent,/^CPU 2：/);
 assert.equal(fields['#replay-list'].children[1]['aria-current'],'step');
 assert.equal(fields['#replay-list'].children[0]['aria-current'],undefined);
 assert.match(h.root.innerHTML,/CPU [12]/);assert.ok(!/自分：|相手：| · 自分<| · 相手</.test(h.root.innerHTML));
});


test('saving a changed deck archives the previous list, previews differences and restoring preserves the newer list',async()=>{
 const h=harness();h.read("view='deck';deckViewId='own';render();const oldCards=JSON.stringify(saved.decks[0].cards);startEdit(saved.decks[0]);edit.name='新しい構成';edit.cards=structuredClone(PRESETS[1].cards)");await h.click('save-deck');assert.equal(h.read('saved.decks[0].name'),'新しい構成');assert.equal(h.read("deckRevisions(saved,'mine','own').length"),1);
 const revision=h.read("deckRevisions(saved,'mine','own')[0].id");await h.click('deck-history',{role:'mine',id:'own'});assert.match(h.dialog.innerHTML,/以前の構成/);await h.click('deck-revision-preview',{revision});assert.match(h.dialog.innerHTML,/いまの構成との差/);await h.click('deck-revision-apply',{revision});assert.equal(h.read('saved.decks[0].name'),'自分の40枚');assert.equal(h.read('JSON.stringify(saved.decks[0].cards)===oldCards'),true);assert.equal(h.read("deckRevisions(saved,'mine','own')[0].deck.name"),'新しい構成');assert.equal(h.writes.at(-1).decks[0].name,'自分の40枚');
});
test('deck save failure keeps the original deck, its revisions and the unsaved editor intact',async()=>{
 const h=harness();h.read("startEdit(saved.decks[0]);edit.name='保存前';const originalSaved=JSON.stringify(saved);localStorage.setItem=()=>{throw Error('quota')}");await h.click('save-deck');assert.equal(h.read('JSON.stringify(saved)===originalSaved'),true);assert.equal(h.read('edit.name'),'保存前');assert.equal(h.read('view'),'editor');assert.equal(h.read('storageOK'),false);
});
test('opening a saved revision from the editor changes only the draft until the user saves',async()=>{
 const h=harness();h.read("startEdit(saved.decks[0]);edit.name='変更後';edit.cards=structuredClone(PRESETS[1].cards);saveDeck();startEdit(saved.decks[0]);const savedBeforePreview=JSON.stringify(saved);edit.name='未保存の編集'");const revision=h.read("deckRevisions(saved,'mine','own')[0].id");await h.click('deck-history',{role:'mine',id:'own'});await h.click('deck-revision-preview',{revision});assert.match(h.dialog.innerHTML,/この構成で編集/);await h.click('deck-revision-apply',{revision});assert.equal(h.read('JSON.stringify(saved)===savedBeforePreview'),true);assert.equal(h.read('edit.name'),'自分の40枚');assert.equal(h.read('editHistory.length'),1);assert.equal(h.read('view'),'editor');
});

test('editor draft survives leaving and resuming without replacing the registered deck and clears only after save',async()=>{
 const h=harness();h.read("const draftStore={};localStorage.getItem=k=>draftStore[k]||null;localStorage.setItem=(k,v)=>draftStore[k]=v;localStorage.removeItem=k=>delete draftStore[k];const initialDeck=JSON.stringify(saved.decks[0]);startEdit(saved.decks[0]);edit.name='再開する下書き';edit.cards=structuredClone(PRESETS[1].cards);render()");
 await h.click('app-menu');await h.click('nav',{view:'home'});await h.click('leave-edit-draft',{view:'home'});assert.equal(h.read('JSON.stringify(saved.decks[0])===initialDeck'),true);assert.equal(h.read('edit'),null);assert.match(h.root.innerHTML,/編集中のデッキを再開/);
 await h.click('resume-editor-draft');assert.equal(h.read('edit.name'),'再開する下書き');assert.equal(h.read('view'),'editor');await h.click('save-deck');assert.equal(h.read('saved.decks[0].name'),'再開する下書き');assert.equal(h.read('localStorage.getItem(EDITOR_DRAFT_KEY)'),null);
});
test('failed draft write keeps editing open and choosing a different deck does not silently overwrite the existing draft',async()=>{
 const h=harness();h.read("const draftStore={};localStorage.getItem=k=>draftStore[k]||null;localStorage.setItem=(k,v)=>draftStore[k]=v;localStorage.removeItem=k=>delete draftStore[k];startEdit(saved.decks[0]);edit.name='保護する下書き';render();edit=null;view='decks';render();startEdit(null)");assert.match(h.dialog.innerHTML,/保管中の下書き/);assert.equal(h.read('readEditorDraft(localStorage,registry).deck.name'),'保護する下書き');await h.click('resume-editor-draft');
 h.read("edit.name='保存失敗';localStorage.setItem=()=>{throw Error('quota')};draftBaseline=''");await h.click('app-menu');await h.click('nav',{view:'home'});await h.click('leave-edit-draft',{view:'home'});assert.equal(h.read('view'),'editor');assert.equal(h.read('edit.name'),'保存失敗');assert.equal(h.read('readEditorDraft(localStorage,registry).deck.name'),'保護する下書き');
});
test('deck lists reflect verified account copies and new edits while ignoring device-only history',()=>{
 const h=harness();h.read("accountState={user:{uid:'one'},loaded:true,cloud:{snapshot:{decks:structuredClone(saved.decks),friends:[]}}};view='decks';render()");assert.match(h.root.innerHTML,/アカウントにも保存済み/);h.read("saved.deckRevisions={'mine:own':[]};render()");assert.match(h.root.innerHTML,/アカウントにも保存済み/);h.read("saved.decks[0].name='変更した';render()");assert.match(h.root.innerHTML,/アカウントには未保存の変更あり/);h.read("accountState={user:{uid:'two'},loaded:false};render()");assert.match(h.root.innerHTML,/確認できていません/);
});

test('tag editing is saved with the deck and filtering tags does not change the deck list',async()=>{
 const h=harness();h.read("saved.decks.push({...structuredClone(PRESETS[1]),id:'other',name:'別デッキ',tags:['完成']});startEdit(saved.decks[0]);edit.tags=normalizeDeckTags('調整中、友達用');edit.name='タグ付き';saveDeck();view='decks';render()");assert.match(h.root.innerHTML,/deck-tags/);const before=h.read('JSON.stringify(saved.decks)');await h.click('filter-deck-tag',{tag:'完成'});assert.ok(!h.root.innerHTML.includes('data-action="view-deck" data-id="own"'));assert.match(h.root.innerHTML,/別デッキ/);assert.equal(h.read('JSON.stringify(saved.decks)'),before);
});
test('last match shortcut restores preparation without executing or replacing an unfinished game',async()=>{
 const h=harness();h.read("saved.friends=[{...structuredClone(PRESETS[1]),id:'friend',name:'前回の相手'}];selectedOpp='friend';mode='manual';first='second';practice=false;rememberMatchSetup(saved.decks[0],saved.friends[0]);battle={state:createGame([saved.decks[0],saved.friends[0]],{seed:4}),decks:structuredClone([saved.decks[0],saved.friends[0]])};const gameBefore=JSON.stringify(battle);view='home';render()");await h.click('last-match');assert.match(h.dialog.innerHTML,/前回の相手/);assert.match(h.dialog.innerHTML,/中断中/);await h.click('prepare-last-match');assert.equal(h.read('view'),'battle');assert.equal(h.read('first'),'second');assert.equal(h.read('practice'),false);assert.equal(h.read('selectedOpponent().name'),'前回の相手');assert.equal(h.read('JSON.stringify(battle)===gameBefore'),true);
});
test('release notes remain available after acknowledgment without repeatedly showing a home banner',async()=>{
 const h=harness();assert.match(h.root.innerHTML,/更新内容を見る/);await h.click('release-notes');assert.ok(h.dialog.innerHTML.includes(appFeatures.RELEASE_NOTES.title));await h.click('release-notes-seen');assert.equal(h.read('saved.seenRelease===APP_VERSION'),true);assert.ok(!h.root.innerHTML.includes('更新内容を見る'));await h.click('app-menu');await h.click('release-notes');assert.match(h.dialog.innerHTML,/今回の更新内容/);
});

test('strongest CPU mode builds against selected contents, reuses only matching caches and automatically rebuilds changed cards',async()=>{
 const h=harness();await h.click('nav',{view:'duel'});assert.match(h.root.innerHTML,/最強CPU戦/);await h.click('nav',{view:'strongest'});assert.match(h.root.innerHTML,/自分のデッキを選択/);assert.match(h.root.innerHTML,/data-action="strongest-start"[^>]*>対戦<\/button>/);assert.doesNotMatch(h.root.innerHTML,/CPUが有利な特別モード|strongest-flow|対策方針|CPUの40枚を見る|対策デッキを再構築/);const oldKey=h.read('saved.strongestCPUBuilds[0].key');h.read("saved.decks[0].name='名前だけ変更';render()");assert.equal(h.read('saved.strongestCPUBuilds[0].key'),oldKey);h.read('saved.decks[0].cards=structuredClone(PRESETS[1].cards);render()');await Promise.resolve();await Promise.resolve();assert.notEqual(h.read('saved.strongestCPUBuilds[0].key'),oldKey);assert.equal(h.read('saved.strongestCPUBuilds.length'),2);
});
test('strongest CPU games keep ordinary results and unlocks intact and record the special result only once',async()=>{
 const h=harness();await h.click('nav',{view:'duel'});await h.click('nav',{view:'strongest'});h.read("renderManual=()=>{};const ordinaryBefore=JSON.stringify([saved.manualResults,saved.heroProgress,saved.defeatedDecks,saved.characterUnlocks])");await h.click('strongest-start');assert.equal(h.read('!!battle.strongestCPU'),true);assert.equal(h.read('battle.practice'),false);assert.equal(h.read('battle.state.strongestCPU.orderAdjusted'),true);h.read('battle.state.winner=0;recordManualOutcome();recordManualOutcome()');assert.equal(h.read('saved.strongestCPUResults[battle.strongestCPU.key].wins'),1);assert.equal(h.read('JSON.stringify([saved.manualResults,saved.heroProgress,saved.defeatedDecks,saved.characterUnlocks])===ordinaryBefore'),true);
});

for(const [label,id] of [
 ['environment','env-gp2026-grimoire'],
 ['champion','champion-dmgp2026b-0-original'],
 ['starter','starter25-01']
])test(`strongest CPU selects a saved ${label} deck without preset source choices and starts the counterbattle`,async()=>{
 const h=harness();h.read('starterDecks=resolveStarter25Decks(registry);const originalDeck=JSON.stringify(saved.decks[0])');
 const expression=label==='environment'?`environmentDecks.find(d=>d.id==='${id}')`:label==='starter'?`starterDecks.find(d=>d.id==='${id}')`:`resolveChampions(${JSON.stringify(championData)},registry).records.find(r=>r.id==='${id}').deck`;
 h.read(`saveCopiedDeck(${expression},'mine');const importedId=saved.selected;saved.selected='own';view='duel';render()`);await h.click('nav',{view:'strongest'});const oldKey=h.read('strongestDeckKey(myDeck())');
 await h.click('select-my-deck');assert.doesNotMatch(h.dialog.innerHTML,/data-action="choose-(?:environment|champions|starter25)"/);await h.click('pick-my-deck',{id:h.read('importedId')});
 assert.equal(h.read('view'),'strongest');assert.equal(h.dialog.open,false);assert.equal(h.read('myDeck().templateId||myDeck().historicalId'),id);assert.notEqual(h.read('strongestDeckKey(myDeck())'),oldKey);assert.equal(h.read('!!strongestBuildFor(myDeck())'),true);assert.equal(h.read('JSON.stringify(saved.decks[0])===originalDeck'),true);assert.doesNotMatch(h.root.innerHTML,/data-action="start-match"/);
 const selected=h.read('saved.selected'),length=h.read('saved.decks.length');
 await h.click('select-my-deck');await h.click('pick-my-deck',{id:selected});assert.equal(h.read('view'),'strongest');assert.equal(h.read('saved.selected'),selected);assert.equal(h.read('saved.decks.length'),length);
 h.read('renderManual=()=>{}');await h.click('strongest-start');assert.equal(h.read('!!battle.strongestCPU'),true);assert.equal(h.read('battle.state.strongestCPU.orderAdjusted'),true);assert.equal(h.read('battle.decks[0].id'),selected);assert.equal(h.read('battle.practice'),false);
});

test('a CPU defeat is learned once, rebuilds on the result screen and rematches with the improved persisted forty',async()=>{
 const h=harness();await h.click('nav',{view:'duel'});await h.click('nav',{view:'strongest'});h.read('renderManual=()=>{};const normalBefore=JSON.stringify([saved.manualResults,saved.heroProgress,saved.defeatedDecks]);const initialCPU=JSON.stringify(strongestBuildFor(myDeck()).deck.cards)');await h.click('strongest-start');
 h.read("battle.state.winner=0;battle.state.metrics[0].played[myDeck().cards[0].id]=3;battle.state.metrics[0].turns=3;recordManualOutcome();recordManualOutcome()");await Promise.resolve();await Promise.resolve();
 assert.equal(h.read('strongestLearningFor(myDeck()).revision'),1);assert.equal(h.read('strongestLearningFor(myDeck()).losses'),1);assert.equal(h.read('strongestBuildFor(myDeck()).learningRevision'),1);assert.notEqual(h.read('JSON.stringify(strongestBuildFor(myDeck()).deck.cards)'),h.read('initialCPU'));assert.equal(h.read('saved.strongestCPUResults[strongestDeckKey(myDeck())].wins'),1);assert.equal(h.read('JSON.stringify([saved.manualResults,saved.heroProgress,saved.defeatedDecks])===normalBefore'),true);
 h.read('rematchStrongestBattle()');assert.equal(h.read('battle.strongestCPU.learningRevision'),1);assert.equal(h.read('battle.state.strongestCPU.orderAdjusted'),true);assert.equal(h.read('battle.state.winner'),null);
 h.read('battle.state.winner=1;recordManualOutcome()');assert.equal(h.read('strongestLearningFor(myDeck()).revision'),1);
 h.read("battle=null;strongestJob=null;view='strongest';render()");assert.equal(h.read('strongestBuildFor(myDeck()).learningRevision'),1);assert.match(h.root.innerHTML,/data-action="strongest-start"/);assert.ok(h.writes.some(saved=>Object.values(saved.strongestCPULearning||{}).some(x=>x.revision===1)));
 h.read('saved.decks[0].cards=structuredClone(PRESETS[1].cards);render()');await Promise.resolve();await Promise.resolve();assert.equal(h.read('strongestLearningFor(myDeck()).revision'),0);assert.equal(h.read('strongestBuildFor(myDeck()).learningRevision'),0);
});
test('leaving a pending improvement cancels the job, keeps its feedback and rebuilds when returning instead of using a stale deck',async()=>{
 const h=harness();await h.click('nav',{view:'duel'});await h.click('nav',{view:'strongest'});h.read('renderManual=()=>{}');await h.click('strongest-start');h.read("battle.state.winner=0;recordManualOutcome();view='home';render()");await Promise.resolve();assert.equal(h.read('strongestJob.status'),'cancelled');assert.equal(h.read('strongestBuildFor(myDeck())'),null);assert.equal(h.read('strongestLearningFor(myDeck()).revision'),1);
 await h.click('nav',{view:'duel'});await h.click('nav',{view:'strongest'});assert.equal(h.read('strongestBuildFor(myDeck()).learningRevision'),1);
});

test('an unfinished or failed improvement cannot rematch with the old cache and stale worker replies cannot overwrite a retry',async()=>{
 const h=harness();await h.click('nav',{view:'duel'});await h.click('nav',{view:'strongest'});h.read('renderManual=()=>{}');await h.click('strongest-start');h.read("let workerHandle;globalThis.Worker=class{constructor(){workerHandle=this;}postMessage(){}terminate(){this.stopped=true;}};battle.state.winner=0;recordManualOutcome()");await Promise.resolve();
 assert.equal(h.read('strongestPreparing(battle.decks[0])'),true);assert.equal(h.read('strongestBuildFor(battle.decks[0])'),null);h.read('rematchStrongestBattle()');assert.equal(h.read('battle.state.winner'),0);
 h.read('const firstHandle=workerHandle;workerHandle.onerror()');assert.equal(h.read('strongestJob.status'),'error');h.read('rematchStrongestBattle()');assert.equal(h.read('view'),'strongest');assert.match(h.root.innerHTML,/読み込めませんでした/);assert.doesNotMatch(h.root.innerHTML,/data-action="strongest-start"/);
 await h.click('strongest-build');assert.equal(h.read('strongestJob.status'),'building');h.read("firstHandle.onmessage({data:{type:'done',build:battle.strongestCPU}})");assert.equal(h.read('strongestJob.status'),'building');assert.equal(h.read('strongestBuildFor(myDeck())'),null);
 h.read("const improved=buildStrongestCPU(strongestJob.target,PRESETS,battleCards,{learning:strongestJob.learning,previousBuild:strongestJob.previousBuild});workerHandle.onmessage({data:{type:'done',build:improved}})");assert.equal(h.read('strongestBuildFor(myDeck()).learningRevision'),1);assert.match(h.root.innerHTML,/data-action="strongest-start"/);
});


test('deleting the previous match persists only that removal and keeps decks, records, tournaments and unfinished games',async()=>{
 const h=harness();h.read("saved.friends=[{...structuredClone(PRESETS[1]),id:'friend',name:'前回の相手'}];saved.history=[{id:'record',results:[]}];rememberMatchSetup(saved.decks[0],saved.friends[0]);battle={state:createGame([saved.decks[0],saved.friends[0]],{seed:4}),decks:structuredClone([saved.decks[0],saved.friends[0]])};saved.localTournament=createLocalTournament({id:'cup',deck:saved.decks[0],opponents:environmentDecks,size:4,seed:9});const retainedSaved=structuredClone(saved);delete retainedSaved.lastMatch;const gameBefore=JSON.stringify(battle);view='home';render()");
 assert.match(h.root.innerHTML,/aria-label="前回の対戦条件を削除"/);
 assert.match(h.root.innerHTML,/<\/button><button class="last-match-delete"/);
 await h.click('delete-last-match');
 assert.equal(h.dialog.open,false);assert.equal(h.read('view'),'home');
 assert.equal(h.read('JSON.stringify(saved)===JSON.stringify(retainedSaved)'),true);
 assert.equal(h.read('JSON.stringify(battle)===gameBefore'),true);
 assert.deepEqual(h.writes.at(-1),JSON.parse(h.read('JSON.stringify(retainedSaved)')));
 assert.doesNotMatch(h.root.innerHTML,/data-action="(?:last-match|delete-last-match)"/);
 assert.match(h.root.innerHTML,/中断した対戦を再開/);assert.match(h.root.innerHTML,/トーナメントの続きから/);
 h.read(`saved=JSON.parse(${JSON.stringify(JSON.stringify(h.writes.at(-1)))});render()`);
 assert.doesNotMatch(h.root.innerHTML,/data-action="(?:last-match|delete-last-match)"/);
 h.read('rememberMatchSetup(saved.decks[0],saved.friends[0]);render()');
 await h.click('last-match');assert.match(h.dialog.innerHTML,/前回の相手/);
});
for(const n of[1,4])test('Plan2672 actual editor renders '+(40+5*n)+'-card requirement, enables final addition and saves existing deck ID',async()=>{
 const h=harness(),required=40+5*n;
 h.read(`startEdit(saved.decks[0]);edit.format='advance';edit.name='計画デッキ';edit.cards=[{id:'dmr16s-040',count:${required-1}}];edit.extraCards=[{id:'dmex18-019',count:${n}}];render()`);
 assert.match(h.root.innerHTML,new RegExp('/ '+required+' 枚'));assert.match(h.root.innerHTML,/あと1枚/);
 await h.click('quantity',{id:'dmr16s-040',delta:'1'});assert.equal(h.read('edit.cards[0].count'),required);assert.match(h.root.innerHTML,/登録OK/);
 await h.click('save-deck');assert.equal(h.read('saved.decks[0].id'),'own');assert.equal(h.read('saved.decks[0].cards[0].count'),required);assert.equal(h.read('saved.decks[0].extraCards[0].id'),'dmex18-019');assert.equal(h.read('saved.decks[0].extraCards[0].count'),n);assert.equal(h.writes.at(-1).decks[0].cards[0].count,required);
});

test('card sorting orders the complete catalogue before paging and preserves filters and the draft',async()=>{
 const h=harness();await h.click('nav',{view:'decks'});await h.click('new-deck');
 h.read("cards=fixtureData.cards.slice(0,23).map((c,i)=>({...c,name:'ア'+(23-i),supported:true,faces:[{name:'ア'+(23-i),typeText:'クリーチャー',civilizations:['自然'],cost:2,costText:'2'}]}));query='ア';civ='自然';costFilter='2';typeFilter='creature';render();const draftBeforeSort=JSON.stringify(edit);const savedBeforeSort=JSON.stringify(saved)");
 const shown=()=>[...h.root.innerHTML.matchAll(/class="card-art-button" data-action="card-detail" data-id="([^"]+)"/g)].map(m=>m[1]);
 for(const label of ['名前：昇順','名前：降順','ナンバー：昇順','ナンバー：降順'])assert.ok(h.root.innerHTML.includes(label));
 await h.change('catalogue-sort','name-asc');
 const expected=h.read('cards.map(c=>c.id).reverse()');assert.deepEqual(shown(),Array.from(expected).slice(0,18));
 await h.click('page',{delta:'1'});assert.deepEqual(shown(),Array.from(expected).slice(18));
 await h.change('catalogue-sort','name-desc');assert.equal(h.read('page'),0);assert.deepEqual(shown(),Array.from(expected).reverse().slice(0,18));
 assert.equal(h.read("query==='ア'&&civ==='自然'&&costFilter==='2'&&typeFilter==='creature'"),true);assert.equal(h.read('JSON.stringify(edit)===draftBeforeSort&&JSON.stringify(saved)===savedBeforeSort'),true);
 await h.change('catalogue-sort','invalid');assert.equal(h.read('catalogueSort'),'name-desc');
});

test('name and number orders are available in deck contents without rewriting card rows or their artwork',async()=>{
 const h=harness();await h.click('nav',{view:'decks'});await h.click('new-deck');h.read("edit=structuredClone(saved.decks[0]);edit.cardArt={[edit.cards[0].id]:[edit.cards[0].id]};editTab='deck';render();const deckBeforeSort=JSON.stringify(edit)");
 const shown=()=>[...h.root.innerHTML.matchAll(/class="deck-content-card" data-card-id="([^"]+)"/g)].map(m=>m[1]);
 await h.change('deck-sort','number-asc');const ascending=shown();assert.equal(h.read('deckSort'),'number-asc');
 await h.change('deck-sort','number-desc');assert.deepEqual(shown(),ascending.toReversed());
 await h.change('deck-sort','name-asc');const names=shown();await h.change('deck-sort','name-desc');assert.deepEqual(shown(),names.toReversed());
 assert.equal(h.read('JSON.stringify(edit)===deckBeforeSort'),true);assert.match(h.root.innerHTML,/登録版の収録番号/);
 await h.change('deck-sort','cost');assert.equal(h.read('deckSort'),'cost');await h.change('deck-sort','count');assert.equal(h.read('deckSort'),'count');
});

test('manual totals retain draws and unfinished games without double counting character sessions',async()=>{
 const h=harness();
 h.read("saved.manualResults={normal:{wins:1,losses:1,draws:2,unresolved:1},'character:shobu':{wins:1,draws:3}};saved.heroProgress={shobu:{wins:2,losses:0}}");
 await h.click('nav',{view:'records'});
 assert.match(h.root.innerHTML,/全10戦 · 引き分け 5戦 · 未決着 1戦/);
 assert.match(h.root.innerHTML,/勝率 75%（勝敗のついた4戦）/);
 h.read("saved.manualResults={normal:{draws:1}};saved.heroProgress={};renderRecords()");
 assert.match(h.root.innerHTML,/勝率 —/);
});

function autoSimulation(opponents=1){
 const h=harness();
 h.read(`saved.friends=Array.from({length:${opponents}},(_,i)=>({...structuredClone(PRESETS[1]),id:'cpu'+i,name:'CPU'+i}));selectedOpp='cpu0';mode='auto';view='battle';
 globalThis.Worker=class{postMessage(data){this.data=data} terminate(){}};
 render()`);
 return h;
}
function simulationOptions(h){
 const select=h.root.innerHTML.match(/<select [^>]*id="match-count"[^>]*>(.*?)<\/select>/)[1];
 return [...select.matchAll(/<option value="(\d+)"/g)].map(m=>Number(m[1]));
}
test('automatic simulation defaults to ten, offers short runs and launches the selected count',async()=>{
 const h=autoSimulation();
 assert.deepEqual(simulationOptions(h),[1,2,5,10,20,50]);
 assert.match(h.root.innerHTML,/value="10" selected>10回/);
 assert.match(h.root.innerHTML,/10回シミュレーション/);
 await h.change('match-count','1');
 assert.match(h.root.innerHTML,/value="1" selected>1回/);
 await h.click('start-match');
 assert.equal(h.read('worker.data.count'),1);
 assert.equal(h.read('running.total'),1);
 assert.equal(h.read('saved.lastMatch.count'),1);
});
test('all opponents show the full workload and no oversized selection survives a change',async()=>{
 const h=autoSimulation(3);
 await h.change('match-count','50');
 await h.change('all-opponents',true);
 assert.deepEqual(simulationOptions(h),[1,2,5,10]);
 assert.match(h.root.innerHTML,/合計30回シミュレーション/);
 await h.click('start-match');
 assert.equal(h.read('worker.data.count'),10);
 assert.equal(h.read('running.total'),30);
});
test('restoring an old long simulation previews and launches a short run without rewriting its saved settings',async()=>{
 const h=autoSimulation();
 h.read("rememberMatchSetup(saved.decks[0],saved.friends[0]);saved.lastMatch.count=3000;view='home';render()");
 await h.click('last-match');
 assert.match(h.dialog.innerHTML,/10戦/);
 await h.click('prepare-last-match');
 assert.equal(h.read('saved.lastMatch.count'),3000);
 assert.match(h.root.innerHTML,/10回シミュレーション/);
 await h.click('start-match');
 assert.equal(h.read('worker.data.count'),10);
});
test('short historical comparisons retain their seed and count, oversized ones become editable fresh runs',async()=>{
 for(const n of [20,100,500,1000,3000]){
  const h=autoSimulation();
  h.read(`saved.history=[{id:'prior',version:ENGINE_VERSION,aiVersion:AI_VERSION,rules:RULE_VERSION,count:${n},first:'second',seed:18,results:[{opponent:saved.friends[0]}]}];comparisonId='prior';render()`);
  assert.equal(/id="match-count" disabled/.test(h.root.innerHTML),n===20);
  if(n>50){
   assert.match(h.root.innerHTML,/前回との勝率比較は行いません/);
   await h.change('match-count','5');
  }
  await h.click('start-match');
  assert.equal(h.read('worker.data.count'),n===20?20:5);
  assert.equal(h.read('worker.data.seed'),18);
  assert.equal(h.read('worker.data.first'),'second');
  assert.equal(h.read('running.baseline'),n===20?'prior':null);
  assert.equal(h.read('saved.history[0].count'),n);
 }
});

function durableSimulation(){
 const h=autoSimulation();
 h.read(`const memory=new Map();
 localStorage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)??null,removeItem:k=>memory.delete(k)};
 function completeOne(){
  const game={...simulationSlot(running,running.completed),winner:0,version:ENGINE_VERSION,aiVersion:AI_VERSION,actions:30,turns:5,metrics:[{earlyPlayed:{}},{}]};
  worker.onmessage({data:{type:'progress',current:'CPU0',completed:running.completed+1,total:running.total,stats:{wins:running.completed+1,losses:0,rate:1},game}});
 }
 function completeBatch(){
  const games=running.games;
  worker.onmessage({data:{type:'done',results:[{opponent:running.opponents[0],games,stats:aggregate(games)}]}});
 }`);
 return h;
}
test('automatic simulation restores the original decks and completed games after a fresh load, without interrupting an editor',async()=>{
 const h=durableSimulation();
 await h.change('match-count','2');
 await h.click('start-match');
 h.read("completeOne()");
 const snapshot=h.read('memory.get(SIMULATION_KEY)');
 assert.equal(JSON.parse(snapshot).games.length,1);
 const next=durableSimulation();
 next.read(`memory.set(SIMULATION_KEY,${JSON.stringify(snapshot)});saved.decks[0].name='編集中のデッキ';saved.friends=[];restoreSimulation();view='home';render()`);
 assert.equal(next.read('running.paused'),true);
 assert.match(next.root.innerHTML,/一時停止中 1 \/ 2戦/);
 await next.click('resume-run');
 assert.equal(next.read('view'),'home');
 assert.equal(next.read('worker.data.played.length'),1);
 assert.equal(next.read('worker.data.deck.name'),'自分の40枚');
 assert.equal(next.read('worker.data.opponents[0].id'),'cpu0');
 next.read("startEdit(saved.decks[0]);edit.name='まだ保存していない変更'");
 const before=next.root.innerHTML;
 next.read("completeOne();completeBatch()");
 assert.equal(next.root.innerHTML,before);
 assert.equal(next.read('view'),'editor');
 assert.equal(next.read('edit.name'),'まだ保存していない変更');
 assert.equal(next.read('memory.has(SIMULATION_KEY)'),false);
 assert.equal(next.read('saved.history.length'),1);
 assert.equal(next.read('saved.history[0].stats.wins'),2);
 assert.equal(next.read('saved.history[0].results[0].samples.length'),2);
 assert.match(next.read('simulationStrip()'),/結果を見る/);
 next.read('render()');
 await next.click('nav',{view:'analysis'});
 assert.match(next.dialog.innerHTML,/下書き/);
});
test('automatic simulation pause rejects stale messages and a confirmed stop removes only the checkpoint',async()=>{
 const h=durableSimulation();
 await h.change('match-count','1');
 await h.click('start-match');
 h.read("completeOne();completeBatch();view='battle';render()");
 const prior=h.read('saved.history[0].id');
 await h.change('match-count','2');
 await h.click('start-match');
 h.read("completeOne();const old=worker");
 await h.click('pause-run');
 assert.equal(h.read('worker'),null);
 assert.equal(h.read('running.paused'),true);
 await h.click('resume-run');
 h.read("old.onmessage({data:{type:'done',results:[]}})");
 assert.equal(h.read('running.completed'),1);
 await h.click('cancel-run');
 assert.equal(h.read('memory.has(SIMULATION_KEY)'),true);
 await h.click('discard-run',{id:h.read('running.id')});
 assert.equal(h.read('memory.has(SIMULATION_KEY)'),false);
 assert.equal(h.read('saved.history[0].id'),prior);
 assert.equal(h.read('worker'),null);
});
test('automatic simulation worker errors and storage failures retain resumable progress',async()=>{
 const h=durableSimulation();
 await h.click('start-match');
 h.read("completeOne();worker.onerror()");
 assert.equal(h.read('running.paused'),true);
 await h.click('resume-run');
 h.read("const write=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};completeOne()");
 assert.match(h.root.innerHTML,/未保存/);
 assert.equal(h.read('JSON.parse(memory.get(SIMULATION_KEY)).games.length'),1);
 h.read("localStorage.setItem=write");
 await h.click('pause-run');
 assert.equal(h.read('JSON.parse(memory.get(SIMULATION_KEY)).games.length'),2);
});
test('automatic simulation finishes in the background and never posts the same result twice',async()=>{
 const h=durableSimulation();
 await h.change('match-count','1');
 await h.click('start-match');
 await h.click('nav',{view:'home'});
 h.read("const instance=worker;completeOne();completeBatch();instance.onmessage({data:{type:'done',results:[]}})");
 assert.equal(h.read('view'),'home');
 assert.equal(h.read('saved.history.length'),1);
 assert.equal(h.read('running'),null);
 h.read('render()');
 await h.click('nav',{view:'analysis'});
 assert.match(h.root.innerHTML,/シミュレーション完了/);
 assert.equal(h.read('simulationResult'),null);
});
test('automatic simulation can retry a full checkpoint when history storage fails',async()=>{
 const h=durableSimulation();
 await h.change('match-count','1');
 await h.click('start-match');
 h.read("completeOne();const write=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k===key)throw Error('quota');write(k,v)};completeBatch()");
 assert.match(h.root.innerHTML,/結果を保存する/);
 assert.equal(h.read('saved.history.length'),0);
 assert.equal(h.read('JSON.parse(memory.get(SIMULATION_KEY)).games.length'),1);
 h.read('localStorage.setItem=write');
 await h.click('resume-run');
 assert.equal(h.read('worker.data.played.length'),1);
 h.read('completeBatch()');
 assert.equal(h.read('memory.has(SIMULATION_KEY)'),false);
 assert.equal(h.read('saved.history.length'),1);
});

test('automatic simulation resumes out-of-order parallel games on a single worker after reload',async()=>{
 const h=durableSimulation();
 h.read(`globalThis.navigator={hardwareConcurrency:6};
 const poolMembers=[];
 globalThis.Worker=class{
  constructor(){poolMembers.push(this)}
  postMessage(data){this.data=data}
  terminate(){this.stopped=true}
 };
 function reply(i){
  const w=poolMembers[i],index=w.data.index;
  const game={...simulationSlot(running,index),winner:0,version:ENGINE_VERSION,aiVersion:AI_VERSION,actions:30,turns:5,metrics:[{earlyPlayed:{}},{}]};
  w.onmessage({data:{index,game}});
 }`);
 await h.change('match-count','5');
 await h.click('start-match');
 assert.equal(h.read('poolMembers.length'),2);
 h.read('reply(1);reply(1)');
 await h.click('pause-run');
 assert.equal(h.read('poolMembers.every(w=>w.stopped)'),true);
 const checkpoint=h.read('memory.get(SIMULATION_KEY)');
 const next=durableSimulation();
 next.read('memory.set(SIMULATION_KEY,'+JSON.stringify(checkpoint)+');restoreSimulation();view="home";render()');
 assert.match(next.root.innerHTML,/一時停止中 2 \/ 5戦/);
 await next.click('resume-run');
 assert.equal(next.read('worker.data.played.map(g=>g.simulationIndex).join()'),'1,2');
});

test('library category, search, event, stars and edit preserve the user and the source',async()=>{
 const h=harness();
 h.read("location.hostname='duema-deck-lab.com';starterDecks=resolveStarter25Decks(registry);view='offline';render()");
 assert.match(h.root.innerHTML,/デッキライブラリ/);
 assert.doesNotMatch(h.root.innerHTML,/id="offline-category"|data-action="library-search"/);
 await h.click('offline-tab',{id:'starter'});
 assert.equal(h.read('libraryRows(pageLibrary).list.length'),25);
 h.read("applySearchInput({id:'offline-query',value:'No.15'})");
 assert.equal(h.read('libraryRows(pageLibrary).list.length'),1);
 const id=h.read('libraryRows(pageLibrary).list[0].id');
 await h.click('library-star',{id});
 assert.equal(h.read('saved.libraryStars[0]'),id);
 await h.click('offline-tab',{id:'favorite'});
 assert.equal(h.read('libraryRows(pageLibrary).list.length'),1);
 await h.click('offline-list',{id});
 assert.match(h.dialog.innerHTML,/duema-deck-lab\.com\/cards\//);
 assert.match(h.dialog.innerHTML,/duema-deck-lab\.com\/decks\/list/);
 assert.match(h.dialog.innerHTML,/弱点の目安/);
 await h.click('library-back');await h.click('library-random');
 await h.click('library-edit',{id});
 assert.equal(h.read('view'),'editor');
 assert.equal(h.read('edit.templateId'),id);
 assert.equal(h.read('saved.decks.length'),1);
 assert.equal(h.read('edit.cards===starterDecks[14].cards'),false);
});
test('library picks both sides for all three match modes and retains the selected format',async()=>{
 for(const mode of ['manual','auto','spectate']){
  const h=harness();
  h.read(`view='battle';mode='${mode}';render()`);
  await h.click('select-my-deck');await h.click('library-open',{id:'mine'});
  await h.click('library-tab',{id:'new'});
  const id=h.read('libraryRows(libraryModal).list[0].id');
  await h.click('library-mine',{id});
  assert.equal(h.read('myDeck().templateId'),id);
  assert.equal(h.read('saved.decks.length'),2);
  await h.click('choose-opponent');await h.click('library-open',{id:'opponent'});
  await h.change('library-category','beginner');
  await h.click('library-random');
  assert.equal(h.read('mode'),mode);
  assert.ok(h.read('PRESETS.some(d=>deckSignature(d)===deckSignature(selectedOpponent()))'));
  assert.equal(h.read('saved.friends.length'),0);
  assert.equal(h.read('matchBlockReason(myDeck(),[selectedOpponent()])'),'');
 }
});
test('champion list deduplicates shared records, preserves historical limits and filters on actual results',async()=>{
 const h=harness();h.read("view='offline';render()");
 await h.click('offline-tab',{id:'champion'});
 assert.equal(h.read('libraryRows(pageLibrary).list.length'),38);
 h.read("const playedRow=libraryRows(pageLibrary).list.find(r=>r.groups.includes('environment'));saved.manualResults=recordManualResult({}, {manualGame:'loss',decks:[myDeck(),playedRow.deck],state:{winner:1}},registry)");
 await h.change('offline-record','behind');
 assert.equal(h.read('libraryRows(pageLibrary).list.length'),1);
 assert.match(h.root.innerHTML,/再挑戦/);
 const id=h.read('playedRow.id');
 await h.click('offline-list',{id});assert.match(h.dialog.innerHTML,/環境デッキ ・ 歴代優勝デッキ/);
 await h.click('library-mine',{id});
 assert.equal(h.read('myDeck().historicalId'),h.read('playedRow.deck.historicalId'));
 assert.equal(h.read('view'),'offline');
 assert.equal(h.read('libraryRows(pageLibrary).list.length'),0);
});
test('new sets and starters are available in random, tournament and streak pools without adding private decks to streaks',()=>{
 const h=harness();
 h.read("starterDecks=resolveStarter25Decks(registry);const own=myDeck();saved.friends=[{...structuredClone(PRESETS[1]),name:'私用',id:'private'}];const pools=[randomOpponentCandidates().map(x=>x.deck),tournamentCandidates(),endurancePool(own)]");
 for(const pool of h.read('pools')){
  assert.equal(pool.filter(d=>offlineDecks.some(o=>!o.source&&o.id===d.id)).length,13);
  assert.equal(pool.filter(d=>d.product).length,25);
  assert.ok(!pool.some(d=>d.hero&&d.hero.locked));
 }
 assert.equal(h.read('pools[2].some(d=>d.id==="private")'),false);
 assert.equal(h.read("tournamentCandidates('environment').length"),62);
 assert.equal(h.read("tournamentSources.some(([id])=>id==='sample')"),false);
 assert.equal(h.read("pools.flat().some(d=>d.id.startsWith('photo-october'))"),false);
});

test('media decks filter by provenance, open sources and start CPU games independently of event lists',async()=>{
 const h=harness();
 h.read("view='offline';render();renderManual=()=>{}");
 await h.click('offline-tab',{id:'media'});
 const results=()=>h.read("libraryRows(pageLibrary).list.map(r=>r.id)");
 assert.equal(results().length,33);
 assert.doesNotMatch(h.root.innerHTML,/id="offline-event"/);
 await h.change('offline-media','video');
 assert.equal(results().length,5);
 for(const id of results()){
  await h.click('offline-list',{id});
  assert.match(h.dialog.innerHTML,/href="https:\/\/www\.youtube\.com\/watch\?v=[\w-]+"/);
  assert.match(h.dialog.innerHTML,/href="https:\/\/dmwiki\.net\/DM2[345]-SD[12]"/);
  assert.match(h.dialog.innerHTML,/製品の標準構成/);
  await h.click('library-back');
 }
 await h.change('offline-media','web');
 assert.equal(results().length,28);
 for(const id of results()){
  await h.click('offline-list',{id});
  assert.match(h.dialog.innerHTML,/href="https:\/\/(tcg-portal\.jp|note\.com)\//);
  assert.doesNotMatch(h.dialog.innerHTML,/youtube\.com/);
  await h.click('library-back');
 }
 await h.change('offline-media','');
 assert.equal(h.read("tournamentCandidates('media').length"),33);
 for(const id of results()){
  await h.click('offline-play',{id});
  assert.equal(h.read("battle.decks[1].id"),id);
  assert.equal(h.read("battle.decks[0].id"),'own');
  assert.equal(h.read("battle.offline"),true);
  h.read("battle=null;view='offline';render()");
 }
 await h.click('offline-tab',{id:'environment'});
 assert.equal(results().length,62);
 assert.doesNotMatch(h.root.innerHTML,/id="offline-media"/);
});

test('library view and ordering controls retain the category while switching to compact and back',async()=>{
 const h=harness();h.read("view='offline';render()");
 await h.click('offline-tab',{id:'media'});
 await h.change('offline-layout','compact');await h.change('offline-sort','new');
 assert.match(h.root.innerHTML,/circuit-grid library-compact/);
 assert.doesNotMatch(h.root.innerHTML,/class="mini-deck"/);
 assert.equal(h.read('offlineCategory'),'media');
 await h.change('offline-layout','image');
 assert.match(h.root.innerHTML,/class="mini-deck"/);
});

test('manual review saves a separate deck without changing the selected deck or the streak snapshot',async()=>{
 const h=harness();
 h.read(`view='manual';const original=myDeck(),enemy=PRESETS[1];
 battle={manualGame:'finished',decks:[original,enemy],state:createGame([original,enemy],{seed:42})};
 battle.state.winner=1;battle.state.reason='ダイレクトアタック';
 book={run:{deck:structuredClone(original),wins:5}}`);
 const before=h.read('JSON.stringify([book,battle,saved.selected])');
 h.root.innerHTML=h.read("manualScreenHTML(battle.state,{...newManualUI(),reviewAvailable:true},{art:()=>'',icon:()=>'',displayCard:card})");
 await h.click('postgame-review');
 assert.match(h.dialog.innerHTML,/決着までの流れ/);
 assert.match(h.dialog.innerHTML,/review-save/);
 await h.click('review-save',{id:'finished',index:'0'});
 assert.equal(h.read('JSON.stringify([book,battle,saved.selected])'),before);
 assert.ok(h.read('saved.decks.some(d=>d.name.includes("改良版"))'));
});

test('CPU rank entry uses a valid opponent, records a result once and keeps the previous setup separate',async()=>{
 const h=harness();h.read("renderManual=()=>{};view='duel';render()");
 await h.click('lab-rank');assert.match(h.dialog.innerHTML,/ブロンズ/);
 await h.click('lab-rank-start');assert.equal(h.read('battle.ranked'),true);
 assert.equal(h.read('battle.practice'),false);
 h.read("battle.state.winner=0;recordManualOutcome();recordManualOutcome();view='records';render()");
 assert.equal(h.read('career.points'),25);assert.equal(h.read('career.games.length'),1);
 assert.doesNotMatch(h.root.innerHTML,/初勝利|称号コレクション/);
 h.read("view='account';render()");assert.match(h.root.innerHTML,/初勝利/);
 h.read("view='home';render()");assert.doesNotMatch(h.root.innerHTML,/最近使ったデッキ|recent-battle/);
 assert.doesNotMatch(h.root.innerHTML,/lab-new|journey-home|arena-peek|人数を見る|data-view="endurance"/);
 h.read("career.recent=[];saved.lastMatch=null;render()");
 assert.doesNotMatch(h.root.innerHTML,/lab-strip|journey-home/);
 await h.click('nav',{view:'duel'});
 assert.match(h.root.innerHTML,/連勝チャレンジ/);
 assert.match(h.root.innerHTML,/大会・新弾デッキ/);
});
test('local deck organizer persists folders and same-group order while keeping favorites pinned',async()=>{
 const h=harness();h.read("saved.decks.push({...structuredClone(PRESETS[1]),id:'two',name:'水デッキ'});view='decks';render()");
 await h.click('lab-organize');await h.click('lab-move',{id:'two',to:'own'});
 assert.equal(h.read('career.order[0]'),'two');
 await h.click('lab-file',{id:'own'});h.fields['#lab-folder-name']={value:'試作<1>'};
 await h.click('lab-save-folder',{id:'own'});assert.match(h.dialog.innerHTML,/試作&lt;1&gt;/);
 h.read('closeDialog()');await h.change('lab-folder','試作<1>');
 assert.doesNotMatch(h.root.innerHTML,/水デッキ/);
});
test('quick start preserves first player and the opponent, never overrides an active match',async()=>{
 const h=harness();
 h.read("saved.friends=[{...structuredClone(PRESETS[1]),id:'cpu',name:'前回'}];mode='manual';first='second';rememberMatchSetup(saved.decks[0],saved.friends[0]);render();renderManual=()=>{}");
 await h.click('last-match');await h.click('lab-again');
 assert.equal(h.read('battle.state.first'),1);
 assert.equal(h.read('battle.decks[1].id'),'cpu');
 h.read("view='home';render()");assert.doesNotMatch(h.root.innerHTML,/data-action="lab-again"/);
});

test('only account shows an earned title, time and all legend chapters are retroactive',async()=>{
 const h=harness();
 h.read("playtimeSnapshot=()=>({totalMs:100*3600000,storageOK:true});saved.heroProgress=Object.fromEntries(CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]).map(id=>[id,{wins:1}]));view='account';render()");
 assert.match(h.root.innerHTML,/称号コレクション/);
 assert.equal(h.read("career.achievements.filter(id=>id.startsWith('era-')).length"),16);
 assert.ok(h.read("career.achievements.includes('heroes-100')"));
 assert.ok(h.read("career.achievements.includes('legendBosses-18')"));
 assert.ok(!h.read("career.achievements.includes('mastered-1')"));
 h.read("saved.legendMastered=Object.fromEntries(CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]).map(id=>[id,true]));render()");
 assert.ok(h.read("career.achievements.includes('mastered-100')"));
 assert.equal(h.read("career.achievements.filter(id=>id.startsWith('mastered-')).length"),23);
 h.read("saved.legendMastered={}");
 assert.ok(h.read("career.achievements.includes('heroes-46')"));
 assert.ok(h.read("career.achievements.includes('hours-100')"));
 h.read("career={...career,achievements:['hours-100']};saved.heroProgress={};render()");
 await h.click('honor-equip',{id:'hours-100'});
 assert.equal(h.read('career.equipped'),'hours-100');
 h.read("view='records';render()");
 assert.doesNotMatch(h.root.innerHTML,/ゴールド ・ 装備中|称号コレクション/);
 h.read("view='account';render()");assert.match(h.root.innerHTML,/ゴールド ・ 装備中/);
 await h.click('honor-equip',{id:'hours-100'});
 assert.equal(h.read('career.equipped'),'');
});
test('strongest CPU wins count separately and 100 active hours award only once',()=>{
 const h=harness();
 h.read("saved.strongestCPUResults={x:{wins:10,losses:3}};saved.manualResults={y:{wins:2,losses:2}};view='records';render()");
 assert.ok(h.read("career.achievements.includes('strongest-10')"));
 assert.equal(h.read('honorFacts().wins'),12);
 assert.equal(h.read('honorFacts().games'),17);
 h.read("checkTimeHonors(100*3600000-1)");
 assert.ok(!h.read("career.achievements.includes('hours-100')"));
 h.read("checkTimeHonors(100*3600000);checkTimeHonors(100*3600000)");
 assert.equal(h.read("career.achievements.filter(id=>id==='hours-100').length"),1);
});

test('personalization previews without saving and persists only the confirmed appearance',async()=>{
 const h=harness();h.read("view='account';render()");
 assert.match(h.root.innerHTML,/Lv. 1/);
 await h.click('profile-edit');
 await h.click('profile-style',{kind:'icon',id:'moon'});
 await h.click('profile-section',{id:'frames'});
 assert.match(h.dialog.innerHTML,/data-id="rainbow"[^>]*disabled/);
 assert.equal(h.read('profileDraft.frame'),'silver');
 h.read('career.honorStats.wins=100;editProfile()');
 await h.click('profile-style',{kind:'frame',id:'rainbow'});
 assert.equal(h.read('career.profile.icon'),'star');
 await h.click('profile-apply');
 assert.equal(h.read('career.profile.frame'),'rainbow');
 assert.match(h.root.innerHTML,/レインボーの枠・月/);
});
test('conquest keeps private decks out, changes pages, filters and starts a playable opponent',async()=>{
 const h=harness();
 h.read("view='offline';loadTournamentSources=async()=>{};renderManual=()=>{};render()");
 await h.click('conquest-page');
 assert.match(h.dialog.innerHTML,/全デッキ撃破一覧/);
 assert.doesNotMatch(h.dialog.innerHTML,/自分の40枚/);
 await h.click('conquest-page',{id:'すべて',index:'1'});
 assert.match(h.dialog.innerHTML,/>2 \/ /);
 await h.click('conquest-page',{id:'未対戦',index:'0'});
 await h.click('conquest-play',{id:'lab-cs1226-0-0'});
 assert.equal(h.read('battle.decks[1].id'),'lab-cs1226-0-0');
});
test('expert difficulty stays enabled for the selected CPU game only',async()=>{
 const h=harness();
 await h.click('nav',{view:'duel'});await h.click('nav',{view:'strongest'});
 await h.click('cpu-level',{id:'expert'});
 h.read('renderManual=()=>{}');await h.click('strongest-start');
 assert.equal(h.read('battle.state.strongestCPU.expert'),true);
 h.read('beginManualBattle(myDeck(),PRESETS[1])');
 assert.equal(h.read('battle.state.strongestCPU'),undefined);
});
test('a saved record streak celebrates only on a new personal best',()=>{
 const h=harness();
 h.read("book=startRun({},myDeck(),[PRESETS[1]],'test');battle={manualGame:'game',endurance:{id:'test',attempt:1,wins:0},state:{winner:0}};checkpointEndurance();checkpointEndurance()");
 assert.equal(h.read("book.best.wins"),1);
 assert.equal(h.read("battle.labResult"),'自己ベスト更新！ 1連勝');
 h.read("book.best.wins=5;battle={manualGame:'next',endurance:{id:'test',attempt:2,wins:1},state:{winner:0}};checkpointEndurance()");
 assert.equal(h.read("battle.labResult"),undefined);
});

test('strongest record keeps legacy results, separates difficulties and ignores replayed outcomes',async()=>{
 const h=harness();
 h.read("const rivalKey=strongestDeckKey(myDeck());saved.strongestCPUResults={[rivalKey]:{wins:3,losses:2}};renderManual=()=>{}");
 await h.click('nav',{view:'duel'});
 await h.click('nav',{view:'strongest'});
 assert.match(h.root.innerHTML,/両難易度の合計　3勝 2敗/);
 assert.match(h.root.innerHTML,/0勝 0敗/);
 await h.click('cpu-level',{id:'expert'});
 assert.equal(h.read('strongestBuildFor(myDeck()).expert'),true);
 await h.click('strongest-start');
 h.read("battle.state.winner=0;recordManualOutcome();battle.strongestRecorded=false;recordManualOutcome()");
 assert.equal(h.read("saved.strongestCPUResults[rivalKey].expert.wins"),1);
 assert.equal(h.read("saved.strongestCPUResults[rivalKey].wins"),4);
 assert.equal(h.read("career.achievements.includes('expert-1')"),true);
 assert.equal(h.read("career.honorStats.expert"),1);
 h.read("view='strongest';render()");
 assert.match(h.root.innerHTML,/100.0%/);
 assert.doesNotMatch(h.root.innerHTML,/あと4勝|報酬称号/);
 await h.click('cpu-level',{id:'normal'});
 assert.equal(h.read('strongestBuildFor(myDeck()).expert'),false);
 assert.match(h.root.innerHTML,/0勝 0敗/);
 assert.match(h.root.innerHTML,/両難易度の合計　4勝 2敗/);
});
test('the first and hundredth streak matches keep the selected recipes on expert, then reset outside the run',()=>{
 const h=harness();
 h.read("renderManual=()=>{};book=startRun({},myDeck(),[PRESETS[1]],'run')");
 for(const n of [0,99,100]){
  h.read("book.run.wins="+n+";book.run.attempt="+(n+1)+";beginManualBattle(book.run.deck,nextOpponent(book.run),{seed:17,endurance:{id:'run',attempt:book.run.attempt,wins:book.run.wins}})");
  assert.equal(h.read('battle.state.enduranceCPU'),true);
  assert.ok(h.read('deckSignature(battle.decks[1])===deckSignature(PRESETS[1])&&deckSignature(battle.decks[0])===deckSignature(book.run.deck)'));
  assert.equal(h.read('battle.strongestCPU'),undefined);
 }
 h.read('beginManualBattle(myDeck(),PRESETS[1])');
 assert.equal(h.read('battle.state.enduranceCPU'),undefined);
});
test('manual deck chart separates recipes, skips draws, and links legal ideas to the guide only on deck screens',()=>{
 const h=harness();
 const chart=h.read("location.hostname='duema-deck-lab.com';opponentChart(myDeck(),[0,1,1,null].map(winner=>({winner,opponent:'練習相手',rivalRecipe:deckSignature(PRESETS[1])})),deckGroups())");
 assert.match(chart,/33%.*1勝2敗/);
 assert.match(chart,/対策候補/);
 assert.match(chart,/duema-deck-lab\.com\/cards\//);
 assert.doesNotMatch(chart,/rakuten/);
});

test('card previews open only the public guide, keep the printing and leave edit buttons separate',async()=>{
 const h=harness();
 h.read("location.hostname='duema-deck-lab.com'");
 await h.click('nav',{view:'decks'});
 assert.match(h.root.innerHTML,/class="home-deck-main"><button class="home-deck-thumb" data-action="view-deck"[^]*?<\/button><div class="home-deck-info">/);
 assert.doesNotMatch(h.root.innerHTML,/card-guide-link|購入先/);
 await h.click('new-deck');
 const catalog=h.root.innerHTML;
 assert.ok(catalog.includes('class="card-art-button"'));
 for(const [,id,body] of catalog.matchAll(/class="card-art-button" data-action="card-detail" data-id="([^"]+)"([^]*?)<div class="card-name">/g)){
  assert.ok(body.includes('</button><a class="card-guide-link" href="https://duema-deck-lab.com/cards/'+id+'/" target="_blank" rel="noopener noreferrer"'),id);
 }
 assert.doesNotMatch(catalog,/rakuten\.co\.jp|<button\b(?:(?!<\/button>)[^])*<a class="card-guide-link"/);
 const print=h.read("cardPrintings('dm28-002')[1].id");
 const deck=h.read("edit.cards=[{id:'dm28-002',count:2}];edit.cardArt={'dm28-002':[cardPrintings('dm28-002')[1].id,null]};deckContentsHTML(edit,{editable:true})");
 const url='https://duema-deck-lab.com/cards/dm28-002/';
 assert.ok(deck.includes('href="'+url+'?print='+print+'"'));
 assert.ok(deck.includes('href="'+url+'"'));
 h.read("showCard('dm28-002')");
 assert.ok(h.dialog.innerHTML.includes('href="'+url+'?print='+print+'"'));
 h.read("showCardPrintings('dm28-002')");
 assert.ok(h.dialog.innerHTML.includes('</button><a class="card-guide-link" href="'+url+'?print='+print+'"'));
});
test('guide links stay out of playable screens, replay, and their card inspectors',()=>{
 const h=harness();
 h.read("location.hostname='duema-deck-lab.com'");
 for(const view of ['decks','deck','editor','battle','practice','beginner','strongest','analysis','challenge','offline','tournament','endurance','manual','online','replay']){
  h.read("view='"+view+"';showCard('dm28-002')");
  const inMatch=['manual','online','replay'].includes(view);
  assert.equal(h.dialog.innerHTML.includes('class="card-guide-link"'),!inMatch,view);
  assert.doesNotMatch(h.dialog.innerHTML,/rakuten\.co\.jp/);
  if(inMatch)assert.doesNotMatch(h.dialog.innerHTML,/購入先|duema-deck-lab\.com\/cards\//);
 }
 assert.equal(h.read("view='editor';location.hostname='example.org';cardGuide('dm28-002')"),'');
});

test('browser back dismisses dialogs, then restores the list, query and scroll without storing decks in history',async()=>{
 const h=harness({navigate:true});
 await h.click('nav',{view:'decks'});
 h.read("homeQuery='自分';window.scrollY=184;capturePage();view='account';render();showDialog('情報','内容')");
 assert.equal(h.dialog.open,true);
 h.read('history.back()');assert.equal(h.dialog.open,false);assert.equal(h.read('view'),'account');
 h.read("homeQuery='';goOneBack()");
 assert.equal(h.read('view'),'decks');assert.equal(h.read('homeQuery'),'自分');assert.equal(h.read('window.scrollY'),184);
 assert.deepEqual(Object.keys(h.read('history.state')),['labPage']);
 h.read('history.back()');assert.equal(h.read('view'),'home');
});
test('device back asks before leaving a running battle and never clears its state',()=>{
 const h=harness({navigate:true});
 h.read("view='manual';battle={state:createGame([saved.decks[0],PRESETS[1]],{seed:4})};rememberRoute();history.back()");
 assert.match(h.dialog.innerHTML,/対戦を終了しますか/);
 h.read('history.back()');assert.equal(h.read('view'),'manual');assert.ok(h.read('battle.state'));
});

test('back preserves the chosen tournament, filters and presentation together',()=>{
 const h=harness({navigate:true});
 h.read("view='offline';offlineEvent='DMGP2026-2nd';pageLibrary.sort='place';pageLibrary.layout='compact';pageLibrary.filters={record:'unwon'};render();view='records';render()");
 h.read("offlineEvent='';pageLibrary.sort='recent';pageLibrary.filters={};pageLibrary.layout='image';history.back()");
 assert.equal(h.read('view'),'offline');assert.equal(h.read('offlineEvent'),'DMGP2026-2nd');
 assert.equal(h.read('pageLibrary.filters.record'),'unwon');assert.equal(h.read('pageLibrary.sort'),'place');
 assert.equal(h.read('pageLibrary.layout'),'compact');
});
test('back does not abandon an unsaved editor when local storage is full',async()=>{
 const h=harness({navigate:true});
 await h.click('nav',{view:'decks'});await h.click('new-deck');
 h.read("edit.name='未保存';localStorage.setItem=()=>{throw Error('full')};history.back()");
 assert.equal(h.read('view'),'editor');assert.equal(h.read('edit.name'),'未保存');
 h.read("localStorage.setItem=()=>{};history.back()");assert.equal(h.read('view'),'decks');
});
test('remembered CPU preparation uses the same saved deck and never starts a game',()=>{
 const h=harness();
 h.read("first='second';mode='manual';practice=false;rememberMatchSetup(saved.decks[0],PRESETS[1]);first='random';practice=true;restoreMatchOptions()");
 assert.equal(h.read('first'),'second');assert.equal(h.read('practice'),false);assert.equal(h.read('battle'),null);
 h.read("saved.selected='other';first='first';restoreMatchOptions()");assert.equal(h.read('first'),'first');
});

test('a discarded tab recovers the matching deck trail, never a deck copy or an unrelated entry',async()=>{
 const h=harness({navigate:true});
 h.read("detailsLoader={loaded:true,async load(){}};globalThis.sessionStorage={value:null,getItem(){return this.value},setItem(k,v){this.value=v}}");
 await h.click('nav',{view:'decks'});
 h.read("homeQuery='自分';window.scrollY=114;capturePage();deckViewId='own';view='deck';render();deckQuery='火';window.scrollY=335;saveReturnTrail()");
 const data=h.read('sessionStorage.value');
 assert.ok(data&&!data.includes('自分の40枚')&&!data.includes('"cards":'));
 h.read("currentPage=null;routePages.clear();view='home';deckViewId=null;deckQuery='';homeQuery='';window.scrollY=0");
 assert.equal(await h.read('restoreReturnTrail()'),true);
 assert.equal(h.read('view'),'deck');
 assert.equal(h.read('deckViewId'),'own');
 assert.equal(h.read('deckQuery'),'火');
 assert.equal(h.read('window.scrollY'),335);
 h.read('goOneBack()');
 assert.equal(h.read('view'),'decks');
 assert.equal(h.read('homeQuery'),'自分');
 assert.equal(h.read('window.scrollY'),114);
 h.read("history.replaceState({labPage:123},'')");
 assert.equal(await h.read('restoreReturnTrail()'),false);
});
test('return trail skips editors and unavailable tab storage cannot block navigation',async()=>{
 const h=harness({navigate:true});
 h.read("globalThis.sessionStorage={getItem(){throw Error('disabled')}};saveReturnTrail()");
 assert.equal(await h.read('restoreReturnTrail()'),false);
 await h.click('nav',{view:'decks'});
 await h.click('new-deck');
 h.read('globalThis.sessionStorage={getItem(){return null},setItem(){this.written=true}};saveReturnTrail()');
 assert.equal(h.read('sessionStorage.written'),undefined);
});

test('instant guest duel needs no saved decks, starts with fire and protects an active board',async()=>{
 const h=harness({empty:true});
 h.read("accountState.phase='signed-out';render()");
 // Board rendering is exercised separately in the browser and manual tests.
 h.read("const drawHome=render;render=()=>{if(view!=='manual')drawHome()}");
 await h.click('quick-play');
 assert.equal(h.read('view'),'manual');
 assert.equal(h.read('battle.state.first'),0);
 assert.equal(h.read('battle.decks[0].id'),'beginner-fire');
 const game=h.read('battle.manualGame');
 h.read("view='home';render();instantMatch()");
 assert.equal(h.read('battle.manualGame'),game);
 assert.equal(h.read('saved.decks.length'),0);
 assert.doesNotMatch(h.root.innerHTML,/data-action="quick-play"/);
});
test('growth shows latest five, previous five and best streak without altering saved records',()=>{
 const h=harness();
 h.read("career.games=Array.from({length:10},(_,i)=>({deck:'own',opponent:'CPU',winner:i<4?0:1}))");
 assert.match(h.read('progressPanel()'),/最高4連勝/);
 assert.match(h.read('progressPanel()'),/直近5戦で4勝（前の5戦は0勝）/);
});

test('practice suggestions require two losses using the current pair of recipes',async()=>{
 const h=harness();
 h.read(`view='deck';deckViewId='own';renderManual=()=>{};
 const trainingDeck=saved.decks[0],trainingRival=offlineDecks[0];
 const defeat={deck:trainingDeck.id,recipe:deckSignature(trainingDeck),rivalRecipe:deckSignature(trainingRival),opponent:trainingRival.name,winner:1,early:true};
 career.games=[defeat,{...defeat,recipe:'old'},{...defeat,winner:null}];render()`);
 assert.doesNotMatch(h.root.innerHTML,/data-action="practice-weak"/);
 h.read('career.games.push(defeat);render()');
 assert.match(h.root.innerHTML,/この相手と練習する/);
 await h.click('practice-weak',{id:offlineDecks[0].id});
 assert.equal(h.read('battle.decks[1].id'),offlineDecks[0].id);
});

test('trial milestones distinguish first completed match and first win',async()=>{
 const h=harness({empty:true});
 h.read("accountState.phase='signed-out';renderManual=()=>{};render()");
 await h.click('quick-play');
 h.read('battle.state.winner=1;recordManualOutcome()');
 assert.equal(h.read('battle.firstFinish'),true);
 assert.equal(h.read('battle.firstVictory'),false);
 h.read('battle=null;view="home";instantMatch();battle.state.winner=0;recordManualOutcome()');
 assert.equal(h.read('battle.firstFinish'),false);
 assert.equal(h.read('battle.firstVictory'),true);
 h.read('battle=null;view="home";instantMatch();battle.state.winner=0;recordManualOutcome()');
 assert.equal(h.read('battle.firstVictory'),false);
});
test('continue is scoped to a live run or incomplete legend series',()=>{
 const h=harness();
 h.read("book.run={wins:3};saved.heroProgress={shobu:{wins:1}}");
 assert.match(h.read('homeContinuations(false,null,null)'),/3連勝/);
 assert.match(h.read('progressPanel()'),/勝舞編の続きへ/);
 h.read("saved.heroProgress={};book.run=null");
 assert.doesNotMatch(h.read('progressPanel()'),/勝舞編の続きへ/);
});

test('ホームは最近のデッキとCPU対戦のショートカットを表示せず、履歴とデッキ管理を維持する',async()=>{
 const h=harness();
 h.read("saved.decks[0].name='バイケン';saved.decks.push({...structuredClone(PRESETS[1]),id:'two'});view='home'");
 for(const ids of [['own'],['own','two']]){
  h.read(`career.recent=${JSON.stringify(ids)};render()`);
  assert.doesNotMatch(h.root.innerHTML,/lab-strip|recent-choice|recent-battle|最近使ったデッキ|バイケン/);
  assert.equal(h.read('JSON.stringify(career.recent)'),JSON.stringify(ids));
  assert.match(h.root.innerHTML,/data-view="duel"/);
  assert.match(h.root.innerHTML,/dashboard-foot/);
 }
 await h.click('nav',{view:'decks'});
 assert.match(h.root.innerHTML,/バイケン/);
});

test('大会デッキの追加案内は初回表示せず、一覧を確認すると消える',()=>{
 const h=harness();
 assert.equal(h.read("eventUpdate()"),'');
 h.read("const eventsMemory=new Map();localStorage={getItem:k=>eventsMemory.get(k),setItem:(k,v)=>eventsMemory.set(k,v)};localStorage.setItem('decklab.events.seen','[]')");
 assert.match(h.read("eventUpdate()"),/大会デッキを\d+件追加/);
 assert.equal(h.read("eventUpdate(true);eventUpdate()"),'');
});

test('初回保存はログイン後の読み込みが完了し、保存先が空の場合にだけ案内する',()=>{
 const h=harness();
 h.read("view='home';accountState={phase:'signed-in',user:{uid:'one'},loaded:false,cloud:null};render()");
 assert.doesNotMatch(h.root.innerHTML,/初めての保存/);
 h.read('accountState.loaded=true;render()');
 assert.match(h.root.innerHTML,/初めての保存/);
 h.read('accountState.cloud={snapshot:{decks:[]}};render()');
 assert.doesNotMatch(h.root.innerHTML,/初めての保存/);
});
test('番外戦の抽選から未クリアの編を外す',()=>{
 const h=harness();
 h.read("const episode=CHARACTER_ERAS[0];characterDecks=[episode.bosses[0],CHARACTER_ERAS[1].bosses[0]].map(id=>({id,hero:{id}}));characterAvailable=()=>true");
 assert.equal(h.read('legendRematchPool().length'),0);
 h.read('saved.heroProgress=Object.fromEntries([...episode.normal,...episode.bosses].map(id=>[id,{wins:1}]))');
 assert.equal(h.read('legendRematchPool().length'),1);
 assert.equal(h.read('legendRematchPool()[0].hero.id'),h.read('episode.bosses[0]'));
});

test('home offers a direct CPU rematch only for valid idle play and guards stale taps',async()=>{
 const h=harness();
 h.read("saved.friends=[{...structuredClone(PRESETS[1]),id:'cpu',name:'CPU<1>'}];mode='manual';first='second';rememberMatchSetup(saved.decks[0],saved.friends[0]);render();renderManual=()=>{}");
 assert.match(h.root.innerHTML,/data-action="lab-again"/);
 assert.match(h.root.innerHTML,/後攻 · .*CPU&lt;1&gt;/);
 assert.match(h.root.innerHTML,/data-action="last-match"/);
 h.read("onlineState.room={phase:'playing'}");
 await h.click('lab-again');
 assert.ok(!h.read('battle'));
 h.read("onlineState.room=null;render()");
 await h.click('lab-again');
 assert.equal(h.read('battle.state.first'),1);
 h.read("view='home';battle.spectator=true;render()");
 assert.match(h.root.innerHTML,/中断した観戦を再開/);
 assert.match(h.root.innerHTML,/1ターン目/);
 assert.doesNotMatch(h.root.innerHTML,/data-action="lab-again"/);
 h.read("battle=null;saved.lastMatch.deckId='deleted';render()");
 assert.doesNotMatch(h.root.innerHTML,/data-action="lab-again"/);
});
