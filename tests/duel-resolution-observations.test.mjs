import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';
import {resolutionExpectation} from '../tools/duel-resolution-observations.mjs';

function begin(player){
 const s=setup();s.turn=5;s.active=player;
 for(const i of [0,1])give(s,i,'deck',Array(12).fill('dm01-108'));
 return s;
}
function offer(s,op,source,value,extra={}){
 const p=s.active;
 s.decision={type:'extended',player:p,task:{op,p,source,controller:p,...extra},choices:[{label:'選択',value,score:1}]};
}
function step(s,value){
 const a=e.getLegalActions(s).find(x=>x.kind==='extended'&&s.decision.choices[x.choice].value===value);
 assert.ok(a);
 const check=expectation(s,a,e);assert.equal(typeof check,'function');
 e.step(s,a);assert.notEqual(check(),false);
 return check;
}
for(const p of [0,1]){
 test('same printed card, different instance in discard and draw / seat '+p,()=>{
  const s=begin(p),[x,y]=give(s,p,'hand',['dm01-108','dm01-108']);
  offer(s,'g24_Loot','dmrp11-s07',y.uid);
  const check=step(s,y.uid);
  assert.equal(s.players[p].hand.length,3);
  s.players[p].grave=[x];
  assert.throws(check,assert.AssertionError);
 });
 test('Shutter carries the first selection then taps both / seat '+p,()=>{
  const s=begin(p),[x,y,z]=give(s,1-p,'battle',Array(3).fill('dm01-100'));
  offer(s,'g21Shutter','dmex06-024',x.uid,{selected:[]});
  const partial=step(s,x.uid);
  s.decision.task.selected[0]=z.uid;
  assert.throws(partial,assert.AssertionError);
  s.decision.task.selected[0]=x.uid;
  const check=step(s,y.uid);
  assert.ok(!z.tapped);
  x.tapped=false;assert.throws(check,assert.AssertionError);
 });
 test('power loss is tied to the target and expires at end of turn / seat '+p,()=>{
  const s=begin(p),[x]=give(s,1-p,'battle',['dm26rp1-S002']);
  offer(s,'g23_Minus','dm22rp2-S5',x.uid);
  const check=step(s,x.uid);
  x.powerModifiers.at(-1).amount=-1000;
  assert.throws(check,assert.AssertionError);
 });
 test('declined summon must leave the mana card in place / seat '+p,()=>{
  const s=begin(p),[x]=give(s,p,'mana',['dm01-100']);
  offer(s,'g1_SkyDeploy','dmex06-011',null);
  const check=step(s,null);
  s.players[p].mana=[];s.players[p].battle.push(x);
  assert.throws(check,assert.AssertionError);
 });
 test('four mana choices must include the last one / seat '+p,()=>{
  const s=begin(p),cards=give(s,p,'mana',Array(5).fill('dm01-108'));
  for(const x of cards)x.tapped=true;
  offer(s,'g49_Kent','dm25ex2-084',cards[0].uid,{selected:[]});
  let check;
  for(const x of cards.slice(0,4))check=step(s,x.uid);
  assert.ok(cards[4].tapped);
  cards[3].tapped=true;assert.throws(check,assert.AssertionError);
 });
}
test('Watch returns one creature while EX Life shields the other',()=>{
 const s=begin(0),[x,y]=give(s,1,'battle',['dmrp17-s07','dm01-100']);
 const shields=s.players[1].shields,linked=shields[2],other=shields[1];
 x.exLifeShieldUid=linked.uid;
 offer(s,'g1_WatchBounce','dmex06-011',y.uid,{selected:[x.uid]});
 const check=step(s,y.uid);
 assert.ok(s.players[1].hand.some(c=>c.uid===y.uid));
 assert.ok(s.players[1].grave.some(c=>c.uid===linked.uid));
 s.players[1].grave=[other];
 assert.throws(check,assert.AssertionError);
});
test('G-NEO sacrifice accounts for all cards underneath',()=>{
 const s=begin(0),[x,...under]=give(s,0,'battle',['dm25rp4-S07','dm01-100','dm01-108']);
 s.players[0].battle=[x];x.under=under;
 offer(s,'g24_EnemySacrifice','dmrp11-s07',x.uid);
 const check=step(s,x.uid);
 assert.equal(s.players[0].battle[0].uid,x.uid);
 assert.deepEqual(s.players[0].grave.map(y=>y.uid).sort(),under.map(y=>y.uid).sort());
 s.players[0].grave.pop();
 assert.throws(check,assert.AssertionError);
});
test('unknown choices and unrecognized confirmations stay unverified',()=>{
 const s=begin(0),a={kind:'extended',choice:0,player:0};
 offer(s,'unknown','dm01-101',null);
 assert.equal(expectation(s,a,e),undefined);
 offer(s,'g35_Custom','dm01-101',null,{name:'unrecognized'});
 assert.equal(resolutionExpectation(s,a,e),undefined);
 offer(s,'g1_WatchBounce','dmex06-011',null,{selected:['missing']});
 assert.equal(resolutionExpectation(s,a,e),undefined);
});

