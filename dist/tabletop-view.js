import {BATTLE_LAYOUT_MODES,nextBattleLayoutMode} from './battle-layout-modes.js';
// Device-only presentation preference. Never stored in decks or battle snapshots.
const KEY='duema-battle-tabletop-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function readTabletopView(storage){try{return (storage??globalThis.localStorage)?.getItem(KEY)==='tabletop';}catch{return false;}}
export function saveTabletopView(enabled,storage){try{(storage??globalThis.localStorage)?.setItem(KEY,enabled?'tabletop':'normal');}catch{}return !!enabled;}
export function battleViewToggleHTML(enabled=false,{guide=false}={}){const mode=guide?'guide':enabled?'tabletop':'normal',label=BATTLE_LAYOUT_MODES.find(m=>m.id===mode).name,next=BATTLE_LAYOUT_MODES.find(m=>m.id===nextBattleLayoutMode(mode)).name;return `<button type="button" class="battle-view-toggle" data-action="battle-view-toggle" aria-label="表示：${label}。${next}に切り替える" title="通常 → 拡大 → 全部">${label} ↻</button>`;}
export function tabletopStatusHTML({title,message='',hint='',tools='',compact=false,detailAction='',detailLabel='行動の説明を詳しく見る',detailPressed,detailCompactLabel=''}){const tag=detailAction?'button':'div',action=detailAction?` type="button" data-action="${esc(detailAction)}" aria-label="${esc(detailLabel)}"${typeof detailPressed==='boolean'?` aria-pressed="${detailPressed}"`:''}`:'';return `<section class="tabletop-status${compact?' is-unified':''}" aria-label="対戦状況と表示切替"><${tag} class="tabletop-status-copy${detailCompactLabel?' is-commentary-collapse':''}"${action}>${detailCompactLabel?`<span class="commentary-collapse-label">${esc(detailCompactLabel)}</span>`:`<strong>${esc(title)}</strong><span role="status" aria-live="polite">${esc(message)}</span>${hint?`<small>${esc(hint)}</small>`:''}`}</${tag}><div class="tabletop-tools">${tools}</div></section>`;}
export function tabletopUtilityHTML({own,deckCount,graveCount,graveArt='',graveAction=''}){const back='<img src="assets/home-card-back.jpg" alt="" draggable="false">';const deck=`<div class="tabletop-pile"><strong>山札 ${esc(deckCount)}</strong><span class="tabletop-card-back" aria-label="山札${esc(deckCount)}枚・非公開">${deckCount?back:'<span>0枚</span>'}</span></div>`,grave=`<div class="tabletop-pile"><strong>墓地 ${esc(graveCount)}</strong><button type="button" class="tabletop-grave-card${graveCount?'':' is-empty'}" ${graveAction} aria-label="${own?'自分':'相手'}の墓地${esc(graveCount)}枚を見る">${graveArt||`<span>${graveCount?'墓地を見る':'0枚'}</span>`}</button></div>`;return `<div class="tabletop-piles">${own?deck+grave:grave+deck}</div>`;}
export function tabletopFieldHTML({own,mana,shields,creatures,utilities,heading='',count=0}){const battle=`<section class="tabletop-battle"><div class="tabletop-zone-heading"><strong>${own?'あなた':'相手'}のバトルゾーン ${count}体</strong><span>左右にスライド</span></div>${creatures}</section>`,utility=`<div class="tabletop-utility">${own?shields+utilities:utilities+shields}</div>`;return `<section class="tabletop-field ${own?'own-field':'opponent-field'}">${heading}${own?battle+utility+mana:mana+utility+battle}</section>`;}
export function captureTabletopScroll(root){return [...(root?.querySelectorAll?.('[data-tabletop-scroll]')||[])].map(el=>({key:el.dataset.tabletopScroll,left:el.scrollLeft,top:el.scrollTop}));}
export function restoreTabletopScroll(root,rows){const saved=new Map((rows||[]).map(row=>[row.key,row]));for(const el of root?.querySelectorAll?.('[data-tabletop-scroll]')||[]){const row=saved.get(el.dataset.tabletopScroll);if(row){el.scrollLeft=el.dataset.tabletopFit==='screen'?0:row.left;el.scrollTop=el.dataset.tabletopFit==='screen'?0:row.top;}}}

