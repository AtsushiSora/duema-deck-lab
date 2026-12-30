import {finishHTML} from './duel-presentation.js?v=0.722.143';
import {battleStateBadgeHTML,confirmationSummaryHTML} from './battle-choice-summary.js?v=0.722.88';
import {boardOverviewButtonHTML} from './battle-board-overview.js';
import {centralCommentaryHTML} from './battle-commentary.js';
import {quickHandMove,handTile,nextActionPromptHTML,nextActionCollapseHTML} from './battle-next-action.js';
import {guideFieldHTML,guideUtilityHTML} from './battle-layout-modes.js';
import {selectionProgressModel,selectionProgressHTML,selectionFinishHTML,selectionProgressScope} from './selection-progress.js';
import {operationBadge,availabilityBadge,battleActionLabels,manaConfirmationLabel,targetChoiceNeedsReview,executionTypeLabel,turnActionGuideHTML,chargeGuide,legalAttackerCount,attackPhaseGuide} from './battle-interaction-ui.js';
import {creatureStatusModel} from './battle-insights.js';
import {actionExplanationHTML} from './action-explanation.js';
import {gameOutcome,outcomeLabel} from './game-outcome.js';
import {battleViewToggleHTML,tabletopStatusHTML,tabletopUtilityHTML,tabletopFieldHTML} from './tabletop-view.js';
import {choiceEffectSummary} from './choice-summary.js?v=0.722.41';
import {publicLogCards,linkedLogText} from './log-card-links.js?v=0.722.42';
import {battleZoomControlsHTML} from './battle-zoom.js?v=0.722.3';
import {displayTurn} from './turn-count.js';
import {challengeKind} from './character-roster.js?v=0.722.132';
import {paymentReviewHTML,paymentReviewModel} from './battle-insights.js?v=0.722.42';
import {sourceCardBadge,sourceCardLabel} from './card-info.js?v=0.722.3';
import {shieldCards} from './shield-state.js';
import {aiPlaybackHTML,aiPlaybackControlsHTML,aiSpeedLabel,AI_SPEEDS,aiPublicSnapshot,aiResultCues} from './ai-playback.js?v=0.722.143';
import {handCardModel,mugenUseLabel,preferredHandFace,handShelfHTML,handInspectorHTML,handEvolutionButtonHTML} from './hand-ui.js?v=0.722.139';
import {gameFinished,getLegalActions,mugenTapCount,visibleOpponentHand,graveSummonSources,manaSelectionStatus,manaColors,card,power,effectiveCard,isEvolution,canUntap,abilitiesIgnored,genmuActive,momoActive,selfTriggersStopped,manaValue,manaValueAt,exLifeShieldInfo,exLifeShields,shieldGuardSources,shieldSaverSources,playFaces,attackLocked,evolutionBases,canCastSpell,canEnterCreature,summonCost,paymentPool,manaPayment,isCreature} from './engine.js';
import {attackRoute,previewAttackAction} from './battle-visuals.js?v=0.722.42';
import {pageWindow} from './board-fit.js';
import {battlePrimaryAction,nextBattlePhaseLabel} from './battle-controls.js';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=x=>x===Infinity||x==='∞'?'∞':Number(x).toLocaleString('ja-JP');
const quietKinds=new Set(['skipDDD','skipDDDSummon','cancelEvolution','cancelDeploy','cancelMugen','cancelLeaveMana','skipDeploy','skipDragonTap','skipTrigger','skipFight','skipRamp','skipEffect','finishShieldGuards','allowLeave','noBlock','stopJudge','skipGaiaDeclare','skipGaiaSummon']);
const titles={battleChoiceKind1369:'選ぶカードの種類を決めよう',battleChoiceCount1369:'選ぶ枚数を決めよう',battleChoiceZone1369:'先に選ぶゾーンを決めよう',manaPayment:'支払うマナを選ぼう',triggerEvolution:'S・トリガーで召喚する進化元を選ぼう',mirageDeclare:'真気楼を使うか宣言しよう',endAbilityOrder:'終了時の能力の順序を選ぼう',gaiaDeclare:'ガイアッシュを使うか宣言しよう',gaiaSummon:'ガイアッシュを召喚するか選ぼう',graveBottomStay1202:'山札の下に置く墓地のカードを順番に選ぼう',everShields:'手札に加えるシールドを2つ選ぼう',leaveReplace:'残す方法を選ぼう',leaveMana:'墓地に置くマナを3枚選ぼう',deploy:'手札・マナから出すカードを選ぼう',deployEvolution:'進化元を選ぼう',mugen:'タップする4体を選ぼう',infinityCount:'ブレイクする数を選ぼう',infinityShields:'ブレイクするシールドを選ぼう',dddDeclare:'D・D・Dを使うか選ぼう',dddSummon:'実行する方法を選ぼう',block:'ブロックするか選ぼう',trigger:'S・トリガーを使うか選ぼう',breakChoice:'ブレイクするシールドを選ぼう',judgeCost:'参照するコストを選ぼう',judgeContinue:'ジャッジを続けるか選ぼう',judgeBreak:'効果で割るシールドを選ぼう',shieldGuard:'シールドを守るか選ぼう',triggerOrder:'先に使うS・トリガー・G・ストライクを選ぼう',entryOrder:'先に解決する能力を選ぼう',effectOrder:'先に解決する能力を選ぼう',dragonTap:'タップする相手を選ぼう',revealEvolution:'公開したカードの出し方を選ぼう',evolution:'進化するか選ぼう',optionalRamp:'マナを増やすか選ぼう',manaTop:'山札に戻すカードを選ぼう',fight:'バトルする相手を選ぼう',battleWinOrder:'先に解決する勝利時能力を選ぼう',draw:'引く枚数を選ぼう',effect:'効果の対象を選ぼう',search:'手札に加えるカードを選ぼう',untap:'アンタップするか選ぼう'};

