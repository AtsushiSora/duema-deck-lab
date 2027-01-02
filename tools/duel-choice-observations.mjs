import {availableTop,departure,pendingEntry} from './duel-resolution-observations.mjs';
import assert from 'node:assert/strict';

const ids=rows=>rows.map(x=>x.uid);
const find=(rows,id)=>rows?.find(x=>x.uid===id);

// Capture the identity of the actual choice, even when an opponent chooses
// for the controller. A later step may mutate the task or replace the player.
export function choiceExpectation(s,a,e){
 const d=s.decision,t=d?.task,op=t?.op,p=t?.p??a.player,q=1-p;
 const v=d?.choices?.[a.choice]?.value,id=typeof v==='string'?v:v?.uid;
 const start=s.log.length,events=()=>s.log.slice(start),next=()=>s.decision?.task;
 const at=(zone,uid,player=p)=>find(s.players[player][zone],uid);
 const logged=(type,card)=>events().some(x=>x.type===type&&(!card||x.cardId===card));
 const moved=(from,to,uid,who=p)=>{
  assert.ok(!at(from,uid,who)&&at(to,uid,who),[op||a.kind,uid,from,to].join(' '));
 };
 const top=n=>ids(s.players[p].deck.slice(0,n));
 const draw=n=>{
  const chosen=availableTop(s.players[p],n);
  if(n<=0||!Number.isInteger(n)||chosen.length<n)return;
  return ()=>{
   if(s.decision?.type==='drawReplacement')return false;
   for(const uid of chosen)moved('deck','hand',uid);
  };
 };
 const ctx={s,a,e,d,t,op,p,q,v,id,events,next,at,logged,moved,top,draw};
 if(a.kind!=='extended')return directAction(ctx)??replacement(ctx);
 if(!t)return;
 return declaration(ctx)??drawAndModes(ctx)??zoneSelection(ctx)??battleTarget(ctx)??
  summon(ctx)??lossAndMaterials(ctx)??customEffect(ctx)??payment(ctx)??transferChoice(ctx);
}

function directAction({s,a,e,d,p,q,events,at,logged,moved,top,draw}){
 if(a.kind==='pandora'&&a.cardId==='dmex18-s13'&&at(a.origin,a.uid)){
  const drawn=draw(2);
  if(drawn)return ()=>{
   moved(a.origin,'extra',a.uid);
   if(drawn()===false)return false;
   const follow=s.decision?.task;
   assert.equal(follow?.op,'discard');
   assert.equal(follow.source,a.cardId);assert.equal(follow.p,p);assert.equal(follow.n,1);
  };
 }
 if(a.kind==='draw'&&a.n)return draw(a.n);
 if(a.kind==='draw'&&a.n===0&&d.type==='draw')return ()=>{
  assert.ok(events().some(x=>x.type==='skip'&&x.player===p));
  assert.notEqual(s.decision,d);
 };
 if(a.kind==='search'&&a.uid===null&&d.type==='search'){
  const deck=ids(s.players[p].deck).sort(),rng=s.rng;
  return ()=>{
   assert.notEqual(s.decision,d);
   assert.deepEqual(ids(s.players[p].deck).sort(),deck);
   if(deck.length>1)assert.notEqual(s.rng,rng);
  };
 }
 if(a.kind==='declareGaia'){
  const uid=d.uid;
  assert.equal(a.uid,uid);
  assert.equal(a.cardId,d.source);
  return ()=>{
   assert.ok(logged('gaiaDeclare',a.cardId));
   assert.ok(!s.endStep?.remaining?.includes(uid));
  };
 }
 if(a.kind==='summonDDD'){
  const origin=a.origin||'hand';
  assert.ok(at(origin,a.uid));
  return ()=>{
   assert.ok(logged('dddSummon',a.cardId));
   if(s.decision?.type==='manaPayment')return false;
   assert.ok(!at(origin,a.uid));
   if(a.baseUid&&at('battle',a.uid))assert.ok(find(at('battle',a.uid).under,a.baseUid));
  };
 }
 if(a.kind==='effect'&&a.targets?.length===1){
  const {player,uid}=a.targets[0],target=at('battle',uid,player);
  const stays=target?.g19Protected||target&&/パワーが０より大きければ、離れるかわりにとどまる/.test(e.card(target).text)&&e.power(target,false,s)>0;
  const serial=target?.incarnation||0;
  const to={destroyWeakerLimitNextTurn:'grave',destroy:'grave',bounce:'hand',bounceOptional:'hand'}[d.effect];
  if(!to||!target)return;
  const checkDeparture=departure(s,player,uid,to==='grave'&&e.card(target).caddy?'mana':to);
  return ()=>{
   if(s.decision?.type==='leaveReplace'&&s.decision.uid===uid){
    assert.ok(s.leaving.rows.some(x=>x.uid===uid&&x.to===to));
    return;
   }
   if(stays){
    assert.equal(at('battle',uid,player)?.incarnation,serial);
   }else checkDeparture();
   if(d.effect==='destroyWeakerLimitNextTurn')assert.ok(logged('entryLimit'));
  };
 }
 if(a.kind==='judgeCost'&&Number.isFinite(a.cost)){
  return ()=>{
   const result=events().find(x=>x.type==='judgeResult');
   if(!result)return false;
   assert.ok(result.text.split(/[^0-9]+/).includes(String(a.cost)));
  };
 }
 if(a.kind==='deploy'&&at(a.origin,a.uid)){
  return ()=>{
   if(s.decision?.type==='deployEvolution'){
    assert.equal(s.decision.uid,a.uid);
    assert.equal(s.decision.origin,a.origin);
    assert.equal(at(a.origin,a.uid)?.cardId,a.cardId);
    return;
   }
   if(s.decision?.task?.uid===a.uid&&at(a.origin,a.uid)){
    assert.equal(s.decision.task.origin,a.origin);
    return;
   }
   assert.ok(logged('deploy',a.cardId)||logged('entryReplace',a.cardId));
   if(logged('entryReplace',a.cardId))return false;
   moved(a.origin,'battle',a.uid);
  };
 }
 if(a.kind==='battleWinOrder'){
  const list=d.g1155After?s.battleResolution.late:s.battleResolution.wins;
  const selected=list[a.winIndex];
  assert.equal(selected.uid,a.uid);
  return ()=>assert.ok(!list.includes(selected));
 }
 if(a.kind==='crossGear'&&at('battle',a.uid)&&at('battle',a.target)){
  return ()=>assert.ok(logged('crossGear',a.cardId)&&at('battle',a.target));
 }
 if(a.kind==='manaTop'&&at('mana',a.uid)){
  const cards=[...d.chosen,a.uid];
  return ()=>{
   if(cards.length<d.count){
    assert.equal(s.decision?.type,'manaTop');
    assert.deepEqual(s.decision.chosen,cards);
   }else{
    assert.deepEqual(top(cards.length),cards);
    for(const uid of cards)moved('mana','deck',uid);
   }
  };
 }
 if(a.kind==='fight'&&a.target){
  const source=at('battle',a.uid,d.sourcePlayer??p),target=at('battle',a.target,q);
  if(source&&target){
   const names=[e.card(source).name,e.card(target).name];
   return ()=>{
    assert.ok(logged('fight',source.cardId));
    assert.ok(events().some(x=>x.type==='battle'&&names.every(name=>x.text.includes(name))));
   };
  }
 }
 if(a.kind==='skipDragonTap'&&d.type==='dragonTap'){
  const ready=ids(s.players[q].battle.filter(x=>!x.tapped));
  return ()=>{
   assert.ok(logged('skip',d.source));
   for(const uid of ready)assert.ok(!at('battle',uid,q)?.tapped);
  };
 }
 if(a.kind==='summonGaia'&&at(a.origin,a.uid))return ()=>{
  assert.ok(logged('gaiaSummon',a.cardId));
  if(s.decision?.task?.op==='g22Replace'&&s.decision.task.entryUid===a.uid)
   return assert.ok(!at(a.origin,a.uid)&&s.g22Entries.some(x=>x.inst.uid===a.uid));
  moved(a.origin,'battle',a.uid);
 };
}

