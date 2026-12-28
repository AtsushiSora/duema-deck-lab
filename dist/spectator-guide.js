// Spectator annotations are read-only. A private hand selection is an index
// relative to the already selected hand, never a card identity in playback data.
const fieldKey=(p,uid)=>`creature:${p}:${uid}`;
const publicUnit=(s,p,id)=>s.players[p]?.battle.find(x=>x.uid===id&&!x.faceDown&&!x.hidden&&!x.sealed);
export function beforeMove(s,a,cue,lookup){
 const p=a.player??s.active,other=1-p;
 const row=s.players[p],source=publicUnit(s,p,a.uid);
 const handIndex=['charge','play','galaxyShield','pandora'].includes(a.kind)?row.hand.findIndex(x=>x.uid===a.uid):-1;
 const targets=(Array.isArray(a.targets)?a.targets:[]).filter(t=>t&&t.uid&&publicUnit(s,t.player,t.uid));
 const keys=source?[fieldKey(p,a.uid)]:[];
 if(a.kind==='attack'&&source){
  const aim=a.target==='player'?(a.shield?`shield:${other}:${a.shield}`:'player:'+other):fieldKey(other,a.target);
  keys.push(aim);
  cue.watchAttack={player:p,uid:a.uid,target:a.target,shield:a.shield,actions:s.actions};
 }
 if(cue.attackDefense)keys.push(fieldKey(other,cue.attackDefense.attacker));
 for(const t of targets)keys.push(fieldKey(t.player,t.uid));
 if(keys.length)cue.keys=[...new Set(keys)];
 if(handIndex>=0){
  cue.handIndex=handIndex;
  cue.zones=[...cue.zones,p+':hand'];
 }
 if(a.kind==='effect'&&targets.length){
  const t=targets[0],name=lookup(publicUnit(s,t.player,t.uid)).name;
  cue.text=`CPU ${p+1}が「${name}」${targets.length>1?'ほか'+(targets.length-1)+'体':''}を選択`;
 }
 cue.actor=p;
 cue.reason=reasoning(s,a,targets);
 if(a.kind==='attack'&&a.target==='player'&&s.players[other].shields.length<=1)
  cue.moment=s.players[other].shields.length?'最後の盾':'ダイレクトアタック';
 if(a.kind==='useTrigger'){
  cue.moment='S・トリガー';
  cue.text=`CPU ${p+1}がS・トリガーを使います`;
 }
 if(a.kind==='block'||a.kind==='guardman'){
  cue.moment=a.kind==='block'?'ブロック':'ガードマン';
  cue.text=`CPU ${p+1}が${source?'「'+lookup(source).name+'」で':''}${cue.moment}します`;
 }
 return cue;
}

