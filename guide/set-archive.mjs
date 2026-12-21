import {archivePath,setPath,kinds} from './set-index.mjs';
import {stories} from './set-stories.mjs';
import {lineup,galleryItem} from './new-set.mjs';
import {showcaseCard} from './showcase.mjs';
import {escapeHTML as e,cardPath} from './assets/shared.js';

const year=s=>Math.floor(s.date/10000);
const dateLabel=s=>year(s)+'年'+Math.floor(s.date%10000/100)+'月'+(s.date%100?s.date%100+'日':'');
const link=s=>'<a href="'+setPath(s.slug)+'">'+e(s.code+'　'+s.title)+'</a>';

import {championName} from '../dist/tournament-deck-names.js';

function archive(sets){
  const rows=sets.map(s=>`<a class="set-link" href="${setPath(s.slug)}" data-kind="${s.kind}" data-year="${year(s)}" data-slug="${s.slug}">
    <span><b>${e(s.code)}</b> ${kinds[s.kind]}　${dateLabel(s)}</span>
    <strong>${e(s.title)}</strong><small>掲載 ${s.unique.length}種類</small></a>`).join('');
  return `<article class="new-set archive-index">
    <div class="set-banner"><div class="set-caption">
    <div class="set-date"><b>2002 — ${year(sets[0])}</b> PRODUCT ARCHIVE</div>
    <h1>歴代パック・デッキ特集</h1>
    <div class="set-subtitle">第1弾から新弾まで、<wbr>収録カードを見比べよう。</div>
    <a class="latest-set" href="/cards/dm26rp4/">新弾特集を見る →</a></div>
    <img class="lab-dragon" src="/dragon-archive.png" width="144" height="144" alt=""></div>
    ${timeline(sets)}
    <section id="archive-list">
      <div id="archive-filters" hidden>
        <div class="set-tabs" role="group" aria-label="商品の種類">${Object.entries({all:'全て',...kinds}).map(([k,v])=>'<button data-filter="'+k+'">'+v+'</button>').join('')}</div>
        <div class="set-fields"><input type="search" aria-label="商品名・商品番号" placeholder="商品名・商品番号で検索">
          <select aria-label="発売年"><option value="">発売年</option>${[...new Set(sets.map(year))].map(y=>'<option value="'+y+'">'+y+'年</option>').join('')}</select></div>
        <div class="set-status"><span role="status"></span><button type="button">条件をクリア</button></div>
      </div>
      <div class="archive-grid">${rows}</div><button type="button" class="set-more sub" hidden></button>
    </section>
    <small>公式カード検索で商品名を確認でき、発売時期と収録番号を照合できた商品を掲載しています。種類数は同名カードをまとめた掲載数です。<a href="https://dm.takaratomy.co.jp/card/">公式カード検索 ↗</a></small>
  </article>`;
}

function focus(set,evidence){
  const {unique,slug,rows}=set;
  const story=stories[slug];
  if(story){
    const [ids,...text]=story;
    const picks=ids.split(' ').map(id=>rows.find(r=>r.id===slug+'-'+id));
    if(picks.some(r=>!r))throw Error('特集の収録番号を確認 '+slug);
    return {picks,text};
  }
  // Compare verifiable mechanics across distinct names. Don't count artworks as extra cards.
  const tags=new Map();
  for(const {card} of unique)for(const tag of new Set(card.tags))tags.set(tag,(tags.get(tag)||0)+1);
  const choices=['革命チェンジ','侵略','アビスラッシュ','メクレイド','G・ゼロ','ハイパー化','スター進化','マッハファイター','スピードアタッカー','ブロッカー','S・トリガー','W・ブレイカー'];
  const theme=choices.find(t=>tags.get(t)>=4);
  const count=r=>evidence.get(r.card.id)?.length||0;
  const pool=unique.filter(r=>!theme||r.card.tags.includes(theme)).map(r=>rows.find(other=>other.card===r.card&&r.card.photos?.includes(other.id))||r);
  const score=r=>(r.card.photos?.includes(r.id)?1000:0)+count(r);
  const picks=pool.sort((a,b)=>score(b)-score(a)).slice(0,4);
  const n=unique.length;
  const examples=picks.filter(count).sort((a,b)=>count(b)-count(a));
  const low=unique.filter(r=>r.card.costs.some(v=>v<=3&&v>0));
  const message=theme?'「'+theme+'」を持つカードは掲載'+n+'種類のうち'+pool.length+'種類。コストや文明、ほかの能力の違いに注目してみましょう。':
    n>4?'掲載'+n+'種類のうち、コスト1〜3の面を持つカードは'+low.length+'種類。序盤の動きと、それに続けたいカードを見比べましょう。':'この商品で収録番号を確認できたカードです。カード名から能力と使い方を確認できます。';
  const [key]=examples;
  const note=key?['大会での採用例','「'+key.card.name+'」は掲載した大会デッキのうち'+count(key)+'件に採用されています。別の収録番号も含む同名カードの集計です。']:
    ['収録番号の見方','「'+picks[0].card.name+'」の収録番号は'+picks[0].id.toUpperCase()+'。同名のカードを探すときは、カード詳細の収録番号で絵柄を見比べられます。'];
  return {picks,text:[(theme?'「'+theme+'」で選ぶ':'収録カードから選ぶ')+picks.length+'枚',message,...note]};
}

