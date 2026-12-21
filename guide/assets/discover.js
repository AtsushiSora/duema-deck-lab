import {normalize,escapeHTML as e} from './shared.js';
import {catalogData,matchingCards,searchKeys,defaultOrder} from './catalog.js';
import {notify} from './navigation.js';

const historyKey='guide.searchHistory.v1',presetsKey='guide.searchFilters.v1',viewKey='guide.resultsView.v1';
function read(key){
  try{
    const value=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(value))return value.filter(v=>typeof v==='string').slice(0,10);
  }catch{}
  return [];
}
function write(key,rows){
  try{localStorage.setItem(key,JSON.stringify(rows));return true}
  catch{notify('このブラウザでは保存できません。');return false}
}
function remember(q){
  q=q.trim();
  if(!q||q.length>200)return;
  const items=read(historyKey).filter(s=>normalize(s)!==normalize(q));
  try{localStorage.setItem(historyKey,JSON.stringify([q,...items].slice(0,10)))}catch{}
}

export function suggestions(cards,query){
  const keys=searchKeys(query);
  if(!keys.length)return [];
  const result=[];
  for(const card of matchingCards(cards,keys,true)){
    const name=normalize(card.name);
    const id=[card.id,card.number,...card.prints].find(p=>p&&keys.every(k=>name.includes(k)||normalize(p).includes(k)));
    if(!id)continue;
    // Keep the number when the user is searching for a particular printing.
    const edition=keys.some(k=>!name.includes(k));
    result.push({name:card.name,number:edition?id.toUpperCase():'',score:name===keys.join('')||keys.includes(normalize(id))?0:name.startsWith(keys[0])?1:2});
  }
  return result.sort((a,b)=>a.score-b.score).slice(0,5);
}

export function initSuggestions(form){
  const input=form.elements.q;
  const panel=document.createElement('div');
  panel.hidden=true;
  panel.className='suggestions';
  panel.id='suggestions';
  input.autocomplete='off';
  input.setAttribute('aria-controls',panel.id);
  input.closest('.search').after(panel);
  panel.parentElement.classList.add('search-host');
  let timer,revision=0;
  function close(){
    revision++;
    clearTimeout(timer);
    panel.hidden=true;
  }
  async function paint(){
    const current=++revision;
    const q=input.value.trim();
    if(!q){
      const words=read(historyKey);
      if(!words.length){close();return}
      panel.innerHTML='<div><b>最近の検索</b><button type="button" data-clear>履歴を消す</button></div>'+
        words.map(s=>'<button type="button" data-query="'+e(s)+'">'+e(s)+'</button>').join('');
    }else{
      let cards;
      try{cards=await catalogData()}catch{return}
      if(current!==revision||input.value.trim()!==q||document.activeElement!==input)return;
      panel.innerHTML=suggestions(cards,q).map(({name,number})=>
        '<button type="button" data-query="'+e(number||name)+'">'+e(name)+(number?' <small>'+e(number)+'</small>':'')+'</button>').join('');
    }
    panel.hidden=!panel.childElementCount;
  }
  input.addEventListener('focus',paint);
  input.addEventListener('input',event=>{
    close();
    if(!event.isComposing)timer=setTimeout(paint,140);
  });
  input.addEventListener('compositionend',()=>{close();timer=setTimeout(paint,140)});
  document.addEventListener('pointerdown',event=>{if(!panel.contains(event.target)&&event.target!==input)close()});
  document.addEventListener('focusin',event=>{if(event.target!==input&&!panel.contains(event.target))close()});
  form.addEventListener('keydown',event=>{
    if(panel.hidden||event.isComposing)return;
    if(event.key==='Escape'){input.focus();close();return}
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;
    const buttons=[...panel.querySelectorAll('[data-query]')];
    const i=buttons.indexOf(event.target);
    event.preventDefault();
    (buttons[i+(event.key==='ArrowDown'?1:-1)]||input).focus();
  });
  panel.onclick=event=>{
    const btn=event.target.closest('button');
    if(!btn)return;
    close();
    if(btn.hasAttribute('data-clear')){write(historyKey,[]);return}
    input.value=btn.dataset.query;
    form.requestSubmit();
  };
  form.addEventListener('submit',()=>{close();remember(input.value)});
  form.addEventListener('reset',close);
  // A visitor can focus and type while the module is still loading.
  if(document.activeElement===input)paint();
}

// Legacy bookmarks and saved conditions must not apply invisible filters.
export function catalogParams(query,form){
  const params=new URLSearchParams(query);
  const order=params.get('order');
  if(!order||![...form.elements.order.options].some(o=>o.value===order))params.delete('order');
  if(params.get('photos')==='1'&&!params.get('order')&&form.querySelector('option[value="photos"]'))params.set('order','photos');
  params.delete('photos');
  params.delete('guide');
  return params;
}

