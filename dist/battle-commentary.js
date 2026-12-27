import {battleStateBadgeHTML} from './battle-choice-summary.js?v=0.722.88';
import {escapeBattleText as esc} from './battle-interaction-ui.js';
// Local presentation only; never stored in a deck, room, battle or account snapshot.
export const CENTRAL_COMMENTARY_KEY='duema-central-commentary-v1';
export function readCentralCommentary(storage){try{return (storage??globalThis.localStorage)?.getItem(CENTRAL_COMMENTARY_KEY)==='on';}catch{return false;}}
export function saveCentralCommentary(enabled,storage){try{const target=storage??globalThis.localStorage;if(!target)return false;target.setItem(CENTRAL_COMMENTARY_KEY,enabled?'on':'off');return true;}catch{return false;}}
export function centralCommentaryToggleHTML(enabled=false){return `<button type="button" class="btn" data-action="battle-commentary-toggle" aria-pressed="${!!enabled}">中央実況 ${enabled?'ON':'OFF'}</button>`;}
export function centralCommentaryHTML({enabled=false,hidden=false,title='',message='',overviewControl='',kind='result'}={}){
 if(!enabled||hidden||!message)return '';
 // The header becomes a restore hint; announce the public event from its central location.
 const resolving=kind==='result'&&/効果|発動|唱え|トリガー|能力/.test(message);
 return `<aside class="battle-commentary"${resolving?' data-effect-result="true"':''} role="status" aria-live="polite" aria-atomic="true" aria-label="中央の実況"><small>${battleStateBadgeHTML(kind)} ${esc(title)}</small><strong>${esc(message)}</strong>${overviewControl?`<div class="battle-commentary-tools">${overviewControl}</div>`:''}</aside>`;
}
export function onlineCommentaryMessage(state,fallback=''){
 const items=state.feedback?.items||[],index=Math.max(0,Math.min(Number(state.feedback?.index)||0,items.length-1));
 // Both sources are the server's already projected public events, never raw game logs.
 return items[index]?.text||state.room?.events?.at(-1)?.text||fallback;
}
export function centralCommentaryPosition({field,panel,prompt,viewport}){
 const left=Math.max(field.left,viewport.left)+8,right=Math.min(field.right,viewport.right)-8,top=Math.max(field.top,viewport.top)+8,bottom=Math.min(field.bottom,viewport.bottom)-8;
 if(panel.width>right-left||panel.height>bottom-top)return null;
 const x=Math.max(left,Math.min((field.left+field.right-panel.width)/2,right-panel.width));
 let y=Math.max(top,Math.min((field.top+field.bottom-panel.height)/2,bottom-panel.height));
 if(prompt&&x<prompt.right+8&&x+panel.width>prompt.left-8&&y<prompt.bottom+8&&y+panel.height>prompt.top-8){
  const candidates=[prompt.top-8-panel.height,prompt.bottom+8].filter(v=>v>=top&&v+panel.height<=bottom).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
  if(candidates.length)y=candidates[0];
  else{
   const sides=[prompt.left-8-panel.width,prompt.right+8].filter(v=>v>=left&&v+panel.width<=right).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x));
   if(!sides.length)return null;return {x:sides[0],y};
  }
 }
 return {x,y};
}
export function bindCentralCommentary(root,view=globalThis){
 const panel=root?.querySelector?.('.battle-commentary'),parent=panel?.parentElement,field=parent?.querySelector?.('.manual-board-area,.online-board');
 if(!panel||!field)return ()=>{};
 const prompt=parent.querySelector('.battle-next-action');let frame=null,disposed=false;
 const fit=()=>{frame=null;if(disposed)return;const p=parent.getBoundingClientRect(),v=view.visualViewport;
  const area=field.getBoundingClientRect(),rail=field.querySelector?.('.guide-side')?.getBoundingClientRect?.();
  const place=()=>centralCommentaryPosition({field:rail&&rail.left-area.left>=panel.getBoundingClientRect().width+16?{left:area.left,top:area.top,right:rail.left,bottom:area.bottom}:area,panel:panel.getBoundingClientRect(),prompt:prompt?.getBoundingClientRect(),viewport:{left:v?.offsetLeft||0,top:v?.offsetTop||0,right:(v?.offsetLeft||0)+(v?.width||view.innerWidth),bottom:(v?.offsetTop||0)+(v?.height||view.innerHeight)}});
  panel.classList?.remove('is-compact');let position=place();
  // Short viewports still show a one-line announcement when its full text cannot fit.
  if(!position){panel.classList?.add('is-compact');position=place();}
  panel.style.visibility=position?'':'hidden';if(!position)return;
  panel.style.left=((position.x-p.left)/(p.width/(parent.offsetWidth||p.width)))+'px';panel.style.top=((position.y-p.top)/(p.height/(parent.offsetHeight||p.height)))+'px';panel.style.transform='none';
 };
 const schedule=()=>{if(disposed||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(fit);else fit();};
 const observer=view.ResizeObserver?new view.ResizeObserver(schedule):null;for(const node of[panel,parent,field,prompt].filter(Boolean))observer?.observe(node);
 const changes=prompt&&view.MutationObserver?new view.MutationObserver(schedule):null;changes?.observe(prompt,{attributes:true,attributeFilter:['style','class','hidden'],subtree:true});
 view.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('scroll',schedule);fit();
 return ()=>{disposed=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();changes?.disconnect();view.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('scroll',schedule);};
}
