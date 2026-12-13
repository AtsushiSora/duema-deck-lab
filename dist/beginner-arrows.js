// Decorative tutorial pointers live outside card scrollers so they are not
// cropped, cannot intercept taps and never change the native action controls.
export function beginnerArrowPlacement(rect,bounds){
 const left=Math.max(rect.left,bounds.left),right=Math.min(rect.right,bounds.right),top=Math.max(rect.top,bounds.top),bottom=Math.min(rect.bottom,bounds.bottom),size=34;
 if(right-left<16||bottom-top<16)return null;
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max)),x=clamp((left+right-size)/2,bounds.left,bounds.right-size);
 if(top-bounds.top>=size)return{x,y:top-size+3,direction:'down'};
 if(bounds.bottom-bottom>=size)return{x,y:bottom-3,direction:'up'};
 if(left-bounds.left>=size)return{x:left-size+3,y:clamp((top+bottom-size)/2,bounds.top,bounds.bottom-size),direction:'right'};
 if(bounds.right-right>=size)return{x:right-3,y:clamp((top+bottom-size)/2,bounds.top,bounds.bottom-size),direction:'left'};
 return{x:clamp(left+2,bounds.left,bounds.right-size),y:top+2,direction:'down'};
}
export function bindBeginnerArrows(root,view=globalThis.window){
 const doc=root?.ownerDocument,targets=[...(root?.querySelectorAll?.('.beginner-highlight')||[])];
 if(!targets.length||!doc?.createElement||!view?.getComputedStyle)return()=>{};
 const layer=doc.createElement('div');layer.className='beginner-arrow-layer';layer.setAttribute('aria-hidden','true');root.append(layer);
 const arrows=targets.map(()=>{const el=doc.createElement('span');el.className='beginner-arrow';el.innerHTML='<svg viewBox="0 0 40 40" focusable="false" aria-hidden="true"><path d="M14 3h12v17h10L20 37 4 20h10Z"/></svg>';layer.append(el);return el;});
 let frame=null,stopped=false;
 const intersect=(a,b)=>({left:Math.max(a.left,b.left),right:Math.min(a.right,b.right),top:Math.max(a.top,b.top),bottom:Math.min(a.bottom,b.bottom)});
 function update(){
  frame=null;if(stopped)return;
  const v=view.visualViewport,bounds={left:v?.offsetLeft||0,top:v?.offsetTop||0,right:(v?.offsetLeft||0)+(v?.width||view.innerWidth),bottom:(v?.offsetTop||0)+(v?.height||view.innerHeight)},viewportBounds={...bounds};
  for(const el of root.querySelectorAll('.beginner-coach,.tabletop-status')){const r=el.getBoundingClientRect();if(r.height>0&&r.top<bounds.bottom)bounds.top=Math.max(bounds.top,r.bottom+3);}
  let shown=0;
  targets.forEach((el,i)=>{
   const arrow=arrows[i],r=el.getBoundingClientRect(),targetBounds=r.bottom<=bounds.top?viewportBounds:bounds;let clip=targetBounds;
   for(let p=el.parentElement;p&&p!==root;p=p.parentElement){const css=view.getComputedStyle(p),box=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(css.overflowX))clip={...clip,left:Math.max(clip.left,box.left),right:Math.min(clip.right,box.right)};if(/auto|scroll|hidden|clip/.test(css.overflowY))clip={...clip,top:Math.max(clip.top,box.top),bottom:Math.min(clip.bottom,box.bottom)};}
   const visible=intersect(r,clip),css=view.getComputedStyle(el),hit=visible.right>visible.left&&visible.bottom>visible.top?doc.elementFromPoint?.((visible.left+visible.right)/2,(visible.top+visible.bottom)/2):null;
   const obscured=hit&&hit!==el&&!el.contains?.(hit),placement=r.width>0&&r.height>0&&css.visibility!=='hidden'&&!obscured&&shown<3?beginnerArrowPlacement(visible,targetBounds):null;
   arrow.hidden=!placement;if(!placement)return;shown++;arrow.style.left=placement.x+'px';arrow.style.top=placement.y+'px';arrow.dataset.direction=placement.direction;
  });
 }
 const schedule=()=>{if(stopped||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(update);else update();};
 const Observer=view.ResizeObserver,observer=Observer?new Observer(schedule):null;for(const el of [...targets,...root.querySelectorAll('.beginner-coach,.tabletop-status')])observer?.observe(el);
 root.addEventListener?.('scroll',schedule,true);view.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('scroll',schedule);update();
 return()=>{stopped=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();root.removeEventListener?.('scroll',schedule,true);view.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('scroll',schedule);layer.remove();};
}
