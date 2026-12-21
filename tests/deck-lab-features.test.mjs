import test from 'node:test';
import assert from 'node:assert/strict';
import {drawChance,riskHTML,risk,replayReview,replayMoments,canPayEarly} from '../dist/deck-review.js';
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
test('exact draw comparison counts physical cards and adjusts to the main deck',()=>{
 for(const size of [40,45,50,55,60])for(const seen of [5,6,7]){
  assert.equal(drawChance(size,0,seen),0);
  assert.equal(drawChance(size,size,seen),1);
  assert(Math.abs(drawChance(size,1,seen)-seen/size)<1e-12);
  const miss=(size-seen)*(size-seen-1)/(size*(size-1));
  assert(Math.abs(drawChance(size,2,seen)-(1-miss))<1e-12);
 }
 for(const count of [-1,41,1.5])assert.throws(()=>drawChance(40,count,5),RangeError);
 const html=riskHTML({cards:[{id:'a',count:40}]},()=>({cost:1,civ:'光'}));
 assert.match(html,/現在 40枚/);
 assert.doesNotMatch(html,/41枚/);
 assert.match(html,/38枚/);
});

test('mana restrictions and Joker colors apply to individual plays, before and after loading details',async()=>{
 const {createCatalogue}=await import('../dist/catalogue.js');
 const {readFileSync}=await import('node:fs');
 const read=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'.json',import.meta.url)));
 const {cards}=read('cards');
 const raw=new Map(cards.map(c=>[c.id,c]));
 const charger='dm26ex4-081',oracle='dm23ex3-052';
 for(const get of [id=>raw.get(id),createCatalogue(read('catalogue'),cards,read('details')).get]){
  for(const second of [false,true]){
   for(const [target,source,reason,first] of [
    [oracle,'dm01-013','color',false],[oracle,charger,'paid',false],[oracle,'dmsp02-008','paid',false],
    ['dmrp14-047',charger,'paid',true],['dmsd14-015',charger,'paid',false],
    ['dm01-100',charger,'color',false],['dmsd08-007',charger,'color',false],['dmsd20-016',charger,'color',false]
   ]){
    const deck={cards:[{id:target,count:1},{id:source,count:39}]};
    const r=risk(deck,get,300,second);
    assert(r.candidates>0,target);
    assert.equal(r[reason],r.candidates,target);
    assert.equal(r.first>0,first,target);
   }
  }
 }
 const joker={plays:[{cost:2,civ:['火','自然'],joker:true}],civ:new Set(['火','自然']),value:1};
 const wild={plays:[],jokerMana:true,civ:new Set(),value:1};
 const blank={...wild,jokerMana:false};
 assert(!canPayEarly([joker,wild,blank]));
 assert(canPayEarly([joker,wild,{...blank,civ:new Set(['自然'])}]));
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

test('Plan adjusts the main deck denominator without adding extra-zone cards to the draw pile',()=>{
 const get=id=>id==='plan'?{g2672Plan:true}:{civ:'火',cost:id==='cheap'?1:7};
 for(let n=0;n<=4;n++){
  const size=40+5*n;
  const deck={format:'advance',extraCards:[{id:'plan',count:n}],cards:[{id:'heavy',count:size-1},{id:'cheap',count:1}]};
  const r=risk(deck,get);
  assert.equal(r.size,size);
  assert.equal(r.early,1);
  assert(Math.abs(r.empty-(1-5/size))<1e-12);
  assert(r.first>0&&r.first<r.paid);
  assert.equal(r.paid,r.candidates);
  assert.match(riskHTML(deck,get),new RegExp('メイン'+size+'枚'));
  deck.cards[0].count--;
  assert.equal(risk(deck,get),null);
  assert.match(riskHTML(deck,get),new RegExp('メインデッキを'+size+'枚'));
 }
});

test('hydrated mana uses only playable faces and hand untap, separates color, tapped and value failures',async()=>{
 const {createCatalogue}=await import('../dist/catalogue.js');
 const {readFileSync}=await import('node:fs');
 const read=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'.json',import.meta.url)));
 const {cards}=read('cards');
 const get=createCatalogue(read('catalogue'),cards,read('details')).get;
 const check=(mana,civ,cost=2)=>risk({cards:[{id:'cheap',count:1},{id:'mana',count:39}]},id=>id==='cheap'?{civ,cost}:mana);
 for(const id of ['dmrp20-km3','dmrp20-km4','dmrp20-km5','dmex18-011','dmex18-012','dmrp12-s04','dm24rp3-011']){
  const raw=cards.find(c=>c.id===id);
  for(const civ of ['光','水','闇','火','自然'])assert.deepEqual(check(get(id),civ),check(raw,civ),id+civ);
 }
 const king=get('dmrp20-km5');
 assert(check(king,'光',1).first>0);
 assert(check(get('dm24rp3-011'),'火',1).first>0);
 for(const [mana,civ,reason] of [[king,'光','paid'],[king,'水','color'],[{...king,redCircleMana:false},'光','tapped'],[{civ:'光',manaValue:0},'光','short']]){
  const r=check(mana,civ);
  assert(r.candidates>0);
  assert.equal(r[reason],r.candidates);
  assert.equal(r.blocked,r.tapped+r.color+r.short);
 }
});
