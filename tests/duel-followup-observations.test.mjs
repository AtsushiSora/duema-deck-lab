import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {expectation} from '../tools/duel-observations.mjs';

function prompt(s,p,task,values){
 s.active=p;
 s.decision={type:'extended',player:p,title:'対象',task:{p,controller:p,...task},
  choices:values.map((value,i)=>({value,label:String(i),score:80-i*40}))};
 return e.getLegalActions(s);
}

for(const p of [0,1]){
 const q=1-p;
 test('Revive avoids an evolution with no base without reindexing the saved choices '+p,()=>{
  const s=setup(),[dead,valid]=give(s,p,'grave',['dmbd10-002','dm01-100']);
  const choices=prompt(s,p,{op:'revive',max:8,source:'dm22ex2-024'},[dead.uid,valid.uid]);
  const before=structuredClone(s);
  const action=e.chooseAI(s);
  assert.equal(action.choice,1);
  assert.deepEqual(e.getLegalActions(s),choices);
  assert.deepEqual(s,before);
  e.step(s,action);
  assert.ok(s.players[p].battle.some(x=>x.uid===valid.uid));
  const verify=expectation(before,choices[0],e);
  e.step(before,choices[0]);assert.notEqual(verify(),false);
  before.players[p].grave.shift();assert.throws(verify);
 });
 test('Revive can still prioritize an evolution with a matching base '+p,()=>{
  const s=setup(),[base]=give(s,p,'battle',['dm24rp3-027']);
  const [evo,other]=give(s,p,'grave',['dmbd10-002','dm01-100']);
  assert.ok(e.evolutionBases(s,p,e.card(evo)).some(x=>x.uid===base.uid));
  prompt(s,p,{op:'revive',max:8,source:'dm22ex2-024'},[evo.uid,other.uid]);
  assert.equal(e.chooseAI(s).choice,0);
 });
 test('Grave charge redirected by Ningyo preserves the card, phase and accurate log '+p,()=>{
  const s=setup();s.active=p;s.phase='charge';
  give(s,p,'battle',['dm26rp4-052']);give(s,q,'battle',['dmrp22-033']);
  give(s,p,'mana',[]);give(s,p,'hand',['dm01-100','dm01-100']);
  const [x]=give(s,p,'grave',['dm26rp4-026']);
  const original=e.getLegalActions(s).find(a=>a.uid===x.uid);
  assert.equal(original.origin,'grave');
  const ai=e.chooseAI(s);assert.equal(ai.kind,'charge');assert.notEqual(ai.origin,'grave');
  const check=expectation(s,original,e);
  e.step(s,original);assert.notEqual(check(),false);
  assert.match(s.log.at(-1).text,/墓地に残った$/);
  assert.equal(s.phase,'main');assert.equal(s.players[p].mana.length,0);
  s.players[p].mana.push(s.players[p].grave.pop());assert.throws(check);
 });
 test('Unblocked grave charge remains available '+p,()=>{
  const s=setup();s.active=p;s.phase='charge';give(s,p,'mana',[]);
  give(s,p,'battle',['dm26rp4-052']);
  const [x]=give(s,p,'grave',['dm26rp4-026']);
  const a=e.chooseAI(s);assert.equal(a.uid,x.uid);e.step(s,a);
  assert.equal(s.players[p].mana[0].uid,x.uid);assert.match(s.log.at(-1).text,/墓地からマナへ/);
 });
 test('Minus infinity checks the exact destination even with an identical copy '+p,()=>{
  const s=setup(),[x,y]=give(s,q,'battle',['dm24rp3-027','dm24rp3-027']);
  const [action]=prompt(s,p,{op:'g3_Minus',source:'dm23ex1-012'},[x.uid,y.uid]);
  const check=expectation(s,action,e);e.step(s,action);assert.notEqual(check(),false);
  assert.ok(s.players[q].mana.some(c=>c.uid===x.uid));
  s.players[q].mana=s.players[q].mana.filter(c=>c.uid!==x.uid);
  s.players[q].grave.push(x);assert.throws(check);
 });
 test('Choosing to skip a turn applies to the respondent only '+p,()=>{
  const s=setup();
  const [a]=prompt(s,q,{op:'g43_SkipOffer',p,controller:p,source:'dmrp16-008'},[true,false]);
  const check=expectation(s,a,e);e.step(s,a);assert.notEqual(check(),false);
  assert.equal(s.g43Skip[q],1);s.g43Skip.reverse();assert.throws(check);
 });
 test('Murder can discard immediately and must remove the chosen copy '+p,()=>{
  const s=setup(),[x,y]=give(s,q,'hand',['dmrp05-s08','dmrp05-s08']);
  const [a]=prompt(s,p,{op:'g13_Murder',source:'dm22rp2-S5'},[x.uid,y.uid]);
  const check=expectation(s,a,e);e.step(s,a);assert.notEqual(check(),false);
  const grave=s.players[q].grave;
  const i=grave.findIndex(c=>c.uid===x.uid);
  assert.ok(i>=0);grave[i]=y;assert.throws(check);
 });
 test('Choosing a graveyard comes before selecting its cards '+p,()=>{
  const s=setup();give(s,q,'grave',['dm01-100','dm01-101']);
  const [a]=prompt(s,p,{op:'g34_GravePick598',mode:'shuffleBottom',source:'dm24rp4-010'},[q,p,null]);
  const check=expectation(s,a,e);e.step(s,a);assert.notEqual(check(),false);
  assert.equal(s.decision.task.owner,q);s.decision.task.owner=p;assert.throws(check);
 });
}
