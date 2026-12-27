import test from 'node:test';
import assert from 'node:assert/strict';
import {cast,e,give,setup} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {expectation} from '../tools/duel-observations.mjs';
import {choiceExpectation} from '../tools/duel-choice-observations.mjs';

function pick(s,op,accept=()=>true){
 const d=s.decision;
 assert.equal(d?.task?.op,op);
 const action=e.getLegalActions(s).find(a=>a.kind==='extended'&&accept(d.choices[a.choice].value));
 assert.ok(action);
 const verify=expectation(s,action,e);
 assert.equal(typeof verify,'function');
 e.step(s,action);
 assert.notEqual(verify(),false);
 return verify;
}

for(const p of [0,1]){
 test('Deddam tracks three identical copies through save and allocation, seat '+p,()=>{
  let s=setup();
  s.active=p;
  const [mana,grave,hand]=give(s,p,'deck',Array(6).fill('dm01-108'));
  cast(s,'dmbd10-010');
  const first=pick(s,'g2_ChooseHand',v=>v===hand.uid);
  s.decision.task.hand=grave.uid;
  assert.throws(first,assert.AssertionError);
  s.decision.task.hand=hand.uid;
  s=decodeBattleData(encodeBattleData(s));
  const finish=pick(s,'g2_ChooseMana',v=>v===mana.uid);
  const own=s.players[p];
  assert.equal(own.hand[0].uid,hand.uid);
  assert.equal(own.grave[0].uid,grave.uid);
  assert.ok(own.mana.some(x=>x.uid===mana.uid));
  [own.hand[0],own.grave[0]]=[own.grave[0],own.hand[0]];
  assert.throws(finish,assert.AssertionError);
 });
 test('Mugen Gate distinguishes offer, four material choices and completed summon, seat '+p,()=>{
  const s=setup(),tool='dmrp07-076';
  s.active=p;
  give(s,p,'battle',[tool]);
  give(s,p,'grave',Array(3).fill('dmex08-293'));
  const [host]=give(s,p,'hand',['dmrp04m-m02']);
  give(s,1-p,'battle',['dm01-108']);
  cast(s,tool);
  const skip=decodeBattleData(encodeBattleData(s));
  const declined=pick(skip,'g4_Declare',v=>!v);
  skip.players[p].hand.pop();
  assert.throws(declined,assert.AssertionError);
  pick(s,'g4_Declare',v=>v===true);
  const chosen=[];
  let finish;
  for(let n=0;n<4;n++){
   chosen.push(s.decision.choices[0].value);
   finish=pick(s,'g4_Gate');
  }
  assert.equal(chosen.filter(x=>x.origin==='grave').length,2);
  const creature=s.players[p].battle.find(x=>x.uid===host.uid);
  assert.deepEqual(creature.under.map(x=>x.uid).sort(),chosen.map(x=>x.uid).sort());
  creature.under.pop();
  assert.throws(finish,assert.AssertionError);
 });
}

function chooseTask(s,task,value){
 s.decision={type:'extended',player:task.p,task,choices:[{label:'選択',value,score:1}]};
 return pick(s,task.op);
}

test('optional draw checks the actual top card and rejects a substituted copy',()=>{
 const s=setup();
 const [top,other]=give(s,0,'deck',Array(5).fill('dm01-108'));
 const verify=chooseTask(s,{op:'optionalDrawOne',source:'dm26rp1-S004',p:0},true);
 assert.equal(s.players[0].hand[0],top);
 s.players[0].hand[0]=other;
 assert.throws(verify,assert.AssertionError);
});

test('Tensai locks both actions only for the selected cost',()=>{
 const s=setup();
 const [one,two]=give(s,1,'battle',['dm01-100','dm01-100','dm01-108']);
 const verify=chooseTask(s,{op:'tensaiCost',source:'dm25ex1-057',p:0,discardId:'dm26ex4-014'},1);
 for(const x of [one,two]){
  assert.deepEqual(s.extLimits.filter(l=>l.uid===x.uid).map(l=>l.kind).sort(),['attack','block']);
 }
 s.extLimits.pop();
 assert.throws(verify,assert.AssertionError);
});

