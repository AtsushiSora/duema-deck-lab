// Device-only scrolling hints. Does not read card identities or change game state.
export function trackOverflow(box,items,{vertical=false}={}){
 const start=vertical?'top':'left',end=vertical?'bottom':'right';
 const before=items.filter(r=>r[end]<=box[start]+1).length,after=items.filter(r=>r[start]>=box[end]-1).length;
 return {before,after,text:[before?`${vertical?'上':'左'}にあと${before}枚`:'',after?`${vertical?'下':'右'}にあと${after}枚`:''].filter(Boolean).join(' · ')};
}
const selected='[aria-pressed="true"][data-uid],[aria-pressed="true"][data-focus-key],.is-selected[data-uid]';
const key=el=>el.dataset?.uid||el.dataset?.focusKey;
export function captureBattleTrackSelection(root){return [...(root?.querySelectorAll?.('[data-tabletop-scroll]')||[])].flatMap(track=>[...(track.querySelectorAll?.(selected)||[])].map(x=>track.dataset.tabletopScroll+':'+key(x)));}
export function bindBattleTracks(root,{view=globalThis.window,previous=[]}={}){
 const tracks=[...(root?.querySelectorAll?.('[data-tabletop-scroll]')||[])].filter(x=>x.dataset.tabletopScroll!=='board');if(!tracks.length)return ()=>{};
 const cleanups=[],known=new Set(previous);let disposed=false,frame=null;
 const updateAll=()=>{frame=null;if(disposed)return;for(const update of updates)update();};
 const schedule=()=>{if(disposed||frame!==null)return;if(view?.requestAnimationFrame)frame=view.requestAnimationFrame(updateAll);else updateAll();};
 const updates=tracks.map((track,i)=>{
  const host=track.parentElement;if(!host||!track.ownerDocument?.createElement)return ()=>{};
  const hint=track.ownerDocument.createElement('span');hint.className='battle-track-hint';hint.id='battle-track-hint-'+i;hint.hidden=true;host.classList?.add('battle-track-host');host.appendChild(hint);
  const old=track.getAttribute('aria-describedby');track.setAttribute('aria-describedby',[old,hint.id].filter(Boolean).join(' '));
  const chosen=[...(track.querySelectorAll?.(selected)||[])].find(x=>!known.has(track.dataset.tabletopScroll+':'+key(x)));
  // Scroll the card lane only, never the page or another lane.
  if(chosen){const a=track.getBoundingClientRect(),b=chosen.getBoundingClientRect(),vertical=view?.getComputedStyle?.(track)?.flexDirection==='column';if(vertical){if(b.top<a.top)track.scrollTop-=a.top-b.top;else if(b.bottom>a.bottom)track.scrollTop+=b.bottom-a.bottom;}else{if(b.left<a.left)track.scrollLeft-=a.left-b.left;else if(b.right>a.right)track.scrollLeft+=b.right-a.right;}}
  const update=()=>{const box=track.getBoundingClientRect(),items=[...track.children].filter(x=>!x.hidden).map(x=>x.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0),vertical=view?.getComputedStyle?.(track)?.flexDirection==='column';const out=trackOverflow(box,items,{vertical});hint.textContent=out.text;hint.hidden=!out.text;};
  track.addEventListener?.('scroll',schedule,{passive:true});cleanups.push(()=>{track.removeEventListener?.('scroll',schedule);hint.remove();if(old===null)track.removeAttribute('aria-describedby');else track.setAttribute('aria-describedby',old);host.classList?.remove('battle-track-host');});return update;
 });
 const Observer=view?.ResizeObserver||globalThis.ResizeObserver,observer=Observer?new Observer(schedule):null;for(const x of tracks)observer?.observe(x);view?.addEventListener?.('resize',schedule);updateAll();
 return ()=>{disposed=true;if(frame!==null)view?.cancelAnimationFrame?.(frame);observer?.disconnect();view?.removeEventListener?.('resize',schedule);for(const cleanup of cleanups)cleanup();};
}
