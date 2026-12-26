// Device-only shortcuts. Existing deck/account/backup formats stay unchanged.
const KEY='duema-card-finder-v1',empty=()=>({version:1,favorites:[],recent:[],filters:[]});
const text=(v,max=160)=>typeof v==='string'?v.trim().slice(0,max):'';
const ids=(v,max)=>[...new Set((Array.isArray(v)?v:[]).map(x=>text(x,120)).filter(Boolean))].slice(0,max);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function finderFilter(value={}){return {query:text(value.query),civ:['','火','水','自然','光','闇','無色'].includes(value.civ)?value.civ:'',cost:text(value.cost,16),type:text(value.type,80),sort:text(value.sort,24)||'name-asc',scope:['all','recent','favorites'].includes(value.scope)?value.scope:'all'};}
export function finderFilterLabel(value){const f=finderFilter(value);return [f.scope==='favorites'?'お気に入り':f.scope==='recent'?'最近追加':'',f.query,f.civ,f.cost?`コスト ${f.cost}`:'',f.type==='supported'?'対戦に使えるカード':f.type==='creature'?'クリーチャー':f.type==='spell'?'呪文':f.type].filter(Boolean).join(' / ')||'すべてのカード';}
export function createCardFinder({storage}={}){
 let state=empty();try{storage??=globalThis.localStorage;const v=JSON.parse(storage?.getItem(KEY)||'null');if(v?.version===1)state={version:1,favorites:ids(v.favorites,300),recent:ids(v.recent,30),filters:(Array.isArray(v.filters)?v.filters:[]).filter(x=>text(x?.id,120)).slice(0,8).map(x=>({id:text(x.id,120),...finderFilter(x)}))};}catch{}
 const save=()=>{try{if(!storage)return false;storage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}};
 return {
  snapshot:()=>structuredClone(state),
  remember(id){id=text(id,120);if(!id)return false;state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,30);return save();},
  toggleFavorite(id){id=text(id,120);if(!id)return {saved:false};const exists=state.favorites.includes(id);if(!exists&&state.favorites.length>=300)return {limit:true,saved:false};state.favorites=exists?state.favorites.filter(x=>x!==id):[id,...state.favorites];return {active:!exists,saved:save()};},
  saveFilter(value){const filter=finderFilter(value),key=JSON.stringify(filter),existing=state.filters.find(x=>JSON.stringify(finderFilter(x))===key);const entry={id:existing?.id||globalThis.crypto.randomUUID(),...filter};state.filters=[entry,...state.filters.filter(x=>x.id!==entry.id)].slice(0,8);return {entry:structuredClone(entry),saved:save()};},
  removeFilter(id){if(!state.filters.some(x=>x.id===id))return false;state.filters=state.filters.filter(x=>x.id!==id);return save();}
 };
}
export function finderCards(cards,state,scope='all'){
 const ids=scope==='favorites'?state.favorites:scope==='recent'?state.recent:null;if(!ids)return cards;
 const byId=new Map(cards.map(c=>[c.id,c]));return ids.map(id=>byId.get(id)).filter(Boolean);
}
export function cardFinderHTML(state,scope='all',{storageOK=true,canReset=true}={}){
 return `<section class="card-finder" aria-label="カード探しのショートカット"><div class="card-finder-scopes" role="group" aria-label="カードの探し方">${[['all','すべて'],['recent','最近追加'],['favorites','★ お気に入り']].map(([id,label])=>`<button type="button" data-action="finder-scope" data-scope="${id}" aria-pressed="${scope===id}">${label}${id==='all'?'':` ${state[id==='recent'?'recent':'favorites'].length}`}</button>`).join('')}</div><div class="finder-line">${canReset?'<button type="button" class="details-link" data-action="finder-reset">条件をクリア</button>':''}<details class="simple-fold" data-fold="finder"><summary>検索条件を保存・呼び出す（${state.filters.length}）</summary><div class="card-finder-tools"><button type="button" data-action="finder-save">今の検索条件を保存</button></div>${state.filters.length?`<div class="finder-saved"><ul>${state.filters.map(f=>`<li><button type="button" data-action="finder-load" data-key="${esc(f.id)}">${esc(finderFilterLabel(f))}</button><button type="button" data-action="finder-remove" data-key="${esc(f.id)}" aria-label="検索条件「${esc(finderFilterLabel(f))}」を削除">×</button></li>`).join('')}</ul></div>`:''}${storageOK?'':'<p class="finder-save-warning" role="status">この端末に保存できません。現在の画面内だけで利用できます。</p>'}<small>この端末だけに保存します。最近追加は最大30種類、検索条件は最新8件です。</small></details></div></section>`;
}
