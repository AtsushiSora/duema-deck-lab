import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {nameKey} from '../dist/catalogue.js';
const read=p=>fs.readFileSync(p),json=p=>JSON.parse(read(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const a=json('tools/target10000-candidate-ruling-followup-2717.json'),data=json('dist/cards.json'),names=new Set(data.cards.map(c=>nameKey(c.name)));
assert.equal(names.size,11787);assert.equal(data.cards.length,11787);assert.equal(data.supportExpansion.phase,2716);assert.equal(a.namesAdded,0);
let queries=0,returned=0;
for(const group of a.groups){
 assert.equal(sha(read(group.queryResultsFile)),group.queryResultsSha256);
 assert.deepEqual(json(group.queryResultsFile),group.queries.map(({rawResponsesHaveContentField,...r})=>r));
 assert.ok(!data.cards.some(c=>c.id===group.card));
 for(const r of group.queries){
  const url=new URL(r.source);assert.equal(url.origin,'https://dm.takaratomy.co.jp');assert.equal(url.pathname,'/wp-json/wp/v2/qa_old');assert.equal(url.searchParams.get('search'),r.term);
  assert.equal(sha(read(r.file)),r.sha256);const raw=json(r.file);assert.equal(raw.length,r.total);assert.ok(r.pages<=1);assert.equal(r.results.length,r.total);
  for(const [i,x] of raw.entries()){assert.equal(x.id,r.results[i].id);assert.equal(x.link,r.results[i].link);assert.deepEqual(x.title,r.results[i].title);assert.ok(x.link.startsWith('https://dm.takaratomy.co.jp/rule/qa_old/'));assert.ok(!x.content);}
  returned+=r.total;queries++;
 }
}
assert.equal(queries,8);assert.equal(returned,6);
// Source-only follow-up: the checked naming repair and all application bytes stay unchanged.
const paths=execFileSync('git',['ls-tree','-r','--name-only',a.baseline,'dist','server'],{encoding:'utf8'}).trim().split('\n');
for(const p of paths)assert.equal(sha(read(p)),sha(execFileSync('git',['show',a.baseline+':'+p],{maxBuffer:64*1024*1024})),p);
const progress=json('tools/card-support-progress.json');assert.equal(progress.fullSuiteStatus,'中断・合否未確認');assert.equal(progress.resume.current96Request.completedNames,34);assert.equal(progress.resume.current96Request.remainingNames,62);
console.log(JSON.stringify({queries,returnedTitles:returned,relevantCardRulingsFound:0,applicationPathsUnchanged:paths.length,supportedNames:names.size,namesAdded:0}));
