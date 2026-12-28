// Gestures only route to existing, revision-checked controls. No move is made on pointerdown.
const handSelector='.hand-shelf-card,.manual-hand-card';
const none=()=>{};
export function swipeKind(dx,dy){
 return -dy>=46&&-dy>Math.abs(dx)*1.4?'use':Math.hypot(dx,dy)>12?'cancel':'tap';
}
export function attackDrops(actions,uid,enemy){
 const moves=actions.filter(a=>a.kind==='attack'&&a.uid===uid),targets=new Map();
 for(const a of moves){
  const key=a.target==='player'?a.shield?enemy.shields?.findIndex(x=>x.uid===a.shield):a.shieldIndex??'player':
   a.target??a.targetUids?.find(id=>enemy.battle.some(x=>x.uid===id));
  if(key==null||key===-1)continue;
  targets.set(key,targets.has(key)?null:a);
 }
 return targets;
}
export function bindDuelBoard(root,{game,seat=0,actions=[],inspect,attack,valid,lookup,online=false,finished=false,progress}){
 if(!game||!root?.ownerDocument?.elementFromPoint||finished)return none;
 const doc=root.ownerDocument,win=doc.defaultView,enemy=game.players[1-seat],listeners=[];
 const all=(s,base=root)=>[...base.querySelectorAll(s)];
 const on=(el,type,fn)=>{el.addEventListener(type,fn,true);listeners.push(()=>el.removeEventListener(type,fn,true));};
 const nodes=new Map(),sources=new Map(),targets=new Map();
 for(const [who,field] of [[seat,'.own-field'],[1-seat,'.opponent-field']]){
  const zone=root.querySelector(field);if(!zone)continue;
  const player=game.players[who],mine=who===seat;
  const label=zone.querySelector('.play-player')||zone.querySelector('.play-shields');
  if(label){label.dataset.visualKey='player:'+who;if(!mine)nodes.set('player',label);}
  all('.shield-tile',zone).forEach((el,i)=>{
   if(online)el.dataset.visualKey='shield:'+who+':'+i;
   if(!mine)nodes.set(i,el);
  });
  for(const el of all('.creature-tap',zone)){
   const uid=el.dataset.uid,c=player.battle.find(x=>x.uid===uid);
   if(!c)continue;
   el.dataset.visualKey='creature:'+who+':'+uid;
   if(!mine)nodes.set(uid,el);
   else if(actions.some(a=>a.kind==='attack'&&a.uid===uid)){
    sources.set(el,attackDrops(actions,uid,enemy));el.classList.add('can-drag-attack');
   }
   markPower(el,c,lookup);
   if(!c.hidden&&!c.faceDown&&!c.sealed&&(c.status?.effects?.some(e=>e.name.includes('能力が無効'))||el.closest('.play-creature')?.querySelector('.creature-tags')?.textContent.includes('能力無効'))){
    el.classList.add('duel-muted');el.setAttribute('aria-label',el.getAttribute('aria-label')+'・能力無効');
   }
  }
  for(const lane of all('.play-creatures,.board-mana-cards,.shield-tiles',zone)){
   lane.classList.toggle('duel-crowded',lane.children.length>6);
  }
 }
 effectFocus(root,{game,actions,lookup,online,seat,progress});
 const own=game.players[seat];
 for(const el of all(handSelector)){
  const button=el.querySelector('.quick-inspect')||el;
  const c=own.hand.find(x=>x.uid===button.dataset.uid);
  if(!c||c.hidden)continue;
  el.classList.add('duel-swipe');targets.set(el,{button,c});
  const quick=el.querySelector('.quick-use');
  const hint=(quick?'上スワイプで'+quick.textContent+'、':'')+'長押しで詳細';
  el.title=hint;button.setAttribute('aria-description',hint);
 }
 let drag=null;
 function clear(){
  if(!drag)return;
  win.clearTimeout(drag.timer);
  for(const el of drag.drops.keys())el.classList.remove('duel-drop','duel-over');
  root.classList.remove('duel-targeting');drag.el.classList.remove('duel-lift');
  drag=null;
 }
 function down(e){
  if(drag||!e.isPrimary){clear();return;}
  if(e.button!==0||!valid())return;
  const el=e.target.closest(handSelector+',.can-drag-attack'),hand=targets.get(el),moves=sources.get(el);
  if(!hand&&!moves)return;
  const d=drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,hand,drops:new Map()};
  if(hand)d.timer=win.setTimeout(()=>{
   if(drag!==d||!valid()||!el.isConnected)return;
   d.held=true;inspect(hand.c);
  },480);
  else for(const [key,a] of moves)if(a&&nodes.has(key))d.drops.set(nodes.get(key),a);
 }
 function hit(d,e){
  const current=doc.elementFromPoint(e.clientX,e.clientY);
  for(const [el,a] of d.drops)if(el.contains(current))return a;
 }
 function move(e){
  const d=drag;if(!d||e.pointerId!==d.id||d.held)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y,kind=swipeKind(dx,dy);
  if(kind==='tap'&&!d.moved)return;
  d.moved=true;win.clearTimeout(d.timer);
  if(d.hand){if(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy))d.scroll=true;
   d.el.classList.toggle('duel-lift',!d.scroll&&kind==='use');return;}
  root.classList.add('duel-targeting');
  const hover=hit(d,e);
  for(const [el,a] of d.drops){el.classList.add('duel-drop');el.classList.toggle('duel-over',hover===a);}
 }
 function up(e){
  const d=drag;if(!d||d.id!==e.pointerId)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y,kind=swipeKind(dx,dy);
  const drop=!d.hand&&hit(d,e);
  clear();if(!d.held&&!d.moved&&kind==='tap')return;
  // A compatibility click may be dispatched against a newly rendered control.
  const block=event=>{if(event.isTrusted&&event.detail&&Math.hypot(event.clientX-e.clientX,event.clientY-e.clientY)<32){event.preventDefault();event.stopImmediatePropagation();}};
  doc.addEventListener('click',block,true);win.setTimeout(()=>doc.removeEventListener('click',block,true),320);
  if(d.held||d.scroll||!d.el.isConnected||!valid())return;
  if(d.hand){if(kind==='use')(d.el.querySelector('.quick-use')||d.hand.button).click();}
  else if(drop&&Math.hypot(dx,dy)>28)attack(drop.id);
 }
 on(root,'pointerdown',down);on(win,'pointermove',move);on(win,'pointerup',up);
 on(win,'pointercancel',clear);on(win,'blur',e=>{if(e.target===win)clear();});on(doc,'visibilitychange',clear);
 for(const type of ['contextmenu','dragstart'])on(root,type,e=>{if(e.target.closest('.duel-swipe,.can-drag-attack'))e.preventDefault();});
 return ()=>{clear();for(const off of listeners)off();};
}
function markPower(el,c,lookup){
 if(c.hidden||c.sealed||c.faceDown)return;
 const meter=el.querySelector('.creature-current-power');
 if(!meter)return;
 const base=lookup(c.cardId||c.id)?.power;
 const current=Number(meter.textContent.replaceAll(',','').trim());
 if(!Number.isFinite(base)||!Number.isFinite(current)||current===base||!meter.textContent.trim())return;
 const note=(current>base?'▲ +':'▼ ')+(current-base);
 meter.dataset.delta=current>base?'up':'down';
 meter.title='元のパワー '+base+' → '+current+'（'+note+'）';
 el.setAttribute('aria-label',el.getAttribute('aria-label')+'・'+meter.title);
}
export function effectFocus(root,{game,actions,lookup,online,seat,progress}){
 const d=game.decision;if(!d||online&&game.actor!==seat)return;
 const id=d.source?.cardId||d.source||d.task?.source;
 const origins=[d.uid,d.task?.uid,d.task?.sourceUid].filter(Boolean);
 const visible=id&&game.players.some(p=>[...p.battle,...p.mana,...p.grave].some(c=>origins.includes(c.uid)&&c.cardId===id&&!c.faceDown&&!c.sealed&&!c.hidden));
 const source=online?game.manaPayment?.source||game.effectSource:d.use?.name||(visible?lookup(id)?.name:'');
 const selected=progress?.selected||[];
 const candidates=new Set(actions.flatMap(a=>{
  const value=d.choices?.[a.choice]?.value;
  return [a.uid,...(a.targetUids||[]),typeof value==='string'?value:value?.uid];
 }).filter(Boolean));
 for(const el of root.querySelectorAll('.creature-tap,.board-mana-card')){
  const uid=el.dataset.uid||el.dataset.visualKey?.split(':').slice(2).join(':');
  if(!uid)continue;
  const index=selected.findIndex(x=>x.uid===uid);
  if(index>=0)el.dataset.duelOrder=String(index+1);
  else if(candidates.has(uid))el.classList.add('duel-choice');
 }
 const title=online?d:d.title;
 const labeled=source&&!title?.includes(source)?'発動中　'+source:'';
 const slot=root.querySelector('.battle-next-action .battle-next-buttons,.manual-choices,.online-action-drawer .online-actions');
 if(!slot||game.manaPayment||d.type==='manaPayment'||(!source&&!selected.length&&!title))return;
 const row=slot.ownerDocument.createElement('div');row.className='duel-focus';
 row.textContent=[labeled,title,selected.length?'選択順　'+selected.map((x,i)=>(i+1)+'. '+x.label).join(' → '):''].filter(Boolean).join('　');
 row.title=row.textContent;slot.before(row);
}

