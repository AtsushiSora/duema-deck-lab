// Summarize a baseline plus targeted rechecks without certifying older games
// as having run with today's evaluator. No writes to the original journals.
import {field,fixtures} from './duel-field-sweep.mjs';
import {league} from './duel-round-robin.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

export function history(decks,runs){
 const seen=new Map(),totals=[],rows=[];
 for(const {hash,games} of runs){
  const previous=new Set(seen.keys());
  let rechecked=0;
  for(const row of games){
   const key=row.seed*2+row.first,old=seen.get(key);
   if(previous.has(key)&&old&&!row.error&&!old.error){
    for(const name of ['moves','outcome','winner','turn','resumed'])
     assert.equal(row[name],old[name],'Replay changed '+name+' for '+row.seed+'/'+row.first);
    rechecked++;
   }
   seen.set(key,row);rows.push(row);
  }
  totals.push({hash,games:games.length,rechecked});
 }
 const {summary,latest}=league(decks,rows);
 return {summary:{scope:'historical latest per pairing',runs:totals,...summary},latest};
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 const decks=field(),dirs=process.argv.slice(2);
 const next=dirs.at(-1)?.startsWith('--remaining=')?dirs.pop().slice(12):null;
 assert.ok(dirs.length);
 const runs=dirs.map(dir=>{
  const {hash,decks:plan}=JSON.parse(readFileSync(resolve(dir,'plan.json'),'utf8'));
  assert.deepEqual(plan,decks.map(d=>[d.id,d.cards]));
  return {hash,games:readFileSync(resolve(dir,'matches.jsonl'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line))};
 });
 const {summary,latest}=history(decks,runs);
 if(next){
  const remaining=[];
  for(const {seed,first,left,right,round} of fixtures(decks,decks.length-1)){
   if(!latest.has(seed*2+first))remaining.push({seed,first,deck:left.id,rival:right.id,round});
  }
  writeFileSync(next,JSON.stringify(remaining),{flag:'wx'});
 }
 console.log(JSON.stringify(summary,null,2));
 if(summary.issues)process.exitCode=1;
}
