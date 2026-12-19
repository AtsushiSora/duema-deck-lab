// Store canonical card IDs only. Editions and purchase links stay independent.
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
}
export function initNavigation(){
  const menu=document.querySelector('#menu');
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.open){
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
  let timeout;
  const feedback=document.querySelector('#feedback');
  function notify(message){
    clearTimeout(timeout);
    feedback.textContent=message;
    timeout=setTimeout(()=>feedback.textContent='',2200);
  }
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
