import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';
import {pendingEntry,protectedFromLeaving} from '../tools/duel-resolution-observations.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';

for(const p of [0,1]){
 for(const already of [1,2])test('Strike Back after a non-trigger shield pickup, seat '+p+', prior entries '+already,()=>{
  let s=setup();s.active=p;s.turn=9;
  give(s,1-p,'battle',['dm26ex1-N017']);
  const [card,cost]=give(s,p,'hand',['dm24rp4-S09','dmex10-012']);
  s.players[p].enteredThisTurn=already;
  s.decision={type:'extended',player:p,task:{op:'g13_SB',p,source:cost.cardId,controller:p,
   window:false,entering:[cost.uid],costs:[cost.uid],declared:[]},
   choices:[{label:'S・バック',value:{uid:card.uid,cost:cost.uid},cardId:card.cardId}]};
  s=decodeBattleData(encodeBattleData(s));
  const a=e.getLegalActions(s)[0],check=expectation(s,a,e);
  e.step(s,a);
  const rows=s.players[p];
  assert.ok(rows.grave.some(x=>x.uid===cost.uid));
  assert.equal(rows.battle.some(x=>x.uid===card.uid),already===1);
  assert.equal(rows.hand.some(x=>x.uid===card.uid),already===2);
  assert.equal(rows.enteredThisTurn,2);
  assert.notEqual(check(),false);
  assert.ok(e.getLegalActions(s).length);
  if(already===2){
   rows.grave=rows.grave.filter(x=>x.uid!==cost.uid);
   assert.throws(check,assert.AssertionError);
  }
 });
 test('civilization and Dragon thresholds change within a turn, seat '+p,()=>{
  const s=setup(),rows=s.players[p];
  const [annie,tail,third]=give(s,p,'battle',['dm22rp1-020','dm22rp1-019','dm01-097']);
  const read=()=>[e.effectiveCard(annie,s).power,e.effectiveCard(tail,s).power,
   e.effectiveCard(tail,s).breaker===2,!!e.effectiveCard(tail,s).speedAttacker];
  assert.deepEqual(read(),[5000,7000,true,true]);
  third.faceDown=true;
  assert.deepEqual(read(),[5000,5000,false,false]);
  delete third.faceDown;
  rows.battle.reverse();
  assert.deepEqual(read(),[5000,7000,true,true]);
 });
 test('entry replacements retain the incoming copy and selected base, seat '+p,()=>{
  const s=setup(),[x,y]=give(s,p,'hand',['dm01-097','dm01-097']);
  const [base]=give(s,p,'battle',['dm01-097']);
  base.g26Stay=p;
  assert.ok(protectedFromLeaving(s,p,base,e));
  assert.ok(!protectedFromLeaving(s,1-p,base,e));
  s.players[p].hand.shift();
  s.g22Entries=[{inst:x,p,options:{origin:'hand'},baseUid:base.uid,choices:[{owner:1-p}]}];
  s.decision={task:{op:'g22Replace',entryUid:x.uid,p:1-p}};
  const check=()=>pendingEntry(s,p,x.uid,x.cardId,'hand',base.uid);
  assert.equal(check(),true);
  s.g22Entries[0].baseUid=y.uid;
  assert.throws(check,assert.AssertionError);
  s.g22Entries[0].baseUid=base.uid;
  s.g22Entries[0].inst=y;
  assert.throws(check,assert.AssertionError);
 });
}

for(const p of [0,1])for(const payTarget of [true,false]){
 test('Geld and Golf resolve a shared mana visit only once, seat '+p+', paid '+payTarget,()=>{
  let s=setup();s.active=1-p;
  const [body]=give(s,p,'battle',['dm26rp4-S006']);
  const [inHand]=give(s,p,'hand',['dm01-097']);
  const mana=give(s,p,'mana',Array(6).fill('dm01-097'));
  const source='dm26rp4-SPR2',target=mana[0];
  const refs=[{origin:'battle',uid:body.uid,player:p,owner:p,serial:body.incarnation||0},
   {origin:'hand',uid:inHand.uid,player:p,owner:p,serial:inHand.zoneSerial||0}];
  s.decision={type:'extended',player:1-p,task:{op:'g50_DimensionBottom',p:1-p,source,origin:'mana',refs,controller:1-p},
   choices:[{label:'マナ',value:target.uid,cardId:target.cardId}]};
  const all=()=>e.physicalCards(s).map(x=>x.uid).sort(),before=all();
  function play(kind,pred=()=>true){
   const action=e.getLegalActions(s).find(x=>x.kind===kind&&pred(x));
   assert.ok(action,kind);
   const check=expectation(s,action,e);
   e.step(s,action);assert.notEqual(check(),false);
  }
  play('extended');
  assert.equal(s.decision.type,'leaveReplace');
  play('replaceMana',a=>a.count===5);
  const paid=payTarget?mana.slice(0,5):mana.slice(1);
  for(const x of paid){
   s=decodeBattleData(encodeBattleData(s));
   play('leaveMana',a=>a.uid===x.uid);
  }
  const own=s.players[p];
  assert.ok(own.battle.some(x=>x.uid===body.uid));
  assert.ok(own.deck.some(x=>x.uid===inHand.uid));
  assert.equal(own.deck.some(x=>x.uid===target.uid),!payTarget);
  for(const x of paid)assert.ok(own.grave.some(y=>y.uid===x.uid));
  assert.deepEqual(all(),before);
 });
}

