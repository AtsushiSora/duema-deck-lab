import test from 'node:test';import assert from 'node:assert/strict';
import {createCardFinder,cardFinderHTML,finderCards,finderFilter} from '../dist/card-finder.js';
const memory=()=>{const m=new Map([['duema-deck-lab-v1','KEEP EXISTING DECKS']]);return {m,getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('finder2852 favorites and recent additions survive reload independently of saved decks and ignore missing catalogue IDs',()=>{
 const storage=memory(),finder=createCardFinder({storage});finder.remember('a');finder.remember('b');finder.remember('a');assert.equal(finder.toggleFavorite('a').active,true);assert.equal(finder.toggleFavorite('missing').active,true);const loaded=createCardFinder({storage});assert.deepEqual(loaded.snapshot().recent,['a','b']);assert.deepEqual(finderCards([{id:'a'},{id:'b'}],loaded.snapshot(),'favorites'),[{id:'a'}]);assert.deepEqual(finderCards([{id:'a'},{id:'b'}],loaded.snapshot(),'recent'),[{id:'a'},{id:'b'}]);assert.equal(storage.m.get('duema-deck-lab-v1'),'KEEP EXISTING DECKS');loaded.toggleFavorite('a');assert.equal(loaded.snapshot().favorites.includes('a'),false);
 const copy=loaded.snapshot();copy.recent.length=0;assert.equal(loaded.snapshot().recent.length,2);
});
test('finder2852 named saved conditions restore full filters and scope, deduplicate and use stable IDs for deletion',()=>{
 const f=createCardFinder({storage:memory()}),input={query:' ジャスミン ',civ:'自然',cost:'2',type:'creature',sort:'number-desc',scope:'favorites'};const a=f.saveFilter(input);f.saveFilter({query:'ドラゴン'});const again=f.saveFilter(input);assert.equal(again.entry.id,a.entry.id);assert.equal(f.snapshot().filters.length,2);assert.deepEqual(finderFilter(f.snapshot().filters[0]),finderFilter(input));assert.equal(f.removeFilter(a.entry.id),true);assert.equal(f.snapshot().filters[0].query,'ドラゴン');assert.equal(f.removeFilter('stale-id'),false);
});
test('finder2852 bounded shortcuts, malformed storage and storage failure never corrupt existing decks or silently promise persistence',()=>{
 const storage=memory(),f=createCardFinder({storage});for(let i=0;i<35;i++)f.remember('c'+i);assert.equal(f.snapshot().recent.length,30);for(let i=0;i<12;i++)f.saveFilter({query:'q'+i});assert.equal(f.snapshot().filters.length,8);assert.equal(storage.m.get('duema-deck-lab-v1'),'KEEP EXISTING DECKS');
 const broken=createCardFinder({storage:{getItem:()=>'{',setItem:()=>{throw Error('quota');}}});assert.equal(broken.toggleFavorite('a').saved,false);assert.equal(broken.snapshot().favorites[0],'a');assert.match(cardFinderHTML(broken.snapshot(),'favorites',{storageOK:false}),/この端末に保存できません/);
});
test('finder2852 shortcut controls escape saved search text and distinguish local preferences from cloud deck content',()=>{
 const f=createCardFinder({storage:memory()});f.saveFilter({query:'<img src=x onerror=evil()>',type:'"><script>'});const html=cardFinderHTML(f.snapshot());assert.doesNotMatch(html,/<img|<script>/);assert.match(html,/&lt;img/);assert.match(html,/この端末だけ/);for(const action of ['finder-scope','finder-save','finder-reset','finder-load','finder-remove'])assert.match(html,new RegExp('data-action="'+action+'"'));
});
