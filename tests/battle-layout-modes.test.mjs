import test from 'node:test';import assert from 'node:assert/strict';
import {BATTLE_LAYOUT_MODES,nextBattleLayoutMode,readBattleLayoutMode,saveBattleLayoutMode,readGuideIntro,saveGuideIntro,battleLayoutPickerHTML} from '../dist/battle-layout-modes.js';
import {manualScreenHTML,newManualUI} from '../dist/manual-ui.js';import {onlineScreenHTML} from '../dist/online-ui.js';
import {e,setup,give} from './target-fixture.mjs';
const art=id=>`<span data-art="${id}"></span>`,icon=()=>'';
for(const spectator of [false,true])test('info2800 expanded manual and spectator share the compact status header and preserve native sidebar actions '+spectator,()=>{
 const s=setup();give(s,0,'hand',['dm01-108']);give(s,1,'hand',['dm01-097']);const before=structuredClone(s);
 const html=manualScreenHTML(s,{...newManualUI(),mobile:true,tabletop:false,spectator},{art,icon});
 assert.match(html,/class="tabletop-status is-unified"/);assert.match(html,/表示：拡大。全部に切り替える/);
 assert.match(html,/battle-exit-button[^>]*data-action="leave-battle"/);assert.equal((html.match(/class="expanded-side"/g)||[]).length,2);
 for(const player of [0,1])for(const zone of ['mana','grave'])assert.match(html,new RegExp('data-action="zone-detail" data-player="'+player+'" data-zone="'+zone+'"'));
 assert.deepEqual(s,before);
});
for(const seat of [0,1])test('info2800 expanded friend header and side information retain privacy and server action IDs '+seat,()=>{
 const p=()=>({name:'deck',deckCount:30,handCount:5,shieldCount:5,hand:[],battle:[],mana:[],grave:[],faceUpShields:[]}),game={turn:1,phase:'main',first:0,actor:seat,players:[p(),p()],actions:[{kind:'toAttack',id:57,label:'攻撃へ'}]};
 game.players[seat].hand=[{uid:'own',id:'dm01-108',name:'own',type:'creature',cost:2,under:[]}];
 const state={connected:true,room:{phase:'playing',revision:9,seat,game}},before=structuredClone(state),html=onlineScreenHTML(state,{user:{},tabletop:false,guide:false,art});
 assert.match(html,/class="tabletop-status is-unified"/);assert.match(html,/表示：拡大。全部に切り替える/);assert.equal((html.match(/class="expanded-side"/g)||[]).length,2);
 assert.equal((html.match(/data-action="online-card" data-uid="own"/g)||[]).length,1);assert.match(html,/手札・非公開/);assert.match(html,/data-revision="9"/);
 assert.deepEqual(state,before);
});
test('three local-only layouts preserve legacy preferences and tolerate blocked storage',()=>{const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};assert.equal(BATTLE_LAYOUT_MODES.length,3);assert.equal(readBattleLayoutMode(storage),'normal');m.set('duema-battle-tabletop-v1','tabletop');assert.equal(readBattleLayoutMode(storage),'tabletop');for(const id of ['normal','tabletop','guide']){saveBattleLayoutMode(id,storage);assert.equal(readBattleLayoutMode(storage),id);}assert.equal(saveBattleLayoutMode('bad',storage),'normal');const blocked={getItem(){throw Error();},setItem(){throw Error();}};assert.equal(readBattleLayoutMode(blocked),'normal');assert.equal(saveBattleLayoutMode('guide',blocked),'guide');assert.equal(readGuideIntro(blocked),true);});
test('first-time guide can be dismissed and restored independently of decks and matches',()=>{const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};assert.equal(readGuideIntro(storage),true);saveGuideIntro(false,storage);assert.equal(readGuideIntro(storage),false);saveGuideIntro(true,storage);assert.equal(readGuideIntro(storage),true);const html=battleLayoutPickerHTML('guide');for(const id of ['normal','tabletop','guide'])assert.match(html,new RegExp('data-mode="'+id+'"'));assert.match(html,/通常 · 選択中/);});
for(const mode of ['normal','tabletop','guide'])test('manual '+mode+' retains native cards, legal moves and both fields without changing the game',()=>{const s=setup();give(s,0,'battle',['dm01-108']);give(s,0,'grave',['dm01-097']);const before=structuredClone(s),html=manualScreenHTML(s,{...newManualUI(),mobile:true,tabletop:mode!=='normal',guide:mode==='guide',guideHelp:true},{art,icon});assert.deepEqual(s,before);if(mode==='guide'){assert.match(html,/guide-board/);assert.equal((html.match(/カードを見る ›/g)||[]).length,2);assert.equal((html.match(/class="guide-first-help"/g)||[]).length,1);assert.match(html,/data-action="zone-detail" data-player="0" data-zone="grave"/);}else assert.doesNotMatch(html,/guide-first-help|guide-board/);assert.match(html,/自分のバトルゾーン/);assert.match(html,/相手のバトルゾーン/);});
for(const seat of [0,1])test('online guide uses current native zone actions and never reveals opposing private hand '+seat,()=>{const p=()=>({name:'p',deckCount:30,handCount:1,shieldCount:5,hand:[],battle:[],mana:[],grave:[],faceUpShields:[]}),game={turn:1,phase:'main',actor:seat,players:[p(),p()],actions:[{kind:'toAttack',id:5,label:'攻撃へ'}]};game.players[0].name='FIRST_DECK_NAME_2782';game.players[1].name='SECOND_DECK_NAME_2782';game.players[0].extra=[{uid:'extra0',id:'dm01-108'}];game.players[1].extra=[{uid:'extra1',id:'dm01-108'}];game.players[seat].hand=[{uid:'own',id:'dm01-108',name:'own',type:'creature',cost:2,under:[]}];game.players[1-seat].mana=[{uid:'hidden-mana',id:'dm23ex3-024',name:'PRIVATE_MANA_NAME',faceDown:true,hidden:true},{uid:'public-mana',id:'dm01-097',name:'public mana'}];const state={connected:true,room:{phase:'playing',code:'AAAAAAAAAAAAAAAA',revision:7,seat,game}},before=structuredClone(state),html=onlineScreenHTML(state,{user:{},tabletop:true,guide:true,guideHelp:true,art});assert.match(html,/guide-board/);assert.match(html,/data-action="online-zone" data-player="0" data-zone="grave"/);assert.match(html,/data-action="online-zone" data-player="1" data-zone="grave"/);assert.equal((html.match(/class="guide-first-help"/g)||[]).length,1);assert.equal((html.match(/data-uid="own"/g)||[]).length,1);assert.match(html,/data-art="dm01-097"/);assert.doesNotMatch(html,/PRIVATE_MANA_NAME|data-art="dm23ex3-024"/);assert.doesNotMatch(html,/FIRST_DECK_NAME_2782|SECOND_DECK_NAME_2782/);assert.equal((html.match(/data-zone="extra"/g)||[]).length,2);assert.match(html,/裏向きのマナ/);assert.deepEqual(state,before);});
const {bindGuideScreen}=await import('../dist/battle-layout-modes.js');
test('guide fit uses independent battle mana and hand sizes, and cleanup removes device-only sizing',()=>{const vars=new Map(),style={setProperty:(k,v)=>vars.set(k,v),removeProperty:k=>vars.delete(k)},lane=h=>({clientHeight:h}),hand=lane(88),board={querySelectorAll:q=>q==='.play-creatures'?[lane(190),lane(150)]:q==='.board-mana-cards'?[lane(50)]:[lane(34),lane(42)]},root={style,querySelector:q=>q==='.guide-board'?board:hand},view={innerHeight:844,getComputedStyle:()=>({paddingTop:'0',paddingBottom:'0'}),addEventListener(){},removeEventListener(){}};const stop=bindGuideScreen(root,{view});assert.equal(vars.get('--table-card-height'),'150px');assert.equal(vars.get('--guide-mana-card-height'),'50px');assert.equal(vars.get('--guide-hand-card-height'),'88px');assert.equal(vars.get('--table-utility-card-height'),'34px');stop();assert.equal(vars.size,0);});

