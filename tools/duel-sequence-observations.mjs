import assert from 'node:assert/strict';
import {availableTop,departure} from './duel-resolution-observations.mjs';

const ids=rows=>(rows??[]).map(x=>x.uid);
const layers=rows=>(rows??[]).flatMap(x=>[x.uid,...layers(x.under)]);
const ref=({uid,face})=>({uid,face});
function unique(list){
 assert.equal(new Set(list).size,list.length,'duplicate selection');
 return list;
}

// Snapshot the identities before step: the engine can mutate a choice in
// place, or pause part way through the effect to ask another question.
export function sequenceExpectation(s,a,e){
 const d=s.decision,t=d?.task??d??{},op=t.op??a.kind,v=d?.choices?.[a.choice]?.value;
 const p=t.p??a.player,q=1-p,own=s.players[p],opp=s.players[q];
 const id=typeof v==='string'?v:v?.uid;
 const at=(zone,key,who=p)=>s.players[who][zone]?.find(x=>x.uid===key);
 const next=()=>s.decision?.task??s.decision??{};
 const follow=(name,fields={})=>{
  const task=next();
  assert.equal(task.op??task.type,name,op);
  for(const [key,value] of Object.entries(fields))assert.deepEqual(task[key],value,op+' '+key);
 };
 const start=s.log.length,events=type=>s.log.slice(start).filter(x=>x.type===type);
 const logged=(type,card)=>assert.ok(events(type).some(x=>x.cardId===card),op+' '+type);
 const move=(from,to,key,who=p)=>{
  assert.ok(key&&at(from,key,who),op+' origin');
  return ()=>assert.ok(!at(from,key,who)&&at(to,key,who),op+' '+key+' → '+to);
 };
 const unchanged=(player,zone)=>{
  const before=layers(player[zone]);
  return ()=>assert.deepEqual(layers(player[zone]),before,op);
 };
 const topTo=(n,to)=>{
  const top=availableTop(own,n);
  if(top.length!==n)return;
  const checks=top.map(x=>move('deck',to,x));
  return ()=>checks.forEach(check=>check());
 };

 if(op==='g29_Danger'&&id&&id!==t.uid&&[p,q].some(i=>at('battle',id,i)))
  return ()=>follow('g29_DangerMode',{target:id,source:t.source});
 if(op==='g29_DangerMode'&&typeof v==='boolean'){
  const who=[p,q].find(i=>at('battle',t.target,i));
  if(who!==undefined)return ()=>assert.equal(at('battle',t.target,who)?.tapped,v);
 }
 if(op==='g32_LockMana'&&at('mana',id,q)){
  const afterTurns=own.turns;
  return ()=>{const x=at('mana',id,q);assert.ok(x?.tapped&&x.tapLocks?.some(l=>l.who===p&&l.afterTurns===afterTurns));};
 }
 if(op==='g32_DrawChoice'&&v===true)return topTo(1,'hand');
 if(op==='g28_GyaiRecover'&&v===null){
  const mana=unchanged(own,'mana'),hand=unchanged(own,'hand');
  return ()=>{mana();hand();};
 }
 if(op==='g159C_JBig'&&t.entries[v]?.borrowedFrom==='dmex12-s03'){
  const draw=topTo(1,'hand'),source=t.entries[v].source;
  if(draw)return ()=>{draw();follow('discard',{p,source,n:1});};
 }
 if(op==='g34_Target'&&t.g455ExtraBreak&&at('battle',id)){
  const initial=e.power(at('battle',id),false,s);
  return ()=>{
   assert.equal(e.power(at('battle',id),false,s),initial+t.power);
   assert.ok(s.extLimits.some(x=>x.kind==='g412ExtraBreak'&&x.ref.uid===id&&x.amount===t.g455ExtraBreak));
  };
 }
 if(op==='g34_Target'&&t.g472OwnerDestination&&v?.uid){
  const incarnation=at('battle',v.uid,v.p).incarnation||0;
  return ()=>follow('g34_TargetDestination467',{p:v.p,target:{...v,incarnation},g472EffectPlayer:p});
 }
 if(op==='g34_TargetDestination467'&&v==='deckTop'&&at('battle',t.target.uid)){
  const key=t.target.uid;
  const leave=departure(s,p,key,'deck');
  return ()=>{
   leave();
   if(!at('battle',key))assert.equal(s.players[p].deck[0]?.uid,key);
  };
 }
 if(op==='g34_Choose'&&v===0&&t.source==='dm26rp1-007'&&!t.modes[0].defs.length){
  const deck=unchanged(own,'deck');
  return ()=>{deck();follow('g34_Execute',{origin:'grave',max:4});};
 }
 if(op==='g34_BlindDiscard773'&&Number.isInteger(v)&&!t.n){
  const key=t.slots?.[v]??opp.hand[v]?.uid;
  if(key)return move('hand','grave',key,q);
 }
 if(op==='g34_FortunePick1694'&&id&&t.ids.includes(id)&&!t.used.includes(v.type)){
  const selected=[...t.selected,id],used=[...t.used,v.type];
  return ()=>{
   const task=next();
   assert.ok([op,'g34_Order'].includes(task.op));
   assert.deepEqual(task.selected,selected);assert.deepEqual(task.used,used);
   if(task.op==='g34_Order')assert.deepEqual(task.ids,t.ids.filter(key=>!selected.includes(key)));
  };
 }
 if(op==='g34_Put'&&t.deploy&&t.origin==='grave'&&at('grave',t.target)&&v===null)
  return move('grave','battle',t.target);
 if(op==='g41_Water'&&at('battle',id,q))return departure(s,q,id,'hand');
 if(op==='g41_Charge'&&Array.isArray(v)&&v.length&&v.every(c=>t.colors.includes(c))){
  const shield=v.includes('光')&&topTo(1,'shields');
  if(v.includes('水')&&opp.battle.some(x=>!x.sealed&&e.isCreature(s,x)))
   return ()=>{if(shield)shield();follow('g41_Water',{source:t.source});};
  if(v.length===1&&v[0]==='闇'&&opp.hand.length)return ()=>follow('discard',{p:q,n:1,causedBy:p});
 }
 if(op==='g35_Custom'&&t.name==='deadBottom'&&id&&at(t.origin,id)){
  const transfer=move(t.origin,'deck',id);
  return ()=>{transfer();assert.equal(s.players[p].deck.at(-1).uid,id);};
 }
 if(op==='g35_Custom'&&t.name==='tapLock'&&id){
  const target=at('battle',id,q),locks=structuredClone(target.tapLocks??[]);
  const afterTurns=opp.turns+1,selected=unique([...(t.selected??[]),id]);
  return ()=>{
   const card=at('battle',id,q);
   assert.ok(card?.tapped);
   assert.deepEqual(card.tapLocks,[...locks,{who:q,afterTurns}]);
   if(next().op===op&&next().uid===t.uid&&next().name===t.name)follow(op,{selected});
  };
 }
 if(op==='g35_Custom'&&t.name==='terminal'&&v===true)return ()=>{
  logged('ability',t.source);
  assert.equal(s.g7TerminalUsed[p],true);
  follow('g34_Select',{uid:t.uid,source:t.source,origin:'hand',deploy:true});
  assert.ok(next().filter?.creature&&next().filter.blocker);
 };
 if(op==='g34_RainbowSelect2669'&&id){
  const cards=[...t.selected,v].map(ref),chosen=unique(ids(cards)),peek=[...t.ids];
  assert.ok(chosen.every(x=>peek.includes(x)&&at('deck',x)));
  for(const row of [...t.selected,v])assert.equal(at('deck',row.uid).zoneSerial??0,row.serial);
  return ()=>{
   if(next().op===op){
    follow(op,{uid:t.uid});
    assert.deepEqual(next().selected.map(ref),cards);
    assert.ok(peek.every(x=>at('deck',x)&&own.g34Protected.includes(x)));
    return;
   }
   follow('g34_HeldNext2578');
   const batch=s.g2578Batches.find(b=>b.id===next().batch);
   assert.equal(batch.p,p);
   assert.deepEqual(batch.refs,cards);
   assert.deepEqual(batch.remaining,chosen);
   assert.deepEqual(ids(own.g34Holding).filter(x=>chosen.includes(x)),chosen);
   assert.deepEqual(own.g34Protected.filter(x=>peek.includes(x)),peek.filter(x=>!chosen.includes(x)));
   for(const x of peek)assert.equal(!!at('deck',x),!chosen.includes(x));
  };
 }
 if(op==='g34_HeldNext2578'&&id){
  const batch=()=>s.g2578Batches?.find(b=>b.id===t.batch);
  if(batch()?.kind!=='rainbow')return;
  const card=at('g34Holding',id).cardId,rest=batch().remaining.filter(x=>x!==id);
  assert.ok(batch().remaining.includes(id)&&batch().refs.some(x=>x.uid===id&&x.face===v.face));
  return ()=>{
   logged('gaiaSummon',card);
   assert.ok(!at('g34Holding',id)&&rest.every(x=>at('g34Holding',x)));
   assert.deepEqual(batch()?.remaining??[],rest);
   assert.ok(s.extSpells?.some(x=>x.inst.uid===id)||['battle','grave','mana'].some(z=>at(z,id)));
  };
 }
 if((op==='g34_TopElementSpell2583'&&v?.mode)||(op==='g37Hogan'&&id)){
  const key=op==='g37Hogan'?id:t.target,card=at('deck',key);
  if(!card)return;
  const spell=v.mode==='spell'||v.spell;
  return ()=>{
   assert.ok(!at('deck',key));
   if(!spell)return assert.ok(at('battle',key));
   logged(op==='g37Hogan'?'trigger':'gaiaSummon',card.cardId);
   if(!s.extSpells?.some(x=>x.inst.uid===key))assert.ok(at(e.card(card).normalCharger?'mana':'grave',key));
  };
 }
 if((op==='g37Watergate'||(op==='g54_Search'&&t.top))&&id){
  const card=at('deck',id).cardId;
  return ()=>{logged('reveal',card);assert.equal(own.deck[0].uid,id)};
 }
 if(op==='g34_Order'&&id&&t.rest==='top'&&t.ids.length===2&&!t.ordered?.length){
  const order=unique([id,...t.ids.filter(x=>x!==id)]);
  assert.equal(order.length,2);
  return ()=>{
   assert.deepEqual(ids(own.deck.slice(0,2)),order);
   assert.ok(!order.some(x=>own.g34Protected?.includes(x)));
  };
 }

 if(op==='mugenStart')return ()=>{
  follow('mugen',{uid:a.uid,player:p,origin:a.origin,chosen:[]});
  assert.ok(at(a.origin,a.uid));
 };
 if(op==='mugenTap'){
  const chosen=unique([...d.chosen,a.uid]),cost=e.mugenTapCount(d);
  assert.ok(at('battle',a.uid)&&!at('battle',a.uid).tapped);
  if(chosen.length<cost)return ()=>follow('mugen',{uid:d.uid,chosen});
  assert.equal(chosen.length,cost);
  const summon=move(d.origin,'battle',d.uid);
  return ()=>{
   summon();
   logged('mugenCrime',d.source);
   logged('play',d.source);
   assert.ok(chosen.every(x=>at('battle',x)?.tapped));
  };
 }
 if(op==='g15_SmaxKeep'&&id){
  const others=own.battle.filter(x=>x.uid!==id&&e.card(x).sMax);
  if(!others.length||!e.card(at('battle',id)).sMax)return;
  const checks=others.map(x=>departure(s,p,x.uid,'hand'));
  return ()=>{assert.ok(at('battle',id));checks.forEach(check=>check())};
 }
 if(op==='replaceOni'||(op==='g50_Meteor'&&v===true&&!t.super)){
  const oni=op==='replaceOni',uid=t.uid;
  return ()=>{
   assert.ok(at('battle',uid));
   follow(oni?'g25_Oni':'g50_MeteorPick',{uid,selected:[],...(oni?{mode:'leave'}:{})});
  };
 }
 if(id&&((op==='g25_Oni'&&t.mode==='leave')||(op==='g50_MeteorPick'&&!t.super))){
  const meteor=op==='g50_MeteorPick',uid=t.uid,selected=unique([...t.selected,id]);
  const pool=layers(meteor?at('battle',uid).under:own.battle),shields=ids(opp.shields);
  if(!selected.every(x=>pool.includes(x)))return;
  return ()=>{
   if(meteor||!selected.includes(uid)||selected.length<3)assert.ok(at('battle',uid));
   if(selected.length<3){
    follow(op,{uid,selected});
    assert.ok(selected.every(x=>layers(own.battle).includes(x)));
    return;
   }
   assert.equal(selected.length,3);
   for(const x of selected)assert.ok(at('grave',x)&&!layers(own.battle).includes(x));
   if(meteor&&shields.length){
    assert.ok(events('break').length);
    assert.ok(shields.every(x=>!at('shields',x,q)));
   }
  };
 }

 if(op==='g14_TimeWin'&&v===true){
  const ramp=topTo(2,'mana');
  if(ramp)return ()=>{ramp();follow('g14_ReturnMana')};
 }
 if(['g14_ReturnMana','g25_ReturnMana'].includes(op)&&id)return move('mana','hand',id);
 if(op==='g14_DashResolve'&&v?.permit===null&&t.origin==='hand'){
  const summon=move(t.origin,'battle',t.uid);
  return ()=>{summon();logged('play',t.source)};
 }
 if(op==='g16NaturalGo'&&v?.origin==='mana')return move('mana','battle',id);
 if(op==='g84_Pick'&&t.ids?.length===1&&t.ids[0]===id&&id)return move('deck','battle',id);
 if(op==='s6MaryRevive'&&id){
  const summon=move('grave','battle',id),effect=e.card(at('grave',id)).effect;
  return ()=>{
   summon();
   if(effect==='vamBounce')follow('elementBounce',{uid:id});
   if(effect==='jennySacrifice')follow('s6Sacrifice',{uid:id});
  };
 }
 if(op==='g18_MusashiUse'){
  if(v===null){
   const hand=unchanged(own,'hand');
   return ()=>{hand();assert.equal(events('gaiaSummon').length,0)};
  }
  if(id&&at('hand',id)){
   const summon=move('hand','battle',id),card=at('hand',id).cardId;
   return ()=>{summon();logged('gaiaSummon',card)};
  }
 }
 if(op==='g32_AddTop'&&v===null&&at('battle',t.uid)){
  const under=layers(at('battle',t.uid).under),deck=ids(own.deck);
  const startDraw=s.phase==='start'&&s.active===p&&availableTop(own,1)[0];
  return ()=>{
   // Declining the final start-of-turn trigger can advance through the draw step.
   if(startDraw&&s.phase==='charge'&&events('draw').some(x=>x.player===p)){
    assert.ok(at('hand',startDraw));
    assert.deepEqual(ids(own.deck),deck.filter(x=>x!==startDraw));
   }else assert.deepEqual(ids(own.deck),deck);
   assert.ok(at('battle',t.uid));
   assert.deepEqual(layers(at('battle',t.uid).under),under);
  };
 }
 if(op==='g32_Put'&&id&&at('battle',id)&&at(t.origin,t.target)){
  const summon=move(t.origin,'battle',t.target),card=at(t.origin,t.target).cardId;
  return ()=>{
   summon();
   logged('evolve',card);
   assert.ok(!at('battle',id)&&layers(at('battle',t.target).under).includes(id));
  };
 }
 if(op==='g34_Put'&&t.origin==='mana'&&id&&at('mana',id)&&at('mana',t.target)){
  const evolve=move('mana','battle',t.target);
  return ()=>{evolve();assert.ok(!at('mana',id)&&layers(at('battle',t.target).under).includes(id))};
 }
 if(op==='g8_Try'&&id){
  const selected=unique([...t.selected,id]),checks=selected.map(x=>departure(s,q,x,'hand'));
  if(checks.every(Boolean))return ()=>{
   if(selected.length===1&&next().op===op){
    follow(op,{selected});
    assert.ok(at('battle',id,q));
   }else checks.forEach(check=>check());
  };
 }
 if(op==='g11_Fight'&&id){
  const ally=at('battle',t.uid),enemy=at('battle',id,q);
  if(ally&&enemy&&e.power(ally,false,s)>e.power(enemy,false,s)){
   const lose=departure(s,q,id,'grave');
   return ()=>{assert.ok(events('battle').length&&at('battle',t.uid));lose()};
  }
 }
 if(op==='effect'&&t.effect==='destroyUntapped'&&a.targets?.length===1){
  const victim=a.targets[0];
  assert.equal(victim.player,q);
  assert.ok(!at('battle',victim.uid,q).tapped);
  return departure(s,q,victim.uid,'grave');
 }
 if(op==='g13_Makua'&&v==='element'){
  const victims=opp.battle.filter(x=>!e.isCreature(s,x)&&!x.sealed&&e.card(x).cost<=5);
  const checks=victims.map(x=>departure(s,q,x.uid,'mana'));
  if(checks.length)return ()=>checks.forEach(check=>check());
 }
 if(op==='g21GohatenUse'&&id&&at('g21ManaPending',id)){
  const enter=move('g21ManaPending','battle',id);
  const pending=ids(own.g21ManaPending).filter(x=>x!==id);
  return ()=>{
   enter();
   if(next().op===op&&next().p===p){
    assert.deepEqual(ids(own.g21ManaPending),pending);
   }else{
    assert.equal(own.g21ManaPending?.length??0,0);
    assert.ok(pending.every(x=>at('mana',x)));
   }
  };
 }
 if(op==='g47_StrataCards'&&t.owner===q){
  const row=s.leaving?.rows.find(x=>x.player===q&&x.uid===t.rowUid);
  const host=at('battle',t.rowUid,q);
  if(!row||!host)return;
  const before=layers([host]),selected=unique([...t.selected,...(id?[id]:[])]);
  assert.ok(selected.every(x=>before.includes(x)));
  const intact=()=>assert.deepEqual(layers([at('battle',t.rowUid,q)]),before);
  if(id)return ()=>{
   follow(op,{owner:q,rowUid:t.rowUid,selected});
   intact();
  };
  if(v!==null||!selected.length)return;
  if(row.exchange&&s.attack?.attacker===t.rowUid)return ()=>{
   intact();
   assert.equal(s.attack?.attacker,t.rowUid);
   assert.ok(!selected.some(x=>at('mana',x,q)));
  };
  if(!row.exchange&&selected.length===before.length)return ()=>{
   assert.ok(events('g47Replace').some(x=>x.player===q&&x.cardId===host.cardId));
   assert.ok(!at('battle',t.rowUid,q)&&selected.every(x=>at('mana',x,q)));
  };
 }
 if(op==='g47_Manhattan'&&id&&at('battle',id)&&!opp.battle.some(x=>!x.sealed&&e.isCreature(s,x)&&!x.justDiverActive)){
  // Just Diver prevents choosing a survivor, not a group move.
  const checks=s.players.flatMap((player,i)=>player.battle.filter(x=>x.uid!==id&&!x.sealed&&e.isCreature(s,x)).map(x=>departure(s,i,x.uid,'mana')));
  return ()=>{assert.ok(at('battle',id));checks.forEach(check=>check());};
 }
 if(op==='g47_Manhattan'&&id&&at('battle',id))return ()=>{
  follow('g47_ManhattanEnemy',{self:id});
  assert.ok(at('battle',id));
 };
 if(op==='g47_ManhattanEnemy'&&id&&at('battle',t.self)&&at('battle',id,q)){
  const checks=s.players.flatMap((player,i)=>player.battle.map(x=>{
   const key=x.uid;
   if(key===(i===p?t.self:id)||!e.isCreature(s,x))return ()=>assert.ok(at('battle',key,i));
   return departure(s,i,key,'mana');
  }));
  return ()=>checks.forEach(check=>check());
 }
 if(op==='g45_Interrogate'&&id){
  const discard=move('hand','grave',id,q);
  return ()=>{discard();assert.ok(events('discard').length)};
 }
 if(op==='g38_TeaReturn'&&id){
  const recover=move('shields','hand',id),draw=topTo(1,'hand');
  if(draw)return ()=>{recover();draw();assert.ok(events('draw').length)};
 }
 if(op==='g33_Counter'&&v?.momo&&at('battle',v.momo.split('@')[0])){
  const pending=s.g33Executions.find(x=>x.inst.uid===t.target);
  if(!pending||pending.options.virtualArgs||pending.options.alternativeCost?.g2770Dual)return;
  const {cardId}=pending.inst,turn=s.turn;
  return ()=>{
   logged('executeReplaced',cardId);
   assert.equal(s.g41MomoUsed[v.momo],turn);
   assert.ok(!s.g33Executions.some(x=>x.inst.uid===t.target));
   const card=at('mana',t.target,q);
   assert.equal(card.cardId,cardId);
   if(e.civilizations(e.card(card)).length>1)assert.ok(card.tapped);
  };
 }
 if(op==='optionalLoot'&&v===true&&t.n===2){
  const draw=topTo(t.n,'hand');
  if(draw)return ()=>{draw();follow('discard',{n:1})};
 }
 if(op==='endJagan'&&id&&at('battle',id)){
  const bounce=departure(s,p,id,'hand'),nameId=at('battle',id).cardId;
  return ()=>{bounce();follow('sameName',{nameId})};
 }
 if(op==='sameName'&&id&&at('hand',id)?.cardId===t.nameId)return move('hand','battle',id);
 if(op==='g37GalaxyMax'&&v==='bounce')return ()=>follow('g34_Target',{to:'hand'});
 if(op==='g25_Heart'&&v===null){
  const uids=[...t.uids];
  if(uids.length===1&&own.deck[0]?.uid===uids[0]){
   const order=own.deck.map(x=>x.uid);
   return ()=>{
    assert.deepEqual(own.deck.map(x=>x.uid),[...order.slice(1),order[0]]);
    assert.ok(!own.g25Protected?.includes(order[0]));
   };
  }
  return ()=>{
   follow('g25_Order',{uids,protected:uids});
   assert.ok(uids.every(x=>at('deck',x)));
  };
 }
 if(op==='g29_Bird'&&v===null&&t.ids.length===1){
  const [key]=t.ids;
  return ()=>assert.ok(at('deck',key)&&!own.g29Protected?.includes(key));
 }
 if(op==='g34_Fight240'&&t.optional&&v===null&&t.spell){
  // The source is the spell in flight, not either of the prospective fighters.
  const fields=[own,opp].map(player=>unchanged(player,'battle'));
  return ()=>{assert.equal(events('battle').length,0);fields.forEach(check=>check());};
 }
 if(op==='g34_Fight240'&&t.optional&&v===null)return ()=>{
  assert.equal(events('battle').length,0);
  assert.ok(at('battle',t.uid));
 };
 if(op==='g34_SacrificeAlly413'&&v===null){
  const field=unchanged(own,'battle'),grave=unchanged(own,'grave');
  return ()=>{field();grave();assert.equal(events('leave').length,0)};
 }
 if(op==='g48_Bounce'&&v===null)return unchanged(opp,'battle');
 if(op==='g34_Offer'&&t.defs?.[0]?.op==='Draw'){
  if(v===null){
   const hand=unchanged(own,'hand');
   return ()=>{hand();assert.equal(events('draw').length,0)};
  }
  const [draw,discard]=t.defs;
  if(v===true&&!own.deck.length&&discard?.op==='Discard'&&own.battle.some(x=>e.card(x).bigBang))return ()=>{
   follow('g10_Draws',{p,n:draw.n});
   assert.equal(s.extTasks[0].op,'g34_Discard');
   assert.equal(s.extTasks[0].n,discard.n);
  };
 }
 if(op==='g34_Choose'){
  const def=t.modes?.[v]?.defs?.[0];
  if(def?.op==='Custom'&&def.name==='opponentExtreme'){
   if(!opp.battle.some(x=>e.isCreature(s,x))){
    const field=unchanged(opp,'battle'),spell=t.uid;
    return ()=>{
     field();
     assert.ok(!s.extTasks?.some(x=>x.uid===spell&&x.name==='opponentExtreme'));
     assert.ok(at('grave',spell)||events('spell').some(x=>x.cardId===t.source));
    };
   }
   const {name,to,extreme}=def;
   return ()=>follow('g34_Custom',{name,to,extreme,chooser:q});
  }
  if(def?.op==='PhysicalReturn2174'&&!opp.battle.some(x=>e.card(x).cost<=def.max)){
   const field=unchanged(opp,'battle');
   return ()=>{field();assert.equal(events('leave').length,0)};
  }
 }
}
