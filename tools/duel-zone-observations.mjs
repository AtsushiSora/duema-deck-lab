import {departure,oriotisBottom} from './duel-resolution-observations.mjs';
import {comboExpectation} from './duel-combo-observations.mjs';
import assert from 'node:assert/strict';
import {pendingEntry} from './duel-resolution-observations.mjs';

const find=(zone,id)=>zone?.find(x=>x.uid===id);
const ids=zone=>zone.map(x=>x.uid);
const transfers=new Map([
 ['g28_PizzaPick',['hand','battle']],['g28_ManaDeploy',['mana','battle']],
 ['g28_Dagra',['shields','mana']],['g40_ShieldPick',['shields','hand']],
 ['g55_ShieldHand',['shields','hand']],['g34_ShieldExchange446',['hand','shields']],
 ['g47_ManaHand',['mana','hand']],['g50_ManaReturn',['mana','hand']],
 ['g4_Gon',['deck','hand']],['g50_Egg',['deck','hand']],['g12ManaLook',['deck','mana']],
 ['g34_SacrificeAlly413',['battle','grave']],['discard',['hand','grave']],
 ['g34_StayCost2721',['hand','grave']],['g34_DiscardDraw',['hand','grave']],
 ['g49_HumptyDiscard',['hand','grave',true]],['g34_InspectHand',['hand','grave',true]],
]);

