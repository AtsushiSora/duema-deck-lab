// Reconcile a private, one-row-per-edition review with approved ad originals.
// No ad loads, automated clicks or storefront requests.
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {validateAd} from './ads.mjs';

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
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
  const path=process.argv[2]||new URL('stock.private.jsonl',import.meta.url);
  const age=Date.now()-statSync(path).mtimeMs;
  if(age<0||age>86400000)throw Error('24時間以内の確認結果を指定してください');
  const ids=new Set(read('images.private.json').filter(a=>validateAd(a)==='image').map(a=>a.id));
  const rows=readFileSync(path,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  const issues=reconcile(rows,ids,new Set(read('paused.json')),Date.now());
  console.log('商品 '+ids.size+'件、要確認 '+issues.length+'件');
  for(const issue of issues)console.log(...issue);
  if(issues.length)process.exitCode=1;
}
