import {cardPath,escapeHTML as e,photoSlot} from './assets/shared.js';
import {paths} from './layout.mjs';

const spells={
  光:'相手のクリーチャーをすべてタップ',
  水:'2枚引いて手札を1枚捨てる',
  火:'合計5コスト以下の相手のクリーチャーを最大2体破壊',
  自然:'2枚をタップしてマナに置き、マナから1枚を墓地へ'
};
const pairs=[
  ['火','3マナで一気に攻める','凶戦士ブレイズ・クロー','我我我ガイアール・ブランド'],
  ['光','ブロッカーで守る','ヘブンズ・ゲート','闘門の精霊ウェルキウス'],
  ['闇','墓地から仲間を呼ぶ','邪侵入','アビスベル=ジャシン帝']
];

export function showcaseCard(c,part=false,{print=c.photos?.[0]||c.id}={}){
  const href=cardPath(c.id)+(print===c.id?'':'?print='+encodeURIComponent(print));
  const {civ,cost}=c;
  return `<div class="show-piece" data-color="${e(civ)}">
    <div class="show-visual">${photoSlot(c,print)}</div>
    <a class="show-detail" href="${href}">
      <span class="show-cost">${e(civ)}<span>${e(cost)}マナ</span></span>
      <b>${e(c.name)}</b>${part?'<span class="spell-note">'+spells[civ]+'</span>':'<small>'+e(c.type)+'</small>'}
    </a>
  </div>`;
}

export function showcase(geld,byName){
  const combos=pairs.map(([civ,title,first,second])=>`<section class="duo" data-color="${civ}">
    <h3>${title}</h3>
    ${showcaseCard(byName.get(first))}<div class="duo-plus" aria-hidden="true"></div>${showcaseCard(byName.get(second))}
  </section>`).join('');
  const hasPhotos=geld.some(c=>c.photos)||pairs.some(p=>byName.get(p[2]).photos||byName.get(p[3]).photos);
  return `<div class="showcase">
    <section class="assembly">
      <div class="assembly-head">
        <div><span class="set-code">DM26-RP4</span>
        <h2>ゲルドを合体させる4枚</h2></div>
        <a href="/cards/dm26rp4/">収録カードを見る <span>→</span></a>
      </div>
      <p>墓地に4種類をそろえ、闇の1マナで《境界主クゥオーン・ゲルド》を召喚！</p>
      <div class="assembly-grid">${geld.map(c=>showcaseCard(c,true)).join('')}</div>
    </section>
    <div class="heading"><div><small>CARD COMBOS</small><h2>組み合わせで覚える6枚</h2></div><a href="/cards/">一覧で探す →</a></div>
    <div class="duo-grid">${combos}</div>
    <div class="show-foot">${hasPhotos?'<small>商品画像は楽天市場への広告リンクです。購入により当サイトに報酬が入る場合があります。</small>':''}
    <a href="${paths[13]}" class="more">6枚の使い方を読む →</a></div>
  </div>`;
}
