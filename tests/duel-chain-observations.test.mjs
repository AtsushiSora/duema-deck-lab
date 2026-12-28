import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,act,give,e} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';

function offer(s,op,source,value,extra={}){
 const p=s.active;
 s.decision={type:'extended',player:p,source,task:{op,p,controller:p,source,...extra},
  choices:[{label:'選択',value,score:1}]};
}
function run(s,kind='extended',predicate=()=>true){
 const a=e.getLegalActions(s).find(x=>x.kind===kind&&predicate(x,s.decision.choices?.[x.choice]?.value));
 assert.ok(a,kind);
 const verify=expectation(s,a,e);
 assert.equal(typeof verify,'function',s.decision.task?.op??kind);
 e.step(s,a);
 assert.notEqual(verify(),false);
 return verify;
}
function reject(check){assert.throws(check,assert.AssertionError);}
const creature='dm01-108',doom='dm22ex1-007';
for(const p of [0,1]){
 test('grave evolution tracks physical duplicates, reset and the final stack, seat '+p,()=>{
  const s=setup();s.active=p;
  const [a,b,c]=give(s,p,'grave',[creature,creature,creature]);
  give(s,p,'hand',[doom]);
  act(s,'play',x=>x.cardId===doom);
  run(s,'evolve',x=>x.baseUid===a.uid);
  run(s,'extended',(_,v)=>v===b.uid);
  run(s,'extended',(_,v)=>v==='reset');
  run(s,'extended',(_,v)=>v===a.uid);
  run(s,'extended',(_,v)=>v===c.uid);
  const check=run(s,'extended',(_,v)=>v===false);
  const host=s.players[p].battle[0];
  assert.deepEqual(host.under.map(x=>x.uid),[a.uid,c.uid]);
  host.under[1]=b;
  reject(check);
 });
 test('Caddy destruction must put the selected copy in mana, seat '+p,()=>{
  const s=setup();s.active=p;
  const [x,y]=give(s,1-p,'battle',['dm22rp1-049','dm22rp1-049']);
  offer(s,'g18_Musashi','dm23ex1-013',x.uid);
  const check=run(s);
  const other=s.players[1-p];
  assert.ok(other.mana.some(z=>z.uid===x.uid));
  other.mana[other.mana.findIndex(z=>z.uid===x.uid)]=y;
  reject(check);
 });
 test('Bella must move only the viewed card to the bottom of the chosen library, seat '+p,()=>{
  const s=setup();s.active=p;
  const deck=give(s,1-p,'deck',[creature,creature,creature]);
  const first=deck[0].uid;
  offer(s,'g44_Bella','dm28-084',1-p);
  run(s);
  const check=run(s,'extended',(_,v)=>v===true);
  assert.equal(deck.at(-1).uid,first);
  deck.reverse();reject(check);
 });
 test('declining Natural Go cannot create a draw or deploy a card, seat '+p,()=>{
  const s=setup();s.active=p;
  offer(s,'g16NaturalGo','dmrp06-s09',null);
  const check=run(s);
  s.players[p].hand.push(s.players[p].deck.shift());
  reject(check);
 });
 test('Razel offers the two selected modes to the opponent and locks only that opponent, seat '+p,()=>{
  const s=setup();s.active=p;
  offer(s,'g43_Razel','dm23rp1-S5',1,{selected:[]});
  run(s);
  const choice=run(s,'extended',(_,v)=>v===2);
  assert.equal(s.decision.player,1-p);
  s.decision.player=p;reject(choice);s.decision.player=1-p;
  const check=run(s,'extended',(_,v)=>v===2);
  s.g43UntapLimits.at(-1).p=p;
  reject(check);
 });
 test('extreme final revolution prevents removal by the other player, seat '+p,()=>{
  const s=setup();s.active=p;
  const [x]=give(s,1-p,'battle',['dm26rp2-DM001']);
  x.incarnation=1;s.g26Extreme=[false,false];s.g26Extreme[1-p]=true;
  offer(s,'s6OniBounce','dmrp01-041',true,{uid:x.uid,owner:1-p,incarnation:1});
  const check=run(s);
  s.players[1-p].battle[0].incarnation++;
  reject(check);
 });
 test('Hustle Castle replaces a non-summon and the same card must reach mana, seat '+p,()=>{
  const s=setup();s.active=p;
  const [castle]=give(s,1-p,'shields',['dm26rp1-047']);castle.faceUp=true;
  const [x]=give(s,p,'hand',['dmrp05-049']);
  offer(s,'g23_BalPut',x.cardId,true,{uid:x.uid,origin:'hand',serial:x.zoneSerial??0,kind:'bal'});
  const check=run(s);
  const own=s.players[p];
  own.battle.push(...own.mana.splice(own.mana.findIndex(y=>y.uid===x.uid),1));
  reject(check);
 });
}


