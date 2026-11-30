// Device-only presentation preference. Never stored in decks or battle snapshots.
const KEY='duema-battle-tabletop-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function readTabletopView(storage){try{return (storage??globalThis.localStorage)?.getItem(KEY)==='tabletop';}catch{return false;}}
export function saveTabletopView(enabled,storage){try{(storage??globalThis.localStorage)?.setItem(KEY,enabled?'tabletop':'normal');}catch{}return !!enabled;}
export function battleViewToggleHTML(enabled=false,{compact=false}={}){return `<button type="button" class="battle-view-toggle" data-action="battle-view-toggle" aria-pressed="${!!enabled}" aria-label="${enabled?'通常表示に戻す':'全画面・等倍表示に切り替える'}">${enabled?(compact?'通常':'通常表示へ'):'全画面・等倍'}</button>`;}
export function tabletopStatusHTML({title,message='',hint='',tools='',compact=false,detailAction=''}){const tag=detailAction?'button':'div',action=detailAction?` type="button" data-action="${esc(detailAction)}" aria-label="行動の説明を詳しく見る"`:'';return `<section class="tabletop-status${compact?' is-unified':''}" aria-label="対戦状況と表示切替"><${tag} class="tabletop-status-copy"${action}><strong>${esc(title)}</strong><span role="status" aria-live="polite">${esc(message)}</span>${hint?`<small>${esc(hint)}</small>`:''}</${tag}><div class="tabletop-tools">${tools}</div></section>`;}
export function tabletopUtilityHTML({own,deckCount,graveCount,graveArt='',graveAction=''}){const back='<img src="assets/home-card-back.jpg" alt="" draggable="false">';const deck=`<div class="tabletop-pile"><strong>山札 ${esc(deckCount)}</strong><span class="tabletop-card-back" aria-label="山札${esc(deckCount)}枚・非公開">${deckCount?back:'<span>0枚</span>'}</span></div>`,grave=`<div class="tabletop-pile"><strong>墓地 ${esc(graveCount)}</strong><button type="button" class="tabletop-grave-card" ${graveAction} aria-label="${own?'自分':'相手'}の墓地${esc(graveCount)}枚を見る">${graveArt||`<span>${graveCount?'墓地を見る':'0枚'}</span>`}</button></div>`;return `<div class="tabletop-piles">${own?deck+grave:grave+deck}</div>`;}
export function tabletopFieldHTML({own,mana,shields,creatures,utilities,heading='',count=0}){const battle=`<section class="tabletop-battle"><div class="tabletop-zone-heading"><strong>${own?'あなた':'相手'}のバトルゾーン ${count}体</strong><span>左右にスライド</span></div>${creatures}</section>`,utility=`<div class="tabletop-utility">${own?shields+utilities:utilities+shields}</div>`;return `<section class="tabletop-field ${own?'own-field':'opponent-field'}">${heading}${own?battle+utility+mana:mana+utility+battle}</section>`;}
export function captureTabletopScroll(root){return [...(root?.querySelectorAll?.('[data-tabletop-scroll]')||[])].map(el=>({key:el.dataset.tabletopScroll,left:el.scrollLeft,top:el.scrollTop}));}
export function restoreTabletopScroll(root,rows){const saved=new Map((rows||[]).map(row=>[row.key,row]));for(const el of root?.querySelectorAll?.('[data-tabletop-scroll]')||[]){const row=saved.get(el.dataset.tabletopScroll);if(row){el.scrollLeft=el.dataset.tabletopFit==='screen'?0:row.left;el.scrollTop=el.dataset.tabletopFit==='screen'?0:row.top;}}}

// Fit one common card size to the six board lanes and the hand, never to card count.
export function tabletopScreenSize({laneHeights=[],handTrackHeight=0,handHeight=0,handColumn=false}={}){
 if(laneHeights.length!==6||laneHeights.some(n=>!Number.isFinite(n)||n<=0)||!Number.isFinite(handTrackHeight)||handTrackHeight<=0)return null;
 const lane=Math.min(...laneHeights),available=handColumn?Math.min(lane,handTrackHeight):(lane*6+handTrackHeight)/7;
 const height=Math.max(1,Math.floor(Math.min(126,available)+.05)),width=height*5/7;
 return {height,width,handHeight:height+Math.max(0,handHeight-handTrackHeight),handWidth:Math.max(90,Math.min(130,width+18))};
}
export function bindTabletopScreen(root,{view=globalThis.window}={}){
 const board=root?.querySelector?.('.tabletop-board'),hand=root?.querySelector?.('.hand-shelf'),track=hand?.querySelector?.('.hand-shelf-cards');
 if(!board||!hand||!track||!root.style)return ()=>{};
 const area=board.closest('.manual-board-area')||board,stage=hand.parentElement,lanes=[...board.querySelectorAll('.play-creatures,.shield-tiles,.board-mana-cards')];
 let frame=null,stopped=false;const keys=['--table-viewport-height','--table-card-width','--table-card-height','--table-hand-size','--table-hand-column-width'];
 const set=(key,value)=>{if(root.style.getPropertyValue(key)!==value)root.style.setProperty(key,value);};
 const insideHeight=el=>{const s=view.getComputedStyle(el);return el.clientHeight-(parseFloat(s.paddingTop)||0)-(parseFloat(s.paddingBottom)||0);};
 function fit(){
  frame=null;if(stopped)return;
  const viewport=view.visualViewport,height=viewport&&(!viewport.scale||viewport.scale===1)?viewport.height:view.innerHeight;
  if(Number.isFinite(height)&&height>0)set('--table-viewport-height',Math.floor(height)+'px');
  const size=tabletopScreenSize({laneHeights:lanes.map(insideHeight),handTrackHeight:insideHeight(track),handHeight:hand.getBoundingClientRect().height,handColumn:view.getComputedStyle(track).flexDirection==='column'});
  if(!size)return;
  set('--table-card-height',size.height+'px');set('--table-card-width',size.width+'px');set('--table-hand-size',size.handHeight+'px');set('--table-hand-column-width',size.handWidth+'px');
  area.dataset.tabletopFit='screen';area.scrollTop=0;area.scrollLeft=0;
 }
 const schedule=()=>{if(stopped||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(fit);else fit();};
 const Observer=view.ResizeObserver||globalThis.ResizeObserver,observer=Observer?new Observer(schedule):null;
 for(const el of [stage,area,hand.querySelector('.hand-shelf-head'),root.querySelector('.tabletop-status')].filter(Boolean))observer?.observe(el);
 view.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('resize',schedule);fit();
 return ()=>{stopped=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();view.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('resize',schedule);for(const key of keys)root.style.removeProperty(key);};
}
