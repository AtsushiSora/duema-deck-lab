import fs from 'node:fs';
import cp from 'node:child_process';
import assert from 'node:assert/strict';
import {nameKey} from '../dist/catalogue.js';
import {APP_VERSION} from '../dist/app-updates.js';
import {ENGINE_VERSION,AI_VERSION} from '../dist/engine.js';
const plan=JSON.parse(fs.readFileSync('tools/release-beginner-72259.json'));
const html=fs.readFileSync('dist/index.html','utf8'),imports=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
const rx=/(?:from\s*|import\s*\(|new URL\s*\()['"](\.\/[^'"]+\.js(?:\?[^'"]*)?)['"]/g;
let browserEdges=0,workerEdges=0;
const affected=new Set(plan.cacheAffectedModules);
for(const n of fs.readdirSync('dist').filter(n=>n.endsWith('.js'))){
 for(const m of fs.readFileSync('dist/'+n,'utf8').matchAll(rx)){
  if(!affected.has(m[1].slice(2).split('?')[0]))continue;
  assert.equal(new URL(imports[m[1]]||m[1],'https://example.test/').searchParams.get('v'),APP_VERSION,n+' browser '+m[1]);browserEdges++;
 }
}
const roots=['worker.js','strongest-cpu-worker.js','tournament-worker.js','ai-decision-worker.js'],seen=new Set(),todo=[...roots];
while(todo.length){const n=todo.pop();if(seen.has(n))continue;seen.add(n);
 for(const m of fs.readFileSync('dist/'+n,'utf8').matchAll(rx)){const target=m[1].slice(2).split('?')[0];todo.push(target);if(!affected.has(target))continue;assert.equal(new URL(m[1],'https://example.test/').searchParams.get('v'),APP_VERSION,n+' worker '+m[1]);workerEdges++;}
}
const strip=s=>s.replace(/\?v=[\w.\-]+/g,'');
for(const n of plan.workerSourceCacheEdits){const previous=cp.execFileSync('git',['show',plan.sourceBeforeRelease+':dist/'+n],{encoding:'utf8',maxBuffer:32*1024*1024});assert.equal(strip(fs.readFileSync('dist/'+n,'utf8')),strip(previous),'query-only change '+n);}
const release=JSON.parse(fs.readFileSync('dist/release.json'));
assert.equal(release.version,APP_VERSION);assert.equal(release.engineVersion,ENGINE_VERSION);assert.equal(release.aiVersion,AI_VERSION);assert.equal(JSON.parse(fs.readFileSync('package.json')).version,APP_VERSION);assert.equal(JSON.parse(fs.readFileSync('package-lock.json')).packages[''].version,APP_VERSION);
assert.match(html,new RegExp('app\\.js\\?v='+APP_VERSION.replaceAll('.','\\.')));
const cards=JSON.parse(fs.readFileSync('dist/cards.json')).cards;assert.equal(new Set(cards.map(c=>nameKey(c.name))).size,11926);
assert.equal(cp.execFileSync('git',['diff',plan.baselinePublicCommit,'--','dist/cards.json','dist/catalogue.json','dist/details.json'],{encoding:'utf8',maxBuffer:32*1024*1024}),'');
console.log(JSON.stringify({status:'passed',version:APP_VERSION,engineVersion:ENGINE_VERSION,aiVersion:AI_VERSION,normalizedUnique:11926,browserEdges,workerEdges,workerGraphModules:seen.size,queryOnlySourceEdits:plan.workerSourceCacheEdits.length,cardDataUnchanged:true}));
