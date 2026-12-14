import {escapeBattleText as esc} from './battle-interaction-ui.js';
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
const nextMovementHTML=()=>`<div class="battle-next-movement" role="group" aria-label="操作案内の位置を移動">${[['left','左','←'],['up','上','↑'],['down','下','↓'],['right','右','→']].map(([direction,label,arrow])=>`<button type="button" data-next-move="${direction}" aria-label="操作案内を${label}へ移動" title="${label}へ移動">${arrow}</button>`).join('')}</div>`;
export function nextActionPromptHTML(prompt,{prefix,context='',revision,disabled=false,hidden=false,overviewControl=''}={}){
 if(!prompt?.model||hidden)return '';
 const attrs=`data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`}`;
 const description='矢印ボタンや余白のドラッグで移動できます。枠にフォーカスすると矢印キーでも移動できます。';
 if(!prompt.open)return `<div class="battle-next-action is-collapsed" data-next-state="compact" tabindex="0" role="group" aria-label="次の操作の案内" aria-description="${description}${prompt.model.required?'必要な効果の選択が残っています。':''}"><button class="btn" data-next-compact-button data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>次の操作を開く</button>${overviewControl}${nextMovementHTML()}</div>`;
 return `<section class="battle-next-action" data-next-state="full" tabindex="0" aria-label="次の操作の案内" aria-description="${description}"><div class="battle-next-tools">${overviewControl}<button type="button" data-next-description aria-expanded="false">説明</button></div><p data-next-description-text hidden>${esc(prompt.model.description)}</p><div class="battle-next-buttons"><button class="btn primary" data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>${esc(prompt.model.label)} ›</button><button class="btn" data-action="${prefix}-next-board" ${attrs}>盤面に戻る</button></div>${nextMovementHTML()}</section>`;
}

// Presentation only: never persisted in a deck, battle, room or update backup.
// Full panels drag by blank space; the compact button distinguishes a tap from a drag.
export function createNextActionDrag(root,view=globalThis){
 let owner=null,position=null,panel=null,drag=null,observer=null,descriptionOpen=false,mode=null,blockedClick=null;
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
  return {x:(x+g.r.width/2-g.p.left)/g.p.width,y:(y+g.r.height/2-g.p.top)/g.p.height};
 }
 function description(){
  const text=panel?.querySelector?.('[data-next-description-text]'),button=panel?.querySelector?.('[data-next-description]');
  if(text)text.hidden=!descriptionOpen;if(button){button.setAttribute('aria-expanded',String(descriptionOpen));button.textContent=descriptionOpen?'説明を閉じる':'説明';}
 }
 function layout(){
  if(!panel)return;
  if(!position){panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('transform');}
  const g=geometry();if(!g)return;
  place(position?g.p.left+position.x*g.p.width-g.r.width/2:(g.area.left+g.area.right-g.r.width)/2,position?g.p.top+position.y*g.p.height-g.r.height/2:(g.area.top+g.area.bottom-g.r.height)/2,g);
 }
 function stop(cancel=false){
  if(!drag)return;const old=drag;drag=null;
  if(old.moved&&!cancel)blockedClick=panel;
  position=cancel?old.before:old.current;
  // A rerender or pointer cancellation may already have released capture.
  try{if(!old.handle.hasPointerCapture||old.handle.hasPointerCapture(old.id))old.handle.releasePointerCapture?.(old.id);}catch{}
  panel?.classList.remove('is-dragging');layout();
 }
 function down(e){
  blockedClick=null;
  if(!panel?.contains(e.target)||drag||e.isPrimary===false||e.button!==0)return;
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
 const up=e=>{if(drag?.id===e.pointerId)stop();},cancel=e=>{if(drag?.id===e.pointerId)stop(true);};
 function captureClick(e){if(blockedClick===panel&&panel?.contains(e.target)&&e.detail!==0){blockedClick=null;e.preventDefault();e.stopImmediatePropagation?.();e.stopPropagation?.();}}
 function click(e){
  if(!panel?.contains(e.target))return;
  const move=e.target.closest?.('[data-next-move]'),directions={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]},direction=move&&directions[move.dataset?.nextMove];
  if(Array.isArray(direction)){e.preventDefault();e.stopPropagation?.();stop(true);const g=geometry();if(g)position=place(g.r.left+direction[0]*32,g.r.top+direction[1]*32,g);return;}
  if(e.target.closest?.('[data-next-description]')){e.preventDefault();stop(true);descriptionOpen=!descriptionOpen;description();layout();}
 }
 function key(e){
  if(e.target!==panel)return;
  if(e.key==='Escape'){e.preventDefault();stop(true);return;}
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(e.key!=='Home'&&!directions[e.key])return;e.preventDefault();stop(true);
  if(e.key==='Home'){position=null;layout();return;}
  const g=geometry();if(g){const d=directions[e.key],step=e.shiftKey?48:16;position=place(g.r.left+d[0]*step,g.r.top+d[1]*step,g);}
 }
 const resize=()=>{stop();layout();};
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,lostpointercapture:cancel,click,keydown:key};
 root.addEventListener?.('click',captureClick,true);
 for(const [type,fn] of Object.entries(events))root.addEventListener?.(type,fn);
 view.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('scroll',resize);
 return {
  sync(nextOwner){
   stop(true);observer?.disconnect();observer=null;
   if(owner!==nextOwner){owner=nextOwner;position=null;descriptionOpen=false;mode=null;blockedClick=null;}
   panel=root.querySelector?.('.battle-next-action')||null;if(!panel)return;
   const nextMode=panel.dataset.nextState;if(nextMode==='compact'&&mode!=='compact')position=null;mode=nextMode;description();layout();
   if(view.ResizeObserver){observer=new view.ResizeObserver(resize);observer.observe(panel);observer.observe(panel.parentElement);const area=panel.parentElement.querySelector?.('.online-board')||panel.parentElement.querySelector?.('.manual-board-area');if(area)observer.observe(area);}
  },
  dispose(){stop(true);observer?.disconnect();root.removeEventListener?.('click',captureClick,true);for(const [type,fn] of Object.entries(events))root.removeEventListener?.(type,fn);view.removeEventListener?.('resize',resize);view.visualViewport?.removeEventListener?.('resize',resize);view.visualViewport?.removeEventListener?.('scroll',resize);panel=null;position=null;owner=null;mode=null;blockedClick=null;}
 };
}
