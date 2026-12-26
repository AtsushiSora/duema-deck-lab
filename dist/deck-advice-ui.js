import {swapDeck,deckAdvice,comparisonRows,reviewOpponent,matchupRisks} from './deck-advice.js';
import {guideURL,purchaseListURL} from './guide-link.js';
import {deckCardArt} from './card-printings.js';

const labels={early:'初手',guard:'防御',support:'展開'};
// Samples in old automatic results are capped by outcome. Never extrapolate
// percentages from them, or mistake a frequently used card for a cause.
export function matchReviewHTML(run,registry,esc){
 const labels={attack:'攻撃',block:'ブロック',break:'ブレイク',trigger:'トリガー',finish:'決着'};
 const opponent=reviewOpponent(run.results||[]);
 const samples=opponent?.samples;
 if(!Array.isArray(samples)||!samples.length)return '';
 const losses=samples.filter(g=>g.winner===1);
 const games=losses.length?losses:samples;
 const sample=games.find(g=>g.moments?.length)||games[0];
 const uses=new Map();
 for(const game of games){
  const played=Object.keys(game.metrics?.[1]?.played||{});
  for(const id of new Set([...played,...(game.moments||[]).filter(e=>e.player===1).map(e=>e.id)])){
   if(registry.get(id))uses.set(id,(uses.get(id)||0)+1);
  }
 }
 const key=[...uses].sort((a,b)=>b[1]-a[1])[0];
 const finish=(sample.moments||[]).find(e=>e.player===1&&e.type==='finish');
 const id=finish&&uses.has(finish.id)?finish.id:key?.[0];
 const card=id&&registry.get(id);
 const events=(sample.moments||[]).filter(e=>labels[e.type]&&registry.get(e.id)).map(e=>
  `<li>${Number.isInteger(e.round)?e.round+'ターン目 ・ ':''}${e.player===1?'相手':'自分'}の${labels[e.type]}　${esc(registry.get(e.id).name)}</li>`);
 const pressure=losses.filter(g=>g.moments?.some(e=>e.type==='attack'&&e.player===1&&e.round>0&&e.round<=4)).length;
 const stalled=losses.filter(g=>g.moments?.some(e=>e.type==='block'&&e.player===1)).length;
 const pattern=pressure?'相手が4ターン目までに攻撃した敗戦例が'+pressure+'戦あります。2〜3マナで出せる守りを残して試しましょう。':
  stalled?'相手のブロックを確認した敗戦例が'+stalled+'戦あります。攻撃前にブロッカーを除去できたか確認しましょう。':'';
 const reason=sample.reason?`<p>${esc(sample.reason)}</p>`:'';
 if(!events.length&&!card&&!reason)return '';
 const note=card?.type==='spell'?'呪文を使われる前に、手札を減らす動きや展開の速度を見直しましょう。':
  sample.metrics?.[1]?.earlyPlayed?.[id]?'序盤から登場したカードです。軽い除去やブロッカーを初手に残せるか確認しましょう。':
  finish?'決着に関わったカードです。直前のターンに攻撃を止める手段があったか振り返りましょう。':
  'このカードが場に出る前に、除去や防御札を用意できるか確認しましょう。';
 return `<section class="panel deck-advice"><div class="advice-head"><h2>決着までの流れ</h2><small>${run.manual?'この対戦':losses.length?'敗戦例':'対戦例'}</small></div>
  <small>対 ${esc(opponent.opponent.name)}</small>${events.length?'<ol>'+events.join('')+'</ol>':''}${reason}${pattern?'<p class="advice-pattern">'+pattern+'</p>':''}
  ${card?`<h3>相手のキーカード候補</h3><p>《${esc(card.name)}》</p><small>${losses.length?'敗戦':'対戦'}サンプル${games.length}戦中${uses.get(id)}戦で確認</small><p>${esc(note)}</p>`:''}
  </section>`;
}
export function adviceHTML(run,{registry,art,esc,hostname,canCompare,busy,withCardGuide}){
 const ideas=deckAdvice(run,registry);
 const n=(run.stats.wins||0)+(run.stats.losses||0);
 const trust=n<20?'参考':n<50?'比較の目安':'比較向き';
 const risks=run.manual?[]:matchupRisks(run.results).slice(0,3);
 const review=(risks.length?`<section class="panel deck-advice"><h3>負け越した相手</h3><ol class="lab-matchups">${risks.map(({row,wins,losses})=>
  `<li><span>${esc(row.opponent.name)}</span><b>${wins}勝 ${losses}敗 ・ 勝率${Math.round(wins*100/(wins+losses))}%</b></li>`).join('')}</ol><small>引き分けを除き、少数の結果に偏らないよう対戦数も考慮して最大3件を表示。</small></section>`:'')+matchReviewHTML(run,registry,esc);
 const header='<div class="advice-head"><h2>デッキ改善アドバイス</h2><small>勝敗あり '+n+'戦 · '+trust+'</small></div>';
 if(!ideas.length)return review+'<section class="panel deck-advice">'+header+'<p>今の構成と使用制限に合う入れ替え案がありません。</p></section>';
 const tile=(x,delta)=>{
  const artId=delta<0?deckCardArt(run.deck,x.id,x.count-1):null;
  const tileHTML=`<button type="button" class="swap-card" data-action="card-detail" data-id="${esc(x.id)}"${artId?' data-art-id="'+esc(artId)+'"':''}>
    <span class="swap-count">${delta>0?'追加 ＋':'外す −'}${Math.abs(delta)}枚</span>
    ${art(x.id,{artId})}<strong>${esc(x.c.name)}</strong><small>${x.count}枚 → ${x.count+delta}枚</small></button>`;
  return !run.manual&&withCardGuide?withCardGuide(tileHTML,x.id,artId):tileHTML;
 };
 const option=(idea,i)=>{
  const {title,add,cuts,amount,context,reason,cut,trade}=idea;
  const href=!withCardGuide&&!run.manual&&guideURL('analysis',add.id,null,hostname);
  const revised=!run.manual&&!busy&&swapDeck(run.deck,add.id,idea.out.id,registry);
  const list=revised&&purchaseListURL('deck',revised,hostname,id=>registry.get(id)&&!registry.get(id).deckSelectionError);
  return `<article id="advice-${i}" class="advice-choice" ${i?'hidden':''}>
    <h3>${title}</h3><p>${esc(context)}</p>
    <div class="swap-pair"><div>${cuts.map(x=>tile(x,-x.amount)).join('')}</div><span aria-hidden="true">→</span>${tile(add,amount)}</div>
    <dl><dt>追加理由</dt><dd>${esc(reason)}</dd><dt>外す理由</dt><dd>${esc(cut)}</dd><dt>注意点</dt><dd>${esc(trade)}</dd></dl>
    <button class="btn primary full" data-action="${run.manual?'review-save':'advice-save'}" ${busy?'disabled':''} data-id="${esc(run.id)}" data-index="${i}">改良版を別に保存</button>
    <small>元のデッキは残ります。${busy?'実行中の自動対戦が終わると保存できます。':run.manual?'挑戦中のデッキは変わりません。':canCompare?'保存後に同じ条件で比較できます。':'前回と条件が異なるため、新しい対戦として試せます。'}</small>
    ${list?`<a class="advice-list" href="${esc(list)}" target="_blank" rel="noopener noreferrer">改良後の不足カードを確認 ↗</a>`:''}
    ${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">《${esc(add.c.name)}》の詳細・購入先を見る ↗</a>`:''}
   </article>`;
 };
 return review+`<section class="panel deck-advice" aria-label="デッキ改善アドバイス">${header}
   <p class="advice-note">${n<20?'まだ試合数が少ないため、参考案です。':''}構成と対戦記録から選んだ候補です。1案ずつ試せます。</p>
   ${ideas.length>1?`<div class="advice-options" role="group" aria-label="改善の目的">${ideas.map((x,i)=>`<button data-action="advice-select" data-index="${i}" aria-controls="advice-${i}" aria-pressed="${!i}">${labels[x.kind]}</button>`).join('')}</div>`:''}
   ${ideas.map(option).join('')}</section>`;
}

export function comparisonHTML(before,after,registry){
 const rows=comparisonRows(before,after,registry);
 const rate=s=>s.wins/(s.wins+s.losses);
 const delta=(rate(after.stats)-rate(before.stats))*100;
 const counts=[before,after].map(r=>r.stats.wins+r.stats.losses);
 const measured=counts.every(n=>n>0);
 const paired=before.results?.length===after.results?.length&&before.results?.length>1&&before.results.every((r,i)=>{
  const other=after.results[i];
  return r.opponent?.name===other.opponent?.name&&JSON.stringify(r.opponent?.cards)===JSON.stringify(other.opponent?.cards);
 });
 if(paired)for(const [i,r] of before.results.entries()){
  const label=String(r.opponent.name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const pct=s=>s?.wins+s?.losses>0?(rate(s)*100).toFixed(1)+'%':'—';
  rows.push([label,pct(r.stats),pct(after.results[i].stats)]);
 }
 rows.push(['勝敗がついた対戦',...counts.map(n=>n+'戦')]);
 return `<table class="advice-compare"><thead><tr><th scope="col">指標</th><th scope="col">改良前</th><th scope="col">改良後</th></tr></thead>
  <tbody>${rows.map(([name,left,right])=>`<tr><th scope="row">${name}</th><td>${left}</td><td>${right}</td></tr>`).join('')}</tbody></table>
  <p class="small mt8">${measured?'勝率差は'+(delta>0?'+':'')+delta.toFixed(1)+'ポイント。':'勝敗のついた試合がないため勝率差は算出できません。'}${measured&&Math.min(...counts)<20?'試合数が少ないため、差は参考値です。':''}「展開」は自分の3ターン目までにクリーチャーが場に出た対戦の割合です。初手は山札から5枚引く場合の計算値です。対戦結果にはばらつきがあります。</p>`;
}
