import {gameOutcome} from './game-outcome.js';
// Use the actual forty cards, so copies and renamed opponents share a mark.
// Changing the composition creates a new challenge rather than inheriting a win.
export function opponentProgressKey(deck,registry){
 if(!deck?.cards?.length)return null;
 try{
  const rows=registry.resolveRows(deck.cards).sort((a,b)=>a.id.localeCompare(b.id));
  if(rows.reduce((n,r)=>n+r.count,0)!==40)return null;
  const signature=[deck.format||'original',rows.map(r=>[r.id,r.count])];
  if(deck.format==='advance'&&deck.extraCards?.length)
   signature.push(registry.resolveRows(deck.extraCards).sort((a,b)=>a.id.localeCompare(b.id)).map(r=>[r.id,r.count]));
  return 'deck-v1:'+JSON.stringify(signature);
 }catch{return null;}
}
export function recordManualVictory(progress,battle,registry){
 const previous=progress||{};
 if(battle?.state?.winner!==0||battle.decks?.length!==2)return previous;
 const key=opponentProgressKey(battle.decks[1],registry);
 if(!key||previous[key]===true)return previous;
 return {...previous,[key]:true};
}
export function isOpponentDefeated(deck,progress,registry,heroProgress){
 const key=opponentProgressKey(deck,registry);
 if(key&&progress?.[key]===true)return true;
 // Retain marks earned in character challenges before general marks existed.
 const id=deck?.hero?.id;
 return !!(id&&['hero-'+id,'rival-'+id,'character-'+id].includes(deck.id)&&heroProgress?.[id]?.wins>0);
}
export function defeatedBadgeHTML(defeated){
 return defeated?'<span class="badge green defeated-badge">✓ 撃破済み</span>':'';
}

const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const score=r=>({wins:count(r?.wins),losses:count(r?.losses)});
function resultKey(battle,registry){
 if(!battle?.decks?.[1])return null;
 return battle.challengeId?'character:'+battle.challengeId:opponentProgressKey(battle.decks[1],registry);
}
// A finished manual game has one receipt, shared by redraws and restored sessions.
export function recordManualResult(progress,battle,registry){
 const previous=progress||{},game=battle?.manualGame||battle?.challengeGame;
 if(!gameOutcome(battle?.state)||!game)return previous;
 const key=resultKey(battle,registry),deckKey=opponentProgressKey(battle.decks?.[0],registry);
 if(!key||!deckKey)return previous;
 const old=previous[key]||{},games=old.games||[];if(games.includes(game))return previous;
 const kind=gameOutcome(battle.state);
 const add=r=>{const s=score(r),draws=count(r?.draws)+(kind==='draw'?1:0),mutualLosses=count(r?.mutualLosses)+(kind==='mutual-loss'?1:0),unresolved=count(r?.unresolved)+(['unresolved','rematch'].includes(kind)?1:0);return {wins:s.wins+(battle.state.winner===0?1:0),losses:s.losses+(battle.state.winner===1||kind==='mutual-loss'?1:0),...(draws?{draws}:{}),...(mutualLosses?{mutualLosses}:{}),...(unresolved?{unresolved}:{})};};
 return {...previous,[key]:{...add(old),games:[game,...games].slice(0,256),results:[{game,winner:battle.state.winner,kind,reason:battle.state.reason||''},...(old.results||[])].slice(0,256),decks:{...old.decks,[deckKey]:add(old.decks?.[deckKey])}}};
}
export function manualResultSummary(progress,battle,registry,heroProgress){
 const row=progress?.[resultKey(battle,registry)],legacy=battle?.challengeId&&heroProgress?.[battle.challengeId];
 const total=score(legacy||row),deckKey=opponentProgressKey(battle?.decks?.[0],registry),deck=score(row?.decks?.[deckKey]),decided=total.wins+total.losses,draws=count(legacy?.draws??row?.draws),unresolved=count(legacy?.unresolved??row?.unresolved),mutualLosses=count(legacy?.mutualLosses??row?.mutualLosses),deckDraws=count(row?.decks?.[deckKey]?.draws);
 return {...total,games:decided+draws+unresolved,winRate:decided?Math.round(total.wins/decided*1000)/10:null,deckWins:deck.wins,deckLosses:deck.losses,deckGames:deck.wins+deck.losses+deckDraws+count(row?.decks?.[deckKey]?.unresolved),...(draws?{draws}:{}),...(mutualLosses?{mutualLosses}:{}),...(unresolved?{unresolved}:{}),...(deckDraws?{deckDraws}:{})};
}
