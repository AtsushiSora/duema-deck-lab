import {getLegalActions,physicalCards} from './engine.js';
import {gameOutcome} from './game-outcome.js';

// Only run the full audit on a copy at report time. Never reveal a hidden
// identity, raw exception or deck order in a status message.
export const diagnosticText=Object.freeze({
 'action-error':'操作中にエラーが起きました。',
 'repeated-choice':'同じ選択が繰り返されました。',
 'invalid-choice':'CPUの選択を確認できませんでした。',
 'processing-limit':'対戦の処理上限に達しました。',
 'extra-card':'元のデッキにないカードが増えています。',
 'missing-card':'盤面のカード枚数が合いません。',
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
// Keep only warning counts for the lifetime of this tab. Redraws of the
// same action must not multiply a warning. Never persist cards or player IDs.
const warnings=new Map(),seenWarnings=new WeakMap();
export function diagnosticCounts(){return [...warnings].map(([code,count])=>({code,count,label:diagnosticText[code]}));}
export function reportDiagnostic(battle,playback,actions){
 const issue=detectIssue(battle,playback,actions);
 if(issue&&actions){
  const s=battle.state;
  let last=seenWarnings.get(s);
  if(!last||last.action!==s.actions){
   last={action:s.actions,codes:new Set()};seenWarnings.set(s,last);
  }
  if(!last.codes.has(issue)){
   last.codes.add(issue);warnings.set(issue,(warnings.get(issue)||0)+1);
  }
 }
 return issue;
}
function detectIssue(battle,playback,actions){
 const code=battle.recentActions?.at(-1)?.error?'action-error':playback?.cue?.diagnostic;
 if(Object.hasOwn(diagnosticText,code))return code;
 const issue=inspectTurn(battle);
 if(issue||!actions)return issue||diagnoseDuel(battle.state);
 if(gameOutcome(battle.state))return null;
 if(!actions.length)return 'no-actions';
 if(actions.some(a=>a.player!==(battle.state.decision?.player??battle.state.active)))return 'wrong-player';
 return null;
}

// Check conservation between stable phase boundaries. During a selection,
// spells and face-down cards can legally be held outside ordinary zones.
const turns=new WeakMap();
function inspectTurn(battle){
 const s=battle.state;
 if(s.outcome?.cause==='processing-limit')return 'processing-limit';
 const ended=!!gameOutcome(s);
 if((!ended&&!['charge','main','attack'].includes(s.phase))||s.attack||s.decision)return null;
 // Triggers may hold a card outside a zone. Only a new turn requires empty queues.
 const pending=!!(s.extTasks?.length||s.pendingEffects?.length);
 if((ended||s.phase!=='charge')&&(pending||s.resolvingSpell||s.triggers?.entries?.length||s.extSpells?.length||s.lossEvent))return null;
 const last=turns.get(battle);
 if(last?.state===s&&last.turn===s.turn&&last.phase===s.phase&&last.actions===s.actions&&last.ended===ended)return last.issue;
 try{
  const ids=physicalCards(s).map(x=>x.uid),set=new Set(ids);
  const previous=last?.state===s?last.initial:null;
  const issue=ids.some(x=>x==null)?'invalid-state':set.size!==ids.length?'duplicate-card':
   pending?'pending-effect':
   previous?.some(uid=>!set.has(uid))?'missing-card':previous&&ids.length>previous.length?'extra-card':null;
  turns.set(battle,{state:s,ended,turn:s.turn,phase:s.phase,actions:s.actions,initial:previous??(issue?null:ids),issue});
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

// Created only on request. No storage, transmission, room codes or free text.
// Keep the same opaque ID for repeat exports of one decision in this session.
const reviewIds=new WeakMap();
function pendingReview(owner,key,mode,action,turn,version){
 let ids=reviewIds.get(owner);
 if(!ids){ids=new Map();reviewIds.set(owner,ids);}
 if(!ids.has(key))ids.set(key,globalThis.crypto.randomUUID());
 const known=['charge','play','confirmMana','attack','block','noBlock','useTrigger','skipTrigger','orderTrigger','orderEffect','extended','effect','endTurn','toAttack','skipCharge'];
 return {format:'duema-review',formatVersion:1,id:ids.get(key),source:'human',mode,verdict:'pending',
  version:typeof version==='string'&&/^\d+\.\d+\.\d+$/.test(version)?version:null,
  action:known.includes(action)?action:'other',turn:Number.isSafeInteger(turn)&&turn>0?turn:null};
}
export function canReviewLast(b){
 const row=b?.recentActions?.at(-1);
 return !!(b?.beforeLastAction&&!b.spectator&&!b.practice&&row?.manualMana&&row.player===0&&!row.error&&
  row.after===b.state?.actions&&row.number===b.beforeLastAction.actions&&row.after>row.number);
}
const counts=s=>s.players.map(p=>Object.fromEntries(['hand','deck','battle','shields','mana','grave'].map(z=>[z,p[z].length])));
export function manualReviewSample(b,version){
 if(!canReviewLast(b))return null;
 const row=b.recentActions.at(-1);
 return {...pendingReview(row,0,'offline',row.action.kind,row.turn,version),before:counts(b.beforeLastAction),after:counts(b.state)};
}
export function onlineReview(room,index,version){
 const event=room?.events?.[index],p=room?.seat;
 if(!Number.isSafeInteger(index)||index<0||![0,1].includes(p)||!event||typeof event.action!=='string'||event.player!==p)return null;
 const shields=event.shields;
 return {...pendingReview(event,0,'online',event.action,event.turn,version),
  shields:Array.isArray(shields)&&shields.length===2&&shields.every(n=>Number.isSafeInteger(n)&&n>=0)?[shields[p],shields[1-p]]:null};
}

// Keep only the counts for entries that are still in the in-memory action log.
// No new fields on saved games. Generate review IDs only when exporting.
const snapshots=new WeakMap();
export function rememberManualCounts(b){
 if(!canReviewLast(b))return;
 const row=b.recentActions.at(-1);
 snapshots.set(row,{before:counts(b.beforeLastAction),after:counts(b.state)});
}
export function manualSamples(b,version){
 if(!b||b.practice||b.spectator)return [];
 return (b.recentActions||[]).filter(row=>snapshots.has(row)&&!row.error&&row.player===0&&row.manualMana)
  .map(row=>({...pendingReview(row,0,'offline',row.action.kind,row.turn,version),...snapshots.get(row)}));
}

// Polling replaces the event objects. Carry IDs across the common suffix/prefix
// of the server's sliding window, only for the same seat in the same session.
export function linkReviewEvents(old,room){
 if(!old?.code||old.code!==room?.code||old.seat!==room.seat||room.revision<old.revision)return;
 const prev=old.events||[],next=room.events||[];
 if(!prev.some(x=>reviewIds.has(x)))return;
 const signatures=rows=>rows.map(x=>JSON.stringify([x.player,x.turn,x.action,x.text,x.shields,x.cardId]));
 const a=signatures(prev),b=signatures(next);
 for(let n=Math.min(a.length,b.length);n>0;n--){
  if(!b.slice(0,n).every((v,i)=>a[a.length-n+i]===v))continue;
  for(let i=0;i<n;i++){
   const ids=reviewIds.get(prev[a.length-n+i]);
   if(ids)reviewIds.set(next[i],ids);
  }
  break;
 }
}
export function onlineSamples(room,version){
 return (room?.events||[]).map((_,i)=>onlineReview(room,i,version)).filter(Boolean);
}

// Suggest a card only when the precise instance is still publicly visible.
export function publicReportCard(b){
 const a=b?.recentActions?.at(-1)?.action;
 if(a?.uid==null)return null;
 for(const p of b.state.players){
  for(const zone of ['battle','mana','grave']){
   const x=p[zone]?.find(c=>c.uid===a.uid&&!c.sealed&&!c.hidden&&!c.faceDown);
   if(x)return x.cardId;
  }
 }
 return null;
}
