import fs from 'node:fs';
import{e,give,inst}from './target-fixture.mjs';import{base}from './cpu-archetype-fixture2829.mjs';
export{e,give,inst};
export const legends=JSON.parse(fs.readFileSync(new URL('../dist/character-decks.json',import.meta.url))).characters;
export const ids={sign:'dmr13-016',love:'dmex17-020',light:'dm01-075',shinbo:'dmx22b-090',kenji:'dmex16-077',pegasus:'dmex16-076',toko:'dmrp17-025',heavy:'dmex17-033',metal:'dmex17-059',fire:'dm01-097',dark:'dm01-090',device:'dmrp04m-051',desu:'dmrp04m-m02'};
export function legend(id,p=1){const s=base(p),h=legends.find(h=>h.id===id);s.challenge={heroId:id,seat:p,signature:h.signature};return s;}
export function route(id,p=1){const s=legend(id,p),own=s.players[p];
 if(id==='lucifer'){s.phase='charge';give(s,p,'mana',Array(3).fill(ids.light));give(s,p,'hand',[ids.sign,ids.love,ids.light]);}
 if(id==='tenchi'){s.phase='charge';give(s,p,'mana',['dm01-108',ids.dark,'dm01-108']);give(s,p,'hand',[ids.shinbo,ids.kenji,ids.pegasus,ids.toko]);}
 if(id==='izumo'){give(s,p,'mana',[ids.dark,...Array(5).fill(ids.fire)]);give(s,p,'battle',[ids.heavy]);give(s,p,'hand',[ids.metal,ids.fire]);}
 if(id==='zero'){give(s,p,'mana',Array(2).fill(ids.dark));give(s,p,'battle',[ids.device]);give(s,p,'grave',Array(2).fill(ids.device));give(s,p,'hand',[ids.desu,ids.device,ids.dark]);}
 return s;
}
