import {escapeBattleText as esc} from './battle-interaction-ui.js';
import {readPromptPlacement,savePromptPlacement,promptPlacementSlot} from './battle-prompt-placement.js';
// Transient presentation state only. Opening or dismissing a prompt never supplies a game move.
export function nextActionPromptModel({human=false,finished=false,spectator=false,payment=false,complete=false,phase,decision=false,decisionTitle='',attacks=0}={}){
 if(!human||finished||spectator||payment||complete)return null;
 if(decision)return {phase,required:true,label:'次の処理を選ぶ',description:decisionTitle||'効果の選択が必要です。盤面を確認してから再開できます。'};
 if(phase==='charge')return {phase,required:false,label:'マナに置くカードを選ぶ',description:'手札を選ぶか、マナを置かずに進む操作を選べます。'};
 if(phase==='main')return {phase,required:false,label:'次の行動を選ぶ',description:'召喚・呪文を使うか、次のステップへ進むかを選べます。'};
 if(phase==='attack')return {phase,required:false,label:attacks?'次の攻撃・終了を選ぶ':'ターン終了の操作を選ぶ',description:attacks?'攻撃できるカードや、ターン終了の操作を確認できます。':'今できる操作を確認します。必要な効果の処理は省略しません。'};
 return null;
}
export function observeNextActionPrompt(previous,{owner,checkpoint,group,model}){
 const sameOwner=previous?.owner===owner;
 if(sameOwner&&previous.checkpoint===checkpoint)return {...previous,model};
 return {owner,checkpoint,group,model,token:globalThis.crypto.randomUUID(),open:!!model&&(!sameOwner||!previous.model||previous.group!==group||!model.required)};
}
export const matchesNextActionPrompt=(prompt,{owner,checkpoint,token})=>!!prompt?.model&&prompt.owner===owner&&prompt.checkpoint===checkpoint&&prompt.token===token;
export function consumeNextActionPrompt(prompt){return {...prompt,open:false,token:globalThis.crypto.randomUUID()};}
// Independent device-only preference: never enters decks, match snapshots or account data.
export const NEXT_ACTION_VISIBILITY_KEY='duema-next-action-visible-v1';
export function readNextActionVisibility(storage){try{return (storage??globalThis.localStorage)?.getItem(NEXT_ACTION_VISIBILITY_KEY)!=='off';}catch{return true;}}
export function saveNextActionVisibility(enabled,storage){try{const target=storage??globalThis.localStorage;if(!target)return false;target.setItem(NEXT_ACTION_VISIBILITY_KEY,enabled?'on':'off');return true;}catch{return false;}}
export function nextActionToggleHTML(enabled=true){return `<button type="button" class="btn battle-next-toggle" data-action="battle-next-toggle" aria-label="次の操作の案内を表示" aria-pressed="${enabled!==false}" title="中央の案内をオン・オフ"><span>案内</span><small>${enabled!==false?'ON':'OFF'}</small></button>`;}
export function nextActionCollapseHTML(prompt,{prefix,context='',revision,hidden=false,disabled=false}={}){
 if(!prompt?.model||hidden)return '';
 const label=prompt.open?'操作縮小':'操作を開く';
 return `<button type="button" class="dock-primary battle-operation-collapse" data-action="${prefix}-next-${prompt.open?'board':'open'}" data-next-header data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`} aria-label="${label}"${!prompt.open&&disabled?' disabled':''}>${label}</button>`;
}
const nextMovementToggleHTML=()=>'<button type="button" data-next-movement-toggle aria-expanded="false">位置調整</button>';
const nextMovementHTML=()=>`<div class="battle-next-movement" data-next-movement hidden role="group" aria-label="操作案内の位置を移動">${[['left','左','←'],['up','上','↑'],['down','下','↓'],['right','右','→']].map(([direction,label,arrow])=>`<button type="button" data-next-move="${direction}" aria-label="操作案内を${label}へ移動" title="${label}へ移動（長押しで連続移動）">${arrow}</button>`).join('')}</div>`;
export function nextActionPromptHTML(prompt,{prefix,context='',revision,disabled=false,hidden=false,overviewControl=''}={}){
 if(!prompt?.model||hidden)return '';
 const attrs=`data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`}`;
 const description='位置調整で矢印を表示し、長押しでも移動できます。余白のドラッグや、枠にフォーカスして矢印キーでも移動できます。';
 if(!prompt.open)return `<div class="battle-next-action is-collapsed" data-next-state="compact" tabindex="0" role="group" aria-label="次の操作の案内" aria-description="${description}${prompt.model.required?'必要な効果の選択が残っています。':''}"><button class="btn" data-next-compact-button data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>次の操作を開く</button><div class="battle-next-compact-tools">${overviewControl}${nextMovementToggleHTML()}</div>${nextMovementHTML()}</div>`;
 return `<section class="battle-next-action" data-next-state="full" tabindex="0" aria-label="次の操作の案内" aria-description="${description}"><div class="battle-next-tools">${overviewControl}<button type="button" data-next-description aria-expanded="false">説明</button>${nextMovementToggleHTML()}</div><p data-next-description-text hidden>${esc(prompt.model.description)}</p><div class="battle-next-buttons"><button class="btn primary" data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>${esc(prompt.model.label)} ›</button><button class="btn" data-action="${prefix}-next-board" ${attrs}>盤面に戻る</button></div>${nextMovementHTML()}</section>`;
}

