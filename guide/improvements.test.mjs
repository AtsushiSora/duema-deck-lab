import test from 'node:test';
import assert from 'node:assert/strict';
import {risk,canPayEarly,pairStats,replayTarget,nextPractice} from '../dist/deck-review.js';
import {opponents} from '../dist/weekly-practice.js';
import {validateInventory,allocate,matches} from './assets/collection.js';
import {alternativesFor,shippingGroups,offerCost} from './assets/options.js';
import {trend,weeklyRows,metaDecks} from './meta.mjs';
import {report} from './metrics.mjs';
import week from './meta-week.json' with {type:'json'};

const card={id:'a',prints:['b','c'],products:{a:'https://item.rakuten.co.jp/test/a/',b:'https://item.rakuten.co.jp/test/b/'}};
const rows=[{id:'a',card,need:3},{id:'b',card,need:2}];
const index=new Map(['a','b','c'].map(id=>[id,card]));
test('restore rejects unknown printings, invalid counts and prototype keys',()=>{
 for(const v of [{q:1},{a:0},{a:1.5},{a:1000},JSON.parse('{"__proto__":2}'),[]])assert.throws(()=>validateInventory(v,index));
 assert.equal(validateInventory({b:999},index).b,999);
});
test('reserve the exact version first and never count the same copy twice',()=>{
 assert.deepEqual({...allocate(rows,{b:3,c:1},true)},{a:2,b:2});
 assert.deepEqual({...allocate(rows,{b:3,c:1},false)},{a:0,b:2});
 const recipes=[{cards:{a:3,b:2}},{cards:{b:2}}];
 const [a,b]=matches(recipes,index,{b:3,c:1},{},0,()=>null);
 assert.equal(a.missing,1);assert.equal(a.cost,null);assert.equal(b.cost,0);
 assert.equal(matches(recipes,index,{b:3,c:1},{},120,()=>null)[0].cost,120);
});
test('a cheaper print has no advertised saving if unavailable or unknown',()=>{
 const row={...rows[0],missing:3};
 assert.equal(alternativesFor(row,{a:100,b:70},()=>null)[0].saving,90);
 assert.equal(alternativesFor(row,{b:70},()=>null)[0].saving,null);
 assert.equal(alternativesFor(row,{a:100,b:70},id=>id==='b'?{soldOut:true}:null).length,0);
 assert.deepEqual([...shippingGroups([row,{...rows[1],missing:1}])],[['test',4]]);
 assert.equal(offerCost(100,2,NaN),null);
 assert.equal(offerCost(100,2,350)-offerCost(180,2,0),190);
});
test('same period categories, joint ranks and skipped weeks',()=>{
 const data=weeklyRows(week,metaDecks);
 assert.deepEqual(opponents.map(o=>o.name),data.map(r=>r.deck.name));
 for(const o of opponents)assert.deepEqual(Object.fromEntries(o.cards.map(r=>[r.id,r.count])),metaDecks[o.slug].cards);
 const before={to:'2026-12-06',counts:{a:10,b:10,c:5},changed:['d']};
 assert.match(trend({from:'2026-12-07'},{slug:'c',count:7,rank:2},before),/↑1位.*前週3位/);
 assert.equal(trend({from:'2026-12-07'},{slug:'d'},before),'集計区分変更');
 assert.equal(trend({from:'2026-12-14'},{slug:'d'},before),'');
});
test('early draws distinguish no low-cost cards from mana failures',()=>{
 const deck={cards:[{id:'a',count:40}]};
 assert.deepEqual(risk(deck,()=>({civ:'火',cost:2}),50),{early:40,empty:0,candidates:50,blocked:0});
 assert.equal(risk(deck,()=>({civ:'火/水',cost:2}),50).blocked,50);
 assert.equal(risk(deck,()=>({civ:'火',cost:4}),50).empty,1);
 const mana={civ:new Set(['水']),value:1,plays:[]};
 const hit={...mana,plays:[{cost:1,civ:['火']}],civ:new Set(['火'])};
 assert(!canPayEarly([hit,mana,mana,mana,mana,mana]));
 assert(canPayEarly([hit,mana,mana,mana,mana,hit]));
 const tapped={...mana,civ:new Set(['火','水'])};
 assert(canPayEarly([tapped,tapped,tapped,tapped,tapped,hit]));
});
test('matchups group identical lists, separate edits and exclude draws from win rate',()=>{
 const deck={cards:[{id:'a',count:40}]},other={name:'相手',cards:[{id:'b',count:40}]};
 const result={opponent:other,stats:{wins:2,losses:1,draws:3}};
 const rows=pairStats(deck,[{deck,results:[result,result]},{deck:other,results:[result]}],{resolveRows:rows=>rows.slice()});
 assert.equal(rows[0].wins,4);assert.equal(rows[0].rate,2/3);assert.equal(rows[0].draws,6);
});
test('replay navigation moves to first event of a neighboring round',()=>{
 const log=[1,1,2,2,3,3];
 assert.equal(replayTarget(log,3,-1,n=>n),0);
 assert.equal(replayTarget(log,3,1,n=>n),4);
 assert.match(nextPractice({log:[{type:'phase',player:0}]}),/攻撃記録/);
});
test('click report requires distinct supplied IDs, missing measurements remain unknown',()=>{
 const run=products=>report({month:'2026-12',pages:[],rakuten:{clicks:null,orders:null,confirmedYen:null,products}},new Set());
 assert.match(run([{id:'S01',clicks:0},{id:'S02',clicks:null}]),/S01　0件\n- S02　未集計/);
 assert.throws(()=>run([{id:'S01',clicks:2},{id:'S01',clicks:4}]));
});

