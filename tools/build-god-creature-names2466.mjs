// Preserve naming choices for unsupported creatures without enabling their abilities.
import fs from'node:fs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url))),details=read('dist/details.json').cards,cards=read('dist/cards.json').cards,names=new Set(),legacy=new Map();
for(const c of details)for(const f of c.faces||[])if(f.typeText?.includes('クリーチャー'))names.add(f.name);
for(const c of cards)if(c.type==='creature'){
 const front=c.spellFrontName||(c.spellFace&&c.name.endsWith(c.spellFace.name)?c.name.slice(0,-c.spellFace.name.length).replace(/[\s/／]+$/,''):c.name);
 names.add(front);
 const previous=c.spellFrontName||c.name.split(' / ')[0];
 if(c.spellFace&&previous!==front)legacy.set(previous,front);
}
for(const name of legacy.keys())names.delete(name);
fs.writeFileSync(new URL('../dist/god-creature-names2466.js',import.meta.url),'// Creature names from the official detail catalogue; naming a card does not register its abilities.\nimport {correctedPrintedName2716} from \'./card-name-aliases.js\';\nexport const GOD_CREATURE_NAMES2466='+JSON.stringify([...names].sort())+';\nexport const LEGACY_GOD_NAMES2716=Object.freeze('+JSON.stringify(Object.fromEntries([...legacy].sort(([a],[b])=>a.localeCompare(b))))+');\nexport function correctedGodName2716(value){const name=correctedPrintedName2716(value);return Object.hasOwn(LEGACY_GOD_NAMES2716,name)?LEGACY_GOD_NAMES2716[name]:name;}\n');
console.log(JSON.stringify({creatureNames:names.size,legacyCombinedNames:legacy.size}));
