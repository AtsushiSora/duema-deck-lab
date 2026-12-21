import {soldListings} from './sold-listings.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcile} from './stock.mjs';
test('stock review distinguishes unavailable, mismatched, restocked and missing versions',()=>{
  const row={id:'a',status:200,avail:['InStock'],photoMatch:true,nameMatch:true};
  const sold={...row,id:'b',avail:['OutOfStock']};
  const ids=new Set(['a','b']),paused=new Set(['b']);
  assert.deepEqual(reconcile([{...row,nameMatch:false,name:'「水…」',title:'&ldquo;水&hellip;&rdquo;'},sold],ids,paused),[]);
  assert.deepEqual(reconcile([row,sold],ids,paused),[]);
  assert.deepEqual(reconcile([{...row,id:'b'},{...sold,id:'a'}],ids,paused),[['b','再入荷を確認'],['a','掲載停止候補']]);
  for(const change of [{status:503},{photoMatch:false},{nameMatch:false},{avail:['InStock','OutOfStock']}]){
    assert.deepEqual(reconcile([{...row,...change}],ids,paused),[['a','商品を再確認'],['b','未確認']]);
  }
  assert.throws(()=>reconcile([row,row],ids,paused));
  assert.throws(()=>reconcile([{...row,id:'c'}],ids,paused));
});

test('期限切れ・時刻欠損・未来の在庫記録では掲載を判断しない',()=>{
  const now=Date.parse('2026-12-21T00:00:00Z');
  const row={id:'a',status:200,avail:['OutOfStock']};
  const check=checked=>reconcile([{...row,checked}],new Set(['a']),new Set(),now)[0][1];
  for(const checked of [undefined,'invalid','2026-12-19T23:59:59Z','2026-12-21T00:00:01Z'])
    assert.equal(check(checked),'確認日時を更新');
  assert.equal(check('2026-12-20T20:00:00Z'),'掲載停止候補');
});

test('店舗を変更した商品は旧URLの在庫や売り切れで判定しない',()=>{
 const now=Date.parse('2026-12-21T12:00:00Z');
 const row={id:'S01',status:200,checked:'2026-12-21T20:00:00+09:00',avail:['InStock'],nameMatch:true,photoMatch:true,productUrl:'https://item.rakuten.co.jp/shop/a/'};
 const check=change=>reconcile([{...row,...change}],new Set([row.id]),new Set(),now,new Map([[row.id,row.productUrl]]));
 assert.deepEqual(check({}),[]);
 for(const state of ['InStock','OutOfStock'])assert.deepEqual(check({productUrl:'https://item.rakuten.co.jp/shop/b/',avail:[state]}),[['S01','商品URLを再確認']]);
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
