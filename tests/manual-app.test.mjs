import {replayControls} from './replay-controls-fixture.mjs';
import * as qr2713 from '../dist/qr-ability2713.js';
import * as playmat from '../dist/playmat.js';
import * as appFeatures from './app-features-fixture.mjs';
import * as characterRoster from '../dist/character-roster.js';
import * as extraCharacters from '../dist/character-challenge.js';
import * as battleLayout from '../dist/battle-layout.js';
import * as battleZoom from '../dist/battle-zoom.js';
import * as championLibrary from '../dist/champions.js';
import * as opponentProgress from '../dist/opponent-progress.js';
import * as characterChallenges from '../dist/hero-challenge.js';
import * as battleInsights from '../dist/battle-insights.js';
import * as appUpdates from '../dist/app-updates.js';
import {createCardArt} from '../dist/card-art.js';
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
import {e,PRESETS,data,details,snapshot,target,DOGI,GG,inst,give,setup,resolveKeyword} from './target-fixture.mjs';
import * as cardInfo from '../dist/card-info.js';
import {shieldCards,attachShield} from '../dist/shield-state.js';
import * as manual from '../dist/manual-ui.js';import {createCatalogue} from '../dist/catalogue.js';
import * as visuals from '../dist/battle-visuals.js';
import * as fit from '../dist/board-fit.js';
import * as handUI from '../dist/hand-ui.js';
import * as aiPlayback from '../dist/ai-playback.js';
const app=(await readFile(new URL('../dist/app.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'').replace(/\bboot\(\);\s*$/,'').replaceAll('import.meta.url',JSON.stringify(new URL('../dist/app.js',import.meta.url).href));
function harness(state,{mobile=false,landscape=false,scrollers={},autoPay=true,fetcher=undefined}={}){
 const listeners={},errors=[],timers=new Map();let serial=0;
 const root={innerHTML:''},dialog={innerHTML:'',open:false,addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}},toast={textContent:'',classList:{add(){},remove(){}}},classes=new Set();
 const context=vm.createContext({...qr2713,fetch:fetcher,AbortSignal,...appFeatures,...playmat,...characterRoster,...extraCharacters,...battleLayout,...battleZoom,...championLibrary,...opponentProgress,...characterChallenges,createCardArt,shieldCards,...battleInsights,...appUpdates,...e,...manual,...visuals,...fit,...handUI,...cardInfo,...aiPlayback,battleCard:e.card,PRESETS,createCatalogue,fixtureRegistry:createCatalogue(snapshot,data.cards,details),fixtureState:state,fixtureDecks:[target,target],console:{log(){},error:e=>errors.push(e)},structuredClone,crypto:globalThis.crypto,TextDecoder,TextEncoder,URL,Intl,Date,CSS:{escape:x=>x},localStorage:{getItem:()=>null,setItem(){}},location:{hash:'',pathname:'/'},history:{replaceState(){}},setTimeout:f=>{timers.set(++serial,f);return serial;},clearTimeout:id=>timers.delete(id),clearInterval(){},setInterval:()=>++serial,
  document:{documentElement:{setAttribute(){},style:{setProperty(){}}},querySelector:s=>s==='#app'?root:s==='#dialog'?dialog:s==='#toast'?toast:scrollers[s]||null,querySelectorAll:s=>s==='.play-creatures,.shield-tiles,.board-mana-cards'?scrollers.lanes||[]:[],activeElement:null,body:{classList:{toggle:(key,on)=>on?classes.add(key):classes.delete(key)}},addEventListener:(name,f)=>listeners[name]=f},window:{innerHeight:800,addEventListener(){},scrollTo(){},matchMedia:q=>({matches:q===battleLayout.PHONE_LANDSCAPE_QUERY?landscape:mobile&&q==='(max-width: 850px)'})}});
 vm.runInContext(app,context);
 vm.runInContext("registry=fixtureRegistry;cards=registry.cards;battleCards=fixtureRegistry.cards.filter(c=>c.supported);battle={state:fixtureState,decks:fixtureDecks,practice:true};view='manual';manualUI=newManualUI();selectedHand=null;render();",context);
 return {state,root,context,classes,errors,timers,uploadHistory:async file=>listeners.change({target:{id:'history-backup-file',files:[file],value:'file',dataset:{},matches:()=>false}}),changeLogFilter:async value=>listeners.change({target:{value,dataset:{control:'manual-log-filter'}}}),read:code=>vm.runInContext(code,context),click:async(action,extra={})=>{const button={dataset:{action,...extra},closest:()=>null};await listeners.click({target:{closest:()=>button}});
 // Existing effect/UI fixtures finish the review/payment steps; dedicated flow tests opt out.
 if(autoPay&&vm.runInContext('!!manualUI.choiceReview',context)){const choice=vm.runInContext('manualUI.choiceReview',context);await listeners.click({target:{closest:()=>({dataset:{action:'manual-confirm-choice',index:String(choice.action.id),review:choice.token},closest:()=>null})}});}
 for(let n=0;autoPay&&vm.runInContext("battle?.state.decision?.type==='manaPayment'",context);n++){assert.ok(n<100);const next=vm.runInContext('chooseAI(battle.state)',context),payButton={dataset:{action:'battle-step',index:String(next.id)},closest:()=>null};await listeners.click({target:{closest:()=>payButton}});}
 assert.deepEqual(errors,[]);}};
}

for(const mobile of[false,true])for(const inherited of[false,true])test('real app summons from the grave inspector using native or inherited Tebulk on phone and desktop '+mobile+' '+inherited,async()=>{
 const s=setup(),source=inst(inherited?'dm25rp1-S02':'dm25rp1-006');if(inherited)source.under=[inst('dm25rp1-006')];s.players[0].battle.push(source);give(s,0,'grave',['dm01-108','dm01-097']);const h=harness(s,{mobile,autoPay:false}),before=s.actions;
 await h.click('manual-status',{player:'0',uid:source.uid});assert.match(h.read('dialog.innerHTML'),/墓地を選んで召喚/);if(inherited)assert.match(h.read('dialog.innerHTML'),/超魂Xで得た能力/);
 await h.click('zone-detail',{player:'0',zone:'grave'});assert.match(h.read('dialog.innerHTML'),/ここから召喚 · 2マナ/);assert.equal(s.actions,before);const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.origin==='grave'&&a.cardId==='dm01-108');
 await h.click('manual-zone-choice',{index:String(a.id),context:h.read('manualModel(battle.state,manualUI).context')});assert.equal(s.decision.type,'manaPayment');assert.equal(s.players[0].grave.length,2);const cancel=e.getLegalActions(s).find(a=>a.kind==='cancelMana');await h.click('battle-step',{index:String(cancel.id)});assert.equal(e.graveSummonSources(s)[0].remaining,1);
 await h.click('zone-detail',{player:'0',zone:'grave'});const retry=e.getLegalActions(s).find(a=>a.kind==='play'&&a.origin==='grave'&&a.cardId==='dm01-108');await h.click('manual-zone-choice',{index:String(retry.id),context:h.read('manualModel(battle.state,manualUI).context')});while(s.decision?.type==='manaPayment'){const a=e.chooseAI(s);await h.click('battle-step',{index:String(a.id)});}assert.ok(s.players[0].battle.some(x=>x.cardId==='dm01-108'));assert.equal(s.players[0].mana.filter(x=>x.tapped).length,2);assert.equal(e.graveSummonSources(s)[0].remaining,0);await h.click('zone-detail',{player:'0',zone:'grave'});assert.match(h.read('dialog.innerHTML'),/使用済み/);assert.ok(!h.read('dialog.innerHTML').includes('ここから召喚'));
});
test('stale grave inspector action cannot execute a different move',async()=>{const s=setup();give(s,0,'battle',['dm25rp1-006']);give(s,0,'grave',['dm01-108']);const h=harness(s,{mobile:true}),a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.origin==='grave'),before=s.actions;await h.click('manual-zone-choice',{index:String(a.id),context:'previous-context'});assert.equal(s.actions,before);assert.equal(s.players[0].grave.length,1);});

test('real app wiring selects a hand card without changing the game, then executes only its legal charge',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s),hand=s.players[0].hand[0];assert.ok(h.classes.has('manual-playing'));assert.ok(h.root.innerHTML.includes('manual-console'));const before=s.actions;await h.click('hand-card',{uid:hand.uid});assert.equal(s.actions,before);assert.equal(h.read('selectedHand'),hand.uid);assert.ok(h.root.innerHTML.includes('is-selected'));const a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===hand.uid);await h.click('battle-step',{index:String(a.id)});assert.equal(s.phase,'main');assert.ok(s.players[0].mana.some(x=>x.uid===hand.uid));assert.equal(h.read('selectedHand'),null);
});
test('real app board wiring previews an arrow before confirming exactly one attack, without a modal',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);give(s,1,'battle',['dm01-075']);s.players[1].battle[0].tapped=true;s.phase='attack';const h=harness(s),own=s.players[0].battle[0],opp=s.players[1].battle[0];await h.click('manual-creature',{uid:own.uid,player:'0'});assert.equal(s.actions,0);assert.equal(h.read('manualUI.attacker'),own.uid);assert.ok(h.root.innerHTML.includes('攻撃先を選ぼう'));await h.click('manual-creature',{uid:opp.uid,player:'1'});assert.equal(s.actions,0);assert.ok(h.root.innerHTML.includes('attack-overlay'));assert.ok(h.root.innerHTML.includes('この相手に攻撃する'));const id=h.read('manualUI.attackChoice.id');await h.click('manual-confirm-attack',{index:String(id)});assert.equal(s.actions,1);assert.equal(s.attack.target,opp.uid);assert.equal(s.decision.type,'block');assert.equal(h.read('dialog.open'),false);await h.click('manual-confirm-attack',{index:String(id)});assert.equal(s.actions,1);
});
test('real app end-turn guard can be cancelled and confirmation advances exactly once',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);s.phase='attack';const h=harness(s),end=e.getLegalActions(s).find(a=>a.kind==='endTurn');await h.click('battle-step',{index:String(end.id)});assert.equal(s.actions,0);assert.ok(h.root.innerHTML.includes('まだ攻撃できる'));const stale=h.read('manualUI.endReviewToken');await h.click('manual-cancel-end',{review:stale});assert.equal(s.actions,0);assert.equal(h.read('manualUI.confirm'),null);await h.click('battle-step',{index:String(end.id)});const current=h.read('manualUI.endReviewToken');assert.notEqual(current,stale);
 for(const action of ['manual-confirm-end','manual-cancel-end'])await h.click(action,{index:String(end.id),context:h.read('manualUI.context'),review:stale});
 assert.equal(s.actions,0);assert.equal(h.read('manualUI.confirm'),end.id);
 await h.click('manual-confirm-end',{index:String(end.id),context:h.read('manualUI.context'),review:current});assert.equal(s.active,1);assert.equal(s.actions,1);
});

test('attack preview can be cancelled and retargeted, and stale confirmations cannot execute another action',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);give(s,1,'battle',['dm01-075']);s.players[1].battle[0].tapped=true;s.phase='attack';const h=harness(s,{mobile:true}),own=s.players[0].battle[0],opp=s.players[1].battle[0];
 await h.click('manual-creature',{uid:own.uid,player:'0'});await h.click('manual-creature',{uid:opp.uid,player:'1'});assert.equal(s.actions,0);assert.match(h.root.innerHTML,/is-attack-origin/);assert.match(h.root.innerHTML,/is-attack-destination/);assert.match(h.root.innerHTML,/攻撃元/);const original=h.read('manualUI.attackChoice.id');
 await h.click('manual-cancel-attack');assert.equal(s.actions,0);assert.equal(h.read('manualUI.attackChoice'),null);assert.equal(h.read('manualUI.attacker'),own.uid);
 const shield=e.getLegalActions(s).find(a=>a.kind==='attack'&&a.shield);await h.click('battle-step',{index:String(shield.id)});assert.equal(s.actions,0);assert.ok(h.root.innerHTML.includes('相手のシールド'));
 await h.click('manual-confirm-attack',{index:String(original)});assert.equal(s.actions,0);assert.equal(h.read('manualUI.attackChoice'),null);
 const end=e.getLegalActions(s).find(a=>a.kind==='endTurn');await h.click('battle-step',{index:String(end.id)});assert.ok(h.root.innerHTML.includes('まだ攻撃できる'));
 await h.click('manual-creature',{uid:opp.uid,player:'1'});assert.equal(h.read('manualUI.confirm'),null);assert.ok(h.root.innerHTML.includes('この相手に攻撃する'));
 opp.tapped=false;h.read('render()');await h.click('manual-confirm-attack',{index:String(original)});assert.equal(s.actions,0);assert.equal(h.read('manualUI.attackChoice'),null);
});

test('mana gain feedback appears after an executed move and is cleared on undo instead of suggesting a reverse move',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true}),uid=s.players[0].hand[0].uid,a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid);
 assert.equal(h.read('manualUI.feedback'),null);await h.click('hand-card',{uid});await h.click('battle-step',{index:String(a.id)});assert.ok(h.root.innerHTML.includes('マナ +1枚'));assert.ok(h.root.innerHTML.includes('zone-change-delta'));
 const at=h.read('manualUI.feedback.at');await h.click('manual-panel-toggle');assert.equal(h.read('manualUI.feedback.at'),at);await h.click('undo-battle');assert.equal(h.read('manualUI.feedback'),null);assert.ok(!h.root.innerHTML.includes('マナ -1枚'));
});
test('real app retains hint/undo behavior, collapsible logs and faster AI timing without modifying the rule version',async()=>{
 const s=setup();give(s,0,'hand',['dm01-108']);s.phase='charge';const h=harness(s),before=e.ENGINE_VERSION;await h.click('manual-log');assert.equal(h.read('manualUI.logOpen'),true);await h.click('manual-speed');assert.equal(h.read('manualUI.aiSpeed'),'slow');await h.click('hand-card',{uid:s.players[0].hand[0].uid});await h.click('battle-step',{index:'0'});assert.equal(s.phase,'main');await h.click('undo-battle');assert.equal(h.read('battle.state.phase'),'charge');assert.equal(h.read('manualUI.aiSpeed'),'slow');assert.equal(h.read('manualUI.logOpen'),true);assert.equal(e.ENGINE_VERSION,before);await h.click('battle-hint');assert.equal(h.read('dialog.open'),true);assert.ok(h.read('dialog.innerHTML').includes('次の一手のヒント'));
});

test('phone keeps a single scrollable hand and opens a card only on request',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true}),before=structuredClone(s),uid=s.players[0].hand[0].uid;
 assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.ok(h.root.innerHTML.includes('manual-mobile-dock'));assert.ok(!h.root.innerHTML.includes('class="manual-hand-cards"'));
 assert.ok(!h.root.innerHTML.includes('manual-open-hand'));assert.ok(!h.root.innerHTML.includes('手札一覧'));assert.ok(h.root.innerHTML.includes('hand-shelf-cards'));assert.deepEqual(s,before);
 await h.click('hand-card',{uid});assert.equal(s.actions,0);assert.equal(h.read('selectedHand'),uid);assert.equal(h.read('manualUI.mobilePanel'),'card');assert.ok(h.root.innerHTML.includes('hand-inspector'));
 const a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid);await h.click('battle-step',{index:String(a.id)});
 assert.equal(s.phase,'main');assert.equal(h.read('manualUI.panelMinimized'),false);assert.ok(s.players[0].mana.some(x=>x.uid===uid));
 assert.equal(h.read('manualUI.mobilePanel'),'closed');
});

test('initial human log toolbar opens and closes without executing a game action',async()=>{
 for(const mobile of[false,true]){const s=e.createGame([target,target],{seed:2020,first:0}),h=harness(s,{mobile}),before=structuredClone(s);
  const controls=h.root.innerHTML.match(/<div class="ai-playback-buttons">([\s\S]*?)<\/div>/)?.[1];assert.ok(controls);assert.doesNotMatch(controls,/data-action="manual-ai-next"/);assert.match(controls,/data-action="manual-log"/);
  await h.click('manual-log');if(mobile){assert.ok(h.read('dialog.open'));assert.match(h.read('dialog.innerHTML'),/対戦ログ/);await h.click('close-dialog');}else{assert.ok(h.read('manualUI.logOpen'));await h.click('manual-log');}
  assert.deepEqual(s,before);assert.ok(h.root.innerHTML.includes('ai-playback-buttons'));
 }
});

test('an AI transition to a required human decision reopens a minimized panel without changing the game',async()=>{
 const s=setup();give(s,0,'battle',['dm01-084']);give(s,1,'battle',['dm01-108']);s.active=1;s.phase='attack';const h=harness(s,{mobile:true});await h.click('manual-panel-toggle');assert.equal(h.read('manualUI.panelMinimized'),true);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'));assert.equal(s.decision.type,'block');
 const before=structuredClone(s);h.read('render()');assert.equal(h.read('manualUI.panelMinimized'),false);assert.deepEqual(s,before);assert.ok(h.root.innerHTML.includes('ブロックするか選ぼう'));
});

test('phone menu retains speed, help, hints, undo and logs without navigating away from the board',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true});await h.click('manual-options');
 for(const action of ['manual-speed','manual-help','battle-hint','undo-battle','manual-log'])assert.ok(h.read('dialog.innerHTML').includes(`data-action="${action}"`));
 await h.click('manual-speed');assert.equal(h.read('manualUI.aiSpeed'),'slow');assert.equal(h.read('dialog.open'),false);assert.equal(s.actions,0);
 await h.click('manual-options');await h.click('manual-help');assert.ok(h.read('dialog.innerHTML').includes('手札をタップ'));await h.click('close-dialog');
 const uid=s.players[0].hand[0].uid,a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid);await h.click('hand-card',{uid});await h.click('battle-step',{index:String(a.id)});
 await h.click('manual-options');await h.click('undo-battle');assert.equal(h.read('battle.state.phase'),'charge');assert.equal(h.read('dialog.open'),false);
 await h.click('manual-options');await h.click('battle-hint');assert.ok(h.read('dialog.innerHTML').includes('次の一手のヒント'));await h.click('close-dialog');
 await h.click('manual-options');await h.click('manual-log');assert.ok(h.read('dialog.innerHTML').includes('manual-log-events'));assert.equal(h.read('view'),'manual');await h.click('close-dialog');assert.equal(h.read('dialog.open'),false);
 h.read('battle.practice=false');await h.click('manual-options');assert.ok(!h.read('dialog.innerHTML').includes('data-action="battle-hint"'));assert.ok(!h.read('dialog.innerHTML').includes('data-action="undo-battle"'));
});

test('board and both lane scroll directions survive display changes, while a new hand selection brings its controls to the top',async()=>{
 const s=e.createGame([target,target],{seed:2020}),scrollers={'.manual-board-area':{scrollTop:120},'.manual-hand-cards':{scrollLeft:60},'.hand-shelf-cards':{scrollLeft:220},'.manual-console-content':{scrollTop:90,dataset:{}},lanes:[{scrollLeft:41,scrollTop:19},{scrollLeft:72,scrollTop:37}]},h=harness(s,{mobile:true,scrollers});
 scrollers['.manual-console-content'].scrollTop=90;await h.click('manual-panel-toggle');
 assert.equal(scrollers['.manual-board-area'].scrollTop,120);assert.equal(scrollers['.manual-hand-cards'].scrollLeft,60);assert.equal(scrollers['.hand-shelf-cards'].scrollLeft,220);assert.equal(scrollers['.manual-console-content'].scrollTop,90);assert.deepEqual(scrollers.lanes.map(x=>[x.scrollLeft,x.scrollTop]),[[41,19],[72,37]]);
 await h.click('manual-panel-toggle');await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.equal(scrollers['.manual-console-content'].scrollTop,0);assert.equal(scrollers['.manual-board-area'].scrollTop,120);
});

