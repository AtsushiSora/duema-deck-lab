import fs from'node:fs';import assert from'node:assert/strict';import{CARD_PRINTINGS}from'../dist/card-printings-data.js';import{physicalRarity2481}from'../dist/physical-print-metadata2481.js';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url))),all=read('tools/target10000-all-print-index-research-2481.json'),known=new Set(all.printIds.map(x=>x.toLowerCase())),sets={};
assert.equal(known.size,all.total);assert.equal(all.pages.reduce((n,p)=>n+p.count,0),all.total);
for(const kind of['sr','vr']){const p=read('tools/target10000-physical-'+kind+'-research-2481.json');assert.equal(p.printIds.length,p.total);assert.equal(new Set(p.pages.flatMap(p=>p.ids)).size,p.total);sets[kind]=new Set(p.printIds.map(x=>x.toLowerCase()));}
for(const r of read('tools/target10000-unlisted-physical-printings-2481.json').printings){assert.ok(r.imageReviewed&&r.rarities.length&&r.rarityEvidence);known.add(r.id.toLowerCase());for(const[k,v]of[['sr','SR'],['vr','VR']])if(r.rarities.includes(v))sets[k].add(r.id.toLowerCase());}
assert.ok(![...sets.sr].some(x=>sets.vr.has(x)));
const expected=id=>sets.sr.has(id.toLowerCase())?'SR':sets.vr.has(id.toLowerCase())?'VR':null,rows=read('dist/cards.json').cards.map(x=>({cardId:x.id})).concat(CARD_PRINTINGS.map(([cardId,artId])=>({cardId,artId})));
for(const x of rows){const id=x.artId||x.cardId;assert.ok(known.has(id.toLowerCase()),'Unverified physical printing metadata: '+id);assert.equal(physicalRarity2481(x),expected(id),id);}
console.log('Checked official physical rarity coverage for '+rows.length+' standard/selected printing rows; original IDs and save format unchanged.');
