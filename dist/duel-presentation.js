import {guideURL} from './guide-link.js';
import {avatarPair} from './avatar-ui.js';
import {displayTurn} from './turn-count.js';
import {escapeBattleText as esc} from './battle-interaction-ui.js';

// Never infer a finisher from cost, power, or the last card played. In an
// online match only the already public attacker can provide a card image.
export function winningCard(game,online=false){
 if(![0,1].includes(game.winner)||game.reason!=='ダイレクトアタックが成立')return null;
 const attack=game.attack,field=game.players?.[game.winner]?.battle||[];
 const creature=attack?.target==='player'&&game.active===game.winner?
  field.find(x=>x.uid===attack.attacker&&!x.hidden&&!x.faceDown&&!x.sealed):null;
 if(online)return creature?.id?{id:creature.id,name:creature.name,artId:creature.artId}:null;
 const end=game.log?.at(-1);
 if(end?.type!=='finish'||end.player!==game.winner||!end.cardId)return null;
 return {id:end.cardId,artId:creature?.cardId===end.cardId?creature.artId:undefined};
}
export function recapHTML(review,art,lookup){
 const {stats,swing,star}=review||{};
 if(!stats)return '';
 const note=swing?`${swing.round}ターン目　${swing.own?'自分':'相手'}のシールド ${swing.before} → ${swing.after}`:'';
 const tip=!stats.summons?'序盤に使える軽いクリーチャーや手札補充の枚数を確認しましょう。':
  !stats.attacks?'攻撃前に止められた場面を確認し、出たターンに攻撃できるカードも検討しましょう。':
  swing?.own?'このターンの前に使えるブロッカーやS・トリガーを見直しましょう。':
  '攻撃を続けられるよう、手札補充と切り札のバランスを確認しましょう。';
 return `<section class="duel-recap" aria-label="自分の対戦記録">
 ${star&&art?`<div class="duel-star">${art(star.id)}<span>活躍したカード　${esc(star.count)}回行動<strong>${esc(lookup?.(star.id)?.name||'')}</strong></span></div>`:''}
 <dl>${[['攻撃',stats.attacks],['召喚',stats.summons],['被破壊',stats.destroyed],['最大パワー',stats.peak||'―']].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 ${note?`<p><b>転機</b>　${esc(note)}</p>`:''}
 <details><summary>デッキ調整のヒント</summary><p>${tip}</p><small>対戦ログで確認できた回数と、操作後の盤面の最大値です。転機はシールドの減少が最大だった場面です。</small></details></section>`;
}
export function finishHTML(game,{art,lookup,avatars,nickname,online=false,seat=0,spectator=false,review,headline}={}){
 const winner=winningCard(game,online),name=winner?.name||(!online&&winner&&lookup?.(winner.id)?.name);
 const verdict=![0,1].includes(game.winner)||spectator?'neutral':game.winner===seat?'win':'loss';
 const player=online?game.players?.[seat]?.name:nickname;
 const opponent=online?game.players?.[1-seat]?.name:'CPU';
 const matchup=!spectator&&player&&opponent?`<small class="finish-matchup">${esc(player)} vs ${esc(opponent)}</small>`:'';
 const url=winner&&name&&guideURL('history',winner.id,winner.artId,globalThis.location?.hostname);
 const more=url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline">決め手のカードを解説で見る ↗</a>`:'';
 const label=verdict==='win'?'VICTORY':verdict==='loss'?'DEFEAT':'RESULT';
 return `<section class="finish-panel" data-finish="${verdict}"${!online&&game.challenge&&verdict==='win'?' data-legend-win':''}>${name&&art?`<div class="finish-art">${art(winner.id,{artId:winner.artId})}</div>`:''}<div>${avatars?avatarPair(...avatars,label):`<b>${label}</b>`}${matchup}<small>${verdict==='loss'?'敗北 · ':verdict==='win'?'勝利 · ':''}${displayTurn(game)}ターン目</small>${name?`<strong>${esc(name)}</strong>`:''}<p>${esc(game.reason)}</p>${more}${headline?`<strong class="duel-medal">${esc(headline)}</strong>`:''}</div></section>${recapHTML(review,art,lookup)}`;
}