test('phone single hand exposes later cards and its contextual button charges the selected card',async()=>{
 const s=e.createGame([target,target],{seed:2020});s.players[0].hand.push(...s.players[0].deck.splice(0,6));const h=harness(s,{mobile:true}),uid=s.players[0].hand.at(-1).uid;
 assert.equal((h.root.innerHTML.match(/class="hand-shelf-card /g)||[]).length,11);assert.ok(h.root.innerHTML.includes(`data-focus-key="shelf-${uid}"`));assert.equal(s.actions,0);
 await h.click('hand-card',{uid});await h.click('manual-primary',{context:h.read('manualUI.context')});assert.ok(s.players[0].mana.some(x=>x.uid===uid));assert.equal(h.read('manualUI.mobilePanel'),'closed');
});

test('mandatory effect choices can be viewed on the board, paged and chosen with their original engine ids',async()=>{
 const s=setup();s.players[0].hand.push(inst('dm23bd4-008'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));assert.equal(s.decision.type,'manaTop');const h=harness(s,{mobile:true}),before=s.actions;
 assert.equal(h.read('manualUI.mobilePanel'),'actions');await h.click('manual-panel-toggle');assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.equal(s.actions,before);
 await h.click('manual-open-actions');await h.click('manual-choice-page',{page:'1'});const choiceButtons=[...h.root.innerHTML.matchAll(/<button class="choice-card"[^>]*data-index="(\d+)"/g)];assert.ok(choiceButtons.length<=4);assert.ok(choiceButtons.length>0);
 const id=Number(choiceButtons.at(-1)[1]),a=e.getLegalActions(s).find(a=>a.id===id),selected=s.players[0].mana.find(x=>x.uid===a.uid);await h.click('battle-step',{index:String(id)});assert.equal(s.players[0].deck[0].uid,selected.uid);assert.equal(s.actions,before+1);assert.equal(h.read('manualUI.mobilePanel'),'closed');
});

test('all dense board cards remain in the overview and a paged enlargement can select the last attacker',async()=>{
 const s=setup();give(s,0,'battle',Array(17).fill('dm01-108'));s.phase='attack';const h=harness(s,{mobile:true}),uid=s.players[0].battle.at(-1).uid;
 assert.ok(h.root.innerHTML.includes('data-fit-count="17"'));for(const x of s.players[0].battle)assert.ok(h.root.innerHTML.includes(`data-visual-key="creature:0:${x.uid}"`));
 await h.click('manual-field',{player:'0',page:'4'});assert.ok(h.read('dialog.open'));assert.ok(h.read('dialog.innerHTML').includes(uid));await h.click('manual-creature',{player:'0',uid});assert.equal(h.read('dialog.open'),false);assert.equal(h.read('manualUI.attacker'),uid);assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.equal(s.actions,0);
});

test('shelf selection reopens the same card, clearing removes placement cues, and the last card in a long shelf remains usable',async()=>{
 const s=e.createGame([target,target],{seed:2020});s.players[0].hand.push(...s.players[0].deck.splice(0,7));const shelf={scrollLeft:480},h=harness(s,{mobile:true,scrollers:{'.hand-shelf-cards':shelf}}),before=structuredClone(s),uid=s.players[0].hand.at(-1).uid;
 let html=h.root.innerHTML;Object.defineProperty(h.root,'innerHTML',{get:()=>html,set:value=>{html=value;shelf.scrollLeft=0;}});
 assert.ok(h.root.innerHTML.includes(`data-focus-key="shelf-${uid}"`));await h.click('hand-card',{uid});assert.equal(h.read('manualUI.mobilePanel'),'card');assert.ok(h.root.innerHTML.includes('hand-mana-target'));assert.deepEqual(s,before);
 assert.equal(shelf.scrollLeft,480);await h.click('manual-panel-toggle');await h.click('hand-card',{uid});assert.equal(shelf.scrollLeft,480);assert.equal(h.read('selectedHand'),uid);assert.equal(h.read('manualUI.mobilePanel'),'card');assert.deepEqual(s,before);
 await h.click('manual-clear-hand');assert.equal(h.read('selectedHand'),null);assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.ok(!h.root.innerHTML.includes('hand-mana-target'));assert.equal(shelf.scrollLeft,480);assert.deepEqual(s,before);
});

test('twinpact face tabs alter only preview and the chosen spell executes only after pressing its legal action',async()=>{
 const s=setup();give(s,0,'hand',['dm22ex1-030']);give(s,0,'mana',Array(3).fill('dm01-097'));const h=harness(s,{mobile:true}),uid=s.players[0].hand[0].uid;
 await h.click('hand-card',{uid});assert.equal(h.read('manualUI.handFace'),1);assert.ok(h.root.innerHTML.includes('hand-spell-target'));assert.equal(s.actions,0);
 await h.click('manual-hand-face',{face:'0'});assert.equal(s.actions,0);assert.ok(!h.root.innerHTML.includes('hand-spell-target'));await h.click('manual-hand-face',{face:'1'});assert.equal(s.actions,0);
 const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.face===1);await h.click('battle-step',{index:String(a.id)});assert.equal(s.actions,1);assert.equal(h.read('selectedHand'),null);assert.equal(s.players[0].battle.length,0);assert.ok(s.players[0].mana.some(x=>x.uid===uid));
});

test('an inspected hand card stays readable while the opponent acts, then closes if that card leaves the hand',async()=>{
 const s=e.createGame([target,target],{seed:2020,first:1}),h=harness(s,{mobile:true}),uid=s.players[0].hand[0].uid;
 await h.click('hand-card',{uid});assert.equal(h.read('manualUI.mobilePanel'),'card');assert.ok(h.root.innerHTML.includes('相手の操作中'));
 e.step(s,e.chooseAI(s));h.read('render()');assert.equal(h.read('manualUI.mobilePanel'),'card');assert.equal(h.read('selectedHand'),uid);assert.ok(h.root.innerHTML.includes('hand-inspector'));
 s.players[0].grave.push(...s.players[0].hand.splice(s.players[0].hand.findIndex(x=>x.uid===uid),1));s.actions++;h.read('render()');assert.equal(h.read('selectedHand'),null);assert.equal(h.read('manualUI.mobilePanel'),'closed');
});
test('mobile extra methods exposes a legal PerfectDarkness grave cast and begins its actual modal effect',async()=>{const s=setup();give(s,0,'grave',['dmrp12-s08']);const h=harness(s,{mobile:true});await h.click('manual-extra-methods');assert.ok(h.read('dialog.open'));assert.match(h.read('dialog.innerHTML'),/墓地から絶望と反魂と滅殺の決断を唱える/);const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.origin==='grave');await h.click('battle-step',{index:String(a.id)});assert.equal(s.decision.task.op,'s6Modes');assert.equal(s.players[0].grave.length,0);assert.ok(h.root.innerHTML.includes('同じ効果も選べます'));});
test('Baraghiara can use Rinne from the main controls after a Sympathy summon with eight mana',async()=>{
 const id='dmrp08-mh05',nature='dm01-108';
 for(const layout of [{landscape:true},{mobile:true},{}]){
  const s=setup(),own=s.players[0];
  s.turn=11;s.round=6;
  give(s,0,'mana',Array(8).fill(nature));
  give(s,0,'hand',[id]);
  give(s,0,'battle',['dmrp03-s09','dmrp04m-060']);
  own.mana[0].tapped=true;
  const source=own.hand[0],originalMana=own.mana.slice(),h=harness(s,{...layout,autoPay:false});
  const finishPayment=async()=>{
   while(s.decision?.type==='manaPayment'){
    const actions=e.getLegalActions(s),next=actions.find(a=>a.kind==='confirmMana')??
     actions.find(a=>a.kind==='selectMana'&&!s.decision.selected.includes(a.uid));
    assert.ok(next);
    await h.click('battle-step',{index:String(next.id)});
   }
  };
  await h.click('hand-card',{uid:source.uid});
  const summon=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===source.uid&&a.face===0);
  assert.equal(summon.cost,5);
  await h.click('battle-step',{index:String(summon.id)});
  assert.equal(s.decision.type,'manaPayment');
  await finishPayment();
  assert.ok(own.battle.includes(source));
  assert.equal(own.hand.length,0);
  assert.ok(originalMana.every(x=>!x.tapped));
  assert.equal(own.mana.length,8);
  assert.doesNotMatch(h.root.innerHTML,/<details class="manual-extra">/);

  const expected='天上天下輪廻独尊を輪廻∞で唱える · 8マナ';
  const controls=layout.mobile?h.root.innerHTML.split('class="manual-mobile-dock"')[1]:h.root.innerHTML;
  const rinneButton=/<button[^>]*data-action="manual-zone-choice" data-context="([^"]+)" data-index="(\d+)"[^>]*>([^<]+)<\/button>/;
  const direct=controls.match(rinneButton);
  assert.ok(direct?.[0].includes(expected));
  await h.click('manual-creature',{player:'0',uid:source.uid});
  assert.ok(h.read('dialog.open'));
  const status=h.read('dialog.innerHTML').match(rinneButton);
  assert.ok(status?.[0].includes(expected));

  const useStatus=!layout.mobile&&!layout.landscape;
  if(!useStatus)await h.click('close-dialog');
  const [,context,index]=useStatus?status:direct;
  const top=own.deck[0];
  await h.click('manual-zone-choice',{context,index});
  assert.equal(h.read('dialog.open'),false);
  assert.equal(s.decision.type,'manaPayment');
  assert.equal(s.decision.cost,8);
  assert.ok(originalMana.every(x=>!x.tapped));
  await finishPayment();
  assert.ok(originalMana.every(x=>x.tapped));
  assert.ok(own.battle.includes(source));
  assert.ok(own.mana.includes(top));
  assert.equal(e.power(source,false,s),25000);
  assert.ok(!h.root.innerHTML.includes(expected));
 }
});

test('mobile extra methods exposes Vamiria hyper activation, including its actual tap-cost choice',async()=>{const s=setup();give(s,0,'battle',['dm24ex1-028','dmr01-056']);const h=harness(s,{mobile:true});await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/ハイパー化する/);const a=e.getLegalActions(s).find(a=>a.kind==='hyper');await h.click('battle-step',{index:String(a.id)});assert.equal(s.decision.task.op,'hyperCost');});
test('Surfer/Boil face tabs, target details and physical charger completion work on each manual layout',async()=>{
 for(const layout of[{mobile:true},{landscape:true},{}]){
  const s=setup();give(s,0,'hand',['dm26ex4-074']);give(s,1,'battle',['dmsd21-011','dm14-004']);const uid=s.players[0].hand[0].uid,victim=s.players[1].battle[0].uid,h=harness(s,layout);await h.click('hand-card',{uid});assert.match(h.root.innerHTML,/アクア・サーファー/);await h.click('manual-hand-face',{face:'0'});assert.equal(s.actions,0);await h.click('manual-hand-face',{face:'1'});assert.equal(s.actions,0);assert.match(h.root.innerHTML,/ボイル・チャージャー/);
  const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===uid&&a.face===1);await h.click('battle-step',{index:String(a.id)});assert.equal(s.decision.type,'effect');assert.ok(!s.decision.targets.some(c=>c.cardId==='dm14-004'));const next=e.getLegalActions(s).find(a=>a.targets.some(t=>t.uid===victim)),context=h.read('manualModel(battle.state,manualUI).context');await h.click('manual-choice-detail',{index:String(next.id),context});assert.match(h.read('dialog.innerHTML'),/ジェニーの黒像/);await h.click('close-dialog');await h.click('battle-step',{index:String(next.id)});assert.ok(s.players[1].grave.some(x=>x.uid===victim));assert.ok(s.players[0].mana.some(x=>x.uid===uid));assert.deepEqual(h.errors,[]);
 }
});
test('Koikoi invasion declares and evolves through actual mobile controls over a non-Command attacker',async()=>{
 const s=setup();give(s,0,'battle',['dm01-083']);give(s,0,'hand',['dmr18-050']);s.phase='attack';const base=s.players[0].battle[0].uid,h=harness(s,{mobile:true}),attack=e.getLegalActions(s).find(a=>a.kind==='attack'&&a.target==='player');await h.click('battle-step',{index:String(attack.id)});await h.click('manual-primary',{context:h.read('manualUI.context')});assert.equal(s.decision.task.op,'g23_Declare');
 for(let n=0;n<2;n++){const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true);await h.click('battle-step',{index:String(a.id)});}assert.ok(s.players[0].battle.some(x=>x.cardId==='dmr18-050'&&x.under[0].uid===base));assert.deepEqual(h.errors,[]);
});
test('Bolshack OVER hyper selects two creatures through real mobile, landscape and desktop controls',async()=>{
 for(const layout of[{mobile:true},{landscape:true},{}]){
  const s=setup();give(s,0,'battle',['dm24rp2-OR1','dm01-108','dm01-097']);const h=harness(s,layout);await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/OVERハイパー化する/);const a=e.getLegalActions(s).find(a=>a.kind==='hyper');await h.click('battle-step',{index:String(a.id)});assert.match(h.root.innerHTML,/0 \/ 2体/);const donors=s.players[0].battle.slice(1).map(x=>x.uid);
  for(const [i,uid] of donors.entries()){const next=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===uid);await h.click('battle-step',{index:String(next.id)});if(i===0){assert.match(h.root.innerHTML,/1 \/ 2体/);assert.ok(s.players[0].battle.every(x=>!x.tapped));}}
  assert.equal(s.players[0].battle[0].hyperActive,true);assert.equal(e.power(s.players[0].battle[0],false,s),11000);assert.equal(s.players[0].battle.filter(x=>x.tapped).length,2);assert.deepEqual(h.errors,[]);
 }
});
test('Bolshack top-deck choice has working card details and deploys the selected physical card',async()=>{
 const s=setup();give(s,0,'battle',['dm24rp2-OR1']);give(s,0,'deck',['dm01-097','dm01-108','dm01-108']);s.phase='attack';e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'&&a.target==='player'));const uid=s.players[0].deck[0].uid,h=harness(s,{mobile:true}),a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true),before=structuredClone(s),context=h.read('manualModel(battle.state,manualUI).context');await h.click('manual-choice-detail',{index:String(a.id),context});assert.match(h.read('dialog.innerHTML'),/能力文/);assert.deepEqual(s,before);await h.click('close-dialog');await h.click('battle-step',{index:String(a.id)});assert.ok(s.players[0].battle.some(x=>x.uid===uid));assert.ok(!s.players[0].g34Protected?.length);
});
test('mobile extra methods exposes Crossfire G-zero from mana and executes that exact permission',async()=>{const s=setup();give(s,0,'battle',['dm24ex1-023','dmrp06-025','dmrp06-025','dmex18-029']);s.players[0].battle[0].hyperActive=true;give(s,0,'mana',['dm23ex1-011']);const uid=s.players[0].mana[0].uid,h=harness(s,{mobile:true});await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/G・ゼロ/);const a=e.getLegalActions(s).find(a=>a.origin==='mana'&&a.freeSummon==='G・ゼロ');await h.click('battle-step',{index:String(a.id)});assert.ok(s.players[0].battle.some(x=>x.uid===uid));});
test('the actual zone dialog hides opposing crystal mana identities while allowing its owner to inspect them',async()=>{const s=setup();for(const p of[0,1]){give(s,p,'mana',['dm23ex3-024']);s.players[p].mana[0].faceDown=true;}const h=harness(s,{mobile:true});await h.click('zone-detail',{player:'1',zone:'mana'});assert.match(h.read('dialog.innerHTML'),/裏向きのマナ/);assert.ok(!h.read('dialog.innerHTML').includes('インカ'));assert.ok(!h.read('dialog.innerHTML').includes('dm23ex3-024'));await h.click('zone-detail',{player:'0',zone:'mana'});assert.match(h.read('dialog.innerHTML'),/裏向き：清浄のカルマ インカ/);});
test('mobile Gio inspection exposes reveal reduction and executes selected reveals and evolution through real buttons',async()=>{const s=setup();give(s,0,'mana',Array(8).fill('dm01-075'));give(s,0,'battle',['dm01-075']);give(s,0,'hand',['dmex17-105','dmrp09-s03']);const h=harness(s,{mobile:true}),uid=s.players[0].hand[0].uid;await h.click('hand-card',{uid});assert.match(h.root.innerHTML,/手札を公開して軽減する/);const a=e.getLegalActions(s).find(x=>x.alternative==='gio');await h.click('battle-step',{index:String(a.id)});assert.equal(s.decision.task.op,'g20Gio');assert.match(h.root.innerHTML,/召喚コストを軽減/);for(const value of[s.players[0].hand[1].uid,false,s.players[0].battle[0].uid]){const i=s.decision.choices.findIndex(c=>c.value===value),a=e.getLegalActions(s).find(a=>a.choice===i);assert.ok(a);await h.click('battle-step',{index:String(a.id)});}assert.equal(s.players[0].battle[0].cardId,'dmex17-105');assert.equal(s.players[0].mana.filter(x=>x.tapped).length,8);});
test('mobile Gate displays selection progress and commits both blockers only after both choices',async()=>{const s=setup();give(s,0,'hand',['dm16-007','dmrp05-002','dm22ex1-062']);const [g,a,v]=s.players[0].hand,h=harness(s,{mobile:true});const play=e.getLegalActions(s).find(a=>a.uid===g.uid&&a.kind==='play');await h.click('battle-step',{index:String(play.id)});for(const [i,uid]of[a.uid,v.uid].entries()){assert.match(h.root.innerHTML,new RegExp(i+' / 2体'));const choice=s.decision.choices.findIndex(c=>c.value===uid),action=e.getLegalActions(s).find(a=>a.choice===choice);await h.click('battle-step',{index:String(action.id)});if(i===0)assert.equal(s.players[0].battle.length,0);}assert.equal(s.players[0].battle.length,2);assert.equal(s.decision,null);assert.match(h.root.innerHTML,/星門の精霊アケルナル/);});
test('mobile board taps execute Guardman as a legal defensive action without opening a blocking window',async()=>{const s=setup();s.active=1;give(s,1,'battle',['dm01-108']);give(s,0,'battle',['dm01-075','dmrp01-027']);const [target,guard]=s.players[0].battle;target.tapped=true;s.phase='attack';e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'&&a.target===target.uid));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/ガードマン/);await h.click('manual-creature',{uid:guard.uid,player:'0'});assert.equal(guard.tapped,true);assert.ok(s.players[0].battle.some(x=>x.uid===target.uid));assert.ok(s.log.some(x=>x.type==='guardman'));assert.ok(!s.log.some(x=>x.type==='block'));});
test('mobile dormant Hercules displays as a seed and exposes its one mana summon through the existing methods picker',async()=>{const s=setup();give(s,0,'battle',['dm22rp2-S8']);s.players[0].mana.push(inst('dmrp04m-060'));const uid=s.players[0].mana.at(-1).uid,h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/タマシード/);await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/ヘラクレスでマナの/);const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===uid&&a.manaPermit?.startsWith('g16:'));await h.click('battle-step',{index:String(a.id)});assert.ok(s.players[0].battle.some(x=>x.uid===uid));assert.ok(!e.getLegalActions(s).some(a=>a.manaPermit?.startsWith('g16:')));});
test('mobile Kiyonaga choices select all revealed cards before executing any through real buttons',async()=>{const s=setup();give(s,0,'deck',['dm23rp3-013','dmex16-081','dm24ex2-096','dm01-108','dm01-108','dm01-108','dm01-108']);s.extTasks=[{op:'g21KiyoReveal',p:0,source:'dm24rp4-S11'}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true}),first=s.players[0].deck[0].uid;assert.match(h.root.innerHTML,/使うコスト9以下のエレメント/);const choose=async value=>{const i=s.decision.choices.findIndex(x=>x.value===value),a=e.getLegalActions(s).find(a=>a.choice===i);assert.ok(a);await h.click('battle-step',{index:String(a.id)});};await choose(first);assert.equal(s.players[0].battle.length,0);assert.match(h.root.innerHTML,/1枚選択/);await choose(null);assert.equal(s.players[0].g21Holding.length,1);await choose(first);assert.ok(s.players[0].battle.some(x=>x.uid===first));assert.equal(s.players[0].mana.at(-1).cardId,'dm24ex2-096');});
test('mobile Shutter highlights only legal Doki targets and commits a two-body selection together',async()=>{const s=setup();give(s,1,'battle',['dm23rp3-013','dm23rp3-013','dm01-075']);s.extTasks=[{op:'g21Shutter',p:0,source:'dmex06-024',selected:[]}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true}),[a,b,c]=s.players[1].battle;assert.match(h.root.innerHTML,/0 \/ 2体/);assert.equal(manual.boardChoice(s,{},1,'battle',c.uid),null);await h.click('manual-creature',{uid:a.uid,player:'1'});assert.equal(a.tapped,false);assert.match(h.root.innerHTML,/1 \/ 2体/);await h.click('manual-creature',{uid:b.uid,player:'1'});assert.equal(a.tapped,true);assert.equal(b.tapped,true);assert.equal(c.tapped,false);});
test('mobile Fortress allows choosing each shield from the board and does not move them until confirmation',async()=>{const s=setup();s.extTasks=[{op:'g21Fortress',p:0,source:'dm22ex1-098',selected:[]}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true}),uid=s.players[1].shields[0].uid,a=manual.boardChoice(s,{},1,'shields',uid);assert.ok(a);await h.click('battle-step',{index:String(a.id)});assert.equal(s.players[1].shields.length,5);assert.match(h.root.innerHTML,/1 \/ 3つ/);const i=s.decision.choices.findIndex(c=>c.value===null),done=e.getLegalActions(s).find(a=>a.choice===i);await h.click('battle-step',{index:String(done.id)});assert.equal(s.players[1].shields.length,4);assert.equal(s.players[1].grave.length,1);});
test('mobile Boji selects hand and grave separately before deploying either and shows a two-body progress count',async()=>{const s=setup();give(s,0,'hand',['dm23rp3-061']);give(s,0,'grave',['dm24rp4-056']);s.extTasks=[{op:'g19BojiSelect',p:0,source:'dm23rp3-S06',selected:[]}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true}),choose=async uid=>{const i=s.decision.choices.findIndex(x=>x.value===uid),a=e.getLegalActions(s).find(a=>a.choice===i);await h.click('battle-step',{index:String(a.id)});};assert.match(h.root.innerHTML,/0 \/ 2体/);await choose(s.players[0].hand[0].uid);assert.equal(s.players[0].battle.length,0);assert.match(h.root.innerHTML,/1 \/ 2体/);await choose(s.players[0].grave[0].uid);assert.equal(s.players[0].battle.length,2);assert.ok(s.players[0].battle.every(x=>e.effectiveCard(x,s).blocker));});
test('mobile UltraSaver can select its legal protecting creature directly on the board',async()=>{const s=setup();s.active=1;give(s,0,'battle',['dm23rp4-033','dm23rp3-061']);s.extTasks=[{op:'s6Bounce',p:1,source:'dm23rp4-033'}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const target=s.players[0].battle[1].uid,i=s.decision.choices.findIndex(x=>x.value===target);e.step(s,e.getLegalActions(s).find(a=>a.choice===i));const saver=s.players[0].battle[0].uid,h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/ウルトラ・セイバー/);await h.click('manual-creature',{uid:saver,player:'0'});assert.ok(s.players[0].grave.some(x=>x.uid===saver));assert.ok(s.players[0].battle.some(x=>x.uid===target));});
test('mobile Mekraid displays both Twinpact execution labels and executes the selected spell face through the real control',async()=>{const s=setup();give(s,0,'deck',['dm23rp4-005','dm23rp3-061','dm24rp4-056','dm01-108','dm01-108']);s.extTasks=[{op:'g19MekraidLook',p:0,source:'dm23rp2-012'}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true}),uid=s.players[0].deck[0].uid;assert.match(h.root.innerHTML,/豪龍の記憶/);assert.match(h.root.innerHTML,/ドラン・ゴル・ゲルス/);const i=s.decision.choices.findIndex(x=>x.value?.uid===uid&&x.value.face===1),a=e.getLegalActions(s).find(a=>a.choice===i);await h.click('battle-step',{index:String(a.id)});assert.equal(s.players[0].shields.at(-1).g19ShieldST,0);assert.ok(s.players[0].grave.some(x=>x.uid===uid));assert.equal(s.players[0].battle.length,0);});
test('mobile number declaration renders editable input and executes custom37 or infinity with undo',async()=>{for(const number of['37','∞']){const s=setup();s.players[0].hand.push(inst('dm24rp4-002'));actMagic(s);const input={value:number},h=harness(s,{mobile:true,scrollers:{'#manual-number':input}});assert.match(h.root.innerHTML,/宣言する数字/);assert.match(h.root.innerHTML,/manual-number-submit/);const a=e.getLegalActions(s)[0];await h.click('manual-number-submit',{index:String(a.id)});assert.equal(s.extLimits[0].cost,number==='∞'?'∞':37);assert.match(s.log.at(-1).text,new RegExp(number));await h.click('undo-battle');assert.equal(h.read('battle.state.decision.task.op'),'g9Number');}function actMagic(s){e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.cardId==='dm24rp4-002'));}});
test('mobile Hime friend tap and opponent multi-element bounce are selectable directly from board',async()=>{const s=setup();give(s,0,'battle',['dm23rp2-059']);give(s,1,'battle',['dm01-108','dm23rp1-013']);s.players[0].hand.push(inst('dm23rp2-013'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.cardId==='dm23rp2-013'));const h=harness(s,{mobile:true});await h.click('manual-creature',{uid:s.players[0].battle[0].uid,player:'0'});assert.equal(s.players[0].battle[0].tapped,true);assert.equal(s.decision.task.op,'g9Bounce');const ids=s.players[1].battle.map(x=>x.uid);await h.click('manual-creature',{uid:ids[0],player:'1'});assert.equal(s.players[1].battle.length,2);await h.click('manual-creature',{uid:ids[1],player:'1'});assert.equal(s.players[1].battle.length,0);assert.equal(s.extSpells.length,0);});
test('mobile HyperEnergy selects distinct-cost creatures on board and commits colored payment with undo',async()=>{const s=setup();give(s,0,'battle',['dm23sd1-014','dm23rp3-005']);give(s,0,'mana',['dm01-097']);give(s,0,'hand',['dm24rp4-040']);const start=e.getLegalActions(s).find(a=>a.alternative==='hyperEnergy'),h=harness(s,{mobile:true});await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.match(h.root.innerHTML,/ハイパーエナジーで召喚/);await h.click('battle-step',{index:String(start.id)});for(const x of [...s.players[0].battle])await h.click('manual-creature',{uid:x.uid,player:'0'});assert.ok(s.players[0].battle.every(x=>!x.tapped));const done=e.getLegalActions(s).find(a=>a.kind==='extended'&&s.decision.choices[a.choice].value===false);await h.click('battle-step',{index:String(done.id)});assert.ok(s.players[0].battle.filter(x=>x.cardId!=='dm24rp4-040').every(x=>x.tapped));assert.equal(s.players[0].battle.at(-1).cardId,'dm24rp4-040');await h.click('undo-battle');assert.equal(h.read('battle.state.decision.task.op'),'g7Energy');assert.equal(h.read('battle.state.players[0].mana[0].tapped'),false);});
test('mobile Val-Bolshack selects own and opposing creatures on board; immunity is visible in active effects',async()=>{const s=setup();give(s,0,'battle',['dm23sd1-014']);give(s,1,'battle',['dm01-108']);s.players[0].battle[0].tapped=true;s.players[0].hand.push(inst('dm23rp3-005'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));s.g7NoLose=[{p:0}];const h=harness(s,{mobile:true}),own=s.players[0].battle[0],opp=s.players[1].battle[0];assert.match(h.root.innerHTML,/終極宣言でゲームに負けない/);await h.click('manual-creature',{uid:own.uid,player:'0'});await h.click('manual-creature',{uid:opp.uid,player:'1'});const choose=bool=>e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===bool);await h.click('battle-step',{index:String(choose(false).id)});await h.click('battle-step',{index:String(choose(true).id)});assert.equal(own.tapped,false);assert.equal(opp.tapped,true);});
test('mobile W Mekraid renders2-card progress and executes visible choice actions without changing hand shelf layout',async()=>{const s=setup();give(s,0,'deck',['dmr06-v01','dm23ex1-010',...Array(6).fill('dm01-108')]);give(s,0,'hand',['dm23ex1-007']);const a=e.getLegalActions(s).find(a=>a.kind==='play');e.step(s,a);resolveKeyword(s);const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/2枚まで先に選び/);assert.match(h.root.innerHTML,/0 \/ 2枚/);assert.match(h.root.innerHTML,/choice-thumb/);const select=e.getLegalActions(s).find(a=>a.cardId==='dmr06-v01');await h.click('battle-step',{index:String(select.id)});assert.match(h.root.innerHTML,/1 \/ 2枚/);assert.equal(s.decision.task.op,'g12Select');});
test('mobile loss replacement displays the cause, legal sacrifice cards and preserves queued death effects',async()=>{const s=setup();give(s,0,'battle',['dmr09-s07']);give(s,0,'deck',['dm01-108']);s.extTasks=[{op:'draw',p:0,source:'dmr09-s07',n:1}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/敗北を置き換える効果を選ぶ/);assert.match(h.root.innerHTML,/山札が0枚のまま/);assert.match(h.root.innerHTML,/かわりに破壊/);const use=e.getLegalActions(s)[0];await h.click('battle-step',{index:String(use.id)});assert.equal(s.winner,1);assert.ok(!s.g12NoLose?.length);});

