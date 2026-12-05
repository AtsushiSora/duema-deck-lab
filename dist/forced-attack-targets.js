// Determine compulsory targets from the legal attacks, rather than granting a
// new permission to attack an untapped, protected or otherwise illegal target.
export function forceAttackTargets(s,p,actions,api){
 const previous=s.g23Attacks?.[p],first=previous?.turn!==s.turn||!previous.count;
 const firstEnoki=s.g160NAttacks?.[p]?.turn!==s.turn||!s.g160NAttacks[p].n;
 const lures=(s.g42Lures||[]).filter(l=>l.p!==p&&(l.creatureEffect||!api.spellIgnored(s,{type:'spell',cost:l.cost,spellSource:l.source})));
 const totems=s.players[1-p].battle.some(x=>!x.sealed&&api.effective(x,s).g477TotemLure);
 const requiredTargets=new Set(),creatureOnlyTargets=new Set(),powerTargets=new Map();
 const targets=new Set(s.players[1-p].battle.filter(x=>!x.sealed).filter(x=>{
  const c=api.effective(x,s);
  if(c.g2562PowerLure)powerTargets.set(x.uid,c.g2562PowerLure);
  if(c.g926MandatoryAttackTarget){requiredTargets.add(x.uid);return true;}
  if(c.forceCreatureAttackTarget)creatureOnlyTargets.add(x.uid);
  return c.g2013FirstAttackedLure&&s.active===p&&x.tapped&&!(s.g2013Attacked?.turn===s.turn&&api.layers(x).some(y=>s.g2013Attacked.refs.includes(y.uid+'@'+(y.incarnation||0))))||c.g431AttackMe||c.g477AttackMeTapped&&x.tapped||totems&&String(c.race||'').includes('ミステリー・トーテム')||c.bairas||c.g393JDonJungle||first&&(c.abyssLord||c.g792FirstAttackTarget)||firstEnoki&&c.g160NRole==='enoki'||x.godLinks?.length&&c.g31GodHeavy||lures.length&&api.layers(x).some(y=>lures.some(l=>l.uid===y.uid&&l.incarnation===(y.incarnation||0)));
 }).map(x=>x.uid));
 const firstCreature=s.players[1-p].battle.some(x=>!x.sealed&&(api.effective(x,s).g2661CreatureAttack||first&&api.effective(x,s).g2569FirstCreatureAttack));
 if(firstCreature)for(const a of actions)if(a.kind==='attack'&&a.target!=='player')creatureOnlyTargets.add(a.target);
 const momoking=(s.extLimits||[]).filter(l=>l.kind==='g2012MomokingLure'&&l.player===p&&!api.spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}));
 const momokingTargets=new Set(momoking.length?s.players[1-p].battle.filter(x=>!x.sealed).filter(x=>{const c=api.effective(x,s),spell=c.spellFace?.name,name=String(c.name||'');return (spell&&name.endsWith(spell)?name.slice(0,-spell.length):name).includes('モモキング');}).map(x=>x.uid):[]);
 const affected=new Set(s.players[p].battle.filter(x=>momoking.some(l=>api.layers(x).some(y=>l.refs.includes(y.uid+'@'+(y.incarnation||0))))).map(x=>x.uid));
 const stardom=(s.extLimits||[]).filter(l=>l.kind==='g2085StardomLure'&&l.player===p);
 const stardomTarget=a=>stardom.some(l=>{
  const attacker=s.players[p].battle.find(x=>x.uid===a.uid),target=s.players[1-p].battle.find(x=>x.uid===a.target);
  return attacker&&target&&api.layers(attacker).some(x=>l.refs.includes(x.uid+'@'+(x.incarnation||0)))&&api.layers(target).some(x=>l.target===x.uid+'@'+(x.incarnation||0));
 });
 // QA36931: compulsory-attack power is checked before declaring the attack.
 const powerTarget=a=>powerTargets.has(a.target)&&api.power(s.players[p].battle.find(x=>x.uid===a.uid),false,s)>=powerTargets.get(a.target);
 const isTarget=a=>powerTarget(a)||targets.has(a.target)||affected.has(a.uid)&&momokingTargets.has(a.target)||stardomTarget(a);
 const attackers=new Set(actions.filter(a=>a.kind==='attack'&&isTarget(a)).map(a=>a.uid));
 const requiredAttackers=new Set(actions.filter(a=>a.kind==='attack'&&(requiredTargets.has(a.target)||powerTarget(a))).map(a=>a.uid));
 const creatureAttackers=new Set(actions.filter(a=>a.kind==='attack'&&creatureOnlyTargets.has(a.target)).map(a=>a.uid));
 // This restriction forbids player attacks, but still allows other creatures (QA36085).
 const unattackedGuards=new Set(s.active===p?s.players[1-p].battle.filter(x=>!x.sealed&&x.tapped&&
  api.effective(x,s).g2078UnattackedPlayerGuard&&!(s.g2013Attacked?.turn===s.turn&&
   api.layers(x).some(y=>s.g2013Attacked.refs.includes(y.uid+'@'+(y.incarnation||0))))).map(x=>x.uid):[]);
 const guardedAttackers=new Set(actions.filter(a=>a.kind==='attack'&&unattackedGuards.has(a.target)).map(a=>a.uid));
 // A player-attack obligation applies only when that creature can legally attack the player.
 // Competing compulsory targets remain alternatives; neither grants an attack permission.
 const forcePlayer=x=>(s.extLimits||[]).some(l=>l.kind==='g546Force'&&l.g1834PlayerOnly&&l.player===p&&
  (!l.refs||api.layers(x).some(y=>l.refs.some(r=>r.uid===y.uid&&r.incarnation===(y.incarnation||0))))&&
  (l.when!=='nextOpponent'||s.active===1-l.controller&&s.turn>l.turn)&&
  (l.spellCost===undefined||!api.spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource})));
 const requiredPlayers=new Set(actions.filter(a=>a.kind==='attack'&&a.target==='player'&&
  (forcePlayer(s.players[p].battle.find(x=>x.uid===a.uid))||api.effective(s.players[p].battle.find(x=>x.uid===a.uid),s).g540MustPlayer)).map(a=>a.uid));
 // Defender instructions constrain a declared attack without forcing an attack this turn.
 const defendPlayer=s.players[1-p].battle.some(x=>!x.sealed&&api.effective(x,s).g896AttackPlayer);
 const players=new Set([...requiredPlayers,...(defendPlayer?actions.filter(a=>a.kind==='attack'&&a.target==='player').map(a=>a.uid):[])]);
 const powerLimits=new Map(s.players[p].battle.flatMap(x=>{
  if(x.sealed||!api.card(x).g1157AttackMaxPower)return [];
  const limit=api.effective(x,s).g1157AttackMaxPower;
  return limit===undefined?[]:[[x.uid,limit]];
 }));
 const scores=new Map(),best=new Map();
 for(const a of actions){
  if(a.kind!=='attack'||!powerLimits.has(a.uid))continue;
  const target=s.players[1-p].battle.find(x=>x.uid===a.target);
  const score=Number(!!target&&api.power(target,false,s)<=powerLimits.get(a.uid))+
   Number(a.target==='player'&&players.has(a.uid))+
   Number(isTarget(a))+Number(creatureOnlyTargets.has(a.target));
  scores.set(a,score);
  best.set(a.uid,Math.max(best.get(a.uid)??0,score));
 }
 return actions.filter(a=>{
  if(a.kind==='endTurn')return !requiredPlayers.size&&!requiredAttackers.size;
  if(a.kind==='tapAbility')return !requiredAttackers.has(a.uid)&&
   (!a.requiresUnforcedAttack||!attackers.has(a.uid)&&!players.has(a.uid));
  if(a.kind!=='attack')return true;
  if(a.target==='player'&&guardedAttackers.has(a.uid))return false;
  if(scores.has(a))return scores.get(a)===best.get(a.uid);
  if(a.target==='player')return !attackers.has(a.uid)&&(!firstCreature||!creatureAttackers.has(a.uid))||players.has(a.uid);
  const forced=attackers.has(a.uid)||creatureAttackers.has(a.uid);
  return forced?(isTarget(a)||creatureOnlyTargets.has(a.target)):!players.has(a.uid);
 });
}
