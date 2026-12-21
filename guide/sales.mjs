import {priceCron,refreshPrices,servePrices,matchesListing,reviewedItemCode} from './prices.mjs';
import {priceHeader} from './assets/market.js';
import {jstDay} from './assets/shared.js';
import {spotTemplate,origin} from './layout.mjs';

const genre='207659'; // 楽天市場 > カードゲーム (all games, not just Duel Masters)
const endpoint='https://openapi.rakuten.co.jp/ichibaranking/api/IchibaItem/Ranking/20220601';
const dailyURL='https://ranking.rakuten.co.jp/daily/'+genre+'/';
const validRank=value=>Number.isInteger(value)&&value>=1&&value<=1000;

// Built only from validated, active image ads. A shop's item URL is specific
// to the printing we reviewed. Never replace it with a name or itemCode match.
export function rankingCatalog(cards,images,products){
  const catalog={};
  for(const {id,name,civ,type,prints} of cards){
    for(const edition of [id,...prints]){
      if(!images.has(edition))continue;
      const url=products[edition];
      if(!/^https:\/\/item\.rakuten\.co\.jp\/[\w-]+\/[\w.-]+\/$/.test(url)||catalog[url])
        throw Error('ランキングの掲載商品が不明または重複 '+edition);
      catalog[url]={card:{id,name,civ,type},edition,image:images.get(edition)};
    }
  }
  return catalog;
}

function findMatch(rows,catalog){
  let best=null;
  for(const row of rows){
    if(!row||![1,'1'].includes(row.availability)||typeof row.itemName!=='string')continue;
    const rank=typeof row.rank==='string'&&/^\d+$/.test(row.rank)?Number(row.rank):row.rank;
    if(!validRank(rank)||(best&&rank>=best.rank))continue;
    const match=typeof row.itemUrl==='string'&&row.itemUrl.match(/^https?:\/\/item\.rakuten\.co\.jp\/([\w-]+\/[\w.-]+)\/?(?:[?#].*)?$/);
    if(!match)continue;
    const url='https://item.rakuten.co.jp/'+match[1]+'/';
    const entry=catalog[url];
    if(!entry)continue;
    const code=reviewedItemCode(url,entry.image);
    if(code&&row.itemCode!==code)continue;
    if(matchesListing(row.itemName,entry.card.name,url,code))
      best={url,edition:entry.edition,rank};
  }
  return best;
}

// Scheduled only. No browser or page request triggers an API call.
export async function refreshRanking(env,catalog,now=Date.now(),request=fetch,
  wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
  const {RAKUTEN_APPLICATION_ID:app,RAKUTEN_ACCESS_KEY:key,RANKING:store}=env;
  if(!app||!key||!store)return 'disabled';
  const day=jstDay(now);
  const url=new URL(endpoint);
  url.search=new URLSearchParams({applicationId:app,format:'json',formatVersion:'2',genreId:genre,
    elements:'lastBuildDate,rank,itemCode,itemUrl,itemName,availability'});
  // Up to 34 pages, stop on the first page containing a reviewed item.
  let pick=null;
  for(let page=1;page<=34;page++){
    if(page>1)await wait(1100);
    url.searchParams.set('page',page);
    const res=await request(url.href,{headers:{accessKey:key,Origin:origin,Referer:origin+'/'},
      // Workers supports manual redirects. Reject 3xx below without forwarding credentials.
      redirect:'manual',signal:AbortSignal.timeout(8000)});
    if(!res.ok)throw Error('ランキング取得失敗');
    const data=await res.json();
    const rows=data?.Items??data?.items;
    if(!Array.isArray(rows)||data.error)throw Error('ランキング形式エラー');
    if(!rows.length)break;
    const stamp=String(data.lastBuildDate).trim().replace(/ JST$/,' +0900');
    // Some timestamps omit a zone. Treat those as Japan time on UTC Workers too.
    const local=/^\d{4}[-/]\d{2}[-/]\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(stamp);
    const updated=Date.parse(local?stamp.replaceAll('/','-').replace(' ','T')+'+09:00':stamp);
    if(!Number.isFinite(updated)||jstDay(updated)!==day||updated>now)throw Error('ランキング更新日を確認できません');
    // A changed API schema must not be reported as an empty ranking.
    if(!rows.some(row=>row&&[0,1,'0','1'].includes(row.availability)&&
      typeof row.itemName==='string'&&row.itemName.trim()&&typeof row.itemUrl==='string'&&row.itemUrl.trim()&&
      ['string','number'].includes(typeof row.rank)&&validRank(Number(row.rank))))
      throw Error('ランキング項目を確認できません');
    pick=findMatch(rows,catalog);
    if(pick)break;
  }
  // No product text, image markup or credentials from the response go into KV.
  await store.put('daily:'+day,JSON.stringify({day,pick,checkedAt:now}),{expirationTtl:86400});
  return pick?'matched':'empty';
}

export function rankedTemplate(snapshot,catalog,now=Date.now()){
  const day=jstDay(now),pick=snapshot?.pick;
  if(snapshot?.day!==day||!validRank(pick?.rank)||typeof pick.url!=='string'||!Object.hasOwn(catalog,pick.url))return '';
  const entry=catalog[pick.url];
  if(entry.edition!==pick.edition)return '';
  const checked=snapshot.checkedAt;
  if(!Number.isSafeInteger(checked)||checked<=0||checked>now||jstDay(checked)!==day)return '';
  const source=`<a class="spot-source" href="${dailyURL}" target="_blank" rel="noopener">楽天市場・カードゲーム部門 ↗<time datetime="${day}" data-checked="${checked}">${day.replaceAll('-','/')} 更新</time></a>
      <small><!-- Rakuten Web Services Attribution Snippet FROM HERE -->
<a href="https://developers.rakuten.com/" target="_blank">Supported by Rakuten Developers</a>
<!-- Rakuten Web Services Attribution Snippet TO HERE --></small>`;
  return spotTemplate({...entry,group:'sales',reason:`売れ筋・楽天デイリー ${pick.rank}位`},entry.image,source);
}

export function rankingWorker(catalog){
  return {
    async scheduled(event,env){
      if(event.cron===priceCron){
        try{await refreshPrices(env,catalog)}catch{throw Error('価格・在庫の更新に失敗しました')}
        return;
      }
      try{
        const status=await refreshRanking(env,catalog);
        console.log('daily ranking:',status);
      }catch{
        // Never log a request URL, upstream response or key.
        throw Error('楽天ランキングの更新に失敗しました');
      }
    },
    async fetch(request,env){
      if(request.method==='GET'&&new URL(request.url).pathname==='/guide-prices.json')
        return servePrices(env,catalog,Date.now(),request.headers.get(priceHeader));
      if(request.method!=='GET'||new URL(request.url).pathname!=='/guide/'||!env.RANKING)
        return env.ASSETS.fetch(request);
      const now=Date.now();
      let template;
      try{
        template=rankedTemplate(await env.RANKING.get('daily:'+jstDay(now),'json'),catalog,now);
      }catch{ /* A KV outage must not interrupt the guide. */ }
      if(!template)return env.ASSETS.fetch(request);
      const asset=await env.ASSETS.fetch(new URL('/guide/',request.url).href);
      if(asset.status!==200||!asset.headers.get('content-type')?.includes('text/html'))return asset;
      const headers=new Headers(asset.headers);
      for(const name of ['etag','last-modified','content-length','content-encoding'])headers.delete(name);
      headers.set('cache-control','no-store');
      const html=(await asset.text()).replace('<!-- daily-ranking -->',()=>template);
      return new Response(html,{headers});
    }
  };
}