test('two power reductions are checked before and after the forced post-attack destruction',()=>{
 const s=setup();s.active=1;s.phase='attack';
 const [top,base]=give(s,1,'battle',['dmrp18-km2','dm01-100']);
 s.players[1].battle.pop();top.under=[base];top.incarnation=1;
 s.attackLifecycle={uid:top.uid,player:1,incarnation:1,g40Reckless:{ids:[{uid:top.uid,incarnation:1}]}};
 const reduce=()=>{
  offer(s,'g24_Minus','dm23sp1-008',top.uid,{amount:4000,p:0});
  s.decision.player=0;
  return expectation(s,{kind:'extended',choice:0,player:0},e);
 };
 const partial=reduce();
 top.powerModifiers=[{amount:-4000,expires:'end',who:1}];
 partial();
 top.powerModifiers[0].amount=-3000;reject(partial);top.powerModifiers[0].amount=-4000;
 const finish=reduce();
 top.powerModifiers.push({amount:-4000,expires:'end',who:1});
 s.attackLifecycle=null;s.players[1].battle=[base];s.players[1].grave.push(top);
 top.under=[];s.log.push({type:'reconstruct',cardId:top.cardId});
 reject(finish);
 s.players[1].grave.push(s.players[1].battle.pop());
 finish();
});
test('EX Life at zero power loses the linked shield and the creature, not another shield',()=>{
 const s=setup();s.active=0;
 give(s,0,'grave',Array(10).fill(creature));
 const [card]=give(s,1,'battle',['dmrp17-s07']);
 const [shield,other]=s.players[1].shields;
 card.exLifeShieldUid=shield.uid;
 offer(s,'g34_Choose','dm26rp4-S011',1,{modeSelections:[1],modes:[{},{
  defs:[{op:'CountPower561',zone:'grave',amount:-1000,defs:[{op:'GroupPower',owner:'opponent',g561Scale:true}]}]
 }]});
 const check=expectation(s,{kind:'extended',player:0,choice:0},e);
 s.players[1].grave.push(s.players[1].battle.pop(),s.players[1].shields.splice(1,1)[0]);
 reject(check);
 s.players[1].grave.pop();s.players[1].grave.push(s.players[1].shields.shift());s.players[1].shields.push(other);
 reject(check);
 s.players[1].grave.reverse();check();
});
test('a pending replacement decision must reference the card that tried to enter',()=>{
 const s=setup();s.active=0;
 give(s,1,'battle',['dmrp17-025','dmrp17-025']);
 const [x,y]=give(s,0,'mana',[creature,creature]);
 offer(s,'g28_ManaDeploy','dm26rp1-S009',x.uid);
 const check=run(s);
 s.decision.task.entryUid=y.uid;
 reject(check);
});
test('a stop at zero cards must not deploy the remaining blockers after EX Life',()=>{
 const s=setup();s.active=0;
 const [top]=give(s,0,'deck',[creature]);
 const [first,second]=give(s,0,'hand',['dm23bd5-002','dm16-007']);
 offer(s,'g34_Select','dm24ex4-012',{uid:second.uid,origin:'hand',p:0},{selected:[first.uid],n:'all',deploy:true,origin:'hand'});
 const check=expectation(s,{kind:'extended',player:0,choice:0},e);
 // Continuing the selection must not deploy anything yet.
 const pending=s.decision.task;
 reject(check);
 pending.selected=[first.uid,second.uid];
 check();
 pending.selected.reverse();reject(check);
 pending.selected.reverse();
 s.decision=null;
 first.exLifeShieldUid=top.uid;s.players[0].shields.push(s.players[0].deck.shift());
 s.players[0].battle.push(s.players[0].hand.shift());s.winner=1;s.log.push({type:'exLifeAdd'},{type:'finish'});
 assert.notEqual(check(),false);
 s.players[0].battle.push(s.players[0].hand.shift());reject(check);
});