function replacement({s,a,d,p,e,at,logged,moved}){
 if(a.kind==='replaceKappa1603'){
  return ()=>{
   assert.equal(s.decision?.type,'kappaMana1603');
   assert.equal(s.decision.uid,d.uid);
   assert.deepEqual(s.decision.chosen,[]);
  };
 }
 if(['chooseKappaMana1603','leaveMana'].includes(a.kind)){
  const exchange=s.leaving.rows.some(r=>r.player===p&&r.uid===d.uid&&r.exchange);
  const host=d.uid,chosen=[...d.chosen,a.uid],kappa=a.kind==='chooseKappaMana1603';
  assert.ok(at('mana',a.uid)&&!d.chosen.includes(a.uid));
  if(kappa)assert.ok(at('mana',a.uid).faceDown);
  return ()=>{
   assert.ok(at('battle',host));
   if(s.decision?.type===d.type&&s.decision.uid===host){
    assert.deepEqual(s.decision.chosen,chosen);
    for(const uid of chosen)assert.ok(at('mana',uid));
    return;
   }
   const plan=s.leaving?.rows.find(r=>r.player===p&&r.uid===host)?.plan;
   if(plan?.kind===(kappa?'kappa1603':'mana')){
    assert.deepEqual(kappa?plan.cards:plan.mana,chosen);
    return;
   }
   if(exchange&&kappa){
    for(const uid of chosen)assert.ok(at('mana',uid)?.faceDown);
    assert.ok(!logged('eternalKappa'));
   }else if(kappa){
    assert.ok(logged('eternalKappa'));
    for(const uid of chosen)assert.equal(at('mana',uid)?.faceDown,false);
   }else for(const uid of chosen)moved('mana','grave',uid);
  };
 }
 if(a.kind==='replaceUltra'&&d.type==='leaveReplace'){
  const exchange=s.leaving.rows.find(r=>r.uid===d.uid)?.exchange,start=s.log.length;
  return ()=>{
   if(a.uid!==d.uid&&!at('battle',d.uid)){
    const log=s.log.slice(start),saved=log.findIndex(x=>x.type==='ultraSaver'&&x.cardId===a.cardId);
    const later=log.findIndex(x=>x.type==='afterBattle');
    const card=at('grave',d.uid);
    assert.ok(saved>=0&&later>saved&&card&&log.slice(later+1).some(x=>x.type==='leave'&&x.cardId===card.cardId));
   }
   if(exchange)assert.ok(at('battle',a.uid));
   else if(s.leaving?.rows.some(r=>r.uid===d.uid&&r.plan?.uid===a.uid))assert.ok(at('battle',a.uid));
   else moved('battle',a.to||'grave',a.uid);
  };
 }
 if(a.kind==='g47Replace'&&a.choice.replacement==='dokkoi'){
  const owner=d.owner??p;
  return ()=>{
   if(s.leaving?.rows.some(x=>x.uid===d.uid&&x.plan?.to===a.choice.to))return;
   assert.ok(logged('g47Replace'));
   if(a.choice.to==='hand'&&logged('discard',a.choice.cardId||at('grave',d.uid,owner)?.cardId)&&at('grave',d.uid,owner))return assert.ok(!at('battle',d.uid,owner));
   moved('battle',a.choice.to,d.uid,owner);
  };
 }
 if(a.kind==='g49Replace'&&a.choice.mode==='queen'){
  const protector=a.choice.target;
  return ()=>{
   assert.ok(at('battle',d.uid));
   if(s.leaving?.rows.some(x=>x.uid===d.uid&&x.plan?.target===protector))return;
   moved('battle','grave',protector);
  };
 }
 if(a.kind==='replaceAter'&&at('battle',a.uid)){
  const exchange=s.leaving?.rows.some(x=>x.uid===d.uid&&x.exchange);
  const zero=at('battle',d.uid)&&e.power(at('battle',d.uid),false,s)<=0;
  return ()=>{
   if(exchange)return assert.ok(at('battle',a.uid)&&at('battle',d.uid)&&!logged('aterGuard'));
   if(s.leaving?.rows.some(row=>row.uid===d.uid&&row.plan?.uid===a.uid))return assert.ok(at('battle',d.uid));
   if(zero&&at('grave',d.uid))assert.ok(logged('leave',at('grave',d.uid).cardId));
   else assert.ok(at('battle',d.uid));
   assert.ok(logged('aterGuard'));
   moved('battle','grave',a.uid);
  };
 }
 if(a.kind==='everShield'&&at('shields',a.shield)){
  const chosen=[...d.chosen,a.shield];
  const exchange=s.leaving?.rows.find(r=>r.uid===d.uid&&r.player===p)?.exchange;
  const incarnation=at('battle',d.uid)?.incarnation;
  return ()=>{
   assert.ok(at('battle',d.uid));
   if(chosen.length<2){
    assert.equal(s.decision?.uid,d.uid);
    assert.deepEqual(s.decision.chosen,chosen);
   }else if(s.leaving?.rows.some(x=>x.uid===d.uid)){
    assert.deepEqual(s.leaving.rows.find(x=>x.uid===d.uid).plan,{kind:'ever',shields:chosen});
   }else if(exchange){
    // QA48140. A failed swap does not pay a replacement cost.
    assert.equal(at('battle',d.uid).incarnation,incarnation);
    for(const uid of chosen)assert.ok(at('shields',uid)&&!at('hand',uid));
   }else for(const uid of chosen)moved('shields','hand',uid);
  };
 }
 if(a.kind==='graveBottomStayPick1202'&&at('grave',a.uid)&&d.g1689Shuffle){
  const selected=[...d.selected,a.uid];
  return ()=>{
   assert.ok(at('battle',d.uid));
   if(selected.length<d.n){
    assert.equal(s.decision?.uid,d.uid);
    assert.deepEqual(s.decision.selected,selected);
    for(const uid of selected)assert.ok(at('grave',uid));
   }else for(const uid of selected)moved('grave','deck',uid);
  };
 }
}

function declaration({s,e,t,op,p,q,v,id,events,next,at,logged,moved}){
 if(['g4_Declare','g3_Declare'].includes(op)){
  const row=t.remaining[0],log=op==='g4_Declare'?'mugenDeclare':'attackDeclare';
  const declared=v?[...t.declared,row]:t.declared.slice();
  const remaining=t.remaining.slice(1);
  return ()=>{
   assert.equal(logged(log,row.source),!!v);
   if(next()?.op===op&&remaining.length){
    assert.deepEqual(next().remaining,remaining);
    assert.deepEqual(next().declared,declared);
   }else{
    const pending=[...(s.pendingEffects??[]),...(s.endStep?.deferred??[]),
     ...(s.endStep?.g2596NonActiveDeferred??[]),...(s.triggers?.entries??[])];
    const queued=[next(),...pending.map(x=>x.task)].some(x=>
     x?.uid===row.uid&&x.op===(op==='g4_Declare'?'g4_Gate':'g3_AttackSpell'));
    if(op==='g4_Declare'||!v)assert.equal(queued,!!v);
    if(row.origin&&op==='g4_Declare')assert.ok(at(row.origin,row.uid,row.p));
   }
  };
 }
 if(op==='g4_Gate'&&id){
  const selected=[...t.selected.map(x=>({...x})),{...v}];
  if(e.card(t.source).mugenKind==='normal'){
   assert.equal(t.n,4);
   for(const origin of ['battle','grave']){
    const count=selected.filter(row=>row.origin===origin).length;
    assert.ok(count<=2);
    if(selected.length===t.n)assert.equal(count,2);
   }
  }
  assert.equal(new Set(ids(selected)).size,selected.length);
  for(const row of selected){
   const material=at(row.origin,row.uid);
   assert.equal(material?.cardId,row.cardId);
   assert.equal(material.zoneSerial||0,row.serial);
  }
  return ()=>{
   if(selected.length<t.n){
    assert.equal(next()?.op,op);
    assert.equal(next().uid,t.uid);
    assert.deepEqual(next().selected,selected);
    for(const row of selected)assert.ok(at(row.origin,row.uid));
   }else{
    if(logged('entryReplace',t.source)&&at('mana',t.uid)){
     moved(t.origin,'mana',t.uid);
     for(const row of selected)moved(row.origin,'mana',row.uid);
     return;
    }
    moved(t.origin,'battle',t.uid);
    const under=at('battle',t.uid).under;
    for(const row of selected)assert.ok(!at(row.origin,row.uid)&&find(under,row.uid));
   }
  };
 }
 if(op==='g4_Blood'&&(v===0||v===1)){
  const grave=ids(s.players[v].grave);
  return ()=>{
   assert.ok(logged('graveShuffle',t.source));
   for(const uid of grave)assert.ok(at('deck',uid,v)||(p===v&&at('hand',uid,v)));
  };
 }
 if(op==='g4_Store'&&v===null){
  const hosts=s.players[p].battle.filter(x=>e.card(x).newWorld).map(x=>x.uid);
  return ()=>{
   for(const uid of hosts)assert.ok(!find(at('battle',uid)?.under,t.uid));
   assert.ok(!logged('newWorldStore',t.source));
   assert.ok(at('grave',t.uid));
  };
 }
 if(op==='g9Number'&&t.g45Mode==='Number')return ()=>assert.ok(s.extLimits.some(x=>x.g45Lucky&&x.kind==='numberCast'&&x.player===q&&x.cost===v&&x.source===t.source));
 if(op==='g9Number'&&!t.g45Mode&&(!t.family||['lock','shuffle','ignore'].includes(t.family)))return ()=>assert.ok(events().some(x=>x.type==='declare'&&x.text.startsWith(String(v)+'を')));
 if(op==='ninjaResolve'&&id&&at('battle',id)&&at('hand',t.uid))return ()=>{
  if(s.leaving?.rows.some(x=>x.uid===id&&x.exchange&&x.to==='hand'))
   return assert.ok(at('battle',id)&&at('hand',t.uid)&&s.extTasks.some(x=>x.op==='swapFinish'&&x.old===id));
  moved('battle','hand',id);
  moved('hand','battle',t.uid);
 };
 if(op==='ninjaResolve'&&v===null&&at('hand',t.uid)){
  const serial=at('hand',t.uid).zoneSerial||0;
  return ()=>{
   assert.ok(at('hand',t.uid)&&!at('battle',t.uid));
   assert.equal(at('hand',t.uid).zoneSerial||0,serial);
   assert.ok(next()?.op!==op||next().uid!==t.uid);
  };
 }
}

