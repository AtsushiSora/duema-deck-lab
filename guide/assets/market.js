// The static build always ships an empty snapshot. Only the optional Worker
// provides quotes. No browser requests or personal lists go to the store API.
export const lifetime=12*3600000;
export const yen=n=>n.toLocaleString('ja-JP')+'円';
export const validPrice=n=>Number.isInteger(n)&&n>0&&n<=99999999;
export const priceKey='guide.unitPrices.v1';
export function readPrices(){
  try{return Object.fromEntries(Object.entries(JSON.parse(sessionStorage.getItem(priceKey))||{}).filter(([,v])=>validPrice(v)))}
  catch{return {}}
}
export function checkedQuote(q,url,now=Date.now()){
  if(!url||q?.url!==url||!Number.isSafeInteger(q.time)||q.time>now||now-q.time>=lifetime)return null;
  if(q.soldOut===true)return {url,time:q.time,soldOut:true};
  if(q.soldOut!==false||!validPrice(q.price))return null;
  const drop=validPrice(q.previous)&&q.previous>q.price?q.previous-q.price:0;
  const rise=validPrice(q.previous)&&q.previous<q.price?q.price-q.previous:0;
  return {url,time:q.time,soldOut:false,price:q.price,drop,...(rise?{rise}:{})};
}
// Restrict detail pages to their static offers and suggestions. Never derive
// this from the selected printing, search text, favorites or local collection.
export const priceHeader='X-Guide-Editions';
// This constant never carries a search, a saved item or a browsing history.
export const soldScope='@sold';
export const validScope=value=>typeof value==='string'&&value.length<=2048&&
  /^(?:[A-Za-z0-9_+-]{1,64},){0,95}[A-Za-z0-9_+-]{1,64}$/.test(value);
function detailPriceHeaders(){
  const block=document.getElementById?.('products');
  if(!block||!document.getElementById('edition'))return;
  const ids=new Set(Object.keys(JSON.parse(block.textContent)));
  for(const el of document.querySelectorAll('[data-product-photos] [data-photo]'))ids.add(el.dataset.photo);
  const scope=[...ids].join(',');
  if(validScope(scope))return {[priceHeader]:scope};
}
let quotes={};
const views=new Set();
let requirePrices;
export function watchQuotes(view,{stockOnly=false}={}){
  views.add(view);
  if(requirePrices){
    if(!stockOnly)requirePrices();
    view();
    return;
  }
  let headers=detailPriceHeaders()??(stockOnly?{[priceHeader]:soldScope}:undefined);
  const interval=10*60*1000;
  let timer,expiry,pending=false,next=0;
  // A list can switch to favorites without navigating. Upgrade once, after
  // any in-flight stock check, so a late response cannot erase new prices.
  requirePrices=()=>{
    if(headers?.[priceHeader]!==soldScope)return;
    headers=undefined;
    next=0;
    refresh();
  };
  function paint(){
    clearTimeout(expiry);
    const now=Date.now();
    let remaining=Infinity;
    for(const q of Object.values(quotes)){
      if(!Number.isSafeInteger(q?.time))continue;
      const ms=q.time+lifetime-now;
      if(ms>0&&ms<=lifetime)remaining=Math.min(ms,remaining);
    }
    if(Number.isFinite(remaining))expiry=setTimeout(paint,remaining);
    for(const fn of views)fn();
  }
  async function refresh(){
    if(pending||document.hidden)return;
    clearTimeout(timer);
    pending=true;
    const requested=headers;
    try{
      const res=await fetch('/guide-prices.json',{headers,cache:'no-store',signal:AbortSignal.timeout(12000)});
      // A failed poll is not a restock. Keep the previous snapshot only until
      // checkedQuote's expiry. A valid empty response explicitly clears it.
      if(res.ok){
        const data=await res.json();
        if(data&&typeof data==='object'&&!Array.isArray(data))quotes=data;
      }
    }catch{/* Retry on the next timer or when the browser comes online. */}
    finally{
      pending=false;
      if(requested!==headers)refresh();
      else{
        next=Date.now()+interval;
        timer=setTimeout(refresh,interval);
      }
    }
    paint();
  }
  function resume(){
    if(document.hidden)return;
    paint();
    if(Date.now()>=next)refresh();
  }
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',event=>{if(event.persisted)resume()});
  window.addEventListener('online',refresh);
  refresh();
}
export const quoteFor=(id,url)=>checkedQuote(quotes[id],url);
export function quoteNote(q){
  if(!q)return '';
  const text=q.soldOut?'この店舗では売り切れ':'在庫あり　'+yen(q.price)+(q.drop?'　前回より '+yen(q.drop)+' 値下がり':q.rise?'　前回より '+yen(q.rise)+' 値上がり':'');
  const stamp=new Date(q.time+9*3600000).toISOString().slice(5,16).replace('T',' ');
  return `<div class="quote"><b>${text}</b><small>楽天市場 ／ ${stamp} 時点（日本時間・送料別）</small><small><a href="https://developers.rakuten.com/" target="_blank" rel="noopener">Supported by Rakuten Developers</a></small></div>`;
}
export function estimate(rows,manual,lookup=quoteFor){
  let total=0,unknown=0;
  const amounts=rows.map(({id,card,missing})=>{
    const quote=lookup(id,card.products?.[id]);
    const price=manual[id]??quote?.price;
    if(!validPrice(price)){unknown+=missing;return {quote}}
    const amount=price*missing;
    total+=amount;
    return {quote,amount};
  });
  return {total,unknown,amounts};
}

// Keep estimates in this tab, separate from manual prices and shared deck URLs.
export function projectedCost(total,unknown,unit){
  return !unknown?total:validPrice(unit)?total+unknown*unit:null;
}
export function estimateSettings(value={}){
  const {unit,budget,exact}=value||{};
  return {unit:validPrice(unit)?unit:null,budget:budget===0||validPrice(budget)?budget:null,exact:exact===true};
}
const settingsKey='guide.estimate.v1';
export function readEstimate(){
  try{return estimateSettings(JSON.parse(sessionStorage.getItem(settingsKey)))}
  catch{return estimateSettings()}
}
export function writeEstimate(settings){
  try{sessionStorage.setItem(settingsKey,JSON.stringify(estimateSettings(settings)));return true}
  catch{return false}
}
export function budgetNote(cost,budget){
  if(budget==null)return '';
  if(cost==null)return '予算判定には単価が必要です';
  return cost>budget?'予算を'+yen(cost-budget)+'超過':cost===budget?'予算ちょうど':'予算まであと'+yen(budget-cost);
}

export function printOffers(versions,products,current,failed=new Set(),lookup=quoteFor){
  return versions.filter(v=>v.id!==current&&products[v.id]&&!failed.has(v.id))
    .map(v=>({...v,quote:lookup(v.id,products[v.id])}))
    .filter(v=>!v.quote?.soldOut)
    .sort((a,b)=>(a.quote?.price??Infinity)-(b.quote?.price??Infinity));
}
