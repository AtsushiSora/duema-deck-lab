import {createHash} from 'node:crypto';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {auditDecks} from '../tools/ai-audit-decks.mjs';
const report=JSON.parse(fs.readFileSync(new URL('../tools/ai-all-decks-audit-v0.93.1.json',import.meta.url))),inventory=auditDecks();
test('full CPU audit includes every built-in, hero and supplied screenshot deck',()=>{assert.equal(inventory.all.length,85);// The app now shows tournament credits separately. Keep every gameplay
// field in the original audit digest, restoring just its historical title.
const originalTitles=new Map(report.decks.map(({id,name})=>[id,name]));
const audited=inventory.all.map(row=>{
 assert.ok(row.deck.name.trim());
 const name=originalTitles.get(row.deck.id);
 assert.ok(name===row.deck.name||name.startsWith(row.deck.name+'（'),row.deck.name);
 return {...row,deck:{...row.deck,name}};
});
assert.equal(report.inputFingerprint,createHash('sha256').update(JSON.stringify(audited)).digest('hex'));assert.deepEqual(report.scope.starter,25);assert.deepEqual(report.scope.environment,24);assert.deepEqual(report.scope.hero,4);assert.deepEqual(report.scope.practice,3);assert.deepEqual(report.scope.screenshot,29);assert.deepEqual(new Set(report.decks.map(x=>x.id)),new Set(inventory.all.map(x=>x.deck.id)));assert.equal(report.completed,255);assert.equal(report.planned,255);assert.equal(new Set(report.results.map(x=>x.id)).size,255);});
test('every deck completed its mirror and both cross-deck initiative positions without losing physical cards',()=>{for(const{deck}of inventory.all){const games=report.results.filter(x=>x.deck===deck.id);assert.deepEqual(new Set(games.map(x=>x.kind)),new Set(['mirror','fast-first','control-second']),deck.name);for(const g of games){assert.ok([0,1].includes(g.winner),g.id);assert.equal(g.physicalCards,80,g.id);assert.ok(g.actions>0&&g.turns>0,g.id);assert.ok(g.resumed||g.actions<25,g.id);assert.equal(g.privateChecked,true,g.id);assert.ok(g.pureChecks>0,g.id);assert.ok(!g.findings.some(x=>x.kind==='failure'||x.kind==='private_information_divergence'),g.id);}assert.equal(games.find(x=>x.kind==='fast-first').first,1);assert.equal(games.find(x=>x.kind==='control-second').first,0);for(const g of games.filter(x=>x.kind!=='mirror'))assert.notEqual(g.opponent,deck.id);}});
test('every flagged tactical position has an explicit inspected resolution',()=>{const review=JSON.parse(fs.readFileSync(new URL('../tools/ai-audit-review-v0.93.1.json',import.meta.url)));assert.equal(report.failures,0);for(const g of report.results)for(const f of g.findings){const inspected=review.reviews.find(x=>x.job===g.id&&x.kind===f.kind);assert.ok(inspected,'unreviewed '+g.id+' '+f.kind);assert.equal(inspected.resolution,'intentional');assert.ok(inspected.reason.length>20);}});
