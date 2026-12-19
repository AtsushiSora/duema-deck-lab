import {dailySpots, resultTile, editionLinks, matchedPrinting, resolvePrinting} from './shared.js';
import {initNavigation,paintBookmarks,savedIds,highlightSaved} from './navigation.js';
// Inert templates prevent loading ad images for unselected cards.
const spotlight=document.querySelector('.spotlight');
if(spotlight){
  const group=name=>spotlight.querySelectorAll('template[data-spot="'+name+'"]');
  const slots=spotlight.querySelector('.spots');
  // Reserve the ranked printing even when another edition is in a regular pool.
  const sales=group('sales');
  const cardId=t=>t.content.querySelector('.bookmark').dataset.card;
  const rankedId=sales.length?cardId(sales[0]):null;
  const pools=['winner','frequent','recent'].map(name=>[...group(name)].filter(t=>cardId(t)!==rankedId));
  const now=Date.now();
  const picks=dailySpots([...pools,sales],now);
  const reserve=sales.length&&dailySpots(pools,now).find(t=>!picks.includes(t));
  for(const template of picks){
    const spot=template.content.firstElementChild;
    spot.dataset.group=template.dataset.spot;
    slots.append(spot);
    watchSpot(spot,template.dataset.spot==='sales'&&reserve);
  }
  spotlight.hidden=!slots.childElementCount;
}
initNavigation();
const get=id=>document.getElementById(id);
function watchImage(ad,regularLink,onFailure){
  const image=ad.querySelector('img');
  if(!image){if(regularLink)regularLink.hidden=true;return}
  const update=()=>{
    if(!ad.isConnected)return;
    const ok=image.naturalWidth>1&&image.naturalHeight>1;
    ad.hidden=!ok;
    if(regularLink){
      regularLink.hidden=ok;
      if(!ok)onFailure();
    }
    if(!ok&&!regularLink){
      const notice=document.createElement('p');
      notice.className='muted';
      notice.textContent='商品画像を表示できません。上のメーカー情報から仕様をご確認ください。';
      ad.after(notice);
    }
  };
  if(regularLink)regularLink.hidden=true;
  if(image.complete)update();
  else{
    image.addEventListener('load',update,{once:true});
    image.addEventListener('error',update,{once:true});
  }
}
for(const ad of document.querySelectorAll('article .ad'))watchImage(ad);
function watchSpot(spot,reserve){
  const image=spot.querySelector('img');
  const section=spot.closest('.spotlight');
  const check=()=>{
    if(image&&image.naturalWidth>1&&image.naturalHeight>1)return;
    // Try one regular candidate only when the ranked image itself is unavailable.
    if(reserve){
      const replacement=reserve.content.firstElementChild;
      replacement.dataset.group=reserve.dataset.spot;
      spot.replaceWith(replacement);
      paintBookmarks();
      watchSpot(replacement);
      return;
    }
    spot.remove();
    if(!section.querySelector('.spot'))section.hidden=true;
  };
  if(!image||image.complete)check();
  else{
    image.addEventListener('load',check,{once:true});
    image.addEventListener('error',check,{once:true});
  }
}
const picker=get('edition');
if(picker){
  const products=JSON.parse(get('products').textContent);
  const number=()=>picker.selectedOptions[0].dataset.number||picker.value;
  const copy=get('copy-number');
  const versions=[...picker.options].map(o=>({id:o.value,number:o.dataset.number}));
  const initial=resolvePrinting(versions,new URL(location.href).searchParams.getAll('print'));
  if(!initial){
    const placeholder=new Option('収録番号を選んでください','');
    placeholder.disabled=true;
    picker.prepend(placeholder);
    picker.disabled=false;
    picker.setAttribute('aria-describedby','chosen');
    get('current-print').textContent='収録版を確認';
    get('chosen').textContent='指定された版が見つかりません。収録番号を選び直してください。';
    get('official').hidden=true;
    get('number').parentElement.hidden=true;
    get('product').removeAttribute('href');
  }
  picker.value=initial;
  copy.onclick=async()=>{
    const id=picker.value;
    try{
      await navigator.clipboard.writeText(number().toUpperCase());
      if(id===picker.value)get('chosen').textContent='コピーしました';
    }catch{get('chosen').textContent='長押しでコピー　'+number().toUpperCase()}
  };
  function change(){
    if(!picker.value)return;
    copy.hidden=false;
    get('official').hidden=false;
    get('number').parentElement.hidden=false;
    get('product').hidden=false;
    picker.disabled=versions.length===1;
    picker.removeAttribute('aria-describedby');
    picker.querySelector('option[value=""]')?.remove();
    const id=picker.value, product=products[id];
    const source=picker.selectedOptions[0].dataset.reference;
    const links=editionLinks(get('card-name').textContent,number(),product,source);
    get('official').textContent=source?'このカードの出典を確認 ↗':'公式で絵柄・能力を確認 ↗';
    for(const key of Object.keys(links))get(key).href=links[key];
    get('product').textContent=product?'楽天市場でこの版の商品を見る ↗':'楽天市場でこの版を検索 ↗';
    get('number').textContent=number().toUpperCase();
    get('current-print').textContent=number().toUpperCase();
    get('chosen').textContent=number().toUpperCase();
    get('fallback').hidden=true;
    // A template keeps other editions from requesting tracking images.
    const slot=get('edition-ad');
    if(slot){
      slot.replaceChildren();
      const selected=[...document.querySelectorAll('template[data-image]')].find(t=>t.dataset.image===id);
      if(selected){
        slot.append(selected.content.cloneNode(true));
        watchImage(slot.querySelector('.ad'),get('product'),()=>{
          get('product').href=editionLinks(get('card-name').textContent,number()).product;
          get('product').textContent='楽天市場でこの版を検索 ↗';
          get('fallback').hidden=false;
        });
      }
    }
  }
  if(initial)change();
  picker.onchange=()=>{
    const url=new URL(location.href);
    url.searchParams.set('print',picker.value);
    history.replaceState(null,'',url);change();
  };
}
for(const button of document.querySelectorAll('.copy'))button.onclick=async()=>{
  const block=button.previousElementSibling;
  try{await navigator.clipboard.writeText(block.textContent);button.textContent='コピーしました'}
  catch{const r=document.createRange();r.selectNodeContents(block);const s=getSelection();s.removeAllRanges();s.addRange(r);button.textContent='選択した文章をコピーしてください'}
};
const form=get('filters');
if(form){
  const {pageSize:size,fetchCards,createSearch}=await import('./catalog.js');
  const params=new URLSearchParams(location.search);
  for(const field of form.elements){
    if(!field.name||!params.has(field.name))continue;
    if(field.type==='checkbox')field.checked=params.get(field.name)===field.value;
    else field.value=params.get(field.name);
  }
  let page=Number.parseInt(params.get('page'),10)||1;
  let search,pending;
  async function display(){
    if(!search){
      if(pending)return;
      get('count').textContent='検索用データを読み込んでいます…';
      get('results').innerHTML='';
      get('page').parentElement.hidden=true;
      try{
        pending=fetchCards();
        search=createSearch(await pending);
      }catch{
        get('count').textContent='一覧を読み込めませんでした。もう一度「検索」を押してください。';
        return;
      }finally{pending=null}
    }
    const {hits:all,keys}=search(Object.fromEntries(new FormData(form)));
    const saved=form.elements.saved.checked;
    const favorites=savedIds();
    const hits=saved?all.filter(card=>favorites.has(card.id)):all;
    highlightSaved(saved);
    const pages=Math.max(1,Math.ceil(hits.length/size));
    page=Math.max(1,Math.min(pages,page));
    get('count').textContent=hits.length.toLocaleString('ja-JP')+' 件';
    get('results').innerHTML=hits.slice((page-1)*size,page*size).map(card=>resultTile(card,matchedPrinting(card,keys))).join('')||
      (saved&&!favorites.size?'<p>お気に入りはまだありません。<a href="/cards/">カード一覧</a>でカードの右のしおりを押すと、ここに保存できます。</p>':'<p>一致するカードがありません。名前の一部だけで試すか、<a href="/cards/">条件をすべて解除</a>してください。</p>');
    paintBookmarks();
    get('page').textContent=page+' / '+pages;
    get('page').parentElement.hidden=pages<=1;
    get('prev').disabled=page===1;get('next').disabled=page===pages;
    const url=new URL(location.href);url.search='';
    for(const [k,v] of new FormData(form))if(v)url.searchParams.set(k,v);
    if(page>1)url.searchParams.set('page',page);
    history.replaceState(null,'',url);
  }
  let timer;
  function update(){clearTimeout(timer);page=1;display()}
  form.onsubmit=e=>{e.preventDefault();update()};
  form.oninput=event=>{clearTimeout(timer);if(!event.isComposing)timer=setTimeout(update,180)};
  form.addEventListener('compositionend',update);
  form.onreset=()=>setTimeout(update);
  for(const [id,delta] of [['prev',-1],['next',1]])get(id).onclick=()=>{
    page+=delta;display();get('count').scrollIntoView({block:'start'});
  };
  document.addEventListener('favoriteschange',()=>{if(form.elements.saved.checked)display()});
  if(page!==1||[...new FormData(form).values()].some(Boolean))display();
}
const budget=get('budget');
if(budget){
  function calculate(){
    const fields=[...budget.querySelectorAll('input')];
    const [limit,items,shipping,supplies]=fields.map(f=>f.valueAsNumber);
    const total=items+shipping+supplies;
    budget.querySelector('output').value=fields.every(f=>f.validity.valid)?
      '合計 '+total.toLocaleString('ja-JP')+'円　'+(total>limit?'予算超過 ':'残り ')+Math.abs(limit-total).toLocaleString('ja-JP')+'円':
      'すべての欄に0〜99,999,999の整数を入力してください。';
  }
  for(const button of budget.querySelectorAll('[data-example]')){
    button.onclick=()=>{
      const [,items,shipping]=budget.querySelectorAll('input');
      items.value=button.dataset.example;
      shipping.value=0;
      calculate();
    };
  }
  budget.oninput=calculate;
  budget.onreset=()=>setTimeout(calculate);
  budget.onsubmit=e=>e.preventDefault();
  calculate();
}

if(get('shopping')){
  try{
    const {startList}=await import('./shopping.js');
    await startList(get('shopping'));
  }catch{
    get('shopping').textContent='リストを読み込めませんでした。通信環境を確認し、再読み込みしてください。';
  }
}
