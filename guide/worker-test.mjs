// Run a Wrangler dry-run bundle in workerd. All outbound requests end at this fixture.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';
import {priceCron,priceBatch} from './prices.mjs';
import {origin} from './layout.mjs';

if(!process.argv[2])throw Error('ローカル統合版の出力先を指定してください');
const {Miniflare,Response}=createRequire(import.meta.url)('miniflare');
const dir=resolve(process.argv[2]);
const read=file=>readFileSync(join(dir,file),'utf8');
const config=JSON.parse(read('wrangler.json'));
const catalog=JSON.parse(read('ranking-catalog.json'));
const html=read('public/guide/index.html');
assert(config.triggers.crons.includes('0 3 * * *'));
assert(config.assets.run_worker_first.includes('/guide/'));
const entries=Object.entries(catalog);
const [url,entry]=entries.find(([,row])=>!html.includes(row.image))||entries[0];
function sku(itemUrl){
  const shop=new URL(itemUrl).pathname.split('/')[1];
  const id=catalog[itemUrl].image.match(/[?&](?:amp;)?item_id=(\d+)(?:&|")/);
  assert(id,'登録済みの画像に商品番号が必要です');
  return shop+':'+id[1];
}
assert.equal(new Set(entries.map(([itemUrl])=>sku(itemUrl))).size,entries.length);
let rankings=0,prices=0;
const mf=new Miniflare({
  modules:true,scriptPath:join(dir,'output/worker.js'),modulesRoot:dir,
  compatibilityDate:config.compatibility_date,host:'127.0.0.1',kvNamespaces:['RANKING'],
  bindings:{PRICE_SYNC:'1',RAKUTEN_APPLICATION_ID:'local-app',RAKUTEN_ACCESS_KEY:'local-key'},
  serviceBindings:{ASSETS:req=>new Response(new URL(req.url).pathname==='/guide/'?html:'static',
    {headers:{'Content-Type':'text/html',etag:'static'}})},
  outboundService:req=>{
    const api=new URL(req.url);
    assert.equal(api.origin,'https://openapi.rakuten.co.jp');
    assert.equal(api.searchParams.get('applicationId'),'local-app');
    assert.equal(req.headers.get('accessKey'),'local-key');
    if(api.pathname.includes('/IchibaItem/Ranking/')){
      rankings++;
      const Items=rankings===1?[{rank:17,itemCode:sku(url),itemName:entry.card.name,itemUrl:url,availability:1}]:[];
      return Response.json({lastBuildDate:new Date(Date.now()-3000).toISOString(),Items});
    }
    assert(api.pathname.includes('/IchibaItem/Search/'));
    const [itemUrl,{card}]=entries[prices++];
    assert.equal(api.searchParams.get('itemCode'),sku(itemUrl));
    assert(!api.searchParams.has('keyword')&&!api.searchParams.has('shopCode'));
    return Response.json({Items:[{itemCode:sku(itemUrl),itemName:card.name,itemUrl,availability:1,itemPrice:300}]});
  }
});
try{
  const worker=await mf.getWorker();
  const guide=origin+'/guide/';
  const run=async cron=>assert.equal((await worker.scheduled({cron})).outcome,'ok');
  assert((await (await mf.dispatchFetch(guide)).text())===html);
  assert.equal(rankings,0);
  await run('0 3 * * *');
  const res=await mf.dispatchFetch(guide);
  const updated=await res.text();
  assert.equal(res.headers.get('cache-control'),'no-store');
  assert(updated.includes('売れ筋・楽天デイリー 17位')&&updated.includes(entry.image));
  assert(!updated.includes('local-key'));
  assert.equal(await (await mf.dispatchFetch(origin+'/')).text(),'static');
  assert.equal(rankings,1);
  await run('0 3 * * *');
  assert((await (await mf.dispatchFetch(guide)).text())===html);
  assert.equal(rankings,2);
  assert.equal(prices,0);
  await run(priceCron);
  const quotes=await (await mf.dispatchFetch(origin+'/guide-prices.json')).json();
  assert.equal(prices,priceBatch(entries.length));
  assert.equal(Object.keys(quotes).length,prices);
  for(const [itemUrl,{edition}] of entries.slice(0,prices)){
    assert.equal(quotes[edition].price,300);
    assert.equal(quotes[edition].url,itemUrl);
  }
  const one=entries[0][1].edition;
  const scoped=await mf.dispatchFetch(origin+'/guide-prices.json',{headers:{'X-Guide-Editions':one}});
  assert.equal(scoped.status,200);
  assert.deepEqual(await scoped.json(),{[one]:quotes[one]});
  const sold=await mf.dispatchFetch(origin+'/guide-prices.json',{headers:{'X-Guide-Editions':'@sold'}});
  assert.equal(sold.status,200);
  assert.deepEqual(await sold.json(),{});
  assert.equal(prices,priceBatch(entries.length),'reading a detail page never queries a store');
  console.log('ローカル模擬試験合格　定期取得・KV・注目欄・該当なしへの切替・価格照合 '+prices+'件');
}finally{
  await mf.dispose();
}
