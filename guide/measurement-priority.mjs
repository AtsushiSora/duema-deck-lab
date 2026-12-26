// Local reissue order. Never copy metrics or product sources into the site.
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {destinations,article} from './ads.mjs';
import {addSetPrints} from './set-index.mjs';
import {records} from './events.mjs';
import reports from './event-cards.json' with {type:'json'};
import meta from './meta-decks.json' with {type:'json'};
import updates from './updates.json' with {type:'json'};
import {cardPath} from './assets/shared.js';
import {measurementQueue} from './measurement-queue.mjs';

const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const files=()=>readdirSync(new URL('.',import.meta.url));
export function latestViews(snapshots,paths){
  // Never add overlapping month-to-date exports. Zero is a measurement, null is not.
  const available=[];
  for(const {month,asOf,windowDays,pages} of snapshots){
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||!Array.isArray(pages))continue;
    if(asOf&&(!/^\d{4}-\d{2}-\d{2}$/.test(asOf)||!asOf.startsWith(month+'-')))continue;
    const date=asOf||month+'-31';
    const views=new Map();
    for(const page of pages){
      const id=paths.get(page.path);
      if(id&&Number.isSafeInteger(page.views)&&page.views>=0)views.set(id,page.views);
    }
    if(views.size)available.push({date,period:asOf&&windowDays===7?asOf+'までの直近7日間':asOf||month,views});
  }
  return available.sort((a,b)=>b.date.localeCompare(a.date)||b.views.size-a.views.size)[0]??{period:null,views:new Map()};
}

export function priorities({cards,decks,environment,articles,release,snapshots}){
  const base=new Map(),paths=new Map(),stats=new Map();
  for(const c of cards){
    for(const print of [c.id,...c.prints])base.set(print,c.id);
    paths.set(cardPath(c.id),c.id);
    stats.set(c.id,{decks:0,environment:0,articles:0});
  }
  function add(ids,field){
    for(const id of new Set(ids.map(x=>base.get(x))))if(id)stats.get(id)[field]++;
  }
  for(const d of decks)add([...d.cards,...(d.extraZones||[]).flatMap(z=>z.cards)].map(r=>r.id),'decks');
  for(const d of Object.values(environment))add(Object.keys(d.cards),'environment');
  for(const d of Object.values(articles))add(Object.keys(d),'articles');
  const {views,period}=latestViews(snapshots,paths);
  const labels=['大会・環境デッキ',release.name,'閲覧実績あり','その他'];
  const lookup=new Map();
  for(const [id,key] of base){
    const {decks,environment,articles}=stats.get(key);
    const recent=id.startsWith(release.id+'-');
    const count=views.get(key)??null;
    const tier=decks||environment||articles?0:recent?1:count>0?2:3;
    lookup.set(id,{tier,decks,environment,articles,recent,views:count});
  }
  return {lookup,labels,period};
}

export function loadPriorities(){
  // Use only the site's own page-level counts; omit missing, domain-wide and search-only metrics.
  const snapshots=files().filter(f=>f==='measurement-views.private.json'||/^metrics(?:-[\w-]+)?\.private\.json$/.test(f)).sort().map(read);
  const cards=read('public/cards.json');
  // The local catalog can predate a shop-only or archival printing.
  const byId=new Map(cards.map(c=>[c.id,c]));
  const reserved=new Set(cards.flatMap(c=>[c.id,...c.prints]).map(id=>id.toLowerCase()));
  const missing=()=>[...destinations.keys()].some(id=>!article.has(id)&&!reserved.has(id.toLowerCase()));
  if(missing()){
    for(const [id,base] of Object.entries(read('product-printings.json'))){
      if(!byId.has(base)||reserved.has(id.toLowerCase()))continue;
      byId.get(base).prints.push(id);
      reserved.add(id.toLowerCase());
    }
    if(missing())addSetPrints(byId,reserved,read('../tools/target10000-hidden-print-discovery-2715.json').rows,
      read('../tools/virtual-product-pools-2761.json').products);
    if(missing())throw Error('カード一覧の再生成が必要です');
  }
  return priorities({cards,decks:records,environment:meta,
    articles:reports,release:updates.release,snapshots});
}

export function prioritize(queue,{lookup,labels,period}){
  const fallback={tier:3};
  const rowInfo=r=>lookup.get(r.id)??fallback;
  const totals=labels.map(()=>0);
  for(const r of queue.ready)totals[rowInfo(r).tier]++;
  const ready=queue.ready.slice().sort((a,b)=>{
    const x=rowInfo(a),y=rowInfo(b);
    return x.tier-y.tier||(x.tier===3?0:
      (y.decks+y.environment)-(x.decks+x.environment)||y.articles-x.articles||
      Number(y.recent)-Number(x.recent)||(y.views??-1)-(x.views??-1));
  });
  return {...queue,ready,totals,labels,period,rowInfo};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const holds=files().includes('measurement-holds.private.json')?read('measurement-holds.private.json'):[];
  const q=prioritize(measurementQueue(read('images.private.json'),holds),loadPriorities());
  console.log(q.counts);
  console.log(q.labels.map((label,i)=>label+' '+q.totals[i]+'件').join(' / '));
  console.log('閲覧数の対象期間',q.period??'未取得','保留',q.held.length+'件');
  console.log('優先候補',q.ready.filter(r=>q.rowInfo(r).tier<3).slice(0,10).map(r=>r.id).join(' '));
}
