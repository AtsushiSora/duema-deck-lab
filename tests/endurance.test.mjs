import test from 'node:test';
import assert from 'node:assert/strict';
import {e,data,details,snapshot,PRESETS} from './target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {offlineDecks} from '../dist/offline-decks.js';
import {startRun,deckBest,nextOpponent,updateRun,finishRun,readBook,saveBook} from '../dist/endurance.js';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {gameOutcome} from '../dist/game-outcome.js';
import {newManualUI,manualScreenHTML} from '../dist/manual-ui.js';
import {validateBattleResume} from '../dist/app-updates.js';

const start=()=>startRun({},PRESETS[0],offlineDecks,'challenge');
const match=({run})=>({manualGame:'game-'+run.attempt,endurance:{id:run.id,attempt:run.attempt},state:{actions:0,winner:null}});
const record=(book,b)=>updateRun(book,b,gameOutcome(b.state),encodeBattleData);

test('event and lab decks have legal, supported lists and identifiable sources',()=>{
 const registry=createCatalogue(snapshot,data.cards,details);
 assert.equal(new Set(offlineDecks.map(d=>d.id)).size,51);
 assert.equal(offlineDecks.filter(d=>d.source).length,38);
 assert.equal(offlineDecks.filter(d=>!d.source).length,13);
 for(const d of offlineDecks){
  assert.equal(d.cards.reduce((n,c)=>n+c.count,0),40,d.name);
  assert.deepEqual([...registry.validate(d),...e.validateDeck(d)],[],d.name);
  assert.equal(registry.coverage(d).supported,40);
  if(d.source)assert.match(d.url,/^https:\/\//);
  else assert.ok(d.cards.filter(c=>c.id.startsWith('dm26rp4-')).reduce((n,c)=>n+c.count,0)>=12);
 }
});
test('every game can repeat a deck, including game 101, and uses one independent draw',()=>{
 let draws=0;
 const random=()=>{draws++;return draws<=103?0:.999999;};
 let book=startRun({},PRESETS[0],offlineDecks,'challenge',random);
 for(let i=0;i<105;i++){
  assert.equal(nextOpponent(book.run).id,offlineDecks[i<103?0:offlineDecks.length-1].id);
  const b=match(book);
  book=record(book,b);b.state.winner=0;book=updateRun(book,b,'win',encodeBattleData,random);
  assert.equal(draws,i+2);
  assert.equal(book.run.wins,i+1);assert.equal(book.best.wins,i+1);
  assert.equal(record(book,b),book);
 }
 const final=match(book);
 book=record(book,final);final.state.winner=1;book=record(book,final);
 assert.equal(book.run,null);assert.equal(book.last.wins,105);
 assert.equal(book.last.retired,false);assert.equal(book.best.wins,105);
 assert.equal(record(book,final),book);
});
test('draws reroll and forced rematches retain the opponent, defeat and retirement end the run',()=>{
 let book=start();
 let rival=nextOpponent(book.run);
 assert.throws(()=>startRun(book,PRESETS[1],offlineDecks,'replace'));
 for(const outcome of ['draw','rematch','unresolved','mutual-loss']){
  const b=match(book);
  book=record(book,b);
  const slot=book.run.slot===0?1:0;
  book=updateRun(book,b,outcome,encodeBattleData,()=>slot/offlineDecks.length);
  if(outcome==='draw'){assert.notEqual(nextOpponent(book.run),rival);rival=nextOpponent(book.run);}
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
 restored.run.slot=restored.run.pool.length;raw=JSON.stringify(restored);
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

test('old cycles resume at the saved opponent, then switch to independent draws and keep ten best results',()=>{
 const old=start();delete old.run.slot;old.run.index=4;old.run.order=offlineDecks.map((_,i)=>i);
 let book=readBook({getItem:()=>JSON.stringify(old)});
 assert.equal(nextOpponent(book.run).id,offlineDecks[4].id);
 const b=match(book);b.state.winner=0;
 book=updateRun(book,b,'win',encodeBattleData,()=>0);
 assert.equal(nextOpponent(book.run).id,offlineDecks[0].id);
 assert.equal(book.run.order,undefined);
 for(let i=0;i<12;i++)book=finishRun({...book,run:{...old.run,wins:i}},true);
 assert.deepEqual(book.records.map(r=>r.wins),[11,10,9,8,7,6,5,4,3,2]);
});

test('history keeps the original rival through draws, repeats, reloads and the final loss',()=>{
 let book=start();
 for(let i=0;i<32;i++){
  const b=match(book),opponent=nextOpponent(book.run).name;
  b.state.winner=i===31?1:i?0:null; b.state.turn=7; b.state.first=i%2;
  book=updateRun(book,b,i?'win':'draw',encodeBattleData,()=>0);
  assert.equal(book.history[0].opponent,opponent);
  assert.equal(book.history[0].personalBest,i>0&&i<31);
  assert.equal(book.history[0].turn,7);
  assert.equal(book.history[0].first,i%2);
  assert.equal(updateRun(book,b,'win',encodeBattleData),book);
  book=readBook({getItem:()=>JSON.stringify(book)});
  if(!i)assert.equal(book.history[0].result,'引き分け');
 }
 assert.equal(book.history.length,30);
 assert.equal(book.history[0].result,'敗北');
 assert.equal(book.best.wins,30);
});

test('streak records follow the exact deck across renaming and retirement',()=>{
 const book=start(),b=match(book);
 b.state.winner=0;
 const next=updateRun(book,b,'win',encodeBattleData);
 const d=structuredClone(book.run.deck);d.name='renamed';d.cards.reverse();
 assert.equal(deckBest(finishRun(next,true),d),1);
 d.cards[0].count++;
 assert.equal(deckBest(next,d),0);
 const loss=match(next);loss.state.winner=1;loss.state.reason='山札切れ';
 assert.equal(updateRun(next,loss,'win',encodeBattleData).last.reason,'山札切れ');
});
test('streak trends ignore draws in the win rate and group repeated defeats',async()=>{
 const {streakReport}=await import('../dist/endurance.js');
 const loss={result:'敗北',opponent:'火'};
 assert.equal(streakReport([{result:'引き分け'}]).rate,null);
 assert.equal(streakReport([loss]).opponent,null);
 assert.deepEqual(streakReport([loss,null,loss,{result:'勝利'},{result:'引き分け'}]),{wins:1,losses:2,draws:1,rate:33,opponent:'火',count:2});
});
