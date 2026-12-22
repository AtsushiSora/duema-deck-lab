import {runGame,runSummary} from './engine.js?v=0.722.109';
export function simulateTournamentMatch(decks,{seed,first},simulate=runGame){
 let unresolved=0,last=null;
 for(let attempt=0;attempt<3;attempt++){
  const state=simulate(decks,{seed:(seed+Math.imul(attempt,2654435761))>>>0,first:unresolved%2?1-first:first});

  const result=runSummary(state);last=result;
  if([0,1].includes(result.winner))return {...result,attempts:attempt+1};
  if(state.phase!=='rematch')unresolved++;
 }
 return {...last,winner:null,outcome:last?.outcome||{kind:last?.phase==='rematch'?'rematch':'unresolved'},reason:(last?.reason||'3試合で勝者が決まらなかったため')+'。再試合が必要です',attempts:3};
}
