// Only public counts and public board UIDs/tap state. No card names, identities or RNG.
const count=v=>Array.isArray(v)?v.length:Number.isSafeInteger(v)&&v>=0?v:0;
export function resultSnapshot(players,revision=0){return {revision,players:players.map(p=>({hand:count(p.handCount??p.hand),mana:count(p.mana),grave:count(p.grave),shields:count(p.shieldCount??p.shields),battle:count(p.battle),board:(p.battle||[]).map(x=>({uid:x.uid,tapped:!!x.tapped})),manaState:(p.mana||[]).map(x=>({uid:x.uid,tapped:!!x.tapped}))}))};}
export function createResultCues({now=()=>Date.now()}={}){
 let owner=null,previous=null,current=null;
 return {observe(nextOwner,snapshot){
  if(owner!==nextOwner||!snapshot||snapshot.revision<(previous?.revision??0)){owner=nextOwner;previous=snapshot;current=null;return null;}
  const items=[];
  if(previous)for(let player=0;player<snapshot.players.length;player++){
   const a=previous.players[player],b=snapshot.players[player];if(!a)continue;
   for(const zone of ['hand','mana','grave','shields','battle'])if(b[zone]!==a[zone])items.push({player,zone,delta:b[zone]-a[zone]});
   for(const card of b.board)if(!a.board.some(x=>x.uid===card.uid))items.push({player,zone:'battle',uid:card.uid,label:'登場'});
   for(const [key,zone] of [['manaState','mana'],['board','battle']])for(const tapped of [true,false]){
    const n=b[key].filter(x=>a[key].some(y=>y.uid===x.uid&&y.tapped!==x.tapped)&&x.tapped===tapped).length;
    if(n)items.push({player,zone,label:`${n}枚${tapped?'タップ':'アンタップ'}`});
   }
  }
  previous=snapshot;if(items.length)current={items,at:now()};return current;
 }};
}
const zones={hand:'手札',mana:'マナ',grave:'墓地',shields:'シールド',battle:'場'};
export function resultCueLabels(cues,{now=Date.now()}={}){
 if(!cues||now-cues.at>=5000)return [];
 return cues.items.filter(x=>!(x.zone==='battle'&&x.delta>0&&cues.items.some(y=>y.player===x.player&&y.zone==='battle'&&y.uid))).map(x=>({...x,text:x.label||`${zones[x.zone]||'枚数'} ${x.delta>0?'+':''}${x.delta}`,age:Math.max(0,now-cues.at)}));
}
export function bindResultCues(root,cues,{seat=0,view=globalThis.window}={}){
 const items=resultCueLabels(cues);if(!items.length||!root?.querySelectorAll||!root.ownerDocument)return ()=>{};
 const doc=root.ownerDocument,layer=doc.createElement('div');layer.className='battle-result-layer';layer.setAttribute('aria-hidden','true');root.appendChild(layer);
 const candidates=[...root.querySelectorAll('[data-playback-zone],[data-action="zone-detail"],[data-action="online-zone"]')],cards=[...root.querySelectorAll('[data-visual-key],[data-action="online-card"]')];
 const visible=el=>{
  const r=el.getBoundingClientRect(),v=view.visualViewport;let box={left:Math.max(r.left,v?.offsetLeft||0),top:Math.max(r.top,v?.offsetTop||0),right:Math.min(r.right,(v?.offsetLeft||0)+(v?.width||view.innerWidth||Infinity)),bottom:Math.min(r.bottom,(v?.offsetTop||0)+(v?.height||view.innerHeight||Infinity))};
  if(!r.width||!r.height)return null;
  for(let p=el.parentElement;p&&p!==root;p=p.parentElement){const css=view.getComputedStyle?.(p);if(!css||css.display==='contents')continue;const b=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(css.overflowX))box={...box,left:Math.max(box.left,b.left),right:Math.min(box.right,b.right)};if(/auto|scroll|hidden|clip/.test(css.overflowY))box={...box,top:Math.max(box.top,b.top),bottom:Math.min(box.bottom,b.bottom)};}
  return box.right>box.left&&box.bottom>box.top?box:null;
 };
 const entries=items.slice(-16).map(item=>{
  const field=root.querySelector(item.player===seat?'.own-field':'.opponent-field');
  const ownHand=item.zone==='hand'&&item.player===seat?[...root.querySelectorAll('.hand-shelf')].find(visible):null;
  const fallback=item.zone==='hand'?field?.querySelector('.expanded-counts')||field?.querySelector('.guide-side'):field?.querySelector('.play-creatures');
  const target=ownHand||(item.uid?cards.find(el=>el.dataset.visualKey===`creature:${item.player}:${item.uid}`||el.dataset.uid===item.uid&&el.closest('.play-creatures')):candidates.find(el=>(el.dataset.playbackZone===`${item.player}:${item.zone}`||el.dataset.player===String(item.player)&&el.dataset.zone===item.zone)&&visible(el)))||fallback||field;
  if(!target||item.zone==='battle'&&item.uid&&target.closest?.('.is-attack-origin,.is-attack-destination'))return null;
  const chip=doc.createElement('span');chip.className='battle-result-cue';
  // Highlight only observable changes. A departure need not mean destruction.
  if(item.zone==='battle'&&item.uid)chip.setAttribute('data-event','enter');
  else if(item.zone==='battle'&&item.delta<0)chip.setAttribute('data-event','leave');
  else if(item.zone==='shields'&&item.delta<0)chip.setAttribute('data-event','shield');
  chip.textContent=item.text;chip.style.setProperty('--result-age',`-${item.age}ms`);layer.appendChild(chip);return {target,chip};
 }).filter(Boolean);
 let frame=null,stopped=false;
 const update=()=>{frame=null;if(stopped)return;const used=new Map(),v=view.visualViewport,left=v?.offsetLeft||0,top=v?.offsetTop||0,width=v?.width||view.innerWidth,height=v?.height||view.innerHeight;
  for(const {target,chip} of entries){const box=visible(target);chip.hidden=!box;if(chip.hidden)continue;const n=used.get(target)||0;used.set(target,n+1);if(n>=3){chip.hidden=true;continue;}chip.style.left=Math.max(left+4,Math.min(box.left+4,left+width-(chip.offsetWidth||90)-4))+'px';chip.style.top=Math.max(top+4,Math.min(box.top+4+n*18,top+height-(chip.offsetHeight||18)-4))+'px';}
 };
 const schedule=()=>{if(stopped||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(update);else update();};
 const observer=view.ResizeObserver?new view.ResizeObserver(schedule):null;for(const {target} of entries)observer?.observe(target);
 root.addEventListener('scroll',schedule,true);view.addEventListener('resize',schedule);view.visualViewport?.addEventListener('resize',schedule);view.visualViewport?.addEventListener('scroll',schedule);update();
 return()=>{stopped=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();root.removeEventListener('scroll',schedule,true);view.removeEventListener('resize',schedule);view.visualViewport?.removeEventListener('resize',schedule);view.visualViewport?.removeEventListener('scroll',schedule);layer.remove();};
}
