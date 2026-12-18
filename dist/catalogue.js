import {canonicalCardName,hasVerifiedCardNameAlias} from './card-name-aliases.js?v=0.722.39';
import {extraDeckErrors,extraDeckZone,EXTRA_DECK_ZONES,requiredMainDeckSize} from './deck-format.js';
import {deckCopyLimit,editingCopyLimit} from './historical-regulations.js';
import {cardSelectionError} from './card-selection-policy.js';
// Registration is deliberately separate from the battle engine's supported cards.
export const nameKey=canonicalCardName;
export function createCatalogue(snapshot,supported,details={cards:[]}){
 const byId=new Map(),byName=new Map(),aliases=new Map(Object.entries(snapshot.aliases||{}));
 // Official numbers for existing standard artwork resolve without creating duplicate picker entries.
 for(const [id,target] of Object.entries(snapshot.standardPrintIds||{}))aliases.set(id,target);
 const detailMap=new Map(details.cards.map(c=>[c.id,c]));
 const pieces=new Map(supported.flatMap(c=>(c.startCard?.parts||[]).map(part=>[part.id,part])));
 const implemented=new Map(supported.map(c=>[nameKey(c.name),c]));
 for(const row of snapshot.cards){const old=implemented.get(nameKey(row.name));const c=old?{...old,supported:true}:{...row,supported:false,civ:null,cost:null,power:null,type:'unknown',race:'',text:'カード名のみ登録済み。効果の自動処理は未対応です。',limit:null};if(pieces.has(row.id))Object.assign(c,pieces.get(row.id));const data=detailMap.get(row.id)||detailMap.get(c.id);if(data){if(nameKey(data.name)!==nameKey(c.name))throw Error('カード詳細の名前が一致しません：'+c.id);c.faces=c.abilityErrata&&data.faces.length===1?[{...data.faces[0],abilityText:c.abilityErrata.abilityText}]:data.faces;c.metadataStatus=data.status;c.detailCheckedAt=data.checkedAt;c.detailSource=data.detailSource;if(!old){c.cost=data.faces[0]?.cost??null;c.civ=data.faces[0]?.civilizationText||null;c.race=[...new Set(data.faces.map(f=>f.race).filter(Boolean))].join(' / ');c.text=data.faces.map(f=>f.abilityText).join('\n');}}else c.metadataStatus='unavailable';if(byName.has(nameKey(c.name))){const previous=byName.get(nameKey(c.name));if(old&&previous.id===old.id&&hasVerifiedCardNameAlias(c.name)){if(row.id===old.id)Object.assign(previous,c);else aliases.set(row.id,old.id);continue;}throw Error('同名カードが重複しています：'+c.name);}byId.set(c.id,c);byName.set(nameKey(c.name),c);if(old&&row.id!==old.id)aliases.set(row.id,old.id);}
 for(const c of supported)if(!byName.has(nameKey(c.name))){const value={...c,supported:true};byId.set(c.id,value);byName.set(nameKey(c.name),value);}
 for(const c of byId.values())c.deckSelectionError=cardSelectionError(c);
 const get=value=>{const id=typeof value==='string'?value:value?.cardId;return byId.get(aliases.get(id)||id);};
 const resolveRows=rows=>{if(!Array.isArray(rows))throw Error('カード一覧が正しくありません');const counts=new Map();for(const row of rows){const c=get(row?.id)||byName.get(nameKey(row?.name||''));if(!c)throw Error('未登録のカードです：'+String(row?.id||row?.name||''));if(!Number.isSafeInteger(row.count)||row.count<1||row.count>60)throw Error('枚数は1〜60の整数で指定してください');counts.set(c.id,(counts.get(c.id)||0)+row.count);}return [...counts].map(([id,count])=>({id,count}));};
 const validate=deck=>{const errors=[];let rows;try{rows=resolveRows(deck?.cards);}catch(e){return[e.message];}const total=rows.reduce((n,r)=>n+r.count,0);const required=requiredMainDeckSize(deck,get);if(total!==required)errors.push(`${required}枚必要です（現在${total}枚）`);for(const row of rows){const c=get(row.id);if(c.deckSelectionError)errors.push(c.deckSelectionError);const zone=extraDeckZone(c);if(c.ritual)errors.push(c.name+'は対戦開始時カードのセットに含まれます');if(zone)errors.push(c.name+'は'+EXTRA_DECK_ZONES[zone].label+'に設定してください');if(row.count>required)errors.push(`${c.name}の枚数が多すぎます`);if(c.supported&&row.count>deckCopyLimit(c,deck,rows))errors.push(`${c.name}は${deckCopyLimit(c,deck,rows)}枚までです`);}return [...errors,...extraDeckErrors(deck,get)];};
 const coverage=deck=>{let rows;try{rows=resolveRows(deck?.cards);}catch{return {supported:0,unsupported:0,unknown:true};}return rows.reduce((a,r)=>{a[get(r.id).supported?'supported':'unsupported']+=r.count;return a;},{supported:0,unsupported:0,unknown:false});};
 const hydrate=data=>{const next=createCatalogue(snapshot,supported,data);for(const c of next.cards){const current=get(c.id);if(current)Object.assign(current,c);}};
 return {cards:[...byId.values()],get,byName,resolveRows,validate,coverage,hydrate,maxCopies:(c,deck)=>c.deckSelectionError?0:c.supported?editingCopyLimit(c,deck):40};
}
