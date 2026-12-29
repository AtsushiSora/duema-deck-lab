import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';

const pizza='dm24ex1-051',radio='dm22ex1-037',small='dm01-108',pp='dm25rp3-006';
const resume=s=>decodeBattleData(encodeBattleData(s));
function start(s,op,source){
 s.extTasks=[{op,p:s.active,source}];
 e.step(s,e.getLegalActions(s).find(x=>x.kind==='toAttack'));
}
function choose(s,value){
 const a=e.getLegalActions(s).find(x=>x.kind==='extended'&&s.decision.choices[x.choice]?.value===value);
 assert.ok(a);
 const check=expectation(s,a,e);
 e.step(s,a);
 assert.notEqual(check(),false);
 return check;
}
for(const p of [0,1]){
 test('one-entry restriction counts the first ASM selection before deploying, seat '+p,()=>{
  const s=setup();s.active=p;
  const own=s.players[p];
  own.entryLimitThisTurn=true;
  const cards=give(s,p,'deck',Array(8).fill(small)),[first,second]=cards;
  const rest=cards.slice(1,5).map(x=>x.uid);
  start(s,'g28_Radio',radio);
  assert.equal(s.decision.task.op,'g28_RadioPick');
  const saved=resume(s);
  choose(saved,first.uid);
  assert.deepEqual(saved.players[p].battle.map(x=>x.uid),[first.uid]);
  assert.equal(saved.decision.task.op,'g28_Order');
  assert.deepEqual(saved.decision.task.ids,rest);
  assert.ok(saved.decision.choices.some(x=>x.value===second.uid));
  assert.equal(saved.players[p].enteredThisTurn,1);
 });
 test('Pizza only buffs a creature that entered, including replacement and resume, seat '+p,()=>{
  for(const copies of [0,1,2]){
   const s=setup();s.active=p;
   give(s,p,'mana',[]);give(s,1-p,'battle',Array(copies).fill(pp));
   const [x]=give(s,p,'hand',[small]);
   start(s,'g28_PizzaPick',pizza);
   const check=choose(s,x.uid);
   if(copies===2){
    assert.equal(s.decision.task.op,'g22Replace');
    assert.ok(!s.log.some(x=>x.type==='enter'));
    const clone=resume(s);
    e.step(clone,e.getLegalActions(clone)[0]);
    const moved=clone.players[p].mana.find(y=>y.uid===x.uid);
    assert.ok(moved&&!moved.gospelSpeed&&!moved.powerModifiers?.length);
    assert.ok(!clone.log.some(x=>x.type==='enter'));
    s.decision.task.entryUid='other';
    assert.throws(check,assert.AssertionError);
   }else if(copies===1){
    assert.ok(s.log.some(r=>r.type==='entryReplace'&&r.cardId===small));
    assert.ok(!s.log.some(r=>r.type==='enter'&&r.cardId===small));
    const moved=s.players[p].mana.find(y=>y.uid===x.uid);
    assert.ok(moved&&!moved.gospelSpeed&&!moved.powerModifiers?.length);
    moved.gospelSpeed=s.turn;
    assert.throws(check,assert.AssertionError);
   }else{
    assert.ok(s.log.some(r=>r.type==='enter'&&r.text.includes('手札')));
    const arrived=s.players[p].battle.find(y=>y.uid===x.uid);
    assert.equal(e.power(arrived,false,s),5000);
    delete arrived.gospelSpeed;
    assert.throws(check,assert.AssertionError);
   }
  }
 });
}
test('ordered hand return rejects the wrong copy or the wrong order',()=>{
 const s=setup(),p=s.active;
 const [x,y]=give(s,p,'hand',[small,small]);
 s.decision={type:'extended',player:p,task:{op:'g34_Select',p,g183Return:true,origin:'hand',to:'deck',n:2,selected:[x.uid]},choices:[{value:{uid:y.uid}}]};
 const check=expectation(s,{kind:'extended',choice:0,player:p},e);
 const own=s.players[p];own.hand=[];own.deck.push(y,x);
 assert.throws(check,assert.AssertionError);
 own.deck.splice(-2,2,x,y);check();
});
test('Baby Pon shows the same deck-bottom destination when selecting and applying a replacement',()=>{
 const s=setup();s.active=0;
 give(s,0,'mana',[]);
 const baby='dm24rp3-012';
 const copies=give(s,1,'battle',[baby,baby,baby]);
 const [incoming]=give(s,0,'hand',[small]);
 start(s,'g28_PizzaPick',pizza);
 choose(s,incoming.uid);
 assert.equal(s.decision.task.op,'g22Replace');
 assert.ok(s.decision.choices.every(x=>x.label.includes('山札の下へ')));
 const selected=copies[1].uid;
 const restored=resume(s);
 choose(restored,1);
 assert.equal(restored.players[0].deck.at(-1).uid,incoming.uid);
 assert.equal(restored.players[1].deck.at(-1).uid,selected);
 assert.ok(!restored.log.some(x=>x.type==='enter'));
});

