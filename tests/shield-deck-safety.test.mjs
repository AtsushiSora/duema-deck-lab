import test from 'node:test';
import assert from 'node:assert/strict';
import {e,data,details,setup,inst,give,act,attack,drain} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

const basic='dm01-108';
function position(id,n,{count=1,owner=1,own=[],enemy=[],double=count>1}={}){
 const s=setup();s.active=1-owner;s.turn=4;
 give(s,s.active,'battle',[double?'dmx22b-010':basic,basic,basic,...enemy]);
 give(s,owner,'battle',own);
 give(s,owner,'shields',[id,...Array(count-1).fill(basic)]);
 give(s,owner,'deck',Array(n).fill(basic));
 attack(s);
 act(s,'noBlock');
 if(s.decision?.type==='breakChoice')act(s,'breakShields');
 assert.ok(e.getLegalActions(s).some(a=>a.kind==='useTrigger'&&a.cardId===id),id);
 return s;
}

const supported=new Set(data.cards.filter(c=>!c.deckSelectionError).map(c=>c.id));
const cards=details.cards.filter(c=>supported.has(c.id)&&c.faces.some(face=>
 /^(?:\{STP\})?S・トリガー・プラス|^スーパー・S・トリガー|^(?:S・トリガー)?S・トリガーX/m.test(
  face.abilityText.normalize('NFKC').replace(/^[■◆●\s]+|[ \t]+/gm,''))));
for(const [name,choose] of [['通常',e.chooseAI],['やさしい',chooseBeginnerCPU]]){
 test(name+'CPUは条件付き100種類の山札残り1枚で処理中の自滅を回避する',()=>{
  assert.equal(cards.length,100);
  for(const {id} of cards)for(const count of [1,2,3]){
   const s=position(id,1,{count}),label=id+' 盾'+count;
   for(let i=0;s.decision&&s.winner===null;i++){
    assert.ok(i<180,label);
    e.step(s,choose(s,s.decision.player));
   }
   assert.notEqual(s.winner,0,label);
  }
 });
 test(name+'CPUは強制ドロー、墓地、マナ、シールド、手札への移動枚数を区別する',()=>{
  for(const [id,n,count] of [
   ['dm23rp1-046',2],['dm23rp1-050',1],['dm24bd5-006',2],['dm23rp3-014',3],['dm23rp1-019',3],
   ['dm26rp3-015',3],['dm26rp3-017',3],['dm26rp3-021',1],['dmrp04s-011',1],['promoy16-026',2],
   ['dmrp05-022',2],['dmrp01-022',3],['dmex07-m02',2],['dmex07-m02',1,3],['dm23rp2-002',2,2],
   ['dmrp03-017',3],['dmrp03-017',2,3],['dmex03-021',2]
  ]){
   for(const remaining of [n,n+1]){
    const s=position(id,remaining,{count,owner:0});
    assert.equal(choose(s,0).kind,remaining===n?'skipTrigger':'useTrigger',id+' 残り'+remaining);
   }
  }
 });
 test(name+'CPUは追加効果がない時と封じられた時に安全な防御を残す',()=>{
  for(const [id,opts] of [
   ['dmrp05-022',{count:3}],['dmrp01-022',{count:3}],['dm23rp2-002',{count:2,double:false}],
   ['dm24bd5-006',{enemy:['dm23bd1-007']}],['promoy16-026',{own:['dm14-014']}]
  ]){
   const s=position(id,1,opts);
   assert.equal(choose(s,1).kind,'useTrigger',id);
   act(s,'useTrigger');drain(s);
   assert.equal(s.players[1].deck.length,1,id);
  }
  assert.equal(choose(position('dmrp04s-011',1,{own:['dm14-014']}),1).kind,'skipTrigger');
 });
 test(name+'CPUは任意効果だけを見送り、発動自体は残す',()=>{
  for(const [id,n,count,left] of [
   ['dmrp05-017',2,3,2],['dm26rp4-044',1,1,1],['dm26rp4-030',1,2,1],
   ['dm23rp3-019',2,2,2],['dm26rp3-014',3,1,2]
  ]){
   const s=position(id,n,{count});
   assert.equal(choose(s,1).kind,'useTrigger',id);
   act(s,'useTrigger');
   for(let i=0;s.decision&&s.winner===null;i++){
    assert.ok(i<20,id);
    e.step(s,choose(s,s.decision.player));
   }
   assert.equal(s.players[1].deck.length,left,id);
  }
 });
 test(name+'CPUはシャコガイルの勝ち筋を残し、山札の中身や相手の手札を参照しない',()=>{
  const s=position('dm24bd5-006',2,{own:['dmrp03-s03']});
  assert.equal(choose(s,1).kind,'useTrigger');act(s,'useTrigger');drain(s);
  assert.equal(s.winner,1);
  assert.equal(choose(position('dm23rp1-019',2,{own:['dmrp03-s03']}),1).kind,'skipTrigger');
  assert.equal(choose(position('dm24bd5-006',1,{own:['dmrp20-s10']}),1).kind,'useTrigger');
  const a=position('dm24bd5-006',2);
  a.players[0].hand.push(inst(basic));
  const b=structuredClone(a);
  b.players[0].hand[0].cardId='dmrp03-s03';b.players[1].deck[0].cardId='dmrp20-s10';
  const snapshot=structuredClone(b);
  assert.deepEqual(choose(a,1),choose(b,1));
  assert.deepEqual(b,snapshot);
 });
 test(name+'CPUは海底の超人で3枚引いて2枚戻した後に追加効果を使う。逆順で保存しても山札を残す',()=>{
  for(const reversed of [false,true]){
   let s=position('dm23rp3-014',4,{count:2});
   act(s,'useTrigger');
   const first=choose(s,1);
   const entries=s.triggers.entries;
   assert.equal(entries.find(x=>x.effectId===first.effectId).effect,'entry');
   if(reversed){
    act(s,'orderEntry',a=>a.effectId!==first.effectId);
    s=JSON.parse(JSON.stringify(s));
    assert.equal(s.decision.task.op,'g34_RevealTopCreatureOrSpell1251');
    assert.equal(s.decision.choices[choose(s,1).choice].value,null);
   }else e.step(s,first);
   for(let i=0;s.decision&&s.winner===null;i++){
    assert.ok(i<20);
    e.step(s,choose(s,s.decision.player));
   }
   assert.equal(s.winner,null);
   assert.equal(s.players[1].deck.length,reversed?3:2);
   assert.equal(s.players[1].battle.length,reversed?1:2);
  }
 });
 test(name+'CPUは名前の読みの確認を代わりに答えない',()=>{
  const s=position('dmex03-021',4);
  act(s,'useTrigger');
  e.step(s,choose(s,1));
  assert.equal(s.decision.externalFact2742,true);
  assert.equal(choose(s,s.decision.player),null);
 });
}