// Presentation only: never persisted in a deck, battle, room or update backup.
// Full panels drag by blank space; the compact button distinguishes a tap from a drag.
export function createNextActionDrag(root,view=globalThis,{storage}={}){
 if(storage===undefined)try{storage=view.localStorage;}catch{storage=null;}
 const prefs=readPromptPlacement(storage),timerSet=view.setTimeout?.bind(view)||globalThis.setTimeout,timerClear=view.clearTimeout?.bind(view)||globalThis.clearTimeout;
 let owner=null,position=null,panel=null,drag=null,observer=null,descriptionOpen=false,mode=null,blockedClick=null,slot=null,hold=null,blockedMoveClick=null;
 const directions={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]};
 const remember=()=>{if(!storage||!slot)return;if(position)prefs.positions[slot]={...position};else delete prefs.positions[slot];savePromptPlacement(storage,prefs);};
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,Math.max(min,max)));
 function geometry(){
  const parent=panel?.parentElement;if(!parent)return null;
  const p=parent.getBoundingClientRect(),area=(parent.querySelector?.('.online-board')||parent.querySelector?.('.manual-board-area')||parent).getBoundingClientRect(),r=panel.getBoundingClientRect(),v=view.visualViewport;
  const left=Math.max(area.left,v?.offsetLeft||0)+6,top=Math.max(area.top,v?.offsetTop||0)+6;
  const right=Math.min(area.right,(v?.offsetLeft||0)+(v?.width||view.innerWidth)),bottom=Math.min(area.bottom,(v?.offsetTop||0)+(v?.height||view.innerHeight));
  if(!p.width||!p.height||!r.width||!r.height||right<=left||bottom<=top)return null;
  return {p,area,r,left,top,right:right-6,bottom:bottom-6,sx:p.width/(parent.offsetWidth||p.width),sy:p.height/(parent.offsetHeight||p.height)};
 }
 function place(x,y,g){
  x=clamp(x,g.left,g.right-g.r.width);y=clamp(y,g.top,g.bottom-g.r.height);
  panel.style.left=((x-g.p.left)/g.sx)+'px';panel.style.top=((y-g.p.top)/g.sy)+'px';panel.style.transform='none';
  return {x:(x+g.r.width/2-g.area.left)/g.area.width,y:(y+g.r.height/2-g.area.top)/g.area.height};
 }
 function description(){
  const text=panel?.querySelector?.('[data-next-description-text]'),button=panel?.querySelector?.('[data-next-description]');
  if(text)text.hidden=!descriptionOpen;if(button){button.setAttribute('aria-expanded',String(descriptionOpen));button.textContent=descriptionOpen?'説明を閉じる':'説明';}
  const movement=panel?.querySelector?.('[data-next-movement]'),toggle=panel?.querySelector?.('[data-next-movement-toggle]');
  if(movement)movement.hidden=!prefs.expanded;if(toggle){toggle.setAttribute('aria-expanded',String(prefs.expanded));toggle.textContent=prefs.expanded?'矢印を隠す':'位置調整';}
 }
 function layout(){
  if(!panel)return;
  if(!position){panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('transform');}
  const g=geometry();if(!g)return;
  place(position?g.area.left+position.x*g.area.width-g.r.width/2:(g.area.left+g.area.right-g.r.width)/2,position?g.area.top+position.y*g.area.height-g.r.height/2:(g.area.top+g.area.bottom-g.r.height)/2,g);
 }
 function stop(cancel=false){
  if(!drag)return;const old=drag;drag=null;
  if(old.moved&&!cancel)blockedClick=panel;
  position=cancel?old.before:old.current;
  // A rerender or pointer cancellation may already have released capture.
  try{if(!old.handle.hasPointerCapture||old.handle.hasPointerCapture(old.id))old.handle.releasePointerCapture?.(old.id);}catch{}
  panel?.classList.remove('is-dragging');layout();
  if(old.moved&&!cancel)remember();
 }
 function nudge(direction,step=32){const g=geometry();if(!g)return;position=place(g.r.left+direction[0]*step,g.r.top+direction[1]*step,g);}
 function finishHold(){
  if(!hold)return;const old=hold;hold=null;timerClear(old.timer);
  if(old.moved){blockedMoveClick=old.button;remember();}
  try{if(!old.button.hasPointerCapture||old.button.hasPointerCapture(old.id))old.button.releasePointerCapture?.(old.id);}catch{}
 }
 function repeatHold(current){if(hold!==current)return;current.moved=true;nudge(current.direction,16);current.timer=timerSet(()=>repeatHold(current),100);}
 function down(e){
  blockedClick=null;blockedMoveClick=null;
  if(!panel?.contains(e.target)||drag||hold||e.isPrimary===false||e.button!==0)return;
  const arrow=e.target.closest?.('[data-next-move]'),direction=arrow&&directions[arrow.dataset?.nextMove];
  if(Array.isArray(direction)&&prefs.expanded){hold={id:e.pointerId,button:arrow,direction,moved:false,timer:null};const current=hold;current.timer=timerSet(()=>repeatHold(current),400);try{arrow.setPointerCapture?.(e.pointerId);}catch{}return;}
  const control=e.target.closest?.('button,a,input,select,textarea,summary,[role="button"]'),compact=panel.dataset.nextState==='compact'&&control?.hasAttribute?.('data-next-compact-button');
  if(control&&!compact)return;
  const g=geometry();if(!g)return;if(!control)e.preventDefault();
  drag={id:e.pointerId,handle:panel,x:e.clientX,y:e.clientY,left:g.r.left,top:g.r.top,before:position,current:position,moved:false};
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;const g=geometry();if(!g)return;
  if(!drag.moved){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;drag.moved=true;panel.setPointerCapture?.(drag.id);panel.classList.add('is-dragging');}
  e.preventDefault();drag.current=place(drag.left+e.clientX-drag.x,drag.top+e.clientY-drag.y,g);
 }
 const up=e=>{if(hold?.id===e.pointerId)finishHold();if(drag?.id===e.pointerId)stop();},cancel=e=>{if(hold?.id===e.pointerId)finishHold();if(drag?.id===e.pointerId)stop(true);};
 function captureClick(e){if((blockedClick===panel&&panel?.contains(e.target)||blockedMoveClick&&e.target.closest?.('[data-next-move]')===blockedMoveClick)&&e.detail!==0){blockedClick=null;blockedMoveClick=null;e.preventDefault();e.stopImmediatePropagation?.();e.stopPropagation?.();}}
 function click(e){
  if(!panel?.contains(e.target))return;
  if(e.target.closest?.('[data-next-movement-toggle]')){e.preventDefault();e.stopPropagation?.();finishHold();stop(true);prefs.expanded=!prefs.expanded;savePromptPlacement(storage,prefs);description();layout();return;}
  const move=e.target.closest?.('[data-next-move]'),direction=move&&directions[move.dataset?.nextMove];
  if(Array.isArray(direction)){e.preventDefault();e.stopPropagation?.();finishHold();stop(true);nudge(direction);remember();return;}
  if(e.target.closest?.('[data-next-description]')){e.preventDefault();stop(true);descriptionOpen=!descriptionOpen;description();layout();}
 }
 function key(e){
  if(e.key==='Escape'&&panel?.contains(e.target)){e.preventDefault();finishHold();stop(true);return;}
  if(e.target!==panel)return;
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(e.key!=='Home'&&!directions[e.key])return;e.preventDefault();stop(true);
  if(e.key==='Home'){position=null;remember();layout();return;}
  const g=geometry();if(g){const d=directions[e.key],step=e.shiftKey?48:16;position=place(g.r.left+d[0]*step,g.r.top+d[1]*step,g);remember();}
 }
 const resize=()=>{finishHold();stop();if(panel){const nextSlot=promptPlacementSlot(root,view,mode);if(slot!==nextSlot){slot=nextSlot;position=prefs.positions[slot]||null;}}layout();};
 const suspend=()=>{finishHold();stop(true);};
 const contextmenu=e=>{if(panel?.contains(e.target)&&e.target.closest?.('[data-next-move]'))e.preventDefault();};
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,lostpointercapture:cancel,click,keydown:key,contextmenu};
 root.addEventListener?.('click',captureClick,true);
 for(const [type,fn] of Object.entries(events))root.addEventListener?.(type,fn);
 view.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('scroll',resize);
 view.addEventListener?.('blur',suspend);root.ownerDocument?.addEventListener?.('visibilitychange',suspend);
 return {
  sync(nextOwner){
   finishHold();stop(true);observer?.disconnect();observer=null;
   const changedOwner=owner!==nextOwner;
   if(changedOwner){owner=nextOwner;position=null;descriptionOpen=false;mode=null;blockedClick=null;blockedMoveClick=null;}
   panel=root.querySelector?.('.battle-next-action')||null;if(!panel)return;
   const nextMode=panel.dataset.nextState,nextSlot=promptPlacementSlot(root,view,nextMode);if(changedOwner||slot!==nextSlot)position=prefs.positions[nextSlot]||null;slot=nextSlot;mode=nextMode;description();layout();
   if(view.ResizeObserver){observer=new view.ResizeObserver(resize);observer.observe(panel);observer.observe(panel.parentElement);const area=panel.parentElement.querySelector?.('.online-board')||panel.parentElement.querySelector?.('.manual-board-area');if(area)observer.observe(area);}
  },
  dispose(){finishHold();stop(true);observer?.disconnect();root.removeEventListener?.('click',captureClick,true);for(const [type,fn] of Object.entries(events))root.removeEventListener?.(type,fn);view.removeEventListener?.('resize',resize);view.removeEventListener?.('blur',suspend);root.ownerDocument?.removeEventListener?.('visibilitychange',suspend);view.visualViewport?.removeEventListener?.('resize',resize);view.visualViewport?.removeEventListener?.('scroll',resize);panel=null;position=null;owner=null;mode=null;blockedClick=null;blockedMoveClick=null;slot=null;}
 };
}
