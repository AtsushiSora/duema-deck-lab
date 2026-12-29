import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,cast,e} from './target-fixture.mjs';
import {manualChoiceNeedsReview,manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {onlineChoiceNeedsReview} from '../dist/online-ui.js';
import {createAIPlayback} from '../dist/ai-playback.js';
import {diagnoseDuel,reportDiagnostic} from '../dist/duel-diagnostic.js';
import {replayLastAction} from '../tools/replay-battle-report.mjs';
import {recordBattleAction,createBattleReport} from '../dist/battle-insights.js';

function choice(n){
 const s=setup();
 give(s,1,'battle',Array(n).fill('dm01-097'));
 cast(s,'dm01-027');
 return s;
}
for(const n of [1,2,8])test('only a sole legal effect target omits the review '+n,()=>{
 const s=choice(n),moves=e.getLegalActions(s),a=moves[0];
 assert.equal(moves.length,n);
 assert.equal(a.kind,'effect');
 assert.equal(manualChoiceNeedsReview(s,a),n>1);
 const actions=moves.map(({id,kind,targets})=>({id,kind,targetUids:targets.map(x=>x.uid)}));
 assert.equal(onlineChoiceNeedsReview({game:{actions,waitingForChoice:true}},actions[0]),n>1);
 if(n===8){
  const html=manualScreenHTML(s,{...newManualUI(),mobile:true,mobilePanel:'actions',choicePage:1},{art:()=>'',icon:()=>''});
  assert.match(html,/候補 5〜8 \/ 8件/);
 }
 assert.equal(s.players[1].battle.length,n);
});
test('replay distinguishes a user-reported cycle from a verified error',()=>{
 const battle={state:choice(1)},a=e.getLegalActions(battle.state)[0];
 recordBattleAction(battle,a,{},e.step);
 const r=createBattleReport(battle,{engineVersion:e.ENGINE_VERSION});
 assert.equal(diagnoseDuel(r.state),null);
 r.diagnostic='repeated-choice';
 assert.equal(replayLastAction(r).reported,'repeated-choice');
 r.diagnostic='private';
 assert.equal(replayLastAction(r).reported,undefined);
});
test('report flags duplicated cards, processing limit and a stalled choice without altering the board',()=>{
 const s=setup();
 s.players[0].hand.push(s.players[0].deck[0]);
 const copy=structuredClone(s);
 assert.equal(diagnoseDuel(s),'duplicate-card');
 assert.deepEqual(s,copy);
 s.players[0].hand=[];
 s.decision={type:'extended',choices:[],player:0,task:{op:'test'}};
 assert.equal(diagnoseDuel(s),'no-actions');
 s.outcome={kind:'unresolved',cause:'processing-limit'};
 assert.equal(diagnoseDuel(s),'processing-limit');
 s.outcome={kind:'draw'};
 assert.equal(diagnoseDuel(s),null);
});
test('a failed action restores the whole board without sharing the replay snapshot',()=>{
 const battle={state:choice(1)},before=structuredClone(battle.state);
 const action=e.getLegalActions(battle.state)[0];
 assert.throws(()=>recordBattleAction(battle,action,{},state=>{
  state.players[1].battle.pop();state.actions++;state.decision=null;
  throw Error('test failure');
 }),/test failure/);
 assert.deepEqual(battle.state,before);
 assert.equal(reportDiagnostic(battle),'action-error');
 e.step(battle.state,action);
 assert.deepEqual(battle.beforeLastAction,before);
 assert.equal(battle.state.players[1].battle.length,0);
});
test('CPU execution failure pauses without disclosing an exception in the cue',()=>{
 const s=setup();s.active=1;s.phase='attack';
 const play=createAIPlayback({getState:()=>s,choose:x=>e.getLegalActions(x)[0],execute:()=>{throw Error('secret identity');}});
 play.next();play.next();
 const snapshot=play.snapshot();
 assert.equal(snapshot.paused,true);
 assert.equal(reportDiagnostic({state:s},snapshot),'action-error');
 assert.ok(!JSON.stringify(snapshot).includes('secret identity'));
 play.dispose();
});
for(const p of [0,1]){
 test('keep the other creature against persistent minus infinity '+p,()=>{
  const s=setup();s.active=p;s.turn=6;
  const [x]=give(s,p,'battle',['dm23rp3-S03','dmr09-021']);
  x.powerModifiers=[{amount:'-infinity',expires:'end',who:p}];
  e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));
  assert.ok(e.getLegalActions(s).some(a=>a.kind==='replaceAter'));
  assert.equal(e.chooseAI(s).kind,'allowLeave');
 });
 test('do not choose an empty tap effect against Just Diver '+p,()=>{
  const s=setup();s.active=p;
  const [x]=give(s,p,'battle',['dm24rp3-S02']);
  give(s,1-p,'battle',['dm26rp3-S003'])[0].justDiverActive=true;
  s.extTasks=[{op:'g26_Zaze',source:x.cardId,p,uid:x.uid,incarnation:0}];
  e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));
  assert.equal(s.decision.task.op,'g26_Zaze');
  assert.equal(s.decision.choices[e.chooseAI(s).choice].value,'draw');
 });
}