import {projectedCost,estimateSettings,budgetNote} from './assets/market.js';
import {practiceSummary} from '../dist/deck-review.js';
import {recordManualResult} from '../dist/opponent-progress.js';

test('budget never treats missing prices as zero, and exact printing can be required',()=>{
 const recipe=[{cards:{a:4}}];
 assert.equal(matches(recipe,index,{c:3},{},100,()=>null,true)[0].cost,400);
 assert.equal(matches(recipe,index,{c:3},{},100,()=>null,false)[0].cost,100);
 assert.equal(projectedCost(100,2,0),null);
 assert.equal(projectedCost(200,2,150),500);
 assert.equal(projectedCost(0,0,null),0);
 assert.equal(budgetNote(0,0),'予算ちょうど');
 assert.equal(budgetNote(1000,800),'予算を200円超過');
 assert.equal(budgetNote(null,800),'予算判定には単価が必要です');
 assert.deepEqual(estimateSettings({unit:-1,budget:0,exact:'false'}),{unit:null,budget:0,exact:false});
});

test('weekly CPU records follow both 40-card lists, never the displayed names',()=>{
 const mine={cards:[{id:'alpha',count:40}]},registry={resolveRows:rows=>rows.slice()};
 const cpu=opponents[0],other=opponents[1];
 let progress={};
 for(const game of ['one','two','two']){
  progress=recordManualResult(progress,{manualGame:game,state:{winner:1},decks:[mine,{...cpu,name:'別名'}]},registry);
 }
 const results=practiceSummary(mine,[cpu,other],progress,registry);
 assert.equal(results[0].score,'0勝 2敗');
 assert.equal(results[0].behind,true);
 assert.equal(results[1].score,'未対戦');
 assert.equal(practiceSummary(other,[cpu],progress,registry)[0].played,0);
});

test('price display retries after an outage, clears expired data and pauses in a hidden tab',async t=>{
 const api=await import('./assets/market.js?test=retry');
 const original={document:globalThis.document,window:globalThis.window};
 globalThis.document=new EventTarget();
 globalThis.window=new EventTarget();
 t.after(()=>{for(const [key,v] of Object.entries(original))if(v===undefined)delete globalThis[key];else globalThis[key]=v});
 const url=card.products.a;
 let now=100000000,calls=0,shown;
 t.mock.method(Date,'now',()=>now);
 const jobs=new Map();
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{jobs.set(fn,ms);return fn});
 t.mock.method(globalThis,'clearTimeout',fn=>jobs.delete(fn));
 t.mock.method(globalThis,'fetch',async path=>{
  assert.equal(path,'/guide-prices.json');
  if(!calls++)throw Error('offline');
  return {ok:true,json:async()=>({a:{time:now-api.lifetime+5000,price:120,url,soldOut:false}})};
 });
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 api.watchQuotes(()=>{shown=api.quoteFor('a',url)});
 await flush();
 assert.equal(shown,null);
 assert.equal(calls,1);
 window.dispatchEvent(new Event('online'));
 await flush();
 assert.equal(shown.price,120);
 const trigger=ms=>[...jobs].find(([,delay])=>ms===delay)[0]();
 now+=5000;trigger(5000);
 assert.equal(shown,null);
 document.hidden=true;
 now+=600000;await trigger(600000);
 assert.equal(calls,2);
 document.hidden=false;
 document.dispatchEvent(new Event('visibilitychange'));
 await flush();
 assert.equal(calls,3);
 assert.equal(shown.price,120);
});
