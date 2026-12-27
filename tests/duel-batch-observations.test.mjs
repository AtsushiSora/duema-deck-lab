import test from 'node:test';
import assert from 'node:assert/strict';
import {board,add,give,legal,e,N,restore} from './duelist-family-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';

function offer(s,op,source,values,extra={}){
 const p=s.active;
 s.decision={type:'extended',player:p,source,task:{op,p,controller:p,source,...extra},
  choices:values.map(value=>({value,label:'選択',score:value===2?25:5}))};
}
function checked(s,value){
 const a=legal(s).find(x=>x.kind==='extended'&&s.decision.choices[x.choice].value===value);
 assert.ok(a,s.decision.task.op);
 const verify=expectation(s,a,e);
 assert.equal(typeof verify,'function',s.decision.task.op);
 e.step(s,a);
 assert.notEqual(verify(),false);
 return verify;
}
function mode(s,family,selected=[]){
 offer(s,'modes',family==='ater'?'dm23rp3-S03':'dm25rp1-S07',[0,1,2],
  {family,remaining:2-selected.length,selected});
 const choices=legal(s);
 const a=e.chooseAI(s);
 assert.deepEqual(legal(s),choices);
 assert.equal(choices.length,3);
 return s.decision.choices[a.choice].value;
}

for(const p of [0,1]){
 const q=1-p;
 test('アクアンは同名カードも個体別に手札・墓地を照合 '+p,()=>{
  const s=board(p),own=s.players[p];
  const [light]=give(s,p,'deck',['dm01-075',N,'dm01-075','dm01-097',N,'dm01-075']);
  offer(s,'g2_Aqua','dm04-010',[true,null]);
  const verify=checked(s,true);
  assert.equal(own.hand.length,2);
  const other=own.deck[0];
  [other.uid,light.uid]=[light.uid,other.uid];
  assert.throws(verify,assert.AssertionError);
 });
 test('山札下の順序と残り1枚の自動処理 '+p,()=>{
  const s=board(p),own=s.players[p];
  const [a,b,c]=own.deck.slice(0,3).map(x=>x.uid);
  own.g10Protected=[a,b,c];
  offer(s,'g10_Order','dmrp19-s11',[a,b,c],{remaining:[a,b,c],protected:[a,b,c]});
  checked(s,b);
  const verify=checked(s,c);
  assert.deepEqual(own.deck.slice(-3).map(x=>x.uid),[b,c,a]);
  own.deck.push(own.deck.splice(-2,1)[0]);
  assert.throws(verify,assert.AssertionError);
 });
 test('2体までのタップは選択中と自動確定を区別 '+p,()=>{
  const s=board(p),[x,y]=give(s,q,'battle',[N,N]);
  offer(s,'g28_TapPick','dmr19-029',[x.uid,y.uid,null],{selected:[]});
  checked(s,x.uid);
  assert.ok(!x.tapped&&!y.tapped);
  const verify=checked(s,y.uid);
  assert.ok(x.tapped&&y.tapped);
  y.tapped=false;
  assert.throws(verify,assert.AssertionError);
 });
 test('カーネルの攻撃・ブロック制限を両方確認 '+p,()=>{
  const s=board(p),x=add(s,q,'battle',N,{incarnation:3});
  offer(s,'g60_Kernel','dmd30-003',[x.uid]);
  const verify=checked(s,x.uid);
  s.extLimits.pop();
  assert.throws(verify,assert.AssertionError);
 });
 test('墓地に置かない選択は山札の順番も維持 '+p,()=>{
  const s=board(p);
  offer(s,'g34_Mill','dmbd17-007',[true,null],{n:3,optional:true});
  const verify=checked(s,null);
  s.players[p].deck.reverse();
  assert.throws(verify,assert.AssertionError);
 });
 test('ジスタジオによる保護とオニカマスによる移動 '+p,()=>{
  for(const protectedField of [true,false]){
   const s=board(p);
   if(protectedField)add(s,q,'battle','dmrp06-009');
   const x=add(s,q,'battle','dm25ex1-029',{incarnation:1});
   offer(s,'s6OniBounce','dmrp01-041',[true,null],{owner:q,uid:x.uid,incarnation:1});
   const verify=checked(s,true);
   const zone=s.players[q][protectedField?'battle':'hand'];
   assert.ok(zone.some(c=>c.uid===x.uid));
   zone.splice(zone.findIndex(c=>c.uid===x.uid),1);
   assert.throws(verify,assert.AssertionError);
  }
 });
 test('CPUは登場制限中の蘇生と山札不足の墓地肥やしを避ける '+p,()=>{
  const s=board(p),own=s.players[p];
  add(s,p,'grave',N);
  own.enteredThisTurn=1;
  own.entryLimitThisTurn=true;
  assert.equal(mode(s,'ater'),1);
  own.deck.length=6;
  assert.equal(mode(s,'ater',[1]),0);
  add(s,q,'battle',N);
  assert.equal(mode(s,'ater'),0);
  assert.equal(e.chooseAI(restore(s)).choice,0);
 });
 test('CPUは場が空なら手札を交換し、選択済みのドローも考慮 '+p,()=>{
  const s=board(p),own=s.players[p];
  own.deck.length=7;
  assert.equal(mode(s,'mirage'),0);
  assert.equal(mode(s,'mirage',[0]),0);
  own.deck.length=4;
  assert.equal(mode(s,'mirage',[0]),2);
  add(s,p,'grave','dm01-094');
  add(s,q,'hand',N);
  assert.equal(mode(s,'mirage',[0]),1);
 });
 test('以前のCPUによる対象なしのシールド化も再生可能 '+p,()=>{
  const s=board(p);
  mode(s,'mirage',[2]);
  const verify=checked(s,2);
  s.players[q].shields.pop();
  assert.throws(verify,assert.AssertionError);
 });
}

