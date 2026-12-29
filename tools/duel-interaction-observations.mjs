import assert from 'node:assert/strict';
import {availableTop,departure,pendingEntry} from './duel-resolution-observations.mjs';

const ids=xs=>xs.map(x=>x.uid);

// Only recognize the selected branch. Unhandled continuations still go to the
// ordinary checks, including their negative assertions.
export function interactionExpectation(s,a,e){
 const d=s.decision,t=d?.task;
 if(a.kind==='effect'&&a.targets?.length===1){
  const {player,uid,topUid}=a.targets[0],own=()=>s.players[player];
  const selected=()=>own().battle.find(x=>x.uid===uid),x=selected();
  if(d.effect==='tap'&&x&&!x.tapped){
   const generation=x.incarnation;
   return ()=>{
    assert.equal(selected()?.incarnation,generation);
    assert.ok(selected()?.tapped);
   };
  }
  if(d.effect==='destroyBattleCard3'&&topUid!==uid&&own().battle.find(y=>y.uid===topUid)?.under?.some(y=>y.uid===uid)){
   return ()=>{
    assert.ok(own().grave.some(y=>y.uid===uid));
    assert.ok(!own().battle.some(y=>y.under?.some(z=>z.uid===uid)));
   };
  }
  if(d.effect==='destroyWeakerLimitNextTurn'&&x&&e.card(x).death==='mana'){
   const previous=s.log.length;
   return ()=>{
    assert.ok(!selected()&&own().mana.some(y=>y.uid===uid));
    assert.ok(own().entryLimitNextTurn&&s.log.slice(previous).some(y=>y.type==='entryLimit'&&y.cardId===d.source));
   };
  }
  if(x&&['destroyBattleCard3','destroy','destroyWeakerLimitNextTurn'].includes(d.effect)){
   const before=x.incarnation;
   const check=departure(s,player,uid,'grave');
   const protectedCard=s.extLimits?.some(l=>l.kind==='g627Stay'&&l.ref.uid===uid&&l.ref.incarnation===(before||0)&&l.spellCost===undefined);
   return ()=>{
    if(protectedCard){
     assert.ok(selected()&&selected().incarnation===before);
    }else if(s.decision?.type==='leaveReplace')check();
    else return false;
   };
  }
 }
 if(a.kind==='discardDraw'&&d?.type==='drawReplacement'&&d.source==='dm32-021'&&d.stage==='discard'){
  const p=a.player,top=availableTop(s.players[p],2),before=s.log.length;
  if(top.length===2&&s.players[p].hand.some(x=>x.uid===a.uid)){
   return ()=>{
    const own=s.players[p];
    assert.ok(!own.hand.some(x=>x.uid===a.uid)&&own.grave.some(x=>x.uid===a.uid&&x.cardId===a.cardId));
    for(const key of top)assert.ok(own.hand.some(x=>x.uid===key));
    const events=s.log.slice(before).filter(x=>x.player===p);
    assert.ok(events.some(x=>x.type==='draw')&&events.some(x=>x.type==='discard'));
   };
  }
 }
 if(!t||a.kind!=='extended')return;
 const {op,p,source}=t,q=1-p,start=s.log.length;
 const v=d.choices[a.choice]?.value,id=typeof v==='string'?v:v?.uid;
 const at=(z,key,who=p)=>s.players[who][z].find(x=>x.uid===key);
 const next=()=>s.decision?.task;
 const follow=name=>{
  const task=next();
  assert.equal(task?.op,name);
  assert.equal(task.source,source);
  assert.equal(task.p,p);
  return task;
 };
 const logged=(type,card=source,who=p)=>s.log.slice(start).find(r=>r.type===type&&r.cardId===card&&r.player===who);
 const move=(from,to,key,who=p)=>{
  const original=at(from,key,who);
  assert.ok(original,op+' missing '+key+' in '+from);
  const card=original.cardId;
  return ()=>{
   assert.ok(!at(from,key,who));
   const x=at(to,key,who);
   assert.equal(x?.cardId,card,op+' expected '+key+' in '+to);
   return x;
  };
 };
 const top=n=>availableTop(s.players[p],n);
 const unchanged=(...zones)=>{
  const before=zones.map(z=>ids(s.players[p][z]));
  return ()=>assert.deepEqual(zones.map(z=>ids(s.players[p][z])),before);
 };

 if(op==='ninjaZoneResolve2094'){
  const x=at(t.origin,t.uid);
  assert.equal(x?.cardId,source);
  assert.equal(x.zoneSerial||0,t.serial);
  const spent=s.g35Permits?.[t.permit],turn=s.turn;
  if(!v)return ()=>{
   assert.equal(s.g35Permits?.[t.permit],spent);
   assert.equal(at(t.origin,t.uid)?.cardId,source);
   assert.ok(!logged('gaiaSummon'));
   assert.ok(next()?.op!==op||next().uid!==t.uid);
  };
  if(source==='dm26ex4-010'&&t.origin==='mana'&&t.permit?.startsWith('g35:ben:')&&top(1).length){
   const summon=move('mana','battle',t.uid),shield=move('deck','shields',top(1)[0]);
   return ()=>{
    const entered=summon();
    assert.equal(entered.exLifeShieldUid,shield().uid);
    assert.equal(s.g35Permits[t.permit],turn);
    assert.deepEqual(entered.uraNinja,{turn,incarnation:entered.incarnation});
    assert.ok(logged('gaiaSummon')&&logged('exLifeAdd'));
   };
  }
 }
 if(op==='g55_ShieldHand'&&id&&!t.g535Count&&!t.g533CardOnly){
  const who=t.g832ShieldOwner??p,shield=at('shields',id,who);
  if(shield?.faceUp&&e.card(shield).gCastle&&!shield.shieldStack?.length){
   const send=move('shields','grave',id,who);
   return ()=>{
    send();
    assert.ok(!at('hand',id,who));
    const event=logged('shieldHand');
    assert.match(event.text,/墓地へ1枚/);
    assert.doesNotMatch(event.text,/手札へ加えた/);
   };
  }
 }
 if(op==='g34_ZoneSummon2725'&&v&&['mana','grave'].includes(v.origin)){
  const x=at(v.origin,id),turn=s.turn;
  assert.equal(x.zoneSerial||0,v.serial);
  const matches=()=>s.extLimits?.filter(r=>r.kind==='g2725ZoneSummon'&&r.player===p&&r.source===source&&
   r.ref.uid===id&&r.ref.serial===v.serial&&r.origin===v.origin&&r.turn===turn&&r.expires==='end')||[];
  const old=matches().map(r=>r.permit);
  return ()=>{
   const rows=matches();
   assert.equal(rows.length,old.length+1);
   assert.ok(rows.some(r=>r.permit&&!old.includes(r.permit)));
   assert.equal(at(v.origin,id)?.cardId,x.cardId);
  };
 }
 if(op==='g34_ElementOrMana796'&&v?.uid){
  const x=at(v.origin,id,v.p),who=x.cardOwner??v.p;
  assert.equal((v.origin==='battle'?x.incarnation:x.zoneSerial)||0,v.serial);
  const [first]=availableTop(s.players[who],1);
  if(first&&who===v.p){
   const bottom=move(v.origin,'deck',id,who),ramp=move('deck','mana',first,who);
   return ()=>{
    if(s.decision?.type==='leaveReplace'&&s.decision.uid===id){
     assert.ok(s.leaving.rows.some(y=>y.uid===id&&y.player===who&&y.to==='deck'));
     assert.ok(at(v.origin,id,who)&&at('deck',first,who));
     return;
    }
    bottom();ramp();
    assert.equal(s.players[who].deck.at(-1)?.uid,id);
   };
  }
 }
 if(op==='g34_Choose'&&t.modes?.[v]?.defs?.[0]?.op==='ElementOrMana796'){
  const def=t.modes[v].defs[0];
  return ()=>assert.equal(follow('g34_ElementOrMana796').max,def.max);
 }
 if(op==='g2_ChooseMana'&&!t.fire&&t.hand&&t.uids.includes(id)&&s.active===p&&
  s.players[q].battle.some(x=>!x.faceDown&&!x.sealed&&e.card(x).ningyo)){
  const hand=move('deck','hand',t.hand),rest=t.uids.map(key=>move('deck','grave',key));
  return ()=>{
   hand();
   for(const send of rest)send();
   assert.ok(!at('mana',id));
  };
 }
 if(op==='g34_Custom'&&t.name==='nightmare'&&v===true){
  const last=s.players[p].deck.at(-1);
  if(last&&!String(e.card(last).race).includes('デーモン・コマンド')){
   const mill=move('deck','grave',last.uid);
   return ()=>{
    mill();
    assert.ok(logged('reveal'));
    assert.equal(at('hand',t.uid)?.cardId,source);
   };
  }
 }
 if(op==='g19BojiMill'&&v&&top(4).length===4){
  const checks=top(4).map(key=>move('deck','grave',key));
  return ()=>{for(const check of checks)check();};
 }
 if(op==='g5Triple'&&v===2){
  const turn=s.turn,count=()=>s.g5NextSummons?.filter(x=>x.p===p&&x.reduce===3&&x.source===source&&x.turn===turn).length||0;
  const prior=count();
  return ()=>assert.equal(count(),prior+1);
 }
 if(op==='g5Triple'&&v===0)return ()=>assert.deepEqual(follow('g5TapThree').uids,[]);
 if(op==='g34_Ramp'&&v===0&&t.optional)return unchanged('deck','mana');
 if(op==='discardSelect'&&v===null&&t.optional&&!t.selected.length&&t.afterDiscardCount?.g1528AllowZero){
  const check=unchanged('hand','deck');
  return ()=>{
   check();
   assert.ok(s.log.slice(start).some(r=>r.type==='draw'&&r.player===p&&r.text.includes('0枚')));
   assert.ok(!s.log.slice(start).some(r=>r.type==='discard'&&r.player===p));
  };
 }
 if(op==='g44_Rigel'&&v?.uid&&['mana','grave'].includes(v.origin)){
  const recover=move(v.origin,'hand',id);
  return ()=>{recover();};
 }
 if(op==='g45_WozPick'&&v?.uid&&!t.g2447Uuni){
  const selected=[...t.selected,v];
  assert.ok(at('grave',id,v.owner));
  return ()=>{
   const n=follow(selected.length===2?'g45_WozNext':'g45_WozPick');
   assert.deepEqual(n.selected,selected);
   for(const key of selected)assert.ok(at('grave',key.uid,key.owner));
  };
 }
 if(op==='g45_WozNext'&&v?.uid&&!t.g2447Uuni&&at('grave',id,v.owner)){
  const card=at('grave',id,v.owner).cardId;
  assert.ok(t.selected.some(x=>x.uid===v.uid&&x.face===v.face&&x.owner===v.owner));
  return ()=>{
   const spell=s.extSpells?.find(r=>r.inst.uid===id);
   if(!spell)return false;
   assert.equal(spell.inst.cardId,card);
   assert.equal(spell.caster,p);
   assert.equal(spell.owner,v.owner);
   assert.ok(!at('grave',id,v.owner)&&logged('gaiaSummon',card));
  };
 }
 if(op==='g17_MekUse'&&id&&at('battle',id)&&at('deck',t.uid)){
  const enter=move('deck','battle',t.uid),base=at('battle',id).cardId;
  return ()=>{
   const creature=enter();
   assert.ok(!at('battle',id)&&creature.under?.some(x=>x.uid===id&&x.cardId===base));
   assert.ok(logged('evolve',creature.cardId)&&logged('gaiaSummon',creature.cardId));
   const order=follow('g17_Order');
   assert.deepEqual(order.uids,order.protected.filter(x=>x!==t.uid));
  };
 }
 if(['g38_Land','g7Valkyria','g159C_WinMana','g34_BolshackMana1856'].includes(op)&&id&&at('mana',id)){
  const enter=move('mana','battle',id);
  return ()=>{
   if(op==='g159C_WinMana'&&next()?.op==='g159C_Deploy'){
    const n=follow('g159C_Deploy');
    assert.equal(n.target,id);assert.equal(n.origin,'mana');
    assert.ok(at('mana',id));
    return;
   }
   enter();
   if(op==='g38_Land')assert.equal(follow('g38_LandFight').uid,id);
  };
 }
 if(op==='g12Dragon'&&id&&at('deck',id)){
  const enter=move('deck','battle',id);
  return ()=>{enter();follow('g20Bottom');};
 }
 if(op==='g11_RedZ'&&at('shields',id,q)){
  const send=move('shields','grave',id,q);
  return ()=>{send();};
 }
 if(op==='g37Starfield'&&id&&at('battle',id))return departure(s,p,id,'mana');
 if(op==='g44_SchoolSelect'&&id&&t.selected.length+1===t.n){
  const checks=[...t.selected,id].map(key=>departure(s,p,key,'grave'));
  if(checks.every(Boolean))return ()=>{for(const check of checks)check();};
 }
 if(op==='g75_Destroy'&&id){
  const who=at('battle',id,q)?q:p;
  if(t.both||who===q)return destroy(who,id);
 }
 if((op==='g2_FiveMode'&&t.mode===3||op==='g14_Chicken')&&id)return destroy(q,id);
 if(op==='g34_Select'&&v?.origin==='battle'&&at('battle',id,v.p)){
  const x=at('battle',id,v.p),generation=x.incarnation;
  if(t.tap&&t.n===1&&!x.tapped)return ()=>{
   const current=at('battle',id,v.p);
   assert.ok(current?.tapped&&current.incarnation===generation);
  };
  if(t.g2632Chris){
   const picks=[...t.selected,id],rows=[...t.rows,v];
   return ()=>{
    if(next()?.op!=='g34_ChrisUse2632'&&next()?.op!==op)return false;
    const n=follow(next().op);
    assert.deepEqual(n.selected,picks);
    assert.deepEqual(n.rows,rows);
   };
  }
  if(t.g2265Judgement&&!s.players[v.p].shields.length){
   const keep=unchanged('battle');
   return ()=>{
    keep();
    assert.ok(at('battle',id,v.p)&&at('battle',id,v.p).incarnation===generation);
    assert.equal(s.players[v.p].shields.length,0);
    assert.notEqual(next()?.op,'g34_JudgeAssign2265');
   };
  }
  if(t.to==='hand'&&t.n===1&&x.exLifeShieldUid&&at('shields',x.exLifeShieldUid,v.p)){
   return departure(s,v.p,id,'hand');
  }
 }
 if(op==='g35_Custom'&&t.name==='copyEntry'&&t.entries?.[v]?.effect==='entry'){
  const chosen=t.entries[v],copied=chosen.source;
  const expected={'dm26ex4-092':'fight','dm24bd2-010':'g14_Helt','dm24bd2-001':'g35_Custom',
   'dmsd01-004':'g34_Select','dmex12-010':'g14_Prison','dmrp06-s01':'g35_Custom'}[t.copy];
  if(expected&&copied==='ability-copy:'+t.copy+':'+source)return ()=>{
   const n=next()??s.decision;
   assert.equal(n?.op??n?.type,expected);
   assert.equal(n.source,copied);
   assert.equal(n.uid,t.uid);
   assert.equal(n.p??n.player,p);
  };
 }
 if(op==='g35_Custom'&&t.name==='hyperBolshackPut'&&v===false){
  const check=unchanged('battle','hand','deck');
  return ()=>{
   check();
   assert.ok(!s.log.slice(start).some(x=>x.player===p&&['enter','gaiaSummon'].includes(x.type)));
   assert.notEqual(next()?.name,t.name);
  };
 }
 if(op==='g8_Daiou'&&id&&at('battle',id))return ()=>{
  const n=follow('g8_DaiouEnemy');
  assert.equal(n.ally,id);
  assert.equal(n.uid,t.uid);
  assert.ok(at('battle',id));
 };
 if(op==='g31_Link'&&id&&at('battle',id)){
  return ()=>{
   const host=at('battle',id);
   if(!host?.godLinks?.some(x=>x.uid===t.uid&&x.cardId===source))return false;
   assert.ok(!at('battle',t.uid)&&logged('godLink'));
   if(next()?.op==='g31_Metal'||next()?.op==='g31_Heavy')assert.equal(next().uid,id);
  };
 }
 if(op==='g7Held'&&id&&at('battle',id)&&at('deck',t.uid)){
  const incoming=at('deck',t.uid).cardId;
  return ()=>{
   if(next()?.op!=='g31_Bases')return false;
   assert.equal(next().uid,t.uid);
   assert.equal(next().source,incoming);
   assert.equal(next().options.origin,'deck');
   assert.deepEqual(next().selected,[id]);
   assert.ok(at('battle',id)&&at('deck',t.uid));
  };
 }
 if(op==='g2_Five'&&v===3&&t.selected?.length===1&&t.selected[0]===3){
  const count=()=>s.extTasks.filter(x=>x.op==='g2_FiveMode'&&x.mode===3&&x.source===source&&x.p===p).length;
  const before=count();
  if(!s.players[q].battle.some(x=>e.costValue(e.card(x))<=6)){
   const field=ids(s.players[q].battle);
   return ()=>{assert.deepEqual(ids(s.players[q].battle),field);assert.equal(count(),before);assert.notEqual(next()?.op,'g2_FiveMode');};
  }
  return ()=>{
   assert.equal(follow('g2_FiveMode').mode,3);
   assert.equal(count(),before+1);
  };
 }
 if(op==='g14_Breaker'&&v==='g'&&s.players[q].shields.length){
  const roots=s.players[q].shields;
  if(roots.every(x=>!x.shieldStack?.length&&!x.faceUp)){
   const cards=roots.map(x=>move('shields','hand',x.uid,q));
   return ()=>{
    assert.ok(s.log.slice(start).some(x=>x.type==='break'));
    for(const check of cards)check();
    assert.equal(s.players[q].shields.length,0);
   };
  }
 }
 if(op==='g40_Sonkun'&&v===3&&!s.players[q].shields.length&&s.attack){
  const attacker=s.attack.attacker;
  return ()=>{
   assert.equal(s.attack?.attacker,attacker);
   assert.equal(s.players[q].shields.length,0);
   assert.ok(!s.log.slice(start).some(x=>x.type==='break'));
   assert.notEqual(s.decision?.task,d.task);
  };
 }
 if(op==='g37GalaxyMax'&&v==='bounce'&&s.players[q].battle.every(x=>e.card(x).type!=='creature')){
  const before=ids(s.players[q].battle);
  return ()=>{
   assert.deepEqual(ids(s.players[q].battle),before);
   assert.notEqual(next()?.op,'g34_Target');
   assert.ok(!s.log.slice(start).some(x=>x.type==='leave'));
  };
 }
 if(op==='execute'&&v?.uid&&t.deploy&&t.origin==='hand'&&at('hand',id)){
  const card=at('hand',id).cardId;
  if(e.card(card).gCastle){
   const send=move('hand','shields',id);
   return ()=>assert.ok(send().faceUp);
  }
  return ()=>{
   if(next()?.op!=='putCreature')return false;
   const n=follow('putCreature');
   assert.equal(n.origin,'hand');
   assert.equal(n.uid,id);
   assert.equal(at('hand',id)?.cardId,card);
  };
 }
 if(op==='g30_Zadan'&&v?.uid&&at('grave',id)){
  const card=at('grave',id).cardId;
  return ()=>{
   const spell=s.extSpells?.find(r=>r.inst.uid===id);
   if(!spell)return false;
   assert.equal(spell.inst.cardId,card);
   assert.equal(spell.caster,p);
   assert.equal(next()?.source,card);
   assert.ok(!at('grave',id)&&logged('gaiaSummon',card));
  };
 }
 if(op==='g28_Execute'&&source==='dm25rp3-S07'&&v?.face===1&&at(v.origin,id)){
  const resolve=move(v.origin,'grave',id),unit=at('battle',t.uid);
  const buffs=x=>x?.powerModifiers?.filter(r=>r.amount===3000&&r.expires==='end').length||0;
  const prior=buffs(unit);
  return ()=>{
   const spell=resolve();
   assert.ok(logged('gaiaSummon',spell.cardId));
   if(logged('buff')){
    const current=at('battle',t.uid);
    assert.equal(buffs(current),prior+1);
    assert.ok(current.unblocked);
   }
  };
 }
 if(op==='g29_Bird'&&v===true&&t.ids.length===1){
  const take=move('deck','hand',t.ids[0]);
  return ()=>{assert.ok(logged('reveal',take().cardId));};
 }
 if(op==='g80_Gazer'&&v===true&&top(1).length){
  const first=top(1)[0],card=at('deck',first).cardId;
  const dragon=String(e.card(card).race).includes('ドラゴン');
  return ()=>{
   assert.ok(logged('reveal',card));
   if(next()?.op==='g34_Put'){
    assert.equal(next().target,first);
    assert.equal(next().origin,'deck');
    return;
   }
   assert.ok(!at('deck',first));
   assert.equal(at(dragon?'battle':'grave',first)?.cardId,card);
  };
 }
 if(op==='g44_Decision'&&v===1){
  if(!t.selected.length)return ()=>assert.deepEqual(follow(op).selected,[1]);
  if(t.selected[0]===1)return ()=>{
   const n=follow('g34_Select');
   assert.equal(n.origin,'mana');assert.ok(n.deploy&&n.filter.creature);
   assert.equal(n.filter.max,5);
   assert.ok(s.extTasks.some(x=>x.op==='g44_DecisionMode'&&x.p===p&&x.source===source&&x.mode===1));
  };
 }
 if(op==='g27_BlueprintPick'&&id&&t.categories.includes(v.category)&&t.categories.length>1){
  const picks=[...t.selected,id],rest=t.categories.filter(x=>x!==v.category);
  assert.ok(t.ids.includes(id)&&!t.selected.includes(id));
  return ()=>{
   if(next()?.op!==op)return false;
   const n=follow(op);
   assert.deepEqual(n.selected,picks);
   assert.deepEqual(n.categories,rest);
   assert.ok(picks.every(x=>at('deck',x)));
  };
 }
 if(op==='g5AltPay'&&id&&t.selected.length<4&&at('hand',id)){
  const picks=[...t.selected,id],check=unchanged('hand','grave');
  return ()=>{
   assert.deepEqual(follow(op).selected,picks);
   check();
  };
 }
 if(op==='g47_Fight'&&id&&at('battle',id)&&!s.players[q].battle.length){
  const check=unchanged('battle');
  return ()=>{
   check();
   assert.ok(!s.log.slice(start).some(x=>x.type==='battle'));
   assert.notEqual(next()?.op,'g47_FightEnemy');
  };
 }
 if(['g47_FightEnemy','g8_DaiouEnemy','g38_LandFight','g159C_Fight'].includes(op)&&id){
  const self=t.self?.uid??t.ally??t.uid;
  const left=at('battle',self),right=at('battle',id,q);
  if(left&&right){
   const power=x=>e.matchupPower(x,x===left?right:left,x.uid===s.attack?.attacker,s);
   const l=power(left),r=power(right);
   const losses=[];
   if(l<=r)losses.push(departure(s,p,self,'grave'));
   if(r<=l)losses.push(departure(s,q,id,'grave'));
   return ()=>{
    const battle=s.log.slice(start).find(x=>x.type==='battle');
    if(!battle||!losses.length)return false;
    assert.ok(battle.text.includes('('+l+')')&&battle.text.includes('('+r+')'));
    for(const check of losses)check();
   };
  }
 }

 function destroy(who,key){
  const x=at('battle',key,who);
  if(!x)return;
  const c=e.card(x);
  if(!x.sealed&&!x.faceDown&&(c.caddy||c.death==='mana')){
   const replace=move('battle','mana',key,who);
   return ()=>{
    if(s.decision?.type==='leaveReplace'&&s.decision.uid===key){
     assert.ok(s.leaving.rows.some(r=>r.uid===key&&r.player===who&&r.to==='grave'));
     return;
    }
    replace();
    assert.ok(logged('leave',x.cardId,who));
   };
  }
  return departure(s,who,key,'grave');
 }
 if(['destroyPower','destroyCost','g5DestroyElement','g24_EnemySacrifice','g37EnemyDestroy'].includes(op)&&id){
  const who=['g24_EnemySacrifice','g37EnemyDestroy'].includes(op)?p:q;
  const x=at('battle',id,who);
  if(x&&(e.card(x).caddy||e.card(x).death==='mana'))return destroy(who,id);
 }
 if(op==='g37ChoTargets'&&id&&t.selected?.length){
  const all=[...t.selected,id];
  const checks=all.map(x=>destroy(q,x));
  if(checks.every(Boolean))return ()=>{
   if(next()?.op===op)return false;
   for(const check of checks)check();
  };
 }
 if((op==='g25_Oni'&&t.mode==='leave'&&t.selected.length===2&&id)||
    (op==='g47_StrataCards'&&v===null&&t.selected.length)){
  const oni=op==='g25_Oni',uid=oni?t.uid:t.rowUid,who=oni?p:t.owner;
  const cards=oni?[...t.selected,id]:[...t.selected],old=s.leaving?.rows.find(r=>r.uid===uid&&r.player===who);
  if(old&&!old.plan)return ()=>{
   if(!s.leaving?.rows.some(r=>r.uid===uid))return false;
   const row=s.leaving.rows.find(r=>r.uid===uid&&r.player===who);
   assert.equal(row.to,old.to);
   assert.equal(row.plan.kind,oni?'oni':'g47');
   assert.deepEqual(row.plan.cards,cards);
   if(!oni){
    assert.equal(row.plan.replacement,'strato');
    assert.equal(row.plan.source,source);
   }
   assert.ok(at('battle',uid,who));
   assert.notEqual(s.decision?.uid,uid);
  };
 }
 if(op==='g34_JudgeAssign2265'&&id&&t.refs?.length===1&&at('shields',id,t.refs[0].p)){
  const ref=t.refs[0];
  return ()=>{
   if(s.decision?.type!=='leaveReplace')return false;
   assert.equal(s.decision.uid,ref.uid);
   assert.ok(s.leaving.rows.some(r=>r.uid===ref.uid&&r.player===ref.p&&r.to==='shields'&&r.shieldAttach===id));
   assert.equal(at('battle',ref.uid,ref.p).incarnation,ref.incarnation);
  };
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.length===1){
  const def=t.defs[0];
  if(def.op==='RevealMove514'&&def.to==='battle'&&at('deck',def.target)){
   const card=at('deck',def.target).cardId;
   return ()=>{
    if(pendingEntry(s,p,def.target,card,'deck'))return;
    if(next()?.op!=='g34_Put')return false;
    const n=follow('g34_Put');
    assert.equal(n.target,def.target);
    assert.equal(n.origin,'deck');
    assert.equal(at('deck',def.target)?.cardId,card);
   };
  }
  if(def.op==='Sweep'&&def.both&&def.to==='grave'&&def.filter?.creature&&def.filter.maxPower===6000){
   const checks=s.players.flatMap((side,i)=>side.battle.filter(x=>e.isCreature(s,x)&&e.power(x,false,s)<=6000).map(x=>destroy(i,x.uid)));
   if(checks.length)return ()=>{for(const check of checks)check();};
  }
 }
 if(op==='g34_Choose'&&t.modes?.[v]?.defs?.length===1){
  const def=t.modes[v].defs[0];
  if(def.op==='PhysicalReturn2174'&&def.max===5){
   const targets=s.players[q].battle.filter(x=>e.costValue(e.card(x))<=5);
   if(targets.length)return ()=>{
    if(s.decision?.type!=='leaveReplace')return false;
    for(const target of targets)assert.ok(s.leaving.rows.some(r=>r.uid===target.uid&&r.player===q&&r.to==='hand'&&!r.destroy));
   };
  }
  if(def.op==='CountPower561'&&def.zone==='grave'&&def.amount===-1000&&def.defs?.[0]?.owner==='opponent'){
   const reduction=s.players[p].grave.length*1000;
   const before=s.players[q].battle.filter(x=>e.isCreature(s,x)).map(x=>[x.uid,e.power(x,false,s)]);
   if(reduction&&before.length)return ()=>{
    if(s.decision?.type!=='leaveReplace')return false;
    for(const [key,power] of before){
     const unit=at('battle',key,q);
     assert.equal(e.power(unit,false,s),power-reduction);
     assert.equal(s.leaving.rows.some(r=>r.uid===key&&r.to==='grave'&&r.player===q),power<=reduction);
    }
   };
  }
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.[0]?.op==='Draw'&&t.defs[0].n===2&&s.players[p].deck.length===1){
  const draw=move('deck','hand',s.players[p].deck[0].uid);
  return ()=>{
   draw();
   assert.equal(s.players[p].deck.length,0);
   if(next()?.op==='g12Loss'){
    assert.equal(next().p,p);
    assert.equal(s.lossEvent.loser,p);
    assert.equal(s.lossEvent.condition,'deck');
   }else{
    assert.equal(s.winner,q);
    assert.match(s.reason,/山札/);
   }
  };
 }
 if(op==='g160S_Lost'&&[2,3].includes(v)){
  const key=t.uid+'@'+(t.incarnation||0),prior=[...(s.g160SLost?.[key]||[])];
  if(v===3||!s.players[p].shields.length)return ()=>{
   assert.deepEqual(s.g160SLost[key],[...prior,v]);
   if(v===3){
    if(s.lossEvent){assert.equal(s.lossEvent.loser,p);return;}
    assert.equal(s.winner,q);
    assert.match(s.reason,/敗北の効果/);
   }else assert.equal(s.players[p].shields.length,0);
  };
 }
 if(op==='g7Terminal'&&v===true&&!s.g7TerminalUsed?.[p]){
  const roots=s.players[p].shields;
  if(roots.every(x=>!x.faceUp&&!x.shieldStack?.length)){
   const take=roots.map(x=>move('shields','hand',x.uid));
   return ()=>{
    assert.ok(s.g7TerminalUsed[p]);
    assert.equal(s.players[p].shields.length,0);
    for(const check of take)check();
    if(!take.length)assert.ok(s.g7NoLose?.some(x=>x.p===p));
   };
  }
 }
 if(op==='g8_Zeos'){
  if(id&&at('battle',id,q))return departure(s,q,id,'shields');
  if(v===null){
   const before=ids(s.players[q].battle);
   return ()=>{
    assert.deepEqual(ids(s.players[q].battle),before);
    assert.ok(!s.log.slice(start).some(x=>x.type==='leave'));
   };
  }
 }
 if(op==='optionalDrawOne'&&v===null){
  const check=unchanged('deck','hand');
  return ()=>{
   check();
   assert.ok(!s.log.slice(start).some(x=>x.type==='draw'&&x.player===p));
  };
 }
}