export const newManualUI=(speed='normal')=>({spectator:false,spectatorHand:0,zoom:null,zoomOpen:false,zoomScroll:{},hand:null,attacker:null,attackChoice:null,choiceReview:null,confirm:null,handOpen:false,logOpen:false,logFilter:'all',logLimit:20,panelMinimized:false,mobilePanel:'closed',handPage:0,handFace:0,choicePage:0,choiceOrigin:'all',choiceContext:'',aiSpeed:AI_SPEEDS[speed]?speed:'normal',fast:false,filter:'',context:''});
// Keep activation controls tied to the same legal actions used by the engine.
export function hyperModeModel(s,player,uid){
 const x=s.players[player]?.battle.find(x=>x.uid===uid),c=x&&card(x);if(!c?.hyperTap)return null;
 const need=Number(c.hyperTap),action=getLegalActions(s).find(a=>a.player===player&&a.kind==='hyper'&&a.uid===uid)||null;
 const ready=s.players[player].battle.filter(y=>y.uid!==uid&&!y.tapped&&!y.sealed&&effectiveCard(y,s).type==='creature').length;
 const reason=x.g2694NameIgnored?'名前指定で無視中':x.sealed?'封印中は使えません。':x.hyperActive?'ハイパーモード解放中です。次の自分のターンのはじめに元に戻ります。':abilitiesIgnored(s,x)?'能力が無視されているため使えません。':gameFinished(s)?'対戦は終了しています。':s.active!==player?'自分のターンに使えます。':s.decision?'今の効果を解決してから使えます。':s.phase!=='main'?'召喚・呪文のステップで使えます。':ready<need?'自分の他のアンタップしているクリーチャーが'+need+'体必要です（現在'+ready+'体）。':action?'自分の他のクリーチャーを'+need+'体タップして、ハイパーモードを解放します。':'現在は使えません。';
 return {action,need,active:!!x.hyperActive,reason};
}
export function manualModel(s,ui={}){
 const actions=getLegalActions(s),human=(!ui.spectator||s.decision?.externalFact2742===true)&&actions[0]?.player===0,hand=ui.spectator?null:s.players[0].hand.find(x=>x.uid===ui.hand)||null;
 const attackGuide=human&&!s.decision&&s.phase==='attack'?attackPhaseGuide(actions):null;
 const attacker=human&&!s.decision&&actions.some(a=>a.kind==='attack'&&a.uid===ui.attacker)?ui.attacker:null;
 const rinne=human&&!s.decision&&s.phase==='main'?actions.filter(a=>a.kind==='play'&&a.origin==='battle'&&a.alternative==='rinne'):[];
 const source=s.decision?.source||s.resolvingSpell?.source||s.judge?.source;
 const selected=s.decision?.task?.selected,chosen=selected?.length||s.decision?.chosen?.length||s.decision?.selected?.length||0;
 let progress=s.decision?.type==='extended'&&Array.isArray(selected)?`${chosen}${s.decision.task.op==='hyperCost'?' / '+s.decision.task.n+'体':s.decision.task.op==='g5Dolsuzaku'?' / 4体':s.decision.task.op==='g26_Select'?' / 2体':s.decision.task.op==='g4_Gate'?' / '+s.decision.task.n+'つ':s.decision.task.op==='g4_Untap'?' / 3枚':s.decision.task.op==='g2_Five'?' / 2回':s.decision.task.op==='g12Select'?' / 2枚':s.decision.task.op==='g20Select'?' / '+s.decision.task.max+'体':s.decision.task.op==='g19BojiSelect'?' / 2体':s.decision.task.op==='g19Untap'?' / 3体':s.decision.task.op==='g8_Try'?' / 2体':s.decision.task.op==='g1_WatchBounce'?' / 2体':s.decision.task.op==='g21Shutter'?' / 2体':s.decision.task.op==='g21Fortress'?' / 3つ':s.decision.task.op==='g21BreakChoose'?' / 9つ':'枚選択'}`:s.decision?.type==='graveBottomStay1202'?`${chosen} / 6枚`:s.decision?.type==='everShields'?`${chosen} / 2つ`:s.decision?.type==='leaveMana'?`${chosen} / 3枚`:s.decision?.type==='mugen'?`${chosen} / ${mugenTapCount(s.decision)}体`:s.decision?.type==='manaTop'?`${chosen} / ${s.decision.count}枚`:s.decision?.type==='infinityShields'?`${chosen} / ${s.decision.count}つ`:s.decision?.type==='shieldGuard'?`${s.shieldBreak.protections.length}つ保護`:null;
 const charge=s.phase==='charge'?chargeGuide(actions,s.players[0].grave,ui.hand):null;
 let title=gameFinished(s)?(s.winner===0?'勝利！':'対戦終了'):!human?'相手の行動を待っています':s.decision?(s.decision.title||titles[s.decision.type]||'行動を選ぼう'):s.phase==='charge'?charge.title:s.phase==='main'?hand?'このカードをどう使う？':'使うカードを手札から選ぼう':attacker?'攻撃先を選ぼう':attackGuide?.title;
 if(human&&s.decision?.type==='mugen')title='タップする'+mugenTapCount(s.decision)+'体を選ぼう';
 if(s.decision?.type==='block'&&actions.some(a=>a.kind==='untapRedirect1295'))title='攻撃先を変更する能力を選ぼう';
 else if(s.decision?.type==='block'&&actions.some(a=>a.kind==='guardman'))title='ブロック・ガードマンを選ぼう';
 const lastAttack=s.log.findLastIndex(e=>e.type==='attack');
 if(s.decision?.type==='block'&&s.attack&&s.log.slice(lastAttack+1).some(e=>e.attackContinues===s.attack.attacker))title='全タップ後も、宣言済みの攻撃は続行中';
 let help=gameFinished(s)?s.reason:!human?'相手の手札や山札は非公開です。':s.decision?decisionHelp(s):s.phase==='charge'?(charge.hand&&!charge.buried?'手札をタップしてから「マナに置く」。1ターンに1枚です。':charge.help):s.phase==='main'?'選んだカードの能力を確認して、召喚・呪文を使えます。':attacker?'光っている相手のカードか、プレイヤーへの攻撃をタップ。':attackGuide?.help;
 if(human&&!s.decision&&s.phase==='main'){const zones=[...new Set(actions.filter(a=>a.kind==='play'&&['mana','grave'].includes(a.origin)).map(a=>a.origin==='mana'?'マナ':'墓地'))];if(zones.length){if(!hand)title='使うカードを選ぼう';help='手札のカード、または「'+zones.join('・')+'から使う」から選べます。';}}
 if(ui.firstTips&&human&&!s.decision&&!hand&&!gameFinished(s)&&!ui.spectator){
  if(s.phase==='charge'&&charge.hand&&!charge.buried){
   title='手札からマナに置く1枚を選ぼう';
   const legal=new Set(actions.filter(a=>a.kind==='charge'&&a.origin!=='grave').map(a=>a.uid));
   const options=s.players[0].hand.filter(c=>legal.has(c.uid)).map(c=>card(c.cardId));
   const cheap=options.filter(c=>c&&c.type==='creature'&&c.cost<=2).sort((a,b)=>a.cost-b.cost)[0];
   help=cheap&&options.some(c=>c?.cost>cheap.cost)?'序盤に使える《'+cheap.name+'》を残して、ほかの1枚をマナに置いてみましょう。':'すぐ使いたい低コストのカードを手札に残しましょう。';
  }else if(s.phase==='main'&&!actions.some(a=>a.kind==='play')){
   help='今は手札から使えるカードがありません。ほかに使う能力がなければ次へ進みましょう。';
  }else if(s.phase==='main'&&actions.some(a=>a.kind==='play'&&(!a.origin||a.origin==='hand'))){
   help='手札の光っているカードを選んで使いましょう。使わずに次へ進むこともできます。';
  }
 }
 if(rinne.length&&!hand){
  title='使うカードを選ぼう';
  help='バトルゾーンのカードの呪文側を輪廻∞で唱えられます。';
 }
 const pendingChoice=manualChoiceReviewAction(s,ui,actions);if(pendingChoice){title='選択内容を確認しよう';help='選んだ内容を確認して「この内容で確定」を押します。選び直すこともできます。';progress=null;}
 const attackChoice=previewAttackAction(s,ui);if(attackChoice){title='攻撃内容を確認しよう';help='矢印で攻撃先を確認して「この相手に攻撃する」。選び直すこともできます。';}
 if(ui.spectator){title=gameFinished(s)?(outcomeLabel(s)||'CPU '+(s.winner+1)+'の勝利'):'CPU '+((s.decision?.player??s.active)+1)+'の対戦を観戦中';help=gameFinished(s)?s.reason:'一時停止・速度変更・次へで、CPUの行動を確認できます。';}
 if(s.decision?.externalFact2742===true){title=s.decision.title;help='実際の状況・結果を確認して選んでください。CPUは結果を自動で決めません。';}
 if(s.decision?.task?.op==='g34_Narration2724'){title=human?s.decision.title:'相手が音読の結果を選択中（簡易判定）';help='音読は自己申告、CPU・自動対戦は成功扱いの簡易ルールです。録音・音声認識・タイマーは使いません。';}
 if(gameFinished(s)&&s.winner===null){title=outcomeLabel(s)||'中断・未決着';help=s.reason;}
 return {actions,human,hand,rinne,attackGuide,attacker,attackChoice,source,progress,title,help,context:`${s.actions}:${s.turn}:${s.active}:${s.decision?.type||s.phase}${s.decision?.type==='manaPayment'?':'+s.decision.selected.join(','): ''}`};
}
function decisionHelp(s){
 const d=s.decision;
 if(d.type==='block'){
  const attacker=s.attack&&s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);
  if(attacker)return `「${card(attacker).name}」の攻撃はすでに宣言されています。攻撃中にタップしても、この攻撃は止まりません。ブロックなどの防御を選んでください。`;
 }
 if(d.type==='silent496')return '能力を使うと、このクリーチャーはタップしたままになります。効果はほかのカードのアンタップ後に解決します。';
 if(d.task?.g1324ChooseCreature&&d.choices.some(c=>c.value))return '相手の手札からクリーチャーを1体選びます。相手がそれを出すか決めます。';
 if(d.task?.g223Inspect&&d.task.chooseOne)return '相手の手札を確認し、条件に合うカードから1枚選びます。';
 if(d.task?.g223Inspect)return d.task.discard?'「詳細」で能力を確認できます。確認を終えると、「捨てさせるカード」をすべて処理します。':'「詳細」で能力を確認できます。「確認を終える」を押すまで、手札はそのまま表示します。';
 if(d.task?.op==='hyperCost'&&d.task.n===1)return '自分の他のアンタップしているクリーチャーを1体選びます。選んだ仲間だけをタップし、ハイパーモードを解放します。出したばかりの仲間も選べます。';
 if(d.task?.op==='hyperCost'&&d.task.n===2)return '自分の他のアンタップしているクリーチャーを2体選びます。2体を選び終えるまではタップしません。「ハイパー化をやめる」で取り消せます。';
 if(d.task?.op==='g35_Custom'&&d.task.name==='terminal')return '自分のターンのはじめに使えます。手札のブロッカーを好きな数出し、その後、自分のブロッカーが12体以上なら追加ターンを得ます。終極宣言は他のカードと合わせてゲーム中1回です。';
 if(d.task?.op==='g34_Select'&&d.task.after?.some(t=>t.op==='g35_Custom'&&t.name==='terminalCount'))return '手札から出すブロッカーを選び、「ここまでで確定」を押してください。0体でも確定できます。マナは使いません。出した後の場でブロッカー12体以上を確認します。';
 if(d.task?.op==='g5Dolsuzaku')return '「手札」「墓地」で候補を切り替え、合計4体まで選べます。選び終わったら「ここまでで確定」を押してください。';
 if(d.task?.op==='g37DarkMasters')return '相手の手札を確認して3枚まで選びます。「この選択で捨てさせる」で少ない枚数でも確定できます。';
 if(d.task?.op==='g37Bounce')return '自分・相手のどちらからも3体まで選べます。確定すると選んだクリーチャーをまとめて手札に戻します。';
 if(d.task?.op==='g37TapMode')return '今のタップ状態を確認し、「タップする」か「アンタップする」を選びます。その後1枚引きます。';
 if(d.task?.op==='gsDeclare'||d.task?.op==='gsTarget')return 'G・ストライクは、選んだ相手をこのターン攻撃できなくします。タップ・アンタップ状態は変わりません。';
 if(d.type==='manaPayment')return '使うマナをタップして選び、文明と必要数を確認して確定します。選択中のカードはもう一度タップすると外せます。';
 if(d.type==='graveBottomStay1202')return '選んだ順に山札の下へ置きます。最後に選んだカードが一番下になります。';
 if(d.type==='everShields')return 'シールド2つを選ぶとクリーチャーを残せます。S・トリガーは使えません。この置換効果で選んだG城も手札へ戻ります。';
 if(d.task?.op==='g29_Bases')return '進化ではないコマンドまたはドラゴンを選び、コストの合計を20以上にします。確定するまでマナは支払いません。';
 if(d.task?.op==='g29_InvPick')return '自分のマナまたはシールドから、カードを合計2枚選びます。ブレイクではないためS・トリガーは使いません。';
 if(d.task?.op==='g29_RevivePick')return '自分の墓地から出すカードを選びます。進化元になるカードを先に選び、最後に確定してください。';
 if(d.task?.op==='g28_RadioPick')return '山札の上5枚から出す2体までを先に選びます。残ったカードは好きな順序で山札の下へ置きます。';
 if(d.task?.op==='g28_Modes')return '同じ効果も選べます。必要な回数を選んだ後、カードに書かれた順で処理します。';
 if(d.task?.op==='g28_Deploy')return '出すカードと、進化させる場合の進化元を確認してください。';
 if(d.task?.op==='g28_ManaDeploy')return '現在のマナ枚数よりコストが小さい非進化を、マナから進化させずに出せます。';
 if(d.task?.op==='g28_Dagra')return '裏向きのシールドの中身を見ずに選びます。束のシールドは含まれるカードすべてがマナへ移動します。';
 if(d.task?.op==='g27_Golgy')return '山札の上からマナに置く枚数を先に選びます。その後、マナから3枚まで手札に戻せます。';
 if(d.task?.op==='g27_KanDeath')return 'カンツォーネの下にあったカードをまとめて、進化元または表向きの1つのシールドに戻します。';
 if(d.task?.op==='g27_WestUse')return '手札の枚数以下のコストなら無料で実行できます。実行しなければ手札に加えます。';
 if(d.task?.op==='g26_Select')return '手札とマナから合計コスト7以下のクリーチャーを2体まで選びます。確定後に出す順序を選べます。';
 if(d.task?.op==='g26_Saint')return '今回の複数ブレイクを、このセイント・キャッスル1つのブレイクに置き換えます。';
 if(d.task?.op==='g26_Zaze')return 'シールドにカードが置かれ、ザゼ・ゼーンをアンタップしました。続けて効果を1つ選びます。';
 if(d.task?.op==='g26_DrawDeploy')return '引くかどうかを選び、その後、最初の相手のエレメント・呪文以下のコストのクリーチャーを出せます。';
 if(d.task?.op==='g13_Murder')return d.task.anyCard?'相手の手札を確認して、カード1枚を選んで捨てさせます。「相手の手札を見る」で全体を確認できます。':d.task.nonCreature?'相手の手札を確認して、クリーチャー以外のカード1枚を捨てさせます。該当するカードがなくても「相手の手札を見る」で確認できます。':'相手の手札を確認して、クリーチャー1体を捨てさせます。「相手の手札を見る」で呪文も含めて確認できます。';
 if(d.task?.op?.startsWith('g13_Noradi'))return '墓地4枚を選んだ順に山札の下へ戻してメクレイド8するか、戻さずに山札から0〜4枚を墓地に置きます。墓地4枚はすべて選び終えてから移動します。';
 if(d.task?.op?.startsWith('g13_Mek'))return '見ているカードから条件に合う面を選びます。W・メクレイドは使う2枚と順序を先に決めます。';
 if(d.task?.op==='g13_SB')return '今回加わる闇のシールドを1枚捨て、手札の秩序の意志を無料で唱えます。';
 if(d.task?.op==='g13_BorrowAbility')return '相手のカードの登場時能力を1つだけ使います。「このクリーチャー」はマーダン自身を参照します。';
 if(d.task?.op==='g23_Declare')return '攻撃時に使う侵略・バルチュリスを、ほかの能力を解決する前に宣言します。';
 if(d.task?.op==='g23_Unseal')return 'コマンドと同じ文明のカードから、封印を必ず1つ外します。封印の中身は選ぶ前に見られません。';
 if(d.task?.op==='g23_Purin')return 'プリンを超次元へ移動できたら、別のエイリアンを1体出します。召喚とは異なります。';
 if(d.task?.op==='g23_Gareck')return '効果は1回ずつ選んで処理します。先に墓地に置いたクリーチャーも、次の選択で出せます。';
 if(d.task?.op==='g4_Declare')return '今回使う無月の門を宣言します。宣言後に引いたカードは今回の対象にはできません。';
 if(d.task?.op==='g4_Gate')return card(d.source).mugenKind==='joker'?'自分の場と墓地から魔導具・ジョーカーズを合計6つ選びます。このカード自身や、他のカードの下にあるカードは選べません。':'自分の場と墓地から必要な数の魔導具を選びます。他のカードの下にある魔導具は選べません。';
 if(d.task?.op==='g4_Store')return '呪文を墓地へ置くかわりに新世壊の下に置き、1枚引けます。';
 if(d.task?.op==='g4_World')return 'この新世壊でゲーム中1回、水のコスト99以下の呪文を手札か墓地から唱えられます。';
 if(d.task?.op==='g4_Untap')return 'アンタップするマナを3枚まで選びます。選び終わったら「ここまでで確定」を押せます。';
 if(d.task?.op==='g8_DragonShield')return 'ブレイクの前にシールドを増やします。重ねてもシールドの数は増えず、束のカードだけ増えます。';
 if(d.task?.op==='g8_Savak')return '相手のクリーチャー本体や進化元からカードを1枚選び、相手のシールドに表向きで重ねます。';
 if(d.task?.op==='g8_FinalPick')return '上4枚から合計コスト6以下の多色クリーチャーを先に選びます。残りは好きな順序で山札の下へ置きます。';
 if(d.task?.op==='g17_BattleReplace')return '銀河竜がかわりにバトルします。攻撃しているクリーチャーや攻撃先自体は変わりません。';
 if(d.task?.op==='g17_TermDraw')return '手札と同じ枚数を引くか選び、その内容を見てからマナを増やすか決められます。終極宣言はゲーム中1回です。';
 if(d.task?.op==='g17_Mekraid')return '選んだ面の種族とコストで判定します。残りは好きな順序で山札の下へ置きます。';
 if(d.task?.op==='g3_Declare')return '今回使う鬼エンド・逆転撃を先にすべて宣言します。逆転撃を唱えると、次の自分のターンに闇3マナの支払いが必要です。';
 if(d.task?.op==='g3_FinalSelect')return '手札とマナから、合計コスト6以下の多色クリーチャーを選んで確定します。';
 if(d.task?.op==='g3_CycleRepeat')return '手札から唱えた同じ呪文を墓地から再使用します。このクリーチャーにつき各ターン1回です。';
 if(d.task?.op==='g2_Declare')return '攻撃時に使いたい侵略をすべて宣言します。宣言後に引いたカードは今回の攻撃では使えません。';
 if(d.task?.op==='g2_Invade')return '宣言した場所に残っているカードを重ねます。バトルゾーンからなら、元の進化元はその場に残ります。';
 if(d.task?.op==='g2_Five')return '同じ効果を2回選べます。5文明が盤面に揃っていれば、すべてを1回ずつ使うこともできます。';
 if(d.task?.op==='g12Select')return '使うハンターを2枚まで先に選び、確定してから使う順番を選びます。残りは好きな順序で山札の下へ置きます。';
 if(d.task?.op==='g12Loss')return '適用する敗北の置き換えを選びます。山札が0枚のままなら、破壊された時の能力が解決する前に再び敗北します。';
 if(d.task?.op==='g19BojiSelect')return '手札と墓地から最大1体ずつ、先にすべて選びます。出した仲間は次の自分のターンまでブロッカーになります。';
 if(d.task?.op==='g19Yobi')return '召喚して出た時に使えます。山札の上から最初に見つかった小さいクリーチャーを出します。';
 if(d.task?.op==='g19MekraidLook')return '選んだ面のコストと種族で判定します。クリーチャー側・呪文側を選べます。残りは好きな順序で山札の下へ置きます。';
 if(d.type==='triggerEvolution')return '実行する時点の進化元を選び、コストを支払わずに召喚します。';
 if(d.task?.op==='g21KiyoSelect')return '使うエレメントを先にすべて選び、確定後に使う順番を選びます。呪文側は選べません。';
 if(d.task?.op==='g21GohatenUse')return '自分の分を出し終えてから相手の分を出します。登場時の誘発は無視しますが、EXライフなどの置き換えは働きます。';
 if(d.task?.op==='g21Shutter')return '2体まで選んで確定するとまとめてタップします。選べる同期の妖精があれば優先して選びます。';
 if(d.task?.op==='g20Select')return '出すカードをすべて選んでから確定します。登場時の能力は、その後に解決します。';
 if(d.task?.op==='g20Gio')return '他のコスト9の手札を選びます。確定して召喚する時に選んだカード名を相手に公開します。';
 if(['mugen','leaveMana','manaTop'].includes(d.type))return '必要な数をすべて選ぶと確定します。選択中のカードにはチェックが付きます。';
 if(d.type==='mirageDeclare')return '相手のターン終了時です。終了時の効果を解決する前に使用を宣言し、唱える時にクリーチャーが3体以上出たかを確認します。';
 if(d.type==='gaiaDeclare')return '相手がマナをタップせずにカードを使ったターンの終わりです。手札から使うカードを先に宣言します。';
 if(d.type==='gaiaSummon')return 'コストを支払わずに召喚できます。場に同名カードがあると召喚できません。';
 if(d.type==='shieldGuard'&&getLegalActions(s).some(a=>a.kind==='turnShield2653'))return '表向きのカードを含むシールドは、その表向きカードをすべて裏返してブレイクを置き換えます。同じシールドに別の置換効果を使う場合は、その方法を選べます。';
 if(d.type==='shieldGuard'&&getLegalActions(s).some(a=>a.kind==='flipShield2649'))return '他のシールドを手札に加えて、シールド・ゴーのあるシールドを残せます。手札に加えたカードのS・トリガーを使えます。使わずにブレイクを受けることもできます。';
 if(d.type==='shieldGuard')return shieldSaverSources(s,d.player).length?'シールド・セイバーでは選んだカードを破壊して、シールド1つを残します。'+(shieldGuardSources(s,d.player).length?'下のカードを墓地へ置く方法も選べます。':'使わずにブレイクを受けることもできます。'):'シールド1つにつき、選んだクリーチャーの下のカードすべてを墓地へ置きます。';
 if(d.type==='dddDeclare')return 'この攻撃で使うカードを先に宣言します。マナを支払うのは解決するときです。';
 if(d.type==='dddSummon'){const c=card(d.source),r=c.ddd;if(r.attackDiscount)return '光・火・自然がマナにあれば、攻撃中のコスト分だけ軽減。支払いは無色・最低1です。';if(r.fromMana)return '光・水・自然を含む5マナ。手札・マナから唱え、効果を2回か3回選べます。';const colors=r.civilizations||c.civilizations||String(c.civ).split('/');return colors.join('・')+'の文明を使い、ボタンに表示されたマナを支払います。'+(c.type==='spell'?'呪文を唱えます。':c.neoEvolution?'進化元を選ぶか、進化させずに召喚できます。':'召喚します。');}
 if(['effectOrder','entryOrder','triggerOrder','endAbilityOrder'].includes(d.type)){
  const count=getLegalActions(s).length;
  const what={effectOrder:'能力',entryOrder:'登場時の能力',triggerOrder:'シールドから宣言した効果',endAbilityOrder:'ターン終了時の能力'}[d.type];
  return what+'のうち、先に解決するものを1つ選びます。'+(count>1?'今選べるのは'+count+'件です。先の効果で、次の選択肢が変わることがあります。':'');
 }
 if(d.type==='leaveReplace')return '適用する保護を1つ選びます。複数体が離れる場合、選択後にまとめて移動します。';
 if(d.type==='infinityCount')return '0枚も選べます。数を決めた後、割るシールドを選びます。';
 if(d.type==='deploy')return '出せるカードだけを表示しています。手札とマナのどちらから出すかも確認できます。';
 if(['effect','fight','dragonTap','block','evolution','revealEvolution'].includes(d.type))return '候補から選んでください。緑の枠があるカードは、盤面からも選べます。';
 return '使える選択肢から選んでください。能力の処理は自動で進みます。';
}
// A board tap resolves only an unambiguous legal choice. Multi-target abilities stay in the picker.
export function boardChoice(s,ui,player,zone,uid){return boardChoiceModel(s,ui,player,zone,uid,manualModel(s,ui));}
function boardChoiceModel(s,ui,player,zone,uid,m){
 if(!m.human)return null;
 if(s.decision?.type==='extended'){
  const rows=m.actions.filter(a=>{const v=s.decision.choices[a.choice]?.value;return a.kind==='extended'&&v&&typeof v==='object'&&v.uid===uid&&(v.origin||v.zone)===zone&&(v.player??s.decision.player)===player;});
  if(rows.length===1)return rows[0];
 }
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g37')){const d=s.decision,op=d.task.op,own=['g37Testa','g37Cho','g37Never','g37ShieldHand'],field=['g37Bounce','g37ChoTargets','g37OwnDestroy','g37EnemyDestroy','g37Yobirin','g37Smoke','g37TapTarget','g37Starfield'];const legalZone=own.includes(op)&&zone==='hand'&&player===d.player||op==='g37DarkMasters'&&zone==='hand'&&player!==d.player||field.includes(op)&&zone==='battle'&&(['g37Bounce','g37TapTarget'].includes(op)||player===(op==='g37ChoTargets'?1-d.player:d.player))||op==='g37Darts'&&zone==='shields'&&player===d.task.owner||op==='g37DartsUse'&&zone==='shields'&&player===d.player;if(legalZone){const actions=m.actions.filter(a=>a.kind==='extended'&&(d.choices[a.choice]?.value?.uid??d.choices[a.choice]?.value)===uid);return actions.length===1?actions[0]:null;}}
 let matches=[];
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g31_')){const d=s.decision,allowed={g31_Bases:['battle','grave','mana'],g31_Sacrifice:['battle'],g31_DestroySmall:['battle'],g31_RecoverPick:['grave'],g31_Reload:['hand'],g31_Heavy:['battle'],g31_ManaTrash:['mana'],g31_NonCreature:['battle'],g31_Oni:['shields'],g31_ApolloShields:['shields'],g31_Xeno:['hand'],g31_Link:['battle']}[d.task.op]||[];if(allowed.includes(zone)){const a=m.actions.filter(a=>a.kind==='extended'&&d.choices[a.choice]?.value===uid);if(a.length===1)return a[0];}}

 if(s.decision?.type==='graveBottomStay1202'&&player===s.decision.player&&zone==='grave')return m.actions.find(a=>a.kind==='graveBottomStayPick1202'&&a.uid===uid)||null;
 if(s.decision?.type==='everShields'&&player===s.decision.player&&zone==='shields')return m.actions.find(a=>a.kind==='everShield'&&a.shield===uid)||null;
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g29_')){const d=s.decision,op=d.task.op,own=player===d.player,zones={g29_Bases:'battle',g29_Arc:'hand',g29_RevivePick:'grave',g29_Danger:'battle',g29_Destroy:'battle'};if(zone===zones[op]&&(own&&!['g29_Destroy'].includes(op)||op==='g29_Destroy'&&!own||op==='g29_Danger')){const list=m.actions.filter(a=>a.kind==='extended'&&(d.choices[a.choice]?.value?.uid||d.choices[a.choice]?.value)===uid);if(list.length===1)return list[0];}if(own&&op==='g29_InvPick'){const list=m.actions.filter(a=>{const v=d.choices[a.choice]?.value;return a.kind==='extended'&&v?.uid===uid&&v.zone===zone;});if(list.length===1)return list[0];}}
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g28_')){const d=s.decision,op=d.task.op,own=player===d.player,zones={g28_PizzaPick:'hand',g28_ManaDeploy:'mana',g28_GyaiRecover:'mana',g28_Dagra:'shields',g28_Deploy:'battle',g28_ExecuteBase:'battle',g28_HandDeck:'hand'};if(op==='g28_ElementMana'&&zone==='battle'||op==='g28_TapPick'&&!own&&zone==='battle'||own&&(zone===zones[op]||op==='g28_Execute')){const list=m.actions.filter(a=>{const v=d.choices[a.choice]?.value;return a.kind==='extended'&&(v?.uid||v)===uid&&(op!=='g28_Execute'||v?.origin===zone);});if(list.length===1)return list[0];}}
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g27_')){const op=s.decision.task.op,owner=s.decision.player,allowed=op==='g27_Shield'&&player!==owner&&zone==='battle'||op==='g27_Tap'&&player!==owner&&zone==='battle'||op==='g27_KanDeath'&&player===owner&&zone==='battle'||op==='g27_Untap'&&player===owner&&zone==='mana'||op==='g27_Recover'&&player===owner&&zone==='mana'||op==='g27_HandTop'&&player===owner&&zone==='hand';if(allowed){const a=m.actions.find(a=>a.kind==='extended'&&(s.decision.choices[a.choice]?.value?.uid||s.decision.choices[a.choice]?.value)===uid);if(a)return a;}}
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g26_')){const op=s.decision.task.op,owner=s.decision.player;
  const allowed=op==='g26_Ever'&&zone==='battle'||op==='g26_Tap'&&player!==owner&&zone==='battle'||op==='g26_Deploy'&&player===owner&&zone==='hand'||op==='g26_Select'&&player===owner&&['hand','mana'].includes(zone)||op==='g26_Saint'&&player===owner&&zone==='shields';
  if(allowed){const a=m.actions.find(a=>{const v=s.decision.choices[a.choice]?.value;return op==='g26_Select'?v?.uid===uid&&v.origin===zone:v===uid;});if(a)return a;}}
 if(s.decision?.type==='extended'&&s.decision.task.op.startsWith('g13_')){const op=s.decision.task.op,own={g13_NoradiReturn:'grave',g13_JagaRevive:'grave',g13_FootRecover:'grave',g13_ManaHand:'mana'},enemy={g13_Murder:'hand',g13_Borrow:'grave',g13_Seal:'battle',g13_Sis:'battle'};if(zone===(player===s.decision.player?own[op]:enemy[op])||op==='g13_Lord'&&player===s.decision.player){const matches=m.actions.filter(a=>{const v=s.decision.choices[a.choice]?.value;return v&&((op==='g13_Lord'&&v.origin===zone&&v.uid===uid)||v===uid);});if(matches.length===1)return matches[0];}}
 if(zone==='hand'&&player===0&&s.decision?.type==='leaveHand')return m.actions.find(a=>a.kind==='leaveHand'&&a.uid===uid)||null;
 if(s.decision?.type==='extended'&&s.decision.player===player&&s.decision.task.op==='g23_Unseal'){const a=m.actions.find(a=>a.kind==='extended'&&s.decision.choices[a.choice]?.value===uid);if(zone==='seals')return a||null;if(zone==='battle'){const seals=s.players[player].seals||[];return m.actions.find(a=>seals.some(x=>x.uid===s.decision.choices[a.choice]?.value&&x.sealOf===uid))||null;}}
 if(zone==='extra'&&player===0&&!s.decision){const list=m.actions.filter(a=>a.kind==='play'&&a.origin==='extra'&&a.uid===uid);if(list.length===1)return list[0];}
 if(zone==='seals'&&s.decision?.task?.op==='g4_Airvo'){const a=m.actions.find(a=>{const v=s.decision.choices[a.choice]?.value;return v?.player===player&&v?.uid===uid;});if(a)return a;}
 if(s.decision?.type==='extended'&&['g4_Gate','g4_Airvo','g4_Untap','g4_World'].includes(s.decision.task.op)){
  const op=s.decision.task.op,actions=m.actions.filter(a=>{const v=s.decision.choices[a.choice]?.value;if(op==='g4_Airvo')return zone==='battle'&&v?.player===player&&v?.uid===uid&&v?.top===uid;if(player!==s.decision.player)return false;if(op==='g4_Untap')return zone==='mana'&&v===uid;return v?.origin===zone&&v?.uid===uid;});if(actions.length===1)return actions[0];
 }
 if(s.decision?.type==='extended'){const op=s.decision.task.op,own={g8_Daiou:'battle',g8_ArshuReturn:'mana',g8_DragonShieldStack:'shields'},enemy={g8_DaiouEnemy:'battle',g8_Zeos:'battle',g8_Try:'battle',g8_ArshuBounce:'battle',g8_Savak:'battle',g8_SavakShield:'shields'};if(zone===(player===s.decision.player?own[op]:enemy[op])){const a=m.actions.find(a=>a.kind==='extended'&&(s.decision.choices[a.choice]?.value?.uid||s.decision.choices[a.choice]?.value)===uid);if(a)return a;}}
 if(s.decision?.type==='extended'){const zones={g24_Bases:'grave',g24_Ura:'grave',g24_GraveHand:'grave',g24_DoomRevive:'grave',g24_EnemySacrifice:'battle'},op=s.decision.task.op,who=op==='g24_Minus'?1-s.decision.player:s.decision.player;if(player===who&&zone===(op==='g24_Minus'?'battle':zones[op])){const a=m.actions.find(a=>a.kind==='extended'&&s.decision.choices[a.choice]?.value===uid);if(a)return a;}}
 if(s.decision?.type==='extended'){const own={g14_G3Pick:'battle',g14_Put:'battle',g14_ReturnMana:'mana',g14_MomoShield:'shields',g16DefenseTarget1295:'battle'};if((player===s.decision.player&&zone===own[s.decision.task.op]||player!==s.decision.player&&zone==='battle'&&s.decision.task.op==='g14_Chicken')){const a=m.actions.find(a=>a.kind==='extended'&&s.decision.choices[a.choice]?.value===uid);if(a)return a;}}
 if(s.decision?.type==='extended'&&player===s.decision.player){const zones={g25_KeepShields:'shields',g25_Put:'battle',g25_PegEnter:'battle',g25_Oni:'battle',g25_ReturnMana:'mana',g25_PegPick:'mana',g25_PegUse:'mana',g25_Milled:'grave'};if(zone===zones[s.decision.task.op]){const a=m.actions.find(a=>a.kind==='extended'&&s.decision.choices[a.choice]?.value===uid);if(a)return a;}}
 if(s.decision?.type==='extended'&&['g21Shutter','s6Bounce','g21Enter','g21Fortress','g21BreakChoose','g19Minus','g19VenerakLeave','g19SheketAttack','g19Held','g19Dran','g19AmeliaReturn','g9Bounce','g9FireMode','g9Peecap','g9Hime'].includes(s.decision.task.op)){const op=s.decision.task.op,expectedZone=['g21Fortress','g21BreakChoose','g19Dran','g19AmeliaReturn'].includes(op)?'shields':'battle',expectedPlayer=s.decision.task.g2108ShieldOwner??(['g21Enter','g19Held','g19Dran','g19AmeliaReturn','g9FireMode','g9Peecap','g9Hime'].includes(op)?s.decision.player:1-s.decision.player);if(zone===expectedZone&&player===expectedPlayer){const actions=m.actions.filter(a=>a.kind==='extended'&&s.decision.choices[a.choice]?.value===uid);if(actions.length===1)return actions[0];}}

 if(zone==='battle'&&s.decision?.type==='extended'&&['g7ValSelect','g7Energy','g7EnemyTap'].includes(s.decision.task.op)){const op=s.decision.task.op;if(op==='g7ValSelect'||player===s.decision.player){const action=m.actions.find(a=>s.decision.choices[a.choice]?.value===uid);if(action)return action;}}
 if(zone==='battle'){
  if(m.attacker&&player===1)matches=m.actions.filter(a=>a.kind==='attack'&&a.uid===m.attacker&&a.target===uid);
  else if(s.decision)matches=m.actions.filter(a=>
   (a.kind==='effect'&&a.targets?.length===1&&a.targets[0].player===player&&a.targets[0].uid===uid&&s.decision.effect!=='tapTwo')||
   (player===0&&['block','guardman','untapRedirect1295','mugenTap','replaceUltra'].includes(a.kind)&&a.uid===uid)||
   (player===1&&['fight','dragonTap'].includes(a.kind)&&(a.target||a.uid)===uid)||
   (player===0&&['evolve','revealEvolve','deployEvolve','summonDDD','triggerEvolve'].includes(a.kind)&&a.baseUid===uid));
 }
 if(zone==='shields'&&player===1)matches=m.actions.filter(a=>(m.attacker&&a.kind==='attack'&&a.uid===m.attacker&&a.shield===uid)||(['judgeBreak','infinityShield'].includes(a.kind)&&a.shield===uid)||(a.kind==='breakShields'&&a.shields.length===1&&a.shields[0]===uid));
 return matches.length===1?matches[0]:null;
}
export function confirmEndTurn(s,a,actions){return a?.kind==='endTurn'&&(actions||getLegalActions(s)).some(x=>x.kind==='attack'&&x.player===a.player);}
const hasOwnCreatures=s=>s.players[0].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x));
export function manualPrimaryAction(s,ui,m=manualModel(s,ui)){
 if(manualChoiceReviewAction(s,ui,m.actions))return {label:'選択内容を確認',command:'choices',move:null,disabled:false};
 if(m.human&&s.decision?.type==='manaPayment'){const move=m.actions.find(a=>a.kind==='confirmMana');return {label:move||ui.mobilePanel==='actions'?manaConfirmationLabel(s.decision.use?.type,s.decision.action?.kind):'支払うマナを選ぶ',command:move?'move':'choices',move,disabled:!move&&ui.mobilePanel==='actions'};}
 const hand=m.hand&&handCardModel(s,m.hand.uid,ui.handFace,m.actions);
 return battlePrimaryAction({actions:m.actions,human:m.human,finished:gameFinished(s),decision:!!s.decision,phase:s.phase,hasCreatures:hasOwnCreatures(s),
  selected:!!m.hand,selectedMoves:hand?.faceActions||[],selectedType:hand?.face.type,attacker:!!m.attacker,attackChoice:m.attackChoice,
  endReview:m.actions.some(a=>a.id===ui.confirm&&a.kind==='endTurn')});
}
export const MANUAL_LOG_FILTERS=[['all','すべて'],['summon','召喚・呪文'],['attack','攻撃・バトル'],['ability','能力'],['mana','マナ'],['shield','シールド'],['draw','ドロー・確認']];
function logMatches(e,filter){
 const type=String(e.type||''),summon=['play','enter','deploy','evolve','dddSummon','mugenSummon','gaiaSummon'].includes(type),attack=['attack','block','battle','battleWin','fight','afterBattle','guardman','break'].includes(type)||type==='finish'&&String(e.text||'').includes('ダイレクトアタック'),mana=/mana|ramp|charge/i.test(type),shield=/shield|break|exLife/i.test(type),draw=['draw','search','peek','look','scry','reorder'].includes(type),system=['start','turn','phase','finish','skip','skipTurn','skipNextTurn','extraTurn'].includes(type);
 return filter==='all'||filter==='summon'&&summon||filter==='attack'&&attack||filter==='mana'&&mana||filter==='shield'&&shield||filter==='draw'&&draw||filter==='ability'&&!summon&&!attack&&!mana&&!shield&&!draw&&!system;
}
export function manualLogHTML(s,{spectator=false,filter='all',limit=20}={}){
 filter=MANUAL_LOG_FILTERS.some(([id])=>id===filter)?filter:'all';limit=Number.isSafeInteger(limit)?Math.max(20,Math.min(s.log.length||20,limit)):20;
 const matches=s.log.map((event,index)=>({event,index})).filter(row=>logMatches(row.event,filter)),recent=matches.slice(-limit),start=recent[0]?.index??s.log.length,cues=aiResultCues({...aiPublicSnapshot(s),logIndex:start},s,{spectator}),publicCards=publicLogCards(s);
 return `<div class="manual-log-toolbar"><label>表示するログ<select class="field" data-control="manual-log-filter" aria-label="対戦ログの種類">${MANUAL_LOG_FILTERS.map(([id,label])=>`<option value="${id}" ${id===filter?'selected':''}>${label}</option>`).join('')}</select></label><small>${matches.length}件中 ${recent.length}件を表示</small><button type="button" class="btn full manual-log-report" data-action="manual-bug-report">不具合を報告</button></div><div class="manual-log-events">${recent.slice().reverse().map(({event:e,index})=>`<div class="manual-log-event ${['break','finish','trigger','play','dddSummon'].includes(e.type)?'important':''}"><small>T${displayTurn(e)} · ${spectator?(e.player===0?'CPU 1':e.player===1?'CPU 2':'対戦'):e.player===0?'自分':'相手'}</small><p>${linkedLogText(s,index,{spectator,text:cues[index-start]?.text||'対戦の処理',publicCards,cueCardId:cues[index-start]?.cardId})}</p></div>`).join('')||'<p class="small manual-log-empty">この種類のログはまだありません。</p>'}</div>${matches.length>recent.length?'<button class="btn full manual-log-more" data-action="manual-log-more">さらに20件表示</button>':''}`;
}
export function selectionHint(s,inst){
 const legal=getLegalActions(s),model=handCardModel(s,inst.uid,preferredHandFace(s,inst.uid,legal),legal);if(!model)return '手札からカードを選んでください';
 const c=card(inst);return model.status+(!model.canUse&&c.mugenCrime?'。ムゲンクライムには他のクリーチャー'+c.mugenCrime+'体のタップと、文明を満たす'+c.mugenCrime+'マナが必要です。':'');
}

