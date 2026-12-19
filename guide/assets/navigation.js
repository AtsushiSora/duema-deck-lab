import {resultTile} from './shared.js';

// Favorites are per card. Only the recent history also remembers the chosen printing.
const key='guide.favoriteCards.v1';
function read(){
  try{
    const ids=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(ids))return new Set(ids.filter(id=>typeof id==='string'));
  }catch{}
  return new Set();
}
let ids=read();
export const savedIds=()=>ids;
export function paintBookmarks(){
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
  document.querySelector('.catalog-title .more').hidden=active;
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
  const menu=document.querySelector('#menu');
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
  function refresh(){
    ids=read();
    paintBookmarks();
    document.dispatchEvent(new Event('favoriteschange'));
  }
  addEventListener('storage',event=>{if(!event.key||event.key===key)refresh()});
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
    refresh();
    notify(next.has(id)?'お気に入りに追加しました':'お気に入りから外しました');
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
export function rememberPrinting(id,printing){
  const rows=recentPrints();
  rows.delete(id);
  try{localStorage.setItem(recentKey,JSON.stringify([[id,printing],...rows].slice(0,10)))}catch{}
}
export function initRecent(root){
  let catalog,revision=0;
  const strip=root.querySelector('.recent-strip');
  async function render(){
    const current=++revision;
    const rows=recentPrints();
    if(!rows.size){strip.replaceChildren();root.hidden=true;return}
    try{
      catalog??=import('./catalog.js').then(m=>m.fetchCards()).then(cards=>new Map(cards.map(c=>[c.id,c])));
      const cards=await catalog;
      if(current!==revision)return;
      strip.innerHTML=[...rows].map(([id,printing])=>{
        const card=cards.get(id);
        return card&&(id===printing||card.prints.includes(printing))?resultTile(card,printing):'';
      }).join('');
      root.hidden=false;
      strip.scrollLeft=0;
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
    render();
    notify('閲覧履歴を削除しました');
  };
  addEventListener('storage',event=>{if(!event.key||event.key===recentKey)render()});
  addEventListener('pageshow',event=>{if(event.persisted)render()});
  render();
}
