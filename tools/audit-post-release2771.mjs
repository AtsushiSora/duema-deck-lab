// Read-only in-memory reproduction. No network, saved decks or deployed app is modified.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createDuelService,openRoom,projectRoom} from '../server/duel-core.mjs';
import {setCards,setRandomSource,getLegalActions,physicalCards,validateDeck} from '../dist/engine.js';
const expectFixed=process.argv.includes('--expect-fixed');
const cards=JSON.parse(fs.readFileSync(new URL('../dist/cards.json',import.meta.url))).cards;
setCards(cards);setRandomSource(null);
const basic=['dm01-108','dm01-075','dm01-083','dm01-097','dm01-050','dm01-042','dm01-054','dm17-048','dm01-106'];
function deck(opening,ruleSet){return {name:'Pre-hand consent review',format:'advance',cards:[{id:opening?'promoy15-0101':'dm01-106',count:1},{id:ruleSet==='soul'?'dm03-015':'dmex18-051',count:1},{id:ruleSet==='wonder'?'dm03-015':'dm12-005',count:1},{id:'dm25ex2-056',count:1},...basic.map((id,i)=>({id,count:!opening&&i===8?3:4})),...(!opening?[{id:'dm03-015',count:1}]:[])]};}
async function reproduce(first,opening,ruleSet='both'){
 const d=deck(opening,ruleSet);assert.deepEqual(validateDeck(d),[]);
 const key=randomBytes(32).toString('base64'),rooms=new Map(),users=[{uid:'review-host',name:'Review H'},{uid:'review-guest',name:'Review G'}];let revision=0,serial=0,request=0;
 const store={getSession:async()=>null,getRoom:async code=>structuredClone(rooms.get(code)||null),commit:async({doc,previous})=>{assert.equal(rooms.get(doc.code)?.version??null,previous);rooms.set(doc.code,{doc:structuredClone(doc),version:'v'+(++revision)});}};
 const service=createDuelService({store,key,seed:()=>first,uid:()=>'private-'+(++serial)}),requestId=()=>String(++request).padStart(24,'0');
 const waiting=await service.create({deck:d,requestId:requestId()},users[0],users[0].uid);
 await service.join({code:waiting.code,deck:d,requestId:requestId()},users[1],users[1].uid);
 const before=openRoom(rooms.get(waiting.code).doc,key),s=before.game,physicalBefore=physicalCards(s).map(x=>x.uid).sort(),a=getLegalActions(s).find(a=>s.decision.choices[a.choice]?.value===false);
 assert.ok(a);const initial={op:s.decision.task.op,title:s.decision.title,actor:a.player,label:a.label,answer:s.decision.choices[a.choice].value};
 await service.move({code:before.code,revision:before.revision,requestId:requestId(),actionId:a.id},users[a.player],users[a.player].uid);
 const after=openRoom(rooms.get(waiting.code).doc,key),g=after.game,views=users.map(u=>projectRoom(after,u));
 assert.deepEqual(physicalCards(g).map(x=>x.uid).sort(),physicalBefore);assert.ok(views.every(x=>x.game.players.every(o=>o.mana.length===0)));
 const observed={roomPhase:after.phase,outcome:g.outcome?.kind??null,nextDecision:g.decision?.task?.op??null,actor:getLegalActions(g)[0]?.player??null,physicalCards:physicalBefore.length};
 const fixed=observed.roomPhase==='finished'&&observed.outcome==='unresolved'&&observed.nextDecision===null;
 if(expectFixed||!opening)assert.ok(fixed,'The displayed refusal must finish the room immediately');
 else if(!fixed){assert.equal(observed.roomPhase,'playing');assert.equal(observed.outcome,null);assert.equal(observed.nextDecision,'g34_AppConsent2770');}
 return {first,opening,ruleSet,initial,observed,expected:{roomPhase:'finished',outcome:'unresolved',nextDecision:null},reproduced:!fixed,physicalConservation:true};
}
const evidence=[];for(const first of[0,1]){for(const ruleSet of['both','wonder','soul'])evidence.push(await reproduce(first,true,ruleSet));evidence.push(await reproduce(first,false));}
const report={checkedAt:new Date().toISOString(),baseline:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),scope:'Real in-memory authoritative room create/join/move, both first-player settings, pre-hand optional starting creature versus ordinary game.',findings:[{id:'prehand-consent-first-answer-lost-2771',status:'confirmed-open',severity:'medium',cards:['promoy15-0101','dmex18-051','dm12-005'],condition:'A game using Forbidden New Year and at least one provisional-rule card.',behavior:'The initially visible virtual-rule refusal is intercepted by the late provisional-consent guard. The room stays playing and asks another question; it does not apply the submitted refusal. Accepting also adds a redundant virtual consent operation.',expected:'The displayed consent answer is applied once. Refusal ends the match unresolved immediately, with neither winner nor payment.',cause:'createGame returns from the pre-hand setup2765 branch before appRules2770.ensure; step invokes that guard before dispatching the already displayed virtual-consent action.',locations:['dist/engine.js:createGame opening2765 early return','dist/engine.js:step appRules2770.ensure guard'],proposedRepair:'Initialize or sequence both consent flows before exposing the first actionable choice. Preserve setup task and both authenticated participants; do not dispatch a stale action against the replacement question.'}],evidence,productionCodeChanged:false,publication:{push:false,pagesUpdated:false,netlifyUpdated:false},limits:['No live two-human browser match or production mutation was performed.','Historical full npm test remains interrupted/unconfirmed; no full suite or unchanged long group was rerun.']};
report.findings=report.findings.filter(()=>evidence.some(x=>x.reproduced));
report.expectFixed=expectFixed;
const path=process.argv.slice(2).find(x=>x.endsWith('.json'))||'tmp/duema-target-10000/review2771/consent-reproduction.json';fs.writeFileSync(path,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({findings:report.findings.length,reproducedCases:evidence.filter(x=>x.reproduced).length,ordinaryControls:evidence.filter(x=>!x.opening).length,fixedCases:evidence.filter(x=>x.opening&&!x.reproduced).length,path}));
