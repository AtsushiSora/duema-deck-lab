import {recentSummary,resultTile} from './shared.js';
import {quoteFor,watchQuotes} from './market.js';

// Share in-flight requests across visible rows. Only older pages lack a group number.
const photoLinks=new Map();
function loadPhotos(page){
  const url=page===undefined?'/photo-links.json':'/photo-links-'+page+'.json';
  if(photoLinks.has(url)){
    const cached=photoLinks.get(url);
    photoLinks.delete(url);photoLinks.set(url,cached);
    return cached;
  }
  // Limit retained markup even when a visitor pages through hundreds of prints.
  if(photoLinks.size>=24)photoLinks.delete(photoLinks.keys().next().value);
  const request=fetch(url).then(response=>{
    if(!response.ok)throw Error('photo links');
    return response.json();
  }).catch(error=>{if(photoLinks.get(url)===request)photoLinks.delete(url);throw error});
  photoLinks.set(url,request);
  return request;
}
// Only observe mounted tiles. Keep the issued markup inert while its exact
// store listing is sold out, without replacing the selected printing.
const mounted=new WeakMap();
let watching=false;
// Keep the pager still when a thumbnail disappears during a tap. The
// replacement is part of the card's detail target, never a store link.
function reservePhoto(slot){
  if(!slot.matches('#results .result-row > .list-photo'))return;
  const frame=document.createElement('div');
  frame.className='photo-missing';
  frame.setAttribute('aria-hidden','true');
  frame.dataset.cost=slot.parentElement.querySelector('.gem').textContent;
  frame.textContent='画像なし';
  slot.after(frame);
}
function dropPhoto(slot){
  reservePhoto(slot);
  slot.remove();
}
function paintPhoto(slot){
  const {url,template}=mounted.get(slot);
  const sold=!!quoteFor(slot.dataset.photo,url)?.soldOut;
  if(sold){
    if(!slot.hidden){
      reservePhoto(slot);
      slot.hidden=true;
      slot.classList.remove('list-photo','loaded');
      const link=slot.querySelector('a');
      if(link)template.content.append(link);
    }
  }else if(template.content.firstChild){
    if(slot.nextElementSibling?.matches('.photo-missing'))slot.nextElementSibling.remove();
    slot.hidden=false;
    slot.classList.add('list-photo');
    slot.prepend(template.content);
  }
}
function trackPhoto(slot,template){
  const url=new URL(template.content.querySelector('a').getAttribute('href')).searchParams.get('pc');
  const original=slot.closest('.buy-row')?template.content.querySelector('a').cloneNode(true):null;
  mounted.set(slot,{url,template,original});
  if(!watching){
    watching=true;
    watchQuotes(()=>{
      for(const el of document.querySelectorAll('[data-photo]'))if(mounted.has(el))paintPhoto(el);
    },{stockOnly:true});
  }
  paintPhoto(slot);
}
// The purchase list can only activate the unmodified, visible image for this store.
export function shoppingAd(slot,id,item){
  const entry=mounted.get(slot);
  if(!item||!entry?.original||entry.url!==item||slot.hidden||slot.dataset.photo!==id||quoteFor(id,item)?.soldOut)return null;
  const link=slot.querySelector('a[href]');
  return link?.isEqualNode(entry.original)&&slot.classList.contains('loaded')?link:null;
}
const observers=new WeakMap();
export function showPhotos(root){
  observers.get(root)?.disconnect();
  const slots=root.querySelectorAll('.list-photo:not(:has(a))');
  if(!slots.length)return;
  async function mount(slot){
    try{
      const source=(await loadPhotos(slot.dataset.photoPage))[slot.dataset.photo];
      if(!slot.isConnected||mounted.has(slot))return;
      if(!source){dropPhoto(slot);return}
      const template=document.createElement('template');
      template.innerHTML=source;
      const img=template.content.querySelector('img');
      img.onerror=()=>dropPhoto(slot);
      img.onload=()=>{slot.classList.add('loaded');if(img.naturalWidth<=1||img.naturalHeight<=1)dropPhoto(slot)};
      trackPhoto(slot,template);
    }catch{dropPhoto(slot)}
  }
  if(!window.IntersectionObserver){slots.forEach(mount);return}
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting){
      observer.unobserve(target);
      mount(target);
    }
  },{rootMargin:navigator.connection?.saveData?'0px':'110px 0px'});
  observers.set(root,observer);
  for(const slot of slots)observer.observe(slot);
}

