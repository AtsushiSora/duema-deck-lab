import test from 'node:test';
import assert from 'node:assert/strict';
import {e,data,details,snapshot,PRESETS} from './target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {offlineDecks} from '../dist/offline-decks.js';
import {startRun,nextOpponent,updateRun,finishRun,readBook,saveBook} from '../dist/endurance.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {gameOutcome} from '../dist/game-outcome.js';
import {newManualUI,manualScreenHTML} from '../dist/manual-ui.js';
import {validateBattleResume} from '../dist/app-updates.js';

const start=()=>startRun({},PRESETS[0],offlineDecks,'challenge');
const match=({run})=>({manualGame:'game-'+run.attempt,endurance:{id:run.id,attempt:run.attempt},state:{actions:0,winner:null}});
const record=(book,b)=>updateRun(book,b,gameOutcome(b.state),encodeBattleData);

test('event and lab decks have legal, supported lists and identifiable sources',()=>{
 const registry=createCatalogue(snapshot,data.cards,details);
 assert.equal(new Set(offlineDecks.map(d=>d.id)).size,17);
 assert.equal(offlineDecks.filter(d=>d.source).length,12);
 assert.equal(offlineDecks.filter(d=>!d.source).length,5);
 for(const d of offlineDecks){
  assert.equal(d.cards.reduce((n,c)=>n+c.count,0),40,d.name);
  assert.deepEqual([...registry.validate(d),...e.validateDeck(d)],[],d.name);
  assert.equal(registry.coverage(d).supported,40);
  if(d.source)assert.match(d.url,/^https:\/\//);
  else assert.ok(d.cards.filter(c=>c.id.startsWith('dm26rp4-')).reduce((n,c)=>n+c.count,0)>=12);
 }
});
test('streaks continue past 100 with no repeat within a cycle or across the boundary',()=>{
 let book=start(),previous,seen=new Set();
 for(let i=0;i<105;i++){
  const rival=nextOpponent(book.run).id,b=match(book);
  if(i%offlineDecks.length===0)seen.clear();
  assert.ok(!seen.has(rival));assert.notEqual(rival,previous);
  previous=rival;seen.add(rival);
  book=record(book,b);b.state.winner=0;book=record(book,b);
  assert.equal(book.run.wins,i+1);assert.equal(book.best.wins,i+1);
  assert.equal(record(book,b),book);
 }
 const final=match(book);
 book=record(book,final);final.state.winner=1;book=record(book,final);
 assert.equal(book.run,null);assert.equal(book.last.wins,105);
 assert.equal(book.last.retired,false);assert.equal(book.best.wins,105);
 assert.equal(record(book,final),book);
});
test('draws and forced rematches retain the opponent, defeat and retirement end the run',()=>{
 let book=start();
 const rival=nextOpponent(book.run);
 assert.throws(()=>startRun(book,PRESETS[1],offlineDecks,'replace'));
 for(const outcome of ['draw','rematch','unresolved','mutual-loss']){
  const b=match(book);
  book=record(book,b);
  book=updateRun(book,b,outcome,encodeBattleData);
  if(outcome==='mutual-loss')assert.equal(book.run,null);
  else{assert.equal(nextOpponent(book.run),rival);assert.equal(book.run.wins,0);}
 }
 const retired=finishRun(start(),true);
 assert.equal(retired.last.retired,true);assert.equal(retired.run,null);
});
test('the current hand and actions survive storage, stale tabs and failed writes cannot replace progress',()=>{
 let raw=null;
 const storage={getItem:()=>raw,setItem:(_,text)=>{raw=text;}};
 const book=saveBook(storage,{},start()),b=match(book);
 b.decks=[book.run.deck,nextOpponent(book.run)];
 b.state=e.createGame(b.decks,{seed:105,first:0});
 const saved=saveBook(storage,book,record(book,b)),restored=readBook(storage);
 const resumed=decodeBattleData(restored.run.checkpoint);
 validateBattleResume(resumed,e.ENGINE_VERSION,e.getLegalActions);
 assert.deepEqual(e.getLegalActions(resumed.state),e.getLegalActions(b.state));
 assert.deepEqual(resumed.state.players[0].hand.map(x=>x.uid),b.state.players[0].hand.map(x=>x.uid));
 assert.equal(record(saved,b),saved);
 assert.throws(()=>saveBook(storage,book,finishRun(book,true)),/別の画面/);
 assert.throws(()=>saveBook({...storage,setItem(){throw Error();}},saved,finishRun(saved,true)),/空き容量/);
 assert.deepEqual(readBook(storage),restored);
 restored.run.order.fill(0);raw=JSON.stringify(restored);
 assert.throws(()=>readBook(storage),/保存記録/);
});
test('endurance results offer the next game only after a win, with no deck swap buttons',()=>{
 const state=e.createGame([PRESETS[0],offlineDecks[0]],{seed:41}),ui=newManualUI();
 for(const winner of [0,1]){
  state.winner=winner;state.reason='決着';
  ui.endurance={wins:6,best:6,ended:winner===1,next:'次の相手'};
  const html=manualScreenHTML(state,ui,{art:()=>'',icon:()=>'',displayCard:()=>''});
  assert.match(html,winner===0?/第7戦に進む/:/挑戦終了 ・ 6連勝/);
  assert.equal(html.includes('endurance-next'),winner===0);
  assert.doesNotMatch(html,/manual-change-deck|manual-random-opponent|battle-again/);
 }
});
