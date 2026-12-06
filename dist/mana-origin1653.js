import {expireExtraCopies2581} from './extra-copy-duration2581.js';
// Transient zone provenance. Rebuilt for each action, including after JSON restore.
// Kept out of card objects, saved decks and serialized game state.
const shieldStates2699=new WeakMap();
export const shieldState2699=(s,x)=>shieldStates2699.get(s)?.get(x.uid);
const manaStates2144=new WeakMap(),deckStates2421=new WeakMap(),extraStates2605=new WeakMap();
export const extraState2605=(s,x)=>extraStates2605.get(s)?.get(x.uid);
export const deckState2421=(s,x)=>deckStates2421.get(s)?.get(x.uid);
export const manaState2144=(s,x)=>manaStates2144.get(s)?.get(x.uid);
const positions=new WeakMap(),lists=new WeakMap(),graveStates2088=new WeakMap(),graveExit2089=new WeakMap();
const visitSerials2709=new WeakMap();
export const originalVisitSerial2709=(s,x)=>visitSerials2709.get(s)?.get(x.uid);
const physical=x=>[x,...['under','godLinks','psychicLinks','shieldStack'].flatMap(k=>(x[k]||[]).flatMap(physical))];
export function noteZone1653(s,p,zone,...cards){expireExtraCopies2581(s,p,zone,cards);const map=positions.get(s);if(!map)return;for(const x of cards)if(x?.uid)for(const y of physical(x)){
 const deck=deckStates2421.get(s),index=zone==='deck'?s.players[p].deck.findIndex(x=>x.uid===y.uid):-1;
 if(deck&&index>=0)deck.set(y.uid,{p,index,order:s.players[p].deck.map(x=>x.uid),state:structuredClone(y)});
 const previous=map.get(y.uid),before=graveStates2088.get(s)?.get(y.uid);
 if(zone==='shields'){const roots=s.players[p].shields,root=roots.find(r=>physical(r).some(c=>c.uid===y.uid));if(root){const state=structuredClone(y);delete state.shieldStack;shieldStates2699.get(s)?.set(y.uid,{p,index:roots.indexOf(root),group:root.shieldGroup||root.uid,members:physical(root).map(c=>c.uid),state});}}
 if(previous?.zone==='battle'&&['grave','mana'].includes(zone)){
  if(s.g2094BattleCards?.turn!==s.turn)s.g2094BattleCards={turn:s.turn,refs:[]};
  s.g2094BattleCards.refs.push({p,zone,uid:y.uid,serial:y.zoneSerial||0});
 }
 if(previous?.zone==='grave'&&zone!=='grave'&&before)graveExit2089.get(s)?.(previous.p,before.state,zone);
 if(zone==='extra'){const index=s.players[p].extra?.findIndex(x=>x.uid===y.uid)??-1;if(index>=0)extraStates2605.get(s)?.set(y.uid,{p,index,state:structuredClone(y)});}
 if(zone==='mana'){const states=manaStates2144.get(s)||new Map();manaStates2144.set(s,states);states.set(y.uid,{p,index:s.players[p].mana.findIndex(x=>x.uid===y.uid),state:structuredClone(y)});}
 visitSerials2709.get(s)?.set(y.uid,y.zoneSerial||0);map.set(y.uid,{zone,p,...(zone==='deck'&&index<0&&previous?.zone==='deck'&&previous?.p===p&&previous.deckTop2708?{deckTop2708:true}:{})});if(zone==='grave')graveStates2088.get(s)?.set(y.uid,{p,state:structuredClone(y)});else graveStates2088.get(s)?.delete(y.uid);
}}
export const graveState2088=(s,x)=>graveStates2088.get(s)?.get(x.uid);
// Some older effects commit a library insertion directly. Reconcile those
// committed positions, while ignoring cards still held in their original grave.
export function observeGraveExits2089(s,watched){
 const pending=[...(graveStates2088.get(s)||[])].filter(([,r])=>watched(r.state));if(!pending.length)return;
 const actual=new Map();for(const[p,own]of s.players.entries())for(const zone of['deck','hand','grave','mana','battle','shields','extra','gr','seals','abyss'])for(const x of own[zone]||[])for(const y of physical(x))actual.set(y.uid,{p,zone,x:y});
 for(const[uid]of pending){const row=actual.get(uid);if(row&&row.zone!=='grave')noteZone1653(s,row.p,row.zone,row.x);}
}
export function trackManaOrigins1653(s,onGraveExit2089){
 graveExit2089.delete(s);shieldStates2699.set(s,new Map());manaStates2144.set(s,new Map());extraStates2605.set(s,new Map());
 deckStates2421.set(s,new Map());
 const map=new Map();positions.set(s,map);visitSerials2709.set(s,new Map());graveStates2088.set(s,new Map());
 for(const[p,own]of s.players.entries()){
  for(const zone of['deck','hand','grave','mana','battle','shields','extra','gr','seals','abyss']){
   const rows=own[zone]||[];if(!Array.isArray(rows))continue;lists.set(rows,{s,p,zone});noteZone1653(s,p,zone,...rows);
  }
  for(const[k,rows]of Object.entries(own))if(/Holding|Pending|Reviving/.test(k)&&Array.isArray(rows))for(const x of rows)if(x?.uid&&!map.has(x.uid)){
   const t=(s.extTasks||[]).find(t=>(t.uid===x.uid||t.target===x.uid)&&t.origin);
   noteZone1653(s,p,x.g5Origin||x.g29Origin||x.g20Origin||t?.origin||'unknown',x);
  }
 }
 // Rule 409.1c: a resolving spell still belongs to its original zone.
 const seen=new Set();function spell(f){if(!f||seen.has(f))return;seen.add(f);if(f.inst&&!f.virtual&&!f.g1647EarlyMoved){if(f.deckOrigin2421)deckStates2421.get(s).set(f.inst.uid,structuredClone(f.deckOrigin2421));const p=f.owner??f.player??f.caster;noteZone1653(s,p,f.shieldCast?'shields':f.origin||f.spell?.summonOrigin||'hand',f.inst);if(f.inst.g1743KingOrigins)for(const r of f.inst.g1743KingOrigins)map.set(r.uid,{p,zone:r.origin});}spell(f.previous);spell(f.parent);}
 spell(s.resolvingSpell);for(const f of s.extSpells||[])spell(f);
 if(onGraveExit2089)graveExit2089.set(s,onGraveExit2089);
}
export function removedZone1653(list,x){const row=lists.get(list);if(row)noteZone1653(row.s,row.p,row.zone,x);return row;}
export function manaOrigins1653(s,cards){const map=positions.get(s);return cards.map(x=>({uid:x.uid,...map?.get(x.uid)}));}