function drawAndModes({s,t,op,p,q,v,id,next,at,logged,moved,top,draw}){
 if(op==='g26_Zaze'&&v==='draw')return draw(1);
 if(op==='g26_TopShield'&&v===null){
  const own=s.players[p],deck=ids(own.deck),shields=ids(own.shields);
  return ()=>{
   assert.deepEqual(ids(own.deck),deck);
   assert.deepEqual(ids(own.shields),shields);
  };
 }
 if(op==='optionalDrawOne'&&v===true)return draw(1);
 if(op==='optionalDrawOne'&&v===null&&top(1).length){
  const uid=top(1)[0],turn=s.turn;
  return ()=>{
   if(s.turn!==turn||logged('draw'))return false;
   assert.equal(top(1)[0],uid);
   assert.ok(!at('hand',uid));
  };
 }
 if(op==='optionalLoot'&&v===true&&t.n&&s.players[p].hand.length){
  const chosen=top(t.n);
  return ()=>{
   for(const uid of chosen)moved('deck','hand',uid);
   assert.equal(next()?.op,'discard');
   assert.equal(next().p,p);
  };
 }
 // Multi-choice effects keep their earlier selections until the final pick.
 if(op==='modes'||op==='s6Modes'||op==='g9FireModes'){
  const chosen=[...t.selected,v],mode=Math.min(...chosen);
  if(t.remaining>1)return ()=>{
   assert.equal(next()?.op,op);
   assert.deepEqual(next().selected,chosen);
   assert.equal(next().remaining,t.remaining-1);
  };
  if((t.family==='mirage'||t.family==='serpent')&&mode===0)return draw(2);
  if(t.family==='ater'&&mode===1){
   const deck=top(4);
   return ()=>{for(const uid of deck)moved('deck','grave',uid);};
  }
  if(t.family==='fumi'&&mode===0)return draw(chosen.filter(x=>x===0).length);
  const name={fumi:[null,'s6Bounce'],darkness:['discard','s6DarkRevive','powerMinus'],ater:['powerMinus',null,'revive'],mirage:[null,'execute','shieldCreature'],
   icicle:['attackBlock','discard','execute'],serpent:[null,'destroyPower']}[t.family]?.[mode];
  if(name)return ()=>{
   if(next()?.op!==name)return false;
   assert.equal(next().source,t.source);
  };
 }
 if(['g9Karaku','g18_MusashiDraw','g34_DrawUpTo','s6FumiDraw','g23_DrawUpTo','g49_Draw'].includes(op)&&v===true)return draw(1);
 if(op==='g7ValSelect'){
  const selected=[...t.selected,...id?[id]:[]];
  if(!selected.length)return;
  return ()=>{
   if(next()?.op===op)assert.deepEqual(next().selected,selected);
   else{
    assert.equal(next()?.op,'g7ValMode');
    assert.equal(next().target,selected[0]);
   }
  };
 }
 if(op==='g7ValMode'){
  const who=at('battle',t.target)?p:q;
  return ()=>assert.equal(at('battle',t.target,who)?.tapped,!!v);
 }
 if(op==='g13_Makua'&&v==='mana'){
  const cards=top(2);
  return ()=>{
   for(const uid of cards)moved('deck','mana',uid);
   assert.equal(next()?.op,'g13_ManaHand');
  };
 }
 if(op==='g13_Bella'&&v===true)return ()=>{
  moved('battle','grave',t.uid);
  assert.equal(next()?.op,'g13_BellaMode');
 };
 if(op==='g13_BellaMode'){
  if(v==='ramp'&&top(1).length){
   const uid=top(1)[0];
   return ()=>moved('deck','mana',uid);
  }
  if(v==='discard'&&s.players[q].hand.length){
   const hand=ids(s.players[q].hand);
   return ()=>assert.equal(hand.filter(uid=>at('grave',uid,q)).length,1);
  }
 }
 if(op==='g15_Peace'){
  if(v==='element'&&s.players[q].battle.length)return ()=>{
   if(next()?.op!=='g15_PeaceElement')return false;
   assert.equal(next().source,t.source);
  };
  if(v==='shield'&&top(1).length){
   const uid=top(1)[0];
   return ()=>moved('deck','shields',uid);
  }
 }
 if(op==='g15_Song'&&(v===0||v===1)){
  const grave=ids(s.players[v].grave),cards=top(2);
  if(cards.length===2)return ()=>{
   for(const uid of grave)moved('grave','deck',uid,v);
   for(const uid of cards)moved('deck','hand',uid);
  };
 }
 if(op==='g40_Sonkun'&&v!==3)return ()=>{
  assert.equal(next()?.op,'g40_SonkunTarget');
  assert.equal(next().mode,v);
  assert.equal(next().uid,t.uid);
 };
 if(op==='g13_Jaga'&&v===true&&s.players[p].hand.length>=2)return ()=>{
  assert.equal(next()?.op,'discardSelect');
  assert.equal(next().p,p);
  assert.equal(next().n,2);
  assert.equal(next().source,t.source);
 };
 if(op==='g5Courage'&&v===0&&s.players[p].hand.length)return ()=>{
  assert.equal(next()?.op,'discard');
  assert.equal(next().p,p);
  assert.equal(next().n,1);
 };
 if(op==='g13_Mill'&&v===true&&top(5).length===5){
  const cards=top(5);
  return ()=>{for(const uid of cards)moved('deck','grave',uid);};
 }
}

