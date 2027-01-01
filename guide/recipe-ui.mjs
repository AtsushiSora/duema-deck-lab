import {escapeHTML as e,photoSlot,cardPath} from './assets/shared.js';
import {origin,paths} from './layout.mjs';

// The weekly ranking measures tournament placements, not sales or page views.
export function weeklyShelf(week,entries,byID,limit){
 const decks=entries.slice(0,limit).map(({slug,deck:d,rank,count})=>{
  const cards=Object.entries(d.cards).map(([id,count])=>({id,count}));
  const focus=[...new Set([d.photo,...d.focus,...Object.keys(d.cards)])].map(id=>byID.get(id));
  const game=encodeURIComponent(JSON.stringify({name:d.name,cards}));
  const href=paths[16]+slug+'/';
  return `<article class="lineup-card">
   <div class="lineup-head"><b>${rank}位</b>同系統の入賞 ${count}件</div>
   <div class="lineup-art">${gallery(focus)}</div>
   <h3><a href="${href}">${e(d.name)}</a></h3>
   <small>${e(d.style)}</small>
   <div class="lineup-links"><a href="${href}#recipe">40枚を見る</a><a href="${origin}/#play=${game}">CPU対戦 ↗</a></div></article>`;
 }).join('');
 return `<section class="lineups" data-product-photos><div class="heading"><div><small>ORIGINAL CS</small><h2>大会で活躍したデッキ</h2></div><a href="${paths[16]}">一覧へ ›</a></div>
  <small>${week.from} 〜 ${week.to} の入賞件数順。各レシピは一例です。</small>
  <div class="lineup-grid">${decks}</div>${photoNote(decks)}</section>`;
}
function photoNote(content){
 return content.includes('data-photo=')?'<small class="photo-note">PR　商品画像から楽天市場で購入すると、当サイトが報酬を受け取る場合があります。</small>':'';
}

// Each tile links to the guide independently of the signed image link.
function gallery(cards){
 const seen=new Set();
 return cards.filter(c=>!seen.has(c.id)&&seen.add(c.id)).sort((a,b)=>Number(!!b.photos)-Number(!!a.photos)).slice(0,3)
  .map(c=>`<div class="sample">${photoSlot(c,c.photos?.[0])}<a class="sample-name" href="${cardPath(c.id)}">${e(c.name)}</a></div>`).join('');
}
function colors(cards){
 return [...new Set(cards.flatMap(c=>c.civ.split('/')))].map(color=>`<span class="color-name" data-color="${e(color)}">${e(color)}</span>`).join(' ');
}
export function directory(items,transfer,resolve){
 const content=items.map(({label,name,description,level,rows,url,more,extra})=>{
  const cards=rows.slice().sort((a,b)=>b.count-a.count).map(r=>resolve(r.id));
  const play=transfer(name,rows,extra).match(/href="([^"]+\/#play=[^"]+)"/)?.[1];
  const total=rows.reduce((n,r)=>n+r.count,0);
  return `<article class="lineup-card"><a class="genre" href="${more}">${label} ›</a>
   <div class="lineup-art">${gallery(cards)}</div>
   <h3><a href="${url}">${e(name)}</a></h3>
   <div class="lineup-colors">${colors(cards)}</div>
   <small>${e(description)}　難易度の目安 ${level}</small>
   <div class="lineup-links"><a href="${url}">${total}枚を見る</a>${play?`<a href="${play}">CPU対戦 ↗</a>`:`<a href="${more}">一覧へ ›</a>`}</div></article>`;
 }).join('');
 return `<section data-product-photos><div class="deck-directory">${content}</div>${photoNote(content)}</section>`;
}

export function recipePanel(rows,plan='',finish=''){
 const bins=new Map(),civs=new Map();
 let total=0;
 for(const {card,count} of rows){
  const cost=card.costs[0];
  const group=cost==null?'不明':cost>=8?'8+':String(cost);
  bins.set(group,(bins.get(group)||0)+count);
  for(const color of new Set(card.civ.split('/')))civs.set(color,(civs.get(color)||0)+count);
  total+=count;
 }
 const costs=Array.from({length:9},(_,i)=>i===8?'8+':String(i)).filter(k=>k!=='0'||bins.has(k));
 if(bins.has('不明'))costs.push('不明');
 const maximum=Math.max(...bins.values());
 const bars=costs.map(k=>{
  const n=bins.get(k)||0;
  return `<div aria-label="コスト${k}　${n}枚"><b>${n}</b><span><i style="height:${100*n/maximum}%"></i></span>${k}</div>`;
 }).join('');
 const ratios=[...civs].sort((a,b)=>b[1]-a[1]).map(([color,n])=>
  `<div data-color="${e(color)}"><b>${e(color)}</b><meter min="0" max="${total}" value="${n}"></meter><span>${n}枚　${+(100*n/total).toFixed(1)}%</span></div>`).join('');
 const ordered=rows.slice().sort((a,b)=>(a.card.costs[0]??Infinity)-(b.card.costs[0]??Infinity));
 const tiles=ordered.map(({card,print,count})=>{
  const id=print||card.photos?.[0]||card.id;
  return `<div class="recipe-unit" data-color="${e(card.civ.split('/')[0])}">${photoSlot(card,id)}
   <a href="${cardPath(card.id)}${id===card.id?'':'?print='+encodeURIComponent(id)}"><span>${e(card.name)}</span><b>×${count}</b></a></div>`;
 }).join('');
 const early=ordered.find(r=>r.card.costs[0]!=null)?.card;
 const first=early?`手札に《${e(early.name)}》があれば、必要な文明と使えるタイミングを確認。マナに置く前に、次の一手を決めましょう。`:'最初の手札で、使いたいカードとマナに置くカードを分けます。';
 return `<section class="recipe-view" data-product-photos>
  <h3>メイン${total}枚の構成</h3>
  <div class="recipe-charts"><div><strong>コスト分布</strong><div class="cost-plot">${bars}</div></div>
  <div><strong>文明の割合</strong><div class="color-plot">${ratios}</div></div></div>
  <small>代表面のコストと文明で集計。多色は各文明に含めます。</small>
  <details class="game-plan"><summary>序盤から終盤までの立ち回り</summary>
  <dl><dt>序盤</dt><dd>${first}</dd><dt>中盤</dt><dd>${e(plan||'次のターンに使うマナを数え、相手の攻撃を受けられるカードを残しましょう。')}</dd>
  <dt>終盤</dt><dd>${e(finish||'相手のシールドとブロッカーを数え、最後の攻撃役を残せるか確認。届かなければ、反撃に備えて守りを残しましょう。')}</dd></dl></details>
  <div class="recipe-pictures">${tiles}</div>${photoNote(tiles)}</section>`;
}
