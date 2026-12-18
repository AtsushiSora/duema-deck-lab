import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {createCatalogue,nameKey} from '../dist/catalogue.js';
import {correctedPrintedName2716,hasVerifiedCardNameAlias} from '../dist/card-name-aliases.js';
import {GOD_CREATURE_NAMES2466,LEGACY_GOD_NAMES2716,correctedGodName2716} from '../dist/god-creature-names2466.js';
import {extractName} from '../tools/catalogue-parser.mjs';
import {parseDetail} from '../tools/detail-parser.mjs';
import {e,board,add,act,legal,restore,online} from './duelist-family-fixture.mjs';
import {data,snapshot,details} from './target-fixture.mjs';
const m=JSON.parse(fs.readFileSync('tools/target10000-name-corrections-2716.json'));
const old=p=>execFileSync('git',['show',m.baseline+':'+p],{maxBuffer:64*1024*1024});
const recorded=p=>execFileSync('git',['show',m.localCommit+':'+p],{maxBuffer:64*1024*1024});
const sha=b=>createHash('sha256').update(b).digest('hex');
const corrected=new Map(m.corrections.map(r=>[r.id,r]));
const cat=createCatalogue(snapshot,data.cards,details),D='dmx15-002';
const finish=s=>{for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<60);e.step(s,e.chooseAI(s));}};
function playGod(s,p){s.active=p;s.phase='main';const x=add(s,p,'hand',D);act(s,'play',a=>a.uid===x.uid&&!a.alternative);assert.equal(s.decision?.task?.op,'g31_CentralName2466');return x;}
function oldPendingName(s,r){const i=s.decision.choices.findIndex(c=>c.value===r.newName);assert.ok(i>=0);s.decision.choices[i]={...s.decision.choices[i],label:r.oldName,value:r.oldName};return i;}

test('phase2716 recorded correction commit retains every original ID and all other definition fields',()=>{
  const before=JSON.parse(old('dist/cards.json'));
  const after=JSON.parse(recorded('dist/cards.json'));
  assert.equal(after.cards.length,11786);assert.equal(new Set(after.cards.map(c=>nameKey(c.name))).size,11786);
  assert.deepEqual(after,{...before,cards:before.cards.map(c=>corrected.has(c.id)?{...c,name:corrected.get(c.id).newName}:c)});
  for(const path of ['dist/details.json','dist/catalogue.json']){
    const original=JSON.parse(old(path)),actual=JSON.parse(recorded(path));
    const expected=structuredClone(original);
    for(const row of expected.cards){const r=corrected.get(row.id);if(r){row.name=r.newName;if(row.faces)row.faces[0].name=r.newName;}}
    assert.deepEqual(actual,expected);
  }
  for(const path of ['dist/decks.js','dist/card-printings.js','dist/card-printings-data.js','server/duel-core.mjs'])assert.equal(sha(recorded(path)),sha(old(path)),path);
  assert.equal(m.namesAdded,0);
});

test('phase2716 recorded naming repair is preserved by later naming-choice updates',()=>{
  const prior=JSON.parse(old('dist/god-creature-names2466.js').toString().split('export const GOD_CREATURE_NAMES2466=')[1].replace(/;\s*$/,''));
  const historical=JSON.parse(recorded('dist/god-creature-names2466.js').toString().match(/export const GOD_CREATURE_NAMES2466=(\[[^\n]*\]);/)[1]);
  const normalized=[...new Set(prior.map(n=>m.corrections.find(r=>r.oldName===n)?.newName??n))];
  const removed=normalized.filter(n=>!historical.includes(n));
  assert.equal(removed.length,126);
  for(const name of removed)assert.ok(Object.hasOwn(LEGACY_GOD_NAMES2716,name),name);
  const added=historical.filter(n=>!normalized.includes(n));
  assert.equal(added.length,7);
  const recordedCards=JSON.parse(recorded('dist/cards.json')).cards;
  for(const name of added){
    const original=recordedCards.find(c=>c.type==='creature'&&c.name===name);
    assert.ok(original,name);
    assert.equal(e.card(original.id).name,correctedPrintedName2716(name));
  }
  for(const [combined,front] of Object.entries(LEGACY_GOD_NAMES2716)){
    const c=data.cards.find(c=>c.name===combined);assert.ok(c?.spellFace,combined);
    assert.equal(front,c.name.slice(0,-c.spellFace.name.length).replace(/[\s/／]+$/,''));
    const f=details.cards.find(r=>r.id===c.id)?.faces.find(f=>f.typeText.includes('クリーチャー'));
    assert.ok(f);assert.equal(nameKey(f.name),nameKey(front));
    assert.ok(!GOD_CREATURE_NAMES2466.includes(combined));assert.ok(GOD_CREATURE_NAMES2466.includes(front));
    assert.equal(correctedGodName2716(combined),front);
  }
  assert.equal(Object.keys(LEGACY_GOD_NAMES2716).length,127);
  const currentNames=new Set(GOD_CREATURE_NAMES2466);for(const name of historical)assert.ok(currentNames.has(correctedPrintedName2716(name)),name);
  for(const name of ['constructor','toString','__proto__'])assert.equal(correctedGodName2716(name),name);
});

