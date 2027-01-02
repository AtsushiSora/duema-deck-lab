import {battleStateBadgeHTML} from './battle-choice-summary.js?v=0.722.88';
import {escapeBattleText as esc,chargeGuide} from './battle-interaction-ui.js';
import {readPromptPlacement,savePromptPlacement,promptPlacementSlot} from './battle-prompt-placement.js';
// Shortcuts use the current legal list, never inferred card costs or targets.
export function solePhaseMove(phase,actions){
 const kind=phase==='charge'?'skipCharge':phase==='main'?'toAttack':null;
 const a=actions?.length===1?actions[0]:null;
 return kind&&a?.kind===kind&&Number.isSafeInteger(a.id)&&a.id>=0?a:null;
}
// Keep the chooser for grave charges, costs and any nonstandard action.
export function optionalChargePass(phase,actions){
 if(phase!=='charge'||!actions?.some(a=>a.kind==='charge')||!actions.every(a=>a.kind==='skipCharge'||a.kind==='charge'&&(!a.origin||a.origin==='hand')))return null;
 const passes=actions.filter(a=>a.kind==='skipCharge');
 return solePhaseMove(phase,passes);
}
// Explicit secondary shortcut. Never skip an effect, alternate phase, or tutorial.
export function mainPass(phase,actions){
 if(phase!=='main'||!actions?.some(a=>a.kind==='play')||!actions.every(a=>['play','toAttack'].includes(a.kind)))return null;
 const move=solePhaseMove(phase,actions.filter(a=>a.kind==='toAttack'));
 return move&&actions.every(a=>a.player===move.player)?move:null;
}
export function singleAttack(actions,uid){
 const moves=actions.filter(a=>a.kind==='attack'&&a.uid===uid);
 return moves.length===1?moves[0]:null;
}
export function quickHandMove(phase,actions,uid,c){
 if(!uid||!c)return null;
 const moves=actions.filter(a=>a.uid===uid);
 if(moves.length!==1)return null;
 const a=moves[0];
 if(!Number.isSafeInteger(a.id)||a.id<0||a.origin&&a.origin!=='hand')return null;
 if(phase==='charge'&&a.kind==='charge')return {id:a.id,label:'マナへ'};
 if(phase!=='main'||a.kind!=='play'||a.face||a.baseUid||a.requiresMethod||a.alternative||a.freeSummon||a.g7Payment||a.g18Reducers||a.g26Reducers||c.evolution||c.neoEvolution||c.spellFace||c.twinpact||a.targetUids?.some(x=>x!==uid))return null;
 if(a.playType&&a.playType!==c.type)return null;
 const label=c.type==='creature'?'召喚':c.type==='spell'?'唱える':null;
 return label?{id:a.id,label}:null;
}
export function handTile({classes,inspect,body,badge,name,uid,quick,prompt,online}){
 if(!quick||!prompt?.token)return `<button class="${classes}" ${inspect}>${body}${badge}</button>`;
 const attrs=online?`data-revision="${esc(online.revision)}" data-context="${esc(online.context)}"`:'';
 return `<div class="${classes} quick-hand-tile">${body}<button type="button" class="quick-inspect" ${inspect}></button><span class="quick-slot"><button type="button" class="quick-use" data-action="${online?'online':'manual'}-quick-hand" data-uid="${esc(uid)}" data-index="${quick.id}" data-token="${esc(prompt.token)}" ${attrs} aria-label="${esc(name)}を${quick.label}${quick.label==='マナへ'?'置く':''}">${quick.label}</button></span></div>`;
}