export function projectedArrow(game,seat,preview){
 const a=game.attack|| (preview?.kind==='attack'?preview:null);
 if(!a)return null;
 const who=game.attack?a.player:seat;
 if(![0,1].includes(who))return null;
 const enemy=game.players[1-who],source=game.players[who].battle.find(x=>x.uid===(a.attacker||a.uid));
 const target=enemy.battle.find(x=>a.target?x.uid===a.target:a.targetUids?.includes(x.uid));
 if(!source||!target&&a.target!=='player')return null;
 const shield=Number.isInteger(a.shieldIndex)&&a.shieldIndex>=0;
 return {preview:!game.attack,from:{key:'creature:'+who+':'+source.uid,label:source.name},
  to:{key:target?'creature:'+(1-who)+':'+target.uid:shield?'shield:'+(1-who)+':'+a.shieldIndex:'player:'+(1-who),label:target?.name||'相手'}};
}
// Acknowledged changes are read in order without driving the engine or polling.
let ticker;
function publicSequence(root,room,feedback,lookup){
 const slot=root.querySelector('.battle-commentary strong,.tabletop-status-copy span[role=status]');
 const key=room.code+'-'+room.seat;
 if(ticker?.key!==key)ticker={key,revision:room.revision,queue:[]};
 if(room.revision>ticker.revision){
  const missed=room.revision-ticker.revision>1;
  ticker.revision=room.revision;
  const rows=feedback?.items||[];
  const lines=rows.filter(x=>x.player!==room.seat||missed).map(x=>{
   const name=x.cardId&&lookup(x.cardId)?.name;
   return (x.player===room.seat?'自分':'相手')+'・'+(name?'《'+name+'》':'')+x.text;
  });
  if(missed&&lines.length)lines[0]='復帰・更新 '+lines.length+'件　'+lines[0];
  ticker.queue.push(...lines);ticker.queue=ticker.queue.slice(-16);
 }
 if(!slot)return none;
 const state=ticker,original=slot.textContent;
 let timer;
 function tick(){
  if(state!==ticker||!slot.isConnected)return;
  if(!state.queue.length){slot.textContent=original;return;}
  slot.textContent=state.queue[0];
  timer=setTimeout(()=>{state.queue.shift();tick();},1150);
 }
 if(state.queue.length)tick();
 return ()=>clearTimeout(timer);
}
let lastStamp;
export function bindDuelOnline(root,state,options){
 const room=state.room,game=room?.game;
 if(!game||!root?.ownerDocument?.elementFromPoint)return none;
 const seat=room.seat,area=root.querySelector('.online-board');
 const stop=bindDuelBoard(root,{...options,game,actions:game.actions,seat,progress:game.selectionProgress,finished:room.phase!=='playing',online:true});
 const stamp=root.querySelector('.ar-stamp'),stampKey=room.code+':'+room.arena?.stamp?.at;
 if(stamp&&room.arena?.stamp){
  if(lastStamp!==stampKey)stamp.classList.add('duel-stamp');
  lastStamp=stampKey;
 }
 if(room.phase!=='playing')return bindThanks(root,room,options.client);
 const unbind=publicSequence(root,room,state.feedback,options.lookup);
 const route=projectedArrow(game,seat,options.pending?.revision===room.revision?options.pending.action:null);
 let removeArrow=none;
 if(area&&route){
  const box=area.ownerDocument.createElement('div');
  box.innerHTML=options.attackOverlayHTML(route);
  const svg=box.firstElementChild;
  area.after(svg);
  const dispose=options.bindAttackArrow(area,svg,route,area.ownerDocument.defaultView);
  removeArrow=()=>{dispose();svg.remove();};
 }
 return ()=>{stop();unbind();removeArrow();};
}
// One bounded receipt check on opening the result, then two while visible.
// Re-renders, menu toggles and navigation never send a greeting.
const thanks=new Map();
function bindThanks(root,room,client){
 const box=root.querySelector('.duel-thanks');if(!box||!client?.arena)return none;
 const key=room.code+':'+room.seat,button=box.querySelector('button'),note=box.querySelector('span');
 if(!thanks.has(key)){
  if(thanks.size>=8)thanks.delete(thanks.keys().next().value);
  thanks.set(key,{reads:0});
 }
 const status=thanks.get(key);
 let timer,live=true;
 const render=()=>{
  if(!live)return;
  note.textContent=status.error|| (status.received?'相手から「対戦ありがとう！」':'');
  button.disabled=!!status.sent||!!status.busy;
  button.textContent=status.sent?'挨拶を送りました':'対戦ありがとう！';
 };
 async function exchange(send){
  if(!live||status.busy||send&&status.sent)return;
  if(!send&&(status.received||status.reads>=3||root.ownerDocument.hidden))return;
  if(!send)status.reads++;
  status.busy=true;status.error='';render();
  try{
   const r=await client.arena('thanks',{code:room.code,privateRoom:!room.arena,send});
   status.sent=!!r.sent;status.received=!!r.received;
  }catch{if(send)status.error='送信を確認できませんでした';}
  finally{status.busy=false;render();}
  if(live&&!status.received&&status.reads<3){clearTimeout(timer);timer=setTimeout(()=>exchange(false),8000);}
 }
 button.onclick=()=>exchange(true);render();
 timer=setTimeout(()=>exchange(false),status.reads?8000:50);
 return ()=>{live=false;clearTimeout(timer);button.onclick=null;};
}

