// Explicit local connection test. Never use a Cloudflare binding or follow a product link.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {refreshPrices,publicQuotes} from './prices.mjs';
import {readAds} from './ads.mjs';
import {rankingCatalog,refreshRanking,rankedTemplate} from './sales.mjs';

function approvedCatalog(){
  const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
  const output='../tmp/launch/guide-affiliate/';
  const cards=read(output+'public/cards.json');
  const editions=new Set(cards.flatMap(c=>[c.id,...c.prints]));
  const {cardImages}=readAds(new URL('images.private.json',import.meta.url),editions,new Set(read('paused.json')));
  const reviewed=rankingCatalog(cards,cardImages,read('products.json'));
  if(!cardImages.size||Object.keys(reviewed).length!==cardImages.size||
    !isDeepStrictEqual(read(output+'ranking-catalog.json'),reviewed))throw Error('stale build');
  return reviewed;
}

export async function checkRanking(credentials,catalog,request=fetch,now=Date.now(),wait){
  const {RAKUTEN_APPLICATION_ID,RAKUTEN_ACCESS_KEY}=credentials;
  if(!RAKUTEN_APPLICATION_ID?.trim()||!RAKUTEN_ACCESS_KEY?.trim())return {status:'disabled',pages:0};
  let pages=0,snapshot,http;
  const env={RAKUTEN_APPLICATION_ID,RAKUTEN_ACCESS_KEY,RANKING:{
    put:(_key,body)=>{snapshot=JSON.parse(body)}
  }};
  try{
    const status=await refreshRanking(env,catalog,now,async(url,opts)=>{
      http=undefined;
      const response=await request(url,opts);
      if(!response.ok)http=response.status;
      else pages++;
      return response;
    },wait);
    if(status==='empty')return {status,pages};
    if(status!=='matched'||!rankedTemplate(snapshot,catalog,now))return {status:'invalid',pages};
    return {status,pages,edition:snapshot.pick.edition,rank:snapshot.pick.rank,day:snapshot.day};
  }catch{
    // Fetch error messages and API responses can contain application credentials.
    if(http===401||http===403)return {status:'denied',pages};
    if(http===429)return {status:'limited',pages};
    return {status:'failed',pages};
  }
}
// Run the production lookup against at most three reviewed editions. No KV
// bindings, disk writes, tracking redirects, or raw API errors on stdout.
export async function checkPrices(credentials,catalog,request=fetch,now=Date.now(),wait){
  const {RAKUTEN_APPLICATION_ID,RAKUTEN_ACCESS_KEY}=credentials;
  const result={status:'disabled',responses:0,quotes:[]};
  if(!RAKUTEN_APPLICATION_ID?.trim()||!RAKUTEN_ACCESS_KEY?.trim())return result;
  const sample=Object.fromEntries(Object.entries(catalog).slice(0,3));
  if(!Object.keys(sample).length)return {...result,status:'invalid'};
  let state,http;
  const env={RAKUTEN_APPLICATION_ID,RAKUTEN_ACCESS_KEY,PRICE_SYNC:'1',
    RANKING:{get:async()=>null,put:async(_,data)=>{state=JSON.parse(data)}}};
  try{
    await refreshPrices(env,sample,now,async(url,opts)=>{
      http=undefined;
      const response=await request(url,opts);
      http=response.status;
      if(!response.ok)throw Error('API');
      result.responses++;
      return response;
    },wait);
    const values=publicQuotes(sample,state,now);
    result.quotes=Object.entries(values).map(([edition,q])=>q.soldOut?{edition,soldOut:true}:{edition,price:q.price});
    result.status=result.quotes.length?'matched':'empty';
  }catch{
    result.status=http===401||http===403?'denied':http===429?'limited':'failed';
  }
  return result;
}
const messages={
  disabled:'認証情報が未設定です。楽天APIへの通信は行っていません。',
  denied:'楽天APIがアクセスを拒否しました。認証情報と接続元の設定を確認してください。',
  limited:'楽天APIの利用制限に達しました。時間を置いてから確認してください。',
  failed:'通信、応答形式または更新日の確認に失敗しました。',
  invalid:'照合結果から売れ筋欄を作成できませんでした。',
  empty:'楽天APIから応答がありました。掲載条件を満たす商品はありません。'
};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{
    const catalog=approvedCatalog();
    if(process.argv.includes('--prices')){
      const result=await checkPrices(process.env,catalog);
      console.log('商品情報の応答 '+result.responses+'件、収録番号と商品URLが一致した商品 '+result.quotes.length+'件');
      for(const row of result.quotes)console.log(row.edition+'　'+(row.soldOut?'売り切れ':row.price+'円（送料別）'));
      if(result.status!=='matched'){
        console.log(messages[result.status]);
        process.exitCode=1;
      }
    }else{
      const result=await checkRanking(process.env,catalog);
      console.log('照合対象 '+Object.keys(catalog).length+'版、楽天API応答 '+result.pages+'ページ');
      if(result.status==='matched')console.log(result.day+'　楽天デイリー '+result.rank+'位　'+result.edition+' の掲載を確認しました（ローカルのみ）。');
      else console.log(messages[result.status]);
      if(!['matched','empty'].includes(result.status))process.exitCode=1;
    }
  }catch{
    console.error('楽天発行の画像と広告付きビルドの照合に失敗しました。npm run guide:affiliate で確認してください。');
    process.exitCode=1;
  }
}
