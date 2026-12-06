// Validate individual primary sources and preserve the distinction between art and names.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {nameKey} from '../dist/catalogue.js';
import {extractName} from './catalogue-parser.mjs';
import {extractIndex} from './catalogue-parser.mjs';
import {textContent} from './detail-parser.mjs';
const bytes=p=>fs.readFileSync(p),read=p=>JSON.parse(bytes(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=read('tools/target10000-artist-attribution-research-2717.json');
for(const [file,hash] of [[a.sourceCorpus,a.sourceCorpusSha256],[a.combinedCorpus,a.combinedCorpusSha256],[a.priorAttribution,a.priorAttributionSha256],[a.ruling.file,a.ruling.sha256]])assert.equal(sha(bytes(file)),hash);
assert.ok(textContent(bytes(a.ruling.file).toString()).includes('クリーチャーを描いたイラストレーター'));
assert.equal(a.namesAdded,0);assert.equal(a.arbitraryArtistAbilityEnabled,false);
const corpus=read(a.sourceCorpus),combined=read(a.combinedCorpus),prior=read(a.priorAttribution),byId=new Map(corpus.rows.map(r=>[r.id,r]));
const known=new Set(prior.sameIllustrationAttributions.map(r=>r.target.id+'#'+r.target.face)),eligible=new Map(combined.sharedImageAttributionStillUnresolved.filter(r=>r.type.includes('クリーチャー')&&!known.has(r.id+'#'+r.face)).map(r=>[r.id+'#'+r.face,r]));
assert.equal(eligible.size,98);
const seen=new Set();
function verifyTarget(t){
 const key=t.id+'#'+t.face;assert.ok(!seen.has(key));seen.add(key);
 assert.deepEqual(t,eligible.get(key));assert.equal(sha(bytes(t.file)),t.sha256);assert.equal(t.face,0);
 const raw=bytes(t.detailFile),html=(t.detailFile.endsWith('.gz')?gunzipSync(raw):raw).toString();assert.equal(sha(Buffer.from(html)),t.htmlSha256);
 const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[0];assert.ok(block);assert.equal(extractName(block),t.name);
 assert.equal(new URL(block.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)[1],t.source).href,t.image);
}
function verifyOriginal(o,name){
 const official=byId.get(o.id);assert.ok(official);for(const k of ['id','source','htmlSha256','file','faces'])assert.deepEqual(o[k],official[k]);
 if(o.pairedCreatureSource){assert.equal(o.faces.length,2);assert.ok(o.faces[0].type.includes('クリーチャー'));assert.equal(o.faces[1].type,'呪文');assert.ok(!/[&＆/／]/.test(o.faces[0].artist));}else assert.equal(o.faces.length,1);
 const raw=bytes(o.file),html=(o.file.endsWith('.gz')?gunzipSync(raw):raw).toString();assert.equal(sha(Buffer.from(html)),o.htmlSha256);
 const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[0];assert.equal(nameKey(o.pairedCreatureSource?extractName(block).split('/')[0]:extractName(block)),nameKey(name));
 let artist=textContent(block.match(/<th[^>]*>\s*イラストレーター\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/)?.[1]||'');assert.equal(artist,o.faces[0].artist);
 if(o.imageCreditEvidence){
  assert.equal(artist,'');const ev=o.imageCreditEvidence;assert.equal(sha(bytes(ev.manifest)),ev.manifestSha256);
  const prior=read(ev.manifest).imageCreditReviews.find(r=>r.id===o.id&&r.face===0);assert.deepEqual(ev.record,prior);assert.equal(prior.reviewed,true);assert.equal(prior.artists.length,1);
  assert.equal(prior.file,o.imageEvidenceFile);assert.equal(prior.sha256,o.imageSha256);assert.equal(prior.image,o.faces[0].image);assert.equal(prior.htmlSha256,o.htmlSha256);artist=prior.artists[0];assert.equal(prior.credit,'Illus. '+artist);
 }
 assert.ok(artist&&!artist.includes('/'));
 assert.equal(new URL(block.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)[1],o.source).href,o.faces[0].image);assert.equal(sha(bytes(o.imageEvidenceFile)),o.imageSha256);return artist;
}
const authorKey=s=>s.toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu,'');
function verifySameArt(r){verifyTarget(r.target);assert.equal(r.creatureArtist,verifyOriginal(r.original,r.creatureName));assert.equal(nameKey(r.target.name.split('/')[0]),nameKey(r.creatureName));const v=r.visualReview;assert.equal(v.reviewed,true);assert.equal(v.result,'same-creature-illustration');assert.equal(v.spellArtistInferred,false);assert.equal(sha(bytes(v.sheet)),v.sheetSha256);}
for(const r of a.sameIllustrationAttributions){verifySameArt(r);assert.ok(r.target.wholeCardArtists.split('/').map(authorKey).includes(authorKey(r.creatureArtist)));}
for(const r of a.sameIllustrationCreditVariants){verifySameArt(r);assert.equal(r.status,'same-illustration-but-credit-identity-unresolved');assert.equal(r.visualReview.artistAssignmentEnabled,false);assert.ok(!r.target.wholeCardArtists.split('/').map(authorKey).includes(authorKey(r.creatureArtist)));}
for(const r of a.differentIllustrationComparisons){verifyTarget(r.target);verifyOriginal(r.original,r.name);assert.equal(r.reviewed,true);assert.equal(r.result,'different-illustration-no-attribution');assert.ok(r.reason);assert.equal(sha(bytes(r.sheet)),r.sheetSha256);}
for(const g of a.withoutStandaloneAuthorReference)for(const t of g.targets)verifyTarget(t);
assert.equal(seen.size,98);assert.equal(a.sameIllustrationAttributions.length,74);assert.equal(a.differentIllustrationComparisons.length,9);assert.equal(a.sameIllustrationCreditVariants.length,4);
assert.equal(a.sameIllustrationAttributions.filter(r=>r.original.imageCreditEvidence).length,2);
assert.equal(a.remaining.sharedFaceAssignmentsAfter,a.remaining.sharedFaceAssignmentsBefore-74);assert.equal(a.remaining.creatureFaceAssignmentsAfter,98-74);
assert.equal(a.sameIllustrationAttributions.filter(r=>r.original.pairedCreatureSource).length,5);assert.equal(a.differentIllustrationComparisons.filter(r=>r.original.pairedCreatureSource).length,3);
assert.equal(a.creditVariantReprintSearch.length,5);
for(const r of a.creditVariantReprintSearch){
 assert.equal(sha(bytes(r.searchFile)),r.searchSha256);const html=bytes(r.searchFile).toString();assert.deepEqual(extractIndex(html).ids,r.allSearchIds);assert.equal(Number(html.match(/id\s*=\s*"total_count"[^>]*>(\d+)/)?.[1]),r.allSearchIds.length);
 for(const p of r.standalonePrints){assert.equal(sha(bytes(p.file)),p.htmlSha256);assert.equal(nameKey(extractName(bytes(p.file).toString())),nameKey(r.creatureName));for(const image of p.images){assert.equal(new URL(image.source).origin,'https://dm.takaratomy.co.jp');assert.equal(sha(bytes(image.file)),image.sha256);}}
}
const trebol=a.sameIllustrationAttributions.find(r=>r.target.id==='dmex17-083');assert.equal(trebol.original.id,'dmpcd02-b15');assert.equal(trebol.creatureArtist,'MATSUMOTO EIGHT');assert.equal(trebol.status,'resolved-by-exact-official-standalone-reprint');
const eleven=a.sameIllustrationAttributions.find(r=>r.target.id==='dm25ex1-021');assert.equal(eleven.original.id,'dm38-s01');assert.notEqual(eleven.creatureName,eleven.original.faces[0].name);assert.equal(nameKey(eleven.creatureName),nameKey(eleven.original.faces[0].name));
// No runtime or data update can be hidden inside this evidence-only change.
const files=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'--','dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of files)assert.equal(sha(bytes(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:256*1024*1024})),p+' changed');
const cards=read('dist/cards.json').cards;assert.equal(new Set(cards.map(c=>nameKey(c.name))).size,a.supportedNames);
console.log(JSON.stringify({status:'passed-primary-source-attribution',newCreatureFaceAssignments:74,unresolvedCreatureFaces:24,sameArtCreditVariantsNotAssigned:4,differentArtNotAttributed:9,otherSharedFacesUnattributed:109,officialStandaloneReprintSearches:5,applicationFilesUnchanged:files.length,supportedNames:a.supportedNames,namesAdded:0}));
