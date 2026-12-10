import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createCatalogue,nameKey} from '../dist/catalogue.js';
import {cardPrinting,setDeckArt,cleanDeckArt} from '../dist/card-printings.js';
import {createCardArt} from '../dist/card-art.js';
import {e,data,details,snapshot,PRESETS,setup,give,inst,act} from './target-fixture.mjs';
import {restore,physical} from './duelist-family-fixture.mjs';
e.setRandomSource(null);
const sha=x=>createHash('sha256').update(x).digest('hex');
const strip=x=>JSON.parse(JSON.stringify(x,(k,v)=>k==='artId'?undefined:v));
export function verifyCollaborationPrints(phase){
 const m=JSON.parse(fs.readFileSync(new URL('../tools/support-phase-'+phase+'.json',import.meta.url))),registry=createCatalogue(snapshot,data.cards,details);
 test('phase '+phase+' keeps every battle definition and the normalized type count',()=>{assert.deepEqual(m.cards,[]);assert.equal(new Set(data.cards.map(c=>nameKey(c.name))).size,11852);for(const r of m.printAliases){assert.equal(sha(JSON.stringify(e.card(r.canonicalId))),r.canonicalDefinitionSha256);assert.deepEqual(e.card(r.canonicalId),r.canonicalDefinition);assert.ok(!data.cards.some(c=>c.id===r.id));}});
 for(const r of m.printAliases){
  test(r.id+' exact official title and print ID resolve to the existing original',()=>{const c=registry.get(r.id);assert.equal(c.id,r.canonicalId);assert.equal(registry.byName.get(nameKey(r.officialDisplayName)).id,c.id);assert.equal(nameKey(r.officialDisplayName),nameKey(c.name));assert.deepEqual(registry.resolveRows([{id:c.id,count:2},{id:r.id,count:2}]),[{id:c.id,count:4}]);assert.deepEqual(registry.resolveRows([{name:r.officialDisplayName,count:3},{id:c.id,count:2}]),[{id:c.id,count:5}]);assert.ok(!registry.validate({cards:[{id:r.id,count:4}]}).some(x=>x.includes('枚まで')));assert.ok(registry.validate({cards:[{id:r.id,count:3},{id:c.id,count:2}]}).some(x=>x.includes('枚まで')));assert.equal(c.limit,4);});
  test(r.id+' uses its verified artwork and preserves canonical deck rows',()=>{const p=cardPrinting(r.canonicalId,r.id);assert.ok(p);const deck={id:'print-'+r.id,name:r.name,cards:[{id:r.canonicalId,count:4}]},chosen=setDeckArt(deck,r.canonicalId,1,r.id);assert.deepEqual(chosen.cards,deck.cards);assert.deepEqual(cleanDeckArt(chosen),{[r.canonicalId]:[null,p.id]});const urls=createCardArt().sources({...e.card(r.canonicalId),artId:r.id},{strictPrint:true});assert.equal(urls[0],r.image);assert.deepEqual(createCardArt().sources({...e.card(r.canonicalId),artId:r.id,hidden:true}),[]);assert.equal(r.imageReviewed,true);assert.match(r.imageSha256,/^[a-f0-9]{64}$/);assert.ok(r.faces.every(f=>f.abilityText));assert.equal(r.spec.manaValue,e.card(r.canonicalId).manaValue);});
  test(r.id+' physical artwork survives shuffle and encrypted save without changing actions or RNG',()=>{const deck={...structuredClone(PRESETS[0]),cards:[{id:r.canonicalId,count:4},...PRESETS[0].cards.slice(1)]},a=e.createGame([deck,PRESETS[1]],{seed:2745}),b=e.createGame([setDeckArt(deck,r.canonicalId,-1,r.id),PRESETS[1]],{seed:2745});assert.deepEqual(strip(b),strip(a));assert.deepEqual(e.getLegalActions(b),e.getLegalActions(a));assert.equal(e.physicalCards(b).filter(x=>x.cardId===r.canonicalId&&x.artId===r.id).length,4);assert.deepEqual(restore(b),b);assert.deepEqual(physical(a),physical(b));});
  test(r.id+' paid summoning and all immediate native choices are identical to the original',()=>{const a=setup();a.format='advance';give(a,0,'battle',['dm01-097']);give(a,1,'battle',['dm01-108']);give(a,0,'grave',['dm01-075']);give(a,0,'hand',[r.canonicalId]);const b=structuredClone(a);b.players[0].hand[0].artId=r.id;let count=0;while(count++<80){assert.deepEqual(e.getLegalActions(b),e.getLegalActions(a));assert.deepEqual(strip(b),strip(a));const choices=e.getLegalActions(a);let move=count===1?choices.find(x=>x.kind==='play'&&x.cardId===r.canonicalId&&!x.alternative):a.decision?choices[0]:null;if(!move)break;e.step(a,move);e.step(b,move);}assert.ok(count<80);assert.deepEqual(strip(b),strip(a));assert.ok(a.players[0].battle.some(x=>x.cardId===r.canonicalId));assert.deepEqual(e.effectiveCard(b.players[0].battle.find(x=>x.cardId===r.canonicalId),b),e.effectiveCard(a.players[0].battle.find(x=>x.cardId===r.canonicalId),a));});
 }
}
