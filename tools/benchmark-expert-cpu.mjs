// Offline comparison with fixed opponents, alternating first player and no cross-game learning.
// node tools/benchmark-expert-cpu.mjs [--deck=0] [--start=0] [--runs=8] [--regular] [--expanded|--holdout] [--retry] (replay each loss once with its own feedback)
import {e,PRESETS,data,snapshot,details} from '../tests/strongest-cpu-fixture.mjs';
import {learnStrongestDefeat,buildStrongestCPU,arrangeStrongestCPU,STRONGEST_BUILD_VERSION} from '../dist/strongest-cpu.js';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {resolveStarter25Decks} from '../dist/starter25.js';
import {librarySources} from '../dist/deck-library.js';
import {readFileSync} from 'node:fs';
import {resolveCharacterDecks} from '../dist/character-challenge.js';
import {gameOutcome} from '../dist/game-outcome.js';
import assert from 'node:assert/strict';
import {expectation} from './duel-observations.mjs';

const registry=createCatalogue(snapshot,data.cards,details),env=resolveEnvironmentDecks(registry);
const g=librarySources({beginner:PRESETS,environment:env,starter:resolveStarter25Decks(registry),champions:[],characters:[],saved:{decks:[],friends:[]},signature:d=>JSON.stringify(registry.resolveRows(d.cards).sort((a,b)=>a.id.localeCompare(b.id)))});
const seeds=[...g.beginner,...g.environment,...g.new,...g.starter].map(d=>({name:d.name,cards:structuredClone(d.cards),format:'original'}));

const expanded=process.argv.includes('--expanded');
const legends=expanded?resolveCharacterDecks(JSON.parse(readFileSync(new URL('../dist/character-decks.json',import.meta.url))),registry):[];
// Separate opponents from the original two panels. Do not use the
// holdout decks as seeds for the counter-deck builder.
const holdout=process.argv.includes('--holdout');
const ids=holdout?['lab-dahlia-1221-3','lab-dahlia-1221-4','lab-rp4-12','lab-rp4-13','lab-rp4-14','lab-rp4-20']:expanded?['lab-dahlia-1221-1','lab-dahlia-1221-2','lab-rp4-17','lab-rp4-19','lab-ember','lab-aurora']:['practice-rg','env-gp2026-grimoire','env-scs9-niigata-rose','env-magic-practice','env-water-mado-practice','lab-rp4-18'];
const args=process.argv.slice(2);
const option=(name,fallback)=>Number(args.find(a=>a.startsWith('--'+name+'='))?.split('=')[1]??fallback);
const deck=option('deck',-1),start=option('start',0),runs=option('runs',8),expert=!args.includes('--regular');
assert.ok(Number.isInteger(deck)&&deck>=-1&&deck<ids.length);
assert.ok(Number.isInteger(start)&&start>=0&&Number.isInteger(runs)&&runs>0&&start+runs<=100);
for(const [i,id] of ids.entries()){
 if(deck!==-1&&deck!==i)continue;
 const p=[...PRESETS,...env,...g.new,...g.environment,...legends].find(d=>d.id===id||d.hero?.id===id);
 assert.ok(p,id);
 assert.deepEqual(e.validateDeck(p),[]);
 const excluded=new Set(holdout?[...g.new,...g.environment].filter(d=>ids.includes(d.id)).map(d=>fingerprint(d)):[]);
 function fingerprint(d){return d.cards.map(c=>c.id+'='+c.count).sort().join('/');}
 const pool=holdout?seeds.filter(d=>!excluded.has(fingerprint(d))):seeds;
 const original=buildStrongestCPU(p,pool,data.cards,{expert});
 let build=original;
 assert.deepEqual(e.validateDeck(build.deck),[]);
 for(let j=start;j<start+runs;j++){
  build=original;
  for(let trial=0;trial<2;trial++){
  const seed=(holdout?57011:expanded?47011:37011)+i*100+j,first=j%2;
  const s=e.createGame([p,build.deck],{seed,first});
  arrangeStrongestCPU(s,expert?build.profile:null);
  s.strongestCPU={key:build.key,version:STRONGEST_BUILD_VERSION,learningRevision:build.learningRevision,expert,orderAdjusted:true};
  const checks=args.includes('--verify')?{}:null,unverified={};
  let time=0,decisions=0;
  while(!e.gameFinished(s)&&s.turn<160&&s.actions<2500){
   const t=performance.now(),a=e.chooseAI(s),elapsed=performance.now()-t;
   assert.ok(a,id+' '+seed);
   if(a.player===1){time+=elapsed;decisions++;}
   const op=s.decision?.task?.op||a.kind,check=checks&&expectation(s,a,e);
   e.step(s,a);
   if(check&&check()!==false)checks[a.kind]=(checks[a.kind]||0)+1;
   else if(checks)unverified[op]=(unverified[op]||0)+1;
   const cards=e.physicalCards(s);
   assert.equal(cards.length,80);
   assert.equal(new Set(cards.map(x=>x.uid)).size,80);
  }
  assert.ok(['win','draw','mutual-loss'].includes(gameOutcome(s)),id+' '+seed);
  console.log(JSON.stringify({i,j,trial,name:p.name,seed,first,expert,winner:s.winner,outcome:gameOutcome(s),turn:s.turn,actions:s.actions,think:Math.round(time),decisions,...(checks?{checks,unverified}:{})}));
  if(!args.includes('--retry')||trial||s.winner!==0)break;
  const battle={decks:[p,build.deck],state:s,manualGame:'trial-'+seed,strongestCPU:build};
  const learning=learnStrongestDefeat(null,battle);
  assert.equal(learning.revision,1);
  assert.equal(learnStrongestDefeat(learning,battle),learning);
  build=buildStrongestCPU(p,pool,data.cards,{expert,learning,previousBuild:build});
  assert.deepEqual(e.validateDeck(build.deck),[]);
  }
 }
}