function zoneSelection({s,e,t,op,p,q,v,id,next,at,logged,moved}){
 if(['g2_ChooseHand','g2_ChooseMana'].includes(op)&&id){
  const hand=op==='g2_ChooseHand',rest=t.uids.filter(uid=>uid!==id);
  assert.ok(t.uids.includes(id)&&at('deck',id));
  return ()=>{
   if(hand&&!t.fireManaCommitted&&rest.length){
    assert.equal(next()?.op,'g2_ChooseMana');
    assert.equal(next().hand,id);
    assert.deepEqual(next().uids,rest);
    assert.ok(at('deck',id));
   }else if(!hand&&t.fire&&!t.fireManaCommitted){
    moved('deck','mana',id);
    if(rest.length){
     assert.equal(next()?.op,'g2_ChooseHand');
     assert.deepEqual(next().uids,rest);
    }
   }else{
    moved('deck','hand',hand?id:t.hand);
    if(!hand)moved('deck','mana',id);
    for(const uid of rest)moved('deck','grave',uid);
   }
  };
 }
 if(op==='g25_KeepShields'&&id){
  const kept=[...t.kept,id],removed=ids(s.players[p].shields).filter(uid=>!kept.includes(uid));
  assert.ok(at('shields',id)&&!t.kept.includes(id));
  return ()=>{
   if(kept.length<3)assert.deepEqual(next()?.kept,kept);
   else{
    for(const uid of kept)assert.ok(at('shields',uid));
    for(const uid of removed)moved('shields','grave',uid);
   }
  };
 }
 if(op==='g27_BigPick'&&id){
  assert.ok(t.ids.includes(id)&&at('deck',id));
  const redirected=v.to==='mana'&&s.players[q].battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).ningyo);
  return ()=>moved('deck',redirected?'grave':v.to,id);
 }
 if(op==='g5Recover'||op==='g4_Untap'||op==='g27_Untap'||op==='g49_BalpiaEnd'||op==='g37DarkMasters'){
  const selected=[...(t.selected||[])],who=op==='g37DarkMasters'?q:p;
  const from=({g5Recover:'grave',g49_BalpiaEnd:'battle',g37DarkMasters:'hand'})[op]||'mana';
  if(id){
   assert.ok(at(from,id,who)&&!selected.includes(id));
   selected.push(id);
  }
  if(!selected.length||v?.removeUid)return;
  const locked=op==='g5Recover'&&!e.canMoveZone(s,p,'grave');
  return ()=>{
   if(id&&next()?.op===op&&next().source===t.source&&next().selected?.length){
    assert.deepEqual(next().selected,selected);
    for(const uid of selected)assert.ok(at(from,uid,who));
    return;
   }
   if(op==='g49_BalpiaEnd'&&s.decision?.type==='leaveReplace'){
    assert.equal(selected.length,5);
    assert.deepEqual(ids(s.leaving.rows),selected);
    return;
   }
   for(const uid of selected){
    if(locked)assert.ok(at('grave',uid)&&!at('hand',uid));
    else if(from==='mana')assert.equal(at('mana',uid)?.tapped,false);
    else moved(from,from==='grave'?'hand':'grave',uid,who);
   }
  };
 }
 if(['g17_Order','g20Bottom','g13_Order','g3_Order','g18_Order'].includes(op)&&id){
  const pool=op==='g13_Order'?t.remaining:t.uids;
  if(!pool?.includes(id))return;
  const rest=pool.filter(uid=>uid!==id);
  assert.ok(at('deck',id));
  return ()=>{
   const batch=rest.length===1?[id,...rest]:[id];
   assert.deepEqual(ids(s.players[p].deck.slice(-batch.length)),batch);
   if(rest.length>1)assert.deepEqual(op==='g13_Order'?next()?.remaining:next()?.uids,rest);
  };
 }
 if(['g17_LakePick','g40_Salvage','g48_HandBases','g16RevealSelect','g49_AlicePick'].includes(op)){
  const from=['g17_LakePick','g16RevealSelect','g49_AlicePick'].includes(op)?'deck':op==='g48_HandBases'?'hand':'grave';
  const selected=[...t.selected];
  if(id){
   assert.ok(!selected.includes(id)&&at(from,id));
   selected.push(id);
  }
  if(!selected.length)return;
  return ()=>{
   if(id&&next()?.op===op&&next().selected.length){
    assert.deepEqual(next().selected,selected);
    for(const uid of selected)assert.ok(at(from,uid));
   }else if(op==='g48_HandBases'){
    const host=at('battle',t.target);
    if(!host&&logged('entryReplace'))return false;
    for(const uid of selected)assert.ok(!at('hand',uid)&&find(host?.under,uid));
   }else for(const uid of selected)moved(from,op==='g49_AlicePick'?'battle':'hand',uid);
  };
 }
 if(op==='g22UntapMana'&&(id||t.selected.length)){
  const selected=[...t.selected,...id?[id]:[]];
  return ()=>{
   if(id&&next()?.op===op&&next().selected.length)assert.deepEqual(next().selected,selected);
   else for(const uid of selected)assert.equal(at('mana',uid)?.tapped,false);
  };
 }
 if(op==='recycleSelect'&&id){
  const chosen=[...t.chosen,id];
  assert.ok(at('grave',id,t.owner));
  return ()=>assert.deepEqual(next()?.chosen,chosen);
 }
 if(op==='recyclePlayer'&&(v===0||v===1))return ()=>{
  assert.equal(next()?.op,'recycleSelect');
  assert.equal(next().owner,v);
  assert.deepEqual(next().chosen,[]);
 };
 if(op==='recycleSelect'&&v===null&&t.chosen.length)return ()=>{
  assert.equal(next()?.op,'recycleOrder');
  assert.equal(next().owner,t.owner);
  assert.deepEqual(next().chosen,t.chosen);
  assert.equal(next().count,t.chosen.length);
 };
 if(op==='recycleOrder'&&id){
  assert.ok(at('grave',id)&&t.chosen.includes(id));
  return ()=>{
   moved('grave','deck',id);
   assert.equal(s.players[p].deck.at(-1).uid,id);
  };
 }
 if(op==='g17_YukiReturn'){
  const chosen=[...t.selected];
  if(id){
   assert.ok(at('mana',id)&&!chosen.includes(id));
   chosen.push(id);
   return ()=>assert.deepEqual(next()?.selected,chosen);
  }
  if(v===null&&chosen.length)return ()=>{for(const uid of chosen)moved('mana','hand',uid);};
 }
}

