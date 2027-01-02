import {cardPath,printingPath,escapeHTML as e} from './shared.js';
import {quoteFor,yen,validPrice} from './market.js';

export function alternativesFor({id,card,missing},manual,lookup=quoteFor){
  if(!missing)return [];
  const prices=[card.id,...card.prints].map(print=>{
    const url=card.products?.[print],q=lookup(print,url);
    const price=manual[print]??q?.price;
    return {print,price:validPrice(price)?price:null,out:q?.soldOut,shop:url?new URL(url).pathname.split('/')[1]:''};
  });
  const selected=prices.find(p=>p.print===id);
  return prices.filter(p=>p.print!==id&&!p.out&&(p.price||p.shop))
   .sort((a,b)=>(a.price??Infinity)-(b.price??Infinity))
   .map(p=>({...p,saving:selected&&!selected.out&&selected.price&&p.price?(selected.price-p.price)*missing:null}));
}

// Build a single index per inventory snapshot, not a full catalog scan per missing card.
const ownedSuggestions=new WeakMap();
function suggestion(card,index,spare,owned){
  if(!card.type||!card.civ||!/^\d+$/.test(card.cost))return;
  const key=c=>[c.civ,c.cost,c.type].join('|');
  if(!ownedSuggestions.has(spare)){
    const candidates=new Map();
    if(Object.keys(spare).length)for(const x of index.values()){
      const k=key(x);
      if(!candidates.has(k)&&owned(x)>0)candidates.set(k,x);
    }
    ownedSuggestions.set(spare,candidates);
  }
  return ownedSuggestions.get(spare).get(key(card));
}
export function compareOptions(row,manual,swaps,index,offers=alternativesFor(row,manual),spare={}){
  if(!row.missing)return '';
  const id=row.card.id;
  const choices=offers.slice(0,5).map(({print,price,saving,shop})=>
    `<p><a href="${cardPath(id)}?print=${encodeURIComponent(print)}">${e(print.toUpperCase())}</a>　${e(shop)}　${price?yen(price)+'/枚':'単価未確認'}${saving>0?'（'+row.missing+'枚で'+yen(saving)+'安い）':''}</p>`);
  const owned=card=>[card.id,...card.prints].reduce((n,id)=>n+(spare[id]||0),0);
  const others=swaps.filter(([a,b])=>a===id||b===id).map(([a,b,label,why])=>{
    const other=index.get(a===id?b:a);
    if(!other)return "";
    const [offer]=alternativesFor({card:other,id:null,missing:1},manual);
    const href=printingPath(other.id,offer?.print);
    const have=owned(other);
    return `<p>${have?'<b>所持 '+have+'枚</b>　':''}${e(label)}　<a href="${href}">${e(other.name)}</a>　${offer?.price?yen(offer.price)+'/枚から':'価格未確認'}<small>${e(why)}</small></p>`;
  });
  if(!others.length){
    const match=suggestion(row.card,index,spare,owned);
    if(match&&match.id!==id)others.push(`<p>手持ちから比較　<a href="${printingPath(match.id)}">${e(match.name)}</a>（所持 ${owned(match)}枚）<small>文明・コスト・種類が同じ候補です。能力やデッキの使用制限は個別にご確認ください。</small></p>`);
  }
  if(!choices.length&&!others.length)return '';
  return `<details><summary>別の絵柄・代替候補を見る</summary>${choices.join('')}${others.join('')}<small>価格は確認分のみ、送料別です。候補ごとに効果や使用条件を確認してください。</small></details>`;
}

export function shopCode({id,card},lookup=quoteFor){
  const url=card.products?.[id];
  return url&&!lookup(id,url)?.soldOut?new URL(url).pathname.split('/')[1]:'';
}

export function shopPlan(rows,lookup=quoteFor){
  const groups=new Map(),search=[];
  const shops=rows.map(row=>{
    const shop=shopCode(row,lookup);
    if(row.missing){
      groups.set(shop,(groups.get(shop)||0)+row.missing);
      if(!shop)search.push([row.id,row.missing]);
    }
    return shop;
  });
  return {groups,shops,searchKey:JSON.stringify(search)};
}

