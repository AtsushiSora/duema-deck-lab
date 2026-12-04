import test from 'node:test';
import assert from 'node:assert/strict';
import {createCatalogue,nameKey} from '../dist/catalogue.js';
import {cardPrintings,cardPrinting,deckCardArt,setDeckArt,cleanDeckArt,pruneDeckArt} from '../dist/card-printings.js';
import {printingPickerHTML,bindPrintingImages} from '../dist/card-printing-ui.js';
import {createCardArt} from '../dist/card-art.js';
import {makeAccountSnapshot,decodeAccountSnapshot,encodeAccountSnapshot,mergeAccountSnapshot} from '../dist/account-data.js';
import {saveDeckWithHistory,deckRevisions,deckFromRevision} from '../dist/deck-history.js';
import {prepareDeckCopy} from '../dist/deck-copy.js';
import {readEditorDraft,writeEditorDraft} from '../dist/editor-draft.js';
import {e,PRESETS,data,snapshot,details} from './target-fixture.mjs';
const registry=createCatalogue(snapshot,data.cards,details),id='dm28-002',print=cardPrintings(id)[1].id,other=cardPrintings(id)[2].id;
const original=()=>({...structuredClone(PRESETS[0]),id:'art-deck',name:'絵柄のテスト',cards:[{id,count:4},...PRESETS[0].cards.slice(1)]});
const strip=value=>JSON.parse(JSON.stringify(value,(k,v)=>k==='artId'?undefined:v));
test('official printing inventory resolves to the same canonical name without registering cards',()=>{
 let checked=0;for(const c of registry.cards)for(const p of cardPrintings(c.id).slice(1)){assert.equal(cardPrinting(c.id,p.id).cardId,c.id);for(const alias of p.ids){assert.equal(cardPrinting(c.id,alias).cardId,c.id);assert.equal(nameKey(registry.get(alias)?.name),nameKey(c.name));}checked++;}
 assert.ok(checked>2000);assert.equal(new Set(data.cards.map(c=>nameKey(c.name))).size,data.cards.length);
});
test('per-copy choices keep counts and canonical IDs; foreign IDs, counts and removed copies cannot retain art',()=>{
 const before=original(),mixed=setDeckArt(setDeckArt(before,id,0,print),id,2,other);
 assert.deepEqual(mixed.cards,before.cards);assert.equal(before.cardArt,undefined);assert.deepEqual(mixed.cardArt[id],[print,null,other]);assert.equal(deckCardArt(mixed,id,2),other);assert.equal(deckCardArt(mixed,id,3),null);
 assert.throws(()=>setDeckArt(mixed,id,4,print));assert.throws(()=>setDeckArt(mixed,id,0,'javascript:bad'));assert.throws(()=>setDeckArt(mixed,'dm01-100',0,print));
 const reduced=structuredClone(mixed);reduced.cards[0].count=1;pruneDeckArt(reduced);assert.deepEqual(reduced.cardArt[id],[print]);reduced.cards.shift();pruneDeckArt(reduced);assert.equal(reduced.cardArt,undefined);
 assert.deepEqual(cleanDeckArt({...before,cardArt:{[id]:['dm01-100',print,print,other,print]}}),{[id]:[null,print,print,other]});assert.equal(setDeckArt(setDeckArt(before,id,-1,print),id,-1,id).cardArt,undefined);
});
test('strict printing previews never silently substitute canonical images; hidden cards have no art URL',()=>{
 const art=createCardArt(),c=registry.get(id),urls=art.sources({...c,artId:print},{strictPrint:true});assert.ok(urls.length);assert.ok(urls.every(url=>url.includes('/'+print+'.')));assert.ok(!urls.some(url=>url.includes('/'+id+'.')));
 assert.equal(art.sources({...c,artId:print})[0],urls[0]);assert.deepEqual(art.sources({...c,artId:print,imageOverride:'https://dm.takaratomy.co.jp/wp-content/card/cardimage/'+id+'.jpg'},{strictPrint:true}),urls);assert.match(art.html({...c,artId:print}),new RegExp('data-card-print="'+print+'"'));
 assert.deepEqual(art.sources({...c,hidden:true,artId:print}),[]);assert.equal(art.html({...c,faceDown:true,artId:print}),'');assert.deepEqual(art.sources({...c,artId:'dm01-100'}),art.sources(c));
});
test('picker shows per-copy and all-copy controls and requires loaded official images',()=>{
 const d=setDeckArt(original(),id,0,print),html=printingPickerHTML(d,registry.get(id),{count:4,art:(id,o)=>createCardArt().html({...registry.get(id),artId:o.artId},o)});
 assert.match(html,/1枚目/);assert.match(html,/全4枚/);assert.match(html,/data-printing-option disabled/);assert.match(html,/data-standard-print/);assert.match(html,/strictPrint|画像を確認中/);
 const listeners={},status={},tile={disabled:true,hasAttribute:()=>false,querySelector:()=>status},classes=new Set(['image-loaded']),img={matches:()=>true,closest:s=>s==='[data-printing-option]'?tile:{classList:{contains:c=>classes.has(c)}}};
 const stop=bindPrintingImages({addEventListener:(k,f)=>listeners[k]=f,removeEventListener:()=>{}});listeners.load({target:img});assert.equal(tile.disabled,false);classes.clear();classes.add('image-unavailable');listeners.error({target:img});assert.equal(tile.disabled,true);assert.match(status.textContent,/見つかりません/);stop();
});
test('account backup, same-name overwrite, copies, revisions and editor drafts retain mixed art and old schemas',()=>{
 const d=original(),mixed=setDeckArt(d,id,0,print),saved={decks:[d],friends:[],selected:d.id};
 const snapshot=makeAccountSnapshot({...saved,decks:[mixed]},registry),restored=decodeAccountSnapshot(encodeAccountSnapshot(snapshot),registry);assert.equal(snapshot.schemaVersion,1);assert.deepEqual(restored.decks[0].cardArt,mixed.cardArt);
 const merged=mergeAccountSnapshot(saved,restored,registry);assert.equal(merged.saved.decks.length,1);assert.deepEqual(merged.saved.decks[0].cardArt,mixed.cardArt);
 const options={now:'2026-11-30T10:00:00Z',newId:()=> 'revision'};const historical=saveDeckWithHistory(saved,mixed,options),revisions=deckRevisions(historical,'mine',d.id);assert.equal(revisions.length,1);assert.equal(deckFromRevision(mixed,revisions[0]).cardArt,undefined);
 assert.equal(prepareDeckCopy([d],mixed,registry,{id:'new',category:'自分'}).alreadyExists,false);assert.deepEqual(prepareDeckCopy([],mixed,registry,{id:'copy',category:'相手'}).deck.cardArt,mixed.cardArt);
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};assert.ok(writeEditorDraft(storage,{deck:mixed,role:'mine'}));assert.deepEqual(readEditorDraft(storage,registry).deck.cardArt,mixed.cardArt);assert.equal(makeAccountSnapshot(saved,registry).decks[0].cardArt,undefined);
});
test('game artwork attaches to physical copies before shuffle without changing rules, UID order or RNG',()=>{
 const d=original();assert.deepEqual(e.validateDeck(d),[]);const mixed=setDeckArt(setDeckArt(d,id,0,print),id,2,other),a=e.createGame([d,PRESETS[1]],{seed:218}),b=e.createGame([mixed,PRESETS[1]],{seed:218});
 assert.deepEqual(strip(b),a);const physical=e.physicalCards(b).filter(x=>x.cardId===id);assert.equal(physical.filter(x=>x.artId===print).length,1);assert.equal(physical.filter(x=>x.artId===other).length,1);assert.deepEqual(e.getLegalActions(b),e.getLegalActions(a));assert.deepEqual(JSON.parse(JSON.stringify(b)),b);
 const chosen=physical.find(x=>x.artId===print),p=b.players[0];for(const zone of ['deck','hand','shields'])p[zone]=p[zone].filter(x=>x.uid!==chosen.uid);p.hand.push(chosen);const charge=e.getLegalActions(b).find(x=>x.kind==='charge'&&x.uid===chosen.uid);assert.ok(charge);e.step(b,charge);assert.equal(p.mana.find(x=>x.uid===chosen.uid).artId,print);
});

