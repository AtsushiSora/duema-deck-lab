import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';
const definitions=JSON.parse(readFileSync(new URL('./official-product-preview-definitions.json',import.meta.url),'utf8'));
export function officialPreviewDefinition(row){
 const proof=definitions[row.id];assert.ok(proof?.productPreview&&proof.imageReviewed&&proof.reviewedAt,'Unknown or unreviewed official preview');
 assert.equal(row.source,proof.source);
 if(proof.publisher==='Takara Tomy DuelTube'){
  const video=['dm26rp4-030','dm26rp4-033','dm26rp4-038','dm26rp4-044','dm26rp4-041'].includes(row.id)?'hwnvwBds_oU':['dm26rp4-012','dm26rp4-013','dm26rp4-017','dm26rp4-018','dm26rp4-019'].includes(row.id)?'_O4BEiDj_Aw':['dm26rp4-007','dm26rp4-009','dm26rp4-011'].includes(row.id)?'gPH8uChWsgg':row.id==='dm26rp4-S007'?'SgZHx9JJiak':['dm26rp4-S001','dm26rp4-053'].includes(row.id)?'P6MywTAqp6A':['dm26rp4-071','dm26rp4-073','dm26rp4-075','dm26rp4-077'].includes(row.id)?'y9iQrL_-07g':row.id==='dm26rp4-S011'?'jCRFXYrcL6M':['dm26rp4-008','dm26rp4-001'].includes(row.id)?'Qs7NWvMxnzE':null;
  assert.ok(video,'Unknown reviewed video printing');assert.equal(proof.source,'https://www.youtube.com/watch?v='+video);
  assert.equal(proof.image,'assets/card-previews/'+row.id+'.jpg');
  assert.equal(proof.sourceEvidenceFile,'tools/official-video-evidence/'+row.id+'.json');
  const snapshot=readFileSync(new URL('../'+proof.sourceEvidenceFile,import.meta.url));
  assert.equal(createHash('sha256').update(snapshot).digest('hex'),proof.sourceSha256);
  const evidence=JSON.parse(snapshot);assert.equal(evidence.source,proof.source);assert.equal(evidence.channel,'デュエチューブ-DM公式-');
  assert.equal(evidence.printedId,proof.printedId);assert.equal(evidence.timestampSeconds,proof.timestampSeconds);
  assert.equal(evidence.imageSha256,proof.imageSha256);assert.ok(evidence.fullCardVisuallyReviewed&&evidence.reviewedAt);
  assert.equal(createHash('sha256').update(readFileSync(new URL('../dist/'+proof.image,import.meta.url))).digest('hex'),proof.imageSha256);
  assert.equal(row.name,proof.name);assert.deepEqual(row.faces,proof.faces);assert.equal(row.image,proof.image);assert.equal(row.imageSha256,proof.imageSha256);assert.equal(row.spec?.manaValue??1,proof.printedManaValue);return proof;
 }
 const source=new URL(proof.source),image=new URL(proof.image);
 for(const url of[source,image])assert.ok(url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&!url.search&&!url.hash);
 if(proof.publisher==='Shogakukan CoroCoro'){
  assert.equal(source.hostname,'corocoro-news.jp');assert.match(source.pathname,/^\/news\/\d+\/$/);
  assert.equal(image.hostname,'corocoro-news.jp');assert.match(image.pathname,/^\/wp-content\/uploads\/\d{4}\/\d{2}\/[a-f0-9]{32}\.png$/);
 }else{assert.equal(source.hostname,'dm.takaratomy.co.jp');assert.equal(image.hostname,'dm.takaratomy.co.jp');}
 assert.equal(row.name,proof.name);assert.deepEqual(row.faces,proof.faces);assert.equal(row.image,proof.image);assert.equal(row.imageSha256,proof.imageSha256);assert.equal(row.spec?.manaValue??1,proof.printedManaValue);return proof;
}
export async function verifiedOfficialPreviewFaces(html,row,fetchImage){
 const proof=officialPreviewDefinition(row);
 if(proof.publisher==='Takara Tomy DuelTube'){assert.equal(createHash('sha256').update(html).digest('hex'),proof.sourceSha256);return structuredClone(proof.faces);}
 const path=new URL(proof.image).pathname;assert.ok(html.includes('src="'+path+'"')||html.includes('src="'+proof.image+'"'),'Official product page must embed the exact reviewed image');
 const bytes=await fetchImage(proof.image);assert.equal(createHash('sha256').update(bytes).digest('hex'),proof.imageSha256,'Official preview image changed; review again');return structuredClone(proof.faces);
}
export function officialVideoSourceSnapshot(row){const proof=officialPreviewDefinition(row);return proof.publisher==='Takara Tomy DuelTube'?readFileSync(new URL('../'+proof.sourceEvidenceFile,import.meta.url),'utf8'):null;}