test('mobile Dedodam selection uses the real application to allocate distinct hand and mana cards',async()=>{const s=setup();give(s,0,'deck',['dmrp17-s07','dmrp17-km2','dmrp17-029',...Array(6).fill('dm01-108')]);give(s,0,'hand',['dmbd10-010']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/上3枚から手札/);const first=e.getLegalActions(s).find(a=>a.cardId==='dmrp17-s07');await h.click('battle-step',{index:String(first.id)});assert.match(h.root.innerHTML,/マナに置くカード/);const mana=e.getLegalActions(s).find(a=>a.cardId==='dmrp17-km2');await h.click('battle-step',{index:String(mana.id)});assert.equal(s.players[0].hand.at(-1).cardId,'dmrp17-s07');assert.equal(s.players[0].mana.at(-1).cardId,'dmrp17-km2');assert.deepEqual(s.players[0].g2Protected,[]);});
test('mobile SSS invasion renders declaration and resolves the chosen card while retaining hand scrolling',async()=>{const s=setup();give(s,0,'battle',['dmbd10-010']);give(s,0,'hand',['dmbd10-002']);s.phase='attack';e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/SSS級侵略を宣言/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label==='宣言する').id)});assert.match(h.root.innerHTML,/宣言したSSS級侵略を実行/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label.includes('重ねる')).id)});assert.equal(s.players[0].battle[0].cardId,'dmbd10-002');assert.equal(s.players[0].battle[0].under[0].cardId,'dmbd10-010');assert.ok(h.classes.has('manual-playing'));});

test('mobile Jaoumon declarations explain next-turn reverse cost and execute the selected spell',async()=>{const s=setup();give(s,0,'battle',['dmex13-km2']);give(s,0,'hand',['dmrp15-028']);give(s,0,'shields',[]);give(s,0,'deck',Array(12).fill('dm01-108'));s.phase='attack';e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/鬼エンドを宣言/);assert.match(h.root.innerHTML,/次の自分のターンに闇3マナ/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label==='宣言する').id)});assert.match(h.root.innerHTML,/宣言した百鬼の邪王門/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label==='唱える').id)});assert.equal(s.metrics[0].played['dmrp15-028'],1);assert.equal(s.players[0].deck.length,8);assert.ok(h.classes.has('manual-playing'));});
test('mobile Katsuking offers each revealed card, explicit bottom ordering and optional bounce',async()=>{const s=setup();give(s,0,'hand',['dmex15-b002']);give(s,0,'deck',['dmr14-055','dm01-108','dm24rp3-005',...Array(7).fill('dm01-108')]);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/上5枚から公開/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.cardId==='dmr14-055').id)});assert.match(h.root.innerHTML,/山札の下へ置く順序/);for(let i=0;i<3;i++)await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.match(h.root.innerHTML,/手札に戻すクリーチャー/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label==='使わない').id)});assert.equal(s.players[0].hand.at(-1).cardId,'dmr14-055');assert.deepEqual(s.players[0].g3Protected,[]);});

test('mobile Scarlet mana summon is visible in extra methods and executes one exact permission',async()=>{const s=setup();give(s,0,'battle',['dm23rp1-S8']);s.players[0].mana.push(inst('dm22rp1-049'));const uid=s.players[0].mana.at(-1).uid,h=harness(s,{mobile:true});await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/アカネの能力でマナの/);const a=e.getLegalActions(s).find(a=>a.uid===uid&&a.manaPermit?.startsWith('g17:'));await h.click('battle-step',{index:String(a.id)});assert.ok(s.players[0].battle.some(x=>x.uid===uid));assert.ok(!e.getLegalActions(s).some(a=>a.manaPermit?.startsWith('g17:')));});
test('mobile Lake selects two real cards and orders the remaining library cards before revealing hand',async()=>{const s=setup();give(s,0,'hand',['dm23rp3-S02']);give(s,0,'deck',['dm24ex1-007','dm22rp1-049','dm23rp4-030','dm23rp4-057','dm23rp3-007','dm24rp4-021',...Array(5).fill('dm01-108')]);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));resolveKeyword(s);const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/上6枚から手札へ/);for(let i=0;i<2;i++)await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.match(h.root.innerHTML,/山札の下へ置く順序/);for(let i=0;i<3;i++)await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.match(h.root.innerHTML,/手札を1枚見せて/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label==='使わない').id)});assert.equal(s.players[0].hand.length,2);assert.deepEqual(s.players[0].g17Protected,[]);});

test('mobile Gachirobo allows choosing the next creature and retains all three while protecting EX-life',async()=>{const s=setup();give(s,0,'deck',['dmrp17-s11','dmr02-s03','dmx22b-128',...Array(10).fill('dm01-108')]);s.extTasks=[{op:'g10_Robo',p:0,source:'dmr17-s04'}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true}),uid=s.players[0].deck[0].uid;assert.match(h.root.innerHTML,/次に出すクリーチャー/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.cardId==='dmrp17-s11').id)});assert.ok(s.players[0].battle.some(x=>x.uid===uid));assert.match(h.root.innerHTML,/次に出すクリーチャー/);});
test('mobile Orochi offers paid library summons in extra methods and allows reading top card from menu',async()=>{const s=setup();give(s,0,'battle',['dmrp17-s11']);give(s,0,'deck',['dmex02-015',...Array(10).fill('dm01-108')]);const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/山札・マナ・墓地などから使う/);await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/山札の上のカブトリアル/);await h.click('close-dialog');await h.click('manual-options');await h.click('manual-peek-top');assert.match(h.read('dialog.innerHTML'),/ミステリー・ディザスター/);});
test('mobile Mugen2 displays two taps and lets player select its two bodies directly from board',async()=>{const s=setup();give(s,0,'battle',['dm01-108','dm01-108']);give(s,0,'grave',['dmbd22-016']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='mugenStart'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/タップする2体/);assert.match(h.root.innerHTML,/0 \/ 2体/);await h.click('manual-creature',{uid:s.players[0].battle[0].uid,player:'0'});assert.match(h.root.innerHTML,/1 \/ 2体/);await h.click('manual-creature',{uid:s.players[0].battle[1].uid,player:'0'});assert.match(h.root.innerHTML,/グラン・ギニョールの効果を選ぶ/);});
test('mobile BigBang replacement lists grave creatures once per draw and resumes after selecting',async()=>{const s=setup();give(s,0,'battle',['dmrp20-s10']);give(s,0,'deck',[]);give(s,0,'grave',['dmr02-s03','dmx22b-128']);s.extTasks=[{op:'draw',p:0,source:'dmrp20-s10',n:2}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/引くかわりに墓地/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.cardId==='dmr02-s03').id)});assert.ok(s.players[0].battle.some(x=>x.cardId==='dmr02-s03'));assert.match(h.root.innerHTML,/残り1回/);});

test('Samurai gears show attachments and paid cross actions can be selected on mobile',async()=>{const s=setup();give(s,0,'battle',['dm23ex1-058','dm23ex1-033']);const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/クロスギア/);h.read('manualUI.mobile=false;render()');await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/にクロス/);const a=e.getLegalActions(s).find(a=>a.kind==='crossGear');await h.click('battle-step',{index:String(a.id)});assert.equal(s.players[0].battle[0].crossedTo.uid,s.players[0].battle[1].uid);assert.match(h.root.innerHTML,/装備：戦術の天才/);assert.equal(s.players[0].mana.filter(x=>x.tapped).length,1);await h.click('manual-field',{player:'0'});assert.match(h.read('dialog.innerHTML'),/クロスギア · 装備：戦術の天才/);});

test('gear hand inspector uses generate and battlefield destination on mobile',async()=>{const s=setup();give(s,0,'hand',['dm23ex1-058']);const x=s.players[0].hand[0],h=harness(s,{mobile:true});await h.click('hand-card',{uid:x.uid});assert.match(h.root.innerHTML,/クロスギア/);assert.match(h.root.innerHTML,/ジェネレートする/);assert.ok(handUI.handCardModel(s,x.uid).destinations.includes('battle'));});

test('mobile Lionel seed inspector uses the correct type and use action without selecting an evolution base',async()=>{const s=setup();give(s,0,'hand',['dmsd20-008','dmrp21-1B']);const h=harness(s,{mobile:true});await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.match(h.root.innerHTML,/タマシードを使う/);assert.match(h.read("art('dmsd20-008')"),/タマシード/);assert.ok(!h.read("art('dmsd20-008')").includes('SPELL'));await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.cardId==='dmsd20-008').id)});assert.match(h.root.innerHTML,/スロットン/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.label.includes('光のコスト7')).id)});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.cardId==='dmrp21-1B').id)});assert.ok(s.players[0].battle.some(x=>x.cardId==='dmrp21-1B'));assert.match(h.root.innerHTML,/S-MAX/);});
test('mobile S-MAX keep-one rule and mandatory Johnny hand loss replacement expose legal choices',async()=>{const s=setup();give(s,0,'battle',['dmrp21-1B']);give(s,0,'hand',['dmrp21-1B']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/S-MAX進化：場に残す1体/);await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.equal(s.players[0].battle.length,1);});

test('mobile Kenji seed search displays live evolution candidates and allows a touch choice',async()=>{const s=setup();give(s,0,'hand',['dmsd20-016']);give(s,0,'deck',['dmex16-077','dm01-108','dm01-083','dm01-108',...Array(10).fill('dm01-108')]);const h=harness(s,{mobile:true});await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.match(h.root.innerHTML,/タマシードを使う/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.cardId==='dmsd20-016').id)});assert.match(h.root.innerHTML,/上4枚から進化/);const a=e.getLegalActions(s).find(a=>a.cardId==='dmex16-077');await h.click('battle-step',{index:String(a.id)});assert.ok(s.players[0].hand.some(x=>x.cardId==='dmex16-077'));});

test('mobile Journey draws then lets the player discard and copy one actual Joker entry ability',async()=>{const s=setup();give(s,0,'hand',['dmex12-s03','dm24ex2-079']);give(s,0,'deck',Array(15).fill('dm01-108'));const h=harness(s,{mobile:true});await h.click('hand-card',{uid:s.players[0].hand[0].uid});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play'&&a.cardId==='dmex12-s03').id)});assert.equal(s.decision.task.op,'discard');const uid=s.players[0].hand.find(x=>x.cardId==='dm24ex2-079').uid;await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='extended'&&s.decision.choices[a.choice].value===uid).id)});assert.match(h.root.innerHTML,/登場時能力を1つ使う/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value?.id==='dm24ex2-079').id)});assert.equal(s.players[0].battle[0].cardId,'dmex12-s03');assert.equal(s.players[0].grave[0].cardId,'dm24ex2-079');});
test('mobile Chicken inspector offers normal and JOE paid summons and keeps horizontal hand controls',async()=>{const s=setup();give(s,0,'hand',['dmrp04s-079']);const h=harness(s,{mobile:true});await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.match(h.root.innerHTML,/J・O・Eで軽減/);const a=e.getLegalActions(s).find(a=>a.alternative==='joe');await h.click('battle-step',{index:String(a.id)});assert.equal(s.players[0].mana.filter(x=>x.tapped).length,4);assert.ok(s.players[0].battle[0].g14Joe.length);assert.ok(h.classes.has('manual-playing'));});
test('mobile G3 grants three targets through direct touches on the own board',async()=>{const s=setup();give(s,0,'battle',['dm01-108','dm01-083']);give(s,0,'hand',['promoy17-057']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));const h=harness(s,{mobile:true});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true).id)});for(const x of [...s.players[0].battle])await h.click('manual-creature',{uid:x.uid,player:'0'});assert.ok(s.players[0].battle.every(x=>e.effectiveCard(x,s).gBreaker));});

test('mobile DOOM hand action shows minimum cost, selects real grave bases and displays the final payment',async()=>{const s=setup();give(s,0,'grave',['dm01-108','dmbd16-008']);give(s,0,'hand',['dm22ex1-007']);const h=harness(s,{mobile:true});await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.match(h.root.innerHTML,/墓地の進化元を選ぶ/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='evolve').id)});assert.match(h.root.innerHTML,/超無限墓地進化/);assert.match(h.root.innerHTML,/1枚・11マナ/);const uid=s.players[0].grave[1].uid;await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='extended'&&s.decision.choices[a.choice].value===uid).id)});assert.match(h.root.innerHTML,/2枚・10マナ/);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='extended'&&s.decision.choices[a.choice].value===false).id)});assert.equal(s.players[0].battle[0].under.length,2);assert.equal(s.players[0].mana.filter(x=>x.tapped).length,10);});
test('mobile Ura replacement exposes five under cards in chosen order and never calls them evolution bases',async()=>{const s=setup();give(s,0,'battle',['dmrp11-s07']);s.players[0].battle[0].under=Array.from({length:5},()=>inst('dm01-108'));const uid=s.players[0].battle[0].uid,h=harness(s,{mobile:true});await h.click('evolution-stack',{uid,player:'0'});assert.match(h.read('dialog.innerHTML'),/下のカード 1/);assert.ok(!h.read('dialog.innerHTML').includes('進化元'));await h.click('close-dialog');s.active=1;give(s,1,'hand',['dm01-027']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='effect'));assert.equal(s.decision.player,0);h.read('render()');await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='replaceUra').id)});assert.match(h.root.innerHTML,/山札の下へ戻す5枚/);for(let n=0;n<5;n++)await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.equal(s.players[0].battle[0].under.length,0);});


test('actual mobile AI controls announce, pause, advance one stage, retain speed and suspend for explanatory dialogs',async()=>{
 const s=e.createGame([target,target],{seed:42,first:1}),h=harness(s,{mobile:true});h.read('scheduleAI()');assert.equal(s.actions,0);assert.match(h.root.innerHTML,/class="ai-playback/);assert.match(h.root.innerHTML,/相手がカードをマナに置きます/);assert.equal(h.timers.size,1);
 const stale=[...h.timers.values()][0];await h.click('manual-ai-pause');assert.equal(h.timers.size,0);stale();assert.equal(s.actions,0);assert.match(h.root.innerHTML,/一時停止中/);
 await h.click('manual-ai-next');assert.equal(s.actions,1);assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.equal(h.timers.size,0);assert.match(h.root.innerHTML,/相手の行動の結果/);
 await h.click('manual-ai-detail');assert.equal(h.read('dialog.open'),true);assert.match(h.read('dialog.innerHTML'),/直前の行動/);await h.click('close-dialog');assert.equal(s.actions,1);assert.equal(h.timers.size,0);
 await h.click('manual-ai-speed',{speed:'fast'});assert.equal(h.read('manualUI.aiSpeed'),'fast');assert.equal(s.actions,1);await h.click('manual-ai-pause');assert.equal(h.timers.size,1);assert.equal(s.actions,1);h.read('aiPlayback.dispose()');
});

test('actual AI stops while hidden and resumes once; undo cancels the old announcement before changing the state',async()=>{
 const s=setup();s.phase='attack';give(s,0,'battle',[]);const h=harness(s,{mobile:true}),end=e.getLegalActions(s).find(a=>a.kind==='endTurn');await h.click('battle-step',{index:String(end.id)});assert.equal(s.active,1);assert.equal(h.timers.size,1);const old=[...h.timers.values()][0];h.read('document.hidden=true;aiPlayback.suspend()');old();assert.equal(s.actions,1);h.read('document.hidden=false;scheduleAI()');assert.equal(h.timers.size,1);await h.click('manual-ai-pause');await h.click('undo-battle');assert.equal(h.read('battle.state.actions'),0);assert.equal(h.read('aiPlayback.snapshot().cue'),null);assert.equal(h.read('aiPlayback.snapshot().paused'),true);old();assert.equal(h.read('battle.state.actions'),0);assert.equal(h.timers.size,0);h.read('aiPlayback.dispose()');
});

test('manual stacked shield button shows public cards and group size without exposing its hidden base',async()=>{const s=setup(),root=s.players[1].shields[0],face=inst('dm24sp1-010');give(s,1,'hand',[]);give(s,1,'deck',[]);attachShield(s.players[1],root.uid,face);const h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/2枚の束/);await h.click('manual-faceup-shields',{player:'1'});assert.ok(h.read('dialog.innerHTML').includes(e.card(face).name));assert.ok(h.read('dialog.innerHTML').includes('2枚の束'));assert.ok(!h.read('dialog.innerHTML').includes(root.uid));assert.ok(!h.read('dialog.innerHTML').includes(e.card(root).name));});

test('contextual phone button advances phases directly and rejects a stale displayed context',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true}),context=h.read('manualUI.context');
 assert.ok(h.root.innerHTML.includes('マナを置かずに進む'));await h.click('manual-primary',{context});assert.equal(s.phase,'main');assert.equal(s.actions,1);
 await h.click('manual-primary',{context});assert.equal(s.phase,'main');assert.equal(s.actions,1);await h.click('manual-primary',{context:h.read('manualUI.context')});assert.equal(s.phase,'attack');assert.equal(s.actions,2);
 await h.click('manual-primary',{context:h.read('manualUI.context')});assert.equal(s.active,1);assert.equal(s.actions,3);
});
test('contextual attack and end turn controls keep optional attacks optional and execute a confirmed move once',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108','dm01-108']);s.phase='attack';const h=harness(s,{mobile:true}),uid=s.players[0].battle[0].uid;
 await h.click('manual-creature',{uid,player:'0'});assert.ok(h.root.innerHTML.includes('攻撃先を選ぶ'));await h.click('manual-clear-attacker');assert.ok(h.root.innerHTML.includes('ターン終了'));assert.equal(s.actions,0);
 await h.click('manual-primary',{context:h.read('manualUI.context')});assert.equal(s.actions,0);assert.ok(h.root.innerHTML.includes('攻撃せずにターンを終了しますか'));await h.click('manual-cancel-end');assert.equal(h.read('manualUI.mobilePanel'),'closed');
 const attack=e.getLegalActions(s).find(a=>a.kind==='attack'&&a.uid===uid);await h.click('battle-step',{index:String(attack.id)});const context=h.read('manualUI.context');assert.equal(s.actions,0);await h.click('manual-primary',{context});assert.equal(s.actions,1);await h.click('manual-primary',{context});assert.equal(s.actions,1);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='noBlock'));h.read('render()');assert.ok(e.getLegalActions(s).some(a=>a.kind==='attack'));await h.click('manual-primary',{context:h.read('manualUI.context')});assert.equal(s.actions,2);const end=h.read('manualUI.confirm');assert.notEqual(end,null);await h.click('manual-confirm-end',{index:String(end),context:h.read('manualUI.context')});assert.equal(s.active,1);assert.equal(s.actions,3);
});