// One observer per screen, not part of the saved match. Repaints, history
// navigation, and reopening a menu cannot advance the simulation or replay FX.
function publicCard(x){return x?.uid!=null&&!x.hidden&&!x.faceDown&&!x.sealed;}
// Only follow a previously public battlefield card. Never infer a card from a change in counts.
function departure(game,previous,entries,seat,online,spectator){
 for(const [i,p] of game.players.entries()){
  for(const [zone,name] of [['grave','墓地'],['mana','マナ'],['hand','手札']]){
   if(online&&zone==='hand'&&i!==seat)continue;
   const moved=p[zone]?.filter(x=>publicCard(x)&&previous[i].field.includes(x.uid));
   if(!moved?.length)continue;
   const destroyed=zone==='grave'&&moved.every(x=>x.cardId&&entries.some(e=>e.type==='leave'&&e.destroyed&&e.cardId===x.cardId&&e.player===i));
   return {i,zone,kind:destroyed?'destroy':'move',label:(destroyed?'破壊 · ':'')+(spectator?'CPU '+(i+1):i===seat?'自分':'相手')+'の場 → '+name+(moved.length>1?' ×'+moved.length:'')};
  }
 }
}
export function createMatchEffects(){
 let owner=null,last=null,layer=null,timer,remoteCode=null;
 const started=new WeakSet();
 function clear(){clearTimeout(timer);layer?.remove();layer=null;}
 return function sync(root,key,game,{online=false,spectator=false,revision=0,event=null,seat=0,lookup,avatars,streak=false,skip=false}={}){
  if(!game||!key){clear();owner=last=null;return;}
  const fresh=owner!==key,step=online?revision:game.actions;
  if(!fresh&&last.step===step){if(skip)clear();return;}
  const prev=fresh?null:last;
  const seen=online?remoteCode===key:started.has(key);
  if(online)remoteCode=key;
  else if(typeof key==='object')started.add(key);
  const players=game.players.map(p=>({shields:p.shieldCount??p.shields?.length??0,field:(p.battle||[]).filter(publicCard).map(x=>x.uid)}));
  const log=online?[]:game.log||[];
  const attacker=game.attack&&game.players[game.active]?.battle?.find(x=>
   x.uid===game.attack.attacker&&!x.hidden&&!x.faceDown&&!x.sealed);
  const blocker=attacker&&game.attack.blockUid!=null&&game.players[1-game.active]?.battle?.find(x=>
   x.uid===game.attack.blockUid&&!x.hidden&&!x.faceDown&&!x.sealed);
  const ended=[0,1].includes(game.winner)||!!game.outcome;
  owner=key;last={step,players,logs:log.length,attacker:attacker?.uid,blocker:blocker?.uid,ended};clear();
  const doc=root.ownerDocument;
  if(skip||!doc||!doc.createElement||doc.hidden||!doc.body?.append||prev&&(step<prev.step||online&&step!==prev.step+1))return;
  const motion=doc.documentElement?.dataset?.motion;
  const reduce=doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if(motion==='light'||motion==='system'&&reduce)return;
  const short=motion==='reduced'||reduce;
  const cardNode=uid=>[...root.querySelectorAll('.play-creature [data-uid]')].find(el=>el.dataset.uid===String(uid));
  if(ended&&prev&&!prev.ended&&!short)root.querySelector('.finish-panel')?.animate?.(
   [{filter:'brightness(1.45)',transform:'translateY(5px)'},{filter:'brightness(1)',transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
  let kind='',label='',target;
  if(streak&&!fresh){kind='record';label='自己ベスト更新';}
  else if(ended)return;
  else if(fresh&&!seen&&game.turn===1&&(online?revision<=2:step===0)){
   kind='opening';label=game.first===seat?'先攻　 VS　 後攻':'後攻　 VS　 先攻';
  }else if(prev){
   // Never replay a stale public event on reconnect or after a skipped revision.
   const changed=online&&step===prev.step+1?event:null;
   const entries=log.slice(prev.logs);
   const move=departure(game,prev.players,entries,seat,online,spectator);
   const broken=online?changed?.signal==='break':log.slice(prev.logs).some(x=>x.type==='break');
   const lost=players.findIndex((p,i)=>p.shields<prev.players[i].shields);
   if(lost>=0){
    const delta=prev.players[lost].shields-players[lost].shields;
    kind='shield';label=(broken?'シールドブレイク':'シールド減少')+(delta>1?' ×'+delta:'');
    target=root.querySelector((lost===seat?'.own-field':'.opponent-field')+' .play-shields');
   }else if(blocker&&(prev.blocker!==blocker.uid||prev.attacker!==attacker.uid)){
    kind='block';label='ブロック';target=cardNode(blocker.uid);
   }else if(changed?.action==='block'||!online&&log.slice(prev.logs).some(x=>x.type==='block')){
    // A completed battle can remove the blocker in the same step.
    kind='block';label='ブロック';
   }else if(changed?.signal==='trigger'||!online&&log.slice(prev.logs).some(x=>x.type==='trigger')){
    kind='trigger';label='S・トリガー発動';
   }else if(attacker&&prev.attacker!==attacker.uid){
    kind='attack';target=cardNode(attacker.uid);
    label=game.attack.target==='player'?(players[1-game.active].shields?'シールドへ攻撃':'ダイレクトアタック'):'クリーチャーへ攻撃';
   }else if(move){
    kind=move.kind;label=move.label;
    if(move.zone!=='hand')target=root.querySelector((move.i===seat?'.own-field':'.opponent-field')+' [data-zone="'+move.zone+'"]');
   }else{
    let entrant;
    for(const [i,p] of game.players.entries()){
     const boss=p.battle?.find(x=>{
      if(x.hidden||x.faceDown||x.sealed||prev.players[i].field.includes(x.uid))return false;
      const c=online?x:lookup?.(x.cardId);
      if(c?.type!=='creature')return false;
      entrant??=x;
      return Number(c.cost)>=7;
     });
     if(!boss)continue;
     kind='summon';label='切り札登場';
     target=cardNode(boss.uid);
     break;
    }
    if(!kind&&!entrant&&entries.some(e=>e.type==='ability'||e.type==='effect')){
     kind='ability';label='能力発動';
    }else if(!kind&&!entrant&&changed?.action==='effect'){
     kind='ability';label='効果処理';
    }
    // A quiet highlight keeps routine entries clear of the decision controls.
    if(!kind&&entrant&&!short)cardNode(entrant.uid)?.animate?.(
     [{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:300});
   }
  }
  if(!kind)return;
  if(target&&!short)target.animate?.(kind==='attack'?[{filter:'brightness(1)'},{filter:'brightness(1.6) drop-shadow(0 0 8px #ffa553)'},{filter:'brightness(1)'}]:[{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:420});
  layer=doc.createElement('div');layer.className='duel-flash';layer.dataset.event=kind;
  layer.setAttribute('aria-hidden','true');
  const pair=kind==='opening'&&avatars?.();
  if(pair)layer.innerHTML=avatarPair(...pair,label);
  else layer.textContent=label;
  doc.body.append(layer);
  timer=setTimeout(clear,short?350:850);
 };
}
