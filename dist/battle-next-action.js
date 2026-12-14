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
const dragTools=(expanded=false)=>`<div class="battle-next-drag-tools"><button type="button" class="battle-next-drag-handle" data-next-drag aria-label="案内を移動（矢印キーで移動、Homeで中央へ）" title="ドラッグで移動・矢印キーでも移動できます">⠿ 移動</button>${expanded?'<button type="button" data-next-description aria-expanded="false">説明</button>':''}<button type="button" data-next-center aria-label="案内を中央に戻す">中央へ</button></div>`;
export function nextActionPromptHTML(prompt,{prefix,context='',revision,disabled=false,hidden=false}={}){
 if(!prompt?.model||hidden)return '';
 const attrs=`data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`}`;
 if(!prompt.open)return `<div class="battle-next-action is-collapsed">${dragTools()}<button class="btn" data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>${prompt.model.required?'必要な処理に戻る':'次の操作を開く'} ›</button></div>`;
 return `<section class="battle-next-action" aria-label="次の操作の案内">${dragTools(true)}<p data-next-description-text hidden>${esc(prompt.model.description)}</p><div class="battle-next-buttons"><button class="btn primary" data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>${esc(prompt.model.label)} ›</button><button class="btn" data-action="${prefix}-next-board" ${attrs}>盤面に戻る</button></div></section>`;
}

// Presentation only: never persisted in a deck, battle, room or update backup.
// A dedicated handle keeps taps on either action button out of the drag path.
export function createNextActionDrag(root,view=globalThis){
 let owner=null,position=null,panel=null,drag=null,observer=null,descriptionOpen=false;
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,Math.max(min,max)));
 function geometry(){
  const parent=panel?.parentElement;if(!parent)return null;
  const p=parent.getBoundingClientRect(),r=panel.getBoundingClientRect(),v=view.visualViewport;
  const left=Math.max(p.left,v?.offsetLeft||0)+6,top=Math.max(p.top,v?.offsetTop||0)+6;
  const right=Math.min(p.right,(v?.offsetLeft||0)+(v?.width||view.innerWidth)),bottom=Math.min(p.bottom,(v?.offsetTop||0)+(v?.height||view.innerHeight));
  if(!p.width||!p.height||!r.width||!r.height||right<=left||bottom<=top)return null;
  return {p,r,left,top,right:right-6,bottom:bottom-6,sx:p.width/(parent.offsetWidth||p.width),sy:p.height/(parent.offsetHeight||p.height)};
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
  place(position?g.p.left+position.x*g.p.width-g.r.width/2:g.r.left,position?g.p.top+position.y*g.p.height-g.r.height/2:g.r.top,g);
 }
 function stop(cancel=false){
  if(!drag)return;const old=drag;drag=null;
  position=cancel?old.before:old.current;
  // A rerender or pointer cancellation may already have released capture.
  try{if(!old.handle.hasPointerCapture||old.handle.hasPointerCapture(old.id))old.handle.releasePointerCapture?.(old.id);}catch{}
  panel?.classList.remove('is-dragging');layout();
 }
 function down(e){
  const handle=e.target.closest?.('[data-next-drag]');if(!handle||!panel?.contains(handle)||drag||e.isPrimary===false||e.button!==0)return;
  const g=geometry();if(!g)return;e.preventDefault();
  drag={id:e.pointerId,handle,x:e.clientX,y:e.clientY,left:g.r.left,top:g.r.top,before:position,current:position};
  handle.setPointerCapture?.(e.pointerId);panel.classList.add('is-dragging');
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;const g=geometry();if(!g)return;e.preventDefault();
  drag.current=place(drag.left+e.clientX-drag.x,drag.top+e.clientY-drag.y,g);
 }
 const up=e=>{if(drag?.id===e.pointerId)stop();},cancel=e=>{if(drag?.id===e.pointerId)stop(true);};
 function click(e){if(!panel?.contains(e.target))return;if(e.target.closest?.('[data-next-description]')){e.preventDefault();stop(true);descriptionOpen=!descriptionOpen;description();layout();return;}if(e.target.closest?.('[data-next-center]')){e.preventDefault();stop(true);position=null;layout();}}
 function key(e){
  if(!panel?.contains(e.target)||!e.target.closest?.('[data-next-drag]'))return;
  if(e.key==='Escape'){e.preventDefault();stop(true);return;}
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(e.key!=='Home'&&!directions[e.key])return;e.preventDefault();stop(true);
  if(e.key==='Home'){position=null;layout();return;}
  const g=geometry();if(g){const d=directions[e.key],step=e.shiftKey?48:16;position=place(g.r.left+d[0]*step,g.r.top+d[1]*step,g);}
 }
 const resize=()=>{stop();layout();};
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,lostpointercapture:cancel,click,keydown:key};
 for(const [type,fn] of Object.entries(events))root.addEventListener?.(type,fn);
 view.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('scroll',resize);
 return {
  sync(nextOwner){
   stop(true);observer?.disconnect();observer=null;
   if(owner!==nextOwner){owner=nextOwner;position=null;descriptionOpen=false;}
   panel=root.querySelector?.('.battle-next-action')||null;if(!panel)return;description();layout();
   if(view.ResizeObserver){observer=new view.ResizeObserver(resize);observer.observe(panel);observer.observe(panel.parentElement);}
  },
  dispose(){stop(true);observer?.disconnect();for(const [type,fn] of Object.entries(events))root.removeEventListener?.(type,fn);view.removeEventListener?.('resize',resize);view.visualViewport?.removeEventListener?.('resize',resize);view.visualViewport?.removeEventListener?.('scroll',resize);panel=null;position=null;owner=null;}
 };
}