test('side shield picker expands touch targets without exposing facedown cards and previews a legal attack',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);give(s,1,'shields',Array(5).fill(GG));s.phase='attack';const h=harness(s,{mobile:true});await h.click('manual-creature',{uid:s.players[0].battle[0].uid,player:'0'});const before=structuredClone(s);await h.click('manual-shields',{player:'1'});assert.equal(h.read('dialog.open'),true);const html=h.read('dialog.innerHTML');assert.match(html,/shield-picker-grid/);assert.match(html,/シールド1を選ぶ/);for(const x of s.players[1].shields)assert.ok(!html.includes(e.card(x).name));assert.deepEqual(s,before);const a=e.getLegalActions(s).find(a=>a.kind==='attack'&&a.shield===s.players[1].shields[0].uid);await h.click('battle-step',{index:String(a.id)});assert.equal(s.actions,0);assert.equal(h.read('dialog.open'),false);assert.equal(h.read('manualUI.attackChoice.shield'),a.shield);
});
test('expanded shield picker keeps faceup stacked cards visible while hidden root identities stay private',async()=>{
 const s=setup(),root=s.players[0].shields[0],face=inst('dm26rp1-047');attachShield(s.players[0],root.uid,face);const h=harness(s,{mobile:true});await h.click('manual-shields',{player:'0'});const html=h.read('dialog.innerHTML');assert.match(html,/2枚の束/);assert.ok(html.includes(e.card(face).name));assert.ok(!html.includes(e.card(root).name));assert.ok(!html.includes(root.cardId));
});
test('expanded shield picker retains every multi-break combination through pages and accepts only legal actions',async()=>{
 const s=setup();give(s,0,'battle',[GG]);s.phase='attack';e.step(s,e.getLegalActions(s).find(a=>a.kind==='attack'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='noBlock'));assert.equal(s.decision.type,'breakChoice');const h=harness(s,{mobile:true}),before=structuredClone(s);await h.click('manual-shields',{player:'1'});const html=h.read('dialog.innerHTML');assert.match(html,/をブレイク/);assert.deepEqual(s,before);const model=manual.manualShieldModel(s,h.read('manualUI'),1);assert.equal(model.actions.length,e.getLegalActions(s).length);for(const a of model.actions)assert.ok(e.getLegalActions(s).some(x=>JSON.stringify(x)===JSON.stringify(a)));
});

test('manual payment real app waits for explicit selection and confirmation on phone, and unused/used mana can be inspected',async()=>{
 const s=setup();give(s,0,'mana',['dm14-108','dm14-108','dm01-097']);give(s,0,'hand',['dm14-108']);const h=harness(s,{mobile:true,autoPay:false}),[first,second]=s.players[0].mana,play=e.getLegalActions(s).find(a=>a.kind==='play');
 await h.click('battle-step',{index:String(play.id)});assert.equal(s.decision.type,'manaPayment');assert.equal(s.players[0].battle.length,0);assert.ok(s.players[0].mana.every(x=>!x.tapped));assert.match(h.root.innerHTML,/支払うマナを選ぼう/);
 const pick=e.getLegalActions(s).find(a=>a.kind==='selectMana'&&a.uid===second.uid),oldContext=h.read('manualUI.context');await h.click('manual-mana',{index:String(pick.id),context:oldContext});await h.click('manual-mana',{index:String(pick.id),context:oldContext});assert.equal(s.decision.selected.length,1);assert.equal(second.tapped,false);assert.match(h.root.innerHTML,/選択 1 \/ 必要 1マナ/);
 const confirmationContext=h.read('manualUI.context'),confirmation=e.getLegalActions(s).find(a=>a.kind==='confirmMana');await h.click('manual-primary',{context:confirmationContext});await h.click('manual-mana',{index:String(confirmation.id),context:confirmationContext});assert.equal(first.tapped,false);assert.equal(second.tapped,true);assert.equal(s.players[0].battle[0].cardId,'dm14-108');assert.equal(s.actions,1);
 await h.click('zone-detail',{player:'0',zone:'mana'});assert.match(h.read('dialog.innerHTML'),/使用可能/);assert.match(h.read('dialog.innerHTML'),/is-tapped/);assert.match(h.read('dialog.innerHTML'),/未使用/);assert.match(h.read('dialog.innerHTML'),/使用済/);assert.equal(s.actions,1);
});
test('manual payment cancelling through the actual app preserves the full board and the selected hand',async()=>{
 const s=setup();give(s,0,'hand',['dm14-108']);const before=structuredClone(s),h=harness(s,{mobile:true,autoPay:false});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='cancelMana').id)});assert.deepEqual(s,before);assert.equal(s.players[0].hand.length,1);
});

test('the card status dialog opens without moving or attacking, and shows effects, sources and EX Life together',async()=>{
 const s=setup();give(s,0,'battle',[DOGI]);const x=s.players[0].battle[0];x.under=[inst('dm01-108')];x.tapped=true;s.extLimits=[{kind:'attack',reason:'gStrike',player:0,uid:x.uid,incarnation:0,who:s.active,expires:'end'}];const h=harness(s,{mobile:true}),before=structuredClone(s);
 await h.click('manual-creature',{player:'0',uid:x.uid});const html=h.read('dialog.innerHTML');assert.match(html,/カードの状態/);assert.match(html,/タップ中/);assert.match(html,/進化元/);assert.match(html,/G・ストライク/);assert.match(html,/このターン終了まで/);assert.match(html,/能力を見る/);assert.deepEqual(s,before);
});
test('report saving records the last human action and exports diagnostics without account data or an automatic send',async()=>{
 const s=setup();give(s,0,'hand',['dm01-108']);const h=harness(s,{mobile:true,autoPay:false,scrollers:{'#battle-report-note':{value:'確認をお願い'}}});h.read('download=(filename,text)=>{globalThis.capturedDownload={filename,text};};battle.accountSecret="NEVER_EXPORT";');
 await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});const before=structuredClone(s);await h.click('battle-report');assert.match(h.read('dialog.innerHTML'),/送信はされません/);assert.match(h.read('dialog.innerHTML'),/save-duel-summary/);
 assert.equal(h.read('typeof capturedDownload'),'undefined');
 await h.click('save-duel-summary');
 const summary=JSON.parse(h.read('capturedDownload.text'));
 assert.equal(summary.counts.play,1);assert.equal(summary.format,'duema-summary');
 assert.doesNotMatch(h.read('capturedDownload.text'),/NEVER_EXPORT|確認をお願い|dm01-108/);
 await h.click('battle-report');await h.click('save-battle-report');
 const report=battleInsights.decodeBattleData(h.read('capturedDownload.text'));assert.equal(report.note,'確認をお願い');assert.equal(report.format,'duema-battle-report');assert.equal(report.recentActions.at(-1).action.kind,'play');assert.ok(!h.read('capturedDownload.text').includes('NEVER_EXPORT'));assert.deepEqual(s,before);
});
function updateHarness(h,{quota=false,engineVersion=e.ENGINE_VERSION}={}){
 const store=new Map(),navigations=[];h.context.sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(quota)throw Error('quota');store.set(k,v);},removeItem:k=>store.delete(k)};h.context.location.href='https://example.test/duema/?view=battle';h.context.location.assign=url=>navigations.push(url);h.read('appUpdates={snapshot:()=>({available:{version:"0.88.0",engineVersion:'+JSON.stringify(engineVersion)+'}})};');return {store,navigations};
}
test('update preserves an in-progress payment and a draft, and the restored payment remains legal',async()=>{
 const s=setup();give(s,0,'hand',['dm14-108']);const h=harness(s,{mobile:true,autoPay:false});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});
 await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='selectMana'&&e.card(a.cardId).civ==='自然').id)});h.read('edit={id:"draft",name:"編集中",cards:[]};');const {store,navigations}=updateHarness(h),before=structuredClone(s);
 await h.click('apply-update');assert.equal(navigations.length,1);assert.match(navigations[0],/app_update=0.88.0/);const saved=appUpdates.readUpdateResume(h.context.sessionStorage);assert.deepEqual(saved.battle.state,before);assert.equal(saved.edit.name,'編集中');
 h.read('battle=null;edit=null;view="decks";');assert.equal(h.read('restoreUpdatedSession()'),true);assert.deepEqual(JSON.parse(h.read('JSON.stringify(battle.state)')),JSON.parse(JSON.stringify(before)));assert.equal(h.read('edit.name'),'編集中');assert.equal(h.read('battle.state.decision.selected.length'),1);assert.ok(h.read('getLegalActions(battle.state).some(a=>a.kind==="confirmMana")'));assert.ok(store.has(appUpdates.UPDATE_RESUME_KEY));
});
test('update aborts on a failed backup and defers incompatible rules until the battle is finished',async()=>{
 const s=setup(),h=harness(s,{mobile:true}),before=structuredClone(s);let u=updateHarness(h,{quota:true});await h.click('apply-update');assert.equal(u.navigations.length,0);assert.deepEqual(s,before);assert.match(h.read('document.querySelector("#toast").textContent'),/保存できません/);
 u=updateHarness(h,{engineVersion:'future'});await h.click('apply-update');assert.equal(u.navigations.length,0);assert.match(h.read('dialog.innerHTML'),/対戦が終わってから更新/);assert.deepEqual(s,before);
});

test('a real human direct attack records the defeated opponent and its mark appears after returning to selection',async()=>{
 const s=e.createGame([PRESETS[0],target],{seed:707,first:0});
 const own=s.players[0];let attacker;
 for(const zone of ['deck','hand','shields']){const i=own[zone].findIndex(c=>c.cardId==='dm01-097');if(i>=0){attacker=own[zone].splice(i,1)[0];break;}}
 assert.ok(attacker);attacker.entered=0;attacker.tapped=false;own.battle.push(attacker);
 s.players[1].deck.push(...s.players[1].shields.splice(0),...s.players[1].hand.splice(0));s.turn=11;s.phase='attack';
 const ids=e.physicalCards(s).map(c=>c.uid).sort(),h=harness(s,{mobile:true});assert.equal(h.read('saved.defeatedDecks'),undefined);
 const attack=e.getLegalActions(s).find(a=>a.kind==='attack'&&a.uid===attacker.uid&&a.target==='player'&&!a.shield);assert.ok(attack);
 await h.click('battle-step',{index:String(attack.id)});assert.equal(s.winner,null);
 await h.click('manual-confirm-attack',{index:String(attack.id)});assert.equal(s.decision?.type,'block');
 h.read("step(battle.state,getLegalActions(battle.state).find(a=>a.kind==='noBlock'));render()");assert.equal(s.winner,0);
 assert.ok(h.read('isOpponentDefeated(battle.decks[1],saved.defeatedDecks,registry)'));
 assert.deepEqual(e.physicalCards(s).map(c=>c.uid).sort(),ids);
 h.read('saved.defeatedDecks=JSON.parse(JSON.stringify(saved.defeatedDecks));showOpponentPicker()');
 assert.ok(h.read('opponentMark(battle.decks[1])').includes('✓ 撃破済み'));
});

for(const group of ['hero','rival'])test('finished '+group+' battle can change decks, cancel safely and retain the opponent and character rules',async()=>{
 const fixture=JSON.parse(await readFile(new URL('../dist/'+(group==='hero'?'hero':'rival')+'-decks.json',import.meta.url))),registry=createCatalogue(snapshot,data.cards,details);
 const opponent=(group==='hero'?characterChallenges.resolveHeroDecks(fixture,registry):characterChallenges.resolveRivalDecks(fixture,registry))[0];
 const h=harness(e.createGame([PRESETS[0],opponent],{seed:111,first:0,challenge:characterChallenges.challengeOptions(opponent)}),{mobile:true});
 h.context.fixtureOpponent=opponent;
 h.read("saved.decks=[{...structuredClone(PRESETS[0]),id:'deck-a',name:'最初のデッキ'},{...structuredClone(fixtureDecks[0]),id:'deck-b',name:'別のデッキ'},{id:'bad',name:'未完成',cards:[]}];saved.selected='deck-a';battle.decks=structuredClone([saved.decks[0],fixtureOpponent]);battle.challengeId=fixtureOpponent.hero.id;battle.challengeGame='finished';battle.practice=false;battle.state.winner=0;battle.state.reason='勝利';render()");
 assert.match(h.root.innerHTML,/デッキを変えて挑戦/);assert.match(h.root.innerHTML,/この相手との通算/);assert.match(h.root.innerHTML,/このデッキで 1勝 0敗/);
 const before=h.read('JSON.stringify(battle)'),progress=h.read('JSON.stringify(saved.manualResults)');
 await h.click('manual-change-deck');assert.match(h.read('dialog.innerHTML'),/別のデッキ/);assert.match(h.read('dialog.innerHTML'),/data-id="bad"[^>]*\sdisabled(?=[\s>])/);assert.equal(h.read('JSON.stringify(battle)'),before);
 await h.click('close-dialog');assert.equal(h.read('JSON.stringify(saved.manualResults)'),progress);assert.equal(h.read('JSON.stringify(battle)'),before);
 await h.click('manual-change-deck');await h.click('manual-retry-deck',{id:'bad'});assert.equal(h.read('JSON.stringify(battle)'),before);
 await h.click('manual-retry-deck',{id:'deck-b'});
 assert.equal(h.read('battle.decks[0].id'),'deck-b');assert.equal(h.read('saved.selected'),'deck-b');assert.equal(h.read('battle.challengeId'),opponent.hero.id);assert.equal(h.read('battle.state.challenge.heroId'),opponent.hero.id);assert.equal(h.read('battle.state.challenge.seat'),1);assert.equal(h.read('battle.practice'),false);
 assert.equal(h.read('battle.state.winner'),null);assert.equal(h.read('battle.state.actions'),0);assert.equal(h.read('physicalCards(battle.state).length'),80);assert.equal(h.read('JSON.stringify(battle.decks[1])'),JSON.stringify(opponent));assert.equal(h.read('dialog.open'),false);assert.equal(h.read('JSON.stringify(saved.manualResults)'),progress);
 const fresh=h.read('battle.manualGame');await h.click('manual-retry-deck',{id:'deck-a'});assert.equal(h.read('battle.manualGame'),fresh);
 h.read('battle.state.winner=1;render();render()');assert.match(h.root.innerHTML,/1勝 1敗/);assert.match(h.root.innerHTML,/このデッキで 0勝 1敗/);assert.equal(h.read('saved.heroProgress[battle.challengeId].wins'),1);assert.equal(h.read('saved.heroProgress[battle.challengeId].losses'),1);
 h.read('saved=JSON.parse(JSON.stringify(saved));battle.manualResultRecorded=false;battle.challengeRecorded=false;render()');assert.equal(h.read('saved.heroProgress[battle.challengeId].losses'),1);assert.match(h.root.innerHTML,/このデッキで 0勝 1敗/);
});

test('ordinary rematch uses the completed matchup snapshot and finished results cannot be counted twice',async()=>{
 const replay=replayControls();
 const h=harness(e.createGame([PRESETS[0],target],{seed:112,first:0}),{mobile:true,scrollers:replay.fields});
 h.read("battle.decks=structuredClone([PRESETS[0],fixtureDecks[1]]);battle.decks[0].id='played';battle.decks[1].name='実際に戦った相手';battle.state.winner=1;render();selectedOpp='different';saved.selected='different'");
 assert.match(h.root.innerHTML,/このデッキで 0勝 1敗/);const old=h.read('battle.manualGame');
 await h.click('battle-again');assert.notEqual(h.read('battle.manualGame'),old);assert.equal(h.read('battle.decks[0].id'),'played');assert.equal(h.read('battle.decks[1].name'),'実際に戦った相手');assert.equal(h.read('battle.state.challenge'),undefined);assert.equal(h.read('battle.practice'),true);
 const fresh=h.read('battle.manualGame');await h.click('battle-again');assert.equal(h.read('battle.manualGame'),fresh);
 h.read('battle.state.winner=0;render();render()');assert.match(h.root.innerHTML,/1勝 1敗/);assert.ok(h.read('isOpponentDefeated(battle.decks[1],saved.defeatedDecks,registry)'));
 const data=h.read('JSON.stringify(saved.manualResults)');await h.click('manual-replay');assert.equal(replay.range.value,'0');assert.equal(h.read('JSON.stringify(saved.manualResults)'),data);
});

test('zoom preferences survive a real charge and undo, while slider dragging defers only view replacement',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true}),hand=s.players[0].hand[0],a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===hand.uid),before=structuredClone(s);
 assert.ok(h.root.innerHTML.includes('aria-label="カードサイズを調整"'));assert.ok(h.root.innerHTML.includes('場と手札のカードだけを調整'));
 h.read("manualUI.zoom={kind:'cards',profile:'mobile',percent:145,mode:'manual'};manualUI.zoomScroll={board:{left:30,top:80},hand:{left:55,top:10}};manualUI.zoomOpen=true;manualZoomDragging=true;manualUI.logOpen=true;renderManual()");
 assert.equal(h.read('manualZoomRenderQueued'),true);assert.ok(!h.root.innerHTML.includes('manual-side is-open'));assert.deepEqual(s,before);
 h.read('manualZoomDragging=false;manualZoomRenderQueued=false;renderManual()');assert.ok(h.root.innerHTML.includes('manual-side is-open'));assert.deepEqual(s,before);
 await h.click('hand-card',{uid:hand.uid});await h.click('battle-step',{index:String(a.id)});
 assert.equal(h.read('manualUI.zoom.percent'),145);assert.equal(h.read('manualUI.zoomScroll.board.top'),80);assert.equal(h.read('manualUI.zoomScroll.hand.left'),55);
 await h.click('undo-battle');assert.equal(h.read('battle.state.phase'),'charge');assert.equal(h.read('manualUI.zoom.percent'),145);assert.equal(h.read('manualUI.zoomScroll.hand.left'),55);
});

test('Final End buttons deploy hand blockers and retain effect details in portrait, landscape and desktop',async()=>{
 for(const layout of[{mobile:true},{landscape:true},{}]){
  const s=setup(),judge='dm24ex4-012',blocker='dm01-076';give(s,0,'battle',[judge,...Array(9).fill(blocker)]);give(s,0,'hand',[blocker,blocker]);give(s,0,'mana',[]);s.active=1;s.phase='attack';e.step(s,e.getLegalActions(s).find(a=>a.kind==='endTurn'));
  const h=harness(s,layout);assert.match(h.root.innerHTML,/ファイナル・エンド/);assert.match(h.root.innerHTML,/ゲーム中1回/);const use=e.getLegalActions(s).find(a=>a.kind==='extended'&&s.decision.choices[a.choice].value===true);await h.click('battle-step',{index:String(use.id)});
  assert.equal(s.decision.task.op,'g34_Select');assert.match(h.root.innerHTML,/ここまでで確定/);assert.match(h.root.innerHTML,/choice-detail/);
  const first=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value?.uid),context=h.read('manualModel(battle.state,manualUI).context'),before=structuredClone(s);await h.click('manual-choice-detail',{index:String(first.id),context});assert.match(h.read('dialog.innerHTML'),/ブロッカー/);assert.deepEqual(s,before);await h.click('close-dialog');
  const ids=s.players[0].hand.map(x=>x.uid);for(const uid of ids){const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value?.uid===uid);await h.click('battle-step',{index:String(a.id)});}
  assert.equal(s.players[0].battle.length,12);assert.equal(s.extraTurns.length,1);assert.equal(s.phase,'charge');assert.match(h.root.innerHTML,/マナに置く/);assert.deepEqual(h.errors,[]);
 }
});

test('each effect detail opens its ability text without resolving it and returns to the same filtered choice page',async()=>{
 const {eringiEffectOrder}=await import('./choice-detail-fixture.mjs');
 for(const mobile of [false,true]){
  const s=eringiEffectOrder(),h=harness(s,{mobile}),before=structuredClone(s),context=h.read('manualModel(battle.state,manualUI).context');
  h.read("manualUI.filter='エリンギ';manualUI.choicePageSize=1;manualUI.choicePage=1;render()");
  for(const a of e.getLegalActions(s)){
   await h.click('manual-choice-detail',{index:String(a.id),context});assert.equal(h.read('dialog.open'),true);assert.match(h.read('dialog.innerHTML'),/能力文/);assert.ok(h.read('dialog.innerHTML').includes(a.label));assert.match(h.read('dialog.innerHTML'),/効果の選択に戻る/);assert.deepEqual(s,before);
   await h.click('close-dialog');assert.equal(h.read('dialog.open'),false);assert.equal(h.read('manualUI.filter'),'エリンギ');assert.equal(h.read('manualUI.choicePage'),1);assert.deepEqual(s,before);
  }
  await h.click('manual-choice-detail',{index:'999',context});assert.equal(h.read('dialog.open'),false);assert.deepEqual(s,before);
  await h.click('manual-choice-detail',{index:'0',context:'stale'});assert.equal(h.read('dialog.open'),false);assert.deepEqual(s,before);
  const a=e.getLegalActions(s)[0];await h.click('battle-step',{index:String(a.id)});assert.ok(s.actions>before.actions);assert.notDeepEqual(s.decision,before.decision);
 }
});


test('phone landscape uses the desktop controls and rotation preserves the hand selection and full game state',async()=>{
 const moves=[],desktopViewport={scrollLeft:11,scrollTop:23},phoneViewport={scrollLeft:55,scrollTop:0},desktopHand={scrollIntoView:()=>moves.push('desktop'),closest:()=>desktopViewport},phoneHand={scrollIntoView:()=>moves.push('phone'),closest:()=>phoneViewport};
 const scrollers={'.manual-hand-card.is-selected':desktopHand,'.hand-shelf-card.is-selected':phoneHand,'.manual-hand-card.is-selected,.hand-shelf-card.is-selected':phoneHand};
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,scrollers}),before=structuredClone(s),uid=s.players[0].hand[0].uid;
 await h.click('hand-card',{uid});assert.equal(h.read('manualUI.mobilePanel'),'card');
 h.read("window.matchMedia=q=>({matches:q===PHONE_LANDSCAPE_QUERY||q==='(max-width: 850px)'});render()");
 assert.equal(h.read('manualUI.mobile'),false);assert.equal(h.read('manualUI.landscape'),true);assert.deepEqual(moves,['desktop']);assert.equal(h.read('manualUI.zoomScroll.hand.top'),23);assert.equal(h.read('selectedHand'),uid);assert.ok(h.root.innerHTML.includes('class="manual-hand-card'));assert.ok(!h.root.innerHTML.includes('class="play-mana '));assert.deepEqual(s,before);
 h.read("window.matchMedia=q=>({matches:q==='(max-width: 850px)'});render()");assert.equal(h.read('manualUI.mobile'),true);assert.equal(h.read('manualUI.mobilePanel'),'card');assert.deepEqual(moves,['desktop','phone']);assert.equal(h.read('manualUI.zoomScroll.hand.left'),55);assert.ok(h.root.innerHTML.includes('hand-inspector'));assert.equal(h.read('selectedHand'),uid);assert.deepEqual(s,before);
 h.read("window.matchMedia=q=>({matches:q===PHONE_LANDSCAPE_QUERY||q==='(max-width: 850px)'});render()");
 const a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid);await h.click('battle-step',{index:String(a.id)});assert.equal(s.actions,before.actions+1);assert.equal(s.phase,'main');assert.equal(h.read('manualUI.landscape'),true);
});

