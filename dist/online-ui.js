import {smallAvatar,roomAvatars} from './avatar-ui.js';
import {finishHTML} from './duel-presentation.js?v=0.722.142';
import {arenaResult,arenaStamp} from './arena-ui.js';
import {battleStateBadgeHTML,confirmationSummaryHTML} from './battle-choice-summary.js?v=0.722.88';
import {boardOverviewButtonHTML} from './battle-board-overview.js';
import {centralCommentaryHTML,onlineCommentaryMessage} from './battle-commentary.js';
import {quickHandMove,handTile,nextActionPromptHTML,nextActionCollapseHTML} from './battle-next-action.js';
import {guideFieldHTML,guideUtilityHTML} from './battle-layout-modes.js';
import {selectionProgressHTML,selectionFinishHTML} from './selection-progress.js';
import {operationBadge,availabilityHTML,availabilityBadge,battleActionLabels,targetChoiceNeedsReview,executionTypeLabel,turnActionGuideHTML,chargeGuide,legalAttackerCount,attackPhaseGuide} from './battle-interaction-ui.js';
import {outcomeLabel} from './game-outcome.js';
import {battleViewToggleHTML,tabletopStatusHTML,tabletopUtilityHTML,tabletopFieldHTML} from './tabletop-view.js';
import {onlineFeedbackHTML} from './online-feedback.js';
import {ADVANCE,formatLabel,deckFormat} from './deck-format.js';
import {displayTurn} from './turn-count.js';
import {sourceCardCount,sourceCardLabel,sourceCardBadge} from './card-info.js?v=0.722.3';
import {battlePrimaryAction,nextBattlePhaseLabel} from './battle-controls.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,text,disabled=false,extra='',primary=false)=>`<button class="btn ${primary?'primary':''}" data-action="${action}" ${disabled?'disabled':''} ${extra}>${text}</button>`;
const phase={charge:'マナ',main:'召喚・呪文',attack:'攻撃'};
const actionMatchesCard=(a,uid)=>a.uid===uid||!!a.targetUids?.includes(uid);
const onlineHasCreatures=own=>!Array.isArray(own.battle)||own.battle.some(c=>!c.hidden&&!c.sealed&&c.type==='creature');
const hasDefenseChoice=actions=>actions.some(a=>['noBlock','block','guardman','defendMany'].includes(a.kind));
const inspectionId=c=>c.privateFace?.id||c.id;
const inspectionName=c=>c.privateFace?c.name+'（'+c.privateFace.name+'）':c.name;
const manaArtHTML=(c,art)=>`<span class="online-mana-art" aria-hidden="true">${c&&!c.hidden&&!c.privateFace&&c.id&&art?art(c.id,{artId:c.artId}):'<span class="online-mana-back">◇</span>'}</span>`;
export function onlineTransportStatus(state){
 if(state.transport?.phase==='repaired')return {label:'✓ 盤面を再同期',detail:'サーバーの盤面で更新しました。操作を選び直してください。'};
 if(state.transport?.phase==='connecting'&&!state.connected&&state.room?.game)return {label:'↻ 復帰中',detail:'最新の盤面を確認しています。'};
 if(!state.connected)return state.retry?.automatic===false?{label:'! 要再接続',detail:'操作は止まっています。案内を確認して再接続してください。'}:state.busy?{label:'↻ 接続確認中',detail:'対戦サーバーへ接続しています。'}:{label:'↻ 再接続中',detail:'通信の完了は未確認です。操作を再送せず盤面を確認します。'};
 const phase=state.transport?.phase;
 if(state.busy||phase==='sending')return {label:'↑ 送信中',detail:'操作の反映を確認しています。連続して押さずにお待ちください。'};
 if(phase==='restored')return {label:'✓ 再接続済み',detail:'最新の盤面を受信しました。直前の操作の反映を確認してください。'};
 if(phase==='receiving')return {label:'↓ 更新を受信中',detail:'新しい盤面を取得しています。'};
 if(phase==='sent')return {label:'✓ サーバー反映済み',detail:'対戦サーバーへの反映を確認しました。相手の端末での受信完了は未確認です。'};
 return {label:'✓ 盤面受信済み',detail:'最後に受信した盤面を表示しています。相手の操作は届き次第反映します。'};
}
export function onlineTransportHTML(state){const status=onlineTransportStatus(state);return `<span class="online-transport" role="status" title="${esc(status.detail)}" aria-label="通信状況：${esc(status.label)}。${esc(status.detail)}">${esc(status.label)}</span>`;}
export function onlineWaitStatus(state){
 const room=state.room,g=room?.game;if(!g)return '';
 if(!state.connected&&state.transport?.phase==='connecting')return '最新の盤面を確認中…';
 if(!state.connected)return state.retry?.automatic===false?'再接続してください':'接続が切れています・再接続中（必要なら再接続してください）';
 if(state.busy)return state.transport?.phase==='connecting'?'接続を確認中…':'操作を送信・反映確認中…';
 if(room.arena?.peerQuiet&&g.actor!==room.seat)return '相手の接続を確認中';
 if(g.decision?.includes('音読の結果（簡易判定）'))return g.actor===room.seat?'音読の結果を選んでください（簡易判定）':'相手が音読の結果を選択中（簡易判定）';
 if(g.actor===room.seat)return g.waitingForChoice||g.decision?'あなたが効果・支払いを選択中':'あなたの操作';
 if(g.waitingForChoice)return g.attack?'相手が攻撃中の効果を選択中':'相手が効果・支払いを選択中';
 if(g.attack&&g.actor!==g.active)return '相手が防御を選択中';
 if(g.phase==='charge')return '相手の操作を待っています（マナ）';
 if(g.phase==='attack')return '相手の操作を待っています（攻撃・ターン終了）';
 return '相手の操作を待っています（考え中）';
}
export function onlineCardReason(game,seat,c){
 if(!c||c.hidden)return '';
 const own=game.players[seat],active=game.actor===seat;
 const attack=c.status?.rows?.find(([label])=>label==='攻撃')?.[1];
 if(game.waitingForChoice&&game.actions?.some(a=>actionMatchesCard(a,c.uid)))return 'このカードで選べる操作があります';
 if(attack)return attack;
 if(game.actions?.some(a=>actionMatchesCard(a,c.uid)))return 'このカードで選べる操作があります';
 if(!active)return '相手の操作中です。カードの情報は確認できます';
 if(game.decision)return '効果・支払いの選択中です。「効果の選択に戻る」で確認できます';
 if(own.hand.some(x=>x.uid===c.uid)&&game.phase==='attack')return '攻撃は場のクリーチャーから選びます';
 return c.unavailableReason||'このカードで選べる操作はありません。カードの能力・使用条件を確認してください';
}
function cardStatusHTML(c){
 if(!c||c.hidden||!c.status)return '';
 return '<section class="online-card-status" aria-label="カードの状態と効果">'+
  '<dl class="battle-status-rows">'+c.status.rows.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+
  '<h3>適用中の効果と期限</h3>'+(c.status.effects.length?'<ul class="battle-status-effects">'+c.status.effects.map(e=>'<li><strong>'+esc(e.name)+'</strong><span>'+esc(e.until)+'</span></li>').join('')+'</ul>':'<p class="small">表示できる一時的な効果はありません。カード固有の能力は「能力を見る」で確認できます。</p>')+'</section>';
}
export function onlineDialogContent(room,{kind,player,zone,displayMode='cards',cardUid},{connected=true,art,actionContext='',busy=false,feedback,transport,retry}={}){
 const game=room?.game;if(!game||![0,1].includes(room.seat))return null;
 const notice=connected?'':'<p class="small" role="status">通信が切れています。最後に確認した内容です。</p>';
 if(kind==='log')return {title:'オンライン対戦ログ',html:notice+'<p class="small">公開ログ · 新しい順</p>'+onlineFeedbackHTML(feedback,room.seat,onlineTransportHTML({connected,busy,transport,retry}))+([...(room.events||[])].reverse().map((x,i)=>`<p class="online-history-line"><span class="badge">T${displayTurn(x)} · ${room.events.length-i}</span> ${esc(room.players?.[x.player]?.name||game.players[x.player]?.name)}：${esc(x.text)} <button class="btn small" data-action="online-event-report" data-code="${esc(room.code)}" data-revision="${room.revision}" data-id="${room.events.length-1-i}">不具合を報告</button></p>`).join('')||'<p>まだログはありません。</p>')};
 if(![0,1].includes(player))return null;
 const p=game.players[player];if(!p)return null;
 if(kind==='use'){
  if(!['mana','grave','extra','abyss'].includes(zone))return null;
  const c=(p[zone]||[]).find(c=>c.uid===cardUid);if(!c||c.hidden)return null;
  const moves=player===room.seat?game.actions.filter(a=>a.kind==='play'&&a.uid===c.uid):[];
  return {title:inspectionName(c)+'の使い方',html:notice+`<section class="zone-card-methods"><div class="zone-card-method-head">${manaArtHTML(c,art)}<div><strong>${esc(inspectionName(c))}</strong><p>${moves.length?'使い方を選ぶと、必要な支払い・対象の選択へ進みます。':'今このカードで選べる使用方法はありません。'}</p></div></div><div class="zone-execution-choices">${moves.map(a=>button('online-move',`<strong>${esc(executionTypeLabel(a.playType))}${a.cost!==undefined?' · '+esc(a.cost)+'マナ':''}</strong><small>${esc(a.label)}</small>`,busy||!connected,`data-index="${a.id}" data-revision="${room.revision}" data-context="${esc(actionContext)}"`,true)).join('')}</div></section>`};
 }
 if(kind==='field')return {title:`${p.name}のバトルゾーン`,html:notice+`<div class="online-zone-list">${p.battle.map(c=>button('online-pick-card',`${esc(c.hidden?'裏向きのカード':c.name)}${c.tapped?' · タップ中':''}${c.hidden?'':` · ${esc(c.power??'')} ${c.under?.length?' · 下に '+sourceCardCount(c)+'枚':''}`}`,false,`data-player="${player}" data-zone="${esc(zone||'')}" data-uid="${esc(c.uid)}"`)).join('')||'<p>クリーチャーはまだいません。</p>'}</div>`};
 const labels={mana:'マナ',grave:'墓地',extra:'超次元ゾーン',seals:'封印',abyss:'深淵ゾーン',faceUpShields:'表向きシールド',revealedHand:'確認中の手札'};
 if(kind!=='zone'||!Object.hasOwn(labels,zone))return null;
 if(zone==='revealedHand'&&(player!==1-room.seat||!game.revealedHand))return null;
 const cards=zone==='revealedHand'?game.revealedHand:p[zone]||[];
 if(['grave','extra','abyss'].includes(zone)){
  const canUse=c=>player===room.seat&&game.actions?.some(a=>a.kind==='play'&&actionMatchesCard(a,c.uid));
  const ordered=cards.map((c,index)=>({c,index,ready:!!canUse(c)})).sort((a,b)=>Number(b.ready)-Number(a.ready)||a.index-b.index);
  const images=displayMode!=='list',toolbar='<div class="online-zone-toolbar" aria-label="表示方法">'+button('online-zone-view','画像',false,'data-mode="cards" aria-pressed="'+images+'"')+button('online-zone-view','一覧',false,'data-mode="list" aria-pressed="'+!images+'"')+'</div>';
  return {title:p.name+'の'+labels[zone]+' · '+cards.length+'枚',html:notice+toolbar+'<div class="online-zone-cards '+(images?'is-images':'is-list')+'">'+(ordered.map(({c,ready})=>button('online-pick-card',
   (images?manaArtHTML(c,art):'')+'<strong>'+esc(c.hidden?'裏向き':inspectionName(c))+'</strong>'+(ready?'<small class="online-zone-ready">使用可能</small>':''),
   c.hidden&&!game.actions?.some(a=>actionMatchesCard(a,c.uid)), 'data-player="'+player+'" data-zone="'+esc(zone||'')+'" data-uid="'+esc(c.uid)+'" data-id="'+esc(c.hidden?'':c.id||'')+'"')).join('')||'<p>カードはありません。</p>')+'</div>'};
 }
 if(zone==='mana')return {title:`${p.name}のマナ`,html:notice+`<div class="online-mana-grid">${cards.map(c=>`<button class="btn online-mana-card ${c.tapped?'is-tapped':''}" data-action="online-pick-card" data-player="${player}" data-zone="${esc(zone||'')}" data-uid="${esc(c.uid)}" data-id="${esc(c.hidden?'':c.id||'')}" ${c.hidden&&!game.actions?.some(a=>a.uid===c.uid||a.targetUids?.includes(c.uid))?'disabled':''} aria-label="${esc(c.hidden?'裏向きのマナ':inspectionName(c))}・${c.tapped?'タップ中':'アンタップ'}">${manaArtHTML(c,art)}<strong>${esc(c.hidden?'裏向きのマナ':inspectionName(c))}</strong><small>${c.tapped?'タップ中':'アンタップ'}</small></button>`).join('')||'<p>カードはありません。</p>'}</div>`};
 return {title:`${p.name}の${labels[zone]}`,html:notice+`<div class="online-zone-list">${cards.map(c=>button(['mana','grave','extra','seals','abyss','revealedHand'].includes(zone)?'online-pick-card':'card-detail',`${esc(c.hidden?'裏向き':c.privateFace?c.name+'（'+c.privateFace.name+'）':c.name)}${c.tapped?' · タップ中':''}`,c.hidden&&zone!=='seals'&&!game.actions?.some(a=>a.uid===c.uid||a.targetUids?.includes(c.uid)),`data-player="${player}" data-zone="${esc(zone||'')}" data-uid="${esc(c.uid)}" data-id="${esc(c.hidden?'':c.id||'')}"`)).join('')||'<p>カードはありません。</p>'}</div>`};
}
function numberChoiceHTML(game,revision,disabled,value,context){
 if(!game.numberChoice)return '';
 const min=game.numberMinimum??0,template=game.actions?.find(a=>a.number!==undefined)||game.actions?.[0];
 return `<section class="online-number-choice" aria-label="数字を宣言"><label class="online-number" for="online-number">数字を入力して宣言<input class="field" id="online-number" inputmode="numeric" value="${esc(value)}" placeholder="${min}以上の整数、または∞" aria-label="宣言する数字"><small>${min}以上の整数、または∞を入力。下の候補ボタンからも選べます。</small></label>${button('online-number-submit','入力した数字を宣言',disabled||!template,`data-index="${template?.id??''}" data-revision="${revision}" ${context}`,true)}</section>`;
}
function attackContext(game,seat){
 const a=game.attack;if(!a)return null;
 const player=game.players.findIndex(p=>p.battle.some(c=>c.uid===a.attacker));
 if(player<0)return null;
 const defender=1-player,source=game.players[player].battle.find(c=>c.uid===a.attacker),target=game.players[defender].battle.find(c=>c.uid===a.target);
 const subject=p=>p===seat?'あなた':'相手',name=c=>c?.hidden?'裏向きのカード':c?.name||'クリーチャー';
 const shields=a.target==='player'&&game.players[defender].shieldCount>0;
 const destination=a.target!=='player'?`${subject(defender)}の「${name(target)}」`:shields?`${subject(defender)}のシールド${Number.isInteger(a.shieldIndex)&&a.shieldIndex>=0?' '+(a.shieldIndex+1):''}`:`${subject(defender)}へダイレクトアタック`;
 return {attacker:a.attacker,target:a.target,defender,shields,shieldIndex:a.shieldIndex,text:`${subject(player)}の「${name(source)}」 → ${destination}`};
}
export function onlinePendingMove(room,pending){
 if(!room||!pending||room.revision!==pending.revision||room.phase!=='playing'||room.game?.actor!==room.seat)return null;
 return room.game.actions?.find(a=>JSON.stringify(a)===JSON.stringify(pending.action))||null;
}
function onlineManaPaymentHTML(payment,actions,revision,disabled,context,art,visibleCards,progress=''){
 const select=new Map(actions.filter(a=>a.kind==='selectMana').map(a=>[a.uid,a]));
 const attributes=a=>`data-revision="${esc(revision)}" data-index="${a?.id??''}" ${context}`;
 const cards=payment.cards.map(c=>{
  const label=`${manaArtHTML(visibleCards.find(x=>x.uid===c.uid),art)}<span class="online-mana-copy"><strong>${esc(c.name)}</strong><br><small>${esc(c.colors.join(' / ')||'無色')} · ${c.value}マナ${c.fromBattle?' · バトルゾーン':''}</small></span>`;
  return button('online-pay-mana',label,disabled||!select.has(c.uid),
   `${attributes(select.get(c.uid))} data-uid="${esc(c.uid)}" aria-pressed="${c.selected}"`,c.selected);
 }).join('');
 const confirm=actions.find(a=>a.kind==='confirmMana'),cancel=actions.find(a=>a.kind==='cancelMana'),label=payment.confirmLabel||battleActionLabels.pay;
 const help=confirm?'✓ この組み合わせで支払えます。':payment.amount<payment.cost?'あと'+(payment.cost-payment.amount)+'マナ分を選んでください。':payment.colors.some(c=>!c.paid)?'必要な文明ごとに別のカードを選んでください。':'支払い条件を満たすように選び直してください。';
 return `<section class="online-mana-payment" aria-label="マナの支払い"><div class="mana-payment-scroll">
  ${payment.source?`<p>${esc(payment.source)}</p>`:''}
  <div role="status"><strong>選択 ${payment.amount} / 必要 ${payment.cost}マナ</strong><span class="duel-mana-left">選択後の残り ${payment.left??payment.cards.reduce((n,c)=>n+(c.selected||c.fromBattle?0:c.value),0)}マナ</span>
  ${payment.colors.length?`<p class="small">必要な文明 ${payment.colors.map(c=>`${c.paid?'✓':'○'} ${esc(c.name)}`).join('　')}</p>`:''}</div>${progress}
  <div class="mana-card-track online-payment-track" data-tabletop-scroll="payment" tabindex="0" aria-label="マナのカード一覧・左右にスクロール">${cards}</div>${actions.filter(a=>a.kind==='manaValue2020').map(a=>button('online-pay-mana',esc(a.label),disabled,attributes(a))).join('')}</div>
  <div class="mana-payment-footer">${confirmationSummaryHTML({name:payment.source||'カードの使用',detail:label,items:payment.cards.filter(c=>c.selected).map(c=>c.name),amount:payment.amount,cost:payment.cost})}<div class="mana-payment-total"><p class="mana-payment-help" role="status">${esc(help)}</p>${cancel?button('online-pay-mana',battleActionLabels.cancel,disabled,attributes(cancel)):''}</div>
  <button class="btn primary mana-payment-confirm" data-action="online-pay-mana" ${disabled||!confirm?'disabled':''} ${attributes(confirm)}>${esc(label)}</button></div>
 </section>`;
}

