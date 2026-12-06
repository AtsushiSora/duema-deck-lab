import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {extractName} from './catalogue-parser.mjs';
const m=JSON.parse(fs.readFileSync('tools/target10000-name-corrections-2718.json'));
const source=execFileSync('git',['show',m.baseline+':tools/catalogue-parser.mjs'],{encoding:'utf8'});
const old=Function(source.slice(source.indexOf('const decode='),source.indexOf('export function extractIndex')).replace('export function extractName','function extractName')+'\nreturn extractName;')();
const sha=b=>createHash('sha256').update(b).digest('hex'),all=new Map();
for(const path of['tools/target10000-physical-artists-research-2709.json','tools/target10000-hidden-print-discovery-2715.json'])for(const r of JSON.parse(fs.readFileSync(path)).rows)all.set(r.id.toLowerCase(),r);
const changed=[],errors=[];let complete=0;
for(const r of all.values()){
 try{
  const raw=fs.readFileSync(r.file),bytes=r.file.endsWith('.gz')?gunzipSync(raw):raw,html=bytes.toString();if(r.htmlSha256)assert.equal(sha(bytes),r.htmlSha256);
  const before=old(html),after=extractName(html);if(before!==after)changed.push({id:r.id,file:r.file,source:r.source,htmlSha256:sha(bytes),oldName:before,newName:after});complete++;
 }catch(e){errors.push({id:r.id,file:r.file,error:e.message});}
}
assert.deepEqual({kind:'changed-parser-reason-bounded-cached-source-rescan',sourceInputs:all.size,complete,changed,errors},m.cachedSourceImpact);
assert.equal(complete,24039);assert.equal(changed.length,1);assert.equal(changed[0].id,m.id);assert.equal(changed[0].newName,m.newName);assert.deepEqual(errors,[]);
console.log(JSON.stringify({cachedOfficialHeadersCompared:complete,changedPrintedNames:changed.length,id:m.id,namesAdded:0}));