export function quantities(set,recipes){
  const counts=new Map();
  if(!recipes)return counts;
  for(const deck of recipes){
    const prefix=set.slug+'-'+(deck.letter||'');
    let total=0;
    for(const x of deck.cards){
      const row=set.rows.find(r=>x.print?r.id===x.print:r.card.id===x.id&&r.id.startsWith(prefix));
      if(!row||counts.has(row.id))throw Error('デッキの収録番号を確認 '+prefix+' '+x.id);
      counts.set(row.id,x.count);
      total+=x.count;
    }
    if(total!==40)throw Error('枚数を確認 '+prefix+' '+total);
  }
  return counts;
}

function feature(set,evidence,neighbors,recipes,transfer){
  const {title,code,slug,kind,rows,unique,reprints}=set;
  const {picks,text:[headline,lead,tip,body]}=focus(set,evidence);
  const counts=quantities(set,recipes);
  const sections=recipes?.length>1?`<select data-section aria-label="デッキ名"><option value="">全${recipes.length}デッキ</option>${recipes.map(d=>'<option value="'+slug+'-'+d.letter+'">'+d.letter.toUpperCase()+'　'+e(d.name)+'</option>').join('')}</select>`:'';
  const actions=(recipes||[]).map(deck=>{
    const prefix=slug+'-'+(deck.letter||'');
    const list=rows.filter(r=>r.id.startsWith(prefix)&&counts.has(r.id)).map(r=>({print:r.id,count:counts.get(r.id)}));
    const block=transfer(deck.name||title,list);
    return sections?'<div data-for-section="'+prefix+'" hidden>'+block+'</div>':block;
  }).join('');
  const cards=rows.map(({id,card,group})=>galleryItem({id,name:card.name,alternate:true,group,count:counts.get(id)},card)).join('');
  const versions=reprints.map(({id,card})=>{
    const other=[card.id,...card.prints].find(p=>!p.toLowerCase().startsWith(slug+'-'));
    if(!other)return '';
    return '<li><a href="'+cardPath(card.id)+'?print='+encodeURIComponent(other)+'">'+e(card.name)+'</a>　'+e(other.toUpperCase())+'</li>';
  }).join('');
  const total=unique.length;
  const summary='掲載'+total+'種類、収録番号'+rows.length+'件。'+(recipes?'枚数は各デッキの基本構成（40枚）です。別仕様のカードは枚数に加えていません。':kind==='deck'?'種類数はデッキの枚数とは異なります。':'同名カードは1種類として集計しています。');
  const headlineCards=picks.map(({card,id})=>showcaseCard(card,false,{print:id})).join('');
  return `<article class="showcase new-set past-set" data-product="${kind}">
    <div class="set-banner">
      <div class="set-caption">
        <div class="set-date"><b>${e(code)}</b> ${kinds[kind]}特集　｜　${dateLabel(set)} 発売</div>
        <h1>${e(title)}</h1>
      </div>
      <div class="set-counts">
        <div><span>新規</span><b>${total-reprints.length}</b>種類</div>
        <div><span>再録</span><b>${reprints.length}</b>種類</div>
        <a href="#lineup">収録カードを見る ↓</a>
      </div>
    </div>
    <section class="set-picks">
      <div class="heading"><div><small>PICK UP　｜　${e(code)}</small><h2>${e(headline)}</h2></div></div>
      <p>${e(lead)}</p>
      <div class="assembly-grid">${headlineCards}</div>
      <div class="set-result"><b>${e(tip)}</b><p>${e(body)}</p></div>
    </section>
    ${eraNotes(set,evidence)}
    ${lineup(cards,summary,{sections:sections+actions,label:'商品の収録',variant:rows.some(r=>r.group==='variant')})}
    ${versions?'<details class="box"><summary>再録カードを別の収録番号と見比べる</summary><ul>'+versions+'</ul></details>':''}
    <small>新規・再録は掲載済みの初登場時期と収録番号で判定しています。未確認の収録番号は含みません。<a href="https://dm.takaratomy.co.jp/card/">公式カード検索 ↗</a></small>
    <nav class="set-neighbors" aria-label="同じ種類の商品">${neighbors.map(link).join('')}</nav>
    <a class="hall-link" href="${archivePath}">歴代パック・デッキ特集へ →</a>
  </article>`;
}

