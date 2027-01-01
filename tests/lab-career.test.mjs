import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCareer,storeCareer,rememberDeck,arrangeDecks,moveDeck,commonPairs,recordCareer,cpuRank,rankedOpponent,careerMatch,careerSummary,sampleHand,boardCounts} from '../dist/lab-career.js';
import {legendDrawBonus} from '../dist/legend-strategy.js';
const row={id:'A',deck:'mine',opponent:'test',ranked:true,winner:0,turn:3,ownTurns:3,shields:0};
test('local ranks change once per finished ranked match, protect zero and retain achievements',()=>{
 let d=loadCareer(null);
 for(let i=0;i<16;i++)d=recordCareer(d,{...row,id:String(i)});
 assert.equal(cpuRank(d.points).name,'マスター');
 assert.equal(recordCareer(d,{...row,id:'15'}),d);
 d=recordCareer(d,{...row,winner:1},{streak:10});
 assert.equal(d.points,385);
 assert.equal(cpuRank(d.points).name,'プラチナ');
 for(const id of ['first','master','five','ten','comeback','fast'])assert.ok(d.achievements.includes(id));
 assert.equal(recordCareer(d,{...row,id:'B',ranked:false}).points,385);
 assert.equal(recordCareer(d,{...row,id:'C',winner:null}).points,385);
 assert.equal(recordCareer(loadCareer(),{...row,winner:1}).points,0);
 assert.deepEqual(rankedOpponent({environment:[1,2],beginner:[3]},400,x=>x!==1,()=>0),2);
});
test('storage is bounded, tolerates unavailability and never writes account data',()=>{
 let v;const store={setItem:(k,x)=>{assert.equal(k,'duema-local-play-v1');v=x},getItem:()=>v};
 let d=loadCareer(store);
 for(let i=0;i<215;i++)d=recordCareer(d,{...row,id:String(i)});
 assert.ok(storeCareer(store,d));
 assert.equal(loadCareer(store).games.length,200);
 assert.equal(storeCareer(null,d),false);
 assert.equal(loadCareer({getItem:()=>'{'}).points,0);
 assert.equal(loadCareer({getItem:()=>{throw Error()}}).games.length,0);
});
test('favorites remain pinned during drag and keyboard changes and recent decks are unique',()=>{
 const decks=[{id:'1'},{id:'2',favorite:true},{id:'3'}],d=loadCareer();
 assert.equal(moveDeck(d,decks,'1','2'),d);
 const m=moveDeck(d,decks,'3','1');
 assert.deepEqual(arrangeDecks(decks,m.order).map(d=>d.id),['2','3','1']);
 assert.deepEqual(['1','2','3','4','2'].reduce(rememberDeck,m).recent,['2','4','3']);
});
test('companion suggestions require multiple distinct lineups and skip existing cards',()=>{
 const deck=(...ids)=>({cards:ids.map(id=>({id}))});
 assert.deepEqual(commonPairs(deck('a'),[deck('a','b'),deck('b','a'),deck('a','c','b')]),[{id:'a',other:'b',n:2}]);
});
test('charge observations respect undo, aggregate only measured samples and separate going first from second',()=>{
 const state={actions:0,active:0,turn:1,first:0,winner:0,phase:'charge',players:[{turns:1,hand:[{}],shields:[]}],log:[{type:'break',round:1,text:'ブレイク'}]};
 const b={state,manualGame:'x',decks:[{id:'d'}]};
 sampleHand(b,{kind:'skip',player:0});
 sampleHand(b,{kind:'charge',player:0});
 assert.equal(b.handSamples.length,1);
 const x=careerMatch(b,{recipe:'list',opponent:'A',turn:2});
 assert.equal(x.early,false);assert.equal(x.low,true);assert.equal(x.highlights.length,1);
 const s=careerSummary([x,{...x,winner:1,first:1,turn:6,early:null}]);
 assert.equal(s.average,'4.0');assert.match(s.first,/100%/);assert.match(s.second,/^0%/);assert.equal(s.early,'0 / 1戦');assert.equal(s.rivals[0].losses,1);
});
test('report includes counts only, never raw IDs, player names, hidden cards or log',()=>{
 const p={name:'secret',hand:[{uid:'hidden'}],deck:[{cardId:'hidden'}],shields:[{name:'secret'}]};
 const txt=boardCounts({state:{players:[p,p],log:[{text:'secret'}]}});
 assert.match(txt,/手札1/);assert.match(txt,/相手/);assert.doesNotMatch(txt,/secret|hidden/);
});
test('dual-civilization CPU seeks missing colors and refills a depleted hand',()=>{
 const candidate={id:'dm01-080',faces:[{cost:3,type:'creature',civilizations:['水']}]};
 const p={heroId:'lab-surf',mana:3,hand:[],manaCards:[],battle:[]};
 assert.ok(legendDrawBonus(candidate,p)>legendDrawBonus(candidate,{...p,manaCards:candidate.faces}));
});

import {personalBest,recipeComparison} from '../dist/lab-career.js';
test('recipe rates isolate each deck, skip draws and withhold deltas for missing matches',()=>{
 const games=[0,1,0,null].map((winner,i)=>({...row,winner,recipe:i<2?'old':'now'}));
 games.push({...row,deck:'other',winner:1,recipe:'now'});
 assert.deepEqual(recipeComparison(games,'mine','old','now'),{before:'50%（1勝1敗）',after:'100%（1勝0敗）',delta:50});
 assert.equal(recipeComparison(games,'mine','missing','now').delta,null);
 assert.equal(recipeComparison(games,'mine','now','now').delta,null);
});
test('best streak resets on a draw and fastest excludes losses and unrecorded turns',()=>{
 const games=[0,0,null,0,1].map((winner,i)=>({...row,turn:5-i,winner}));
 assert.deepEqual(personalBest(games),{best:2,fastest:games[3]});
 assert.deepEqual(personalBest([{...row,turn:0}]),{best:1,fastest:null});
});