test('a repeated G-Strike consumes exactly one declaration per choice',()=>{
 const s=begin(0),source='dm24ex1-051',[x]=give(s,0,'hand',[source]);
 const queue=s.triggers={gsUndeclared:[x.uid,x.uid],gsDeclared:[]};
 offer(s,'gsDeclare',source,true,{uid:x.uid});
 const a=e.getLegalActions(s).find(a=>a.kind==='extended');
 const check=expectation(s,a,e);
 s.log.push({type:'gStrike',cardId:source,player:0});
 assert.throws(check,assert.AssertionError);
 queue.gsUndeclared.shift();queue.gsDeclared.push(x.uid);
 check();
 queue.gsUndeclared.shift();
 assert.throws(check,assert.AssertionError);
});
test('Party returns only the chosen graveyard to the bottom of its deck',()=>{
 const s=begin(0),own=give(s,0,'grave',['dm01-108']),cards=give(s,1,'grave',['dm01-100','dm01-108']);
 const bottom=cards.map(x=>x.uid).sort();
 offer(s,'g47_Party','dmrp22-044',1);
 const check=step(s,1);
 assert.deepEqual(s.players[1].deck.slice(-2).map(x=>x.uid).sort(),bottom);
 assert.equal(s.players[0].grave.length,1);
 s.players[1].deck.push(own[0]);
 assert.throws(check,assert.AssertionError);
});
test('Dark King Zero pays three plus three before milling four and choosing a revival',()=>{
 const s=begin(0),ids=['dm01-090','dm01-054','dm01-055'];
 give(s,0,'mana',[]);
 const hand=[...give(s,0,'hand',[...ids,'dmex15-b016'])],battle=[...give(s,0,'battle',ids)];
 const a=e.getLegalActions(s).find(x=>x.kind==='play'&&x.role==='zero');
 assert.ok(a);
 const start=expectation(s,a,e);e.step(s,a);start();
 assert.equal(s.players[0].grave.length,0);
 const cards=[...hand.slice(0,3),...battle];
 let check;
 for(const x of cards)check=step(s,x.uid);
 assert.equal(s.players[0].grave.length,10);
 assert.equal(s.decision.task.op,'g34_Select');
 s.players[0].grave.pop();
 assert.throws(check,assert.AssertionError);
});
for(const p of [0,1])test('Big Bang spends one draw per choice and never revives a skipped card / seat '+p,()=>{
 const s=begin(p),source='dmrp20-s10';
 give(s,p,'battle',[source]);give(s,p,'deck',[]);
 const [revive,skip]=give(s,p,'grave',['dm01-108','dm01-108']);
 s.extTasks=[{op:'g10_Draws',p,source,n:2}];
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));
 const first=step(s,revive.uid);
 s.decision.task.n=2;
 assert.throws(first,assert.AssertionError);
 s.decision.task.n=1;
 const last=step(s,null);
 const own=s.players[p];
 assert.ok(own.grave.some(x=>x.uid===skip.uid));
 own.battle.push(own.grave.pop());
 assert.throws(last,assert.AssertionError);
});

for(const p of [0,1]){
 test('two simultaneous taps are committed together / seat '+p,()=>{
  const s=begin(p);
  const [one,two]=give(s,p,'battle',['dm01-108','dm01-108']);
  offer(s,'g7EnemyTap','dm01-101',one.uid,{selected:[]});
  const staged=step(s,one.uid);
  assert.equal(one.tapped,false);
  one.tapped=true;assert.throws(staged,assert.AssertionError);one.tapped=false;
  const committed=step(s,two.uid);
  assert.ok(one.tapped&&two.tapped);
  one.tapped=false;assert.throws(committed,assert.AssertionError);
 });
 test('declaring a non-spell S-back does not deploy it before trigger order / seat '+p,()=>{
  const s=begin(p);
  const [card,payment]=give(s,p,'hand',['dm26ex2-065','dm26ex2-034']);
  const value={uid:card.uid,cost:payment.uid};
  offer(s,'g13_SB',payment.cardId,value,{window:true,entering:[payment.uid],costs:[payment.uid],declared:[]});
  const check=expectation(s,e.getLegalActions(s)[0],e);
  assert.equal(typeof check,'function');
  s.players[p].grave.push(s.players[p].hand.pop());
  s.triggers={player:p,sbDeclared:[card.uid],declared:[card.uid],sbSerials:{[card.uid]:0}};
  check();
  s.triggers.sbSerials[card.uid]++;assert.throws(check,assert.AssertionError);
 });
 test('Dragon Sign cannot silently skip deployment / seat '+p,()=>{
  const s=begin(p),[dragon]=give(s,p,'hand',['dmex12-s04']);
  offer(s,'g2_Sign','dmr13-016',dragon.uid);
  const check=expectation(s,e.getLegalActions(s)[0],e);
  s.players[p].mana.push(s.players[p].hand.pop());
  assert.throws(check,assert.AssertionError);
  s.log.push({type:'leave',player:p,cardId:dragon.cardId});
  assert.throws(check,assert.AssertionError);
  s.players[p].enteredThisTurn=1;
  check();
 });
}

