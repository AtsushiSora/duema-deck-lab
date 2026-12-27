// Local, read-only replay. Never print a report, deck, name, seed or engine exception.
import {readFileSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {decodeBattleData,encodeBattleData,recordBattleAction} from '../dist/battle-insights.js';
import {diagnoseDuel,diagnosticText} from '../dist/duel-diagnostic.js';
import {gameOutcome} from '../dist/game-outcome.js';
import {expectation} from './duel-observations.mjs';
import * as engine from '../dist/engine.js';

export function replayLastAction(report){
 const last=report?.recentActions?.at?.(-1),before=report?.beforeLastAction;
 if(report?.format!=='duema-battle-report'||report.formatVersion!==1||!before||!last?.action||!report.state||
    before.actions!==last.number||last.turn!==before.turn||last.action.player!==last.player)return {status:'invalid'};
 if(report.engineVersion!==engine.ENGINE_VERSION)return {status:'version-mismatch'};
 const state=structuredClone(before),battle={state};
 let check;
 const comparable=s=>decodeBattleData(encodeBattleData(s));
 try{
  if(!last.error&&last.action.kind!=='requestExternalCondition2750'){
   const selected=comparable(last.action);
   if(!engine.getLegalActions(structuredClone(state)).some(a=>isDeepStrictEqual(comparable(a),selected)))return {status:'illegal-action'};
  }
  check=expectation(state,last.action,engine);
 }catch{return {status:'precondition-failed'};}
 try{
  recordBattleAction(battle,last.action,{manualMana:last.manualMana,officialQrReading:last.officialQrReading},engine.step);
 }catch(error){
  return {status:last.error&&last.error===String(error.message||error)?'reproduced-error':'unexpected-error'};
 }
 if(last.error)return {status:'error-not-reproduced'};
 try{if(check?.()===false)check=null;}catch{return {status:'postcondition-failed'};}

 if(!isDeepStrictEqual(comparable(state),comparable(report.state)))return {status:'state-mismatch'};
 const outcome=gameOutcome(state);
 if(['win','draw','mutual-loss'].includes(outcome)&&
    (state.decision||engine.getLegalActions(state).length||engine.chooseAI(state)!==null))return {status:'terminal-mismatch'};
 const diagnostic=diagnoseDuel(state);
 if(diagnostic)return {status:'reproduced-anomaly',diagnostic};
 // A repeated cycle or worker failure cannot be proven by one move.
 if(Object.hasOwn(diagnosticText,report.diagnostic)&&typeof report.diagnostic==='string')
  return {status:'matched',checked:!!check,outcome,reported:report.diagnostic};
 return {status:'matched',checked:!!check,outcome};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 let result;
 try{
  const path=process.argv[2],stat=statSync(path);
  if(!stat.isFile()||stat.size>16*1024*1024)throw Error();
  engine.setCards(JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url))).cards);
  result=replayLastAction(decodeBattleData(readFileSync(path,'utf8')));
 }catch{result={status:'invalid'};}
 console.log(JSON.stringify(result));
 if(result.status!=='matched')process.exitCode=1;
}
