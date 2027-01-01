// Offline only. Do not use simulation results or successful replays as human reviews.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const ratio=(n,total)=>total? n/total:null;
const key=m=>JSON.stringify([m.deck,m.rival,m.first,m.seed,m.profile??'normal']);
const count=x=>Number.isSafeInteger(x)&&x>=0;
const seat=m=>[0,1].includes(m.first)&&count(m.seed)&&m.deck&&m.rival&&m.deck!==m.rival;
import {reviews} from '../dist/duel-accuracy.js';
export {reviews};

export function scorecard(plan,records,human=[]){
 const expected=new Set(),seen=new Set(),decks=new Set(),played=[new Set(),new Set()],versions={};
 let ended=0,resumed=0,failedResume=0,checked=0,unknown=0,differences=0,moves=0,alerts=0,monitored=0;
 for(const m of plan){
  assert.ok(seat(m)&&!expected.has(key(m)),'Invalid schedule');
  expected.add(key(m));decks.add(m.deck);decks.add(m.rival);
 }
 assert.ok(expected.size);
 for(const m of records){
  if(Array.isArray(m)||!Object.hasOwn(m,'deck'))continue; // Per-shard summaries, not matches
  const id=key(m);
  assert.ok(expected.has(id)&&!seen.has(id),'Unexpected or duplicate game');
  seen.add(id);
  const version=m.ai??'unspecified';
  versions[version]=(versions[version]||0)+1;
  if(m.error){
   if(m.resumed||/resume/i.test(m.error))failedResume++;
   continue;
  }
  assert.ok(['win','draw','mutual-loss'].includes(m.outcome)&&count(m.moves)&&m.moves>0&&count(m.covered)&&count(m.missing)&&m.covered+m.missing<=m.moves);
  ended++;played[m.first].add(m.deck);played[1-m.first].add(m.rival);
  if(m.resumed)resumed++;
  if(Array.isArray(m.alerts)){monitored++;if(m.alerts.length)alerts++;}
  moves+=m.moves;checked+=m.covered;unknown+=m.missing;differences+=m.moves-m.covered-m.missing;
 }
 const both=[...decks].filter(d=>played.every(p=>p.has(d))).length;
 const automated={planned:expected.size,ended,failed:seen.size-ended,notRun:expected.size-seen.size,
  decks:decks.size,bothStarts:both,completion:ratio(ended,expected.size),resumed,failedResume,
  resumeCompletion:ratio(resumed,seen.size),monitored,alerts,moves,checked,unknown,differences,coverage:ratio(checked,moves),versions};
 // Gate covers only the supplied schedule. Never certify human play here.
 automated.passed=seen.size===expected.size&&both===decks.size&&monitored===ended&&
  !alerts&&!differences&&!automated.failed&&automated.completion>=.999&&automated.resumeCompletion>=.99&&automated.coverage>=.99;
 return {automated,human:reviews(human)};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const lines=file=>readFileSync(file,'utf8').split(/\r?\n/).filter(s=>s.trim()).map(s=>JSON.parse(s));
 const [plan,...logs]=process.argv.slice(2);
 const result=scorecard(lines(plan),logs.flatMap(lines),process.env.DUEL_REVIEW?lines(process.env.DUEL_REVIEW):[]);
 console.log(JSON.stringify(result,null,2));
 if(!result.automated.passed||result.human.critical||result.human.status.endsWith('要改善'))process.exitCode=1;
}
