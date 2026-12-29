import {escapeHTML as e,cardPath,photoSlot} from './assets/shared.js';
import {origin} from './layout.mjs';
import {offlineDecks} from '../dist/offline-decks.js';
import {showcaseCard} from './showcase.mjs';

export function galleryItem(p,card){
  const id=p.alternate?p.id:card.id;
  if(![card.id,...card.prints].includes(id))throw Error('収録番号を確認 '+p.id);
  const group=p.group||(!p.canonicalId.startsWith('dm26rp4-')?'reprint':p.alternate?'variant':'new');
  const color=card.civ.split('/')[0];
  const civs=[...new Set((card.faces||[card]).flatMap(f=>f.civ.split('/')))];
  return `<div class="set-item" data-group="${group}" data-civ="${e(civs.join(' '))}" data-color="${e(color)}">
    <div class="set-art" data-stock-id="${e(id)}">${photoSlot(card,id)}</div>
    <a data-set-print="${e(p.id)}" href="${cardPath(card.id)}${id===card.id?'':'?print='+encodeURIComponent(id)}"><small>${e(p.id.toUpperCase())}</small><b>${e(p.name)}</b>
    <span>${e(card.civ)}${card.cost==='—'?'':' ・ '+e(card.cost)+'マナ'}${p.count?'　<strong>'+p.count+'枚</strong>':''}</span></a>
  </div>`;
}

export function newSet(byID,prints,geld){
  const sample=offlineDecks.find(d=>d.id==='lab-rp4-13');
  if(!sample?.cards.some(c=>c.id==='dm26rp4-050'))throw Error('新弾の体験デッキを確認してください');
  const game=encodeURIComponent(JSON.stringify({name:sample.name,cards:sample.cards.map(({id,count})=>({id,count}))}));
  const total=new Set(prints.map(p=>p.canonicalId)).size;
  const reprints=new Set(prints.filter(p=>!p.canonicalId.startsWith('dm26rp4-')).map(p=>p.canonicalId)).size;
  // Reprints open their exact edition in the gallery. Keep a separate
  // route to the base card for readers comparing an older printing.
  const reissued=[...new Set(prints.filter(p=>!p.canonicalId.startsWith('dm26rp4-')).map(p=>p.canonicalId))];
  const originals=reissued.map(key=>{
    const c=byID.get(key);
    return `<li><a href="${cardPath(key)}">${e(c.name)}</a>　${e((c.number||c.id).toUpperCase())}</li>`;
  }).join('');
  const items=prints.map(p=>galleryItem(p,byID.get(p.canonicalId))).join('');
  return `<article class="showcase new-set">
    <div class="set-banner booster-banner">
      <div class="set-caption">
        <div class="set-date"><b>DM26-RP4</b> 新弾特集　｜　2026年12月19日 発売</div>
        <img class="lab-dragon" src="/dragon-booster.png" width="144" height="144" alt="">
        <h1><small>逆札篇 第4弾</small>邪神<span>vs</span>邪神Ⅲ</h1>
        <div class="set-subtitle">ピース・オブ・ジ・アビス</div>
      </div>
      <div class="set-counts">
        <div><span>新規</span><b>${total-reprints}</b>種類</div>
        <div><span>再録</span><b>${reprints}</b>種類</div>
        <a href="#lineup">収録カードを見る ↓</a>
      </div>
    </div>
    <aside class="counter-note"><b>新弾を使ってみよう</b>
      <p>《${e(byID.get('dm26rp4-050').name)}》入りの「${e(sample.name)}」。ログイン不要で、デッキを保存せずに遊べます。</p>
      <a class="btn" href="${origin}/#play=${game}">この40枚ですぐCPU対戦 ↗</a>
      <p><a href="/decks/practice/${sample.id}/">採用カードと対策練習</a>　<a href="/decks/practice/#new-set">ほかの新弾デッキ →</a></p>
    </aside>
    <section class="set-picks">
      <div class="heading"><div><small>PICK UP　｜　4枚で合体</small><h2>境界主クゥオーン・ゲルド</h2></div></div>
      <p>呪文を唱えたり、手札から捨てたりして、下の4種類を1枚ずつ墓地にそろえよう。</p>
      <div class="assembly-grid">${geld.map(c=>showcaseCard(c,true,{print:c.id})).join('')}</div>
      <div class="set-result">
        <b>墓地の4枚を合体させ、闇の1マナで召喚</b>
        <p>パワー666,666のワールド・ブレイカー。出たターンに相手プレイヤーを攻撃できます。</p>
      </div>
      <details><summary>4種類を早くそろえるコツ</summary>
        <p>手札にセルがあるなら、<a href="/cards/dm26rp4-SPR1/">久遠の本質の月面</a>で捨てると、捨てたセル1つにつき2枚引けます。墓地に足りない種類を優先しましょう。</p>
        <p>マナに必要な1枚があるときは、<a href="/cards/dm26rp4-SPR5/">久遠の本質の霊脈</a>で墓地へ。手札を入れ替えたいときは<a href="/cards/dm26rp4-SPR3/">久遠の本質の湧水</a>で2枚引いて1枚捨てられます。</p>
      </details>
    </section>
    ${lineup(items,`全${total}種類。絵柄・加工違いを含めて${prints.length}件掲載。`,{
      label:'新弾',extra:'<a href="/cards/?q=DM26RP4">コストなどで絞る →</a>'})}
    <details class="box"><summary>再録${reprints}種類を別の収録番号と見比べる</summary>
      <p>カード名から一覧に記載した収録番号を開きます。新弾の絵柄は上の一覧から選べます。</p><ul>${originals}</ul></details>
    <a class="hall-link" href="/cards/sets/">歴代パック・デッキ特集へ →</a>
  </article>`;
}

export function lineup(items,summary,{label='収録',extra='',sections='',variant=true}={}){
  return `<section id="lineup">
      <div class="heading"><div><small>CARD LIST</small><h2>収録カード</h2></div>${extra}</div>
      <p>${summary}</p>
      <div id="set-tools" hidden>
        <div class="set-fields">
          <input type="search" aria-label="${label}のカード名・収録番号" placeholder="カード名・収録番号で検索">
          <select aria-label="文明"><option value="">全文明</option>${['光','水','闇','火','自然','無色','ゼロ'].map(c=>'<option>'+c+'</option>').join('')}</select>
        </div>
        ${sections}
        <div class="stock-edit"><button type="button" class="sub" data-stock-start aria-pressed="false">所持枚数を入力</button><a href="/decks/#collection">所持一覧 →</a></div>
        <small aria-live="polite" data-stock-message></small>
        <div class="set-tabs" role="group" aria-label="収録区分">
          <button data-kind="">すべて</button><button data-kind="new">新規</button><button data-kind="reprint">再録</button>${variant?'<button data-kind="variant">新規の別仕様</button>':''}
        </div>
        <div class="set-status"><span role="status"></span><button type="button">条件をクリア</button></div>
      </div>
      <div class="set-grid">${items}</div>
      <button class="set-more sub" hidden></button>
      ${items.includes('data-photo=')?'<small>商品画像は楽天市場への広告リンクです。購入により当サイトに報酬が入る場合があります。</small>':''}
    </section>`;
}