for(const p of [0,1])for(const count of [2,3]){
 test('Sapphire Wisdom checks the current hand before Tensai Heart, seat '+p+', hand '+count,()=>{
  const s=setup();s.active=1-p;s.turn=9;s.phase='attack';
  const [attacker]=give(s,1-p,'battle',['dmx24-s02']);
  give(s,1-p,'hand',Array(count).fill('dm01-097'));
  give(s,p,'mana',Array(3).fill('dm25ex1-057'));
  const [ninja]=give(s,p,'hand',['dm25ex1-057']);
  const action=e.getLegalActions(s).find(x=>x.kind==='attack'&&x.uid===attacker.uid&&x.target==='player');
  assert.ok(action);
  e.step(s,action);
  assert.equal(s.decision?.task?.op==='ninjaDeclare',count===2,JSON.stringify(s.decision)?.slice(0,160));
  assert.ok(s.players[p].hand.includes(ninja));
 });
}

for(const p of [0,1]){
 for(const [left,right] of [['dm01-097','dm01-100'],['dm01-100','dm01-097'],['dm01-100','dm01-106']]){
  test('optional battle checks the losing side and simultaneous losses '+[p,left,right],()=>{
   const s=setup();s.active=p;
   const [fighter]=give(s,p,'battle',[left]),[opponent]=give(s,1-p,'battle',[right]);
   s.decision={type:'extended',player:p,task:{op:'g3_Fight',p,source:'dmrp15-028',
    uid:fighter.uid,incarnation:fighter.incarnation||0,controller:p},
    choices:[{label:'バトル',value:opponent.uid,cardId:right}]};
   const action=e.getLegalActions(s)[0],check=expectation(s,action,e);
   e.step(s,action);
   assert.notEqual(check(),false);
   const loses=e.card(left).power<=e.card(right).power;
   assert.equal(s.players[p].grave.some(x=>x.uid===fighter.uid),loses);
   assert.equal(s.players[1-p].grave.some(x=>x.uid===opponent.uid),e.card(right).power<=e.card(left).power);
   const loser=s.players[loses?p:1-p],key=loses?fighter.uid:opponent.uid;
   loser.grave=loser.grave.filter(x=>x.uid!==key);
   assert.throws(check,assert.AssertionError);
  });
 }
 test('declared name accounts for both matching copies and every nonmatch, seat '+p,()=>{
  const s=setup();s.active=p;
  const [source]=give(s,p,'battle',['dm26rp4-S008']);
  const [one,two,three,four,five]=give(s,p,'deck',['dm01-097','dm01-100','dm01-097','dm01-106','dm01-097']);
  const name=e.card(one).name;
  s.decision={type:'extended',player:p,task:{op:'g34_GrulName2049',p,source:source.cardId,controller:p,
   g2818OptionalReveal:true,n:4,uid:source.uid,incarnation:source.incarnation||0},choices:[{label:name,value:name,cardId:one.cardId}]};
  for(const v of [name,true]){
   const action=e.getLegalActions(s).find(x=>s.decision.choices[x.choice]?.value===v);
   const check=expectation(s,action,e);
   e.step(s,action);assert.notEqual(check(),false);
  }
  const own=s.players[p];
  for(const x of [one,three])assert.ok(own.hand.some(y=>y.uid===x.uid));
  for(const x of [two,four])assert.ok(own.grave.some(y=>y.uid===x.uid));
  assert.equal(own.deck[0]?.uid,five.uid);
 });
}
