import {escapeHTML as e,cardPath} from './assets/shared.js';
import {winnerPath} from './search-practice.mjs';

export function adoption(records,canonical){
  // Compare deck shares, not raw counts. Each deck contributes at most once per name.
  const samples=records.filter(d=>d.format==='オリジナル構築');
  const groups=[2025,2026].map(year=>samples.filter(d=>d.year==year));
  if(groups.some(g=>g.length<2))return [];
  const counts=groups.map(g=>{
    const m=new Map();
    for(const deck of g)for(const id of new Set(deck.cards.map(r=>canonical(r.id))))m.set(id,(m.get(id)||0)+1);
    return m;
  });
  return [...counts[1]].map(([id,n])=>{
    const prev=counts[0].get(id)||0;
    return {id,n,prev,base:groups[0].length,size:groups[1].length,gain:n/groups[1].length-prev/groups[0].length};
  }).filter(r=>r.n>=2&&r.gain>0).sort((a,b)=>b.gain-a.gain||b.n-a.n);
}

export function collections(records,library,byID,byPrinting,render){
  const canonical=id=>byPrinting.get(id)||id;
  const link=(href,title)=>`<a href="${e(href)}">${e(title)}</a>`;
  const card=id=>link(cardPath(canonical(id)),byID.get(canonical(id)).name);
  const winners=records.filter(d=>d.result==='優勝'&&d.checkedAt).sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt)||b.year-a.year);
  const latest=winners.slice(0,4).map(d=>`<li>${link(winnerPath(d.id),d.name)}<br><small>${e(d.event)} 優勝 ・ ${e(d.checkedAt)} 確認　${link(d.source,'出典 ↗')}</small></li>`).join('');
  const newCards=d=>d.cards.filter(r=>r.id.startsWith('dm26rp4-'));
  const upgrades=library.filter(d=>d.id.startsWith('lab-cs')&&newCards(d).length).slice(0,3).map(d=>{
    const r=newCards(d)[0];
    return `<li>${link('/decks/practice/'+d.id+'/',d.name)} に ${card(r.id)} × ${r.count}枚<br><small>${e(d.event)}　${link(d.url,'出典 ↗')}</small></li>`;
  }).join('');
  const trends=adoption(records,canonical).slice(0,5).map(r=>`<li>${card(r.id)}　${r.prev}/${r.base} → ${r.n}/${r.size}件</li>`).join('');
  const starters=[['勝舞','dm01-008'],['勝太','dmr06-v01'],['ジョー','dmrp01-m01'],['ウィン','dm22rp1-1B']].map(([name,id])=>name+'の'+card(id)).join('、');
  const themes=[
    ['初心者の最初の40枚','火の速攻でマナを置く順番を覚え、次に守りのデッキで攻撃を受けるタイミングを比べよう。','/decks/beginner/','初心者向けレシピ'],
    ['低予算で組みたい','所持枚数を入れ、不足が多いカードから再録版を比較。送料を含めた総額は購入先で確認しよう。','/decks/budget/','予算別の候補'],
    ['歴代最強候補を比べる','年度ごとの優勝デッキで、初動の枚数と決め手になるターンを比較。大会当時のルールや使用制限は異なります。','/decks/#champions','歴代の優勝レシピ'],
    ['歴代主人公と切り札',starters+'。好きな一枚の採用例からデッキを探そう。','/decks/legend/','レジェンドに挑む'],
    ['復帰したら何から始める？','昔の手持ちと今の大会リストを見比べて、知っているカードを軸にCPU戦で動きを思い出そう。','/decks/practice/','大会・新弾で練習'],
    ['汎用カードの選び方','マナを伸ばすなら'+card('dm06-110')+'、シールドからの受けを厚くするなら'+card('dm01-027')+'。同じ役割の枚数を数えよう。','/cards/ranking/','採用カードを調べる'],
    ['新旧パックを比較',link('/cards/sets/dm01/','第1弾')+'とDM26-RP4を見比べよう。同じコストのクリーチャーが出たターンに何ができるかが注目点。','/cards/dm26rp4/','新弾のカード'],
    ['スリーブとケース','40枚に予備と超次元の分を足し、'+link('/guides/sleeves/','スリーブ')+'を重ねた厚みで収納量を選ぼう。','/guides/deck-cases/','ケースの選び方']
  ];
  render('/decks/collections/','デュエマのデッキ特集｜大会優勝・新弾採用例と目的別の選び方','大会で優勝した40枚と新弾の採用枚数を確認。初心者、復帰、低予算、歴代主人公など8テーマから次に試すデッキを探せます。',
    `<article class="article explore"><h1>次に試すデッキを探す</h1><p>レシピを開くと、40枚の内訳とCPU戦での試し方を確認できます。</p>
    <div class="explore-grid"><section><h2>最近確認した優勝デッキ</h2><ul>${latest}</ul></section>
    <section><h2>新弾を取り入れた大会デッキ</h2><p>DM26-RP4から各デッキの採用例を1種ずつ紹介。</p><ul>${upgrades}</ul></section></div>
    ${trends?'<details><summary>採用割合が伸びたカード</summary><p>掲載大会のオリジナル構築限定。2025年度 → 2026年度の採用デッキ数 / 掲載数（今年度2件以上）。大会全体の順位とは異なります。</p><ul>'+trends+'</ul></details>':''}
    <h2>目的別に選ぶ</h2><div class="explore-grid">${themes.map(([title,body,url,label])=>`<section><h3>${title}</h3><p>${body}</p>${link(url,label+' →')}</section>`).join('')}</div></article>`);
}