// Capture identities before step, then read the live zones again (manual
// payment and replay can replace the entire player object). A deferred
// payment/replacement is not evidence that the underlying move resolved.
export function zoneExpectation(s,a,e){
 const p=a.player,d=s.decision,n=s.log.length,own=s.players[p];
 const events=()=>s.log.slice(n);
 const logged=(type,id)=>events().some(x=>x.type===type&&x.cardId===id);
 const at=(zone,id,who=p)=>find(s.players[who][zone],id);
 const under=(host,id)=>find(at('battle',host)?.under,id);
 const moved=(from,to,id,who=p)=>{
  assert.ok(!at(from,id,who),from+' still contains '+id);
  assert.ok(at(to,id,who),to+' missing '+id);
 };
 const pendingLeave=(id,who,to)=>{
  if(s.decision?.type!=='leaveReplace'||s.decision.uid!==id)return false;
  assert.equal(s.decision.owner??s.decision.player,who);
  assert.ok(at('battle',id,who));
  assert.ok(s.leaving.rows.some(r=>r.uid===id&&r.player===who&&r.to===to));
  return true;
 };
 const check=()=>{
  if(['play','evolve','triggerEvolve'].includes(a.kind)){
   const {uid,cardId,baseUid,origin='hand'}=a;
   if(!uid||!cardId||!at(origin,uid))return;
   const count=()=>s.metrics[p].played[cardId]||0,before=count();
   const serial=at(origin,uid).zoneSerial||0;
   const parts=a.alternative==='combatKing'?a.parts:null;
   if(parts)for(const part of parts)assert.ok(at(part.origin,part.uid));
   if(baseUid&&!at('battle',baseUid))return;
   return ()=>{
    if(a.kind==='play'&&s.decision?.type==='evolution'&&!logged('play',cardId)){
     assert.equal(s.decision.uid,uid);
     assert.ok(at(origin,uid));
     assert.equal(count(),before);
     return;
    }
    if(a.kind==='triggerEvolve')assert.ok(logged('trigger',cardId));
    else{
     const task=s.decision?.task;
     if(s.leaving&&s.extTasks?.some(x=>x.op==='g34_BadsFinish2016'&&x.uid===uid)){
      assert.ok(!at(origin,uid)&&!at('battle',uid)&&s.leaving.rows.some(r=>r.to==='mana'));
      return;
     }
     if(task?.op==='g33_Counter'&&task.target===uid){
      const pending=s.g33Executions?.find(x=>x.inst.uid===uid);
      assert.equal(pending?.p,p);
      assert.equal(pending.inst.cardId,cardId);
      assert.ok(!at(origin,uid));
      assert.equal(count(),before);
      return;
     }
     const champion=a.alternative==='champion'&&task?.op==='g38_DoryumCost'&&task.target===uid;
     const alternative=a.alternative==='sixPhoto'&&task?.op==='g34_Custom'&&task.name==='alternative'&&task.uid===uid&&task.role===a.role;
     const redtron=a.alternative==='redtron'&&task?.op==='g11_Discard'&&task.uid===uid&&task.origin===origin&&task.p===p;
     const fifteen=a.alternative==='fifteenPhoto'&&task?.uid===uid&&task.p===p&&(
      task.op==='g35_Custom'&&task.name==='alternative'&&task.role===a.role||
      task.op==='g34_Put'&&task.execution&&task.target===uid&&task.origin===origin);
     const deferred=(task?.uid===uid&&((a.alternative==='gio'&&task.op==='g20Gio')||
      (a.alternative==='snow'&&task.op==='g5AltPay')))||
      (a.alternative==='sasage'&&task?.op==='g34_PayOnce464'&&task.after?.target===uid)||
      (task?.op==='g34_RevealHand2583'&&task.args?.[0]===uid);
     if(champion||alternative||fifteen||redtron||deferred||(task?.op==='g7Energy'&&task.uid===uid)||(['g34_PayOnce464','g34_PayCount499','g34_ShieldSummonCost2654','g48_HandBases','g31_Reduce'].includes(task?.op)&&task.args?.[0]===uid)){
      assert.equal(task.source,cardId);
      assert.ok(at(origin,uid));
      assert.equal(count(),before);
      return;
     }
     const free=a.freeSummon||a.freeSpell||d?.playAction?.freeSummon||a.alternative==='combatZero';
     assert.ok(logged(free?'gaiaSummon':'play',cardId),'missing play event for '+cardId);
     assert.ok(count()>before,'unrecorded play');
    }
    assert.equal(e.physicalCards(s).filter(x=>x.uid===uid).length,1,'lost or duplicated played card');
    // A cast from the graveyard can return there on resolution.
    if(origin==='mana'&&at(origin,uid)){
     assert.equal(at(origin,uid).cardId,cardId);
     assert.ok(events().some(x=>['entryPrevented','entryReplace'].includes(x.type)&&x.cardId===cardId&&x.text.includes('マナ')));
     return;
    }
    if(a.alternative==='rinne'&&origin==='battle'){
     assert.equal(at('battle',uid)?.cardId,cardId);
     assert.ok(logged('play',cardId));
     return;
    }
    if(origin==='hand'&&cardId==='dmex18-018'&&at(origin,uid)&&logged('look',cardId)){
     assert.ok(at(origin,uid).zoneSerial>serial);
     return;
    }
    if(origin==='hand'&&at(origin,uid)&&logged('leave',cardId)){
     assert.equal(at(origin,uid).cardId,cardId);
     assert.ok(events().some(x=>x.type==='leave'&&x.cardId===cardId&&x.text.includes('手札')));
     return;
    }
    if(origin!=='grave')assert.ok(!at(origin,uid),'played card left in '+origin);
    if(baseUid&&at('battle',uid)){
     assert.ok(under(uid,baseUid),'missing evolution base');
     assert.ok(!at('battle',baseUid));
    }
    if(parts&&at('battle',uid)){
     for(const part of parts){
      assert.ok(!at(part.origin,part.uid));
      if(part.uid!==uid)assert.ok(under(uid,part.uid),'missing dimension part');
     }
    }
   };
  }
  if(a.kind==='replaceJashin'&&d?.type==='leaveReplace'){
   assert.ok(at('battle',d.uid));
   return ()=>{
    assert.equal(s.decision?.type,'leaveHand');
    assert.equal(s.decision.uid,d.uid);
    assert.deepEqual(s.decision.chosen,[]);
   };
  }
  if(a.kind==='leaveHand'&&d?.type==='leaveHand'){
   const selected=[...d.chosen,a.uid],host=d.uid;
   const exchange=s.leaving.rows.find(r=>r.uid===host&&r.player===p)?.exchange;
   const swap=exchange&&s.extTasks.find(t=>t.op==='swapFinish'&&t.old===host&&t.origin==='hand');
   assert.ok(at('hand',a.uid)&&!d.chosen.includes(a.uid));
   return ()=>{
    assert.ok(at('battle',host),'replacement lost the protected creature');
    if(s.decision?.type==='leaveHand'&&s.decision.uid===host){
     assert.deepEqual(s.decision.chosen,selected);
     for(const uid of selected)assert.ok(at('hand',uid));
    }else if(s.leaving?.rows.some(r=>r.uid===host&&r.plan?.kind==='jashin')){
     assert.deepEqual(s.leaving.rows.find(r=>r.uid===host).plan.cards,selected);
    }else if(swap){
     // Replacing either side cancels the exchange before costs are paid.
     assert.ok(at('hand',swap.uid));
     for(const uid of selected)assert.ok(at('hand',uid),'paid for a cancelled exchange');
    }else if(exchange)return false;
    else for(const uid of selected)moved('hand','grave',uid);
   };
  }
  if(a.kind==='hyper'&&at('battle',a.uid)){
   return ()=>{
    const cost=s.decision?.task;
    if(cost?.op!=='hyperCost')return false;
    assert.equal(cost.uid,a.uid);
    assert.equal(cost.p,p);
    assert.deepEqual(cost.selected,[]);
   };
  }
  if(a.kind==='charge'&&a.origin==='grave'){
   const count=s.metrics[p].charges;
   assert.ok(at('grave',a.uid));
   return ()=>{assert.equal(s.metrics[p].charges,count+1);moved('grave','mana',a.uid);};
  }
  if(a.kind==='tapAbility'&&a.g2721StayBurst){
   assert.ok(!at('battle',a.uid).tapped);
   return ()=>{
    assert.ok(!at('battle',a.uid).tapped&&logged('ability',a.cardId));
    assert.equal(s.decision?.task?.op,'g34_StayCost2721');
    assert.equal(s.decision.task.uid,a.uid);
   };
  }
  if(a.kind==='skipFight'&&d?.type==='fight'){
   return ()=>{assert.ok(logged('skip',d.source));assert.notEqual(s.decision,d);};
  }
  if(a.kind==='effect'&&a.targets?.length===1){
   const {player,uid}=a.targets[0];
   if(!at('battle',uid,player))return;
   if(d.effect==='manaRemoval')return ()=>moved('battle','mana',uid,player);
   if(d.effect==='destroyBattleCard3'){
    const target=at('battle',uid,player);
    const to=!target.sealed&&!target.faceDown&&e.card(target).caddy?'mana':'grave';
    return ()=>moved('battle',to,uid,player);
   }
   if(d.effect==='shieldEntryTapLock')return ()=>assert.ok(at('battle',uid,player)?.tapped);
  }
  if(a.kind==='infinityCount'&&a.n===0&&d?.type==='infinityCount'){
   const before=ids(s.players[d.defender].shields);
   return ()=>{
    assert.deepEqual(ids(s.players[d.defender].shields),before);
    assert.ok(!['infinityCount','infinityShields'].includes(s.decision?.type));
    assert.ok(!events().some(x=>x.type==='break'));
   };
  }
  if(a.kind==='infinityCount'&&a.n>0&&d?.type==='infinityCount'){
   return ()=>{
    assert.equal(s.decision?.type,'infinityShields');
    assert.equal(s.decision.count,a.n);
    assert.deepEqual(s.decision.chosen,[]);
   };
  }
  const infinity=a.kind==='infinityShield'&&d?.type==='infinityShields'&&!a.exLifeHit;
  if(infinity||(a.kind==='breakShields'&&d?.type==='breakChoice'&&!a.exLifeHits)){
   const picked=infinity?[...d.chosen,a.shield]:a.shields.slice(),who=d.defender;
   if(infinity&&picked.length<d.count){
    assert.ok(!d.chosen.includes(a.shield)&&at('shields',a.shield,who));
    return ()=>{
     assert.equal(s.decision?.type,'infinityShields');
     assert.deepEqual(s.decision.chosen,picked);
     for(const uid of picked)assert.ok(at('shields',uid,who));
    };
   }
   assert.equal(picked.length,d.count);
   assert.equal(new Set(picked).size,picked.length);
   for(const id of picked)assert.ok(at('shields',id,who));
   const breaker=at('battle',s.breakContext?.sourceUid);
   if(breaker&&e.card(breaker).g37Role==='adamski'&&!s.breakContext.burn&&!s.breakContext.reverse){
    const top=ids(s.players[who].deck.slice(0,2*picked.length));
    return ()=>{
     assert.ok(logged('breakReplace',breaker.cardId));
     assert.ok(!events().some(x=>x.type==='break'));
     for(const id of picked)assert.ok(at('shields',id,who));
     for(const uid of top)moved('deck','grave',uid,who);
    };
   }
   return ()=>{
    if(['g9Kaku','g8_DragonShield'].includes(s.decision?.task?.op)&&s.breakContext?.g19Prepared){
     assert.equal(s.breakContext.player,p);
     assert.equal(s.decision.task.source,s.breakContext.source);
     assert.deepEqual(s.breakContext.g2457PendingUids,picked);
     for(const id of picked)assert.ok(at('shields',id,who));
     return;
    }
    const order=s.decision?.task;
    if(order?.op==='g26_Saint'){
     assert.equal(order.p,who);
     assert.deepEqual(order.uids,picked);
     assert.deepEqual(order.context.g2457PendingUids,picked);
     for(const id of picked)assert.ok(at('shields',id,who));
     assert.ok(!events().some(x=>x.type==='break'));
     return;
    }
    if(order?.op==='bottomOrder'&&logged('reverseBurn',order.source)){
     assert.equal(order.p,who);
     assert.deepEqual(order.uids,picked);
     assert.deepEqual(ids(s.players[who].deck.slice(-picked.length)),picked);
     assert.ok(!events().some(x=>x.type==='break'));
     for(const id of picked)assert.ok(!at('shields',id,who));
     return;
    }
    assert.ok(events().some(x=>x.type==='break'),'missing simultaneous break');
    for(const id of picked)assert.ok(!at('shields',id,who),'chosen shield still present');
   };
  }
  if(a.kind!=='extended'||d?.type!=='extended')return;
  const t=d.task,op=t.op,v=d.choices[a.choice]?.value;
  const id=typeof v==='string'?v:v?.uid;
  const next=()=>s.decision?.task;
  if(op==='g58_Hayabusa'&&at('battle',id)){
   const target=at('battle',id);
   return ()=>{
    assert.equal(at('battle',id)?.g19Blocker,t.p);
    assert.ok(logged('grant',target.cardId));
   };
  }
  if(op==='g67_Zombie'||op==='g67_ZombiePick'){
   const race=op==='g67_Zombie'?v:t.race;
   const matching=own.grave.filter(x=>e.card(x).type==='creature'&&String(e.card(x).race).includes(race));
   if(!race||!matching.length)return;
   const picked=op==='g67_Zombie'?[]:[...t.selected,...(id?[id]:[])];
   assert.ok(picked.length<=3&&new Set(picked).size===picked.length&&picked.every(uid=>find(matching,uid)));
   const pending=op==='g67_Zombie'||id&&picked.length<3&&picked.length<matching.length;
   if(pending)return ()=>{
    assert.equal(next()?.op,'g67_ZombiePick');
    assert.equal(next().race,race);
    assert.deepEqual(next().selected,picked);
    for(const x of matching)assert.ok(at('grave',x.uid));
   };
   if(picked.length)return ()=>{for(const uid of picked)moved('grave','hand',uid);};
  }
  if(op==='g35_Custom'&&t.name==='moujaDiscard'&&at('hand',id)){
   const card=at('hand',id).cardId;
   return ()=>{assert.ok(logged('discard',card));moved('hand','grave',id);};
  }
  if(op==='g26_Order'&&t.selected.some(r=>r.uid===id)){
   const selected=t.selected.find(r=>r.uid===id);
   assert.ok(at(selected.origin,id));
   return ()=>{
    moved(selected.origin,'battle',id);
    assert.equal(at('battle',id).cardId,selected.cardId);
    assert.ok(at('battle',id).incarnation>0);
   };
  }
  if(op==='gsDeclare'&&v===true){
   const queue=s.triggers;
   // Each granted copy of G-Strike has its own declaration on the same UID.
   const pending=queue.gsUndeclared.slice(),index=pending.indexOf(t.uid);
   assert.ok(index>=0);pending.splice(index,1);
   return ()=>{
    if(s.triggers===queue)assert.deepEqual(queue.gsUndeclared,pending);
    assert.ok(logged('gStrike',t.source),'missing G-Strike declaration');
   };
  }
  if(op==='gsTarget'&&(id||v===null)){
   const target=id&&at('battle',id,1-p);
   if(id)assert.ok(target);
   return ()=>{
    const entry=events().find(x=>x.type==='gStrike'&&x.player===p&&x.cardId===(target?.cardId||t.source));
    assert.ok(entry);
    assert.equal(entry.targetUid,id);
    if(id&&at('battle',id,1-p)?.incarnation===target.incarnation&&s.turn===entry.turn){
     assert.ok(s.extLimits.some(l=>l.reason==='gStrike'&&l.kind==='attack'&&l.player===1-p&&l.uid===id&&l.expires==='end'));
    }
   };
  }
  if(op==='g23_Declare'&&v===true){
   const row=t.remaining[0];
   assert.ok(at(row.origin,row.uid));
   return ()=>{
    assert.ok(logged('redDeclare',row.source));
    if(next()?.op===op)assert.ok(!next().remaining.some(x=>x.uid===row.uid));
   };
  }
  if(op==='g23_Invade'&&v===true){
   const base=s.attack.attacker;
   assert.ok(at('battle',base)&&at(t.origin,t.uid));
   return ()=>{
    if(logged('entryReplace',t.source)&&at('mana',t.uid)){
     moved(t.origin,'mana',t.uid);
     assert.ok(at('battle',base)&&!at('battle',t.uid));
     assert.equal(s.attack?.attacker,base);
     return;
    }
    assert.ok(logged('invasion',t.source));
    if(!at('battle',t.uid)&&logged('leave',t.source)){
     assert.ok(at('grave',base)&&at('grave',t.uid));
     return;
    }
    assert.ok(under(t.uid,base),'wrong invasion stack');
    assert.ok(!at('battle',base));
   };
  }
  if(op==='g23_BalPut'&&v===true&&t.origin==='hand'){
   assert.ok(at('hand',t.uid));
   return ()=>moved('hand','battle',t.uid);
  }
  if(op==='g32_AddTop'&&v===true&&own.deck.length){
   const top=own.deck[0].uid;
   assert.ok(at('battle',t.uid));
   return ()=>{assert.ok(!at('deck',top));assert.ok(under(t.uid,top));};
  }
  if(op==='g32_ComplexAttack'&&id){
   const layer=under(t.uid,id);
   assert.ok(layer);
   const creature=e.card(layer).type==='creature',bottom=oriotisBottom(s,p,layer,e);
   return ()=>{
    assert.ok(!under(t.uid,id));
    if(!creature)return assert.ok(at('grave',id));
    // The opponent may still have to select an entry replacement.
    if(next()?.op==='g22Replace'&&next().entryUid===id){
     assert.ok(s.g22Entries.some(x=>x.p===p&&x.inst.uid===id&&x.options.origin==='grave'));
    }else if(next()?.op==='g32_Put'&&next().target===id){
     assert.ok(at('grave',id));
    }else if(bottom&&at('deck',id))bottom();
    else if(logged('entryReplace',layer.cardId)){
     assert.ok(!at('battle',id)&&['mana','hand','deck','grave','extra'].some(zone=>at(zone,id)));
    }else assert.ok(at('battle',id));
   };
  }
  if(op==='g22Replace'&&Number.isInteger(v)){
   const entry=s.g22Entries?.find(x=>x.inst.uid===t.entryUid);
   const choice=entry?.choices[v];
   if(choice?.to==='deck'&&choice.g35Role==='baby')return ()=>{
    assert.ok(!s.g22Entries?.some(x=>x.inst.uid===t.entryUid));
    assert.equal(s.players[entry.p].deck.at(-1)?.uid,t.entryUid);
    assert.ok(events().some(x=>x.cardId===entry.inst.cardId&&x.type==='entryReplace'&&x.text.includes('山札の下')));
   };
   if(!choice||!['hand','mana','grave','extra'].includes(choice.to))return;
   const who=choice.toOwnerHand||choice.toOwnerMana||choice.toOwnerGrave||choice.toOwnerExtra
    ?entry.inst.cardOwner??entry.p:entry.p;
   return ()=>{
    assert.ok(!s.g22Entries?.some(x=>x.inst.uid===t.entryUid));
    assert.ok(at(choice.to,t.entryUid,who),'wrong entry replacement destination');
    assert.ok(logged('entryReplace',entry.inst.cardId));
   };
  }
  if(op==='g47_Attach'&&id&&t.targetRef){
   const target=t.targetRef.uid;
   assert.ok(at('battle',id)&&at('battle',target));
   return ()=>{assert.ok(!at('battle',target));assert.ok(under(id,target));};
  }
  if(op==='g4_Store'&&id){
   const [host,incarnation]=id.split('@');
   assert.equal(String(at('battle',host)?.incarnation),incarnation);
   return ()=>assert.ok(under(host,t.uid),'spell not stored under selected field');
  }
  if(['g34_Draw','g34_Ramp','g34_Mill'].includes(op)){
   const count=v===true?t.n:v;
   if(!Number.isInteger(count)||count<1||own.deck.length<=count)return;
   const top=ids(own.deck.slice(0,count));
   const to={g34_Draw:'hand',g34_Ramp:'mana',g34_Mill:'grave'}[op];
   return ()=>{
    for(const uid of top){
     moved('deck',to,uid);
     if(to==='mana'&&t.tapped)assert.ok(at(to,uid).tapped);
    }
   };
  }
  if(op==='g40_Dachi'&&Number.isInteger(v)&&v>0){
   const count=s.g40Dachi?.length||0;
   return ()=>{
    assert.equal(s.g40Dachi.length,count+1);
    assert.deepEqual(s.g40Dachi.at(-1),{p:t.p,turn:s.turn,n:v});
   };
  }
  if(op==='g23_Gareck'&&v==='minus'){
   return ()=>{assert.equal(next()?.op,'g23_Minus');assert.equal(next().source,t.source);};
  }
  if(op==='g23_Gareck'&&v==='mill'&&own.deck.length>3){
   const top=ids(own.deck.slice(0,3));
   return ()=>{for(const uid of top)moved('deck','grave',uid);};
  }
  const combo=comboExpectation(s,a,e);
  if(combo)return combo;
  if(!id)return;
  if(['g19Held','g20Deploy','g34_Put'].includes(op)&&at('battle',id)){
   const top=t.target||t.uid;
   const from=op==='g20Deploy'?'g20Holding':op==='g19Held'?'g19Holding':t.origin;
   const cardId=from&&at(from,top)?.cardId,base=at('battle',id).incarnation;
   return ()=>{
    if(cardId&&pendingEntry(s,p,top,cardId,from,id)){
     assert.equal(at('battle',id)?.incarnation,base);
     return;
    }
    if(cardId&&logged('entryReplace',cardId)&&at('mana',top)?.cardId===cardId){
     assert.ok(!at('battle',top)&&at('battle',id));
     assert.equal(at('battle',id).incarnation,base);
     if(from!=='mana')assert.ok(!at(from,top));
     return;
    }
    assert.ok(under(top,id),'wrong base for effect evolution');
    assert.ok(!at('battle',id));
   };
  }
  if((op==='g47_Execute'||op==='g4_World')&&v.origin==='hand'){
   const source=at('hand',id).cardId;
   return ()=>{assert.ok(logged('gaiaSummon',source));assert.ok(!at('hand',id));};
  }
  if(op==='g4_Airvo'&&at('battle',v.top,v.player)){
   if(id===v.top)return departure(s,v.player,id,'hand');
   if(find(at('battle',v.top,v.player).under,id))return ()=>{
    assert.ok(at('hand',id,v.player));
    assert.ok(!find(at('battle',v.top,v.player)?.under,id));
   };
  }
  if(op==='g28_RadioPick'&&t.ids.includes(id)){
   const picked=[...t.selected,id];
   return ()=>{
    if(next()?.op===op)assert.deepEqual(next().selected,picked);
    else for(const uid of picked)moved('deck','battle',uid);
   };
  }
  if(['g25_Order','g27_Order','g28_Order','bottomOrder','g34_Order','g35_Order','g78_BottomOrder'].includes(op)){
   if(t.top||t.rest&&t.rest!=='bottom')return;
   const pool=op==='g78_BottomOrder'?ids(t.rows).filter(uid=>!t.ordered.includes(uid)):t.uids||t.ids;
   if(!pool?.includes(id)||!at('deck',id))return;
   const remaining=pool.filter(x=>x!==id);
   const staged=Array.isArray(t.ordered);
   const order=[...(t.ordered||[]),id];
   if(remaining.length===1)order.push(remaining[0]);
   return ()=>{
    if(remaining.length>1&&staged)assert.deepEqual(next()?.ordered,order);
    else{
     // A chained effect can put another creature underneath this batch.
     const deck=s.players[p].deck;
     const after=deck.slice(deck.findIndex(x=>x.uid===order[0])+order.length);
     const departures=events().filter(x=>x.type==='leave'&&x.player===p&&x.text.includes('山札の下'));
     assert.deepEqual(after.map(x=>x.cardId),departures.map(x=>x.cardId),'unexpected cards after bottom batch');
     assert.deepEqual(ids(deck.slice(-order.length-after.length,deck.length-after.length)),order,'wrong bottom order');
    }
   };
  }
  if(op==='g34_LookPick'&&t.stages[t.stage]?.to==='hand'){
   assert.ok(t.ids.includes(id)&&at('deck',id));
   const picked=[...t.chosen,id];
   return ()=>{
    if(at('deck',id)){
     assert.equal(next()?.op,op);
     assert.deepEqual(next().chosen,picked);
    }else for(const uid of picked)moved('deck','hand',uid);
   };
  }
  if(op==='g47_LookPick'&&t.mode==='blue'){
   assert.ok(t.ids.includes(id)&&at('deck',id));
   return ()=>moved('deck','hand',id);
  }
  if(op==='g35_Custom'&&t.name==='majin'&&['mana','hand'].includes(v.to)){
   assert.ok(t.ids.includes(id)&&at('deck',id));
   return ()=>moved('deck',v.to,id);
  }
  if(op==='discardSelect'||(op==='g35_Custom'&&t.name==='untapMana')||(op==='g34_Select'&&t.g210ManaUntap)){
   const discard=op==='discardSelect',zone=discard?'hand':'mana';
   const picked=[...t.selected,id];
   assert.ok(at(zone,id)&&!t.selected.includes(id));
   return ()=>{
    if(next()?.op===op&&next().source===t.source&&picked.length<t.n){
     assert.deepEqual(next().selected,picked);
    }else for(const uid of picked){
     if(discard)moved('hand','grave',uid);
     else assert.equal(at('mana',uid)?.tapped,false);
    }
   };
  }
  if(op==='g20Select'||(op==='g34_Select'&&(t.deploy||t.to==='mana'))){
   const from=t.origin,to=t.to||'battle';
   const bounce=s.players[1-p].battle.some(c=>!c.sealed&&!c.faceDown&&e.card(c).g1112UnpaidBounce);
   if(!at(from,id)||from===to)return;
   const picked=[...t.selected,id];
   const graveInstead=from==='grave'&&to==='mana'&&s.active===p&&s.players[1-p].battle.some(x=>
    !x.sealed&&!x.faceDown&&e.isCreature(s,x)&&e.effectiveCard(x,s).ningyo);
   const wasTapped=at(from,id).tapped;
   const life=at(from,id).incarnation||0,serial=at(from,id).zoneSerial||0;
   return ()=>{
    const pending=next();
    if(pending?.op===op&&pending.source===t.source&&at(from,id)){
     assert.deepEqual(pending.selected,picked);
    }else if(pending?.op==='g48_HandBases'&&to==='battle'&&pending.target===id){
     assert.ok(!at(from,id)&&!at(to,id));
     assert.equal(pending.inst.uid,id);
     assert.equal(pending.entryOptions.origin,from);
     assert.deepEqual(pending.selected,[]);
    }else if(pending?.op==='g22Replace'&&!at(to,id)){
     assert.equal(pending.entryUid,id);
    }else if(to==='battle'&&!at(from,id)&&!at(to,id)&&
      s.extTasks?.some(r=>r.op==='g20Deploy'&&r.p===p&&r.source===t.source&&r.uid===id)){
     if(pending?.op==='g20Deploy'&&pending.uid===picked[0]){
      assert.deepEqual(picked.filter(x=>at('g20Holding',x)),picked);
      for(const x of picked)assert.ok(!at(from,x)&&!at('battle',x));
     }else assert.ok(picked.slice(0,-1).some(uid=>at('battle',uid)),'first deployment still missing');
     assert.equal(e.physicalCards(s).filter(x=>x.uid===id).length,1);
    }else if(['g20Deploy','g34_Put'].includes(pending?.op)&&!at(to,id)){
     if(pending.op==='g34_Put'&&pending.selected?.length){
      assert.deepEqual(pending.selected,picked);
      assert.ok(picked.includes(pending.target)&&at(from,id));
     }else assert.equal(pending.uid??pending.target,id);
    }else if(graveInstead){
     assert.ok(!at('mana',id));
     assert.equal(at('grave',id)?.zoneSerial,serial+1);
     assert.equal(s.players[p].grave.at(-1).uid,id);
    }else if(from==='grave'&&to==='battle'&&at('grave',id)?.incarnation===life+1){
     // A revived creature can be destroyed immediately by a continuous power reduction.
     const returned=at('grave',id);
     assert.ok(!at('battle',id)&&returned.zoneSerial>serial);
     assert.ok(events().some(x=>x.type==='leave'&&x.destroyed&&x.player===p&&x.cardId===returned.cardId));
    }else if(to==='battle'&&at('grave',id)&&events().some(x=>x.type==='entryReplace'&&x.cardId===at('grave',id).cardId&&x.text.includes('墓地へ'))){
     assert.ok(!at('battle',id));
     if(from!=='grave')moved(from,'grave',id);
    }else if(to==='battle'&&at('mana',id)&&events().some(x=>x.type==='entryReplace'&&x.cardId===at('mana',id).cardId)){
     if(from==='mana'){
      // Mana-to-mana replacement leaves the same card in its original state.
      assert.ok(!at('battle',id));
      assert.equal(at('mana',id).tapped,wasTapped);
      assert.equal(s.players[p].mana.filter(x=>x.uid===id).length,1);
     }else moved(from,'mana',id);
    }else if(bounce&&to==='battle'&&at('hand',id)&&logged('leave',at('hand',id).cardId)){
     assert.ok(!at('battle',id));
     if(from!=='hand')moved(from,'hand',id);
    }else moved(from,to,id);
   };
  }
  if(op==='g34_Target'&&t.tap&&at('battle',id,v.p)){
   // A discounted GaGaGa can leave in the same step, untapping the whole
   // team after the shield trigger. Require the actual host and speed grant.
   const team=s.players[v.p].battle.filter(x=>e.card(x).g40Gagaga).map(x=>({uid:x.uid,cardId:x.cardId}));
   const turn=s.turn;
   return ()=>{
    const target=at('battle',id,v.p);
    const reset=team.some(x=>at('grave',x.uid,v.p)&&logged('reconstruct',x.cardId));
    if(reset){
     assert.equal(target?.gospelSpeed,turn);
     assert.equal(target.tapped,false);
    }else assert.ok(target?.tapped);
   };
  }
  if(op==='g34_Target'&&['hand','deck','grave','mana'].includes(t.to)&&at('battle',id,v.p)){
   const target=at('battle',id,v.p),before=ids(target.under||[]);
   const shields=e.exLifeShields(s,v.p,target).map(x=>x.uid);
   const destination=t.to==='grave'&&(e.card(target).caddy||t.destroy!==false&&e.card(target).death==='mana')?'mana':t.to;
   const protectedTarget=s.extLimits?.some(l=>l.kind==='g627Stay'&&l.ref.uid===id&&
    l.ref.incarnation===(target.incarnation||0)&&(!l.destroyOnly||t.destroy));
   if(protectedTarget||s.g26Extreme?.[v.p]&&v.p!==t.p&&e.card(target).type==='creature'||/パワーが０より大きければ、離れるかわりにとどまる/.test(e.card(target).text)&&e.power(target,false,s)>0){
    const incarnation=target.incarnation;
    return ()=>{
     const kept=at('battle',id,v.p);
     assert.ok(kept&&kept.incarnation===incarnation,'protected target left the battle zone');
     assert.deepEqual(ids(kept.under||[]),before);
    };
   }
   return ()=>{
    if(pendingLeave(id,v.p,t.to))return;
    if(shields.length&&logged('exLifeReplace',target.cardId)){
     const spent=shields.filter(uid=>!at('shields',uid,v.p));
     assert.equal(spent.length,1);
     const shield=spent[0];
     assert.ok(at('battle',id,v.p)&&!e.exLifeShields(s,v.p,target).some(x=>x.uid===shield));
     assert.deepEqual(ids(at('battle',id,v.p).under||[]),before);
     moved('shields','grave',shield,v.p);
     return;
    }
    if(at('battle',id,v.p)&&events().some(x=>x.type==='gNeoReplace')){
     assert.ok(before.length);
     for(const uid of before){
      assert.ok(!find(at('battle',id,v.p).under,uid));
      assert.ok(at(t.to,uid,v.p),'wrong G-NEO replacement destination');
     }
    }else if(destination==='hand'&&at('grave',id,v.p)&&logged('discard',target.cardId)){
     const trail=events().filter(x=>x.player===v.p&&x.cardId===target.cardId);
     const leave=trail.findIndex(x=>x.type==='leave'&&x.text.includes('手札'));
     assert.ok(leave>=0&&trail.findIndex(x=>x.type==='discard')>leave);
     moved('battle','grave',id,v.p);
    }else moved('battle',destination,id,v.p);
   };
  }
  if(transfers.has(op)){
   const [from,to,opponent]=transfers.get(op),who=opponent?1-p:p;
   if(op==='g12ManaLook'&&at('deck',id)&&s.players.some(side=>side.battle.some(x=>!x.faceDown&&!x.sealed&&e.effectiveCard(x,s).deckRedirect))){
    const rest=t.uids.filter(x=>x!==id);
    return ()=>{
     moved('deck','grave',id);
     if(rest.length)assert.deepEqual(next()?.uids,rest);
    };
   }
   if(at(from,id,who))return ()=>{
    if(op==='g28_PizzaPick'&&next()?.op==='g28_Deploy')return assert.ok(next().uid===id&&next().origin===from&&at(from,id,who));
    if(op==='g28_ManaDeploy'&&at('hand',id,who))return assert.ok(!at(from,id,who)&&logged('enter',a.cardId)&&logged('leave',a.cardId));
    if((op==='discard'||op==='g49_HumptyDiscard')&&next()?.op==='discardChosen'&&at('hand',id,who)){
     assert.equal(next().uid,id);
     assert.equal(next().source,t.source);
     assert.equal(next().p,who);
     assert.equal(next().causedBy,op==='g49_HumptyDiscard'?p:t.causedBy);
     return;
    }
    moved(from,to,id,who);
    if(op==='g34_StayCost2721')assert.ok(at('battle',t.uid)?.tapped,'unpaid Stay Burst cost');
   };
  }
 };
 const verify=check();
 if(verify)return ()=>{
  if(['manaPayment','deckMove1365','drawReplacement'].includes(s.decision?.type))return false;
  return verify();
 };
}