test('Hyper activation is visible in the own-field header and card status without opening the extra-actions menu',async()=>{
 for(const mobile of[true,false]){const s=setup();give(s,0,'battle',['dm24rp1-S05','dm01-108']);const [source,ally]=s.players[0].battle,h=harness(s,{mobile}),before=structuredClone(s);
  assert.match(h.root.innerHTML,/data-action="manual-hyper-methods"/);assert.match(h.root.innerHTML,/aria-label="ハイパー化"/);
  await h.click('manual-hyper-methods');assert.match(h.read('dialog.innerHTML'),/ハイパー化するクリーチャーを選ぶ/);assert.match(h.read('dialog.innerHTML'),/超霊淵 ヤバーダン＝ロウをハイパー化する/);assert.deepEqual(s,before);
  await h.click('manual-creature',{uid:source.uid,player:'0'});assert.match(h.read('dialog.innerHTML'),/>ハイパー化する</);assert.deepEqual(s,before);
  const a=e.getLegalActions(s).find(a=>a.kind==='hyper');await h.click('battle-step',{index:String(a.id)});assert.equal(s.decision.task.op,'hyperCost');assert.equal(source.hyperActive,undefined);assert.equal(ally.tapped,false);
  const select=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===ally.uid);await h.click('battle-step',{index:String(select.id)});assert.equal(ally.tapped,true);assert.equal(source.tapped,false);assert.equal(e.power(source,false,s),9000);assert.equal(source.hyperActive,true);assert.doesNotMatch(h.root.innerHTML,/data-action="manual-hyper-methods"/);
  await h.click('manual-status',{uid:source.uid,player:'0'});assert.match(h.read('dialog.innerHTML'),/ハイパーモード解放中/);assert.doesNotMatch(h.read('dialog.innerHTML'),/>ハイパー化する</);
 }
});

test('Hyper card status explains unavailable costs, phases, and ignored abilities using legal actions',async()=>{
 for(const mode of['alone','tappedAlly','seedAlly','sealedAlly','opponent','attack','charge','ignored','sealed']){const s=setup();give(s,0,'battle',['dm24rp1-S05','dm01-108']);const [source,ally]=s.players[0].battle;
  if(mode==='alone')s.players[0].battle.pop();if(mode==='tappedAlly')ally.tapped=true;if(mode==='seedAlly')ally.cardId='dmrp21-006';if(mode==='sealedAlly')ally.sealed=true;
  if(mode==='opponent')s.active=1;if(['attack','charge'].includes(mode))s.phase=mode;if(mode==='ignored')give(s,1,'battle',['dmrp15-km1']);if(mode==='sealed')source.sealed=true;
  const h=harness(s,{mobile:true}),before=structuredClone(s);assert.doesNotMatch(h.root.innerHTML,/data-action="manual-hyper-methods"/);await h.click('manual-status',{uid:source.uid,player:'0'});
  assert.match(h.read('dialog.innerHTML'),mode==='ignored'?/能力が無視/:mode==='sealed'?/封印中/:mode==='opponent'?/自分のターン/:['attack','charge'].includes(mode)?/召喚・呪文のステップ/:/現在0体/);assert.doesNotMatch(h.read('dialog.innerHTML'),/>ハイパー化する</);assert.deepEqual(s,before);
 }
});

test('OVER Hyper uses the same visible entry and requires both distinct allies before tapping',async()=>{
 const s=setup();give(s,0,'battle',['dm24rp2-OR1','dm01-108','dm01-097']);const [source,a,b]=s.players[0].battle,h=harness(s,{mobile:true});assert.match(h.root.innerHTML,/data-action="manual-hyper-methods"/);
 await h.click('manual-status',{uid:source.uid,player:'0'});assert.match(h.read('dialog.innerHTML'),/>OVERハイパー化する</);let action=e.getLegalActions(s).find(a=>a.kind==='hyper');await h.click('battle-step',{index:String(action.id)});
 action=e.getLegalActions(s).find(x=>s.decision.choices[x.choice].value===a.uid);await h.click('battle-step',{index:String(action.id)});assert.equal(a.tapped,false);assert.equal(b.tapped,false);assert.ok(!source.hyperActive);
 action=e.getLegalActions(s).find(x=>s.decision.choices[x.choice].value===b.uid);await h.click('battle-step',{index:String(action.id)});assert.ok(source.hyperActive);assert.ok(a.tapped&&b.tapped);assert.equal(source.tapped,false);
});


test('fastest playback speed is selectable, cycles back to normal and remains paused without changing game state',async()=>{
 const s=e.createGame([target,target],{seed:42,first:1}),h=harness(s,{mobile:true});h.read('scheduleAI()');await h.click('manual-ai-pause');await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/data-speed="fastest"/);assert.match(h.read('dialog.innerHTML'),/最速/);
 await h.click('manual-ai-speed',{speed:'fastest'});assert.equal(h.read('manualUI.aiSpeed'),'fastest');assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.equal(h.timers.size,0);assert.equal(s.actions,0);assert.match(h.root.innerHTML,/最速/);
 for(const speed of['normal','slow','fast','fastest']){await h.click('manual-speed');assert.equal(h.read('manualUI.aiSpeed'),speed);assert.equal(h.timers.size,0);assert.equal(s.actions,0);}
 await h.click('manual-ai-pause');assert.equal(h.timers.size,1);assert.equal(s.actions,0);h.read('aiPlayback.dispose()');
});


test('chosen playback speed is saved and applied to new matches, rematches and restored UI preferences',async()=>{
 const s=e.createGame([target,target],{seed:42,first:0}),h=harness(s,{mobile:true});await h.click('manual-ai-speed',{speed:'fastest'});assert.equal(h.read('saved.playbackSpeed'),'fastest');h.read("render=()=>{};scheduleAI=()=>{};beginManualBattle(fixtureDecks[0],fixtureDecks[1],{firstPlayer:0})");assert.equal(h.read('manualUI.aiSpeed'),'fastest');assert.equal(h.read('ensureAIPlayback().snapshot().speed'),'fastest');h.read('battle.state.winner=0;retryManualBattle(battle.decks[0])');assert.equal(h.read('manualUI.aiSpeed'),'fastest');assert.equal(h.read('newBattleUI().aiSpeed'),'fastest');h.read("saved.playbackSpeed='invalid'");assert.equal(h.read('newBattleUI().aiSpeed'),'normal');h.read('aiPlayback?.dispose()');
});


test('manual log filtering searches the full match, loads older matching entries and leaves a paused game untouched',async()=>{
 const s=e.createGame([target,target],{seed:42,first:1});for(let i=0;i<36;i++){s.log.push({player:0,turn:1,type:'attack',text:'攻撃ログ'+i});s.log.push({player:0,turn:1,type:'charge',text:'マナログ'+i});}
 const h=harness(s,{mobile:true});h.read('scheduleAI()');await h.click('manual-ai-pause');await h.click('manual-log');const before=JSON.stringify(s);await h.changeLogFilter('attack');assert.equal(h.read('manualUI.logFilter'),'attack');assert.match(h.read('dialog.innerHTML'),/36件中 20件/);assert.ok(!h.read('dialog.innerHTML').includes('マナログ'));assert.ok(!h.read('dialog.innerHTML').includes('>攻撃ログ0<'));await h.click('manual-log-more');assert.match(h.read('dialog.innerHTML'),/36件中 36件/);assert.match(h.read('dialog.innerHTML'),/>攻撃ログ0</);await h.changeLogFilter('mana');assert.equal(h.read('manualUI.logLimit'),20);assert.ok(!h.read('dialog.innerHTML').includes('攻撃ログ'));assert.equal(JSON.stringify(s),before);assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.equal(h.timers.size,0);await h.click('close-dialog');h.read('aiPlayback.dispose()');
});

test('log report form and screenshot preview keep notes, log filters, private cards and game actions safe on phone and desktop',async()=>{
 for(const mobile of[true,false]){const s=setup();s.log.push({type:'attack',turn:1,player:0,text:'攻撃した'});const h=harness(s,{mobile}),before=JSON.stringify(s);h.read("manualUI.logFilter='attack';manualUI.logLimit=40");await h.click('manual-log');assert.match(mobile?h.read('dialog.innerHTML'):h.root.innerHTML,/manual-bug-report/);await h.click('manual-bug-report');assert.equal(h.read('dialog.open'),true);assert.match(h.read('dialog.innerHTML'),/どのカード/);await h.click('issue-report-preview');assert.match(h.read('dialog.innerHTML'),/issue-card/);assert.equal(JSON.stringify(s),before);
 h.read("screenshotIssue.fields={card:'貴布人 テブルカッケ＝エディ',effect:'超魂Xの効果を使えない',memo:'マナは足りていた',logCount:3}");await h.click('issue-report-preview');assert.match(h.read('dialog.innerHTML'),/報告内容を確認/);assert.match(h.read('dialog.innerHTML'),/この画面のスクショ/);assert.match(h.read('dialog.innerHTML'),/報告文をコピー/);assert.match(h.read('dialog.innerHTML'),/超魂Xの効果を使えない/);assert.match(h.read('dialog.innerHTML'),/攻撃した/);assert.ok(!h.read('dialog.innerHTML').includes('textarea'));await h.click('issue-report-edit');assert.match(h.read('dialog.innerHTML'),/マナは足りていた/);await h.click('issue-report-log');assert.match(h.read('dialog.innerHTML'),/対戦ログ/);assert.equal(h.read('manualUI.logFilter'),'attack');assert.equal(h.read('manualUI.logLimit'),40);assert.equal(JSON.stringify(s),before);
 }
});
test('report handoff only shares edited fields and frozen turn information after an explicit request',async()=>{
 const s=setup(),h=harness(s,{mobile:true,scrollers:{'#battle-report-note':{value:'場を離れない'}}});
 s.log.push({type:'attack',player:0,turn:1,text:'PRIVATE_LOG'});
 h.read(`
  location.origin='https://duema-deck-lab.com';
  globalThis.BroadcastChannel=class {
   constructor(name){globalThis.port=this;this.name=name;}
   postMessage(value){globalThis.sent=value;}
   close(){this.closed=true;}
  };
  window.open=(url,target,options)=>{globalThis.tab={url,target,options}};
  battle.decks=[{name:'PRIVATE_DECK'}];battle.accountSecret='PRIVATE_ACCOUNT';
 `);
 await h.click('manual-bug-report');
 h.read("screenshotIssue.fields={card:'カードA',effect:'能力を使えない',memo:'マナあり',logCount:3};battle.state.actions+=7");
 await h.click('issue-report-preview');
 assert.match(h.read('dialog.innerHTML'),/フォームに引き継ぐ/);
 assert.equal(h.read('typeof port'),'undefined');
 await h.click('issue-open-form',{source:'preview'});
 assert.equal(h.read('typeof sent'),'undefined');
 const url=new URL(h.read('tab.url'),'https://duema-deck-lab.com/');
 assert.equal(url.origin,'https://duema-deck-lab.com');
 assert.equal(url.pathname,'/contact/');
 assert.equal(url.search,'');
 assert.match(url.hash,/^#card-report\?version=[\d.]+&transfer=[a-f0-9-]{36}$/);
 assert.equal(h.read('tab.options'),'noopener,noreferrer');
 h.read("port.onmessage({data:'invalid'})");
 assert.equal(h.read('typeof sent'),'undefined');
 h.read("port.onmessage({data:'ready'})");
 assert.equal(h.read('port.closed'),true);
 const packet=JSON.parse(h.read('JSON.stringify(sent)'));
 assert.equal(packet.card,'カードA');
 assert.equal(packet.problem,'能力を使えない\nマナあり');
 assert.equal(packet.scene,'CPU対戦');
 assert(packet.context.includes('操作 '+(s.actions-7)));
 assert(!JSON.stringify(packet).includes('PRIVATE'));
 give(s,0,'battle',['dm01-108']);
 const active=s.players[0].battle[0];
 active.artId='dm18-138';
 await h.click('manual-status',{player:'0',uid:active.uid});
 assert.match(h.read('dialog.innerHTML'),/data-action="battle-report-card" data-id="dm01-108" data-art-id="dm18-138"/);
 await h.click('battle-report-card',{id:'dm01-108',artId:active.artId});
 assert.match(h.read('dialog.innerHTML'),/data-print="dm18-138"/);
 await h.click('issue-open-form',{source:'note',print:active.artId});
 h.read("port.onmessage({data:'ready'})");
 assert.equal(h.read('sent.number'),'dm18-138');
 assert.equal(h.read('sent.problem'),'場を離れない');
 assert(!h.read('JSON.stringify(sent)').includes('PRIVATE'));
 await h.click('issue-open-form',{source:'note',print:'dmc66-026'});
 h.read("port.onmessage({data:'ready'})");
 assert.equal(h.read('sent.number'),'dm01-108');
 h.read("location.origin='https://atsushisora.github.io';showBattleReport('dm18-138')");
 assert.doesNotMatch(h.read('dialog.innerHTML'),/issue-open-form/);
 assert.match(h.read('dialog.innerHTML'),/number=dm18-138/);
});
test('report preview keeps the captured log context and a different battle starts a fresh report',async()=>{
 const s=setup(),h=harness(s,{mobile:true});await h.click('manual-log');await h.click('manual-bug-report');h.read("screenshotIssue.fields={card:'カードA',effect:'使えない効果',memo:'メモ',logCount:3};battle.state.log.push({type:'attack',turn:1,player:0,text:'報告を開いた後の処理'})");await h.click('issue-report-preview');assert.ok(!h.read('dialog.innerHTML').includes('報告を開いた後の処理'));h.read("battle={...battle,state:structuredClone(battle.state)};startScreenshotIssue()");assert.equal(h.read('screenshotIssue.fields.card'),'');assert.equal(h.read('screenshotIssue.fields.memo'),'');
});

test('opening a public log card returns to the same filtered log and scroll position without a game action',async()=>{
 for(const mobile of[true,false]){const s=setup();give(s,0,'battle',['dm01-108']);s.log.push({type:'play',player:0,turn:1,text:e.card('dm01-108').name+'が登場',cardId:'dm01-108'});const content={scrollTop:124},events={scrollTop:93},h=harness(s,{mobile,scrollers:{'#dialog .dialog-content':content,'.manual-side .manual-log-events':events}}),before=JSON.stringify(s);h.read("manualUI.logFilter='summon';manualUI.logLimit=40");await h.click('manual-log');await h.click('manual-log-card',{id:'dm01-108',logIndex:String(s.log.length-1)});assert.match(h.read('dialog.innerHTML'),/元のログに戻る/);await h.click('close-dialog');assert.equal(h.read('manualUI.logFilter'),'summon');assert.equal(h.read('manualUI.logLimit'),40);assert.equal(JSON.stringify(s),before);assert.equal(mobile?content.scrollTop:events.scrollTop,mobile?124:93);assert.equal(h.read('dialog.open'),mobile);
 }
});

test('mobile Gadget Charger rejects a number below six before accepting a custom number',async()=>{
 const s=setup(),gadget='dm26ex1-N006';
 give(s,0,'hand',[gadget]);
 give(s,0,'deck',['dmex15-b032','dm01-108','dm01-097','dm01-108']);
 const spell=e.getLegalActions(s).find(a=>a.kind==='play'&&a.face===1);
 e.step(s,spell);
 const input={value:'5'},h=harness(s,{mobile:true,scrollers:{'#manual-number':input}});
 assert.match(h.root.innerHTML,/6以上の整数/);
 const a=e.getLegalActions(s)[0];
 await h.click('manual-number-submit',{index:String(a.id)});
 assert.equal(s.decision.task.op,'g9Number');
 input.value='13';
 await h.click('manual-number-submit',{index:String(a.id)});
 assert.equal(s.decision.task.op,'g34_LookPick');
 assert.deepEqual(s.decision.choices.map(c=>c.cardId),['dmex15-b032']);
});

test('tabletop view can switch both ways during selection without changing the game or saved deck payload',async()=>{
 const s=setup(),h=harness(s,{mobile:true}),uid=s.players[0].hand[0]?.uid;if(uid)await h.click('hand-card',{uid});const before=structuredClone(s),selection=h.read('selectedHand'),decks=JSON.stringify(h.read('saved.decks'));
 await h.click('manual-options');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'tabletop'});assert.equal(h.read('tabletopView'),true);assert.match(h.root.innerHTML,/class="play-board tabletop-board"/);assert.equal(h.read('selectedHand'),selection);assert.deepEqual(s,before);assert.equal(JSON.stringify(h.read('saved.decks')),decks);
 await h.click('manual-options');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'normal'});assert.equal(h.read('tabletopView'),false);assert.doesNotMatch(h.root.innerHTML,/class="play-board tabletop-board"/);assert.equal(h.read('selectedHand'),selection);assert.deepEqual(s,before);
});

test('unified tabletop AI controls pause, explain and advance exactly one native action',async()=>{
 const s=e.createGame([target,target],{seed:42,first:1}),h=harness(s,{mobile:true});h.read('scheduleAI()');await h.click('manual-options');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'tabletop'});assert.match(h.root.innerHTML,/tabletop-status is-unified/);assert.doesNotMatch(h.root.innerHTML,/<section class="ai-playback /);const before=structuredClone(s);await h.click('manual-ai-pause');assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.deepEqual(s,before);await h.click('manual-ai-detail');assert.match(h.read('dialog.innerHTML'),/直前の行動|CPU|相手/);assert.deepEqual(s,before);await h.click('close-dialog');await h.click('manual-ai-speed',{speed:'fastest'});assert.equal(h.read('aiPlayback.snapshot().speed'),'fastest');assert.deepEqual(s,before);await h.click('manual-ai-next');assert.equal(s.actions,before.actions+1);assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.equal(h.timers.size,0);h.read('aiPlayback.dispose()');
});

function qrFixture2713(){const s=setup(),x=inst('dmx22b-069');s.players[0].hand.push(x);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===x.uid));assert.equal(s.decision.type,'qrAbility2713');return{s,x,index:e.getLegalActions(s).find(a=>a.kind==='readQr2713').id};}
test('qr2713 real app reads official response, preserves replay evidence and waits for chosen mana',async()=>{const{s,x,index}=qrFixture2713();let calls=0;const reading=qr2713.qrAbilityReading2713('sun'),h=harness(s,{autoPay:false,fetcher:async(url,options)=>{calls++;assert.equal(url,'/api/qr-ability');assert.equal(options.cache,'no-store');return {ok:true,json:async()=>({reading})};}});await h.click('battle-step',{index:String(index)});assert.equal(calls,1);assert.equal(s.decision.type,'manaPayment');assert.equal(s.players[0].hand[0].uid,x.uid);assert.equal(h.read('battle.recentActions.at(-1).officialQrReading.key'),'sun');for(let i=0;s.decision;i++){assert.ok(i<100);await h.click('battle-step',{index:String(e.chooseAI(s).id)});}assert.equal(e.effectiveCard(s.players[0].battle[0],s).speedAttacker,true);});
test('qr2713 real app unavailable endpoint presents actual official-page reading, all seven abilities and optional return',async()=>{const{s,index}=qrFixture2713(),h=harness(s,{autoPay:false,fetcher:async()=>{throw Error('offline');}});await h.click('battle-step',{index:String(index)});const html=h.read('dialog.innerHTML');assert.ok(html.includes(qr2713.QR_ABILITY_SOURCE));assert.equal((html.match(/data-action="manual-qr-choose"/g)||[]).length,7);assert.equal(s.decision.type,'qrAbility2713');await h.click('manual-qr-choose',{qrKey:'mon'});assert.equal(s.decision.type,'manaPayment');for(let i=0;s.decision;i++){assert.ok(i<100);await h.click('battle-step',{index:String(e.chooseAI(s).id)});}assert.equal(e.effectiveCard(s.players[0].battle[0],s).unblockable,true);});
test('qr2713 closing reader discards delayed response and never silently summons',async()=>{const{s,index}=qrFixture2713();let resolve;const h=harness(s,{autoPay:false,fetcher:()=>new Promise(r=>resolve=r)}),pending=h.read('humanAction('+index+')');await h.click('close-dialog');resolve({ok:true,json:async()=>({reading:qr2713.qrAbilityReading2713('sun')})});await pending;assert.equal(s.decision.type,'qrAbility2713');assert.equal(s.players[0].battle.length,0);assert.equal(s.players[0].mana.filter(x=>x.tapped).length,0);});

for(const mobile of[false,true])test('retained external conditions are updated from the real match menu and recorded for replay '+mobile,async()=>{const s=setup();s.phase='main';s.players[0].battle.push(inst('dmex08-146'));s.externalConditions2750=[{sunglasses:false},{}];const h=harness(s,{mobile});await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/manual-conditions/);await h.click('manual-conditions');assert.match(h.read('dialog.innerHTML'),/次の変更まで保持/);const context=h.read('manualModel(battle.state,manualUI).context');await h.click('manual-condition-update',{player:'0',condition:'sunglasses',context});assert.equal(s.decision.task.op,'g34_ExternalStatus2750');assert.equal(s.externalConditions2750[0].sunglasses,false);assert.equal(h.read('battle.recentActions.at(-1).action.kind'),'requestExternalCondition2750');const saved=h.read('structuredClone(battle.beforeLastAction)'),action=h.read('structuredClone(battle.recentActions.at(-1).action)');e.step(saved,action);assert.deepEqual(saved.decision,s.decision);const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true);await h.click('battle-step',{index:String(a.id)});assert.equal(s.externalConditions2750[0].sunglasses,true);assert.equal(s.decision,null);});
for(const mobile of[false,true])for(const [id,key,label]of[['dmex08-181','handNoise','音が鳴ったことを申告'],['dmx22b-045','nearLoss','負けそうな時の能力を使う']])test('actual event declaration menu uses the real app, human input and replay '+[mobile,key],async()=>{const s=setup();s.phase='main';s.players[0].battle.push(inst(id));const h=harness(s,{mobile});await h.click('manual-options');await h.click('manual-conditions');assert.ok(h.read('dialog.innerHTML').includes(label));const context=h.read('manualModel(battle.state,manualUI).context');await h.click('manual-condition-update',{player:'0',condition:key,context});assert.equal(s.decision.task.key,key);assert.equal(s.decision.externalFact2742,true);const saved=h.read('structuredClone(battle.beforeLastAction)'),action=h.read('structuredClone(battle.recentActions.at(-1).action)');e.step(saved,action);assert.deepEqual(saved.decision,s.decision);const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===false);await h.click('battle-step',{index:String(a.id)});assert.equal(s.winner,null);assert.ok(!s.externalConditions2750);});
for(const mobile of[false,true])test('actual Rain weather update in the app preserves a partly selected ordered hand return '+mobile,async()=>{const s=setup();s.phase='main';s.turn=5;const x=inst('dmex08-045');s.players[0].hand=[x];s.players[0].deck=Array.from({length:20},()=>inst('dm01-108'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===x.uid));const h=harness(s,{mobile});let a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===false);await h.click('battle-step',{index:String(a.id)});a=e.getLegalActions(s)[0];await h.click('battle-step',{index:String(a.id)});const old=structuredClone(s.decision);assert.equal(old.task.selected.length,1);await h.click('manual-options');await h.click('manual-conditions');const context=h.read('manualModel(battle.state,manualUI).context');await h.click('manual-condition-update',{player:'0',condition:'rainToday',context});a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true);await h.click('battle-step',{index:String(a.id)});assert.deepEqual(s.decision,old);await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.ok(s.players[0].battle.some(y=>y.uid===x.uid));assert.equal(s.externalConditions2750[0].rainToday,true);});

