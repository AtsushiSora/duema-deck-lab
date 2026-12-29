import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {e,PRESETS,data,details,snapshot} from './target-fixture.mjs';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveChampions,isOriginalChampion} from '../dist/champions.js';
import {resolveStarter25Decks} from '../dist/starter25.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {PHOTO_RECENT_DECKS} from '../tools/fixtures/photo-october-decks.js';
import {recordManualResult} from '../dist/opponent-progress.js';
import {conquestStatus,conquestProgress,rememberOpponent,recentOpponents,sortLibrary,libraryCategories,librarySources,libraryIndex,libraryProfile,libraryScore,libraryMatches} from '../dist/deck-library.js';
import {deckTactic,tacticalKeep} from '../dist/strategic-ai.js';
import {opponents} from '../dist/weekly-practice.js';
const registry=createCatalogue(snapshot,data.cards,details);
const signature=d=>JSON.stringify(registry.resolveRows(d.cards).sort((a,b)=>a.id.localeCompare(b.id)));
const champions=resolveChampions(JSON.parse(await readFile(new URL('../dist/champion-decks.json',import.meta.url))),registry).records.filter(r=>r.playable&&isOriginalChampion(r));
const saved={decks:[{...PRESETS[0],id:'same',favorite:true}],friends:[{...PRESETS[0],id:'same'}]};
const args={environment:resolveEnvironmentDecks(registry),starter:resolveStarter25Decks(registry),beginner:PRESETS,characters:[],champions,saved,signature};
const groups=librarySources(args);
const index=libraryIndex(groups,signature);
test('the library preserves official lists and annotates exactly matching weekly results',()=>{
 assert.deepEqual(Object.values(groups).map(a=>a.length),[62,13,33,38,25,0,3,1,1]);
 for(const d of Object.values(groups).flat()){
  assert.equal(d.cards.reduce((s,r)=>s+r.count,0),40);
  assert.deepEqual(registry.validate(d),[],d.name);
  assert.equal(registry.coverage(d).unsupported,0);
  const profile=libraryProfile(d,registry.get);
  assert.ok(profile.plan&&profile.risk&&profile.colors.length,d.name);
 }
 assert.equal(groups.environment.filter(d=>d.weekly).length,opponents.length);
 for(const row of opponents){
  const d=groups.environment.find(d=>d.weekly===row.slug);
  assert.equal(signature(d),signature(row));
  assert.equal(d.weeklyAdvice,row.counter);
 }
 assert.equal(libraryCategories.some(([id])=>id==='sample'),false);
 assert.equal('sample' in groups,false);
 const removed=PHOTO_RECENT_DECKS.map(d=>d.id);
 assert.equal(libraryIndex(groups,signature,removed).some(r=>r.aliases.some(id=>removed.includes(id))),false);
});
test('public copies share one favorite and event provenance, private copies stay separate',()=>{
 const shared=index.filter(r=>r.groups.includes('environment')&&r.groups.includes('champion'));
 assert.equal(shared.length,2);
 for(const row of shared){
  assert.ok(row.deck.historicalId);
  assert.ok(row.sources.every(s=>s.url.startsWith('https://')));
  assert.ok(libraryIndex(groups,signature,[row.aliases.at(-1)]).find(x=>x.id===row.id).favorite);
 }
 assert.equal(index.filter(r=>r.collection).length,2);
 assert.deepEqual(index.filter(r=>r.favorite).map(r=>r.id),['mine:same']);
});
test('filters and rate follow the selected forty, preserve draws and reflect changes',()=>{
 const row=index[0],mine=PRESETS[0];
 let results={};
 for(const [i,winner] of [0,1,1,null].entries()){
  results=recordManualResult(results,{manualGame:'g'+i,decks:[mine,row.deck],state:{winner,draw:winner===null}},registry);
 }
 const score=libraryScore(row,{...mine,id:'clone'},results,registry);
 assert.deepEqual(score,{wins:1,losses:2,draws:1,games:4,rate:33});
 assert.equal(libraryScore(row,PRESETS[1],results,registry).games,0);
 const profile=libraryProfile(row.deck,registry.get);
 const item={...row,profile,score};
 assert.ok(libraryMatches(item,{record:'behind',color:profile.colors[0],year:'2026',level:profile.level,style:profile.style}));
 for(const filters of [{record:'unplayed'},{year:'2000'},{level:'other'},{style:'other'},{color:'other'}])assert.ok(!libraryMatches(item,filters));
});

