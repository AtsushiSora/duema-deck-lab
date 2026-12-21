import {escapeHTML as e,normalize,cardPath,printingPath} from './shared.js';
import {catalogData} from './catalog.js';
import {readPrices,watchQuotes,estimate,yen,readEstimate,writeEstimate,budgetNote,projectedCost} from './market.js';

export const storageKey='guide.collection.v1';
export function validateInventory(value,index){
  if(!value||Array.isArray(value)||typeof value!=='object')throw Error('format');
  const items=Object.create(null);
  for(const [id,n] of Object.entries(value)){
    if(!id||['__proto__','prototype','constructor'].includes(id)||!Number.isInteger(n)||n<1||n>999||index&&!index.has(id))throw Error('item');
    items[id]=n;
  }
  return items;
}
export function inventory(){
  return validateInventory(JSON.parse(localStorage.getItem(storageKey)??'{}'));
}
function save(id,n){
  const items=inventory();
  if(n===0)delete items[id];else items[id]=n;
  localStorage.setItem(storageKey,JSON.stringify(validateInventory(items)));
}
const message='保存できません。ブラウザの保存設定と空き容量を確認してください。';
export function initCounter(picker){
  const bar=document.createElement('div');
  bar.className='own-count';
  bar.innerHTML='<label>所持枚数 <input type="number" inputmode="numeric" min="0" max="999" required></label><button type="button">保存</button><a href="/decks/#collection">所持一覧</a><small role="status"></small>';
  picker.after(bar);
  const input=bar.querySelector('input'),note=bar.querySelector('small');
  function refresh(){
    bar.hidden=!picker.value;
    try{input.value=inventory()[picker.value]||0;input.defaultValue=input.value;note.textContent='この絵柄の枚数をこの端末に保存します。'}
    catch{note.textContent=message}
  }
  bar.querySelector('button').onclick=()=>{
    if(!picker.value||!input.reportValidity())return;
    try{save(picker.value,input.valueAsNumber);input.defaultValue=input.value;note.textContent=input.value+'枚で保存しました。'}
    catch{note.textContent=message}
  };
  picker.addEventListener('change',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',event=>{
    if(event.key!==null&&event.key!==storageKey)return;
    if(input.value===input.defaultValue)refresh();
    else note.textContent='別のタブで所持一覧が更新されました。枚数を確認してから保存してください。';
  });
  refresh();
}
export function allocate(rows,items,allowOther,onUse){
  const left={...items},used=Object.create(null);
  // Reserve every exact printing before assigning any substitute.
  for(const {id,need} of rows){
    used[id]=Math.min(need,left[id]||0);
    left[id]=(left[id]||0)-used[id];
    if(used[id])onUse?.(id,id,used[id]);
  }
  if(allowOther)for(const {id,need,card} of rows){
    for(const print of [card.id,...card.prints]){
      const qty=Math.min(need-used[id],left[print]||0);
      if(qty){used[id]+=qty;left[print]-=qty;onUse?.(id,print,qty)}
      if(used[id]===need)break;
    }
  }
  return used;
}
export function initCollection(panel){
  const output=panel.querySelector('[data-shelf]'),note=panel.querySelector('[role=status]');
  const shelf=panel.querySelector('#collection'),fit=panel.querySelector('#deck-fit');
  let items,index,limit=24,watching=false;
  const failure=text=>{note.textContent=text;fit.querySelector('[data-fit-status]').textContent=text};
  const search=panel.querySelector('[type=search]');
  function redraw(){
    items=inventory();
    const entries=Object.entries(items),q=normalize(search.value);
    const matches=entries.filter(([id])=>normalize((index.get(id)?.name||'')+id).includes(q));
    panel.querySelector('[data-total]').textContent=new Set(entries.map(([id])=>index.get(id)?.id||id)).size+'種類・'+entries.reduce((s,[,n])=>s+n,0)+'枚';
    output.innerHTML=matches.slice(0,limit).map(([id,n])=>{
      const card=index.get(id);
      return `<div class="own-row"><a href="${card?cardPath(card.id)+'?print='+encodeURIComponent(id):'/cards/'}">${e(card?.name||'未登録')}<small>${e(id.toUpperCase())}</small></a>
      <button data-edit="${e(id)}" value="-1" aria-label="${e(card?.name)}を1枚減らす">−</button><b>${n}枚</b><button data-edit="${e(id)}" value="1" aria-label="${e(card?.name)}を1枚増やす" ${n>=999?'disabled':''}>＋</button></div>`;
    }).join('')||'<p>カードの詳細で絵柄を選んで枚数を保存できます。<a href="/cards/">カードを探す →</a></p>';
    panel.querySelector('[data-more]').hidden=matches.length<=limit;
    if(fit.open)renderMatches(panel,index,items);
  }
  search.oninput=()=>{limit=24;if(index)redraw()};
  output.onclick=ev=>{
    const btn=ev.target.closest('[data-edit]');
    if(!btn)return;
    try{
      const id=btn.dataset.edit;
      const count=(inventory()[id]||0)+Number(btn.value);
      if(!count&&!confirm('この絵柄を所持一覧から外しますか？'))return;
      save(id,count);redraw();note.textContent=count+'枚で保存しました。';
    }catch{note.textContent=message}
  };
  panel.querySelector('[data-more]').onclick=()=>{limit+=24;redraw()};
  panel.querySelector('[data-export]').onclick=()=>{
    try{
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([JSON.stringify({schema:storageKey,items:inventory()})],{type:'application/json'}));
      link.download='decklab-collection.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    }catch{note.textContent=message}
  };
  panel.querySelector('[type=file]').onchange=async ev=>{
    try{
      const file=ev.target.files[0];if(!file)return;
      if(!index||file.size>4000000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.schema!==storageKey)throw Error();
      const valid=validateInventory(data.items,index);
      if(!confirm('所持一覧をファイルの'+Object.keys(valid).length+'件で置き換えますか？'))return;
      localStorage.setItem(storageKey,JSON.stringify(valid));search.value='';redraw();note.textContent='所持一覧を復元しました。';
    }catch{note.textContent='復元できませんでした。所持一覧のファイルと保存設定をご確認ください。'}
    finally{ev.target.value=''}
  };
  function sync(){try{redraw()}catch{failure(message)}}
  async function load(){
    if(!shelf.open&&!fit.open||panel.hasAttribute('aria-busy'))return;
    if(index){sync();startQuotes();return}
    failure('');
    panel.setAttribute('aria-busy','true');
    try{
      const cards=await catalogData();
      index=new Map(cards.flatMap(c=>[c.id,...c.prints].map(id=>[id,c])));
      sync();
      startQuotes();
    }catch{failure('読み込めませんでした。もう一度開いてください。')}finally{panel.removeAttribute('aria-busy')}
  }
  function startQuotes(){
    if(!fit.open||watching)return;
    watching=true;
    watchQuotes(()=>{if(fit.open&&items)renderMatches(panel,index,items)});
  }
  shelf.ontoggle=fit.ontoggle=load;
  function open(){
    for(const section of [shelf,fit])if(location.hash==='#'+section.id)section.open=true;
  }
  window.addEventListener('hashchange',open);open();
  const unit=panel.querySelector('[data-unit]'),budget=panel.querySelector('[data-budget]'),exact=panel.querySelector('[data-exact]');
  function restore(){
    const data=readEstimate();
    unit.value=data.unit??'';budget.value=data.budget??'';exact.checked=data.exact;
    if(data.unit!=null||data.budget!=null||data.exact)fit.querySelector('.fit-options').open=true;
    if(index)sync();
  }
  restore();
  window.addEventListener('pageshow',ev=>{if(ev.persisted)restore()});
  window.addEventListener('storage',ev=>{if(index&&(!ev.key||ev.key===storageKey))sync()});
  const changeFilter=()=>{delete fit.dataset.limit;if(index)sync()};
  for(const control of fit.querySelectorAll('[data-ready],[data-swap-ready],[data-sort],[data-fit-group]'))control.onchange=changeFilter;
  fit.querySelector('[data-fit-search]').oninput=changeFilter;
  fit.querySelector('[data-fit-more]').onclick=()=>{
    const current=fit.querySelectorAll('.deck-fit').length;
    fit.dataset.limit=current+fitBatch;
    sync();
    fit.querySelectorAll('.deck-fit>a:first-child')[current]?.focus();
  };
  unit.oninput=budget.oninput=exact.onchange=()=>{
    if(!writeEstimate({unit:unit.valueAsNumber,budget:budget.valueAsNumber,exact:exact.checked}))note.textContent='このタブでは予算を引き継げません。';
    if(index)renderMatches(panel,index,items);
  };
}

