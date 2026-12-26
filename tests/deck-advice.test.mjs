import test from 'node:test';
import assert from 'node:assert/strict';
import {e,PRESETS,data,snapshot,details} from './target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {extraDeckKeys} from '../dist/deck-format.js';
import {deckAdvice,swapDeck,comparisonRows} from '../dist/deck-advice.js';
import {adviceHTML,comparisonHTML} from '../dist/deck-advice-ui.js';
import {createCardArt} from '../dist/card-art.js';
import {prepareDeckCopy} from '../dist/deck-copy.js';
import {guideURL} from '../dist/guide-link.js';

const reg=createCatalogue(snapshot,data.cards,details);
const environment=resolveEnvironmentDecks(reg);
function run(deck=PRESETS[0],opponent=PRESETS[1],overrides={}){
 const stats={total:10,wins:7,losses:3,rate:.7,earlyCreatures:5,cards:{},...overrides};
 return {id:'analysis',deck,stats,results:[{opponent,stats}]};
}
const copies=(deck,id)=>reg.resolveRows(deck.cards).find(x=>x.id===id)?.count||0;
const swap=(deck,idea)=>swapDeck(deck,idea.add.id,idea.out.id,reg);

test('automatic advice gives distinct legal alternatives without changing the recorded deck',()=>{
 for(const deck of [...PRESETS,...environment]){
  const original=structuredClone(deck);
  const ideas=deckAdvice(run(deck),reg);
  assert.ok(ideas.length>=1&&ideas.length<=3,deck.name);
  assert.equal(new Set(ideas.map(x=>x.add.id)).size,ideas.length);
  assert.deepEqual(ideas,deckAdvice(run(deck),reg));
  for(const idea of ideas){
   assert.ok(idea.context&&idea.reason&&idea.cut&&idea.trade);
   const next=swap(deck,idea);
   assert.deepEqual(reg.validate(next),[]);
   assert.deepEqual(e.validateDeck(next),[]);
   assert.equal(next.cards.reduce((n,x)=>n+x.count,0),40);
   assert.equal(next.historicalId,undefined);
   assert.equal(copies(next,idea.add.id),idea.add.count+idea.amount);
   for(const x of idea.cuts)assert.equal(copies(next,x.id),x.count-x.amount);
   for(const zone of extraDeckKeys)assert.deepEqual(next[zone],deck[zone]);
   if(idea.kind==='early')assert.ok(idea.add.early&&idea.cuts.some(x=>!x.early));
   if(idea.kind==='guard')assert.ok(idea.add.trigger&&idea.cuts.some(x=>!x.trigger));
  }
  assert.deepEqual(deck,original);
 }
});

test('historical lists shed all exceptions together, including multiple excess cards',()=>{
 const deck=environment.find(d=>d.historicalId&&d.cards.filter(x=>reg.get(x.id).limit<x.count).length>1);
 const idea=deckAdvice(run(deck),reg)[0];
 assert.equal(idea.cuts.length,2);
 assert.equal(idea.amount,4);
 assert.match(idea.cut,/殿堂/);
 for(const x of idea.cuts)assert.equal(copies(swap(deck,idea),x.id),x.c.limit);
});

test('bad data, illegal additions and unavailable cuts cannot become saved copies',()=>{
 const d=PRESETS[0];
 assert.deepEqual(deckAdvice(run({...d,cards:[]}),reg),[]);
 assert.deepEqual(deckAdvice(run(d,{...d,cards:[]}),reg),[]);
 assert.deepEqual(deckAdvice(run(d,d,{total:0}),reg),[]);
 for(const id of ['unknown','dm01-100','dm23bd4-010','dm01-095'])
  assert.equal(swapDeck(d,id,'dm01-095',reg),null);
 assert.equal(swapDeck(d,'dm06-110','dm01-052',reg),null);
});

test('early use, opponent pressure and opening risk inform suggestions',()=>{
 const d=PRESETS[0];
 const pressure=deckAdvice(run(d,d,{wins:2,losses:8}),reg);
 assert.equal(pressure[0].kind,'guard');
 const next=swapDeck(d,'dm06-110','dm01-097',reg);
 const more=deckAdvice(run(next,d,{cards:{'dm01-097':{count:6,wins:4}}}),reg).find(x=>x.kind==='support');
 assert.equal(more.add.id,'dm01-097');
 assert.match(more.reason,/6戦/);
 const early=pressure.find(x=>x.kind==='early');
 const before=run(d),after=run(swap(d,early),d,{wins:8,losses:2,rate:.8,earlyCreatures:7});
 const rows=comparisonRows(before,after,reg);
 assert.deepEqual(rows.map(r=>r.slice(1)),[['70.0%','80.0%'],['50.0%','70.0%'],['2.4%','1.8%']]);
 assert.match(comparisonHTML(before,after,reg),/\+10.0ポイント/);
 assert.doesNotMatch(comparisonHTML(before,run(d,d,{wins:0,losses:0}),reg),/ポイント|NaN/);
});

