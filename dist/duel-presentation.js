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
export function finishHTML(game,{art,lookup,online=false,seat=0,spectator=false}={}){
 const winner=winningCard(game,online),name=winner?.name||(!online&&winner&&lookup?.(winner.id)?.name);
 const verdict=![0,1].includes(game.winner)||spectator?'neutral':game.winner===seat?'win':'loss';
 const label=verdict==='win'?'VICTORY':verdict==='loss'?'DEFEAT':'RESULT';
 return `<section class="finish-panel" data-finish="${verdict}">${name&&art?`<div class="finish-art">${art(winner.id,{artId:winner.artId})}</div>`:''}<div><b>${label}</b><small>${verdict==='loss'?'敗北 · ':verdict==='win'?'勝利 · ':''}${displayTurn(game)}ターン目</small>${name?`<strong>${esc(name)}</strong>`:''}<p>${esc(game.reason)}</p></div></section>`;
}

// One observer per screen, not part of the saved match. Repaints, history
// navigation, and reopening a menu cannot advance the simulation or replay FX.
export function createMatchEffects(){
 let owner=null,last=null,layer=null,timer,remoteCode=null;
 const started=new WeakSet();
 function clear(){clearTimeout(timer);layer?.remove();layer=null;}
 return function sync(root,key,game,{online=false,revision=0,seat=0,lookup,streak=false,skip=false}={}){
  if(!game||!key){clear();owner=last=null;return;}
  const fresh=owner!==key,step=online?revision:game.actions;
  if(!fresh&&last.step===step){if(skip)clear();return;}
  const prev=fresh?null:last;
  const seen=online?remoteCode===key:started.has(key);
  if(online)remoteCode=key;
  else if(typeof key==='object')started.add(key);
  const players=game.players.map(p=>({shields:p.shieldCount??p.shields?.length??0,field:(p.battle||[]).map(x=>x.uid)}));
  const log=online?[]:game.log||[];
  owner=key;last={step,players,logs:log.length};clear();
  const doc=root.ownerDocument;
  if(skip||!doc||!doc.createElement||doc.hidden||!doc.body?.append||prev&&step<prev.step)return;
  const motion=doc.documentElement?.dataset?.motion;
  const reduce=doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if(motion==='light'||motion==='system'&&reduce)return;
  let kind='',label='',target;
  if(streak&&!fresh){kind='record';label='自己ベスト更新';}
  else if([0,1].includes(game.winner)||game.outcome)return;
  else if(fresh&&!seen&&game.turn===1&&(online?revision<=2:step===0)){
   kind='opening';label=game.first===seat?'先攻　 VS　 後攻':'後攻　 VS　 先攻';
  }else if(prev){
   const broken=!online&&log.slice(prev.logs).some(x=>x.type==='break');
   const lost=players.findIndex((p,i)=>p.shields<prev.players[i].shields);
   if(lost>=0){
    kind='shield';label=broken?'シールドブレイク':'シールド減少';
    target=root.querySelector((lost===seat?'.own-field':'.opponent-field')+' .play-shields');
   }else{
    for(const [i,p] of game.players.entries()){
     const boss=p.battle?.find(x=>{
      if(x.hidden||x.faceDown||x.sealed||prev.players[i].field.includes(x.uid))return false;
      const c=online?x:lookup?.(x.cardId);
      return c?.type==='creature'&&Number(c.cost)>=7;
     });
     if(!boss)continue;
     kind='summon';label='切り札登場';
     target=[...root.querySelectorAll('.play-creature [data-uid]')].find(el=>el.dataset.uid===String(boss.uid));
     break;
    }
   }
  }
  if(!kind)return;
  const short=motion==='reduced'||reduce;
  if(target&&!short)target.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:420});
  layer=doc.createElement('div');layer.className='duel-flash';layer.dataset.event=kind;
  layer.setAttribute('aria-hidden','true');layer.textContent=label;doc.body.append(layer);
  timer=setTimeout(clear,short?350:850);
 };
}