for(const r of m.corrections){
  test('exact official face, metadata and historical imports '+r.id,()=>{
    const raw=fs.readFileSync(r.detailFile),html=(r.detailFile.endsWith('.gz')?gunzipSync(raw):raw).toString();
    assert.equal(sha(Buffer.from(html)),r.htmlSha256);assert.equal(sha(fs.readFileSync(r.imageFile)),r.imageSha256);
    assert.equal(extractName(html),r.newName);assert.equal(r.imageReviewed,true);
    assert.deepEqual(parseDetail(html,{id:r.id,name:r.newName,source:r.source}).faces,r.officialFaces);
    assert.equal(e.card(r.id).name,r.newName);assert.equal(cat.get(r.id).name,r.newName);
    assert.equal(cat.get(r.id).faces[0].name,r.newName);
    assert.equal(nameKey(r.oldName),nameKey(r.newName));
    assert.equal(hasVerifiedCardNameAlias(r.oldName),true);assert.equal(hasVerifiedCardNameAlias(r.newName),true);
    assert.equal(correctedPrintedName2716(r.oldName),r.newName);
    assert.equal(cat.byName.get(nameKey(r.oldName)).id,r.id);
    assert.deepEqual(cat.resolveRows([{id:r.id,name:r.oldName,count:1}]),[{id:r.id,count:1}]);
    assert.deepEqual(cat.resolveRows([{name:r.oldName,count:1}]),[{id:r.id,count:1}]);
    assert.ok(GOD_CREATURE_NAMES2466.includes(r.newName));
    assert.equal(correctedPrintedName2716(r.oldName+'X'),r.oldName+'X');
  });
  for(const p of [0,1]){
    for(const sourceId of ['dmex12-s04','dmrp04m-s01'])test('restored old declaration still ignores only the intended creature '+[r.id,p,sourceId],()=>{
      let s=board(p);const x=add(s,p,'battle',r.id),other=add(s,p,'battle','dm01-108');
      const source=add(s,1-p,'battle',sourceId,{g34ChosenName:r.oldName});
      assert.equal(e.abilitiesIgnored(s,x),true);assert.equal(e.abilitiesIgnored(s,other),false);
      s=restore(s);const live=s.players[p].battle.find(y=>y.uid===x.uid);
      assert.equal(e.abilitiesIgnored(s,live),true);
      assert.equal(s.players[1-p].battle.find(y=>y.uid===source.uid).g34ChosenName,r.oldName);
      s.players[1-p].battle.find(y=>y.uid===source.uid).g34ChosenName=r.oldName+'X';
      assert.equal(e.abilitiesIgnored(s,live),false);
    });
    test('restored acquired name is interpreted without rewriting the saved object '+[r.id,p],()=>{
      let s=board(p);const x=add(s,p,'battle',D,{g2466ChosenName:r.oldName});
      assert.deepEqual(e.card(x).additionalNames,[r.newName]);assert.equal(x.g2466ChosenName,r.oldName);
      s=restore(s);const live=s.players[p].battle.find(y=>y.uid===x.uid);
      assert.deepEqual(e.card(live).additionalNames,[r.newName]);assert.equal(live.g2466ChosenName,r.oldName);
      add(s,1-p,'battle','dmex12-s04',{g34ChosenName:r.oldName});assert.equal(e.abilitiesIgnored(s,live),true);
    });
    test('pending old name choice resumes through its original choice value '+[r.id,p],()=>{
      let s=board(p);const x=playGod(s,p),i=oldPendingName(s,r);s=restore(s);
      act(s,'extended',a=>a.choice===i);finish(s);
      const live=s.players[p].battle.find(y=>y.uid===x.uid);
      assert.equal(live.g2466ChosenName,r.newName);assert.deepEqual(e.card(live).additionalNames,[r.newName]);
    });
  }
}

for(const p of [0,1])for(const id of ['dmrp19-087','dmsd03-001'])test('authority accepts a saved legacy name choice on either account '+[id,p],async()=>{
  const r=corrected.get(id),s=board(p),x=playGod(s,p),i=oldPendingName(s,r),service=await online(s,2716);
  await service.move(legal(service.get()).find(a=>a.kind==='extended'&&a.choice===i));await service.drain();
  const live=service.get().players[p].battle.find(y=>y.uid===x.uid);
  assert.equal(live.g2466ChosenName,r.newName);assert.deepEqual(e.card(live).additionalNames,[r.newName]);
});

for(const p of [0,1])for(const id of ['dmrp07-009','dmbd17-009','dmrp10-009'])test('legacy combined Twinpact choice resumes as its creature face and never gains spell name '+[p,id],async()=>{
  const c=data.cards.find(c=>c.id===id),name=LEGACY_GOD_NAMES2716[c.name];assert.ok(name);
  let s=board(p);const x=playGod(s,p),i=oldPendingName(s,{newName:name,oldName:c.name});s=restore(s);
  const service=await online(s,2716);
  await service.move(legal(service.get()).find(a=>a.kind==='extended'&&a.choice===i));await service.drain();
  const live=service.get().players[p].battle.find(y=>y.uid===x.uid);
  assert.deepEqual(e.card(live).additionalNames,[name]);assert.equal(live.g2466ChosenName,name);
  const legacy=add(service.get(),p,'battle',D,{g2466ChosenName:c.name});
  assert.deepEqual(e.card(legacy).additionalNames,[name]);assert.equal(legacy.g2466ChosenName,c.name);
  assert.ok(!e.card(legacy).additionalNames.includes(c.spellFace.name));
});
