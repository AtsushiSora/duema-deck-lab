import{verifiedOfficialPreviewFaces}from'./official-product-preview-evidence.mjs';
// Fill absent printed fields only with explicit, hash-verified official image evidence.
import assert from'node:assert/strict';
import{createHash}from'node:crypto';
import{parseDetail}from'./detail-parser.mjs';
export async function verifiedOfficialFaces(html,row,fetchImage=async source=>{const r=await fetch(source,{signal:AbortSignal.timeout(30000)});assert.ok(r.ok&&r.headers.get('content-type')?.startsWith('image/'));return Buffer.from(await r.arrayBuffer());}){
 if(row.officialProductPreview)return verifiedOfficialPreviewFaces(html,row,fetchImage);
 const faces=parseDetail(html,row).faces,evidence=row.faceImageEvidence,combined=row.kingCellCombinedEvidence;
 // These Aura HTML tables show 0; the reviewed official images print +10000.
 if(row.auraPowerImageEvidence){
  const ev=row.auraPowerImageEvidence;
  assert.ok(['dmrp10-m03','dmex19-m33','dm26ex4-CHO003'].includes(row.id));
  assert.equal(faces.length,1);assert.equal(faces[0].typeText,'オレガ・オーラ');assert.equal(faces[0].powerText,'0');
  assert.equal(ev.printedAuraPower,10000);assert.equal(row.spec.type,'aura');assert.equal(row.spec.auraPower,ev.printedAuraPower);assert.ok(ev.reviewedAt&&ev.reason);
  const src=html.match(/class=["']card-img["'][^>]*>\s*<img[^>]*src=["']([^"']+)/)?.[1];assert.ok(src);
  assert.equal(ev.source,new URL(src,row.source).href);assert.equal(new URL(ev.source).hostname,'dm.takaratomy.co.jp');
  assert.match(ev.sha256,/^[a-f0-9]{64}$/);assert.equal(createHash('sha256').update(await fetchImage(ev.source)).digest('hex'),ev.sha256);
  ev.imageVerified=true;
 }
 // This promo's HTML lists Water, but its official image and all four other
 // printings show Dark/Fire. Keep the exception confined to this exact mismatch.
 if(row.dolmarksPromoCivilizationEvidence){
  const ev=row.dolmarksPromoCivilizationEvidence;
  assert.equal(row.id,'promoy3-001');assert.equal(row.name,'腐敗勇騎ドルマークス');
  assert.equal(faces.length,1);assert.equal(faces[0].typeText,'クリーチャー');
  assert.equal(faces[0].civilizationText,'火/水');assert.deepEqual(faces[0].civilizations,['水','火']);
  assert.ok(ev.reviewedAt&&ev.reason);assert.match(ev.sha256,/^[a-f0-9]{64}$/);
  const src=html.match(/class=["']card-img["'][^>]*>\s*<img[^>]*src=["']([^"']+)/)?.[1];assert.ok(src);
  assert.equal(ev.source,new URL(src,row.source).href);assert.equal(new URL(ev.source).hostname,'dm.takaratomy.co.jp');
  assert.equal(createHash('sha256').update(await fetchImage(ev.source)).digest('hex'),ev.sha256);
  faces[0].civilizationText='闇/火';faces[0].civilizations=['闇','火'];return faces;
 }
 if(combined){
  assert.equal(faces.length,2);assert.equal(faces[0].typeText,'キング・セル');
  assert.equal(faces[1].typeText,'');assert.equal(faces[1].abilityText,'');assert.ok(faces[1].missingFields.includes('type'));
  assert.ok(combined.reviewedAt&&combined.reason);assert.equal(new URL(combined.source).hostname,'dm.takaratomy.co.jp');
  const response=await fetch(combined.source,{signal:AbortSignal.timeout(30000)});assert.ok(response.ok);const reference=await response.text();
  assert.equal(createHash('sha256').update(reference).digest('hex'),combined.htmlSha256);
  const complete=parseDetail(reference,{id:combined.id,name:row.name}).faces;
  assert.deepEqual(complete[0],faces[0]);assert.equal(complete[1].typeText,'呪文');assert.ok(complete[1].abilityText.length>0);
  assert.deepEqual({...complete[1],typeText:'',abilityText:'',missingFields:['type']},faces[1]);
  const urls=[...reference.matchAll(/class=["']card-img["'][^>]*>\s*<img[^>]*src=["']([^"']+)/g)].map(x=>new URL(x[1],combined.source).href);
  assert.equal(urls[1],combined.image);assert.equal(new URL(combined.image).hostname,'dm.takaratomy.co.jp');
  assert.equal(createHash('sha256').update(await fetchImage(combined.image)).digest('hex'),combined.imageSha256);
  return complete;
 }
 if(row.infiniteCostImageEvidence){
  const ev=row.infiniteCostImageEvidence;
  assert.ok(['dmx22b-014','dm22ex1-Cho22'].includes(row.id));
  assert.equal(faces.length,1);assert.equal(faces[0].typeText,'エグザイル・クリーチャー');
  assert.equal(faces[0].cost,null);assert.equal(faces[0].costText,'');assert.ok(faces[0].missingFields.includes('cost'));
  assert.equal(ev.printedCost,'∞');assert.ok(ev.reviewedAt&&ev.reason);assert.match(ev.sha256,/^[a-f0-9]{64}$/);
  const src=html.match(/class=["']card-img["'][^>]*>\s*<img[^>]*src=["']([^"']+)/)?.[1];assert.ok(src);
  assert.equal(ev.source,new URL(src,row.source).href);assert.equal(new URL(ev.source).hostname,'dm.takaratomy.co.jp');
  assert.equal(createHash('sha256').update(await fetchImage(ev.source)).digest('hex'),ev.sha256);
  faces[0].costText='∞';faces[0].missingFields=faces[0].missingFields.filter(x=>x!=='cost');
 }
 // The DMC62 psychic back has no civilization in HTML; its printed frame is Fire.
 if(row.psychicBackCivilizationEvidence2529){
  assert.equal(row.id,'dmc62-001');assert.equal(faces.length,2);
  const f=faces[1],ev=row.psychicBackCivilizationEvidence2529;
  assert.equal(f.name,'蒼炎の覚醒者サイキック・NEX');assert.equal(f.typeText,'サイキック・クリーチャー');
  assert.equal(f.civilizationText,'');assert.deepEqual(f.civilizations,[]);assert.ok(f.missingFields.includes('civilization'));
  assert.ok(ev.reviewedAt&&ev.reason);assert.equal(ev.civilizationText,'火');assert.deepEqual(ev.civilizations,['火']);
  const urls=[...html.matchAll(/class=["']card-img["'][^>]*>\s*<img[^>]*src=["']([^"']+)/g)].map(x=>new URL(x[1],row.source).href);
  assert.equal(ev.source,urls[1]);assert.equal(new URL(ev.source).hostname,'dm.takaratomy.co.jp');
  assert.equal(createHash('sha256').update(await fetchImage(ev.source)).digest('hex'),ev.sha256);
  f.civilizationText='火';f.civilizations=['火'];f.missingFields=f.missingFields.filter(x=>x!=='civilization');
 }
 if(!evidence)return faces;
 assert.ok(evidence.reviewedAt&&evidence.reason);assert.match(evidence.sha256,/^[a-f0-9]{64}$/);
 const src=html.match(/class=["']card-img["'][^>]*>\s*<img[^>]*src=["']([^"']+)/)?.[1];assert.ok(src);
 assert.equal(new URL(evidence.source).hostname,'dm.takaratomy.co.jp');assert.equal(evidence.source,new URL(src,row.source).href);
 const bytes=await fetchImage(evidence.source);assert.ok(bytes.length>1000);assert.equal(createHash('sha256').update(bytes).digest('hex'),evidence.sha256);
 assert.ok(Array.isArray(evidence.faces)&&evidence.faces.length>0);const seen=new Set;
 for(const entry of evidence.faces){
  const hasType=Object.hasOwn(entry,'typeText'),hasCivil=Object.hasOwn(entry,'civilizationText')||Object.hasOwn(entry,'civilizations');
  assert.ok(hasType||hasCivil);assert.deepEqual(Object.keys(entry).sort(),['index',...(hasType?['typeText']:[]),...(hasCivil?['civilizationText','civilizations']:[])].sort());
  assert.ok(!seen.has(entry.index));seen.add(entry.index);const face=faces[entry.index];assert.ok(face);
  if(hasType){assert.ok(Number.isInteger(entry.index)&&entry.index>0&&faces.length>1);assert.equal(entry.typeText,'呪文');assert.equal(face.typeText,'');assert.ok(face.missingFields.includes('type'));face.typeText='呪文';face.missingFields=face.missingFields.filter(x=>x!=='type');}
  const colorlessCreature=entry.index===0&&face.typeText==='クリーチャー'&&entry.civilizationText==='ゼロ'&&JSON.stringify(entry.civilizations)==='["無色"]';
  if(!colorlessCreature)assert.equal(face.typeText,'呪文');
  if(hasCivil){assert.equal(face.civilizationText,'');assert.deepEqual(face.civilizations,[]);assert.ok(face.missingFields.includes('civilization'));
   if(!colorlessCreature){assert.ok(entry.civilizations.length>=1&&entry.civilizations.length<=5&&entry.civilizations.every(c=>['光','水','闇','火','自然'].includes(c)));assert.equal(new Set(entry.civilizations).size,entry.civilizations.length);assert.equal(entry.civilizationText,entry.civilizations.join('/'));}
   face.civilizationText=entry.civilizationText;face.civilizations=[...entry.civilizations];face.missingFields=face.missingFields.filter(x=>x!=='civilization');
   if(entry.index===1&&row.spec?.spellFace){
    const spell=row.spec.spellFace;
    assert.deepEqual(spell.civilizations??String(spell.civ||'').split('/'),entry.civilizations,'画像で補完する文明と呪文の実装が一致しません');
   }
  }
 }

 return faces;
}
