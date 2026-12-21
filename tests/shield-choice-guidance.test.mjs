import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {e,data,details,setup,inst,give,act,cast,attack,drain} from './target-fixture.mjs';
import {projectRoom,sealRoom,openRoom} from '../server/duel-core.mjs';
import {manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {shieldChoiceSummary} from '../dist/choice-summary.js';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
import {attachShield} from '../dist/shield-state.js';

const basic='dm01-108',double='dmx22b-010',cobra='dm26rp4-021',jiba='dmrp03-023';
function game(id,count,active=0,breaker=double){
 const s=setup();s.active=active;s.turn=4;
 const me=s.players[active],other=s.players[1-active];
 give(s,active,'battle',[breaker,basic,basic]);
 give(s,1-active,'shields',[id,...Array(count-1).fill(basic)]);
 return {s,me,other,x:other.shields[0]};
}
function hit(s,i=0){
 attack(s,s.players[s.active].battle[i].uid);
 act(s,'noBlock');
 if(s.decision?.type==='breakChoice')act(s,'breakShields');
}
const use=s=>e.getLegalActions(s).find(a=>a.kind==='useTrigger');
const roomFor=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',
 profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,
 expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function reload(s){
 const key=randomBytes(32).toString('base64');
 const restored=openRoom(sealRoom(roomFor(s),key),key).game;
 assert.deepEqual(e.getLegalActions(restored),e.getLegalActions(s));
 return restored;
}
const art={art:()=>'',icon:()=>'',displayCard:e.card};
const manual=s=>manualScreenHTML(s,{...newManualUI(),mobile:true,mobilePanel:'actions'},art);

test('カード本文の3系統と宣言時の案内が両席で一致する',()=>{
 const available=new Set(data.cards.filter(c=>!c.deckSelectionError).map(c=>c.id));
 const counts={plus:0,super:0,cross:0};
 for(const {id,faces} of details.cards){
  if(!available.has(id))continue;
  for(const [i,face] of faces.entries()){
   const words=face.abilityText.normalize('NFKC').replace(/^[■◆●\s]+|[ \t]+/gm,'');
   const type=/^(?:\{STP\})?S・トリガー・プラス/m.test(words)?'plus':
    /^スーパー・S・トリガー/m.test(words)?'super':/^(?:S・トリガー)?S・トリガーX/m.test(words)?'cross':null;
   if(!type)continue;
   counts[type]++;
   for(const p of [0,1])for(const n of [1,2,3]){
    const {s,other}=game(id,n,p);
    hit(s);
    const a=use(s);
    assert.equal(a?.cardId,id);
    assert.equal(a.face??0,i,id);
    assert.equal(other.brokenThisTurn,Math.min(2,n));
    const hint=shieldChoiceSummary(s,a);
    if(type==='cross')assert.match(hint,/必ずクロス/,id);
    else {
     const enabled=type==='plus'?n>=2:n<=2;
     assert.match(hint,enabled?/^追加効果/:/^通常効果のみ/,id);
     if(type==='super')assert.equal(hint.includes('敗北'),enabled&&id===jiba,id);
    }
    assert.equal(shieldChoiceSummary(s,{...a,player:p}),'');
    assert.equal(shieldChoiceSummary(s,e.getLegalActions(s).find(x=>x.kind==='skipTrigger')),'');
   }
  }
 }
 assert.deepEqual(counts,{plus:40,super:53,cross:7});
});

for(const p of [0,1]){
 test('同じターンの2回目でコブラが後続をタップする。席'+p,()=>{
  const {s,other}=game(cobra,2,p,basic);other.shields.reverse();
  hit(s);assert.equal(other.brokenThisTurn,1);
  hit(s,1);assert.match(shieldChoiceSummary(s,use(s)),/追加効果あり/);
  for(const g of [s,reload(s)]){
   act(g,'useTrigger');drain(g);
   assert(g.players[p].battle.every(x=>x.tapped));
  }
 });
 test('重ねた2枚は盾1つ。使用宣言後も通常分だけ。席'+p,()=>{
  const {s,other,x,me}=game(cobra,1,p);
  assert(attachShield(other,x.uid,inst(basic),{faceUp:false}));
  hit(s);
  assert.equal(other.hand.length,2);
  assert.equal(other.brokenThisTurn,1);
  assert.match(shieldChoiceSummary(s,use(s)),/通常効果のみ/);
  act(s,'useTrigger');drain(s);
  assert(other.battle.some(y=>y.uid===x.uid));
  assert(!me.battle[1].tapped);
 });
 test('盾を手札に加えるだけではブレイクは増えない。席'+p,()=>{
  const {s,me,other}=game(cobra,2,p,basic);other.shields.reverse();
  hit(s);
  const source=me.battle[1];source.cardId='dmr06-018';
  s.phase='main';
  s.extTasks=[{op:'g34_Sequence',p,source:source.cardId,uid:source.uid,
   defs:[{op:'ShieldHand',owner:'opponent',g1562PrintedST:true}]}];
  act(s,'toAttack');act(s,'extended');
  assert.equal(other.brokenThisTurn,1);
  assert.match(shieldChoiceSummary(s,use(s)),/通常効果のみ/);
  act(s,'useTrigger');drain(s);
  assert(!me.battle[1].tapped);
 });
 test('相手の非公開情報を出さず、再接続後も宣言と解決順で敗北を予告。席'+p,()=>{
  const {s,other}=game(jiba,2,p);
  other.shields[1]=inst('promoy16-026');
  hit(s);
  const check=g=>{
   const before=structuredClone(g),room=roomFor(g);
   const mine=projectRoom(room,{uid:p?'h':'g'}),opponent=projectRoom(room,{uid:p?'g':'h'});
   assert.deepEqual(opponent.game.actions,[]);
   assert.doesNotMatch(JSON.stringify(opponent),/追加効果は強制/);
   const options=e.getLegalActions(g);
   assert.deepEqual(mine.game.actions.map(a=>a.id),options.map(a=>a.id));
   assert.match(onlineScreenHTML({connected:true,busy:false,room:mine},{user:{},actionsOpen:true}),/次の自分のターン終了時に敗北/);
   if(p===1)assert.match(manual(g),/次の自分のターン終了時に敗北/);
   assert.deepEqual(g,before);
  };
  check(s);
  act(s,'useTrigger');act(s,'useTrigger');
  assert.equal(s.decision.type,'triggerOrder');
  check(reload(s));
 });
 test('最後の盾からのジバボンは追撃の有無で判断。席'+p,()=>{
  for(const [n,ready,expected] of [[1,false,'skipTrigger'],[1,true,'useTrigger'],[2,false,'useTrigger']]){
   const {s,me}=game(jiba,n,p,basic);
   if(!ready)me.battle.length=1;
   hit(s);
   const before=structuredClone(s);
   for(const decide of [e.chooseAI,g=>chooseBeginnerCPU(g,1-p)]){
    assert.equal(decide(s)?.kind,expected);
    s.players[p].hand.push(inst('dm01-100'));
    assert.equal(decide(s)?.kind,expected);
    s.players[p].hand.pop();
   }
   assert.deepEqual(s,before);
   act(s,expected);drain(s);
   if(expected==='skipTrigger')assert(s.players[1-p].hand.some(x=>x.cardId===jiba));
   if(ready)assert.equal(me.battle.length,0);
  }
 });
}
test('両者が同時に盾を選ぶ宣言では、まだ場にある盾の枚数から確定結果を推測しない',()=>{
 const s=setup();
 give(s,0,'shields',[jiba]);give(s,1,'shields',[basic]);
 cast(s,'dmrp03-dg01');act(s,'extended');act(s,'extended');
 assert.equal(s.players[0].shields.length,1);
 assert.match(shieldChoiceSummary(s,use(s)),/盾が0なら/);
 assert.doesNotMatch(JSON.stringify(projectRoom(roomFor(s),{uid:'g'})),/ジバボン|dmrp03-023|盾が0なら/);
});
test('S・トリガーXはクロス先がなくても場へ、1体あればその味方へ',()=>{
 for(const c of data.cards.filter(c=>c.g1716TriggerX))for(const target of [false,true]){
  const {s,x,other}=game(c.id,1);
  const host=inst(basic);if(target)other.battle.push(host);
  hit(s);act(s,'useTrigger');drain(s);
  assert(other.battle.includes(x));
  assert.equal(x.crossedTo?.uid,target?host.uid:undefined,c.id);
 }
});