// The plain /cards/ URL already means all cards, newest debut first.
export function catalogSelection(form){
  const params=new URLSearchParams();
  for(const [k,v] of new FormData(form)){
    if(v&&!(k==='order'&&v===defaultOrder))params.set(k,v);
  }
  return params;
}

function presetLabel(form,query){
  const parts=[];
  for(const [k,v] of new URLSearchParams(query)){
    const field=form.elements.namedItem(k);
    if(!v||!field)continue;
    if(field.type==='checkbox')parts.push(field.closest('label').textContent.trim().split('（')[0]);
    else if(field.options)parts.push((k==='cost'?'コスト':'')+[...field.options].find(o=>o.value===v)?.text);
    else parts.push((({minPower:'最低パワー ',maxPower:'最高パワー ',race:'種族 '})[k]||'')+v);
  }
  return parts.join('・');
}
export function initResults(form,root){
  const list=document.getElementById('saved-filters');
  const save=document.getElementById('save-filter');
  function showSaved(){
    const presets=read(presetsKey);
    list.hidden=!presets.length;
    list.innerHTML='<summary>保存した条件（'+presets.length+'）</summary>'+presets.map((query,i)=>{
      query=catalogParams(query,form).toString();
      const label=e(presetLabel(form,query)||'すべてのカード');
      return '<div><a href="/cards/?'+e(query)+'">'+label+'</a><button type="button" class="sub" data-remove="'+i+'" aria-label="'+label+'を削除">削除</button></div>';
    }).join('');
    list.onclick=event=>{
      const btn=event.target.closest('[data-remove]');
      if(!btn)return;
      if(write(presetsKey,presets.filter((_,i)=>i!==Number(btn.dataset.remove))))showSaved();
    };
  }
  save.onclick=()=>{
    const params=catalogSelection(form);
    for(const [key,value] of [...params])value.trim()?params.set(key,value.trim()):params.delete(key);
    const query=params.toString();
    const presets=read(presetsKey);
    if(!query)return notify('検索語か条件を指定してください。');
    if(presets.includes(query))return notify('この条件は保存済みです。');
    if(presets.length>=10)return notify('保存は10件までです。不要な条件を削除してください。');
    if(write(presetsKey,[query,...presets])){showSaved();notify('検索条件を保存しました')}
  };
  showSaved();
  addEventListener('storage',event=>{if(!event.key||event.key===presetsKey)showSaved()});
  const views=document.querySelectorAll('[data-view]');
  function changeView(mode){
    root.classList.toggle('image-grid',mode!=='list');
    root.classList.toggle('album-grid',mode==='album');
    for(const button of views)button.setAttribute('aria-pressed',String(button.dataset.view===mode));
  }
  for(const button of views)button.onclick=()=>{
    changeView(button.dataset.view);
    try{localStorage.setItem(viewKey,button.dataset.view)}catch{}
  };
  let mode;
  try{mode=localStorage.getItem(viewKey)}catch{}
  changeView(mode==='list'||mode==='album'?mode:'grid');

  // Keep the exact card and viewport offset on this history entry, never on a fresh search.
  root.addEventListener('click',event=>{
    const link=event.target.closest('.tile');
    if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    remember(form.elements.q.value);
    const row=link.closest('.result-row');
    history.replaceState({id:row.querySelector('.bookmark').dataset.card,top:row.getBoundingClientRect().top,
      y:scrollY,expanded:!form.hidden},'');
  });
  function restore(){
    const pos=history.state;
    if(!pos?.id)return;
    if(pos.expanded&&form.hidden)document.getElementById('toggle-filters').click();
    requestAnimationFrame(()=>{
      const row=[...root.querySelectorAll('.bookmark')].find(b=>b.dataset.card===pos.id)?.closest('.result-row');
      scrollTo(0,row?scrollY+row.getBoundingClientRect().top-pos.top:pos.y);
      history.replaceState(null,'');
    });
  }
  addEventListener('pageshow',event=>{if(event.persisted)restore()});
  return restore;
}

