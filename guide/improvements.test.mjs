import test from 'node:test';
import {costGuide} from './cost-guide.mjs';
import {timing} from './timing.mjs';
import assert from 'node:assert/strict';
import {risk,canPayEarly,pairStats,replayTarget,nextPractice} from '../dist/deck-review.js';
import {opponents} from '../dist/weekly-practice.js';
import {validateInventory,allocate,matches,filterRecipes} from './assets/collection.js';
import {alternativesFor,shopPlan,compareOptions,offerCost} from './assets/options.js';
import {trend,weeklyRows,metaDecks} from './meta.mjs';
import {report} from './metrics.mjs';
import week from './meta-week.json' with {type:'json'};

test('引用された能力と本人の能力を区別し、召喚・進化などの条件と二つ目のタイミングを保持する',()=>{
  assert.equal(timing('相手の「このクリーチャーがバトルゾーンに出た時」で始まる能力を持つクリーチャーが出る時、かわりにマナに置く。'),'');
  assert.equal(timing('このクリーチャーが離れた時、その「このクリーチャーが出た時」で始まる能力を使う。'),'場を離れた時');
  assert.equal(timing('このクリーチャーが召喚によって出た時または攻撃する時、'),'召喚で出た時・攻撃時');
  assert.equal(timing('このクリーチャーを召喚してバトルゾーンに出した時、'),'召喚で出た時');
  assert.equal(timing('このクリーチャーが召喚によって出た時、または相手プレイヤーを攻撃する時、'),'召喚で出た時・プレイヤーへの攻撃時');
  assert.equal(timing('このクリーチャーが、進化して出た時、または進化元になる時、'),'進化して出た時・進化元になる時');
  assert.equal(timing('このクリーチャーが「革命チェンジ」によってバトルゾーンに出た時、'),'革命チェンジで出た時');
  assert.equal(timing('このクリーチャーが出た時、または相手のクリーチャーが攻撃する時、'),'登場時');
  assert.equal(timing('このクリーチャーが出た時、または自分のターンのはじめに、'),'登場時・自分のターン開始時');
  assert.equal(timing('このクリーチャーが出た時、またはこのクリーチャーの「EXライフ」シールドが離れた時、'),'登場時');
});

test('Mugen Crime requires a printed heading and consistent payment figures',()=>{
 const line='ムゲンクライム ２（自分のクリーチャーを２体タップし、[wd02]支払って、この呪文を自分の手札または墓地から唱えてもよい）';
 const read=abilityText=>costGuide({abilityText,typeText:'呪文'});
 assert.deepEqual(read(line).colors,['水','闇']);
 assert.match(read(line).brief,/2体.*2マナ.*唱え/);
 for(const other of [line.replace('２体','３体'),line.replace('wd02','wd04'),'このカードは'+line,'墓地のクリーチャーにムゲンクライム3を与える。'])assert(!read(other));
});