const actionCard=(s,a)=>a.cardId?card(a.cardId):null;
export function choiceDetailCard(s,a){
 const c=actionCard(s,a)||card(s.decision?.source||s.resolvingSpell?.source||s.judge?.source);
 return c&&c.type!=='unknown'&&c.type!=='seal'?card(c.copyOf||c.id):null;
}
const originLabels={hand:'手札',grave:'墓地',mana:'マナ',deck:'山札',extra:'超次元',battle:'場',shields:'シールド'};
export function choiceOrigin(s,a){
 const v=a.kind==='extended'?s.decision?.choices?.[a.choice]?.value:null,explicit=a.origin||v?.origin||v?.zone;
 if(originLabels[explicit])return explicit;
 if(s.decision?.type==='search')return 'deck';
 const uid=a.uid||(typeof v==='string'?v:v?.uid);if(!uid)return null;
 const player=s.decision?.player??a.player??0;
 return ['hand','grave','mana','extra','battle','shields'].find(z=>s.players[player][z]?.some(x=>x.uid===uid))||null;
}
const sourceZone=(s,a)=>originLabels[choiceOrigin(s,a)]||null;
export function choiceSelectionModel(s,ui={},actions=getLegalActions(s)){
 const quiet=a=>quietKinds.has(a.kind)||a.kind==='draw'&&a.n===0||a.kind==='extended'&&s.decision?.choices?.[a.choice]?.value===null&&/確定|選ばない|使わない/.test(a.label);
 const positive=[],secondary=[],counts=new Map(),source=new Map();
 for(const a of actions){
  if(quiet(a)){secondary.push(a);continue;}
  if(a.kind==='extended'&&s.decision?.choices?.[a.choice]?.value?.removeUid)continue;
  positive.push(a);
  const zone=choiceOrigin(s,a);source.set(a,zone);
  if(zone)counts.set(zone,(counts.get(zone)||0)+1);
 }
 if(s.decision?.task?.op==='g5Dolsuzaku')for(const z of ['hand','grave'])if(!counts.has(z))counts.set(z,0);
 const multiple=counts.size>1,origin=multiple&&counts.has(ui.choiceOrigin)?ui.choiceOrigin:'all',query=(ui.filter||'').normalize('NFKC').toLowerCase();
 const filtered=positive.filter(a=>(origin==='all'||source.get(a)===origin)&&(!query||a.label.normalize('NFKC').toLowerCase().includes(query)));
 return {positive,quiet:secondary,origins:Array.from(counts,([id,count])=>({id,label:originLabels[id],count})),multiple,origin,query,filtered};
}
const feedbackItems=ui=>ui.feedback?.items||[];
const feedbackStyle=ui=>`style="--change-delay:-${Math.min(3000,Math.max(0,Number(ui.feedbackAge)||0))}ms"`;
const zoneDelta=(ui,p,z)=>feedbackItems(ui).find(x=>x.player===p&&x.zone===z&&x.kind==='count')?.delta||0;
const deltaLabel=n=>`${n>0?'+':''}${n}`;
function feedbackHTML(ui){const items=feedbackItems(ui);if(!items.length)return '';const text=items.map(x=>`${x.player?'相手':'自分'}：${x.kind==='arrived'?card(x.cardId).name+'が登場':x.kind==='departed'?`場から${-x.delta}体移動`:`${x.zone==='mana'?'マナ':'シールド'} ${deltaLabel(x.delta)}枚`}`).join(' ／ ');return `<div class="recent-board-changes" role="status"><span>直前の変化</span><p title="${esc(text)}">${esc(text)}</p></div>`;}
export function attackOverlayHTML(route){if(!route)return '';return `<svg class="attack-overlay ${route.preview?'is-preview':'is-active'}" aria-hidden="true"><defs><marker id="manual-attack-tip" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0L9 4.5L0 9Z"/></marker></defs><path class="attack-arrow-line" marker-end="url(#manual-attack-tip)"/><circle class="attack-arrow-origin" r="5"/></svg><div class="attack-route-strip" role="status"><span>${route.preview?'攻撃予定':'攻撃中'}</span><strong>${esc(route.from.label)} → ${esc(route.to.label)}</strong><small class="attack-offscreen-note"></small></div>`;}
function pagingHTML(pane,action){return pane.pages>1?`<div class="manual-paging"><button data-action="${action}" data-page="${pane.index-1}" ${pane.index===0?'disabled':''}>前へ</button><span>${pane.index+1} / ${pane.pages}</span><button data-action="${action}" data-page="${pane.index+1}" ${pane.index+1>=pane.pages?'disabled':''}>次へ</button></div>`:'';}
export function rinneActionHTML(a,context,{compact=false}={}){
 const label=a.label+' · '+a.cost+'マナ';
 return `<button class="${compact?'dock-secondary':'btn primary'}" data-action="manual-zone-choice" data-context="${esc(context)}" data-index="${a.id}" data-focus-key="${compact?'dock-rinne':'rinne'}-${esc(a.uid)}"${compact?` aria-label="${esc(label)}"`:''}>${esc(compact?'輪廻∞ · '+a.cost+'マナ':label)}</button>`;
}
function manualBoardReturnLabel(s,ui,m){
 if(s.decision||m.attacker||ui.confirm!=null||ui.choiceReview)return '選択を保って盤面を見る';
 return m.hand?'選択を解除して戻る':'盤面に戻る';
}
function mobileDockHTML(s,ui,m,{header=false}={}){
 if(header&&ui.boardOverview?.active)return `<div class="manual-mobile-dock"><div>${boardOverviewButtonHTML(ui.boardOverview)}</div></div>`;
 if(header&&!gameFinished(s)&&ui.mobilePanel!=='closed'&&!ui.panelMinimized)return `<div class="manual-mobile-dock"><div><button class="dock-primary" data-action="manual-panel-toggle" aria-description="${esc(manualBoardReturnLabel(s,ui,m))}">操作を閉じる</button></div></div>`;
 const collapse=header?nextActionCollapseHTML(ui.nextActionPrompt,{prefix:'manual',context:m.context,hidden:ui.nextPromptEnabled===false||ui.nextPromptHidden}):'';
 if(collapse)return `<div class="manual-mobile-dock"><div>${collapse}</div></div>`;
 if(ui.nextActionMenu&&ui.mobilePanel==='actions')return '';
 if(ui.mobilePanel==='actions'&&(s.decision?.type==='manaPayment'||m.attackChoice||ui.confirm!==null||manualChoiceReviewAction(s,ui,m.actions)||['charge','attack'].includes(s.phase)))return '';
 if(ui.mobilePanel==='card'&&m.hand&&handCardModel(s,m.hand.uid,ui.handFace,m.actions)?.faceActions.length===1&&!s.decision)return '';
 if(ui.spectator&&!s.decision?.externalFact2742&&!gameFinished(s))return '';
 const primary=manualPrimaryAction(s,ui,m),secondary=s.decision?.type==='manaPayment'&&m.actions.some(a=>a.kind==='cancelMana')?['manual-cancel-payment','キャンセル']:m.attackChoice?['manual-cancel-attack','選び直す']:m.attacker?['manual-clear-attacker','選択を解除']:m.hand?['manual-clear-hand','選択を解除']:null;
 const grave=!s.decision&&!gameFinished(s)&&s.active===0&&s.phase==='main'?graveSummonModel(s,0,m.actions):null;
 const rinne=!m.hand&&m.rinne.length===1?rinneActionHTML(m.rinne[0],m.context,{compact:true}):
  !m.hand&&m.rinne.length>1?'<button class="dock-secondary" data-action="manual-open-actions">輪廻∞を選ぶ</button>':'';
 return `<div class="manual-mobile-dock"><div>${grave?`<button class="dock-secondary" data-action="zone-detail" data-player="0" data-zone="grave">墓地から使う${grave.ready?' ('+grave.ready+')':''}</button>`:''}${rinne}${secondary?`<button class="dock-secondary" data-action="${secondary[0]}" data-context="${esc(m.context)}" data-review="${esc(ui.attackReviewToken||'')}">${secondary[1]}</button>`:''}<button class="dock-primary" data-action="manual-primary" ${header?'data-header-primary="true"':''} data-context="${esc(m.context)}" ${primary.disabled?'disabled':''}>${esc(header&&!gameFinished(s)?'操作を開く':primary.label)}</button></div></div>`;
}

