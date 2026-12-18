import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createCatalogue,nameKey} from '../dist/catalogue.js';
import {correctedPrintedName2716,hasVerifiedCardNameAlias} from '../dist/card-name-aliases.js';
import {GOD_CREATURE_NAMES2466} from '../dist/god-creature-names2466.js';
import {extractName} from '../tools/catalogue-parser.mjs';
import {parseDetail} from '../tools/detail-parser.mjs';
import {standardCardSpec} from '../tools/standard-card-spec.mjs';
import {e,board,add,act,legal,restore,physical,online} from './duelist-family-fixture.mjs';
import {data,details,snapshot} from './target-fixture.mjs';
const m=JSON.parse(fs.readFileSync('tools/target10000-name-corrections-2718.json')),cat=createCatalogue(snapshot,data.cards,details),G='dmx15-002',N='dm01-108';
const old=p=>execFileSync('git',['show',m.baseline+':'+p],{maxBuffer:64*1024*1024}),sha=b=>createHash('sha256').update(b).digest('hex');
const recorded=p=>execFileSync('git',['show',m.localCommit+':'+p],{maxBuffer:64*1024*1024});
function done(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<100);e.step(s,e.chooseAI(s));}}
test('only the verified printed name changes and all IDs, abilities, printing data and save-related files remain intact',()=>{
 const after=JSON.parse(recorded('dist/cards.json'));
 assert.equal(e.card(m.id).name,m.newName);
 const before=JSON.parse(old('dist/cards.json'));assert.deepEqual(after,{...before,cards:before.cards.map(c=>c.id===m.id?{...c,name:m.newName}:c)});assert.equal(after.cards.length,11787);assert.equal(new Set(after.cards.map(c=>nameKey(c.name))).size,11787);assert.equal(after.supportExpansion.phase,2716);assert.equal(m.namesAdded,0);
 for(const path of['dist/details.json','dist/catalogue.json']){const expected=JSON.parse(old(path));const r=expected.cards.find(c=>c.id===m.id);r.name=m.newName;if(r.faces)r.faces[0].name=m.newName;assert.deepEqual(JSON.parse(recorded(path)),expected);}
 for(const path of['dist/card-printings-data.js','dist/card-printings.js','dist/card-images.js','tools/image-reference-prints.json','dist/decks.js','server/duel-core.mjs'])assert.equal(sha(recorded(path)),sha(old(path)),path);
});
test('complete official header, image, face and compiler retain the existing five-ability implementation',()=>{
 const html=fs.readFileSync(m.detailFile,'utf8');assert.equal(sha(Buffer.from(html)),m.htmlSha256);assert.equal(sha(fs.readFileSync(m.imageFile)),m.imageSha256);assert.equal(m.fullOfficialImageReviewed,true);assert.equal(extractName(html),m.newName);assert.deepEqual(parseDetail(html,{id:m.id,name:m.newName,source:m.source}).faces,m.officialFaces);assert.deepEqual(details.cards.find(r=>r.id===m.id).faces,m.officialFaces);
 const original=JSON.parse(fs.readFileSync('tools/support-phase-275.json')).cards.find(c=>c.id===m.id);assert.deepEqual(standardCardSpec(details.cards.find(c=>c.id===m.id),{phase:275}),original.spec);
 assert.equal(m.cachedSourceImpact.complete,24039);assert.deepEqual(m.cachedSourceImpact.changed.map(r=>r.id),[m.id]);assert.deepEqual(m.cachedSourceImpact.errors,[]);
});
test('literal ASCII Star brackets survive HTML cleanup while real markup and ruby text are excluded',()=>{
 for(const title of['BAKUOOON <5000GT.Star>','BAKUOOON &lt;5000GT.Star&gt;','<ruby>BAKUOOON<rt>バクオーン</rt></ruby> &lt;5000GT.Star&gt;','<strong>BAKUOOON</strong> <5000GT.Star>'])assert.equal(extractName('<h3 class="card-name">'+title+'<span class="packname">(DMRP19)</span></h3>'),m.newName);
 assert.equal(extractName('<h3 class="card-name"><strong>本物のカード名</strong></h3>'),'本物のカード名');assert.equal(extractName('<h3 class="card-name">Code:1500 <アダム.Star></h3>'),'Code:1500 <アダム.Star>');
});
test('legacy imports resolve to the original ID and only the exact historical declaration is corrected',()=>{
 for(const name of[m.oldName,m.newName]){assert.equal(cat.byName.get(nameKey(name)).id,m.id);assert.equal(hasVerifiedCardNameAlias(name),true);assert.deepEqual(cat.resolveRows([{name,count:4}]),[{id:m.id,count:4}]);const saved={name:'legacy',cards:[{id:m.id,name,count:4}]},raw=JSON.stringify(saved);cat.resolveRows(saved.cards);assert.equal(JSON.stringify(saved),raw);}
 assert.equal(correctedPrintedName2716(m.oldName),m.newName);assert.equal(correctedPrintedName2716(m.oldName+'X'),m.oldName+'X');assert.ok(!GOD_CREATURE_NAMES2466.includes(m.oldName));assert.ok(GOD_CREATURE_NAMES2466.includes(m.newName));
 const previous=JSON.parse(old('dist/god-creature-names2466.js').toString().match(/export const GOD_CREATURE_NAMES2466=(\[[^\n]*\]);/)[1]);// Later verified cards may extend the name catalogue; every historical name must still resolve.
 for(const name of previous)assert.ok(GOD_CREATURE_NAMES2466.includes(correctedPrintedName2716(name===m.oldName?m.newName:name)),name);
});
for(const p of[0,1]){
 for(const sourceId of['dmex12-s04','dmrp04m-s01'])test('old saved declarations still suppress exactly the same Star creature '+[p,sourceId],()=>{
  let s=board(p),x=add(s,p,'battle',m.id),other=add(s,p,'battle',N),source=add(s,1-p,'battle',sourceId,{g34ChosenName:m.oldName});const ids=physical(s);s=restore(s);x=s.players[p].battle.find(y=>y.uid===x.uid);source=s.players[1-p].battle.find(y=>y.uid===source.uid);assert.ok(e.abilitiesIgnored(s,x));assert.ok(!e.abilitiesIgnored(s,s.players[p].battle.find(y=>y.uid===other.uid)));assert.equal(source.g34ChosenName,m.oldName);source.g34ChosenName=m.newName;assert.ok(e.abilitiesIgnored(s,x));source.g34ChosenName=m.oldName+'X';assert.ok(!e.abilitiesIgnored(s,x));assert.deepEqual(physical(s),ids);
 });
 test('the old acquired God name survives encrypted restoration without rewriting the saved value '+p,()=>{
  let s=board(p),x=add(s,p,'battle',G,{g2466ChosenName:m.oldName});s=restore(s);x=s.players[p].battle.find(y=>y.uid===x.uid);assert.equal(x.g2466ChosenName,m.oldName);assert.deepEqual(e.card(x).additionalNames,[m.newName]);add(s,1-p,'battle','dmex12-s04',{g34ChosenName:m.oldName});assert.ok(e.abilitiesIgnored(s,x));
 });
 test('native naming offers the full Star name and old pending God choices replay through account authority '+p,async()=>{
  const s=board(p),x=add(s,p,'hand',G);act(s,'play',a=>a.uid===x.uid&&!a.alternative);assert.equal(s.decision.task.op,'g31_CentralName2466');assert.ok(!s.decision.choices.some(c=>c.value===m.oldName));const i=s.decision.choices.findIndex(c=>c.value===m.newName);assert.ok(i>=0);s.decision.choices[i]={...s.decision.choices[i],label:m.oldName,value:m.oldName};const ids=physical(s),io=await online(restore(s),2718);await io.move(legal(io.get()).find(a=>a.kind==='extended'&&a.choice===i));await io.drain();const live=io.get().players[p].battle.find(y=>y.uid===x.uid);assert.equal(live.g2466ChosenName,m.newName);assert.deepEqual(e.card(live).additionalNames,[m.newName]);assert.deepEqual(physical(io.get()),ids);
 });
 test('native Emotional offers the full name and a legacy pending declaration retains its original action ID '+p,async()=>{
  const s=board(p),x=add(s,1-p,'battle',m.id),source=add(s,p,'hand','dmex12-s04');act(s,'play',a=>a.uid===source.uid&&!a.alternative);assert.equal(s.decision.task.name,'declareName');assert.ok(!s.decision.choices.some(c=>c.value===m.oldName));const i=s.decision.choices.findIndex(c=>c.value===m.newName);assert.ok(i>=0);s.decision.choices[i]={...s.decision.choices[i],label:m.oldName,value:m.oldName};const io=await online(restore(s),2718);await io.move(legal(io.get()).find(a=>a.kind==='extended'&&a.choice===i));await io.drain();assert.equal(io.get().players[p].battle.find(y=>y.uid===source.uid).g34ChosenName,m.oldName);assert.ok(e.abilitiesIgnored(io.get(),io.get().players[1-p].battle.find(y=>y.uid===x.uid)));
 });
}
