// Offline report from aggregate counts only. Never ingest browser logs or order details.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {origin} from './layout.mjs';

const count=n=>n===null||(Number.isSafeInteger(n)&&n>=0);
const display=(n,unit='')=>n===null?'未集計':n+unit;
const descending=(a,b)=> (b??-1)-(a??-1);
export function guidePaths(map){
  // The combined deployment serves the game at / and the guide at /guide/.
  const paths=new Set();
  for(const [,url] of map.matchAll(/<loc>([^<]+)<\/loc>/g)){
    if(!url.startsWith(origin+'/'))continue;
    const path=url.slice(origin.length);
    paths.add(path==='/'?'/guide/':path);
  }
  return paths;
}
const ratio=(n,d,unit)=>n===null||d===null?'未集計':d?(n/d*100).toFixed(2)+unit:'—';
export function report({month,pages,rakuten},known){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!Array.isArray(pages))throw Error('対象月・ページを確認してください');
  const unique=new Set();
  for(const {path,views,impressions,clicks} of pages){
    if(!known.has(path)||unique.has(path)||![views,impressions,clicks].every(count)||(impressions!==null&&clicks>impressions))
      throw Error('サイトマップのパスと集計値を確認してください');
    unique.add(path);
  }
  const {clicks,orders,confirmedYen}=rakuten;
  if(![clicks,orders,confirmedYen].every(count))throw Error('楽天の集計値を確認してください');
  const popular=pages.toSorted((a,b)=>descending(a.views,b.views)||descending(a.clicks,b.clicks));
  const total=field=>pages.length&&pages.every(p=>p[field]!==null)?pages.reduce((s,p)=>s+p[field],0):null;
  const search=pages.toSorted((a,b)=>b.impressions-a.impressions).find(p=>p.impressions&&p.clicks===0);
  return [
    '# '+month+'　紹介サイトの集計','',
    '対象ページ合計　閲覧 '+display(total('views'),'件')+'、検索表示 '+display(total('impressions'),'件')+'、検索クリック '+display(total('clicks'),'件')+'、検索CTR '+ratio(total('clicks'),total('impressions'),'%')+'。',
    ...(search?['検索で表示されてもクリックがなかったページのうち、表示回数が最も多い '+search.path+' の見出しと説明文を確認しましょう。']:[]),
    '楽天のサイト全体の集計　クリック '+display(clicks,'件')+'、注文 '+display(orders,'件')+'、確定報酬 '+display(confirmedYen,'円')+'。',
    '同月のサイト全体の数値です。個別記事の成果や特定のクリックとの対応は示しません。','',
    '|閲覧数順|閲覧数|検索表示回数|検索クリック|検索CTR|','|---|---:|---:|---:|---:|',
    ...popular.map(p=>'|'+p.path+'|'+display(p.views)+'|'+display(p.impressions)+'|'+display(p.clicks)+'|'+ratio(p.clicks,p.impressions,'%')+'|')
  ].join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const map=readFileSync(new URL('public/sitemap.xml',import.meta.url),'utf8');
  const known=guidePaths(map);
  const source=process.argv[2]||new URL('metrics.private.json',import.meta.url);
  console.log(report(JSON.parse(readFileSync(source,'utf8')),known));
}