// Only a single, target-free pass during an attack can be acknowledged here.
// A redirect, a real blocker or a simultaneous ability still opens the chooser.
export function soleDefensePass(actions){
 const a=actions?.length===1?actions[0]:null;
 return ['noBlock','skipDDDSummon','skipDragonTap','skipFight','skipDeploy'].includes(a?.kind)&&Number.isSafeInteger(a.id)&&a.id>=0&&
  !a.uid&&!a.target&&!a.baseUid&&!a.targetUids?.length?a:null;
}
export function soleTurnEnd(actions){
 const move=actions?.length===1?actions[0]:null;
 return move?.kind==='endTurn'&&Number.isSafeInteger(move.id)&&move.id>=0?move.id:null;
}
export function nextActionPromptModel({human=false,finished=false,spectator=false,payment=false,complete=false,tutorial=false,phase,decision=false,decisionTitle='',attacks=0,actions,grave}={}){
 if(!human||finished||spectator||payment||complete)return null;
 if(decision){
  const pass=phase==='attack'&&soleDefensePass(actions);
  if(pass&&['skipDragonTap','skipFight','skipDeploy'].includes(pass.kind)&&!tutorial)
   return {phase,required:true,passIndex:pass.id,label:({skipDragonTap:'タップせず進む',skipFight:'バトルせず進む',skipDeploy:'出さずに進む'})[pass.kind],description:pass.label||'対象がいないため、次の処理に進みます。'};
  if(pass?.kind==='skipDDDSummon')return {phase,required:true,passIndex:pass.id,label:'召喚せずに進む',description:'D・D・Dで召喚できないため、カードを元のゾーンに残します。'};
  if(pass?.kind==='noBlock')return {phase,required:true,passIndex:pass.id,label:pass.label||'ブロックしない',description:'このまま攻撃の処理を進めます。'};
  const order=actions?.length>1&&actions.every(a=>['orderEffect','orderEntry','orderTrigger','orderGS','battleWinOrder'].includes(a.kind));
  return {phase,required:true,effect:!!order||!!actions?.some(a=>['extended','effect','useTrigger','draw'].includes(a.kind)),
   label:order?'効果の順番を選ぶ':actions?.some(a=>a.kind==='useTrigger')?'S・トリガーを選ぶ':actions?.some(a=>a.kind==='summonDDD')?'D・D・Dの召喚を選ぶ':'次の処理を選ぶ',description:decisionTitle||'効果の選択が必要です。盤面を確認してから再開できます。'};
 }
 const step=solePhaseMove(phase,actions);
 if(step)return {phase,required:false,stepIndex:step.id,
  label:phase==='charge'?'マナを置かずに進む':'攻撃ステップへ',
  description:phase==='charge'?'マナに置けるカードがありません。':'今は使えるカードがありません。攻撃ステップに進みます。'};
 if(phase==='charge'){
  const charge=actions?chargeGuide(actions,grave):null;
  const pass=!tutorial&&optionalChargePass(phase,actions);
  return {phase,required:false,...(pass?{skipIndex:pass.id}:{}),label:charge&&!charge.hand&&!charge.buried?'マナを置かずに進む':'マナに置くカード',description:charge?.help||'マナに置くカードを選ぶか、置かずに進めます。'};
 }
 if(phase==='main'){
  const pass=!tutorial&&mainPass(phase,actions);
  return {phase,required:false,...(pass?{skipIndex:pass.id}:{}),freePlay:!tutorial&&!!actions?.some(a=>a.kind==='play'),label:'次の行動を選ぶ',description:'召喚・呪文を使うか、次のステップへ進むかを選べます。'};
 }
 if(phase==='attack'&&!attacks){
  const endIndex=soleTurnEnd(actions);
  if(endIndex!==null)return {phase,required:false,endIndex,label:'ターンを終了する',description:'今は攻撃できません。ターン終了時の効果があれば処理します。'};
 }
 if(phase==='attack')return {phase,required:false,label:attacks?'次の攻撃・終了を選ぶ':'ターン終了の操作を選ぶ',description:attacks?'攻撃できるカードや、ターン終了の操作を確認できます。':'今できる操作を確認します。必要な効果の処理は省略しません。'};
 return null;
}
export function observeNextActionPrompt(previous,{owner,checkpoint,group,model}){
 const sameOwner=previous?.owner===owner;
 if(sameOwner&&previous.checkpoint===checkpoint)return {...previous,model};
 // Respect a dismissed optional menu while the player is still in the
 // same main phase. A new decision or the only remaining step always wins.
 const stayClosed=sameOwner&&previous.group===group&&previous.model?.phase==='main'&&
  !previous.open&&previous.model.freePlay&&model?.freePlay;
 return {owner,checkpoint,group,model,token:globalThis.crypto.randomUUID(),open:!!model&&!stayClosed&&(!sameOwner||!previous.model||previous.group!==group||!model.required)};
}
export const matchesNextActionPrompt=(prompt,{owner,checkpoint,token})=>!!prompt?.model&&prompt.owner===owner&&prompt.checkpoint===checkpoint&&prompt.token===token;
export function consumeNextActionPrompt(prompt){return {...prompt,open:false,token:globalThis.crypto.randomUUID()};}
// Independent device-only preference: never enters decks, match snapshots or account data.
export const NEXT_ACTION_VISIBILITY_KEY='duema-next-action-visible-v1';
export function readNextActionVisibility(storage){try{return (storage??globalThis.localStorage)?.getItem(NEXT_ACTION_VISIBILITY_KEY)!=='off';}catch{return true;}}
export function saveNextActionVisibility(enabled,storage){try{const target=storage??globalThis.localStorage;if(!target)return false;target.setItem(NEXT_ACTION_VISIBILITY_KEY,enabled?'on':'off');return true;}catch{return false;}}
export function nextActionCollapseHTML(prompt,{prefix,context='',revision,hidden=false,disabled=false}={}){
 if(!prompt?.model||hidden)return '';
 const label=prompt.open?'操作を閉じる':'操作を開く';
 return `<button type="button" class="dock-primary battle-operation-collapse" data-action="${prefix}-next-${prompt.open?'board':'restore'}" data-next-header data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`} aria-label="${esc(label)}" aria-description="${esc(prompt.model.label)}" title="${esc(prompt.model.label)}"${!prompt.open&&disabled?' disabled':''}>${esc(label)}</button>`;
}
export function nextActionPromptHTML(prompt,{prefix,context='',revision,disabled=false,hidden=false,overviewControl=''}={}){
 if(!prompt?.model||!prompt.open||hidden)return '';
 const attrs=`data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`}`;
 const moveIndex=prompt.model.passIndex??prompt.model.endIndex??prompt.model.stepIndex,direct=moveIndex!=null;
 const primary=`${prefix}-next-${prompt.model.passIndex!=null?'pass':prompt.model.endIndex!=null?'end':direct?'phase':'open'}`;
 const index=direct?` data-index="${moveIndex}"`:'';
 const description='余白を指でドラッグして移動できます。枠にフォーカスすると矢印キーでも移動できます。';
 return `<section class="battle-next-action" data-next-state="full" data-placement="edge"${prompt.model.effect?' data-effect-choice="true"':''} tabindex="0" aria-label="次の操作の案内" aria-description="${description}"><div class="battle-next-tools">${battleStateBadgeHTML(prompt.model.effect?'effect':'waiting')}${overviewControl}<button type="button" data-next-description aria-expanded="false">説明</button></div><p data-next-description-text hidden>${esc(prompt.model.description)}</p><div class="battle-next-buttons"><button class="btn primary" data-action="${primary}"${index} ${attrs}${disabled?' disabled':''}>${esc(prompt.model.label)}${direct?'':' ›'}</button>${overviewControl&&prompt.model.skipIndex!=null?`<button class="btn" data-action="${prefix}-next-phase" data-index="${prompt.model.skipIndex}" ${attrs}${disabled?' disabled':''}>${prompt.model.phase==='main'?'攻撃ステップへ':'置かずに進む'}</button>`:`<button class="btn" data-action="${prefix}-next-board" ${attrs}>${prompt.model.required&&prompt.model.passIndex==null?'選択を保って盤面を見る':'盤面に戻る'}</button>`}</div></section>`;
}

