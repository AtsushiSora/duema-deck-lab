import {records} from './events.mjs';
// Private inventory for editorial checks. Output contains no tracking codes.
import {readFileSync} from 'node:fs';
import {destinations,validateAd} from './ads.mjs';
import {soldListings} from './sold-listings.mjs';
import {planReviews} from './queue.mjs';
import {editionLinks} from './assets/shared.js';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const cards=read('public/cards.json');
const originals=JSON.parse(readFileSync(process.env.GUIDE_RAKUTEN||new URL('images.private.json',import.meta.url),'utf8'));
const paused=new Set(read('paused.json'));
const ready=new Set(originals.filter(row=>!paused.has(row.id)&&validateAd(row)==='image').map(row=>row.id));
const versions=c=>[c.id,...c.prints];
const done=cards.filter(c=>versions(c).some(p=>ready.has(p)));
const number=done.reduce((n,c)=>n+versions(c).filter(p=>ready.has(p)).length,0);
const candidates=read('product-candidates.json');
const sold=soldListings(read('sold-out.json'));
const plan=planReviews(cards,records,ready,paused,candidates,destinations,sold);
const queue=cards.filter(c=>!versions(c).some(p=>ready.has(p))&&versions(c).some(p=>destinations.has(p)&&!paused.has(p)));
const label=s=>s.replace(/[|\[\]]/g,' ');
console.log('# 楽天画像の確認表\n');
console.log('発行原文あり　カード '+plan.count+'種類・'+number+'版、用品 '+(ready.size-number)+'件。全'+plan.total+'種類まで残り'+(plan.total-plan.count)+'種類（候補'+plan.queue.length+'種類、全版停止中'+plan.held+'種類）。\n');
const pausedLinks=editions=>editions.map(({id,url,links})=>'['+id+']('+links.official+')'+(url?' ／ [停止中の商品]('+url+')':'')+' ／ [別店舗を探す]('+links.product+')').join('<br>');
if(plan.heldRows.length){
  console.log('## 全版停止中のカードを再確認　'+plan.held+'種類\n');
  console.log('現在は掲載対象外です。別店舗で見つけた場合も、写真・番号・在庫を確認し、その商品の画像リンクを取り直してください。\n');
  console.log('|カード|収録版と確認先|\n|---|---|');
  for(const {name,editions} of plan.heldRows){
    console.log('|'+label(name)+'|'+pausedLinks(editions)+'|');
  }
  console.log();
}
const alternatives=plan.queue.filter(row=>row.pausedEditions.length);
if(alternatives.length){
  console.log('## 別の収録版も画像未掲載のカード　'+alternatives.length+'種類（候補の内数）\n');
  console.log('停止中の商品と、これから写真を探す収録版を分けて表示します。別の収録版も商品写真・番号・在庫の照合と画像リンクの取得が必要です。\n');
  console.log('|カード|停止中の版|別の収録版の候補|\n|---|---|---|');
  for(const {card,pausedEditions,id,links} of alternatives){
    console.log('|'+label(card.name)+'|'+pausedLinks(pausedEditions)+'|['+id+']('+links.official+') ／ [楽天で探す]('+links.product+')|');
  }
  console.log();
}
const restocks=plan.queue.filter(row=>row.soldItems.length);
if(restocks.length){
  console.log('## 売り切れ履歴のある未掲載カード　'+restocks.length+'種類（候補の内数）\n');
  console.log('確認日時点の店舗ごとの記録です。売り切れの記録がない収録版や別店舗を優先します。在庫の有無は商品ページで再確認してください。\n');
  console.log('|カード|確認日と店舗|次に確認する商品・収録版|\n|---|---|---|');
  for(const {card,id,links,url,soldItems} of restocks){
    const previous=soldItems.map(r=>r.checked+'　'+r.id+'　['+r.shop+']('+r.url+')').join('<br>');
    const action=url?'候補の店舗を見る':soldItems.some(item=>item.id===id)?'別店舗を探す':'この収録版を探す';
    console.log('|'+label(card.name)+'|'+previous+'|['+id+']('+links.official+') ／ ['+action+']('+(url||links.product)+')|');
  }
  console.log();
}
if(queue.length){
console.log('## 次に確認するカード\n');
console.log('同じカードの再録は重複して数えない。以下は通常の商品ページを確認し、画像広告の原文が未取得のカード。購入欄を確認した時点で一部の状態ランクのみ在庫がある商品を含む。公開前に番号と在庫を再確認する。\n');
console.log('|カード|版の確認先|楽天で探す|\n|---|---|---|');
for(const c of queue){
  const p=versions(c).find(id=>destinations.has(id)&&!paused.has(id));
  const links=editionLinks(c.name,p);
  console.log('|'+label(c.name)+'|['+p+']('+links.official+')|'+'[販売ページ]('+destinations.get(p)+') ／ '+'[検索]('+links.product+')|');
}
}
console.log('\n## 原文を保存した商品\n');
console.log('公開直前に商品名・版・写真・在庫・送料・個数を確認。商品変更時は対象版を停止し、再ビルドする。\n');
console.log('|版・管理番号|商品名|通常の商品ページ|\n|---|---|---|');
for(const row of originals)console.log('|'+row.id+'|'+label(row.name)+(paused.has(row.id)?'（停止中）':'')+'|[商品を確認]('+destinations.get(row.id)+')|');