function battleTarget({s,a,e,t,op,p,q,v,id,events,next,at,logged,moved}){
 if(op==='g15_PeaceElement'&&id&&(s.g26Extreme?.[q]||at('battle',id,q)?.g19Protected)){
  const target=at('battle',id,q);
  if(target&&e.isCreature(s,target)){
   const serial=target.incarnation;
   return ()=>{
    const current=at('battle',id,q);
    assert.ok(current&&current.incarnation===serial);
    assert.ok(!at('shields',id,q));
   };
  }
 }
 if(op==='attackBlock'&&at('battle',id,q)){
  const serial=at('battle',id,q).incarnation||0,turn=s.turn;
  return ()=>{
   if(s.turn!==turn)return false;
   for(const kind of ['attack','block'])assert.ok(s.extLimits.some(x=>x.kind===kind&&x.player===q&&x.uid===id&&x.incarnation===serial));
  };
 }
 if(['g37Bounce','g9Bounce','g48_MercuryBounce'].includes(op)){
  const selected=[...t.selected,...id?[id]:[]];
  if(!selected.length)return;
  const owners=selected.map(uid=>at('battle',uid,p)?p:q);
  const shields=selected.map((uid,i)=>at('battle',uid,owners[i])?.exLifeShieldUid);
  return ()=>{
   if(id&&next()?.op===op&&next().selected?.length)assert.deepEqual(next().selected,selected);
   else for(const [i,uid] of selected.entries()){
    if(s.decision?.type==='leaveReplace'&&s.leaving?.rows.some(r=>r.uid===uid))return false;
    if(shields[i]&&at('battle',uid,owners[i])){
     assert.ok(logged('exLifeReplace',at('battle',uid,owners[i]).cardId));
     moved('shields','grave',shields[i],owners[i]);
    }else moved('battle','hand',uid,owners[i]);
   }
  };
 }
 if(['s6Bounce','destroyCost','destroyPower','destroyUntapped','g34_Target'].includes(op)&&id&&at('battle',id,v.p??q)){
  const who=v.p??q,target=at('battle',id,who);
  if(op==='g34_Target'){
   if(t.g946BattleWinUntap&&t.g962EveryWin){
    const n=s.extLimits?.length||0,turn=s.turn,serial=target.incarnation||0;
    return ()=>assert.ok(s.extLimits?.slice(n).some(x=>x.kind==='g946BattleWinUntap'&&x.turn===turn&&
     x.controller===p&&x.source===t.source&&x.g962EveryWin&&x.ref.uid===id&&x.ref.incarnation===serial));
   }
   if(t.g337PowerAttacker&&t.power){
    const n=target.powerModifiers?.length||0,active=s.active,serial=target.incarnation;
    return ()=>{
     const current=at('battle',id,who);
     assert.ok(current&&current.incarnation===serial);
     assert.ok(current.powerModifiers?.slice(n).some(x=>x.amount===t.power&&x.who===active&&
      x.attackOnly&&x.expires==='end'&&(!t.spell||x.spellSource===t.source)));
    };
   }
   if(t.g301Grant&&t.grant?.speedAttacker){
    const turn=s.turn,incarnation=target.incarnation,count=target.g34Grants?.length||0;
    return ()=>{
     const current=at('battle',id,who);
     assert.ok(current&&current.incarnation===incarnation);
     assert.ok(current.g34Grants?.slice(count).some(g=>g.turn===turn&&g.speedAttacker&&(!t.spell||g.spellSource===t.source)));
    };
   }
   if(t.g190Freeze)return ()=>{
    for(const kind of ['attack','block'])assert.ok(s.extLimits.some(x=>x.g190Freeze&&x.kind===kind&&x.player===who&&(x.ref||x).uid===id));
   };
   if(t.to==='shields'||t.to==='abyss'){
    if(e.card(target).g32Complex&&(target.under?.length||0)<8){
     const serial=target.incarnation;
     return ()=>assert.ok(at('battle',id,who)&&at('battle',id,who).incarnation===serial);
    }
    return departure(s,who,id,t.to);
   }
   return;
  }
  if(/パワーが０より大きければ、離れるかわりにとどまる/.test(e.card(target).text)&&e.power(target,false,s)>0){
   const serial=target.incarnation;
   return ()=>assert.equal(at('battle',id,who)?.incarnation,serial);
  }
  if(op==='s6Bounce'&&s.g26Extreme?.[who]&&p!==who&&e.isCreature(s,target)){
   const serial=target.incarnation;
   return ()=>assert.equal(at('battle',id,who)?.incarnation,serial);
  }
  const to=op==='s6Bounce'?'hand':'grave';
  if(op==='destroyPower'&&target.exLifeShieldUid)return departure(s,who,id,to);
  return ()=>{
   if(s.decision?.type==='leaveReplace'&&s.decision.uid===id){
    assert.ok(s.leaving.rows.some(r=>r.uid===id&&r.to===to));
    return;
   }
   if(!at(to,id,who)&&events().some(x=>x.type.endsWith('Replace')&&x.cardId===target.cardId))return false;
   moved('battle',to,id,who);
  };
 }
 if(op==='g9Hime'&&id){
  assert.ok(!at('battle',id).tapped);
  return ()=>assert.ok(at('battle',id)?.tapped&&logged('play',t.source));
 }
 if(op==='g17_RevealHand'&&id){
  const card=at('hand',id)?.cardId;
  if(card)return ()=>assert.ok(logged('reveal')&&at('hand',id));
 }
 if(op==='g26_Zaze'&&v==='tap'){
  const noTargets=s.players[q].battle.every(x=>x.sealed||x.justDiverActive||e.card(x).untargetable);
  if(noTargets)return ()=>assert.notEqual(next()?.op,'g26_Tap');
  return ()=>assert.equal(next()?.op,'g26_Tap');
 }
 if(op==='g26_Tap'&&at('battle',id,q))return ()=>assert.ok(at('battle',id,q)?.tapped);
 if(op==='g5DestroyElement'&&v?.zone==='battle')return departure(s,q,id,'grave');
 if(op==='g24_EnemySacrifice'&&id)return departure(s,a.player,id,'grave');
 if(op==='g35_Fight'&&id&&at('battle',id,q)){
  const name=e.card(at('battle',id,q)).name;
  return ()=>assert.ok(events().some(x=>x.type==='battle'&&x.text.includes(name)));
 }
 if(op==='tensaiCost'){
  const creatures=s.players[q].battle.filter(x=>e.isCreature(s,x));
  const matching=creatures.filter(x=>e.playFaces(e.card(x)).some(c=>String(c.cost)===String(v)));
  const expected=matching.flatMap(x=>['attack','block'].map(kind=>[x.uid,x.incarnation||0,kind])).sort();
  const count=s.extLimits?.length||0,turn=s.turn;
  if(!creatures.length)return;
  return ()=>{
   if(s.turn!==turn)return false;
   const applied=(s.extLimits||[]).slice(count).filter(x=>x.player===q&&x.controller===p&&x.cost===v);
   assert.deepEqual(applied.map(x=>[x.uid,x.incarnation,x.kind]).sort(),expected);
  };
 }
 if(op==='g24_Minus'&&id&&at('battle',id,q)){
  const before=e.power(at('battle',id,q),false,s);
  return ()=>{
   if(before>t.amount)assert.equal(e.power(at('battle',id,q),false,s),before-t.amount);
   else if(s.decision?.type==='leaveReplace'&&s.decision.uid===id){
    assert.ok(s.leaving.rows.some(x=>x.uid===id&&x.to==='grave'));
   }else moved('battle','grave',id,q);
  };
 }
 if(op==='g18_Bui'&&id&&at('shields',id))return ()=>{
  if(s.decision?.type==='trigger')return false;
  moved('shields','hand',id);
  assert.ok(logged('break'));
  if(next()?.op==='destroyPower'&&next().source===t.source)assert.equal(next().max,6000);
 };
 if(op==='g37EnemyDestroy'&&id&&at('battle',id,t.owner))return ()=>moved('battle','grave',id,t.owner);
 if(op==='g38_Party'&&id&&at('battle',id,t.owner)){
  const selected=[...t.selected,{uid:id,incarnation:at('battle',id,t.owner).incarnation||0}];
  return ()=>{
   assert.ok(['g38_Party','g38_PartySend'].includes(next()?.op));
   assert.deepEqual(next().selected,selected);
  };
 }
 if(op==='g38_PartySend'&&id){
  const to=['shields','mana','hand'][t.stage];
  assert.ok(find(t.selected,id)&&!t.used.includes(id));
  return departure(s,t.owner,id,to);
 }
 if(op==='g20Takeback'||op==='shieldCreature'){
  if(!id)return;
  const owner=s.players.findIndex(x=>find(x.battle,id));
  if(owner===-1)return;
  if(op==='shieldCreature')return departure(s,owner,id,'shields');
  if(owner!==p&&s.g26Extreme?.[owner]){
   const serial=at('battle',id,owner).incarnation;
   return ()=>assert.equal(at('battle',id,owner)?.incarnation,serial);
  }
  const untap=s.g1160FirstMultiManaTurn?.[owner]!==s.turn&&e.manaCivilizations(e.card(at('battle',id,owner))).length>1&&
   s.players[owner].battle.some(x=>x.uid!==id&&!x.sealed&&!x.faceDown&&e.card(x).g1182FirstMultiManaUntap);
  return ()=>{
   moved('battle','mana',id,owner);
   assert.equal(!!at('mana',id,owner).tapped,!untap);
  };
 }
 if(op==='s6OniBounce'&&v===true&&at('battle',t.uid,t.owner)?.incarnation===t.incarnation){
  const target=at('battle',t.uid,t.owner);
  if(s.g26Extreme?.[t.owner]&&t.owner!==p&&e.isCreature(s,target))return ()=>{
   assert.equal(at('battle',t.uid,t.owner)?.incarnation,t.incarnation);
   assert.ok(!events().some(x=>x.type==='leave'&&x.cardId===target.cardId));
  };
  const protectedByJista=s.players[t.owner].battle.some(x=>e.card(x).g42Jista&&e.isCreature(s,x)&&!e.abilitiesIgnored(s,x));
  if(protectedByJista&&e.isCreature(s,target)&&e.power(target,target.uid===s.attack?.attacker,s)>=12000){
   const under=ids(target.under??[]);
   return ()=>{
    const kept=at('battle',t.uid,t.owner);
    assert.equal(kept?.incarnation,t.incarnation);
    assert.deepEqual(ids(kept.under??[]),under);
    assert.ok(!at('hand',t.uid,t.owner));
   };
  }
  return departure(s,t.owner,t.uid,'hand');
 }
 if(op==='g24_Timp'&&v===true&&at('battle',t.uid,t.creatureOrigin??p)){
  return ()=>moved('battle','grave',t.uid,t.creatureOrigin??p);
 }
}

