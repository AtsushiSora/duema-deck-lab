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
export function beginnerCaptionPlacement(arrow,bounds,size,obstacles=[]){
 const width=Math.min(size.width,bounds.right-bounds.left-8),height=size.height,clamp=(n,min,max)=>Math.max(min,Math.min(n,max)),center=arrow.x+17;
 const around=box=>[{x:center-width/2,y:box.bottom+6},{x:center-width/2,y:box.top-height-6},{x:box.right+6,y:arrow.y+17-height/2},{x:box.left-width-6,y:arrow.y+17-height/2}];
 const base=[...around({left:arrow.x,top:arrow.y,right:arrow.x+34,bottom:arrow.y+34}),...obstacles.flatMap(around)].map(p=>({x:clamp(p.x,bounds.left+4,bounds.right-width-4),y:clamp(p.y,bounds.top+4,bounds.bottom-height-4)}));
 const xs=[...new Set(base.map(p=>p.x))],ys=[...new Set(base.map(p=>p.y))],options=xs.flatMap(x=>ys.map(y=>({x,y})));
 const overlap=p=>obstacles.reduce((n,r)=>n+Math.max(0,Math.min(p.x+width,r.right+3)-Math.max(p.x,r.left-3))*Math.max(0,Math.min(p.y+height,r.bottom+3)-Math.max(p.y,r.top-3)),0);
 return options.map(p=>({...p,overlap:overlap(p),distance:(p.x+width/2-center)**2+2*(p.y+height/2-arrow.y-17)**2})).sort((a,b)=>a.overlap-b.overlap||a.distance-b.distance)[0];
}
export function bindBeginnerArrows(root,view=globalThis.window){
 const doc=root?.ownerDocument,targets=[...(root?.querySelectorAll?.('.beginner-highlight')||[])];
 if(!targets.length||!doc?.createElement||!view?.getComputedStyle)return()=>{};
 const layer=doc.createElement('div');layer.className='beginner-arrow-layer';layer.setAttribute('aria-hidden','true');root.append(layer);
 const captions=[],arrows=targets.map(target=>{const el=doc.createElement('span');el.className='beginner-arrow';el.innerHTML='<svg viewBox="0 0 40 40" focusable="false" aria-hidden="true"><path d="M14 3h12v17h10L20 37 4 20h10Z"/></svg>';layer.append(el);const caption=doc.createElement('span');caption.className='beginner-arrow-caption';caption.textContent=target.dataset?.beginnerCaption||'ここをタップ';layer.append(caption);captions.push(caption);return el;});
 let frame=null,stopped=false;
 const intersect=(a,b)=>({left:Math.max(a.left,b.left),right:Math.min(a.right,b.right),top:Math.max(a.top,b.top),bottom:Math.min(a.bottom,b.bottom)});
 function update(){
  frame=null;if(stopped)return;
  const v=view.visualViewport,bounds={left:v?.offsetLeft||0,top:v?.offsetTop||0,right:(v?.offsetLeft||0)+(v?.width||view.innerWidth),bottom:(v?.offsetTop||0)+(v?.height||view.innerHeight)},viewportBounds={...bounds};
  const obstacles=[...root.querySelectorAll('.beginner-coach,.tabletop-status')].map(el=>el.getBoundingClientRect()).filter(r=>r.height>0&&r.width>0);
  for(const r of obstacles)if(r.top<bounds.bottom)bounds.top=Math.max(bounds.top,r.bottom+3);
  const labelBoxes=[...obstacles,...new Set([...targets,...root.querySelectorAll('button')])].map(el=>el.getBoundingClientRect?el.getBoundingClientRect():el).filter(r=>r.width>0&&r.height>0),messages=new Set();let shown=0;
  targets.forEach((el,i)=>{
   const arrow=arrows[i],r=el.getBoundingClientRect(),targetBounds=r.bottom<=bounds.top?viewportBounds:bounds;let clip=targetBounds;
   for(let p=el.parentElement;p&&p!==root;p=p.parentElement){const css=view.getComputedStyle(p);if(css.display==='contents')continue;const box=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(css.overflowX))clip={...clip,left:Math.max(clip.left,box.left),right:Math.min(clip.right,box.right)};if(/auto|scroll|hidden|clip/.test(css.overflowY))clip={...clip,top:Math.max(clip.top,box.top),bottom:Math.min(clip.bottom,box.bottom)};}
   const visible=intersect(r,clip),css=view.getComputedStyle(el),hit=visible.right>visible.left&&visible.bottom>visible.top?doc.elementFromPoint?.((visible.left+visible.right)/2,(visible.top+visible.bottom)/2):null;
   const obscured=hit&&hit!==el&&!el.contains?.(hit),placement=r.width>0&&r.height>0&&css.visibility!=='hidden'&&!obscured&&shown<3?beginnerArrowPlacement(visible,targetBounds):null;
   const caption=captions[i];arrow.hidden=!placement;caption.hidden=true;if(!placement)return;shown++;arrow.style.left=placement.x+'px';arrow.style.top=placement.y+'px';arrow.dataset.direction=placement.direction;
   if(messages.has(caption.textContent))return;messages.add(caption.textContent);caption.hidden=false;const width=caption.offsetWidth||160,height=caption.offsetHeight||44,pos=beginnerCaptionPlacement(placement,viewportBounds,{width,height},[...labelBoxes,{left:placement.x,top:placement.y,right:placement.x+34,bottom:placement.y+34}]);caption.style.left=pos.x+'px';caption.style.top=pos.y+'px';labelBoxes.push({left:pos.x,top:pos.y,right:pos.x+width,bottom:pos.y+height});
  });
 }
 const schedule=()=>{if(stopped||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(update);else update();};
 const Observer=view.ResizeObserver,observer=Observer?new Observer(schedule):null;for(const el of [...targets,...captions,...root.querySelectorAll('.beginner-coach,.tabletop-status')])observer?.observe(el);
 const ModalObserver=view.MutationObserver,modalObserver=ModalObserver?new ModalObserver(schedule):null;for(const dialog of doc.querySelectorAll?.('dialog')||[])modalObserver?.observe(dialog,{attributes:true,attributeFilter:['open']});
 root.addEventListener?.('scroll',schedule,true);root.addEventListener?.('load',schedule,true);view.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('resize',schedule);view.visualViewport?.addEventListener?.('scroll',schedule);update();schedule();
 return()=>{stopped=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();modalObserver?.disconnect();root.removeEventListener?.('scroll',schedule,true);root.removeEventListener?.('load',schedule,true);view.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('resize',schedule);view.visualViewport?.removeEventListener?.('scroll',schedule);layer.remove();};
}