// Favorites are per card. Only the recent history also remembers the chosen printing.
const key='guide.favoriteCards.v1';
function read(){
  try{
    const ids=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(ids))return new Set(ids.filter(id=>typeof id==='string'));
  }catch{}
  return new Set();
}
// Keep the original array of favorite card IDs readable by older clients.
const printKey='guide.favoritePrints.v1';
export function favoritePrints(){
  try{
    const rows=JSON.parse(localStorage.getItem(printKey));
    if(Array.isArray(rows))return new Map(rows.filter(r=>Array.isArray(r)&&r.length===2&&r.every(v=>typeof v==='string')));
  }catch{}
  return new Map();
}
export function savePrinting(id,printing){
  const map=favoritePrints();
  if(printing)map.set(id,printing);
  else map.delete(id);
  try{localStorage.setItem(printKey,JSON.stringify([...map]));return true}
  catch{notify('絵柄を保存できませんでした。');return false}
}
let ids=read();
export const savedIds=()=>ids;
export function paintBookmarks(){
  const resume=document.getElementById('saved-resume');
  if(resume){
    resume.hidden=!ids.size;
    resume.textContent='お気に入り（'+ids.size+'件）→';
  }
  for(const button of document.querySelectorAll('.bookmark')){
    button.hidden=false;
    button.setAttribute('aria-pressed',String(ids.has(button.dataset.card)));
  }
}
export function highlightSaved(active){
  for(const link of document.querySelectorAll('.dock a[href^="/cards/"]')){
    if(link.href.includes('?saved=1')===active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('.catalog-title h1').textContent=active?'お気に入り':'カード一覧';
  document.querySelector('.catalog-tools').hidden=active;
  document.getElementById('my-list').hidden=!active;
}
let timeout;
export function notify(message){
  clearTimeout(timeout);
  const feedback=document.querySelector('#feedback');
  feedback.textContent=message;
  timeout=setTimeout(()=>feedback.textContent='',2200);
}
export function initNavigation(){
  const back=document.querySelector('.guide-back');
  if(back){
    const internal=document.referrer&&new URL(document.referrer).origin===location.origin;
    const canGoBack=()=>window.navigation?.canGoBack??(internal&&history.length>1);
    const parent=document.querySelector('.crumb a:last-of-type')?.href;
    back.hidden=!canGoBack()&&!parent&&location.pathname!=='/guide/';
    back.onclick=()=>{
      const menu=document.querySelector('#menu[open]');
      if(menu){menu.open=false;return}
      if(canGoBack())history.back();
      else location.assign(parent||'/');
    };
  }
  const menu=document.querySelector('#menu');
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
  const detail=document.querySelector('.name-row .bookmark');
  const picker=document.getElementById('edition');
  if(detail&&picker&&picker.options.length>1){
    const save=document.createElement('button');
    save.className='sub';
    save.id='save-print';
    save.type='button';
    picker.closest('label').after(save);
    const sync=()=>{save.hidden=!ids.has(detail.dataset.card)||!picker.value;
      save.disabled=favoritePrints().get(detail.dataset.card)===picker.value;
      save.textContent=save.disabled?'お気に入りに保存した絵柄':'この絵柄でお気に入りを更新';
    };
    save.onclick=()=>{
      if(savePrinting(detail.dataset.card,picker.value))notify('お気に入りの絵柄を更新しました');
      sync();
    };
    document.addEventListener('favoriteschange',sync);
    picker.addEventListener('change',sync);
    queueMicrotask(sync);
  }
  function refresh(){
    ids=read();
    paintBookmarks();
    document.dispatchEvent(new Event('favoriteschange'));
  }
  addEventListener('storage',event=>{if(!event.key||event.key===key||event.key===printKey)refresh()});
  addEventListener('pageshow',event=>{if(event.persisted)refresh()});
  document.addEventListener('click',event=>{
    if(!menu.contains(event.target))menu.open=false;
    const button=event.target.closest('.bookmark');
    if(!button)return;
    const next=read(),id=button.dataset.card;
    if(!next.delete(id))next.add(id);
    try{
      localStorage.setItem(key,JSON.stringify([...next]));
    }catch{
      notify('このブラウザでは保存できません。');
      return;
    }
    const link=button.parentElement.querySelector('.tile,.spot-detail');
    const printing=button===detail?picker?.value:link&&new URL(link.href).searchParams.get('print')||id;
    const ok=savePrinting(id,next.has(id)?printing:null);
    refresh();
    if(ok)notify(next.has(id)?'お気に入りに追加しました':'お気に入りから外しました');
  });
  paintBookmarks();
  const strip=document.querySelector('.slides');
  if(!strip)return;
  const indicators=document.querySelector('.indicators');
  indicators.hidden=false;
  const dots=[...indicators.children];
  const update=()=>{
    const index=Math.round(strip.scrollLeft/strip.clientWidth);
    dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===index)));
  };
  dots.forEach((dot,i)=>dot.onclick=()=>strip.scrollTo({left:i*strip.clientWidth}));
  strip.addEventListener('scroll',update,{passive:true});
  update();
}

