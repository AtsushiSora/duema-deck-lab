import {escapeBattleText as esc} from './battle-interaction-ui.js';

// Presentation only. Callers supply the current legal selection or public result.
export function battleStateBadgeHTML(kind='waiting'){
 const labels={effect:'効果処理',result:'結果',waiting:'選択待ち',review:'確定前',opponent:'相手の操作中',finished:'対戦終了'};
 const key=Object.hasOwn(labels,kind)?kind:'waiting';
 return `<span class="battle-state-badge is-${key}">${labels[key]}</span>`;
}
export function confirmationSummaryHTML({name='',detail='',items=[],amount,cost}={}){
 if(!name)return '';
 const payment=cost!==undefined;
 return `<section class="battle-confirm-summary" aria-label="確定前の内容">${battleStateBadgeHTML('review')}<strong>${esc(name)}</strong>${detail?`<span>${esc(detail)}</span>`:''}${payment?`<details class="battle-summary-details"><summary>支払うマナ ${esc(amount)} / ${esc(cost)} · ${items.length}枚を確認</summary><ul>${items.map(name=>`<li>${esc(name)}</li>`).join('')||'<li>未選択</li>'}</ul></details>`:''}</section>`;
}
export function abilityExplanationHTML(text=''){
 const content=esc(text||'能力文はありません。');
 return text.length>100?`<details class="hand-inspector-ability battle-explanation"><summary>能力を読む</summary><p>${content}</p></details>`:`<div class="hand-inspector-ability"><strong>能力</strong><p>${content}</p></div>`;
}
