import {departure,protectedFromLeaving,pendingEntry} from './duel-resolution-observations.mjs';
import assert from 'node:assert/strict';

const find=(xs,id)=>xs?.find(x=>x.uid===id);
const ids=xs=>xs.map(x=>x.uid);

// Snapshot the selection, not the mutable task queue. The player making
// a choice can be different from the controller of the ability.
export function comboExpectation(s,a,e){
 const d=s.decision,t=d.task,op=t.op,p=t.p,q=1-p,own=s.players[p];
 const v=d.choices[a.choice]?.value,id=typeof v==='string'?v:v?.uid;
 const n=s.log.length,events=()=>s.log.slice(n);
 const next=()=>s.decision?.task;
 const at=(zone,uid,who=p)=>find(s.players[who][zone],uid);
 const moved=(from,to,uid,who=p)=>{
  assert.ok(!at(from,uid,who)&&at(to,uid,who),op+': '+from+' to '+to);
 };
 const hatterApplies=card=>card.cost>own.mana.length&&
  s.players[q].battle.some(x=>!x.sealed&&!x.faceDown&&x.cardId==='dm24ex1-019');
 const stacked=(top,base)=>{
  assert.ok(find(at('battle',top)?.under,base),'wrong evolution base');
  assert.ok(!at('battle',base));
 };

 if(op==='hyperCost'&&typeof v==='string'&&t.n===1){
  assert.ok(id!==t.uid&&at('battle',id)&&!at('battle',id).tapped);
  return ()=>{
   assert.ok(at('battle',id)?.tapped,'cost creature was not tapped');
   assert.ok(at('battle',t.uid)?.hyperActive,'hyper mode was not unlocked');
  };
 }
 if(op==='g34_SelfManaEvolution1701'&&id&&at(t.origin,id)&&at('battle',t.uid)){
  assert.equal(at(t.origin,id).zoneSerial||0,v.serial);
  const printed=at(t.origin,id).cardId;
  const castle=s.players[q].shields.some(x=>x.faceUp&&x.cardId==='dm26rp1-047');
  return ()=>{
   if(castle&&t.origin==='grave'&&events().some(x=>x.type==='entryReplace'&&x.player===p&&x.cardId===printed)){
    moved('grave','mana',id);assert.equal(at('mana',id).cardId,printed);
    assert.ok(!at('battle',id)&&at('battle',t.uid)?.cardId===t.source);
    return;
   }
   if(pendingEntry(s,p,id,printed,t.origin,t.uid)){
    assert.ok(at('battle',t.uid));
    return;
   }
   moved(t.origin,'battle',id);stacked(id,t.uid);
  };
 }
 if(op==='g14_Copy'&&v?.id){
  const copied=v.id;
  return ()=>assert.ok(events().some(x=>x.type==='copyEntry'&&x.cardId===copied&&x.player===p));
 }
 if(op==='revive'&&id&&at('grave',id)){
  const creature=at('grave',id),before=creature.incarnation||0;
  const bounce=s.players[q].battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).g1112UnpaidBounce);
  return ()=>{
   if(at('mana',id)&&events().some(x=>x.type==='entryReplace'&&x.cardId===creature.cardId))return moved('grave','mana',id);
   if(next()?.op==='putCreature'&&next().uid===id){
    assert.equal(next().origin,'grave');
    assert.equal(next().p,p);
    assert.equal(next().source,t.source);
    assert.ok(at('grave',id));
    return;
   }
   if(next()?.op==='g22Replace'&&next().entryUid===id){
    const pending=s.g22Entries?.find(x=>x.inst.uid===id);
    assert.equal(pending?.p,p);
    assert.equal(pending.inst.cardId,creature.cardId);
    assert.ok(pending.choices.length&&!at('grave',id)&&!at('battle',id));
    return;
   }
   if(bounce&&events().some(x=>x.type==='leave'&&x.cardId===creature.cardId&&x.text.includes('手札へ'))){
    moved('grave','hand',id);
    assert.ok(at('hand',id).incarnation>before);
   }else moved('grave','battle',id);
  };
 }
 if(op==='elementBounce'&&id&&at('battle',id,q)){
  const original=at('battle',id,q),target=original.cardId;
  const layers=(original.under??[]).map(x=>({uid:x.uid,cardId:x.cardId}));
  const base=e.card(original).starEvolution&&original.under?.[0]?.uid,shield=original.exLifeShieldUid;
  return ()=>{
   const log=events(),leave=log.findIndex(x=>x.type===(base?'reconstruct':'leave')&&x.cardId===target&&x.text.includes('手札へ'));
   const neo=log.findIndex(x=>x.type==='gNeoReplace'&&x.cardId===target);
   if(neo>=0&&layers.length){
    const remaining=at('battle',id,q);
    assert.ok(remaining&&!remaining.under?.length);
    for(const layer of layers){
     if(at('hand',layer.uid,q))continue;
     assert.ok(at('grave',layer.uid,q)&&log.slice(neo+1).some(x=>x.type==='discard'&&x.cardId===layer.cardId));
    }
    return;
   }
   if(shield&&log.some(x=>x.type==='exLifeReplace'&&x.cardId===target)){
    moved('shields','grave',shield,q);
    assert.ok(at('battle',id,q)&&!at('battle',id,q).exLifeShieldUid);
    return;
   }
   if(leave<0&&s.decision?.type==='leaveReplace'&&s.decision.uid===id)return false;
   if(base)assert.ok(at('battle',base,q),'star evolution did not restore its base');
   assert.ok(leave>=0);
   if(at('grave',id,q)){
    assert.ok(log.slice(leave+1).some(x=>x.type==='discard'&&x.cardId===target));
    moved('battle','grave',id,q);
   }else moved('battle','hand',id,q);
  };
 }
 if(op==='g34_JadencaDiscards2731'&&id){
  const prior=t.picks||[],who=prior.length?1-s.active:s.active;
  assert.equal(who,a.player);
  assert.ok(at('hand',id,who));
  const picks=[...prior.map(row=>({...row,uids:row.uids.slice()})),{p:who,uids:[id]}];
  return ()=>{
   if(!prior.length&&next()?.op===op){
    assert.deepEqual(next().picks,picks);
    assert.equal(s.decision.player,1-who);
    assert.ok(at('hand',id,who),'discarded before both choices');
   }else{
    for(const pick of picks)for(const uid of pick.uids){
     const n=next();
     if(n?.op==='discardChosen'&&n.p===pick.p&&n.uid===uid){
      assert.equal(n.source,t.source);
      assert.equal(n.afterDiscard321?.op,'g34_JadencaDiscardResult2731');
      assert.deepEqual(n.afterDiscard321.picks,picks);
      assert.ok(at('hand',uid,pick.p)&&!at('grave',uid,pick.p));
     }else moved('hand','grave',uid,pick.p);
    }
   }
  };
 }
 if((op==='g35_Custom'&&t.name==='brandDiscard')||op==='g20ReturnMana'){
  const discard=op==='g35_Custom',from=discard?'hand':'mana';
  const selected=[...t.selected];
  if(id){
   assert.ok(!selected.includes(id)&&at(from,id));
   selected.push(id);
  }
  if(!selected.length)return;
  const locked=!discard&&s.players[q].battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).g44Apul);
  return ()=>{
   if(locked)return selected.forEach(uid=>assert.ok(at('mana',uid)));
   if(id&&next()?.op===op&&next().source===t.source&&next().name===t.name&&(discard||selected.length<t.max)){
    assert.deepEqual(next().selected,selected);
    for(const uid of selected)assert.ok(at(from,uid));
   }else if(discard&&selected.some(uid=>at('hand',uid))){
    const batch=s.extTasks.find(x=>x.op==='discardBatch'&&x.source===t.source&&x.p===p);
    assert.deepEqual(s.extDiscardBatches?.[batch?.batchId]?.uids,selected);
   }else for(const uid of selected)moved(from,discard?'grave':'hand',uid);
  };
 }
 if(op==='g47_Party'&&(v===0||v===1)){
  const cards=ids(s.players[v].grave).sort();
  if(!cards.length)return;
  return ()=>{
   assert.deepEqual(ids(s.players[v].deck.slice(-cards.length)).sort(),cards);
   for(const uid of cards)assert.ok(!at('grave',uid,v));
  };
 }
 if(op==='g34_Target'&&t.g627StayTarget&&id){
  const incarnation=at('battle',id,v.p).incarnation||0;
  return ()=>assert.ok(s.extLimits.some(l=>l.kind==='g627Stay'&&l.ref.uid===id&&
   l.ref.incarnation===incarnation&&l.who===p&&l.expires==='start'));
 }
 if(op==='g34_Select'&&t.g567PlayerStop&&id){
  const selected=[...t.selected,id];
  assert.ok(at('battle',id,v.p)&&!t.selected.includes(id));
  return ()=>{
   if(next()?.op===op&&next().source===t.source&&next().uid===t.uid)assert.deepEqual(next().selected,selected);
   else for(const uid of selected)assert.ok(s.extLimits.some(l=>l.kind==='g567PlayerStop'&&l.ref.uid===uid&&l.expires===t.g567PlayerStop));
  };
 }
 if(op==='g34_Select'&&id&&['grave','mana'].includes(t.origin)&&['grave','hand'].includes(t.to)&&!t.deploy){
  const picked=[...t.selected,id];
  if(t.origin===t.to||!at(t.origin,id))return;
  return ()=>{
   if(next()?.op===op&&next().source===t.source&&at(t.origin,id))assert.deepEqual(next().selected,picked);
   else for(const uid of picked)moved(t.origin,t.to,uid);
  };
 }
 if(op==='g34_Custom'&&t.name==='souzanStop'&&v===true){
  return ()=>{assert.equal(next()?.op,'discard');assert.equal(next().p,p);assert.equal(next().n,1);};
 }
 if(op==='g34_Offer'&&v===true){
  const def=t.defs[0];
  if(def?.op==='ShieldTop'&&def.stackNext&&own.deck.length>=2){
   const [top,second]=ids(own.deck.slice(0,2));
   return ()=>{
    assert.ok(!at('deck',top)&&!at('deck',second));
    const group=s.players[p].shields.find(x=>[top,second].includes(x.uid));
    assert.ok(group&&find(group.shieldStack,group.uid===top?second:top),'cards split across shields');
   };
  }
  if(def?.op==='Draw'&&own.deck.length>def.n){
   const top=ids(own.deck.slice(0,def.n));
   return ()=>{for(const uid of top)moved('deck','hand',uid);};
  }
  if(def?.op==='DoubleRaid1206')return ()=>assert.equal(next()?.op,'g34_DoubleRaidPick');
  if(def?.name==='endTurn')return ()=>assert.ok(events().some(x=>x.type==='skipTurn'));
 }
 if(op==='g50_KingdomOffer'&&v===true&&own.deck.length){
  const name=e.card(own.deck[0]).name;
  return ()=>assert.ok(events().some(x=>x.type==='reveal'&&x.text.includes(name)));
 }
 if(op==='g35_Custom'&&t.name==='jazzy'&&id&&at('grave',id)){
  return ()=>moved('grave','hand',id);
 }
 if(op==='g35_Custom'&&t.name==='ppEnd'&&v===true){
  if(own.deck.length===2){
   const top=ids(own.deck);
   return ()=>{
    assert.equal(s.players[p].deck.length,0);
    for(const uid of top)assert.ok(at('mana',uid));
    assert.equal(s.winner,q);
    assert.ok(events().some(x=>x.type==='finish'&&x.player===q));
    assert.equal(s.decision,null);
   };
  }
  return ()=>{assert.equal(next()?.op,'g34_Select');assert.equal(next().origin,'mana');assert.equal(next().to,'hand');};
 }
 if(op==='g34_HandCycle460'&&id&&t.to==='deck'){
  const picked=[...t.selected,id],draw=ids(own.deck.slice(0,picked.length));
  assert.ok(at('hand',id));
  return ()=>{
   if(next()?.op===op)assert.deepEqual(next().selected,picked);
   else{
    assert.deepEqual(ids(s.players[p].deck.slice(-picked.length)),picked);
    for(const uid of draw)moved('deck','hand',uid);
   }
  };
 }
 // A distribution keeps all selections in the deck until the last choice.
 if(op==='g34_LookPick'&&id&&t.g255Distribute&&t.stages[t.stage]?.n===1){
  assert.ok(t.ids.includes(id)&&at('deck',id));
  const planned=[...(t.g255Plans||[]).map(row=>({...row})),{uid:id,to:t.stages[t.stage].to}];
  return ()=>{
   if(next()?.op===op&&next().source===t.source&&next().stage>t.stage){
    assert.deepEqual(next().g255Plans,planned);
    assert.deepEqual(next().ids,t.ids.filter(x=>x!==id));
    for(const row of planned)assert.ok(at('deck',row.uid));
   }else for(const row of planned)moved('deck',row.to,row.uid);
  };
 }
 if(op==='g34_LookPick'&&id&&t.stages[t.stage]?.to==='mana'&&t.stages[t.stage].n===1){
  assert.ok(t.ids.includes(id)&&at('deck',id));
  return ()=>moved('deck','mana',id);
 }
 if(op==='g34_RaidPick'&&id&&t.ids?.includes(id)){
  const chosen=at('deck',id);
  if(!chosen)return;
  return ()=>{
   assert.ok(events().some(x=>x.type==='reveal'&&x.cardId===chosen.cardId));
   if(next()?.op==='g34_Put')assert.equal(next().target,id);
   else assert.ok(!at('deck',id),'selected Mekraid card left in deck');
  };
 }
 if(op==='g34_Choose'&&Number.isInteger(v)){
  const selected=[...(t.modeSelections||[]),v];
  if(t.g1045Preselect>selected.length)return ()=>assert.deepEqual(next()?.modeSelections,selected);
  const def=t.modes[Math.min(...selected)]?.defs[0];
  if(def?.op==='Target'&&t.modes[v]?.defs[1]?.op==='Draw'&&!s.players[q].battle.some(x=>!x.sealed&&e.card(x).type==='creature')){
   const top=own.deck[0]?.uid;
   if(top)return ()=>moved('deck','hand',top);
  }
  if(def?.op==='Target'||def?.op==='Look')return ()=>{
   assert.equal(next()?.op,def.op==='Look'?'g34_LookPick':'g34_Target');
   assert.equal(next().source,t.source);
  };
  if(def?.op==='Discard'&&def.random&&s.players[q].hand.length>=def.n){
   const hand=ids(s.players[q].hand);
   return ()=>assert.equal(hand.filter(uid=>at('grave',uid,q)).length,def.n);
  }
  if(def?.op==='Mill'&&own.deck.length>def.n){
   const top=ids(own.deck.slice(0,def.n));
   return ()=>{for(const uid of top)moved('deck','grave',uid);};
  }
 }
 if(op==='g19Yobi'&&v===true&&!t.double799&&!t.dragon2576){
  const top=own.deck.find(x=>e.card(x).type==='creature'&&e.card(x).cost<t.max);
  return ()=>{
   assert.ok(events().some(x=>x.type==='reveal'&&x.cardId===t.source));
   if(top&&next()?.op==='g19Held')assert.equal(next().uid,top.uid);
  };
 }
 if(['ninjaDeclare','revDeclare'].includes(op)&&v===true){
  const uid=t.remaining[0],declared=[...t.declared,uid];
  if(!at('hand',uid))return;
  const waiting=(s.pendingEffects||[]).map(x=>x.effectId),handSerial=at('hand',uid).zoneSerial;
  const resolve=op==='ninjaDeclare'?'ninjaResolve':'revResolve';
  // Declaration is allowed even when a restriction prevents entering later.
  const blocked=op==='revDeclare'&&declared.length===1&&t.remaining.length===1&&
   !e.canEnterCreature(s,p,e.card(at('hand',uid)),{origin:'hand',execution:false});
  const serial=s.effectSerial;
  return ()=>{
   if(next()?.op===op){
    assert.deepEqual(next().declared,declared);
    assert.deepEqual(next().remaining,t.remaining.slice(1));
   }else if(next()?.op===resolve)assert.ok(declared.includes(next().uid));
   else if(s.decision?.type==='effectOrder'||next()?.op?.endsWith('Declare')){
    if(blocked&&s.decision.type==='effectOrder'&&s.decision.player===q&&!s.pendingEffects.some(x=>x.task?.op===resolve&&x.task.uid===uid)){
     // The active player's blocked swap resolves before the opponent's queued effects.
     assert.equal(s.effectSerial,serial+1);
     assert.deepEqual(s.pendingEffects.map(x=>x.effectId),waiting);
     assert.ok(at('hand',uid)&&!at('battle',uid));
     assert.equal(at('hand',uid).zoneSerial,handSerial);
     assert.equal(s.attack.attacker,t.attacker);return;
    }
    if(blocked&&next()?.op==='ninjaDeclare'&&!s.pendingEffects.some(x=>x.task?.op===resolve&&x.task.uid===uid)){
     assert.ok(s.effectSerial>serial&&at('hand',uid)&&!at('battle',uid));
     assert.equal(s.attack.attacker,t.attacker);assert.equal(next().p,q);
     return;
    }
    for(const picked of declared)assert.ok(s.pendingEffects.some(x=>x.task?.op===resolve&&x.task.uid===picked));
   }else return false;
  };
 }
 if(op==='ninjaResolve'&&v==='strike'&&at('hand',t.uid)){
  const bounce=s.players[q].battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).g1112UnpaidBounce==='mandatoryEitherTurn');
  const incoming=at('hand',t.uid),before=incoming.incarnation||0,serial=incoming.zoneSerial||0;
  return ()=>{
   // A mandatory bounce may already have resolved ahead of the summon's own effect.
   if(bounce&&at('hand',t.uid)){
    const returned=at('hand',t.uid);
    assert.equal(returned.cardId,t.source);
    assert.equal(returned.incarnation,before+1);
    assert.equal(returned.zoneSerial,serial+1);
    assert.ok(!at('battle',t.uid));
    const history=events().filter(x=>x.cardId===t.source&&x.player===p);
    const summon=history.findIndex(x=>x.type==='gaiaSummon');
    assert.ok(summon>=0&&history.findIndex(x=>x.type==='leave'&&x.text.includes('手札へ'))>summon);
    return;
   }
   moved('hand','battle',t.uid);
  };
 }
 if(op==='revResolve'&&id&&at('battle',id)&&at('hand',t.uid)){
  const attacker=at('battle',id),base=ids(attacker.under||[]),shield=attacker.exLifeShieldUid;
  const hatter=hatterApplies(e.card(at('hand',t.uid)));
  const oldIncarnation=attacker.incarnation,oldSerial=at('hand',t.uid).zoneSerial;
  const stays=(s.extLimits||[]).some(x=>x.kind==='g627Stay'&&!x.destroyOnly&&x.ref.uid===id&&
   x.ref.incarnation===(attacker.incarnation||0)&&x.spellCost===undefined);
  const engels=e.card(attacker).g34Role==='engels'&&s.g34ShieldLeftTurn!==s.turn;
  const hyper=own.shields.length>=7&&own.battle.some(x=>x.hyperActive&&!x.sealed&&!x.faceDown&&x.cardId==='dm24rp2-S02');
  if(stays||engels||hyper||protectedFromLeaving(s,p,attacker,e)||(shield&&at('shields',shield))||(base.length&&e.card(attacker).gNeo)||
     /パワーが０より大きければ、離れるかわりにとどまる/.test(e.card(attacker).text)&&e.power(attacker,true,s)>0){
   // A partial departure cannot pay for a complete swap.
   return ()=>{
    assert.ok(at('hand',t.uid));
    assert.equal(at('hand',t.uid).zoneSerial,oldSerial);
    assert.equal(at('battle',id).incarnation,oldIncarnation);
    assert.deepEqual(ids(at('battle',id).under||[]),base);
    if(shield)assert.ok(at('shields',shield)&&at('battle',id).exLifeShieldUid===shield);
    if(s.attack)assert.equal(s.attack.attacker,id);
   };
  }
  return ()=>{
   if(s.decision?.type==='leaveReplace'&&s.decision.uid===id){
    assert.ok(s.leaving.rows.some(r=>r.uid===id&&r.exchange&&r.to==='hand'));
    assert.ok(s.extTasks.some(r=>r.op==='swapFinish'&&r.old===id&&r.uid===t.uid));
    assert.ok(at('battle',id)&&at('hand',t.uid));
    return;
   }
   if(events().some(x=>x.type==='swapFailed'&&x.cardId===t.source)){
    assert.ok(at('battle',id)&&at('hand',t.uid));
    assert.deepEqual(ids(at('battle',id).under||[]),base);
    if(s.attack)assert.equal(s.attack.attacker,id);
    return;
   }
   if(e.card(t.source).g34Tasks?.some(x=>x.op==='FlyHands1698')&&at('mana',id)?.faceDown){
    assert.ok(events().some(x=>x.type==='leave'&&x.cardId===attacker.cardId&&x.player===p));
    moved('battle','mana',id);
   }else moved('battle','hand',id);
   if(hatter&&at('grave',t.uid)){
    moved('hand','grave',t.uid);
    const out=events().filter(x=>x.type==='leave');
    const returned=out.findIndex(x=>x.cardId===attacker.cardId);
    assert.ok(returned>=0&&out.findIndex(x=>x.cardId===t.source)>returned);
    assert.ok(!s.attack);
    return;
   }
   moved('hand','battle',t.uid);
   if(s.attack)assert.equal(s.attack.attacker,t.uid);
  };
 }
 if(op==='g2_Declare'&&v===true){
  const picked=[...t.declared,t.remaining[0]];
  return ()=>{
   if(next()?.op===op)assert.deepEqual(next().declared,picked);
   else for(const row of picked){
    const tasks=[next(),...s.pendingEffects.map(x=>x.task)];
    assert.ok(tasks.some(x=>x?.op==='g2_Invade'&&x.uid===row.uid&&x.origin===row.origin));
   }
  };
 }
 if(op==='g2_Damd'&&id){
  assert.ok(at('battle',id,q));
  return ()=>{assert.equal(next()?.op,'g2_DamdTo');assert.equal(next().target,id);};
 }
 if(op==='g2_DamdTo'&&['grave','mana','hand'].includes(v)&&at('battle',t.target,q)){
  return departure(s,q,t.target,v);
 }
 if(op==='g2_Invade'&&v===true){
  const base=s.attack.attacker;
  assert.ok(at(t.origin,t.uid));
  const castle=t.origin!=='battle'&&s.players[q].shields.some(x=>[x,...(x.shieldStack||[])].some(y=>y.faceUp&&e.card(y).g26Hustle));
  return ()=>{
   if(next()?.op==='g22Replace'){
    const pending=s.g22Entries.find(x=>x.inst.uid===t.uid);
    assert.equal(next().entryUid,t.uid);assert.equal(pending.p,p);
    assert.equal(pending.baseUid,base);assert.equal(pending.inst.cardId,t.cardId);
    assert.ok(pending.choices.length&&at('battle',base)&&!at('battle',t.uid)&&!at(t.origin,t.uid));
    assert.ok(!events().some(x=>x.type==='invasion'&&x.cardId===t.cardId));
    return;
   }
   if(castle&&events().some(x=>x.type==='entryReplace'&&x.player===p&&x.cardId===t.cardId)){
    assert.ok(at('mana',t.uid)&&!at('battle',t.uid)&&at('battle',base));
    assert.ok(!events().some(x=>x.type==='invasion'&&x.cardId===t.cardId));
    return;
   }
   stacked(t.uid,base);
  };
 }
 if(op==='g34_Fight240'&&id){
  assert.ok(at('battle',id));
  return ()=>{assert.equal(next()?.op,'g34_FightEnemy240');assert.equal(next().fighter.uid,id);};
 }
 if((op==='g34_FightEnemy240'||op==='g50_Battle')&&id){
  const left=at('battle',t.fighter?.uid||t.uid),right=at('battle',id,q);
  if(!left||!right)return;
  const names=[e.card(left).name,e.card(right).name];
  return ()=>assert.ok(events().some(x=>x.type==='battle'&&names.every(name=>x.text.includes(name))),'battle pair');
 }
 if(op==='g50_DimensionBottom'&&id){
  const refs=[...t.refs.map(x=>x.uid),id];
  assert.ok(at(t.origin,id,q));
  const checks=refs.map(uid=>departure(s,q,uid,'deck')||(()=>assert.ok(at('deck',uid,q),'dimension card missing from deck')));
  return ()=>{
   if(next()?.op===op)assert.deepEqual(ids(next().refs),refs);
   else if(s.decision?.type==='leaveReplace'&&s.leaving?.after?.g2593BottomOrder){
    const order=s.leaving.after.g2593BottomOrder;
    assert.equal(order.source,t.source);
    assert.deepEqual(ids(order.refs),refs);
    assert.ok(s.leaving.rows.some(r=>r.uid===s.decision.uid&&refs.includes(r.uid)));
    for(const ref of [...t.refs,{origin:t.origin,uid:id}])assert.ok(at(ref.origin,ref.uid,q));
   }else for(const check of checks)check();
  };
 }
 if(op==='g50_BolbalShields'&&id){
  assert.ok(at('shields',id));
  const picked=[...t.selected,id];
  return ()=>{
   if(next()?.op===op)assert.deepEqual(next().selected,picked);
   else for(const uid of picked)assert.ok(!at('shields',uid));
  };
 }
 if((op==='g50_JoEnd'||op==='g50_JoEvolve'||op==='g34_SelfSacrifice407')&&v===null){
  const host=at('battle',t.uid);
  if(!host)return;
  const layers=ids(host.under||[]),serial=host.zoneSerial;
  const pending=()=>s.pendingEffects.filter(x=>x.task?.op===op&&x.task.uid===t.uid).length;
  const before=pending();
  return ()=>{
   const same=at('battle',t.uid);
   assert.ok(same&&same.zoneSerial===serial,'declined effect moved its source');
   assert.deepEqual(ids(same.under||[]),layers);
   // A second Shinka Power on the same card is a separate pending effect.
   if(next()?.op===op&&next().uid===t.uid)assert.equal(pending(),before-1);
  };
 }
 if(op==='g50_JoEvolve'&&id){
  assert.ok(at('hand',id)&&at('battle',t.uid));
  const top=e.card(at('hand',id));
  if(top.starEvolution&&hatterApplies(top))return ()=>{
   const log=events().filter(x=>x.cardId===top.id);
   const evolution=log.findIndex(x=>x.type==='evolve');
   assert.ok(evolution>=0);
   // Another declared invasion can resolve before the opponent's reaction.
   if(at('battle',id)){
    moved('hand','battle',id);
    stacked(id,t.uid);
    assert.ok(s.pendingEffects.some(({task})=>task?.op==='g49_HatterDestroy'&&task.p===q&&
     task.owner===p&&task.target===id&&task.targetIncarnation===at('battle',id).incarnation));
    return;
   }
   assert.ok(log.findIndex(x=>x.type==='reconstruct')>evolution);
   moved('hand','grave',id);
   assert.ok(at('battle',t.uid));
   assert.equal(s.attack?.attacker,t.uid);
  };
  return ()=>{moved('hand','battle',id);stacked(id,t.uid);};
 }
 if(op==='g50_JoEnd'&&v===true){
  const top=at('battle',t.uid),base=top?.under?.[0]?.uid,draw=own.deck[0]?.uid;
  if(!base||!draw)return;
  return ()=>{
   moved('battle','grave',t.uid);
   assert.equal(at('battle',base)?.tapped,false,'JO did not untap');
   moved('deck','hand',draw);
  };
 }
}