// Presentation only: never persisted in a deck, battle, room or update backup.
// Full panels drag by blank space; the compact button distinguishes a tap from a drag.
export function createNextActionDrag(root,view=globalThis,{storage}={}){
 if(storage===undefined)try{storage=view.localStorage;}catch{storage=null;}
 const prefs=readPromptPlacement(storage);
 let owner=null,position=null,panel=null,drag=null,observer=null,descriptionOpen=false,mode=null,blockedClick=null,slot=null;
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
 }
 function layout(){
  if(!panel)return;
  if(!position){panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('transform');}
  const g=geometry();if(!g)return;
  const rail=panel.parentElement?.querySelector?.('.guide-board .guide-side')?.getBoundingClientRect?.();
  const edge=rail&&rail.left-g.left>=g.r.width?Math.min(g.area.right,rail.left):g.area.right;
  const commentary=panel.parentElement?.querySelector?.('.battle-commentary')?.getBoundingClientRect?.();
  const top=g.top+2,bottom=g.bottom-g.r.height-2;
  let autoY=panel.dataset.placement==='edge'?(panel.parentElement.querySelector?.('.can-drag-attack')?top:bottom):(g.area.top+g.area.bottom-g.r.height)/2;
  if(!position&&commentary?.height&&autoY<commentary.bottom+6&&autoY+g.r.height>commentary.top-6){
   if(bottom>=commentary.bottom+6)autoY=bottom;
   else if(top+g.r.height<=commentary.top-6)autoY=top;
  }
  place(position?g.area.left+position.x*g.area.width-g.r.width/2:(g.area.left+edge-g.r.width)/2,position?g.area.top+position.y*g.area.height-g.r.height/2:autoY,g);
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
  if(e.target.closest?.('[data-next-description]')){e.preventDefault();stop(true);descriptionOpen=!descriptionOpen;description();layout();}
 }
 function key(e){
  if(e.key==='Escape'&&panel?.contains(e.target)){e.preventDefault();stop(true);return;}
  if(e.target!==panel)return;
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(e.key!=='Home'&&!directions[e.key])return;e.preventDefault();stop(true);
  if(e.key==='Home'){position=null;remember();layout();return;}
  const g=geometry();if(g){const d=directions[e.key],step=e.shiftKey?48:16;position=place(g.r.left+d[0]*step,g.r.top+d[1]*step,g);remember();}
 }
 const resize=()=>{stop();if(panel){const nextSlot=promptPlacementSlot(root,view,mode);if(slot!==nextSlot){slot=nextSlot;position=prefs.positions[slot]||null;}}layout();};
 const suspend=()=>{stop(true);};
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,lostpointercapture:cancel,click,keydown:key};
 root.addEventListener?.('click',captureClick,true);
 for(const [type,fn] of Object.entries(events))root.addEventListener?.(type,fn);
 view.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('resize',resize);view.visualViewport?.addEventListener?.('scroll',resize);
 view.addEventListener?.('blur',suspend);root.ownerDocument?.addEventListener?.('visibilitychange',suspend);
 return {
  sync(nextOwner){
   stop(true);observer?.disconnect();observer=null;
   const changedOwner=owner!==nextOwner;
   if(changedOwner){owner=nextOwner;position=null;descriptionOpen=false;mode=null;blockedClick=null;}
   panel=root.querySelector?.('.battle-next-action')||null;if(!panel)return;
   const nextMode=panel.dataset.nextState,nextSlot=promptPlacementSlot(root,view,nextMode);if(changedOwner||slot!==nextSlot)position=prefs.positions[nextSlot]||null;slot=nextSlot;mode=nextMode;description();layout();
   if(view.ResizeObserver){observer=new view.ResizeObserver(resize);observer.observe(panel);observer.observe(panel.parentElement);const area=panel.parentElement.querySelector?.('.online-board')||panel.parentElement.querySelector?.('.manual-board-area');if(area)observer.observe(area);}
  },
  dispose(){stop(true);observer?.disconnect();root.removeEventListener?.('click',captureClick,true);for(const [type,fn] of Object.entries(events))root.removeEventListener?.(type,fn);view.removeEventListener?.('resize',resize);view.removeEventListener?.('blur',suspend);root.ownerDocument?.removeEventListener?.('visibilitychange',suspend);view.visualViewport?.removeEventListener?.('resize',resize);view.visualViewport?.removeEventListener?.('scroll',resize);panel=null;position=null;owner=null;mode=null;blockedClick=null;slot=null;}
 };
}