// All print links remain in the HTML even when scripting is unavailable.
export function initSet(root){
  const toggle=root.querySelector('[data-stock-start]');
  toggle.onclick=async()=>{
    try{(await import('./collection.js')).toggleSetCounts(root)}
    catch{root.querySelector('[data-stock-message]').textContent='所持枚数を読み込めませんでした。'}
  };
  const tools=root.querySelector('#set-tools');
  const field=tools.querySelector('input'),civ=tools.querySelector('select'),section=tools.querySelector('[data-section]');
  const buttons=[...tools.querySelectorAll('[data-kind]')];
  const more=root.querySelector('.set-more'),clear=tools.querySelector('.set-status button');
  const rows=[...root.querySelectorAll('.set-item')].map(el=>({
    el,number:el.querySelector('[data-set-print]').dataset.setPrint,group:el.dataset.group,colors:el.dataset.civ.split(' '),
    text:normalize(el.querySelector('b').textContent+' '+el.querySelector('[data-set-print]').dataset.setPrint)
  }));
  const batch=12;
  const saved=history.state?.setFilter;
  const params=new URLSearchParams(location.search),requested=params.get('number');
  field.value=saved?.query??(rows.find(r=>r.number===requested)?.number||'');
  civ.value=saved?.civ||'';
  if(section){
    const deck=saved?.section??(field.value?'':params.get('deck'));
    section.value=[...section.options].some(o=>o.value===deck)?deck:'';
  }
  let kind=saved?.kind||'',limit=saved?.limit||batch;
  function update(){
    const words=field.value.trim().split(/\s+/).map(normalize);
    if(section)for(const block of tools.querySelectorAll('[data-for-section]'))block.hidden=block.dataset.forSection!==section.value;
    const matches=rows.filter(row=>(!section?.value||row.number.startsWith(section.value))&&(!kind||kind===row.group)&&(!civ.value||row.colors.includes(civ.value))&&words.every(w=>row.text.includes(w)));
    const visible=new Set(matches.slice(0,limit));
    for(const row of rows)row.el.hidden=!visible.has(row);
    for(const btn of buttons)btn.setAttribute('aria-pressed',String(kind===btn.dataset.kind));
    clear.hidden=!section?.value&&!kind&&!field.value&&!civ.value;
    tools.querySelector('[role=status]').textContent=matches.length?visible.size+' / '+matches.length+'件を表示':'該当するカードはありません';
    more.hidden=visible.size===matches.length;
    more.textContent='次の'+Math.min(batch,matches.length-visible.size)+'件を表示';
    return matches;
  }
  function save(){
    history.replaceState({...history.state,setFilter:{kind,query:field.value,civ:civ.value,section:section?.value,limit}},'');
  }
  function filter(){
    limit=batch;
    update();
  }
  field.oninput=filter;
  civ.onchange=filter;
  if(section)section.onchange=filter;
  for(const button of buttons)button.onclick=()=>{kind=button.dataset.kind;filter()};
  clear.onclick=()=>{if(section)section.value='';field.value=civ.value=kind='';filter();field.focus()};
  more.onclick=()=>{
    limit+=batch;
    const next=update()[limit-batch];
    next?.el.querySelector('a').focus({preventScroll:true});
  };
  root.addEventListener('click',event=>{if(event.target.closest('a'))save()});
  update();
  tools.hidden=false;
}

export function initArchive(root){
  const filters=root.querySelector('#archive-filters');
  const tabs=[...filters.querySelectorAll('[data-filter]')];
  const query=filters.querySelector('input'),year=filters.querySelector('select');
  const status=filters.querySelector('[role=status]'),more=root.querySelector('.set-more');
  const items=[...root.querySelectorAll('.set-link')].map(el=>({el,key:normalize(el.textContent)}));
  const batch=12;
  let kind='all',limit=batch;
  function update(){
    const terms=query.value.trim().split(/\s+/).map(normalize);
    let count=0;
    for(const {el,key} of items){
      const match=(kind==='all'||el.dataset.kind===kind)&&(!year.value||el.dataset.year===year.value)&&terms.every(t=>key.includes(t));
      el.hidden=!match||++count>limit;
    }
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.filter===kind));
    status.textContent=count?Math.min(limit,count)+' / '+count+'件を表示':'該当する商品がありません';
    more.hidden=count<=limit;
    more.textContent='さらに'+Math.max(0,Math.min(batch,count-limit))+'件を見る';
    const url=new URL(location.href);
    for(const [k,v] of Object.entries({kind:kind==='all'?'':kind,q:query.value.trim(),year:year.value})){
      if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
    }
    history.replaceState({...history.state,archiveLimit:limit},'',url);
  }
  function restore(){
    const params=new URLSearchParams(location.search);
    kind=tabs.find(t=>t.dataset.filter===params.get('kind'))?.dataset.filter||'all';
    query.value=params.get('q')||'';
    year.value=params.get('year')||'';
    if(!year.value)year.value='';
    limit=history.state?.archiveLimit||batch;
    update();
  }
  function resetLimit(){limit=batch;update()}
  for(const tab of tabs)tab.onclick=()=>{kind=tab.dataset.filter;resetLimit()};
  filters.querySelector('.set-status button').onclick=()=>{kind='all';query.value=year.value='';resetLimit()};
  for(const a of document.querySelectorAll('.yearbook [data-jump]'))a.onclick=event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey)return;
    event.preventDefault();
    kind='all';query.value='';year.value=a.dataset.jump;
    resetLimit();
    a.closest('details').open=false;
    year.focus({preventScroll:true});root.scrollIntoView({block:'start'});
  };
  query.oninput=resetLimit;
  year.onchange=resetLimit;
  more.onclick=()=>{
    const start=limit;
    limit+=batch;
    update();
    root.querySelectorAll('.set-link:not([hidden])')[start]?.focus({preventScroll:true});
  };
  filters.hidden=false;
  restore();
  window.addEventListener('popstate',restore);
}
