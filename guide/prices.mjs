import {origin} from './layout.mjs';
import {jstDay,normalize} from './assets/shared.js';
import {validPrice,checkedQuote,lifetime,priceHeader,validScope,soldScope} from './assets/market.js';

const endpoint='https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701';
const kvKey='prices:v1';
export const priceCron='1-59/2 * * * *';
// Size a pass for 315 two-minute windows. Leave room for KV and for retries.
export const priceBatch=size=>Math.min(size,40,Math.max(2,Math.ceil(size/315)));
const enabled=env=>env.PRICE_SYNC==='1'&&env.RANKING&&env.RAKUTEN_APPLICATION_ID&&env.RAKUTEN_ACCESS_KEY;

// Only compare names after the full reviewed shop URL matches. Some shops
// encode symbols in titles or separate two faces with a space instead of ／.
// Preserve symbols such as ×, ∞ and †. Never match on the front face alone.
const entities={
  rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…',infin:'∞',times:'×',dagger:'†',
  uarr:'↑',rarr:'→',forall:'∀',minus:'−',amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'
};
const titleKey=text=>normalize(text).replace(/[’‘]/g,"'").replace(/[“”‟"]/g,'')
  .replace(/〈/g,'<').replace(/〉/g,'>').replace(/〜/g,'~');
function faces(name){
  const parts=name.split('/').map(s=>s.trim());
  return parts.length===2&&parts.every(Boolean)?parts:null;
}
export function matchesProductName(title,name){
  if(typeof title!=='string'||typeof name!=='string')return false;
  const raw=normalize(name);
  if(!raw)return false;
  if(normalize(title).includes(raw))return true;
  const decoded=title.replaceAll('&amp;amp;','&amp;').replace(/&([a-z]+);/g,(token,key)=>Object.hasOwn(entities,key)?entities[key]:token);
  const product=titleKey(decoded),key=titleKey(name);
  if(!key)return false;
  if(product.includes(key))return true;
  // Some titles render the half-width dash in “Ｒｰ夢” as a minus sign.
  if(name.includes('ｰ')&&product.includes(titleKey(name.replaceAll('ｰ','−'))))return true;
  const pair=faces(name);
  if(pair){
    // Require an actual separator between the two titles before removing spaces.
    const [front,back]=pair.map(titleKey);
    if(!front||!back)return false;
    if(!product.includes(front+back))return false;
    for(const gap of decoded.matchAll(/\s+/g)){
      if(titleKey(decoded.slice(0,gap.index)).endsWith(front)&&
         titleKey(decoded.slice(gap.index+gap[0].length)).startsWith(back))return true;
    }
    return false;
  }
  return key.length>4&&key.startsWith('*/')&&key.endsWith('/*')&&product.includes('*'+key.slice(2,-2)+'*');
}

// Exact labels observed on 2026-12-22. For these listings only, the shop
// omits/replaces symbols in the card name. Keep its printed set and number
// mandatory; "?" is literal, never a wildcard. See REVIEW-2026-12-22.md.
const listingLabels=new Map([
  ["fullahead:12105788","fullahead/dm24-ex01-017/","カシス・グレープ / ♥トキメク思いがグレイドをあげ～る","DM24-EX1 17 VR","カシス・グレープ／ トキメク思いがグレイドをあげ～る"],
  ["surugaya-a-too:366942012","surugaya-a-too/4030527-1/","ケングレンオー ～出発～","DM-32","101/110/Y8","ケングレンオー 出発"],
  ["toretoku:10452971","toretoku/193846j/","卍∞ ジ・エンデザーク ∞卍","DMBD12 G1/G16","卍ジ・エンデザーク卍"],
  ["realize-store-2:10373986","realize-store-2/ex12172007tt090/","カシス・ソーダ / ♥あたしたちがみんなに元気を届け～る","DMEX12 90/110","カシス・ソーダ／あたしたちがみんなに元気を届け～る"],
  ["kamehonpo:10058496","kamehonpo/19317044/","*/零幻ノギューゾ/*","DMEX19 U 44/68","零幻ノギューゾ"],
  ["realize-store-2:10372298","realize-store-2/dmrp06tt036/","スパーク×スパーク","DMRP06 36/93","スパーク?スパーク"],
  ["kamehonpo:10051504","kamehonpo/19571091/","魔王と天使 <アブゾ・ドルバ.Star>","DMRP19 VR 7/95","魔王と天使 アブゾ・ドルバ.Star"],
  ["realize-store-2:10377258","realize-store-2/rp20182112tt063/","神聖十二神騎:||","DMRP20 63/95","神聖十二神騎__"],
  ["fullahead:12105805","fullahead/dm24-ex01-036/","カシス・パイン / ♥あたしのスパークがメロメロにさせ～る","DM24-EX1 36 R","カシス・パイン／ あたしのスパークがメロメロにさせ～る"],
  ["linears:10800972","linears/votyfmydbfrt2dv3otxgwce5oe/","激相撲！ツッパリキシ","DMR04-055-C","激相撲 ツッパリキシ"],
  ["realize-store-2:10109721","realize-store-2/dmr07035/","ガチンコ・ル－レット","DMR07 35/55","ガチンコ・ル?レット"],
  ["mediaworldkaitoriworld:10008404","mediaworldkaitoriworld/16005659001/","【問１】 テック__","DMR22 43/74","【問1】 テック↑"],
  ["realize-store-2:10101338","realize-store-2/041701mu49play/","【問３】ジーン⤴","DMR23 23/74","【問3】ジーン↑"],
  ["kamehonpo:10054399","kamehonpo/198360033/","ゲンムエンペラー ＜バロム.Star＞","DMRP20 SR S3/S11","ゲンムエンペラー バロム.Star"],
  ["realize-store-2:10370457","realize-store-2/bd11dm161911tt35/","ポットパイハット小僧/シチュ―引き回し","DMBD11 基本J 8/15","ポットパイハット小僧/シチュー引き回し"]
].map(([code,path,name,...parts])=>[code,{url:'https://item.rakuten.co.jp/'+path,name,parts}]));

export function matchesListing(title,name,url,code){
  if(matchesProductName(title,name))return true;
  const reviewed=listingLabels.get(code);
  if(!reviewed||reviewed.url!==url||reviewed.name!==name||typeof title!=='string')return false;
  const text=title.replaceAll('&uarr;','↑').normalize('NFKC').replace(/\s+/g,' ');
  return reviewed.parts.every(part=>{
    const label=part.normalize('NFKC');
    const at=text.indexOf(label);
    if(at<0)return false;
    // Do not accept a partial fraction such as 7/95 for 7/950.
    return !/\d$/.test(label)||!/\d/.test(text[at+label.length]??'');
  });
}

// The original, validated image link carries the numeric item ID. A listing
// slug can differ from it. Never forward the image URL or tracking parameters.
export function reviewedItemCode(url,image){
  const src=typeof image==='string'&&image.match(/<img src="(https:\/\/hbb\.afl\.rakuten\.co\.jp\/hgb\/[^"]+)"/)?.[1];
  if(!src)return null;
  const ids=new URL(src.replaceAll('&amp;','&')).searchParams.getAll('item_id');
  if(ids.length!==1||!/^[1-9][0-9]{0,14}$/.test(ids[0]))return null;
  return new URL(url).pathname.split('/')[1]+':'+ids[0];
}

// Search only inside the reviewed shop. The listing slug is not necessarily
// the numeric item ID used by the API. Never substitute another listing.
export function matchQuote(items,url,name,time,old,code=null){
  if(!Array.isArray(items))return null;
  const matches=items.filter(row=>{
    if(typeof row?.itemUrl!=='string'||typeof row.itemName!=='string')return false;
    if(code&&row.itemCode!==code)return false;
    const parts=row.itemUrl.match(/^https?:\/\/item\.rakuten\.co\.jp\/([\w-]+\/[\w.-]+)\/?(?:[?#].*)?$/);
    return parts&&'https://item.rakuten.co.jp/'+parts[1]+'/'===url&&matchesListing(row.itemName,name,url,code);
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
  const ids=scope===null||scope===soldScope?Object.keys(values):new Set(scope.split(','));
  for(const edition of ids){
    const q=values[edition],url=q?.url;
    if(scope===soldScope&&q?.soldOut!==true)continue;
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
      const [url,{edition,card,image}]=entries[cursor];
      const code=reviewedItemCode(url,image);
      const selector=code?{itemCode:code}:{keyword:faces(card.name)?.[0]??card.name,shopCode:new URL(url).pathname.split('/')[1]};
      const query=new URLSearchParams({applicationId:env.RAKUTEN_APPLICATION_ID,format:'json',formatVersion:'2',
        ...selector,availability:'0',elements:'itemCode,itemName,itemUrl,itemPrice,availability'});
      const response=await request(endpoint+'?'+query,{headers:{accessKey:env.RAKUTEN_ACCESS_KEY,Origin:origin,Referer:origin+'/'},
        // Workers supports manual redirects. Reject 3xx below without forwarding credentials.
        redirect:'manual',signal:AbortSignal.timeout(8000)});
      if(!response.ok&&response.status!==400)throw Error('楽天の商品情報を取得できません');
      const data=response.ok?await response.json():null;
      const items=data?.Items??data?.items;
      if(response.ok&&(!Array.isArray(items)||data.error))throw Error('商品情報の応答形式を確認してください');
      const quote=matchQuote(items,url,card.name,now,values[edition],code);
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
  if(scope!==null&&scope!==soldScope&&!validScope(scope))return Response.json({},{status:400,headers});
  if(!enabled(env))return Response.json({},{headers});
  try{
    const state=await readPriceState(env.RANKING);
    return Response.json(publicQuotes(catalog,state,now,scope),{headers});
  }catch{
    return Response.json({},{status:503,headers});
  }
}