for(const mobile of[false,true])test('virtual2761 real deck editor shows simplified draw badge, deck warning and card-detail explanation '+mobile,async()=>{const h=harness(setup(),{mobile});h.read("view='editor';edit={id:'virtual-rule-editor',name:'簡易抽選の確認',cards:[{id:'dmx12b-005',count:1}]};editRole='mine';editTab='cards';query='カモン・ビクトリー';page=0;renderEditor()");assert.ok(h.root.innerHTML.includes('簡易抽選を使うカードが1種類'));assert.ok(h.root.innerHTML.includes('class="badge virtual-rule-chip"'));h.read("showCard('dmx12b-005')");const detail=h.read("document.querySelector('#dialog').innerHTML");assert.ok(detail.includes('簡易抽選で処理するカードです'));assert.ok(detail.includes('実物の封入率・レアリティ構成とは異なります'));h.read("edit.cards=[];query='青銅の鎧';renderEditor()");assert.ok(!h.root.innerHTML.includes('簡易抽選を使うカードが'));assert.ok(!h.root.innerHTML.includes('class="badge virtual-rule-chip"'));});
for(const mobile of[false,true])test('virtual2762 editor detail discloses book candidate draw and full identity copy rather than an actual book page '+mobile,()=>{const h=harness(setup(),{mobile});h.read("showCard('promoy21-thanxdm20yrs02')");const detail=h.read("document.querySelector('#dialog').innerHTML");assert.ok(detail.includes('候補8体を抽選'));assert.ok(detail.includes('実物の掲載ページ・出現確率は再現しません'));assert.ok(detail.includes('名前・文明・コスト・種族・パワー・能力ごと変身'));});
for(const mobile of[false,true])for(const [id,name,text]of[['promoy13-20141225','Spread Joy to the World!','写真撮影・SNS投稿は省略します'],['dmx22b-044','超電磁 パックE','進化元5枚分']])test('virtual2767 final packet cards show a simplified-rule badge and exact card-specific notice in the real editor '+[mobile,id],()=>{const h=harness(setup(),{mobile});h.read("view='editor';edit={id:'packet-final',name:'仮想パックの確認',cards:[{id:"+JSON.stringify(id)+",count:1}]};editRole='mine';editTab='cards';query="+JSON.stringify(name)+";page=0;renderEditor()");assert.ok(h.root.innerHTML.includes('簡易抽選を使うカードが1種類'));assert.ok(h.root.innerHTML.includes('class=\"badge virtual-rule-chip\"'));h.read('showCard('+JSON.stringify(id)+')');const d=h.read("document.querySelector('#dialog').innerHTML");assert.ok(d.includes(text));assert.ok(d.includes('双方がこの簡易ルールに合意'));});
for(const mobile of[false,true])for(const [id,name]of[['dm22rp2-007','あるまじきモンジロー'],['dmex03-021','スーパーしりとりガー'],['dmx22b-103','ハムカツのイラスト百烈ペン'],['dmx12b-019','松本大先生']])test('printed2769 actual deck editor explains human printed-fact input '+[mobile,id],()=>{const h=harness(setup(),{mobile});h.read("view='editor';edit={id:'printed-facts',name:'印刷事実の確認',cards:[{id:"+JSON.stringify(id)+",count:1}]};editRole='mine';editTab='cards';query="+JSON.stringify(name)+";page=0;renderEditor()");assert.ok(h.root.innerHTML.includes('確認入力を使うカードが1種類'));assert.ok(h.root.innerHTML.includes('>確認入力</span>'));h.read('showCard('+JSON.stringify(id)+')');const d=h.read('dialog.innerHTML');assert.ok(d.includes('CPU側も確認役が入力'));assert.ok(d.includes('友だち対戦では相手も確認'));});
for(const mobile of[false,true])test('printed2769 inspection opens the selected actual edition in full card detail '+mobile,async()=>{const s=setup();s.decision={type:'extended',player:0,externalFact2742:true,source:'dmx22b-103',title:'実際の作者を確認',task:{op:'g34_PrintedSet2769',p:0,source:'dmx22b-103',g585Peek:[{id:'dm22rp2-007',artId:'dm22rp2-10A',label:'確認する版'}]},choices:[{label:'確認',value:true}]};const h=harness(s,{mobile});assert.ok(h.root.innerHTML.includes('data-art-id="dm22rp2-10A"'));await h.click('card-detail',{id:'dm22rp2-007',artId:'dm22rp2-10A'});const d=h.read('dialog.innerHTML');assert.ok(d.includes('dm22rp2-10A'));assert.ok(!d.includes('src="https://dm.takaratomy.co.jp/wp-content/card/cardimage/dm22rp2-007.jpg"'));});

for(const mobile of[false,true])for(const [id,name,policy]of[['dmex18-051','計略の手','実行を置換した面は回数や誘発に数えません'],['dm12-005','太陽王ソウル・フェニックス','直下の進化元']])test('app2770 real deck editor discloses provisional badge and full chosen app policy '+[mobile,id],()=>{const h=harness(setup(),{mobile});h.read("view='editor';edit={id:'app-rules',name:'暫定仕様の確認',cards:[{id:"+JSON.stringify(id)+",count:1}]};editRole='mine';editTab='cards';query="+JSON.stringify(name)+";page=0;renderEditor()");assert.ok(h.root.innerHTML.includes('アプリ用暫定仕様のカードが1種類'));assert.ok(h.root.innerHTML.includes('>暫定仕様</span>'));h.read('showCard('+JSON.stringify(id)+')');const d=h.read('dialog.innerHTML');assert.ok(d.includes('公式裁定とは区別'));assert.ok(d.includes(policy));assert.ok(d.includes('双方がこの仕様に同意'));});
for(const mobile of[false,true])for(const accept of[true,false])test('app2770 real match consent preserves pending action, exposes full card details and never auto-pays '+[mobile,accept],async()=>{const s=setup();s.phase='main';s.players[0].hand.push(inst('dmex18-051'));e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===s.players[0].hand.at(-1).uid));assert.equal(s.decision.task.op,'g34_AppConsent2770');const mana=s.players[0].mana.filter(x=>x.tapped).length,h=harness(s,{mobile});assert.ok(h.root.innerHTML.includes('公式裁定と異なる場合'));assert.ok(h.root.innerHTML.includes('ワンダブルの暫定仕様を見る'));await h.click('card-detail',{id:'dmex18-051'});assert.ok(h.read('dialog.innerHTML').includes('実行を置換した面は回数や誘発に数えません'));await h.click('close-dialog');const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===accept);await h.click('battle-step',{index:String(a.id)});assert.equal(s.players[0].mana.filter(x=>x.tapped).length,mana);if(accept){assert.deepEqual(s.appConsent2770,[true,true]);assert.equal(s.decision,null);}else{assert.equal(s.outcome.kind,'unresolved');}h.read('aiPlayback?.dispose()');});

function prehand2772Ui(){const d=structuredClone(PRESETS[0]);d.format='advance';const row=d.cards.find(x=>x.count>=2);row.count-=2;d.cards=d.cards.filter(x=>x.count);d.cards.push({id:'promoy15-0101',count:1},{id:'dmex18-051',count:1});assert.deepEqual(e.validateDeck(d),[]);const opponent=structuredClone(d);opponent.cards=opponent.cards.filter(x=>x.id!=='promoy15-0101');opponent.cards[0].count++;assert.deepEqual(e.validateDeck(opponent),[]);return e.createGame([d,opponent],{first:0,seed:2});}
for(const mobile of[false,true])for(const rejectAt of['virtual','provisional'])test('prehand2772 real app applies displayed refusal without replacing or repeating the question '+[mobile,rejectAt],async()=>{const s=prehand2772Ui(),h=harness(s,{mobile});assert.equal(s.decision.task.op,'g34_VirtualConsent2761');assert.ok(h.root.innerHTML.includes('仮想パック・本の簡易ルール'));if(rejectAt==='provisional'){const yes=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true);await h.click('battle-step',{index:String(yes.id)});assert.equal(s.decision.task.op,'g34_AppConsent2770');assert.deepEqual(s.virtualConsent2761,[true,true]);assert.ok(h.root.innerHTML.includes('アプリ用暫定仕様'));}const no=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===false);await h.click('battle-step',{index:String(no.id)});assert.equal(s.outcome.kind,'unresolved');assert.equal(s.decision,null);assert.equal(s.winner,null);for(const own of s.players){assert.equal(own.hand.length,0);assert.equal(own.shields.length,0);assert.equal(own.mana.length,0);}h.read('aiPlayback?.dispose()');});
for(const mobile of[false,true])test('prehand2772 real app advances each rule confirmation once then restores the original starting-card offers '+mobile,async()=>{const s=prehand2772Ui(),h=harness(s,{mobile}),ids=e.physicalCards(s).map(x=>x.uid).sort();for(const op of['g34_VirtualConsent2761','g34_AppConsent2770']){assert.equal(s.decision.task.op,op);const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===true);await h.click('battle-step',{index:String(a.id)});}for(const player of[0]){assert.equal(s.decision.task.op,'g34_VirtualOpeningOffer2765');assert.equal(s.decision.player,player);const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===false);await h.click('battle-step',{index:String(a.id)});}assert.equal(s.phase,'charge');assert.equal(s.decision,null);for(const own of s.players){assert.equal(own.hand.length,5);assert.equal(own.shields.length,5);}assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);h.read('aiPlayback?.dispose()');});
for(const mobile of[false,true])test('manual explanation shows the committed card and result, then undo removes the stale explanation '+mobile,async()=>{const s=setup();s.phase='main';give(s,0,'hand',['dm01-108']);const x=s.players[0].hand[0],h=harness(s,{mobile});h.read('battle.practice=true');const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===x.uid);assert.ok(a);await h.click('battle-step',{index:String(a.id)});assert.ok(h.root.innerHTML.includes('操作・能力の結果'));assert.ok(h.root.innerHTML.includes('炎のたてがみが登場'));assert.ok(h.read('battle.actionExplanation'));await h.click('undo-battle');assert.ok(!h.read('battle.actionExplanation'));assert.ok(!h.root.innerHTML.includes('操作・能力の結果'));h.read('aiPlayback?.dispose()');});
for(const mobile of[false,true])test('practice lessons open from setup, show a goal, reset locally and never count toward normal records '+mobile,async()=>{const h=harness(setup(),{mobile});h.read("battle=null;view='battle';render()");assert.ok(h.root.innerHTML.includes('盤面から練習する'));const saved=h.read('JSON.stringify(saved)');await h.click('practice-scenarios');assert.ok(h.root.innerHTML.includes('シールド0枚で守る'));await h.click('practice-start',{scenario:'grave'});assert.equal(h.read('battle.practiceScenario.id'),'grave');assert.ok(h.read('dialog.innerHTML').includes('墓地のブラッディ・イヤリング'));await h.click('close-dialog');assert.ok(h.root.innerHTML.includes('練習のお題'));h.read('battle.state.turn=99');await h.click('practice-goal');await h.click('practice-reset');assert.equal(h.read('battle.state.turn'),5);assert.equal(h.read('physicalCards(battle.state).length'),80);h.read('battle.state.winner=0;renderManual()');assert.equal(h.read('JSON.stringify(saved)'),saved);h.read('aiPlayback?.dispose()');});
test('entering a lesson from an ongoing normal match requires confirmation and cancellation keeps the match',async()=>{const h=harness(setup());const before=h.read('JSON.stringify(battle.state)');await h.click('practice-scenarios');await h.click('practice-start',{scenario:'evolution'});assert.ok(h.read('dialog.innerHTML').includes('練習に切り替えますか'));await h.click('close-dialog');await h.click('practice-confirm-start',{scenario:'evolution'});assert.equal(h.read('JSON.stringify(battle.state)'),before);h.read('aiPlayback?.dispose()');});
function historyUi2774(mobile=false){const field={checked:false},input={value:'',click(){this.opened=true;}},h=harness(setup(),{mobile,scrollers:{'#history-backup-replace-manual':field,'#history-backup-file':input}});h.read("view='records';globalThis.historyMemory={};localStorage.getItem=k=>historyMemory[k]??null;localStorage.setItem=(k,v)=>{if(globalThis.quotaFailure)throw Error('quota');historyMemory[k]=v;};localStorage.removeItem=k=>delete historyMemory[k];render();localStorage.setItem('duema-deck-lab-v1',JSON.stringify(saved));download=(filename,text)=>{globalThis.historyDownload={filename,text};}");const backup={format:'duema-history-backup',formatVersion:1,createdAt:'2026-12-12T00:00:00Z',appVersion:'test',data:{history:[],onlineHistory:[],manualResults:{lesson:{wins:2,losses:0,games:['game-new']}},heroProgress:{}}};return {h,field,input,upload:()=>h.uploadHistory({size:100,text:async()=>JSON.stringify(backup)})};}
for(const mobile of[false,true])test('history backup UI exports locally and previews before restoring without changing decks or the ongoing game '+mobile,async()=>{const{h,input,upload}=historyUi2774(mobile),decks=h.read('JSON.stringify(saved.decks)'),battle=h.read('JSON.stringify(battle.state)');assert.ok(h.root.innerHTML.includes('履歴を書き出す'));await h.click('history-backup-export');const exported=JSON.parse(h.read('historyDownload.text'));assert.equal(exported.format,'duema-history-backup');assert.ok(!('decks'in exported));await h.click('history-backup-import');assert.equal(input.opened,true);await upload();assert.ok(h.read('dialog.innerHTML').includes('取り込み内容を確認'));assert.ok(!h.read('saved.manualResults?.lesson'));const context=h.read('historyImportPreview.context');await h.click('history-backup-confirm',{context:'stale'});assert.ok(!h.read('saved.manualResults?.lesson'));await h.click('history-backup-confirm',{context});assert.equal(h.read('saved.manualResults.lesson.wins'),2);assert.equal(h.read('JSON.stringify(saved.decks)'),decks);assert.equal(h.read('JSON.stringify(battle.state)'),battle);assert.ok(h.read("JSON.parse(historyMemory['duema-deck-lab-v1']).manualResults.lesson"));await h.click('history-backup-confirm',{context});assert.equal(h.read('saved.manualResults.lesson.wins'),2);h.read('aiPlayback?.dispose()');});
test('history import cancellation, quota failure and late buttons preserve in-memory and stored results',async()=>{const{h,upload}=historyUi2774(),before=h.read('JSON.stringify(saved)'),stored=h.read("historyMemory['duema-deck-lab-v1']");await upload();let context=h.read('historyImportPreview.context');await h.click('close-dialog');await h.click('history-backup-confirm',{context});assert.equal(h.read('JSON.stringify(saved)'),before);await upload();context=h.read('historyImportPreview.context');h.read('globalThis.quotaFailure=true');await h.click('history-backup-confirm',{context});assert.equal(h.read('JSON.stringify(saved)'),before);assert.equal(h.read("historyMemory['duema-deck-lab-v1']"),stored);h.read('aiPlayback?.dispose()');});
test('history import re-previews changed records and requires an explicit checkbox for conflicting manual totals',async()=>{const{h,field,upload}=historyUi2774();h.read("saved.manualResults={lesson:{wins:8,losses:1,games:['old']}}");await upload();let context=h.read('historyImportPreview.context');h.read("saved.manualResults.other={wins:1,losses:0,games:['other']}");await h.click('history-backup-confirm',{context});assert.notEqual(h.read('historyImportPreview.context'),context);assert.equal(h.read('saved.manualResults.lesson.wins'),8);context=h.read('historyImportPreview.context');await h.click('history-backup-confirm',{context});assert.equal(h.read('saved.manualResults.lesson.wins'),8);await upload();field.checked=true;context=h.read('historyImportPreview.context');await h.click('history-backup-confirm',{context});assert.equal(h.read('saved.manualResults.lesson.wins'),2);assert.equal(h.read('saved.manualResults.other.wins'),1);h.read('aiPlayback?.dispose()');});

test('ui2775 payment dock cancellation preserves hand and mana while selection chips can be removed',async()=>{const s=setup();give(s,0,'mana',['dm01-097','dm01-097','dm01-097']);give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile:true,autoPay:false}),play=e.getLegalActions(s).find(a=>a.kind==='play');await h.click('battle-step',{index:String(play.id)});const select=e.getLegalActions(s).find(a=>a.kind==='selectMana');await h.click('manual-mana',{index:String(select.id),context:h.read('manualModel(battle.state,manualUI).context')});assert.match(h.root.innerHTML,/選択を解除/);await h.click('manual-selection-remove',{index:String(e.getLegalActions(s).find(a=>a.uid===select.uid).id),context:h.read('manualModel(battle.state,manualUI).context')});assert.equal(s.decision.selected.length,0);await h.click('manual-cancel-payment');assert.equal(s.decision,null);assert.equal(s.players[0].hand.length,1);assert.ok(s.players[0].mana.every(x=>!x.tapped));});
for(const mobile of [false,true])test('layout2776 three-way selection keeps pending mana, selected cards and original mode reachable '+mobile,async()=>{const s=setup();give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile,autoPay:false});await h.click('hand-card',{uid:s.players[0].hand[0].uid});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});const before=JSON.stringify(s);for(const mode of ['guide','tabletop','normal']){await h.click('manual-options');await h.click('battle-layout-picker');assert.match(h.read('dialog.innerHTML'),/通常/);await h.click('battle-layout-select',{mode});assert.equal(h.read('battleLayoutMode'),mode);assert.equal(JSON.stringify(s),before);if(mode==='guide'){assert.match(h.root.innerHTML,/カードを見る ›/);await h.click('battle-guide-dismiss');assert.doesNotMatch(h.root.innerHTML,/class="guide-first-help"/);}}assert.equal(s.decision.type,'manaPayment');});

for(const mobile of [false,true])test('layout2786 one-tap cycle preserves pending mana payment and selection '+mobile,async()=>{
 const s=setup();give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile,autoPay:false});await h.click('hand-card',{uid:s.players[0].hand[0].uid});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});
 await h.click('manual-options');await h.click('battle-layout-picker');await h.click('battle-layout-select',{mode:'guide'});
 const before=JSON.stringify(s),selection=h.read('selectedHand');
 for(const mode of ['normal','tabletop','guide']){await h.click('battle-view-toggle');assert.equal(h.read('battleLayoutMode'),mode);assert.equal(h.classes.has('expanded-playing'),mode==='normal');assert.equal(h.read('dialog.open'),false);assert.equal(JSON.stringify(s),before);assert.equal(h.read('selectedHand'),selection);}
 assert.equal(s.decision.type,'manaPayment');
});

for(const layout of ['normal','tabletop','guide'])for(const spectator of [false,true])test('header2868 exit stays in the match menu and can be cancelled/confirmed '+layout+' '+spectator,async()=>{
 const s=setup();s.phase='charge';const h=harness(s,{mobile:true});
 h.read(`battle.spectator=${spectator};battleLayoutMode='${layout}';tabletopView=${layout!=='normal'};guideView=${layout==='guide'};render();scheduleAI();`);
 const before=JSON.stringify(s),history=h.read('JSON.stringify(saved.history)'),decks=h.read('JSON.stringify(saved.decks)');
 const bar=h.root.innerHTML.slice(h.root.innerHTML.indexOf('<section class="tabletop-status'),h.root.innerHTML.indexOf('<div class="manual-layout"'));assert.doesNotMatch(bar,/data-action="leave-battle"|data-action="manual-ai-next"/);
 await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/data-action="leave-battle"/);assert.match(h.read('dialog.innerHTML'),/data-action="manual-ai-next"/);
 await h.click('leave-battle');assert.match(h.read('dialog.innerHTML'),spectator?/観戦を終了しますか？/:/対戦を終了しますか？/);assert.equal(JSON.stringify(s),before);
 await h.click('close-dialog');assert.equal(h.read('view'),'manual');assert.equal(h.read('battle.state'),s);assert.equal(JSON.stringify(s),before);
 await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/data-action="leave-battle"/);
 await h.click('leave-battle');assert.equal(h.read('battle.state'),s);await h.click('end-battle');
 assert.equal(h.read('battle'),null);assert.equal(h.read('view'),'battle');assert.equal(h.read('aiPlayback'),null);assert.equal(h.timers.size,0);assert.equal(h.read('JSON.stringify(saved.history)'),history);assert.equal(h.read('JSON.stringify(saved.decks)'),decks);
});

test('cpuRail2794 switching spectator hands retains both controls and leaves the match and decks unchanged',async()=>{
 const s=setup();s.phase='charge';give(s,0,'hand',['dm01-108']);give(s,1,'hand',['dm01-097','dm01-083']);const h=harness(s,{mobile:true});
 h.read("battle.spectator=true;battleLayoutMode='guide';tabletopView=true;guideView=true;render();");
 const before=JSON.stringify(s),decks=h.read('JSON.stringify(saved.decks)');
 for(const player of ['1','0']){
  await h.click('spectator-hand',{player});assert.equal(h.read('manualUI.spectatorHand'),Number(player));assert.match(h.root.innerHTML,new RegExp('aria-label="CPU '+(Number(player)+1)+'の手札"'));assert.match(h.root.innerHTML,new RegExp('data-action="spectator-hand" data-player="'+player+'" aria-pressed="true"'));assert.equal(JSON.stringify(s),before);assert.equal(h.read('JSON.stringify(saved.decks)'),decks);
 }
 h.read('aiPlayback?.dispose()');
});

