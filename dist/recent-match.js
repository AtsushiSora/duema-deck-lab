import {sameDeckFormat} from './deck-format.js';
import {deckContentSnapshot} from './deck-history.js?v=0.722.39';
const simulationCounts=[1,2,5,10,20,50];
const defaultCount=10;
export function simulationPlan(requested,opponents=1,previous){
 // Keep all opponents, even if one game per opponent already exceeds the usual limit.
 const limit=Math.max(1,Math.floor(simulationCounts.at(-1)/Math.max(1,opponents)));
 const choices=simulationCounts.filter(n=>n<=limit);
 const compare=choices.includes(previous);
 const count=compare?previous:choices.includes(requested)?requested:Math.min(defaultCount,choices.at(-1));
 return {choices,count,compare,total:count*opponents};
}
export function lastMatchSetup({deck,opponent,mode='manual',first='random',count=defaultCount,practice=true,allOpp=false}){
 if(!deck?.id||!['manual','spectate','auto'].includes(mode))return null;
 return {version:1,deckId:deck.id,mode,first:['first','second','random'].includes(first)?first:'random',count:simulationPlan(count).count,practice:!!practice,allOpp:mode==='auto'&&!!allOpp,opponent:opponent?.id?{id:opponent.id,...deckContentSnapshot(opponent)}:null};
}
export function resolveLastMatch(saved,validate){
 const setup=saved.lastMatch;if(setup?.version!==1||!['manual','spectate','auto'].includes(setup.mode)||!['first','second','random'].includes(setup.first)||!Number.isSafeInteger(setup.count)||setup.count<1||setup.count>100000)return null;
 const deck=saved.decks.find(d=>d.id===setup.deckId);if(!deck)return null;
 const opponent=(saved.friends||[]).find(d=>d.id===setup.opponent?.id)||setup.opponent,opponents=setup.allOpp?(saved.friends||[]).filter(d=>sameDeckFormat(deck,d)):opponent?[opponent]:[];
 const error=validate(deck)[0]||(!opponents.length?'相手デッキを選んでください':opponents.some(d=>!sameDeckFormat(deck,d))?'同じフォーマットのデッキを選んでください':opponents.flatMap(d=>validate(d))[0]);
 const count=simulationPlan(setup.count,setup.mode==='auto'?opponents.length:1).count;
 return {setup:{...setup,count},deck,opponent,error:error||null};
}
