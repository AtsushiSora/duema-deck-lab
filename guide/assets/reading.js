import {pageSize} from './catalog.js';
import {printingPath} from './shared.js';
import {initRecent} from './navigation.js';

const sequence='guide.reading.v1';
export function rememberResults(root,cards,printing){
  // Every detail page already knows its neighbors in default catalogue order.
  root.onclick=event=>{
    if(!event.target.closest('.tile'))return;
    try{
      const order=cards?{items:cards.map(c=>[c.id,printing(c)])}:{catalog:true};
      sessionStorage.setItem(sequence,JSON.stringify({list:location.search,...order}));
    }catch{}
  };
}
export function initReading(picker){
  const get=id=>document.getElementById(id);
  const info=document.querySelector('.stats'),detail=info.parentElement,media=detail.querySelector('.card-media');
  const usage=info.querySelector('.tips'),decks=get('adoptions'),buy=get('printing');
  info.id='basic';usage.id='usage';
  usage.classList.add('box');info.after(usage);usage.after(decks);
  const tabs=get('read-tabs'),tools=document.querySelector('.compare-tools');
  tabs.hidden=false;
  // Keep secondary actions available across all tabs without pushing the artwork down.
  detail.after(tools);
  const panels=[info,usage,decks,buy];
  const links=[...tabs.querySelectorAll('a')];
  const recent=get('detail-recent');
  // Avoid fetching the full catalogue on short visits to a single card.
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(r=>r.isIntersecting))return;
      observer.disconnect();
      initRecent(recent);
    },{rootMargin:'320px'});
    observer.observe(recent.parentElement.querySelector('a.more[href="/cards/"]')||recent.parentElement);
  }else initRecent(recent);
  const head=picker.closest('label');
  const shared=get('edition-summary');
  media.append(shared);
  shared.append(head,get('copy-number').parentElement);
  const save=get('save-print');
  if(save)head.after(save);
  shared.hidden=false;
  // Use the same printing selector and tracked button, even after rotation.
  const actions=document.querySelector('.edition-actions');
  const anchor=document.createComment('edition-actions');
  actions.before(anchor);
  const phone=matchMedia('(max-width:760px)');
  const tab=()=>{
    let i=panels.findIndex(p=>'#'+p.id===location.hash);
    if(i<0)i=picker.value?0:3;
    panels.forEach((p,j)=>{
      p.hidden=j!==i;
      links[j].setAttribute('aria-current',i===j?'page':'false');
    });
    const gallery=get('gallery');
    if(i===0&&gallery&&!gallery.hidden&&phone.matches)gallery.after(actions);
    else anchor.after(actions);
    media.hidden=i===1||i===2;
    shared.hidden=media.hidden;
    if(!media.hidden){
      const active=get('edition-ad')?.querySelector('.ad')?.parentElement;
      if(active)get('edition-ad').scrollLeft=active.offsetLeft;
    }
  };
  function reveal(){
    tab();
    if(panels.some(p=>'#'+p.id===location.hash))tabs.scrollIntoView({block:'start'});
  }
  tab();
  phone.addEventListener('change',tab);
  addEventListener('hashchange',reveal);
  if(location.hash)requestAnimationFrame(reveal);
  for(const a of [...links,document.querySelector('.jump-edition')]){
    a.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();
      history.replaceState(history.state,'',a.hash);
      reveal();
    };
  }
  const gallery=get('gallery');
  if(gallery){
    const stage=gallery.querySelector('.photo-stage');
    const zoom=document.createElement('button');
    zoom.type='button';zoom.className='sub enlarge';zoom.textContent='画像を拡大';
    gallery.append(zoom);
    function toggle(on){
      gallery.classList.toggle('expanded',on);
      zoom.setAttribute('aria-pressed',String(on));
      zoom.textContent=on?'元のサイズ':'画像を拡大';
      const active=get('edition-ad').querySelector('.ad')?.parentElement;
      if(active)get('edition-ad').scrollLeft=active.offsetLeft;
    }
    function sync(){
      zoom.hidden=stage.hidden||!!stage.querySelector('[data-failed]:not(:empty)');
      if(zoom.hidden)toggle(false);
    }
    new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['data-failed','hidden'],subtree:true});
    zoom.onclick=()=>toggle(!gallery.classList.contains('expanded'));
    picker.addEventListener('change',()=>queueMicrotask(sync));
    sync();
  }
  const id=document.querySelector('.name-row .bookmark').dataset.card;
  const add=document.createElement('a');
  add.className='sub';
  add.textContent='デッキに追加';tools.append(add);
  const list=document.createElement('a');
  list.className='more';list.textContent='この1枚の不足・購入先を確認 →';
  buy.append(list);
  function selected(){
    list.hidden=add.hidden=!picker.value;
    add.href='/#add='+encodeURIComponent(id)+(picker.value&&picker.value!==id?'&print='+encodeURIComponent(picker.value):'');
    add.textContent='デッキに追加';
    if(picker.value)list.href='/decks/list/?collection=1#'+encodeURIComponent(picker.value)+':1';
  }
  picker.addEventListener('change',selected);selected();
  if('BroadcastChannel' in window&&globalThis.crypto?.randomUUID)add.onclick=event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    let channel;
    try{channel=new BroadcastChannel('decklab.editor.v1')}catch{return}
    event.preventDefault();
    const request=crypto.randomUUID(),print=picker.value,href=add.href;
    const timer=setTimeout(()=>{channel.close();location.assign(href)},750);
    channel.onmessage=({data})=>{
      if(data?.request!==request||!data.editor)return;
      clearTimeout(timer);
      channel.postMessage({request,editor:data.editor,id,print});
      channel.close();
      if(picker.value===print)add.textContent='編集画面のタブで追加を確認';
    };
    channel.postMessage({request,probe:true});
  };
  try{
    const {list,items,catalog}=JSON.parse(sessionStorage.getItem(sequence)||'{}');
    const nav=get('neighbor');
    const at=items?.findIndex(row=>row[0]===id);
    if(catalog?!nav.dataset.page:!(at>=0))return;
    function adjacent(delta){
      if(catalog)return delta<0?nav.dataset.previous:nav.dataset.next;
      const row=items[at+delta];
      return row&&/^[a-z0-9+$-]+$/i.test(row[0])?printingPath(...row):'';
    }
    nav.hidden=false;
    const url=new URL('/cards/',location.origin);
    url.search=list;
    url.searchParams.set('page',catalog?nav.dataset.page:1+Math.floor(at/pageSize));
    nav.querySelector('a').href=url.pathname+url.search;
    const [prev,next]=nav.querySelectorAll('button');
    prev.disabled=!adjacent(-1);next.disabled=!adjacent(1);
    function go(delta){
      const path=adjacent(delta);
      if(path)location.assign(path+location.hash);
    }
    prev.onclick=()=>go(-1);next.onclick=()=>go(1);
    let start;
    detail.addEventListener('touchstart',e=>{
      start=e.touches.length===1&&!e.target.closest('input,button,select,a,.card-media,summary,.tiles')?e.touches[0]:null;
    },{passive:true});
    detail.addEventListener('touchcancel',()=>{start=null});
    detail.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>75&&Math.abs(dx)>2*Math.abs(dy)&&!getSelection()?.toString())go(dx<0?1:-1);
    },{passive:true});
  }catch{}
}
