import {getLegalActions,physicalCards} from './engine.js';
import {gameOutcome} from './game-outcome.js';

// Only run the full audit on a copy at report time. Never reveal a hidden
// identity, raw exception or deck order in a status message.
export const diagnosticText=Object.freeze({
 'action-error':'操作中にエラーが起きました。',
 'repeated-choice':'同じ選択が繰り返されました。',
 'invalid-choice':'CPUの選択を確認できませんでした。',
 'processing-limit':'対戦の処理上限に達しました。',
 'missing-card':'ターン開始時にカード枚数が合いません。',
 'pending-effect':'処理を終えていない効果が残っています。',
 'duplicate-card':'同じカードが複数の場所にあります。',
 'no-actions':'対戦中に選べる操作がなくなりました。',
 'wrong-player':'操作できるプレイヤーに食い違いがあります。',
 'invalid-state':'盤面を確認できませんでした。'
});
export function diagnoseDuel(state){
 try{
  const s=structuredClone(state);
  if(s.outcome?.cause==='processing-limit')return 'processing-limit';
  if(gameOutcome(s))return null;
  const ids=physicalCards(s).map(x=>x.uid);
  if(ids.some(uid=>uid==null))return 'invalid-state';
  if(new Set(ids).size!==ids.length)return 'duplicate-card';
  const actions=getLegalActions(s);
  if(!actions.length)return 'no-actions';
  if(actions.some(a=>a.player!==(s.decision?.player??s.active)))return 'wrong-player';
  return null;
 }catch{return 'invalid-state';}
}
export function reportDiagnostic(battle,playback,actions){
 const code=battle.recentActions?.at(-1)?.error?'action-error':playback?.cue?.diagnostic;
 if(Object.hasOwn(diagnosticText,code))return code;
 const issue=inspectTurn(battle);
 if(issue||!actions)return issue||diagnoseDuel(battle.state);
 if(gameOutcome(battle.state))return null;
 if(!actions.length)return 'no-actions';
 if(actions.some(a=>a.player!==(battle.state.decision?.player??battle.state.active)))return 'wrong-player';
 return null;
}

// Check conservation only between stable turn boundaries. During a selection,
// spells and face-down cards can legally be held outside ordinary zones.
const turns=new WeakMap();
function inspectTurn(battle){
 const s=battle.state;
 if(s.outcome?.cause==='processing-limit')return 'processing-limit';
 if(gameOutcome(s)||s.phase!=='charge'||s.attack||s.decision)return null;
 const last=turns.get(battle);
 if(last?.state===s&&last.turn===s.turn&&last.actions===s.actions)return last.issue;
 try{
  const ids=physicalCards(s).map(x=>x.uid),set=new Set(ids);
  const previous=last?.state===s?last.initial:null;
  const issue=ids.some(x=>x==null)?'invalid-state':set.size!==ids.length?'duplicate-card':
   s.extTasks?.length||s.pendingEffects?.length?'pending-effect':
   previous?.some(uid=>!set.has(uid))?'missing-card':null;
  turns.set(battle,{state:s,turn:s.turn,actions:s.actions,initial:previous??(issue?null:ids),issue});
  return issue;
 }catch{return 'invalid-state';}
}

// Construct a separate allow-listed export, never a redacted state object.
export function duelSummary(battle,issue,version){
 const counts={charge:0,play:0,attack:0,defend:0,effect:0,other:0};
 for(const {action} of (battle.recentActions??[]).slice(-60)){
  const kind=action?.kind;
  const key=['charge','play','attack'].includes(kind)?kind:
   ['block','noBlock','useTrigger'].includes(kind)?'defend':
   ['effect','extended','orderEffect','orderTrigger'].includes(kind)?'effect':'other';
  counts[key]++;
 }
 return {format:'duema-summary',formatVersion:1,version:typeof version==='string'&&/^\d+\.\d+\.\d+$/.test(version)?version:null,
  diagnostic:typeof issue==='string'&&Object.hasOwn(diagnosticText,issue)?issue:null,counts};
}
