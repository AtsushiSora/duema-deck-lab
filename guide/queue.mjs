import {nameKey} from '../dist/catalogue.js';
import {editionLinks} from './assets/shared.js';

export const milestones=[300,500,1000,1150,1500,2000];

// Count published deck appearances separately from tournament articles.
import published from './event-cards.json' with {type:'json'};
const articles=new Map();
for(const cards of Object.values(published))for(const id of Object.keys(cards))articles.set(id,(articles.get(id)||0)+1);
export function planReviews(cards,records,ready,paused,candidates,products){
  const ids=new Map(),stats=new Map();
  for(const card of cards){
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
    if(ids.has(id)&&!paused.has(id))used.add(nameKey(ids.get(id).name));
  }
  const count=used.size;
  const rows=[];
  for(const card of cards){
    if(card.id==='dm23bd4-010'||used.has(nameKey(card.name)))continue;
    const versions=[card.id,...card.prints].filter(id=>!paused.has(id));
    if(!versions.length)continue;
    const source=versions.find(id=>products.has(id))||versions.find(id=>Object.hasOwn(candidates,id));
    const id=source||versions.find(id=>id.startsWith('dm26rp4-'))||versions[0];
    const number=(id===card.id&&card.number)||id;
    const url=products.get(id)||candidates[id];
    const {decks=0,year=0}=stats.get(card)||{};
    const reports=articles.get(card.id)||0;
    // Work through verified shop candidates from competitions before searching for new shops.
    const tier=(decks||reports)?(source?0:1):id.startsWith('dm26rp4-')?2:source?3:card.guide?4:5;
    const links=editionLinks(card.name,number);
    rows.push({card,id,number,url,tier,decks,reports,year,links});
  }
  rows.sort((a,b)=>a.tier-b.tier||b.year-a.year||b.decks-a.decks||b.reports-a.reports||Number(!!b.card.guide)-Number(!!a.card.guide)||a.id.localeCompare(b.id,'en'));
  const queue=[];
  for(const row of rows){
    if(used.size>=milestones.at(-1))break;
    const key=nameKey(row.card.name);
    if(used.has(key))continue;
    used.add(key);
    queue.push({...row,rank:used.size,target:milestones.find(n=>n>=used.size)});
  }
  return {count,queue};
}
