import {quickHandMove,handTile} from './battle-next-action.js';
import {confirmationSummaryHTML,abilityExplanationHTML} from './battle-choice-summary.js?v=0.722.88';
import {operationBadge,availabilityHTML,availabilityBadge,executionTypeLabel,turnActionGuideHTML} from './battle-interaction-ui.js';
import {handUnavailableReason} from './card-use-status.js';
export {handUnavailableReason} from './card-use-status.js';
import {gameFinished,card,mugenTapCount,getLegalActions,playFaces,canCastSpell,canEnterCreature,civilizations,summonCost,paymentPool,manaPayment,manaValue,evolutionBases} from './engine.js';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const civs=c=>civilizations(c);
// Keep each button tied to the engine's physical base UID, including same-name copies.
export function handEvolutionChoice(s,a){
 if(a.kind!=='play')return null;
 const c=playFaces(card(a.cardId))[a.face||0];if(c.type!=='creature')return null;
 const own=s.players[a.player??0],uids=Array.isArray(a.baseUid)?a.baseUid:a.baseUid?[a.baseUid]:[];
 if(uids.length){const bases=uids.map(uid=>{const index=own.battle.findIndex(x=>x.uid===uid);return index<0?null:{inst:own.battle[index],number:index+1};});return bases.every(Boolean)?{mode:'base',bases}:null;}
 if(!(c.evolution||c.neoEvolution))return null;
 if(Object.hasOwn(a,'baseUid'))return {mode:'none',bases:[]};
 return {mode:'choose',bases:[],optional:!!c.neoEvolution};
}
export function handEvolutionButtonHTML(s,a,{art},label,focusKey='hand-use-'+a.id){
 const choice=handEvolutionChoice(s,a);if(!choice)return null;
 const title=choice.mode==='base'?label.replace(/^召喚する/,'進化して召喚'):choice.mode==='none'?label.replace(/^召喚する/,'進化させずに召喚'):label;
 const detail=choice.mode==='base'?'進化元：'+choice.bases.map(({inst,number})=>'場'+number+' '+card(inst).name+'（'+(inst.tapped?'タップ中':'アンタップ')+'）').join(' ＋ '):choice.mode==='none'?'進化元なし・新しく場に出す':choice.optional?'次に進化元・進化なしを選ぶ':'次に進化元を選ぶ';
 return `<button class="btn primary evolution-use-choice" data-action="battle-step" data-index="${a.id}" data-focus-key="${esc(focusKey)}">${choice.bases.length?`<span class="evolution-base-art" aria-hidden="true">${choice.bases.map(({inst})=>art(inst.cardId,{artId:inst.artId})).join('')}</span>`:''}<span class="evolution-use-copy"><strong>${esc(title)}</strong><small>${esc(detail)}</small></span></button>`;
}
export function mugenUseLabel(a){
 const taps=mugenTapCount(a);
 const discount=a.joeDiscount2424?'＋J・O・E '+a.joeDiscount2424:'';
 return 'ムゲンクライム'+taps+discount+'で'+(card(a.cardId).type==='spell'?'唱える':'召喚')+' · '+(a.cost??taps)+'マナ';
}
export function handCardModel(s,uid,faceIndex=0,legal=getLegalActions(s)){
 const inst=s.players[0].hand.find(x=>x.uid===uid);if(!inst)return null;
 const c=card(inst),faces=playFaces(c),index=c.type==='cell'&&c.spellFace?1:Number.isInteger(faceIndex)&&faces[faceIndex]?faceIndex:0,face=faces[index],human=legal[0]?.player===0;
 const effectChoice=a=>{const op=s.decision?.task?.op,v=s.decision?.choices?.[a.choice]?.value;return a.kind==='extended'&&['g29_Arc','g29_JuraPick','g28_PizzaPick','g28_Execute','g28_HandDeck','g27_HandTop','g26_Deploy','g26_Select'].includes(op)&&(v?.uid||v)===uid&&(!v?.origin||v.origin==='hand');};
 const actions=legal.filter(a=>a.player===0&&(effectChoice(a)||a.uid===uid&&['charge','play','mugenStart','pandora','galaxyShield'].includes(a.kind)&&(!a.origin||a.origin==='hand')));
 const faceActions=actions.filter(a=>a.kind==='extended'&&(s.decision?.choices?.[a.choice]?.value?.face||0)===index||a.kind==='charge'||a.kind==='galaxyShield'&&index===0||a.kind==='pandora'&&index===0||a.kind==='mugenStart'&&index===0||a.kind==='play'&&(a.face||0)===index);
 const destinations=[...new Set(faceActions.map(a=>a.kind==='extended'?(s.decision?.task?.op==='g28_HandDeck'?'deck':face.type==='spell'?'spell':'battle'):a.kind==='galaxyShield'?'shields':a.kind==='pandora'?'extra':a.kind==='charge'?'mana':playFaces(c)[a.face||0].type!=='spell'?'battle':'spell'))];
 let status=faceActions.length?(faceActions.some(a=>a.kind==='charge')?'マナに置けます':'使用できます'):!s.decision&&s.phase==='main'&&s.active===0?handUnavailableReason(s,inst,face):'今は使用できません';
 if(gameFinished(s))status='対戦は終了しました。カードの情報を確認できます';
 else if(!human)status='相手の操作中です。カードの情報を確認できます';
 else if(s.decision)status='効果の選択中です。下のボタンで選択に戻れます';
 else if(s.phase==='attack')status='攻撃は盤面のクリーチャーから選びます';
 else if(!faceActions.length&&face.type==='spell'&&!canCastSpell(s,0,face,'hand'))status='カードの効果による使用制限で、この呪文は唱えられません';
 else if(!faceActions.length&&c.dream&&s.players[0].battle.some(x=>x.cardId===c.id))status='同名のドリーム・クリーチャーが場にいます';
 return {inst,card:c,faces,face,index,human,actions,faceActions,destinations,status,canUse:faceActions.length>0};
}
export function preferredHandFace(s,uid,legal=getLegalActions(s)){
 const model=handCardModel(s,uid,0,legal);if(!model||model.faceActions.length||model.card.type==='cell')return model?.index??0;
 const action=model.actions.find(a=>a.kind==='play'||a.kind==='extended');return action?.kind==='extended'?(s.decision?.choices?.[action.choice]?.value?.face||0):action?.face||0;
}
export function handShelfHTML(s,ui,{art}){
 const legal=getLegalActions(s),hand=s.players[0].hand;
 return `<section class="hand-shelf" aria-label="自分の手札"><div class="hand-shelf-head"><strong>手札 <b>${s.players[0].hand.length}</b></strong><small>左右にスワイプ · タップで拡大</small></div><div class="hand-shelf-row"><div class="hand-shelf-cards" data-tabletop-scroll="hand" role="group" aria-label="自分の手札。左右にスワイプしてカードを選択">${hand.map((x,index)=>{const m=handCardModel(s,x.uid,preferredHandFace(s,x.uid,legal),legal),selected=ui.hand===x.uid;
 const quick=m.human&&!s.decision&&!ui.beginnerPractice&&!ui.spectator&&!ui.choiceReview&&!ui.attackChoice&&ui.confirm==null&&!selected?quickHandMove(s.phase,legal,x.uid,m.card):null;
 return handTile({classes:`hand-shelf-card ${m.canUse?'can-use':''} ${selected?'is-selected':''}`,name:m.card.name,uid:x.uid,quick,prompt:ui.nextActionPrompt,
  inspect:`data-action="hand-card" data-uid="${esc(x.uid)}" data-focus-key="shelf-${esc(x.uid)}" aria-pressed="${selected}" aria-label="${esc(m.card.name)}を拡大${m.canUse?'・'+(s.phase==='charge'?'マナに置けます':'使用可能'):''}"`,
  body:`<span class="hand-shelf-art">${art(m.card.id,{artId:m.inst.artId,handPriority:index<5})}</span><span class="hand-shelf-cost">${m.faces.filter(f=>f.type!=='cell').map(f=>esc(f.cost)).join(' / ')}</span>${!m.canUse&&(m.human||!ui.tabletop||ui.guide)?availabilityBadge(m.status):''}<strong>${esc(m.card.name)}</strong>`,
  badge:operationBadge({selected,available:m.canUse,kind:s.decision?'target':s.phase==='charge'?'charge':m.faceActions.some(a=>a.kind==='play'&&playFaces(card(a.cardId))[a.face||0]?.type==='creature')?'summon':'use'})});}).join('')||'<p class="hand-shelf-empty">手札はありません</p>'}</div></div></section>`;
}
export function handInspectorHTML(s,ui,{art,displayCard=card}){
 const m=handCardModel(s,ui.hand,ui.handFace);if(!m)return '<p class="small">手札からカードを選んでください。</p>';
 const rich=displayCard(m.card.id),details=rich?.faces?.[m.index],text=details?.abilityText??m.face.text??(m.card.type==='cell'?m.card.text:''),name=details?.name||m.face.name;
 const actionLabel=a=>a.kind==='galaxyShield'||a.alternative==='g167Craft'?a.label:['championRush','akashicPaid','buzzRenda1411','sin1432'].includes(a.alternative)?a.label+' · '+a.cost+'マナ':a.freeSpell?a.freeSpell+'で唱える · 0マナ':['tapCast976','destroySummon1148'].includes(a.role)?a.label:a.role==='summonTap1293'?a.label+' · '+a.cost+'マナ':a.role==='paidAlt568'?'別コストで'+(m.face.type==='spell'?'唱える':a.baseUid?'NEO進化':'召喚')+' · '+a.cost+'マナ':a.alternative==='sasage'?a.label+' · '+a.cost+'マナ':a.alternative==='bad'?`B・A・Dで召喚 · ${a.cost}マナ（終了時に破壊）`:a.kind==='extended'?a.label:a.kind==='pandora'?'パンドラ・シフトで超次元へ · 2マナ':a.freeSummon?a.freeSummon+'で召喚':a.alternative==='hyperEnergy'?'ハイパーエナジーで召喚':a.alternative==='joe'?`J・O・Eで軽減して召喚 · ${a.cost}マナ（終了時に山札へ）`:a.g7Payment?.para?`軽減して召喚 · ${a.cost}マナ（終了時に破壊）`:a.g7Payment?.reducers?`${a.g7Payment.reducers.length?'コッピ'+a.g7Payment.reducers.length+'体を使用':'コッピを温存'} · ${a.cost}マナ`:a.alternative==='gio'?'手札を公開して軽減する':a.alternative==='snow'?'スノーフェアリー5体を捨てて使う':a.kind==='charge'?'マナに置く':a.kind==='mugenStart'?mugenUseLabel(a):m.face.graveEvolution?`墓地の進化元を選ぶ · 最少${a.cost}マナ`:`${m.face.type==='spell'?'呪文を使う':m.face.type==='gear'?'ジェネレートする':m.face.type==='seed'?'タマシードを使う':m.face.type==='artifact'?'アーティファクトを使う':m.face.type==='field'?'フィールドを展開する':m.face.type==='duelist'?'デュエリストを使う':'召喚する'} · ${a.cost??m.face.cost}マナ`;
 const actionsHTML=m.faceActions.map(a=>handEvolutionButtonHTML(s,a,{art},actionLabel(a))||`<button class="btn primary" data-action="battle-step" data-index="${a.id}" data-focus-key="hand-use-${a.id}">${esc(actionLabel(a))}</button>`).join('');
 const fixed=m.human&&!s.decision&&m.faceActions.length===1&&['charge','play'].includes(m.faceActions[0].kind);
 const guide=m.human&&!s.decision?turnActionGuideHTML(s.phase,{name}):'';
 const back=`${s.decision&&m.human?'<button class="btn" data-action="manual-open-actions">効果の選択に戻る</button>':''}${fixed?'':'<button class="btn ghost" data-action="manual-clear-hand">選択を解除</button>'}`;
 return `<article class="hand-inspector${fixed?' battle-flow hand-use-flow':''}">${fixed?'<div class="battle-flow-scroll">':''}${guide}<div class="hand-inspector-head"><span class="hand-inspector-art">${art(m.card.id,{artId:m.inst.artId})}</span><div><span class="hand-inspector-kind">${m.face.type==='spell'?'呪文':m.face.type==='gear'?'クロスギア':m.face.type==='seed'?'タマシード':m.face.type==='castle'?'G城':m.face.type==='artifact'?'Mono Artifact':m.face.type==='field'?'フィールド':m.face.type==='duelist'?'デュエリスト':m.face.sMax?'S-MAX進化クリーチャー':m.face.starEvolution?'スター進化クリーチャー':'クリーチャー'} · コスト ${esc(m.face.cost)}</span><h3 tabindex="-1">${esc(name)}</h3><p>${esc(civs(m.face).join(' / '))}${m.face.power?' · パワー '+esc(m.face.power):''}</p><button data-action="card-detail" data-id="${esc(m.card.id)}">カード情報を詳しく見る ↗</button></div></div>${m.faces.length>1&&m.card.type!=='cell'?`<div class="hand-face-tabs" role="group" aria-label="使う面を選ぶ">${m.faces.map((f,index)=>`<button data-action="manual-hand-face" data-face="${index}" data-focus-key="hand-face-${index}" aria-pressed="${m.index===index}"><strong>${esc(m.card.g393JWDFaces?f.name:executionTypeLabel(f.type))}</strong><small>${m.actions.some(a=>a.kind==='play'&&(a.face||0)===index)?'必要 '+esc(Math.min(...m.actions.filter(a=>a.kind==='play'&&(a.face||0)===index).map(a=>a.cost??f.cost)))+'マナ':'今は使えません · コスト '+esc(f.cost)}</small></button>`).join('')}</div>`:''}${abilityExplanationHTML(text)}${availabilityHTML(m.status,{available:m.canUse})}<div class="hand-use-actions ${m.faceActions.some(a=>handEvolutionChoice(s,a))?'has-evolution-choices':''}">${fixed?'':actionsHTML}${back}</div>${fixed?`</div><div class="battle-flow-footer">${confirmationSummaryHTML({name,detail:actionLabel(m.faceActions[0])})}${actionsHTML}<button class="btn" data-action="manual-clear-hand">選び直す</button></div>`:''}</article>`;
}
