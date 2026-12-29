import assert from 'node:assert/strict';
import test from 'node:test';
import {compareSearch,searchTargets} from '../guide/search-week.mjs';
import {lessons,situation} from '../guide/search-practice.mjs';
import {cardPath} from '../guide/assets/shared.js';
import {compactLink,decodeDeck,qrMatrix} from '../dist/deck-qr.js';

test('週のクリック率は合計から算出し、表示なし・未計測と0%を区別する',()=>{
 const target='デュエマ 無料対戦',other='デュエマ 一人回し';
 const previous={from:'2026-12-01',to:'2026-12-07',final:true,rows:[
  {target,impressions:100,clicks:2,position:8},
  {target:other,impressions:0,clicks:0,position:null}
 ]};
 const current={from:'2026-12-08',to:'2026-12-14',final:true,rows:[
  {target,impressions:40,clicks:2,position:7},
  {target:other,impressions:20,clicks:0,position:12}
 ]};
 const report=compareSearch({previous,current});
 assert.match(report,/2\.00% → 5\.00%（\+3pt）/);
 assert.match(report,/未確認 → 0\.00%/);
 assert.equal(searchTargets.length,new Set(searchTargets).size);
 for(const [id,[heading,example]] of Object.entries(lessons)){
  assert.ok(searchTargets.includes(cardPath(id)));
  assert.ok(situation(id).includes(heading)&&situation(id).includes(example));
 }
});

test('デッキの共有画像用QRは圧縮リンクを保持し、容量超過時は生成を中止する',async()=>{
 const deck={name:'火の練習デッキ',cards:[{id:'dm01-101',count:4}]};
 const encoded=encodeURIComponent(Buffer.from(JSON.stringify(deck)).toString('base64'));
 const link=await compactLink('https://duema-deck-lab.com/#deck='+encoded);
 const code=await qrMatrix(link);
 assert.ok(code.getModuleCount()>=21);
 assert.deepEqual(await decodeDeck(new URL(link).hash),deck);
 await assert.rejects(qrMatrix('a'.repeat(2301)),/QR too large/);
});