const registered=new Set(destinations.values());
if(sold.size){
  console.log('\n## 確認時に売り切れていた商品（未掲載）\n');
  console.log('|確認日|カード|収録版|販売店|\n|---|---|---|---|');
  for(const [productUrl,{id,checked}] of sold){
    const c=cards.find(c=>versions(c).includes(id));
    if(!c||registered.has(productUrl))throw Error('売り切れ記録を確認 '+id);
    console.log('|'+checked+'|'+label(c.name)+'|'+id+'|['+new URL(productUrl).pathname.split('/')[1]+'で再確認]('+productUrl+')|');
  }
}
if(Object.keys(candidates).length){
  console.log('\n## 追加調査した候補（掲載保留）\n');
  console.log('楽天の公開検索結果の商品名と収録版または商品番号を照合した候補。上の確認済み商品には含めていません。販売ページで写真・在庫・状態・送料・数量と収録番号を確認し、完全に一致した商品だけを通常リンクの一覧に移してください。\n');
  console.log('|カード|版の確認先|販売候補|\n|---|---|---|');
  for(const [id,url] of Object.entries(candidates)){
    const c=cards.find(c=>versions(c).includes(id));
    if(!c||destinations.has(id)||sold.has(url))throw Error('候補の版を確認 '+id);
    console.log('|'+label(c.name)+'|['+id+']('+editionLinks(c.name,id).official+')|[商品を確認]('+url+')|');
  }
}

for(const target of plan.targets){
  const rows=plan.queue.filter(r=>r.target===target);
  if(!rows.length)continue;
  console.log('\n## '+target+'種類へ向けた確認候補　'+rows.length+'種類\n');
  console.log('未掲載。大会デッキ、公式大会リスト、新弾、商品候補、使い方記事の順で確認します。採用数は収録した大会資料内のデッキ数です。検索結果だけで採用しません。\n');
  console.log('|順番|カード|版|選定理由|確認先|\n|---|---|---|---|---|');
  for(const {rank,card,id,number,url,tier,decks,reports,year,links} of rows){
    const reason=decks?year+'年度までに'+decks+'件':reports?'公式大会記事'+reports+'件':['','','新弾','商品候補あり','解説あり','その他'][tier];
    const others=versions(card).filter(p=>p!==id&&!paused.has(p)).map(p=>'['+p+']('+editionLinks(card.name,p).product+')');
    console.log('|'+rank+'|'+label(card.name)+'|['+number+'](http://127.0.0.1:4174/cards/'+card.id+'/?print='+id+')|'+reason+'|'+(url?'[候補]('+url+') ／ ':'')+'[楽天検索]('+links.product+')'+(others.length?' ／ 別版 '+others.join('、'):'')+'|');
  }
}