test('saving a recommendation twice reuses the copy and retains the original',()=>{
 const deck=PRESETS[0],source={...swap(deck,deckAdvice(run(deck),reg)[0]),name:'改良版'};
 const first=prepareDeckCopy([deck],source,reg,{id:'new'});
 assert.ok(!first.alreadyExists);
 const second=prepareDeckCopy([deck,first.deck],source,reg,{id:'duplicate'});
 assert.ok(second.alreadyExists);
 assert.equal(second.deck.id,'new');
 assert.notDeepEqual(deck.cards,first.deck.cards);
});

test('results show the card pair, a small-sample caution and only the public guide destination',()=>{
 const images=createCardArt(),cfg={registry:reg,art:id=>images.html(reg.get(id)),esc:x=>String(x).replaceAll('<','&lt;'),hostname:'duema-deck-lab.com',canCompare:true};
 const r=run(PRESETS[0],{...PRESETS[1],name:'<img onerror=bad>'});
 const page=adviceHTML(r,cfg);
 assert.match(page,/参考案/);
 assert.match(page,/data-card-image/);
 assert.match(page,/&lt;img onerror/);
 const lists=[...page.matchAll(/class="advice-list" href="([^"]+)"/g)];
 const ideas=deckAdvice(r,reg);
 assert.equal(lists.length,ideas.length);
 for(const [i,[,href]] of lists.entries()){
  const url=new URL(href),idea=ideas[i];
  assert.equal(url.origin+url.pathname,'https://duema-deck-lab.com/decks/list/');
  assert.equal(url.search,'');
  const rows=new Map(url.hash.slice(1).split(',').map(pair=>pair.split(':')));
  assert.equal(Number(rows.get(idea.add.id)),idea.add.count+idea.amount);
 }
 assert.doesNotMatch(page,/rakuten|<img onerror/);
 for(const idea of deckAdvice(r,reg))assert.ok(page.includes('https://duema-deck-lab.com/cards/'+idea.add.id+'/'));
 assert.doesNotMatch(adviceHTML(r,{...cfg,hostname:'other.test'}),/購入先/);
 assert.match(adviceHTML(r,{...cfg,busy:true}),/advice-save" disabled/);
 assert.doesNotMatch(adviceHTML(r,{...cfg,busy:true}),/advice-list/);
 assert.equal(guideURL('battle','dm06-110',null,cfg.hostname),'');
});

test('reviews show public finishing plays, per-game counts and no retail link in manual games',()=>{
 const r=run(),s=e.createGame([r.deck,r.results[0].opponent],{seed:9});
 const id=PRESETS[1].cards[0].id;
 s.winner=1;s.reason='決着';
 s.log=[{type:'draw',cardId:id,text:'hidden draw',player:1,round:2},
  {type:'attack',cardId:id,player:1,round:4},{type:'finish',cardId:id,player:1,round:4}];
 s.metrics[1].played[id]=3;
 const sample=e.runSummary(s);
 assert.deepEqual(sample.moments,[{type:'finish',round:4,player:1,id}]);
 r.results[0].samples=[sample];r.manual=true;
 const html=adviceHTML(r,{registry:reg,esc:String,art:()=>'',hostname:'duema-deck-lab.com'});
 assert.match(html,/4ターン目 ・ 相手の決着/);
 assert.match(html,/1戦中1戦/);
 assert.match(html,/review-save/);
 assert.doesNotMatch(html,/hidden draw|購入先|advice-save|advice-list/);
});

test('observed early attacks prioritize legal defensive suggestions, not an assumed loss cause',()=>{
 const r=run();
 r.results[0].samples=[{winner:1,moments:[{type:'attack',player:1,round:3}]}];
 const pick=deckAdvice(r,reg)[0];
 assert.equal(pick.kind,'guard');
 assert.match(pick.reason,/4ターン目までに攻撃/);
 assert.deepEqual(reg.validate(swap(r.deck,pick)),[]);
 r.results[0].samples[0].moments[0].player=0;
 assert.ok(deckAdvice(r,reg).every(x=>!x.reason.includes('4ターン目までに攻撃')));
});

test('reviews choose a consistently difficult opponent and distinguish counts from loss samples',()=>{
 const r=run(),a={...r.results[0],stats:{wins:95,losses:5}};
 const b={...a,opponent:{...a.opponent,name:'<攻め>'},stats:{wins:1,losses:4},samples:[{winner:1,reason:'決着',moments:[{player:1,round:3,type:'attack'}]}]};
 r.results=[a,b];
 const page=adviceHTML(r,{registry:reg,esc:s=>String(s).replaceAll('<','&lt;'),art:()=>'',hostname:'localhost'});
 assert.match(page,/1勝 4敗 ・ 勝率20%/);
 assert.match(page,/敗戦例が1戦/);
 assert.doesNotMatch(page,/<攻め>/);
 assert.match(comparisonHTML(r,r,reg),/&lt;攻め&gt;/);
});
