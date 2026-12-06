// Independently validate the primary sources behind additional creature-face credits.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {textContent} from './detail-parser.mjs';
import {extractName} from './catalogue-parser.mjs';
import {nameKey} from '../dist/catalogue.js';

const read=f=>fs.readFileSync(f), sha=b=>createHash('sha256').update(b).digest('hex');
const a=JSON.parse(read('tools/target10000-artist-face-attribution-2716.json'));
const corpus=JSON.parse(read(a.sourceCorpus)), combined=JSON.parse(read(a.combinedCorpus));
const byId=new Map(corpus.rows.map(r=>[r.id,r]));
assert.equal(sha(read(a.sourceCorpus)),a.sourceCorpusSha256);
assert.equal(sha(read(a.combinedCorpus)),a.combinedCorpusSha256);
assert.equal(a.namesAdded,0);
assert.equal(a.arbitraryArtistAbilityEnabled,false);
assert.equal(sha(read(a.ruling.file)),a.ruling.sha256);
assert.ok(textContent(read(a.ruling.file)).includes('クリーチャーを描いたイラストレーター'));
const seen=new Set();
for(const r of a.previewCredits){
  assert.ok(!seen.has(r.id));seen.add(r.id);
  const manifest=JSON.parse(read(r.manifest));
  assert.equal(sha(read(r.manifest)),r.manifestSha256);
  const c=manifest.cards.find(c=>c.id===r.id);
  assert.ok(c);assert.equal(c.name,r.name);assert.equal(c.image,r.image);
  assert.equal(c.imageSha256,r.sha256);assert.equal(sha(read(r.file)),r.sha256);
  assert.equal(new URL(r.image).origin,'https://dm.takaratomy.co.jp');
  assert.equal(r.reviewed,true);assert.equal(r.face,0);assert.ok(r.artist.trim());
  assert.equal(r.credit,'Illus. '+r.artist);
}
for(const r of a.sameIllustrationAttributions){
  const t=r.target,o=r.original,k=t.id+'#'+t.face;
  assert.ok(!seen.has(k));seen.add(k);
  assert.ok(combined.sharedImageAttributionStillUnresolved.some(x=>x.id===t.id&&x.face===t.face&&x.sha256===t.sha256));
  assert.equal(t.face,0);assert.ok(t.type.includes('クリーチャー'));
  assert.equal(sha(read(t.file)),t.sha256);
  const original=byId.get(o.id);assert.ok(original);
  assert.equal(o.htmlSha256,original.htmlSha256);
  const raw=read(o.file),html=(o.file.endsWith('.gz')?gunzipSync(raw):raw).toString();
  assert.equal(sha(Buffer.from(html)),o.htmlSha256);
  const block=html.split(/<div\b[^>]*class=['"]card-itself['"][^>]*>/).slice(1)[0];
  const artist=textContent(block.match(/<th[^>]*>\s*イラストレーター\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/)?.[1]||'');
  assert.equal(artist,r.creatureArtist);assert.ok(artist&&!artist.includes('/'));
  assert.equal(nameKey(extractName(block)),nameKey(r.creatureName));
  assert.equal(nameKey(t.name.split('/')[0]),nameKey(r.creatureName));
  const image=new URL(block.match(/class=['"]card-img['"][^>]*>\s*<img[^>]*src=['"]([^'"]+)/)[1],o.source).href;
  assert.equal(image,original.faces[0].image);
  assert.equal(new URL(image).origin,'https://dm.takaratomy.co.jp');
  assert.equal(sha(read(o.imageEvidenceFile)),o.imageSha256);
  const v=r.visualReview;assert.equal(v.reviewed,true);
  assert.equal(v.result,'same-creature-illustration');assert.equal(v.spellArtistInferred,false);
  assert.equal(sha(read(v.sheet)),v.sheetSha256);
}
assert.equal(a.previewCredits.length,5);assert.equal(a.sameIllustrationAttributions.length,5);
assert.equal(a.remaining.combinedSharedFaceAssignmentsAfter,combined.sharedImageAttributionStillUnresolved.length-a.sameIllustrationAttributions.length);
// The evidence-only change must leave all application, server and save-related code intact.
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'--','dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths){assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:256*1024*1024})),p+' changed');}
const cards=JSON.parse(read('dist/cards.json')).cards;
assert.equal(new Set(cards.map(c=>nameKey(c.name))).size,a.supportedNames);
console.log(JSON.stringify({status:'passed-source-facts-only',previewCredits:5,creatureFaceAssignments:5,sharedFaceAssignmentsStillUnresolved:a.remaining.combinedSharedFaceAssignmentsAfter,applicationFilesUnchanged:paths.length,supportedNames:a.supportedNames,namesAdded:0,arbitraryArtistAbilityEnabled:false}));