const books=new WeakMap();
export function practiceReady(b){
 return b?.practice&&!b.spectator&&!b.ranked&&!b.tournamentId&&!b.endurance&&!b.challengeId&&!b.strongestCPU&&!b.practiceScenario?.beginner;
}
export function rememberPractice(b,round,finished){
 if(!practiceReady(b))return;
 const s=b.state;
 if(!books.has(b))books.set(b,new Map());
 const turns=books.get(b);
 for(const [id,row] of turns)if(id>s.turn||row.state.actions>s.actions)turns.delete(id);
 if(finished||s.active!==0||turns.has(s.turn)||s.decision?.player===1)return;
 turns.set(s.turn,{round,state:structuredClone(s)});
 if(turns.size>20)turns.delete(turns.keys().next().value);
}
export function practicePicker(b){
 if(!practiceReady(b))return '';
 const list=[...(books.get(b)||[])].reverse();
 if(!list.length)return '';
 return `<div class="duel-prefs"><label>練習をやり直す<select id="duel-turn" class="field">${list.map(([id,x])=>`<option value="${id}">自分の${x.round}ターン目（手札${x.state.players[0].hand.length}枚）</option>`).join('')}</select></label><button class="btn" data-action="duel-rewind">このターンからやり直す</button></div>`;
}
export function rewindPractice(b,id){
 const list=books.get(b),row=list?.get(id);
 if(!practiceReady(b)||!row||id>b.state.turn)return false;
 b.state=structuredClone(row.state);
 for(const turn of list.keys())if(turn>id)list.delete(turn);
 b.recentActions=b.recentActions?.filter(x=>x.number<b.state.actions);
 b.handSamples=b.handSamples?.filter(x=>x.at<b.state.actions);
 for(const key of ['actionExplanation','beforeLastAction','lastWarningAction','visual'])delete b[key];
 return true;
}
export function modeHeadline(b,{final,boss,finished}){
 if(final)return finished&&b.state.winner===0&&!b.spectator?'決勝勝利':'トーナメント決勝';
 if(boss)return finished&&b.state.winner===0?'ボス撃破！':'ボス戦';
 if(b.endurance){
  const wins=b.endurance.wins+(finished&&b.state.winner===0?1:0);
  if(finished&&b.state.winner===0&&wins%5===0)return wins+'連勝達成！';
  if(!finished&&(wins+1)%5===0)return (wins+1)+'連勝への挑戦';
 }
 return '';
}
const prefsKey='duel-controls-142';
export function duelPrefs(storage){
 let p;
 try{p=JSON.parse(storage?.getItem(prefsKey));}catch{}
 return {think:['slow','normal','fast','fastest'].includes(p?.think)?p.think:'sync',sound:p?.sound===true,haptic:p?.haptic===true};
}
export function storeDuelPref(storage,key,value){
 if(!['think','sound','haptic'].includes(key))return false;
 try{if(!storage)return false;storage.setItem(prefsKey,JSON.stringify({...duelPrefs(storage),[key]:value}));return true;}catch{return false;}
}
export function duelSettings(storage,battle){
 const p=duelPrefs(storage);
 const speed=battle?`<label>CPUの思考待ち<select class="field" data-duel-pref="think">${Object.entries({sync:'演出速度に合わせる',slow:'3秒',normal:'2秒',fast:'0.7秒',fastest:'0.2秒'}).filter(([k])=>!battle.spectator||k!=='slow').map(([k,v])=>`<option value="${k}" ${k===(battle.spectator&&p.think==='slow'?'sync':p.think)?'selected':''}>${v}</option>`).join('')}</select></label>`:'';
 return `<details class="duel-prefs"><summary>操作・再生設定</summary><small>${battle?.spectator?'金色は使用予定、青は移動元、緑は移動先。速度は重要場面でも変わりません。':'手札を長押しで詳細、上にスワイプで使用。攻撃できるクリーチャーを相手にドラッグして攻撃先を確認できます。'}</small>${speed}<label><input type="checkbox" data-duel-pref="sound" ${p.sound?'checked':''}>効果音</label><label><input type="checkbox" data-duel-pref="haptic" ${p.haptic?'checked':''} ${typeof globalThis.navigator?.vibrate==='function'?'':'disabled'}>振動${typeof globalThis.navigator?.vibrate==='function'?'':'（この端末は非対応）'}</label></details>`;
}