// The fragment carries only the selected 40 copies. Keep all surplus, costs
// and the rest of the collection on this device.
function trialHash(name,copies){
  const cards=[],cardArt=Object.create(null);
  for(const [id,art] of copies){
    cards.push({id,count:art.length});
    if(art.some(Boolean))cardArt[id]=art;
  }
  const data={name,cards};
  if(Object.keys(cardArt).length)data.cardArt=cardArt;
  return '#try='+encodeURIComponent(JSON.stringify(data));
}
function matchCopies(name,cards,index,items,exact){
  const rows=Object.entries(cards).map(([id,need])=>({card:index.get(id),id,need}));
  const copies=new Map();
  const used=allocate(rows,items,!exact,(requested,print,count)=>{
    const id=index.get(requested).id;
    if(!copies.has(id))copies.set(id,[]);
    copies.get(id).push(...Array(count).fill(print===id?null:print));
  });
  const needs=rows.map(r=>({...r,missing:r.need-used[r.id]}));
  const missing=needs.reduce((s,r)=>s+r.missing,0);
  const trial=!missing&&rows.reduce((sum,row)=>sum+row.need,0)===40?trialHash(name,copies):'';
  return {needs,missing,trial};
}
export function matches(recipes,index,items,manual,unit,lookup,exact=false){
  return recipes.map(({name,url,cards,options=[]})=>{
    const {needs,missing,trial}=matchCopies(name,cards,index,items,exact);
    const {total,unknown}=estimate(needs,manual,lookup);
    const cost=projectedCost(total,unknown,unit);
    const hash=needs.map(r=>encodeURIComponent(r.id)+':'+r.need).join(',');
    const shortages=needs.filter(r=>r.missing);
    const alternatives=[];
    // Preserve the original shortage and price. Offer a separate draft only
    // when one substitution completes the deck using spare owned copies.
    if(!exact&&shortages.length===1){
      const shortage=shortages[0];
      for(const option of options){
        if(option.from!==shortage.card.id||!option.allowed.includes(missing))continue;
        const target=index.get(option.to);
        if(!target)continue;
        const draft={...cards};
        draft[shortage.id]-=missing;
        if(!draft[shortage.id])delete draft[shortage.id];
        draft[option.to]=(draft[option.to]||0)+missing;
        const alt=matchCopies(name+'（入れ替え案）',draft,index,items,false);
        if(alt.trial)alternatives.push({...option,target,trial:alt.trial});
      }
    }
    return {name,url,missing,total,unknown,cost,hash,trial,shortages,alternatives};
  });
}
const fitBatch=6;
export function filterRecipes(recipes,index,group,query){
  const words=query.trim().split(/\s+/).map(normalize).filter(Boolean);
  return recipes.filter(r=>{
    if(group&&group!==r.group)return false;
    if(!words.length)return true;
    const fields=[r.name,...Object.keys(r.cards).flatMap(id=>[id,index.get(id)?.name||''])].map(normalize);
    return words.every(word=>fields.some(value=>value.includes(word)));
  });
}
function renderMatches(panel,index,items){
  const unit=panel.querySelector('[data-unit]');
  const cap=panel.querySelector('[data-budget]'),exact=panel.querySelector('[data-exact]').checked;
  const budget=cap.validity.valid&&cap.value!==''?cap.valueAsNumber:null;
  const fit=panel.querySelector('#deck-fit');
  const recipes=JSON.parse(fit.querySelector('script').textContent);
  const filtered=filterRecipes(recipes,index,fit.querySelector('[data-fit-group]').value,fit.querySelector('[data-fit-search]').value);
  const rows=matches(filtered,index,items,readPrices(),unit.valueAsNumber,undefined,exact);
  const ready=fit.querySelector('[data-ready]').checked;
  const swap=fit.querySelector('[data-swap-ready]');
  if(swap){
    swap.disabled=exact;
    if(exact)swap.checked=false;
    fit.querySelector('[data-swap-note]').hidden=!exact;
    fit.querySelector('[data-swap-count]').textContent=rows.filter(r=>r.alternatives.length).length+'件';
  }
  const withSwap=!!swap?.checked;
  const results=ready||withSwap?rows.filter(r=>
    (ready&&r.missing===0)||(withSwap&&r.alternatives.length>0)
  ):rows;
  const within=results.filter(r=>r.cost!==null&&r.cost<=budget).length;
  const unknown=results.filter(r=>r.cost===null).length;
  panel.querySelector('[data-fit-status]').textContent=!unit.validity.valid||!cap.validity.valid?'仮の単価は1円以上、予算は0円以上の整数で入力してください。':
    budget===null?'':(results.some(r=>r.alternatives.length)?'元の構築で':'')+`予算内 ${within}件 ／ 全${results.length}件`+(unknown?'（単価未確認 '+unknown+'件）':'');
  const price=panel.querySelector('[data-sort]').value==='cost';
  results.sort((a,b)=>(price?(a.cost??Infinity)-(b.cost??Infinity):0)||a.missing-b.missing||b.alternatives.length-a.alternatives.length||a.name.localeCompare(b.name,'ja'));
  fit.querySelector('[data-ready-count]').textContent=rows.filter(r=>r.missing===0).length+'件';
  const visible=results.slice(0,Number(fit.dataset.limit)||fitBatch);
  const more=fit.querySelector('[data-fit-more]');
  more.hidden=visible.length===results.length;
  more.textContent='次の'+Math.min(fitBatch,results.length-visible.length)+'件を表示';
  fit.querySelector('[data-fit-count]').textContent=visible.length+' / '+results.length+'件を表示';
  const list=fit.querySelector('[data-matches]');
  const expanded=new Set([...list.querySelectorAll('details[open]')].map(el=>el.dataset.deck));
  list.innerHTML=visible.map(r=>`<div class="deck-fit">
    <a href="${e(r.url)}">${e(r.name)}</a>
    <div><b>${r.alternatives.length?'元の構築まで':''}${r.missing?'あと'+r.missing+'枚':'40枚そろいました'}</b>　${r.cost===null?'単価未確認 '+r.unknown+'枚':(r.unknown?'概算 ':'')+yen(r.cost)}</div>
    ${budget!==null?`<small class="budget-note">${budgetNote(r.cost,budget)}</small>`:''}
    <progress value="${40-r.missing}" max="40" aria-label="所持 ${40-r.missing}枚"></progress>
    ${r.trial?`<a class="play-owned" href="/${e(r.trial)}" aria-label="${e(r.name)}を手持ちの40枚で編集">手持ちの40枚で編集 →</a><small>保存前に確認できます。対戦アプリにない絵柄は標準の絵柄になります。</small>`:''}
    ${r.missing?`<details class="fit-needs" data-deck="${e(r.url)}" ${expanded.has(r.url)?'open':''}>
      <summary>足りないカード ${r.shortages.length}種類</summary>
      ${r.shortages.map(({card,id,missing})=>`<a href="${e(printingPath(card.id,id))}"><span>${e(card.name)}<small>${e(id.toUpperCase())}</small></span><b>あと${missing}枚</b></a>`).join('')}
    </details>`:''}
    ${r.alternatives.map(({target,role,note,trial})=>`<details class="fit-swap" data-deck="${e(r.url+target.id)}" ${expanded.has(r.url+target.id)?'open':''}>
      <summary>${r.missing}枚入れ替えて組む（追加購入なし）</summary>
      <p>${e(r.shortages[0].card.name)}<br>→ <a href="${cardPath(target.id)}">${e(target.name)}</a> <b>×${r.missing}枚</b></p>
      <b>${e(role)}</b><p>${e(note)}</p>
      <a class="play-owned" href="/${e(trial)}">入れ替え案を編集 →</a>
      <small>元の構築・購入リスト・所持枚数は変わりません。未対応の絵柄は標準表示です。</small>
    </details>`).join('')}
    <a href="/decks/list/?collection=1#${e(r.hash)}">${r.missing?'不足分と内訳':'40枚の内訳'}を見る →</a></div>`).join('')||
    (!rows.length?'<p>該当するデッキはありません。名前や対象を変えてください。</p>':
      withSwap&&!ready?'<p>手持ちで40枚そろう入れ替え案はありません。絞り込みを外すと、元の構築に足りないカードを確認できます。</p>':
      '<p>まだ40枚そろう構築はありません。絞り込みを外すと、不足枚数を確認できます。</p>');
}