import {duelSummary} from '../dist/duel-diagnostic.js';
test('stable turns detect unresolved effects and lost cards without exposing the deck',()=>{
 const state=setup(),b={state};state.phase='charge';
 assert.equal(reportDiagnostic(b,null,e.getLegalActions(state)),null);
 state.turn++;state.players[0].deck.pop();
 assert.equal(reportDiagnostic(b,null,e.getLegalActions(state)),'missing-card');
 state.turn++;state.pendingEffects=[{effect:'hidden'}];
 assert.equal(reportDiagnostic(b,null,[]),'pending-effect');
 state.phase='main';assert.equal(reportDiagnostic(b,null,[]),'no-actions');
 assert.equal(reportDiagnostic(b,null,[{player:1-state.active}]),'wrong-player');
 b.recentActions=Array(62).fill({action:{kind:'play',cardId:'secret'},name:'secret'});
 assert.deepEqual(duelSummary(b,'secret','secret'),{format:'duema-summary',formatVersion:1,version:null,diagnostic:null,counts:{charge:0,play:60,attack:0,defend:0,effect:0,other:0}});
});
for(const p of [0,1])for(const prevent of [true,false]){
 test('公式Q&A 46951 最後のドローと特殊勝利 P'+p+' 天宝='+prevent,()=>{
  const s=setup();s.active=p;
  give(s,p,'deck',['dm01-108']);give(s,p,'battle',['dmrp03-s03']);
  if(prevent)give(s,1-p,'battle',['dm25ex1-054']);
  for(const game of [s,structuredClone(s)]){
   cast(game,'dm29-050');
   assert.equal(game.winner,prevent?1-p:p);
   assert.equal(game.players[p].deck.length,0);
   assert.deepEqual(e.getLegalActions(game),[]);
   assert.equal(e.chooseAI(game),null);
  }
 });
}

import {manualReviewSample,onlineReview} from '../dist/duel-diagnostic.js';
test('opt-in review includes only counts from a completed manual action, never hidden data or simulation',()=>{
 const s=setup(),b={state:s};const a=e.getLegalActions(s)[0];
 assert.equal(manualReviewSample(b),null);
 recordBattleAction(b,a,{manualMana:true},e.step);
 const r=manualReviewSample(b,'1.2.3');assert.equal(r.verdict,'pending');
 assert.equal(manualReviewSample(b).id,r.id);
 assert.equal(r.before[0].hand,b.beforeLastAction.players[0].hand.length);
 assert.equal(r.after[0].hand,s.players[0].hand.length);
 assert.doesNotMatch(JSON.stringify(r),/cardId|seed|uid|dm01-|name|label/);
 for(const prop of ['spectator','practice'])assert.equal(manualReviewSample({...b,[prop]:true}),null);
 b.recentActions.at(-1).manualMana=false;assert.equal(manualReviewSample(b),null);
});
test('online review exports only the reporting seat and public counts, stable on repeat',()=>{
 const room={code:'private',seat:1,events:[{player:0},{player:1,turn:4,action:'private',text:'private',shields:[1,2]}]};
 assert.equal(onlineReview(room,0),null);assert.equal(onlineReview(room,-1),null);
 const r=onlineReview(room,1,'private');assert.deepEqual(r.shields,[2,1]);
 assert.equal(onlineReview(room,1).id,r.id);
 assert.doesNotMatch(JSON.stringify(r),/private|code|text|seat/);
});