function summon({s,a,e,t,op,p,v,id,events,next,at,logged,moved,top}){
 if(['execute','g34_Execute','g3_AttackSpell','g21Mega','g9Kaku','g13_MekPick','g49_RaidPick','g48_RaidPick','g27_RaidPick'].includes(op)&&v){
  const raid=op.endsWith('RaidPick')||op==='g13_MekPick';
  const uid=raid?id:v.uid||t.uid,origin=raid?'deck':v.origin||t.origin||'hand';
  const card=at(origin,uid)?.cardId;
  if(!card)return;
  return ()=>{
   if(op==='g13_MekPick'&&next()?.op==='g13_Use')return assert.ok(next().uid===uid&&logged('mekraidReveal'));
   if(op==='g13_MekPick'&&next()?.op===op&&next().selected?.length){
    assert.deepEqual(next().selected,[...t.selected,v]);
    assert.ok(at('deck',uid));
    return;
   }
   if(events().some(x=>x.type==='entryReplace'&&x.player===p&&x.cardId===card)){
    const replacement=events().find(x=>x.type==='entryReplace'&&x.player===p&&x.cardId===card);
    const to=/墓地へ$/.test(replacement.text)?'grave':/マナへ$/.test(replacement.text)?'mana':null;
    if(to){
     assert.ok(!at('battle',uid));assert.equal(at(to,uid)?.cardId,card);
     if(to!==origin)assert.ok(!at(origin,uid));
     return;
    }
   }
   if(t.deploy&&pendingEntry(s,p,uid,card,origin))return;
   if(t.deploy&&at('battle',uid))return moved(origin,'battle',uid);
   if(next()?.uid===uid&&['putCreature','g34_Put','g22Replace'].includes(next().op))return false;
   if(op==='g48_RaidPick'&&['g48_HandBases','g34_Put'].includes(next()?.op)){
    assert.equal(next().target,uid);
    assert.ok(at('deck',uid));
    return;
   }
   if(op==='g27_RaidPick'&&logged('evolve',t.source)){
    assert.ok(find(at('battle',t.uid)?.under,uid)&&!at('deck',uid));
    return;
   }
   if(raid&&logged('evolve',card))return;
   assert.ok(logged('gaiaSummon',card)||logged('play',card)||logged('trigger',card),'missing execution '+card);
   if(!raid&&origin!=='grave')assert.ok(!at(origin,uid));
  };
 }
 if(op==='g50_HeroPick'&&id&&t.ids.includes(id)&&at('deck',id)){
  const chosen=[...t.selected,id];
  return ()=>{
   if(!['g50_HeroPick','g50_HeroNext'].includes(next()?.op))return false;
   assert.equal(next().source,t.source);
   assert.deepEqual(next().selected,chosen);
   for(const x of chosen)assert.ok(at('deck',x));
  };
 }
 if(op==='g50_HeroNext'&&id&&t.selected.includes(id)&&at('deck',id)){
  const cardId=at('deck',id).cardId;
  return ()=>{
   if(next()?.op==='g50_Deploy'){
    assert.equal(next().target,id);assert.equal(next().origin,'deck');
    assert.equal(at('deck',id)?.cardId,cardId);
   }else{
    moved('deck','battle',id);
    assert.equal(at('battle',id).cardId,cardId);
    if(next()?.op===op)assert.deepEqual(next().selected,t.selected.filter(x=>x!==id));
   }
  };
 }
 if(op==='g26_End'&&v===true){
  const ramp=s.players[p].deck.slice(0,2).map(x=>x.uid),turn=s.turn;
  return ()=>{
   if(next()?.op==='g26_Select')return assert.equal(next().source,t.source);
   assert.ok(s.turn>turn&&ramp.length===2&&ramp.every(uid=>at('mana',uid)));
  };
 }
 if(op==='g26_Select'&&id){
  const chosen=[...t.selected,{...v}];
  assert.ok(at(v.origin,id));
  return ()=>{
   if(next()?.op===op&&next().selected?.length)assert.deepEqual(next().selected,chosen);
   else if(next()?.op==='g26_Order')assert.deepEqual(next().selected,chosen);
   else if(chosen.length===1&&next()?.op==='putCreature'){
    const job=next();
    assert.equal(job.uid,id);assert.equal(job.origin,v.origin);assert.equal(job.p,p);
    assert.equal(job.cardId,v.cardId);assert.equal(job.source,t.source);
    assert.equal(at(v.origin,id)?.cardId,v.cardId);
   }
   else for(const row of chosen){
    if(!at('battle',row.uid)&&events().some(x=>x.type==='entryReplace'&&x.player===p&&x.cardId===row.cardId)){
     assert.equal(at('mana',row.uid)?.cardId,row.cardId);
     if(row.origin!=='mana')assert.ok(!at(row.origin,row.uid));
    }else moved(row.origin,'battle',row.uid);
   }
  };
 }
 if(op==='g15_StarEvo'&&id){
  return ()=>{
   if(logged('entryReplace',a.cardId))moved('hand','mana',id);
   else if(next()?.op==='g15_Deploy'){
    assert.equal(next().uid,id);
    assert.ok(at('hand',id));
   }
   else moved('hand','battle',id);
  };
 }
 if(op==='g7VolShield'&&v===true){
  const uid=top(1)[0];
  if(uid)return ()=>moved('deck','shields',uid);
 }
 if(op==='g25_PegPick'&&(id||v===null)){
  const chosen=[...t.selected];
  if(id){
   assert.ok(!chosen.includes(id)&&at('mana',id));
   chosen.push(id);
  }
  if(!chosen.length)return;
  return ()=>{
   assert.equal(next()?.op,id?op:'g25_PegUse');
   assert.deepEqual(next().selected,chosen);
   for(const uid of chosen)assert.ok(at('mana',uid));
  };
 }
 if(op==='g25_PegUse'&&id){
  assert.ok(t.selected.includes(id)&&at('mana',id));
  const rest=t.selected.filter(uid=>uid!==id);
  const chosen=at('mana',id),wasTapped=chosen.tapped;
  return ()=>{
   if(next()?.op==='g25_PegEnter'){
    assert.equal(next().target,id);
    assert.deepEqual(next().selected,t.selected);
    assert.ok(at('mana',id));
    return;
   }
   if(next()?.op==='g25_PegBase')return false;
   if(logged('entryReplace',chosen.cardId)&&at('mana',id)){
    assert.equal(at('mana',id).tapped,wasTapped);
    assert.ok(!at('battle',id));
   }else moved('mana','battle',id);
   if(next()?.op==='g15_SmaxKeep'){
    const choices=s.decision.choices.map(x=>x.value);
    assert.ok(choices.includes(id)&&choices.length>=2);
    assert.ok(choices.every(key=>at('battle',key)));
    for(const key of rest)assert.ok(at('mana',key));
    return;
   }
   if(rest.length)assert.deepEqual(next()?.selected,rest);
  };
 }
 if(op==='g25_Heart'&&id){
  assert.ok(t.uids.includes(id)&&at('deck',id));
  return ()=>moved('deck','hand',id);
 }
 if(op==='g15_AQ'&&id&&at('hand',id)){
  const card=at('hand',id).cardId,face=e.playFaces(e.card(at('hand',id)))[v.face];
  return ()=>{
   assert.ok(logged('gaiaSummon',card));
   if(face.type==='spell'){
    assert.ok(!at('hand',id));
    assert.ok(s.extSpells?.some(x=>x.inst.uid===id)||at('grave',id));
   }else moved('hand','battle',id);
  };
 }
 if(op==='g5Dolsuzaku'&&v?.uid){
  const chosen=[...t.selected,v];
  assert.ok(at(v.origin,id));
  return ()=>{
   if(next()?.op===op){
    assert.deepEqual(next().selected,chosen);
    for(const row of chosen)assert.ok(at(row.origin,row.uid));
   }else{
    if(next()?.op==='g5Summon')return false;
    for(const row of chosen)moved(row.origin,'battle',row.uid);
    assert.ok(logged('extraTurn'));
   }
  };
 }
 if(op==='g2_Sign'&&id&&at('hand',id)){
  const entered=s.players[p].enteredThisTurn||0,cardId=at('hand',id).cardId;
  return ()=>{
   // Entry followed by immediate removal is distinct from a prevented entry.
   if(events().some(x=>x.type==='leave'&&x.player===p&&x.cardId===cardId)&&at('mana',id)){
    assert.ok(s.players[p].enteredThisTurn>entered);
    moved('hand','mana',id);
    return;
   }
   moved('hand','battle',id);
   assert.ok(at('battle',id).g2Blocker?.some(x=>x.who===p));
  };
 }
 if(op==='g28_Gyai'&&v===true&&top(2).length===2){
  const cards=top(2);
  return ()=>{
   for(const uid of cards){
    moved('deck','mana',uid);
    assert.ok(at('mana',uid).tapped);
   }
  };
 }
 if(op==='g37Never'&&at('hand',id)){
  const before=at('hand',id).incarnation||0;
  return ()=>{
   const returned=at('hand',id);
   if(!returned)return false;
   assert.ok(returned.incarnation>before&&logged('leave',returned.cardId));
  };
 }
}

function lossAndMaterials({s,a,t,op,p,q,v,id,next,at,logged,moved,events}){
 if(op==='g12Loss'&&id){
  if(v.kind==='johnnyHand')return ()=>moved('hand','grave',id);
  const follow={ura:'g24_UraReplace',oni:'g25_Oni',seedLoss2634:'g34_Custom',manaLoss2735:'g34_Custom',crystalLoss2632:'g34_Custom',graveLoss2435:'g34_Custom'}[v.kind];
  if(follow)return ()=>{
   assert.equal(next()?.op,follow);
   assert.equal(next().uid,id);
   assert.equal(next().p,p);
   if(follow==='g34_Custom')assert.equal(next().name,v.kind);
   else assert.equal(next().mode,'loss');
   assert.ok(at('battle',id));
  };
  if(v.kind==='baba'||v.kind==='johnny')return ()=>{
   assert.ok(logged('lossReplace',a.cardId));
   assert.ok(at(v.kind==='baba'?'deck':'grave',id));
  };
 }
 if(op==='g34_Custom'&&t.name==='crystalLoss2632'&&id){
  const chosen=[...t.selected,id];
  if(!chosen.every(x=>at('mana',x)?.faceDown))return;
  const hidden=ids(s.players[p].mana.filter(x=>x.faceDown));
  return ()=>{
   assert.equal(new Set(chosen).size,chosen.length);
   if(chosen.length<3){
    assert.equal(next()?.name,t.name);
    assert.deepEqual(next().selected,chosen);
    assert.ok(chosen.every(x=>at('mana',x)?.faceDown));
   }else{
    assert.equal(chosen.length,3);
    assert.ok(events().some(x=>x.type==='lossReplace'&&x.player===p));
    for(const key of hidden)assert.ok(at('mana',key)&&!!at('mana',key).faceDown===!chosen.includes(key));
   }
  };
 }
 if(op==='g34_Custom'&&t.name==='manaLoss2735'&&id){
  const chosen=[...t.selected,id];
  return ()=>{
   if(next()?.name===t.name)assert.deepEqual(next().selected,chosen);
   else for(const uid of chosen)moved('mana','grave',uid);
  };
 }
 if(op==='g34_Custom'&&t.name==='seedLoss2634'&&id)return ()=>moved('hand','battle',id);
 if(op==='g34_Custom'&&t.name==='graveLoss2435'&&id){
  const chosen=[...t.selected,id];
  return ()=>{
   if(next()?.name===t.name&&next().selected.length)assert.deepEqual(next().selected,chosen);
   else for(const uid of chosen)moved('grave','deck',uid);
  };
 }
 if(op==='g25_Oni'&&t.mode==='loss'&&id){
  const chosen=[...t.selected,id];
  assert.equal(new Set(chosen).size,chosen.length);
  return ()=>{
   if(chosen.length<3){
    assert.equal(next()?.op,op);
    assert.equal(next().uid,t.uid);
    assert.deepEqual(next().selected,chosen);
   }else{
    for(const uid of chosen)moved('battle','grave',uid);
    assert.notEqual(s.winner,q);
   }
  };
 }
 if(op==='g24_Ura'&&id){
  const chosen=[...t.selected,id];
  assert.ok(at('grave',id)&&!t.selected.includes(id));
  return ()=>{
   if(chosen.length<5){
    assert.equal(next()?.op,op);
    assert.deepEqual(next().selected,chosen);
   }else{
    for(const uid of chosen)assert.ok(!at('grave',uid)&&find(at('battle',t.uid)?.under,uid));
   }
  };
 }
 if(op==='g48_Mercury'&&id&&find(at('battle',t.uid)?.under,id))return ()=>{
  assert.ok(!find(at('battle',t.uid)?.under,id)&&at('grave',id));
  assert.equal(next()?.op,'g34_Draw');
  assert.equal(next().n,2);
 };
}

