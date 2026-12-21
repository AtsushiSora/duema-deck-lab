import {newSet} from './new-set.mjs';
import {escapeHTML as e,cardPath,photoSlot} from './assets/shared.js';

export const featureLinks=(catalog=false)=>`<nav class="guide-tools${catalog?' catalog-tools':''}" aria-label="カード特集">
  ${catalog?'<a id="all-cards" href="/cards/" aria-current="page">全て</a>':''}
  <a href="/cards/dm26rp4/">新弾特集</a><a href="/cards/ranking/">大会採用順</a><a href="/cards/compare/">カード比較</a>
</nav>`;

export function recentRanking(records,evidence){
  const year=Math.max(...records.map(d=>Number(d.year)));
  const decks=records.filter(d=>Number(d.year)===year);
  const rows=[];
  for(const [id,entries] of evidence){
    const active=entries.filter(x=>Number(x.d.year)===year);
    if(active.length)rows.push({id,count:active.length,copies:active.reduce((sum,x)=>sum+x.count,0)});
  }
  rows.sort((a,b)=>b.count-a.count||b.copies-a.copies||a.id.localeCompare(b.id));
  return {year,decks,rows};
}

export function renderFeatures(render,byID,prints,records,evidence,geld){
  const {year,decks,rows}=recentRanking(records,evidence);
  let rank=0;
  const leaders=[];
  const ranking=rows.map(({id,count,copies},i)=>{
    if(!i||rows[i-1].count!==count||rows[i-1].copies!==copies)rank=i+1;
    if(i<3){
      const card=byID.get(id),photo=card.photos?.[0];
      leaders.push(`<div class="leader" data-color="${e(card.civ.split('/')[0])}"><b>${rank}位</b>${photoSlot(card,photo)}
        <a href="${cardPath(id)}${photo&&photo!==id?'?print='+encodeURIComponent(photo):''}">${e(card.name)}</a>
        <small>${count}デッキ・計${copies}枚</small></div>`);
    }
    return `<li><b>${rank}位</b><a href="${cardPath(id)}">${e(byID.get(id).name)}</a>
      <span>${count} / ${decks.length}件<small>${(100*count/decks.length).toFixed(1)}% ・ 計${copies}枚</small></span></li>`;
  }).join('');
  render('/cards/ranking/','大会採用ランキング｜'+year+'年度','収録した大会デッキの採用件数と合計枚数を比較できます。',
    `<h1>大会採用ランキング</h1><p class="rank-period">${year}年度　${decks.length}デッキ・${rows.length}種類</p>
    <div class="podium" data-product-photos>${leaders.join('')}</div>
    ${leaders.some(s=>s.includes('data-photo='))?'<small>商品画像は楽天市場への広告リンクです。購入により当サイトに報酬が入る場合があります。</small>':''}
    <div class="feature-summary">
    <p>当サイト掲載分のメインデッキを集計。絵柄違いはまとめ、採用件数が同じなら合計枚数順に並べています。割合は掲載デッキに占める採用率です。大会全体の採用率や勝率は示していません。</p>
    <details><summary>集計したデッキと出典</summary><ul>${decks.map(d=>'<li><a href="'+e(d.source)+'">'+e(d.event)+'　'+e(d.result)+' ↗</a></li>').join('')}</ul></details></div>
    <h2>採用数の一覧</h2><ol class="rank-list">${ranking}</ol>
    <button type="button" class="sub set-more" id="more-ranks" hidden>続きを表示</button><a class="more" href="/cards/events/">全年度の採用カードを見る →</a>
    <section id="recent" hidden><div class="heading"><h2>最近見たカード</h2><button type="button" class="clear-recent">履歴を消す</button></div><div class="recent-strip"></div></section>`);
  render('/cards/dm26rp4/','DM26-RP4 新弾特集｜邪神vs邪神Ⅲ','逆札篇 第4弾の収録カードを名前・番号・文明で検索。ゲルドの合体に使う4種類と再録カードを紹介します。',
    newSet(byID,prints,geld));
  render('/cards/compare/','カード比較','収録番号を選び、最大3枚のコストや能力などを比べます。',
    `<h1>カード比較</h1><p>カード名や収録番号で検索して、最大3枚を並べられます。カード詳細からも追加できます。</p>
    <div id="compare"><label>カードを追加<input type="search" placeholder="カード名・収録番号" autocomplete="off"></label><div id="compare-hits"></div>
    <div class="compare-bar"><b role="status"></b><button class="sub" type="button">すべて外す</button></div>
    <small class="scroll-tip" hidden>左右にスワイプして比較できます ↔</small><div id="comparison" tabindex="0" aria-label="カード比較表"></div></div><a class="more" href="/cards/">カード一覧から探す →</a>`,false);
}

export function tierGuide(attack,defense){
  return `<section class="tiers"><h2>予算別にデッキを選ぶ</h2>
    <p>2026年12月18日の送料込み掲載例を使った試算です。下の金額を押すと予算チェックに反映します。追加カードやサプライは残額の範囲で選んでください。</p>
    ${[[2000,1650,'攻めの王道','1人分のデッキを優先。送料を含めて残りの予算を確認します。',attack],
       [3000,1650,'攻めの王道＋サプライ','軽いクリーチャーを並べて速攻を練習。まず40枚分のスリーブを用意します。',attack],
       [5000,1905,'守りの王道','シールドから反撃する練習に。スリーブと持ち運び用ケースをそろえ、残りで入れ替え候補を探します。',defense],
       [10000,3555,'攻めと守りの２デッキ','２人分の対戦セット。色違いのスリーブでデッキを区別し、交代して攻守を試します。',attack+','+defense]].map(([cap,price,name,text,hash])=>
       `<div><button class="sub" data-cap="${cap}" data-total="${price}">${cap.toLocaleString('ja-JP')}円以内</button><h3>${name}</h3><p>${text}</p><small>商品計 ${price.toLocaleString('ja-JP')}円 ／ 残り ${(cap-price).toLocaleString('ja-JP')}円</small><a href="/decks/list/#${hash}">${cap===10000?80:40}枚の内訳を見る →</a></div>`).join('')}</section>`;
}

export const suppliesByDeck=`<section class="kit"><h2>デッキに合わせてサプライを選ぶ</h2>
  <h3>攻めの王道</h3><p>手札から素早くカードを出す練習には、重ねても滑りすぎない<a href="/guides/sleeves/">マットタイプのスリーブ</a>。40枚を同じ色と柄でそろえます。</p>
  <h3>守りの王道</h3><p>シールドを並べる位置を覚えたいときは、ゾーンの目印がある<a href="/guides/playmats/">プレイマット</a>が便利です。</p>
  <h3>２デッキを持ち歩くとき</h3><p>スリーブを付けたまま厚さを測り、仕切り付きの<a href="/guides/deck-cases/">ケース</a>を選びます。入れ替え用は<a href="/guides/storage/">別の収納ボックス</a>に分けておきましょう。</p></section>`;
