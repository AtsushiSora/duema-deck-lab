// Source and crossword consistency checks; these do not establish gameplay timing.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {textContent} from './detail-parser.mjs';
import {extractName} from './catalogue-parser.mjs';
const read=p=>fs.readFileSync(p),sha=b=>createHash('sha256').update(b).digest('hex');
const a=JSON.parse(read('tools/target10000-puzzle-primary-research-2716.json'));
assert.equal(a.namesAdded,0);assert.equal(a.runtimeEnabled,false);
assert.equal(sha(read(a.cardDetailFile)),a.cardDetailSha256);
assert.equal(sha(read(a.imageFile)),a.imageSha256);
assert.equal(a.gridImageReviewed,true);assert.ok(fs.existsSync(a.gridZoom));
const seen=new Set();
for(const c of a.clueSources){
  assert.ok(!seen.has(c.id));seen.add(c.id);
  assert.equal(new URL(c.source).origin,'https://dm.takaratomy.co.jp');
  const raw=read(c.file),html=(c.file.endsWith('.gz')?gunzipSync(raw):raw).toString();
  assert.equal(sha(Buffer.from(html)),c.htmlSha256);
  const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[c.face];
  assert.ok(block);assert.equal(extractName(block),c.name);
  const flavors=[...block.matchAll(/<td[^>]*class=['"][^'"]*flavor[^'"]*['"][^>]*>([\s\S]*?)<\/td>/g)].map(m=>textContent(m[1]));
  assert.ok(flavors.includes(textContent(c.clue)));
  const image=new URL(block.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)[1],c.source).href;
  assert.equal(image,c.image);assert.equal(new URL(image).origin,'https://dm.takaratomy.co.jp');
  assert.equal(sha(read(c.imageFile)),c.imageSha256);
  assert.equal(c.imageReviewed,true);assert.ok(fs.existsSync(c.inspectionSheet));
  assert.equal(c.proposedFill.length,c.length);
  for(const variant of c.variant==='both'?['alpha','beta']:[c.variant]){
    const [r,k]=c.start,grid=a.solutions[variant].rows;
    const value=Array.from({length:c.length},(_,i)=>grid[r+(c.direction==='down'?i:0)][k+(c.direction==='across'?i:0)]).join('');
    assert.equal(value,c.proposedFill,variant+' '+c.id+' crossing');
  }
}
for(const [name,s] of Object.entries(a.solutions)){
  assert.equal(s.rows.length,6);
  const covered=new Set();
  for(const c of a.clueSources.filter(c=>c.variant==='both'||c.variant===name)){
    const [r,k]=c.start;
    for(let i=0;i<c.length;i++)covered.add([r+(c.direction==='down'?i:0),k+(c.direction==='across'?i:0)].join(','));
  }
  for(let r=0;r<6;r++)for(let c=0;c<6;c++){
    assert.equal(s.rows[r].length,6);
    assert.equal(s.rows[r][c]==='#',a.gridMask[r][c]==='#');
    if(a.gridMask[r][c]!== '#')assert.ok(covered.has(r+','+c),'Unconstrained cell '+name+' '+r+','+c);
  }
  assert.equal(Object.values(a.letterCells).map(([r,c])=>s.rows[r][c]).join(''),s.extracted);
  assert.equal(s.extracted.replaceAll('ツ','ッ'),s.readAs);
}
const qa=a.primarySupportingRuling;
assert.equal(sha(read(qa.file)),qa.sha256);
const text=textContent(read(qa.file));assert.ok(text.includes('デュ円として使用できます'));
const probes=a.boundedPrimaryRulingProbe;
assert.equal(probes.records.length,12);assert.equal(probes.count,12);
assert.equal(new Set(probes.records.map(r=>r.id)).size,12);
for(const r of probes.records){
  assert.equal(new URL(r.source).origin,'https://dm.takaratomy.co.jp');
  assert.equal(sha(read(r.file)),r.sha256);
  assert.ok(r.qa.trim()&&textContent(read(r.file)).includes(r.qa.trim()));
  assert.ok(!/パーロック|クロスワード|交差の石版/.test(r.qa));
}
assert.equal(a.clueSources.length,15);assert.equal(a.stillUnresolved.length,2);
console.log(JSON.stringify({status:'passed-puzzle-sources-not-gameplay-implementation',officialClueImages:15,solutions:Object.keys(a.solutions).length,allOpenCellsConstrained:true,primaryDeuyenRuling:qa.id,adjacentPrimaryRulingsChecked:12,namesAdded:0,runtimeEnabled:false}));