const recentKey='guide.recentCards.v1';
export function recentPrints(){
  try{
    const rows=JSON.parse(localStorage.getItem(recentKey));
    if(Array.isArray(rows))return new Map(rows.slice(0,10).filter(row=>
      Array.isArray(row)&&row.length===2&&row.every(s=>typeof s==='string')));
  }catch{}
  return new Map();
}
// Keep at most ten short descriptions for this tab. localStorage remains
// authoritative for the history and its exact printing selection.
const summaryKey='guide.recentSummaries.v1';
function tabSummaries(root,rows){
  const cards=new Map();
  try{
    const {stamp,items}=JSON.parse(sessionStorage.getItem(summaryKey)||'{}');
    if(!stamp||stamp!==root.dataset.catalog||!Array.isArray(items))return cards;
    for(const item of items.slice(0,10)){
      const print=rows.get(item?.id);
      if(!print||![item.name,item.civ,item.type,item.cost].every(v=>typeof v==='string'))continue;
      if(item.number!=null&&typeof item.number!=='string')continue;
      if(!Array.isArray(item.prints)||item.prints.length>1||(item.prints[0]??item.id)!==print)continue;
      if(!Array.isArray(item.photos)||item.photos.length>1)continue;
      if(item.photos.length&&(item.photos[0]!==print||!Number.isSafeInteger(item.photoPage)||item.photoPage<0))continue;
      cards.set(item.id,recentSummary(item,print));
    }
  }catch{}
  return cards;
}
function saveSummaries(root,rows,cards){
  if(!root.dataset.catalog)return;
  try{
    const items=[];
    for(const [id,print] of rows){
      const card=cards.get(id);
      if(card&&(id===print||card.prints.includes(print)))items.push(recentSummary(card,print));
    }
    sessionStorage.setItem(summaryKey,JSON.stringify({stamp:root.dataset.catalog,items}));
  }catch{}
}
export function rememberPrinting(id,printing){
  const rows=recentPrints();
  rows.delete(id);
  try{
    const entries=[[id,printing],...rows].slice(0,10);
    localStorage.setItem(recentKey,JSON.stringify(entries));
    const root=document.getElementById('detail-recent');
    if(!root?.dataset.summary)return;
    const card=JSON.parse(root.dataset.summary);
    if(card.id!==id||!Array.isArray(card.photos))return;
    const history=new Map(entries),cards=tabSummaries(root,history);
    cards.set(id,recentSummary(card,printing));
    saveSummaries(root,history,cards);
  }catch{}
}
export function initRecent(root){
  let catalog,revision=0;
  const strip=root.querySelector('.recent-strip');
  async function render(){
    const current=++revision;
    const rows=recentPrints();
    if(root.id==='detail-recent')rows.delete(document.querySelector('.name-row .bookmark')?.dataset.card);
    if(!rows.size){strip.replaceChildren();showPhotos(strip);root.hidden=true;return}
    try{
      const detail=root.id==='detail-recent';
      let cards=tabSummaries(root,rows);
      if(cards.size!==rows.size){
        // Older sessions and other tabs may have only the original ID pairs.
        catalog??=import('./catalog.js').then(m=>m.catalogData()).then(cards=>new Map(cards.map(c=>[c.id,c])));
        cards=await catalog;
        if(current!==revision)return;
        saveSummaries(root,recentPrints(),cards);
      }
      strip.innerHTML=[...rows].map(([id,printing])=>{
        const card=cards.get(id);
        return card&&(id===printing||card.prints.includes(printing))?resultTile(detail?{...card,photos:[]}:card,printing):'';
      }).join('');
      root.hidden=false;
      strip.scrollLeft=0;
      showPhotos(strip);
      paintBookmarks();
    }catch{
      catalog=null;
      if(current===revision)root.hidden=false;
    }
    if(!strip.childElementCount)strip.textContent='履歴を表示できませんでした。';
  }
  root.querySelector('.clear-recent').onclick=()=>{
    if(!confirm('最近見たカードの履歴を消しますか？ お気に入りと購入リストは残ります。'))return;
    try{localStorage.removeItem(recentKey)}catch{notify('履歴を削除できませんでした。');return}
    try{sessionStorage.removeItem(summaryKey)}catch{}
    render();
    notify('閲覧履歴を削除しました');
  };
  addEventListener('storage',event=>{
    if(!event.key||event.key===recentKey){
      if(!event.newValue)try{sessionStorage.removeItem(summaryKey)}catch{}
      render();
    }
  });
  addEventListener('pageshow',event=>{if(event.persisted)render()});
  render();
}

