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
   for(const [key,zone] of [['manaState','mana'],['board','battle']]){
    const old=new Map(a[key].map(x=>[x.uid,x.tapped]));
    let arrived=0,taps=0,untaps=0;
    for(const card of b[key]){
     if(!old.has(card.uid)){
      if(zone==='battle'){
       arrived++;
       items.push({player,zone,uid:card.uid,label:'登場'});
      }
     }else if(old.get(card.uid)!==card.tapped){
      if(card.tapped)taps++;else untaps++;
     }
    }
    // A swap is invisible to a net count. Describe the visible change,
    // without guessing which removal, replacement or evolution caused it.
    const left=a[key].length+arrived-b[key].length;
    if(arrived&&left>0){
     const delta=items.find(x=>x.player===player&&x.zone===zone&&x.delta<0);
     const label=left+'枚が場を離れた';
     if(delta)delta.label=label;
     else items.push({player,zone,label,event:'leave'});
    }
    if(taps)items.push({player,zone,label:taps+'枚タップ',event:'tap'});
    if(untaps)items.push({player,zone,label:untaps+'枚アンタップ',event:'untap'});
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
  if(item.event)chip.setAttribute('data-event',item.event);
  else if(item.zone==='battle'&&item.uid)chip.setAttribute('data-event','enter');
  else if(item.zone==='battle'&&item.delta<0)chip.setAttribute('data-event','leave');
  else if(item.zone==='shields'&&item.delta<0)chip.setAttribute('data-event','shield');
  chip.textContent=item.text;chip.style.setProperty('--result-age',`-${item.age}ms`);layer.appendChild(chip);return {target,chip};
 }).filter(Boolean);
 let frame=null,stopped=false;
 const update=()=>{frame=null;if(stopped)return;const used=new Map(),v=view.visualViewport,left=v?.offsetLeft||0,top=v?.offsetTop||0,width=v?.width||view.innerWidth,height=v?.height||view.innerHeight;
  const boxes=new Map(),placed=[];
  // Read all geometry before writing positions. Offscreen labels can
  // become visible again when the player pans or zooms the board.
  for(const entry of entries){
   const {target,chip}=entry;
   if(!boxes.has(target))boxes.set(target,visible(target));
   const box=boxes.get(target),n=used.get(target)||0;
   if(!box||n>=3){placed.push({chip});continue;}
   const w=chip.offsetWidth||entry.width||90,h=chip.offsetHeight||entry.height||22;
   entry.width=w;entry.height=h;
   const x=Math.max(left+4,Math.min(box.left+4,left+width-w-4));
   let y=Math.max(top+4,Math.min(box.top+4,top+height-h-4));
   const collides=()=>placed.find(r=>r.box&&x<r.x+r.w+2&&r.x<x+w+2&&y<r.y+r.h+2&&r.y<y+h+2);
   let hit;
   while((hit=collides()))y=hit.y+hit.h+2;
   if(y+h>top+height-4||y>=box.bottom){placed.push({chip});continue;}
   used.set(target,n+1);placed.push({chip,box,x,y,w,h});
  }
  for(const {chip,box,x,y} of placed){
   chip.hidden=!box;
   if(box){chip.style.left=x+'px';chip.style.top=y+'px';}
  }
 };
 const schedule=()=>{if(stopped||frame!==null)return;if(view.requestAnimationFrame)frame=view.requestAnimationFrame(update);else update();};
 const observer=view.ResizeObserver?new view.ResizeObserver(schedule):null;for(const {target} of entries)observer?.observe(target);
 root.addEventListener('scroll',schedule,true);view.addEventListener('resize',schedule);view.visualViewport?.addEventListener('resize',schedule);view.visualViewport?.addEventListener('scroll',schedule);update();
 return()=>{stopped=true;if(frame!==null)view.cancelAnimationFrame?.(frame);observer?.disconnect();root.removeEventListener('scroll',schedule,true);view.removeEventListener('resize',schedule);view.visualViewport?.removeEventListener('resize',schedule);view.visualViewport?.removeEventListener('scroll',schedule);layer.remove();};
}
