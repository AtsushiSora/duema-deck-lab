import test from 'node:test';
import assert from 'node:assert/strict';
import {board,add,give,act,legal,e,N} from './duelist-family-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';

function checked(s,kind,predicate){
 const a=legal(s).find(x=>x.kind===kind&&predicate(x));
 assert.ok(a,kind);
 const verify=expectation(s,a,e);
 assert.equal(typeof verify,'function',s.decision?.task?.op??kind);
 e.step(s,a);
 assert.notEqual(verify(),false);
 return verify;
}
function pick(s,op,uid){
 assert.equal(s.decision.task.op,op);
 return checked(s,'extended',a=>{
  const v=s.decision.choices[a.choice].value;
  return (v?.uid??v)===uid;
 });
}
function offer(s,op,source,values,extra={}){
 const p=s.active;
 s.decision={type:'extended',source,player:p,task:{op,p,controller:p,source,...extra},
  choices:values.map(value=>({value,label:'選択',score:1}))};
}
for(const p of [0,1]){
 const q=1-p;
 test('five-color selection, face and execution order are checked separately / '+p,()=>{
  const s=board(p),own=s.players[p];
  const cards=give(s,p,'deck',['dm01-075','dm01-083','dm01-089','dm01-097',N,...Array(15).fill(N)]).slice(0,5);
  cards[1].zoneSerial=3;
  const spell=add(s,p,'hand','dm26rp3-S011');
  act(s,'play',a=>a.uid===spell.uid&&a.face===1&&!a.alternative);
  for(const [i,card] of cards.entries()){
   const verify=pick(s,'g34_RainbowSelect2669',card.uid);
   const refs=i===4?s.g2578Batches[0].refs:s.decision.task.selected;
   refs[0].face=1;
   assert.throws(verify,assert.AssertionError);
   refs[0].face=0;
  }
  const check=pick(s,'g34_HeldNext2578',cards[2].uid);
  own.g34Holding.push(own.battle.pop());
  assert.throws(check,assert.AssertionError);
 });
 test('Mugen Crime tracks four distinct payments before summoning / '+p,()=>{
  const s=board(p),own=s.players[p];
  const x=add(s,p,'hand','dmrp15-km1');
  const allies=give(s,p,'battle',Array(4).fill('dm01-075'));
  const begin=checked(s,'mugenStart',a=>a.uid===x.uid);
  s.decision.uid=allies[0].uid;
  assert.throws(begin,assert.AssertionError);
  s.decision.uid=x.uid;
  for(const card of allies.slice()){
   const check=checked(s,'mugenTap',a=>a.uid===card.uid);
   if(s.decision?.type==='mugen'){
    const key=s.decision.chosen.pop();
    assert.throws(check,assert.AssertionError);
    s.decision.chosen.push(key);
   }else{
    assert.ok(own.battle.some(y=>y.uid===x.uid));
    card.tapped=false;
    assert.throws(check,assert.AssertionError);
   }
  }
 });
 test('tap lock follows the selected enemy through the next turn / '+p,()=>{
  const s=board(p),source='dm24ex4-012',x=add(s,p,'battle',source);
  const [a,b]=give(s,q,'battle',['dm01-075','dm01-075']);
  offer(s,'g35_Custom',source,[a.uid,b.uid],{name:'tapLock',uid:x.uid,selected:[],n:2});
  const first=pick(s,'g35_Custom',a.uid);
  s.decision.task.selected[0]=b.uid;
  assert.throws(first,assert.AssertionError);
  s.decision.task.selected[0]=a.uid;
  const second=pick(s,'g35_Custom',b.uid);
  b.tapLocks[0].afterTurns++;
  assert.throws(second,assert.AssertionError);
 });
 test('declining a draw must preserve the hand including duplicate prints / '+p,()=>{
  const s=board(p);
  const a=add(s,p,'hand',N),b=add(s,p,'deck',N);
  offer(s,'g34_Offer','dmrp19-s04',[true,null],{defs:[{op:'Draw',n:2}]});
  const check=pick(s,'g34_Offer',null);
  [a.uid,b.uid]=[b.uid,a.uid];
  assert.throws(check,assert.AssertionError);
 });
 test('a returned mana card cannot be substituted with another copy / '+p,()=>{
  const s=board(p),[a,b]=s.players[p].mana;
  offer(s,'g14_ReturnMana','dm01-075',[a.uid,b.uid]);
  const check=pick(s,'g14_ReturnMana',a.uid);
  [a.uid,b.uid]=[b.uid,a.uid];
  assert.throws(check,assert.AssertionError);
 });
}

