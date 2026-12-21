import catalog from './set-catalog.json' with {type:'json'};
import {nameKey} from '../dist/catalogue.js';
import {debutKey} from './assets/shared.js';

export const archivePath='/cards/sets/';
export const setPath=slug=>slug==='dm26rp4'?'/cards/dm26rp4/':archivePath+encodeURIComponent(slug)+'/';
export const archivePages=[archivePath,...Object.keys(catalog).filter(k=>k!=='dm26rp4').map(setPath)];
export const kinds={pack:'パック',deck:'デッキ',special:'セット'};
const group=id=>id.split('-')[0].toLowerCase().replace(/^(dmx(?:12|22))[ab]$/,'$1');
const sortPrint=new Intl.Collator('en',{numeric:true,sensitivity:'base'});

// Only use an exact match to the guide's name or a verified product mapping.
// No synthetic print IDs and no artwork borrowed from another edition.
export function addSetPrints(byID,reserved,hidden,pools){
  const names=new Map([...byID.values()].map(c=>[nameKey(c.name),c]));
  function add(id,c){
    const key=id.toLowerCase();
    if(!c||!catalog[group(id)]||reserved.has(key))return;
    if(!/^[a-z0-9+$-]+$/i.test(id))throw Error('収録番号を確認 '+id);
    c.prints.push(id);
    reserved.add(key);
  }
  for(const {id,name,knownNameId} of hidden){
    const c=names.get(nameKey(name));
    if(c&&(!knownNameId||c.id===knownNameId))add(id,c);
  }
  for(const product of pools)for(const row of product.rows)add(row.id,byID.get(row.canonicalId));
}

export function collectSets(cards,dates,releaseDate){
  const entries=new Map(Object.entries(catalog).map(([slug,[kind,code,title]])=>{
    const date=dates[slug]??dates[slug+'a'];
    if(!date||!kinds[kind])throw Error('商品情報を確認 '+slug);
    return [slug,{slug,kind,code,title,date,rows:[]}];
  }));
  for(const card of cards)for(const id of [card.id,...card.prints]){
    const set=entries.get(group(id));
    if(set)set.rows.push({id,card});
  }
  for(const set of entries.values()){
    if(!set.rows.length)throw Error('収録データなし '+set.slug);
    set.rows.sort((a,b)=>sortPrint.compare(a.id,b.id));
    const seen=new Set();
    set.unique=[];
    for(const row of set.rows){
      const {card,id}=row;
      const older=debutKey(card.debut)<debutKey(releaseDate(id));
      row.group=older?'reprint':seen.has(card.id)?'variant':'new';
      if(!seen.has(card.id))set.unique.push(row);
      seen.add(card.id);
    }
    set.reprints=set.unique.filter(p=>p.group==='reprint');
  }
  return [...entries.values()].sort((a,b)=>b.date-a.date||sortPrint.compare(b.slug,a.slug));
}
