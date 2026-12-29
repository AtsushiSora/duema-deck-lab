import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,e,give,act,attack} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
const restore=s=>decodeBattleData(encodeBattleData(s));
for(const p of [0,1]){
 for(const faceUp of [true,false])test('QA48488 Hustle Castle and a Neo deployment from mana '+[p,faceUp],()=>{
  const s=setup();s.active=p;s.turn=6;
  const [x,other]=give(s,p,'mana',['dm25rp2-DM1','dm25rp2-DM1']);
  give(s,1-p,'shields',['dm26rp1-047'])[0].faceUp=faceUp;
  s.decision={type:'deployEvolution',player:p,uid:x.uid,origin:'mana',source:x.cardId};
  const a=e.getLegalActions(s).find(a=>a.kind==='deployEvolve'&&!a.baseUid);
  const check=expectation(s,a,e);
  assert.throws(check,assert.AssertionError);
  e.step(s,a);
  assert.equal(s.players[p].battle.length,faceUp?0:1);
  assert.ok(s.players[p][faceUp?'mana':'battle'].some(c=>c.uid===x.uid));
  assert.ok(s.players[p].mana.includes(other));
  check();
  s.players[p][faceUp?'mana':'battle']=s.players[p][faceUp?'mana':'battle'].filter(c=>c.uid!==x.uid);
  assert.throws(check,assert.AssertionError);
 });
 for(const use of [true,false])test('QA46568 EX Life departure still offers a spell after zero power '+[p,use],()=>{
  const s=setup();s.turn=5;s.active=1-p;
  const [x]=give(s,p,'battle',['dmex16-072']);
  const [spell]=give(s,p,'hand',['dm01-086']);
  const [target]=give(s,1-p,'battle',['dm01-108']);
  x.exLifeShieldUid=s.players[p].shields[0].uid;
  const shield=x.exLifeShieldUid;
  x.powerModifiers=[{amount:-14000,expires:'end',who:1-p}];
  act(s,'toAttack');
  const saved=restore(s);
  assert.deepEqual(saved.players[p].grave.map(c=>c.uid),[shield,x.uid]);
  assert.equal(saved.decision.task.source,x.cardId);
  assert.equal(saved.decision.player,p);
  act(saved,'extended',a=>!!a.cardId===use);
  if(use&&saved.decision)act(saved,'effect');
  assert.equal(saved.players[1-p].hand.some(c=>c.uid===target.uid),use);
  assert.ok(saved.players[p][use?'grave':'hand'].some(c=>c.uid===spell.uid));
 });
 test('112.3a two triggers declare before either entry resolves '+p,()=>{
  let s=setup();s.active=1-p;s.turn=5;
  give(s,1-p,'battle',['dmx22b-010']);
  const cards=give(s,p,'shields',['dm24bd5-006','dm24bd5-006']).map(c=>c.uid);
  give(s,p,'deck',Array(6).fill('dm01-108'));
  attack(s);act(s,'noBlock');
  if(s.decision?.type==='breakChoice')act(s,'breakShields');
  act(s,'useTrigger');s=restore(s);
  assert.equal(s.players[p].battle.length,0);
  assert.equal(s.players[p].deck.length,6);
  act(s,'useTrigger');
  assert.equal(s.players[p].deck.length,6);
  for(let n=0;s.decision&&n<30;n++){
   const before=s.players[p].deck.length;
   s=restore(s);e.step(s,e.chooseAI(s));
   if(s.players[p].deck.length<before)assert.deepEqual(s.players[p].battle.map(c=>c.uid).sort(),cards.sort());
  }
  assert.equal(s.decision,null);assert.equal(s.players[p].deck.length,2);
 });
}

import {choiceExpectation} from '../tools/duel-choice-observations.mjs';
for(const origin of ['hand','mana'])for(const good of [true,false]){
 test('g26_Select replacement requires both the matching event and exact physical card '+[origin,good],()=>{
  const s=setup(),cardId='dm23ex2-005',p=1;
  give(s,p,'mana',[]);const [x,other]=give(s,p,origin,[cardId,cardId]);
  const selected={origin,uid:x.uid,cardId};
  s.decision={type:'extended',player:p,task:{p,op:'g26_Select',selected:[]},choices:[{value:selected}]};
  const check=choiceExpectation(s,{kind:'extended',choice:0,player:p},e);
  s.decision=null;s.players[p][origin].shift();
  s.players[p].mana.push(good?x:{...other,uid:'different-copy'});
  if(good)assert.throws(check);
  s.log.push({type:'entryReplace',player:p,cardId});
  if(good)check();else assert.throws(check);
 });
}