test('manual field, mana, hand and grave display pass each physical printing to the shared renderer',async()=>{
 const {manualScreenHTML,newManualUI}=await import('../dist/manual-ui.js');
 const d=setDeckArt(original(),id,-1,print),s=e.createGame([d,PRESETS[1]],{seed:218}),p=s.players[0],copies=[];
 for(const zone of ['deck','hand','shields']){copies.push(...p[zone].filter(x=>x.cardId===id));p[zone]=p[zone].filter(x=>x.cardId!==id);}
 p.hand.push(copies[0]);p.mana.push(copies[1]);p.battle.push(copies[2]);p.grave.push(copies[3]);
 const calls=[],art=(id,options={})=>{calls.push({id,...options});return `<span data-test-art="${id}" data-test-print="${options.artId||''}"></span>`;},before=structuredClone(s);
 const html=manualScreenHTML(s,{...newManualUI(),tabletop:true,mobile:false},{art,icon:()=>''});assert.ok(calls.filter(c=>c.id===id&&c.artId===print).length>=3);assert.deepEqual(s,before);assert.ok(!html.includes('undefined'));
});

 test('awakened printed backs use only reverse images and fall back to the verified canonical reverse',()=>{const c=registry.get('dm36-s07'),print=cardPrintings(c.id)[1].id,back='https://dm.takaratomy.co.jp/wp-content/card/cardimage/dm36-s07b.jpg',urls=createCardArt().sources({...c,artId:print,artBack:true,imageOverride:back});assert.ok(urls[0].endsWith('/'+print+'b.jpg'));assert.ok(urls.every(url=>url.endsWith('b.jpg')));assert.equal(urls.at(-1),back);});
