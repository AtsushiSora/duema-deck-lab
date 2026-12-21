// Reconcile a private, one-row-per-edition review with approved ad originals.
// No ad loads, automated clicks or storefront requests.
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateAd,article,destinations} from './ads.mjs';
import {photoKey} from './queue.mjs';

const key=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/&(amp|times|[lr]dquo|hellip);/g,'').replace(/[^\p{L}\p{N}]/gu,'');
function checkedTime(value){
  // Date.parse alone accepts local dates, rollover days and year-only inputs.
  const day=typeof value==='string'&&value.match(/^(\d{4}-\d\d-\d\d)T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/)?.[1];
  if(!day||!Number.isFinite(Date.parse(day))||!new Date(day).toISOString().startsWith(day))return NaN;
  return Date.parse(value);
}
export function reconcile(rows,ids,paused,now,urls=destinations){
  const seen=new Set(),issues=[];
  for(const {id,status,avail,nameMatch,photoMatch,name,title,checked,productUrl} of rows){
    if(!ids.has(id)||seen.has(id))throw Error('未登録または重複した商品です');
    seen.add(id);
    if(now!==undefined){
      const age=now-checkedTime(checked);
      if(!Number.isFinite(age)||age<0||age>86400000){
        issues.push([id,'確認日時を更新']);
        continue;
      }
    }
    if(productUrl!==undefined&&productUrl!==urls.get(id)){
      issues.push([id,'商品URLを再確認']);
      continue;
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
  const args=process.argv.slice(2),supplies=args.includes('--supplies'),summaryOnly=args.includes('--summary');
  const files=args.filter(arg=>!['--supplies','--summary'].includes(arg));
  if(files.length>1||files[0]?.startsWith('--'))throw Error('入力ファイルとオプションを確認してください');
  const path=files[0]||new URL('stock.private.jsonl',import.meta.url);
  const age=Date.now()-statSync(path).mtimeMs;
  if(age<0||age>86400000)throw Error('24時間以内の確認結果を指定してください');
  const ids=new Set(read('images.private.json').filter(a=>validateAd(a)==='image').map(a=>a.id));
  const rows=readFileSync(path,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  const paused=new Set(read('paused.json'));
  // Validate all input IDs before narrowing the report. A partial review never
  // clears the remaining products in the default full-catalogue check.
  const active=supplies?new Set([...ids].filter(id=>article.has(id))):ids;
  if(!active.size)throw Error('照合対象の商品がありません');
  const issues=reconcile(rows,ids,paused,Date.now()).filter(([id])=>active.has(id));
  const summary=stockSummary(supplies?[]:read('public/cards.json'),active,paused,issues);
  const pending=new Set(issues.map(([id])=>id));
  const approved=[...active].filter(id=>article.has(id)&&!pending.has(id)&&!paused.has(id));
  if(supplies)console.log('用品のみの点検です。カードは集計対象外です。');
  else console.log('24時間以内に在庫と画像を確認した掲載対象　カード '+summary.names+'種類・'+summary.editions+'版');
  console.log('確認済みの用品 '+approved.length+'件');
  for(const [reason,n] of Object.entries(summary.counts))console.log(reason,n+'件');
  console.log('商品 '+active.size+'件、要確認 '+issues.length+'件');
  if(!summaryOnly)for(const issue of issues)console.log(...issue);
  if(issues.length)process.exitCode=1;
}
