import {nameKey} from '../dist/catalogue.js';
import updates from './updates.json' with {type:'json'};
const currentSet=updates.release.id+'-';
import {editionLinks} from './assets/shared.js';

export const milestones=[300,500,1000,1150,1500,2000];
// Group spelling variants only for photo coverage. Edition IDs and saved decks stay distinct.
export const photoKey=name=>nameKey(name).replace(/\s/g,'');
const excluded=photoKey('キズナ・チャージャー');

// Count published deck appearances separately from tournament articles.
import published from './event-cards.json' with {type:'json'};
const articles=new Map();
for(const cards of Object.values(published))for(const id of Object.keys(cards))articles.set(id,(articles.get(id)||0)+1);
export function planReviews(cards,records,ready,paused,candidates,products,sold=new Map()){
  // Stock belongs to a specific store listing, never to the entire printing.
  const byPrinting=new Map();
  for(const [url,{id,checked}] of sold){
    if(!byPrinting.has(id))byPrinting.set(id,[]);
    byPrinting.get(id).push({id,url,checked,shop:new URL(url).pathname.split('/')[1]});
  }
  const ids=new Map(),stats=new Map(),names=new Set();
  for(const card of cards){
    if(card.id==='dm23bd4-010'||photoKey(card.name)===excluded)continue;
    names.add(photoKey(card.name));
    for(const id of [card.id,...card.prints])ids.set(id,card);
  }
  for(const record of records){
    const entries=[...record.cards,...(record.extraZones||[]).flatMap(zone=>zone.cards)];
    const seen=new Set(entries.map(r=>ids.get(r.id)).filter(Boolean));
    for(const card of seen){
      const stat=stats.get(card)||{decks:0,year:0};
      stat.decks++;
      stat.year=Math.max(stat.year,Number(record.year));
      stats.set(card,stat);
    }
  }
  const used=new Set();
  for(const id of ready){
    if(ids.has(id)&&!paused.has(id))used.add(photoKey(ids.get(id).name));
  }
  const count=used.size,total=names.size;
  const targets=milestones.filter(n=>n<total);
  for(let n=3000;n<total;n+=1000)targets.push(n);
  if(total)targets.push(total);
  const rows=[];
  for(const card of cards){
    if(!ids.has(card.id)||used.has(photoKey(card.name)))continue;
    const versions=[card.id,...card.prints].filter(id=>!paused.has(id));
    if(!versions.length)continue;
    const product=id=>products.get(id)||candidates[id];
    const source=versions.find(id=>products.has(id)&&!sold.has(products.get(id)))||
      versions.find(id=>Object.hasOwn(candidates,id)&&!sold.has(product(id)));
    const unexplored=versions.filter(id=>!byPrinting.has(id));
    const choices=unexplored.length?unexplored:versions;
    const id=source||choices.find(id=>id.startsWith(currentSet))||choices[0];
    const soldItems=versions.flatMap(id=>byPrinting.get(id)||[]);
    const number=(id===card.id&&card.number)||id;
    const url=source?product(source):undefined;
    const {decks=0,year=0}=stats.get(card)||{};
    const reports=articles.get(card.id)||0;
    // Work through verified shop candidates from competitions before searching for new shops.
    const tier=(decks||reports)?(source?0:1):id.startsWith(currentSet)?2:source?3:card.guide?4:5;
    const links=editionLinks(card.name,number);
    rows.push({card,id,number,url,tier,decks,reports,year,links,soldItems});
  }
  rows.sort((a,b)=>a.tier-b.tier||b.year-a.year||b.decks-a.decks||b.reports-a.reports||Number(!!b.card.guide)-Number(!!a.card.guide)||a.id.localeCompare(b.id,'en'));
  // Collect before assigning ranks. A searchable printing is not proof of a usable photo.
  const heldNames=new Map();
  for(const id of paused){
    const card=ids.get(id);
    if(!card)continue;
    const key=photoKey(card.name);
    if(used.has(key))continue;
    if(!heldNames.has(key))heldNames.set(key,{name:card.name,editions:[]});
    heldNames.get(key).editions.push({id,url:products.get(id),links:editionLinks(card.name,id)});
  }
  const queue=[];
  for(const row of rows){
    const key=photoKey(row.card.name);
    if(used.has(key))continue;
    used.add(key);
    const pausedEditions=heldNames.get(key)?.editions||[];
    heldNames.delete(key);
    queue.push({...row,pausedEditions,rank:used.size,target:targets.find(n=>n>=used.size)});
  }
  const heldRows=[...heldNames.values()];
  return {count,total,targets,queue,held:heldRows.length,heldRows};
}
