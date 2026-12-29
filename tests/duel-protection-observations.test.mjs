import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';
function decide(s,p,task,values){
 s.active=p;s.phase='main';
 s.decision={type:'extended',player:p,title:'対象',task:{p,controller:p,source:'dm24bd4-007',...task},
  choices:values.map((value,i)=>({value,label:String(i),score:50-i*10}))};
 return e.getLegalActions(s);
}
for(const p of [0,1]){
 const q=1-p;
 for(const card of ['dm23ex2-005','dm23rp4-S02','dm25rp2-013'])test('choose another bounce target, verify protection by instance '+card+' p'+p,()=>{
  const s=setup(),[x,y]=give(s,q,'battle',[card,'dm01-100']);
  if(card==='dm25rp2-013')x.g26Stay=q;
  const actions=decide(s,p,{op:'s6Bounce'},[x.uid,y.uid]);
  assert.equal(e.chooseAI(s).choice,1);
  const verify=expectation(s,actions[0],e);
  e.step(s,actions[0]);
  verify();
  const target=s.players[q].battle.find(z=>z.uid===x.uid);
  target.incarnation=(target.incarnation||0)+1;
  assert.throws(verify);
 });
 test('optional Oni bounce skips a protected target only while protected p'+p,()=>{
  const s=setup(),[x]=give(s,q,'battle',['dm01-100']);
  decide(s,p,{op:'s6OniBounce',source:'dmrp01-041',uid:x.uid,owner:q,incarnation:x.incarnation||0},[true,null]);
  s.g26Extreme=[false,false];s.g26Extreme[q]=true;
  assert.equal(e.chooseAI(s).choice,1);
  s.g26Extreme[q]=false;
  assert.equal(e.chooseAI(s).choice,0);
 });
 test('a mandatory bounce with no alternative remains legal p'+p,()=>{
  const s=setup(),[x,y]=give(s,q,'battle',['dm23ex2-005','dm23rp4-S02']);
  const actions=decide(s,p,{op:'s6Bounce'},[x.uid,y.uid]);
  assert.ok(actions.some(a=>a.id===e.chooseAI(s).id));
 });
 test('Charon passes the exact cards to the chosen player p'+p,()=>{
  const s=setup();
  give(s,q,'hand',['dm01-100','dm01-100']);
  const [a]=decide(s,p,{op:'s6Charon',source:'dmrp07-001'},[q]);
  const check=expectation(s,a,e);
  e.step(s,a);
  check();
  s.decision.task.uids.reverse();
  assert.throws(check);
 });
 test('bottom ordering checks the automatically placed last card too p'+p,()=>{
  const s=setup(),[x,y]=give(s,p,'deck',['dm01-100','dm01-100','dm01-101']);
  const [a]=decide(s,p,{op:'g50_OrderBottom',ids:[x.uid,y.uid],source:'dmrp02-025'},[x.uid,y.uid]);
  const check=expectation(s,a,e);
  e.step(s,a);
  check();
  s.players[p].deck.reverse();
  assert.throws(check);
 });
 test('redirected non-summon cannot be counted when the wrong copy moved p'+p,()=>{
  const s=setup(),[x,y]=give(s,p,'hand',['dm01-100','dm01-100']);
  give(s,q,'battle',['dmrp18-083']);
  const check=expectation(s,{kind:'deploy',player:p,uid:x.uid},e);
  s.log.push({type:'entryReplace',player:p,cardId:x.cardId,text:'赤い稲妻 テスタ・ロッサでバトルゾーンのかわりに墓地へ'});
  s.players[p].hand=[x];s.players[p].grave=[y];
  assert.throws(check);
  s.players[p].hand=[y];s.players[p].grave=[x];
  check();
 });
}
for(const p of [0,1]){
 test('unpaid exchange: both departures and the incoming identity matter p'+p,()=>{
  const s=setup(),[x]=give(s,p,'battle',['dm25rp2-024']),[y,z]=give(s,p,'hand',['dm23rp4-014','dm23rp4-014']);
  give(s,1-p,'battle',['dm22rp2-016']);
  s.attack={attacker:x.uid,target:'player',stage:'effects'};
  const [a]=decide(s,p,{op:'revResolve',attacker:x.uid,source:y.cardId,uid:y.uid},[x.uid]);
  const check=expectation(s,a,e);
  s.log.push(...[x,y].map(card=>({player:p,cardId:card.cardId,type:'leave'})));
  s.attack=null;s.players[p].battle=[];s.players[p].grave=[y];s.players[p].hand=[x,z];
  assert.notEqual(check(),false);
  s.players[p].grave=[z];s.players[p].hand=[x,y];
  assert.throws(check);
 });
 test('Ω sent to shields must instead reach the correct hand p'+p,()=>{
  const s=setup(),[x]=give(s,1-p,'battle',['dm26rp2-S001']);
  const [a]=decide(s,p,{op:'shieldCreature',source:'dm25rp1-S07'},[x.uid]);
  const check=expectation(s,a,e);
  e.step(s,a);
  assert.notEqual(check(),false);
  s.players[1-p].hand=[];
  assert.throws(check);
 });
 test('Star evolution power reduction leaves the noncreature Tamaseed on the field p'+p,()=>{
  const s=setup(),[x,y]=give(s,1-p,'battle',['promoy20-cp12','dmsd20-016']);
  s.players[1-p].battle=[x];x.under=[y];
  assert.equal(e.card(y).type,'seed');
  const [a]=decide(s,p,{op:'g24_Minus',amount:10000,source:'dmrp06-s06'},[x.uid]);
  const check=expectation(s,a,e);
  e.step(s,a);
  assert.notEqual(check(),false);
  s.players[1-p].battle=[];
  assert.throws(check);
 });
}