test('each reviewed media recipe is playable and distinct from the original catalog',()=>{
 const media=index.filter(r=>r.groups.includes('media'));
 assert.equal(media.length,33);
 for(const row of media){
  assert.deepEqual(row.groups,['media']);
  assert.equal(row.deck.format,'original');
  assert.deepEqual(e.validateDeck(row.deck),[]);
  assert.ok(row.sources.every(s=>s.url.startsWith('https://')));
  assert.equal(row.sources.length,row.mediaType==='video'?2:1);
  assert.match(row.sources[0].label,/202[3456]\/\d{2}\/\d{2} (公開|更新|製品発売)/);
  assert.ok(row.deck.plan.length>=25);
  assert.equal(row.deck.tournament,undefined);
 }
});

test('library prioritizes recent unique opponents, additions, actual event finishes or decided win rates',()=>{
 let value;const storage={setItem:(_,v)=>value=v,getItem:()=>value};
 for(const key of ['a','b','c','d','b'])rememberOpponent(storage,key);
 assert.deepEqual(recentOpponents(storage),['b','d','c']);
 const rows=['準優勝','優勝',''].map((source,i)=>({deck:{source,added:i},groups:['environment'],recent:[-1,0,1][i],score:{rate:[null,0,50][i]}}));
 for(const [order,expected] of [['recent',[1,2,0]],['wins',[2,1,0]],['place',[1,0,2]],['new',[2,1,0]]])
  assert.deepEqual(sortLibrary([...rows],order).map(x=>x.deck.added),expected);
});

test('conquest uses complete public lists and keeps all-deck victories independent of matchup',()=>{
 const row=index[0],battle={manualGame:'one',decks:[PRESETS[0],row.deck],state:{winner:1}};
 assert.equal(conquestStatus(row,{},registry),'未対戦');
 const manualResults=recordManualResult({},battle,registry);
 assert.equal(conquestStatus(row,{manualResults},registry),'挑戦中');
 const won=recordManualResult(manualResults,{...battle,manualGame:'two',state:{winner:0}},registry);
 const status=conquestStatus(row,{manualResults:won},registry);
 assert.equal(status,'勝利済み');
 const rows=[{...row,status,groups:['environment','champion']},{collection:'friends'}];
 assert.equal(conquestProgress(rows).title,'');
 assert.equal(conquestProgress(rows,true).title,'全デッキ制覇者');
 assert.equal(conquestProgress(rows,true).groups.get('all').total,1);
});

test('tournament, expansion and media lists have planned openers, partners and finishers',()=>{
 const plans=new Set();
 for(const d of [...groups.environment,...groups.new,...groups.media]){
  const plan=deckTactic(d.cards);
  assert.ok(plan,d.name);plans.add(plan);
  assert.deepEqual(deckTactic([...d.cards].reverse()),plan);
  const hand=[plan.setup,plan.partner,plan.payoff].map((cardId,uid)=>({cardId,uid}));
  const keep=tacticalKeep(plan,hand,[],2);
  assert.ok(keep.get(0)>0&&keep.get(1)>0&&keep.get(2)>0,d.name);
  assert.ok(keep.get(2)>tacticalKeep(plan,hand.slice(2),[],2).get(2));
  assert.equal(tacticalKeep(plan,[...hand,{...hand[2],uid:3}],[],2).get(2),keep.get(2)/2);
 }
 assert.equal(plans.size,108);
});
