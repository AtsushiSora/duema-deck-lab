import assert from 'node:assert/strict';
import {availableTop,departure,pendingEntry} from './duel-resolution-observations.mjs';

const ids=rows=>rows.map(x=>x.uid);


// Effects with intermediate prompts must preserve the chosen physical cards.
// Capture the old values now, then read the live state (payment can replace it).
export function stagedExpectation(s,a,e){
 const d=s.decision,t=d?.task??{},op=t.op,v=d?.choices?.[a.choice]?.value;
 const p=t.p??a.player,q=1-p,start=s.log.length;
 const at=(z,id,who=p)=>s.players[who][z].find(x=>x.uid===id);
 const next=()=>s.decision?.task;
 const events=(type,cardId)=>s.log.slice(start).filter(x=>x.type===type&&x.cardId===cardId);
 const follow=(name,who=p)=>{
  assert.equal(next()?.op,name);
  assert.equal(next().p,who);
  assert.equal(next().source,t.source);
  return next();
 };
 const transfer=(from,to,id,who=p)=>{
  assert.ok(at(from,id,who));
  return ()=>{
   assert.ok(!at(from,id,who),op+' retained '+id);
   assert.ok(at(to,id,who),op+' lost '+id+' on the way to '+to);
  };
 };
 if(op==='g28_RadioPick'&&v&&t.selected.length===1)return radio(s,t,v);
 if(op==='g28_PizzaPick'&&v)return deployment(s,t,v,'hand',true);
 if(op==='g28_ManaDeploy'&&v)return deployment(s,t,v,'mana',false);
 if(op==='g28_Deploy'&&t.uid)return deployment(s,t,t.uid,t.origin,!!t.pizza,v);
 if(op==='g35_Custom'&&t.name==='alternative'&&t.role==='tree'&&v===null&&t.rows?.length){
  const moves=t.rows.map(r=>transfer(r.origin,'grave',r.uid));
  assert.deepEqual(ids(t.rows),t.selected);
  const summon=transfer('hand','battle',t.uid);
  return ()=>{
   for(const move of moves)move();
   summon();
   assert.ok(events('play',t.source).length);
  };
 }
 if(op==='g34_Target'&&t.g1543FirstEnd&&v?.uid){
  const ref=at('battle',v.uid,v.p),incarnation=ref.incarnation||0;
  const matches=()=>s.extLimits?.filter(x=>x.kind==='g543Shinka'&&x.p===p&&x.uid===v.uid&&
    x.source===t.source&&x.incarnation===incarnation&&x.when==='firstAttackEnd'&&x.expires==='end').length||0;
  const before=matches();
  return ()=>assert.equal(matches(),before+1);
 }
 if(op==='g34_Choose'&&t.source==='dm25rp4-011'&&v===0&&!s.players[q].battle.length){
  const top=ids(s.players[p].deck),mana=ids(s.players[p].mana);
  return ()=>{
   assert.deepEqual(ids(s.players[p].deck),top);
   assert.deepEqual(ids(s.players[p].mana),mana);
   assert.ok(!s.log.slice(start).some(x=>x.type==='leave'||x.type==='look'));
   assert.notEqual(s.decision,d);
  };
 }
 if(op==='g34_Choose'&&t.source==='dmd32-008'&&v===0&&!s.players[q].battle.length&&s.players[q].deck.length){
  return transfer('deck','hand',s.players[q].deck[0].uid,q);
 }
 if(op==='g20Takeback'&&v){
  const who=at('battle',v)?p:q,x=at('battle',v,who);
  if(x?.g19Protected)return ()=>assert.equal(at('battle',v,who)?.incarnation,x.incarnation);
  if(x?.under?.length)return departure(s,who,v,'mana');
 }
 if(op==='g20Gio'&&typeof v==='string'&&at('hand',v)){
  const picks=[...t.selected,v];
  return ()=>{
   if(next()?.op!==op)return false;
   assert.deepEqual(follow(op).selected,picks);
   for(const id of picks)assert.ok(at('hand',id));
  };
 }
 if(op==='ninjaZoneDeclare2094'&&v===true){
  const declared=r=>r.task?.op==='ninjaZoneResolve2094'&&r.uid===t.uid&&r.source===t.source;
  const before=(s.pendingEffects||[]).filter(declared).length;
  return ()=>{
   if(next()?.op==='ninjaZoneResolve2094'){
    assert.equal(follow('ninjaZoneResolve2094').uid,t.uid);
   }else assert.equal((s.pendingEffects||[]).filter(declared).length,before+1);
  };
 }
 if(op==='g39_Katsu'&&v===1&&s.players[p].deck.length>1){
  const draw=transfer('deck','hand',availableTop(s.players[p],1)[0]);
  return ()=>{
   draw();
   if(t.remaining>1)assert.equal(follow(op).remaining,t.remaining-1);
  };
 }
 if(op==='g17_Scarlet'&&v===null&&at('battle',t.uid)){
  const mana=ids(s.players[p].mana),incarnation=at('battle',t.uid).incarnation;
  return ()=>{
   assert.equal(at('battle',t.uid)?.incarnation,incarnation);
   assert.deepEqual(ids(s.players[p].mana),mana);
   assert.notEqual(s.decision,d);
  };
 }
 if(op==='g23_Purin'&&v===null&&at('battle',t.uid)){
  const incarnation=at('battle',t.uid).incarnation;
  return ()=>{
   assert.equal(at('battle',t.uid)?.incarnation,incarnation);
   assert.ok(!at('extra',t.uid));
   assert.notEqual(next()?.op,'g23_Alien');
  };
 }
 if(op==='g160S_Lost'&&v===2&&s.players[p].shields.length)return ()=>{
  const n=follow('g160S_LostShield');
  assert.equal(n.owner,p);assert.equal(n.n,2);assert.equal(n.to,'hand');
 };
 if((op==='g21Fortress'||op==='g160S_LostShield')&&v){
  const [who,to,n]=op==='g21Fortress'?[q,'grave',3]:[t.owner,t.to,t.n];
  const picks=[...t.selected,v],size=Math.min(n,s.players[who].shields.length);
  assert.equal(new Set(picks).size,picks.length);
  const moves=picks.map(id=>transfer('shields',to,id,who));
  return ()=>{
   if(picks.length<size){
    assert.deepEqual(follow(op).selected,picks);
    for(const id of picks)assert.ok(at('shields',id,who));
   }else for(const move of moves)move();
  };
 }
 if(op==='g31_Bases'&&t.source==='dm26ex5-S010'){
  if(v&&at('battle',v)){
   const picks=[...t.selected,v];
   return ()=>{
    assert.deepEqual(follow(op).selected,picks);
    for(const id of picks)assert.ok(at('battle',id));
   };
  }
  if(v===null&&t.selected.length&&t.selected.every(id=>at('battle',id))){
   const picks=t.selected.slice();
   return ()=>{
    const evolved=at('battle',t.uid);
    assert.equal(evolved?.cardId,t.source);
    for(const id of picks)assert.ok(!at('battle',id)&&evolved.under.some(x=>x.uid===id));
   };
  }
 }
 if(op==='g50_HadoukPick'&&v&&at('battle',v,q)){
  const selected=[...t.selected,v],total=t.total+e.effectiveCard(at('battle',v,q),s).cost;
  return ()=>{
   const n=follow(op);
   assert.deepEqual(n.selected,selected);
   assert.equal(n.total,total);
   assert.ok(total<=8);
  };
 }
 if(op==='g34_Order'&&t.rest==='bottom'&&t.ids?.length===2&&t.ids.includes(v)){
  const finish=s.extSpells?.at(-1)?.inst;
  if(finish?.finishTo==='deck'&&finish.cardId===t.source){
   const order=[...t.ordered,v,...t.ids.filter(x=>x!==v),finish.uid];
   return ()=>assert.deepEqual(ids(s.players[p].deck.slice(-order.length)),order);
  }
 }
 if(op==='g35_Custom'&&t.name==='freedom'&&v===0){
  const layers=x=>[x,...(x.under||[]).flatMap(layers)];
  const offered=s.players.flatMap(x=>x.battle.flatMap(layers)).filter(x=>e.card(x).cost<=3);
  const eligible=ids(offered);
  if(eligible.length)return ()=>{
   assert.equal(follow(op).name,'freedomBottom');
   assert.ok(s.decision.choices.every(r=>eligible.includes(r.value.uid)));
  };
  if(s.players.every(x=>!x.battle.length))return ()=>{
   assert.ok(!s.log.slice(start).some(x=>x.type==='leave'));
   assert.notEqual(next()?.name,'freedomBottom');
  };
 }
 if(a.kind==='evolve'&&a.baseUid&&at('mana',a.baseUid)&&e.card(a.cardId).manaEvolution){
  const count=s.metrics[p].played[a.cardId]||0;
  return ()=>{
   assert.ok(!at('mana',a.baseUid)&&!at('hand',a.uid));
   assert.ok(at('battle',a.uid)?.under?.some(x=>x.uid===a.baseUid));
   assert.equal(s.metrics[p].played[a.cardId],count+1);
   assert.ok(events('play',a.cardId).length);
  };
 }
 if(op==='g20Gio'&&v===false)return ()=>{
  const n=follow('g20GioBase');
  assert.equal(n.uid,t.uid);
  assert.deepEqual(n.selected,t.selected);
 };
 if(op==='g34_Draw'&&t.source==='dmex17-111'&&v>0&&s.players[p].battle.some(x=>x.cardId==='dmbd17-009')){
  const hand=ids(s.players[p].hand),deck=ids(s.players[p].deck);
  return ()=>{
   if(s.decision?.type!=='drawReplacement')return false;
   assert.equal(s.decision.stage,'replace');
   assert.deepEqual(s.decision.action,a);
   assert.deepEqual(ids(s.players[p].hand),hand);
   assert.deepEqual(ids(s.players[p].deck),deck);
  };
 }
 // Confirming a partial selection is not the same as declining an effect.
 if(op==='g1_WatchBounce'&&v===null&&t.selected?.length){
  const checks=t.selected.map(x=>departure(s,q,x,'hand'));
  if(checks.every(Boolean))return ()=>{for(const check of checks)check();};
 }
 if(v===null&&['g17_Mekraid','g27_RaidPick','g48_RaidPick','g49_RaidPick'].includes(op)){
  const remaining=t.uids??t.ids;
  const order=op==='g17_Mekraid'?'g17_Order':op==='g27_RaidPick'?'g27_Order':'g34_Order';
  if(remaining?.length>1)return ()=>{
   const n=follow(order);
   assert.deepEqual(n.uids??n.ids,remaining);
   for(const id of remaining)assert.ok(at('deck',id));
  };
 }
 if(v===null&&op==='g27_Shield'){
  const shields=ids(s.players[q].shields),battle=ids(s.players[q].battle);
  return ()=>{
   assert.deepEqual(ids(s.players[q].shields),shields);
   assert.deepEqual(ids(s.players[q].battle),battle);
   assert.notEqual(s.decision,d);
  };
 }
 if(v===null&&['g34_ManaDown426','g47_HandMana','g81_Saiphos'].includes(op)){
  const mana=()=>s.players[p].mana.map(x=>[x.uid,!!x.faceDown]),before=mana();
  return ()=>{
   assert.deepEqual(mana(),before);
   assert.notEqual(s.decision,d);
  };
 }
 if(v===null&&['g16Smash','g159S_ElbolomEnd','g2_Zard'].includes(op)){
  const spells=s.players[p].spellsThisTurn,turn=s.turn;
  return ()=>{
   assert.notEqual(s.decision,d);
   assert.ok(!s.log.slice(start).some(x=>x.player===p&&['play','gaiaSummon'].includes(x.type)));
   if(turn===s.turn)assert.equal(s.players[p].spellsThisTurn,spells);
  };
 }
 if(v===null&&op==='g37Testa'){
  const hand=ids(s.players[p].hand);
  return ()=>{
   assert.notEqual(s.decision,d);
   assert.ok(hand.every(id=>at('hand',id)));
   assert.ok(!s.log.slice(start).some(x=>x.type==='discard'&&x.player===p));
  };
 }
 if(a.kind==='pandora'&&a.origin==='extra'){
  assert.equal(at('extra',a.uid)?.cardId,a.cardId);
  const tapped=()=>s.players[p].mana.filter(x=>x.tapped).length,old=tapped();
  return ()=>{
   assert.equal(tapped()-old,a.cost);
   assert.equal(at('extra',a.uid)?.cardId,a.cardId);
   assert.ok(events('pandora',a.cardId).some(x=>x.player===p));
  };
 }
 if(a.kind==='replaceDraw'&&a.replace&&d.stage==='replace'&&a.label==='2枚引いて1枚捨てる'){
  const {action,drawIndex}=d;
  return ()=>{
   const n=s.decision;
   if(n?.type!=='drawReplacement')return false;
   assert.equal(n.stage,'discard');
   assert.deepEqual(n.action,action);
   assert.equal(n.drawIndex,drawIndex);
   assert.equal(n.drawChoices[drawIndex].replace,true);
   assert.ok(n.cards.length);
  };
 }
 if(a.kind==='discardDraw'&&d?.stage==='discard'&&d.cards.some(x=>x.uid===a.uid)){
  const {action,drawIndex}=d;
  return ()=>{
   if(s.decision?.type!=='drawReplacement')return false;
   assert.deepEqual(s.decision.action,action);
   assert.equal(s.decision.drawIndex,drawIndex+1);
   assert.equal(s.decision.drawChoices[drawIndex].discard,a.uid);
  };
 }
 if(op==='g14_DashDeclare'&&v===true&&t.remaining.length>1){
  const [first,...remaining]=t.remaining,declared=[...t.declared,first];
  return ()=>{
   const n=follow(op);
   assert.deepEqual(n.remaining,remaining);
   assert.deepEqual(n.declared,declared);
  };
 }
 if(op==='g91_DiscardPick'&&t.stage===0&&v&&s.players[q].hand.length){
  const selected=[...t.selected,{p,uid:v}];
  assert.ok(at('hand',v));
  return ()=>{
   const n=follow(op,q);
   assert.equal(n.stage,1);
   assert.deepEqual(n.selected,selected);
   assert.ok(at('hand',v));
  };
 }
 if(op==='g13_Murder'&&v&&at('hand',v,q))return ()=>{
  const n=follow('discardChosen',q);
  assert.equal(n.causedBy,p);
  assert.equal(n.uid,v);
  assert.ok(at('hand',v,q));
 };
 if(op==='hyperCost'&&t.n>1&&v){
  const picks=[...t.selected,v];
  assert.equal(new Set(picks).size,picks.length);
  for(const id of picks)assert.ok(id!==t.uid&&at('battle',id)&&!at('battle',id).tapped);
  return ()=>{
   if(picks.length<t.n){
    assert.deepEqual(follow(op).selected,picks);
    for(const id of picks)assert.equal(!!at('battle',id).tapped,false);
   }else{
    for(const id of picks)assert.ok(at('battle',id)?.tapped);
    assert.ok(at('battle',t.uid)?.hyperActive);
   }
  };
 }
 if(op==='g50_ApolloMana'&&v){
  const picks=[...t.selected,v],required=Math.min(2,s.players[q].mana.length);
  assert.equal(new Set(picks).size,picks.length);
  const moves=picks.map(x=>transfer('mana','grave',x,q));
  return ()=>{
   if(picks.length===required){for(const move of moves)move();}
   else{
    assert.deepEqual(follow(op).selected,picks);
    for(const id of picks)assert.ok(at('mana',id,q));
   }
  };
 }
 if(op==='g40_ShieldPick'){
  const picks=v?[...t.selected,v]:[...t.selected];
  if(!picks.length)return;
  const moves=picks.map(x=>transfer('shields','hand',x));
  return ()=>{
   if(v&&next()?.op===op){
    assert.deepEqual(follow(op).selected,picks);
    for(const id of picks)assert.ok(at('shields',id));
   }else for(const move of moves)move();
  };
 }
 if(op==='s6HandOrder'||op==='s6ShieldOrder'){
  const zone=op==='s6HandOrder'?'hand':'shields',x=at(zone,v);
  const batch=[v,...ids(x.shieldStack??[])],rest=t.uids.filter(id=>id!==v);
  assert.ok(t.uids.includes(v));
  return ()=>{
   assert.ok(!at(zone,v));
   assert.deepEqual(ids(s.players[p].deck.slice(-batch.length)),batch);
   if(rest.length)assert.deepEqual(follow(op).uids,rest);
  };
 }
 if(op==='g75_BurnShield'&&v)return transfer('shields','grave',v);
 if(op==='g12DiehardShield'&&v)return transfer('shields','grave',v,q);
 if(op==='g11_Shibire'&&v)return transfer('hand','mana',v);
 if(['g40_Sword','g37Never','g11_Shibire'].includes(op)&&v===null){
  const zone=op==='g40_Sword'?'deck':'hand',before=ids(s.players[p][zone]).sort();
  return ()=>{
   assert.deepEqual(ids(s.players[p][zone]).sort(),before);
   assert.notEqual(s.decision,d);
  };
 }
 if(op==='g393P_NagaEntry'&&v===true){
  const cards=availableTop(s.players[p],3);
  if(cards.length!==3)return;
  const moves=cards.map(x=>transfer('deck','grave',x));
  return ()=>{
   for(const move of moves)move();
   if(next()?.op==='g34_Select'){
    const n=follow('g34_Select');
    assert.equal(n.origin,'grave');
    assert.equal(n.to,'hand');
   }
  };
 }
 if(op==='g34_Select'&&t.g183Return&&t.origin==='hand'&&['deck','deckTop'].includes(t.to)&&v?.uid&&t.selected.length+1===t.n){
  const picks=[...t.selected,v.uid],moves=picks.map(x=>transfer('hand','deck',x));
  return ()=>{
   for(const move of moves)move();
   const deck=s.players[p].deck;
   assert.deepEqual(ids(t.to==='deckTop'?deck.slice(0,picks.length):deck.slice(-picks.length)),picks);
  };
 }
 if(op==='g34_Put'&&t.source==='dm25rp2-DM1'&&t.payment&&v===null&&t.target===t.uid){
  const move=transfer(t.origin,'battle',t.uid),top=availableTop(s.players[p],3);
  return ()=>{
   move();
   assert.ok(events('play',t.source).some(x=>x.player===p));
   if(next()?.op==='g27_RaidPick')assert.deepEqual(follow('g27_RaidPick').ids,top);
  };
 }
 if(op==='g34_Choose'&&t.source==='dmrp22-007'&&v===0&&s.players[q].hand.length){
  return ()=>{
   const n=follow('discard',q);
   assert.equal(n.causedBy,p);
   assert.equal(n.n,1);
  };
 }
 if(op==='g37GalaxyMax'&&v==='shield'&&s.players[p].hand.length)return ()=>{follow('g37ShieldHand');};
 if(op==='g37Darts'&&v&&at('shields',v,t.owner)){
  const shield=at('shields',v,t.owner),c=e.card(shield);
  const noSpell=!shield.shieldStack?.length&&c.type==='creature'&&!e.playFaces(c).some(face=>face.type==='spell');
  return ()=>{
   assert.ok(events('look',t.source).length);
   if(noSpell){
    assert.notEqual(next()?.op,'g37DartsUse');
    assert.equal(at('shields',v,t.owner)?.cardId,c.id);
   }else assert.equal(follow('g37DartsUse',t.owner).target,v);
  };
 }
 if(op==='g37DartsUse'&&v?.uid&&t.remaining.includes(v.uid)){
  const x=at('shields',v.uid);
  if(x)return ()=>assert.ok(events('play',x.cardId).some(r=>r.player===p));
 }
 if(op==='g17_Mekraid'&&v?.uid&&t.uids.includes(v.uid)&&e.card(at('deck',v.uid)).evolution){
  return ()=>{
   const n=follow('g17_MekUse');
   assert.equal(n.uid,v.uid);
   assert.equal(n.face,v.face);
  };
 }
 if(op==='g24_Meteor'&&v&&t.source==='dm22ex1-007'){
  assert.ok(at('battle',t.uid)?.under?.some(x=>x.uid===v));
  return ()=>{
   assert.ok(at('grave',v)&&!at('battle',t.uid)?.under?.some(x=>x.uid===v));
   if(next()?.op==='g24_DoomRevive')follow('g24_DoomRevive');
  };
 }
 if(op==='g34_FightPair586'&&v?.uid&&t.who==='both'&&d.choices.length===1&&!t.optional&&!t.opponentPicks){
  const x=at('battle',v.uid,v.player);
  assert.equal(x.incarnation||0,v.incarnation);
  return ()=>{
   assert.ok(!['g34_FightPair586','g34_FightPairSecond586'].includes(next()?.op));
   assert.ok(!s.log.slice(start).some(r=>r.type==='battle'));
   assert.equal(at('battle',v.uid,v.player)?.incarnation,v.incarnation);
  };
 }
 if(op==='g34_FightBuff241'&&v?.uid&&!s.players[q].battle.length){
  const count=at('battle',v.uid)?.powerModifiers?.length??0;
  return ()=>{
   const buff=at('battle',v.uid)?.powerModifiers?.[count];
   assert.equal(buff?.amount,t.power);
   assert.equal(buff.expires,'end');
   assert.notEqual(next()?.op,'g34_FightEnemy240');
  };
 }
 if(op==='g35_Custom'&&t.name==='freedomBottom'&&v?.uid&&at('battle',v.uid,v.p)){
  if(at('battle',v.uid,v.p).under?.length)return departure(s,v.p,v.uid,'deck');
  const move=transfer('battle','deck',v.uid,v.p);
  return ()=>{
   move();
   assert.equal(s.players[v.p].deck.at(-1)?.uid,v.uid);
  };
 }
}