for(const p of [0,1]){
 test('mana entry replaced by Tokoshie keeps exactly one tapped copy / '+p,()=>{
  const s=board(p),source='dm24rp4-S07';
  add(s,1-p,'battle','dmrp17-025');
  const [x]=give(s,p,'mana',['dmbd09-010']);
  x.tapped=true;
  offer(s,'g20Select',source,[x.uid],{origin:'mana',max:2,sum:7,selected:[]});
  const check=pick(s,'g20Select',x.uid);
  assert.ok(s.log.some(row=>row.type==='entryReplace'));
  s.players[p].mana[0].tapped=false;
  assert.throws(check,assert.AssertionError);
 });
 test('Blue Impulse summoned on enemy turn must go to the bottom under Oriotis / '+p,()=>{
  const s=board(1-p);
  give(s,1-p,'battle',['dmr15-007',N,N,N]);
  give(s,p,'mana',Array(4).fill(N));
  const [x]=give(s,p,'hand',['dm23bd7-003']);
  s.phase='attack';
  act(s,'endTurn');
  const check=pick(s,'g37Blue',true);
  const deck=s.players[p].deck;
  assert.equal(deck.at(-1).uid,x.uid);
  deck.unshift(deck.pop());
  assert.throws(check,assert.AssertionError);
 });
 test('declining COMPLEX does not place the top card underneath / '+p,()=>{
  const s=board(p),x=add(s,p,'battle','dm23rp4-S02',{under:[],incarnation:1});
  offer(s,'g32_AddTop',x.cardId,[true,null],{uid:x.uid,incarnation:1});
  const check=pick(s,'g32_AddTop',null);
  x.under.push(s.players[p].deck.shift());
  assert.throws(check,assert.AssertionError);
 });
}

for(const p of [0,1]){
 test('Damd must request the selected destination while a replacement is pending / '+p,()=>{
  const s=board(p),q=1-p;
  const victim=add(s,q,'battle','dm23rp4-033',{incarnation:1});
  offer(s,'g2_DamdTo','dmbd10-002',['grave','mana','hand'],{target:victim.uid});
  const check=pick(s,'g2_DamdTo','grave');
  assert.equal(s.decision?.type,'leaveReplace');
  s.leaving.rows[0].to='hand';
  assert.throws(check,assert.AssertionError);
 });
 test('a replaced graveyard evolution must keep the original base / '+p,()=>{
  const s=board(p),card='dmrp21-071';
  add(s,1-p,'battle','dmrp17-025');
  const base=add(s,p,'battle',card,{incarnation:1});
  const host=add(s,p,'grave',card);
  offer(s,'putCreature','dm23rp3-S03',[base.uid],{uid:host.uid,origin:'grave'});
  const check=pick(s,'putCreature',base.uid);
  assert.ok(s.players[p].mana.some(x=>x.uid===host.uid));
  base.incarnation++;
  assert.throws(check,assert.AssertionError);
 });
}

for(const p of [0,1]){
 test('Gohaten retains unchosen copies until their turn to enter / '+p,()=>{
  const s=board(p),own=s.players[p];
  const [first,second]=give(s,p,'g21ManaPending',[N,N]);
  offer(s,'g21GohatenUse','dmrp05-m01',[first.uid,second.uid]);
  const check=pick(s,'g21GohatenUse',second.uid);
  own.g21ManaPending[0].uid=second.uid;
  assert.throws(check,assert.AssertionError);
 });
 test('Strato selecting an evolution layer preserves the entire stack until confirmation / '+p,()=>{
  const s=board(p),owner=1-p;
  const [base,host]=give(s,owner,'battle',[N,'dmrp21-071']);
  s.players[owner].battle.shift();
  host.under=[base];
  s.leaving={rows:[{uid:host.uid,player:owner,to:'hand'}]};
  offer(s,'g47_StrataCards','dm22rp2-048',[host.uid,base.uid],{owner,rowUid:host.uid,selected:[]});
  const check=pick(s,'g47_StrataCards',base.uid);
  host.under=[];
  assert.throws(check,assert.AssertionError);
 });
}
