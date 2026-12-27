import {getLegalActions,physicalCards} from './engine.js';
import {gameOutcome} from './game-outcome.js';

// Only run the full audit on a copy at report time. Never reveal a hidden
// identity, raw exception or deck order in a status message.
export const diagnosticText=Object.freeze({
 'action-error':'操作中にエラーが起きました。',
 'repeated-choice':'同じ選択が繰り返されました。',
 'invalid-choice':'CPUの選択を確認できませんでした。',
 'processing-limit':'対戦の処理上限に達しました。',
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
export function reportDiagnostic(battle,playback){
 const code=battle.recentActions?.at(-1)?.error?'action-error':playback?.cue?.diagnostic;
 return Object.hasOwn(diagnosticText,code)?code:diagnoseDuel(battle.state);
}