for(const p of [0,1]){
 test('Zaze draws exactly the top card and Everlast can decline shielding / seat '+p,()=>{
  const s=begin(p),own=s.players[p],top=own.deck[0];
  offer(s,'g26_Zaze','dm24rp3-S02','draw');
  const drew=step(s,'draw');
  assert.ok(own.hand.includes(top));
  offer(s,'g26_TopShield','dm26rp2-S002',null);
  const kept=step(s,null);
  own.shields.push(own.deck.shift());assert.throws(kept,assert.AssertionError);
  own.hand.pop();assert.throws(drew,assert.AssertionError);
 });
}

for(const p of [0,1])test('7777777 orders only the Star top with the revealed cards / seat '+p,()=>{
 const s=begin(p),q=1-p;
 const [top]=give(s,q,'battle',['dmrp19-km1']);
 const base={...top,uid:top.uid+'-base',cardId:'dmsd20-016'};
 top.under=[base];
 const ids=give(s,q,'deck',['dmrp19-km1','dm01-108','dm01-108','dm01-108']).slice(0,3).map(x=>x.uid);
 offer(s,'g35_Custom','dmrp06-s01',ids[0],{name:'seven',ids});
 const check=step(s,ids[0]);
 assert.ok(s.players[q].battle.some(x=>x.uid===base.uid));
 assert.deepEqual(s.decision.task.ids,[...ids,top.uid]);
 s.decision.task.ids.push(base.uid);assert.throws(check,assert.AssertionError);
});

test('Double Raid must deploy the chosen creature before advancing to the other selection',()=>{
 for(const result of ['valid','missing','wrong-target']){
  const s=setup(),[one,two]=give(s,0,'deck',['dm01-108','dm01-108']);
  const remaining=[one,two].map(x=>({uid:x.uid,face:0}));
  s.decision={task:{op:'g34_DoubleRaidUse',p:0,remaining},choices:[{value:remaining[0]}]};
  const check=resolutionExpectation(s,{kind:'extended',player:0,choice:0},e);
  if(result!=='missing')s.players[0].battle.push(s.players[0].deck.shift());
  s.decision={task:{op:'g34_Put',origin:'deck',target:result==='wrong-target'?'other':two.uid}};
  if(result==='valid')check();else assert.throws(check);
 }
});

test('declining Viride keeps the hand and battlefield intact',()=>{
 const s=setup();
 give(s,0,'hand',['dm01-108']);
 s.decision={task:{op:'g26_Deploy',p:0,uid:'source'},choices:[{value:null}]};
 const check=resolutionExpectation(s,{kind:'extended',player:0,choice:0},e);
 s.decision=null;
 check();
 s.players[0].battle.push(s.players[0].hand.pop());
 assert.throws(check,assert.AssertionError);
});

test('Galaxy exchange verifies the chosen shield orientation',()=>{
 const s=setup(),[target]=give(s,0,'hand',['dm01-108']);
 s.decision={task:{op:'g35_Custom',name:'galaxyFace',p:0,target:target.uid},choices:[{value:false}]};
 const check=resolutionExpectation(s,{kind:'extended',player:0,choice:0},e);
 s.decision=null;
 s.players[0].hand.shift();s.players[0].shields.push(target);
 target.faceUp=false;check();
 target.faceUp=true;assert.throws(check,assert.AssertionError);
});

test('Judgement waits for the last assignment and accounts for both the linked shield and actual pile',()=>{
 const s=begin(0),[x,y]=give(s,1,'battle',['dmrp17-s07','dm01-100']);
 const [a,b,linked]=s.players[1].shields;
 x.exLifeShieldUid=linked.uid;
 const refs=[x,y].map(z=>({uid:z.uid,p:1,incarnation:z.incarnation||0}));
 offer(s,'g34_JudgeAssign2265','dmrp04s-002',a.uid,{refs,assigned:[],selected:[x.uid,y.uid]});
 step(s,a.uid);
 const check=step(s,b.uid);
 assert.ok(s.players[1].grave.some(z=>z.uid===linked.uid));
 assert.ok(b.shieldStack.some(z=>z.uid===y.uid&&z.faceUp));
 b.shieldStack[0].faceUp=false;
 assert.throws(check,assert.AssertionError);
});
