import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,give,e} from './target-fixture.mjs';
import {recordBattleAction} from '../dist/battle-insights.js';
import {manualReviewSample,rememberManualCounts,manualSamples,linkReviewEvents,onlineSamples,publicReportCard} from '../dist/duel-diagnostic.js';
import {importReviews} from '../dist/duel-accuracy.js';
import {reviewPanel} from '../dist/master.js';
import {aiActionCue} from '../dist/ai-playback.js';
import {fixtures} from '../tools/duel-field-sweep.mjs';
import {league} from '../tools/duel-round-robin.mjs';
import {windowExpectation} from '../tools/duel-window-observations.mjs';

test('manual sample stays anonymous after a later CPU move and deduplicates with individual export',()=>{
 const s=setup(),b={state:s};s.phase='charge';give(s,0,'hand',['dm01-097']);
 const a=e.getLegalActions(s).find(x=>x.kind==='charge');
 recordBattleAction(b,a,{manualMana:true},e.step);
 rememberManualCounts(b);
 assert.equal(publicReportCard(b),a.cardId);
 const x=s.players[0].mana.find(c=>c.uid===a.uid);x.faceDown=true;
 assert.equal(publicReportCard(b),null);
 const one=manualReviewSample(b,'1.2.3');
 b.recentActions.push({player:1,manualMana:false});delete b.beforeLastAction;
 assert.deepEqual(manualSamples(b,'1.2.3'),[one]);
 assert.equal(one.before[0].hand-one.after[0].hand,1);
 assert.doesNotMatch(JSON.stringify(one),/cardId|uid|dm01-|label|seed/);
 for(const prop of ['practice','spectator'])assert.deepEqual(manualSamples({...b,[prop]:true}),[]);
 const first=importReviews([],JSON.stringify({...one,private:'secret'}));
 assert.doesNotMatch(JSON.stringify(first),/secret/);
 assert.match(reviewPanel(first.rows),/手札1→0/);
 const verdict={...one,verdict:'incorrect',critical:true,qa:'https://dm.takaratomy.co.jp/rule/qa/12345/',resolution:'resolved'};
 const second=importReviews(first.rows,JSON.stringify(verdict));
 assert.equal(second.summary.accuracy,0);assert.equal(second.summary.critical,1);
 assert.match(reviewPanel(second.rows),/修正済み 1件/);
 assert.equal(importReviews(second.rows,JSON.stringify(one)).rows.length,1);
 assert.throws(()=>importReviews(second.rows,JSON.stringify({...one,turn:99})));
});

test('online sliding windows reuse the exported identity only within one room and seat',()=>{
 const room={code:'secret',seat:1,revision:3,events:[{player:0,action:'attack'},{player:1,turn:2,action:'block',shields:[4,2],text:'secret'}]};
 const old=onlineSamples(room,'1.2.3');assert.equal(old.length,1);
 const next=structuredClone(room);next.events.shift();next.events.push({player:1,action:'useTrigger'});next.revision++;
 linkReviewEvents(room,next);
 const batch=onlineSamples(next,'1.2.3');
 assert.deepEqual(batch[0],old[0]);assert.notEqual(batch[1].id,old[0].id);
 assert.doesNotMatch(JSON.stringify(batch),/secret/);
 assert.equal(importReviews(old,batch.map(x=>JSON.stringify(x)).join('\n')).summary.pending,2);
 const other=structuredClone(next);other.code='another';linkReviewEvents(next,other);
 assert.notEqual(onlineSamples(other)[0].id,batch[0].id);
});

test('reviewed percentages cannot hide a weak mode, blank version or a pending verdict',()=>{
 const rows=Array.from({length:1000},(_,i)=>({id:String(i),mode:i?'online':'offline',source:'human',action:'play',
  qa:'https://dm.takaratomy.co.jp/rule/qa/12345/',critical:false,verdict:i?'correct':'incorrect',version:i?'1.0.1':'1.0.0'}));
 const {summary,rows:clean}=importReviews([],JSON.stringify(rows));
 assert.equal(summary.status,'対戦形式別に要改善');assert.deepEqual(summary.belowTarget,['offline']);
 assert.equal(summary.byVersion['1.0.0'].accuracy,0);assert.equal(summary.remaining,0);
 assert.match(reviewPanel(clean),/更新前後の比較/);
 assert.equal(importReviews(clean,JSON.stringify({...rows[0],id:'pending',verdict:'pending'})).summary.status,'照合中');
});