let audio;
export function unlockDuelSound(storage,view=globalThis){
 if(!duelPrefs(storage).sound)return;
 try{
  const Audio=view.AudioContext||view.webkitAudioContext;
  if(Audio&&!audio)audio=new Audio();
  if(audio?.state==='suspended')audio.resume()?.catch(none);
 }catch{}
}
export function feedbackCue(events,verdict){
 if(verdict)return verdict;
 for(const e of [...events].reverse()){
  if(e.signal)return e.signal;
  if(e.type==='trigger')return 'trigger';
  if(e.type==='break')return 'break';
  if(e.type==='attack'||e.action==='attack')return 'attack';
  if(e.type==='charge'||e.action==='charge')return 'charge';
  if(e.type==='draw')return 'draw';
  if(['play','gaiaSummon','grSummon'].includes(e.type)||['play','confirmMana'].includes(e.action))return 'play';
 }
 return null;
}
// Short filtered noise bursts, no audio assets, music, timers or network calls.
export function emitDuelFeedback(key,storage,view=globalThis){
 const spec={draw:[3600,.045],charge:[940,.06],play:[510,.09],attack:[280,.11],break:[5200,.14],trigger:[1600,.15],win:[2350,.23],loss:[210,.2]}[key];
 if(!spec)return;
 const prefs=duelPrefs(storage),[freq,len]=spec;
 if(prefs.haptic)try{view.navigator?.vibrate?.(Math.round(len*220));}catch{}
 if(!prefs.sound||!audio||audio.state!=='running')return;
 try{
  const t=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  src.buffer=buf;filter.type='bandpass';filter.frequency.setValueAtTime(freq,t);
  filter.frequency.exponentialRampToValueAtTime(freq*(key==='win'||key==='trigger'?2:.48),t+len);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.14,t+.005);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(filter).connect(gain).connect(audio.destination);src.start(t);
 }catch{}
}
let previousCue;
export function observeDuelFeedback(owner,game,room,storage){
 if(!owner||!game){previousCue=null;return;}
 const prior=previousCue,seat=room?.seat||0,step=room?.revision??game.actions;
 const events=room?.events||game.log||[],last=events.at(-1);
 previousCue={owner,step,length:events.length,last:room?JSON.stringify(last):null,winner:game.winner};
 if(prior?.owner!==owner||step<prior.step||step===prior.step&&prior.winner===game.winner)return;
 const verdict=[0,1].includes(game.winner)?game.winner===seat?'win':'loss':null;
 const fresh=room?(previousCue.last===prior.last?[]:events.slice(-1)):events.slice(prior.length);
 emitDuelFeedback(feedbackCue(fresh,verdict),storage);
}