const labels={hand:'手札',deck:'山札',battle:'場',mana:'マナ',grave:'墓地',shields:'盾',extra:'超次元'};
const publicCard=(zone,x)=>zone==='shields'?x.faceUp:!['hand','deck'].includes(zone)&&!x.hidden&&!x.faceDown;
// Transient join only. No hidden IDs, deck order or card objects are retained in the cues.
export function movementIndex(s,shieldCards){
 const map=new Map();
 s.players.forEach((row,player)=>{
  for(const zone of Object.keys(labels)){
   const cards=zone==='shields'?row.shields.flatMap(shieldCards):row[zone]||[];
   for(const x of cards)if(x.uid!=null)map.set(x.uid,{player,zone,id:publicCard(zone,x)?x.cardId:null});
  }
 });
 return map;
}
const zoneKey=({player,zone})=>player+':'+zone;
function eventMatch(event,from,to){
 const actor=event.player;
 switch(event.type){
 case 'break':return from.zone==='shields'&&from.player!==actor;
 case 'draw':case 'search':return to.player===actor&&from.zone==='deck'&&to.zone==='hand';
 case 'charge':case 'ramp':return to.player===actor&&to.zone==='mana';
 case 'play':case 'grSummon':case 'trigger':case 'gaiaSummon':return to.player===actor&&from.zone!=='battle'&&['battle','grave'].includes(to.zone);
 case 'shieldAdd':case 'exLifeAdd':return to.player===actor&&to.zone==='shields';
 case 'leave':return from.player===actor&&from.zone==='battle';
 default:return false;
 }
}
export function markResults(cues,events,before,after){
 const paths=cues.map(()=>new Map());
 const capacities=events.map(e=>{
  // Repeated draws can have separate log entries within the same action.
  if(e.type==='draw')return Number(e.text?.match(/(\d+)枚/)?.[1]??1);
  return ['charge','play','leave'].includes(e.type)?1:Infinity;
 });
 for(const [uid,to] of after){
  const from=before.get(uid);
  if(!from||zoneKey(from)===zoneKey(to))continue;
  // Match the physical card first. Repeated anonymous moves share a summary.
  let i=events.findIndex((e,n)=>capacities[n]>0&&e.cardId&&(e.cardId===from.id||e.cardId===to.id)&&eventMatch(e,from,to));
  if(i<0)i=events.findIndex((e,n)=>capacities[n]>0&&!e.cardId&&eventMatch(e,from,to));
  if(i<0)i=events.findIndex((e,n)=>capacities[n]>0&&eventMatch(e,from,to)&&['draw','search','break'].includes(e.type));
  if(i<0&&events.length===1)i=0;
  if(i<0)continue;
  capacities[i]--;
  const route=zoneKey(from)+'>'+zoneKey(to);
  if(!paths[i].has(route))paths[i].set(route,{from:zoneKey(from),to:zoneKey(to),count:0});
  paths[i].get(route).count++;
 }
 return cues.map((cue,i)=>{
  const e=events[i],moves=[...paths[i].values()];
  const routes=moves.map(m=>{
   const [a,z]=m.from.split(':'),[b,y]=m.to.split(':');
   return `CPU ${+a+1} ${labels[z]}→${a===b?'':'CPU '+(+b+1)+' '}${labels[y]}${m.count>1?' ×'+m.count:''}`;
  });
  if(moves.length)cue.zones=[...new Set(moves.flatMap(m=>[m.from,m.to]))];
  else if(cues.length>1)cue.zones=[];
  cue.moves=moves;
  cue.route=routes.join('／');
  cue.actor=e.player;
  cue.label=cue.route||cue.label;
  cue.moment=({trigger:'S・トリガー',finish:'決着',block:'ブロック',break:'ブレイク',guardman:'ガードマン'})[e.type]||'';
  return cue;
 });
}


// Describe observable stakes, without claiming to know a hidden choice or future draw.
function reasoning(s,a,targets){
 const p=a.player??s.active,own=s.players[p],opp=s.players[1-p],left=opp.shields.length;
 switch(a.kind){
 case 'charge':return `マナは現在${own.mana.length}枚。次の展開に備えて1枚増やします。`;
 case 'play':return Number.isInteger(a.cost)?`使用コストは${a.cost}。支払い後に使えるマナと、続けて出せるカードに注目です。`:'使用後に残るマナで、次の行動が変わります。';
 case 'attack':{
  if(a.target==='player')return left===0?'相手の盾は0枚。この攻撃が通ればダイレクトアタックです。':
   left===1?'相手の盾は残り1つ。割った後のS・トリガーに注意です。':`相手の盾は残り${left}つ。プレイヤーへの攻撃で盾を減らす狙いです。`;
  const target=publicUnit(s,1-p,a.target);
  if(target)return `相手の場は${opp.battle.length}体。${target.tapped?'タップ中の相手を狙い、':'相手のクリーチャーを狙い、'}次の反撃を減らす手です。`;
  break;
 }
 case 'guardman':case 'block':return s.attack?.target==='player'?
  own.shields.length?'攻撃を引き受け、残り'+own.shields.length+'つの盾を守ります。':'盾は0枚。直接攻撃を防ぐため、攻撃先を変えます。':'攻撃先を変え、狙われた味方を守ります。';
 case 'noBlock':return s.attack?.target==='player'?'攻撃をそのまま受けます。残りの盾は'+own.shields.length+'つです。':'攻撃先を変えず、そのままバトルに進みます。';
 case 'useTrigger':return `盾からの反撃です。相手の場には${opp.battle.length}体。次の攻撃の前に処理します。`;
 case 'effect':if(targets.length)return `場の${targets.length}体を選択。最初の対象はCPU ${targets[0].player+1}のクリーチャーです。`;break;
 case 'toAttack':return own.battle.length?'場のカードと攻撃できるクリーチャーを確認します。':'場にクリーチャーがいないので、攻撃せずに終了へ進みます。';
 case 'skipCharge':return `手札${own.hand.length}枚を残し、今のマナで進めます。`;
 case 'endTurn':return `手札${own.hand.length}枚で相手に手番を渡します。`;
 }
 return '';
}