test('replay integrity does not count an unverified effect as a match',async()=>{
 const {auditMove}=await import('../tools/duel-resume-audit.mjs');
 const s=setup();s.active=0;
 give(s,0,'hand',[small]);
 s.phase='charge';
 const action=e.getLegalActions(s).find(a=>a.kind==='charge');
 const size=e.physicalCards(s).length;
 assert.equal(auditMove(e,s,action,size).verdict,'matched');
 assert.throws(()=>auditMove(e,s,{...action,player:1},size),/move missing/);
 const missing={...e,getLegalActions:()=>[{kind:'unknown',player:0}],step(game,a){
  if(a.player===1)throw Error('選択できない行動です');
  game.actions++;
 }};
 const dummy=missing.getLegalActions()[0];
 assert.equal(auditMove(missing,s,dummy,size).verdict,'unchecked');
 const broken={...missing,step(game,a){
  missing.step(game,a);
  game.players[0].hand.pop();
 }};
 assert.throws(()=>auditMove(broken,s,dummy,size),/changed card identities/);
});

test('a protected attacker must stay the same instance during a blocked swap',()=>{
 const s=setup(),[old]=give(s,0,'battle',['dm23rp3-007']),[incoming]=give(s,0,'hand',['dm23rp3-007']);
 old.incarnation=2;
 s.extLimits=[{kind:'g627Stay',ref:{uid:old.uid,incarnation:2}}];
 s.attack={attacker:old.uid};
 s.decision={type:'extended',player:0,task:{op:'revResolve',p:0,uid:incoming.uid,source:incoming.cardId},choices:[{value:old.uid}]};
 const action={kind:'extended',player:0,choice:0};
 const check=expectation(s,action,e);
 check();
 old.incarnation++;
 assert.throws(check);
 const other=expectation(s,action,e);
 assert.throws(other);
 old.incarnation--;
 s.extLimits[0].destroyOnly=true;
 assert.throws(expectation(s,action,e));
});

test('a ninja still in hand needs evidence of both summon and mandatory bounce',()=>{
 const s=setup(),[x]=give(s,1,'hand',['dm25ex1-057']);
 give(s,0,'battle',['dm26rp4-032']);
 s.decision={type:'extended',player:1,task:{p:1,op:'ninjaResolve',uid:x.uid,source:x.cardId},choices:[{value:'strike'}]};
 const check=expectation(s,{kind:'extended',player:1,choice:0},e);
 assert.throws(check);
 x.incarnation=(x.incarnation||0)+1;
 x.zoneSerial=(x.zoneSerial||0)+1;
 s.log.push({type:'gaiaSummon',player:1,cardId:x.cardId});
 assert.throws(check);
 s.log.push({type:'leave',player:1,cardId:x.cardId,text:'手札へ移動'});
 check();
});
