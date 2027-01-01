// Shared presentation only; engine/server legal actions remain authoritative.
export const escapeBattleText=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function availabilityHTML(reason,{available=false}={}){return reason?`<p class="battle-availability ${available?'is-available':'is-unavailable'}" role="status"><strong>${available?'選べる操作':'使用条件'}</strong><span>${escapeBattleText(reason)}</span></p>`:'';}
export function availabilityBadge(reason){
 const brief=reason?.startsWith('攻撃は盤面')?'攻撃中':reason?.startsWith('相手の操作中')?'相手の操作中':reason?.startsWith('効果の選択中')?'選択中':null;
 if(brief)return `<span class="battle-availability-badge is-context" title="${escapeBattleText(reason)}"><span class="sr-only">${escapeBattleText(reason)}</span><span aria-hidden="true">${brief}</span></span>`;
 return reason?`<span class="battle-availability-badge" title="${escapeBattleText(reason)}">${escapeBattleText(reason)}</span>`:'';}

// The caller supplies current engine/server legality, never guessed card abilities.
export function operationBadge({selected=false,available=false,kind='use'}={}){
 if(!selected&&!available)return '';
 const label=selected?'✓ 選択中':kind==='target'?'◇ 選択可':kind==='attack'?'↑ 攻撃可':kind==='charge'?'＋ マナ':kind==='summon'?'＋ 召喚可':'▶ 使用可';
 return `<span class="battle-operation-badge ${selected?'is-selected':'is-available'}" aria-hidden="true">${label}</span>`;
}

export const battleActionLabels=Object.freeze({confirmAttack:'攻撃を確定',cancelAttack:'選び直す',pay:'このマナで使う',cancel:'キャンセル',clear:'選択を解除',returnBoard:'盤面に戻る'});

export function manaConfirmationLabel(type,kind){
 if(kind==='crossGear')return 'このマナでクロスする';
 if(kind==='galaxyShield')return 'このマナでシールドに置く';
 if(kind==='pandora')return 'このマナでシフトする';
 return type==='creature'?'このマナで召喚する':type==='spell'?'このマナで唱える':type==='gear'?'このマナでジェネレートする':battleActionLabels.pay;
}

export function targetChoiceNeedsReview(action,progress,{decision=false,target=false,removing=false,quiet=false,onlyAction=false}={}){
 if(!decision||!target||removing||quiet||['selectMana','confirmMana','cancelMana'].includes(action?.kind))return false;
 // The player still taps the legal target. Only omit a redundant review
 // for a mandatory effect with a single legal set of targets.
 if(onlyAction&&!progress){
  const ids=action?.targets?.length?action.targets:action?.targetUids;
  if(action?.kind==='effect'&&ids?.length)return false;
  // One forced target. Keep the player's initial tap and all reviews for
  // optional paths, payments, multiple selections and attack declarations.
  if(action?.kind==='extended'&&ids?.length===1)return false;
  // Some decisions send a single physical UID instead of a list.
  if(['extended','effect'].includes(action?.kind)&&!ids?.length&&typeof action.target==='string'&&action.target&&action.target!=='player')return false;
 }
 if(progress?.optional)return false;
 if(progress?.autoCommit&&Number.isFinite(progress.max))return progress.remaining===1;
 return true;
}

export function executionTypeLabel(type){return type==='spell'?'呪文として唱える':type==='creature'?'クリーチャーとして召喚':type==='gear'?'クロスギアを使う':type==='seed'?'タマシードを使う':'カードを使う';}

// Short instructions reflect the current legal phase; they never create a move.
// Friend matches expose action UIDs, but older servers omit the source zone.
export function chargeGuide(actions,grave=[],selected=null){
 const choices=actions.filter(a=>a.kind==='charge');
 const fromGrave=a=>a.origin==='grave'||grave.some(x=>x.uid===a.uid);
 const hand=choices.some(a=>!fromGrave(a)),buried=choices.some(fromGrave);
 const chosen=choices.find(a=>a.uid===selected);
 const source=hand?(buried?'手札か墓地':'手札'):'墓地';
 const title=choices.length?'マナに置くカードを選ぼう':'マナを置かずに進もう';
 const help=!choices.length?'マナに置けるカードがありません。置かずに進めます。':
  source+'から1枚選び、マナに置きます。置かずに進むこともできます。';
 return {title,help,hand,buried,chosen,graveSelected:!!chosen&&fromGrave(chosen)};
}
export function turnActionGuideHTML(stage,{name='',attackCount=0,hasCreatures=true,charge}={}){
 const steps=[['charge','マナ'],['main','召喚・呪文'],['attack','攻撃'],['end','ターン終了']];
 if(!steps.some(([id])=>id===stage))return '';
 const text=stage==='charge'?(charge?.graveSelected?name+'を墓地からマナへ置きます。':charge&&!charge.chosen?charge.help:name?name+'を手札からマナへ置きます。置いたカードは手札からなくなります。':'手札から1枚選び、「マナに置く」を押します。置かない場合はスキップできます。'):stage==='main'?(name?name+'の使い方を選び、必要な支払い・対象を確認します。':'使いたい手札をタップします。使い終えたら「'+(hasCreatures?'攻撃へ進む':'ターン終了へ')+'」。'+(hasCreatures?'':'場にクリーチャーはいません。')):stage==='attack'?'攻撃できるカード → 相手・シールドの順に選び、攻撃を確定します。':attackCount?'攻撃できるクリーチャーが'+attackCount+'体残っています。終了すると相手のターンへ進みます。':'終了すると相手のターンへ進みます。';
 return '<section class="turn-action-guide" aria-label="ターンの進め方"><ol>'+steps.map(([id,label],i)=>'<li'+(id===stage?' aria-current="step"':'')+'><b>'+(i+1)+'</b>'+label+'</li>').join('')+'</ol><p>'+escapeBattleText(text)+'</p></section>';
}
export const legalAttackerCount=actions=>new Set(actions.filter(a=>a.kind==='attack').map(a=>a.uid)).size;

// Keep the engine's attack step for effects, but describe only legal actions.
export function attackPhaseGuide(actions){
 const count=legalAttackerCount(actions);
 const canEnd=actions.some(a=>a.kind==='endTurn');
 if(count)return {stage:'attack',title:'攻撃するクリーチャーを選ぼう',help:'「攻撃可」のカードをタップ。対象を選んでから攻撃します。',summary:'攻撃できるクリーチャー：'+count+'体'};
 return {stage:canEnd?'end':null,title:canEnd?'ターンを終了しよう':'操作を選ぼう',help:canEnd?'「ターンを終了する」を押すと、相手のターンに移ります。':'必要な操作を選んでください。',summary:'今、攻撃できるクリーチャーはいません。'};
}
