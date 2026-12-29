import test from 'node:test';
import assert from 'node:assert/strict';
import {reviews,scorecard} from '../tools/duel-scorecard.mjs';
const plan=[0,1].map(first=>({deck:'a',rival:'b',first,seed:1}));
const logs=plan.map(m=>({...m,moves:100,covered:99,missing:1,outcome:'win',resumed:true,alerts:[]}));
test('complete paired schedule cannot certify real play or count replayed moves twice',()=>{
 const r=scorecard(plan,[...logs,{replayedUnverified:2}]);
 assert.equal(r.automated.passed,true);assert.equal(r.automated.moves,200);assert.equal(r.automated.bothStarts,2);
 assert.equal(r.human.status,'未測定');assert.equal(r.human.accuracy,null);
 assert.throws(()=>scorecard(plan,[...logs,...logs]));
 assert.equal(scorecard(plan,logs.slice(1)).automated.completion,.5);
 for(const change of [{covered:98},{alerts:['no-actions']},{error:'resume failed'},{alerts:undefined}]){
  assert.equal(scorecard(plan,[logs[0],{...logs[1],...change}]).automated.passed,false);
 }
});
test('human reviews require distinct cases and a ruling. Never count pending cases as successes',()=>{
 const ok={id:'01',source:'human',verdict:'correct',critical:false,qa:'https://dm.takaratomy.co.jp/rule/qa/46951/'};
 const pending={source:'human',id:'02',verdict:'pending'};
 assert.equal(reviews([ok,pending]).status,'照合中');
 assert.equal(reviews([ok,{...ok,id:'03',verdict:'incorrect',critical:true}]).accuracy,.5);
 assert.throws(()=>reviews([ok,ok]));assert.throws(()=>reviews([{...ok,source:'cpu'}]));
 assert.throws(()=>reviews([{...ok,qa:''}]));
});

import {adjudicate} from '../tools/duel-reviews.mjs';
test('review gate distinguishes collection from verification and checks diversity',()=>{
 const sample=i=>({format:'duema-review',formatVersion:1,id:'r'+i,source:'human',mode:i%2?'offline':'online',verdict:'pending'});
 const verdict=i=>({id:'r'+i,verdict:i<950?'correct':'incorrect',qa:'https://dm.takaratomy.co.jp/rule/qa/46951/',critical:false});
 const all=Array.from({length:1000},(_,i)=>sample(i)),answers=all.map((s,i)=>verdict(i));
 assert.equal(adjudicate([sample(1)],[verdict(1)]).summary.status,'標本不足');
 assert.equal(adjudicate(all,answers.slice(1)).summary.pending,1);
 assert.equal(adjudicate(all,answers).summary.status,'照合した標本で95%以上');
 assert.equal(adjudicate(all.map(s=>({...s,mode:'online'})),answers).summary.status,'対戦形式の偏りあり');
 answers[999].critical=true;
 assert.equal(adjudicate(all,answers).summary.status,'要改善');
 assert.throws(()=>adjudicate([sample(1)],[verdict(2)]));
 assert.throws(()=>adjudicate([sample(1),sample(1)],[]));
 assert.throws(()=>adjudicate([sample(1)],[verdict(1),verdict(1)]));
 assert.throws(()=>adjudicate([{...sample(1),source:'cpu'}],[]));
 assert.equal(scorecard(plan,logs.map((m,i)=>({...m,resumed:!!i}))).automated.passed,false);
});
