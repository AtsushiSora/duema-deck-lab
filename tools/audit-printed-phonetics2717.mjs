import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {nameKey} from '../dist/catalogue.js';
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=json('tools/target10000-printed-phonetics-review-2717.json');
assert.equal(sha(read(a.sourceInputFile)),a.sourceInputSha256);const input=json(a.sourceInputFile),current=json('dist/cards.json');
assert.equal(current.cards.length,11787);assert.equal(new Set(current.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(current.supportExpansion.phase,2716);assert.equal(a.namesAdded,0);assert.ok(!current.cards.some(c=>c.id===a.targetCard));
const details=json('dist/details.json');assert.equal(sha(read('dist/details.json')),input.currentDetailsSha256);const byId=new Map(details.cards.map(c=>[c.id.toLowerCase(),c]));
assert.equal(input.rows.length,1950);const seen=new Set();
for(const [i,r] of input.rows.entries()){
 assert.equal(r.index,i);assert.ok(!seen.has(r.id+'#'+r.face));seen.add(r.id+'#'+r.face);assert.equal(r.status,'downloaded-unclassified');
 assert.equal(new URL(r.image).origin,'https://dm.takaratomy.co.jp');assert.equal(sha(read(r.file)),r.imageSha256);assert.equal(read(r.file).length,r.imageBytes);assert.ok(r.imageBytes>1000);
 const data=read(r.detailFile),html=(r.detailFile.endsWith('.gz')?gunzipSync(data):data).toString();assert.equal(sha(Buffer.from(html)),r.htmlSha256);
 const blocks=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1),block=blocks[r.imageSourceFace];assert.ok(block);
 const path=block.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)?.[1];assert.ok(path);assert.equal(new URL(path,r.source).href,r.image);
 assert.equal(nameKey(byId.get(r.id.toLowerCase()).faces[r.face].name),nameKey(r.name));
}
assert.equal(a.reviewedFaces.length,240);let positive=0,negative=0,unknown=0;
for(const [i,r] of a.reviewedFaces.entries()){
 const source=input.rows[i];for(const k of ['id','face','imageSourceFace','name','htmlSha256','imageSha256','file'])assert.deepEqual(r[k],source[k]);
 assert.equal(r.index,i);assert.equal(r.reviewed,true);assert.equal(r.verifiedFullReadingClaimed,false);assert.equal(sha(read(r.reviewFile)),r.reviewSha256);
 if(r.enlargedTitleFile)assert.equal(sha(read(r.enlargedTitleFile)),r.enlargedTitleSha256);
 if(r.printedEnding===null){assert.equal(r.endsInN,null);assert.ok(r.unresolvedReason);unknown++;}else{assert.equal(r.endsInN,/[んン]$/.test(r.printedEnding));r.endsInN?positive++:negative++;}
}
assert.equal(positive,35);assert.equal(negative,203);assert.equal(unknown,2);assert.equal(a.downloadedButNotVisuallyReviewed,1710);
assert.equal(a.reviewedFaces[177].verifiedPrintedName,'BAKUOOON <5000GT.Star>');assert.equal(a.reviewedFaces[177].printedEnding,'スター');assert.equal(a.reviewedFaces[177].existingNameRepairRequired,true);
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths)assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:64*1024*1024})),p);
console.log(JSON.stringify({capturedImages:input.rows.length,visuallyReviewed:240,verifiedTerminalReadings:positive+negative,endsInN:positive,doesNotEndInN:negative,unresolvedReviewed:unknown,notYetViewed:1710,applicationPathsUnchanged:paths.length,namesAdded:0}));
