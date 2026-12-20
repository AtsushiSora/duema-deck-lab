import {escapeHTML as e,cardPath,tile} from './assets/shared.js';

export const featureLinks=`<nav class="guide-tools" aria-label="カード特集">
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
  const ranking=rows.map(({id,count,copies},i)=>{
    if(!i||rows[i-1].count!==count||rows[i-1].copies!==copies)rank=i+1;
    return `<li><b>${rank}位</b><a href="${cardPath(id)}">${e(byID.get(id).name)}</a>
      <span>${count} / ${decks.length}件<small>計${copies}枚</small></span></li>`;
  }).join('');
  render('/cards/ranking/','大会採用ランキング｜'+year+'年度','収録した大会デッキの採用件数と合計枚数を比較できます。',
    `<h1>大会採用ランキング</h1><div class="feature-summary"><b>${year}年度　${decks.length}デッキ・${rows.length}種類</b>
    <p>当サイト掲載分のメインデッキを集計。絵柄違いはまとめ、採用件数が同じなら合計枚数順に並べています。大会全体の採用率や勝率は示していません。</p>
    <details><summary>集計したデッキと出典</summary><ul>${decks.map(d=>'<li><a href="'+e(d.source)+'">'+e(d.event)+'　'+e(d.result)+' ↗</a></li>').join('')}</ul></details></div>
    <ol class="rank-list">${ranking}</ol><a class="more" href="/cards/events/">全年度の採用カードを見る →</a>`);
  const links=prints.map(p=>{
    const card=byID.get(p.canonicalId);
    const id=p.alternate?p.id:card.id;
    if(![card.id,...card.prints].includes(id))throw Error('収録番号を確認 '+p.id);
    return `<a data-set-print="${e(p.id)}" href="${cardPath(card.id)}?print=${encodeURIComponent(id)}"><small>${e(p.id.toUpperCase())}</small>${e(p.name)}</a>`;
  });
  const previous=new Map(prints.filter(p=>!p.canonicalId.startsWith('dm26rp4-')).map(p=>[p.canonicalId,p]));
  const reprints=[...previous.values()].map(p=>`<li><a href="${cardPath(p.canonicalId)}?print=${encodeURIComponent(p.id)}">${e(p.name)}</a>　${e(p.id.toUpperCase())}</li>`).join('');
  const group=alternate=>links.filter((_,i)=>Boolean(prints[i].alternate)===alternate).join('');
  render('/cards/dm26rp4/','DM26-RP4 新弾特集','新弾の注目カードと収録番号別の一覧。ゲルドの合体に使う４種類を確認できます。',
    `<h1>DM26-RP4 新弾特集</h1><div class="feature-summary"><small>2026年12月19日 発売</small><b>掲載カード ${new Set(prints.map(p=>p.canonicalId)).size}種類（収録番号 ${prints.length}件）</b>
    <p>同名カードの異なる絵柄や加工も収録番号ごとに掲載しています。</p><a href="/cards/?q=DM26RP4">文明・コストで探す →</a></div>
    <h2>注目の４枚でゲルドを合体</h2><p>墓地に下の４種類を１枚ずつそろえます。呪文として使う順番を考えながら、各カードの使い方を確認しましょう。</p>
    <div class="tiles">${geld.map(c=>tile(c)).join('')}</div>
    <h2>手持ちと比べたい再録カード</h2><p>以前の弾にも収録されたカードを同名でまとめました。カード名を押すと今回の収録番号で開きます。以前の絵柄を持っていれば、所持一覧に保存して不足分を確認できます。</p><details><summary>再録カード ${previous.size}種類</summary><ul>${reprints}</ul></details>
    <h2 class="set-title">収録カード</h2>${[false,true].map(alt=>`<details class="set-group" ${alt?'':'open'}><summary>${alt?'再録・別番号':'基本の収録番号'}（${prints.filter(p=>Boolean(p.alternate)===alt).length}件）</summary><div>${group(alt)}</div></details>`).join('')}`);
  render('/cards/compare/','カード比較','収録番号を選び、最大3枚のコストや能力などを比べます。',
    `<h1>カード比較</h1><p>カード名や収録番号で検索して、最大3枚を並べられます。カード詳細からも追加できます。</p>
    <div id="compare"><label>カードを追加<input type="search" placeholder="カード名・収録番号" autocomplete="off"></label><div id="compare-hits"></div>
    <div class="compare-bar"><b role="status"></b><button class="sub" type="button">すべて外す</button></div>
    <small class="scroll-tip" hidden>左右にスワイプして比較できます ↔</small><div id="comparison" tabindex="0" aria-label="カード比較表"></div></div><a class="more" href="/cards/">カード一覧から探す →</a>`,false);
}

export function tierGuide(attack,defense){
  return `<section class="tiers"><h2>予算別に40枚を選ぶ</h2>
    <p>2026年12月18日の送料込み掲載例を使った試算です。下の金額を押すと予算チェックに反映します。追加カードやサプライは残額の範囲で選んでください。</p>
    ${[[3000,1650,'攻めの王道','軽いクリーチャーを並べて速攻を練習。まず40枚分のスリーブを用意します。',attack],
       [5000,1905,'守りの王道','シールドから反撃する練習に。スリーブと持ち運び用ケースをそろえ、残りで入れ替え候補を探します。',defense],
       [10000,3555,'攻めと守りの２デッキ','２人分の対戦セット。色違いのスリーブでデッキを区別し、交代して攻守を試します。',attack+','+defense]].map(([cap,price,name,text,hash])=>
       `<div><button class="sub" data-cap="${cap}" data-total="${price}">${cap.toLocaleString('ja-JP')}円以内</button><h3>${name}</h3><p>${text}</p><small>商品計 ${price.toLocaleString('ja-JP')}円 ／ 残り ${(cap-price).toLocaleString('ja-JP')}円</small><a href="/decks/list/#${hash}">${cap===10000?80:40}枚の内訳を見る →</a></div>`).join('')}</section>`;
}

export const suppliesByDeck=`<section class="kit"><h2>デッキに合わせてサプライを選ぶ</h2>
  <h3>攻めの王道</h3><p>手札から素早くカードを出す練習には、重ねても滑りすぎない<a href="/guides/sleeves/">マットタイプのスリーブ</a>。40枚を同じ色と柄でそろえます。</p>
  <h3>守りの王道</h3><p>シールドを並べる位置を覚えたいときは、ゾーンの目印がある<a href="/guides/playmats/">プレイマット</a>が便利です。</p>
  <h3>２デッキを持ち歩くとき</h3><p>スリーブを付けたまま厚さを測り、仕切り付きの<a href="/guides/deck-cases/">ケース</a>を選びます。入れ替え用は<a href="/guides/storage/">別の収納ボックス</a>に分けておきましょう。</p></section>`;
