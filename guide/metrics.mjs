// Offline report from aggregate counts only. Never ingest browser logs or order details.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {origin} from './layout.mjs';

const integer=n=>Number.isSafeInteger(n)&&n>=0;
const ratio=(n,d,unit)=>d?(n/d*100).toFixed(2)+unit:'—';
export function report({month,pages,rakuten},known){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!Array.isArray(pages))throw Error('対象月・ページを確認してください');
  const unique=new Set();
  for(const {path,views,impressions,clicks} of pages){
    if(!known.has(path)||unique.has(path)||![views,impressions,clicks].every(integer)||clicks>impressions)
      throw Error('サイトマップのパスと集計値を確認してください');
    unique.add(path);
  }
  const {clicks,orders,confirmedYen}=rakuten;
  if(![clicks,orders,confirmedYen].every(integer))throw Error('楽天の集計値を確認してください');
  const popular=pages.toSorted((a,b)=>b.views-a.views||b.clicks-a.clicks);
  const total=field=>pages.reduce((s,p)=>s+p[field],0);
  const search=pages.toSorted((a,b)=>b.impressions-a.impressions).find(p=>p.impressions&&!p.clicks);
  return [
    '# '+month+'　紹介サイトの集計','',
    '対象ページ合計　閲覧 '+total('views')+'件、検索表示 '+total('impressions')+'件、検索クリック '+total('clicks')+'件、検索CTR '+ratio(total('clicks'),total('impressions'),'%')+'。',
    ...(search?['検索で表示されてもクリックがなかったページのうち、表示回数が最も多い '+search.path+' の見出しと説明文を確認しましょう。']:[]),
    '楽天のサイト全体の集計　クリック '+clicks+'件、注文 '+orders+'件、確定報酬 '+confirmedYen+'円。',
    '同月のサイト全体の数値です。個別記事の成果や特定のクリックとの対応は示しません。','',
    '|閲覧数順|閲覧数|検索表示回数|検索クリック|検索CTR|','|---|---:|---:|---:|---:|',
    ...popular.map(p=>'|'+p.path+'|'+p.views+'|'+p.impressions+'|'+p.clicks+'|'+ratio(p.clicks,p.impressions,'%')+'|')
  ].join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const map=readFileSync(new URL('public/sitemap.xml',import.meta.url),'utf8');
  const known=new Set([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].slice(origin.length)));
  const source=process.argv[2]||new URL('metrics.private.json',import.meta.url);
  console.log(report(JSON.parse(readFileSync(source,'utf8')),known));
}
