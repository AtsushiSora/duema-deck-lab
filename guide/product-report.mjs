// Only private monthly aggregates, never customer, click, or order records.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {article,validateAd} from './ads.mjs';
import {inventory} from './measurement.mjs';

export function attributedSales(rows,products){
 const byURL=new Map(products.map(p=>[p.productUrl,p.id]));
 const totals=new Map();
 let unknown=0;
 for(const row of rows){
  if(!row||Object.keys(row).some(k=>!['measurement','productUrl','orders','yen','clicks'].includes(k))||
     ![row.orders,row.yen,...(Object.hasOwn(row,'clicks')?[row.clicks]:[])].every(n=>Number.isSafeInteger(n)&&n>=0)||typeof row.productUrl!=='string')throw Error('月別の商品集計だけを指定してください');
  const id=byURL.get(row.productUrl);
  if(row.measurement!=='decklab'||!id||article.has(id)){unknown+=row.orders;continue;}
  const item=totals.get(id)||{id,orders:0,yen:0};
  if(row.clicks===undefined||item.clicks===null)item.clicks=null;
  else item.clicks=(item.clicks??0)+row.clicks;
  item.orders+=row.orders;item.yen+=row.yen;totals.set(id,item);
 }
 const includeClicks=rows.some(row=>Object.hasOwn(row,'clicks'));
 for(const item of totals.values()){
  if(!includeClicks)delete item.clicks;
  else item.ordersPer100Clicks=item.clicks?Math.round(10000*item.orders/item.clicks)/100:null;
 }
 return {cards:[...totals.values()].sort((a,b)=>b.orders-a.orders||b.yen-a.yen),unassignedOrders:unknown};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const read=f=>JSON.parse(readFileSync(f,'utf8'));
 const products=read(new URL('images.private.json',import.meta.url));
 const ids=new Set();
 for(const p of products){
  if(ids.has(p.id)||validateAd(p)!=='image')throw Error('画像か登録番号を要確認 '+p.id);
  ids.add(p.id);
 }
 console.log('広告原文と商品URL照合',products.length,inventory(products).counts);
 const file=process.argv[2];
 if(file)console.log(attributedSales(read(file),products));
 else console.log('計測ID別の商品集計は未指定です。在庫・販売状況は別途確認してください。');
}