export function onlineChoiceNeedsReview(room,a){
 const g=room?.game,progress=g?.selectionProgress;
 return targetChoiceNeedsReview(a,progress,{onlyAction:g?.actions?.length===1&&g.actions[0].id===a?.id,decision:!!g?.waitingForChoice&&!g.manaPayment,target:!!(a?.targetUids?.length||a?.uid),removing:!!progress?.selected?.some(x=>x.removeAction===a.id),quiet:a?.id===progress?.finishAction?.id||/選ばない|使わない|キャンセル|やめる|ここまで|確定|解除/.test(a?.label||'')});
}
export function onlinePrimaryAction(room,selected=null,pending=null){
 const g=room?.game;if(!g)return {label:'対戦結果',command:'result',disabled:true};
 const own=g.players[room.seat],actions=g.actions||[],selectedCard=[...own.hand,...(own.battle||[]),...(own.grave||[]),...(own.mana||[]),...(own.extra||[]),...(own.abyss||[])].find(x=>x.uid===selected),moves=actions.filter(a=>actionMatchesCard(a,selected)),review=onlinePendingMove(room,pending);
 if(review&&review.kind!=='attack'&&review.kind!=='endTurn')return {label:'この内容で確定',command:'confirmMove',move:review,disabled:false};
 if(room.phase==='playing'&&g.actor===room.seat&&g.manaPayment){
  const confirm=actions.find(a=>a.kind==='confirmMana');
  return {label:confirm?g.manaPayment.confirmLabel||battleActionLabels.pay:'支払うマナを選ぶ',command:confirm?'move':'choices',move:confirm??null,disabled:false};
 }
 if(room.phase==='playing'&&g.actor===room.seat&&hasDefenseChoice(actions))return {label:'防御を選ぶ',command:'choices',disabled:false,move:null};
 return battlePrimaryAction({actions,human:g.actor===room.seat,finished:['finished','expired'].includes(room.phase),decision:!!g.decision,phase:g.phase,hasCreatures:onlineHasCreatures(own),
  selected:!!selectedCard,selectedMoves:moves,selectedType:selectedCard?.type,attacker:moves.some(a=>a.kind==='attack'),attackChoice:review?.kind==='attack'?review:null,endReview:review?.kind==='endTurn'});
}
function reviewSummary(summary){
 if(!Array.isArray(summary)||summary.length!==2)return '';
 return `<details><summary>終了時の盤面を振り返る</summary>${summary.map((row,i)=>`<p>${i?'相手':'自分'}　${['盾','場','マナ','山札'].map((label,j)=>label+' '+(Number.isSafeInteger(row?.[j])?row[j]:'—')).join(' ／ ')}</p>`).join('')}</details>`;
}
export function friendNote(queue){
 const n=queue?.data?.invitations?.length;
 return !queue?.error&&n?'招待が'+n+'件届いています':'フレンド・招待リンク・コード';
}
// A single contextual shortcut. A deck switch never submits a match.
export function lobbyShortcut(queue,deck,decks,valid,now=Date.now(),context=''){
 const token=' data-context="'+esc(context)+'"';
 const data=queue?.data;
 if(!data||queue.busy||queue.error||queue.open||data.current||data.waiting||!queue.checkedAt||now-queue.checkedAt>90000)return '';
 const invites=data.invitations||[];
 if(invites.length){
  const [x]=invites;
  if(invites.length!==1||!x.key||!x.name||(!x.reuseDeck&&(!deck||deckFormat(deck)!==x.format)))return '';
  return button('arena-quick-join',esc(x.name)+(x.reuseDeck?'さんと前のデッキで再戦':'さんの招待に参加'),false,
    'data-arg="'+esc(x.key)+'" data-id="'+esc(x.reuseDeck?'':deck.id)+'"'+token,true);
 }
 if(!deck||!Array.isArray(data.counts))return '';
 const waiting=data.counts.filter(x=>x.mode==='random');
 if(!waiting.length||waiting.some(x=>x.format===deckFormat(deck)))return '';
 const other=decks.find(d=>waiting.some(x=>x.format===deckFormat(d))&&valid(d));
 return other?button('arena-switch-format',formatLabel(deckFormat(other))+'に待機あり · '+esc(other.name)+'に切り替え',false,'data-arg="'+esc(other.id)+'"'+token):'';
}
export function queueStatus(queue,deck){
 if(!deck)return '<small>対戦できるデッキを選んでください</small>';
 if(queue?.error||queue?.data&&!Array.isArray(queue.data.counts))return '<small>待ち人数を取得できませんでした</small>';
 if(!queue?.checkedAt||!queue.data)return '<small>待ち人数を確認中…</small>';
 const format=deckFormat(deck);
 const n=queue.data.counts.filter(x=>x.mode==='random'&&x.format===format).length;
 const other=format===ADVANCE?'original':ADVANCE;
 const alternate=!n&&queue.data.counts.filter(x=>x.mode==='random'&&x.format===other).length;
 const time=new Date(queue.checkedAt).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'});
 return `<strong class="online-wait-count${n?' has-players':''}">待ち ${n}人</strong><small>${formatLabel(format)} · ${time} 時点${alternate?' ／ '+formatLabel(other)+'は'+alternate+'人待ち':''}</small>`;
}
export function onlineScreenHTML(state,{avatar,nickname='',lookupCard=null,user,friendOpen=false,queue=null,arenaHTML='',separateRules=false,actionContext='',decks=[],selectedDeckId,code='',selected=null,page=0,art,actionsOpen=false,pending=null,nextActionPrompt=null,nextPromptHidden=false,nextPromptEnabled=true,centralCommentary=false,boardOverview=null,numberValue='',handCollapsed=false,tabletop=false,guide=false,guideHelp=false,valid=()=>true,history=[],evolutionCard=c=>!!c.evolution}={}){
 const context=`data-context="${esc(actionContext)}"`;
 const room=state.room,game=room?.game,busy=state.busy,disabled=busy||!state.connected;
 const notice=state.error?`<div class="notice" role="alert">${esc(state.error)} ${state.retry?.automatic===false?'<small>自動再接続を停止中</small> ':state.retry?.automatic?'<small>自動再接続中 · 約'+Math.ceil(state.retry.delay/1000)+'秒間隔</small> ':''}${button('online-refresh','再接続',busy)}</div>`:'';
 if(!user)return `<div class="page-head online-lobby-head"><div class="page-title"><h1>オンライン対戦</h1><p>友達と対戦・ランダム対戦</p></div></div><section class="panel online-lobby online-login"><h2>まずはGoogleでログイン</h2><p>それぞれ別のGoogleアカウントで参加します。</p>${button('nav','アカウントを開く',false,'data-view="account"',true)}</section>`;
 if(room&&room.phase==='waiting'&&room.seat===0)return `<div class="page-head"><div><div class="eyebrow">PRIVATE ROOM</div><h1>${smallAvatar(room.players?.[0]?.avatar||avatar)}友達を待っています</h1><p>相手がデッキを選んで参加すると対戦が始まります。</p></div></div>${notice}<section class="panel online-lobby">${room.format===ADVANCE?`<p class="small">${formatLabel(room.format)}</p>`:''}<button class="online-room-code" type="button" data-action="online-copy-code" ${context}><small>ルームコードをコピー</small><span>${esc(room.code.slice(0,8))} ${esc(room.code.slice(8))}</span></button><div class="invite-methods">${button('online-line','LINEで招待',busy,context,true)}${button('online-copy-link','招待リンクをコピー',busy,context)}${typeof globalThis.navigator?.share==='function'?button('online-share','招待リンクを共有',busy,context):''}</div>${button('online-qr','参加用QRコードを表示',busy,context)}<p>相手もGoogleでログインし、このコードまたは招待リンクから参加してください。</p><p class="small">待機ルームの有効期限は作成から6時間です。手札と山札の中身は相手に表示されません。</p>${button('online-cancel','ルームを閉じる',disabled,context)}${!state.error?button('online-refresh',busy?'確認中…':state.connected?'参加状況を更新':'再接続',busy):''}</section>`;
 if(game){
 const numeric=game.actualNumberInput2749===true;
 const seat=room.seat,own=game.players[seat],opp=game.players[1-seat],finished=['finished','expired'].includes(room.phase),mine=game.actor===seat&&!finished,all=game.actions||[],cards=[...(game.revealedHand||[]),...own.hand,...own.battle,...own.mana,...own.grave,...(own.abyss||[]),...(own.extra||[]),...(own.seals||[]),...opp.battle,...opp.mana,...opp.grave,...(opp.abyss||[]),...(opp.extra||[]),...(opp.seals||[])],card=numeric?null:cards.find(x=>x.uid===selected),matchingActions=card?all.filter(a=>actionMatchesCard(a,selected)||cards.some(x=>x.uid===a.uid&&x.sealOf===selected)):all,actions=matchingActions.filter(a=>a.id!==game.selectionProgress?.finishAction?.id&&!game.selectionProgress?.selected.some(x=>x.removeAction===a.id)),pages=numeric?1:Math.max(1,Math.ceil(actions.length/8)),current=Math.max(0,Math.min(page,pages-1));
 const payment=mine?game.manaPayment:null;
 const attack=finished?null:attackContext(game,seat);
 const status=finished?room.phase==='expired'?'ルームの有効期限が切れました':outcomeLabel(game)||(game.winner===seat?'あなたの勝利！':[0,1].includes(game.winner)?'相手の勝利':'中断・未決着'):onlineWaitStatus(state);
 const attackGuide=mine&&game.phase==='attack'&&!game.decision&&!game.waitingForChoice&&!hasDefenseChoice(all)?attackPhaseGuide(all):null;
 const charge=mine&&game.phase==='charge'?chargeGuide(all,own.grave,selected):null;
 const title=finished?'対戦終了':game.decision||(hasDefenseChoice(all)?'防御方法を選ぼう':({charge:charge?.title||'マナに置くカードを選ぼう',main:'召喚・呪文を使おう',attack:attackGuide?.title})[game.phase])||'操作を選ぶ';
 const primary=onlinePrimaryAction(room,selected,pending),review=onlinePendingMove(room,pending);
 // A preview must never be announced as an attack already in progress.
 const preview=review?.kind==='attack'?review:null;
 const origin=attack?.attacker??preview?.uid;
 const destination=attack?.target??(preview?.targetUids||[]).find(uid=>opp.battle.some(c=>c.uid===uid));
 const inspected=mine&&!game.publicInspection?game.inspectedCards||[]:[];
 const publicInspection=game.publicInspection&&game.inspectedCards?.length?`<details class="online-public-inspection"><summary>公開されたカード ${game.inspectedCards.length}枚を見る</summary><div>${game.inspectedCards.map(c=>`<button class="btn" data-action="card-detail" data-id="${esc(c.id)}">${art?art(c.id,{artId:c.artId}):''}<strong>${esc(c.name)}</strong></button>`).join('')}</div></details>`:'';
 const inspection=inspected.length?`<div class="stack hand-inspection" aria-label="確認したカード">${inspected.map(c=>`<div class="deck-detail-row">${art?art(c.id,{artId:c.artId}):''}<div class="grow"><strong>${esc(c.name)}</strong><small>${esc(c.label)}</small></div>${button('card-detail','詳細',false,`data-id="${esc(c.id)}" ${c.artId?`data-art-id="${esc(c.artId)}"`:''}`)}</div>`).join('')}</div>`:'';
 const attackTargets=mine&&!game.waitingForChoice&&!game.decision&&game.phase==='attack'&&own.battle.some(x=>x.uid===selected)?all.filter(a=>a.kind==='attack'&&a.uid===selected):[];
 const normalPhase=mine&&!game.waitingForChoice&&!game.decision&&!payment&&!review;
 const phaseAction=normalPhase?(game.phase==='attack'?all.find(a=>a.kind==='endTurn'):card&&actions.length===1&&['charge','play'].includes(actions[0].kind)?actions[0]:null):null;
 const phaseActionLabel=phaseAction?.kind==='charge'?(charge?.graveSelected?'墓地からマナへ置く':'このカードをマナに置く'):phaseAction?.kind==='endTurn'?'ターンを終了する':phaseAction?executionTypeLabel(phaseAction.playType)+(phaseAction.cost!==undefined?' · '+phaseAction.cost+'マナ':''):'';
 const phaseFooter=phaseAction?`<div class="battle-flow-footer">${card?confirmationSummaryHTML({name:card.hidden?'裏向きのカード':inspectionName(card),detail:phaseActionLabel}):''}<p>${phaseAction.kind==='endTurn'?attackGuide?.summary:phaseAction.kind==='charge'?(charge?.graveSelected?'手札を残して今ターンのマナチャージを行います。':'置いたカードは手札からなくなります。'):'使い方を選ぶと、必要な支払い・対象の選択へ進みます。'}</p>${button('online-move',esc(phaseActionLabel),disabled,`data-index="${phaseAction.id}" data-revision="${room.revision}" ${context}`,true)}${card?button('online-clear-selection','選び直す'):''}</div>`:'';
 const turnGuide=normalPhase?turnActionGuideHTML(game.phase==='attack'?attackGuide?.stage:game.phase,{charge,name:card&&!card.hidden&&(charge?.graveSelected||own.hand.some(x=>x.uid===selected))?inspectionName(card):'',hasCreatures:onlineHasCreatures(own)}):'';
 const primaryButton=(payment||review||phaseFooter)&&actionsOpen?'':button('online-primary',esc(primary.label),(disabled&&!finished)||primary.disabled,`data-revision="${room.revision}" ${context} aria-controls="online-controls"`,true);
 const connection=onlineTransportStatus(state);
 const logButton=button('online-log','ログ',false,`aria-label="対戦ログを開く" title="${esc(connection.label)}。${esc(connection.detail)}" aria-description="通信状況：${esc(connection.label)}"`);
 const commentaryVisible=centralCommentary&&!boardOverview?.active&&!actionsOpen&&!preview;
 const overviewControl=boardOverviewButtonHTML(boardOverview),nextOverlayVisible=nextPromptEnabled&&!!nextActionPrompt?.model&&!!nextActionPrompt.open&&!nextPromptHidden;
 const backLabel=game.decision||game.waitingForChoice||game.manaPayment||game.selectionProgress?'選択を保って盤面を見る':selected||pending?'選択を解除して戻る':'盤面に戻る';
 const headerPrimaryButton=boardOverview?.active?overviewControl:actionsOpen?button('online-actions-close','操作を閉じる',false,`aria-description="${backLabel}"`):nextActionCollapseHTML(nextActionPrompt,{prefix:'online',context:actionContext,revision:room.revision,disabled,hidden:!nextPromptEnabled||nextPromptHidden||!!selected||!!pending||!!payment})||button('online-primary',finished?esc(primary.label):'操作を開く',(disabled&&!finished)||primary.disabled,`data-header-primary="true" data-revision="${room.revision}" ${context} aria-controls="online-controls"`,true);
 const reviewHTML=review?`<section class="battle-flow online-move-review" aria-label="選択内容の確認"><div class="battle-flow-scroll">${['attack','endTurn'].includes(review.kind)?turnActionGuideHTML(review.kind==='endTurn'?'end':'attack',{attackCount:legalAttackerCount(all)}):''}<strong>${review.kind==='endTurn'?'まだ攻撃できるクリーチャーがいます':review.kind==='attack'?'攻撃内容を確認':esc(game.decision||'選択内容を確認')}</strong><p>${esc(review.kind==='endTurn'?'攻撃せずにターンを終了しますか？':review.label)}</p>${review.kind!=='attack'&&review.kind!=='endTurn'&&game.selectionProgress?.max?`<p>選択 ${game.selectionProgress.count+1} / 必要 ${game.selectionProgress.max}枚</p>`:''}<p>まだ実行していません。内容を確認して確定してください。</p></div><div class="battle-flow-footer">${confirmationSummaryHTML({name:review.kind==='attack'?cards.find(c=>c.uid===review.uid)?.name||'選んだクリーチャー':review.kind==='endTurn'?'ターンを終了':review.label,detail:review.kind==='attack'?review.label:''})}${button('online-confirm-move',review.kind==='endTurn'?'ターンを終了する':review.kind==='attack'?'この相手に攻撃する':'この内容で確定',disabled,`data-revision="${room.revision}" data-index="${review.id}" ${context}`,true)}${button('online-cancel-move','選び直す')}</div></section>`:'';
 const attackCondition=c=>{
  const reason=c.status?.rows?.find(([key])=>key==='攻撃')?.[1];
  return c.tapped?'タップ中':reason?.includes('召喚酔い')?'召喚酔い':reason;
 };
 const board=(p,who)=>{
  const mine=who===seat;
  const shields=`<div class="play-shields ${attack?.shields&&attack.defender===who?'is-under-attack':''}"><span class="zone-caption">◇ ${tabletop&&!guide?'シールド ':''}<b>${p.shieldCount}</b></span><div class="shield-tiles" data-tabletop-scroll="shields:${who}" tabindex="0" aria-label="${mine?'自分':'相手'}のシールド一覧・${guide||!tabletop?'上下':'左右'}にスクロール" data-fit-grid="shields" data-fit-count="${p.shieldCount}" data-fit-layout="rail" style="--fit-cols:${Math.max(1,Math.min(5,p.shieldCount))};--fit-rows:${Math.max(1,Math.ceil(p.shieldCount/5))}">${Array.from({length:p.shieldCount},(_,i)=>`<span class="shield-tile${attack?.shields&&attack.defender===who&&(attack.shieldIndex===i||attack.shieldIndex==null)?' is-attack-target':''}" aria-label="${mine?'自分':'相手'}のシールド${i+1}${p.shieldGroups?.[i]?.cardCount>1?'・'+p.shieldGroups[i].cardCount+'枚の束':''}"><span class="shield-tile-number">${i+1}</span>${p.shieldGroups?.[i]?.cardCount>1?`<small class="shield-card-count">${p.shieldGroups[i].cardCount}枚</small>`:''}</span>`).join('')||'<span class="no-shields">シールドなし</span>'}</div>${p.faceUpShields?.length?button('online-zone','表向き',false,`data-player="${who}" data-zone="faceUpShields"`):''}</div>`;
  const attachmentHolder=ref=>ref&&p.battle.find(x=>x.uid===ref.uid&&!x.hidden);
  const field=`<div class="play-creatures online-field" data-tabletop-scroll="battle:${who}" tabindex="0" data-fit-grid="creatures" data-fit-count="${p.battle.length}" style="--fit-cols:${Math.max(1,Math.min(5,p.battle.length))};--fit-rows:${Math.max(1,Math.ceil(p.battle.length/5))}" aria-label="${mine?'自分':'相手'}のバトルゾーン">${p.battle.map((c,i)=>`<article class="play-creature ${origin===c.uid?'is-attack-origin':''} ${destination===c.uid?'is-attack-destination':''} ${attack?.attacker===c.uid?'is-attacking':''} ${attack?.target===c.uid?'is-attack-target':''} ${c.sealed?'is-sealed':''} ${c.tapped?'is-tapped':mine&&game.phase==='attack'&&!game.waitingForChoice&&!c.hidden&&!c.sealed&&!all.some(a=>a.kind==='attack'&&a.uid===c.uid)&&attackCondition(c)==='召喚酔い'?'is-resting':''} ${selected===c.uid?'is-selected':''} ${onlineBoardAttack(room,selected,c.uid)?'is-target':''} ${all.some(a=>a.uid===c.uid)?'is-ready':''}"><button class="creature-tap" data-action="online-card" data-uid="${esc(c.uid)}" aria-label="${esc(c.hidden?'裏向きのカード':c.name)}を選ぶ${origin===c.uid?preview?'・攻撃元':'・攻撃中':destination===c.uid?'・攻撃対象':''}${!c.hidden&&!c.sealed&&c.type==='creature'&&sourceCardLabel(c,evolutionCard(c))?'・'+sourceCardLabel(c,evolutionCard(c)):''}" aria-pressed="${selected===c.uid}">${c.happinessSwitched?'<span class="online-happiness-art happiness-flipped">':''}${!c.hidden&&art?art(c.id,{artId:c.artId,dimensionGeld:!!c.dimensionGeld,...(c.dragheartField?{dragheartField:true}:{}),awakened:!!c.awakened}):''}${c.happinessSwitched?'</span>':''}${mine&&!game.waitingForChoice&&game.phase==='attack'&&!all.some(a=>a.kind==='attack'&&a.uid===c.uid)&&c.type==='creature'&&!c.hidden?availabilityBadge(attackCondition(c)):''}${operationBadge({selected:selected===c.uid,available:mine&&!disabled&&!game.decision&&!game.waitingForChoice&&all.some(a=>a.kind==='attack'&&a.uid===c.uid),kind:'attack'})}${c.type==='creature'?sourceCardBadge(c,evolutionCard(c)):''}<span class="compact-creature-index">${i+1}</span><span class="compact-creature-name">${esc(c.hidden?'裏向き':c.name)}</span><span class="compact-creature-state">${origin===c.uid?preview?'攻撃元':'攻撃中':destination===c.uid?'攻撃先':c.nameIgnored?'名前指定で無視中':c.sealed?'封印中':c.tapped?'タップ中':all.some(a=>a.uid===c.uid&&a.kind==='attack')?'':c.status?.rows?.find(([label])=>label==='攻撃')?.[1]?.includes('召喚酔い')?'召喚酔い':c.status?.rows?.find(([label])=>label==='攻撃')?.[1]?.includes('攻撃できない')?'攻撃不可':''}</span><span class="creature-current-power">${c.nameIgnored?'名前指定で無視中':c.sealed?'封印 '+c.sealCount+'枚':c.hidden?'?':c.type==='gear'?'クロスギア':c.type==='aura'?(attachmentHolder(c.auraTo)?'装着：'+esc(attachmentHolder(c.auraTo).name):'オーラ'):c.type==='weapon'?(attachmentHolder(c.weaponTo)?'装備：'+esc(attachmentHolder(c.weaponTo).name):'ウエポン'):c.type==='seed'?'タマシード':c.type==='artifact'?'アーティファクト':c.type==='field'&&c.happinessSwitched?'幸せスイッチ使用済み':c.type==='field'?'下 '+sourceCardCount(c)+'枚'+(c.worldUsed?' · 使用済':''):esc(c.power||0)}</span></button></article>`).join('')||'<div class="play-empty">クリーチャーはまだいません</div>'}</div>`;
  if(tabletop){
   const mana=`<section class="play-mana" aria-label="${mine?'自分':'相手'}のマナゾーン"><button class="board-mana-summary" data-action="online-zone" data-player="${who}" data-zone="mana">${mine?'自分':'相手'}のマナ ${p.mana.length}枚${Number.isFinite(p.manaSummary?.available)?` · 使用可能 ${p.manaSummary.available}マナ`:''}${guide?'<span class="guide-view-link">カードを見る ›</span>':''}</button><div class="board-mana-cards" data-tabletop-scroll="mana:${who}" tabindex="0" aria-label="${mine?'自分':'相手'}のマナ一覧・左右にスクロール">${p.mana.map(c=>`<button class="board-mana-card ${c.tapped?'is-spent':''}" data-visual-key="mana:${who}:${esc(c.uid)}" data-action="online-zone" data-player="${who}" data-zone="mana" aria-label="${esc(c.hidden||c.faceDown?'裏向きのマナ':c.name)}・${c.tapped?'使用済':'未使用'}"><span class="board-mana-art">${manaArtHTML(c,art)}</span><span class="board-mana-state">${c.tapped?'使用済':'未使用'}</span></button>`).join('')||'<span class="board-mana-empty">マナはまだありません</span>'}</div></section>`;
   const last=p.grave.at(-1),utilities=(guide?guideUtilityHTML:tabletopUtilityHTML)({own:mine,deckCount:p.deckCount,graveCount:p.grave.length,graveArt:last&&!last.hidden&&art?art(last.id,{artId:last.artId}):'',graveAction:`data-action="online-zone" data-player="${who}" data-zone="grave"`});
   const heading=`<div class="play-player tabletop-player">${guide?'':`<strong>${esc(p.name)}</strong>`}<span>手札 ${p.handCount}${mine?'':'・非公開'}</span>${p.extra?.length?button('online-zone','超次元 '+p.extra.length,false,`data-player="${who}" data-zone="extra"`):''}${p.grCount!==undefined?`<span>超GR ${p.grCount}枚</span>`:''}${p.seals?.length?button('online-zone','封印 '+p.seals.length,false,`data-player="${who}" data-zone="seals"`):''}${p.abyss?.length?button('online-zone','深淵 '+p.abyss.length,false,`data-player="${who}" data-zone="abyss"`):''}${!mine&&game.revealedHand?button('online-zone','公開手札 '+game.revealedHand.length,false,`data-player="${who}" data-zone="revealedHand"`):''}</div>`;
   return (guide?guideFieldHTML:tabletopFieldHTML)({showHelp:guideHelp,own:mine,mana,shields,creatures:field,utilities,heading,count:p.battle.length});
  }
  return `<section class="online-player ${mine?'own-field':'opponent-field'}"><aside class="expanded-side" aria-label="${mine?'自分':'相手'}の枚数と操作"><div class="play-player ${attack?.target==='player'&&!attack.shields&&attack.defender===who?'is-attack-target':''}"><span class="player-avatar ${mine?'mine':''}">${mine?'YOU':'VS'}</span><strong>${esc(p.name)}</strong><small>${who===game.first?'先攻':'後攻'}</small>${p.grCount!==undefined||p.extra?.length||p.seals?.length||p.abyss?.length?`<div class="play-special-zones">${p.grCount!==undefined?`<span>超GR ${p.grCount}枚</span>`:''}${p.extra?.length?button('online-zone','超次元 '+p.extra.length,false,`data-player="${who}" data-zone="extra"`):''}${p.seals?.length?button('online-zone','封印 '+p.seals.length,false,`data-player="${who}" data-zone="seals"`):''}${p.abyss?.length?button('online-zone','深淵 '+p.abyss.length,false,`data-player="${who}" data-zone="abyss"`):''}</div>`:''}<button class="field-overview-button" data-action="online-field" data-player="${who}" aria-label="${mine?'自分':'相手'}の場を拡大して見る">場 ${p.battle.length} ↗</button></div><div class="play-resources"><div class="expanded-counts" aria-label="${mine?'自分':'相手'}の山札と手札"><span>山札 <b>${p.deckCount}</b>${p.sidewaysPositions?.length?`<small class="sideways-position" title="横向きのカード：上から${p.sidewaysPositions.join("・")}枚目">横${p.sidewaysPositions[0]}枚目${p.sidewaysPositions.length>1?"ほか":""}</small>`:""}</span>${!mine&&game.revealedHand?button('online-zone','公開手札 '+game.revealedHand.length+' ›',false,`data-player="${who}" data-zone="revealedHand"`):`<span aria-label="${mine?'手札':'相手の手札・非公開'} ${p.handCount}枚">手札 <b>${p.handCount}</b></span>`}</div><div class="expanded-zone-actions"><button class="expanded-zone-button online-mana-summary" data-action="online-zone" data-player="${who}" data-zone="mana" aria-label="${mine?'自分':'相手'}のマナ ${p.mana.length}枚をイラスト付きで見る${Number.isFinite(p.manaSummary?.available)?`、使用可能 ${p.manaSummary.available}マナ`:''}">${p.mana.length?`<span class="online-mana-preview" aria-hidden="true">${p.mana.slice(-3).map(c=>manaArtHTML(c,art)).join('')}</span>`:''}<span>マナ</span><b>${Number.isFinite(p.manaSummary?.available)?p.manaSummary.available:p.mana.length} / ${p.mana.length}</b><small>見る ›</small></button><button class="expanded-zone-button" data-action="online-zone" data-player="${who}" data-zone="grave" aria-label="${mine?'自分':'相手'}の墓地 ${p.grave.length}枚を見る"><span>墓地</span><b>${p.grave.length}枚</b><small>見る ›</small></button></div></div>${shields}</aside>${field}</section>`;
 };
 const hand=own.hand.map((c,index)=>{
  const available=all.some(a=>a.uid===c.uid),chosen=selected===c.uid;
  const quick=mine&&!disabled&&!chosen&&!pending&&!game.waitingForChoice&&!game.decision&&!game.manaPayment&&!game.selectionProgress&&!game.numberChoice&&available
   ?quickHandMove(game.phase,all,c.uid,lookupCard?.(c.id)):null;
  return handTile({classes:`hand-shelf-card ${available?'can-use':''} ${chosen?'is-selected':''}`,name:c.name,uid:c.uid,quick,prompt:nextActionPrompt,online:{revision:room.revision,context:actionContext},
   inspect:`data-action="online-card" data-uid="${esc(c.uid)}" aria-pressed="${chosen}" aria-label="${esc(c.name)}を拡大"`,
   body:`<span class="hand-shelf-art">${art?art(c.id,{artId:c.artId,handPriority:index<5}):''}</span><span class="hand-shelf-cost">${esc(c.cost)}</span>${!available&&c.unavailableReason?availabilityBadge(c.unavailableReason):''}<strong>${esc(c.name)}</strong>`,
   badge:operationBadge({selected:chosen,available:mine&&!disabled&&available,kind:game.phase==='charge'?'charge':'use'})});
 }).join('');
 return `<div data-verdict="${!finished?'':game.winner===seat?'win':[0,1].includes(game.winner)?'loss':'draw'}" class="online-match ${handCollapsed?'is-hand-collapsed':''}"><header class="online-match-head">${arenaStamp(room)}<div class="manual-heading"><span class="live-duel-dot"></span><strong>${room.arena?.mode==='random'?'ランダム対戦':'オンライン対戦'}</strong><span class="manual-turn">TURN ${displayTurn(game)}</span></div><div>${battleViewToggleHTML(tabletop,{guide})}${button('online-refresh','再接続',busy)}${button('online-menu','メニュー',false,'aria-label="対戦メニュー"')}</div></header>${tabletopStatusHTML({compact:true,title:`${status} · TURN ${displayTurn(game)}`,message:commentaryVisible?'実況縮小':onlineCommentaryMessage(state,payment?title:review?review.label:title),detailAction:'battle-commentary-toggle',detailLabel:commentaryVisible?'実況縮小':'実況を中央に表示',detailPressed:!!commentaryVisible,detailCompactLabel:commentaryVisible?'実況縮小':'',tools:`${battleViewToggleHTML(tabletop,{guide})}${logButton}${button('online-menu','メニュー',false,'aria-label="対戦メニュー"')}${headerPrimaryButton}`})}${notice}${attackTargets.length?`<div class="online-attack-targets" role="group" aria-label="攻撃先を選ぶ"><strong>攻撃先を選ぶ</strong>${attackTargets.map(a=>button('online-move',esc(a.label),disabled,`data-index="${a.id}" data-revision="${room.revision}" ${context}`)).join('')}</div>`:''}<div class="manual-turnbar online-turnbar ${mine?'':'is-opponent'}"><strong class="online-connection" role="status">${esc(status)}</strong><ol class="manual-phase">${Object.entries(phase).map(([key,label],i)=>`<li class="${game.phase===key?'is-current':''}" ${game.phase===key?'aria-current="step"':''}><b>${i+1}</b>${label}</li>`).join('')}</ol></div>${!finished&&room.drawOffer?`<section class="notice online-draw-offer" role="status"><strong>${room.drawOffer.seat===seat?'引き分けを提案中です':'相手から引き分けの提案が届いています'}</strong><p>承認するまで対戦は続けられます。</p><div class="row wrap gap8">${room.drawOffer.seat===seat?button('online-draw-withdraw','提案を取り消す',disabled,`data-offer="${esc(room.drawOffer.id)}" ${context}`):button('online-draw-accept','引き分けを承認',disabled,`data-offer="${esc(room.drawOffer.id)}" ${context}`)+button('online-draw-decline','対戦を続ける',disabled,`data-offer="${esc(room.drawOffer.id)}" ${context}`)}</div></section>`:''}${game.decision?.includes('音読の結果（簡易判定）')?'<p class="small" role="status">音読は自己申告、CPU・自動対戦は成功扱いの簡易ルールです。</p>':''}${publicInspection}${attack?`<div class="online-attack-status" role="status" aria-label="進行中の攻撃"><strong>攻撃中</strong><span>${esc(attack.text)}</span></div>`:''}<div class="online-stage"><div class="online-board play-board${tabletop?' tabletop-board':''}${guide?' guide-board':''}" data-tabletop-scroll="board" role="region" aria-label="対戦の盤面全体">${board(opp,1-seat)}<div class="board-divider"><span>DUEL MASTERS</span><b>VS</b><span>DECK LAB</span></div>${board(own,seat)}</div>${nextActionPromptHTML(nextActionPrompt,{prefix:'online',context:actionContext,revision:room.revision,disabled,hidden:!nextPromptEnabled||nextPromptHidden||boardOverview?.active,overviewControl})}${centralCommentaryHTML({enabled:centralCommentary,kind:onlineCommentaryMessage(state)?'result':finished?'finished':mine?'waiting':'opponent',hidden:!commentaryVisible,overviewControl:nextOverlayVisible?'':overviewControl,title:`${status} · TURN ${displayTurn(game)}`,message:onlineCommentaryMessage(state,title)})}<section class="online-hand hand-shelf" aria-label="自分の手札"><div class="hand-shelf-head"><strong>手札 <b>${own.handCount}</b></strong><small>${handCollapsed?'盤面を広く表示中':'左右にスワイプ・タップで拡大'}</small>${button('online-hand-toggle',handCollapsed?'手札を開く':'手札をたたむ',false,`aria-expanded="${!handCollapsed}" aria-controls="online-hand-cards"`)}${own.deckTop?button('card-detail',guide?'山札の上':'山札の上：'+esc(own.deckTop.name),false,`data-id="${esc(own.deckTop.id)}" aria-label="山札の上：${esc(own.deckTop.name)}"`):''}</div><div id="online-hand-cards" class="online-hand-track hand-shelf-cards" data-tabletop-scroll="hand" ${handCollapsed?'hidden':''}>${hand||'<p class="hand-shelf-empty">手札がありません</p>'}</div></section><div class="online-dock"><div>${review?button('online-cancel-move','選び直す'):selected?button('online-clear-selection','選択を解除'):''}${primaryButton}</div></div>${actionsOpen?`<section class="online-controls" id="online-controls" role="region" aria-label="対戦の操作"><div class="online-controls-head"><h2>${battleStateBadgeHTML(finished?'finished':!mine?'opponent':nextActionPrompt?.model?.effect?'effect':'waiting')} ${esc(payment?title:card?card.hidden?'裏向きのカード':inspectionName(card):title)}</h2>${button('online-actions-close',backLabel,false,`aria-label="${backLabel}"`)}</div><div class="online-action-drawer">${payment?onlineManaPaymentHTML(payment,all,room.revision,disabled,context,art,cards,selectionProgressHTML(game.selectionProgress,{action:'online-move',context:actionContext,revision:room.revision})):`${phaseFooter?'<section class="battle-flow online-phase-flow"><div class="battle-flow-scroll">':''}${turnGuide}${card?`<div class="online-card-detail" role="group" aria-describedby="online-card-reason">${!card.hidden&&art?art(inspectionId(card),{artId:card.privateFace?.artId||card.artId,dimensionGeld:!!card.dimensionGeld}):''}<div><strong>${esc(card.hidden?'裏向きのカード':inspectionName(card))}</strong><p>コスト ${esc(card.cost??'?')}${card.tapped?' · タップ中':''}${!card.hidden&&!card.sealed&&sourceCardLabel(card,evolutionCard(card))?' · '+sourceCardLabel(card,evolutionCard(card)):''}</p>${!card.hidden?button('card-detail',card.privateFace?'元のカードを見る':'能力を見る',false,`data-id="${esc(inspectionId(card))}"`):''}</div></div>`:''}${card?`<div id="online-card-reason">${availabilityHTML(onlineCardReason(game,seat,card),{available:mine&&actions.length>0})}</div>${cardStatusHTML(card)}`:''}${mine?selectionProgressHTML(game.selectionProgress,{action:'online-move',context:actionContext,revision:room.revision}):''}${inspection}${numberChoiceHTML(game,room.revision,disabled||!mine,numberValue,context)}${reviewHTML}${!review?`<div class="online-actions${numeric?' external-number-choices':''}">${(numeric?actions:actions.slice(current*8,current*8+8)).filter(a=>a.id!==phaseAction?.id).map(a=>button('online-move',esc(a.kind==='toAttack'?nextBattlePhaseLabel(onlineHasCreatures(own)):a.label),disabled||!mine,`data-index="${a.id}" data-revision="${room.revision}" ${context}`,true)).join('')}</div>`:''}${!review&&!actions.length&&!finished?`<p class="small">${mine?card?'このカードで選べる操作はありません。':'選べる操作はありません。':esc(status)}</p>`:''}${pages>1?`<div class="online-paging">${button('online-page','前へ',current===0,`data-page="${current-1}"`)}<span>${current+1} / ${pages}</span>${button('online-page','次へ',current===pages-1,`data-page="${current+1}"`)}</div>`:''}${mine?selectionFinishHTML(game.selectionProgress,{action:'online-move',context:actionContext,revision:room.revision,disabled}):''}${card?button('online-all-actions',game.decision?'効果の選択に戻る':'全操作を表示'):''}${finished?`<p>${esc(status)}</p>${room.phase==='finished'?finishHTML(game,{art,avatars:roomAvatars(room,avatar),online:true,seat,review:room.review,lookup:lookupCard})+(room.canGreet?'<div class="duel-thanks"><span role="status"></span><button class="btn" type="button" data-thank>対戦ありがとう！</button></div>':''):''}${game.phase==='rematch'&&!room.privateRematch&&!room.arena?'<p>再試合は同じデッキで新しいルームを作成してください。</p>':''}${room.phase==='finished'?(room.arena?arenaResult(room):room.privateRematch?'<p>再招待は不要です。相手が承諾すると対戦用の公開名で再戦します。</p>'+button('online-rematch','同じデッキで再戦',disabled,context,true)+(room.canRequestFriend?button('arena-private-friend','フレンド申請',disabled,'data-arg="'+esc(room.code)+'"'):'')+(room.canChangeDeck?button('arena-change','デッキを変更して再戦',disabled,'data-arg="'+esc(room.code)+'"'):''):button('online-rematch','再戦ルームを作ってリンクをコピー',disabled,context,true))+'<details class="finish-review" data-fold="online-review"><summary>記録・共有</summary>'+reviewSummary(history.find(h=>h.code===room.code)?.board)+button('online-log','対戦ログで振り返る')+(room.phase==='finished'?button('share-result','結果を共有'):'')+'</details>':''}${button('online-back',room.phase==='finished'?'対戦を終了する':'ルーム画面へ')}${button('nav','ホームに戻る',false,'data-view="home"')}`:''}${phaseFooter?`</div>${phaseFooter}</section>`:''}`}</div></section>`:''}</div></div>`;
 }

 const choices=decks.map(d=>`<option value="${esc(d.id)}" ${d.id===selectedDeckId?'selected':''} ${!valid(d)?'disabled':''}>${esc(d.name)}${d.format===ADVANCE?' · '+formatLabel(d.format):''}${!valid(d)?'（対戦未対応）':''}</option>`).join(''),hasDeck=decks.some(valid);
 const differences=separateRules?'<p class="small mt8">オンライン対戦では《「俺」の頂 ライオネル GS》のマナ数、ナイトラッシュの支払い、《邪龍 ジャデンカ》の手札交換がCPU対戦と異なります。<a href="/updates/#issues" target="_blank" rel="noopener">違いを確認 ↗</a></p>':'';
 const head=`<div class="page-head online-lobby-head"><div class="page-title"><h1>オンライン対戦</h1></div><span class="badge green online-account">Googleでログイン中</span></div>${notice}`;
 const activeDeck=decks.find(d=>d.id===selectedDeckId)||decks.find(valid);
 const deckPicker=`<section class="panel online-lobby online-deck-setup" aria-labelledby="online-deck-title"${activeDeck?` data-deck-mat-id="${esc(activeDeck.id)}"`:''}>
  <h2 class="online-step-heading" id="online-deck-title">${smallAvatar(avatar)}<label for="online-deck">使うデッキ</label><small data-online-name>${esc(nickname)}</small></h2>${differences}
  <select class="field" id="online-deck" aria-label="オンライン対戦に使うデッキ">${choices||'<option>デッキがありません</option>'}</select>
  ${!hasDeck?`<p class="online-deck-warning" role="status">40枚すべての効果に対応したデッキが必要です。</p>${button('nav','マイデッキへ',false,'data-view="decks"')}`:''}
  <div id="online-shortcut" aria-live="polite">${!code&&!busy&&!state.error?lobbyShortcut(queue,hasDeck?activeDeck:null,decks,valid,Date.now(),actionContext):''}</div>
 </section>`;
 if(arenaHTML)return head+arenaHTML;
 const invite=`<div class="online-invite">${button('online-create',busy?'確認中…':'友達を招待する',busy||!hasDeck,context,!code)}</div>`;
 const join=`<div class="online-join"><label for="online-code">${code?'招待されたルームに参加':'コードで参加する'}</label>
  <input class="field" id="online-code" value="${esc(code)}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="300" enterkeyhint="go" placeholder="ルームコードまたは招待リンク" aria-label="ルームコード">
  ${button('online-join',busy?'確認中…':'このデッキで参加',busy||!hasDeck,context,!!code)}</div>`;
 const symbol=(path)=>`<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
 return head+deckPicker+`<div class="online-choices" role="group" aria-label="対戦方法">
  <details class="panel online-friend" id="online-friend"${code||friendOpen?' open':''}>
   <summary class="online-choice">${symbol('M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 21v-2a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v2M16 4a4 4 0 0 1 0 7m1 3a6 6 0 0 1 5 5v2')}
    <span>友達と対戦<small id="friend-note">${code?'招待リンクを確認しました。デッキを選んで参加できます。':friendNote(queue)}</small></span></summary>
   <div class="online-friend-actions">${code?join+'<details><summary>ほかの招待方法</summary>'+invite+button('arena-open','フレンドと招待を見る',busy)+'</details>':invite+join+button('arena-open','フレンドと招待を見る',busy)}</div>
  </details>
  <button type="button" class="panel online-choice" data-action="online-random" ${busy||!hasDeck?'disabled':''} ${context}>
   ${symbol('M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3')}
   <span>ランダム対戦<span id="online-queue" aria-live="polite" aria-atomic="true">${queueStatus(state.error?{error:true}:queue,hasDeck?activeDeck:null)}</span></span>
  </button>
 </div>
 <details class="online-help"><summary>対戦の記録</summary>
  <div class="online-lobby-tools">${button('nav','戦績・分析へ',busy,'data-view="records"')}</div>
 </details>`;

}

// Only a currently supplied server move can be selected by tapping an attack target.
export function onlineBoardAttack(room,attacker,target){const g=room?.game;if(room?.phase!=='playing'||g?.actor!==room.seat||g.waitingForChoice||g.decision||g.phase!=='attack'||!g.players[room.seat].battle.some(x=>x.uid===attacker)||!g.players[1-room.seat].battle.some(x=>x.uid===target))return null;const moves=g.actions.filter(a=>a.kind==='attack'&&a.uid===attacker&&a.targetUids?.includes(target));return moves.length===1?moves[0]:null;}

// Extract the code locally. Never send a pasted URL to the duel service.
export function inviteRoom(value,origin,pathname){
 let code=String(value||'').trim();
 if(/^https?:/i.test(code)){
  try{
   const url=new URL(code);
   if(url.origin!==origin||url.pathname!==pathname||url.username||url.password||
      url.searchParams.getAll('room').length!==1)return '';
   code=url.searchParams.get('room');
  }catch{return ''}
 }
 const normalized=code.toUpperCase().replace(/[\s-]/g,'');
 return /^[A-F0-9]{16}$/.test(normalized)?normalized:'';
}