for(const p of [0,1]){
 test('清永の選択中は山札、確定後は選んだ順で使用待ち '+p,()=>{
  const s=board(p),own=s.players[p];
  const [a,b,c]=give(s,p,'deck',[N,'dm01-075','dm01-097',N,N]).map(x=>x.uid);
  offer(s,'g21KiyoSelect','dm24rp4-S11',[a,b,c,null],{uids:[a,b,c],selected:[]});
  checked(s,b);
  checked(s,a);
  const verify=checked(s,null);
  assert.deepEqual(own.g21Holding.map(x=>x.uid),[b,a]);
  own.g21Holding.reverse();
  assert.throws(verify,assert.AssertionError);
 });
 test('シノビの公開は手札の候補が尽きた時点で完了 '+p,()=>{
  const s=board(p),[x,y]=give(s,p,'hand',['dm23rp4-055','dm25ex1-061']);
  offer(s,'g34_Custom','dm25ex1-SP3',[x.uid,y.uid,null],{name:'karenReveal'});
  checked(s,x.uid);
  const verify=checked(s,y.uid);
  s.players[p].hand.pop();
  assert.throws(verify,assert.AssertionError);
 });
 test('メラヴォルガルで相手と自分のシールドを順に2枚ずつブレイク '+p,()=>{
  const s=board(p);
  for(const i of [p,1-p])give(s,i,'shields',[N,N,N,N]);
  const choices=s.players[1-p].shields.map(x=>x.uid);
  offer(s,'g38_MelaBreak','dmrp07-006',choices,{defender:1-p,selected:[]});
  for(const i of [1-p,p]){
   const [x,y]=s.players[i].shields;
   checked(s,x.uid);
   const verify=checked(s,y.uid);
   assert.equal(s.players[i].hand.length,2);
   const last=s.players[i].hand.pop();
   assert.throws(verify,assert.AssertionError);
   s.players[i].hand.push(last);
  }
 });
}

for(const p of [0,1])for(const [family,draw,safe] of [['serpent',0,1],['icicle',1,0],['mirage',0,2]]){
 test('CPU combines pending draws, Shako and prevention '+family+' '+p,()=>{
  const s=board(p);
  add(s,1-p,'battle',N);
  s.players[p].deck.length=4;
  assert.equal(mode(s,family,[draw]),safe);
  add(s,p,'battle','dmrp03-s03');
  assert.equal(mode(s,family,[draw]),draw);
  add(s,1-p,'battle','dm25ex1-054');
  assert.equal(mode(s,family,[draw]),safe);
  assert.equal(e.chooseAI(restore(s)).choice,safe);
 });
}