test('guide observes lane resizing after viewport and help changes and does not rewrite unchanged sizes',()=>{
 const observed=[],vars=new Map();let notify,writes=0,stopped=false;
 const lane=h=>({clientHeight:h}),battle=[lane(50),lane(60)],mana=lane(38),shield=lane(40),hand=lane(58);
 const board={querySelector:()=>null,querySelectorAll:q=>q==='.play-creatures'?battle:q==='.board-mana-cards'?[mana]:q==='.shield-tiles'?[shield]:[...battle,mana,shield]};
 const root={style:{getPropertyValue:k=>vars.get(k),setProperty:(k,v)=>{writes++;vars.set(k,v);},removeProperty:k=>vars.delete(k)},querySelector:q=>q==='.guide-board'?board:hand};
 const view={innerHeight:572,getComputedStyle:()=>({paddingTop:'2',paddingBottom:'6'}),ResizeObserver:class{constructor(cb){notify=cb;}observe(x){observed.push(x);}disconnect(){stopped=true;}},addEventListener(){},removeEventListener(){}};
 const stop=bindGuideScreen(root,{view});for(const x of [...battle,mana,shield,hand])assert.ok(observed.includes(x));
 assert.equal(vars.get('--table-card-height'),'42px');const initialWrites=writes;notify();assert.equal(writes,initialWrites);
 battle[0].clientHeight=70;notify();assert.equal(vars.get('--table-card-height'),'52px');mana.clientHeight=46;notify();assert.equal(vars.get('--guide-mana-card-height'),'38px');
 stop();assert.equal(stopped,true);assert.equal(vars.size,0);
});

