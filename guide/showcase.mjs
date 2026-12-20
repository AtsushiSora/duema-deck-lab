import {cardPath,escapeHTML as e,photoSlot} from './assets/shared.js';
import {paths} from './layout.mjs';

// The symbols identify the spell's civilization or a play style. They are not product art.
const symbols={
  光:'M16 0l3 11 10-8-8 10 11 3-11 3 8 10-10-8-3 11-3-11-10 8 8-10-11-3 11-3L3 3l10 8z',
  水:'M16 1C13 7 5 14 5 20a11 11 0 0 0 22 0C27 14 19 7 16 1ZM9 17c0 5 3 8 8 10-7 2-11-4-8-10Z',
  火:'M13 1c5 10-5 10-3 17-3-1-4-4-3-7C-2 24 10 31 15 31c-6-6 2-8 2-14 7 8 3 12 1 14C31 28 31 15 25 10c1 4 0 5-2 7C24 10 20 5 13 1Z',
  自然:'M5 24C0 3 19 10 29 2 30 22 22 29 8 26l-5 5-2-2C7 20 16 17 23 10 16 15 9 16 5 24Z',
  blades:'M2 1l6 2 15 17 3-3 2 2-3 3 6 6-3 3-6-6-3 3-2-2 3-3L3 8zm28 0-2 7-8 7-3-4 7-8zM11 17l4 4-3 2 3 3-2 2-3-3-6 6-3-3 6-6-3-3 2-2 3 3z',
  shield:'M16 1l13 5v8Q28 25 16 31 4 25 3 14V6zm0 5-9 3v5q1 8 9 12zm0 0v20q8-4 9-12H16z',
  moon:'M20 2a14 14 0 1 0 10 20A13 13 0 0 1 20 2zm4 1 2 6 6 2-6 2-2 6-2-6-6-2 6-2z'
};
const icon=key=>`<svg aria-hidden="true" viewBox="0 0 32 32"><path fill-rule="evenodd" d="${symbols[key]}"/></svg>`;
const spells={
  光:'相手のクリーチャーをすべてタップ',
  水:'2枚引いて手札を1枚捨てる',
  火:'合計5コスト以下の相手のクリーチャーを最大2体破壊',
  自然:'2枚をタップしてマナに置き、マナから1枚を墓地へ'
};
const pairs=[
  ['火','blades','3マナで一気に攻める','凶戦士ブレイズ・クロー','我我我ガイアール・ブランド'],
  ['光','shield','ブロッカーで守る','ヘブンズ・ゲート','闘門の精霊ウェルキウス'],
  ['闇','moon','墓地から仲間を呼ぶ','邪侵入','アビスベル=ジャシン帝']
];

export function showcaseCard(c,part=false,{print=c.photos?.[0]||c.id,symbols=true}={}){
  const href=cardPath(c.id)+(print===c.id?'':'?print='+encodeURIComponent(print));
  const {civ,cost}=c;
  return `<div class="show-piece" data-color="${e(civ)}">
    <div class="show-visual">${symbols?icon(civ==='闇'?'moon':civ):''}${photoSlot(c,print)}</div>
    <a class="show-detail" href="${href}">
      <span class="show-cost">${part&&symbols?icon(civ):''}${e(civ)}<span>${e(cost)}マナ</span></span>
      <b>${e(c.name)}</b>${part?'<span class="spell-note">'+spells[civ]+'</span>':'<small>'+e(c.type)+'</small>'}
    </a>
  </div>`;
}

export function showcase(geld,byName){
  const combos=pairs.map(([civ,symbol,title,first,second])=>`<section class="duo" data-color="${civ}">
    <h3>${icon(symbol)}${title}</h3>
    ${showcaseCard(byName.get(first))}<div class="duo-plus" aria-hidden="true"></div>${showcaseCard(byName.get(second))}
  </section>`).join('');
  const hasPhotos=geld.some(c=>c.photos)||pairs.some(p=>byName.get(p[3]).photos||byName.get(p[4]).photos);
  return `<div class="showcase">
    <section class="assembly">
      <div class="assembly-head">
        <div><span class="set-code">DM26-RP4</span>
        <h2>ゲルドを合体させる4枚</h2></div>
        <a href="/cards/?q=DM26RP4">収録カードを見る <span>→</span></a>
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
