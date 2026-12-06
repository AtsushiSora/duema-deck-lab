import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import{execFileSync}from'node:child_process';import{createHash}from'node:crypto';
import{createCatalogue,nameKey}from'../dist/catalogue.js';import{correctedPrintedName2716,hasVerifiedCardNameAlias}from'../dist/card-name-aliases.js';import{GOD_CREATURE_NAMES2466,correctedGodName2716}from'../dist/god-creature-names2466.js';import{extractName}from'../tools/catalogue-parser.mjs';import{parseDetail}from'../tools/detail-parser.mjs';
import{e,board,add,act,legal,restore,physical,online}from'./duelist-family-fixture.mjs';import{data,details,snapshot,PRESETS}from'./target-fixture.mjs';
const m=JSON.parse(fs.readFileSync('tools/target10000-name-corrections-2717.json')),R=m.corrections.find(r=>r.id==='dmrp19-020'),W=m.corrections.find(r=>r.id==='dmbd14-015'),G='dmx15-002',N='dm01-108',cat=createCatalogue(snapshot,data.cards,details);
const old=p=>execFileSync('git',['show',m.baseline+':'+p],{maxBuffer:64*1024*1024}),sha=b=>createHash('sha256').update(b).digest('hex');
const recorded=p=>execFileSync('git',['show',m.localCommit+':'+p],{maxBuffer:64*1024*1024});
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<100);e.step(s,e.chooseAI(s));}}
function god(s,p){s.active=p;s.phase='main';const x=add(s,p,'hand',G);act(s,'play',a=>a.uid===x.uid&&!a.alternative);assert.equal(s.decision?.task?.op,'g31_CentralName2466');return x;}
function legacyChoice(s){const i=s.decision.choices.findIndex(c=>c.value===R.newName);assert.ok(i>=0);s.decision.choices[i]={...s.decision.choices[i],label:R.oldName,value:R.oldName};return i;}
test('recorded two-name repair preserves every existing definition field, ID and supported type count',()=>{
 const before=JSON.parse(old('dist/cards.json')),after=JSON.parse(recorded('dist/cards.json')),byId=new Map(m.corrections.map(r=>[r.id,r]));assert.deepEqual(after,{...before,cards:before.cards.map(c=>byId.has(c.id)?{...c,name:byId.get(c.id).newName}:c)});
 assert.equal(new Set(after.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(after.cards.length,11787);assert.equal(m.namesAdded,0);assert.equal(after.supportExpansion.phase,2716);
 for(const path of ['dist/card-printings-data.js','dist/card-printings.js','dist/card-images.js','tools/image-reference-prints.json','server/duel-core.mjs','dist/decks.js'])assert.equal(sha(recorded(path)),sha(old(path)),path);
 for(const path of ['dist/details.json','dist/catalogue.json']){const expected=JSON.parse(old(path)),actual=JSON.parse(recorded(path));for(const row of expected.cards){const r=byId.get(row.id);if(r){row.name=r.newName;if(row.id===R.id&&row.faces)row.faces[0].name=r.newName;}}assert.deepEqual(actual,expected);}
});
for(const r of m.corrections)test('exact full official source and historic name-only imports '+r.id,()=>{
 const html=fs.readFileSync(r.detailFile,'utf8');assert.equal(sha(Buffer.from(html)),r.htmlSha256);assert.equal(sha(fs.readFileSync(r.imageFile)),r.imageSha256);assert.equal(r.imageReviewed,true);assert.equal(extractName(html),r.newName);assert.deepEqual(parseDetail(html,{id:r.id,name:r.newName,source:r.source}).faces,r.officialFaces);
 assert.equal(e.card(r.id).name,r.newName);assert.equal(cat.get(r.id).name,r.newName);assert.deepEqual(details.cards.find(x=>x.id===r.id).faces,r.officialFaces);
 assert.equal(nameKey(r.oldName),nameKey(r.newName));assert.equal(hasVerifiedCardNameAlias(r.oldName),true);assert.equal(hasVerifiedCardNameAlias(r.newName),true);
 assert.deepEqual(cat.resolveRows([{name:r.oldName,count:1}]),[{id:r.id,count:1}]);assert.deepEqual(cat.resolveRows([{id:r.id,name:r.oldName,count:1}]),[{id:r.id,count:1}]);
 const save={...structuredClone(PRESETS[0]),name:'old deck'};save.cards=[{id:r.id,name:r.oldName,count:4},...save.cards.filter(c=>c.id!==r.id)];let total=save.cards.reduce((n,c)=>n+c.count,0);for(let i=save.cards.length-1;total>40;i--){const n=Math.min(save.cards[i].count,total-40);save.cards[i].count-=n;total-=n;}save.cards=save.cards.filter(c=>c.count);const bytes=JSON.stringify(save);assert.deepEqual(e.validateDeck(save),[]);cat.resolveRows(save.cards);assert.equal(JSON.stringify(save),bytes);
});
test('only the exact Star legacy label is remapped; unrelated spaces and longer names remain significant',()=>{
 assert.equal(correctedPrintedName2716(R.oldName),R.newName);assert.equal(correctedPrintedName2716(R.oldName+'X'),R.oldName+'X');assert.equal(nameKey(R.oldName+'X'),R.oldName+'X');assert.notEqual(nameKey('A /B'),nameKey('A / B'));
 assert.ok(GOD_CREATURE_NAMES2466.includes(R.newName));assert.ok(!GOD_CREATURE_NAMES2466.includes(R.oldName));assert.ok(GOD_CREATURE_NAMES2466.includes(e.card(W.id).spellFrontName));assert.ok(!GOD_CREATURE_NAMES2466.includes(W.newName));assert.ok(!GOD_CREATURE_NAMES2466.includes(W.oldName));assert.equal(correctedGodName2716(R.oldName),R.newName);
});
for(const p of[0,1]){
 for(const sourceId of['dmex12-s04','dmrp04m-s01'])test('both seats preserve old saved named-ability suppression without matching unrelated creatures '+[p,sourceId],()=>{
  let s=board(p),x=add(s,p,'battle',R.id),other=add(s,p,'battle',N),source=add(s,1-p,'battle',sourceId,{g34ChosenName:R.oldName});const ids=physical(s);assert.ok(e.abilitiesIgnored(s,x));assert.ok(!e.abilitiesIgnored(s,other));s=restore(s);const live=s.players[p].battle.find(y=>y.uid===x.uid),mute=s.players[1-p].battle.find(y=>y.uid===source.uid);assert.equal(mute.g34ChosenName,R.oldName);assert.ok(e.abilitiesIgnored(s,live));mute.g34ChosenName=R.newName;assert.ok(e.abilitiesIgnored(s,live));mute.g34ChosenName=R.oldName+'X';assert.ok(!e.abilitiesIgnored(s,live));assert.deepEqual(physical(s),ids);
 });
 test('saved acquired Star name is interpreted correctly while the original save value remains intact '+p,()=>{
  let s=board(p),x=add(s,p,'battle',G,{g2466ChosenName:R.oldName});assert.deepEqual(e.card(x).additionalNames,[R.newName]);s=restore(s);const live=s.players[p].battle.find(y=>y.uid===x.uid);assert.equal(live.g2466ChosenName,R.oldName);assert.deepEqual(e.card(live).additionalNames,[R.newName]);
 });
 test('a saved pending legacy Star name choice resumes through the native naming action '+p,()=>{
  let s=board(p),x=god(s,p),i=legacyChoice(s),ids=physical(s);s=restore(s);act(s,'extended',a=>a.choice===i);done(s);const live=s.players[p].battle.find(y=>y.uid===x.uid);assert.equal(live.g2466ChosenName,R.newName);assert.deepEqual(e.card(live).additionalNames,[R.newName]);assert.deepEqual(physical(s),ids);
 });
 test('account authority replays the original legacy choice ID into the corrected Star name '+p,async()=>{
  const s=board(p),x=god(s,p),i=legacyChoice(s),ids=physical(s),io=await online(restore(s),2717);await io.move(legal(io.get()).find(a=>a.kind==='extended'&&a.choice===i));await io.drain();const live=io.get().players[p].battle.find(y=>y.uid===x.uid);assert.equal(live.g2466ChosenName,R.newName);assert.deepEqual(e.card(live).additionalNames,[R.newName]);assert.deepEqual(physical(io.get()),ids);
 });
 for(const sourceId of['dmex12-s04','dmrp04m-s01'])test('Linkwood uses the creature-face name while preserving exact historical Emotional declarations '+[p,sourceId],()=>{
  let s=board(p),x=add(s,p,'battle',W.id),mute=add(s,1-p,'battle',sourceId,{g34ChosenName:e.card(W.id).spellFrontName});s=restore(s);x=s.players[p].battle.find(y=>y.uid===x.uid);mute=s.players[1-p].battle.find(y=>y.uid===mute.uid);assert.ok(e.abilitiesIgnored(s,x));for(const name of[W.oldName,W.newName]){mute.g34ChosenName=name;assert.equal(e.abilitiesIgnored(s,x),sourceId==='dmex12-s04');assert.equal(mute.g34ChosenName,name);}mute.g34ChosenName=e.card(W.id).spellFace.name;assert.ok(!e.abilitiesIgnored(s,x));
 });
 test('account authority executes native Emotional name selection against a Twinpact creature '+p,async()=>{
  const s=board(p),x=add(s,1-p,'battle',W.id),source=add(s,p,'hand','dmex12-s04');act(s,'play',a=>a.uid===source.uid&&!a.alternative);assert.equal(s.decision.task.name,'declareName');const i=s.decision.choices.findIndex(c=>c.value===e.card(W.id).spellFrontName);assert.ok(i>=0);assert.ok(!s.decision.choices.some(c=>[W.oldName,W.newName].includes(c.value)));const io=await online(restore(s),2717);await io.move(legal(io.get()).find(a=>a.kind==='extended'&&a.choice===i));await io.drain();const live=io.get().players[1-p].battle.find(y=>y.uid===x.uid);assert.ok(e.abilitiesIgnored(io.get(),live));assert.equal(io.get().players[p].battle.find(y=>y.uid===source.uid).g34ChosenName,e.card(W.id).spellFrontName);
 });
 test('historic pending Emotional combined-name selection still replays through its original action ID '+p,async()=>{
  const s=board(p),x=add(s,1-p,'battle',W.id),source=add(s,p,'hand','dmex12-s04');act(s,'play',a=>a.uid===source.uid&&!a.alternative);const i=s.decision.choices.findIndex(c=>c.value===e.card(W.id).spellFrontName);assert.ok(i>=0);s.decision.choices[i]={...s.decision.choices[i],value:W.oldName,label:W.oldName};const io=await online(restore(s),2717);await io.move(legal(io.get()).find(a=>a.kind==='extended'&&a.choice===i));await io.drain();const live=io.get().players[1-p].battle.find(y=>y.uid===x.uid);assert.ok(e.abilitiesIgnored(io.get(),live));assert.equal(io.get().players[p].battle.find(y=>y.uid===source.uid).g34ChosenName,W.oldName);
 });
 test('all registered Twinpact creature faces honor Emotional naming and preserve their historic combined declarations '+p,()=>{
  const s=board(p),x=add(s,p,'battle',W.id),mute=add(s,1-p,'battle','dmex12-s04');let count=0;for(const c of data.cards.filter(c=>c.type==='creature'&&c.spellFace)){x.cardId=c.id;const front=c.spellFrontName||c.name.slice(0,-c.spellFace.name.length).replace(/[\s/／]+$/,'');for(const name of[front,c.name]){mute.g34ChosenName=name;assert.ok(e.abilitiesIgnored(s,x),c.id+' '+name);assert.equal(mute.g34ChosenName,name);}mute.g34ChosenName=c.spellFace.name;assert.ok(!e.abilitiesIgnored(s,x),c.id+' spell');count++;}assert.ok(count>100);
 });
}