export function manualBoardHTML(s,ui,{art,icon}){
 const m=manualModel(s,ui),route=attackRoute(s,ui),handSelection=handCardModel(s,ui.hand,ui.handFace,m.actions),destinations=handSelection?.destinations||[],inlineMana=ui.tabletop||!ui.mobile&&!ui.landscape;
 const specialZones=(p,who)=>`${p.gr||p.extra?.length||p.seals?.length||p.abyss?.length?`<div class="play-special-zones">${p.gr?`<span>超GR ${p.gr.length}枚</span>`:''}${p.extra?.length?`<button data-action="zone-detail" data-player="${who}" data-zone="extra">超次元 <b>${p.extra.length}</b> ›</button>`:''}${p.seals?.length?`<button data-action="zone-detail" data-player="${who}" data-zone="seals">封印 <b>${p.seals.length}</b> ›</button>`:''}${p.abyss?.length?`<button data-action="zone-detail" data-player="${who}" data-zone="abyss">深淵 <b>${p.abyss.length}</b> ›</button>`:''}</div>`:''}`;
 const resources=(p,who)=>{
  const visible=who&&!ui.spectator?visibleOpponentHand(s,0).length:0;
  const ready=p.mana.filter(x=>!x.tapped).reduce((n,x)=>n+manaValueAt(s,who,x),0),total=p.mana.reduce((n,x)=>n+manaValueAt(s,who,x),0);
  const counts=`<div class="expanded-counts" aria-label="${who?'相手':'自分'}の山札と手札"><span data-playback-zone="${who}:deck">山札 <b>${p.deck.length}</b>${p.deck.some(x=>x.g11Sideways)?`<small class="sideways-position" title="横向きのカード：上から${p.deck.flatMap((x,j)=>x.g11Sideways?[j+1]:[]).join("・")}枚目">横${p.deck.findIndex(x=>x.g11Sideways)+1}枚目${p.deck.filter(x=>x.g11Sideways).length>1?"ほか":""}</small>`:""}</span>${visible?`<button data-playback-zone="1:hand" data-action="zone-detail" data-player="1" data-zone="hand">公開手札 <b>${visible}</b> ›</button>`:`<span data-playback-zone="${who}:hand" aria-label="${who&&!ui.spectator?'相手の手札・非公開':'手札'} ${p.hand.length}枚">手札 <b>${p.hand.length}</b></span>`}</div>`;
  return `<div class="play-resources">${counts}<div class="expanded-zone-actions"><button class="expanded-zone-button ${zoneDelta(ui,who,'mana')?'recent-change':''} ${!inlineMana&&who===0&&destinations.includes('mana')?'hand-mana-target':''}" ${feedbackStyle(ui)} ${!inlineMana?`data-playback-zone="${who}:mana"`:''} data-action="zone-detail" data-player="${who}" data-zone="mana" aria-label="${who?'相手':'自分'}のマナを見る・使用可能${ready}・合計${total}"><span>マナ</span><b>${ready}<small> / ${total}</small></b><small>見る ›</small>${zoneDelta(ui,who,'mana')?`<em class="zone-change-delta">${deltaLabel(zoneDelta(ui,who,'mana'))}</em>`:''}</button><button class="expanded-zone-button" data-playback-zone="${who}:grave" data-action="zone-detail" data-player="${who}" data-zone="grave" aria-label="${who?'相手':'自分'}の墓地を見る"><span>墓地</span><b>${p.grave.length}枚</b><small>見る ›</small></button></div></div>`;
 };
 const mana=(p,who)=>{
  const ready=p.mana.filter(x=>!x.tapped).reduce((n,x)=>n+manaValueAt(s,who,x),0),total=p.mana.reduce((n,x)=>n+manaValueAt(s,who,x),0),label=who?'相手':'自分';
  return `<section class="play-mana ${zoneDelta(ui,who,'mana')?'recent-change':''} ${who===0&&destinations.includes('mana')?'hand-mana-target':''}" ${feedbackStyle(ui)} data-playback-zone="${who}:mana" aria-label="${label}のマナゾーン"><button class="board-mana-summary" data-action="zone-detail" data-player="${who}" data-zone="mana" aria-label="${label}のマナを拡大・使用可能${ready}・合計${total}"><span>${label}のマナ ${icon('chevron',10)}</span><strong>${ready}<small> / ${total}</small></strong><small>使用可能</small>${ui.guide?'<span class="guide-view-link">カードを見る ›</span>':''}</button><div class="board-mana-cards" data-tabletop-scroll="mana:${who}" tabindex="0" aria-label="${label}のマナ一覧・左右にスクロール">${p.mana.map(x=>{
   const hidden=x.faceDown&&who!==0,name=hidden?'裏向きのマナ':(x.faceDown?'裏向き：':'')+card(x.cardId).name,status=x.tapped?'使用済':'未使用';
   return `<button class="board-mana-card ${x.tapped?'is-spent':''} ${hidden?'is-hidden':''}" data-visual-key="mana:${who}:${esc(x.uid)}" data-action="zone-detail" data-player="${who}" data-zone="mana" aria-label="${esc(name)}・${status}・${x.tapped?'タップ中':'アンタップ'}・マナを拡大" title="${esc(name)}・${status}"><span class="board-mana-art">${hidden?'<span class="board-mana-hidden" aria-hidden="true">?</span>':art(x.cardId,{artId:x.artId})}</span><span class="board-mana-state">${status}</span></button>`;
  }).join('')||'<span class="board-mana-empty">マナはまだありません</span>'}</div></section>`;
 };
 const shields=(p,who)=>{
  const owner=who?'相手':'自分',faceUpCount=p.shields.flatMap(shieldCards).filter(x=>x.faceUp).length;
  const tiles=p.shields.map((x,i)=>{
   const cards=shieldCards(x),visible=cards.find(y=>y.faceUp);
   const a=boardChoiceModel(s,ui,who,'shields',x.uid,m),ex=exLifeShieldInfo(s,who,x.uid);
   const label=`${owner}のシールド${i+1}${cards.length>1?'・'+cards.length+'枚の束':''}${ex?'・EXライフ':''}${visible?'・表向き：'+card(visible).name:''}${a?'を選ぶ':''}`;
   return `<div class="board-card-slot"><button data-visual-key="shield:${who}:${esc(x.uid)}" class="shield-tile ${a?'is-target':''} ${ex?'is-ex':''} ${visible?'is-face-up':''} ${route?.to.key===`shield:${who}:${x.uid}`?'is-attack-destination':''}" ${a?`data-action="battle-step" data-index="${a.id}"`:'disabled'} aria-label="${esc(label)}">${visible?`<span class="shield-faceup-art" aria-hidden="true">${art(visible.cardId,{artId:visible.artId})}</span>`:''}<span class="shield-tile-number">${i+1}${visible?' 表':''}</span>${cards.length>1?`<small class="shield-card-count">${cards.length}枚</small>`:''}${ex?'<small>EX</small>':''}</button></div>`;
  }).join('');
  return `<div class="play-shields ${zoneDelta(ui,who,'shields')?'recent-change':''}" ${feedbackStyle(ui)} data-playback-zone="${who}:shields" aria-label="${owner}のシールド"><button class="zone-caption shield-rail-open" data-action="manual-shields" data-player="${who}" aria-label="${owner}のシールド${p.shields.length}つを拡大して見る">${icon('shield',13)} ${ui.tabletop&&!ui.guide?'シールド ':''}<b>${p.shields.length}</b>${zoneDelta(ui,who,'shields')?`<em class="zone-change-delta">${deltaLabel(zoneDelta(ui,who,'shields'))}</em>`:''}<small aria-hidden="true">↗</small></button><div class="shield-tiles" data-tabletop-scroll="shields:${who}" tabindex="0" aria-label="${owner}のシールド一覧・${ui.guide||!ui.tabletop?'上下':'左右'}にスクロール" data-fit-grid="shields" data-fit-count="${p.shields.length}" data-fit-layout="rail" style="--fit-cols:${Math.max(1,Math.min(5,p.shields.length))};--fit-rows:${Math.max(1,Math.ceil(p.shields.length/5))}">${tiles||'<span class="no-shields">シールドなし</span>'}</div>${faceUpCount?`<button class="shield-faceup-button" data-action="manual-faceup-shields" data-player="${who}" aria-label="${owner}の表向きのシールドカードを見る">表 ${faceUpCount}</button>`:''}</div>`;
 };
 const creatures=(p,who)=>`<div class="play-creatures ${who===0&&destinations.includes('battle')?'hand-summon-target':''}" data-playback-zone="${who}:battle" data-tabletop-scroll="battle:${who}" tabindex="0" data-fit-grid="creatures" data-fit-count="${p.battle.length}" style="--fit-cols:${Math.max(1,Math.min(5,p.battle.length))};--fit-rows:${Math.max(1,Math.ceil(p.battle.length/5))}" aria-label="${who?'相手':'自分'}のバトルゾーン">${p.battle.map((x,index)=>{
  const c=card(x),data=effectiveCard(x,s),restricted=data.type==='creature'&&attackLocked(s,who,x),ready=m.human&&who===0&&m.actions.some(a=>a.kind==='attack'&&a.uid===x.uid),a=boardChoiceModel(s,ui,who,'battle',x.uid,m),chosen=s.decision?.type==='mugen'&&s.decision.chosen.includes(x.uid)||s.decision?.task?.op==='g4_Gate'&&s.decision.task.selected.some(y=>y.uid===x.uid);
  const endpoint=`creature:${who}:${x.uid}`;
  const marker=route?.from.key===endpoint?(route.preview?'攻撃元':'攻撃中'):route?.to.key===endpoint?'攻撃先':'';
  const arrived=feedbackItems(ui).some(c=>c.player===who&&c.zone==='battle'&&c.kind==='arrived'&&c.uid===x.uid);
  const unavailable=who===0&&!ui.spectator&&m.human&&!s.decision&&s.phase==='attack'&&!ready&&data.type==='creature'?creatureStatusModel(s,who,x.uid,{actions:m.actions})?.rows.find(([key])=>key==='攻撃')?.[1]:'';
  const resting=!!unavailable&&unavailable.includes('召喚酔い')&&!x.tapped&&!x.sealed&&!restricted&&!a;
  const link=x.crossedTo||x.auraTo1352||x.weaponTo,holder=link&&p.battle.find(y=>y.uid===link.uid&&(y.incarnation||0)===link.incarnation);
  const flags=[x.ritualLinked?'リンク済み':null,data.type==='gear'?(holder?'装備：'+card(holder).name:'未クロス'):data.type==='aura'&&holder?'オーラ：'+card(holder).name:data.type==='weapon'&&holder?'装備：'+card(holder).name:null,abilitiesIgnored(s,x)?'能力無効':null,exLifeShields(s,who,x).length?'EXライフ':null,data.blocker?'ブロッカー':null,isEvolution(x)?data.sMax?'S-MAX':data.starEvolution?'スター進化':data.gNeo?'G-NEO':'進化':null,!canUntap(x)?'アンタップ制限':null].filter(Boolean);
  return `<div class="board-card-slot" data-card-aspect="${!x.sealed&&['field','aura'].includes(data.type)?7/5:5/7}"><article ${feedbackStyle(ui)} class="play-creature ${resting?'is-resting':''} ${x.sealed?'is-sealed':''} ${arrived?'recent-change '+(isEvolution(x)?'journey-evolution':'journey-entry'):''} ${route?.from.key===endpoint?'is-attack-origin':''} ${route?.to.key===endpoint?'is-attack-destination':''} ${x.tapped?'is-tapped':''} ${ready?'is-ready':''} ${a?'is-target':''} ${m.attacker===x.uid?'is-selected':''} ${chosen?'is-chosen':''}"><button class="creature-tap" data-visual-key="creature:${who}:${esc(x.uid)}" data-action="manual-creature" data-uid="${esc(x.uid)}" data-player="${who}" data-focus-key="creature-${esc(x.uid)}" aria-label="${esc(c.name)}${marker?'・'+marker:''}${data.type==='creature'?'・'+(x.tapped?'タップ中':'アンタップ')+(restricted?'・攻撃不可':''):''}${a?'を選ぶ':ready?'で攻撃先を選ぶ':'の詳細'}${!x.sealed&&data.type==='creature'&&sourceCardLabel(x,isEvolution(x))?'・'+sourceCardLabel(x,isEvolution(x)):''}" aria-pressed="${m.attacker===x.uid||chosen}"><span class="creature-picture ${(card(x).g2744Happiness||data.g2744Happiness)&&x.g1175DSwitched?'happiness-flipped':''}">${art(x.cardId,{artId:x.artId,dimensionGeld:!!data.dimensionGeld,...(x.g2387Field?{dragheartField:true}:{}),psychicStage:x.g2658Stage,awakened:!!(x.g1085Awakened||x.startFlipped||x.psychicLinks?.length||x.dragheartFlipped)})}</span>${operationBadge({selected:m.attacker===x.uid||chosen,available:ready||!!a,kind:ready?'attack':'target'})}${restricted?'<span class="creature-attack-lock">攻撃不可</span>':''}${availabilityBadge(unavailable&&x.tapped?'タップ中':resting?'召喚酔い':unavailable)}${data.type==='creature'?sourceCardBadge(x,isEvolution(x)):''}<span class="compact-creature-index">${index+1}</span><span class="compact-creature-name">${esc(c.name)}</span><span class="compact-creature-state">${marker|| (x.g2694NameIgnored?'名前指定で無視中':x.sealed?'封印中':ready?'':x.tapped?'タップ中':resting?'召喚酔い':isEvolution(x)?'進化':'')}</span><span class="creature-current-power">${x.g2694NameIgnored?'名前指定で無視中':x.sealed?'封印 '+(p.seals||[]).filter(y=>y.sealOf===x.uid).length+'枚':data.type==='gear'?'クロスギア':data.type==='weapon'?'ウエポン':data.type==='seed'?'タマシード':data.type==='duelist'?'デュエリスト':data.type==='artifact'?'アーティファクト':data.type==='field'?x.g1175DSwitched?(card(x).g2744Happiness||data.g2744Happiness)?'幸せスイッチ使用済み':'Dスイッチ使用済み':'下 '+flatten(x).length+'枚'+(x.g4WorldUsed?' · 使用済':''):number(power(x,x.uid===s.attack?.attacker,s))}</span>${chosen?`<span class="chosen-check">${icon('check',16)}</span>`:''}</button><strong class="creature-name">${esc(c.name)}</strong><div class="creature-tags">${arrived?'<span class="arrival-tag">登場</span>':''}${ready?'<span class="ready-tag">攻撃可</span>':x.tapped?'<span>タップ中</span>':data.type==='creature'&&x.entered===s.turn&&!isEvolution(x)&&!data.speedAttacker?'<span>出たターン</span>':''}${x.godLinks?.length?'<span>G・リンク '+(x.godLinks.length+1)+'枚</span>':x.psychicLinks?.length?(data.g1367Super?'<span>デュエリスト・リンク</span>':'<span>覚醒リンク</span>'):''}${flags.slice(0,2).map(v=>`<span>${esc(v)}</span>`).join('')}</div><div class="creature-tools"><button data-action="manual-status" data-player="${who}" data-uid="${esc(x.uid)}" aria-label="${esc(c.name)}の状態を見る">状態</button>${x.under?.length||x.godLinks?.length||x.psychicLinks?.length?`<button data-action="evolution-stack" data-uid="${esc(x.uid)}" data-player="${who}">${x.godLinks?.length?'G・リンク '+(x.godLinks.length+1)+'枚':x.psychicLinks?.length?(data.g1367Super?'デュエリスト・リンク ':'覚醒リンク ')+(x.psychicLinks.length+1)+'枚':sourceCardLabel(x,isEvolution(x))}</button>`:''}</div></article></div>`;
 }).join('')||`<div class="play-empty">${icon('decks',22)}<span>クリーチャーはまだいません</span></div>`}</div>`;
 const playerAttack=m.attacker?m.actions.find(a=>a.kind==='attack'&&a.uid===m.attacker&&a.target==='player'&&!a.shield):null;
 const policies=[];
 if(s.players.some(p=>p.battle.some(x=>effectiveCard(x,s).g37Role==='parthenon')))for(const p of[0,1])policies.push((p?'相手':'自分')+'のパルテノン制限：登場 '+(s.players[p].enteredThisTurn||0)+'/3体・呪文 '+(s.g37Spells?.[p]?.turn===s.turn?s.g37Spells[p].n:0)+'/3枚（このターン）');
 for(const who of [0,1]){const b=s.players[who].battle.map(x=>effectiveCard(x,s)),label=who?'相手':'自分';if(b.some(c=>c.newWorld))policies.push(label+'の新世壊：魔導具・ドルスザク呪文の禁止を無視。魔導具を下に置いて1枚引ける');if(b.some(c=>c.onlyLightSpells))policies.push((who?'自分':'相手')+'は光以外の呪文を唱えられない（新世壊の例外あり）');if(b.some(c=>c.manaUntapThree))policies.push((who?'自分':'相手')+'がターン開始時にアンタップできるマナは3枚まで');}

 if(momoActive(s))policies.push('モモムゲン：両者の多色ではないクリーチャー能力・呪文効果を無視');
 if(genmuActive(s))policies.push('ゲンム：両者のコスト5以下のクリーチャー能力・呪文効果を無視');
 for(const who of [0,1]){
  const entrySilencer=s.players[1-who].battle.map(x=>effectiveCard(x,s)).find(c=>c.selfEntrySilence);
  if(entrySilencer)policies.push(`${who?'相手':'自分'}のクリーチャー自身の登場時能力は${entrySilencer.name}によりトリガーしない`);
  if(s.players[who].battle.some(x=>effectiveCard(x,s).watch))policies.push(`${who?'相手':'自分'}のジ・ウォッチ：相手のクリーチャー登場・呪文使用後にターンを飛ばせる`);
  if(s.players[who].battle.some(x=>effectiveCard(x,s).dragonOnlyEntry))policies.push('ドラゴ大王：両者のドラゴンではないクリーチャーは出るかわりに墓地へ');
  if(s.players[who].battle.some(x=>effectiveCard(x,s).savakGuard))policies.push(`${who?'相手':'自分'}はサッヴァークで表向きのシールドカード1枚を墓地へ置き、クリーチャーを残せる`);
  if(selfTriggersStopped(s,who))policies.push(`${who?'相手':'自分'}のクリーチャー自身の登場時・攻撃時能力はトリガーしない`);
  if(s.players[1-who].battle.some(x=>effectiveCard(x,s).entryGate))policies.push(`${who?'相手':'自分'}は手札からの実行でのみ登場できる`);
  if(s.players[1-who].battle.some(x=>effectiveCard(x,s).spellLockMaxCost))policies.push(`${who?'相手':'自分'}はコスト5以下の呪文を唱えられない`);
  if((s.g7NoLose||[]).some(x=>x.p===who))policies.push(`${who?'相手':'自分'}は次の自分のターンのはじめまで終極宣言でゲームに負けない`);
  if((s.g12NoLose||[]).some(x=>x.p===who&&x.turn===s.turn))policies.push(`${who?'相手':'自分'}はこのターン、ダイハードの効果でゲームに負けない`);
  if(s.players[1-who].battle.some(x=>x.tapped&&effectiveCard(x,s).bairas))policies.push(`${who?'相手':'自分'}はバイラス・カースドによりS・トリガーを使えない`);
  if(s.players[who].entryLimitThisTurn)policies.push(`${who?'相手':'自分'}のこのターンの登場：${Math.min(s.players[who].enteredThisTurn||0,1)} / 1体`);
 }
 if(ui.tabletop){
  const field=who=>{const p=s.players[who],own=who===0,visible=!own&&!ui.spectator?visibleOpponentHand(s,0).length:0,utilities=(ui.guide?guideUtilityHTML:tabletopUtilityHTML)({own,deckCount:p.deck.length,graveCount:p.grave.length,graveArt:p.grave.length?art(p.grave.at(-1).cardId,{artId:p.grave.at(-1).artId}):'',graveAction:`data-action="zone-detail" data-player="${who}" data-zone="grave"`});
   const heading=`<div class="play-player tabletop-player" data-visual-key="player:${who}">${ui.guide?'':`<strong>${esc(own&&!ui.spectator&&ui.nickname||p.name)}</strong>`}<span>手札 ${p.hand.length}${own||ui.spectator||visible?'':'・非公開'}</span>${visible?`<button data-action="zone-detail" data-player="${who}" data-zone="hand">公開手札 ${visible}枚</button>`:''}${specialZones(p,who)}${!own&&playerAttack?`<button class="direct-attack" data-action="battle-step" data-index="${playerAttack.id}">${icon('battle',14)} 相手へ攻撃</button>`:''}${own&&m.human&&m.actions.some(a=>a.kind==='hyper')?'<button class="field-hyper-button" data-action="manual-hyper-methods">ハイパー化</button>':''}</div>`;
   return (ui.guide?guideFieldHTML:tabletopFieldHTML)({showHelp:ui.guideHelp,own,mana:mana(p,who),shields:shields(p,who),creatures:creatures(p,who),utilities,heading,count:p.battle.length});};
  return `<div class="play-board tabletop-board${ui.guide?' guide-board':''}">${field(1)}<div class="board-divider"><b>VS</b></div>${field(0)}</div>${policies.length?`<details class="play-policies"><summary>適用中の制限・効果 ${policies.length}</summary><ul>${policies.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>`:''}`;
 }
 return `<div class="play-board"><section class="opponent-field"><aside class="expanded-side" aria-label="相手の枚数と操作"><div class="play-player" data-visual-key="player:1"><span class="player-avatar">${ui.spectator?'CPU 2':'AI'}</span><strong>${esc(s.players[1].name)}</strong><small>${ui.spectator?'CPU 2':'相手'}</small>${specialZones(s.players[1],1)}<button class="field-overview-button" data-action="manual-field" data-player="1" aria-label="相手の場を拡大して見る">場 ${s.players[1].battle.length} ↗</button>${playerAttack?`<button class="direct-attack" data-action="battle-step" data-index="${playerAttack.id}">${icon('battle',14)} ${s.players[1].shields.length?'相手へ攻撃':'ダイレクトアタック'}</button>`:''}</div>${resources(s.players[1],1)}${shields(s.players[1],1)}</aside>${inlineMana?mana(s.players[1],1):''}${creatures(s.players[1],1)}</section><div class="board-divider"><span>DUEL MASTERS</span><b>VS</b><span>DECK LAB</span></div><section class="own-field">${creatures(s.players[0],0)}<aside class="expanded-side" aria-label="自分の枚数と操作"><div class="play-player ${destinations.includes('spell')?'hand-spell-target':''}" data-visual-key="player:0"><span class="player-avatar mine">${ui.spectator?'CPU 1':'YOU'}</span><strong>${esc(!ui.spectator&&ui.nickname||s.players[0].name)}</strong><small>${ui.spectator?'CPU 1':ui.nickname?esc(s.players[0].name):'自分'}</small>${specialZones(s.players[0],0)}${m.human&&m.actions.some(a=>a.player===0&&a.kind==='hyper')?'<button class="field-hyper-button" data-action="manual-hyper-methods">ハイパー化</button>':''}<button class="field-overview-button" data-action="manual-field" data-player="0" aria-label="自分の場を拡大して見る">場 ${s.players[0].battle.length} ↗</button></div>${resources(s.players[0],0)}${shields(s.players[0],0)}</aside>${inlineMana?mana(s.players[0],0):''}</section></div>${policies.length?`<details class="play-policies"><summary>${icon('info',14)} 適用中の制限・効果 <b>${policies.length}</b></summary><ul>${policies.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>`:''}`;
}
const flatten=c=>(c.under||[]).flatMap(x=>[x,...flatten(x)]);
function button(a,{primary=false,quiet=false,label=null}={}){return `<button class="btn ${primary?'primary':quiet?'ghost':''}" data-action="battle-step" data-index="${a.id}" data-focus-key="action-${a.kind}-${a.id}">${esc(label||a.label)}</button>`;}
export function spectatorHandHTML(s,ui,{art},desktop=false){
 const player=ui.spectatorHand===1?1:0,hand=s.players[player].hand,cue=ui.aiPlayback?.cue;
 const acting=cue?.stage==='before'&&cue.handIndex>=0?cue.actor:null;
 return `<section class="${desktop?'manual-hand':'hand-shelf'} spectator-hands" aria-label="CPU ${player+1}の手札"><div class="hand-shelf-head"><strong>CPU ${player+1}の手札 <b>${hand.length}</b></strong><div class="spectator-hand-tabs" role="group" aria-label="手札を切り替える">${[0,1].map(p=>`<button type="button" data-action="spectator-hand" data-player="${p}"${p===acting?' class="watch-hand-turn"':''} aria-pressed="${p===player}">CPU ${p+1}</button>`).join('')}</div><small>タップで能力を見る</small></div><div class="hand-shelf-row"><div class="hand-shelf-cards">${hand.map((x,index)=>`<button class="hand-shelf-card${acting===player&&cue.handIndex===index?' watch-hand-pick':''}" data-action="card-detail" data-id="${esc(x.cardId)}" aria-label="${esc(card(x).name)}の能力を見る"><span class="hand-shelf-art">${art(x.cardId,{artId:x.artId})}</span><span class="hand-shelf-cost">${playFaces(card(x)).map(f=>esc(number(f.cost))).join(' / ')}</span><strong>${esc(card(x).name)}</strong></button>`).join('')||'<p class="hand-shelf-empty">手札はありません</p>'}</div></div></section>`;
}
function handHTML(s,ui,m,{art,icon}){
 if(ui.mobile)return '';
 if(ui.spectator)return spectatorHandHTML(s,ui,{art},true);
 const open=true;
 const pane=pageWindow(s.players[0].hand,ui.handPage,ui.handPageSize||6),shown=ui.mobile?pane.items:s.players[0].hand;
 return `<div class="manual-hand"><div class="hand-heading"><strong>手札 <b>${s.players[0].hand.length}</b></strong><small>${m.human&&!s.decision?'カードを選んで操作':'自分だけが見られます'}</small>${open?'<span class="hand-swipe-hint">左右にスワイプ</span>':''}</div>${open?`<div class="manual-hand-cards" style="--desktop-hand-cols:${Math.min(6,Math.max(1,shown.length))}">${shown.map(x=>{const selectable=m.human&&m.actions.some(a=>a.uid===x.uid&&(a.kind==='play'||a.kind==='charge'||a.kind==='mugenStart'||a.kind==='galaxyShield'||a.kind==='pandora'));
 const c=card(x),selected=ui.hand===x.uid;
 const quick=selectable&&!s.decision&&!ui.beginnerPractice&&!ui.choiceReview&&!ui.attackChoice&&ui.confirm==null&&!selected?quickHandMove(s.phase,m.actions,x.uid,c):null;
 return handTile({classes:`manual-hand-card ${selected?'is-selected':''} ${selectable?'is-playable':''}`,name:c.name,uid:x.uid,quick,prompt:ui.nextActionPrompt,
  inspect:`data-action="hand-card" data-uid="${esc(x.uid)}" data-focus-key="hand-${esc(x.uid)}" aria-pressed="${selected}" aria-label="手札の${esc(c.name)}${selectable?'・選択可能':''}"`,
  body:`${art(x.cardId,{artId:x.artId})}<span class="hand-cost-mobile" aria-hidden="true">${esc(c.cost)}</span><strong>${esc(c.name)}</strong>`,
  badge:operationBadge({selected,available:selectable,kind:s.phase==='charge'?'charge':'use'})});}).join('')||'<div class="empty-hand">手札はありません</div>'}</div>${ui.mobile?pagingHTML(pane,'manual-hand-page'):''}`:''}</div>`;
}
const choiceStamp=s=>JSON.stringify([s.turn,s.active,s.actions,s.phase,s.decision]);
export function prepareManualChoiceReview(s,a){return {action:structuredClone(a),stamp:choiceStamp(s),token:globalThis.crypto.randomUUID()};}
export function manualChoiceReviewAction(s,ui,actions=getLegalActions(s)){const r=ui.choiceReview;if(!r)return null;return r.stamp===choiceStamp(s)?actions.find(a=>JSON.stringify(a)===JSON.stringify(r.action))||null:null;}
export function manualSelectionScope(s){return selectionProgressScope(selectionProgressModel(s,0));}
export function manualChoiceNeedsReview(s,a,actions=getLegalActions(s)){
 if(!s.decision||s.decision.player!==0||s.decision.type==='manaPayment')return false;
 const d=s.decision,progress=selectionProgressModel(s,0,actions),value=d?.choices?.[a.choice]?.value,positive=choiceSelectionModel(s,{},actions).positive.some(x=>x.id===a.id);
 const target=!!(choiceOrigin(s,a)||a.targets?.length||a.target||a.shield||a.shields?.length||a.cardId);
 return targetChoiceNeedsReview(a,progress,{decision:true,onlyAction:actions.length===1&&actions[0].id===a.id,target,removing:!!value?.removeUid,quiet:!positive});
}
function choiceReviewHTML(s,ui,m){
 const a=manualChoiceReviewAction(s,ui,m.actions);if(!a)return '';
 const nativeProgress=selectionProgressModel(s,0,m.actions),progress=nativeProgress?{...nativeProgress,count:nativeProgress.count+1,remaining:0,autoCommit:false,selected:[...nativeProgress.selected,{uid:'pending',label:a.label}]}:null;
 return `<section class="battle-flow choice-review" aria-label="選択内容を確認"><div class="battle-flow-scroll">${selectionProgressHTML(progress,{context:m.context})}${m.source?`<p class="effect-origin">発動元　${esc(card(m.source).name)}</p>`:''}<p>最後に選んだ内容</p><strong>${esc(a.label)}</strong><p>まだ実行していません。内容を確認して確定してください。</p></div><div class="battle-flow-footer">${confirmationSummaryHTML({name:a.label})}<button class="btn primary battle-flow-confirm" data-action="manual-confirm-choice" data-index="${a.id}" data-review="${esc(ui.choiceReview.token)}">この内容で確定</button><button class="btn" data-action="manual-cancel-choice" data-review="${esc(ui.choiceReview.token)}">選び直す</button></div></section>`;
}
function choicesHTML(s,ui,m,h){
 if(s.decision?.type==='manaPayment')return manaPaymentHTML(s,m.actions,h,ui);
 if(manualChoiceReviewAction(s,ui,m.actions))return choiceReviewHTML(s,ui,m);
 const progress=selectionProgressModel(s,0,m.actions);
 const numeric=s.decision?.task?.op==='g34_NoelSubscribers2749';
 const {positive,quiet,origins,multiple,origin,query,filtered}=numeric?{positive:m.actions,quiet:[],origins:[],multiple:false,origin:'all',query:'',filtered:m.actions}:choiceSelectionModel(s,ui,m.actions),size=Number.isSafeInteger(ui.choicePageSize)?Math.max(1,Math.min(20,ui.choicePageSize)):4,pane=pageWindow(filtered,ui.choicePage,size),shown=ui.mobile&&!numeric?pane.items:filtered;
 const task=s.decision?.task,peek=task?.g1660PublicPeek||task?.g585Peek;
 const rows=peek||(task?.g223Inspect?(task.seen||[]).map((id,i)=>({id,label:task.discard?(task.discardSeen[i]?(task.chooseOne?'選択可能':'捨てさせるカード'):(task.chooseOne?'選択不可':'手札に残るカード')):null})):[]);
 const inspection=(task?.g1660PublicPeek||s.decision?.player===0&&(peek||task?.g223Inspect))?`<div class="stack hand-inspection" aria-label="${peek?'確認したカード':'確認した相手の手札'}">${rows.map(({id,label,artId})=>`<div class="deck-detail-row">${h.art(id,{artId})}<div class="grow"><strong>${esc(card(id).name)}</strong>${label?`<div class="small">${esc(label)}</div>`:''}</div><button class="btn sm" data-action="card-detail" data-id="${esc(id)}" ${artId?`data-art-id="${esc(artId)}"`: ''} aria-label="${esc(card(id).name)}の詳細を見る">詳細</button></div>`).join('')}</div>`:'';
 const originTabs=multiple?`<div class="choice-origin-tabs" role="group" aria-label="出す場所・選ぶ場所"><button class="btn" data-action="manual-choice-origin" data-origin="all" aria-pressed="${origin==='all'}">すべて ${positive.length}</button>${origins.map(z=>`<button class="btn" data-action="manual-choice-origin" data-origin="${z.id}" aria-pressed="${origin===z.id}">${z.label} ${z.count}</button>`).join('')}</div>`:'';
 return `<section class="battle-flow"><div class="battle-flow-scroll">${s.decision?.task?.op==='g9Number'?`<label class="choice-search">宣言する数字<input id="manual-number" class="field" inputmode="numeric" placeholder="${task.minNumber??0}以上の整数、または∞" aria-label="宣言する数字"></label><button class="btn primary" data-action="manual-number-submit" data-index="${m.actions[0].id}">入力した数字を宣言</button>`:''}${m.source?`<div class="resolving-card"><span class="choice-source-art">${h.art(card(m.source).referenceId||m.source)}</span><div><small>効果の発動元</small><strong>${esc(card(m.source).name)}${card(m.source).copyOf?` / ${esc(card(card(m.source).copyOf).name)}の能力`: ''}</strong></div><button class="icon-btn" data-action="card-detail" data-id="${esc(card(m.source).copyOf||m.source)}" aria-label="解決中の能力を見る">${h.icon('info',18)}</button></div>`:''}${selectionProgressHTML(progress,{context:m.context})}${inspection}${originTabs}${m.source&&positive.some(a=>a.target||a.targets?.length||a.shield)?'<p class="effect-target-label">対象を選択</p>':''}${!numeric&&ui.mobile&&pane.pages>1?`<p class="battle-choice-range" role="status">候補 ${pane.index*size+1}〜${pane.index*size+shown.length} / ${filtered.length}件</p>`:''}${!numeric&&positive.length>8?`<label class="choice-search">${h.icon('search',16)}<input id="manual-choice-search" type="search" value="${esc(ui.filter||'')}" placeholder="選択肢をカード名で絞り込む" aria-label="選択肢を絞り込む"></label>`:''}<div class="manual-choices${numeric?' external-number-choices':''}">${shown.map(a=>{const c=actionCard(s,a),detail=choiceDetailCard(s,a),zone=sourceZone(s,a),summary=choiceEffectSummary(s,a);return `<div class="choice-row"><button class="choice-card" data-action="battle-step" data-index="${a.id}" data-focus-key="action-${a.kind}-${a.id}">${c?`<span class="choice-thumb">${h.art(c.id,{artId:c.artId})}</span>`:`<span class="choice-symbol">${h.icon(['judgeAgain','useRamp','useTrigger','declareDDD'].includes(a.kind)?'bolt':'check',19)}</span>`}<span class="choice-copy">${zone?`<small>${zone}${a.cost!=null?' · '+a.cost+'マナ':''}</small>`:''}<strong>${esc(a.label)}</strong>${summary?`<span class="choice-effect-summary">${esc(summary)}</span>`:''}</span>${h.icon('chevron',14)}</button>${detail?`<button type="button" class="btn choice-detail" data-action="manual-choice-detail" data-index="${a.id}" data-context="${esc(m.context)}" data-focus-key="choice-detail-${a.kind}-${a.id}" aria-label="${esc(a.label)}の詳細を見る">詳細</button>`:''}</div>`;}).join('')||(!query?(origin==='all'?'':`<p class="small">${originLabels[origin]}から選べる候補はありません。</p>`):`<p class="small">一致する選択肢がありません。<button class="details-link" data-action="manual-clear-filter">絞り込みを解除</button></p>`)}</div>${ui.mobile&&!numeric?pagingHTML(pane,'manual-choice-page'):''}</div>${selectionFinishHTML(progress,{context:m.context})}${quiet.some(a=>a.id!==progress?.finishAction?.id)?`<div class="manual-secondary battle-action-bar">${quiet.filter(a=>a.id!==progress?.finishAction?.id).map(a=>button(a,{quiet:true})).join('')}</div>`:''}</section>`;
}
function resultStatsHTML(r){
 if(!r)return '';
 return `<section class="manual-result-record" aria-label="この相手との戦績"><small class="result-opponent">対 ${esc(r.opponentName)}</small><div class="result-score"><span>この相手との通算</span><strong>${r.wins}勝 ${r.losses}敗${r.draws?` ${r.draws}引き分け`:''}${r.unresolved?` · 未決着 ${r.unresolved}戦`:''}</strong><small>${r.games}戦 · 勝率 ${r.winRate===null?'—':r.winRate+'%'}</small></div><div class="result-deck"><span>このデッキで ${r.deckWins}勝 ${r.deckLosses}敗${r.deckDraws?` ${r.deckDraws}引き分け`:''}</span><small>${esc(r.deckName)}</small></div>${r.review?`<details><summary>次の対戦へのヒント</summary><p>${esc(r.review)}</p></details>`:''}</section>`;
}
function tournamentContinuationHTML(ui){return `${ui.tournamentNextMatch?'<button class="btn primary" data-action="tournament-watch-next">次の試合を観戦</button>':''}<button class="btn" data-action="tournament-return">トーナメント表へ</button>`;}
function tournamentObservationNoteHTML(ui){if(!ui.tournament||ui.tournamentExhibition)return '';return ui.tournamentChampion?`<p class="tournament-observation-note">大会優勝：${esc(ui.tournamentChampion)}</p>`:ui.tournamentAwaitingHuman?'<p class="tournament-observation-note">次は自分の試合です。トーナメント表から開始できます。</p>':ui.tournamentNextMatch&&ui.tournamentAutoWatch?`<p class="tournament-observation-note">${ui.aiPlayback?.paused?'一時停止中のため、次の試合は自動で始めません。':ui.aiPlayback?.hasNext?'処理の表示が終わると、次のCPU戦を連続観戦します。':'3秒後に次のCPU戦を観戦します。'}</p><button class="btn sm" data-action="tournament-auto-watch" aria-pressed="true">連続観戦を止める</button>`:'';}
function tournamentMatchStripHTML(ui){if(!ui.tournamentTitle)return '';return `<div class="tournament-match-strip"><strong>${esc(ui.tournamentTitle)}${ui.tournamentExhibition?' · 再対戦':''}</strong>${ui.spectator&&!ui.tournamentExhibition?`<button type="button" data-action="tournament-auto-watch" aria-pressed="${!!ui.tournamentAutoWatch}">連続観戦 ${ui.tournamentAutoWatch?'ON':'OFF'}</button>`:''}</div>`;}
function nextTurnMenuHTML(s,ui,m,h){
 const attack=s.phase==='attack',legalAttackers=new Set(m.actions.filter(a=>a.kind==='attack').map(a=>a.uid)),cards=attack?s.players[0].battle.filter(x=>legalAttackers.has(x.uid)):s.players[0].hand;
 const next=m.actions.find(a=>a.kind===(s.phase==='charge'?'skipCharge':s.phase==='main'?'toAttack':'endTurn'));
 const label=s.phase==='charge'?'マナを置かずに進む':s.phase==='main'?nextBattlePhaseLabel(hasOwnCreatures(s)):'ターンを終了する';
 return `<section class="battle-flow next-turn-menu"><div class="battle-flow-scroll">${attack&&!cards.length?'':`<p>${attack?'攻撃するカードを選んでください。攻撃先は次に確認します。':'手札を選ぶと、使い方や必要なマナを確認できます。'}</p>`}<div class="next-turn-cards">${cards.map(x=>{const c=card(x),use=attack?null:handCardModel(s,x.uid,preferredHandFace(s,x.uid,m.actions),m.actions);return `<button class="btn next-turn-card" aria-label="${esc(c.name)}を選ぶ" data-action="${attack?'manual-next-attacker':'hand-card'}" data-token="${esc(ui.nextActionPrompt?.token)}" data-player="0" data-uid="${esc(x.uid)}"><span>${h.art(x.cardId,{artId:x.artId})}</span><span><strong>${esc(c.name)}</strong><small>${esc(attack?'攻撃先を選ぶ':use?.status||'カードを確認')}</small></span></button>`;}).join('')||`<p>${attack?m.attackGuide.summary:'手札はありません。'}</p>`}</div>${s.phase==='main'?['grave','mana'].filter(zone=>m.actions.some(a=>a.kind==='play'&&a.origin===zone)).map(zone=>`<button class="btn full" data-action="zone-detail" data-player="0" data-zone="${zone}">${zone==='grave'?'墓地':'マナ'}から使う</button>`).join(''):''}</div><div class="battle-flow-footer">${next?`<button class="btn primary" data-action="manual-next-step" data-token="${esc(ui.nextActionPrompt?.token)}" data-index="${next.id}">${esc(label)}</button>`:'<p>必要な処理があるため、今はターンを終了できません。</p>'}<button class="btn" data-action="manual-next-all" data-context="${esc(m.context)}">その他の使える操作</button><button class="btn" data-action="manual-panel-toggle">${manualBoardReturnLabel(s,ui,m)}</button></div></section>`;
}
function mainActions(s,ui,m,h){
 if(ui.beginnerPractice?.complete)return `<div class="manual-result"><strong>練習できました！</strong><p>${esc(ui.beginnerPractice.instruction)}</p><button class="btn" data-action="practice-reset">もう一度練習する</button><button class="btn" data-action="beginner-menu">レッスンの一覧へ</button></div>`;
 if(m.human&&s.decision?.externalFact2742===true)return `<p class="notice">実際の状況を確認して入力してください。CPUが結果を自動で決めることはありません。</p>${choicesHTML(s,ui,m,h)}`;
 const home=gameFinished(s)?`<button class="btn result-home" data-action="nav" data-view="home">${h.icon('home',16)}ホームに戻る</button>`:'';
 const verdict=s.winner===0?'win':s.winner===1?'loss':'draw';
 const milestone=ui.firstVictory&&s.winner===0?'<strong class="lab-first-win">初勝利おめでとう！</strong>':'';
 const tryAnother=ui.firstFinish&&ui.trial&&s.winner===0;
 const suggestion=ui.firstFinish&&ui.trial?'<p class="small">'+(s.winner===0?'次は別の練習デッキで挑戦。違う戦い方を試せます。':'「もう一度対戦」で、今度は序盤に使えるカードを手札に残してみよう。')+'</p>':'';
 const receipt=ui.labResult?`<div class="lab-rank-receipt">${esc(ui.labResult)}</div>`:'';
 const watchSave=ui.spectator&&!ui.tournament&&gameFinished(s)?`<details class="finish-review" data-fold="watch-decks"><summary>観戦したデッキを保存</summary>${s.players.map((player,i)=>`<button class="btn full" data-action="watch-copy" data-id="${i}">CPU ${i+1} ・ ${esc(player.name)}</button>`).join('')}</details>`:'';
 const finish=gameFinished(s)?watchSave+finishHTML(s,{nickname:ui.nickname,avatars:ui.avatars,art:h.art,lookup:card,spectator:ui.spectator,review:ui.duelReview,headline:ui.duelHeadline}):'';
 const highlightShare=ui.shareResult&&(ui.endurance?.record||s.challenge&&s.winner===0);
 const shareCTA=highlightShare?'<button class="btn full" data-action="share-result">'+(ui.endurance?.record?'自己ベスト':'撃破記念')+'の画像をシェア</button>':'';
 const reviewButton=ui.reviewAvailable?'<button class="btn full" data-action="postgame-review">対戦の振り返り・改善案</button>'+(ui.shareResult&&!highlightShare?'<button class="btn sm" data-action="share-result">結果を共有</button>':''):'';
 const review=shareCTA+(ui.resultStats||reviewButton?`<details class="finish-review" data-fold="finish-review"><summary>戦績・振り返り・改善案</summary>${resultStatsHTML(ui.resultStats)}${reviewButton}</details>`:'');
 if(gameFinished(s)&&ui.endurance){
  const {wins,best,ended,next,error}=ui.endurance;
  const trophy=!error&&s.winner===0&&ui.endurance.record&&wins!==100?
   '<div class="journey-award" role="status">自己ベスト更新　'+wins+'連勝'+(ui.endurance.improvement&&wins>ui.endurance.improvement?'（＋'+ui.endurance.improvement+'）':'')+'</div>':!error&&s.winner===0&&wins===100?'<div class="journey-award" role="status">100連勝達成！</div>':'';
  const title=error?'記録を保存できませんでした':ended?'挑戦終了 ・ '+wins+'連勝':s.winner===0?wins+'連勝！':outcomeLabel(s);
  return `<div class="manual-result" data-verdict="${verdict}">${milestone}${suggestion}${receipt}${trophy}<strong>${esc(title)}</strong>
   ${finish}
   <p>${error?'空き容量を確保してください。':ended?'自己ベスト　'+best+'連勝':s.winner===0?'次の相手　'+esc(next):'連勝を維持します。次の相手　'+esc(next)}</p>
   <div class="manual-secondary">
   ${error?'<button class="btn primary" data-action="endurance-retry">保存を再試行</button>':ended?'':`<button class="btn primary" data-action="endurance-next">${s.winner===0?'第'+(wins+1)+'戦に進む':'再試合'}</button>`}
   <button class="btn" data-action="end-battle">${ended?'記録を見る':'連勝チャレンジに戻る'}</button>
   <button class="btn" data-action="manual-replay">記録を見返す</button>${home}</div>${review}</div>`;
 }
 if(gameFinished(s)&&s.winner===null)return `<div class="manual-result" data-verdict="${verdict}">${milestone}${suggestion}${receipt}<strong>${outcomeLabel(s)==='再試合'?'再試合が必要です':outcomeLabel(s)}</strong>${finish}${ui.strongestCPU?`<p>最強CPU戦の通算：${ui.strongestRecord?.wins||0}勝 ${ui.strongestRecord?.losses||0}敗${ui.strongestRecord?.draws?` ${ui.strongestRecord.draws}引き分け`:''}</p>`:''}<div class="manual-secondary"><button class="btn primary" data-action="battle-rematch">同じデッキで再試合</button>${ui.offline?'<button class="btn" data-action="end-battle">大会・新弾デッキに戻る</button>':''}${ui.tournament?'<button class="btn" data-action="tournament-return">トーナメント表へ</button>':''}${home}</div>${review}</div>`;
 if(ui.spectator)return gameFinished(s)?`<div class="manual-result"><strong>CPU ${s.winner+1}の勝利！</strong><p>${esc(s.players[s.winner].name)}</p>${finish}${ui.tournamentExhibition?'<p>再対戦のため、大会の結果は変更しません。</p>':''}${tournamentObservationNoteHTML(ui)}<div class="manual-secondary${ui.tournament?'':' spectator-result-actions'}">${ui.tournament?tournamentContinuationHTML(ui):'<button class="btn primary" data-action="battle-again">もう一度観戦</button><button class="btn" data-action="spectator-setup">デッキを選び直す</button>'}<button class="btn" data-action="manual-replay">記録を見返す</button>${home}</div></div>`:`<div class="manual-wait"><span class="running-dot"></span><div><strong>CPU ${((s.decision?.player??s.active)+1)}の対戦を観戦中</strong><small>手札を切り替えたり、ログで行動を確認できます。</small></div></div>`;
 if(gameFinished(s)&&ui.strongestCPU)return `<div class="manual-result" data-verdict="${verdict}">${milestone}${suggestion}${receipt}<strong>${s.winner===0?'最強CPU撃破！':'最強CPU戦 終了'}</strong>${finish}<p>最強CPU戦の通算：${ui.strongestRecord?.wins||0}勝 ${ui.strongestRecord?.losses||0}敗</p>${s.winner===0?`<p role="status">${ui.strongestPreparing?'CPUが対策を改良中です。':ui.strongestImproved?'CPUの対策デッキを改良しました。':'次の対戦に向けてCPUの対策を見直します。'}</p>`:''}<div class="manual-secondary"><button class="btn primary" data-action="strongest-rematch" ${ui.strongestPreparing?'disabled aria-busy="true"':''}>${ui.strongestPreparing?'CPUデッキを改良中…':s.winner===0?(ui.strongestImproved?'改良したCPUにもう一度挑戦':'CPUを改良してもう一度挑戦'):'もう一度挑戦'}</button><button class="btn" data-action="strongest-setup">デッキを変えて再構築</button><button class="btn" data-action="manual-replay">記録を見返す</button>${home}</div>${review}</div>`;
 if(gameFinished(s))return `<div class="manual-result" data-verdict="${verdict}">${milestone}${suggestion}${receipt}${s.winner===0&&s.challenge?`<strong>${challengeKind(s.challenge.heroId)}撃破！</strong>`:''}${finish}<div class="manual-secondary">${ui.ranked?'<button class="btn primary" data-action="lab-rank">次のランク戦へ</button><button class="btn" data-action="end-battle">対戦メニューへ</button>':ui.tournament?tournamentContinuationHTML(ui):'<button class="btn'+(tryAnother?'':' primary')+'" data-action="battle-again">もう一度対戦</button>'+(ui.trial?'<button class="btn'+(tryAnother?' primary':'')+'" data-action="trial-next">別の練習デッキで対戦</button>':'<button class="btn" data-action="manual-change-deck">デッキを変えて挑戦</button>')+(ui.trial?'<button class="btn" data-action="trial-edit">このデッキを編集してみる</button>':'<button class="btn" data-action="manual-random-opponent">ランダムな相手と対戦</button>')}<button class="btn" data-action="manual-replay">記録を見返す</button>${ui.offline?'<button class="btn" data-action="end-battle">大会・新弾デッキに戻る</button>':''}${s.challenge?'<button class="btn" data-action="end-battle">'+challengeKind(s.challenge.heroId)+'を選ぶ</button>':''}${home}</div>${review}</div>`;
 if(!m.human)return `<div class="manual-wait"><span class="running-dot"></span><div><strong>相手AIが考えています</strong><small>盤面を見ながら待ちましょう。</small></div></div>`;
 if(ui.confirm!==null){const a=m.actions.find(a=>a.id===ui.confirm&&a.kind==='endTurn');if(a)return `<section class="battle-flow end-turn-review"><div class="battle-flow-scroll">${turnActionGuideHTML('end',{attackCount:legalAttackerCount(m.actions)})}<strong>まだ攻撃できるクリーチャーがいます</strong><p>攻撃せずにターンを終了しますか？</p></div><div class="battle-flow-footer"><button class="btn primary" data-action="manual-confirm-end" data-review="${esc(ui.endReviewToken||'')}" data-context="${esc(m.context)}" data-index="${a.id}">ターンを終了する</button><button class="btn" data-action="manual-cancel-end" data-review="${esc(ui.endReviewToken||'')}" data-context="${esc(m.context)}">攻撃に戻る</button></div></section>`;}
 if(m.attackChoice){const route=attackRoute(s,ui);return `<section class="battle-flow attack-preview-review" aria-label="攻撃内容を確認"><div class="battle-flow-scroll">${turnActionGuideHTML('attack')}<small>攻撃先を確認</small><strong>${esc(route.from.label)}<span>→ ${esc(route.to.label)}</span></strong><p>まだ攻撃していません。相手を確認してから確定してください。</p></div><div class="battle-flow-footer">${confirmationSummaryHTML({name:route.from.label,detail:'→ '+route.to.label})}<button class="btn primary battle-flow-confirm" data-action="manual-confirm-attack" data-index="${m.attackChoice.id}" data-context="${esc(m.context)}" data-review="${esc(ui.attackReviewToken||'')}">この相手に攻撃する</button><button class="btn" data-action="manual-cancel-attack" data-context="${esc(m.context)}" data-review="${esc(ui.attackReviewToken||'')}">選び直す</button></div></section>`;}

 if(ui.nextActionMenu&&!s.decision)return nextTurnMenuHTML(s,ui,m,h);
 if(s.decision)return `${['g13_Murder','g37DarkMasters'].includes(s.decision.task?.op)?'<button class="btn full" data-action="zone-detail" data-player="1" data-zone="hand">相手の手札を見る</button>':''}${choicesHTML(s,ui,m,h)}`;
 const libraryActions=m.actions.filter(a=>a.kind==='libraryDraw1829');
 const libraryHTML=libraryActions.length?`<div class="manual-secondary" aria-label="マナの起動能力">${libraryActions.map(a=>button(a)).join('')}</div>`:'';
 if(s.phase==='charge'){
  const charge=chargeGuide(m.actions,s.players[0].grave,ui.hand);
  const a=charge.chosen,skip=m.actions.find(a=>a.kind==='skipCharge'),grave=m.actions.filter(a=>a.kind==='charge'&&a.origin==='grave');
  return `<section class="battle-flow charge-flow"><div class="battle-flow-scroll">${turnActionGuideHTML('charge',{charge,name:m.hand?card(m.hand).name:''})}${libraryHTML}${selectedHandHTML(s,m,h)}${grave.length?`<details class="manual-secondary"><summary>墓地からマナに置く（${grave.length}枚）</summary><div class="manual-secondary">${grave.map(a=>button(a)).join('')}</div></details>`:''}</div><div class="battle-flow-footer">${charge.hand?`<button class="btn primary" data-action="battle-step" data-index="${a?.id??''}" ${a?'':'disabled'}>${a?'このカードをマナに置く':'手札からマナに置くカードを選ぶ'}</button>`:''}${button(skip,{quiet:true,label:'マナを置かずに進む'})}</div></section>`;
 }
 if(s.phase==='main'){
  const plays=m.actions.filter(a=>a.uid===ui.hand&&(a.kind==='play'||a.kind==='mugenStart'||a.kind==='galaxyShield'||a.kind==='pandora')),extra=m.actions.filter(a=>(a.kind==='play'&&a.alternative!=='rinne'&&['mana','grave','deck','extra','battle'].includes(a.origin))||(a.kind==='mugenStart'&&a.uid!==ui.hand)||a.kind==='pandora'&&a.origin!=='hand'||a.kind==='crossGear'||a.kind==='duelist1367'),hypers=m.actions.filter(a=>a.kind==='hyper'),next=m.actions.find(a=>a.kind==='toAttack');
  const manaRows=manaSummonModel(s),manaReady=manaRows.filter(r=>r.actions.length).length,grave=graveSummonModel(s,0,m.actions);
  const rinne=m.rinne.length?`<div class="manual-primary" role="group" aria-label="輪廻∞">${m.rinne.map(a=>rinneActionHTML(a,m.context)).join('')}</div>`:'';
  const stayHTML=m.actions.some(a=>a.g2721StayBurst)?`<div class="manual-secondary" aria-label="ステイ・バースト">${m.actions.filter(a=>a.g2721StayBurst).map(a=>button(a,{label:a.label})).join('')}</div>`:'';
  return `${turnActionGuideHTML('main',{name:m.hand?card(m.hand).name:'',hasCreatures:hasOwnCreatures(s)})}${libraryHTML}${stayHTML}${grave?`<button class="btn full manual-mana-summon-entry" data-action="zone-detail" data-player="0" data-zone="grave">${grave.ready?'墓地から使う（'+grave.ready+'枚使用可能）':'墓地からの召喚条件を確認'}</button>`:''}${manaRows.length?`<button class="btn full manual-mana-summon-entry" data-action="zone-detail" data-player="0" data-zone="mana">${manaReady?'マナから使う（'+manaReady+'枚使用可能）':'マナからの召喚条件を確認'}</button>`:''}${m.hand||!m.rinne.length?selectedHandHTML(s,m,h):''}${rinne}${hypers.length?`<div class="manual-hyper-actions" aria-label="ハイパー化">${hypers.map(a=>button(a,{label:a.label})).join('')}</div>`:''}<div class="manual-primary${rinne?' mt8':''}">${plays.map(a=>{const label=a.auraHost1811!==undefined?a.label:a.kind==='galaxyShield'?a.label:a.alternative==='hyperEnergy'?a.label:a.alternative==='g167Craft'?a.label:a.alternative==='sasage'?a.label+' · '+a.cost+'マナ':a.kind==='pandora'?'パンドラ・シフトで超次元へ · 2マナ':a.freeSummon?a.freeSummon+'で召喚':a.alternative==='gio'?'手札を公開して軽減する':a.alternative==='snow'?'スノーフェアリー5体を捨てて使う':a.kind==='mugenStart'?mugenUseLabel(a):`${playFaces(card(a.cardId))[a.face||0].type==='spell'?'呪文を使う':playFaces(card(a.cardId))[a.face||0].type==='gear'?'ジェネレートする':playFaces(card(a.cardId))[a.face||0].type==='seed'?'タマシードを使う':playFaces(card(a.cardId))[a.face||0].type==='duelist'?'デュエリストを使う':'召喚する'} · ${a.cost??4}マナ${card(a.cardId).spellFace?`（${card(a.cardId).spellFrontName?playFaces(card(a.cardId))[a.face||0].name:a.face===1?'呪文側':'クリーチャー側'}）`:''}`;return handEvolutionButtonHTML(s,a,h,label,`action-${a.kind}-${a.id}`)||button(a,{primary:true,label});}).join('')}${button(next,{quiet:true,label:nextBattlePhaseLabel(hasOwnCreatures(s))+' →'})}</div>${extra.length&&ui.mobile?`<button class="btn full manual-extra-button" data-action="manual-extra-methods">場・山札・マナ・墓地などから使う (${extra.length})</button>`:extra.length?`<details class="manual-extra"><summary>場・山札・マナ・墓地などから使う <b>${extra.length}</b></summary><div class="manual-secondary">${extra.map(a=>button(a)).join('')}</div></details>`:''}`;
 }
 const attacks=m.actions.filter(a=>a.kind==='attack'&&a.uid===m.attacker),end=m.actions.find(a=>a.kind==='endTurn');
 return `<section class="battle-flow attack-flow"><div class="battle-flow-scroll">${turnActionGuideHTML(m.attackGuide.stage)}${m.attacker?`<div class="selected-attacker"><span>${h.icon('battle',20)}</span><div><small>攻撃するクリーチャー</small><strong>${esc(card(s.players[0].battle.find(x=>x.uid===m.attacker)).name)}</strong></div><button class="btn ghost" data-action="manual-clear-attacker">選び直す</button></div><div class="manual-attack-targets">${ui.mobile?`<button class="btn" data-action="manual-target-list">攻撃先を一覧から選ぶ (${attacks.length})</button>`:attacks.map(a=>button(a,{primary:a.target==='player'})).join('')}</div>`:m.attackGuide.stage==='attack'?'<p class="manual-instruction">盤面の「攻撃可」のカードをタップしてください。</p>':''}${m.actions.some(a=>a.kind==='dynamo2135')?`<div class="manual-secondary" aria-label="ダイナモ">${m.actions.filter(a=>a.kind==='dynamo2135').map(a=>button(a)).join('')}</div>`:''}${m.actions.some(a=>a.kind==='tapAbility')?`<div class="manual-secondary" aria-label="タップ能力">${m.actions.filter(a=>a.kind==='tapAbility').map(a=>button(a,{label:a.label})).join('')}</div>`:''}</div><div class="battle-flow-footer"><p>${m.attackGuide.summary}</p>${end?button(end,{primary:true,label:'ターンを終了する'}):m.attackGuide.stage==='attack'?'<p>攻撃が必要なクリーチャーが残っています。攻撃するカードを選んでください。</p>':'<p>必要な処理があるため、今はターンを終了できません。</p>'}</div></section>`;
}
function selectedHandHTML(s,m,h){if(!m.hand)return '<div class="selection-empty">手札を選ぶと、ここに使い方を表示します。</div>';const c=card(m.hand);return `<div class="selected-hand-info"><span class="selected-card-mini">${h.art(c.id,{artId:m.hand.artId})}</span><div><strong>${esc(c.name)}</strong><small>${esc(selectionHint(s,m.hand))}</small></div><button class="btn ghost" data-action="card-detail" data-id="${esc(c.id)}">能力を見る</button></div>`;}

export function manualScreenHTML(s,ui,{art,icon,displayCard,practice=false,undoCount=0,actionExplanation=null,practiceScenario=null,beginnerCoach=''}={}){
 const commentaryHidden=!!ui.attackChoice||!!ui.logOpen||!!ui.zoomOpen||ui.mobilePanel!=='closed'&&!ui.panelMinimized,commentaryVisible=!!ui.centralCommentary&&!commentaryHidden&&!ui.boardOverview?.active;
 const overviewControl=boardOverviewButtonHTML(ui.boardOverview),nextOverlayVisible=ui.nextPromptEnabled!==false&&!!ui.nextActionPrompt?.model&&!!ui.nextActionPrompt.open&&!ui.nextPromptHidden;
 const m=manualModel(s,ui),h={art,icon,displayCard},latest=s.log.at(-1),latestText=latest?aiResultCues({...aiPublicSnapshot(s),logIndex:s.log.length-1},s,{spectator:!!ui.spectator})[0]?.text:'対戦を開始しました',phase=s.phase;
 const watch=ui.spectator?ui.aiPlayback?.cue:null;
 const watchTitle=watch&&Number.isInteger(watch.actor)?'CPU '+(watch.actor+1)+(watch.moment?' · '+watch.moment:''):'CPU観戦';
 const watchText=watch?[watch.route,watch.text,watch.stage==='before'?watch.reason:null].filter(Boolean).join('　'):latestText;
 const phaseItems=[['charge','1','マナ'],['main','2','召喚・呪文'],['attack','3','攻撃']];
 return `<div class="manual-topbar">${practiceScenario?'<button class="btn" data-action="practice-goal">練習のお題</button>':''}<div class="manual-heading"><span class="live-duel-dot"></span><strong>${ui.duelHeadline|| (ui.endurance?'連勝チャレンジ '+ui.endurance.wins+'連勝':practiceScenario?.beginner?'チュートリアル':ui.strongestCPU?'最強CPU戦':ui.spectator?'CPU観戦':s.challenge?challengeKind(s.challenge.heroId)+'戦':'手動対戦')}</strong><span class="manual-turn">TURN ${displayTurn(s)}</span><span class="manual-practice">${ui.strongestCPU?'特別戦':ui.spectator?'観戦':practice?'練習':'通常'}</span></div><div class="manual-top-tools">${battleViewToggleHTML(ui.tabletop,{guide:ui.guide})}<button class="btn ghost manual-speed-button" data-action="manual-speed" aria-label="AIの速さを変更">AI ${aiSpeedLabel(ui.aiSpeed)}</button>${battleZoomControlsHTML()}<button class="icon-btn manual-options-button" data-action="manual-options" aria-label="対戦メニュー">メニュー</button></div></div>${tabletopStatusHTML({title:`${ui.duelHeadline||(gameFinished(s)?'対戦終了':ui.spectator?watchTitle:ui.endurance?ui.endurance.wins+'連勝・'+(m.human?'あなた':'相手'):m.human?'あなたの操作':'相手の操作')} · TURN ${displayTurn(s)}${ui.aiPlayback?.paused?' · 一時停止':''}${ui.aiPlayback?.total>1?' · '+ui.aiPlayback.position+'/'+ui.aiPlayback.total:''}`,message:commentaryVisible?'実況縮小':ui.spectator?watchText:ui.aiPlayback?.cue?.text||latestText,hint:m.title,compact:true,detailAction:'battle-commentary-toggle',detailLabel:commentaryVisible?'実況縮小':'実況を中央に表示',detailPressed:commentaryVisible,detailCompactLabel:commentaryVisible?'実況縮小':'',tools:`${battleViewToggleHTML(ui.tabletop,{guide:ui.guide})}${aiPlaybackControlsHTML(ui.aiPlayback,{compact:true,includeLog:false,includePause:!m.human||ui.spectator})}<button data-action="manual-log">ログ</button><button data-action="manual-options" aria-label="対戦メニュー">メニュー</button>${mobileDockHTML(s,ui,m,{header:true})}`})}${beginnerCoach}<div class="manual-layout"><section class="manual-stage ${s.decision?.type==='manaPayment'?'mana-payment-open':''} mobile-panel-${esc(ui.mobilePanel||'closed')} ${ui.aiPlayback?.cue?'has-ai-playback':''}"><div class="manual-turnbar ${!m.human&&!gameFinished(s)?'is-opponent':''}"><strong>${gameFinished(s)?'対戦終了':ui.spectator?'CPU '+((s.decision?.player??s.active)+1)+'の操作':m.human?'あなたの操作':'相手の操作'}</strong><ol class="manual-phase">${phaseItems.map(([key,n,title])=>`<li class="${phase===key?'is-current':''}" ${phase===key?'aria-current="step"':''}><b>${n}</b>${title}</li>`).join('')}</ol></div>${ui.tabletop?'':aiPlaybackHTML(ui.aiPlayback)}<div class="manual-board-frame">${tournamentMatchStripHTML(ui)}<div class="manual-board-area" data-tabletop-scroll="board" tabindex="0" role="region" aria-label="対戦の盤面全体">${manualBoardHTML(s,ui,h)}</div>${attackOverlayHTML(attackRoute(s,ui))}${nextActionPromptHTML(ui.nextActionPrompt,{prefix:'manual',context:m.context,hidden:ui.nextPromptEnabled===false||ui.nextPromptHidden||ui.boardOverview?.active,overviewControl})}${centralCommentaryHTML({enabled:ui.centralCommentary,hidden:commentaryHidden||ui.boardOverview?.active,overviewControl:nextOverlayVisible?'':overviewControl,title:`${ui.spectator?watchTitle+(ui.aiPlayback?.total>1?' · 処理 '+ui.aiPlayback.position+'/'+ui.aiPlayback.total:''):m.human?'あなた':'相手'} · TURN ${displayTurn(s)}`,message:ui.spectator?watchText:ui.aiPlayback?.cue?.text||latestText})}</div>${ui.spectator?spectatorHandHTML(s,ui,h):handShelfHTML(s,ui,h)}<div class="manual-console ${ui.panelMinimized?'is-minimized':''}"><div class="manual-guide" role="status" aria-live="polite" tabindex="-1"><div><h2>${battleStateBadgeHTML(gameFinished(s)?'finished':!m.human?'opponent':ui.nextActionPrompt?.model?.effect?'effect':'waiting')} ${esc(m.title)}</h2><p>${esc(ui.spectator&&watch?.reason?watch.reason:m.help)}</p></div>${m.progress?`<strong class="choice-progress">${esc(m.progress)}</strong>`:''}<div class="manual-panel-tools"><button class="manual-help-button" data-action="manual-help" aria-label="今の操作の説明を見る">${icon('help',17)}</button><button class="manual-panel-toggle" data-action="manual-panel-toggle" aria-expanded="${!ui.panelMinimized}" aria-controls="manual-controls" data-focus-key="panel-toggle">${ui.mobile?manualBoardReturnLabel(s,ui,m):ui.panelMinimized?'操作を開く':manualBoardReturnLabel(s,ui,m)}</button></div></div><div class="manual-console-content" id="manual-controls">${ui.mobile&&ui.mobilePanel==='card'?handInspectorHTML(s,ui,h):`${actionExplanation?actionExplanationHTML(actionExplanation):feedbackHTML(ui)}${handHTML(s,ui,m,h)}<div class="manual-action-body">${mainActions(s,ui,m,h)}</div>`}</div><div class="manual-console-footer">${!ui.spectator&&practice&&!gameFinished(s)?`<button data-action="battle-hint" ${m.human?'':'disabled'}>${icon('spark',15)} ヒント</button><button data-action="undo-battle" ${undoCount?'':'disabled'}>${icon('history',15)} 待った</button>`:'<span>能力の処理は自動です</span>'}<button data-action="manual-log" aria-expanded="${!!ui.logOpen}">${icon('history',14)} 対戦ログ</button></div></div>${mobileDockHTML(s,ui,m)}</section><aside class="manual-side ${ui.logOpen?'is-open':''}"><section class="manual-log-summary"><span class="guide-kicker">LAST PLAY</span><p>${esc(latestText||'対戦を開始しました')}</p></section><section class="manual-log ${ui.logOpen?'is-open':''}"><button class="manual-log-heading" data-action="manual-log" aria-expanded="${!!ui.logOpen}"><strong>対戦ログ</strong><span>絞り込み <span class="manual-log-close">閉じる ×</span>${icon('chevron',14)}</span></button>${manualLogHTML(s,{spectator:!!ui.spectator,filter:ui.logFilter,limit:ui.logLimit})}</section><p class="manual-privacy">${ui.spectator?'両CPUの手札を切り替えて確認できます。山札・裏向きのシールドの内容は非公開です。':'相手の手札・山札・裏向きのシールドの内容は非公開です。カードの見た目は識別補助用です。'}</p></aside></div>`;
}

// Only public shield information is passed to the expanded picker.
export function manualShieldModel(s,ui,player){
 if(![0,1].includes(player))return null;const m=manualModel(s,ui),p=s.players[player],ids=new Set(p.shields.map(x=>x.uid));
 const groups=p.shields.map((x,i)=>({number:i+1,count:shieldCards(x).length,ex:!!exLifeShieldInfo(s,player,x.uid)?.active,faceUp:shieldCards(x).filter(c=>c.faceUp).map(c=>({id:c.cardId,name:card(c).name})),action:boardChoiceModel(s,ui,player,'shields',x.uid,m)}));
 const direct=new Set(groups.flatMap(x=>x.action?[x.action.id]:[]));const actions=m.human?m.actions.filter(a=>direct.has(a.id)||ids.has(a.shield)||a.shields?.some(uid=>ids.has(uid))||player===1&&m.attacker&&a.kind==='attack'&&a.uid===m.attacker&&a.target==='player'):[];
 return {player,groups,actions};
}

// Grave permissions and their usage are read from the engine, never consumed by inspection.
export function graveSummonModel(s,owner=0,legalActions=null){
 if(owner!==0)return null;
 const sources=graveSummonSources(s,owner),actions=(legalActions||getLegalActions(s)).filter(a=>a.player===owner&&a.kind==='play'&&a.origin==='grave');
 if(!sources.length&&!actions.length)return null;
 let reason='';
 if(gameFinished(s))reason='対戦は終了しています。';
 else if(s.active!==owner)reason='自分のターンに使えます。';
 else if(s.decision)reason='今の能力や選択を解決してから使えます。';
 else if(s.phase!=='main')reason='召喚・呪文のステップで使えます。';
 else if(sources.length&&sources.every(x=>x.ignored))reason='能力が無視されているか、封印されているため使えません。';
 else if(sources.length&&!sources.some(x=>x.remaining))reason='墓地から召喚する能力は、このターン使用済みです。';
 const rows=s.players[owner].grave.map(x=>{
  const c=card(x),plays=actions.filter(a=>a.uid===x.uid),faces=playFaces(c).filter(f=>f.type==='creature'),costs=faces.map(f=>summonCost(s,owner,{...f,summonOrigin:'grave'})),cost=plays.length?Math.min(...plays.map(a=>a.cost??0)):costs.length?Math.min(...costs):null;
  let why=plays.length?'':reason;
  if(!plays.length&&!why){
   if(!faces.length)why='この能力ではクリーチャーだけを召喚できます。';
   else if(faces.every(f=>f.evolution&&!evolutionBases(s,owner,f).length))why='条件に合う進化元が必要です。';
   else if(faces.every(f=>!canCastSpell(s,owner,f,'grave')||!canEnterCreature(s,owner,f,{origin:'grave',execution:true})))why='現在の召喚制限により、墓地から召喚できません。';
   else if(faces.every((f,i)=>!manaPayment(paymentPool(s,owner,[],{...f,summonOrigin:'grave'}),{...f,cost:costs[i]})))why='未使用のマナか、必要な文明が足りません（必要 '+cost+'マナ）。';
   else why='現在は墓地から使える条件を満たしていません。';
  }
  return {uid:x.uid,cardId:x.cardId,artId:x.artId,name:c.dimensionParts&&plays.some(a=>a.alternative==='combatKing')?c.g50KingFace.name:c.name,actions:plays,cost,reason:why};
 });
 return {sources,rows,reason,ready:rows.filter(r=>r.actions.length).length};
}
export function graveSummonStatusHTML(s,owner=0,uid=null){
 const model=graveSummonModel(s,owner);if(!model)return '';
 const sources=uid?model.sources.filter(x=>x.uid===uid):model.sources;
 if(uid&&!sources.length)return '';
 return `<section class="mana-summon-list" aria-label="墓地からの召喚能力"><h3>墓地から使う</h3>${sources.map(x=>`<p class="small"><strong>${esc(card(x.cardId).name)}</strong>${x.inherited?' · 超魂Xで得た能力'+(x.total>x.inherited?'を含む':''):''}<br>${x.ignored?'能力が無効です':'このターンの残り '+x.remaining+' / '+x.total+'回'}</p>`).join('')}<p class="small">墓地のクリーチャーを選び、召喚コストを支払います。出したばかり・タップ中でも使えます。</p>${model.reason?`<p class="small">${esc(model.reason)}</p>`:''}${uid?'<button class="btn primary" data-action="zone-detail" data-player="0" data-zone="grave">墓地を選んで召喚</button>':''}</section>`;
}
export function manualZoneCardView(s,owner,zone,uid,{art=()=>''}={}){
 if(![0,1].includes(owner)||!['grave','mana','extra','abyss'].includes(zone))return null;
 const x=s.players[owner][zone]?.find(x=>x.uid===uid);if(!x||x.sealed||x.faceDown&&owner!==0)return null;
 const c=card(x),actions=getLegalActions(s).filter(a=>owner===0&&a.player===0&&a.uid===uid&&a.kind==='play'&&a.origin===zone),context=manualModel(s).context;
 const buttons=actions.map(a=>{const face=playFaces(c)[a.face||0],label=(a.alternative||a.role?a.label:executionTypeLabel(face.type))+' · '+(a.cost??face.cost)+'マナ';return `<button class="btn primary battle-flow-confirm" data-action="manual-zone-choice" data-context="${esc(context)}" data-index="${a.id}" data-source-uid="${esc(uid)}" data-source-zone="${zone}"><strong>${esc(label)}</strong><small>${esc(face.name)}</small></button>`;}).join('');
 return {title:({'grave':'墓地','mana':'マナ','extra':'超次元','abyss':'深淵'})[zone]+'のカードを使う',html:`<section class="zone-card-methods"><div class="zone-card-method-head">${art(x.cardId,{artId:x.artId})}<div><strong>${esc(c.name)}</strong><p>${actions.length?'使い方を選んでください。次に必要な支払い・対象を選びます。':'今このカードで選べる使用方法はありません。'}</p></div></div><div class="zone-execution-choices">${buttons}</div></section>`,actions:`<button class="btn" data-action="zone-detail" data-player="${owner}" data-zone="${zone}">一覧に戻る</button><button class="btn" data-action="card-detail" data-id="${esc(x.cardId)}">能力を見る</button>`};
}
export function graveZoneHTML(s,owner=0,{art=()=>''}={}){
 const model=graveSummonModel(s,owner),rows=model?.rows||s.players[owner].grave.map(x=>({uid:x.uid,cardId:x.cardId,artId:x.artId,name:card(x).name,actions:[]}));
 return `${graveSummonStatusHTML(s,owner)}${rows.length?rows.map(r=>`<article class="mana-summon-row">${owner===0?`<button class="zone-card-art-button" data-action="manual-zone-card" data-player="0" data-zone="grave" data-uid="${esc(r.uid)}" aria-label="${esc(r.name)}の使い方を選ぶ">${art(r.cardId,{artId:r.artId})}</button>`:art(r.cardId,{artId:r.artId})}<div class="grow"><strong>${esc(r.name)}</strong>${r.reason?`<p class="small">${esc(r.reason)}</p>`:''}<div class="mana-summon-buttons">${r.actions.map(a=>`<button class="btn primary" data-action="manual-zone-choice" data-context="${esc(manualModel(s).context)}" data-index="${a.id}">${playFaces(card(a.cardId))[a.face||0].type==='creature'?'ここから召喚':'ここから使う'} · ${a.cost??r.cost}マナ</button>`).join('')}<button class="btn sm" data-action="card-detail" data-id="${esc(r.cardId)}">能力を見る</button></div></div></article>`).join(''):'<p class="small">墓地にカードがありません。</p>'}`;
}
// The same card layout is used for inspecting a zone and selecting payment.
export function manaSummonModel(s,owner=0){
 if(owner!==0)return [];
 const actions=getLegalActions(s).filter(a=>a.player===0&&a.kind==='play'&&a.origin==='mana');
 return s.players[owner].mana.flatMap(x=>{
  const c=card(x),plays=actions.filter(a=>a.uid===x.uid);if(!c.manaSummon&&c.g296ManaBirth===undefined&&!plays.length)return [];
  const data={...c,...(c.g296ManaBirth!==undefined?{cost:c.g296ManaBirth,printedCost:c.cost}:{}),summonOrigin:'mana'},cost=plays.length?Math.min(...plays.map(a=>a.cost??summonCost(s,owner,data))):c.g296ManaBirth===0?0:summonCost(s,owner,data);let reason='';
  if(!plays.length){
   if(gameFinished(s))reason='対戦は終了しています。';
   else if(s.active!==owner)reason='自分のターンのメインステップに召喚できます。';
   else if(s.decision)reason='今の能力や選択の処理が終わってから召喚できます。';
   else if(s.phase!=='main')reason='メインステップに進むと召喚できます。';
   else if(c.evolution&&!evolutionBases(s,owner,c).length)reason=c.evolution.ultimate?'場に究極進化クリーチャーの進化元が必要です。':'場に条件に合う進化元が必要です。';
   else if(!canCastSpell(s,owner,data,'mana')||!canEnterCreature(s,owner,data,{origin:'mana',execution:true}))reason='現在の召喚制限により、マナゾーンから召喚できません。';
   else if(!manaPayment(paymentPool(s,owner,[],data),{...data,cost}))reason='未使用のマナか、必要な文明が足りません（必要 '+cost+'マナ）。';
   else reason='現在は召喚条件を満たしていません。';
  }
  return [{uid:x.uid,cardId:x.cardId,artId:x.artId,name:c.name,cost,actions:plays,reason}];
 });
}
export function manaSummonHTML(s,owner=0,{art=()=>''}={}){
 const rows=manaSummonModel(s,owner);if(!rows.length)return '';
 return `<section class="mana-summon-list" aria-label="マナからの召喚"><h3>マナから使う</h3>${rows.map(r=>`<article class="mana-summon-row">${art(r.cardId,{artId:r.artId})}<div class="grow"><strong>${esc(r.name)}</strong>${r.reason?`<p class="small">${esc(r.reason)}</p>`:`<small>マナゾーンから使用可能</small>`}<div class="mana-summon-buttons">${r.actions.map(a=>`<button class="btn primary" data-action="manual-zone-choice" data-index="${a.id}">${a.role==='manaBirth296'?'マナ爆誕で召喚':playFaces(card(a.cardId))[a.face||0].type==='creature'?'ここから召喚':'ここから使う'} · ${a.cost??r.cost}マナ</button>`).join('')}<button class="btn sm" data-action="card-detail" data-id="${esc(r.cardId)}">能力を見る</button></div></div></article>`).join('')}</section>`;
}
export function manaZoneHTML(rows,{art,actions=[],selected=[],owner=0,selecting=false,context='',state=null}={}){
 return '<div class="mana-card-track" data-tabletop-scroll="payment" tabindex="0" aria-label="マナのカード一覧・左右にスクロール">'+rows.map(x=>{
  const c=card(x),a=actions.find(a=>a.kind==='selectMana'&&a.uid===x.uid),chosen=selected.includes(x.uid),hidden=x.faceDown&&owner!==0,usable=!x.tapped,name=x.faceDown&&owner===0?'裏向き：'+card(x.cardId).name:c.name;
  return '<button class="mana-card '+(x.tapped?'is-tapped ':'')+(chosen?'is-selected':'')+'" '+(selecting?'data-action="manual-mana" data-context="'+esc(context)+'" data-index="'+(a?.id??'')+'" data-focus-key="mana-'+esc(x.uid)+'" aria-pressed="'+chosen+'" '+(!a?'disabled':''):(state&&owner===0&&!state.decision?'data-action="manual-zone-card" data-player="0" data-zone="mana" data-uid="'+esc(x.uid)+'" ':'data-action="card-detail" data-id="'+esc(hidden?'':x.cardId)+'" ')+(hidden?'disabled':''))+' aria-label="'+esc((hidden?'裏向きのマナ':name)+'・'+(chosen?'選択中':usable?'未使用・アンタップ':'使用済・タップ')+(x.paymentBird?'・バトルゾーンから支払い':''))+'"><span class="mana-card-art">'+(hidden?'<span class="mana-hidden">?</span>':art(x.cardId,{artId:x.artId}))+'</span><strong>'+esc(hidden?'裏向きのマナ':name)+'</strong><small>'+esc(hidden?'文明非公開':x.paymentBird||x.paymentAllColors?'すべての文明':manaColors(c).filter(Boolean).join('/')||'無色')+' · '+(x.paymentValue??(state?manaValueAt(state,owner,x):manaValue(c)))+'マナ</small><span class="mana-card-state">'+(chosen?'✓ 選択中':usable?'未使用':'↻ 使用済')+'</span>'+(x.paymentBird?'<small>バトルゾーン</small>':'')+'</button>';
 }).join('')+'</div>';
}
export function manaPaymentHTML(s,actions,h,ui={}){
 const d=s.decision,status=manaSelectionStatus(d),review=paymentReviewModel(s),context=manualModel(s).context,confirm=actions.find(a=>a.kind==='confirmMana'),cancel=actions.find(a=>a.kind==='cancelMana');
 const help=confirm?'✓ この組み合わせで支払えます。':d.pool.some(x=>x.paymentExact423)&&status.amount>status.cost?'必要なマナ数と同じになるように選び直してください。':status.amount<status.cost?'あと'+(status.cost-status.amount)+'マナ分を選んでください。':status.colors.some(c=>!c.paid)?'必要な文明ごとに別のカードを選んでください。':'支払い条件を満たすように選び直してください。';
 return '<section class="mana-payment'+(ui.mobile?' is-mobile-payment':'')+'" aria-label="マナの支払い"><div class="mana-payment-scroll">'+'<details class="battle-explanation"><summary>実行内容の詳細</summary>'+paymentReviewHTML(s)+'</details>'+'<div class="mana-payment-summary" role="status"><strong>選択 '+status.amount+' / 必要 '+status.cost+'マナ</strong><span class="duel-mana-left">選択後の残り '+s.players[0].mana.reduce((n,x)=>n+(x.tapped||d.selected.includes(x.uid)?0:manaValueAt(s,0,x)),0)+'マナ</span></div>'+(d.source?'<p class="mana-payment-source">'+esc(card(d.source).name)+'</p>':'')+selectionProgressHTML(selectionProgressModel(s,0,actions),{context})+'<div class="mana-color-status" aria-label="必要な文明">'+status.colors.map(c=>'<span class="'+(c.paid?'is-paid':'')+'">'+(c.paid?'✓ ':'○ ')+esc(c.name)+'</span>').join('')+'</div>'+manaZoneHTML(d.pool,{art:h.art,actions,selected:d.selected,selecting:true,context})+actions.filter(a=>a.kind==='manaValue2020').map(a=>'<button class="btn" data-action="manual-mana" data-context="'+esc(context)+'" data-index="'+a.id+'">'+esc(a.label)+'</button>').join('')+'</div><div class="mana-payment-footer">'+confirmationSummaryHTML({name:review.name,detail:review.method,items:review.selected.map(x=>x.name),amount:status.amount,cost:status.cost})+'<div class="mana-payment-total"><p class="mana-payment-help" role="status">'+help+'</p>'+(cancel?'<button class="btn ghost" data-action="manual-mana" data-context="'+esc(context)+'" data-index="'+cancel.id+'">キャンセル</button>':'')+'</div><button class="btn primary mana-payment-confirm" data-action="manual-mana" data-context="'+esc(context)+'" data-index="'+(confirm?.id??'')+'" '+(!confirm?'disabled':'')+'>'+esc(manaConfirmationLabel(d.use?.type,d.action?.kind))+'</button></div></section>';
}
