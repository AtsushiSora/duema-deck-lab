// Official printing metadata is separate from ability definitions and saved card IDs.
import fs from'node:fs';import assert from'node:assert/strict';import{createHash}from'node:crypto';import{CARD_PRINTINGS}from'../dist/card-printings-data.js';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url))),rows={};
for(const kind of['sr','vr']){
 const p=read('tools/target10000-physical-'+kind+'-research-2481.json');
 assert.equal(p.status,'official-full-search-researched-not-runtime-enabled');
 assert.equal(p.query.rarity,kind==='sr'?'s':'v');assert.equal(p.query.samename,'show');
 const ids=p.pages.flatMap(x=>x.ids);assert.equal(ids.length,p.total);assert.equal(new Set(ids).size,p.total);
 assert.deepEqual([...ids].sort(),p.printIds);
 for(const page of p.pages){const name=kind==='sr'?'rarity-sr-all-':'physical-vr-',file=new URL('../tmp/duema-target-10000/research/'+name+page.page+'.html',import.meta.url);if(fs.existsSync(file))assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),page.sha256);}
 rows[kind]=p.printIds;
}
// Search IDs vary in letter case, while saved IDs must retain their original spelling.
for(const kind of['sr','vr'])rows[kind]=[...new Set(rows[kind].map(id=>id.toLowerCase()))];
const all=read('tools/target10000-all-print-index-research-2481.json'),index=new Set(all.printIds.map(id=>id.toLowerCase()));
assert.equal(index.size,all.total);assert.equal(all.pages.reduce((n,p)=>n+p.count,0),all.total);
const direct=read('tools/target10000-unlisted-physical-printings-2481.json').printings;
for(const r of direct){
 assert.ok(r.imageReviewed&&r.rarities.length&&r.rarityEvidence);
 for(const [kind,symbol]of[['sr','SR'],['vr','VR']])if(r.rarities.includes(symbol))rows[kind].push(r.id.toLowerCase());
 index.add(r.id.toLowerCase());
}
const cards=read('dist/cards.json').cards,runtime=[...new Set([...cards.map(x=>x.id),...CARD_PRINTINGS.map(x=>x[1])])];
for(const id of runtime)assert.ok(index.has(id.toLowerCase()),'Unverified printing metadata: '+id);
for(const kind of['sr','vr'])rows[kind]=[...new Set(rows[kind])].sort();
assert.ok(!rows.sr.some(id=>rows.vr.includes(id)));

const body=`// Generated from exhaustive official per-print SR/VR searches. See tools/target10000-physical-*-research-2481.json.\nimport {cardPrinting} from './card-printings.js';\nconst SR=new Set(${JSON.stringify(rows.sr)}),VR=new Set(${JSON.stringify(rows.vr)});\nexport function physicalPrintId2481(x){return x?.artId&&cardPrinting(x.cardId,x.artId)?x.artId:x?.cardId;}\nexport function physicalRarity2481(x){if(!x||x.faceDown||x.sealOf)return null;const id=physicalPrintId2481(x)?.toLowerCase();return SR.has(id)?'SR':VR.has(id)?'VR':null;}\n`;
fs.writeFileSync(new URL('../dist/physical-print-metadata2481.js',import.meta.url),body);
console.log(JSON.stringify({SR:rows.sr.length,VR:rows.vr.length,runtimePrintingsCovered:runtime.length,unlistedEditions:direct.length,saveFormatChanged:false}));
