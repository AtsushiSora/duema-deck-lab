import {beginnerCPULabel} from './beginner-cpu.js';
import {createGame,validateDeck,physicalCards,getLegalActions,gameFinished} from './engine.js';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deck=(id,name,description,ids)=>({id:'beginner-'+id,name,description,format:'original',cards:ids.map(id=>({id,count:4}))});
export const BEGINNER_DECKS=[
 deck('fire','火の練習デッキ','軽いクリーチャーを出し、攻撃する練習。',['dm01-097','dm36-063','dm06-100','dm10-098','dm36-098','dm08-049','dm01-095','dm01-101','dm01-102','dm01-064']),
 deck('light','光の練習デッキ','ブロッカーで守り、攻撃につなぐ練習。',['dm01-075','dm10-076','dm01-072','dm01-042','dm01-012','dm01-074','dm01-013','dm01-078','dm01-015','dm01-077'])
];
export const BEGINNER_LESSONS=[
 {id:'beginner-mana',title:'マナを置く',cardId:'dm01-097',goal:'手札のカードを1枚、マナゾーンに置きましょう。',help:'手札をタップして「マナに置く」を選びます。マナに置けるのは1ターンに1枚。置いたカードは手札からなくなります。'},
 {id:'beginner-summon',title:'クリーチャーを召喚する',cardId:'dm01-097',goal:'2マナを支払って、不死身男爵ボーグを召喚しましょう。',help:'手札のボーグをタップして「召喚」。支払い画面でマナ2枚を選び、確定します。マナは墓地に行かず、横向きの使用済みになります。'},
 {id:'beginner-attack',title:'シールドとダイレクトアタック',cardId:'dm01-097',goal:'2体で順に攻撃し、シールドを割ってから直接攻撃しましょう。',help:'場の攻撃できるカードをタップし、相手プレイヤーを選んで攻撃を確定します。シールドが0枚になった後、もう1体の攻撃が通ると勝利です。'},
 {id:'beginner-block',title:'ブロックして守る',cardId:'dm01-013',goal:'ディア・ノークで相手のダイレクトアタックをブロックしましょう。',help:'相手の攻撃を待ち、ブロックするカードを選びます。ブロックした後はクリーチャー同士でバトルします。'},
 {id:'beginner-trigger',title:'S・トリガーを使う',cardId:'dm01-015',goal:'割られたシールドのホーリー・スパークを使いましょう。',help:'シールドから手札に加わる時に「使う」を選ぶと、マナを支払わずに唱えられます。相手の残りのクリーチャーもタップして守ります。'},
 {id:'beginner-free',title:'CPUと練習対戦',cardId:'dm01-075',goal:'火か光のデッキを選び、覚えた操作で対戦しましょう。',help:'通常どおりシャッフルして対戦します。ヒントを見たり、待った・やり直しも使えます。勝敗は通常の戦績に加えません。',free:true}
];
export const isBeginnerLesson=id=>BEGINNER_LESSONS.some(x=>x.id===id);
export function createBeginnerBattle(id,{seed=2831,deck:chosen='fire',cpu='easy'}={}){
 const lesson=BEGINNER_LESSONS.find(x=>x.id===id);if(!lesson)throw Error('練習するレッスンを選んでください');
 if(!['fire','light'].includes(chosen))throw Error('火か光のデッキを選んでください');
 if(!['easy','normal'].includes(cpu))throw Error('やさしいCPUか通常CPUを選んでください');
 const own=lesson.free?chosen:['beginner-block','beginner-trigger'].includes(id)?'light':'fire';
 const decks=structuredClone(own==='fire'?BEGINNER_DECKS:[...BEGINNER_DECKS].reverse());
 for(const d of decks){const errors=validateDeck(d);if(errors.length)throw Error(errors[0]);}
 const state=createGame(decks,{seed,first:0}),scenario={...lesson,beginner:true,deck:own};
 if(lesson.free){scenario.cpu=cpu;return {scenario,decks,state};}
 const original=physicalCards(state).map(x=>x.uid).sort();
 for(const p of state.players){p.deck.push(...p.hand,...p.shields);p.hand=[];p.shields=[];p.turns=2;}
 const place=(p,id,zone)=>{const list=state.players[p].deck,i=list.findIndex(x=>x.cardId===id);if(i<0)throw Error('練習に必要なカードがありません');const[x]=list.splice(i,1);x.cardOwner=p;x.tapped=false;if(zone==='battle'){x.entered=0;x.originalEntryTurn=0;}state.players[p][zone].push(x);return x;};
 state.turn=3;state.round=2;state.active=0;state.phase='main';
 if(id==='beginner-mana'){state.phase='charge';scenario.subject=place(0,'dm01-097','hand').uid;place(0,'dm10-098','hand');}
 if(id==='beginner-summon'){scenario.subject=place(0,'dm01-097','hand').uid;place(0,'dm36-063','mana');place(0,'dm06-100','mana');}
 if(id==='beginner-attack'){state.phase='attack';place(0,'dm01-097','battle');place(0,'dm01-097','battle');place(1,'dm01-075','shields');}
 if(id==='beginner-block'||id==='beginner-trigger'){state.active=1;state.turn=4;state.phase='attack';scenario.attacker=place(1,'dm01-097','battle').uid;
  if(id==='beginner-block')scenario.subject=place(0,'dm01-013','battle').uid;
  else{place(1,'dm01-097','battle');scenario.subject=place(0,'dm01-015','shields').uid;}
 }
 for(const[p,own]of state.players.entries())if(!own.shields.length&&!(p===0&&id==='beginner-block')&&!(p===1&&id==='beginner-attack'))own.shields=own.deck.splice(0,5);
 if(JSON.stringify(physicalCards(state).map(x=>x.uid).sort())!==JSON.stringify(original))throw Error('練習盤面のカードが一致しません');
 state.log.push({index:state.log.length,turn:state.turn,round:2,player:null,type:'practice',text:'チュートリアル：'+lesson.title});
 return {scenario,decks,state};
}
export function beginnerModel(battle){
 const lesson=battle?.practiceScenario;if(!lesson?.beginner||!isBeginnerLesson(lesson.id))return null;
 const s=battle.state,own=s.players[0],opponent=s.players[1],actions=getLegalActions(s),human=actions[0]?.player===0,index=BEGINNER_LESSONS.findIndex(x=>x.id===lesson.id);
 const complete=lesson.free?gameFinished(s):lesson.id==='beginner-mana'?own.mana.length>0:lesson.id==='beginner-summon'?own.battle.some(x=>x.uid===lesson.subject):lesson.id==='beginner-attack'?gameFinished(s)&&s.winner===0:lesson.id==='beginner-block'?own.battle.some(x=>x.uid===lesson.subject&&x.tapped)&&opponent.grave.some(x=>x.uid===lesson.attacker):own.grave.some(x=>x.uid===lesson.subject)&&(s.metrics?.[0]?.triggers||0)>0&&opponent.battle.every(x=>x.tapped);
 let instruction=lesson.goal;
 if(complete)instruction=lesson.free?(s.winner===0?'勝利！ 覚えた操作で対戦できました。':'最後まで対戦できました。ヒントを見ながら何度でも再挑戦できます。'):lesson.id==='beginner-summon'?'召喚できました！ このクリーチャーは召喚酔いで、出たターンには攻撃できません。':lesson.id==='beginner-block'?'ブロック成功！ 攻撃を止め、バトルで相手のクリーチャーを破壊しました。':'できました！ 次のレッスンへ進みましょう。';
 else if(!human)instruction=lesson.free?'相手の操作を見てみましょう。マナや墓地は押すとカードを確認できます。':s.active===0?'相手のブロックの判断を待ちましょう。':'相手の攻撃を待ちましょう。攻撃の後、あなたが選ぶ画面になります。';
 else if(s.decision?.type==='manaPayment')instruction=`使うマナを${s.decision.cost}マナ分選び、画面下の確定ボタンを押しましょう。`;
 else if(lesson.id==='beginner-trigger'&&s.decision?.type==='block')instruction='まず攻撃を受ける操作を選びましょう。シールドが割れるとS・トリガーを使えます。';
 else if(lesson.free&&s.decision)instruction=s.decision.type==='block'?'攻撃を受けるか、ブロッカーで守るか選びましょう。':s.decision.type==='trigger'?'S・トリガーを使うか選びましょう。マナの支払いは不要です。':s.decision.title||'カードの効果で必要な操作を選びましょう。';
 else if(lesson.id==='beginner-attack'&&!opponent.shields.length)instruction='相手のシールドは0枚です。まだ攻撃していないもう1体で、相手プレイヤーへ攻撃しましょう。';
 else if(lesson.free)instruction=s.phase==='charge'?'手札を1枚マナへ。使いたいカードを手札に残しましょう。':s.phase==='main'?'使うカードを手札から選びましょう。マナ・墓地は押すと中を見られます。':'攻撃できるカードを選びましょう。守りに残すこともできます。';
 const recommended=actions.filter(a=>a.player===0&&!beginnerActionReason(battle,a,complete)&&a.kind!=='cancelMana'&&(a.kind!=='selectMana'||!s.decision?.selected?.includes(a.uid)));
 const handUid=!human||s.decision?null:lesson.id==='beginner-mana'?own.hand[0]?.uid:lesson.id==='beginner-summon'?lesson.subject:lesson.free&&human?own.hand.find(x=>recommended.some(a=>a.uid===x.uid))?.uid:null;
 const guidance=beginnerGuidance(s,lesson,complete,human,actions);
 return {...guidance,arrowHandText:s.phase==='charge'?'マナに置く手札をタップ\nマナは1ターンに1枚置けます':'使う手札をタップ\n使い方を確認できます',arrowCreatureText:s.decision?.type==='block'?'ブロックするカードを選ぶ\n相手の攻撃を止めます':'攻撃するカードをタップ\n次に攻撃先を選びます',actionCaptions:Object.fromEntries(recommended.map(a=>[a.id,beginnerArrowCaption(a.kind)])),cpuLabel:lesson.free?beginnerCPULabel(lesson.cpu):'',hintContext:[lesson.id,s.phase,s.decision?.type||'',s.decision?.source||'',s.decision?.cost??'',human,complete,opponent.shields.length===0].join('|'),id:lesson.id,title:lesson.title,index,number:index+1,total:BEGINNER_LESSONS.length,free:!!lesson.free,complete,human,instruction,help:lesson.help,handUid,subject:lesson.subject,confirmPayment:recommended.some(a=>a.kind==='confirmMana'),actionIds:recommended.map(a=>a.id),actionUids:recommended.filter(a=>['attack','block'].includes(a.kind)).map(a=>a.uid),next:BEGINNER_LESSONS[index+1]?.id||null};
}
function beginnerGuidance(s,lesson,complete,human,actions){
 const own=s.players[0],opponent=s.players[1],type=s.decision?.type;
 if(complete)return {reason:lesson.free?'勝っても負けても、操作を振り返りながら繰り返し練習できます。':'同じ盤面を「もう一度」で試すと、操作を覚えられます。',steps:[]};
 if(!human)return {reason:s.active===0?'攻撃を宣言した後にも、相手がブロックや能力を選ぶ時間があります。':'相手の行動が終わるか、自分が選ぶ場面になるまで待ちます。',steps:['相手の操作を待つ。','自分の操作になったら、上の案内を確認する。']};
 if(type==='manaPayment')return {reason:'カードのコスト分のマナを選んで支払います。使ったマナは墓地に行かず、タップした使用済みの状態になります。',steps:['支払いに使うマナをタップして選ぶ。',`${s.decision.cost}マナ分を選ぶ。選び直す時は、選択済みのマナをもう一度タップする。`,'画面下の確定ボタンで支払いを確定する。']};
 if(type==='block')return {reason:lesson.id==='beginner-block'?'今はシールドが0枚です。攻撃が通ると負けるので、パワー5000のディア・ノークでパワー2000のボーグをブロックして守れます。':lesson.id==='beginner-trigger'?'この盤面にはブロッカーがいません。攻撃を受けてシールドが割れると、S・トリガーを使う選択ができます。':'ブロックすると攻撃先をブロッカーへ変え、クリーチャー同士でバトルします。パワーと残りのシールドを確認して選びましょう。',steps:lesson.id==='beginner-block'?['「月光の守護者ディア・ノークでブロック」を選ぶ。','バトルの結果を確認する。']:lesson.id==='beginner-trigger'?['「ブロックしない」を選ぶ。','シールドが割れた後のS・トリガー選択を確認する。']:['相手の攻撃先と、自分のシールドを確認する。','ブロッカーで守るか「ブロックしない」を選ぶ。']};
 if(type==='trigger')return {reason:lesson.id==='beginner-trigger'?'ホーリー・スパークは相手のクリーチャーをすべてタップします。残りのボーグが攻撃を始める前に止められます。すでに宣言された攻撃は、タップするだけでは止まりません。':'S・トリガーはシールドから手札に加わる時に、マナを支払わず使えます。使わずに手札へ加えた後から、この無料使用を選ぶことはできません。',steps:lesson.id==='beginner-trigger'?['「ホーリー・スパークを使う」を選ぶ。','相手の残りのクリーチャーがタップしたことを確認する。']:['使えるS・トリガーの能力を確認する。','使うカードを選ぶか、使わず手札に加える。']};
 if(s.decision)return {reason:'カードの効果で必要な選択です。対象や枚数など、表示された条件に合う候補を選びます。',steps:['解決中のカードの能力と、画面の選択条件を確認する。','候補を選び、確定ボタンがある場合は確定する。']};
 if(lesson.id==='beginner-mana'||lesson.free&&s.phase==='charge')return {reason:'マナに置いたカードは支払いに使えますが、手札からは使えなくなります。召喚や呪文に使いたいカードを手札に残して選びましょう。',steps:own.hand.length?['マナに置く手札をタップする。','「マナに置く」を選ぶ。','手札が1枚減り、マナが1枚増えたことを確認する。']:['手札がないので「マナを置かずに進む」を選ぶ。']};
 if(lesson.id==='beginner-summon')return {reason:'不死身男爵ボーグのコストは2です。今ある2枚のマナで召喚できます。出したターンは召喚酔いで攻撃できませんが、次の自分のターンの攻撃に備えられます。',steps:['手札の「不死身男爵ボーグ」をタップする。','「召喚する」を選ぶ。','支払い画面でマナ2枚を選び、画面下の確定ボタンを押す。']};
 if(lesson.id==='beginner-attack')return {reason:opponent.shields.length?'シールドをすべて割るだけでは勝利になりません。シールドが0枚になった後に、別の攻撃を通す必要があります。':'相手のシールドは0枚です。まだ攻撃していないボーグで、ダイレクトアタックを通すと勝利です。',steps:['まだ攻撃していない、縦向きのボーグをタップする。',opponent.shields.length?'相手プレイヤーへのシールド攻撃を選ぶ。':'相手へのダイレクトアタックを選ぶ。','攻撃先を確認し、「この相手に攻撃する」を押す。']};
 if(lesson.free&&s.phase==='main'){const playable=actions.some(a=>!['toAttack','endTurn'].includes(a.kind));return playable?{reason:'カードのコストと文明、使えるマナを確認して選びます。どのカードを使い、どれを残すかを練習しましょう。',steps:['使いたい手札をタップして、能力と必要なマナを確認する。','「召喚する」や「呪文を使う」を選ぶ。','支払い画面でマナを選び、確定する。']}:{reason:'今は使えるカードがありません。攻撃へ進み、攻撃できるクリーチャーがいるか確認しましょう。',steps:['「攻撃へ進む」を選ぶ。','攻撃できるカードがなければ、ターンを終える。']};}
 const canAttack=actions.some(a=>a.kind==='attack');return {reason:canAttack?'攻撃するとクリーチャーはタップします。そのままではブロックできないので、攻撃するカードと守りに残すカードを考えましょう。':'今は攻撃できるクリーチャーがいません。召喚酔いやタップ状態を確認し、次のターンに備えます。',steps:canAttack?['攻撃できるクリーチャーをタップする。','相手プレイヤーか、攻撃できる相手クリーチャーを選ぶ。','攻撃先を確認し、「この相手に攻撃する」を押す。']:['「ターンを終える」を選ぶ。']};
}
export function beginnerHintState(model,previous,advance=false){
 if(!model)return {context:null,level:0};
 const level=previous?.context===model.hintContext&&Number.isInteger(previous.level)?Math.max(0,Math.min(3,previous.level)):0;
 return {context:model.hintContext,level:model.complete?0:advance?(level+1)%4:level};
}
export function beginnerActionReason(battle,a,knownComplete=false){
 const x=battle?.practiceScenario;if(!x?.beginner||x.free)return '';
 if(knownComplete)return 'このレッスンはできました。「次へ」または「もう一度」を選べます。';
 if(!a||a.player!==0)return '今は相手の操作を待ちましょう。';
 const s=battle.state;
 if(x.id==='beginner-mana'&&a.kind!=='charge')return 'この練習では手札を1枚マナに置いてみましょう。';
 if(x.id==='beginner-summon'&&!s.decision&&!(a.kind==='play'&&a.uid===x.subject))return 'この練習では、手札の不死身男爵ボーグを召喚しましょう。';
 if(x.id==='beginner-attack'&&!s.decision&&!(a.kind==='attack'&&a.target==='player'))return 'この練習では、相手プレイヤーを選んで攻撃しましょう。';
 if(x.id==='beginner-block'&&!(a.kind==='block'&&a.uid===x.subject))return 'シールドが0枚なので、ディア・ノークでブロックして守りましょう。';
 if(x.id==='beginner-trigger'&&['skipTrigger','declineTrigger','noTrigger'].includes(a.kind))return 'この練習ではホーリー・スパークのS・トリガーを使ってみましょう。';
 return '';
}
export function readBeginnerProgress(storage){try{const value=JSON.parse(storage?.getItem('duema-beginner-progress-v1')||'[]');return Array.isArray(value)?value.filter(isBeginnerLesson):[];}catch{return [];}}
export function saveBeginnerCompletion(storage,progress,id){const next=[...new Set([...progress.filter(isBeginnerLesson),id].filter(isBeginnerLesson))];try{storage?.setItem('duema-beginner-progress-v1',JSON.stringify(next));}catch{}return next;}
export function beginnerMenuHTML(progress=[],art=()=> ''){
 return `<section class="beginner-intro panel"><span class="badge green">はじめてでも、デッキがなくてもOK</span><h2>一つずつ、操作を覚えよう</h2><p>1〜5は用意された盤面から練習します。迷ったら「ヒント」を開いて、何度でもやり直せます。</p><details class="simple-fold" data-fold="lesson-tips"><summary>練習の進め方</summary><p class="small">火は召喚と攻撃、光はブロックと守りを練習する40枚です。マナ・墓地を押すとカードを確認できます。</p></details></section><ol class="beginner-lessons">${BEGINNER_LESSONS.map((x,i)=>`<li class="panel" id="${x.id}"><div class="beginner-lesson-title"><span class="beginner-number">${i+1}</span>${art(x.cardId)}<h2>${escape(x.title)}</h2>${progress.includes(x.id)?'<span class="badge green">できた ✓</span>':''}</div><p>${escape(x.goal)}</p>${x.free?`<label class="beginner-cpu-label" for="beginner-cpu">相手の強さ<select class="field" id="beginner-cpu"><option value="easy">やさしいCPU（おすすめ）</option><option value="normal">通常CPU</option></select></label><p class="small">やさしいCPUは基本の召喚と攻撃が中心。複雑な先読みをせず、ヒント・待ったを使って練習できます。</p><div class="beginner-deck-options">${BEGINNER_DECKS.map((d,i)=>`<button class="btn primary" data-action="beginner-start" data-lesson="${x.id}" data-deck="${i?'light':'fire'}">${escape(d.name)}で対戦</button>`).join('')}</div><p class="small">通常どおりシャッフルします。ヒント・待った・再挑戦が使えます。</p>`:`<button class="btn primary" data-action="beginner-start" data-lesson="${x.id}">${progress.includes(x.id)?'もう一度練習する':'練習する'}</button>`}</li>`).join('')}</ol><p class="small">できた記録はこの端末に保存します。練習結果は通常の戦績に加えません。既存の「盤面から練習」も引き続き使えます。</p>`;
}
export function beginnerCoachHTML(m,message='',hintLevel=0){
 if(!m)return '';
 const level=Number.isInteger(hintLevel)?Math.max(0,Math.min(3,hintLevel)):0,hintLabel=['ヒント','案内を確認','手順を見る','ヒントを閉じる'][level];
 return `<section class="beginner-coach ${m.complete?'is-complete':''}" aria-label="チュートリアルの案内"><div class="beginner-coach-copy" role="status" aria-live="polite"><small>チュートリアル ${m.number} / ${m.total} · ${escape(m.title)}${m.free?` · 相手：${escape(m.cpuLabel)}`:''}</small><strong>${escape(m.instruction)}</strong>${level>0&&!m.complete?`<div class="beginner-hint"><span class="beginner-hint-reason">考え方：${escape(m.reason)}</span>${level>=2?`<span class="beginner-hint-marker">${m.human?'矢印の先が操作できる候補です。':'今は相手の操作を待ちましょう。'}</span>`:''}${level===3?`<ol class="beginner-hint-steps">${m.steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol>`:''}</div>`:''}${message?`<span class="beginner-feedback" role="alert">${escape(message)}</span>`:''}</div><div class="beginner-coach-actions">${m.complete&&!m.next?'<button class="btn" data-action="practice-goal">振り返る</button>':m.complete&&m.next?`<button class="btn primary" data-action="beginner-next" data-lesson="${m.next}">次へ</button>`:`<button class="btn" data-action="beginner-hint" aria-expanded="${level>0}">${hintLabel}</button>`}<button class="btn" data-action="practice-reset">もう一度</button><button class="btn" data-action="beginner-menu">一覧</button></div></section>`;
}
export function beginnerArrowCaption(kind){
 return {charge:'ここを押してマナに置く',play:'ここからカードを使う\n必要なマナを支払います',selectMana:'支払うマナを選ぶ\n数と文明をそろえます',confirmMana:'ここで支払いを確定\n選んだマナが使用済みに',attack:'攻撃先を選ぶ\n次に攻撃を確定します',block:'このカードでブロック\n攻撃を止めてバトルします',noBlock:'ブロックせずに攻撃を受ける',useTrigger:'S・トリガーを使う\nマナの支払いは不要です',toAttack:'次のステップへ進む',endTurn:'ここでターンを終える',skipCharge:'マナを置かずに進む'}[kind]||'表示された条件に合う候補を選ぶ';
}
export function highlightBeginnerTargets(root,m,hintLevel=0,primary=null){
 if(!m)return;if(m.complete){for(const el of root.querySelectorAll('[data-action="battle-step"], [data-action="manual-primary"], [data-action="manual-confirm-attack"], [data-action="manual-mana"], [data-action="manual-confirm-choice"], [data-action="manual-next-step"]'))el.disabled=true;return;}if(!m.human)return;
 const ids=new Set(m.actionIds.map(String)),uids=new Set(m.actionUids||[]),primaryId=primary?.move?.id,primaryAllowed=primary&&!primary.disabled&&(primary.command==='confirmAttack'&&ids.has(String(primary.attackChoice?.id))||primary.command==='targets'&&uids.size||ids.has(String(primaryId))&&(!m.handUid||primary.move.uid===m.handUid)&&(!uids.size||['attack','block'].includes(primary.move.kind)));
 const caption=d=>d.action==='manual-primary'?(m.confirmPayment?beginnerArrowCaption('confirmMana'):primary?.command==='confirmAttack'?'ここで攻撃を確定する':primary?.command==='targets'?'相手を選んで攻撃する':m.actionCaptions?.[primaryId]||'ここをタップ'):d.action==='manual-confirm-choice'?'ここで選択を確定する':d.action==='manual-confirm-attack'?'ここで攻撃を確定する':d.index!==undefined?m.actionCaptions?.[d.index]||'ここをタップ':['manual-creature','manual-next-attacker'].includes(d.action)?m.arrowCreatureText:m.arrowHandText;
 for(const el of root.querySelectorAll('[data-uid], [data-index], [data-action="manual-primary"]')){
  const d=el.dataset;if(d.action==='manual-primary'&&(m.confirmPayment||primaryAllowed)||d.uid&&(d.uid===m.handUid||(d.uid===m.subject||uids.has(d.uid))&&['manual-creature','manual-next-attacker'].includes(d.action))||ids.has(d.index)&&['battle-step','manual-mana','manual-confirm-attack','manual-confirm-choice','manual-next-step'].includes(d.action)){el.classList.add('beginner-highlight');d.beginnerCaption=caption(d)||'ここをタップ';}
 }
}
