import {readFileSync,copyFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {battlePaths} from './battle-api.mjs';
import {priceCron} from './prices.mjs';
import {rankingCatalog} from './sales.mjs';

export function rankingConfig(config,namespace,prices=false){
  if(!/^[0-9a-f]{32}$/.test(namespace)||/^([0-9a-f])\1{31}$/.test(namespace))throw Error('ランキング専用KVのIDを確認してください');
  return {...config,assets:{...config.assets,run_worker_first:['/guide/','/guide-prices.json',...battlePaths]},
    vars:{PRICE_SYNC:prices?'1':'0'},kv_namespaces:[{binding:'RANKING',id:namespace}],
    triggers:{crons:['0 3 * * *',...(prices?[priceCron]:[])]}};
}

// Generate a self-contained Worker from the very same build as the static site.
// The public assets folder must never contain bindings or the server catalog.
export function stageRanking(directory,config,cards,namespace,prices){
  const output=rankingConfig(config,namespace,prices);
  const links=JSON.parse(readFileSync(join(directory,'public/photo-links.json'),'utf8'));
  const products=Object.assign({},...cards.map(c=>c.products||{}));
  const catalog=rankingCatalog(cards,new Map(Object.entries(links)),products);
  if(!Object.keys(catalog).length||Object.keys(catalog).length!==Object.keys(links).length)
    throw Error('広告付きビルドの画像と商品URLを確認してください');
  for(const file of ['sales.mjs','prices.mjs','layout.mjs','page-covers.json','assets/shared.js','assets/market.js']){
    const path=join(directory,file);
    mkdirSync(dirname(path),{recursive:true});
    copyFileSync(new URL(file,import.meta.url),path);
  }
  writeFileSync(join(directory,'ranking-catalog.json'),JSON.stringify(catalog));
  writeFileSync(join(directory,'worker.mjs'),`import catalog from './ranking-catalog.json' with {type:'json'};
import {rankingWorker} from './sales.mjs';
import {withBattleApi} from './battle-api.mjs';
export default withBattleApi(rankingWorker(catalog));
`);
  return output;
}
