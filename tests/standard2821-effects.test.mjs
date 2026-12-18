import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verifyBatch,pick,finish,e,add,give,act,legal,restore,physical,has,online,ready,task,vals,N,L,W,D,F} from './requested-rest-preview-fixture.mjs';
import {cardPrinting,cleanDeckArt,setDeckArt} from '../dist/card-printings.js';
import {createCardArt} from '../dist/card-art.js';
import {createCatalogue} from '../dist/catalogue.js';
import {snapshot,data} from './target-fixture.mjs';
import {handInspectorHTML,preferredHandFace} from '../dist/hand-ui.js';
import {room} from './duelist-family-fixture.mjs';
import {projectRoom} from '../server/duel-core.mjs';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {graveSummonModel} from '../dist/manual-ui.js';

const m=verifyBatch(2821),ids=m.cards.map(r=>r.id),king=a=>a.alternative==='combatKing';
const boss='境界主クゥオーン・ゲルド';
function assemble(s,p){
 give(s,p,'grave',ids);
 give(s,p,'mana',[D]);
 act(s,'play',king);
 return s.players[p].battle[0];
}
test('2821 official edition mapping, cosmetic save and combined image only in battle',()=>{
 const editions=JSON.parse(fs.readFileSync('tools/dm26rp4-editions-2821.json'));
 assert.equal(new Set(editions.map(x=>x.id)).size,161);
 assert.equal(editions.filter(x=>x.alternate).length,66);
 const registry=createCatalogue(snapshot,data.cards);
 for(const {canonicalId:id,id:print,alternate} of editions){
  assert.equal(registry.get(print)?.id,id,print);
  assert.deepEqual(registry.resolveRows([{id:print,count:1},{id,count:1}]),[{id,count:2}]);
  assert.ok(e.card(id),id);
  if(!alternate)continue;
  const d=setDeckArt({cards:[{id,count:1}]},id,0,print);
  assert.equal(cleanDeckArt(d)[id][0],cardPrinting(id,print).id);
 }
 const art=createCardArt(),c=e.card(ids[0]),sec={...c,artId:'dm26rp4-SEC001a'};
 assert.match(art.html(sec),/SEC001a\.jpg/);
 assert.match(art.html(c,{dimensionGeld:true}),/SPR002c\.jpg/);
 assert.match(art.html(sec,{dimensionGeld:true}),/SEC001c\.jpg/);
 assert.equal(art.html({...sec,faceDown:true},{dimensionGeld:true}),'');
});
test('2821 rule 823 unnamed cell, two mana colors, usable spell in hand even before payment',()=>{
 for(const [i,id] of ids.entries()){
  const s=ready(),x=add(s,0,'hand',id),c=e.card(id),[cell,spell]=e.playFaces(c);
  assert.equal(cell.name,'');assert.equal(cell.cost,null);
  assert.equal(spell.name,c.name);assert.equal(spell.civ,['光','水','火','自然'][i]);
  assert.deepEqual(new Set(e.manaColors(c)),new Set(['闇',spell.civ]));
  give(s,0,'mana',[D,D,D,D,D]);assert.ok(!legal(s).some(a=>a.kind==='play'&&a.uid===x.uid));
  assert.equal(preferredHandFace(s,x.uid),1);
  const html=handInspectorHTML(s,{hand:x.uid,handFace:0},{art:()=>''});
  assert.ok(html.includes('呪文 · コスト '+spell.cost));
  assert.ok(!html.includes('hand-face-tabs'));
  s.phase='charge';act(s,'charge',a=>a.uid===x.uid);
  assert.ok(s.players[0].mana.find(y=>y.uid===x.uid)?.tapped);
 }
});
const onlineArt=createCardArt();
function onlineView(s,viewer,selected,layout={}){
 const projected=projectRoom(room(s),{uid:viewer?'g':'h'});
 const art=(id,options)=>onlineArt.html({...e.card(id),artId:options.artId},options);
 return onlineScreenHTML({room:projected,connected:true},{user:{},art,selected,actionsOpen:true,...layout});
}
for(const p of [0,1]){
 const q=1-p;
 test('2821 online hand and selected card show spell costs even without mana '+p,()=>{
  const s=ready(p),hand=give(s,p,'hand',ids);
  give(s,p,'mana',[]);
  for(const [i,x] of hand.entries()){
   const html=onlineView(s,p,x.uid);
   const costs=Array.from(html.matchAll(/hand-shelf-cost">([^<]*)</g),m=>m[1]);
   assert.deepEqual(costs,['5','2','4','3']);
   assert.ok(html.includes('<p>コスト '+costs[i]+'</p>'));
   assert.equal(e.card(x).cost,null);
  }
  assert.ok(!onlineView(s,q).includes(e.card(ids[0]).name));
 });
 for(const secret of [false,true])test('2821 online Geld art on board and selection '+p+' secret '+secret,()=>{
  let s=ready(p);
  const parts=give(s,p,'grave',ids);
  if(secret)parts[0].artId='dm26rp4-SEC001a';
  give(s,p,'mana',[D]);
  act(s,'play',king);
  s=restore(s);
  const b=s.players[p].battle[0],print=secret?'SEC001':'SPR002';
  for(const viewer of [p,q])for(const layout of [{},{tabletop:true},{tabletop:true,guide:true}]){
   const html=onlineView(s,viewer,b.uid,layout);
   assert.equal(html.split('src="https://dm.takaratomy.co.jp/wp-content/card/cardimage/dm26rp4-'+print+'c.jpg"').length-1,2);
   assert.ok(!html.includes(print+'a.jpg'));
  }
  task(s,q,[{op:'Target',element:true,to:'hand'}]);pick(s,b.uid);finish(s);
  const returned=onlineView(s,p,b.uid);
  assert.ok(returned.includes(print+'a.jpg'));
  assert.ok(!returned.includes(print+'c.jpg'));
 });
 for(const [i,id] of ids.entries()){
  for(const trigger of [false,true])test('2821 '+id+' '+(trigger?'trigger':'cast')+' seat '+p,()=>{
   let s=ready(p);
   const [x]=give(s,p,trigger?'shields':'hand',[id]);
   const a=add(s,q,'battle',N,{entered:0}),b=add(s,q,'battle',W,{entered:0}),big=add(s,q,'battle',D,{entered:0});
   const before=physical(s),deck=s.players[p].deck.slice(0,2),mana=s.players[p].mana[0];
   if(trigger){
    s.active=q;s.phase='attack';
    act(s,'attack',z=>z.uid===a.uid&&z.target==='player');act(s,'noBlock');
    s=restore(s);act(s,'useTrigger',z=>z.face===1);
   }else{
    const plays=legal(s).filter(z=>z.kind==='play'&&z.uid===x.uid);
    assert.deepEqual(plays.map(z=>[z.face,z.cost]),[[1,[5,2,4,3][i]]]);
    act(s,'play',z=>z.uid===x.uid);
   }
   s=restore(s);
   if(i===0)assert.ok(s.players[q].battle.every(x=>x.tapped));
   if(i===1){
    assert.equal(s.players[p].hand.length,2);
    pick(s,deck[1].uid);
    assert.ok(has(s,p,'grave',deck[1])&&has(s,p,'hand',deck[0]));
   }
   if(i===2){
    assert.ok(vals(s).includes(big.uid));pick(s,a.uid);
    assert.ok(!vals(s).includes(big.uid));pick(s,b.uid);
    assert.ok(has(s,q,'grave',a)&&has(s,q,'grave',b)&&has(s,q,'battle',big));
   }
   if(i===3){
    for(const y of deck)assert.ok(s.players[p].mana.find(z=>z.uid===y.uid)?.tapped);
    pick(s,mana.uid);assert.ok(has(s,p,'grave',mana));
   }
   finish(s);
   assert.ok(has(s,p,'grave',x));assert.deepEqual(physical(s),before);
   if(trigger&&i!==3)assert.ok(s.players[p].mana.every(y=>!y.tapped));
  });
 }
 test('2821 fire may choose zero or spend the entire budget on one '+p,()=>{
  for(const none of [true,false]){
   const s=ready(p),x=add(s,q,'battle',D),y=add(s,q,'battle',N);
   add(s,p,'hand',ids[2]);act(s,'play');pick(s,none?null:x.uid);finish(s);
   assert.equal(has(s,q,'grave',x),!none);assert.ok(has(s,q,'battle',y));
  }
 });
 test('2821 all four distinct parts and spendable dark mana required '+p,()=>{
  const s=ready(p);give(s,p,'grave',[...ids.slice(0,3),ids[0]]);
  assert.ok(!legal(s).some(king));
  give(s,p,'mana',[W]);add(s,p,'grave',ids[3]);assert.ok(!legal(s).some(king));
  add(s,p,'mana',D);assert.ok(legal(s).some(king));
  add(s,q,'battle','dmrp22-042');
  const before=physical(s),original=structuredClone(s.players[p].grave);
  act(s,'play',king);finish(s);
  assert.deepEqual(s.players[p].grave,original);
  assert.equal(s.players[p].battle.length,0);
  assert.deepEqual(s.players[p].mana.filter(y=>y.tapped).map(y=>y.cardId),[D]);
  assert.deepEqual(physical(s),before);
 });
 test('2821 copies remain distinct, paid one, printed 666, separate when moved '+p,()=>{
  let s=ready(p);give(s,p,'grave',ids);
  const extra=add(s,p,'grave',ids[2]),before=physical(s);
  const plays=legal(s).filter(king);
  assert.equal(plays.length,2);assert.notEqual(plays[0].label,plays[1].label);
  if(p===0)assert.equal(graveSummonModel(s).rows[0].name,boss);
  act(s,'play',a=>king(a)&&a.parts.some(x=>x.uid===extra.uid));
  s=restore(s);
  const own=s.players[p],b=own.battle[0],c=e.card(b);
  assert.equal(c.name,boss);assert.equal(c.cost,666);assert.equal(c.power,666666);
  assert.equal(b.under.length,3);assert.ok(!has(s,p,'grave',extra));
  assert.deepEqual(own.mana.filter(x=>x.tapped).map(x=>x.cardId),[D]);
  task(s,q,[{op:'Target',element:true,to:'hand'}]);pick(s,b.uid);finish(s);
  assert.deepEqual(own.hand.map(x=>x.cardId).sort(),ids);
  assert.ok(own.hand.every(x=>!x.g50KingFace&&e.card(x).type==='cell'));
  assert.deepEqual(physical(s),before);
 });
 test('2821 attack on entry, opponent chooses and orders, breaks all '+p,()=>{
  let s=ready(p);assemble(s,p);
  const x=add(s,q,'battle',F,{entered:0,tapped:true}),h=add(s,q,'hand',W),y=s.players[q].mana[0];
  give(s,q,'shields',[N,N,N,N,N]);const before=physical(s);
  act(s,'toAttack');assert.deepEqual(legal(s).filter(a=>a.kind==='attack').map(a=>a.target),['player']);
  act(s,'attack');
  for(const z of [x,h,y,h,y]){
   s=restore(s);assert.equal(s.decision.player,q);pick(s,z.uid);
  }
  const opp=s.players[q];
  assert.deepEqual(opp.deck.slice(-3).map(z=>z.uid),[h.uid,y.uid,x.uid]);
  act(s,'noBlock');assert.equal(opp.shields.length,0);assert.equal(opp.hand.length,5);
  assert.deepEqual(physical(s),before);
 });
 test('2821 leave replacement pays exactly four and keeps the stack '+p,()=>{
  let s=ready(p);const b=assemble(s,p);
  const cards=give(s,p,'grave',[L,W,D,F,N]),before=physical(s);
  task(s,q,[{op:'Target',element:true,to:'hand'}]);pick(s,b.uid);act(s,'replaceGraveBottom1202');
  for(let i=0;i<4;i++){s=restore(s);act(s,'graveBottomStayPick1202');}
  finish(s);assert.ok(has(s,p,'battle',b));assert.equal(s.players[p].grave.length,1);
  assert.deepEqual(s.players[p].deck.slice(-4).map(x=>x.uid).sort(),cards.slice(0,4).map(x=>x.uid).sort());
  assert.deepEqual(physical(s),before);
 });
 for(const n of [3,4,5])test('2821 defeat replacement with '+n+' grave cards '+p,()=>{
  let s=ready(p);assemble(s,p);
  const pay=give(s,p,'grave',[L,W,D,F,N].slice(0,n)).slice(0,4);
  give(s,p,'shields',[]);add(s,q,'battle',N,{entered:0});s.active=q;s.phase='attack';
  const before=physical(s);act(s,'attack',a=>a.target==='player');act(s,'noBlock');
  if(n<4){finish(s);assert.equal(s.winner,q);return;}
  assert.ok(vals(s).includes(null));
  pick(s,s.decision.choices.find(z=>z.value?.kind==='graveLoss2435').value);
  for(const x of pay){s=restore(s);pick(s,x.uid);}
  finish(s);assert.equal(s.winner,null);assert.equal(s.players[p].grave.length,n-4);
  assert.deepEqual(s.players[p].deck.slice(-4).map(z=>z.uid).sort(),pay.map(z=>z.uid).sort());
  assert.deepEqual(physical(s),before);
 });
 test('2821 online assembly, empty opposing zones, attack and save '+p,async()=>{
  const s=ready(p);give(s,p,'grave',ids);give(s,q,'mana',[]);give(s,q,'shields',[N,N]);
  const before=physical(s),link=await online(s,2821);
  await link.move(legal(link.get()).find(king));
  const choice=link.get().decision;
  assert.equal(choice.cost,1);assert.deepEqual(choice.colors,['闇']);
  await link.move(legal(link.get()).filter(a=>a.kind==='selectMana')[choice.pool.findIndex(x=>x.cardId===D)]);
  for(const pred of [a=>a.kind==='confirmMana',a=>a.kind==='toAttack',a=>a.kind==='attack'&&a.target==='player'])await link.move(legal(link.get()).find(pred));
  await link.drain();const end=link.get();
  assert.equal(end.players[q].shields.length,0);
  assert.equal(e.card(end.players[p].battle[0]).name,boss);assert.deepEqual(physical(end),before);
 });
}
