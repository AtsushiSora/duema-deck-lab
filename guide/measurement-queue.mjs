// Local operator checklist. Only ordinary product URLs are sent to Rakuten's link creator.
// Existing ad links never open here. The HTML for an ad must come from the creator itself.
import {inventory} from './measurement.mjs';
import {destinations,validateAd} from './ads.mjs';

export function measurementQueue(rows,holds=[],paused){
  const {counts,pending}=inventory(rows,paused);
  const waiting=new Map(holds.map(r=>[r.id,r]));
  const ready=[],held=[];
  for(const row of pending){
    const reason=waiting.get(row.id);
    if(reason&&reason.productUrl===row.productUrl)held.push(reason);
    else ready.push(row);
  }
  return {counts,ready,held};
}

export function checklistItem(row){
  const {id,productUrl}=row;
  if(destinations.get(id)!==productUrl||!/^https:\/\/item\.rakuten\.co\.jp\/[\w-]+\/[\w.-]+\/$/.test(productUrl)||validateAd(row)!=='image')
    throw Error('掲載先を確認してください '+id);
  const image=new URL(row.source.match(/<img src="([^"]+)"/)[1].replaceAll('&amp;','&'));
  const photo=image.searchParams.get('pc');
  const editor=new URL('https://affiliate.rakuten.co.jp/freelink');
  editor.searchParams.set('u',productUrl);
  return {id,productUrl,photo,editor:editor.href};
}
