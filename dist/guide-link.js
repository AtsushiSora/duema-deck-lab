import {deckCardArt} from './card-printings.js';
import {extraDeckKeys} from './deck-format.js';

// Only expose the public guide on the two public app hosts and local previews.
export function guideURL(view,id,artId,hostname) {
  if(!['editor','deck'].includes(view)||!id||id==='dm23bd4-010')return '';
  const local=hostname==='localhost'||hostname==='127.0.0.1';
  if(!local&&hostname!=='atsushisora.github.io'&&hostname!=='duema-deck-lab.com')return '';
  const url=new URL('/cards/'+encodeURIComponent(id)+'/',local?'http://127.0.0.1:4174':'https://duema-deck-lab.com');
  if(artId&&artId!==id)url.searchParams.set('print',artId);
  return url.href;
}

export function purchaseListURL(view,deck,hostname,allowed=()=>true){
  if(!['editor','deck'].includes(view))return '';
  const counts=new Map(),offsets=new Map();
  for(const zone of ['cards',...extraDeckKeys]){
    for(const {id,count} of deck[zone]||[]){
      if(!count)continue;
      if(!Number.isInteger(count)||count<1||count>300||!allowed(id)||!guideURL(view,id,null,hostname))return '';
      const start=offsets.get(id)||0;
      for(let i=start;i<start+count;i++){
        const p=deckCardArt(deck,id,i)||id;
        counts.set(p,(counts.get(p)||0)+1);
      }
      offsets.set(id,start+count);
    }
  }
  if(!counts.size)return '';
  const url=new URL('/decks/list/',guideURL(view,counts.keys().next().value,null,hostname));
  url.hash=[...counts].map(([id,n])=>encodeURIComponent(id)+':'+n).join(',');
  return url.href;
}