function customEffect({s,a,e,t,op,p,q,v,id,events,next,at,logged,moved,top}){
 if(op==='g35_Custom'&&id){
  if(t.name==='untapOther'&&at('battle',id)){
   const locked=!!(at('battle',id).tapped&&!e.canUntap(at('battle',id)));
   return ()=>assert.equal(at('battle',id)?.tapped,locked);
  }
  if(t.name==='chooseShield'&&t.to==='grave')return ()=>moved('shields','grave',id,t.owner??p);
  if(t.name==='slotPick'&&at('deck',id))return ()=>{
   if(next()?.op==='g34_Put'){
    assert.equal(next().origin,'deck');
    assert.equal(next().target,id);
    assert.ok(at('deck',id));
   }else moved('deck','battle',id);
  };
 }
 if(op==='g34_Custom'&&t.name==='opponentExtreme'&&at('battle',id,a.player))return departure(s,a.player,id,t.to);
 if(op==='g34_Select'&&v?.uid&&v.origin){
  const rows=[...t.rows,v];
  const manaMoves=new Map(rows.filter(r=>r.origin==='battle'&&t.to==='mana'&&!t.deploy)
   .map(r=>[r.uid,departure(s,r.p,r.uid,'mana')]));
  const toHand=rows.filter(r=>{
   const target=r.origin==='battle'&&at('battle',r.uid,r.p);
   return target&&e.card(target).death==='hand';
  });
  assert.ok(at(v.origin,id,v.p));
  return ()=>{
   if(next()?.op===op&&next().source===t.source&&next().selected?.length){
    assert.deepEqual(next().selected,ids(rows));
    assert.deepEqual(next().rows,rows);
    return;
   }
   if(t.g193Tap){
    for(const row of rows)assert.ok(at('battle',row.uid,row.p)?.tapped);
   }else if(t.deploy||['grave','hand','mana'].includes(t.to)){
    for(const row of rows){
     if(s.leaving?.rows.some(x=>x.uid===row.uid&&x.to===t.to))continue;
     if(t.deploy&&next()?.op==='g34_Put'&&next().target===row.uid){
      assert.equal(next().origin,row.origin);
      assert.ok(at(row.origin,row.uid,row.p));
      continue;
     }
     if(manaMoves.has(row.uid)){manaMoves.get(row.uid)();continue;}
     const to=t.to==='grave'&&toHand.includes(row)?'hand':t.to;
     moved(row.origin,t.deploy?'battle':to,row.uid,row.p);
    }
   }else return false;
  };
 }
 if(op==='g34_FightPair586'&&v?.uid)return ()=>{
  assert.equal(next()?.op,'g34_FightPairSecond586');
  assert.deepEqual(next().first,v);
 };
 if(op==='g34_FightPairSecond586'&&v?.uid){
  const names=[t.first,v].map(x=>e.card(at('battle',x.uid,x.player)).name);
  return ()=>assert.ok(events().some(x=>x.type==='battle'&&names.every(name=>x.text.includes(name))));
 }
 if(op==='g34_CrystalManaDown1175'&&v===true){
  const cards=ids(s.players[p].mana.filter(x=>!x.faceDown));
  return ()=>assert.ok(logged('manaFaceDown')&&cards.some(uid=>at('mana',uid)?.faceDown));
 }
 if(op==='g34_DoubleRaidPick'&&v?.uid&&t.selected.length===0)return ()=>{
  assert.equal(next()?.op,op);
  assert.equal(next().selected[0].uid,id);
 };
 if(op==='g34_Break497'&&id&&t.selected.length===0)return ()=>{
  if(next()?.op===op)assert.deepEqual(next().selected,[id]);
  else assert.ok(logged('break')&&!at('shields',id,q));
 };
 if(op==='g34_Offer'&&v===true){
  const first=t.defs?.[0];
  if(first?.name==='graveAllMana'){
   const cards=ids(s.players[p].grave);
   if(cards.length)return ()=>{for(const uid of cards)moved('grave','mana',uid);};
  }
  if(first?.op==='Mill'&&first.n){
   const cards=top(first.n);
   if(cards.length)return ()=>{for(const uid of cards)moved('deck','grave',uid);};
  }
 }
 if(op==='g35_Custom'&&t.name==='alternative'&&v?.uid){
  const chosen=[...t.selected,id];
  assert.ok(at(v.origin,id));
  return ()=>{
   if(next()?.name!=='alternative')return false;
   assert.deepEqual(next().selected,chosen);
   assert.ok(at(v.origin,id));
  };
 }
 if(op==='g35_Custom'&&t.name==='rebirth'&&id&&at('battle',id))return ()=>moved('battle','grave',id);
 if(op==='g35_Custom'&&t.name==='infinityPick'&&id&&at('deck',id)){
  const card=at('deck',id).cardId;
  return ()=>assert.ok(logged('gaiaSummon',card)&&!at('deck',id));
 }
 if(op==='g34_Custom'&&t.name==='declareName'&&at('battle',t.uid)){
  return ()=>assert.equal(at('battle',t.uid)?.g34ChosenName,v);
 }
 if(op==='g35_Custom'&&t.name==='roadLock'){
  const count=s.g35SpellLocks?.length||0,turn=s.turn;
  return ()=>assert.deepEqual(s.g35SpellLocks?.[count],{p:q,turn,color:v});
 }
}

function payment({s,t,op,p,v,id,next,at,logged,moved,top}){
 if(op==='g34_ShieldSummonCost2654'){
  if(v?.group)return ()=>{
   assert.equal(next()?.op,op);
   assert.deepEqual(next().selected,[...t.selected,v]);
   for(const card of v.cards)assert.ok(at('shields',card.uid)||s.players[p].shields.some(x=>find(x.shieldStack,card.uid)));
  };
  if(v==='finish')return ()=>{
   assert.ok(logged('play',t.source));
   assert.ok(at('battle',t.args[0]));
  };
 }
 if(op==='g34_SabakiPay1348'&&v===true){
  assert.equal(at('hand',t.payment)?.zoneSerial||0,t.paymentSerial);
  return ()=>{
   moved('hand','grave',t.payment);
   assert.ok(logged('triggerDeclare',t.source));
  };
 }
 if(op==='g34_PayOnce464'&&id&&t.args){
  const target=t.args[0];
  return ()=>{
   if(next()?.op!=='g34_GammaPick2739')return false;
   assert.equal(next().provider,id);
   assert.equal(next().args[0],target);
  };
 }
 if(op==='g34_ManaRaid2687'&&id){
  assert.ok(at('mana',id));
  assert.equal(at('mana',id).zoneSerial||0,v.serial);
  const looked=top(3);
  return ()=>{
   moved('mana','grave',id);
   if(next()?.op==='g34_RaidPick')assert.deepEqual(next().ids,looked);
   else assert.ok(logged('look'));
  };
 }
 if(op==='g34_GammaPick2739'&&v?.group&&t.provider&&t.args){
  const target=t.args[0],selected=[...t.selected,t.provider];
  assert.ok(at('shields',v.group));
  return ()=>{
   if(next()?.op!=='g34_PayOnce464')return false;
   assert.equal(next().args[0],target);
   assert.deepEqual(next().selected,selected);
  };
 }
 if(op==='g34_PayOnce464'&&v===null&&t.args?.[5]==='hand'&&t.c?.type==='creature'){
  const uid=t.args[0];
  assert.ok(at('hand',uid));
  return ()=>{
   if(s.decision?.type==='manaPayment')return false;
   moved('hand','battle',uid);
   assert.ok(logged('play',t.source));
  };
 }
}

