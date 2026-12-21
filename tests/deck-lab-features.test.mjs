import test from 'node:test';
import assert from 'node:assert/strict';
import {riskHTML,risk,replayReview,replayMoments,canPayEarly} from '../dist/deck-review.js';
import {compactLink,decodeDeck,deckQR} from '../dist/deck-qr.js';

test('opening calculation allows charging the draw on turn one when going second, but not the last draw',()=>{
 const none={civ:new Set(['水']),value:1,plays:[]};
 const red={civ:new Set(['火','水']),value:1,plays:[]};
 const cast={civ:new Set(['火']),value:1,plays:[{cost:2,civ:['火']}]};
 assert(canPayEarly([none,none,none,none,none,red,cast]));
 assert(!canPayEarly([none,none,none,none,none,cast,red]));
 const deck={cards:[{id:'h',count:8},{id:'m',count:32}]};
 const get=id=>({civ:'火',cost:id==='h'?2:5});
 assert(risk(deck,get,3000,true).candidates>risk(deck,get).candidates);
 assert.match(riskHTML(deck,get),/先攻.*後攻/s);
});
test('replay selects distinct public events and handles noncombat finishes',()=>{
 const events=['attack','break','finish'].map(type=>({type,player:1}));
 assert.deepEqual(replayMoments(events).map(([i])=>i),[0,1,2]);
 assert.match(replayReview(events,0,()=>1),/相手が先に攻撃/);
 assert.doesNotMatch(replayReview(events,null,()=>1),/相手が/);
 assert.deepEqual(replayMoments([{type:'finish'}]),[[0,'決着']]);
});
test('local QR preserves Japanese names, metadata, and old copy links',async()=>{
 const data={name:'デッキ ☆ <>',cards:Array.from({length:40},(_,i)=>({id:'dm01-'+i,count:1})),format:'original'};
 const url='https://duema-deck-lab.com/#deck='+encodeURIComponent(Buffer.from(JSON.stringify(data)).toString('base64'));
 const compact=await compactLink(url);
 assert(compact.length<url.length);
 for(const u of [url,compact])assert.deepEqual(await decodeDeck(new URL(u).hash),data);
 const svg=await deckQR(url);
 assert.match(svg,/^<svg/);
 assert(!svg.includes(data.name));
 await assert.rejects(decodeDeck('#deckz=!'));
 await assert.rejects(decodeDeck('#deck='+'x'.repeat(32768)));
 const {deflateSync}=await import('node:zlib');
 await assert.rejects(decodeDeck('#deckz='+deflateSync(' '.repeat(25000)+'{}').toString('base64url')),/too large/);
});

test('diagnosis counts cheap spell faces once and uses both colors for charging',async()=>{
 const {readFileSync}=await import('node:fs');
 const cards=new Map(JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url))).cards.map(c=>[c.id,c]));
 const deck={cards:[{id:'dmex17-105',count:4},{id:'dm01-013',count:36}]};
 const r=risk(deck,id=>cards.get(id));
 assert.equal(r.early,4);
 assert(r.candidates>r.blocked&&r.blocked>0);
 const allTwin={cards:[{id:'dmex17-105',count:40}]};
 assert.equal(risk(allTwin,id=>cards.get(id),50).blocked,50);
});

test('every registered card counts at most once, including cells and alternate spell faces',async()=>{
 const {readFileSync}=await import('node:fs');
 const {cards}=JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url)));
 for(const card of cards){
  const faces=card.g393JWDFaces??[card,card.spellFace].filter(Boolean);
  const expected=faces.some(f=>Number.isFinite(f.cost)&&f.cost>=1&&f.cost<=2);
  const result=risk({cards:[{id:card.id,count:40}]},()=>card,1);
  assert.equal(result.early,expected?40:0,card.id);
 }
});
