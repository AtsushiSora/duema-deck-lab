import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import {metaPages} from './meta.mjs';
import {paths} from './layout.mjs';
import {cardPath} from './assets/shared.js';

export const assets=['cover-decks.png','cover-guides.png','cover-cards.png','options.js','collection.js','card-fan.svg','sky.jpg','picks.jpg','navigation.js','catalog.js','discover.js','market.js','compare.js','client.js','mark.svg','share.jpg','shared.js','shopping.js','style.css'];
export function checkFiles(directory,cards){
  const pages=[...Object.values(paths),...metaPages,'/cards/','/cards/events/','/decks/','/decks/pairs/','/decks/list/','/guides/',...cards.map(c=>cardPath(c.id))];
  const files=[...assets,'cards.json','cards.json.gz','photo-links.json','guide-prices.json','robots.txt','sitemap.xml',...pages.map(p=>decodeURIComponent(p.slice(1))+'index.html')];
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
