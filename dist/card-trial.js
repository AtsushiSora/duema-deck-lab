// Generate the same temporary 40 on the guide and in the app. No saved deck is mutated.
import {offlineDecks} from './offline-decks.js';
import {STARTER25_DATA} from './starter25-data.js';
const colors=c=>(c?.civ||'').split('/').filter(x=>['火','水','光','闇','自然'].includes(x));
export function trialBuilder(registry){
 const bases=[],adopted=new Map();
 for(const d of [...offlineDecks,...STARTER25_DATA.decks]){
  const cards=d.cards.map(({id,count})=>({id:registry.get(id)?.id,count}));
  const deck={name:d.name,cards,format:'original'};
  if(cards.some(x=>!registry.get(x.id)?.supported)||registry.validate(deck).length)continue;
  const mana=new Map();
  for(const row of cards){
   for(const color of colors(registry.get(row.id)))mana.set(color,(mana.get(color)||0)+row.count);
   if(!adopted.has(row.id))adopted.set(row.id,deck);
  }
  bases.push({deck,mana});
 }
 return id=>{
  const card=registry.get(id);
  if(!card?.supported||id!==card.id||card.deckSelectionError||card.g2765Opening||card.forbiddenCore||card.limit===0||id==='dm23bd4-010')return null;
  if(adopted.has(id))return {deck:adopted.get(id),copies:adopted.get(id).cards.find(r=>r.id===id).count};
  const required=colors(card);
  // Keep every required civilization, prefer the narrowest base and a similar cost.
  const choices=bases.filter(({mana})=>required.every(c=>mana.get(c)>=4)).sort((a,b)=>a.mana.size-b.mana.size);
  for(const {deck} of choices){
   const distance=r=>Math.abs((registry.get(r.id).cost||0)-(card.cost||0));
   const spare=deck.cards.filter(r=>r.count>=3).sort((a,b)=>distance(a)-distance(b))[0];
   if(!spare)continue;
   const copies=Math.min(2,card.limit??4);
   const cards=deck.cards.map(r=>r===spare?{id:r.id,count:r.count-copies}:r);
   cards.push({id,count:copies});
   const trial={name:('体験用・'+card.name).slice(0,50),format:'original',cards};
   if(!registry.validate(trial).length)return {deck:trial,copies,base:deck.name};
   break;
  }
  return null;
 };
}
