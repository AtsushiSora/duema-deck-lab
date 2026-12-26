import {deckCardArt,deckArtFields} from './card-printings.js';
import {extraDeckKeys} from './deck-format.js';

// Only expose the public guide on the two public app hosts and local previews.
export function guideURL(view,id,artId,hostname) {
  if(!['editor','deck','analysis','decks','setup','challenge','strongest','offline','endurance','history','records','practice','beginner','tournament','duel','account'].includes(view)||!id||id==='dm23bd4-010')return '';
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

// Import only the public recipe's name, 40 main-deck cards and known printings. Never import
// saved identifiers, formats, user metadata or historical rule exemptions.
export function guideRecipe(hash,registry){
  if(!hash.startsWith('#try=')||hash.length>8192)throw Error('構築例の形式を確認してください');
  const data=JSON.parse(decodeURIComponent(hash.slice(5)));
  if(typeof data?.name!=='string'||!data.name.trim()||data.name.length>50||
     !Array.isArray(data.cards)||data.cards.length>40)throw Error('構築例の名前か枚数が不正です');
  const cards=data.cards.map(({id,count})=>{
    const card=typeof id==='string'&&registry.get(id);
    if(!card?.supported||card.id!==id||!Number.isInteger(count)||count<1||count>40)
      throw Error('カード名か枚数が不正です');
    return {id,count};
  });
  const deck={name:data.name,cards,format:'original'};
  if(cards.reduce((n,c)=>n+c.count,0)!==40||registry.validate(deck).length)throw Error('使用できない構築例です');
  return {...deck,...deckArtFields({...deck,cardArt:data.cardArt})};
}
