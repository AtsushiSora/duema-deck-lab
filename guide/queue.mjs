import {nameKey} from '../dist/catalogue.js';
import {editionLinks} from './assets/shared.js';

export const milestones=[300,500,1000,1150];

// Prefer already identified listings, the current set, then tournament and editorial coverage.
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
    if(used.has(nameKey(card.name)))continue;
    const versions=[card.id,...card.prints].filter(id=>!paused.has(id));
    if(!versions.length)continue;
    const source=versions.find(id=>products.has(id))||versions.find(id=>Object.hasOwn(candidates,id));
    const id=source||versions.find(id=>id.startsWith('dm26rp4-'))||versions[0];
    const number=(id===card.id&&card.number)||id;
    const url=products.get(id)||candidates[id];
    const {decks=0,year=0}=stats.get(card)||{};
    const tier=source?0:id.startsWith('dm26rp4-')?1:decks?2:card.guide?3:4;
    const links=editionLinks(card.name,number);
    rows.push({card,id,number,url,tier,decks,year,links});
  }
  rows.sort((a,b)=>a.tier-b.tier||b.year-a.year||b.decks-a.decks||Number(!!b.card.guide)-Number(!!a.card.guide)||a.id.localeCompare(b.id,'en'));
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
