import {alternativesFor,compareOptions,shippingPanel,shopPlan,offerPanel} from './options.js';
import {inventory,allocate,storageKey} from './collection.js';
import {readEstimate,writeEstimate,projectedCost,budgetNote,watchQuotes,quoteNote,quoteFor,estimate,yen,validPrice,priceKey,readPrices} from './market.js';
import {catalogData} from './catalog.js';
import {photoSlot,cardPath,resultPrinting,tile,resultTile,editionLinks,productLabel,escapeHTML as e} from './shared.js';
import {shoppingAd,notify,showPhotos,paintBookmarks,savePrinting,savedIds,favoritePrints,recentPrints} from './navigation.js';

export {shopCode} from './options.js';

const numberFor=(card,id)=>(id===card.id&&card.number||id).toUpperCase();
const indexes=new WeakMap();
export function listRows(cards,hash){
  if(!hash||hash==='#')return [];
  if(hash.length>16000)throw Error('size');
  if(!indexes.has(cards))indexes.set(cards,new Map(cards.flatMap(c=>[c.id,...c.prints].map(p=>[p,c]))));
  const catalog=indexes.get(cards);
  const rows=new Map();
  let total=0;
  for(const token of hash.replace(/^#/,'').split(',')){
    const [raw,count,...rest]=token.split(':');
    const id=decodeURIComponent(raw);
    if(rest.length||!catalog.has(id)||!count||!/^\d{1,3}$/.test(count)||+count<1||(total+=+count)>300)throw Error('invalid list');
    rows.set(id,{card:catalog.get(id),id,need:(rows.get(id)?.need||0)+Number(count)});
  }
  return [...rows.values()];
}
export function shortages(rows,owned){
  return rows.map(({id,card,need})=>{
    const value=owned?.[id];
    const have=Number.isInteger(value)&&value>=0?Math.min(need,value):0;
    return {id,card,need,have,missing:need-have};
  });
}

export function shortageItem({card,id,missing},choices,exact){
  const best=choices.find(o=>o.saving>0);
  const alternative=!exact&&best?'<small><a href="'+cardPath(card.id)+'?print='+encodeURIComponent(best.print)+'">'+e(numberFor(card,best.print))+'</a>なら計'+yen(best.saving)+'安い</small>':'';
  return '<li><button type="button" class="sub" data-need="'+e(id)+'">'+e(card.name)+'（'+e(numberFor(card,id))+'）</button><b>あと'+missing+'枚</b>'+alternative+'</li>';
}
const personalKey='guide.purchaseList.v1';
const ownedKey='shopping:personal';
const totalNeeded=rows=>rows.reduce((n,row)=>n+row.need,0);
function personalRows(cards){
  let value;
  try{value=localStorage.getItem(personalKey)}catch{return []}
  return listRows(cards,value);
}
export function changeQuantity(rows,id,step){
  const counts=new Map(rows.map(r=>[r.id,r.need]));
  const need=(counts.get(id)||0)+step;
  if(need<0||!Number.isInteger(need)||totalNeeded(rows)+step>300)return null;
  if(need)counts.set(id,need);
  else counts.delete(id);
  return [...counts].map(([print,count])=>encodeURIComponent(print)+':'+count).join(',');
}
// Merge by printing. Repeating the operation only tops up what's still missing.
export function mergeMissing(existing,owned,requested){
  const current=shortages(existing,owned);
  const counts=new Map(current.map(r=>[r.id,r.need]));
  const planned=new Map(current.map(r=>[r.id,r.missing]));
  let added=0;
  for(const {id,missing} of requested){
    const extra=missing-(planned.get(id)||0);
    if(extra<=0)continue;
    added+=extra;
    counts.set(id,(counts.get(id)||0)+extra);
  }
  if(totalNeeded(existing)+added>300)return null;
  return {added,value:[...counts].map(([id,n])=>encodeURIComponent(id)+':'+n).join(',')};
}
// Keep the original row order for ownership, editing and saved links. Move
// existing controls only when the visible shop assignments actually change.
function shopLayout(root,boxes){
  let last='[]';
  const headings=new Map();
  return (shops,counts,onlyMissing)=>{
    const key=JSON.stringify(shops);
    if(key!==last){
      last=key;
      const focused=document.activeElement;
      for(const heading of headings.values())heading.remove();
      headings.clear();
      if(!shops.length)root.append(...boxes);
      const groups=new Map();
      shops.forEach((shop,i)=>{
        if(!groups.has(shop))groups.set(shop,[]);
        groups.get(shop).push(boxes[i]);
      });
      const order=[...groups.keys()].sort((a,b)=>Number(!a)-Number(!b)||a.localeCompare(b,'en'));
      for(const shop of order){
        const heading=document.createElement('h3');
        heading.className='shop-title';
        heading.append(shop?'楽天市場 ／ '+shop:'ショップ未指定・検索',document.createElement('small'));
        headings.set(shop,heading);
        root.append(heading,...groups.get(shop));
      }
      if(root.contains(focused)&&document.activeElement!==focused)focused.focus({preventScroll:true});
    }
    for(const [shop,heading] of headings){
      const n=counts.get(shop)||0;
      heading.hidden=onlyMissing&&!n;
      heading.lastElementChild.textContent=n?'不足 '+n+'枚':'そろいました';
    }
  };
}
function adjust(cards,id,step){
  try{
    const rows=personalRows(cards);
    const value=changeQuantity(rows,id,step);
    if(value===null){
      notify('購入リストは合計300枚までです。');
      return false;
    }
    if(value)localStorage.setItem(personalKey,value);
    else localStorage.removeItem(personalKey);
    if(step<0){
      try{
        const owned=JSON.parse(sessionStorage.getItem(ownedKey));
        if(owned?.[id]){
          const remaining=rows.find(r=>r.id===id).need+step;
          if(remaining)owned[id]=Math.min(remaining,owned[id]);
          else delete owned[id];
          sessionStorage.setItem(ownedKey,JSON.stringify(owned));
        }
      }catch{}
    }
    return true;
  }catch{
    notify('購入リストを保存できませんでした。ブラウザの保存設定をご確認ください。');
    return false;
  }
}
function controls(need,name){
  if(!need)return '<button type="button" data-step="1">＋ 購入リストに追加</button>';
  return `<button type="button" data-step="-1" aria-label="${e(name)}を${need===1?'購入リストから削除':'1枚減らす'}">${need===1?'削除':'−'}</button>
    <strong aria-live="polite">${need}枚</strong>
    <button type="button" data-step="1" aria-label="${e(name)}を1枚増やす">＋</button>`;
}
export function favoriteTile(card,printing,photosOnly=false,order=''){
  const prints=photosOnly?card.photos:[card.id,...card.prints];
  const id=prints.includes(printing)?printing:prints[0];
  const select=prints.map(p=>`<option value="${e(p)}" ${p===id?'selected':''}>${e(numberFor(card,p))}</option>`).join('');
  return `<div class="favorite-item" data-id="${e(card.id)}">${resultTile(card,id,order)}
    <div class="favorite-price"></div>
    <div class="favorite-tools">
      <label>収録番号（自動保存）<select aria-label="${e(card.name)}の収録番号" ${prints.length===1?'disabled':''}>${select}</select></label>
      <div class="favorite-action"><a href="/decks/list/">購入リスト →</a><div class="quantity"></div></div>
    </div></div>`;
}
export function initFavoriteList(cards,root,refreshResults){
  const byId=new Map(cards.map(c=>[c.id,c]));
  function paint(){
    const drops=document.getElementById('favorite-drops');
    drops.hidden=true;
    if(document.getElementById('my-list').hidden)return;
    const pins=favoritePrints(),recent=recentPrints(),links=[];let lower=0;
    for(const key of savedIds()){
      const card=byId.get(key);
      if(!card)continue;
      const id=resultPrinting(card,[],pins.get(key)||recent.get(key));
      const quote=quoteFor(id,card.products?.[id]);
      if(!quote?.drop&&!quote?.rise)continue;
      if(quote.drop)lower++;
      links.push(`<a href="${cardPath(key)}?print=${encodeURIComponent(id)}">${e(card.name)}（${e(numberFor(card,id))}）</a>${quoteNote(quote)}`);
    }
    drops.hidden=!links.length;

    drops.querySelector('summary').textContent='お気に入りの価格変動（'+links.length+'件）'+(lower?' ・ 値下がり '+lower+'件':'');
    drops.querySelector('div').innerHTML=links.join('');
    let rows;
    try{rows=personalRows(cards)}catch{rows=[];notify('購入リストを読み込めませんでした。')}
    const counts=new Map(rows.map(r=>[r.id,r.need]));
    document.getElementById('my-list').textContent='購入リスト（'+totalNeeded(rows)+'枚） ›';
    for(const item of root.querySelectorAll('.favorite-item')){
      const id=item.querySelector('select').value;
      const card=byId.get(item.dataset.id);
      const quote=quoteFor(id,card.products?.[id]);
      item.querySelector('.favorite-price').innerHTML=quoteNote(quote)+
        (quote?.soldOut?'<a class="more" href="'+cardPath(card.id)+'?print='+encodeURIComponent(id)+'#printing">別の購入先を探す →</a>':'');
      const need=counts.get(id)||0;
      item.querySelector('.favorite-action a').hidden=!need;
      item.querySelector('.quantity').innerHTML=controls(need,card.name+' '+numberFor(card,id));
    }
  }
  root.addEventListener('change',event=>{
    const item=event.target.closest('.favorite-item');
    if(!item)return;
    const order=root.dataset.order;
    const saved=savePrinting(item.dataset.id,event.target.value);
    if(saved&&['photos','number','number-desc'].includes(order)){
      refreshResults();
      return;
    }
    item.querySelector('.result-row').outerHTML=resultTile(byId.get(item.dataset.id),event.target.value,order);
    paintBookmarks();
    showPhotos(root);
    paint();
  });
  root.addEventListener('click',event=>{
    const button=event.target.closest('button[data-step]');
    if(!button)return;
    const item=button.closest('.favorite-item');
    const id=item.querySelector('select').value;
    if(!adjust(cards,id,Number(button.dataset.step)))return;
    paint();
    const focus=item.querySelector('[data-step="'+button.dataset.step+'"]')||item.querySelector('[data-step]');
    focus.focus({preventScroll:true});
  });
  addEventListener('storage',event=>{if(!event.key||event.key===personalKey)paint()});
  let watching=false;
  return ()=>{
    if(!watching&&!document.getElementById('my-list').hidden){
      watching=true;
      watchQuotes(paint);
    }
    paint();
  };
}

export function storeLink(card,id){
  const url=card.products?.[id];
  const {product}=editionLinks(card.name,numberFor(card,id),url);
  return `<a class="btn store-link" href="${e(product)}" target="_blank" rel="noopener noreferrer" aria-label="${e(card.name)}（${e(numberFor(card,id))}）を${url?'楽天市場で見る':'楽天市場で検索'} ↗">${productLabel(url)}</a>`;
}

// Use the same edition preference and per-list overrides as the shopping page.
export function deckNeed(cards,hash,items,exact,manual=null){
  const rows=listRows(cards,hash);
  const owned=manual??allocate(rows,items,!exact);
  const todo=shortages(rows,owned).filter(r=>r.missing);
  return {count:todo.reduce((n,r)=>n+r.missing,0),types:new Set(todo.map(r=>r.card.id)).size};
}
export function initDeckNeeds(links){
  if(!links.length)return;
  const original=new Map([...links].map(a=>[a,a.textContent]));
  let version=0;
  async function paint(){
    const current=++version;
    for(const [a,text] of original)a.textContent=text;
    try{
      const items=inventory(),exact=readEstimate().exact;
      const requests=[...links].map(a=>[a,sessionStorage.getItem('shopping:collection:'+a.hash)??sessionStorage.getItem('shopping:'+a.hash)]);
      if(!Object.keys(items).length&&!requests.some(([,saved])=>saved))return;
      const cards=await catalogData();
      if(current!==version)return;
      for(const [a,saved] of requests){
        try{
          const need=deckNeed(cards,a.hash,items,exact,JSON.parse(saved));
          a.textContent=need.count?'不足 '+need.types+'種類・'+need.count+'枚の購入先を見る →':'全枚数所持 · 内訳を確認 →';
        }catch{/* Leave the original link available. */}
      }
    }catch{/* Storage and catalog access are optional. */}
  }
  window.addEventListener('pageshow',event=>{if(event.persisted)paint()});
  window.addEventListener('storage',event=>{if(!event.key||event.key===storageKey)paint()});
  paint();
}
export async function startList(root){
  let cards,byShop=false,refreshPrices=()=>{},refreshStock=()=>{};
  const manual=readPrices(),fees=new Map();
  const offers=document.createElement('details');
  offers.className='freight box';offerPanel(offers);
  const swaps=JSON.parse(document.getElementById('swap-data')?.textContent||'[]');
  let index;
  function draw(onlyMissing){
    refreshPrices=refreshStock=()=>{};
    const personal=!location.hash;
    let rows;
    try{rows=personal?personalRows(cards):listRows(cards,location.hash)}
    catch{
      root.textContent=personal?'保存された購入リストを読み込めませんでした。':'リストに不明なカードや枚数があります。元のデッキからもう一度開いてください。';
      return;
    }
    const origin=personal?'<div class="list-origin"><b>自分の購入リスト</b><a href="/cards/?saved=1">お気に入りから追加 ›</a></div>':
      '<div class="list-origin"><b>デッキの必要枚数</b><a href="/decks/list/">自分の購入リストへ ›</a></div>';
    if(!rows.length){
      root.innerHTML=origin+'<p>まだカードはありません。お気に入りで収録番号を選び、購入リストに追加してください。</p>';
      return;
    }
    const settings=readEstimate();
    const sample=location.hash==='#'+root.dataset.after;
    const auto=!personal;
    // Respect hand-entered quantities from lists opened before collection sync.
    const legacy='shopping:'+location.hash;
    const key=personal?ownedKey:(auto?'shopping:collection:':'shopping:')+location.hash;
    let owned={};
    let follow=auto,stockError=false;
    try{
      const stored=sessionStorage.getItem(key)??(auto?sessionStorage.getItem(legacy):null);
      if(stored!==null){owned=JSON.parse(stored)||{};follow=false}
    }catch{}
    const collected=()=>allocate(rows,inventory(),!settings.exact);
    if(follow)try{owned=collected()}catch{stockError=true}
    const total=totalNeeded(rows);
    root.innerHTML=origin+`<section class="basket">
      <h2 aria-live="polite"></h2>
      <div class="missing-jump" hidden><button type="button" class="sub">不足分を見る ↓</button><small></small></div>
      <div class="basket-tools basket-inventory"><label><input type="checkbox"> 不足のみ表示</label>
      <button class="sub" data-import>所持一覧を反映</button><button class="sub" data-reset>入力をクリア</button></div>
      <div class="basket-tools"><label><input type="checkbox" data-exact> 指定の収録番号だけでそろえる</label></div>
      <small data-stock-note></small>
      <details class="shortfall" hidden><summary>不足分と絵柄ごとの価格を確認</summary><ul></ul>
      <small>表示は入力単価と確認できた価格の比較です。送料別。絵柄は自動で変更されません。</small></details>
      ${sample?'<button class="sub" data-fill>変更前の40枚を手持ちに入力</button>':''}
      <div class="basket-actions"><button class="sub" data-copy>不足分をコピー</button>
      ${personal?'':'<button data-bulk>不足分を購入リストに追加</button>'}</div>
      <div class="basket-tools"><label><input type="checkbox" data-group> 楽天ショップ別に表示</label></div>
      <div class="estimate"><b data-estimate aria-live="polite"></b><small>不足枚数で計算します。送料別。入力した単価はこのタブ内で優先します。</small></div>
      <details class="estimate-settings"><summary>予算・仮の単価を設定する</summary>
      <label>購入予算（円・送料別）<input type="number" data-budget min="0" max="99999999" inputmode="numeric" placeholder="例　3000"></label>
      <label>単価未確認の1枚あたり（円）<input type="number" data-unit min="1" max="99999999" inputmode="numeric" placeholder="例　100"></label>
      <small>このタブでのみ使います。実際の価格とは異なる場合があります。</small></details>
      <output data-plan aria-live="polite"></output>
      <details class="freight"><summary>ショップごとに送料を加える</summary><small>同じお店の分はまとめて入力します。送料無料なら0円、わからない場合は空欄にしてください。検索・売り切れ分は対象のカードや枚数が変わると送料を再入力します。ページを離れると入力は消えます。</small><div></div><output></output></details>
      <small role="status"></small><textarea hidden readonly aria-label="不足分の一覧"></textarea>
      <small data-save></small>
    </section>`+rows.map(({card,id,need})=>{
      return `<section class="buy-row" tabindex="-1" data-id="${e(id)}">
      <div class="buy-card">${photoSlot(card,id)}${tile(card,id)}</div>
      ${personal?`<div class="list-edit"><span>${id===card.id?e(numberFor(card,id))+'　':''}必要枚数</span><div class="quantity">${controls(need,card.name+' '+id)}</div></div>`:
      `<small>${id===card.id?e(numberFor(card,id))+'　':''}必要 ${need}枚</small>`}
      <div class="basket-tools"><label>手持ち <select aria-label="${e(card.name+' '+id+' の手持ち枚数')}">
      ${Array.from({length:need+1},(_,i)=>'<option value="'+i+'">'+i+'枚</option>').join('')}</select></label>
      <label><input type="checkbox" aria-label="${e(card.name+' '+id+' を全枚数所持')}"> 全枚数あり</label><b data-missing></b></div>
      <div class="line-quote"></div>
      <div class="unit-row"><label>単価（円）<input data-price inputmode="numeric" type="text" maxlength="8" value="${manual[id]??''}" placeholder="未入力" aria-label="${e(card.name+' '+id+' の単価')}"></label><b data-subtotal></b></div>
      <div class="product-action"><span class="product-pr" hidden>PR</span>${storeLink(card,id)}</div><a class="more sold-help" hidden></a><div class="options"></div>
    </section>`}).join('');
    const find=s=>root.querySelector(s);
    const boxes=root.querySelectorAll('.buy-row');
    find('.shortfall').addEventListener('click',event=>{
      const id=event.target.closest('[data-need]')?.dataset.need;
      if(!id)return;
      const box=Array.from(boxes).find(row=>row.dataset.id===id);
      if(box&&!box.hidden){box.focus({preventScroll:true});box.scrollIntoView({block:'start'});}
    });
    showPhotos(root);
    const filter=find('.basket input'),copy=find('[data-copy]'),notice=find('[role=status]'),area=find('textarea');
    filter.checked=onlyMissing??(follow&&rows.some(r=>owned[r.id]>=r.need));
    const group=find('[data-group]'),bulk=find('[data-bulk]');
    group.checked=byShop;
    group.onchange=()=>{byShop=group.checked;refreshPrices();if(!byShop)update(false)};
    find('.freight').after(offers);
    const supplies=document.createElement('details');
    supplies.innerHTML='<summary>カードと一緒に用意するもの</summary>'+
      (personal||total>60?'<p>複数のデッキに分けるときは<a href="/guides/storage/">仕切り付きストレージ</a>、持ち歩く分は<a href="/guides/deck-cases/">デッキケース</a>で整理できます。</p>':
      '<p>'+total+'枚と交換用の予備をまとめて<a href="/guides/sleeves/">同じ柄のスリーブ</a>に。二重にするなら<a href="/guides/measure/">束の厚みを測って</a>からケースを選びましょう。</p>');
    offers.after(supplies);
    const exact=find('[data-exact]'),unit=find('[data-unit]'),budget=find('[data-budget]');
    exact.checked=settings.exact;unit.value=settings.unit??'';budget.value=settings.budget??'';
    function saveSettings(){
      if(!writeEstimate(settings))find('[data-save]').textContent='このタブでは条件を保存できません。';
    }
    unit.oninput=budget.oninput=()=>{
      settings.budget=budget.validity.valid&&budget.value!==''?budget.valueAsNumber:null;
      settings.unit=unit.validity.valid&&unit.value!==''?unit.valueAsNumber:null;
      saveSettings();refreshPrices();
    };
    const arrange=shopLayout(root,boxes),previousOptions=[];
    let text='';
    const freight=shippingPanel(find('.freight'),fees);
    let previousSummary;
    refreshPrices=()=>{
      const needed=shortages(rows,owned),summary=[];
      const {total,unknown,amounts}=estimate(needed,manual);
      const cost=projectedCost(total,unknown,settings.unit);
      const assumed=cost!==null&&unknown>0;
      // Use the same quote snapshot for labels, shipping, estimates and links.
      const quotes=new Map(needed.map((r,i)=>[r.id,amounts[i].quote]));
      const plan=shopPlan(needed,id=>quotes.get(id));
      arrange(byShop?plan.shops:[],plan.groups,filter.checked);
      freight(plan,total,unknown,assumed?settings.unit:null);
      const labels=new Map(needed.filter(r=>r.missing).map(r=>[r.id,r.card.name+'（'+numberFor(r.card,r.id)+'） '+r.missing+'枚']));
      text=Array.from(root.querySelectorAll('.buy-row'),box=>labels.get(box.dataset.id)).filter(Boolean).join('\n');
      if(area.value!==text)area.value=text;
      find('[data-plan]').textContent=!unit.validity.valid||!budget.validity.valid?'仮の単価は1円以上、予算は0円以上の整数で入力してください。':
        [assumed?'概算 '+yen(cost)+'（未確認 '+unknown+'枚 × '+yen(settings.unit)+'）':'',budgetNote(cost,settings.budget)].filter(Boolean).join(' ／ ');
      find('[data-estimate]').textContent=unknown?(total?'小計 '+yen(total)+' ／ ':'')+'単価未確認 '+unknown+'枚':'不足分の合計 '+yen(total);
      const jump=find('.missing-jump');
      const pending=[...root.querySelectorAll('.buy-row')].filter(box=>labels.has(box.dataset.id));
      jump.hidden=!pending.length;
      jump.querySelector('button').onclick=()=>{
        const target=pending.find(el=>!el.hidden);
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:'center'});
      };
      const known=amounts.filter((r,i)=>needed[i].missing&&r.quote?.price).length;
      jump.querySelector('small').textContent=known?'価格確認済み '+known+' / '+pending.length+'件（送料別）':'販売価格・在庫は各店舗でご確認ください。';
      const sold=amounts.reduce((n,row,i)=>n+(row.quote?.soldOut?needed[i].missing:0),0);
      if(sold)find('[data-estimate]').textContent+=' ／ 売り切れ '+sold+'枚（別の絵柄・代替候補を確認）';
      // Do not offer copies already reserved for another slot as spares.
      let spare={};
      try{
        spare=inventory();
        for(const {card} of rows)for(const id of [card.id,...card.prints])delete spare[id];
      }catch{}
      amounts.forEach(({quote,amount},i)=>{
        const box=boxes[i],{card,id}=rows[i];
        box.querySelector('.line-quote').innerHTML=quoteNote(quote);
        const options=box.querySelector('.options');
        const optionsForCard=alternativesFor(needed[i],manual);
        const html=compareOptions(needed[i],manual,swaps,index,optionsForCard,spare);
        if(needed[i].missing)summary.push(shortageItem(needed[i],optionsForCard,settings.exact));
        if(html!==previousOptions[i]){
          previousOptions[i]=html;
          const open=options.firstElementChild?.open;
          options.innerHTML=html;
          if(open&&options.firstElementChild)options.firstElementChild.open=true;
        }
        const field=box.querySelector('[data-price]');
        field.placeholder=quote?.price?String(quote.price):'未入力';
        box.querySelector('[data-subtotal]').textContent=amount==null?'—':yen(amount);
        const url=quote?.soldOut?null:card.products?.[id];
        const link=box.querySelector('.store-link');
        const rescue=box.querySelector('.sold-help');
        rescue.hidden=!quote?.soldOut||!needed[i].missing;
        if(!rescue.hidden){
          rescue.href=cardPath(card.id)+'?print='+encodeURIComponent(id)+'#printing';
          rescue.textContent=settings.exact?'この収録番号を確認する →':'別の収録番号・購入先を確認 →';
        }
        link.parentElement.hidden=!needed[i].missing;
        const slot=box.querySelector('[data-photo]');
        link.previousElementSibling.hidden=!url||!slot;
        link.href=editionLinks(card.name,numberFor(card,id),url).product;
        link.onclick=event=>{
          if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
          if(url&&quoteFor(id,url)?.soldOut){event.preventDefault();refreshPrices();return}
          const ad=shoppingAd(slot,id,url);
          if(ad&&ad.isConnected){event.preventDefault();ad.click()}
        };
        link.textContent=productLabel(url);
        link.setAttribute('aria-label',card.name+' '+numberFor(card,id)+' '+productLabel(url));
      });
      const list=find('.shortfall'),items=summary.join('');
      list.hidden=!items;
      if(items!==previousSummary){list.querySelector('ul').innerHTML=items;previousSummary=items;}
    };
    function update(save=true){
      find('[data-stock-note]').textContent=stockError?'所持一覧を読み込めません。保存設定を確認してください。':
        follow?'所持一覧を反映中。手持ちを変更すると、このリストだけの入力に切り替わります。':
        '手持ちはこのリストだけの入力です。所持一覧には保存されません。';
      const current=shortages(rows,owned);
      if(follow&&!stockError&&!current.some(r=>r.have))find('[data-stock-note]').textContent='所持一覧に該当するカードがありません。手持ちの枚数を下で入力できます。';
      const todo=current.filter(r=>r.missing);
      const kit=document.querySelector('[data-kit-note]');
      if(kit)kit.textContent=personal?'購入リストは複数のデッキを含む場合があります。デッキごとの枚数でサイズを確認しましょう。':total+'枚'+(todo.length?'のデッキです':'がそろいました')+'。予備も含めてスリーブを選び、重ねる場合はケースの厚みも確認しましょう。';
      // Preserve the indexed input bindings. Move completed rows only after editing.
      if(!byShop&&!Array.from(boxes).some(box=>box.contains(document.activeElement))){
        const missingIds=new Set(todo.map(r=>r.id));
        const priority=Array.from(boxes).sort((a,b)=>Number(missingIds.has(b.dataset.id))-Number(missingIds.has(a.dataset.id)));
        const order=root.querySelectorAll('.buy-row');
        if(priority.some((box,i)=>order[i]!==box))root.append(...priority);
      }
      const left=todo.reduce((n,r)=>n+r.missing,0);
      const types=new Set(todo.map(r=>r.card.id)).size;
      find('h2').textContent=left?'全'+total+'枚中、不足 '+types+'種類・'+left+'枚':'全'+total+'枚がそろいました';
      copy.disabled=!left;
      if(bulk)bulk.disabled=!left;
      notice.textContent='';area.hidden=true;
      owned={};
      current.forEach(({id,have,missing},i)=>{
        if(have)owned[id]=have;
        const row=boxes[i];
        row.querySelector('input').checked=!missing;
        row.querySelector('select').value=have;
        row.querySelector('[data-missing]').textContent=missing?'あと'+missing+'枚':'そろった';
        row.hidden=filter.checked&&!missing;
      });
      refreshPrices();
      if(save)try{
        if(follow)sessionStorage.removeItem(key);
        else if(auto||Object.keys(owned).length)sessionStorage.setItem(key,JSON.stringify(owned));
        else sessionStorage.removeItem(key);
        if(auto)sessionStorage.removeItem(legacy);
      }catch{find('[data-save]').textContent='この環境では入力を保存できません。'}
    }
    boxes.forEach((box,i)=>{
      const {id,need}=rows[i];
      const price=box.querySelector('[data-price]');
      price.oninput=()=>{
        const value=price.value.normalize('NFKC').trim();
        const valid=/^\d+$/.test(value)&&validPrice(+value);
        price.setAttribute('aria-invalid',String(Boolean(value&&!valid)));
        if(valid)manual[id]=+value;
        else delete manual[id];
        try{sessionStorage.setItem(priceKey,JSON.stringify(manual))}
        catch{find('[data-save]').textContent='この環境では入力を保存できません。'}
        refreshPrices();
      };
      if(personal)for(const button of box.querySelectorAll('[data-step]')){
        button.onclick=()=>{
          if(!adjust(cards,id,Number(button.dataset.step)))return;
          draw(filter.checked);
          const updated=[...root.querySelectorAll('.buy-row')].find(row=>row.dataset.id===id);
          if(need>1||button.dataset.step==='1')updated?.querySelector('[data-step="'+button.dataset.step+'"]')?.focus({preventScroll:true});
          else notify('購入リストから削除しました');
        };
      }
      box.querySelector('select').onchange=event=>{follow=false;stockError=false;owned[id]=Number(event.target.value);update()};
      box.querySelector('input').onchange=event=>{follow=false;stockError=false;owned[id]=event.target.checked?need:0;update()};
    });
    filter.onchange=()=>update(false);
    function applyInventory(){
      try{owned=collected();stockError=false;follow=auto;update();return true}
      catch{notice.textContent='所持一覧を読み込めませんでした。';return false}
    }
    refreshStock=()=>{
      if(follow)applyInventory();
      else notice.textContent='別の画面で所持枚数が変わりました。「所持一覧を反映」で更新できます。';
    };
    exact.onchange=()=>{
      if(!follow&&Object.keys(owned).length&&!confirm('手持ちの入力を所持一覧の枚数で置き換えますか？')){
        exact.checked=settings.exact;return;
      }
      settings.exact=exact.checked;
      if(!applyInventory()){exact.checked=!exact.checked;settings.exact=exact.checked;return}
      saveSettings();
    };
    find('[data-import]').onclick=()=>{
      filter.checked=false;
      if(applyInventory())notice.textContent=(settings.exact?'指定の収録番号だけで':'絵柄違いを含めて')+'反映しました。所持一覧は変わりません。';
    };
    find('[data-reset]').onclick=()=>{owned={};follow=false;stockError=false;filter.checked=false;update()};
    if(sample)find('[data-fill]').onclick=()=>{
      follow=false;stockError=false;owned=Object.fromEntries(listRows(cards,root.dataset.before).map(r=>[r.id,r.need]));
      update();
    };
    if(bulk)bulk.onclick=()=>{
      try{
        const existing=personalRows(cards);
        const alreadyOwned=JSON.parse(sessionStorage.getItem(ownedKey))||{};
        const merge=mergeMissing(existing,alreadyOwned,shortages(rows,owned));
        if(!merge){notice.textContent='合計300枚を超えるため追加できません。購入リストの枚数を減らしてください。';return}
        if(merge.added)localStorage.setItem(personalKey,merge.value);
        notice.innerHTML=(merge.added?merge.added+'枚を追加しました。':'不足分はすでに購入リストに入っています。')+
          ' <a href="/decks/list/">購入リストを見る ›</a>';
      }catch{notice.textContent='購入リストに追加できませんでした。ブラウザの保存設定をご確認ください。'}
    };
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(text);notice.textContent='不足分をコピーしました。'}
      catch{notice.textContent='下の一覧を選択してコピーしてください。';area.hidden=false;area.select()}
    };
    update(false);
  }
  root.textContent='カードを確認しています…';
  cards=await catalogData();index=new Map(cards.map(c=>[c.id,c]));
  window.addEventListener('storage',event=>{
    if(!location.hash&&(!event.key||event.key===personalKey))draw();
    if(!event.key||event.key===storageKey)refreshStock();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted){Object.keys(manual).forEach(k=>delete manual[k]);Object.assign(manual,readPrices());draw()}});
  window.addEventListener('hashchange',()=>{draw();root.scrollIntoView({block:'start'})});
  draw();
  watchQuotes(()=>refreshPrices());
}
