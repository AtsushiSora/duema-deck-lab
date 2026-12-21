// Run only after checking the store listing and photo for each requested printing.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {soldListings} from './sold-listings.mjs';
import {destinations,validateAd} from './ads.mjs';

const path=file=>new URL(file,import.meta.url);
const read=file=>JSON.parse(readFileSync(path(file),'utf8'));
const ids=process.argv.slice(2);
if(!ids.length||new Set(ids).size!==ids.length)throw Error('確認済みの収録番号を重複なく指定してください');
const products=read('products.json');
const sold=soldListings(read('sold-out.json'));
const candidates=read('product-candidates.json');
const allowed=new Map(Object.entries(candidates));
const pending=read('candidates.private.json');
const approved=read('images.private.json');
const paused=new Set(read('paused.json'));
const names=new Map();
for(const c of read('public/cards.json'))for(const id of [c.id,...c.prints])names.set(id,c.name);
const used=new Set(destinations.values());
for(const id of ids){
  const rows=pending.filter(row=>row.id===id);
  const row=rows[0];
  if(rows.length!==1||sold.has(row.productUrl)||!allowed.has(id)||paused.has(id)||destinations.has(id)||used.has(row.productUrl)||
    approved.some(r=>r.id===id)||!names.has(id)||names.get(id)!==row.name||
    !/^https:\/\/item\.rakuten\.co\.jp\/[\w-]+\/[\w.-]+\/$/.test(row.productUrl)||validateAd(row,allowed)!=='image'){
    throw Error('掲載保留 '+id);
  }
  products[id]=row.productUrl;
  used.add(row.productUrl);
  approved.push(row);
  delete candidates[id];
}
// Never overwrite the only copy of an original. Prepare every file before replacing any.
const changes=[
  ['products.json',products],
  ['product-candidates.json',candidates],
  ['images.private.json',approved],
  ['candidates.private.json',pending.filter(row=>!ids.includes(row.id))]
];
const temp=file=>path(file+'.next.private.json');
for(const [file,data] of changes)writeFileSync(temp(file),JSON.stringify(data,null,2)+'\n',{mode:0o600,flag:'wx'});
for(const [file] of changes)renameSync(temp(file),path(file));
console.log('照合済みに追加 '+ids.length+'版');
