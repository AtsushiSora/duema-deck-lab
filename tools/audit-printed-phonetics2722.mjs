import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {nameKey} from '../dist/catalogue.js';
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=json('tools/target10000-printed-phonetics-followup-2722.json');
assert.equal(sha(read(a.previousReview)),a.previousReviewSha256);assert.equal(sha(read(a.sourceInputFile)),a.sourceInputSha256);
const prior=json(a.previousReview),input=json(a.sourceInputFile),data=json('dist/cards.json'),details=json('dist/details.json');
assert.equal(prior.cumulative.verifiedTerminalReadings,1286);assert.equal(prior.cumulative.visuallyReviewedFaces,1320);assert.equal(input.rows.length,1950);
assert.equal(data.cards.length,11787);assert.equal(new Set(data.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(data.supportExpansion.phase,2716);assert.equal(a.namesAdded,0);assert.ok(!data.cards.some(c=>c.id===a.targetCard));
const byId=new Map(details.cards.map(c=>[c.id.toLowerCase(),c]));let yes=0,no=0,unknown=0;
assert.equal(a.reviewedFaces.length,630);
for(const [offset,r] of a.reviewedFaces.entries()){
 assert.equal(r.index,1320+offset);const source=input.rows[r.index];
 for(const k of['id','face','imageSourceFace','name','source','image','detailFile','htmlSha256','imageSha256','file','imageBytes'])assert.deepEqual(r[k],source[k]);
 assert.equal(new URL(r.image).origin,'https://dm.takaratomy.co.jp');assert.equal(sha(read(r.file)),r.imageSha256);assert.equal(read(r.file).length,r.imageBytes);
 const raw=read(r.detailFile),html=(r.detailFile.endsWith('.gz')?gunzipSync(raw):raw).toString();assert.equal(sha(Buffer.from(html)),r.htmlSha256);
 const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[r.imageSourceFace],path=block?.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)?.[1];assert.ok(path);assert.equal(new URL(path,r.source).href,r.image);
 assert.equal(nameKey(byId.get(r.id.toLowerCase()).faces[r.face].name),nameKey(r.name));
 assert.equal(r.reviewed,true);assert.equal(r.fullReadingClaimed,false);assert.equal(r.terminalKanaOnly,true);assert.equal(sha(read(r.reviewFile)),r.reviewSha256);
 if(r.enlargedTitleFile)assert.equal(sha(read(r.enlargedTitleFile)),r.enlargedTitleSha256);
 if(r.printedTerminalKana===null){assert.equal(r.endsInN,null);assert.ok(r.unresolvedReason);unknown++;}
 else{assert.equal([...r.printedTerminalKana].length,1);assert.equal(r.endsInN,/[んン]/.test(r.printedTerminalKana));r.endsInN?yes++:no++;}
}
assert.deepEqual(a.newReviewRange,{firstIndex:1320,lastIndex:1949,visuallyReviewedFaces:630,verifiedTerminalReadings:603,positiveEndsInN:67,negativeEndsInN:536,unresolvedReviewedFaces:27});
assert.deepEqual([yes,no,unknown],[67,536,27]);
assert.deepEqual(a.cumulative,{visuallyReviewedFaces:1950,verifiedTerminalReadings:prior.cumulative.verifiedTerminalReadings+yes+no,positiveEndsInN:prior.cumulative.positiveEndsInN+yes,negativeEndsInN:prior.cumulative.negativeEndsInN+no,unresolvedReviewedFaces:prior.cumulative.unresolvedReviewedFaces+unknown,downloadedButNotViewed:0});
assert.deepEqual(a.reviewedFaces.filter(r=>r.readingStatus==='unresolved').map(r=>r.index),[1359,1372,1428,1433,1445,1506,1508,1530,1654,1662,1671,1675,1701,1737,1784,1795,1802,1805,1806,1840,1849,1863,1864,1914,1915,1916,1917]);
assert.equal(a.resolvedPriorReviewedFaces.length,0);
const at=i=>a.reviewedFaces[i-1320];
for(const i of[1376,1378,1380]){assert.equal(at(i).printedTerminalKana,'ル');assert.equal(at(i).endsInN,false);assert.ok(at(i).note.includes('まる'));}
for(const i of[1616,1653,1660,1669,1746,1747,1767,1793,1819,1850,1947])assert.equal(at(i).endsInN,true);
assert.equal(at(1408).printedTerminalKana,'ヴ');assert.equal(at(1600).printedTerminalKana,'ョ');assert.equal(at(1522).printedTerminalKana,'イ');assert.ok(at(1522).note.includes('はずかしい'));
for(const [i,id,suffix] of[[1382,'dmrp19-s01','九極.Star'],[1768,'dmrp19-007','アブゾ・ドルバ.Star']]){
 const c=data.cards.find(c=>c.id===id),d=byId.get(id);assert.ok(c.name.includes(suffix));assert.ok(!d.name.includes(suffix));assert.ok(at(i).note.includes('already'));assert.equal(at(i).printedTerminalKana,'ー');
}
assert.equal(at(1533).face,0);assert.ok(at(1533).name.includes('/'));assert.equal(at(1533).printedTerminalKana,'ラ');assert.ok(at(1533).note.includes('creature front'));
assert.ok(at(1651).note.includes('explicitly deferred'));assert.ok(!data.cards.some(c=>c.id===at(1651).id));
assert.equal(at(1918).printedTerminalKana,'ー');assert.ok(at(1918).note.includes('ワンオー'));
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths)assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:64*1024*1024})),p);
const progress=json('tools/card-support-progress.json');assert.equal(progress.fullSuiteStatus,'中断・合否未確認');assert.equal(progress.resume.current96Request.completedNames,34);assert.equal(progress.resume.current96Request.remainingNames,62);
console.log(JSON.stringify({newReviewedFaces:630,newVerifiedEndings:yes+no,newUnresolved:unknown,resolvedPriorSourceGaps:0,...a.cumulative,applicationPathsUnchanged:paths.length,supportedNames:11787,namesAdded:0}));
