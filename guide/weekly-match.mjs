import {offlineDecks} from '../dist/offline-decks.js';
import {guideRecipe} from '../dist/guide-link.js';
import {origin} from './layout.mjs';
import {escapeHTML as e} from './assets/shared.js';
import {metaDecks,metaPath} from './meta.mjs';

// Rotate only checked, packaged recipes. The date on a source is not the date of the pick.
export function weeklyMatches(records,registry,byPrinting){
 const groups=new Map();
 function add(label,url,context,name,rows){
  const tally=new Map();
  for(const row of rows){
   const id=registry.get(row.id)?.id||byPrinting.get(row.id);
   tally.set(id,(tally.get(id)||0)+row.count);
  }
  const cards=Array.from(tally,([id,count])=>({id,count}));
  const hash=encodeURIComponent(JSON.stringify({name,cards}));
  try{guideRecipe('#try='+hash,registry)}catch{return}
  if(!groups.has(label))groups.set(label,[]);
  const kind=label==='環境デッキ'||label==='新弾研究'?'play':'versus';
  groups.get(label).push(`<div hidden><small>${label}</small><a href="${e(url)}">${e(name)} →</a><p>${e(context)}</p>
   <a class="week-game" href="${origin}/#${kind}=${hash}">${kind==='play'?'この40枚で遊ぶ':'このデッキに挑戦'} →</a></div>`);
 }
 for(const d of offlineDecks.filter(d=>d.category==='大会入賞'))add('大会入賞',d.url,d.event+' ・ '+d.plan,d.name,d.cards);
 for(const d of offlineDecks.filter(d=>d.category==='新弾研究'))add('新弾研究','/cards/dm26rp4/',d.plan,d.name,d.cards);
 for(const d of records.filter(d=>d.result==='優勝'&&!d.extraCount).sort((a,b)=>b.year-a.year)){
  add('歴代優勝','/decks/#'+d.id,d.event+' 優勝',d.name,d.cards);
 }
 for(const [slug,d] of Object.entries(metaDecks))add('環境デッキ',metaPath(slug),d.style,d.name,Object.entries(d.cards).map(([id,count])=>({id,count})));
 if(groups.size!==4)throw Error('週間の対戦候補を確認してください');
 return '<section class="weekly-pick" hidden><small>今週のおすすめデッキ</small>'+
  Array.from(groups.values(),list=>'<section hidden>'+list.join('')+'</section>').join('')+'</section>';
}
