// Device-only presentation preference; never stored with a deck, game or room.
export const MANA_ORIENTATION_KEY='duema-mana-orientation-v1';
export const MANA_ORIENTATIONS=['upright','inverted'];
export function readManaOrientation(storage){
 try{const value=JSON.parse((storage??globalThis.localStorage)?.getItem(MANA_ORIENTATION_KEY)??'null');return MANA_ORIENTATIONS.includes(value)?value:'upright';}catch{return 'upright';}
}
export function saveManaOrientation(value,storage){
 if(!MANA_ORIENTATIONS.includes(value))return false;
 try{const target=storage??globalThis.localStorage;if(!target)return false;target.setItem(MANA_ORIENTATION_KEY,JSON.stringify(value));return true;}catch{return false;}
}
export function applyManaOrientation(document,value){
 document?.documentElement?.setAttribute('data-mana-orientation',MANA_ORIENTATIONS.includes(value)?value:'upright');
}
export function manaOrientationSettingsHTML(value='upright'){
 const selected=MANA_ORIENTATIONS.includes(value)?value:'upright';
 return `<section class="battle-mana-orientation" aria-label="マナゾーンの向き"><h3>マナゾーンの向き</h3><div role="group" aria-label="マナのカードの向き">${[['upright','正面'],['inverted','上下逆さ']].map(([id,label])=>`<button type="button" class="btn${selected===id?' primary':''}" data-action="battle-mana-orientation" data-orientation="${id}" aria-pressed="${selected===id}">${label}</button>`).join('')}</div><p class="small">盤面のマナの絵を上下逆さにできます。カード一覧・支払い選択は正面で表示します。この端末に保存します。</p></section>`;
}