test('an unknown operation or missing individual target does not earn credit',()=>{
 const s=setup();
 for(const op of ['notImplemented','g25_Milled']){
  s.decision={type:'extended',task:{op,p:0},choices:[{value:'missing'}]};
  assert.equal(choiceExpectation(s,{kind:'extended',choice:0,player:0},e),undefined);
 }
});

for(const locked of [false,true]){
 test('Gospel recovery respects the opposing grave lock, locked='+locked,()=>{
  const s=setup();
  const [spell,other]=give(s,0,'grave',['dm29-017','dm29-017']);
  if(locked)give(s,1,'battle',['dmrp22-042']);
  cast(s,'dm23ex3-S09');
  pick(s,'g5Recover',v=>v===spell.uid);
  const verify=pick(s,'g5Recover',v=>v===null);
  const {hand,grave}=s.players[0];
  assert.ok(grave.some(x=>x.uid===other.uid));
  assert.equal(hand.some(x=>x.uid===spell.uid),!locked);
  const [from,to]=locked?[grave,hand]:[hand,grave];
  to.push(...from.splice(from.findIndex(x=>x.uid===spell.uid),1));
  assert.throws(verify,assert.AssertionError);
 });
}

test('a tap cannot be excused by an unrelated star evolution leaving',()=>{
 const s=setup();
 const [target,host]=give(s,0,'battle',['dmrp01-024','dmrp18-km2']);
 s.decision={type:'extended',player:1,task:{op:'g34_Target',p:1,source:'dm04-037',tap:true},
  choices:[{value:{p:0,uid:target.uid}}]};
 const verify=expectation(s,{kind:'extended',choice:0,player:1},e);
 assert.throws(verify,assert.AssertionError);
 s.players[0].grave.push(s.players[0].battle.pop());
 s.log.push({type:'reconstruct',cardId:host.cardId});
 assert.throws(verify,assert.AssertionError);
 target.gospelSpeed=s.turn;
 assert.notEqual(verify(),false);
});

test('an unselected gate material of the same name cannot replace the chosen one',()=>{
 const s=setup();
 const [host]=give(s,0,'hand',['dmrp04m-m02']);
 const grave=give(s,0,'grave',Array(3).fill('dmex08-293'));
 const battle=give(s,0,'battle',Array(2).fill('dmrp07-076'));
 const row=(x,origin)=>({uid:x.uid,cardId:x.cardId,origin,serial:0});
 const task={op:'g4_Gate',p:0,source:host.cardId,uid:host.uid,n:4,origin:'hand',
  selected:[row(battle[0],'battle'),row(grave[0],'grave'),row(grave[1],'grave')]};
 const decision=value=>({type:'extended',task,player:0,choices:[{value}]});
 const action={kind:'extended',choice:0,player:0};
 s.decision=decision(row(grave[2],'grave'));
 assert.throws(()=>choiceExpectation(s,action,e),assert.AssertionError);
 s.decision=decision(row(battle[1],'battle'));
 const verify=choiceExpectation(s,action,e);
 const own=s.players[0];
 host.under=[...battle,grave[0],grave[2]];
 own.battle=[host];own.grave=[grave[1]];own.hand=[];
 assert.throws(verify,assert.AssertionError);
});
test('a pending reveal reserves two copies before the next draw',()=>{
 const s=setup(),own=s.players[0];
 const [one,two,draw]=give(s,0,'deck',Array(5).fill('dm01-108'));
 own.g34Protected=[one.uid,two.uid];
 const verify=chooseTask(s,{op:'optionalDrawOne',source:'dm26rp1-S004',p:0},true);
 assert.equal(own.hand[0].uid,draw.uid);
 assert.deepEqual(own.deck.slice(0,2).map(x=>x.uid),[one.uid,two.uid]);
 [own.hand[0],own.deck[0]]=[own.deck[0],own.hand[0]];
 assert.throws(verify,assert.AssertionError);
});