// Provenance describes the procedure, never the incidental index of a searched card.
export function noteDeckTop2708(s,p,...cards){noteZone1653(s,p,'deck',...cards);const map=positions.get(s);for(const x of cards)if(x?.uid)map?.set(x.uid,{zone:'deck',p,deckTop2708:true});}
// These continuations retain a previously inspected top portion. Searches and
// bottom inspections deliberately have no top provenance, even at index zero.
const topContinuations2708=new Set(['g34_RevealMove514','g34_InfinityTop1248','g34_TorinoMana2319','g34_RevealToMana1013','g34_TopDestination1244','g34_TopCostMode1892','g34_RevDragonNature2483','g34_ShiroMana2402','g34_Next320','g20Remainder','g16Reveal','g16RevealSelect','g2_ChooseMana','g2_AllocateFinish','g17_Space','g27_BigPick','g159D_PuchoShield']);
export function deckTopProcedure2708(t,uid){if(!t)return false;if(t.g2708Top)return true;if(t.fromBottom||Object.entries(t).some(([k,v])=>/Search$/.test(k)&&v))return false;if(topContinuations2708.has(t.op)||t.op==='g20Deploy'&&t.origin==='deck'||t.op==='g35_Custom'&&t.name==='quasarPick')return true;return ['g34_LookPick','g34_LookRest530','g34_LookAll424','g34_LookDestination467','g34_Order','g34_Distribute255'].includes(t.op)&&[...(t.ids||[]),...(t.g255Plans||[]).map(r=>r.uid)].includes(uid);}
