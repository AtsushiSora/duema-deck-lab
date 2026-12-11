// Shared presentation only; engine/server legal actions remain authoritative.
export const escapeBattleText=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function availabilityHTML(reason,{available=false}={}){return reason?`<p class="battle-availability ${available?'is-available':'is-unavailable'}" role="status"><strong>${available?'選べる操作':'使用条件'}</strong><span>${escapeBattleText(reason)}</span></p>`:'';}
export function availabilityBadge(reason){return reason?`<span class="battle-availability-badge" title="${escapeBattleText(reason)}">${escapeBattleText(reason)}</span>`:'';}

export const battleActionLabels=Object.freeze({confirmAttack:'攻撃を確定',cancelAttack:'選び直す',pay:'このマナで使う',cancel:'キャンセル',clear:'選択を解除',returnBoard:'盤面に戻る'});
