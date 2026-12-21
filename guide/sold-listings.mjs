// Track unavailable items by store URL. Other sellers can have the same printing.
export function soldListings(records){
  const listings=new Map();
  for(const [id,first] of Object.entries(records)){
    const {otherListings=[]}=first;
    if(!Array.isArray(otherListings))throw Error('別店舗の一覧を確認 '+id);
    for(const row of [first,...otherListings]){
      const {productUrl,checked}=row;
      const day=Date.parse(checked+'T00:00:00Z');
      if(typeof productUrl!=='string'||!/^https:\/\/item\.rakuten\.co\.jp\/[\w-]+\/[\w.-]+\/$/.test(productUrl)||
        new URL(productUrl).href!==productUrl||listings.has(productUrl)||
        !Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==checked||
        (row!==first&&Object.hasOwn(row,'otherListings')))throw Error('売り切れ記録を確認 '+id);
      listings.set(productUrl,{id,checked});
    }
  }
  return listings;
}
