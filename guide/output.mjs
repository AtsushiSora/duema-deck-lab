import previews from './page-covers.json' with {type:'json'};
import {records as winnersForPages} from './events.mjs';
import {offlineDecks as practiceRows} from '../dist/offline-decks.js';
import {winnerPath} from './search-practice.mjs';
import {archivePages} from './set-index.mjs';
import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import {metaPages} from './meta.mjs';
import {paths} from './layout.mjs';
import {pageSize,defaultCatalog} from './assets/catalog.js';
import {cardPath} from './assets/shared.js';

export const assets=[...Object.values(previews).map(([file])=>file),'card-report.js','post-draft.js','returning.js','reading.js','cover-decks.png','cover-guides.png','cover-cards.png','options.js','collection.js','sky.jpg','picks.jpg','navigation.js','catalog.js','discover.js','market.js','compare.js','client.js','mark.svg','dragon.svg','dragon-archive.png','dragon-booster.png','dragon-favorite.png','dragon-search.png','dragon-trophy.png','share.jpg','shared.js','shopping.js','style.css'];
// Group by the default display order, before filtering, so the initial list needs one request.
export function photoPages(cards){
  if(!cards.some(c=>c.photos?.length))return [];
  const rows=defaultCatalog(cards);
  const pages=Array.from({length:Math.ceil(rows.length/pageSize)},(_,index)=>({
    file:'photo-links-'+index+'.json',
    ids:rows.slice(index*pageSize,(index+1)*pageSize).flatMap(c=>c.photos||[])
  }));
  const tournament=new Map();
  for(const {tournamentPage,photos} of cards){
    if(!Number.isInteger(tournamentPage))continue;
    if(!tournament.has(tournamentPage))tournament.set(tournamentPage,[]);
    tournament.get(tournamentPage).push(...photos);
  }
  for(const [index,ids] of tournament)pages.push({file:'photo-links-tournament-'+index+'.json',ids});
  return pages;
}
export function checkFiles(directory,cards){
  const pages=[...Object.values(paths),...metaPages,'/decks/collections/','/decks/practice/',...practiceRows.map(d=>'/decks/practice/'+d.id+'/'),...winnersForPages.filter(d=>d.result==='優勝').map(d=>winnerPath(d.id)),...archivePages,'/cards/','/cards/events/','/decks/','/decks/pairs/','/decks/list/','/guides/',...cards.map(c=>cardPath(c.id))];
  const files=[...assets,'cards.json','cards.json.gz','photo-links.json',...photoPages(cards).map(p=>p.file),'guide-prices.json','robots.txt','sitemap.xml',...pages.map(p=>decodeURIComponent(p.slice(1))+'index.html')];
  const missing=new Set(files);
  function walk(prefix){
    for(const entry of readdirSync(join(directory,prefix),{withFileTypes:true})){
      const file=prefix+entry.name;
      if(entry.isDirectory())walk(file+'/');
      else if(!entry.isFile()||!missing.delete(file))throw Error('配信対象外のファイル '+file);
    }
  }
  walk('');
  if(missing.size)throw Error('不足ファイル '+[...missing].slice(0,3).join('、'));
  return {pages,files};
}

export function checkPublicContent(file,data){
  if(/\.afl\.rakuten\.co\.jp|googletagmanager\.com|google-analytics\.com|\/Users\/|\.private\.json|127\.0\.0\.1:|localhost:|data-image=/i.test(data.toString('latin1')))
    throw Error('通常版に含めない文字列を検出 '+file);
}
