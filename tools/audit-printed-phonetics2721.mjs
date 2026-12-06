import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {nameKey} from '../dist/catalogue.js';
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=json('tools/target10000-printed-phonetics-followup-2721.json');
assert.equal(sha(read(a.previousReview)),a.previousReviewSha256);assert.equal(sha(read(a.sourceInputFile)),a.sourceInputSha256);
const prior=json(a.previousReview),input=json(a.sourceInputFile),data=json('dist/cards.json'),details=json('dist/details.json');
assert.equal(prior.cumulative.verifiedTerminalReadings,934);assert.equal(prior.cumulative.visuallyReviewedFaces,960);assert.equal(input.rows.length,1950);
assert.equal(data.cards.length,11787);assert.equal(new Set(data.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(data.supportExpansion.phase,2716);assert.equal(a.namesAdded,0);assert.ok(!data.cards.some(c=>c.id===a.targetCard));
const byId=new Map(details.cards.map(c=>[c.id.toLowerCase(),c]));let yes=0,no=0,unknown=0;
assert.equal(a.reviewedFaces.length,360);
for(const [offset,r] of a.reviewedFaces.entries()){
 assert.equal(r.index,960+offset);const source=input.rows[r.index];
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
assert.deepEqual(a.newReviewRange,{firstIndex:960,lastIndex:1319,visuallyReviewedFaces:360,verifiedTerminalReadings:351,positiveEndsInN:30,negativeEndsInN:321,unresolvedReviewedFaces:9});
assert.deepEqual([yes,no,unknown],[30,321,9]);
assert.deepEqual(a.cumulative,{visuallyReviewedFaces:1320,verifiedTerminalReadings:prior.cumulative.verifiedTerminalReadings+yes+no+1,positiveEndsInN:prior.cumulative.positiveEndsInN+yes,negativeEndsInN:prior.cumulative.negativeEndsInN+no+1,unresolvedReviewedFaces:prior.cumulative.unresolvedReviewedFaces+unknown-1,downloadedButNotViewed:input.rows.length-1320});
const rowsByIndex=new Map(a.reviewedFaces.map(r=>[r.index,r]));
assert.deepEqual(a.reviewedFaces.filter(r=>r.readingStatus==='unresolved').map(r=>r.index),[1014,1056,1071,1103,1212,1249,1259,1273,1297]);
for(const i of[963,964,1123,1264])assert.equal(rowsByIndex.get(i).endsInN,true);
assert.equal(rowsByIndex.get(1062).printedTerminalKana,'ク');assert.equal(rowsByIndex.get(1064).printedTerminalKana,'ト');
assert.equal(rowsByIndex.get(1048).printedTerminalKana,'キ');assert.equal(rowsByIndex.get(1285).printedTerminalKana,'ス');
assert.equal(a.resolvedPriorReviewedFaces.length,1);
const resolved=a.resolvedPriorReviewedFaces[0],previous=prior.reviewedFaces.find(r=>r.index===resolved.previousIndex);
assert.equal(resolved.previousIndex,882);assert.equal(previous.endsInN,null);
for(const k of['id','name','file','imageSha256','source'])assert.equal(resolved[k],previous[k]);
assert.equal(sha(read(resolved.file)),resolved.imageSha256);assert.equal(sha(read(resolved.rulingFile)),resolved.rulingSha256);
assert.ok(read(resolved.rulingFile).toString().includes('ルビがない「１０」の読み方は「じゅう」です。'));
assert.equal(resolved.printedTerminalKana,'ウ');assert.equal(resolved.endsInN,false);assert.equal(resolved.fullReadingClaimed,false);
assert.equal(resolved.ruling,'https://dm.takaratomy.co.jp/rule/qa/41752/');
for(const i of[1054,1296]){assert.equal(rowsByIndex.get(i).printedTerminalKana,'ウ');assert.equal(rowsByIndex.get(i).readingRuling,resolved.ruling);}
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths)assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:64*1024*1024})),p);
const progress=json('tools/card-support-progress.json');assert.equal(progress.fullSuiteStatus,'中断・合否未確認');assert.equal(progress.resume.current96Request.completedNames,34);assert.equal(progress.resume.current96Request.remainingNames,62);
console.log(JSON.stringify({newReviewedFaces:360,newVerifiedEndings:yes+no,newUnresolved:unknown,resolvedPriorSourceGaps:1,...a.cumulative,applicationPathsUnchanged:paths.length,supportedNames:11787,namesAdded:0}));
