// Only replace complete Rakuten creatives. Never append a tracking code to an existing link.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateAd,measuresDecklab} from './ads.mjs';

const pausedIds=()=>new Set(JSON.parse(readFileSync(new URL('paused.json',import.meta.url))));
// A shop may relist an item under the same URL with a new internal item_id.
// Compare the actual photo and the issuing account, without changing either original.
function imageIdentity(source){
  const url=new URL(source.match(/<img src="([^"]+)"/)[1].replaceAll('&amp;','&'));
  return JSON.stringify([url.origin,url.pathname,url.searchParams.getAll('me_id'),url.searchParams.get('pc')]);
}
export function applyOriginals(rows,sources,paused=pausedIds()){
  if(!Array.isArray(sources)||!sources.length)throw Error('発行原文がありません');
  const byURL=new Map(rows.map(row=>[row.productUrl,row])),updated=new Map();
  if(byURL.size!==rows.length)throw Error('商品URLが重複しています');
  for(const source of sources){
    if(typeof source!=='string'||!measuresDecklab(source))throw Error('デッキラボ用の計測IDを確認してください');
    const destination=new URL(source.split('"')[1].replaceAll('&amp;','&')).searchParams.get('pc');
    const row=byURL.get(destination);
    if(!row||paused.has(row.id)||updated.has(row.id))throw Error('未登録、掲載停止中または重複した商品です');
    const next={...row,source};
    if(validateAd(next)!=='image'||validateAd(row)!=='image')throw Error('商品画像を確認してください '+row.id);
    // Require the same affiliate/shop path and the original photograph, including its size.
    if(imageIdentity(source)!==imageIdentity(row.source))
      throw Error('元の画像との照合が必要です '+row.id);
    updated.set(row.id,next);
  }
  return rows.map(row=>updated.get(row.id)??row);
}
export function inventory(rows,paused=pausedIds()){
  const active=rows.filter(r=>!paused.has(r.id));
  const pending=active.filter(r=>!measuresDecklab(r.source));
  const counts={active:active.length,tracked:active.length-pending.length,pending:pending.length,paused:rows.length-active.length};
  return {counts,pending};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=new URL('images.private.json',import.meta.url);
  const original=readFileSync(file,'utf8');
  let rows=JSON.parse(original);
  if(process.argv[2]){
    rows=applyOriginals(rows,JSON.parse(readFileSync(process.argv[2],'utf8')));
    if(process.argv[3]==='--apply'){
      if(readFileSync(file,'utf8')!==original)throw Error('取り込み中に元データが更新されました');
      const temp=new URL('measurement-next.private.json',file);
      writeFileSync(temp,JSON.stringify(rows,null,2)+'\n',{flag:'wx',mode:0o600});
      renameSync(temp,file);
    }else console.log('確認のみ（未保存）');
  }
  console.log(inventory(rows).counts);
}