// Match the deployment request to its physical recipient. A pending base or
// replacement must remain addressable after serialization.
function deployment(s,t,id,origin,pizza,base){
 const p=t.p,own=()=>s.players[p],find=z=>own()[z].find(x=>x.uid===id);
 const x=find(origin),start=s.log.length;
 assert.ok(x);
 const card=x.cardId;
 return ()=>{
  const choices=[s.decision?.task,...(s.extTasks||[])].filter(Boolean);
  const row=choices.find(r=>r.op==='g28_Deploy'&&r.uid===id);
  if(row){
   assert.equal(row.source,t.source);
   assert.equal(row.origin,origin);
   assert.equal(find(origin)?.cardId,card);
   return;
  }
  if(s.decision?.task?.op==='g22Replace'&&s.g22Entries?.some(r=>r.inst.uid===id))assert.equal(s.decision.task.entryUid,id);
  if(pendingEntry(s,p,id,card,origin)){
   const held=s.g22Entries.find(r=>r.inst.uid===id);
   assert.equal(held.options.g28Arrival?.uid,id);
   assert.equal(held.options.g28Arrival?.pizza,pizza);
   assert.ok(!held.inst.gospelSpeed);
   return;
  }
  const events=s.log.slice(start).filter(r=>r.cardId===card);
  const entered=find('battle');
  if(entered){
   assert.ok(!find(origin));
   assert.ok(events.some(r=>r.type==='enter'&&r.player===p));
   if(base)assert.ok(entered.under?.some(x=>x.uid===base));
   if(pizza){
    assert.equal(entered.gospelSpeed,s.turn);
    assert.ok(entered.powerModifiers?.some(x=>x.amount===3000&&x.expires==='end'));
   }
   return;
  }
  const replacement=events.find(r=>r.type==='entryReplace');
  if(!replacement)return false;
  const dest=destination(replacement);
  if(!dest)return false;
  const moved=find(dest);
  assert.equal(moved?.cardId,card);
  if(dest!==origin)assert.ok(!find(origin));
  if(pizza){
   assert.ok(!moved.gospelSpeed);
   assert.ok(!moved.powerModifiers?.some(x=>x.amount===3000&&x.expires==='end'));
  }
 };
}

