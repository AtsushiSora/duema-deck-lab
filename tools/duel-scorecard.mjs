// Offline only. Do not use simulation results or successful replays as human reviews.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const ratio=(n,total)=>total? n/total:null;
const key=m=>JSON.stringify([m.deck,m.rival,m.first,m.seed,m.profile??'normal']);
const count=x=>Number.isSafeInteger(x)&&x>=0;
const seat=m=>[0,1].includes(m.first)&&count(m.seed)&&m.deck&&m.rival&&m.deck!==m.rival;
export function reviews(rows){
 const cases=new Set(),modes={online:0,offline:0},failed={online:0,offline:0};
 let correct=0,incorrect=0,critical=0;
 for(const r of rows){
  assert.ok(r.source==='human'&&/^[a-z0-9-]{1,48}$/i.test(r.id)&&typeof r.id==='string'&&!cases.has(r.id),'Invalid or duplicate review');
  cases.add(r.id);
  if(r.mode!==undefined)assert.ok(Object.hasOwn(modes,r.mode)&&typeof r.mode==='string');
  if(r.verdict==='pending')continue;
  assert.ok(/^https:\/\/dm\.takaratomy\.co\.jp\/rule\/qa\/\d+\/$/.test(r.qa)&&typeof r.critical==='boolean','Review needs a ruling and severity');
  assert.ok(['correct','incorrect'].includes(r.verdict));
  if(r.mode)modes[r.mode]++;
  if(r.verdict==='correct'){assert.ok(!r.critical);correct++;}
  else{incorrect++;if(r.mode)failed[r.mode]++;if(r.critical)critical++;}
 }
 const reviewed=correct+incorrect,pending=cases.size-reviewed;
 const target=1000;
 // A larger group must not mask inaccuracies in the other mode.
 const belowTarget=Object.keys(modes).filter(mode=>failed[mode]*20>modes[mode]);
 return {reviewed,correct,incorrect,pending,critical,accuracy:ratio(correct,reviewed),target,remaining:Math.max(0,target-reviewed),modes,belowTarget,
  status:!reviewed?'未測定':pending?'照合中':critical||correct/reviewed<.95?'要改善':reviewed<target?'標本不足':!modes.online||!modes.offline||modes.online+modes.offline!==reviewed?'対戦形式の偏りあり':
   belowTarget.length?'対戦形式別に要改善':'照合した標本で95%以上'};
}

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
