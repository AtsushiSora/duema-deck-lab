import {beforeMove,movementIndex,markResults} from './spectator-guide.js?v=0.722.143';
import {externalFactInput2742} from './external-facts2742.js';
import {displayTurn} from './turn-count.js';
import {shieldCards} from './shield-state.js';
import {gameFinished,card,getLegalActions,chooseAI,step} from './engine.js';
import {createAIDecision} from './ai-decision.js?v=0.722.145';

export const AI_SPEEDS={slow:{label:'ゆっくり',delay:3000},normal:{label:'標準',delay:2000},fast:{label:'速い',delay:700},fastest:{label:'最速',delay:200}};
export const aiSpeedLabel=speed=>(AI_SPEEDS[speed]||AI_SPEEDS.normal).label;
const visible=x=>!x.faceDown&&!x.hidden&&!x.sealed;
const rows=(p,player)=>['battle','mana','grave','extra'].flatMap(zone=>(p[zone]||[]).filter(visible).map(x=>({player,zone,uid:x.uid,cardId:x.cardId}))).concat((p.shields||[]).flatMap(shieldCards).filter(x=>x.faceUp).map(x=>({player,zone:'shields',uid:x.uid,cardId:x.cardId})));
// Only public identities and counts enter presentation snapshots. Draws stay anonymous.
export function aiPublicSnapshot(s){return {actions:s.actions,turn:s.turn,round:displayTurn(s),logIndex:s.log.length,players:s.players.map((p,player)=>({cards:rows(p,player),deck:p.deck.length,hand:p.hand.length,mana:p.mana.length,grave:p.grave.length,shields:p.shields.length,battle:p.battle.length}))};}
const cueKeys=(snapshot,id)=>snapshot.players.flatMap(p=>p.cards.filter(x=>x.cardId===id&&x.zone==='battle').map(x=>`creature:${x.player}:${x.uid}`));
export function aiActionCue(s,a,{spectator=false}={}){
 const actor=a.player??1,other=1-actor,subject=spectator?'CPU '+(actor+1):'相手',snapshot=aiPublicSnapshot(s),source=snapshot.players.flatMap(p=>p.cards).find(x=>x.uid===a.uid),cardId=source?.cardId||null,keys=source?.zone==='battle'?['creature:'+source.player+':'+source.uid]:[];
 let text=subject+'が能力の選択を行います',zones=[];
 if(a.kind==='charge'){text=subject+'がカードをマナに置きます';zones=[actor+':mana'];}
 else if(a.kind==='galaxyShield'){text=subject+'がギャラクシールドで表向きのシールドに置きます';zones=[actor+':shields'];}
 else if(a.kind==='pandora'){text=subject+'がパンドラ・シフトで超次元ゾーンへ置きます';zones=[actor+':extra'];}
 else if(a.kind==='play')text=source?`${subject}が「${card(cardId).name}」を使います`:subject+'がカードを使います';
 else if(['block','guardman'].includes(a.kind)&&source){
  text=subject+'が「'+card(cardId).name+'」で'+(a.kind==='block'?'ブロックします':'攻撃を引き受けます');
  const enemy=s.players[other].battle.find(x=>x.uid===s.attack?.attacker&&visible(x));
  if(enemy)keys.push('creature:'+other+':'+enemy.uid);
 }
 else if(a.kind==='effect'&&Array.isArray(a.targets)){
  const targets=a.targets.flatMap(t=>snapshot.players[t?.player]?.cards.filter(x=>x.zone==='battle'&&x.uid===t.uid)??[]);
  for(const x of targets)keys.push('creature:'+x.player+':'+x.uid);
  if(targets.length)text=subject+'が「'+card(targets[0].cardId).name+'」'+(targets.length>1?'ほか'+(targets.length-1)+'体':'')+'を選択';
 }
 else if(a.kind==='attack'){
  text=`${subject}の「${source?card(cardId).name:'クリーチャー'}」が攻撃します`;
  if(a.target==='player'){if(a.shield)keys.push(`shield:${other}:${a.shield}`);else keys.push('player:'+other);text+=' → '+(spectator?'CPU '+(other+1):'あなた')+(s.players[other].shields.length?'のシールド':'へダイレクトアタック');}
  else {const target=s.players[other].battle.find(x=>x.uid===a.target&&visible(x));if(target){keys.push(`creature:${other}:${target.uid}`);text+=` → 「${card(target).name}」`;}}
 }
 else if(a.kind==='skipCharge')text=subject+'がマナに置かずに進みます';
 else if(a.kind==='toAttack')text=subject+'が攻撃のステップに進みます';
 else if(a.kind==='endTurn')text=subject+'がターンを終えます';
 else if(a.kind==='skipDDDSummon')text=subject+'はD・D・Dで召喚せずに進みます';
 else if(a.kind==='noBlock')text=subject+'はブロックせずに攻撃を受けます';
 const why=a.kind==='attack'?(a.target==='player'?s.players[other].shields.length?'シールドを減らします':'ダイレクトアタックを狙います':'場の相手を減らす狙いです'):a.kind==='charge'?'使えるマナを増やす準備です':a.kind==='block'?'攻撃先を変更して守ります':a.kind==='play'&&source&&a.playType==='creature'?'場に戦力を増やします':'';
 if(why&&!spectator)text+='。'+why;
 const defense=['block','guardman'].includes(a.kind)&&s.attack&&actor===1-s.active&&s.players[actor].battle.some(x=>x.uid===a.uid&&visible(x))?{kind:a.kind,player:actor,uid:a.uid,attacker:s.attack.attacker,actions:s.actions}:null;
 const cue={label:subject+'の行動',text,cardId,keys,zones,turn:s.turn,round:displayTurn(s),stage:'before',...(defense?{attackDefense:defense}:{})};
 return spectator?beforeMove(s,a,cue,card):cue;
}
function resultKeys(before,after,id,player){
 const keys=cueKeys(after,id).filter(k=>k.startsWith('creature:'+player+':'));
 const previous=new Set(cueKeys(before,id));
 const added=keys.filter(k=>!previous.has(k));
 return added.length?added:keys.length===1?keys:[];
}
export function aiResultCues(before,s,{opponentOnly=false,spectator=false}={}){
 const after=aiPublicSnapshot(s),publicIds=new Set([...before.players,...after.players].flatMap(p=>p.cards.map(x=>x.cardId)));
 const privateNames=(spectator?s.players:[s.players[1]]).flatMap(hidden=>[...hidden.hand,...hidden.deck,...hidden.shields.filter(x=>!x.faceUp),...hidden.mana.filter(x=>!visible(x)),...hidden.battle.filter(x=>!visible(x))]).filter(x=>!publicIds.has(x.cardId)).map(x=>card(x)?.name).filter(Boolean).sort((a,b)=>b.length-a.length);
 const changes=after.players.flatMap((p,who)=>['deck','hand','mana','grave','shields','battle'].filter(z=>p[z]!==before.players[who][z]).map(z=>`${who}:${z}`));
 const events=s.log.slice(before.logIndex).filter(e=>!opponentOnly||e.player===1);
 return events.map(e=>{
  const privateEvent=(spectator||e.player===1)&&['draw','peek','look','scry','reorder','search'].includes(e.type),cardId=!privateEvent&&publicIds.has(e.cardId)?e.cardId:null;let text=e.text||'能力を処理しました';
  // A declared invasion can be redirected before the evolution stack is formed.
  const previous=e.type==='invasion'&&e.cardId&&s.log[e.index-1];
  if(previous?.type==='entryReplace'&&previous.turn===e.turn&&previous.player===e.player&&previous.cardId===e.cardId)
   text='置換効果により、侵略するカードは重なりませんでした。';
  if(privateEvent){if(e.type==='draw'){const n=String(e.text).match(/(\d+)枚/);text=n?`カードを${n[1]}枚引いた`:'カードを引きました';}else if(e.type==='search')text='山札からカードを探して手札に加えました';else text='非公開のカードを確認しました';}
  if((spectator||e.player===1)&&cardId&&['play','grSummon','trigger','gaiaSummon'].includes(e.type)){
   const unit=s.players[e.player]?.battle.find(x=>visible(x)&&!x.sealed&&x.cardId===cardId&&!before.players[e.player].cards.some(c=>c.zone==='battle'&&c.uid===x.uid));
   if(unit){
    const data=card(cardId);
    if(data.type==='creature')text+=data.blocker?'。ブロッカーを持ちます':data.speedAttacker?'。出たターンから攻撃できる能力を持ちます':'';
   }
  }
  for(const name of privateNames)text=text.split(name).join('非公開のカード');
  // Never attach a private card thumbnail, even if a log contains its internal ID.
  const zoneMap={draw:['deck','hand'],charge:['mana'],ramp:['mana'],break:['shields'],shieldAdd:['shields'],exLifeAdd:['shields'],leave:['battle','grave'],play:['battle'],search:['hand']};
  const zones=zoneMap[e.type]?.map(z=>`${e.player}:${z}`)||changes;
  return {label:spectator?'CPU '+(e.player+1)+'の行動の結果':e.player===1?'相手の行動の結果':'あなたの場の変化',text,cardId,keys:cardId?resultKeys(before,after,cardId,e.player):[],zones,turn:e.turn,round:displayTurn(e),stage:'result'};
 });
}

