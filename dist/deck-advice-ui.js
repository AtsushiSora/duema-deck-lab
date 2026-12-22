import {deckAdvice,comparisonRows} from './deck-advice.js';
import {guideURL} from './guide-link.js';
import {deckCardArt} from './card-printings.js';

const labels={early:'初手',guard:'防御',support:'展開'};
export function adviceHTML(run,{registry,art,esc,hostname,canCompare,busy}){
 const ideas=deckAdvice(run,registry);
 const n=(run.stats.wins||0)+(run.stats.losses||0);
 const trust=n<20?'参考':n<50?'比較の目安':'比較向き';
 const header='<div class="advice-head"><h2>デッキ改善アドバイス</h2><small>勝敗あり '+n+'戦 · '+trust+'</small></div>';
 if(!ideas.length)return '<section class="panel deck-advice">'+header+'<p>今の構成と使用制限に合う入れ替え案がありません。「初手・マナ・相性」でデッキを確認できます。</p></section>';
 const tile=(x,delta)=>{
  const artId=delta<0?deckCardArt(run.deck,x.id,x.count-1):null;
  return `<button type="button" class="swap-card" data-action="card-detail" data-id="${esc(x.id)}"${artId?' data-art-id="'+esc(artId)+'"':''}>
    <span class="swap-count">${delta>0?'追加 ＋':'外す −'}${Math.abs(delta)}枚</span>
    ${art(x.id,{artId})}<strong>${esc(x.c.name)}</strong><small>${x.count}枚 → ${x.count+delta}枚</small></button>`;
 };
 const option=(idea,i)=>{
  const {title,add,cuts,amount,context,reason,cut,trade}=idea;
  const href=guideURL('analysis',add.id,null,hostname);
  return `<article id="advice-${i}" class="advice-choice" ${i?'hidden':''}>
    <h3>${title}</h3><p>${esc(context)}</p>
    <div class="swap-pair"><div>${cuts.map(x=>tile(x,-x.amount)).join('')}</div><span aria-hidden="true">→</span>${tile(add,amount)}</div>
    <dl><dt>追加理由</dt><dd>${esc(reason)}</dd><dt>外す理由</dt><dd>${esc(cut)}</dd><dt>注意点</dt><dd>${esc(trade)}</dd></dl>
    <button class="btn primary full" data-action="advice-save" ${busy?'disabled':''} data-id="${esc(run.id)}" data-index="${i}">改良版を別に保存</button>
    <small>元のデッキは残ります。${busy?'実行中の自動対戦が終わると保存できます。':canCompare?'保存後に同じ条件で比較できます。':'前回と条件が異なるため、新しい対戦として試せます。'}</small>
    ${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">追加カードの詳細・購入先を見る ↗</a>`:''}
   </article>`;
 };
 return `<section class="panel deck-advice" aria-label="デッキ改善アドバイス">${header}
   <p class="advice-note">${n<20?'まだ試合数が少ないため、参考案です。':''}構成と対戦記録から選んだ候補です。1案ずつ試せます。</p>
   ${ideas.length>1?`<div class="advice-options" role="group" aria-label="改善の目的">${ideas.map((x,i)=>`<button data-action="advice-select" data-index="${i}" aria-controls="advice-${i}" aria-pressed="${!i}">${labels[x.kind]}</button>`).join('')}</div>`:''}
   ${ideas.map(option).join('')}</section>`;
}

export function comparisonHTML(before,after,registry){
 const rows=comparisonRows(before,after,registry);
 const delta=(after.stats.rate-before.stats.rate)*100;
 const measured=[before,after].every(r=>r.stats.wins+r.stats.losses>0);
 return `<table class="advice-compare"><thead><tr><th scope="col">指標</th><th scope="col">改良前</th><th scope="col">改良後</th></tr></thead>
  <tbody>${rows.map(([name,left,right])=>`<tr><th scope="row">${name}</th><td>${left}</td><td>${right}</td></tr>`).join('')}</tbody></table>
  <p class="small mt8">${measured?'勝率差は'+(delta>0?'+':'')+delta.toFixed(1)+'ポイント。':'勝敗のついた試合がないため勝率差は算出できません。'}「展開」は自分の3ターン目までにクリーチャーが場に出た対戦の割合です。初手は山札から5枚引く場合の計算値です。対戦結果にはばらつきがあります。</p>`;
}