test('rechecks replace failed fixtures only, never add extra wins or mask a missing seat',()=>{
 const decks=[{id:'a'},{id:'b'}],both=[...fixtures(decks,1)].map(({first,round,seed})=>({
  deck:'a',rival:'b',first,round,seed,outcome:'win',winner:0,resumed:true,moves:1,checks:{covered:1,differences:[],missing:{}}
 }));
 const bad={...both[0],checks:{covered:0,differences:[],missing:{choice:1}}};
 assert.equal(league(decks,[bad]).summary.untested,1);
 assert.equal(league(decks,[bad,both[1]]).summary.passed,false);
 const final=league(decks,[bad,...both]);assert.equal(final.summary.passed,true);assert.equal(final.summary.moves,2);
 assert.throws(()=>league(decks,[...both,...both]));
 assert.throws(()=>league(decks,[bad,{...both[0],rival:'other'}]));
});

test('replacement hand selection must point to the exact card and controller before discard',()=>{
 const s=setup();give(s,1,'hand',['dm01-097','dm01-097']);
 const uid=s.players[1].hand[0].uid;
 s.decision={task:{op:'s6Inspect',source:'dm16-044'},choices:[{value:uid}]};
 const check=windowExpectation(s,{kind:'extended',choice:0,player:0});
 s.decision={task:{op:'discardChosen',source:'dm16-044',uid,p:1,causedBy:0}};
 check();s.decision.task.uid=s.players[1].hand[1].uid;assert.throws(check);
});
test('a two-card draw cannot pass with a missing top card or wrong discard cost',()=>{
 const s=setup(),o=s.players[0],source='dmex17-111';
 give(s,0,'deck',['dm01-097','dm01-097','dm01-108']);
 s.decision={task:{op:'g34_Draw',source,n:2},choices:[{value:2}]};
 const check=windowExpectation(s,{kind:'extended',choice:0,player:0});
 s.decision={task:{op:'discard',source,n:1,p:0,causedBy:0}};
 o.hand.push(...o.deck.splice(0,2));check();
 s.decision.task.n=2;assert.throws(check);
 s.decision.task.n=1;o.hand.reverse();assert.throws(check);
});
test('block highlights one duplicate and its attacker, never a sealed target',()=>{
 const s=setup();give(s,0,'battle',['dm01-097']);give(s,1,'battle',['dm01-076','dm01-076']);
 const attacker=s.players[0].battle[0],guard=s.players[1].battle[1];s.attack={attacker:attacker.uid};
 const a={player:1,kind:'block',uid:guard.uid};
 assert.deepEqual(aiActionCue(s,a).keys,['creature:1:'+guard.uid,'creature:0:'+attacker.uid]);
 guard.sealed=true;assert.deepEqual(aiActionCue(s,a).keys,[]);
 assert.deepEqual(aiActionCue(s,{player:0,kind:'effect',targets:[{player:1,uid:guard.uid}]}).keys,[]);
});
test('a duplicate light source pays for the only blocker under visible lethal pressure',()=>{
 const s=setup();s.phase='charge';give(s,0,'mana',[]);give(s,0,'shields',[]);
 give(s,0,'hand',['dm01-076','dm01-012','dm01-012']);give(s,1,'battle',['dm01-097']);
 const a=e.chooseAI(s);assert.equal(a.kind,'charge');assert.equal(a.cardId,'dm01-012');
 e.step(s,a);assert.equal(e.chooseAI(s).cardId,'dm01-076');
});

import {history} from '../tools/duel-audit-history.mjs';
import {parseSamples} from '../tools/duel-reviews.mjs';
test('rechecks with a different winner or turn cannot overwrite history',()=>{
 const decks=[{id:'a'},{id:'b'}],row={deck:'a',rival:'b',first:0,round:0,seed:1460000,outcome:'win',winner:1,turn:8,resumed:true,moves:2};
 const check=more=>history(decks,[{hash:'alpha',games:[row]},{hash:'beta',games:[{...row,checks:{covered:2,differences:[],missing:{}},...more}]}]);
 assert.equal(check({}).summary.runs[1].rechecked,1);assert.equal(check({}).summary.ended,1);
 assert.throws(()=>check({winner:0}),/winner/);assert.throws(()=>check({turn:9}),/turn/);
});
test('the local review tool accepts individual, pretty-printed and batch exports',()=>{
 const rows=[{id:'abc'},{id:'def'}];
 assert.deepEqual(parseSamples(rows.map(x=>JSON.stringify(x)).join('\n')+'\n'),rows);
 assert.deepEqual(parseSamples(JSON.stringify(rows[0],null,2)),[rows[0]]);
 assert.throws(()=>parseSamples('{"id":"abc"}\n{'));
});
