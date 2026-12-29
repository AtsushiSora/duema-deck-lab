// Offline adjudication. Only a reviewer can assign a verdict. No files are uploaded.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {reviews} from './duel-scorecard.mjs';

// Only aggregate known labels. The imported files may contain user notes or
// personal information, which must never become report keys or output fields.
const kinds=new Set(['charge','play','confirmMana','attack','block','noBlock','useTrigger',
 'skipTrigger','orderTrigger','orderEffect','extended','effect','endTurn','toAttack','skipCharge']);
function breakdown(rows,label){
 const groups=new Map();
 for(const row of rows){
  const key=label(row);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(row);
 }
 return Object.fromEntries([...groups].map(([key,group])=>{
  const {correct,incorrect,critical,pending,reviewed,accuracy}=reviews(group);
  return [key,{correct,incorrect,critical,pending,reviewed,accuracy}];
 }));
}

export function adjudicate(samples,decisions){
 const cases=new Map(),used=new Set();
 for(const s of samples){
  assert.ok(s.format==='duema-review'&&s.formatVersion===1&&s.source==='human'&&s.verdict==='pending'&&['online','offline'].includes(s.mode),'Expected an ungraded sample');
  assert.ok(!cases.has(s.id),'Repeated sample');
  const version=typeof s.version==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(s.version)?s.version:null;
  cases.set(s.id,{id:s.id,mode:s.mode,source:'human',verdict:'pending',version,
   action:kinds.has(s.action)?s.action:'other'});
 }
 for(const {id,verdict,qa,critical} of decisions){
  assert.ok(cases.has(id)&&!used.has(id)&&['correct','incorrect'].includes(verdict),'Missing, duplicate or invalid decision');
  used.add(id);Object.assign(cases.get(id),{verdict,qa,critical});
 }
 const rows=[...cases.values()];
 const summary=reviews(rows);
 summary.byMode=breakdown(rows,r=>r.mode);
 summary.byAction=breakdown(rows,r=>r.action);
 summary.byVersion=breakdown(rows,r=>r.version??'unknown');
 return {summary,rows};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [file,...paths]=process.argv.slice(2);
 const decisions=!file||file==='-'?[]:readFileSync(file,'utf8').split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));
 const {summary,rows}=adjudicate(paths.map(path=>JSON.parse(readFileSync(path,'utf8'))),decisions);
 for(const row of rows)console.log(JSON.stringify(row));
 console.error(JSON.stringify(summary));
}