test('登場と攻撃の両方を表示し、効果の期限を開始時能力として扱わない',()=>{
 assert.equal(timing('このクリーチャーがバトルゾーンに出た時、または攻撃する時、数字をひとつ言う。'),'登場時・攻撃時');
 assert.equal(timing('このクリーチャーが出た時、またはアンタップした時、'),'登場時・アンタップ時');
 assert.equal(timing('次の相手のターンのはじめにアンタップしない。'),'');
 assert.equal(timing('相手のターンのはじめまで、攻撃できない。'),'');
 assert.equal(timing('相手のターンのはじめに、カードを引く。'),'相手のターン開始時');
 assert.equal(timing('各ターンの終わりに、カードを引く。'),'各ターン終了時');
});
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
test('deck names, printing numbers and card names combine without crossing deck groups',()=>{
 const recipe={name:'マルルデッキ',group:'dm26sd1',cards:{'dm26sd1-a001':2}};
 const map=new Map([['dm26sd1-a001',{name:'ヨビニオン・マルル'}]]);
 const list=[recipe,{...recipe,group:'meta',name:'別デッキ'}];
 assert.deepEqual(filterRecipes(list,map,'','まるるでっき　ヨビニオン'),[recipe]);
 assert.deepEqual(filterRecipes(list,map,'dm26sd1','ＤＭ２６ＳＤ１ ａ００１'),[recipe]);
 assert.deepEqual(filterRecipes(list,map,'meta','まるるでっき'),[]);
 assert.deepEqual(filterRecipes(list,map,'',''),list);
});
test('a mixed collection reserves exact copies before filling from alternate art',()=>{
 const basic={id:'plain',prints:[]};
 const map=new Map([...index,['plain',basic]]);
 const recipe={name:'example',cards:{a:2,b:2,plain:36}};
 const items={b:3,c:7,plain:38};
 const get=exact=>matches([recipe],map,items,{},0,()=>null,exact)[0];
 assert.equal(get(true).trial,'');
 const data=JSON.parse(decodeURIComponent(get(false).trial.slice(5)));
 assert.deepEqual(data,{name:'example',cards:[{id:'a',count:4},{id:'plain',count:36}],cardArt:{a:['b','b','b','c']}});
 assert.deepEqual(items,{b:3,c:7,plain:38});
});
test('a cheaper print has no advertised saving if unavailable or unknown',()=>{
 const row={...rows[0],missing:3};
 assert.equal(alternativesFor(row,{a:100,b:70},()=>null)[0].saving,90);
 assert.equal(alternativesFor(row,{b:70},()=>null)[0].saving,null);
 assert.equal(alternativesFor(row,{a:100,b:70},id=>id==='b'?{soldOut:true}:null).length,0);
 assert.deepEqual([...shopPlan([row,{...rows[1],missing:1}]).groups],[['test',4]]);
 assert.equal(offerCost(100,2,NaN),null);
 assert.equal(offerCost(100,2,350)-offerCost(180,2,0),190);
});
test('在庫のある版だけを店舗に集計し、検索分の送料は収録番号・枚数ごとに区別する',()=>{
 const basket=[{...rows[0],missing:2},{...rows[1],missing:2},{id:'c',card,missing:0}];
 const sold=id=>print=>({soldOut:print===id});
 const first=shopPlan(basket,sold('a'));
 assert.deepEqual(first.shops,['','test','']);
 assert.deepEqual([...first.groups],[['',2],['test',2]]);
 assert.notEqual(first.searchKey,shopPlan(basket,sold('b')).searchKey);
 assert.notEqual(first.searchKey,shopPlan([{...basket[0],missing:1}],sold('a')).searchKey);
 assert.deepEqual([...shopPlan(basket,()=>null).groups],[['test',4]]);
});
test('代替カードの参考単価とリンクが同じ収録版を指す',()=>{
 const target={id:'target',name:'代替',prints:['second']};
 const html=compareOptions({...rows[0],missing:1},{target:150,second:80},[['a','target','候補','理由']],new Map([['target',target]]));
 assert.match(html,/href="\/cards\/target\/\?print=second">代替<\/a>　80円/);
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
 assert.deepEqual(risk(deck,()=>({civ:'火',cost:2}),50),{size:40,early:40,empty:0,candidates:50,blocked:0,draws:50,first:0,paid:50,tapped:0,color:0,short:0});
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
 assert.equal(replayTarget(log,1,-1,n=>n),1);
 assert.equal(replayTarget(log,4,1,n=>n),4);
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

test('photo stock check upgrades once if favorites open while its response is pending',async t=>{
 const api=await import('./assets/market.js?test=stock');
 const original={document:globalThis.document,window:globalThis.window};
 globalThis.document=new EventTarget();
 globalThis.window=new EventTarget();
 t.after(()=>{for(const [key,v] of Object.entries(original))if(v===undefined)delete globalThis[key];else globalThis[key]=v});
 const url=card.products.a,time=Date.now();
 const calls=[];
 t.mock.method(globalThis,'setTimeout',()=>0);
 t.mock.method(globalThis,'fetch',(path,{headers})=>new Promise(resolve=>{
  calls.push({path,headers,send:data=>resolve({ok:true,json:async()=>data})});
 }));
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 let shown;
 api.watchQuotes(()=>{},{stockOnly:true});
 api.watchQuotes(()=>{},{stockOnly:true});
 api.watchQuotes(()=>{shown=api.quoteFor('a',url)});
 assert.equal(calls.length,1);
 assert.equal(calls[0].path,'/guide-prices.json');
 assert.deepEqual(calls[0].headers,{'X-Guide-Editions':'@sold'});
 calls[0].send({a:{url,soldOut:true,time}});
 await flush();
 assert.equal(shown.soldOut,true);
 assert.equal(calls.length,2);
 assert.equal(calls[1].headers,undefined);
 calls[1].send({a:{url,soldOut:false,time,price:350}});
 await flush();
 assert.equal(shown.price,350);
 api.watchQuotes(()=>{},{stockOnly:true});
 assert.equal(calls.length,2);
});

test('price display retries after an outage, clears expired data and pauses in a hidden tab',async t=>{
 const api=await import('./assets/market.js?test=retry');
 const original={document:globalThis.document,window:globalThis.window};
 globalThis.document=new EventTarget();
 globalThis.window=new EventTarget();
 t.after(()=>{for(const [key,v] of Object.entries(original))if(v===undefined)delete globalThis[key];else globalThis[key]=v});
 const url=card.products.a;
 let now=100000000,calls=0,shown,sold;
 t.mock.method(Date,'now',()=>now);
 const jobs=new Map();
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{jobs.set(fn,ms);return fn});
 t.mock.method(globalThis,'clearTimeout',fn=>jobs.delete(fn));
 t.mock.method(globalThis,'fetch',async path=>{
  assert.equal(path,'/guide-prices.json');
  if(!calls++)throw Error('offline');
  if(calls===3)return {ok:false,status:503};
  if(calls===4)throw Error('offline');
  if(calls===5)return {ok:true,json:async()=>[]};
  if(calls===7)return {ok:true,json:async()=>({})};
  const time=now-api.lifetime+5000;
  return {ok:true,json:async()=>({a:{time,price:120,url,soldOut:false},b:{time,url,soldOut:true}})};
 });
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 api.watchQuotes(()=>{shown=api.quoteFor('a',url);sold=api.quoteFor('b',url)});
 await flush();
 assert.equal(shown,null);
 assert.equal(calls,1);
 window.dispatchEvent(new Event('online'));
 await flush();
 assert.equal(shown.price,120);
 for(const call of [3,4,5]){
  window.dispatchEvent(new Event('online'));
  await flush();
  assert.equal(calls,call);
  assert.equal(sold.soldOut,true);
  assert.equal(shown.price,120);
 }
 const trigger=ms=>[...jobs].find(([,delay])=>ms===delay)[0]();
 now+=5000;trigger(5000);
 assert.equal(shown,null);
 assert.equal(sold,null);
 document.hidden=true;
 now+=600000;await trigger(600000);
 assert.equal(calls,5);
 document.hidden=false;
 document.dispatchEvent(new Event('visibilitychange'));
 await flush();
 assert.equal(calls,6);
 assert.equal(shown.price,120);
 window.dispatchEvent(new Event('online'));
 await flush();
 assert.equal(calls,7);
 assert.equal(shown,null);
 assert.equal(sold,null);
});

import {fit,changedRows,describeStats} from '../dist/guide-lab.js';
import {printOffers} from './assets/market.js';
import {leaders} from './metrics.mjs';
import {createSearch} from './assets/catalog.js';
import {isFresh} from './assets/shared.js';
import {readFileSync} from 'node:fs';
test('aliases, trigger spelling, power and combined colors apply to one face',()=>{
 const all=JSON.parse(readFileSync(new URL('public/cards.json',import.meta.url)));
 const search=createSearch(all),hits=q=>search({q}).hits.map(c=>c.id);
 for(const alias of ['ST','シールドトリガー','エストリガー'])assert.deepEqual(hits(alias),hits('S・トリガー'));
 const actual=search({ability:'S・トリガー'}).hits;
 assert(actual.length>1500);
 const ids=new Set(actual.map(c=>c.id));
 const old=JSON.parse(readFileSync(new URL('../dist/details.json',import.meta.url))).cards.filter(c=>c.faces.some(f=>/^\s*[■◆●]?\s*S\(シールド\)・トリガー/m.test(f.abilityText.normalize('NFKC'))));
 assert.equal(old.length,52);
 assert(!ids.has('dm06-008'));
 assert(old.every(c=>ids.has(c.id)));
 assert(search({q:'天門'}).hits.some(c=>c.name==='ヘブンズ・ゲート'));
 const multi=search({color光:'1',color水:'1',minPower:'2000',maxPower:'7000'}).hits;
 assert(multi.length&&multi.every(c=>c.civ.includes('光')&&c.civ.includes('水')&&parseInt(c.power)>=2000&&parseInt(c.power)<=7000));
 assert(search({race:'ジョーカーズ'}).hits.length>50);
 const two={id:'dual',name:'dual',power:'4000 / —',tags:[],prints:[],faces:[
  {civ:'光',type:'クリーチャー',amount:3,tags:[]},{civ:'水',type:'呪文',amount:2,tags:['S・トリガー']}]};
 const split=createSearch([two]);
 assert.equal(split({color光:'1',color水:'1'}).hits.length,0);
 assert.equal(split({ability:'S・トリガー',minPower:'1'}).hits.length,0);
});
test('deck swap is reversible, counts mana sources per color, and excludes draws from displayed win rate',()=>{
 const deck={cards:[{id:'a',count:2},{id:'b',count:1}]};
 const defs={a:{civ:'自然/闇',cost:3,race:'A'},b:{civ:'水',cost:6}};
 const {mana,swaps}=fit(deck,{id:'c',civ:'闇/自然',cost:3,race:'A'},id=>defs[id]);
 assert.equal(swaps[0].id,'a');assert.deepEqual(mana,[['闇',2],['自然',2]]);
 const after=changedRows(deck.cards,'c','a');
 assert.equal(deck.cards[0].count,2);
 assert.deepEqual(changedRows(after,'a','c'),deck.cards);
 assert.throws(()=>changedRows(deck.cards,'c','d'));
 assert.match(describeStats({wins:1,losses:1,draws:1,unresolved:2}),/^50%.*未決着2/);
 assert.match(describeStats({wins:0,losses:0,draws:10}),/勝敗なし/);
});
test('print suggestions omit failed and unavailable listings and sort confirmed prices before unknowns',()=>{
 const offers=printOffers([...('abcdef')].map(id=>({id})),{a:'a',b:'b',c:'c',d:'d',e:'e',f:'f'},'a',new Set(['b']),
   id=>({c:{soldOut:true},e:{price:250},f:{price:100}})[id]);
 assert.deepEqual(offers.map(o=>o.id),['f','e','d']);
});
test('NEW uses Japanese midnight and only exact debut dates, never reprint dates',()=>{
 const debut=Date.parse('2026-12-19T00:00:00+09:00');
 assert(isFresh(20261219,debut));
 assert(!isFresh(20261219,debut-1));assert(!isFresh(20261219,debut+14*86400000));
 assert(!isFresh(20261200,debut));assert(!isFresh(20260000,debut));
});
test('card and deck leaderboards use separate measured view and search counts',()=>{
 const top=leaders([{path:'/cards/dm01-100/',views:10,clicks:0},{path:'/decks/meta/jokers/',views:null,clicks:1}]);
 assert.match(top[0],/dm01-100/);assert.match(top[1],/該当データなし/);
 assert.match(top[2],/該当データなし/);assert.match(top[3],/jokers/);
});

import {openingPair} from './strategy.mjs';
test('opening pairs use deck size, do not double count and exclude impossible inputs',()=>{
  assert.deepEqual(openingPair(5,1,1),{single:1,both:1});
  assert(Math.abs(openingPair(40,1,1).both-5/40*4/39)<1e-12);
  assert.equal(openingPair(60,3,4).both,openingPair(60,4,3).both);
  assert(openingPair(45,2,4).both<openingPair(40,2,4).both);
  for(const args of [[40,0,1],[40,3,39],[40,4,undefined],[4,1,1]])assert.equal(openingPair(...args),null);
});

import {buildComparisons} from './strategy.mjs';
test('evolution examples require the exact base and exclude forced discards and special evolution',()=>{
  const cards=['discard','raceVariant','safe','evolution','grave'].map((id,i)=>({
    id,civ:'火',race:i===1?'ヒューマノイド爆':'ヒューマノイド',type:i<3?'クリーチャー':'進化クリーチャー',power:'',tags:[]
  }));
  const details=new Map(cards.map(({id},i)=>[id,{faces:[{cost:[1,1,2,4,4][i],abilityText:[
    'このクリーチャーが出た時、自分の手札をすべて捨てる。','','',
    '進化－自分のヒューマノイド１体の上に置く。','墓地進化－自分のヒューマノイド１体の上に置く。'
  ][i]}]}]));
  const result=buildComparisons(cards,details);
  assert.equal(result.size,1);
  assert.equal(result.get('evolution').other.id,'safe');
  assert.match(result.get('evolution').body,/計6マナ/);
});

import {openingChance,createPlaybook} from './playbook.mjs';
import {buildMatchups} from './matchups.mjs';
test('trial counts use the exact probability of at least one copy in five draws',()=>{
  assert.deepEqual([1,2,3,4].map(n=>openingChance(n)),['12.5','23.7','33.8','42.7']);
});
test('different timings, breaker alone and excluded cards are not interchangeable',()=>{
  const cards=['a','b','c','d'].map(id=>({id,name:id}));
  const details=new Map(cards.map(({id},i)=>[id,{faces:[{cost:i?3:2,typeText:'クリーチャー',civilizationText:'火',race:'ドラゴン',
    abilityText:['このクリーチャーが出た時、カードを1枚引く。','','このクリーチャーが攻撃する時、カードを1枚引く。','このクリーチャーが出た時、カードを1枚引く。'][i]}]}]));
  const build=ids=>buildMatchups(cards,details,()=>['W・ブレイカー'],new Set(ids))('a',0,[]);
  assert.doesNotMatch(build('abc'),/入れ替え候補/);
  assert.match(build('abcd'),/入れ替え候補.*>d<\/a>/);
});
test('an unknown effect does not earn a trial count or a winning matchup',()=>{
  const card={id:'sample'},face={typeText:'呪文',cost:3,abilityText:''};
  const html=createPlaybook(new Map([[card.id,{limit:4}]]),new Map(),{},()=>[])(card,[face],[],[]);
  assert.match(html,/data-mode="unknown".*枚数は保留/);
  assert.doesNotMatch(html,/対戦例|試すなら/);
});

import {manaExchange,handExchange,forcedChoice,brandResponse,blockResponse} from './effect-guidance.mjs';
test('マナの入れ替えと純増、任意の回収を区別する',()=>{
  const put='自分の山札の上から4枚を、タップして自分のマナゾーンに置いてもよい。そうした場合、自分のマナゾーンから4枚、好きな順序で自分の山札の一番下に置く。';
  const balance=manaExchange(put);
  assert.equal(balance.delta,0);
  assert.equal(balance.optional,false);
  assert.match(balance.plan[2],/マナの枚数は元に戻る/);
  assert.equal(manaExchange(put.replace('から4枚を','から4枚目を')),null);
  const recover='自分の山札の上から1枚目をマナゾーンに置く。その後、カードを1枚、自分のマナゾーンから手札に戻してもよい。';
  assert.equal(manaExchange(recover).optional,true);
  assert.equal(manaExchange(recover.replace('1枚目','2枚')).delta,1);
});
test('手札収支と相手が選ぶ破壊の条件を読む',()=>{
  const line='カードを1枚引き、その後、自分の手札を1枚捨てる。';
  assert.match(handExchange(line)[2],/枚数は変わらない/);
  assert.match(handExchange(line.replace('1枚引き','2枚引き'))[2],/1枚増える/);
  assert.equal(handExchange('相手は、'+line),null);
  assert.match(forcedChoice('相手は自身のアンタップしているクリーチャーを1体選び、破壊する。')[0],/アンタップ中/);
  assert.equal(forcedChoice('相手のクリーチャーを1体選び、破壊する。'),null);
});
test('登場時・攻撃時と味方に与えるパワー強化を混同しない',()=>{
  const f={powerText:'6000'};
  assert.match(brandResponse(f,'このクリーチャーが出た時、',[]),/登場時に得た分/);
  assert.match(brandResponse(f,'このクリーチャーが攻撃する時、',[]),/攻撃前/);
  assert.equal(brandResponse({powerText:'6001'},'',[]),'');
  assert.match(blockResponse(f,'味方に「パワーアタッカー+3000」を与える。',[],8000),/届きません/);
  assert.match(blockResponse(f,'パワーアタッカー+3000',[],8000),/9000/);
});

import {reviewQueue} from './metrics.mjs';
test('検索の見直し候補は個別カードで取得済みの表示とクリックを使う',()=>{
  const row={path:'/cards/a/',impressions:100,clicks:20};
  assert.deepEqual(reviewQueue([row,{...row,path:'/cards/ranking/'},{...row,path:'/cards/b/',clicks:null}]),[row]);
});

import {compareMonths} from './metrics.mjs';
import {bulletin} from './updates.mjs';
import {initialTradeoff} from './playbook.mjs';
import {stockSummary} from './stock.mjs';

test('月別比較は共通の取得済みページだけを数え、未取得とゼロを区別する',()=>{
 const make=(month,n)=>({month,pages:[{path:'/guide/',views:n,clicks:0,impressions:1}],rakuten:{clicks:n,orders:0,confirmedYen:null}});
 const prev=make('2026-12',null),current=make('2027-01',22);
 const known=new Set(['/guide/']);
 const text=compareMonths(current,prev,known);
 assert.match(text,/閲覧（両月の取得済み 0ページ）　未集計/);
 assert.match(text,/注文　0件 → 0件/);
 assert.match(text,/確定報酬　未集計/);
 assert.throws(()=>compareMonths(current,make('2026-11',1),known));
 assert.throws(()=>compareMonths(current,{...prev,asOf:'2026-12-18'},known));
 assert.throws(()=>compareMonths(current,{...prev,rakuten:{...prev.rakuten,scope:'account'}},known));
});
test('月次検索CTRは表示とクリックを両月取得した同じページで集計し、表示0件と未集計を区別する',()=>{
  const known=new Set(['/guide/','/cards/','/decks/','/cards/ranking/']);
  const make=(month,rows)=>({month,rakuten:{clicks:null,orders:null,confirmedYen:null},
    pages:rows.map(([impressions,clicks],i)=>({path:[...known][i],views:null,impressions,clicks}))});
  const previous=make('2026-11',[[90,0],[10,1],[null,30],[300,null]]);
  const current=make('2026-12',[[10,3],[90,0],[40,30],[400,350]]);
  assert.match(compareMonths(current,previous,known),/検索CTR（両月とも表示・クリック取得済み 2ページ）　1.00% → 3.00%（\+2.00ポイント）/);
  assert.match(compareMonths(make('2026-12',[[5,0],[20,0]]),previous,known),/1.00% → 0.00%（-1.00ポイント）/);
  assert.match(compareMonths(make('2026-12',[[0,0]]),previous,known),/0.00% → 表示0件（比較不可）/);
  assert.match(compareMonths(make('2026-12',[[5,null]]),previous,known),/検索CTR（両月とも表示・クリック取得済み 0ページ）　未集計/);
});
test('楽天商品の前月比較は掲載元の範囲を明示し、両月に値がある商品番号だけを比較する',()=>{
  const make=(month,products)=>({month,pages:[],rakuten:{scope:'account',clicks:null,orders:null,confirmedYen:null,
    products:products.map(([id,clicks])=>({id,clicks}))}});
  const previous=make('2026-11',[['red',0],['blue',8],['unreported',null],['old',12]]);
  const current=make('2026-12',[['blue',0],['red',4],['unreported',3],['new',90]]);
  const result=compareMonths(current,previous,new Set());
  assert.match(result,/楽天（アカウント全体）のクリック数が増えた商品　red 0件 → 4件/);
  assert.match(result,/クリック数が減った商品　blue 8件 → 0件/);
  assert.doesNotMatch(result,/unreported|old|new/);
  assert.match(result,/確定報酬　未集計/);
  assert.match(compareMonths(current,make('2026-11',[]),new Set()),/比較できる商品なし/);
});
test('個別デッキの上位には比較記事・入口・一覧を含めない',()=>{
 const rows=['meta','starter','beginner','budget','meta/jokers','dm24-sd2'].map((slug,i)=>({path:'/decks/'+slug+'/',views:8-i,clicks:2}));
 for(const text of leaders(rows).slice(2)){
   assert.match(text,/meta\/jokers/);
   assert.match(text,/dm24-sd2/);
   assert.doesNotMatch(text,/starter|budget|beginner|meta\/ /);
 }
});
test('両月で測定したページの伸びと落ち込みを指標ごとに表示する',()=>{
 const rows=(month,data)=>({month,pages:data.map(([id,views,clicks])=>({path:'/cards/'+id+'/',views,clicks,impressions:100})),rakuten:{clicks:null,orders:null,confirmedYen:null}});
 const prev=rows('2026-11',[['a',7,0],['b',0,7],['c',null,4],['d',0,0]]);
 const next=rows('2026-12',[['a',0,5],['b',10,5],['c',500,null],['e',100,40]]);
 const text=compareMonths(next,prev,new Set([...prev.pages,...next.pages].map(p=>p.path)));
 assert.match(text,/閲覧数が増えたページ　\/cards\/b\/ 0件 → 10件/);
 assert.match(text,/閲覧数が減ったページ　\/cards\/a\/ 7件 → 0件/);
 assert.match(text,/検索クリック数が増えたページ　\/cards\/a\/ 0件 → 5件/);
 assert.match(text,/検索クリック数が減ったページ　\/cards\/b\/ 7件 → 5件/);
 assert.doesNotMatch(text,/\/cards\/[cde]\//);
});

test('お知らせには確認済みの対象と許可した状態だけを載せる',()=>{
 const release={date:'2026-12-19',id:'test',name:'test'};
 const issue={date:release.date,id:'T-01',title:'<確認>',note:'例',status:'確認中'};
 const render=arr=>bulletin({release,issues:arr},'/cards/test/','0.722.104');
 assert.match(render([issue]),/&lt;確認&gt;/);
 assert.throws(()=>render([issue,issue]));
 assert.throws(()=>render([{...issue,status:'未確認'}]));
 assert.throws(()=>render([{...issue,date:'2026-02-31'}]));
});
test('初手の比較は構築上限と掲載したメインの枚数に従う',()=>{
 assert.match(initialTradeoff(4,4,45),/45枚から.*30.4%から38.7%.*2.9%から5.5%/);
 assert.match(initialTradeoff(4,4,60),/60枚から.*23.3%から30.1%.*1.6%から3.2%/);
 assert.equal(initialTradeoff(4,4,NaN),'');
 assert.match(initialTradeoff(4),/3枚から4枚.*33.8%から42.7%.*3.6%から6.9%/);
 assert.equal(initialTradeoff(1,1),'');
 assert.doesNotMatch(initialTradeoff(2,2),/3枚/);
});
test('在庫確認の集計から未確認・売り切れ・停止・同名再録と用品を分離する',()=>{
 const cards=[{id:'a',name:'一',prints:['b']},{id:'c',name:'二',prints:['d','e']}];
 const verified=stockSummary(cards,new Set('abcdes'),new Set('d'),[['c','未確認'],['e','掲載停止候補']]);
 assert.deepEqual(verified,{names:1,editions:2,counts:{'未確認':1,'掲載停止候補':1}});
});

import {compareSearch} from './search-week.mjs';
test('週ごとの検索では2つの表記を区別し、未確認・0件・順位を混同しない',()=>{
 const base={target:'デュエマデッキラボ',impressions:10,clicks:1,position:3.5};
 const previous={from:'2026-12-01',to:'2026-12-07',rows:[base],final:true};
 const current={from:'2026-12-08',to:'2026-12-14',rows:[{...base,position:2.1},{...base,target:'デュエマ・デッキラボ',position:null,clicks:0,impressions:0}],final:true};
 const result=compareSearch({previous,current});
 assert.match(result,/デュエマデッキラボ\|3.5 → 2.1（-1.4）/);
 assert.match(result,/デュエマ・デッキラボ\|未確認 → 未確認\|未確認 → 0/);
 assert.match(result,/\/decks\/meta\/jokers\/\|未確認 → 未確認/);
 for(const change of [{final:false},{rows:[base,base]},{from:'2026-12-09',to:'2026-12-15'}])
  assert.throws(()=>compareSearch({previous,current:{...current,...change}}));
});

test('不具合の修正状況は同梱する対戦アプリの版に合わせる',()=>{
 const issue={date:'2026-12-21',id:'B-1',title:'カード処理',note:'手札を1枚捨てるように修正しました。',status:'修正済み',fixedIn:'0.722.105',pendingNote:'手札を2枚捨ててしまいます。'};
 const render=(version,change)=>bulletin({release:{date:issue.date,id:'demo',name:'demo'},issues:[{...issue,...change}]},'/cards/demo/',version);
 for(const version of ['0.721.120','0.722.99','0.722.104']){
  const body=render(version);
  assert(body.includes(issue.pendingNote)&&body.includes('data-fixed="false">対応中'));
  assert(!body.includes(issue.note));
 }
 for(const version of ['0.722.105','0.723.1','1.0.0']){
  const body=render(version);
  assert(body.includes(issue.note)&&body.includes('data-fixed="true">修正済み'));
  assert(!body.includes(issue.pendingNote));
 }
 assert.throws(()=>render('0.722.104',{pendingNote:''}));
 assert.throws(()=>render('0.722.105',{fixedIn:undefined}));
 assert.throws(()=>render('0.722.105-test'));
});

import {importMetrics,saveMetrics} from './metrics-import.mjs';
import {mkdtempSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('検索と閲覧を正規パスで突合し、対戦トップ・別ドメイン・共有URLの内容を残さない',()=>{
  const known=new Set(['/guide/','/cards/','/decks/']);
  const config={month:'2026-02',asOf:'2026-02-19',
    searchConsole:{from:'2026-02-17',date:'2026-02-18',impressions:4,clicks:1},
    search:{from:'2026-02-17',to:'2026-02-18',file:'search.csv'},
    views:{from:'2026-02-01',to:'2026-02-19',file:'views.csv'}};
  const files={'search.csv':['\uFEFF上位のページ,クリック数,表示回数,CTR,掲載順位',
    'https://duema-deck-lab.com/,1,4,25%,2.4','https://duema-deck-lab.com/cards/,0,3,0%,12.2',
    '"/guide/",1,3,33.3%,4','/cards/?q=secret,1,1,100%,2','/guide/#secret,0,1,0%,2',
    'https://secret.example/cards/,1,1,100%,1','/secret/,1,1,100%,2'].join('\r\n'),
    'views.csv':'path,views\n/cards/,0\n/decks/,"1,024"\n/guide/,\n/,600'};
  const {data,skipped}=importMetrics(config,known,f=>files[f]);
  assert.deepEqual(skipped,{views:1,search:5});
  assert.equal(data.pages.length,3);
  assert.doesNotMatch(JSON.stringify(data),/secret|600/);
  const summary=report(data,known);
  assert.match(summary,/ページ別検索 2026-02-17〜2026-02-18、閲覧 2026-02-01〜2026-02-19/);
  assert.match(summary,/検索表示 4件、クリック 1件/);
  assert(summary.includes('|/guide/|未集計|3|1|33.33%|4位|'));
  assert(summary.includes('|/decks/|1024|未集計|未集計|'));
  assert(summary.includes('|/cards/|0|3|0|0.00%|12.2位|'));
  assert.throws(()=>importMetrics({...config,asOf:undefined},known,f=>files[f]),/対象期間/);
  assert.throws(()=>importMetrics({...config,asOf:'2026-02-18'},known,f=>files[f]),/対象期間/);
});
test('月次CSVの不正な項目・重複・対象外の日付を検出する',()=>{
  const known=new Set(['/guide/']);
  const source={file:'test.csv',from:'2024-02-01',to:'2024-02-29'};
  const run=(csv,search=source)=>importMetrics({month:'2024-02',search},known,()=>csv);
  const good='Top pages,Clicks,Impressions,CTR,Position\n/guide/,0,0,,';
  assert.equal(run(good).data.pages[0].position,null);
  for(const csv of ['path,clicks,impressions,email','path,clicks,impressions\n/guide/,0,-1',
    'path,clicks,impressions\n/guide/,2,1','path,clicks,impressions\n"/guide/,0,1',
    'path,clicks,impressions\n/guide/,1,1,0','path,clicks,impressions\n/guide/,0,9007199254740992',
    good+'\nhttps://duema-deck-lab.com/guide/,0,1,0%,1',good.replace('0,0,,','0,1,105%,4'),
    good.replace('0,0,,','0,1,0%,0')])assert.throws(()=>run(csv));
  for(const fields of [{file:'../test.csv'},{to:'2024-02-30'},{from:'2024-02-02'},{user:'private'}])
    assert.throws(()=>run(good,{...source,...fields}));
});
test('商品ごとの注文と確定報酬は配布された集計だけで比較し、未確定報酬は加えない',()=>{
  const known=new Set();
  const make=(month,end,csv,scope='account')=>importMetrics({month,rakuten:{from:month+'-01',to:month+'-'+end,
    scope,provisionalYen:450,file:'items.csv'}},known,()=>'id,clicks,orders,confirmedYen\n'+csv).data;
  const prev=make('2026-11',30,'a,2,0,70\nb,7,,0');
  const next=make('2026-12',31,'a,,3,0\nb,0,1,');
  assert.match(report(next,known),/商品別注文.*\n- a　3件\n- b　1件/);
  assert.match(report(next,known),/商品別確定報酬.*\n- a　0円\n- b　未集計/);
  const diff=compareMonths(next,prev,known);
  assert.match(diff,/注文数が増えた商品　a 0件 → 3件/);
  assert.match(diff,/確定報酬が減った商品　a 70円 → 0円（-70円）/);
  assert.match(diff,/確定報酬　未集計/);
  assert.doesNotMatch(diff,/450|b 0円/);
  assert.throws(()=>make('2026-12',31,'a,2,3,0',''));
  assert.throws(()=>make('2026-12',31,'a,2,3.5,0'));
  assert.throws(()=>make('2026-12',31,'a,2,3,0\na,2,3,0'));
  assert.throws(()=>report({...next,rakuten:{...next.rakuten,products:[{id:'a',clicks:2,orders:-1}]}},known));
});
test('月次ファイルは非公開の新規ファイルに限定し、既存の値を保護する',t=>{
  const dir=mkdtempSync(join(tmpdir(),'guide-report-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const name='metrics-2026-11.private.json';
  saveMetrics(name,{month:'2026-11'},dir);
  assert.throws(()=>saveMetrics(name,{},dir),{code:'EEXIST'});
  assert.equal(statSync(join(dir,name)).mode&0o077,0);
  assert.equal(JSON.parse(readFileSync(join(dir,name))).month,'2026-11');
  for(const bad of ['../'+name,'metrics.json','public/'+name,'products.private.json'])assert.throws(()=>saveMetrics(bad,{},dir));
});

import {combatGuide} from './combat-guide.mjs';
test('攻撃先の制限と攻撃できる条件をカード面ごとに分ける',()=>{
  const read=abilityText=>combatGuide({typeText:'クリーチャー',abilityText});
  assert.equal(read('このクリーチャーは、相手プレイヤーを攻撃できない。').key,'creaturesOnly');
  assert.equal(read('このクリーチャーは、クリーチャーを攻撃できない。').key,'playerOnly');
  assert.equal(read('ブロッカーこのクリーチャーは攻撃することができない。').key,'none');
  assert.equal(read('相手のクリーチャーは自分を攻撃できない。'),null);
  assert.equal(read('このターン、「このクリーチャーは攻撃できない」とある味方の能力を無視する。'),null);
  assert.equal(combatGuide({typeText:'呪文',abilityText:'このクリーチャーは攻撃できない。'}),null);
  assert.match(read('このクリーチャーは攻撃できない。\n鬼タイム ：自分と相手のシールドの数が合計６つ以下なら、真上の▪️能力を無視する。').brief,/合計6つ以下/);
  assert.match(read('自分の墓地にカードが５枚以上なければ、このクリーチャーは攻撃できない。').choice,/5枚ちょうど/);
  assert.notEqual(read('自分の墓地にカードが5枚以上なければ、このクリーチャーは攻撃できない。').key,
    read('自分の墓地にクリーチャーが5体以上なければ、このクリーチャーは攻撃できない。').key);
});
test('バトル勝敗、ブロックする側とされる側、破壊やブレイクの前後を区別する',()=>{
  for(const [line,out] of [
    ['攻撃する時またはブロックした時','攻撃時・ブロック時'],
    ['攻撃する時または離れた時','攻撃時・場を離れた時'],
    ['攻撃された時、または相手に選ばれた時','攻撃された時または相手に選ばれた時'],
    ['バトルする時','バトルする時'],['バトルした時','バトルした時'],
    ['バトルに勝った時','バトルに勝った時'],['バトルに負けた時','バトルに負けた時'],
    ['ブロックされた時','ブロックされた時'],['ブロックした時','ブロック時'],
    ['攻撃された時','攻撃された時'],['破壊される時','破壊される時'],['破壊された時','破壊された時'],
    ['バトルゾーンを離れる時','場を離れる時'],['離れた時','場を離れた時'],
    ['シールドをブレイクする時','ブレイクする時'],['シールドをブレイクした時','ブレイクした時']
  ])assert.equal(timing('このクリーチャーが'+line+'、'),out,line);
  assert.equal(timing('このクリーチャーの攻撃の終わりに、'),'攻撃の終わり');
  assert.equal(timing('このクリーチャーの攻撃の終わりまで、パワーを+2000する。'),'');
  assert.equal(timing('自分の他のクリーチャーに「このクリーチャーがバトルに勝った時、カードを引く」を与える。'),'');
});

test('同コストの比較は同じ攻撃先を優先し、異なる場合は違いを説明する',()=>{
  const cards=['a','b','c'].map((id,i)=>({id,name:id,type:'クリーチャー',civ:'火',cost:3,race:'ドラゴン',power:5000-i*500,tags:['スピードアタッカー']}));
  const details=new Map(cards.map(({id},i)=>[id,{faces:[{typeText:'クリーチャー',cost:3,
    abilityText:'スピードアタッカー\nこのクリーチャーは、'+(i===1?'クリーチャー':'相手プレイヤー')+'を攻撃できない。'}]}]));
  const result=buildComparisons(cards,details);
  assert.equal(result.get('a').other.id,'c');
  assert.match(result.get('b').body,/このカードはクリーチャーを攻撃できません。比較先は相手プレイヤーを攻撃できません。/);
});

test('月間目標は紹介サイト全体のPVと同期間の楽天集計だけを比較する',()=>{
 const range={from:'2026-11-01',to:'2026-11-30'},known=new Set(['/guide/']);
 const rakuten={...range,scope:'decklab',clicks:150,orders:5,confirmedYen:750,provisionalYen:500};
 const config={month:'2026-11',views:{...range,total:3000},rakuten};
 const summary=c=>report(importMetrics(c,known,()=>'path,views\n/guide/,77').data,known);
 assert.match(summary(config),/5.00%.*3.33%/);
 assert.match(summary(config),/計測ID decklab.*750円 ／ 1,000円/);
 assert.doesNotMatch(summary({...config,rakuten:{...rakuten,scope:'account'}}),/5.00%|計測ID decklab/);
 assert.match(summary({...config,views:{...range,file:'top.csv'}}),/紹介サイトPV　未集計/);
 assert.match(summary({...config,asOf:range.to,rakuten:{...rakuten,to:'2026-11-28'}}),/期間未確認または不一致/);
 assert.throws(()=>summary({...config,views:{...range,total:76,file:'top.csv'}}));
 assert.throws(()=>summary({...config,views:{...range,total:-2}}));
});

test('デッキ別の購入リンクは同名絵柄を重複して消費せず、完全一致とリストの調整も尊重する',async()=>{
 const {deckNeed}=await import('./assets/shopping.js');
 const cards=[{id:'a',prints:['b','c']}],hash='#a:2,b:1';
 assert.deepEqual(deckNeed(cards,hash,{b:1,c:1},false),{count:1,types:1});
 assert.deepEqual(deckNeed(cards,hash,{b:1,c:1},true),{count:2,types:1});
 assert.equal(deckNeed(cards,hash,{},true,{a:2,b:1}).count,0);
 const {compareOptions}=await import('./assets/options.js');
 const one={id:'fire',name:'A',cost:'2',civ:'火',type:'呪文',prints:[]};
 const two={...one,id:'water',name:'B',civ:'水'},three={...one,id:'other',name:'C'};
 const index=new Map([one,two,three].map(x=>[x.id,x]));
 const html=compareOptions({card:one,id:'fire',missing:1},{},[],index,[],{water:1,other:2});
 assert.match(html,/所持 2枚/);assert.doesNotMatch(html,/water/);
});
