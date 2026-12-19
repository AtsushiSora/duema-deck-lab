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
  return {url,time:q.time,soldOut:false,price:q.price,drop};
}
let quotes={};
const views=new Set();
let active=false;
export function watchQuotes(view){
  views.add(view);
  if(active){view();return}
  active=true;
  async function refresh(){
    try{
      const res=await fetch('/guide-prices.json',{cache:'no-store'});
      quotes=res.ok?(await res.json()||{}):{};
    }catch{quotes={}}
    for(const fn of views)fn();
    if(Object.keys(quotes).length)setTimeout(refresh,10*60*1000);
  }
  refresh();
}
export const quoteFor=(id,url)=>checkedQuote(quotes[id],url);
export function quoteNote(q){
  if(!q)return '';
  const text=q.soldOut?'この店舗では売り切れ':yen(q.price)+(q.drop?'　前回より '+yen(q.drop)+' 値下がり':'');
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
