import {initReading,rememberResults} from './reading.js';

import {printOffers,watchQuotes,quoteNote,quoteFor,readPrices,yen,validPrice} from './market.js';
const discovery=document.querySelector('form[role=search],#filters,#archive-list,.showcase.new-set')
  ?import('./discover.js'):null;
import {jstDay,dailySpots, resultTile, productLabel, editionLinks, resolvePrinting} from './shared.js';
import {deckRecent,initNavigation,favoritePrints,showPhotos,paintBookmarks,savedIds,highlightSaved,initRecent,rememberPrinting,recentPrints} from './navigation.js';
const theme=document.getElementById('theme-choice');
if(theme){
  const key='guide.theme.v1',pref=matchMedia('(prefers-color-scheme: dark)');
  function paint(){
    document.documentElement.dataset.theme=theme.value==='auto'?(pref.matches?'dark':'light'):theme.value;
  }
  function readTheme(){
    let value;
    try{value=localStorage.getItem(key)}catch{}
    theme.value=['light','dark'].includes(value)?value:'auto';paint();
  }
  readTheme();
  theme.onchange=()=>{paint();try{localStorage.setItem(key,theme.value)}catch{}};
  pref.addEventListener('change',paint);
  addEventListener('storage',event=>{if(event.key===key)readTheme()});
  addEventListener('pageshow',readTheme);
}
// Inert templates prevent loading ad images for unselected cards.
const spotlight=document.querySelector('.spotlight');
if(spotlight){
  const group=name=>spotlight.querySelectorAll('template[data-spot="'+name+'"]');
  const slots=spotlight.querySelector('.spots');
  const cardId=t=>t.content.querySelector('.bookmark').dataset.card;
  const available=new Map();
  const shown=new Map();
  const failedImages=new Set();
  const withdrawn=new Set();
  for(const template of spotlight.querySelectorAll('template[data-spot]')){
    const content=template.content;
    const edition=new URL(content.querySelector('.spot-detail').getAttribute('href'),location.href).searchParams.get('print');
    const url=new URL(content.querySelector('.spot-product a').getAttribute('href'),location.href).searchParams.get('pc');
    const stamp=content.querySelector('time');
    available.set(template,()=>{
      const q=quoteFor(edition,url);
      if(!stamp)return !q?.soldOut;
      // A newer sellout withdraws today's rank, even after a later restock.
      if(q?.soldOut&&q.time>Number(stamp.dataset.checked||0))withdrawn.add(template);
      return stamp.dateTime===day&&!withdrawn.has(template);
    });
  }
  let day,timer,lastStock;
  function refreshSpots(){
    if(document.hidden)return;
    const now=Date.now(),today=jstDay(now);
    clearTimeout(timer);
    timer=setTimeout(refreshSpots,86400000-(now+9*3600000)%86400000);
    if(day!==today){
      day=today;
      slots.replaceChildren();
      shown.clear();
      failedImages.clear();
      lastStock=undefined;
    }
    // Repeated pageshow and price checks must not retry blocked images.
    const stock=[...available.values()].map(inStock=>inStock()?'1':'0').join('');
    if(stock===lastStock)return;
    lastStock=stock;
    const eligible=t=>!failedImages.has(t)&&available.get(t)();
    // Replacing all four on each poll would lose focus and reload good ads.
    for(const [t,spot] of shown)if(!eligible(t)){
      spot.remove();
      shown.delete(t);
    }
    if(shown.size===4)return;
    const sales=[...group('sales')].filter(eligible);
    const used=new Set([...shown.keys(),...sales].map(cardId));
    const pools=['winner','frequent','recent'].map(name=>[...group(name)].filter(t=>!used.has(cardId(t))&&eligible(t)));
    // Keep one editorial pick for the JST week, rotate the other slots daily.
    const weeklyIndex=Math.floor((now+9*3600000-4*86400000)/(7*86400000));
    const weekly=group('winner')[weeklyIndex%group('winner').length];
    const rotate=[...pools,sales.filter(t=>!shown.has(t))];
    if(weekly&&pools[0].includes(weekly)){
      const winners=pools[0].filter(t=>t!==weekly);
      rotate[0]=[weekly];
      rotate.push(winners);
    }
    const picks=dailySpots(rotate,now).slice(0,4-shown.size);
    const reserves=dailySpots(pools.map(pool=>pool.filter(t=>!picks.includes(t))),now);
    for(const template of picks)place(template);
    spotlight.hidden=!slots.childElementCount;
    paintBookmarks();

    function place(template,failed){
      const spot=template.content.firstElementChild.cloneNode(true);
      shown.set(template,spot);
      spot.dataset.group=template.dataset.spot;
      if(template===weekly)spot.querySelector('.spot-reason').prepend('今週の1枚 ・ ');
      if(failed)failed.replaceWith(spot);
      else slots.append(spot);
      watchImage(spot,()=>{
        // At most one additional request per slot if an ad host is unavailable.
        shown.delete(template);
        failedImages.add(template);
        const spare=!failed&&reserves.find(t=>!shown.has(t)&&eligible(t));
        if(spare){
          place(spare,spot);
          paintBookmarks();
        }else spot.remove();
        spotlight.hidden=!slots.childElementCount;
      });
    }
  }
  refreshSpots();
  watchQuotes(refreshSpots,{stockOnly:true});
  window.addEventListener('pageshow',refreshSpots);
}
initNavigation();deckRecent();
const spotlightRanks=document.getElementById('lab-picks');
if(spotlightRanks)import('./returning.js').then(({news,rankings})=>{
  try{news(document,localStorage)}catch{}
  if(!document.querySelector('meta[name="decklab-activity"]'))return;
  if(!window.IntersectionObserver)return rankings(spotlightRanks);
  const seen=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    seen.disconnect();rankings(spotlightRanks);
  },{rootMargin:'300px'});
  seen.observe(spotlightRanks.nextElementSibling||spotlightRanks.parentElement);
}).catch(()=>{});
const moreRanks=document.getElementById('more-ranks');
if(moreRanks){
  const rows=[...document.querySelectorAll('.rank-list li')];
  let shown=0;
  function nextPage(){
    const start=shown;
    shown=Math.min(rows.length,shown+12);
    while(shown<rows.length&&rows[shown].firstElementChild.textContent===rows[shown-1].firstElementChild.textContent)shown++;
    rows.forEach((row,i)=>row.hidden=i>=shown);
    moreRanks.hidden=shown===rows.length;
    moreRanks.textContent='続きを表示（残り'+(rows.length-shown)+'種類）';
    if(start)rows[start].querySelector('a').focus();
  }
  nextPage();
  moreRanks.onclick=nextPage;
}
const week=document.getElementById('meta-week');
if(week){
  showPhotos(week);
  const refresh=[];
  for(const deck of week.querySelectorAll('.meta-deck')){
    const box=deck.querySelector('.meta-cost'),field=box.querySelector('input');
    const rows=[...deck.querySelectorAll('.meta-list li')].map(li=>li.dataset);
    function update(){
      const manual=readPrices();
      let known=0,unknown=0,sold=0;
      for(const {print,count,product} of rows){
        const quote=quoteFor(print,product);
        if(quote?.soldOut)sold+=Number(count);
        const unit=manual[print]??quote?.price;
        if(unit)known+=unit*count;
        else unknown+=Number(count);
      }
      const value=field.value.trim().normalize('NFKC');
      const ok=/^\d+$/.test(value)&&validPrice(Number(value));
      field.setAttribute('aria-invalid',String(Boolean(value&&!ok)));
      field.parentElement.hidden=!unknown;
      const result=!unknown?'40枚の合計 '+yen(known):ok?'概算 '+yen(known+unknown*Number(value))+'（うち '+unknown+'枚を平均単価で計算）':
        value?'単価は1円以上の整数で入力してください。':(known?'小計 '+yen(known)+' ／ ':'')+'価格が未確認の'+unknown+'枚は平均単価で試算できます。';
      box.querySelector('output').textContent=result+' 送料別'+(sold?' ／ 売り切れ '+sold+'枚（購入先の変更が必要です）':'');
      box.hidden=false;
    }
    field.oninput=update;
    const refreshDeck=()=>{if(!deck.matches('details')||deck.open)update()};
    deck.addEventListener('toggle',refreshDeck);
    refresh.push(refreshDeck);
    refreshDeck();
  }
  const repaint=()=>refresh.forEach(f=>f());
  watchQuotes(repaint);
  addEventListener('pageshow',repaint);
}
const starter=document.getElementById('starter-recipe');
if(starter){
  const reveal=()=>{if(location.hash==='#starter-recipe'){starter.open=true;starter.scrollIntoView()}};
  addEventListener('hashchange',reveal);
  reveal();
}
const weekly=document.querySelector('.weekly-pick');
if(weekly){
  const groups=weekly.querySelectorAll('section');
  const paintWeek=()=>{
    // Monday 00:00 JST, editorial rotation, independent of sales and results.
    const week=Math.floor((Date.now()+9*3600000-4*86400000)/(7*86400000));
    groups.forEach((group,i)=>{
      group.hidden=i!==week%groups.length;
      const decks=group.querySelectorAll('div');
      decks.forEach((el,j)=>el.hidden=j!==Math.floor(week/groups.length)%decks.length);
    });
    weekly.hidden=false;
  };
  paintWeek();
  addEventListener('pageshow',paintWeek);
  document.addEventListener('visibilitychange',paintWeek);
}
const archive=document.getElementById('archive-list');
if(archive)(await discovery).initArchive(archive);
const showcase=document.querySelector('.showcase');
if(showcase){
  if(showcase.classList.contains('new-set'))(await discovery).initSet(showcase);
  showPhotos(showcase);
}
for(const block of document.querySelectorAll('[data-product-photos]'))showPhotos(block);
const recent=document.getElementById('recent');
if(recent)initRecent(recent);
const get=id=>document.getElementById(id);
function watchImage(ad,onFailure){
  const image=ad.querySelector('img');
  if(!image){onFailure?.();return;}
  const update=()=>{
    if(!ad.isConnected)return;
    const ok=image.naturalWidth>1&&image.naturalHeight>1;
    ad.hidden=!ok;
    if(!ok&&onFailure)onFailure();
  };
  if(image.complete)update();
  else{
    image.addEventListener('load',update,{once:true});
    image.addEventListener('error',update,{once:true});
  }
}
for(const ad of document.querySelectorAll('article .ad, .shelf .ad'))watchImage(ad);
// Use the matching original supply ad for a primary activation only.
for(const section of document.querySelectorAll('[data-sku]')){
  const button=section.querySelector('.store-link'),ad=section.querySelector('.ad a[href]');
  if(!button||!ad)continue;
  const original=ad.cloneNode(true),url=new URL(ad.href);
  if(url.protocol!=='https:'||!url.pathname.startsWith('/ichiba/')||url.searchParams.get('link_type')!=='pict'||url.searchParams.get('pc')!==button.href)continue;
  const pr=document.createElement('small');
  pr.className='supply-pr';pr.textContent='PR';
  button.before(pr);
  button.addEventListener('click',event=>{
    if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    if(!ad.isConnected||!ad.isEqualNode(original)||button.href!==url.searchParams.get('pc'))return;
    event.preventDefault();
    ad.click();
  });
}
// Use only the active, intact Rakuten creative. A different printing, store or
// stale offer must never receive the user's purchase action.
function selectedAd(id,item){
  const link=get('edition-ad')?.querySelector('.photo-slide:not([hidden]) .ad:not([hidden]) a[href]');
  if(!link||!item||!link.querySelector('img'))return null;
  const original=Array.from(document.querySelectorAll('template[data-image]'))
    .find(t=>t.dataset.image===id)?.content.querySelector('.ad a[href]');
  if(!original||!link.isEqualNode(original))return null;
  const url=new URL(link.href);
  return url.protocol==='https:'&&url.pathname.startsWith('/ichiba/')&&
    url.searchParams.get('link_type')==='pict'&&url.searchParams.getAll('pc').length===1&&
    url.searchParams.get('pc')===item?link:null;
}
// A single active slide keeps Rakuten's original link and image together.
// Inactive slides contain only the number, so passing over them makes no requests.
function printingGallery(versions,products,choose){
  const gallery=get('gallery'), track=get('edition-ad'), options=get('print-options');
  const stage=gallery?.querySelector('.photo-stage');
  const prev=get('photo-prev'),next=get('photo-next'),show=get('photo-show');
  const templates=new Map([...document.querySelectorAll('template[data-image]')].map(t=>[t.dataset.image,t]));
  const allPhotos=versions.filter(v=>templates.has(v.id));
  let photos=allPhotos,selected;
  const imageError='画像を表示できないため、収録番号で検索できます。';
  const label=v=>(v.number||v.id).toUpperCase();
  const buttons=new Map();
  if(options){
    for(const version of versions){
      const b=document.createElement('button');
      b.type='button';
      b.textContent=label(version);
      if(templates.has(version.id)){
        const badge=document.createElement('span');
        badge.textContent='画像あり';
        b.append(badge);
      }
      b.onclick=()=>choose(version.id);
      buttons.set(version.id,b);
      options.append(b);
    }
  }
  let active=-1,timer;
  const slides=new Map(allPhotos.map(v=>{
    const slide=document.createElement('div');
    slide.className='photo-slide';
    slide.dataset.number=label(v);
    track.append(slide);
    return [v.id,slide];
  }));
  if(photos.length){
    show.onclick=()=>choose(photos[0].id);
    prev.onclick=()=>choose(photos[active-1].id);
    next.onclick=()=>choose(photos[active+1].id);
    track.onscroll=()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(active<0||!track.clientWidth)return;
        const i=Math.round(track.scrollLeft/track.clientWidth);
        if(i!==active&&photos[i])choose(photos[i].id);
      },120);
    };
  }
  return (id,onFailure)=>{
    // Keep the selected printing, but remove sold offers from swipe navigation.
    const available=allPhotos.filter(v=>!quoteFor(v.id,products[v.id])?.soldOut);
    if(selected===id&&available.length===photos.length&&available.every((v,i)=>photos[i]===v))return;
    selected=id;
    if(options){
      options.hidden=false;
      for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===id));
      const button=buttons.get(id);
      options.scrollLeft=button.offsetLeft+(button.offsetWidth-options.clientWidth)/2;
    }
    if(!gallery)return;
    clearTimeout(timer);
    const previous=slides.get(photos[active]?.id);
    photos=available;
    for(const v of allPhotos){
      const slide=slides.get(v.id);
      slide.hidden=!photos.includes(v);
      const badge=buttons.get(v.id)?.querySelector('span');
      if(badge)badge.textContent=slide.hidden?'売り切れ':slide.dataset.failed?'画像を読み込めません':'画像あり';
    }
    active=photos.findIndex(v=>v.id===id);
    const slide=active<0?null:slides.get(id);
    if(previous&&previous!==slide){
      previous.replaceChildren();
      delete previous.dataset.failed;
    }
    gallery.hidden=false;
    stage.hidden=active<0;
    prev.hidden=next.hidden=photos.length<2;
    show.hidden=active>=0||!photos.length;
    const status=get('photo-position');
    if(active<0){
      status.textContent=slides.get(id)?.hidden?'この店舗では売り切れです。収録番号でほかの販売店を探せます。':'この収録番号の商品画像はありません。';
      return;
    }
    status.textContent=photos.length>1?'画像 '+(active+1)+' / '+photos.length+'　左右にスライドして絵柄を変更':'';
    prev.disabled=active===0;
    next.disabled=active===photos.length-1;
    // A price change for another printing must not reload the current ad.
    if(previous===slide){
      track.scrollLeft=slide.offsetLeft;
      if(slide.dataset.failed)status.textContent=imageError;
      return;
    }
    delete slide.dataset.failed;
    const badge=buttons.get(id)?.querySelector('span');
    if(badge)badge.textContent='画像あり';
    slide.append(templates.get(id).content.cloneNode(true));
    track.scrollLeft=slide.offsetLeft;
    watchImage(slide.querySelector('.ad'),()=>{
      slide.dataset.failed='true';
      if(badge)badge.textContent='画像を読み込めません';
      status.textContent=imageError;
      onFailure();
    });
  };
}
if(get('compare'))import('./compare.js').then(m=>m.initComparison(get('compare')));
const picker=get('edition');
if(picker){
  const products=JSON.parse(get('products').textContent);
  const compare=get('compare-add');
  // Never delay selecting the URL's printing while loading comparison tools.
  compare.disabled=true;
  import('./compare.js').then(({addComparison,hasComparison})=>{
    const link=get('compare-link');
    const syncLink=()=>{link.hidden=!hasComparison()};
    compare.onclick=()=>{addComparison(picker.value);syncLink()};
    addEventListener('pageshow',syncLink);
    addEventListener('storage',syncLink);
    syncLink();
    compare.disabled=false;
    compare.hidden=!picker.value;
  },()=>{
    compare.hidden=true;
    const note=document.createElement('small');
    note.textContent='比較機能を読み込めませんでした。再読み込みしてください。';
    compare.after(note);
  });
  const illustrated=new Set([...document.querySelectorAll('template[data-image]')].map(t=>t.dataset.image));
  const price=document.createElement('div');
  const alternatives=document.createElement('details'),failed=new Set();
  alternatives.className='other-prints';
  alternatives.hidden=true;
  get('product').before(price);
  get('product').after(alternatives);
  const purchaseActions=[get('product'),get('quick-product')].filter(Boolean).map(link=>{
    const row=document.createElement('div'),pr=document.createElement('span');
    row.className='product-action';
    row.hidden=true;
    pr.className='product-pr';
    pr.textContent='PR';
    link.before(row);
    row.append(pr,link);
    return {row,pr,link};
  });
  const pair=document.createElement('a');
  pair.className='edition-pair';
  pair.hidden=true;
  get('gallery')?.querySelector('.photo-status').after(pair);
  const refreshPrice=()=>{
    const q=quoteFor(picker.value,products[picker.value]);
    price.innerHTML=quoteNote(q)||(picker.value?'<small>この収録番号の価格・在庫は未確認です。購入前に販売店でご確認ください。</small>':'');
    const offers=printOffers(versions,products,picker.value,failed);
    const quick=get('quick-product')?.closest('.product-action');
    if(quick){
      let status=quick.querySelector('.offer-status');
      if(!status){
        status=document.createElement('small');status.className='offer-status';
        quick.append(status);
      }
      status.hidden=!q;
      status.textContent=q?.soldOut?'この店舗で売り切れ。別の販売店を検索できます。':
        q?yen(q.price)+'（送料別）・'+new Date(q.time).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 確認（日本時間）':'';
    }
    const fallback=q?.soldOut||failed.has(picker.value)||!products[picker.value];
    const first=offers[0];
    pair.hidden=!first||!picker.value;
    if(!pair.hidden){
      if(fallback){
        pair.href='#printing';
        pair.textContent='別の収録番号で探す（'+offers.length+'件）→';
      }else{
        pair.href='/cards/compare/?pair='+encodeURIComponent(picker.value)+','+encodeURIComponent(first.id);
        pair.textContent=(first.number||first.id).toUpperCase()+' と絵柄を比較 →';
      }
    }
    alternatives.hidden=!offers.length||!picker.value;
    if(!alternatives.hidden){
      const title=document.createElement('summary'),list=document.createElement('div');
      title.textContent=(fallback?'別の絵柄・収録番号を探す':'同じカードの価格を比較')+'（'+offers.length+'件）';
      if(!fallback&&first?.quote?.price&&q?.price>first.quote.price){
        title.textContent+=' ・ '+yen(q.price-first.quote.price)+'安い別版あり（送料別）';
      }
      for(const {id,number,quote} of offers){
        const button=document.createElement('button');
        button.type='button';button.className='sub';
        button.textContent=(number||id).toUpperCase()+'　'+(quote?yen(quote.price):'価格・在庫未確認');
        button.onclick=()=>{picker.value=id;picker.dispatchEvent(new Event('change'));picker.focus()};
        const row=document.createElement('div');
        row.className='print-choice';
        row.append(button);
        // Both IDs come from this card’s own printing list. Keep saved comparisons intact.
        if(!fallback&&illustrated.has(id)&&illustrated.has(picker.value)){
          const see=document.createElement('a');
          see.className='more';
          see.href='/cards/compare/?pair='+encodeURIComponent(picker.value)+','+encodeURIComponent(id);
          see.textContent='絵柄比較';
          see.setAttribute('aria-label',(number||id).toUpperCase()+' と選択中の絵柄を比較');
          row.append(see);
        }
        list.append(row);
      }
      const note=document.createElement('small');
      note.textContent='収録番号を選ぶと表示を切り替えます。確認できた価格の安い順（送料別）。';
      alternatives.replaceChildren(title,note,list);
      if(offers.some(x=>x.quote)){
        const source=document.createElement('a');
        source.href='https://developers.rakuten.com/';source.textContent='Supported by Rakuten Developers';
        const stamp=new Date(Math.min(...offers.filter(x=>x.quote).map(x=>x.quote.time)));
        note.append(' 最も古い確認日時 '+stamp.toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+'（日本時間） ',source);
      }
      if(fallback)alternatives.open=true;
      if(q?.soldOut)note.prepend('選択中の版はこの店舗で売り切れです。');
      pair.onclick=fallback?event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
        event.preventDefault();
        document.querySelector('#read-tabs a[href="#printing"]').click();
        alternatives.open=true;
        alternatives.scrollIntoView({block:'center'});
        title.focus({preventScroll:true});
      }:null;
    }
    const id=picker.value;
    if(!id)return;
    if(q?.soldOut)failed.delete(id);
    get('fallback').hidden=!failed.has(id);
    // The header and purchase tab must always refer to the same printing.
    const item=fallback?null:products[id];
    const href=item||editionLinks(get('card-name').textContent,number()).product;
    showPrinting(id,()=>{
      failed.add(id);
      refreshPrice();
    });
    // A cached image failure can synchronously select the search fallback.
    if(item&&failed.has(id))return;
    const ad=selectedAd(id,item);
    for(const {row,pr,link} of purchaseActions){
      pr.hidden=!ad;
      link.href=href;
      link.textContent=productLabel(item);
      link.hidden=false;
      row.hidden=false;
      if(ad)link.setAttribute('aria-label','楽天市場でこのカードを見る（'+get('card-name').textContent+'・'+number()+'、新しいタブ）');
      else link.removeAttribute('aria-label');
      // Keep the normal URL for copying. Only delegate an explicit activation
      // to the original ad, once, without rewriting its HTML or tracking URL.
      link.onclick=ad?event=>{
        if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
        if(id!==picker.value||failed.has(id)||quoteFor(id,item)?.soldOut||selectedAd(id,item)!==ad){
          event.preventDefault();
          refreshPrice();
          return;
        }
        event.preventDefault();
        ad.click();
      }:null;
    }
  };

  const number=()=>picker.selectedOptions[0].dataset.number||picker.value;
  const copy=get('copy-number');
  const versions=[...picker.options].map(o=>({id:o.value,number:o.dataset.number}));
  const initial=resolvePrinting(versions,new URL(location.href).searchParams.getAll('print'));
  const showPrinting=printingGallery(versions,products,id=>{
    if(id===picker.value)return;
    picker.value=id;
    picker.dispatchEvent(new Event('change'));
  });
  if(!initial){
    const placeholder=new Option('収録番号を選んでください','');
    placeholder.disabled=true;
    picker.prepend(placeholder);
    picker.disabled=false;
    picker.setAttribute('aria-describedby','chosen');
    get('current-print').textContent='収録番号を確認';
    get('chosen').textContent='指定された収録番号が見つかりません。番号を選び直してください。';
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
  const reportLink=get('report-this-card');
  let lastPrinting;
  function change(){
    if(reportLink){
      const params=new URLSearchParams({card:get('card-name').textContent.trim(),number:picker.value?number():''});
      reportLink.href='/contact/#card-report?'+params;
    }
    if(!picker.value)return;
    copy.hidden=false;
    get('official').hidden=false;
    get('number').parentElement.hidden=false;
    picker.disabled=versions.length===1;
    picker.removeAttribute('aria-describedby');
    picker.querySelector('option[value=""]')?.remove();
    const id=picker.value;
    compare.hidden=compare.disabled;
    rememberPrinting(versions[0].id,id);
    const source=picker.selectedOptions[0].dataset.reference;
    const links=editionLinks(get('card-name').textContent,number(),products[id],source);
    get('official').textContent=source?'このカードの出典を確認 ↗':'公式で絵柄・能力を確認 ↗';
    get('official').href=links.official;
    get('all').href=links.all;
    get('number').textContent=number().toUpperCase();
    get('current-print').textContent=number().toUpperCase();
    get('chosen').textContent=number().toUpperCase();
    if(lastPrinting!==id)failed.delete(id);
    lastPrinting=id;
    refreshPrice();
  }
  change();
  if(Object.keys(products).length)watchQuotes(refreshPrice);
  // Raise the existing trial in search landings without adding a second CTA.
  try{
    const host=new URL(document.referrer).hostname;
    if(/^(?:www\.)?google\.(?:co\.jp|com)$|(?:^|\.)bing\.com$/i.test(host)){
      const trial=document.querySelector('.stats .trial-cta');
      if(trial)trial.parentElement.prepend(trial);
    }
  }catch{/* A direct visit has no referrer. */}
  initReading(picker);
  import('./collection.js').then(m=>m.initCounter(picker),()=>{
    const note=document.createElement('small');
    note.textContent='所持枚数を読み込めませんでした。再読み込みしてください。';
    picker.after(note);
  });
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
const searchForm=form||document.querySelector('form[role=search]');
if(searchForm)(await discovery).initSuggestions(searchForm);
if(form){
  const {catalogParams,catalogSelection,initResults}=await discovery;
  const {pageSize:size,catalogData,createSearch}=await import('./catalog.js');
  const params=catalogParams(location.search,form);
  for(const field of form.elements){
    if(!field.name||!params.has(field.name))continue;
    if(field.type==='checkbox')field.checked=params.get(field.name)===field.value;
    else field.value=params.get(field.name);
  }
  const advanced=form.querySelector('.advanced');
  advanced.open=!!advanced.querySelector('input:checked')||[...advanced.querySelectorAll('input:not([type=checkbox]),select')].some(el=>el.value);
  const civilization=form.elements.civ;
  function paintCivilization(){
    civilization.parentElement.dataset.color=civilization.value;
  }
  paintCivilization();
  civilization.addEventListener('change',paintCivilization);
  const {inventory,storageKey}=await import('./collection.js');
  function paintOwned(){
    let owned={};
    try{owned=inventory()}catch{}
    for(const copy of get('results').querySelectorAll('.catalog-copy')){
      const count=owned[copy.dataset.edition];
      const old=copy.querySelector('.owned-print');
      if(!count){old?.remove();continue}
      const badge=old||document.createElement('span');
      badge.className='owned-print';
      badge.textContent='所持 '+count+'枚';
      if(!old)copy.append(badge);
    }
  }
  addEventListener('storage',event=>{if(!event.key||event.key===storageKey)paintOwned()});
  addEventListener('pageshow',paintOwned);
  const quick=document.createElement('form');
  quick.className='quick-query search';quick.hidden=true;
  quick.innerHTML='<input type="search" aria-label="カードを再検索" placeholder="カード名・収録番号"><button type="submit">検索</button><button type="button" class="sub">条件</button>';
  document.body.append(quick);
  const quickInput=quick.querySelector('input');
  new IntersectionObserver(([entry])=>{
    quick.hidden=form.hidden||entry.boundingClientRect.bottom>0;
    if(!quick.hidden)quickInput.value=form.elements.q.value;
  }).observe(form);
  quick.onsubmit=e=>{
    e.preventDefault();form.elements.q.value=quickInput.value;
    quickInput.blur();update();get('count').scrollIntoView();
  };
  quick.lastChild.onclick=()=>{expanded=true;refineView();form.scrollIntoView()};
  const toggle=get('toggle-filters');
  const refine=get('refine'),panel=get('refinements');
  let expanded=false;
  function refineView(){
    refine.hidden=false;
    panel.hidden=!expanded;
    refine.setAttribute('aria-expanded',String(!panel.hidden));
    const count=[...new FormData(form)].filter(([k,v])=>!['saved','order','q'].includes(k)&&v).length;
    refine.textContent=(panel.hidden?'絞り込み':'閉じる')+(count?' ('+count+')':'');
  }
  refine.onclick=()=>{expanded=!expanded;refineView()};
  function filters(open){
    const saved=form.elements.saved.checked;
    refineView();
    toggle.hidden=!saved;
    form.hidden=saved&&!open;
    toggle.setAttribute('aria-expanded',String(!form.hidden));
    const selection=catalogSelection(form);
    get('all-cards').setAttribute('aria-current',selection.size?'false':'page');
    selection.delete('saved');
    const active=selection.size>0;
    toggle.textContent=form.hidden?'検索条件を開く'+(active?'（絞り込み中）':''):'検索条件を閉じる';
  }
  toggle.onclick=()=>{expanded=form.hidden;filters(form.hidden)};
  filters(false);
  let page=Number.parseInt(params.get('page'),10)||1;
  let favoriteTile;
  const restore=initResults(form,get('results'));
  let search,pending,paintList,lastSearch;
  async function display(){
    if(!search){
      if(pending)return;
      get('count').textContent='検索用データを読み込んでいます…';
      get('results').setAttribute('aria-busy','true');
      get('results').innerHTML='<div class="placeholder-row" aria-hidden="true"></div>'.repeat(6);
      get('page').parentElement.hidden=true;
      try{
        pending=catalogData();
        const [cards,shopping]=await Promise.all([pending,import('./shopping.js')]);
        const {initFavoriteList}=shopping;
        favoriteTile=shopping.favoriteTile;
        search=createSearch(cards);
        paintList=initFavoriteList(cards,get('results'),display);
      }catch{
        const retry=document.createElement('button');
        retry.type='button';retry.className='sub';retry.textContent='同じ条件でもう一度読み込む';
        retry.onclick=display;
        get('results').replaceChildren(retry);
        get('count').textContent='一覧を読み込めませんでした。通信状況を確認してください。';
        return;
      }finally{pending=null;get('results').removeAttribute('aria-busy')}
    }
    const criteria=Object.fromEntries(new FormData(form));
    const saved=form.elements.saved.checked;
    // Reuse only the last public result, never a personal printing preference.
    const selection=catalogSelection(form);
    const key=selection.toString();
    if(!saved&&lastSearch?.key!==key)lastSearch={key,...search(criteria)};
    const {hits:all,printing}=saved
      ?search(criteria,new Map([...recentPrints(),...favoritePrints()]))
      :lastSearch;
    const favorites=savedIds();
    const hits=saved?all.filter(card=>favorites.has(card.id)):all;
    highlightSaved(saved);
    filters(!toggle.hidden&&!form.hidden);
    rememberResults(get('results'),selection.size?hits:null,printing);
    const pages=Math.max(1,Math.ceil(hits.length/size));
    page=Math.max(1,Math.min(pages,page));
    get('count').textContent=hits.length.toLocaleString('ja-JP')+' 件';
    get('results').dataset.order=criteria.order||'';
    get('results').innerHTML=hits.slice((page-1)*size,page*size).map(card=>{
      const print=printing(card);
      return saved?favoriteTile(card,print,criteria.photos,criteria.order):resultTile(card,print,criteria.order);
    }).join('')||
      (saved&&!favorites.size?
        '<div class="lab-empty"><img class="lab-dragon" src="/dragon-favorite.png" width="88" height="88" alt=""><div><strong>お気に入りはまだありません。</strong><p>しおりを押すと保存できます。</p><a href="/cards/">カード一覧へ →</a></div></div>':
        '<div class="lab-empty"><img class="lab-dragon" src="/dragon-search.png" width="88" height="88" alt=""><div><strong>一致するカードがありません。</strong><p>条件を減らしてみてください。</p><a href="/cards/'+(saved?'?saved=1':'')+'">条件をすべて解除 →</a></div></div>');
    paintBookmarks();
    showPhotos(get('results'));
    paintList();paintOwned();paintCivilization();
    get('page').textContent=page+' / '+pages;
    get('page').parentElement.hidden=pages<=1;
    get('prev').disabled=page===1;get('next').disabled=page===pages;
    const url=new URL(location.href);url.search=key;
    if(page>1)url.searchParams.set('page',page);
    history.replaceState(history.state,'',url);
    restore();
  }
  let timer;
  function update(){clearTimeout(timer);history.replaceState(null,'');page=1;display()}
  form.onsubmit=e=>{e.preventDefault();update()};
  form.oninput=event=>{clearTimeout(timer);if(!event.isComposing)timer=setTimeout(update,180)};
  form.addEventListener('compositionend',update);
  form.onreset=()=>{advanced.open=false;setTimeout(update)};
  for(const [id,delta] of [['prev',-1],['next',1]])get(id).onclick=()=>{
    history.replaceState(null,'');page+=delta;display();get('count').scrollIntoView({block:'start'});
  };
  document.addEventListener('favoriteschange',()=>{if(form.elements.saved.checked)display()});
  if(page!==1||catalogSelection(form).size)display();
  else {
    paintOwned();showPhotos(get('results'));restore();
    // Browsing the prebuilt first page does not need the full search index.
    rememberResults(get('results'));
  }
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
  for(const button of document.querySelectorAll('[data-cap]'))button.onclick=()=>{
    const fields=budget.querySelectorAll('input');
    [button.dataset.cap,button.dataset.total,0,0].forEach((amount,i)=>fields[i].value=amount);
    calculate();
    budget.scrollIntoView({block:'center'});
  };
  budget.oninput=calculate;
  budget.onreset=()=>setTimeout(calculate);
  budget.onsubmit=e=>e.preventDefault();
  calculate();
}

const recipeLinks=document.querySelectorAll('a[href^="/decks/list/"][href*="#"]');
if(recipeLinks.length)import('./shopping.js').then(m=>m.initDeckNeeds([...recipeLinks].filter(a=>!a.childElementCount&&a.hash&&a.textContent.includes('不足')))).catch(()=>{});
if(get('shopping')){
  try{
    const {startList}=await import('./shopping.js');
    await startList(get('shopping'));
  }catch{
    get('shopping').textContent='リストを読み込めませんでした。通信環境を確認し、再読み込みしてください。';
  }
}

const champions=document.getElementById('champions');
if(champions){
  function openChampion(){
    const deck=document.getElementById(location.hash.slice(1));
    if(!deck?.matches('details.archive')||!champions.contains(deck))return;
    deck.parentElement.open=true;
    deck.open=true;
    deck.scrollIntoView({block:'start'});
  }
  addEventListener('hashchange',openChampion);
  openChampion();
}
const collection=document.getElementById('inventory-tools');
if(collection)import('./collection.js').then(m=>m.initCollection(collection));

// One local marker for the latest release; no subscriptions or separate requests.
const news=document.querySelector('[data-news-link]');
if(news){
  const release=news.dataset.release,key='guide.release.read';
  function syncNews(){
    try{
      if(['/updates/','/cards/'+release+'/'].includes(location.pathname))localStorage.setItem(key,release);
      news.textContent=localStorage.getItem(key)===release?'お知らせ・修正状況':'お知らせ・修正状況　新弾あり';
    }catch{}
  }
  syncNews();
  window.addEventListener('pageshow',syncNews);
  window.addEventListener('storage',ev=>{if(ev.key===key)syncNews()});
}

const story=document.querySelector('.share-story');
if(story)import('./post-draft.js').then(m=>m.prepareStory(story)).catch(()=>{story.querySelector('.share-tools').hidden=true});
