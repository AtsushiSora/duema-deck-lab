import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createCatalogue,nameKey} from '../dist/catalogue.js';
const read=f=>JSON.parse(fs.readFileSync(f)),snapshot=read('dist/catalogue.json'),supported=read('dist/cards.json'),details=read('dist/details.json'),registry=createCatalogue(snapshot,supported.cards),groups=new Map();
const valid=id=>typeof id==='string'&&/^(?:dm|promo)[A-Za-z0-9_+-]{1,68}$/i.test(id);
function add(id,target,image){const card=registry.get(target);if(!card||!valid(id)||id.toLowerCase()===card.id.toLowerCase())return;const key=card.id+'\0'+id.toLowerCase(),row=groups.get(key)||{cardId:card.id,id,ids:[]};if(!row.ids.includes(id))row.ids.push(id);if(image)row.image=image;groups.set(key,row);}
for(const [id,target]of Object.entries(snapshot.aliases||{}))add(id,target);
for(const row of details.printAliases||[]){const c=registry.get(row.canonicalId);if(c&&nameKey(c.name)===nameKey(row.name))add(row.id,c.id,row.image);}
const rows=[...groups.values()].sort((a,b)=>a.cardId.localeCompare(b.cardId)||a.id.localeCompare(b.id));
const compact=rows.map(({cardId,id,ids,image})=>[cardId,id,...(ids.length>1||image?[ids]:[]),...(image?[image]:[])]);
fs.writeFileSync('dist/card-printings-data.js','// Official catalogue same-name printing aliases; images are checked in the picker before selection.\nexport const CARD_PRINTINGS='+JSON.stringify(compact)+';\n');
const result={generatedAt:new Date().toISOString(),source:snapshot.source,checkedAt:snapshot.checkedAt,printingCount:rows.length,cardsWithPrintings:new Set(rows.map(r=>r.cardId)).size,inputSha256:Object.fromEntries(['dist/catalogue.json','dist/cards.json','dist/details.json'].map(f=>[f,createHash('sha256').update(fs.readFileSync(f)).digest('hex')])),policy:'Existing official catalogue aliases only. Ability IDs stay canonical. Picker enables a printing only when its own official image loads.'};
fs.writeFileSync('tools/card-printings-sources.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