function radio(s,t,v){
 const picks=[...t.selected,v],rest=t.ids.filter(x=>!picks.includes(x));
 assert.equal(new Set(picks).size,picks.length);
 assert.ok(picks.every(x=>t.ids.includes(x)));
 const checks=picks.map(x=>deployment(s,t,x,'deck',false));
 const start=s.log.length;
 return ()=>{
  const n=s.decision?.task;
  if(n?.op===t.op){
   assert.deepEqual(n.selected,picks);
   assert.deepEqual(n.ids,t.ids);
   return;
  }
  const order=[n,...(s.extTasks||[])].find(r=>r?.op==='g28_Order'&&r.p===t.p&&r.source===t.source);
  if(rest.length>1){
   assert.deepEqual(order?.ids,rest);
   for(const id of rest)assert.ok(s.players[t.p].deck.some(x=>x.uid===id));
  }
  for(const check of checks)if(check()===false)return false;
  const arrivals=picks.filter(id=>s.players[t.p].battle.some(x=>x.uid===id));
  assert.equal(s.log.slice(start).filter(x=>x.type==='enter'&&x.player===t.p).length,arrivals.length);
 };
}

// An unresolved departure has an independent, concrete contract. The targets
// must still be on the field and the pending rows must specify every move.
export function pendingDeparture(s,a){
 const d=s.decision,t=d?.task,v=d?.choices?.[a.choice]?.value;
 if(!t)return;
 const p=t.p;
 let who,to,targets;
 const returnCost=t.op==='g35_Custom'&&t.name==='alternative'&&v===null&&t.rows?.length&&
  t.rows.every(r=>r.origin==='battle');
 if(!v&&!returnCost)return;
 switch(t.op){
 case 'g10_Shield':
  who=1-p;to='shields';targets=[v];break;
 case 'g37Bounce':case 'g9Bounce':
  who=1-p;to='hand';targets=[...(t.selected??[]),v];break;
 case 'g37ChoTargets':case 'g49_InterviewTargets':
  who=1-p;to='grave';targets=[...(t.selected??[]),v];break;
 case 'g37EnemyDestroy':case 'g44_SchoolOpponent':
  who=p;to='grave';targets=[v];break;
 case 'g34_TargetDestination467':
  if(!t.target?.uid||!t.g467Destinations?.includes(v))return;
  who=t.target.p;to=v;targets=[t.target.uid];break;
 case 'g35_Custom':
  if(returnCost){who=p;to='hand';targets=t.rows.map(r=>r.uid);break;}
  if(t.name!=='rebirth')return;
  who=p;to='grave';targets=[v];break;
 case 'g20Takeback':
  who=s.players.findIndex(x=>x.battle.some(y=>y.uid===v));to='mana';targets=[v];break;
 case 'g34_Target':
  if(!v.uid||!t.to)return;
  who=v.p;to=t.to;targets=[v.uid];break;
 default:return;
 }
 const field=()=>s.players[who]?.battle;
 if(!targets.every(id=>field()?.some(x=>x.uid===id)))return;
 const before=targets.map(id=>field().find(x=>x.uid===id).incarnation);
 return ()=>{
  if(s.decision?.type!=='leaveReplace'||!targets.includes(s.decision.uid))return false;
  const rows=s.leaving.rows.filter(x=>targets.includes(x.uid));
  assert.equal(rows.length,targets.length);
  targets.forEach((id,i)=>{
   assert.ok(rows.some(x=>x.uid===id&&x.player===who&&x.to===to));
   const current=field().find(x=>x.uid===id);
   assert.ok(current&&current.incarnation===before[i]);
  });
 };
}

