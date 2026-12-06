import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {nameKey} from '../dist/catalogue.js';
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=json('tools/target10000-printed-phonetics-followup-2720.json');
assert.equal(sha(read(a.previousReview)),a.previousReviewSha256);assert.equal(sha(read(a.sourceInputFile)),a.sourceInputSha256);
const prior=json(a.previousReview),input=json(a.sourceInputFile),data=json('dist/cards.json'),details=json('dist/details.json');
assert.equal(prior.cumulative.verifiedTerminalReadings,591);assert.equal(prior.cumulative.visuallyReviewedFaces,600);assert.equal(input.rows.length,1950);
assert.equal(data.cards.length,11787);assert.equal(new Set(data.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(data.supportExpansion.phase,2716);assert.equal(a.namesAdded,0);assert.ok(!data.cards.some(c=>c.id===a.targetCard));
const byId=new Map(details.cards.map(c=>[c.id.toLowerCase(),c]));let yes=0,no=0,unknown=0;
assert.equal(a.reviewedFaces.length,360);
for(const [offset,r] of a.reviewedFaces.entries()){
 assert.equal(r.index,600+offset);const source=input.rows[r.index];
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
assert.deepEqual(a.newReviewRange,{firstIndex:600,lastIndex:959,visuallyReviewedFaces:360,verifiedTerminalReadings:343,positiveEndsInN:31,negativeEndsInN:312,unresolvedReviewedFaces:17});
assert.deepEqual([yes,no,unknown],[31,312,17]);
assert.deepEqual(a.cumulative,{visuallyReviewedFaces:960,verifiedTerminalReadings:prior.cumulative.verifiedTerminalReadings+yes+no,positiveEndsInN:prior.cumulative.positiveEndsInN+yes,negativeEndsInN:prior.cumulative.negativeEndsInN+no,unresolvedReviewedFaces:prior.cumulative.unresolvedReviewedFaces+unknown,downloadedButNotViewed:input.rows.length-960});
const rowsByIndex=new Map(a.reviewedFaces.map(r=>[r.index,r]));
assert.deepEqual(a.reviewedFaces.filter(r=>r.readingStatus==='unresolved').map(r=>r.index),[602,603,620,651,749,750,758,801,856,859,868,874,882,919,953,957,958]);
for(const i of[602,603,953]){assert.equal(rowsByIndex.get(i).primaryTitleTerminalKana,'ウ');assert.equal(rowsByIndex.get(i).additionalNamePhoneticsClaimed,false);}
assert.equal(rowsByIndex.get(902).printedTerminalKana,'ン');assert.equal(rowsByIndex.get(902).endsInN,true);
assert.equal(rowsByIndex.get(636).printedTerminalKana,'ー');assert.equal(rowsByIndex.get(673).printedTerminalKana,'ー');
assert.equal(rowsByIndex.get(712).printedTerminalKana,'ウ');assert.equal(rowsByIndex.get(872).printedTerminalKana,'ー');
assert.equal(rowsByIndex.get(936).printedTerminalKana,'ド');
assert.equal(rowsByIndex.get(632).id,'dmex08-205');assert.ok(rowsByIndex.get(632).note.includes('user-deferred'));
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths)assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:64*1024*1024})),p);
const progress=json('tools/card-support-progress.json');assert.equal(progress.fullSuiteStatus,'中断・合否未確認');assert.equal(progress.resume.current96Request.completedNames,34);assert.equal(progress.resume.current96Request.remainingNames,62);
console.log(JSON.stringify({newReviewedFaces:360,newVerifiedEndings:yes+no,newUnresolved:unknown,...a.cumulative,applicationPathsUnchanged:paths.length,supportedNames:11787,namesAdded:0}));