// This clock advances the existing engine only at a validated AI action boundary.
// Reading cues, changing speed, pausing and opening a dialog never execute a move.
export function createAIPlayback({getState,isActive=()=>true,isBlocked=()=>false,onChange=()=>{},timer=setTimeout,cancelTimer=clearTimeout,legal=getLegalActions,choose=null,cancelChoose=()=>{},disposeChoose=()=>{},cards=null,execute=step,speed='normal',thinkSpeed=()=>null,spectator=false}={}){
 const chooser=!choose&&cards&&typeof Worker!=='undefined'?createAIDecision({cards}):null,pick=choose||(chooser?s=>chooser.choose(s):chooseAI);
 let currentSpeed=AI_SPEEDS[speed]?speed:'normal',paused=false,cue=null,queue=[],plan=null,handle=null,generation=0,disposed=false,position=0,total=0,thinking=false,thinkingGeneration=0;
 // Stop at an action boundary on repeated choices. A legal but long
 // sequence can be continued manually. Never award a win or skip an effect.
 const recent=[],maxPeriod=16;
 let recentTurn=null;
 function progressKey(s,signature,players){
  // Turn numbers never repeat in a continuous sequence. Drop the previous
  // turn's history and retain compact tuples instead of whole snapshots.
  if(recentTurn!==s.turn){recent.length=0;recentTurn=s.turn;}
  const d=s.decision,t=s.triggers;
  return JSON.stringify([s.phase,d?.type,d?.task?.op,d?.selected,d?.remaining,d?.task?.remaining,
   s.pendingEffects?.length,t?.undeclared?.length,t?.declared?.length,t?.entries?.length,signature,
   players.map(({cards,deck,hand,mana,grave,shields,battle},i)=>[deck,hand,mana,grave,shields,battle,
    cards.map(c=>[c.zone,c.uid,c.cardId]),
    s.players[i].battle.filter(visible).map(x=>[!!x.tapped,x.under?.length])])]);
 }
 function cycling(token){
  // Require at least twelve moves, including six complete repeats for longer loops.
  // A different phase, public board or decision progress breaks the pattern.
  if(recent.length===6*maxPeriod+1)recent.shift();
  recent.push(token);
  const end=recent.length-1;
  for(let period=1;period<=maxPeriod;period++){
   const sample=Math.max(12,period*6);
   if(end<sample||token!==recent[end-period])continue;
   let i=end;
   const start=end-sample+period;
   while(i>=start&&recent[i]===recent[i-period])i--;
   if(i<start)return true;
  }
  return false;
 }
 function stalled(s,text,diagnostic='invalid-choice'){
  clear();plan=null;thinking=false;paused=true;recent.length=0;
  cue={label:'対戦を一時停止',text,diagnostic,keys:[],zones:[],turn:s.turn,round:displayTurn(s),stage:'error'};
  notify();return false;
 }
 const retry='操作を確認できませんでした。再生で再試行できます。繰り返す場合はログから不具合をご報告ください。';
 const active=()=>!disposed&&isActive(),aiTurn=()=>{const s=getState();return s&&!gameFinished(s)&&!externalFactInput2742(s)&&(spectator||(s.decision?.player??s.active)===1);};
 const clear=()=>{generation++;if(handle!==null)cancelTimer(handle);handle=null;};
 const snapshot=()=>({spectator,speed:currentSpeed,paused,cue,position,total,thinking,hasNext:thinking||!!plan||queue.length>0||!!aiTurn(),pending:queue.length+(plan?1:0)});
 const notify=()=>onChange(snapshot());
 const cancelThinking=()=>{thinkingGeneration++;if(!thinking)return;thinking=false;cue=null;chooser?.cancel();cancelChoose();};
 const pace=()=>{
  const normal=AI_SPEEDS[currentSpeed].delay;
  if(!plan&&!queue.length&&aiTurn()){
   const wait=AI_SPEEDS[thinkSpeed()]?.delay??normal;
   return cue?.quietPhase&&!spectator&&currentSpeed!=='slow'?Math.min(450,wait):wait;
  }
  // Preserve the full pause for card choices, spectators and slow playback.
  return plan?.pass&&!spectator&&currentSpeed!=='slow'?Math.min(normal,450):normal;
 };
 const schedule=()=>{clear();if(!active()||isBlocked()||paused||thinking||!snapshot().hasNext)return;const token=generation;handle=timer(()=>{handle=null;if(token!==generation||!active()||isBlocked()||paused)return;advance();},pace());};
 const announce=(s,a)=>{
  if(!a||!spectator&&a.player!==1)return false;
  const moves=legal(s),signature=JSON.stringify(a);
  if(!moves.some(x=>JSON.stringify(x)===signature))return false;
  const forcedPass=moves.length===1&&(
   s.decision?.type==='block'&&a.kind==='noBlock'||
   s.decision?.type==='dddSummon'&&a.kind==='skipDDDSummon');
  plan={state:s,signature,actions:s.actions,pass:forcedPass||(!s.decision&&['toAttack','skipCharge','endTurn'].includes(a.kind))};
  cue=aiActionCue(s,a,{spectator});position=0;total=0;return true;};
 function advance(){
  clear();if(!active()||isBlocked()||thinking)return false;
  const s=getState();
  if(plan){
   const pending=plan;plan=null;
   const a=s===pending.state&&s.actions===pending.actions&&aiTurn()?legal(s).find(a=>(spectator||a.player===1)&&JSON.stringify(a)===pending.signature):null;
   if(!a){queue=[];cue=null;notify();schedule();return false;}
   const before=aiPublicSnapshot(s);
   const token=progressKey(s,pending.signature,before.players);
   if(cycling(token))return stalled(s,'同じ選択が続いています。ログを確認して、続ける場合は再生を押してください。','repeated-choice');
   const from=spectator?movementIndex(s,shieldCards):null,reason=cue?.reason;
   try{execute(s,a);}catch{
    queue=[];
    return stalled(s,'操作中にエラーが起きました。ログから不具合報告用の記録を保存できます。','action-error');
   }
   queue=aiResultCues(before,s,{spectator});
   // The phase name was already announced. Only shorten the repeated
   // result when there is no effect, decision, or change of player.
   if(!spectator&&!s.decision&&s.active===a.player&&queue.length===1&&pending.pass&&
     ((a.kind==='toAttack'&&s.log.at(-1)?.type==='phase')||
      (a.kind==='skipCharge'&&s.log.at(-1)?.type==='skip')))queue[0].quietPhase=true;
   if(spectator){
    queue=markResults(queue,s.log.slice(before.logIndex),from,movementIndex(s,shieldCards));
    if(queue[0]&&reason)queue[0].reason=reason;
    if(queue.length>1){
     const steps=queue.map(({text,route})=>({text,route}));
     for(const item of queue)item.steps=steps;
    }
   }
   total=queue.length;position=queue.length?1:0;
   cue=queue.shift()||{label:spectator?'CPU '+(a.player+1)+'の行動の結果':'相手の行動の結果',text:spectator?'CPUの選択を処理しました':'相手の選択を処理しました',keys:[],zones:[],turn:s.turn,round:displayTurn(s),stage:'result'};
  }else if(queue.length){cue=queue.shift();position++;}
  else if(aiTurn()){
   let result;try{
    // Forced passes have no strategic choice. Avoid cloning the entire match
    // into a worker, but still announce and revalidate before execution.
    const moves=chooser&&(!s.decision||s.decision.type==='block'||s.decision.type==='dddSummon')?legal(s):null;
    const only=moves?.length===1?moves[0]:null;
    const forced=only&&(!s.decision?['toAttack','skipCharge','endTurn'].includes(only.kind):
     (s.decision.type==='block'&&only.kind==='noBlock')||
     (s.decision.type==='dddSummon'&&only.kind==='skipDDDSummon'));
    result=forced?only:pick(s);
   }catch{return stalled(s,retry);}
   if(result&&typeof result.then==='function'){
    const token=++thinkingGeneration,actions=s.actions;thinking=true;cue={label:spectator?'CPU '+((s.decision?.player??s.active)+1)+'の行動':'相手の行動',text:spectator?'CPUが考えています…':'相手が考えています…',keys:[],zones:[],turn:s.turn,round:displayTurn(s),stage:'thinking'};position=0;total=0;notify();
    // Only a replaced match needs a new clock. A move on the current
    // match already owns its next timer. Never queue one from a stale reply.
    const stale=()=>{
     const replaced=getState()!==s;
     if(!replaced&&s.actions===actions&&aiTurn())return false;
     cue=null;notify();if(replaced)schedule();return true;
    };
    Promise.resolve(result).then(a=>{
     if(token!==thinkingGeneration)return;
     thinking=false;cue=null;
     if(!active()||isBlocked())return;
     if(stale())return;
     if(!announce(s,a))return stalled(s,retry);
     notify();schedule();
    }).catch(()=>{
     if(token!==thinkingGeneration)return;
     thinking=false;cue=null;if(!active()||isBlocked()||stale())return;
     paused=true;cue={label:spectator?'CPUの行動':'相手の行動',diagnostic:'invalid-choice',text:spectator?'CPUの思考を再開してください':'相手の思考を再開してください',keys:[],zones:[],turn:s.turn,round:displayTurn(s),stage:'error'};notify();
    });return true;
   }
   // The synchronous fallback must reject stale choices just like the worker.
   if(!announce(s,result))return stalled(s,retry);
  }else return false;
  notify();schedule();return true;
 }
 return {
  snapshot,capture:()=>aiPublicSnapshot(getState()),
  start(){if(!active()||isBlocked()||thinking)return;if(!cue&&!plan&&!queue.length&&aiTurn()&&!paused&&!AI_SPEEDS[thinkSpeed()])advance();else schedule();},
  suspend(){clear();cancelThinking();},
  setSpeed(value){if(!AI_SPEEDS[value])return;currentSpeed=value;notify();schedule();},
  togglePause(){paused=!paused;if(paused)cancelThinking();notify();if(!paused&&!cue&&aiTurn()&&!AI_SPEEDS[thinkSpeed()])advance();else schedule();},
  next(){if(!active()||isBlocked())return;paused=true;if(!advance())notify();},
  reset(){clear();cancelThinking();recent.length=0;queue=[];plan=null;cue=null;position=0;total=0;},
  recordHuman(before){clear();cancelThinking();recent.length=0;plan=null;queue=aiResultCues(before,getState(),{opponentOnly:true});total=queue.length;position=total?1:0;cue=queue.shift()||null;},
  dispose(){clear();cancelThinking();chooser?.dispose();disposeChoose();disposed=true;recent.length=0;queue=[];plan=null;cue=null;}
 };
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function aiPlaybackControlsHTML(playback,{compact=false,includeLog=true,includePause=true}={}){
 if(!playback)return '';
 const {paused,hasNext,speed}=playback;
 return `<div class="ai-playback-buttons${compact?' is-compact':''}"><button data-action="manual-speed" aria-label="AIの速さを変更">${compact?'':'<span class="ai-speed-prefix">速さ：</span>'}${aiSpeedLabel(speed)}</button>${includePause?`<button data-action="manual-ai-pause"${compact?` aria-label="${paused?'AIの対戦を再開':'AIの対戦を一時停止'}"`:''} aria-pressed="${paused}" ${!hasNext&&!paused?'disabled':''}>${compact?(paused?'▶':'Ⅱ'):(paused?'▶ 再開':'Ⅱ 一時停止')}</button>`:''}${includeLog?'<button type="button" data-action="manual-log" aria-label="対戦ログを開く">ログ</button>':''}</div>`;
}
export function aiPlaybackHTML(playback){
 if(!playback)return '';
 const {paused,hasNext,position,total,speed,spectator}=playback,idle=!playback.cue&&!hasNext,cue=playback.cue||(idle?{label:'対戦ログ',text:'これまでの行動を確認'}:{label:spectator?'CPUの行動':'相手の行動',text:paused?(spectator?'CPUの対戦を一時停止しています':'相手AIを一時停止しています'):(spectator?'CPUの行動を確認します':'相手の行動を確認します')});
 return `<section class="ai-playback ${paused&&!idle?'is-paused':''}" aria-label="対戦の操作とログ"><button class="ai-cue" data-action="${idle?'manual-log':'manual-ai-detail'}" aria-label="${idle?'対戦ログを開く':'行動の説明を詳しく見る'}"><small>${paused&&!idle?'一時停止中 · ':''}${spectator&&total>1?`処理 ${position}/${total} · `:''}${cue.moment?esc(cue.moment)+' · ':''}${esc(cue.label)}${!spectator&&total>1?` · ${position}/${total}`:''}</small><strong role="status" aria-live="polite" aria-atomic="true">${esc(cue.text)}${cue.reason&&cue.stage==='before'?'　'+esc(cue.reason):''}</strong></button>${aiPlaybackControlsHTML(playback)}</section>`;
}
export function applyAIHighlights(area,cue){
 if(!area?.querySelectorAll||!cue)return;
 const keys=new Set(cue.keys||[]),zones=new Set(cue.zones||[]);
 const stage=area.closest?.('.manual-stage');
 if(stage&&Number.isInteger(cue.actor)){
  for(const [who,selector] of ['.own-field','.opponent-field'].entries()){
   const field=area.querySelector?.(selector);
   for(const [z,sel] of [['deck','.guide-deck-count,.tabletop-card-back'],['grave','.guide-grave,.tabletop-grave-card'],['hand','.tabletop-player>span']]){
    const el=field?.querySelector(sel);
    if(el)el.dataset.playbackZone=who+':'+z;
   }
  }
 }
 if(stage&&cue.moment)stage.dataset.watchMoment=cue.moment;
 for(const m of cue.moves||[]){
  for(const el of area.querySelectorAll('[data-playback-zone]')){
   if(el.dataset.playbackZone===m.from)el.classList.add('watch-from');
   if(el.dataset.playbackZone===m.to)el.classList.add('watch-to');
  }
 }
 for(const el of area.querySelectorAll('[data-visual-key],[data-playback-zone]'))el.classList.toggle('ai-highlight',keys.has(el.dataset.visualKey)||zones.has(el.dataset.playbackZone));
}