// Destination expectations are keyed by the replacement source. Do not
// derive them from the resulting zone or from the destination in the log.
const replacements=new Map([
 ['キャディ・ビートル','mana'],['悪魔神バロム・クエイク','mana'],
 ['「修羅」の頂 VAN・ベートーベン','grave'],['龍世界 ドラゴ大王','grave'],
 ['我竜塔第七層 ハッスル・キャッスル','mana'],['とこしえの超人','mana'],
 ['PP-「P」','mana'],['地封龍 ギャイア','mana'],['ベイB セガーレ','mana'],
 ['クイーン&かぼちゃうちゃう','mana'],['マンハッタンの心絵','mana'],
 ['ガル・ラガンザーク','grave'],['単騎連射 マグナム','grave'],
 ['赤い稲妻 テスタ・ロッサ','grave'],['ベイビーポンの助','deck'],
 ['カレイコの黒像','grave'],['「業流」の頂 ゾロ・ア・スタート','extra']
]);
function destination(event){
 if(event.text.startsWith('熱き邪道 レッドゾーンZ：'))return 'grave';
 for(const [name,zone] of replacements){
  if(event.text.startsWith(name+'で')||event.text.includes('は'+name+'により'))return zone;
 }
}
const useTask=new Set(['putCreature','g19Held','g14_MMM','g23_Invade','g2_Invade','g23_BalPut','ninjaResolve','g7Energy','g37Blue','g34_ShieldEnter2613','g20Deploy']);
const useTarget=new Set(['g34_Put','g48_HandBases','g25_Put']);
const useChoice=new Set(['g1_SkyDeploy','g19SelectDeploy','g17_Mekraid','g10_Next','g1_KiinaryRevive','g37Never','g45_DinnerPick','g11_Search','urEvolve','g13_Lord','g21MinoAttack','g27_WestUse','g49_Deploy','g14_RevZero','g16NaturalGo','g19MekraidLook',
 'g19BojiSelect','g3_JaouDeploy','g26_Deploy','execute','g45_BruceRevive','g15_LightEvolution',
 'g18_Mekraid','g13_JagaRevive','g17_Heavy','revive','g40_Fiona','g25_Milled','g50_JoEvolve',
 'g26_Order','g26_Select','s6DarkRevive','deploy','g2_Sign','g4_Gate']);
