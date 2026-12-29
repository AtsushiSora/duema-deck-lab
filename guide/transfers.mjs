import {guideRecipe} from '../dist/guide-link.js';
import {escapeHTML as e} from './assets/shared.js';
import {origin} from './layout.mjs';

// All imports use the same validation as the editor. No exemption for past winners.
export function deckActions(registry,byID,byPrinting){
  return function actions(name,rows,extra=0){
    const main=new Map(),prints=[];
    for(const {id,count,print} of rows){
      const edition=print||id;
      const canonical=byPrinting.get(edition)||edition;
      if(!byID.has(canonical)||!Number.isInteger(count)||count<1)throw Error('不正な収録番号・枚数 '+edition);
      main.set(canonical,(main.get(canonical)||0)+count);
      prints.push(encodeURIComponent(edition)+':'+count);
    }
    const cards=Array.from(main,([id,count])=>({id,count}));
    const hash='#try='+encodeURIComponent(JSON.stringify({name,cards}));
    let game='<small>現行のオリジナルでそのまま使えない構築です。</small>';
    if(extra)game='<small>追加ゾーンを除いたメインデッキのみを表示しています。</small>';
    else{
      try{
        guideRecipe(hash,registry);
        const payload=e(hash.slice(5));
        game='<a class="btn play-now" href="'+origin+'/#play='+payload+'">このデッキで遊ぶ →</a>'+
          '<a class="more" href="'+origin+'/#versus='+payload+'">このデッキに挑戦 →</a>'+
          '<a class="try-deck" href="'+origin+'/'+e(hash)+'">編集して試す</a>';
      }catch{/* The purchase list remains available for historical formats. */}
    }
    return '<div class="deck-actions">'+game+'<a href="/decks/list/?collection=1#'+e(prints.join(','))+'">所持枚数と比べて不足分を確認 →</a></div>';
  };
}
