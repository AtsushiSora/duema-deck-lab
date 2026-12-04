// Preserve naming choices for unsupported creatures without enabling their abilities.
import fs from'node:fs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url))),details=read('dist/details.json').cards,cards=read('dist/cards.json').cards,names=new Set();
for(const c of details)for(const f of c.faces||[])if(f.typeText?.includes('クリーチャー'))names.add(f.name);
for(const c of cards)if(c.type==='creature')names.add(c.spellFrontName||c.name.split(' / ')[0]);
fs.writeFileSync(new URL('../dist/god-creature-names2466.js',import.meta.url),'// Creature names from the official detail catalogue; naming a card does not register its abilities.\nexport const GOD_CREATURE_NAMES2466='+JSON.stringify([...names].sort())+';\n');
console.log(JSON.stringify({creatureNames:names.size}));