// Fit primary cards and compact utility cards to their own lanes, never to card count.
export function tabletopScreenSize({mainLaneHeights=[],utilityLaneHeights=[],handTrackHeight=0,handHeight=0,handColumn=false,utilityRatio=.6}={}){
 if(mainLaneHeights.length!==4||utilityLaneHeights.length!==2||[...mainLaneHeights,...utilityLaneHeights].some(n=>!Number.isFinite(n)||n<=0)||!Number.isFinite(handTrackHeight)||handTrackHeight<=0||!Number.isFinite(utilityRatio)||utilityRatio<=0||utilityRatio>1)return null;
 const main=Math.min(...mainLaneHeights),budget=4+2*utilityRatio,available=handColumn?Math.min(main,handTrackHeight):(main*budget+handTrackHeight)/(budget+1);
 const height=Math.max(1,Math.floor(Math.min(126,available)+.05)),width=height*5/7,handDelta=handColumn?0:height-handTrackHeight;
 const utilityAvailable=Math.min(...utilityLaneHeights)-utilityRatio*handDelta/budget;
 const utilityHeight=Math.max(1,Math.floor(Math.min(height*.65,utilityAvailable)+.05)),utilityWidth=utilityHeight*5/7;
 return {height,width,utilityHeight,utilityWidth,handHeight:height+Math.max(0,handHeight-handTrackHeight),handWidth:Math.max(90,Math.min(130,width+18))};
}
export function bindTabletopScreen(root,{view=globalThis.window}={}){
 const board=root?.querySelector?.('.tabletop-board'),hand=root?.querySelector?.('.hand-shelf'),track=hand?.querySelector?.('.hand-shelf-cards');
 if(!board||!hand||!track||!root.style)return ()=>{};
 const area=board.closest('.manual-board-area')||board,stage=hand.parentElement,mainLanes=[...board.querySelectorAll('.play-creatures,.board-mana-cards')],utilityLanes=[...board.querySelectorAll('.shield-tiles')];
 let frame=null,stopped=false;const keys=['--table-viewport-height','--table-card-width','--table-card-height','--table-utility-card-height','--table-utility-card-width','--table-hand-size','--table-hand-column-width'];
 const set=(key,value)=>{if(root.style.getPropertyValue(key)!==value)root.style.setProperty(key,value);};
 const insideHeight=el=>{const s=view.getComputedStyle(el);return el.clientHeight-(parseFloat(s.paddingTop)||0)-(parseFloat(s.paddingBottom)||0);};
 function fit(){
  frame=null;if(stopped)return;
  const viewport=view.visualViewport,height=viewport&&(!viewport.scale||viewport.scale===1)?viewport.height:view.innerHeight;
  if(Number.isFinite(height)&&height>0)set('--table-viewport-height',Math.floor(height)+'px');
  // Count the portrait hand captions and additional art space outside the shared board budget.
  const handExtra=parseFloat(view.getComputedStyle(track).getPropertyValue('--table-hand-extra'))||0;
  const size=tabletopScreenSize({mainLaneHeights:mainLanes.map(insideHeight),utilityLaneHeights:utilityLanes.map(insideHeight),utilityRatio:parseFloat(view.getComputedStyle(root).getPropertyValue('--table-utility-track'))||.6,handTrackHeight:insideHeight(track)-handExtra,handHeight:hand.getBoundingClientRect().height,handColumn:view.getComputedStyle(track).flexDirection==='column'});
  if(!size)return;
  set('--table-card-height',size.height+'px');set('--table-card-width',size.width+'px');set('--table-utility-card-height',size.utilityHeight+'px');set('--table-utility-card-width',size.utilityWidth+'px');set('--table-hand-size',size.handHeight+'px');set('--table-hand-column-width',size.handWidth+'px');
  area.dataset.tabletopFit='screen';area.scrollTop=0;area.scrollLeft=0;
 }
 const schedule=()=>{if(stopped||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(fit);else fit();};
 const Observer=view.ResizeObserver||globalThis.ResizeObserver,observer=Observer?new Observer(schedule):null;
 for(const el of [stage,area,hand.querySelector('.hand-shelf-head'),root.querySelector('.tabletop-status')].filter(Boolean))observer?.observe(el);
 view.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('resize',schedule);fit();
 return ()=>{stopped=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();view.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('resize',schedule);for(const key of keys)root.style.removeProperty(key);};
}