test('normal layout puts counts and native grave and shield controls in the right sidebar',async()=>{
 const {guideFieldHTML,guideUtilityHTML}=await import('../dist/battle-layout-modes.js');
 for(const own of [true,false]){
  const utility=guideUtilityHTML({own,deckCount:28,graveCount:3,graveArt:'UNUSED_BIG_GRAVE_ART',graveAction:'data-action="native-grave"'});
  const html=guideFieldHTML({own,mana:'<section class="play-mana">MANA</section>',shields:'<section class="play-shields">SHIELDS</section>',creatures:'CREATURES',utilities:utility,heading:'HEADING',count:2});
  assert.doesNotMatch(html,/guide-resources|UNUSED_BIG_GRAVE_ART|tabletop-utility/);assert.match(html,/play-resources guide-piles/);assert.match(html,/data-action="native-grave"/);assert.match(html,/墓地3枚・カードを見る/);
  assert.match(html,/<aside class="guide-side"[^>]*>HEADING[\s\S]*guide-piles[\s\S]*SHIELDS<\/section><\/aside>/);assert.doesNotMatch(html,/guide-countbar/);assert.match(html,/data-tabletop-scroll="info:(own|opponent)"/);
  assert.equal(html.indexOf('MANA')<html.indexOf('CREATURES'),!own);
 }
});

test('normal mode shows both public mana lanes while masking the opponent facedown mana',()=>{
 const s=setup();give(s,0,'mana',['dm01-097']);give(s,1,'mana',['dm01-108','dm23ex3-024']);s.players[1].mana[1].faceDown=true;
 const before=structuredClone(s),html=manualScreenHTML(s,{...newManualUI(),tabletop:true,guide:true,mobile:true},{art,icon});
 assert.equal((html.match(/class="board-mana-cards"/g)||[]).length,2);assert.match(html,/data-art="dm01-108"/);assert.doesNotMatch(html,/data-art="dm23ex3-024"/);assert.match(html,/裏向きのマナ/);assert.deepEqual(s,before);
});

test('normal board omits deck names while retaining hand counts and native special-zone controls',async()=>{
 const {manualBoardHTML}=await import('../dist/manual-ui.js');const s=setup();s.players[0].name='SELF_DECK_NAME_2782';s.players[1].name='OTHER_DECK_NAME_2782';give(s,0,'extra',['dm01-108']);give(s,1,'extra',['dm01-097']);give(s,0,'hand',['dm01-108']);const before=structuredClone(s);
 const html=manualBoardHTML(s,{...newManualUI(),mobile:true,tabletop:true,guide:true},{art,icon});assert.doesNotMatch(html,/SELF_DECK_NAME_2782|OTHER_DECK_NAME_2782/);assert.equal((html.match(/class="guide-side"/g)||[]).length,2);assert.match(html,/手札 1/);assert.match(html,/手札 0・非公開/);assert.equal((html.match(/data-zone="extra"/g)||[]).length,2);assert.deepEqual(s,before);
 for(const tabletop of [false,true]){const old=manualBoardHTML(s,{...newManualUI(),mobile:true,tabletop,guide:false},{art,icon});assert.match(old,/SELF_DECK_NAME_2782/);assert.match(old,/OTHER_DECK_NAME_2782/);}
});