export function alternateEntry(s,a){
 const d=s.decision,t=d?.task;
 const direct=a.kind==='deploy'||a.kind==='summonGaia';
 if(!t&&!direct)return;
 const {op,p}=direct?{op:a.kind,p:a.player}:t,v=d?.choices?.[a.choice]?.value;
 let id;
 if(direct)id=a.uid;
 else if(op==='g10_Select'&&v===null&&t.selected?.length===1)id=t.selected[0];
 else if(op==='g4_Gate'&&t.selected?.length+1===t.n&&v)id=t.uid;
 else if(op==='g34_Picador2730'&&v==='deploy'&&t.viewed?.length===1)id=t.viewed[0];
 else if(op==='g35_Custom'&&t.name==='slotPick')id=v;
 else if(op==='g31_Reduce')id=t.args[0];
 else if(useTask.has(op))id=t.uid;
 else if(useTarget.has(op))id=t.target;
 else if(useChoice.has(op))id=v?.uid??v;
 else if(op==='g20Select'||op==='g34_Select'&&t.deploy)id=t.selected?.[0]??v?.uid??v;
 if(typeof id!=='string'||!s.players[p])return;
 const own=()=>s.players[p],origin=['grave','mana','deck','hand','shields','g20Holding'].find(z=>own()[z]?.some(x=>x.uid===id));
 if(!origin)return;
 const {cardId,tapped}=own()[origin].find(x=>x.uid===id),start=s.log.length;
 const base=op==='putCreature'&&v&&own().battle.find(x=>x.uid===v);
 const incarnation=base?.incarnation;
 return ()=>{
  if(pendingEntry(s,p,id,cardId,origin))return;
  const matching=s.log.slice(start).filter(x=>x.type==='entryReplace'&&x.player===p&&x.cardId===cardId);
  if(matching.length!==1)return false;
  const to=destination(matching[0]);
  if(!to)return false;
  assert.ok(!own().battle.some(x=>x.uid===id));
  if(to!==origin)assert.ok(!own()[origin]?.some(x=>x.uid===id));
  if(base){
   const current=own().battle.find(x=>x.uid===v);
   assert.ok(current&&current.incarnation===incarnation);
  }
  if(to==='mana'&&origin==='mana'){
   const copies=own().mana.filter(x=>x.uid===id);
   assert.equal(copies.length,1);
   assert.equal(copies[0].tapped,tapped);
  }
  if(to==='deck'){
   assert.equal(own().deck.at(-1)?.uid,id);
   assert.ok(matching[0].text.includes('山札の下'));
  }
  assert.ok(own()[to].some(x=>x.uid===id&&x.cardId===cardId),op+' replacement expected in '+to);
 };
}
