// Local rule/regression panel. The unit is a named top-level test, not a card or a match.
import { run } from 'node:test';
import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';
import { chdir } from 'node:process';

chdir(fileURLToPath(new URL('../',import.meta.url)));
const panels = {
  rules: ['engine','game-outcomes','mana-payment','printed-mana','turn-count'],
  cards: ['environment-effects','champion-effects','night-rush-colors','twin-g-strike','mana-drive-boundaries','shield-choice-guidance','trigger-exhaustion'],
  interactions: ['duel-crosscheck','duel-quality','duel-priority','ex-life-decisions','registered-interaction-review','grave-interactions','kenji-interactions','travel-interactions','champion-policy-integration','twinpact-judge'],
  cpu: ['cpu-routes','duel-late-choices','league-decisions','ai-creature-attack','ai-defense-allocation','ai-endgame','ai-battle-choices','conditional-attack-ai','shield-deck-safety'],
  online: ['online-server','online-client','online-live','friend-edition']
};
const threshold=98;
const owner = new Map();
for (const [group, names] of Object.entries(panels)) for (const name of names) {
  if(owner.has(name)) throw Error('Duplicate suite: '+name);
  owner.set(name,group);
}
const rows = new Map([...owner.keys()].map(name=>[name,{pass:0,fail:0,missing:0}]));
// Exhaustive catalogue and long simulation sweeps run separately; they do not measure ruling accuracy.
const stream = run({
  files:[...owner.keys()].map(name=>'tests/'+name+'.test.mjs'),
  concurrency:2, isolation:'process', timeout:120000,
  testSkipPatterns:[
    /^(?:all pairings finish legally|all supported spell effects and creature abilities|ritual start-set legal execution )/,
    /^mixed twinpact\/dragon games finish/,
    /^(?:new No\d+ is accepted|No\d+ accepts both|Viride accepts both|Golgy accounts complete)/
  ]
});
let invalid=false;
for await(const {type,data} of stream){
  if(type==='test:stderr') process.stderr.write(data.message);
  if(!['test:pass','test:fail'].includes(type)||data.nesting!==0)continue;
  const suite=basename(data.file??'').replace(/\.test\.mjs$/,'');
  const row=rows.get(suite);
  if(!row){console.error('Unknown test source',data.file);invalid=true;continue;}
  if(data.skip||data.todo){
    row.missing++;console.error('Unverified',suite,data.name);continue;
  }
  if(type==='test:pass')row.pass++;
  else {row.fail++; console.error('FAIL',suite,data.name,data.details?.error);}
}
for(const [name,row] of rows){
  console.log(name,row);
  if(row.pass+row.fail===0||row.missing)invalid=true;
}
for(const [key,names] of Object.entries(panels)){
  const sum=field=>names.reduce((n,name)=>n+rows.get(name)[field],0);
  const pass=sum('pass'),total=pass+sum('fail')+sum('missing');
  console.log(key,pass+'/'+total,total?(100*pass/total).toFixed(2)+'%':'N/A');
  if(!total||100*pass<threshold*total)invalid=true;
}
if(invalid||[...rows.values()].some(r=>r.fail))process.exitCode=1;
