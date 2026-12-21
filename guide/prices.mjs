import {origin} from './layout.mjs';
import {jstDay,normalize} from './assets/shared.js';
import {validPrice,checkedQuote,lifetime,priceHeader,validScope} from './assets/market.js';

const endpoint='https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701';
const kvKey='prices:v1';
export const priceCron='1-59/2 * * * *';
// Size a pass for 315 two-minute windows. Leave room for KV and for retries.
export const priceBatch=size=>Math.min(size,40,Math.max(2,Math.ceil(size/315)));
const enabled=env=>env.PRICE_SYNC==='1'&&env.RANKING&&env.RAKUTEN_APPLICATION_ID&&env.RAKUTEN_ACCESS_KEY;

// Search only inside the reviewed shop. The listing slug is not necessarily
// the numeric item ID used by the API. Never substitute another listing.
export function matchQuote(items,url,name,time,old){
  if(!Array.isArray(items))return null;
  const matches=items.filter(row=>{
    if(typeof row?.itemUrl!=='string'||typeof row.itemName!=='string')return false;
    const parts=row.itemUrl.match(/^https?:\/\/item\.rakuten\.co\.jp\/([\w-]+\/[\w.-]+)\/?(?:[?#].*)?$/);
    return parts&&'https://item.rakuten.co.jp/'+parts[1]+'/'===url&&normalize(row.itemName).includes(normalize(name));
  });
  if(matches.length!==1)return null;
  const [row]=matches;
  if([0,'0'].includes(row.availability))return {url,time,soldOut:true};
  if(![1,'1'].includes(row.availability)||!validPrice(row.itemPrice))return null;
  const last=checkedQuote(old,url,time);
  return {url,time,soldOut:false,price:row.itemPrice,...(last?.price?{previous:last.price}:{})};
}

export function publicQuotes(catalog,state,now,scope=null){
  const result={};
  // The saved URL must still belong to the exact edition in the live catalog.
  const values=state?.values||{};
  const ids=scope===null?Object.keys(values):new Set(scope.split(','));
  for(const edition of ids){
    const q=values[edition],url=q?.url;
    if(typeof url!=='string'||!Object.hasOwn(catalog,url)||catalog[url].edition!==edition)continue;
    const clean=checkedQuote(q,url,now);
    if(!clean)continue;
    if(clean.drop)clean.previous=clean.price+clean.drop;
    delete clean.drop;
    result[edition]=clean;
  }
  return result;
}
async function readPriceState(store){
  const state=await store.get(kvKey,'json');
  // A malformed value is not an empty inventory. Never replace it with a
  // partial batch or tell open pages that every previous sellout disappeared.
  if(state!==null&&(!state?.values||typeof state.values!=='object'||Array.isArray(state.values)))
    throw Error('Invalid price snapshot');
  return state;
}
export async function refreshPrices(env,catalog,now=Date.now(),request=fetch,wait=ms=>new Promise(r=>setTimeout(r,ms))){
  if(!enabled(env))return 'disabled';
  const entries=Object.entries(catalog);
  if(!entries.length)return 'empty';
  const state=await readPriceState(env.RANKING);
  const values=publicQuotes(catalog,state,now);
  let cursor=Number.isSafeInteger(state?.cursor)&&state.cursor>=0?state.cursor%entries.length:0;
  const batch=priceBatch(entries.length);
  const start=Date.now();
  // Save a partial pass once. Rate limits and timeouts must not discard
  // the successful lookups, or turn the interrupted listing into a sellout.
  let completed=0;
  const soldOut=new Set();
  try{
    for(let i=0;i<batch;i++){
      // Checkpoint a slow run before the next scheduled invocation.
      if(i&&Date.now()-start>=100000)break;
      if(i)await wait(1100);
      const [url,{edition,card}]=entries[cursor];
      const query=new URLSearchParams({applicationId:env.RAKUTEN_APPLICATION_ID,format:'json',formatVersion:'2',
        keyword:card.name.split(' / ')[0],shopCode:new URL(url).pathname.split('/')[1],availability:'0',
        elements:'itemName,itemUrl,itemPrice,availability'});
      const response=await request(endpoint+'?'+query,{headers:{accessKey:env.RAKUTEN_ACCESS_KEY,Origin:origin,Referer:origin+'/'},
        // Workers supports manual redirects. Reject 3xx below without forwarding credentials.
        redirect:'manual',signal:AbortSignal.timeout(8000)});
      if(!response.ok&&response.status!==400)throw Error('楽天の商品情報を取得できません');
      const data=response.ok?await response.json():null;
      const items=data?.Items??data?.items;
      if(response.ok&&(!Array.isArray(items)||data.error))throw Error('商品情報の応答形式を確認してください');
      const quote=matchQuote(items,url,card.name,now,values[edition]);
      if(quote?.soldOut)soldOut.add(url);
      if(quote)values[edition]=quote;
      // An empty result, rejected query or ambiguous match cannot prove a
      // restock. publicQuotes already filters by exact URL and original expiry.
      else if(!values[edition]?.soldOut)delete values[edition];
      cursor=(cursor+1)%entries.length;
      completed++;
    }
  }finally{
    if(completed)await env.RANKING.put(kvKey,JSON.stringify({cursor,values}),{expirationTtl:lifetime/1000});
    // Only withdraw the exact ranked printing on a later confirmed sellout.
    // No extra shop requests or large price reads when serving the homepage.
    if(soldOut.size){
      const day=jstDay(now),key='daily:'+day;
      const snapshot=await env.RANKING.get(key,'json');
      const pick=snapshot?.pick;
      if(snapshot?.day===day&&Number.isSafeInteger(snapshot.checkedAt)&&snapshot.checkedAt<now&&
         soldOut.has(pick?.url)&&catalog[pick.url].edition===pick.edition){
        await env.RANKING.put(key,JSON.stringify({day,pick:null,checkedAt:now}),{expirationTtl:86400});
      }
    }
  }
  return 'updated';
}

export async function servePrices(env,catalog,now=Date.now(),scope=null){
  const headers={'cache-control':'no-store',vary:priceHeader};
  if(scope!==null&&!validScope(scope))return Response.json({},{status:400,headers});
  if(!enabled(env))return Response.json({},{headers});
  try{
    const state=await readPriceState(env.RANKING);
    return Response.json(publicQuotes(catalog,state,now,scope),{headers});
  }catch{
    return Response.json({},{status:503,headers});
  }
}