export function deckRecent(){
  const key='guide.recentDecks.v1',path=location.pathname;
  const panel=document.getElementById('deck-recent');
  const allowed=p=>typeof p==='string'&&/^\/decks\/(?:(?:meta|practice|winners)\/[a-z0-9_-]+|beginner|budget|starter|dm24-sd2)\/$/.test(p);
  const read=()=>{
    const entries=JSON.parse(localStorage.getItem(key)||'[]');
    return Array.isArray(entries)?entries.filter(r=>allowed(r?.path)&&typeof r.name==='string').slice(0,10):[];
  };
  if(!panel&&!allowed(path))return;
  function display(){
    try{
      const rows=read();
      if(!panel){
        const name=document.querySelector('h1')?.textContent;
        if(name)localStorage.setItem(key,JSON.stringify([{path,name},...rows.filter(r=>r.path!==path)].slice(0,10)));
        return;
      }
      panel.replaceChildren();panel.hidden=!rows.length;
      const list=document.createElement('details'),label=document.createElement('summary');
      label.textContent='最近見たデッキ（'+rows.length+'件）';
      list.append(label);
      for(const row of rows){
        const link=document.createElement('a');
        link.className='more';link.href=row.path;link.textContent=row.name;
        list.append(link);
      }
      const clear=document.createElement('button');
      clear.className='sub';clear.textContent='デッキの履歴を消す';
      clear.onclick=()=>{try{localStorage.removeItem(key);display()}catch{notify('履歴を削除できませんでした。')}};
      list.append(clear);
      const resume=document.createElement('a');
      resume.className='deck-continue';resume.href=rows[0].path;
      resume.textContent='続きから読む　'+rows[0].name.split('のデッキレシピ')[0]+' ›';
      panel.append(resume,list);
    }catch{if(panel)panel.hidden=true}
  }
  display();
  if(panel)window.addEventListener('storage',event=>{if(!event.key||event.key===key)display()});
  window.addEventListener('pageshow',event=>{if(event.persisted)display()});
}
