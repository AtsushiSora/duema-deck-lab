import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardSelectionError} from '../dist/card-selection-policy.js';
import {createCatalogue} from '../dist/catalogue.js';
import {parseList} from '../dist/deck-import.js';
import {screenshotReview} from '../dist/support-import.js';
import {scanStandardCandidates} from '../tools/scan-standard-candidates.mjs';
const K={id:'dm23bd4-010',name:'キズナ・チャージャー'},N={id:'normal',name:'通常のカード'};
const snapshot={cards:[K,N],aliases:{reprint:K.id}},registry=createCatalogue(snapshot,[]);
test('selection policy excludes the canonical ID and same-name reprints without banning unrelated cards',()=>{
 for(const c of[K,{id:'new-print',name:K.name},{id:K.id,name:'old label'}])assert.match(cardSelectionError(c),/採用できません/);
 assert.equal(cardSelectionError(N),'');assert.equal(cardSelectionError(null),'');assert.equal(registry.maxCopies(registry.get(K.id)),0);assert.equal(registry.maxCopies(registry.get('reprint')),0);assert.equal(registry.maxCopies(registry.get(N.id)),40);
});
test('legacy rows and aliases still resolve and can be removed without losing historical data',()=>{
 const d={id:'saved',name:'既存',cards:[{id:'reprint',count:4},{id:N.id,count:36}]},before=structuredClone(d);
 assert.deepEqual(registry.resolveRows(d.cards),[{id:K.id,count:4},{id:N.id,count:36}]);assert.match(registry.validate(d).join(),/キズナ・チャージャー.*採用できません/);assert.deepEqual(d,before);
 assert.deepEqual(registry.validate({cards:[{id:N.id,count:40}]}),[]);
});
test('new text imports reject excluded cards by full canonical name',()=>{
 assert.throws(()=>parseList('4 キズナ・チャージャー\n36 通常のカード',registry),/採用できません/);
 assert.deepEqual(parseList('40 通常のカード',registry),[{id:N.id,count:40}]);
});
test('screenshot review refuses confirmed excluded cards rather than silently deleting them',()=>{
 const rows=[{id:K.id,count:4,confirmed:true},{id:N.id,count:36,confirmed:true}],before=structuredClone(rows),review=screenshotReview(rows,registry);
 assert.equal(review.ready,false);assert.match(review.errors.join(),/採用できません/);assert.deepEqual(rows,before);
});
test('details hydration retains the exclusion and does not remove catalogue entries',()=>{
 registry.hydrate({cards:[]});assert.equal(registry.cards.length,2);assert.match(registry.get(K.id).deckSelectionError,/採用できません/);
});
test('candidate discovery excludes even a trivially compilable same-name reprint',()=>{
 const row={...K,faces:[{name:K.name,typeText:'呪文',abilityText:'カードを1枚引く。',cost:1,costText:'1',civilizationText:'水',race:'',powerText:''}]};
 const result=scanStandardCandidates([row,{...row,id:'reprint2'}],[],{phase:2811});assert.equal(result.candidates.length,0);assert.equal(result.blocked.length,0);assert.equal(result.excluded.length,2);assert.deepEqual(result.reasons,{});
});
test('real catalogue preserves the original card ID and rejects adoption',()=>{
 const read=f=>JSON.parse(fs.readFileSync(new URL('../dist/'+f,import.meta.url))),r=createCatalogue(read('catalogue.json'),read('cards.json').cards,read('details.json'));
 assert.equal(r.get(K.id).id,K.id);assert.equal(r.get(K.id).supported,false);assert.equal(r.maxCopies(r.get(K.id)),0);assert.match(r.validate({cards:[{id:K.id,count:40}]}).join(),/採用できません/);
});
