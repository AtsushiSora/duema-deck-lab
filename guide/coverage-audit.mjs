// Run after an affiliate build. The TSV is deliberately outside the public directory.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {records} from './events.mjs';
import {origin} from './layout.mjs';
import {cardPath} from './assets/shared.js';
const root=new URL('../tmp/launch/guide-affiliate/public/',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const cards=JSON.parse(read('cards.json')),map=new Set([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
const sold=JSON.parse(readFileSync(new URL('sold-out.json',import.meta.url)));
const candidates=JSON.parse(readFileSync(new URL('product-candidates.json',import.meta.url)));
const verified=JSON.parse(readFileSync(new URL('images.private.json',import.meta.url)));
const paused=new Set(JSON.parse(readFileSync(new URL('paused.json',import.meta.url))));
const available=new Set(verified.map(r=>r.id).filter(id=>!paused.has(id)));
const titles=new Set(),descriptions=new Set(),gaps=[];
let indexed=0;
for(const c of cards){
 const path=cardPath(c.id),html=read(path.slice(1)+'index.html');
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const desc=html.match(/name="description" content="([^"]+)"/)?.[1];
 assert(title&&desc&&!titles.has(title)&&!descriptions.has(desc),c.id);
 titles.add(title);descriptions.add(desc);
 assert(html.includes('<link rel="canonical" href="'+origin+path+'">'),c.id);
 const index=map.has(origin+path);
 assert.equal(index,!html.includes('noindex,follow'),c.id);
 indexed+=Number(index);
 if(c.photos?.length)continue;
 const ids=new Set([c.id,...c.prints]);
 const decks=records.filter(d=>d.cards.some(r=>ids.has(r.id))).length;
 const tally=test=>[...ids].filter(test).length;
 gaps.push([c.id,c.name,Number(index),decks,ids.size,tally(id=>available.has(id)),tally(id=>paused.has(id)),tally(id=>!!sold[id]),tally(id=>!!candidates[id]),origin+path]);
}
assert(available.size>0,'Use an affiliate build');
gaps.sort((a,b)=>b[2]-a[2]||b[3]-a[3]||a[0].localeCompare(b[0]));
const table=[['カードID','カード名','検索掲載候補','掲載デッキ数','照合した版','有効素材','掲載保留','売切記録','保留候補','詳細'],...gaps];
writeFileSync(new URL('../../../photo-review.tsv',root),table.map(row=>row.map(x=>String(x).replace(/[\t\r\n]/g,' ').replace(/^[=+@-]/,"'$&")).join('\t')).join('\n')+'\n');
console.log({pages:cards.length,indexed,noindex:cards.length-indexed,withoutImage:gaps.length,reviewedPrints:gaps.reduce((n,r)=>n+r[4],0),priority:gaps.filter(r=>r[2]).length,unused:gaps.filter(r=>r[5]).length});
