import {cleanDeckArt} from './card-printings.js';
import {extraDeckKeys} from './deck-format.js';
// Copies belong to the destination collection. Never share editable card rows.
const fingerprint=(deck,registry)=>JSON.stringify([deck.format||'original',cleanDeckArt(deck),...['cards',...extraDeckKeys].map(zone=>registry.resolveRows(deck[zone]||[]).sort((a,b)=>a.id.localeCompare(b.id)))]);
export function findMatchingDeck(existing,source,registry,{shared=false}={}){
 const signature=fingerprint(source,registry);
 return existing.find(d=>{
  if(shared&&(d?.name!==source.name||d.historicalId!==source.historicalId))return false;
  try{return !registry.validate(d).length&&fingerprint(d,registry)===signature;}catch{return false;}
 });
}
export function prepareDeckCopy(existing,source,registry,{id,created,category='自分'}={}){
 if(!['自分','相手'].includes(category))throw Error('保存先が正しくありません');
 const errors=registry.validate(source);if(errors.length)throw Error(errors.join(' / '));
 const found=findMatchingDeck(existing,source,registry);
 if(found)return {deck:found,alreadyExists:true};
 if(!id||existing.some(d=>d.id===id))throw Error('新しいデッキIDが必要です');
 return {deck:{...structuredClone(source),cards:registry.resolveRows(source.cards),id,category,created,updated:created,templateId:source.id},alreadyExists:false};
}