export function toggleSetCounts(root){
  const start=root.querySelector('[data-stock-start]'),status=root.querySelector('[data-stock-message]');
  const on=start.getAttribute('aria-pressed')!=='true';
  start.setAttribute('aria-pressed',String(on));
  start.textContent=on?'入力を終える':'所持枚数を入力';
  status.textContent=on?'この端末に収録番号ごとの枚数を保存します。':'';
  if(!root.querySelector('.stock-step')){
    const controls=new Map();
    function refresh(){
      try{
        const items=inventory();
        for(const [id,bar] of controls){
          const n=items[id]||0;
          bar.querySelector('output').textContent=n+'枚';
          bar.firstElementChild.disabled=!n;
          bar.lastElementChild.disabled=n>=999;
        }
      }catch{status.textContent=message}
    }
    for(const art of root.querySelectorAll('[data-stock-id]')){
      const id=art.dataset.stockId;
      const bar=document.createElement('div');
      bar.className='stock-step';
      const title=e(art.nextElementSibling.querySelector('b').textContent)+' '+e(id.toUpperCase());
      bar.innerHTML='<button type="button" class="sub" value="-1" aria-label="'+title+'を1枚減らす">−</button><output></output><button type="button" class="sub" value="1" aria-label="'+title+'を1枚増やす">＋</button>';
      art.parentElement.append(bar);
      controls.set(id,bar);
      bar.onclick=event=>{
        const btn=event.target.closest('button');
        if(!btn)return;
        try{
          const n=(inventory()[id]||0)+Number(btn.value);
          if(!n&&!confirm('この収録番号を所持一覧から外しますか？'))return;
          save(id,n);refresh();
          status.textContent=id.toUpperCase()+' を'+n+'枚で保存しました。';
        }catch{status.textContent=message}
      };
    }
    window.addEventListener('storage',event=>{if(!event.key||event.key===storageKey)refresh()});
    window.addEventListener('pageshow',refresh);
    refresh();
  }
  for(const el of root.querySelectorAll('.stock-step'))el.hidden=!on;
}
