// Stress one isolated decision window per printed front-face trigger.
// No virtual agreements are guessed. A result is not a verdict on the entire card.
import {e,data,setup,give,act,attack} from '../tests/target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

const basic='dm01-108';
const easy=process.argv.includes('--easy');
const choose=easy?chooseBeginnerCPU:e.chooseAI;
function check(id){
 const s=setup();
 s.active=0;
 s.turn=4;
 give(s,0,'battle',[basic,basic,basic]);
 give(s,1,'shields',[id]);
 give(s,1,'deck',[basic]);
 attack(s);
 act(s,'noBlock');
 if(s.decision?.type==='breakChoice')act(s,'breakShields');
 if(!e.getLegalActions(s).some(a=>a.kind==='useTrigger'&&a.cardId===id))return 'unavailable';
 let first;
 for(let i=0;s.decision&&!e.gameFinished(s);i++){
  if(i>=60)throw Error('unresolved after 60 steps');
  if(s.decision.externalFact2742)return 'manual';
  const a=choose(s,s.decision.player);
  if(!a)throw Error('missing CPU action: '+s.decision.type);
  first??=a.kind;
  e.step(s,a);
 }
 if(s.winner===0)return 'loss';
 if(first==='useTrigger'||first==='skipTrigger')return first;
 throw Error('unexpected declaration '+first);
}
const results={useTrigger:[],skipTrigger:[],unavailable:[],manual:[],loss:[],error:[]};
for(const c of data.cards.filter(c=>c.trigger&&!c.deckSelectionError)){
 try { results[check(c.id)].push(c.id); }
 catch(error){results.error.push(c.id);console.error(c.id,error.message);}
}
const counts=Object.fromEntries(Object.entries(results).map(([name,ids])=>[name,ids.length]));
const passed=counts.useTrigger+counts.skipTrigger;
const tested=passed+counts.loss+counts.error;
console.log(JSON.stringify({cpu:easy?'easy':'normal',counts,passed,tested,failures:[...results.loss,...results.error],manual:results.manual,unavailable:results.unavailable}));
// A newly absent trigger or missing manual choice needs review, never silently shrink the sample.
const expectedExclusions=results.unavailable.join() === 'dm03-029' && results.manual.join() === 'dmx12b-005';
if(!expectedExclusions||tested<1445||counts.error||passed*100<95*tested)process.exitCode=1;