export function shippingPanel(container,fees){
  let groups,subtotal,unknown,assumed;
  const lines=container.querySelector('div'),out=container.querySelector('output');
  function update(){
    const keys=[...groups.keys()];
    const pending=keys.filter(k=>!fees.has(k));
    const sum=keys.reduce((s,k)=>s+(fees.get(k)||0),0);
    if(assumed){
      out.textContent='送料'+(pending.length?'確認分のみ':'込み')+'の概算 '+yen(subtotal+sum+assumed*unknown)+(pending.length?'（送料未確認 '+pending.length+'件）':'');
      return;
    }
    out.textContent=unknown||pending.length?'確認分 '+yen(subtotal+sum)+'（未確認　単価 '+unknown+'枚・送料 '+pending.length+'件）':'送料込み '+yen(subtotal+sum);
  }
  lines.oninput=ev=>{
    const el=ev.target,shop=el.dataset.shop;
    if(el.value!==''&&el.validity.valid)fees.set(shop,el.valueAsNumber);
    else fees.delete(shop);
    update();
  };
  const fields=new Map();
  let previousSearch;
  return ({groups:counts,searchKey},total,unpriced,unit=null)=>{
    // The unassigned fee is a combined estimate for just these printings.
    if(previousSearch!==searchKey){
      previousSearch=searchKey;
      fees.delete('');
      fields.get('')?.remove();
      fields.delete('');
    }
    assumed=unit;
    groups=counts;subtotal=total;unknown=unpriced;
    container.hidden=!groups.size;
    // Leave active inputs in place on price refresh. A shop may disappear
    // temporarily, but its fee must never carry over to another seller.
    for(const [shop,label] of fields)if(!groups.has(shop)){
      label.remove();
      fields.delete(shop);
    }
    for(const [shop,n] of groups){
      let label=fields.get(shop);
      if(!label){
        label=document.createElement('label');
        label.innerHTML=`<span></span><input type="number" min="0" max="9999999" inputmode="numeric" placeholder="送料（円）" value="${fees.get(shop)??''}" data-shop="${e(shop)}">`;
        fields.set(shop,label);
        lines.append(label);
      }
      label.firstElementChild.textContent=(shop||'検索・売り切れ分の合算')+'（'+n+'枚）';
    }
    update();
  };
}

// Compare two offers including additional postage for a single checkout.
export function offerCost(unit,n,fee){
  if(!validPrice(unit)||!Number.isInteger(n)||n<1||n>300||!Number.isInteger(fee)||fee<0||fee>9999999)return null;
  return unit*n+fee;
}
export function offerPanel(container){
  container.innerHTML='<summary>送料込みで2店を比較</summary><small>同じカードの必要枚数を入れ、まとめ買いのときは追加でかかる送料だけを入力します。</small>'+
    '<label>必要枚数<input type="number" min="1" max="300" value="1" inputmode="numeric"></label>'+
    ['A店','B店'].map(label=>['単価','送料'].map(t=>'<label>'+label+' '+t+'（円）<input type="number" inputmode="numeric" min="'+(t==='送料'?0:1)+'" placeholder="未入力"></label>').join('')).join('')+
    '<output aria-live="polite"></output>';
  container.oninput=()=>{
    const [n,a,af,b,bf]=Array.from(container.querySelectorAll('input'),el=>el.valueAsNumber);
    const x=offerCost(a,n,af),y=offerCost(b,n,bf);
    container.querySelector('output').textContent=x===null||y===null?'枚数・単価・送料を入力してください。送料無料なら0円です。':
      'A店 '+yen(x)+' ／ B店 '+yen(y)+'　'+(x===y?'同額です':(x<y?'A店':'B店')+'が'+yen(Math.abs(x-y))+'安くなります');
  };
}
