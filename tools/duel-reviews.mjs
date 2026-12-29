// Offline adjudication. Only a reviewer can assign a verdict. No files are uploaded.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {reviews} from './duel-scorecard.mjs';

export function adjudicate(samples,decisions){
 const cases=new Map(),used=new Set();
 for(const s of samples){
  assert.ok(s.format==='duema-review'&&s.formatVersion===1&&s.source==='human'&&s.verdict==='pending'&&['online','offline'].includes(s.mode),'Expected an ungraded sample');
  assert.ok(!cases.has(s.id),'Repeated sample');
  cases.set(s.id,{id:s.id,mode:s.mode,source:'human',verdict:'pending'});
 }
 for(const {id,verdict,qa,critical} of decisions){
  assert.ok(cases.has(id)&&!used.has(id)&&['correct','incorrect'].includes(verdict),'Missing, duplicate or invalid decision');
  used.add(id);Object.assign(cases.get(id),{verdict,qa,critical});
 }
 const rows=[...cases.values()];
 return {summary:reviews(rows),rows};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [file,...paths]=process.argv.slice(2);
 const decisions=readFileSync(file,'utf8').split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));
 const {summary,rows}=adjudicate(paths.map(path=>JSON.parse(readFileSync(path,'utf8'))),decisions);
 for(const row of rows)console.log(JSON.stringify(row));
 console.error(JSON.stringify(summary));
}