for(const mobile of[false,true])for(const mode of['guide','normal','tabletop'])test('stay2806 own creature inspector offers Stay Burst then exact hand cost in '+[mobile,mode],async()=>{
 const s=setup();s.active=0;give(s,0,'mana',[]);give(s,0,'battle',['dm26rp4-069']);give(s,0,'hand',['dm01-108','dm01-097']);const x=s.players[0].battle[0],pay=s.players[0].hand[0],top=s.players[0].deck[0];x.entered=s.turn;const h=harness(s,{mobile});h.read(`battleLayoutMode='${mode}';manualUI.tabletop=${mode!=='normal'};manualUI.guide=${mode==='guide'};render()`);const before=JSON.stringify(s);
 await h.click('manual-creature',{uid:x.uid,player:'0'});assert.match(h.read('dialog.innerHTML'),/>ステイ・バーストを使う</);assert.equal(JSON.stringify(s),before);
 const a=e.getLegalActions(s).find(a=>a.g2721StayBurst&&a.uid===x.uid);await h.click('battle-step',{index:String(a.id)});assert.equal(s.decision.task.op,'g34_StayCost2721');assert.ok(!x.tapped);assert.equal(s.players[0].hand.length,2);const cost=e.getLegalActions(s).find(a=>s.decision.choices[a.choice]?.value?.uid===pay.uid);await h.click('battle-step',{index:String(cost.id)});assert.equal(s.decision,null);assert.ok(x.tapped);assert.ok(s.players[0].grave.some(y=>y.uid===pay.uid));assert.ok(s.players[0].mana.some(y=>y.uid===top.uid&&y.tapped));assert.ok(s.players[0].battle.some(y=>y.uid===x.uid));h.read('aiPlayback?.dispose()');
});
for(const mobile of[false,true])test('stay2806 extra methods includes legal Stay Burst and spectator/opponent inspector cannot offer activation '+mobile,async()=>{
 const s=setup();s.active=0;give(s,0,'battle',['dm26rp4-069']);give(s,0,'hand',['dm01-108']);const x=s.players[0].battle[0],h=harness(s,{mobile}),before=JSON.stringify(s);await h.click('manual-extra-methods');assert.match(h.read('dialog.innerHTML'),/ステイ・バーストを使う/);assert.equal(JSON.stringify(s),before);await h.click('close-dialog');give(s,1,'battle',['dm26rp4-069']);await h.click('manual-creature',{uid:s.players[1].battle[0].uid,player:'1'});assert.ok(!h.read('dialog.innerHTML').includes('>ステイ・バーストを使う<'));await h.click('close-dialog');h.read('battle.spectator=true;manualUI.spectator=true;render()');await h.click('manual-creature',{uid:x.uid,player:'0'});assert.ok(!h.read('dialog.innerHTML').includes('>ステイ・バーストを使う<'));h.read('aiPlayback?.dispose()');
});

test('flow2844 native last selection can be reviewed, cancelled and confirmed once without advancing RNG or paying early',async()=>{
 const s=setup();give(s,0,'mana',[]);give(s,1,'mana',[]);const source=data.cards.find(c=>c.hyperTap===2);give(s,0,'battle',[source.id,'dm01-097','dm01-108']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='hyper'));
 const h=harness(s,{mobile:true,autoPay:false});await h.click('battle-step',{index:String(e.getLegalActions(s)[0].id)});assert.equal(s.decision.task.selected.length,1);const last=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===s.players[0].battle[2].uid),before=JSON.stringify(s);
 await h.click('battle-step',{index:String(last.id)});assert.equal(JSON.stringify(s),before);assert.match(h.root.innerHTML,/この内容で確定/);const oldToken=h.read('manualUI.choiceReview.token');await h.click('manual-cancel-choice');assert.equal(JSON.stringify(s),before);
 await h.click('battle-step',{index:String(last.id)});const token=h.read('manualUI.choiceReview.token');assert.notEqual(token,oldToken);await h.click('manual-cancel-choice',{review:oldToken});assert.equal(h.read('manualUI.choiceReview.token'),token);await h.click('manual-confirm-choice',{index:String(last.id),review:oldToken});assert.equal(JSON.stringify(s),before);await h.click('manual-confirm-choice',{index:String(last.id),review:token});assert.equal(s.players[0].battle[0].hyperActive,true);assert.equal(s.players[0].battle.filter(x=>x.tapped).length,2);const after=JSON.stringify(s);await h.click('manual-confirm-choice',{index:String(last.id),review:token});assert.equal(JSON.stringify(s),after);
});
test('flow2844 attack preview opens its fixed confirmation sheet and only the footer starts the attack',async()=>{
 const s=setup();give(s,0,'mana',[]);give(s,1,'mana',[]);give(s,0,'battle',['dm01-097']);give(s,1,'battle',[]);s.players[0].battle[0].entered=0;s.phase='attack';const a=e.getLegalActions(s).find(a=>a.kind==='attack'),h=harness(s,{mobile:true,autoPay:false}),before=s.actions;
 await h.click('battle-step',{index:String(a.id)});assert.equal(s.actions,before);assert.equal(h.read('manualUI.mobilePanel'),'actions');assert.match(h.root.innerHTML,/この相手に攻撃する/);await h.click('manual-confirm-attack',{index:String(a.id)});assert.equal(s.actions,before+1);assert.equal(s.players[0].battle[0].tapped,true);
});
test('flow2844 a grave card stays in its method dialog until its explicit legal summon method is chosen',async()=>{
 const s=setup();give(s,0,'mana',['dm01-097','dm01-097','dm01-108']);give(s,1,'mana',[]);give(s,0,'battle',['dm25rp1-006']);give(s,0,'grave',['dm01-097']);const uid=s.players[0].grave[0].uid,h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s);await h.click('manual-zone-card',{player:'0',zone:'grave',uid});assert.equal(h.read('dialog.open'),true);assert.match(h.read('dialog.innerHTML'),/クリーチャーとして召喚/);assert.equal(JSON.stringify(s),before);const a=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===uid);await h.click('manual-zone-choice',{index:String(a.id),context:h.read('manualModel(battle.state,manualUI).context'),sourceUid:'different-card',sourceZone:'grave'});assert.equal(JSON.stringify(s),before);await h.click('manual-zone-choice',{index:String(a.id),context:h.read('manualModel(battle.state,manualUI).context'),sourceUid:uid,sourceZone:'grave'});assert.equal(s.decision.type,'manaPayment');assert.ok(s.players[0].grave.some(x=>x.uid===uid));
});

test('flow2844 detached confirmation buttons do nothing after leaving the battle',async()=>{
 const s=setup();give(s,0,'mana',[]);give(s,1,'mana',[]);const h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s);h.read("battle=null;view='home'");await h.click('manual-selection-remove',{index:'0',context:'old',selectionScope:'old'});await h.click('manual-zone-choice',{index:'0',context:'old',sourceUid:'old',sourceZone:'grave'});await h.click('manual-confirm-attack',{index:'0'});await h.click('manual-confirm-choice',{index:'0',review:'old'});assert.equal(JSON.stringify(s),before);assert.equal(h.read('battle'),null);
});

test('flow2845 selected hand charge and summon use the visible footer once, preserve cancel and wait for native payment',async()=>{
 const s=setup();s.phase='charge';give(s,0,'hand',['dm01-097','dm01-108']);const h=harness(s,{mobile:true,autoPay:false}),uid=s.players[0].hand[0].uid,before=s.actions;
 await h.click('hand-card',{uid});assert.match(h.root.innerHTML,/hand-use-flow/);assert.match(h.root.innerHTML,/ターンの進め方/);assert.equal(s.actions,before);await h.click('manual-clear-hand');assert.equal(s.actions,before);await h.click('hand-card',{uid});const charge=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid);await h.click('battle-step',{index:String(charge.id)});assert.equal(s.phase,'main');assert.equal(s.players[0].mana.some(x=>x.uid===uid),true);
 const summon=s.players[0].hand[0],move=e.getLegalActions(s).find(a=>a.kind==='play'&&a.uid===summon.uid);assert.ok(move);await h.click('hand-card',{uid:summon.uid});assert.match(h.root.innerHTML,/hand-use-flow/);assert.match(h.root.innerHTML,/召喚する/);await h.click('battle-step',{index:String(move.id)});assert.equal(s.decision.type,'manaPayment');assert.ok(s.players[0].hand.some(x=>x.uid===summon.uid));await h.click('manual-cancel-payment');assert.equal(s.decision,null);assert.ok(s.players[0].hand.some(x=>x.uid===summon.uid));h.read('aiPlayback?.dispose()');
});
test('flow2845 end-turn footer warns about remaining attackers and rejects stale or detached confirms',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108','dm01-108']);s.phase='attack';const h=harness(s,{mobile:true,autoPay:false}),end=e.getLegalActions(s).find(a=>a.kind==='endTurn'),before=s.actions;await h.click('battle-step',{index:String(end.id)});assert.match(h.root.innerHTML,/2体残っています/);const context=h.read('manualUI.context');await h.click('manual-confirm-end',{index:String(end.id),context:'old'});assert.equal(s.actions,before);await h.click('manual-cancel-end');assert.equal(s.actions,before);await h.click('battle-step',{index:String(end.id)});await h.click('manual-confirm-end',{index:String(end.id),context});assert.equal(s.active,1);assert.equal(s.actions,before+1);await h.click('manual-confirm-end',{index:String(end.id),context});assert.equal(s.actions,before+1);h.read("battle=null;view='home'");await h.click('manual-confirm-end',{index:String(end.id),context});h.read('aiPlayback?.dispose()');
});

test('next2848 central next action and board controls only navigate; charge, main and end still require their explicit native choices',async()=>{
 const s=setup();s.phase='charge';give(s,0,'hand',['dm01-097','dm01-108']);give(s,0,'battle',[]);const h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s),first=h.read('manualNextActionPrompt.token');assert.match(h.root.innerHTML,/次の操作の案内/);
 await h.click('manual-next-board',{token:first});assert.equal(JSON.stringify(s),before);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action/);const hiddenToken=h.read('manualNextActionPrompt.token');await h.click('manual-next-open',{token:first});assert.equal(h.read('manualUI.mobilePanel'),'closed');await h.click('manual-next-open',{token:hiddenToken});assert.equal(JSON.stringify(s),before);assert.equal(h.read('manualUI.nextActionMenu'),true);assert.match(h.root.innerHTML,/next-turn-cards/);
 const uid=s.players[0].hand[0].uid;await h.click('hand-card',{uid});assert.equal(h.read('manualUI.nextActionMenu'),false);await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid).id)});assert.equal(s.phase,'main');assert.equal(h.read('manualNextActionPrompt.open'),true);const afterCharge=JSON.stringify(s),token=h.read('manualNextActionPrompt.token');await h.click('manual-next-open',{token});assert.equal(JSON.stringify(s),afterCharge);assert.match(h.root.innerHTML,/ターン終了へ/);assert.equal(h.read('selectedHand'),null);await h.click('manual-next-open',{token});assert.equal(JSON.stringify(s),afterCharge);
 const next=e.getLegalActions(s).find(a=>a.kind==='toAttack');await h.click('manual-next-step',{index:String(next.id),token:h.read('manualNextActionPrompt.token')});assert.equal(s.phase,'attack');
 const afterPhase=JSON.stringify(s),end={index:String(e.getLegalActions(s).find(a=>a.kind==='endTurn').id),token:h.read('manualNextActionPrompt.token')};
 assert.match(h.root.innerHTML,/data-action="manual-next-end"[^>]*>ターンを終了する</);
 assert.doesNotMatch(h.root.innerHTML,/ターン終了の操作を選ぶ/);
 await h.click('manual-next-end',{...end,token:'old'});assert.equal(JSON.stringify(s),afterPhase);
 await h.click('manual-next-end',end);assert.equal(s.active,1);
 const afterEnd=JSON.stringify(s);await h.click('manual-next-end',end);assert.equal(JSON.stringify(s),afterEnd);
 assert.equal(h.read('manualNextActionPrompt.model'),null);h.read('aiPlayback?.dispose()');
});
test('next2848 local prompt cannot act on another battle, during payment or after exiting; returning to board keeps required selection unresolved',async()=>{
 const s=setup();give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile:true,autoPay:false}),token=h.read('manualNextActionPrompt.token'),before=JSON.stringify(s);h.read('const oldBattle=battle;battle={...battle};');await h.click('manual-next-open',{token});assert.equal(JSON.stringify(s),before);h.read('battle=oldBattle;render()');await h.click('hand-card',{uid:s.players[0].hand[0].uid});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});assert.equal(s.decision.type,'manaPayment');assert.equal(h.read('manualNextActionPrompt.model'),null);const payment=JSON.stringify(s);await h.click('manual-next-open',{token});assert.equal(JSON.stringify(s),payment);h.read("battle=null;view='home'");await h.click('manual-next-board',{token});assert.equal(JSON.stringify(s),payment);h.read('aiPlayback?.dispose()');
});

test('next2848 completed summon offers the next choice and required effect can be viewed on board without being skipped',async()=>{
 const s=setup();give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile:true,autoPay:false}),uid=s.players[0].hand[0].uid;await h.click('hand-card',{uid});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});while(s.decision?.type==='manaPayment'){const a=e.chooseAI(s);await h.click('battle-step',{index:String(a.id)});}assert.ok(s.players[0].battle.some(x=>x.uid===uid));assert.equal(h.read('manualNextActionPrompt.open'),true);const after=JSON.stringify(s);await h.click('manual-next-open',{token:h.read('manualNextActionPrompt.token')});await h.click('manual-next-all',{context:h.read('manualUI.context')});assert.equal(JSON.stringify(s),after);assert.equal(h.read('manualUI.nextActionMenu'),false);h.read('aiPlayback?.dispose()');
 const r=setup(),source=data.cards.find(c=>c.hyperTap===2);give(r,0,'battle',[source.id,'dm01-097','dm01-108']);e.step(r,e.getLegalActions(r).find(a=>a.kind==='hyper'));const q=harness(r,{mobile:true,autoPay:false});await q.click('manual-panel-toggle');assert.match(q.root.innerHTML,/manual-next-open/);const unresolved=JSON.stringify(r);await q.click('manual-next-board',{token:q.read('manualNextActionPrompt.token')});assert.equal(JSON.stringify(r),unresolved);assert.doesNotMatch(q.root.innerHTML,/class="battle-next-action/);assert.match(q.root.innerHTML,/aria-description="次の処理を選ぶ"/);await q.click('manual-next-open',{token:q.read('manualNextActionPrompt.token')});assert.equal(JSON.stringify(r),unresolved);assert.equal(q.read('manualUI.mobilePanel'),'actions');assert.equal(q.read('manualUI.nextActionMenu'),false);q.read('aiPlayback?.dispose()');
});

test('next2848 stale menu phase and attacker buttons cannot submit reused indices or turn a read-only attacker pick into an effect choice',async()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);s.phase='attack';const uid=s.players[0].battle[0].uid,h=harness(s,{mobile:true,autoPay:false});await h.click('manual-next-open',{token:h.read('manualNextActionPrompt.token')});const token=h.read('manualNextActionPrompt.token'),before=JSON.stringify(s);await h.click('manual-next-attacker',{uid,token:'old'});assert.equal(h.read('manualUI.attacker'),null);await h.click('manual-next-attacker',{uid,token});assert.equal(h.read('manualUI.attacker'),uid);assert.equal(JSON.stringify(s),before);await h.click('manual-next-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='endTurn').id),token});assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});

test('next2848 update backup excludes transient prompt owner and tokens while restoring the unchanged game and rejecting the old prompt',async()=>{
 const s=setup(),h=harness(s,{mobile:true,autoPay:false}),old=h.read('manualNextActionPrompt.token');await h.click('manual-next-open',{token:old});const {navigations}=updateHarness(h),before=structuredClone(s);await h.click('apply-update');assert.equal(navigations.length,1);const backup=appUpdates.readUpdateResume(h.context.sessionStorage);for(const key of ['nextActionPrompt','nextActionMenu','nextPromptHidden'])assert.equal(Object.hasOwn(backup.manualUI,key),false);assert.deepEqual(backup.battle.state,before);h.read("battle=null;view='decks'");assert.equal(h.read('restoreUpdatedSession()'),true);h.read('render()');assert.notEqual(h.read('manualNextActionPrompt.token'),old);const restored=h.read('JSON.stringify(battle.state)');await h.click('manual-next-open',{token:old});assert.equal(h.read('JSON.stringify(battle.state)'),restored);h.read('aiPlayback?.dispose()');
});

test('finder2852 real editor shortcuts preserve deck rows, restore filters, reject stale controls and record only successful additions',async()=>{
 const h=harness(setup(),{mobile:true});h.read("view='editor';edit={id:'finder-test',name:'カード探し',cards:[]};editRole='mine';editTab='cards';query='炎のたてがみ';civ='';costFilter='';typeFilter='';page=0;renderEditor()");
 const original=h.read('JSON.stringify(edit)');await h.click('finder-favorite',{id:'dm01-108'});assert.equal(h.read('JSON.stringify(edit)'),original);assert.ok(h.root.innerHTML.includes('★ お気に入り'));await h.click('finder-save');const key=h.read('cardFinder.snapshot().filters[0].id');h.read("query='存在しない検索';civ='光';page=5");await h.click('finder-load',{key});assert.equal(h.read('query'),'炎のたてがみ');assert.equal(h.read('civ'),'');assert.equal(h.read('page'),0);
 await h.click('quantity',{id:'dm01-108',delta:'1'});assert.equal(h.read('edit.cards[0].count'),1);assert.equal(h.read('cardFinder.snapshot().recent[0]'),'dm01-108');await h.click('finder-scope',{scope:'recent'});assert.ok(h.root.innerHTML.includes('data-id="dm01-108"'));const count=h.read('cardFinder.snapshot().recent.length');await h.click('quantity',{id:'dm23bd4-010',delta:'1'});assert.equal(h.read('cardFinder.snapshot().recent.length'),count);assert.equal(h.read('edit.cards.length'),1);
 await h.click('finder-remove',{key});assert.equal(h.read('cardFinder.snapshot().filters.length'),0);h.read("view='manual'");await h.click('finder-favorite',{id:'dm01-108'});assert.equal(h.read("cardFinder.snapshot().favorites.includes('dm01-108')"),true);
});

test('toggle2856 menu hides and restores only central guidance in every layout, keeps selections and invalidates detached prompt taps',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s),decks=h.read('JSON.stringify(saved.decks)');
 h.read('let guideWrites=[];localStorage.setItem=(key,value)=>guideWrites.push({key,value})');
 for(const mode of['guide','normal','tabletop']){
  await h.click('battle-layout-select',{mode});const token=h.read('manualNextActionPrompt.token');await toggleOperationGuide2879(h);
  assert.equal(h.read('nextPromptEnabled'),false);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action[" ]/);assert.doesNotMatch(h.root.innerHTML,/data-action="battle-next-toggle"/);
  await h.click('manual-next-open',{token});assert.equal(!!h.read('manualUI.nextActionMenu'),false);assert.equal(JSON.stringify(s),before);
  await h.click('hand-card',{uid:s.players[0].hand[0].uid});const hand=h.read('selectedHand');assert.ok(hand);await toggleOperationGuide2879(h);assert.equal(h.read('selectedHand'),hand);assert.equal(h.read('manualUI.mobilePanel'),'card');await h.click('manual-clear-hand');await h.click('manual-next-board',{token:h.read('manualNextActionPrompt.token')});assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action/);
 }
 assert.equal(JSON.stringify(s),before);assert.equal(h.read('JSON.stringify(saved.decks)'),decks);assert.equal(h.read('guideWrites.every(x=>x.key===NEXT_ACTION_VISIBILITY_KEY||x.key.includes("layout")||x.key.includes("tabletop"))'),true);
 h.read('aiPlayback?.dispose()');
});
test('toggle2856 disabling guidance persists across a native charge, preserves required picks and stays out of update backups',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false});await toggleOperationGuide2879(h);const uid=s.players[0].hand[0].uid;await h.click('hand-card',{uid});await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid).id)});assert.equal(s.phase,'main');assert.equal(h.read('nextPromptEnabled'),false);await h.click('manual-panel-toggle');assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action[" ]/);
 const r=setup(),source=data.cards.find(c=>c.hyperTap===2);give(r,0,'battle',[source.id,'dm01-097','dm01-108']);e.step(r,e.getLegalActions(r).find(a=>a.kind==='hyper'));const q=harness(r,{mobile:true,autoPay:false}),pending=JSON.stringify(r);await toggleOperationGuide2879(q);assert.equal(JSON.stringify(r),pending);assert.match(q.root.innerHTML,/manual-console/);assert.equal(q.read('manualUI.mobilePanel'),'actions');updateHarness(q);await q.click('apply-update');const backup=appUpdates.readUpdateResume(q.context.sessionStorage);assert.equal(Object.hasOwn(backup.manualUI,'nextPromptEnabled'),false);assert.equal(Object.hasOwn(backup.manualUI,'nextActionPrompt'),false);h.read('aiPlayback?.dispose()');q.read('aiPlayback?.dispose()');
});

