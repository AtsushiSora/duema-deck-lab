// Reconcile a private, one-row-per-edition review with approved ad originals.
// No ad loads, automated clicks or storefront requests.
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateAd} from './ads.mjs';
import {photoKey} from './queue.mjs';

const key=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/&(amp|times|[lr]dquo|hellip);/g,'').replace(/[^\p{L}\p{N}]/gu,'');
export function reconcile(rows,ids,paused,now){
  const seen=new Set(),issues=[];
  for(const {id,status,avail,nameMatch,photoMatch,name,title,checked} of rows){
    if(!ids.has(id)||seen.has(id))throw Error('未登録または重複した商品です');
    seen.add(id);
    if(now!==undefined){
      const age=now-Date.parse(checked);
      if(!Number.isFinite(age)||age<0||age>86400000){
        issues.push([id,'確認日時を更新']);
        continue;
      }
    }
    const state=status===200&&Array.isArray(avail)&&avail.length===1?avail[0]:null;
    if(state==='OutOfStock'){
      if(!paused.has(id))issues.push([id,'掲載停止候補']);
    }else if(state!=='InStock'||photoMatch!==true||!(nameMatch===true||(key(name)&&key(title).includes(key(name))))){
      issues.push([id,'商品を再確認']);
    }else if(paused.has(id))issues.push([id,'再入荷を確認']);
  }
  for(const id of ids)if(!seen.has(id))issues.push([id,'未確認']);
  return issues;
}
// Match the catalogue by exact printing, then count names only once. Missing checks are never stock.
export function stockSummary(cards,ids,paused,issues){
  const pending=new Map(issues),names=new Set(),counts=new Map();
  let editions=0;
  for(const [,reason] of issues)counts.set(reason,(counts.get(reason)||0)+1);
  for(const card of cards){
    const name=photoKey(card.name);
    if(card.id==='dm23bd4-010'||name===photoKey('キズナ・チャージャー'))continue;
    for(const id of [card.id,...card.prints]){
      if(!ids.has(id)||paused.has(id)||pending.has(id))continue;
      names.add(name);
      editions++;
    }
  }
  return {names:names.size,editions,counts:Object.fromEntries(counts)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
  const path=process.argv[2]||new URL('stock.private.jsonl',import.meta.url);
  const age=Date.now()-statSync(path).mtimeMs;
  if(age<0||age>86400000)throw Error('24時間以内の確認結果を指定してください');
  const ids=new Set(read('images.private.json').filter(a=>validateAd(a)==='image').map(a=>a.id));
  const rows=readFileSync(path,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  const paused=new Set(read('paused.json'));
  const issues=reconcile(rows,ids,paused,Date.now());
  const summary=stockSummary(read('public/cards.json'),ids,paused,issues);
  console.log('24時間以内に在庫と画像を確認した掲載対象　カード '+summary.names+'種類・'+summary.editions+'版（用品を除く）');
  for(const [reason,n] of Object.entries(summary.counts))console.log(reason,n+'件');
  console.log('商品 '+ids.size+'件、要確認 '+issues.length+'件');
  for(const issue of issues)console.log(...issue);
  if(issues.length)process.exitCode=1;
}