test('layout2786 cycles normal expanded all in order and keeps existing storage IDs',()=>{
 assert.deepEqual(BATTLE_LAYOUT_MODES.map(m=>[m.id,m.name]),[['guide','通常'],['normal','拡大'],['tabletop','全部']]);
 let mode='guide';for(const expected of ['normal','tabletop','guide','normal']){mode=nextBattleLayoutMode(mode);assert.equal(mode,expected);}
});
test('layout2786 normal layout keeps battle cards larger than mana and hand in constrained lanes',()=>{
 for(const available of [34,70,96,180]){
  const vars=new Map(),lane=h=>({clientHeight:h}),board={querySelector:()=>null,querySelectorAll:q=>q==='.play-creatures'?[lane(available),lane(available+8)]:q==='.board-mana-cards'?[lane(200)]:[lane(44)]};
  const root={style:{setProperty:(k,v)=>vars.set(k,v),removeProperty:k=>vars.delete(k)},querySelector:q=>q==='.guide-board'?board:lane(300)},view={innerHeight:572,getComputedStyle:()=>({paddingTop:'0',paddingBottom:'0'}),addEventListener(){},removeEventListener(){}};
  const stop=bindGuideScreen(root,{view}),size=k=>parseFloat(vars.get(k));
  assert.ok(size('--table-card-height')>size('--guide-mana-card-height'));assert.ok(size('--table-card-height')>size('--guide-hand-card-height'));assert.ok(size('--table-card-height')<=available);assert.equal(size('--table-card-width'),size('--table-card-height')*5/7);stop();assert.equal(vars.size,0);
 }
});

test('headless2791 battle regions retain accessible counts and native actions without a visible heading row',async()=>{
 const {guideFieldHTML}=await import('../dist/battle-layout-modes.js');
 const {tabletopFieldHTML}=await import('../dist/tabletop-view.js');
 for(const own of [false,true]){
  const parts={own,count:7,mana:'MANA',shields:'SHIELDS',utilities:'PILES',heading:'COUNTS',creatures:'<button data-action="native-creature">CREATURE</button>'};
  const html=guideFieldHTML(parts);assert.match(html,/guide-battle" aria-label="[^"]+7体"/);assert.doesNotMatch(html,/tabletop-zone-heading/);assert.match(html,/data-action="native-creature"/);assert.match(html,/COUNTSPILESSHIELDS/);
  assert.match(tabletopFieldHTML(parts),/tabletop-zone-heading/);
 }
});

test('exit2793 both fullscreen layouts expose exactly one exit action in the visible toolbar',()=>{
 const s=setup();s.phase='charge';for(const p of [0,1])give(s,p,'mana',[]);
 for(const spectator of [false,true])for(const guide of [false,true]){
  const html=manualScreenHTML(s,{...newManualUI(),mobile:true,tabletop:true,guide,spectator},{art,icon});
  const bar=html.slice(html.indexOf('<section class="tabletop-status'),html.indexOf('<div class="manual-layout"'));
  assert.equal((bar.match(/data-action="leave-battle"/g)||[]).length,1);assert.match(bar,/class="battle-exit-button"/);assert.match(bar,new RegExp('aria-label="'+(spectator?'観戦':'対戦')+'を終了">終了</button>'));
 }
});

test('layout2852 each layout choice has a labelled visual preview without changing match or layout storage',()=>{
 const html=battleLayoutPickerHTML('guide');assert.equal((html.match(/role="img"/g)||[]).length,3);for(const name of ['通常','拡大','全部'])assert.match(html,new RegExp('aria-label="'+name+'の配置見本'));assert.match(html,/端末や枚数で変わります/);assert.match(html,/data-mode="guide" aria-pressed="true"/);assert.doesNotMatch(html,/<img|http|battle-step|online-move/);
});