export function renderArchive(render,sets,evidence,recipes,transfer){
  render(archivePath,'歴代パック・デッキ特集','デュエマの歴代パックと構築済みデッキを発売年・商品名・番号で検索。各商品の注目カードと新規・再録の収録番号を確認できます。',archive(sets));
  for(const set of sets){
    if(set.slug==='dm26rp4')continue;
    const peers=sets.filter(s=>s.kind===set.kind);
    const at=peers.indexOf(set);
    const neighbors=[peers[at+1],peers[at-1]].filter(Boolean);
    render(setPath(set.slug),set.code+'｜'+set.title+'の収録カード',
      set.code+'「'+set.title+'」の収録カードを'+set.unique.length+'種類掲載。文明・カード名・収録番号で探せます。',
      feature(set,evidence,neighbors,recipes[set.slug],transfer),Boolean(stories[set.slug]||recipes[set.slug]));
  }
}

function timeline(sets){
  const years=new Map();
  for(const s of sets.toReversed()){
    const y=year(s);
    if(!years.has(y))years.set(y,[]);
    years.get(y).push(s);
  }
  return '<details class="yearbook"><summary>発売年表から探す</summary><div>'+
    [...years].map(([y,items])=>'<a href="?year='+y+'#archive-list" data-jump="'+y+'"><b>'+y+'年</b><span>'+items.length+'商品</span></a>').join('')+'</div></details>';
}

// A record establishes a name in a deck, never the printing the player used.
function eraNotes(set,evidence){
  const entries=new Map();
  for(const {card} of set.unique){
    for(const {d,count} of evidence.get(card.id)||[]){
      if(d.year!==year(set))continue;
      if(!entries.has(d))entries.set(d,[]);
      entries.get(d).push({card,count});
    }
  }
  const rows=[...entries].sort((a,b)=>b[1].length-a[1].length).slice(0,3);
  if(!rows.length)return '';
  return '<details class="box era-notes"><summary>'+year(set)+'年度の大会デッキと見比べる</summary><p>同じ年度のメインデッキと共通するカードです。発売前の大会や別の絵柄も含むため、この商品を使用した記録とは限りません。</p>'+
    rows.map(([d,items])=>'<h3>'+e(d.event)+'　'+e(d.result)+'</h3><a href="'+e(d.source)+'">'+e(championName(d.id)||d.name)+' ↗</a><p>'+items.map(({card,count})=>'<a href="'+cardPath(card.id)+'">'+e(card.name)+'</a> '+count+'枚').join('、')+'</p>').join('')+'</details>';
}

export function setHistory(sets,standardNumbers){
  const byCard=new Map();
  for(const s of sets.toReversed())for(const {card,id} of s.rows){
    if(!byCard.has(card.id))byCard.set(card.id,[]);
    const number=standardNumbers.get(id)||id;
    byCard.get(card.id).push('<li><a href="'+setPath(s.slug)+'?number='+encodeURIComponent(number)+'#lineup"><small>'+dateLabel(s)+'　'+e(number.toUpperCase())+'</small>'+e(s.code+'　'+s.title)+' →</a></li>');
  }
  return card=>{
    const list=byCard.get(card.id);
    return list?'<details class="edition-timeline"><summary>収録商品・再録履歴（'+list.length+'件）</summary><ol>'+list.join('')+'</ol><small>特集に掲載した収録番号を発売順に表示しています。</small></details>':'';
  };
}
