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
