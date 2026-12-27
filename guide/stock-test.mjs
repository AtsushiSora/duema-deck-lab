import {soldListings} from './sold-listings.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcile} from './stock.mjs';
import {planReviews} from './queue.mjs';

test('売り切れを記録した店を避けて再録・別店舗を選び、候補数には重複を含めない',()=>{
  const card={id:'dmrp10-s01',name:'ゴッド・ガヨンダム',prints:['dmsp04-004']};
  const [alt]=card.prints;
  const store=id=>'https://item.rakuten.co.jp/'+id+'/product/';
  const sold=soldListings({[card.id]:{productUrl:store('one'),checked:'2026-12-22',
    otherListings:[{productUrl:store('two'),checked:'2026-12-21'}]}});
  const plan=(candidates={},paused=[],ready=[])=>planReviews([card],[],new Set(ready),new Set(paused),candidates,new Map(),sold);
  const [row]=plan().queue;
  assert.equal(row.id,alt);
  assert.deepEqual(row.soldItems.map(r=>r.shop),['one','two']);
  assert.equal(row.links.official,'https://dm.takaratomy.co.jp/card/detail/?id='+alt);
  assert.equal(plan({[card.id]:store('one')}).queue[0].id,alt);
  assert.equal(plan({[card.id]:store('third')}).queue[0].url,store('third'));
  const only=plan({[card.id]:store('one')},[alt]);
  assert.equal(only.queue[0].id,card.id);
  assert.equal(only.queue[0].url,undefined);
  assert.deepEqual([only.queue.length,only.count,only.held],[1,0,0]);
  assert.equal(plan({},[card.id]).queue[0].soldItems.length,0);
  assert.equal(plan({},[card.id,alt]).held,1);
  assert.equal(plan({},[],[alt]).queue.length,0);
});
test('stock review distinguishes unavailable, mismatched, restocked and missing versions',()=>{
  const productUrl='https://item.rakuten.co.jp/shop/a/',secondUrl='https://item.rakuten.co.jp/shop/b/';
  const row={id:'a',productUrl,status:200,avail:['InStock'],photoMatch:true,nameMatch:true};
  const sold={...row,id:'b',productUrl:secondUrl,avail:['OutOfStock']};
  const ids=new Set(['a','b']),paused=new Set(['b']);
  const review=rows=>reconcile(rows,ids,paused,undefined,new Map([['a',productUrl],['b',secondUrl]]));
  assert.deepEqual(review([{...row,nameMatch:false,name:'「水…」',title:'&ldquo;水&hellip;&rdquo;'},sold]),[]);
  assert.deepEqual(review([row,sold]),[]);
  assert.deepEqual(review([{...sold,avail:row.avail},{...row,avail:sold.avail}]),[['b','再入荷を確認'],['a','掲載停止候補']]);
  for(const change of [{status:503},{photoMatch:false},{nameMatch:false},{avail:['InStock','OutOfStock']}]){
    assert.deepEqual(review([{...row,...change}]),[['a','商品を再確認'],['b','未確認']]);
  }
  assert.throws(()=>review([row,row]));
  assert.throws(()=>review([{...row,id:'c'}]));
});

test('期限切れ・時刻欠損・未来の在庫記録では掲載を判断しない',()=>{
  const now=Date.parse('2026-12-21T00:00:00Z');
  const row={id:'a',productUrl:'https://item.rakuten.co.jp/shop/a/',status:200,avail:['OutOfStock']};
  const check=checked=>reconcile([{...row,checked}],new Set(['a']),new Set(),now,new Map([['a',row.productUrl]]))[0][1];
  for(const checked of [undefined,'invalid','2026-12-19T23:59:59Z','2026-12-21T00:00:01Z'])
    assert.equal(check(checked),'確認日時を更新');
  assert.equal(check('2026-12-20T20:00:00Z'),'掲載停止候補');
});

test('店舗を変更した商品は旧URLの在庫や売り切れで判定しない',()=>{
 const now=Date.parse('2026-12-21T12:00:00Z');
 const row={id:'S01',status:200,checked:'2026-12-21T20:00:00+09:00',avail:['InStock'],nameMatch:true,photoMatch:true,productUrl:'https://item.rakuten.co.jp/shop/a/'};
 const check=change=>reconcile([{...row,...change}],new Set([row.id]),new Set(),now,new Map([[row.id,row.productUrl]]));
 assert.deepEqual(check({}),[]);
 for(const state of ['InStock','OutOfStock']){
   for(const productUrl of [undefined,null,'','https://item.rakuten.co.jp/shop/b/']){
     assert.deepEqual(check({productUrl,avail:[state]}),[['S01','商品URLを再確認']]);
   }
 }
 for(const checked of ['2026-12-21','2026-12-21T11:00:00',new Date(now),null])assert.deepEqual(check({checked}),[['S01','確認日時を更新']]);
 const roll={...row,checked:'2026-11-31T01:00:00Z'};
 assert.deepEqual(reconcile([roll],new Set([row.id]),new Set(),Date.parse('2026-12-01T04:00:00Z'),new Map([[row.id,row.productUrl]])),[['S01','確認日時を更新']]);
});

test('同じ収録版の売り切れは店舗別に保存し、他店の販売を一律に止めない',()=>{
  const offer=shop=>({productUrl:'https://item.rakuten.co.jp/'+shop+'/single/',checked:'2026-12-21'});
  const first=offer('shop1'),second=offer('shop2');
  const sold=soldListings({a:{...first,otherListings:[second]}});
  for(const row of [first,second])assert.deepEqual(sold.get(row.productUrl),{id:'a',checked:row.checked});
  assert(!sold.has(offer('shop3').productUrl));
  assert.throws(()=>soldListings({a:first,b:first}));
  for(const row of [first,{...second,checked:'2026-02-29'},offer('..'),{...second,productUrl:'https://example.org/item/'},{...second,otherListings:[]}]){
    assert.throws(()=>soldListings({a:{...first,otherListings:[row]}}));
  }
});

test('カード別売上には計測IDと購入商品URLが両方一致した集計だけを使う',async()=>{
 const {attributedSales}=await import('./product-report.mjs');
 const r={measurement:'decklab',orders:1,yen:100,productUrl:'https://example.org/item'};
 const products=[{id:'dm01-001',productUrl:r.productUrl}];
 assert.deepEqual(attributedSales([r,r,{...r,measurement:null},{...r,productUrl:'other'}],products),
  {cards:[{id:'dm01-001',orders:2,yen:200}],unassignedOrders:2});
 assert.throws(()=>attributedSales([{...r,buyer:'not allowed'}],products));
});
