// Read only reports explicitly supplied by the operator. Never publish raw fields.
import {readFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {decodeBattleData,encodeBattleData} from '../dist/battle-insights.js';
import {diagnosticText} from '../dist/duel-diagnostic.js';
import {setCards} from '../dist/engine.js';
import {replayLastAction} from './replay-battle-report.mjs';

export function triage(reports){
 const seen=new Set(),statuses={},diagnostics={},review=[];
 let total=0,duplicates=0,checked=0;
 const count=(map,key)=>map[key]=(map[key]||0)+1;
 for(const report of reports){
  total++;
  let status='invalid',issue=null;
  try{
   if(report?.formatVersion===1){
    if(typeof report.diagnostic==='string'&&Object.hasOwn(diagnosticText,report.diagnostic))issue=report.diagnostic;
    if(report.format==='duema-summary'&&report.counts&&
       ['charge','play','attack','defend','effect','other'].every(k=>Number.isSafeInteger(report.counts[k])&&report.counts[k]>=0)&&
       Object.values(report.counts).reduce((a,b)=>a+b,0)<=60)status='summary-only';
    if(report.format==='duema-battle-report'){
     const last=report.recentActions?.at(-1);
     if(last&&report.beforeLastAction&&report.state){
      // Exclude free-text notes. Keep distinct claimed outcomes and diagnostics.
      const key=createHash('sha256').update(encodeBattleData([report.engineVersion,report.beforeLastAction,last,report.state,issue])).digest('hex');
      if(seen.has(key)){duplicates++;continue;}
      seen.add(key);
     }
     const result=replayLastAction(report);
     status=result.status;
     if(result.checked)checked++;
     issue=result.diagnostic||issue;
     if(status==='matched'&&!result.checked)status='replay-only';
    }
   }
  }catch{status='invalid';}
  count(statuses,status);
  if(issue)count(diagnostics,issue);
  if(status!=='matched'||issue)review.push({index:total,status,issue});
 }
 return {total,duplicates,checked,statuses,diagnostics,review};
}
export function* loadReports(paths){
 for(const path of paths){
  try{
   const stat=statSync(path);
   if(!stat.isFile()||stat.size>16*1024*1024)throw Error();
   yield decodeBattleData(readFileSync(path,'utf8'));
  }catch{yield null;}
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length<3)throw Error('Specify local report files');
 setCards(JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url))).cards);
 console.log(JSON.stringify(triage(loadReports(process.argv.slice(2))),null,2));
}
