import test from 'node:test';
import assert from 'node:assert/strict';
import {onlineScreenHTML} from '../dist/online-ui.js';
const c=(uid,name=uid)=>({uid,id:uid,name,cost:3,power:2000,type:'creature',under:[]});
test('onlineHand2798 both seats retain only their own hand and a compact accessible deck-top action in normal layout',()=>{
 for(const seat of [0,1])for(const guide of [false,true]){
  const state=fixture(seat);state.room.game.players[seat].deckTop=c('known-top','確認できる山札のカード');
  const before=structuredClone(state),html=onlineScreenHTML(state,{user:{},tabletop:true,guide});
  assert.equal((html.match(/class="hand-shelf-card/g)||[]).length,12);assert.doesNotMatch(html,/spectator-hand|CPU 1|CPU 2/);
  assert.match(html,/data-action="card-detail"[^>]*data-id="known-top" aria-label="山札の上：確認できる山札のカード"/);
  assert.match(html,guide?/>山札の上<\/button>/:/>山札の上：確認できる山札のカード<\/button>/);
  assert.match(html,/手札 5・非公開/);assert.deepEqual(state,before);
 }
});
function fixture(seat=0){const p=(name,own)=>({name,deckCount:30,handCount:own?12:5,shieldCount:5,hand:own?Array.from({length:12},(_,i)=>c('h'+i)):[],battle:[c('b'+name)],mana:[],grave:[],faceUpShields:[]});return {busy:false,connected:true,room:{seat,phase:'playing',game:{turn:1,phase:'charge',first:0,actor:seat,players:[p('host',seat===0),p('guest',seat===1)],actions:[{id:42,kind:'charge',uid:'h0',label:'h0をマナへ'},{id:71,kind:'skipCharge',uid:null,label:'置かずに進む'}]}}};}
test('both seats see their own field below the opponent and every hand card in a single shelf',()=>{for(const seat of [0,1]){const state=fixture(seat),before=structuredClone(state),html=onlineScreenHTML(state,{user:{uid:'me'}});assert.ok(html.indexOf('opponent-field')<html.indexOf('own-field'));const own=html.slice(html.indexOf('own-field'));assert.match(own,new RegExp(seat===0?'host':'guest'));assert.match(html,/data-fit-grid="shields" data-fit-count="5"/);assert.equal((html.match(/class="shield-tile"/g)||[]).length,10);assert.equal((html.match(/class="hand-shelf-card/g)||[]).length,12);assert.match(html,/online-dock/);assert.ok(!html.includes('id="online-controls"'));assert.deepEqual(state,before);}});
test('selected card actions retain server ids, never fall back to unrelated moves and always allow a return to all choices',()=>{const state=fixture();let html=onlineScreenHTML(state,{user:{},actionsOpen:true,selected:'h0'});assert.match(html,/data-action="online-move"[^>]*data-index="42"/);assert.ok(!html.includes('data-index="71"'));html=onlineScreenHTML(state,{user:{},actionsOpen:true,selected:'h1'});assert.ok(!html.includes('data-action="online-move"'));assert.match(html,/このカードで選べる操作はありません/);assert.match(html,/data-action="online-all-actions"/);assert.match(html,/data-action="online-actions-close"/);html=onlineScreenHTML(state,{user:{},actionsOpen:true});assert.match(html,/data-index="71"/);});
test('inspection remains available while disconnected but submitting a move is disabled, and private faces stay hidden',()=>{const state=fixture();state.connected=false;state.room.game.players[1].battle=[{uid:'hidden',hidden:true}];const html=onlineScreenHTML(state,{user:{},actionsOpen:true,selected:'h0',art:id=>`<span data-art="${id}"></span>`});assert.match(html,/data-action="online-move" disabled/);assert.ok(!html.includes('data-art="undefined"'));assert.match(html,/裏向き/);assert.match(html,/再接続してください/);});
test('required choices, number declarations, result and malicious labels remain usable and escaped in the overlay',()=>{const state=fixture();state.room.game.decision='<script>効果の選択</script>';state.room.game.numberChoice=true;let html=onlineScreenHTML(state,{user:{},actionsOpen:true});assert.match(html,/id="online-number"/);assert.match(html,/&lt;script&gt;/);assert.ok(!html.includes('<script>'));state.room.phase='finished';state.room.game.winner=0;state.room.game.actions=[];html=onlineScreenHTML(state,{user:{},actionsOpen:true});assert.match(html,/あなたの勝利/);assert.match(html,/data-action="online-back"/);});

test('online board shows stacked shield card counts with no hidden card identities',()=>{const o=fixture();o.room.game.players[1].shieldGroups=[{cardCount:3},{cardCount:1},{cardCount:1},{cardCount:1},{cardCount:1}];const html=onlineScreenHTML(o,{user:{uid:'host'}});assert.match(html,/3枚の束/);assert.match(html,/>3枚<\/small>/);});

test('online fields show NewWorld bases and its one-use state instead of creature power',()=>{const s=fixture();s.room.game.players[0].battle=[{...c('world','新世壊'),type:'field',worldUsed:true,under:[c('base')]}];const html=onlineScreenHTML(s,{user:{}});assert.match(html,/下 1枚 · 使用済/);assert.ok(!html.includes('creature-current-power">0'));});
test('an attached aura identifies its visible host on the online field',()=>{const s=fixture(),host=c('host','装着先＆GR');s.room.game.players[0].battle=[host,{...c('zaha'),type:'aura',auraTo:{uid:host.uid,incarnation:0}}];assert.match(onlineScreenHTML(s,{user:{}}),/装着：装着先＆GR/);host.hidden=true;assert.doesNotMatch(onlineScreenHTML(s,{user:{}}),/装着先＆GR/);});
test('online badges and the selected-card drawer count all nested sources, while hidden cards expose none',()=>{const s=fixture(),x={...c('evo'),evolution:true,under:[{...c('base'),under:[c('deep1'),c('deep2')]}]};s.room.game.players[0].battle=[x];let html=onlineScreenHTML(s,{user:{},actionsOpen:true,selected:'evo'});assert.match(html,/aria-label="進化元 3枚"/);assert.match(html,/コスト 3 · 進化元 3枚/);x.under[0].under.pop();html=onlineScreenHTML(s,{user:{}});assert.match(html,/aria-label="進化元 2枚"/);x.hidden=true;html=onlineScreenHTML(s,{user:{}});assert.ok(!html.includes('creature-source-count'));x.hidden=false;x.sealed=true;html=onlineScreenHTML(s,{user:{}});assert.ok(!html.includes('creature-source-count'));});

test('an equipped weapon identifies its host and a released Dragheart requests the reverse art',()=>{
 const s=fixture(),host=c('host','装備先＆クリーチャー');
 const weapon={...c('weapon'),type:'weapon',weaponTo:{uid:host.uid,incarnation:0}};
 const dragon={...c('dragon'),type:'creature',awakened:true};
 s.room.game.players[0].battle=[host,weapon,dragon];
 const sides=[];
 const html=onlineScreenHTML(s,{user:{},art:(id,options)=>{if(id===dragon.id)sides.push(options?.awakened);return '';}});
 assert.match(html,/装備：装備先＆クリーチャー/);
 assert.ok(sides.includes(true));
});

test('lobby chooses one shared deck before create or join and removes the AI shortcut',()=>{
 const state={room:null,busy:false,connected:true},decks=[{id:'mine',name:'自分のデッキ'},{id:'bad',name:'未対応'}],before=structuredClone({state,decks});
 const html=onlineScreenHTML(state,{user:{name:'非公開のログイン名'},nickname:'友達 & 自分',decks,selectedDeckId:'mine',valid:d=>d.id==='mine'});
 for(const lobby of [html,onlineScreenHTML(state,{user:null})])assert.match(lobby,/<h1>オンライン対戦<\/h1>/);
 assert.doesNotMatch(html,/AI対戦へ|data-view="battle"/);assert.match(html,/友達 &amp; 自分/);assert.doesNotMatch(html,/非公開のログイン名/);
 assert.equal((html.match(/id="online-deck"/g)||[]).length,1);
 assert.ok(html.indexOf('id="online-deck"')<html.indexOf('data-action="online-create"'));
 assert.ok(html.indexOf('id="online-deck"')<html.indexOf('data-action="online-join"'));
 assert.match(html,/<option value="bad"[^>]*disabled/);
 assert.match(html,/<label for="online-code">/);assert.match(html,/<details class="online-help"><summary>/);
 assert.doesNotMatch(html,/online-resume|待ち状況・中断した対戦を確認/);
 assert.match(html,/data-action="online-random"[^>]*>[^]*?待ち人数を確認中…/);
 assert.match(html,/id="online-friend">/);
 assert.match(html,/友達と対戦/);
 assert.match(html,/ランダム対戦/);
 assert.match(html,/data-action="online-random"/);
 assert.doesNotMatch(html,/対戦広場|ルームを作る|ランクマッチ|arena-tab|arena-host|人数を見る/);
 assert.deepEqual({state,decks},before);
});
test('an invitation preserves the escaped code and places joining before room creation',()=>{
 const html=onlineScreenHTML({room:null},{user:{name:'自分'},decks:[{id:'d',name:'deck'}],selectedDeckId:'d',code:'A1B2"<code>'});
 assert.match(html,/id="online-friend" open/);
 assert.match(html,/招待されたルームに参加/);assert.match(html,/value="A1B2&quot;&lt;code&gt;"/);
 assert.ok(html.indexOf('data-action="online-join"')<html.indexOf('data-action="online-create"'));
});
test('lobby blocks creation and joining when no playable deck exists or a request is pending',()=>{
 for(const [busy,decks,valid] of [[false,[],()=>true],[false,[{id:'bad',name:'未対応'}],()=>false],[true,[{id:'d',name:'deck'}],()=>true]]){
  const html=onlineScreenHTML({room:null,busy},{user:{name:'自分'},decks,valid});
  for(const action of ['online-create','online-join','online-random'])assert.match(html,new RegExp(`data-action="${action}" disabled`));
  if(!busy)assert.match(html,/data-view="decks"/);
 }
 const html=onlineScreenHTML({room:null},{user:null});assert.match(html,/まずはGoogleでログイン/);assert.match(html,/data-view="account"/);assert.doesNotMatch(html,/data-action="online-(create|join)"/);
});

const {onlinePrimaryAction}=await import('../dist/online-ui.js');
for(const seat of[0,1])for(const zone of['grave','mana','extra','abyss'])test('a selected playable '+zone+' card at seat '+seat+' uses its server move instead of advancing the phase',()=>{
 const s=fixture(seat),g=s.room.game,x=c('zone-card');g.phase='main';g.players[seat][zone]=[x];g.actions=[{id:91,kind:'play',uid:x.uid,playType:'creature',label:'墓地から召喚する'},{id:92,kind:'toAttack',label:'攻撃へ'}];
 const primary=onlinePrimaryAction(s.room,x.uid);assert.equal(primary.command,'move');assert.equal(primary.move.id,91);assert.equal(primary.label,'召喚する');
 const html=onlineScreenHTML(s,{user:{},selected:x.uid,actionsOpen:true});assert.match(html,/data-action="online-move"[^>]*data-index="91"/);assert.doesNotMatch(html,/data-index="92"/);
 g.actions=[g.actions[1]];assert.equal(onlinePrimaryAction(s.room,x.uid).command,'card');
});
test('grave alternate summons show their methods and never create a move absent from the server',()=>{
 const s=fixture(),g=s.room.game,x=c('grave-alternative');g.phase='main';g.players[0].grave=[x];g.actions=[{id:3,kind:'play',uid:x.uid,requiresMethod:true,playType:'creature',label:'アビスラッシュ'},{id:4,kind:'toAttack'}];
 assert.equal(onlinePrimaryAction(s.room,x.uid).command,'card');g.actor=1;assert.equal(onlinePrimaryAction(s.room,x.uid).disabled,true);
});

test('ordinary online moves carry their room revision and retain multi-card effect targets when a creature is selected',()=>{
 const s=fixture();s.room.revision=18;s.room.game.decision='2体を選ぶ';const first=c('target-one'),second=c('target-two');s.room.game.players[1].battle=[first,second];s.room.game.actions=[{id:7,kind:'effect',uid:null,targetUids:[first.uid,second.uid],label:'この2体をタップ'},{id:8,kind:'effect',uid:'other',label:'別の対象'}];
 for(const selected of[first.uid,second.uid]){const html=onlineScreenHTML(s,{user:{},actionsOpen:true,selected});assert.match(html,/data-action="online-move"[^>]*data-index="7"[^>]*data-revision="18"/);assert.doesNotMatch(html,/data-index="8"/);}
});

for(const seat of [0,1])test('online attack context names and highlights the attacker and creature target at seat '+seat,()=>{
 const state=fixture(seat),g=state.room.game;g.attack={attacker:'bhost',target:'bguest',player:0};
 const html=onlineScreenHTML(state,{user:{}});
 assert.match(html,/aria-label="進行中の攻撃"/);
 assert.ok(html.includes(`${seat===0?'あなた':'相手'}の「bhost」 → ${seat===1?'あなた':'相手'}の「bguest」`));
 assert.match(html,/is-attacking[^>]*><button[^>]*data-uid="bhost"[^>]*aria-label="bhostを選ぶ・攻撃中/);
 assert.match(html,/is-attack-target[^>]*><button[^>]*data-uid="bguest"[^>]*aria-label="bguestを選ぶ・攻撃対象/);
 const before=html;g.attack.attacker='not-on-board';assert.doesNotMatch(onlineScreenHTML(state,{user:{}}),/aria-label="進行中の攻撃"/);assert.notEqual(before,onlineScreenHTML(state,{user:{}}));
});
test('online shield targets and direct attacks are distinguished without revealing hidden identities',()=>{
 const state=fixture(1),g=state.room.game;g.attack={attacker:'bhost',target:'player',player:0,shieldIndex:2};
 let html=onlineScreenHTML(state,{user:{}});
 assert.match(html,/あなたのシールド 3/);assert.equal((html.match(/class="shield-tile is-attack-target"/g)||[]).length,1);
 g.players[1].shieldCount=0;html=onlineScreenHTML(state,{user:{}});assert.match(html,/あなたへダイレクトアタック/);
 g.players[0].battle[0].hidden=true;g.players[0].battle[0].name='private-source';
 html=onlineScreenHTML(state,{user:{}});assert.doesNotMatch(html,/private-source/);assert.match(html,/裏向きのカード/);
 state.room.phase='finished';assert.doesNotMatch(onlineScreenHTML(state,{user:{}}),/aria-label="進行中の攻撃"/);
});
test('numeric entry is separate from legal candidates, shows its server minimum and escapes drafts',()=>{
 const state=fixture();state.room.revision=10;state.room.game.numberChoice=true;state.room.game.numberMinimum=6;state.room.game.actions=[{id:4,kind:'extended',number:6,label:'6を宣言'}];
 const html=onlineScreenHTML(state,{user:{},actionsOpen:true,numberValue:'37"<draft>'});
 assert.match(html,/placeholder="6以上の整数、または∞"/);assert.match(html,/value="37&quot;&lt;draft&gt;"/);
 assert.match(html,/data-action="online-number-submit"[^>]*data-index="4" data-revision="10"/);
 assert.match(html,/data-action="online-move"[^>]*data-index="4"/);
});

for(const seat of [0,1])for(const type of ['creature','gear','field','seed'])test('a selected field '+type+' keeps contextual controls at seat '+seat,async()=>{
 const {onlinePrimaryAction}=await import('../dist/online-ui.js'),state=fixture(seat),g=state.room.game,x={...c('field-object'),type};
 g.phase='main';g.players[seat].battle=[x];g.actions=[{id:3,kind:type==='creature'?'hyper':'extended',uid:x.uid,label:'能力を使う'},{id:8,kind:'toAttack',label:'攻撃へ進む'}];
 const primary=onlinePrimaryAction(state.room,x.uid);assert.equal(primary.command,'card');assert.equal(primary.label,'使う方法を選ぶ');assert.equal(primary.move,null);
 g.phase='attack';g.actions=[{id:5,kind:'attack',uid:x.uid,label:'攻撃'},{id:8,kind:'endTurn',label:'ターン終了'}];
 assert.equal(onlinePrimaryAction(state.room,x.uid).command,'targets');
});
test('a permanent connection error explains that automatic retries are paused while manual reconnect stays available',()=>{
 const state=fixture();state.connected=false;state.error='更新してから再接続してください。';state.retry={automatic:false,delay:6000};
 const html=onlineScreenHTML(state,{user:{}});assert.match(html,/自動再接続を停止中/);assert.match(html,/data-action="online-refresh"/);
});

test('online dialog renderer rejects invalid scopes, protects hidden faces and labels stale data',async()=>{
 const {onlineDialogContent}=await import('../dist/online-ui.js'),state=fixture(),room=state.room;
 room.game.players[0].mana=[{uid:'hidden-mana',hidden:true,name:'secret-face',id:'secret-id'}];
 let content=onlineDialogContent(room,{kind:'zone',player:0,zone:'mana'},{connected:false});
 assert.match(content.html,/最後に確認した内容/);assert.match(content.html,/裏向き/);assert.doesNotMatch(content.html,/secret-face|secret-id/);
 assert.equal(onlineDialogContent(room,{kind:'zone',player:0,zone:'deck'}),null);
 assert.equal(onlineDialogContent(room,{kind:'zone',player:1,zone:'revealedHand'}),null);
 assert.equal(onlineDialogContent({...room,seat:-1},{kind:'field',player:0}),null);
 assert.equal(onlineDialogContent(room,{kind:'field',player:3}),null);
 room.game.revealedHand=[c('known-hand')];assert.match(onlineDialogContent(room,{kind:'zone',player:1,zone:'revealedHand'}).html,/known-hand/);
 assert.equal(onlineDialogContent(room,{kind:'zone',player:0,zone:'revealedHand'}),null);
});

for(const kind of ['ordinary','confirm','number','mana','lobby','waiting'])test('online action context '+kind+' renders the same opaque scope on every mutating control',()=>{
 const state=fixture();state.room.revision=7;state.room.code='1122334455667788';const g=state.room.game;let pending=null,expected;
 if(kind==='ordinary')expected=['online-primary','online-move'];
 if(kind==='confirm'){g.actions=[{id:9,kind:'attack',label:'攻撃する',uid:'bhost',target:'player'}];pending={revision:7,action:g.actions[0]};expected=['online-confirm-move'];}
 if(kind==='number'){g.numberChoice=true;g.actions=[{id:11,kind:'choose',number:3,label:'3を宣言'}];expected=['online-primary','online-move','online-number-submit'];}
 if(kind==='mana'){g.manaPayment={amount:0,cost:1,colors:[],cards:[{uid:'mana1',name:'mana',colors:[],value:1,selected:false}]};g.actions=[{id:12,kind:'selectMana',uid:'mana1'},{id:13,kind:'confirmMana'},{id:14,kind:'cancelMana'}];expected=['online-pay-mana'];}
 if(kind==='lobby'){state.room=null;expected=['online-create','online-join'];}
 if(kind==='waiting'){state.room.phase='waiting';delete state.room.game;expected=['online-cancel'];}
 const html=onlineScreenHTML(state,{user:{uid:'current'},actionContext:'scope-123',decks:[{id:'d',name:'deck'}],actionsOpen:true,pending});
 for(const action of expected){const buttons=[...html.matchAll(/<button\b([^>]*)>/g)].filter(m=>m[1].includes(`data-action="${action}"`));assert.ok(buttons.length,action);for(const [,attrs]of buttons)assert.match(attrs,/data-context="scope-123"/);}
});
test('online action context is escaped without exposing an account identifier in the markup',()=>{
 const html=onlineScreenHTML(fixture(),{user:{uid:'private-account-id'},actionContext:'scope"<&',actionsOpen:true});assert.match(html,/data-context="scope&quot;&lt;&amp;"/);assert.doesNotMatch(html,/private-account-id/);
});

for(const player of[0,1])test('mana list illustrations preserve actions and tapped state while hidden mana never requests a face '+player,async()=>{
 const{onlineDialogContent}=await import('../dist/online-ui.js'),s=fixture(),cards=[{...c('open-mana','公開マナ'),tapped:true},{...c('crystal-mana','裏向きのマナ'),privateFace:{id:'private-original',name:'持ち主だけの情報'}},{uid:'hidden-mana',id:'do-not-load',name:'do-not-render',hidden:true}],calls=[];
 s.room.game.players[player].mana=cards;const before=structuredClone(s),html=onlineDialogContent(s.room,{kind:'zone',player,zone:'mana'},{connected:false,art:id=>{calls.push(id);return `<span data-art="${id}"></span>`;}}).html;
 assert.deepEqual(calls,['open-mana']);assert.match(html,/data-art="open-mana"/);assert.match(html,/online-mana-grid/);assert.match(html,/online-mana-card is-tapped/);assert.match(html,/タップ中/);assert.match(html,/最後に確認した内容/);assert.match(html,/data-action="online-pick-card"[^>]*data-uid="open-mana"/);assert.doesNotMatch(html,/do-not-load|do-not-render/);assert.equal((html.match(/online-mana-back/g)||[]).length,2);assert.deepEqual(s,before);
});
test('online board mana previews use the same public faces for both players and retain the existing zone button',()=>{
 const s=fixture();for(const p of s.room.game.players)p.mana=[c('visible-'+p.name),{uid:'hidden-'+p.name,hidden:true,id:'private-'+p.name}];const seen=[],html=onlineScreenHTML(s,{user:{},art:id=>{seen.push(id);return `<span data-art="${id}"></span>`;}});
 assert.match(html,/data-art="visible-host"/);assert.match(html,/data-art="visible-guest"/);assert.ok(!seen.includes('private-host')&&!seen.includes('private-guest'));assert.equal((html.match(/class="[^"\n]*\bonline-mana-summary\b[^"\n]*"/g)||[]).length,2);assert.match(html,/data-action="online-zone" data-player="0" data-zone="mana"/);assert.match(html,/マナ 2枚をイラスト付きで見る/);
});
for(const seat of[0,1])test('mana payment illustrations use visible cards and preserve selection IDs, confirmation and hidden originals '+seat,()=>{
 const s=fixture(seat),g=s.room.game;g.players[seat].mana=[c('pay-open'),{...c('pay-hidden','裏向きのマナ'),privateFace:{id:'never-load-original',name:'元カード'}}];g.manaPayment={amount:1,cost:1,colors:[],cards:[{uid:'pay-open',name:'公開カード',colors:['水'],value:1,selected:true},{uid:'pay-hidden',name:'裏向きのマナ（元カード）',colors:[],value:1,selected:false}]};g.actions=[{id:12,kind:'selectMana',uid:'pay-open'},{id:13,kind:'confirmMana'},{id:14,kind:'cancelMana'}];s.room.revision=7;
 const calls=[],before=structuredClone(s),html=onlineScreenHTML(s,{user:{},actionsOpen:true,art:id=>{calls.push(id);return `<span data-art="${id}"></span>`;}}),payment=html.slice(html.indexOf('<section class="online-mana-payment"'));
 assert.match(payment,/data-art="pay-open"/);assert.match(payment,/online-mana-back/);assert.ok(!calls.includes('never-load-original'));assert.match(payment,/data-action="online-pay-mana"[^>]*data-index="12"[^>]*aria-pressed="true"/);assert.match(payment,/data-action="online-pay-mana" disabled[^>]*aria-pressed="false"/);assert.match(payment,/data-index="13"/);assert.match(payment,/data-index="14"/);assert.deepEqual(s,before);
});
test('empty mana and missing image callbacks remain readable',async()=>{const{onlineDialogContent}=await import('../dist/online-ui.js'),s=fixture();assert.match(onlineDialogContent(s.room,{kind:'zone',player:0,zone:'mana'}).html,/カードはありません/);s.room.game.players[0].mana=[c('plain','画像なしのカード')];const html=onlineDialogContent(s.room,{kind:'zone',player:0,zone:'mana'}).html;assert.match(html,/画像なしのカード/);assert.match(html,/アンタップ/);assert.doesNotMatch(html,/undefined|null/);});
for(const actor of[0,1])test('publicly revealed cards stay inspectable by both accounts while private inspection remains actor-only '+actor,()=>{const s=fixture();s.room.game.actor=actor;s.room.game.inspectedCards=[{id:'public-reveal',name:'公開カード',label:'公開した山札'}];s.room.game.publicInspection=true;let html=onlineScreenHTML(s,{user:{},art:id=>`<span data-art="${id}"></span>`});assert.match(html,/online-public-inspection/);assert.match(html,/data-art="public-reveal"/);assert.match(html,/data-action="card-detail" data-id="public-reveal"/);delete s.room.game.publicInspection;s.room.game.inspectedCards=[{id:'private-reveal',name:'秘密のカード'}];html=onlineScreenHTML(s,{user:{},actionsOpen:true,art:id=>`<span data-art="${id}"></span>`});assert.doesNotMatch(html,/online-public-inspection/);assert.equal(html.includes('data-art="private-reveal"'),actor===0);});

test('physical artwork is passed for visible online hand, mana, grave and field cards but never hidden mana',()=>{
 const state=fixture(),p=state.room.game.players[0],calls=[],art=(id,options={})=>{calls.push({id,...options});return '<span class="test-print"></span>';};
 p.hand[0].artId='hand-print';p.battle[0].artId='battle-print';p.mana=[{...c('mana'),artId:'mana-print'},{...c('secret'),hidden:true,artId:'hidden-print'}];p.grave=[{...c('grave'),artId:'grave-print'}];
 onlineScreenHTML(state,{user:{},art,tabletop:true});for(const artId of ['hand-print','battle-print','mana-print','grave-print'])assert.ok(calls.some(x=>x.artId===artId),artId);assert.ok(!calls.some(x=>x.artId==='hidden-print'));
});
test('printed2769 actual edition remains attached to the private inspection detail control',()=>{const s=fixture();s.room.game.actor=0;s.room.game.inspectedCards=[{id:'dm22rp2-007',artId:'dm22rp2-10A',name:'あるまじきモンジロー',label:'実際の版を確認'}];const html=onlineScreenHTML(s,{user:{},actionsOpen:true,art:(id,{artId}={})=>`<span data-test-art="${artId||id}"></span>`});assert.match(html,/data-test-art="dm22rp2-10A"/);assert.match(html,/data-art-id="dm22rp2-10A"/);});

test('friend battle shows each update once in the header or center in all three layouts',()=>{
 for(const seat of [0,1])for(const layout of [{tabletop:true,guide:true},{tabletop:false},{tabletop:true}])for(const centralCommentary of [false,true]){
  const state=fixture(seat),text='ターンを終了しました。相手の手札が1枚増えた';
  state.room.game.actor=1-seat;
  state.room.game.actions=[];
  state.feedback={index:0,items:[{turn:1,player:seat,text},{turn:1,player:1-seat,text:'手札が1枚増えた'}]};
  const html=onlineScreenHTML(state,{user:{},...layout,centralCommentary});
  assert.equal(html.split(text).length-1,1);
  assert.equal(html.includes('class="online-feedback"'),false);
  assert.equal(html.includes('aria-label="中央の実況"'),centralCommentary);
  assert.equal(html.split('data-action="online-log"').length-1,1);
  assert.ok(html.includes('盤面受信済み'));
 }
});

test('both seats see grave charges on older projections without origin and keep the original action IDs',()=>{
 for(const seat of [0,1]){
  const state=fixture(seat),game=state.room.game;
  game.players[seat].grave=[c('grave1','墓地のカード')];
  game.actions.push({id:98,kind:'charge',uid:'grave1',label:'墓地のカードを墓地からマナへ'});
  const html=selected=>onlineScreenHTML(state,{user:{},actionsOpen:true,selected});
  assert.match(html(null),/手札か墓地から1枚/);
  assert.match(html('grave1'),/data-index="98"[^>]*>墓地からマナへ置く/);
  assert.doesNotMatch(html('grave1'),/置いたカードは手札から/);
  assert.match(html('h0'),/置いたカードは手札から/);
  game.actions.shift();
  assert.match(html(null),/墓地から1枚選び/);
  assert.doesNotMatch(html(null),/手札か墓地から/);
  game.actions.pop();
  assert.match(html(null),/マナに置けるカードがありません/);
 }
});

test('online results offer home alongside the room exit only after play ends',()=>{
 for(const seat of [0,1]){
  const state=fixture(seat);
  const render=()=>onlineScreenHTML(state,{user:{},actionsOpen:true});
  assert.doesNotMatch(render(),/ホームに戻る/);
  for(const phase of ['finished','expired']){
   state.room.phase=phase;
   const html=render();
   assert.match(html,/data-action="online-back"/);
   assert.match(html,/data-action="nav"[^>]*data-view="home">ホームに戻る<\/button>/);
  }
 }
});
