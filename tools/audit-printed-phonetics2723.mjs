import fs from'node:fs';
import assert from'node:assert/strict';
import{gunzipSync}from'node:zlib';
import{createHash}from'node:crypto';
import{execFileSync}from'node:child_process';
import{nameKey}from'../dist/catalogue.js';
import{parseDetail}from'./detail-parser.mjs';
import{extractName}from'./catalogue-parser.mjs';
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=json('tools/target10000-printed-phonetics-gap-resolution-2723.json'),prior=json(a.previousReview);
assert.equal(sha(read(a.previousReview)),a.previousReviewSha256);assert.equal(prior.cumulative.unresolvedReviewedFaces,61);
const data=json('dist/cards.json');assert.equal(data.cards.length,11787);assert.equal(new Set(data.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(data.supportExpansion.phase,2716);assert.equal(a.namesAdded,0);assert.ok(!data.cards.some(c=>c.id===a.targetCard));
function auditSource(r){
 const raw=read(r.detailFile),html=(r.detailFile.endsWith('.gz')?gunzipSync(raw):raw).toString();assert.equal(sha(Buffer.from(html)),r.htmlSha256);
 const parsed=parseDetail(html,{id:r.id,name:extractName(html),source:r.source});assert.equal(parsed.faces[r.face].name,r.name);
 const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[r.face],path=block?.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)?.[1];assert.ok(path);assert.equal(new URL(path,r.source).href,r.image);assert.equal(new URL(r.image).origin,'https://dm.takaratomy.co.jp');
 assert.equal(sha(read(r.file)),r.imageSha256);assert.equal(read(r.file).length,r.imageBytes);assert.equal(sha(read(r.reviewFile)),r.reviewSha256);assert.equal(r.reviewed,true);assert.equal(r.fullReadingClaimed,false);assert.equal(r.terminalKanaOnly,true);
}
assert.equal(a.alternateReviews.length,53);
for(const[i,r]of a.alternateReviews.entries()){assert.equal(r.index,i);auditSource(r);}
assert.equal(a.resolvedPriorReviewedFaces.length,12);const byIndex=new Map(a.resolvedPriorReviewedFaces.map(r=>[r.previousIndex,r]));assert.equal(byIndex.size,12);
for(const r of a.resolvedPriorReviewedFaces){
 assert.equal(sha(read(r.previousArtifact)),r.previousArtifactSha256);const p=json(r.previousArtifact),old=p.reviewedFaces.find(x=>x.index===r.previousIndex);assert.ok(old);assert.equal(old.endsInN,null);assert.equal(old.id,r.id);assert.equal(old.name,r.name);assert.equal(r.fullReadingClaimed,false);assert.equal(r.terminalKanaOnly,true);assert.equal([...r.printedTerminalKana].length,1);assert.equal(r.endsInN,false);assert.ok(!/[んン]/.test(r.printedTerminalKana));
 if(r.alternateReviewIndex!==undefined){const source=a.alternateReviews[r.alternateReviewIndex];assert.equal(source.gapIndex,r.previousIndex);assert.equal(nameKey(source.name),nameKey(r.name));assert.equal(source.printedTerminalKana,r.printedTerminalKana);assert.equal(source.readingStatus,'terminal-sound-verified');assert.equal(source.source,r.source);}
 else{
  assert.equal(r.previousIndex,651);assert.equal(r.page,85);assert.equal(r.source,'https://dm.takaratomy.co.jp/img/dm_rule_20261106.pdf');
  for(const [path,hash]of[[r.sourceFile,r.sourceSha256],[r.pageRender,r.pageRenderSha256],[r.embeddedImage,r.embeddedImageSha256],[r.titleReview,r.titleReviewSha256]])assert.equal(sha(read(path)),hash);
  const out=execFileSync('/Users/soratokushi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',['-c','from pypdf import PdfReader;import sys,hashlib;d=PdfReader(sys.argv[1]);print(hashlib.sha256(list(d.pages[84].images)[1].data).hexdigest())',r.sourceFile],{encoding:'utf8'}).trim();assert.equal(out,r.embeddedImageSha256);assert.equal(r.printedTerminalKana,'ト');
 }
}
assert.deepEqual([...byIndex.keys()].sort((a,b)=>a-b),[514,516,620,651,859,957,1071,1103,1259,1428,1508,1654]);
assert.equal(byIndex.get(516).printedTerminalKana,'ド');assert.equal(byIndex.get(1071).printedTerminalKana,'サ');assert.equal(byIndex.get(1428).printedTerminalKana,'ウ');
assert.deepEqual(a.original1950Cumulative,{visuallyReviewedFaces:1950,verifiedTerminalReadings:prior.cumulative.verifiedTerminalReadings+12,positiveEndsInN:prior.cumulative.positiveEndsInN,negativeEndsInN:prior.cumulative.negativeEndsInN+12,unresolvedReviewedFaces:49,downloadedButNotViewed:0});
const ex=a.originalSourceExceptions;assert.equal(sha(read(ex.input)),ex.inputSha256);assert.equal(ex.rows.length,13);assert.equal(exactNames(ex.rows),13);
function exactNames(rows){return new Set(rows.map(r=>r.id.toLowerCase())).size;}
let n=0,u=0;
for(const r of ex.rows){auditSource(r);const initial=json(ex.input).unresolvedSource.find(x=>x.id===r.id);assert.deepEqual(initial,r.previousException);if(r.printedTerminalKana===null){u++;assert.equal(r.endsInN,null);assert.ok(r.unresolvedReason);}else{n++;assert.equal([...r.printedTerminalKana].length,1);assert.equal(r.endsInN,false);assert.equal(r.readingStatus,'terminal-sound-verified');}}
assert.deepEqual([n,u],[10,3]);assert.equal(ex.verifiedTerminalReadings,n);assert.equal(ex.unresolvedTerminalOrComponentReadings,u);assert.equal(ex.exactImageSourcesNowCaptured,13);
assert.equal(ex.rows[4].printedTerminalKana,'リ');assert.ok(ex.rows[4].note.includes('七福神'));assert.equal(ex.rows[10].name,'新世界王の闘気');assert.equal(ex.rows[10].requestedCreatureName,'Volzeos-Balamord');assert.equal(ex.rows[10].sourceImageIsKingCellFront,true);assert.equal(ex.rows[10].endsInN,null);
for(const i of[3,5,7,8,9]){assert.ok(ex.rows[i].name.includes('.Star>'));assert.equal(ex.rows[i].printedTerminalKana,'ー');}
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths)assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:64*1024*1024})),p);
const progress=json('tools/card-support-progress.json');assert.equal(progress.fullSuiteStatus,'中断・合否未確認');assert.equal(progress.resume.current96Request.completedNames,34);assert.equal(progress.resume.current96Request.remainingNames,62);assert.equal(progress.resume.narrationUserDeferral.status,'deferred-by-user');
console.log(JSON.stringify({targetedReprintsReviewed:53,resolvedOriginalGaps:12,original1950Cumulative:a.original1950Cumulative,initialExceptionReadingsResolved:10,initialExceptionReadingsUnresolved:3,applicationPathsUnchanged:paths.length,supportedNames:11787,namesAdded:0}));
