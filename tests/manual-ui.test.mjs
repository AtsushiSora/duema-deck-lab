import test,{after} from 'node:test';import assert from 'node:assert/strict';
import {e,PRESETS,target,DOGI,VEG,GEN,GG,DREAM,ROD,Y,KIRA,RS,inst,give,act,setup,cast,attack,drain} from './target-fixture.mjs';
import {newManualUI,manualModel,manualScreenHTML,manualBoardHTML,boardChoice,confirmEndTurn,selectionHint} from '../dist/manual-ui.js';
const h={art:id=>`<span class="test-art" data-card="${id}"></span>`,icon:name=>`<svg data-icon="${name}"></svg>`};
const markup=(s,ui=newManualUI())=>manualScreenHTML(s,ui,{...h,practice:true,undoCount:1});
const buttonIds=html=>[...html.matchAll(/<button\b[^>]*>/g)].filter(x=>x[0].includes('data-action="battle-step"')&&!x[0].includes('disabled')).map(x=>Number(x[0].match(/data-index="(\d+)"/)?.[1]));

test('both public mana strips show every card and its tap state without changing the game',()=>{
 const s=setup();for(const p of [0,1]){give(s,p,'mana',Array(18).fill('dm01-108'));s.players[p].mana[0].tapped=true;}
 const before=structuredClone(s),html=markup(s);
 assert.equal((html.match(/class="play-mana /g)||[]).length,2);
 for(const p of [0,1]){
  assert.equal((html.match(new RegExp(`data-playback-zone="${p}:mana"`,'g'))||[]).length,1);
  assert.match(html,new RegExp(`${p?'相手':'自分'}のマナを拡大・使用可能17・合計18`));
  for(const x of s.players[p].mana)assert.ok(html.includes(`data-visual-key="mana:${p}:${x.uid}"`));
 }
 assert.match(html,/炎のたてがみ・使用済・タップ中・マナを拡大/);
 assert.match(html,/炎のたてがみ・未使用・アンタップ・マナを拡大/);
 assert.deepEqual(s,before);
});
test('phone restores the classic mana counters, placement highlight and AI anchors without changing the game',()=>{
 const s=e.createGame([target,target],{seed:2020}),ui={...newManualUI(),mobile:true,hand:s.players[0].hand[0].uid},before=structuredClone(s),html=markup(s,ui);
 assert.ok(!html.includes('class="play-mana '));
 for(const p of [0,1])assert.match(html,new RegExp(`data-playback-zone="${p}:mana"[^>]*data-action="zone-detail"[^>]*data-player="${p}"[^>]*data-zone="mana"`));
 assert.equal((html.match(/hand-mana-target/g)||[]).length,1);
 assert.match(html,/class="hand-shelf"/);assert.match(html,/class="manual-mobile-dock"/);
 assert.deepEqual(s,before);
});
test('the board conceals opposing face-down mana identities while its owner can inspect them',()=>{
 const s=setup();give(s,0,'mana',['dm01-108']);give(s,1,'mana',['dm23ex3-024']);s.players[1].mana[0].faceDown=true;
 let html=markup(s);assert.match(html,/裏向きのマナ・未使用・アンタップ/);assert.ok(!html.includes('dm23ex3-024'));assert.ok(!html.includes('インカ'));
 give(s,0,'mana',['dm23ex3-024']);s.players[0].mana[0].faceDown=true;html=markup(s);assert.match(html,/裏向き：清浄のカルマ インカ/);assert.equal((html.match(/data-card="dm23ex3-024"/g)||[]).length,1);
});

test('Galaxyshield adds one face-up tile and reveals only public shield cards',()=>{
 const s=setup(),eva='dm26rp3-022';
 give(s,0,'hand',[eva]);
 const evaUid=s.players[0].hand[0].uid;
 const hidden=s.players[1].shields[0],publicCard={...inst('dm01-097'),faceUp:true};
 hidden.shieldStack=[publicCard,{...inst('dm01-075'),uid:'PRIVATE_SHIELD_STACK'}];
 act(s,'galaxyShield');
 const before=structuredClone(s);
 for(const mobile of [false,true]){
  const html=markup(s,{...newManualUI(),mobile});
  assert.equal((html.match(/data-visual-key="shield:0:/g)||[]).length,6);
  assert.equal((html.match(/class="shield-faceup-art"/g)||[]).length,2);
  assert.match(html,new RegExp(`shield:0:${evaUid}"[^>]*is-face-up[^>]*自分のシールド6・表向き：輝晶 エヴァ-3`));
  assert.match(html,/data-card="dm26rp3-022"[\s\S]*?class="shield-tile-number">6 表/);
  assert.match(html,/相手のシールド1・3枚の束・表向き：不死身男爵ボーグ/);
  assert.ok(html.includes('data-card="dm01-097"'));
  assert.ok(!html.includes('PRIVATE_SHIELD_STACK'));
 }
 assert.deepEqual(s,before);
});

test('manual screen renders the three phase steps, current guidance, readable cards and only valid engine action buttons',()=>{
 const s=e.createGame([target,target],{seed:20}),ui=newManualUI();ui.hand=s.players[0].hand[0].uid;const html=markup(s,ui);assert.ok(html.includes('マナに置くカードを選ぼう'));assert.ok(html.includes('aria-current="step"'));assert.ok(html.includes('manual-hand-cards'));assert.ok(html.includes('能力を見る'));assert.ok(html.includes('data-action="battle-hint"'));assert.ok(html.includes('data-action="undo-battle"'));assert.ok(html.includes('data-action="manual-log"'));const ids=e.getLegalActions(s).map(a=>a.id);assert.ok(buttonIds(html).every(x=>ids.includes(x)));assert.equal(manualModel(s,ui).hand.uid,ui.hand);
});
test('selecting an attacker highlights legal creature and shield targets without executing the attack or reading shield contents',()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);give(s,1,'battle',['dm01-075','dm01-075']);const [tapped,untapped]=s.players[1].battle;tapped.tapped=true;s.phase='attack';const ui={...newManualUI(),attacker:s.players[0].battle[0].uid},before=structuredClone(s);assert.ok(boardChoice(s,ui,1,'battle',tapped.uid));assert.equal(boardChoice(s,ui,1,'battle',untapped.uid),null);assert.ok(boardChoice(s,ui,1,'shields',s.players[1].shields[0].uid));assert.equal(boardChoice(s,ui,0,'battle',ui.attacker),null);const html=markup(s,ui);assert.ok(html.includes('攻撃先を選ぼう'));assert.ok(html.includes('is-selected'));assert.deepEqual(s,before);
});
test('quadruple and infinity breakers expose a player attack and preserve their subsequent shield-selection decisions',()=>{
 for(const id of [GG,GEN]){const s=setup();give(s,0,'battle',[id]);s.phase='attack';const ui={...newManualUI(),attacker:s.players[0].battle[0].uid};const html=markup(s,ui);assert.ok(html.includes('相手へ攻撃'));assert.equal(boardChoice(s,ui,1,'shields',s.players[1].shields[0].uid),null);const a=e.getLegalActions(s).find(a=>a.kind==='attack');e.step(s,a);act(s,'noBlock');assert.equal(s.decision.type,id===GEN?'infinityCount':'breakChoice');assert.ok(buttonIds(markup(s)).length);}
});
test('single effect targets, blockers and evolution bases can be selected from the board, while ambiguous multi-target choices cannot',()=>{
 const s=setup();give(s,1,'battle',['dm01-075','dm01-075']);cast(s,'dm01-027');assert.equal(s.decision.type,'effect');assert.equal(boardChoice(s,newManualUI(),1,'battle',s.players[1].battle[0].uid).kind,'effect');
 const t=setup();give(t,0,'battle',['dm01-108']);cast(t,DOGI);assert.equal(boardChoice(t,newManualUI(),0,'battle',t.players[0].battle[0].uid).kind,'evolve');
 const u=setup();give(u,0,'battle',['dm01-108']);give(u,1,'battle',['dm01-075']);u.decision={type:'effect',player:0,effect:'tapTwo',source:'dm01-078',targets:[{player:1,uid:u.players[1].battle[0].uid}]};assert.equal(boardChoice(u,newManualUI(),1,'battle',u.players[1].battle[0].uid),null);
 const b=setup();give(b,0,'battle',['dm01-084']);give(b,1,'battle',['dm01-108']);b.active=1;attack(b);assert.equal(boardChoice(b,newManualUI(),0,'battle',b.players[0].battle[0].uid).kind,'block');
});
test('Mugen Crime and mana-return selections show the selected count and retain unambiguous board selection',()=>{
 const s=setup();give(s,0,'battle',Array(4).fill('dm01-108'));give(s,0,'hand',[GEN]);act(s,'mugenStart');act(s,'mugenTap');assert.equal(manualModel(s).progress,'1 / 4体');const html=markup(s);assert.ok(html.includes('1 / 4体'));assert.ok(html.includes('is-chosen'));assert.equal(boardChoice(s,newManualUI(),0,'battle',s.decision.chosen[0]),null);assert.equal(boardChoice(s,newManualUI(),0,'battle',s.players[0].battle.find(x=>!s.decision.chosen.includes(x.uid)).uid).kind,'mugenTap');
 const t=setup();cast(t,'dm23bd4-008');assert.equal(manualModel(t).progress,'0 / 1枚');assert.ok(markup(t).includes('選択肢をカード名で絞り込む'));
});
test('many choices can be filtered without changing action ids, losing decline choices or mutating the engine',()=>{
 const s=setup();cast(s,'dm23bd4-008');const ui={...newManualUI(),filter:'トレジャー'},before=structuredClone(s),html=markup(s,ui);assert.ok(html.includes('manual-choice-search'));for(const id of buttonIds(html))assert.ok(e.getLegalActions(s).some(a=>a.id===id));assert.deepEqual(s,before);const empty=markup(s,{...ui,filter:'存在しない名前'});assert.ok(empty.includes('絞り込みを解除'));
 const t=setup();give(t,0,'battle',[DOGI]);give(t,0,'hand',[ROD]);attack(t);assert.ok(markup(t,{...newManualUI(),filter:'存在しない名前'}).includes('クリーチャーを出さない'));
});
test('the screen never exposes opponent private hand or shield card ids, including while AI is declaring a hand ability',()=>{
 const s=setup();s.phase='charge';give(s,0,'hand',['dm01-108']);s.players[1].hand=[{...inst(GEN),uid:'PRIVATE_OPPONENT_HAND'}];s.players[0].shields=[{...inst(GG),cardId:'PRIVATE_OWN_SHIELD'}];s.players[1].shields=[{...inst(GG),cardId:'PRIVATE_ENEMY_SHIELD'}];const html=markup(s);for(const secret of ['PRIVATE_OPPONENT_HAND','PRIVATE_OWN_SHIELD','PRIVATE_ENEMY_SHIELD',GEN])assert.ok(!html.includes(secret));
 const t=setup();t.active=1;give(t,1,'battle',['dm01-108']);give(t,1,'hand',[GG]);attack(t);assert.equal(t.decision.type,'dddDeclare');const ai=markup(t);assert.ok(ai.includes('相手AIが考えています'));assert.ok(!ai.includes(`data-card="${GG}"`));
});
test('end-turn review appears only for an available attack and cannot replace or bypass engine permission',()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);s.phase='attack';const end=e.getLegalActions(s).find(a=>a.kind==='endTurn');assert.equal(confirmEndTurn(s,end),true);assert.ok(markup(s,{...newManualUI(),confirm:end.id}).includes('まだ攻撃できるクリーチャーがいます'));assert.ok(markup(s,{...newManualUI(),confirm:end.id}).includes('data-action="manual-confirm-end"'));s.players[0].battle[0].tapped=true;assert.equal(confirmEndTurn(s,e.getLegalActions(s).find(a=>a.kind==='endTurn')),false);assert.equal(confirmEndTurn(s,{kind:'toAttack',player:0}),false);
});
test('normal and twinpact hand actions expose legal faces, disabled reasons and an ability-details button',()=>{
 const s=setup();give(s,0,'hand',[RS]);give(s,0,'mana',Array(3).fill('dm01-097'));const ui={...newManualUI(),hand:s.players[0].hand[0].uid},html=markup(s,ui);assert.ok(html.includes('呪文を使う'));assert.ok(!html.includes('召喚する'));assert.ok(html.includes('能力を見る'));assert.equal(selectionHint(s,s.players[0].hand[0]),'使用できます');
 const t=setup();give(t,0,'battle',[DOGI]);give(t,0,'hand',[DOGI]);assert.match(selectionHint(t,t.players[0].hand[0]),/同名/);assert.ok(!buttonIds(markup(t,{...newManualUI(),hand:t.players[0].hand[0].uid})).some(id=>e.getLegalActions(t)[id].kind==='play'));
});
test('mana summons remain accessible and the desktop hand stays visible during attacks even after panel minimization',()=>{
 const s=setup();give(s,0,'mana',[VEG,...Array(8).fill('dm01-108')]);assert.ok(markup(s).includes('マナ・墓地などから使う'));assert.ok(markup(s).includes('マナの暴龍'));s.phase='attack';give(s,0,'battle',[GG]);const visible=markup(s);assert.ok(visible.includes('class="manual-hand-cards"'));assert.ok(!visible.includes('手札を見る'));assert.ok(markup(s,{...newManualUI(),handOpen:false,panelMinimized:true}).includes('class="manual-hand-cards"'));
});
test('desktop hand stays visible with every card during mana payment without changing the pending decision',()=>{
 const s=setup();give(s,0,'hand',['dm14-108',...Array(11).fill('dm01-108')]);
 const play=e.getLegalActions(s).find(a=>a.kind==='play'&&a.cardId==='dm14-108');assert.ok(play);e.step(s,play,{manualMana:true});assert.equal(s.decision.type,'manaPayment');
 const before=structuredClone(s),html=markup(s,{...newManualUI(),panelMinimized:true});
 assert.ok(html.includes('class="manual-hand-cards"'));for(const x of s.players[0].hand)assert.ok(html.includes(`data-action="hand-card" data-uid="${x.uid}"`));
 assert.match(html,/支払うマナを選ぼう/);assert.deepEqual(s,before);
});
test('card names and log content are escaped, while current public power and game restrictions remain readable',()=>{
 const s=setup();give(s,0,'battle',[GEN]);give(s,1,'battle',[Y]);s.log.push({turn:1,player:1,text:'<img src=x onerror=alert(1)>',type:'play'});const html=markup(s);assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img src=x'));assert.ok(html.includes('∞'));assert.ok(html.includes('ゲンム：'));assert.ok(html.includes('能力無効'));assert.ok(html.includes('対戦ログ'));
});
// Force a choice that fast wins can bypass entirely. Keep it separate
// from the seeded match scene count and verify all legal buttons.
function replacementScene(){
 const s=setup();
 const play=(player,id)=>{
  s.active=player;s.phase='main';give(s,player,'hand',[id]);
  const x=s.players[player].hand[0];
  act(s,'play',a=>a.uid===x.uid);
  return x.uid;
 };
 const uid=play(0,'dmr16s-043');
 play(1,'dm01-027');
 act(s,'effect',a=>a.targets?.some(x=>x.uid===uid));
 assert.equal(s.decision.player,0);
 const before=structuredClone(s);
 const buttons=buttonIds(markup(s));
 assert.deepEqual(new Set(buttons),new Set(e.getLegalActions(s).map(a=>a.id)));
 assert.deepEqual(s,before);
 return s.decision.type;
}
const gameScans=[];
after(()=>{if(gameScans.length===30)assertGameScanCoverage(gameScans);});
// Optional leave-replacement controls also have deterministic native coverage in manual-leave-replacement-review.test.mjs.
function assertGameScanCoverage(scans){assert.ok(scans.reduce((n,x)=>n+x.scenes,0)>500);const types=new Set(scans.flatMap(x=>x.types));types.add(replacementScene());for(const type of ['charge','main','attack','effect','dddSummon','deploy','leaveReplace'])assert.ok(types.has(type),type);}
for(let seed=1;seed<=30;seed++)test('manual UI complete game: seed '+seed,t=>{
 let scenes=0;const types=new Set(),s=e.createGame([target,seed%2?target:PRESETS[0]],{seed:seed*197,first:seed%2});
 while(s.winner===null&&s.actions<2500){const ui=newManualUI(),a=e.chooseAI(s);assert.ok(a,'deadlock seed '+seed);if(a.player===0){ui.hand=s.players[0].hand[0]?.uid||null;ui.attacker=e.getLegalActions(s).find(a=>a.kind==='attack')?.uid||null;const before=structuredClone(s),html=markup(s,ui);assert.deepEqual(s,before);for(const id of buttonIds(html))assert.ok(e.getLegalActions(s).some(a=>a.id===id&&a.player===0));types.add(s.decision?.type||s.phase);scenes++;}e.step(s,a);}
 assert.notEqual(s.winner,null,'Manual game must finish');assert.equal(e.physicalCards(s).length,80);assert.equal(new Set(e.physicalCards(s).map(x=>x.uid)).size,80);assert.ok(scenes>0);const result={seed,scenes,types:[...types],winner:s.winner,actions:s.actions,turn:s.turn,physicalCards:e.physicalCards(s).length};gameScans.push(result);t.diagnostic('manual-ui-coverage '+JSON.stringify(result));
});

test('NewWorld fields show stored cards and use state and Mugen choices show progress and board targets',()=>{const s=setup();give(s,0,'battle',['dmrp08-005','dm22ex2-070']);s.players[0].battle[0].under=[inst('dmex08-293')];s.players[0].battle[0].g4WorldUsed=true;let html=markup(s);assert.match(html,/下 1枚 · 使用済/);assert.match(html,/新世壊：/);give(s,0,'grave',Array(3).fill('dmex08-293'));give(s,0,'hand',['dmex16-061']);cast(s,'dmex08-293');assert.match(manualModel(s).help,/宣言/);act(s,'extended',a=>s.decision.choices[a.choice].value===true);act(s,'extended',a=>s.decision.choices[a.choice].value===null);assert.equal(manualModel(s).progress,'0 / 4つ');assert.ok(boardChoice(s,newManualUI(),0,'battle',s.players[0].battle[1].uid));assert.ok(boardChoice(s,newManualUI(),0,'grave',s.players[0].grave[0].uid));assert.equal(boardChoice(s,newManualUI(),1,'grave',s.players[0].grave[0].uid),null);});

test('Redzone hand and zone controls expose Pandora and extra summons with sealed hosts inert',()=>{const s=setup();give(s,0,'hand',['dmex18-s13']);let html=markup(s,{...newManualUI(),hand:s.players[0].hand[0].uid});assert.match(html,/パンドラ・シフト/);give(s,0,'extra',['dmex18-s13']);give(s,0,'battle',['dmex18-s13']);const root=s.players[0].battle[0],hidden=inst('dmrp15-km1');root.sealed=true;hidden.sealOf=root.uid;hidden.faceDown=true;s.players[0].seals=[hidden];html=markup(s);assert.match(html,/封印 1枚/);assert.match(html,/data-zone="extra"/);assert.match(html,/data-zone="seals"/);assert.ok(!html.includes('∞龍'));assert.equal(boardChoice(s,newManualUI(),0,'battle',root.uid),null);assert.equal(boardChoice(s,newManualUI(),0,'extra',s.players[0].extra[0].uid).kind,'play');});

test('Murder hand view and sealing targets are usable from the same manual board',()=>{const s=setup(),uid=inst('dm01-108');give(s,1,'hand',['dm23rp3-S05','dmex12-035']);s.players[0].battle=[uid];s.phase='attack';s.extTasks=[{op:'g13_Murder',p:0,source:'dm22rp2-S5'}];act(s,'endTurn');assert.equal(s.decision.task.op,'g13_Murder');assert.match(markup(s),/相手の手札を見る/);assert.ok(boardChoice(s,newManualUI(),1,'hand',s.players[1].hand[0].uid));assert.equal(boardChoice(s,newManualUI(),1,'hand',s.players[1].hand[1].uid),null);});
test('board badges count nested evolution sources on both sides and refresh after source removal',()=>{const s=setup(),a=inst(DOGI),b=inst(DOGI);a.under=[inst('dm01-108')];b.under=[{...inst(DOGI),under:[inst('dm01-108'),inst('dm01-075')]}];s.players[0].battle=[a];s.players[1].battle=[b];const before=structuredClone(s);let html=manualBoardHTML(s,newManualUI(),h);assert.match(html,/aria-label="進化元 1枚"/);assert.match(html,/aria-label="進化元 3枚"/);assert.deepEqual(s,before);b.under[0].under.pop();html=manualBoardHTML(s,newManualUI(),h);assert.match(html,/aria-label="進化元 2枚"/);assert.ok(!html.includes('aria-label="進化元 3枚"'));a.sealed=true;html=manualBoardHTML(s,newManualUI(),h);assert.ok(!html.includes('aria-label="進化元 1枚"'));});

test('a nickname labels both manual layouts without changing decks or CPU spectator names',()=>{
 const game=setup(),original=game.players.map(p=>p.name);
 for(const tabletop of [false,true]){
  const ui={...newManualUI(),tabletop,nickname:'青い竜'};
  assert.match(markup(game,ui),/<strong>青い竜<\/strong>/);
  assert.doesNotMatch(markup(game,{...ui,spectator:true}),/青い竜/);
 }
 assert.deepEqual(game.players.map(p=>p.name),original);
});