test('commentary2857 left narration toggles center and header, menu shares the preference, and all layouts retain selection without moves',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s);h.read('let commentaryWrites=[];localStorage.setItem=(key,value)=>commentaryWrites.push({key,value})');
 assert.match(h.root.innerHTML,/class="tabletop-status-copy"[^>]*data-action="battle-commentary-toggle"/);assert.doesNotMatch(h.root.innerHTML,/class="battle-commentary"/);
 await h.click('battle-commentary-toggle');assert.equal(h.read('centralCommentary'),true);assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.match(h.root.innerHTML,/class="tabletop-status-copy is-commentary-collapse"[^>]*aria-label="実況縮小"/);assert.equal(h.read('nextPromptEnabled'),true);
 for(const mode of['guide','normal','tabletop']){await h.click('battle-layout-select',{mode});assert.match(h.root.innerHTML,/class="battle-commentary"/);}
 await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/aria-label="情報ガイドあり" aria-pressed="true"/);await h.click('battle-guide-set',{guide:'information',enabled:'off'});assert.equal(h.read('dialog.open'),true);await h.click('close-dialog');assert.equal(h.read('centralCommentary'),false);assert.doesNotMatch(h.root.innerHTML,/class="battle-commentary"/);
 await h.click('hand-card',{uid:s.players[0].hand[0].uid});const selected=h.read('selectedHand');await h.click('battle-commentary-toggle');assert.equal(h.read('selectedHand'),selected);assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal(JSON.stringify(s),before);
 updateHarness(h);await h.click('apply-update');assert.equal(Object.hasOwn(appUpdates.readUpdateResume(h.context.sessionStorage).manualUI,'centralCommentary'),false);h.read('aiPlayback?.dispose()');
});
test('commentary2857 CPU observation toggles commentary without advancing or restarting the paused playback',async()=>{
 const s=e.createGame([target,target],{seed:42,first:1}),h=harness(s,{mobile:true});h.read('battle.spectator=true;manualUI.spectator=true;scheduleAI()');await h.click('manual-ai-pause');const before=JSON.stringify(s);await h.click('battle-commentary-toggle');assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.equal(JSON.stringify(s),before);await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/aria-label="情報ガイドあり" aria-pressed="true"/);h.read('aiPlayback.dispose()');
});
test('guides2867 manual menu independently selects all four guide combinations without a move or closing the menu',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s),savedBefore=h.read('JSON.stringify(saved)');
 for(const information of ['on','off'])for(const operation of ['on','off']){
  await h.click('manual-options');await h.click('battle-guide-set',{guide:'information',enabled:information});await h.click('battle-guide-set',{guide:'operation',enabled:operation});
  assert.equal(h.read('dialog.open'),true);assert.equal(h.read('centralCommentary'),information==='on');assert.equal(h.read('nextPromptEnabled'),operation==='on');
  assert.equal(/class="battle-commentary"/.test(h.root.innerHTML),information==='on');assert.equal(/class="battle-next-action[" ]/.test(h.root.innerHTML),operation==='on');
  assert.equal(JSON.stringify(s),before);assert.equal(h.read('JSON.stringify(saved)'),savedBefore);await h.click('close-dialog');
 }
 assert.match(h.root.innerHTML,/マナを置かずに進む/);
 await h.click('hand-card',{uid:s.players[0].hand[0].uid});const selected=h.read('selectedHand');await h.click('manual-options');await h.click('battle-guide-set',{guide:'information',enabled:'on'});assert.equal(h.read('selectedHand'),selected);assert.equal(h.read('manualUI.mobilePanel'),'card');assert.equal(JSON.stringify(s),before);
 await h.click('close-dialog');const flag=h.read('centralCommentary');await h.click('battle-guide-set',{guide:'information',enabled:flag?'off':'on'});assert.equal(h.read('centralCommentary'),flag);h.read('aiPlayback?.dispose()');
});
test('guides2867 menu choices preserve selected mana and reject spectator operation changes',async()=>{
 const s=setup();give(s,0,'mana',['dm01-097','dm01-097','dm01-097']);give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile:true,autoPay:false}),play=e.getLegalActions(s).find(a=>a.kind==='play');
 await h.click('battle-step',{index:String(play.id)});const pick=e.getLegalActions(s).find(a=>a.kind==='selectMana');await h.click('manual-mana',{index:String(pick.id),context:h.read('manualUI.context')});const before=JSON.stringify(s);
 await h.click('manual-options');await h.click('battle-guide-set',{guide:'operation',enabled:'off'});await h.click('battle-guide-set',{guide:'information',enabled:'on'});assert.equal(JSON.stringify(s),before);assert.equal(s.decision.selected.length,1);await h.click('close-dialog');assert.match(h.root.innerHTML,/支払うマナを選ぼう/);
 h.read('battle.spectator=true;manualUI.spectator=true');await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/観戦中は操作ガイドを表示しません/);await h.click('battle-guide-set',{guide:'operation',enabled:'on'});assert.equal(h.read('nextPromptEnabled'),false);assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});
for(const spectator of [false,true])test('header2868 paused CPU keeps playback in the header and a single step remains available in the menu '+spectator,async()=>{
 const s=e.createGame([target,target],{seed:42,first:1}),h=harness(s,{mobile:true,autoPay:false});h.read(`battle.spectator=${spectator};manualUI.spectator=${spectator};scheduleAI()`);await h.click('manual-ai-pause');
 const before=structuredClone(s),bar=h.root.innerHTML.slice(h.root.innerHTML.indexOf('<section class="tabletop-status'),h.root.innerHTML.indexOf('<div class="manual-layout"'));
 assert.match(bar,/data-action="manual-ai-pause"/);assert.doesNotMatch(bar,/data-action="manual-ai-next"|data-action="leave-battle"/);
 await h.click('manual-options');assert.match(h.read('dialog.innerHTML'),/data-action="manual-ai-next"/);assert.match(h.read('dialog.innerHTML'),/data-action="leave-battle"/);assert.deepEqual(s,before);
 await h.click('manual-ai-next');assert.equal(s.actions,before.actions+1);assert.equal(h.read('aiPlayback.snapshot().paused'),true);assert.equal(h.timers.size,0);h.read('aiPlayback.dispose()');
});


test('collapse2860 right header folds the central operation guide without skipping mana or a required decision',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s),token=h.read('manualNextActionPrompt.token');const bar=()=>h.root.innerHTML.slice(h.root.innerHTML.indexOf('<section class="tabletop-status'),h.root.innerHTML.indexOf('<div class="manual-layout"'));
 assert.match(bar(),/data-next-header/);assert.match(bar(),/操作を閉じる/);assert.doesNotMatch(bar(),/data-action="manual-primary"/);await h.click('manual-next-board',{token});assert.equal(JSON.stringify(s),before);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action/);assert.match(bar(),/aria-label="操作を開く"/);assert.doesNotMatch(bar(),/data-action="manual-primary"/);await h.click('manual-next-open',{token});assert.equal(h.read('manualUI.nextActionMenu'),false);await h.click('manual-next-open',{token:h.read('manualNextActionPrompt.token')});assert.equal(JSON.stringify(s),before);assert.match(h.root.innerHTML,/マナを置かずに進む/);h.read('aiPlayback?.dispose()');
 const r=setup(),source=data.cards.find(c=>c.hyperTap===2);give(r,0,'battle',[source.id,'dm01-097','dm01-108']);e.step(r,e.getLegalActions(r).find(a=>a.kind==='hyper'));const q=harness(r,{mobile:true,autoPay:false});await q.click('manual-panel-toggle');const pending=JSON.stringify(r);assert.match(q.root.innerHTML,/data-next-header/);await q.click('manual-next-board',{token:q.read('manualNextActionPrompt.token')});assert.equal(JSON.stringify(r),pending);assert.match(q.root.innerHTML,/aria-description="次の処理を選ぶ"/);q.read('aiPlayback?.dispose()');
});

test('overview2861 show whole board temporarily hides both central overlays without saving preferences or playing, and restores them',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false});await h.click('battle-commentary-toggle');const before=JSON.stringify(s),settings=h.read('[nextPromptEnabled,centralCommentary].join()'),token=h.read('boardOverviewState.token');assert.match(h.root.innerHTML,/class="battle-next-action/);assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal((h.root.innerHTML.match(/data-action="battle-board-view"/g)||[]).length,1);
 await h.click('battle-board-view',{token});assert.equal(h.read('boardOverviewState.active'),true);assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action|class="battle-commentary"/);assert.match(h.root.innerHTML,/中央表示に戻す/);assert.equal(h.read('[nextPromptEnabled,centralCommentary].join()'),settings);assert.equal(JSON.stringify(s),before);await h.click('battle-board-view',{token});assert.equal(h.read('boardOverviewState.active'),true);
 await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});assert.match(h.root.innerHTML,/class="battle-next-action/);assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal(JSON.stringify(s),before);
 await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});const stale=h.read('boardOverviewState.token');updateHarness(h);await h.click('apply-update');assert.equal(Object.hasOwn(appUpdates.readUpdateResume(h.context.sessionStorage).manualUI,'boardOverview'),false);h.read('battle={...battle};render()');assert.equal(h.read('boardOverviewState.active'),false);await h.click('battle-board-view',{token:stale});assert.equal(h.read('boardOverviewState.active'),false);h.read('aiPlayback?.dispose()');
});
test('overview2861 narration-only entry and a pending mandatory effect stay available without modifying the decision',async()=>{
 const h=harness(setup(),{mobile:true,autoPay:false});await toggleOperationGuide2879(h);await h.click('battle-commentary-toggle');assert.match(h.root.innerHTML,/battle-commentary-tools/);await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});assert.equal(h.read('nextPromptEnabled'),false);assert.equal(h.read('centralCommentary'),true);assert.doesNotMatch(h.root.innerHTML,/class="battle-commentary"/);await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});assert.match(h.root.innerHTML,/class="battle-commentary"/);h.read('aiPlayback?.dispose()');
 const r=setup(),source=data.cards.find(c=>c.hyperTap===2);give(r,0,'battle',[source.id,'dm01-097','dm01-108']);e.step(r,e.getLegalActions(r).find(a=>a.kind==='hyper'));const q=harness(r,{mobile:true,autoPay:false});await q.click('manual-panel-toggle');const pending=JSON.stringify(r);await q.click('battle-board-view',{token:q.read('boardOverviewState.token')});assert.equal(JSON.stringify(r),pending);q.read("manualUI.mobilePanel='actions';manualUI.panelMinimized=false;render()");assert.equal(q.read('manualUI.mobilePanel'),'actions');assert.match(q.root.innerHTML,/manual-console/);assert.equal(JSON.stringify(r),pending);q.read('aiPlayback?.dispose()');
});

test('guides2869 explicit narration restore exits whole-board preview and keeps selected card without a move',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s);
 await h.click('battle-commentary-toggle');await h.click('battle-board-view',{token:h.read('boardOverviewState.token')});assert.doesNotMatch(h.root.innerHTML,/class="battle-commentary"/);assert.doesNotMatch(h.root.innerHTML,/class="commentary-collapse-label"/);
 const stale=h.read('boardOverviewState.token');await h.click('battle-commentary-toggle');assert.equal(h.read('centralCommentary'),true);assert.equal(h.read('boardOverviewState.active'),false);assert.match(h.root.innerHTML,/class="battle-commentary"/);await h.click('battle-board-view',{token:stale});assert.equal(h.read('boardOverviewState.active'),false);
 await h.click('hand-card',{uid:s.players[0].hand[0].uid});assert.doesNotMatch(h.root.innerHTML,/class="commentary-collapse-label"/);const selected=h.read('selectedHand');await h.click('battle-commentary-toggle');assert.equal(h.read('selectedHand'),selected);assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.match(h.root.innerHTML,/class="battle-commentary"/);assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});
test('guides2869 right-side restore reopens the same central guide without opening a drawer or advancing the phase',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),before=JSON.stringify(s);const first=h.read('manualNextActionPrompt.token');
 await h.click('manual-next-board',{token:first});const token=h.read('manualNextActionPrompt.token');await h.click('manual-next-restore',{token});assert.equal(h.read('manualNextActionPrompt.open'),true);assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.match(h.root.innerHTML,/class="battle-next-action"/);assert.equal(JSON.stringify(s),before);
 await h.click('manual-next-board',{token:h.read('manualNextActionPrompt.token')});await h.click('manual-next-restore',{token});assert.equal(h.read('manualNextActionPrompt.open'),false);await h.click('manual-next-restore',{token:h.read('manualNextActionPrompt.token')});await h.click('manual-next-open',{token:h.read('manualNextActionPrompt.token')});assert.equal(h.read('manualUI.mobilePanel'),'actions');assert.match(h.root.innerHTML,/data-action="manual-panel-toggle"[^>]*>操作を閉じる/);await h.click('manual-panel-toggle');assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});

test('guides2869 manual header opens selected card without executing the displayed primary move',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false}),uid=s.players[0].hand[0].uid;await h.click('hand-card',{uid});await h.click('battle-commentary-toggle');const before=JSON.stringify(s);await h.click('manual-primary',{headerPrimary:'true',context:h.read('manualUI.context')});assert.equal(h.read('manualUI.mobilePanel'),'card');assert.equal(h.read('selectedHand'),uid);assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});

test('selection2870 returning from an unusable hand preview clears only its local selection in all layouts',async()=>{
 for(const mode of ['normal','tabletop','guide']){const s=setup();give(s,0,'mana',[]);give(s,0,'hand',['dm01-108']);const uid=s.players[0].hand[0].uid,h=harness(s,{mobile:true,autoPay:false});await h.click('battle-layout-select',{mode});const before=JSON.stringify(s);await h.click('hand-card',{uid});assert.equal(h.read('selectedHand'),uid);assert.match(h.root.innerHTML,/data-action="manual-clear-hand">選択を解除/);assert.match(h.root.innerHTML,/>選択を解除して戻る<\/button>/);await h.click('manual-panel-toggle');assert.equal(h.read('selectedHand'),null);assert.equal(h.read('manualUI.hand'),null);assert.equal(h.read('manualUI.mobilePanel'),'closed');assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');}
});
test('selection2870 returning to the board during mana payment preserves required selected mana and the pending play',async()=>{
 const s=setup();give(s,0,'mana',['dm01-097','dm01-097','dm01-097']);give(s,0,'hand',['dm01-097']);const h=harness(s,{mobile:true,autoPay:false});await h.click('hand-card',{uid:s.players[0].hand[0].uid});const play=e.getLegalActions(s).find(a=>a.kind==='play');await h.click('battle-step',{index:String(play.id)});const pick=e.getLegalActions(s).find(a=>a.kind==='selectMana');await h.click('manual-mana',{index:String(pick.id),context:h.read('manualUI.context')});const before=JSON.stringify(s);await h.click('manual-panel-toggle');assert.equal(JSON.stringify(s),before);assert.equal(s.decision.type,'manaPayment');assert.equal(s.decision.selected.length,1);assert.match(h.root.innerHTML,/選択を保って盤面を見る/);h.read('aiPlayback?.dispose()');
});

test('compact2871 folded central prompt disappears while right header restores it and narration keeps whole-board access',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false});await h.click('battle-commentary-toggle');const before=JSON.stringify(s);await h.click('manual-next-board',{token:h.read('manualNextActionPrompt.token')});assert.doesNotMatch(h.root.innerHTML,/class="battle-next-action|次の操作を開く/);assert.match(h.root.innerHTML,/battle-commentary-tools/);assert.equal((h.root.innerHTML.match(/data-action="battle-board-view"/g)||[]).length,1);assert.match(h.root.innerHTML,/data-action="manual-next-restore"/);await h.click('manual-next-restore',{token:h.read('manualNextActionPrompt.token')});assert.match(h.root.innerHTML,/class="battle-next-action"/);assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});

test('readable2873 guide-off header opens and closes the operation pane without skipping charge',async()=>{
 const s=e.createGame([target,target],{seed:2020}),h=harness(s,{mobile:true,autoPay:false});await toggleOperationGuide2879(h);const before=JSON.stringify(s);assert.match(h.root.innerHTML,/data-header-primary="true"[^>]*>操作を開く/);await h.click('manual-primary',{headerPrimary:'true',context:h.read('manualUI.context')});assert.equal(h.read('manualUI.mobilePanel'),'actions');assert.match(h.root.innerHTML,/data-action="manual-panel-toggle"[^>]*>操作を閉じる/);assert.equal(JSON.stringify(s),before);await h.click('manual-panel-toggle');assert.equal(JSON.stringify(s),before);h.read('aiPlayback?.dispose()');
});

test('mana2877 manual and spectator menu changes only the device display and preserves selected payment across layouts',async()=>{
 const s=setup();give(s,0,'hand',['dm01-097']);give(s,0,'mana',['dm01-097','dm01-097','dm01-097']);const h=harness(s,{mobile:true,autoPay:false});
 await h.click('battle-step',{index:String(e.getLegalActions(s).find(a=>a.kind==='play').id)});await h.click('manual-mana',{index:String(e.getLegalActions(s).find(a=>a.kind==='selectMana').id),context:h.read('manualUI.context')});
 const before=JSON.stringify(s);h.read('const manaWrites2877=[];localStorage.setItem=(key,value)=>manaWrites2877.push([key,value])');
 for(const layout of ['guide','normal','tabletop']){
  h.read(`battleLayoutMode='${layout}';tabletopView=battleLayoutMode!=='normal';guideView=battleLayoutMode==='guide';render()`);assert.equal(h.read('manualUI.guide'),layout==='guide');await h.click('manual-options');
  for(const orientation of ['inverted','upright']){await h.click('battle-mana-orientation',{orientation});assert.equal(h.read('manaOrientation'),orientation);assert.match(h.read('dialog.innerHTML'),new RegExp('data-orientation="'+orientation+'" aria-pressed="true"'));assert.equal(JSON.stringify(s),before);assert.equal(s.decision.selected.length,1);}
  await h.click('close-dialog');
 }
 h.read('battle.spectator=true;manualUI.spectator=true');await h.click('manual-options');await h.click('battle-mana-orientation',{orientation:'inverted'});assert.equal(h.read('manaOrientation'),'inverted');assert.equal(JSON.stringify(s),before);
 assert.equal(h.read('manaWrites2877.every(([key])=>key===MANA_ORIENTATION_KEY)'),true);await h.click('close-dialog');await h.click('battle-mana-orientation',{orientation:'upright'});assert.equal(h.read('manaOrientation'),'inverted');h.read('aiPlayback?.dispose()');
});

async function toggleOperationGuide2879(h){
 assert.doesNotMatch(h.root.innerHTML,/data-action="battle-next-toggle"/);
 const enabled=h.read('nextPromptEnabled')?'off':'on';
 await h.click('manual-options');await h.click('battle-guide-set',{guide:'operation',enabled});await h.click('close-dialog');
 assert.doesNotMatch(h.root.innerHTML,/data-action="battle-next-toggle"/);
}

test('quick128 direct hand shortcuts keep inspect, payment and physical copy separate',async()=>{
 for(const mobile of [true,false]){
  const s=setup();s.phase='charge';give(s,0,'hand',['dm01-108','dm01-108']);
  const h=harness(s,{mobile,autoPay:false}),[x,y]=s.players[0].hand;
  const data=(kind,uid)=>({uid,index:String(e.getLegalActions(s).find(a=>a.kind===kind&&a.uid===uid).id),token:h.read('manualNextActionPrompt.token')});
  try{
   assert.match(h.root.innerHTML,/data-action="manual-quick-hand"/);
   const first=data('charge',x.uid);
   await h.click('manual-quick-hand',{...first,uid:y.uid});assert.equal(s.phase,'charge');
   await h.click('manual-quick-hand',first);assert.equal(s.phase,'main');assert.equal(s.players[0].hand[0].uid,y.uid);
   const moves=s.actions;await h.click('manual-quick-hand',first);assert.equal(s.actions,moves);
   await h.click('hand-card',{uid:y.uid});assert.equal(s.actions,moves);await h.click('manual-clear-hand');
   await h.click('manual-quick-hand',data('play',y.uid));assert.equal(s.decision?.type,'manaPayment');
   assert.doesNotMatch(h.root.innerHTML,/data-action="manual-quick-hand"/);
  }finally{h.read('aiPlayback?.dispose()')}
 }
});
test('quick128 empty hand and empty main require one explicit step each, no automatic turn end',async()=>{
 const s=setup();s.phase='charge';const h=harness(s,{mobile:true,autoPay:false});
 for(const phase of ['main','attack']){
  assert.match(h.root.innerHTML,/data-action="manual-next-phase"/);
  const step={token:h.read('manualNextActionPrompt.token'),index:String(e.getLegalActions(s)[0].id)};
  await h.click('manual-next-phase',{...step,token:'old'});assert.notEqual(s.phase,phase);
  await h.click('manual-next-phase',step);assert.equal(s.phase,phase);
  await h.click('manual-next-phase',step);assert.equal(s.phase,phase);
 }
 assert.equal(s.active,0);h.read('aiPlayback?.dispose()');
});
test('quick128 the only attack target opens a preview without declaring an attack',async()=>{
 const s=setup();s.phase='attack';give(s,0,'battle',['dm01-108']);give(s,1,'shields',[]);
 const h=harness(s,{mobile:true,autoPay:false}),uid=s.players[0].battle[0].uid;
 await h.click('manual-creature',{player:'0',uid});
 assert.equal(h.read('manualUI.attackChoice?.uid'),uid);assert.equal(s.actions,0);
 await h.click('manual-cancel-attack');assert.equal(s.actions,0);h.read('aiPlayback?.dispose()');
});
test('quick130 a sole defense pass is one deliberate tap on mobile',async()=>{
 const s=setup();s.active=1;s.phase='attack';give(s,1,'battle',['dm01-097']);give(s,0,'battle',[]);give(s,0,'shields',[]);
 e.step(s,e.getLegalActions(s).find(x=>x.kind==='attack'&&x.target==='player'));
 const h=harness(s,{mobile:true,autoPay:false});
 try{
  assert.match(h.root.innerHTML,/manual-next-pass/);
  const attrs={token:h.read('manualNextActionPrompt.token'),index:String(e.getLegalActions(s)[0].id)};
  await h.click('manual-next-pass',{...attrs,token:'old'});assert.notEqual(s.winner,1);
  await h.click('manual-next-pass',attrs);assert.equal(s.winner,1);
 }finally{h.read('aiPlayback?.dispose()');}
});
test('quick130 simultaneous effects stay selectable and visible in the open panel',()=>{
 const s=setup();s.active=0;s.phase='attack';
 give(s,0,'battle',['dmrp03-s03','dmrp03-s03']);give(s,0,'deck',Array(6).fill('dm01-108'));
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='endTurn'));
 const h=harness(s,{mobile:true});
 try{
  assert.equal(s.decision.type,'effectOrder');
  assert.equal(e.getLegalActions(s).length,2);
  assert.match(h.root.innerHTML,/is-effect">効果処理/);
  assert.doesNotMatch(h.root.innerHTML,/manual-next-pass/);
 }finally{h.read('aiPlayback?.dispose()');}
});

test('home from a completed match preserves the recorded result and works for CPU spectators',async()=>{
 for(const spectator of [true,false]){
  const h=harness(e.createGame([PRESETS[0],target],{seed:112,first:0}),{mobile:true});
  assert.doesNotMatch(h.root.innerHTML,/class="btn result-home"/);
  h.read(`battle.spectator=${spectator};battle.state.winner=1;battle.state.reason='ダイレクトアタックが成立';render()`);
  assert.match(h.root.innerHTML,/class="btn result-home" data-action="nav" data-view="home">[^]*?ホームに戻る<\/button>/);
  assert.equal(h.root.innerHTML.match(/class="btn result-home"/g).length,1);
  const results=h.read('JSON.stringify(saved.manualResults)');
  await h.click('nav',{view:'home'});
  assert.equal(h.read('view'),'home');
  assert.equal(h.read('JSON.stringify(saved.manualResults)'),results);
 }
});

test('reselecting the same attack rejects stale cancel and confirm even with identical indices',async()=>{
 const s=setup();give(s,0,'mana',[]);give(s,1,'mana',[]);give(s,0,'battle',['dm01-097']);give(s,1,'battle',[]);s.players[0].battle[0].entered=0;s.phase='attack';const a=e.getLegalActions(s).find(a=>a.kind==='attack'),h=harness(s,{mobile:true,autoPay:false}),before=s.actions;
 await h.click('battle-step',{index:String(a.id)});
 const index=String(a.id),review=h.read('manualUI.attackReviewToken');
 assert.ok(review&&h.root.innerHTML.includes('data-review="'+review+'"'));
 await h.click('manual-cancel-attack',{review});await h.click('battle-step',{index});
 const current=h.read('manualUI.attackReviewToken');assert.notEqual(current,review);
 for(const action of ['manual-cancel-attack','manual-confirm-attack'])await h.click(action,{review,index});
 assert.equal(s.actions,before);assert.equal(h.read('manualUI.attackChoice.id'),a.id);
 await h.click('manual-confirm-attack',{index,review:current});
 await h.click('manual-confirm-attack',{index,review:current});assert.equal(s.actions,before+1);
});
