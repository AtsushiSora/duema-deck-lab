// Only validate source facts. Incomplete artist metadata never enables a card by itself.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {textContent} from './detail-parser.mjs';
const read=f=>fs.readFileSync(f),sha=b=>createHash('sha256').update(b).digest('hex');
const a=JSON.parse(read('tools/target10000-artist-credit-review-2714.json'));
assert.equal(sha(read(a.sourceCorpus)),a.sourceCorpusSha256);
assert.equal(a.namesAdded,0);
const source=JSON.parse(read(a.sourceCorpus)),by=new Map(source.rows.map(r=>[r.id.toLowerCase(),r]));
const key=r=>r.id.toLowerCase()+'#'+r.face;
const todo=new Map(source.unresolved.blankAuthorImagesNotAttributed.map(r=>[key(r),r]));
const old=new Set(source.imageCreditReviews.map(key)),seen=new Set();
for(const r of [...a.imageCreditReviews,...a.fullFaceWithoutPrintedCreditReviews]){
 const k=key(r),s=by.get(r.id.toLowerCase()),prior=todo.get(k);
 assert.ok(!seen.has(k)&&!old.has(k)&&prior,k);seen.add(k);
 assert.equal(r.reviewed,true);assert.equal(r.image,prior.image);assert.equal(r.file,prior.file);
 assert.equal(r.sha256,prior.sha256);assert.equal(sha(read(r.file)),r.sha256);
 assert.equal(r.image,s.faces[r.face].image);assert.equal(r.htmlSha256,s.htmlSha256);
 assert.equal(new URL(r.image).origin,'https://dm.takaratomy.co.jp');
 const raw=read(s.file),html=(s.file.endsWith('.gz')?gunzipSync(raw):raw).toString();
 assert.equal(sha(Buffer.from(html)),s.htmlSha256);
 const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[r.face];
 const field=block.match(/<th[^>]*>\s*イラストレーター\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/)?.[1];
 assert.equal(field===undefined?null:textContent(field).replace(/\s+/g,' ').trim(),s.faces[r.face].artist);
 assert.ok(!s.faces[r.face].artist,k+' unexpectedly has a detail credit');
 if(r.artists){assert.ok(r.artists.length&&r.artists.every(x=>typeof x==='string'&&x.trim()===x&&x.length));assert.equal(r.credit,'Illus. '+r.artists.join(' / '));assert.ok(fs.existsSync(r.inspectionSheet));}
 else {assert.ok(r.scope.includes('No printed illustrator credit'));assert.ok(fs.existsSync(r.inspectionFullImageSheet));}
 for(const extra of r.additionalSameArtOfficialEvidence||[])assert.equal(sha(read(extra.file)),extra.sha256);
}
assert.equal(a.additionalCreditFaces,a.imageCreditReviews.length);
assert.equal(a.unresolved.remainingBlankCreditFaces,todo.size-seen.size);
assert.equal(a.remainingBlankCreditFaces.length,todo.size-seen.size);
assert.deepEqual(a.remainingBlankCreditFaces.map(key).sort(),[...todo.keys()].filter(k=>!seen.has(k)).sort());
assert.equal(a.unresolved.combinedAuthorPrints,source.unresolved.multipleAuthorFields.length);
assert.equal(a.unresolved.missingDetailPrints,source.unresolved.missingDetailPrints.length);
for(const p of a.officialSearchProbe)assert.equal(sha(read(p.file)),p.sha256);
for(const r of source.officialRulings)assert.equal(sha(read(r.file)),r.sha256);
console.log(JSON.stringify({status:'passed-source-facts-only',additionalCreditFaces:a.imageCreditReviews.length,fullFaceWithoutPrintedCreditReviews:a.fullFaceWithoutPrintedCreditReviews.length,remainingBlankCreditFaces:a.unresolved.remainingBlankCreditFaces,combinedAuthorPrints:a.unresolved.combinedAuthorPrints,missingDetailPrints:a.unresolved.missingDetailPrints,namesAdded:0,arbitraryArtistAbilityEnabled:false}));