function transferChoice({s,e,t,op,p,q,v,id,next,at,logged,moved,events}){
 if(op==='g28_ElementMana'&&id){
  const who=[p,q].find(i=>at('battle',id,i));
  if(who!==undefined)return departure(s,who,id,'mana');
 }
 if(op==='g28_HandDeck'&&at('hand',id)&&['top','bottom'].includes(v.to)){
  const deck=ids(s.players[p].deck);
  if(v.to==='top')deck.unshift(id);else deck.push(id);
  return ()=>{
   // A repeated draw mode resolves before the next choice is shown.
   if(next()?.op===op&&next().uid===t.uid&&events().some(x=>x.type==='draw'&&x.player===p)){
    for(const key of deck.splice(0,2))assert.ok(at('hand',key));
   }
   assert.deepEqual(ids(s.players[p].deck),deck);
   if(deck.includes(id))assert.ok(!at('hand',id));
  };
 }
 if(op==='g16NachtReturn'&&v==null&&at('mana',t.uid)){
  const serial=at('mana',t.uid).zoneSerial;
  return ()=>{
   assert.equal(at('mana',t.uid)?.zoneSerial,serial);
   assert.ok(!at('hand',t.uid)&&s.decision?.task!==t);
  };
 }
 if(op==='g91_DiscardPick'&&id&&at('hand',id)){
  const card=at('hand',id).cardId;
  return ()=>{
   if(next()?.op===op&&next().selected?.includes(id)){
    assert.deepEqual(next().selected,[...t.selected,id]);
    assert.ok(at('hand',id));return;
   }
   moved('hand','grave',id);
   assert.ok(logged('discard',card));
  };
 }
 if(op==='g5OrderBottom'&&t.uids.includes(id)&&at('deck',id)){
  const remaining=t.uids.filter(x=>x!==id),order=ids(s.players[p].deck).filter(x=>x!==id);
  order.push(id);
  if(remaining.length===1)order.push(...order.splice(order.indexOf(remaining[0]),1));
  return ()=>{
   if(remaining.length>1){
    assert.equal(next()?.op,op);
    assert.deepEqual(next().uids,remaining);
   }
   assert.deepEqual(ids(s.players[p].deck),order);
  };
 }
 if(op==='g3_Debt'&&t.source==='dm26rp4-008'&&v===true){
  // Only score ordinary one-mana payments. Check the actual tapped
  // copies, including distinct sources for Light and Darkness.
  const pool=e.paymentPool(s,p).filter(x=>!x.tapped);
  if(pool.some(x=>x.paymentBird||x.faceDown||e.manaValueAt(s,p,x)!==1))return;
  const rows=pool.map(x=>({uid:x.uid,colors:e.manaColors(e.card(x),s,p)}));
  const valid=xs=>xs.length>=4&&xs.some(x=>x.colors.includes('光')&&xs.some(y=>y.uid!==x.uid&&y.colors.includes('闇')));
  return ()=>{
   const paid=rows.filter(x=>at('mana',x.uid)?.tapped);
   if(valid(rows)){
    assert.ok(logged('payment',t.source));
    assert.ok(paid.length===4&&valid(paid));
   }else{
    assert.equal(paid.length,0);assert.equal(s.winner,q);
    assert.ok(events().some(x=>x.type==='finish'&&x.text.includes('逆転撃')));
   }
  };
 }
 if(op==='g160S_Lost'&&(v===0||v===1)){
  const key=t.uid+'@'+t.incarnation,chosen=[...(s.g160SLost?.[key]||[]),v];
  return ()=>{
   assert.deepEqual(s.g160SLost?.[key],chosen);
   const task=next();
   assert.equal(task?.source,t.source);
   if(v===0){
    assert.equal(task.op,'g160S_LostShield');assert.equal(task.owner,q);
    assert.equal(task.n,1);assert.equal(task.to,'grave');
   }else{
    assert.equal(task.op,'discardSelect');assert.equal(task.p,q);
    assert.equal(task.n,2);assert.equal(task.causedBy,p);
   }
  };
 }
 if(op==='g160S_LostShield'&&t.n===1&&t.to==='grave'&&at('shields',id,t.owner))
  return ()=>moved('shields','grave',id,t.owner);
 const transfer=transfers.get(op);
 if(transfer&&id){
  const [from,to,opponent]=transfer,who=opponent?q:p,origin=v?.origin||(op==='g49_Deploy'?t.origin:from);
  if(!origin)return;
  const original=at(origin,id,who);
  if(!original)return;
  if(op==='g13_ManaHand'&&!e.canMoveZone(s,who,'mana')){
   const serial=original.zoneSerial||0;
   return ()=>assert.ok(at('mana',id,who)&&(at('mana',id,who).zoneSerial||0)===serial&&!at('hand',id,who));
  }
  if(op==='g49_Deploy'&&origin==='grave'){
   const incarnation=original.incarnation||0;
   return ()=>{
    if(at('grave',id,who)&&logged('leave',original.cardId)){
     assert.ok(!at('battle',id,who));
     assert.ok(at('grave',id,who).incarnation>incarnation);
     return;
    }
    moved(origin,to,id,who);
   };
  }
  if(op==='g26_Ever'&&/パワーが０より大きければ、離れるかわりにとどまる/.test(e.card(original).text)&&e.power(original,false,s)>0){
   const incarnation=original.incarnation;
   return ()=>{
    assert.equal(at('battle',id,who)?.incarnation,incarnation);
    assert.equal(next()?.op,'g26_TopShield');
    assert.equal(next().target,id);
   };
  }
  if(op==='g27_Shield'&&who!==p&&s.g26Extreme?.[who]&&e.isCreature(s,original)){
   const ref=[original.cardId,original.incarnation,original.zoneSerial];
   return ()=>{
    const stayed=at('battle',id,who);
    assert.deepEqual([stayed?.cardId,stayed?.incarnation,stayed?.zoneSerial],ref);
    assert.ok(!at('shields',id,who));
   };
  }
  if(origin==='battle'&&original.g26Stay!==undefined){
   const serial=original.incarnation;
   return ()=>assert.equal(at('battle',id,who)?.incarnation,serial);
  }
  if(op==='g37OwnDestroy'&&t.selected.length===0&&s.players[p].battle.length>1)return ()=>{
   assert.equal(next()?.op,op);
   assert.deepEqual(next().selected,[id]);
   assert.ok(at('battle',id));
  };
  if(op==='g17_Heavy'){
   const watchers=s.players[q].battle.filter(x=>!x.faceDown&&!x.sealed).map(x=>e.card(x));
   const dest=watchers.some(x=>x.g1112UnpaidBounce)?'hand':watchers.some(x=>x.g601OffHandMana)?'mana':null;
   const serial=original.incarnation||0;
   if(dest)return ()=>{
    if(at('battle',id)&&s.pendingEffects?.some(x=>x.player===q&&x.task?.defs?.some(def=>
     def.op==='ExactMove'&&def.to===dest&&def.owner===p&&find(def.g403Refs,id)))){
     moved('mana','battle',id);
     return;
    }
    assert.ok(logged('leave',original.cardId));
    assert.ok(at(dest,id)?.incarnation>serial);
   };
  }
  return ()=>{
   if(origin==='battle'&&s.decision?.type==='leaveReplace'&&s.decision.uid===id){
    assert.ok(s.leaving.rows.some(x=>x.uid===id&&x.to===to&&x.player===who));
    return;
   }
   if(op==='s6DarkRevive'&&events().some(x=>x.type==='entryReplace'&&x.player===who&&x.cardId===original.cardId&&/墓地へ$/.test(x.text))){
    assert.equal(at('grave',id,who)?.cardId,original.cardId);
    assert.ok(!at('battle',id,who));
    return;
   }
   if(op==='g25_Milled'&&next()?.op==='g25_Put'){
    assert.equal(next().target,id);
    assert.equal(next().origin,origin);
    assert.ok(at(origin,id,who));
    return;
   }
   if(to==='battle'&&next()?.op==='putCreature'&&next().uid===id){
    assert.equal(next().origin,origin);
    assert.ok(at(origin,id,who));
   }else moved(origin,to,id,who);
  };
 }
}

const transfers=new Map([
 ['g13_FootRecover',['grave','hand']],['g13_JagaRevive',['grave','battle']],
 ['g48_Max',['battle','hand']],['s6DarkRevive',['grave','battle']],['g25_Milled',['grave','battle']],
 ['g49_InterviewDiscard',['hand','grave']],['g40_SonkunTarget',['battle','grave',true]],
 ['g15_LightSeed',['hand','battle']],['g28_GyaiRecover',['mana','hand']],
 ['g3_Minus',['battle','grave',true]],
 ['g17_Heavy',['mana','battle']],['g40_Sword',['deck','mana']],
 ['g17_LakeBounce',['battle','hand',true]],['g17_Space',['deck','hand']],
 ['g37OwnDestroy',['battle','grave']],['g49_Queen',['battle','grave']],
 ['g49_Natheha',['shields','grave']],['g18_Generate',['hand','battle']],
 ['g11_Search',['deck','battle']],['g15_PeaceElement',['battle','shields',true]],
 ['g26_Ever',['battle','shields',true]],['g27_Shield',['battle','shields',true]],
 ['g33_FacePick',['deck','shields']],['g33_GravePick',['deck','grave']],
 ['g34_DiscardFor248',['hand','grave']],['g49_MagicianDiscard',['hand','grave']],
 ['g30_GraveHand',['grave','hand']],['g34_ShieldGrave',['shields','grave']],
 ['g159S_ElbolomHand',['hand','shields']],['g13_ManaHand',['mana','hand']],
 ['g13_Lord',['hand','battle']],['g40_Fiona',['mana','battle']],
 ['g16ManaReturn',['mana','hand']],['g49_Deploy',['hand','battle']],
]);
