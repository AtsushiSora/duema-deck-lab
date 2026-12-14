// Shared presentation only; engine/server legal actions remain authoritative.
export const escapeBattleText=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function availabilityHTML(reason,{available=false}={}){return reason?`<p class="battle-availability ${available?'is-available':'is-unavailable'}" role="status"><strong>${available?'選べる操作':'使用条件'}</strong><span>${escapeBattleText(reason)}</span></p>`:'';}
export function availabilityBadge(reason){return reason?`<span class="battle-availability-badge" title="${escapeBattleText(reason)}">${escapeBattleText(reason)}</span>`:'';}

export const battleActionLabels=Object.freeze({confirmAttack:'攻撃を確定',cancelAttack:'選び直す',pay:'このマナで使う',cancel:'キャンセル',clear:'選択を解除',returnBoard:'盤面に戻る'});

export function manaConfirmationLabel(type,kind){
 if(kind==='crossGear')return 'このマナでクロスする';
 if(kind==='galaxyShield')return 'このマナでシールドに置く';
 if(kind==='pandora')return 'このマナでシフトする';
 return type==='creature'?'このマナで召喚する':type==='spell'?'このマナで唱える':type==='gear'?'このマナでジェネレートする':battleActionLabels.pay;
}

export function targetChoiceNeedsReview(action,progress,{decision=false,target=false,removing=false,quiet=false}={}){
 if(!decision||!target||removing||quiet||['selectMana','confirmMana','cancelMana'].includes(action?.kind))return false;
 if(progress?.optional)return false;
 if(progress?.autoCommit&&Number.isFinite(progress.max))return progress.remaining===1;
 return true;
}

export function executionTypeLabel(type){return type==='spell'?'呪文として唱える':type==='creature'?'クリーチャーとして召喚':type==='gear'?'クロスギアを使う':type==='seed'?'タマシードを使う':'カードを使う';}
