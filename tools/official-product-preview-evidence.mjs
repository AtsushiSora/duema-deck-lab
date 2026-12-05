import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';
const definitions=JSON.parse(readFileSync(new URL('./official-product-preview-definitions.json',import.meta.url),'utf8'));
export function officialPreviewDefinition(row){
 const proof=definitions[row.id];assert.ok(proof?.productPreview&&proof.imageReviewed&&proof.reviewedAt,'Unknown or unreviewed official preview');
 assert.equal(row.source,proof.source);assert.equal(new URL(proof.source).hostname,'dm.takaratomy.co.jp');assert.equal(new URL(proof.image).hostname,'dm.takaratomy.co.jp');assert.equal(row.name,proof.name);assert.deepEqual(row.faces,proof.faces);assert.equal(row.image,proof.image);assert.equal(row.imageSha256,proof.imageSha256);assert.equal(row.spec?.manaValue??1,proof.printedManaValue);return proof;
}
export async function verifiedOfficialPreviewFaces(html,row,fetchImage){
 const proof=officialPreviewDefinition(row),path=new URL(proof.image).pathname;assert.ok(html.includes('src="'+path+'"')||html.includes('src="'+proof.image+'"'),'Official product page must embed the exact reviewed image');
 const bytes=await fetchImage(proof.image);assert.equal(createHash('sha256').update(bytes).digest('hex'),proof.imageSha256,'Official preview image changed; review again');return structuredClone(proof.faces);
}
