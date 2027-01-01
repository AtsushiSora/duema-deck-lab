import assert from 'node:assert/strict';
import {availableTop,departure,protectedFromLeaving} from './duel-resolution-observations.mjs';

const ids=cards=>(cards??[]).map(x=>x.uid);
const layers=cards=>(cards??[]).flatMap(x=>[x.uid,...layers(x.under)]);
const destinations={
 g10_Bounce:'hand',g47_WakannaTarget:'hand',g8_ArshuBounce:'hand',
 g13_Sis:'grave',g18_Musashi:'grave',g50_KingdomFour:'grave',g85_Strike:'grave',
 g75_Dolzark:'mana'
};
const transfers={
 g7VolDeath:['hand','battle'],g10_GuignolMill:['grave','hand'],g14_RevZero:['hand','battle'],g26_Deploy:['hand','battle'],
 g29_Arc:['hand','battle'],g2_BossDeploy:['hand','battle'],g50_HandDragon:['hand','battle'],
 g8_ArshuReturn:['mana','hand'],g27_BlueprintPick:['deck','hand'],
 g34_ShieldCardManaDeploy1317:['shields','mana'],g45_DinnerPick:['grave','battle']
};

// Take the snapshots before step(). In particular the current task can be
// consumed and followed by a second copy of the same ability in one step.
export function batchExpectation(s,a,e){
 const d=s.decision,t=d?.task??d??{},op=t.op??a.kind;
 const v=d?.choices?.[a.choice]?.value,id=typeof v==='string'?v:v?.uid;
 const p=t.p??a.player,q=1-p,own=s.players[p],opp=s.players[q];
 const start=s.log.length,limitStart=s.extLimits?.length??0;
 const events=type=>s.log.slice(start).filter(x=>x.type===type);
 const log=(type,card)=>assert.ok(events(type).some(x=>!card||x.cardId===card),op+' '+type);
 const at=(zone,key,who=p)=>s.players[who][zone]?.find(x=>x.uid===key);
 const next=()=>s.decision?.task??s.decision??{};
 const follow=(name,fields={})=>{
  const task=next();
  assert.equal(task.op??task.type,name,op);
  for(const [k,value] of Object.entries(fields))assert.deepEqual(task[k],value,op+' '+k);
 };
 const move=(from,to,key,who=p)=>{
  const card=at(from,key,who);
  assert.ok(key&&card,op+' missing '+key+' in '+from);
  const cardId=card.cardId;
  return ()=>{
   assert.ok(!at(from,key,who),op+' retained '+key);
   assert.equal(at(to,key,who)?.cardId,cardId,op+' expected '+key+' in '+to);
  };
 };
 const many=(from,to,keys,who=p)=>{
  assert.equal(new Set(keys).size,keys.length,op+' duplicate');
  const checks=keys.map(key=>move(from,to,key,who));
  return ()=>checks.forEach(check=>check());
 };
 const top=(n,to='hand')=>{
  const keys=availableTop(own,n);
  if(keys.length===n)return many('deck',to,keys);
 };
 const unchanged=(zone,who=p)=>{
  const before=layers(s.players[who][zone]);
  return ()=>assert.deepEqual(layers(s.players[who][zone]),before,op+' '+zone);
 };
 const picked=[...(t.selected??[]),...(id?[id]:[])];
 const stays=(zone,keys,who=p)=>{
  assert.equal(new Set(keys).size,keys.length);
  for(const key of keys)assert.ok(at(zone,key,who),op+' missing '+key);
 };
 const waiting=(zone,who=p)=>{
  stays(zone,picked,who);
  return ()=>{
   follow(op,{selected:picked,p});
   stays(zone,picked,who);
  };
 };
 const limit=fields=>assert.ok(s.extLimits?.slice(limitStart).some(x=>Object.entries(fields).every(([k,val])=>x[k]===val)),op+' '+fields.kind);

 if(op==='g16NaturalGo'&&id&&['hand','mana'].includes(v.origin))return move(v.origin,'battle',id);
 if(op==='g50_Chance'&&v===true&&at('hand',t.uid)?.zoneSerial===t.serial){
  const summon=move('hand','battle',t.uid);
  return ()=>{summon();log('gaiaSummon',t.source)};
 }
 if(op==='g34_EachPlayer459'&&t.origin==='battle'&&t.to==='grave'&&id&&!t.g1519EachN){
  const rows=[...t.selected,v];
  assert.equal(v.p,t.order[t.index]);
  if(t.index+1<t.order.length&&s.players[t.order[t.index+1]].battle.length)return ()=>{
   follow(op,{index:t.index+1,selected:rows});
   for(const row of rows)assert.equal(at('battle',row.uid,row.p)?.incarnation,row.incarnation);
  };
  const checks=rows.map(row=>departure(s,row.p,row.uid,'grave'));
  return ()=>checks.forEach(check=>check());
 }
 if(op==='g393SG_Battle'&&v?.kind==='abyssOther2738'&&t.rows.length===2){
  const other=t.rows[1-v.row],send=move('battle','abyss',other.uid,other.p);
  return ()=>{
   send();
   assert.equal(at('battle',id,v.p)?.incarnation,v.incarnation);
  };
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.length===1&&t.defs[0].op==='Put'){
  const {origin,target,tapped}=t.defs[0];
  if(origin==='grave'&&tapped&&at(origin,target)){
   const revive=move(origin,'battle',target);
   return ()=>{revive();assert.ok(at('battle',target).tapped)};
  }
 }
 if(op==='g34_Put'&&v===null&&t.origin==='deck'&&t.tapped&&at('deck',t.target)){
  const put=move('deck','battle',t.target);
  return ()=>{put();assert.ok(at('battle',t.target).tapped&&!at('battle',t.target).under?.length)};
 }
 if(id&&destinations[op]){
  const target=opp.battle.find(x=>x.uid===id);
  if(target&&e.isCreature(s,target)&&e.power(target,false,s)>=12000&&
     opp.battle.some(x=>!x.faceDown&&!x.sealed&&e.effectiveCard(x,s).g42Jista)){
   const life=target.incarnation;
   return ()=>assert.ok(s.players[q].battle.some(x=>x.uid===id&&x.incarnation===life));
  }
  return departure(s,q,id,destinations[op]);
 }
 if(op==='g26_Deploy'&&id&&at('hand',id)){
  const enter=move('hand','battle',id),replace=move('hand','mana',id),card=at('hand',id).cardId;
  return ()=>{
   if(!events('entryReplace').some(x=>x.cardId===card))return enter();
   replace();assert.ok(!at('battle',id));
  };
 }
 if(id&&transfers[op]){
  const [from,to]=transfers[op];
  if(at(from,id))return move(from,to,id);
 }
 if(op==='g21KiyoSelect'||op==='g8_GyaiPick'||op==='g10_Select'){
  if(!picked.length||!picked.every(key=>t.uids.includes(key)))return;
  if(id){
   const pending=waiting('deck');
   const cost=e.card(at('deck',id)).cost;
   return ()=>{
    pending();
    if(op==='g10_Select')assert.equal(next().budget,t.budget-cost);
   };
  }
  if(v!==null)return;
  if(op==='g8_GyaiPick')return many('deck','hand',picked);
  if(op==='g10_Select'&&picked.length===1){
   const enter=move('deck','battle',picked[0]),remaining=t.uids.filter(x=>!picked.includes(x));
   return ()=>{
    enter();
    if(remaining.length>1)follow('g10_Order',{remaining});
   };
  }
  if(op==='g21KiyoSelect'){
   const reserve=many('deck','g21Holding',picked);
   return ()=>{
    reserve();
    assert.deepEqual(ids(own.g21Holding),picked);
    follow('g21KiyoUse',{p});
   };
  }
 }
 if(op==='g21KiyoUse'&&id&&at('g21Holding',id)){
  const card=at('g21Holding',id).cardId,enter=move('g21Holding','battle',id);
  const rest=ids(own.g21Holding).filter(x=>x!==id);
  return ()=>{
   enter();log('gaiaSummon',card);
   if(rest.length&&events('kiyonagaMana').length){
    assert.equal(own.g21Holding.length,0);
    for(const x of [...rest,...t.rest])assert.ok(at('mana',x));
    return;
   }
   assert.deepEqual(ids(own.g21Holding),rest);
   if(rest.length)follow(op,{p});
  };
 }
 if(op==='g10_Next'&&id&&t.remaining.includes(id)){
  const rest=t.remaining.filter(x=>x!==id);
  const enter=move('deck','battle',id);
  return ()=>{
   enter();
   if(rest.length===1)assert.ok(at('battle',rest[0])&&!at('deck',rest[0]));
   if(rest.length>1){
    follow(op,{remaining:rest});
    stays('deck',rest);
   }
  };
 }
 if(op==='g10_Order'&&id&&t.remaining.includes(id)){
  const rest=t.remaining.filter(x=>x!==id),bottom=rest.length===1?[id,...rest]:[id];
  return ()=>{
   assert.deepEqual(ids(own.deck.slice(-bottom.length)),bottom);
   if(rest.length>1)follow(op,{remaining:rest});
   else assert.ok(!t.protected.some(x=>own.g10Protected?.includes(x)));
  };
 }
 if(op==='g34_Custom'&&t.name==='karenReveal'&&id){
  if(d.choices.some(x=>x.value&&!picked.includes(x.value)))return waiting('hand');
  return ()=>{stays('hand',picked);log('reveal',t.source)};
 }
 if(op==='g34_Custom'&&t.name==='minoLoss'&&id){
  if(picked.length<8)return waiting('mana');
  const put=many('mana','deck',picked);
  return ()=>{
   put();log('lossReplace');
   assert.deepEqual(ids(own.deck.slice(-8)).sort(),picked.slice().sort());
  };
 }
 if(op==='g12Loss'&&v?.kind==='g34Mino')return ()=>follow('g34_Custom',{uid:id,name:'minoLoss',selected:[]});
 if(op==='g34_Custom'&&t.name==='engelsTerminal'&&v===true)return ()=>{
  assert.ok(s.g7TerminalUsed[p]);follow('g34_Choose',{uid:t.uid,repeat:4});
 };
 if(op==='g38_MelaBreak'&&id){
  if(picked.length===1&&s.players[t.defender].shields.length>1)return waiting('shields',t.defender);
  const take=many('shields','hand',picked,t.defender);
  return ()=>{log('break');take()};
 }
 if(op==='g18_Bui'&&id&&at('shields',id)){
  const take=move('shields','hand',id);
  return ()=>{log('break');take()};
 }
 if(op==='g19Untap'&&id){
  const pending=waiting('battle');
  return ()=>{
   if(next().op===op)return pending();
   for(const x of picked)assert.equal(at('battle',x)?.tapped,false);
  };
 }
 if(op==='g40_Orzekia'&&id){
  const leave=departure(s,p,id,'grave');
  if(leave)return ()=>{leave();follow('g40_OrzekiaEnemy',{selected:[]})};
 }
 if(op==='g40_OrzekiaEnemy'&&id){
  if(picked.length===1&&opp.battle.filter(x=>e.isCreature(s,x)).length>1)return waiting('battle',q);
  const checks=picked.map(x=>departure(s,q,x,'grave'));
  if(checks.every(Boolean))return ()=>checks.forEach(check=>check());
 }
 if(op==='g7Energy'&&id)return waiting('battle');
 if(op==='g7Energy'&&v===false&&at(t.origin,t.uid)&&e.card(t.source).type==='creature'){
  const play=move(t.origin,'battle',t.uid);
  return ()=>{play();log('play',t.source);assert.ok(picked.every(x=>at('battle',x)?.tapped))};
 }
 if(op==='g28_Balance'&&v===0)return ()=>follow('g28_TapPick',{uid:t.uid,selected:[]});
 if(op==='g28_TapPick'){
  if(id&&picked.length<2&&d.choices.some(x=>x.value&&x.value!==id))return waiting('battle',q);
  if(id||v===null){
   const status=opp.battle.map(x=>[x.uid,picked.includes(x.uid)||x.tapped]);
   return ()=>{for(const [key,tapped] of status)assert.equal(at('battle',key,q)?.tapped,tapped)};
  }
 }
 if(op==='g28_ModeCount'&&Number.isInteger(v))return ()=>follow('g28_Modes',{uid:t.uid,remaining:v,selected:[]});
 if(op==='g34_Choose'&&t.modes[v]?.defs?.[0]?.op==='TapAll'){
  const enemies=ids(opp.battle.filter(x=>e.isCreature(s,x)));
  if(enemies.length)return ()=>assert.ok(enemies.every(x=>at('battle',x,q)?.tapped));
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.[0]?.op==='Ramp'){
  const ramp=top(t.defs[0].n,'mana');
  if(ramp)return ()=>{ramp();follow('g34_Select',{origin:'mana',to:'hand',uid:t.uid})};
 }
 if(op==='g2_Aqua'&&v===true&&own.deck.length>5){
  const checks=own.deck.slice(0,5).map(x=>{
   const lightOrDark=e.playFaces(e.card(x)).some(face=>e.civilizations(face).some(c=>c==='光'||c==='闇'));
   return move('deck',lightOrDark?'hand':'grave',x.uid);
  });
  return ()=>{log('reveal',t.source);checks.forEach(check=>check())};
 }
 if(op==='g10_Guignol'){
  if(v==='bounce')return ()=>follow('g10_Bounce',{uid:t.uid});
  if(v==='mill'){
   const uids=availableTop(own,2),mill=top(2,'grave');
   if(mill)return ()=>{mill();follow('g10_GuignolMill',{uids})};
  }
 }
 if(op==='g17_TermDraw'&&v===true){
  const draw=top(own.hand.length);
  if(draw)return ()=>{draw();log('draw');follow('g17_TermMana')};
 }
 if(op==='g17_WinRamp'&&v===true){
  const ramp=top(1,'mana');
  if(ramp)return ()=>{ramp();follow('g17_ReturnMana')};
 }
 if(op==='g26_DrawDeploy'&&v===true){
  const draw=top(1);
  if(draw)return ()=>{draw();follow('g26_Deploy',{uid:t.uid})};
 }
 if(op==='g21CobaltDraw'&&v===true)return top(2);
 if(op==='g5Triple'&&v===1)return top(3);
 if(op==='g15_Slotton'&&v==='draw')return top(1);
 if(op==='g12Dragon'&&id&&t.uids.includes(id)&&at('deck',id)&&s.active===p&&
    opp.battle.some(x=>e.card(x).noNonsummonEntry&&e.isCreature(s,x)&&!e.abilitiesIgnored(s,x))){
  const card=at('deck',id).cardId,replace=move('deck','grave',id);
  return ()=>{replace();log('entryReplace',card);assert.ok(!at('battle',id))};
 }
 if(op==='g16NaturalGo'&&v===null){
  const field=ids(own.battle),hand=ids(own.hand);
  return ()=>{
   assert.notEqual(s.decision,d);
   assert.deepEqual(ids(own.battle),field);
   assert.deepEqual(ids(own.hand),hand);
  };
 }
 if(op==='g50_SacrificeDraw'&&id){
  const die=departure(s,p,id,'grave'),draw=top(2);
  if(die&&draw)return ()=>{die();draw()};
 }
 if(op==='s6Sacrifice'&&v===true&&opp.hand.length){
  const die=departure(s,p,t.uid,'grave'),before=ids(opp.hand);
  if(die)return ()=>{
   die();log('discard');
   const lost=before.filter(x=>!at('hand',x,q));
   assert.equal(lost.length,1);
   assert.ok(at('grave',lost[0],q));
  };
 }
 if(op==='g45_Dinner'&&id){
  const die=departure(s,p,id,'grave');
  if(die)return ()=>{die();follow('g45_DinnerPick')};
 }

 // Deployment may pause for an evolution base. Its identity must survive
 // under the new creature, even when the two prints have identical names.
 if(['g28_Deploy','g50_Deploy','g13_Use'].includes(op)&&id&&at('battle',id)){
  const host=t.target??t.uid,origin=op==='g13_Use'?'deck':t.origin;
  if(!at(origin,host))return;
  const play=move(origin,'battle',host),card=at(origin,host).cardId;
  return ()=>{
   play();log('evolve',card);
   assert.ok(!at('battle',id)&&layers(at('battle',host).under).includes(id));
  };
 }
 if(op==='g50_DuelPut'&&v?.origin&&id){
  const enter=move(v.origin,'battle',id);
  return ()=>{
   if(next().op==='g50_Deploy'&&next().target===id){
    follow('g50_Deploy',{origin:v.origin,p,target:id});
    assert.ok(at(v.origin,id)&&!at('battle',id));
   }else enter();
  };
 }
 if(op==='g34_Next320'&&id&&!v.baseUid&&at('deck',id)){
  const card=at('deck',id).cardId,enter=move('deck','battle',id);
  return ()=>{enter();log('gaiaSummon',card)};
 }
 if(op==='g45_MDeck'&&id&&t.ids.includes(id)){
  const rest=t.ids.filter(x=>x!==id),mill=many('deck','grave',rest);
  assert.ok(at('deck',id));
  return ()=>{
   mill();assert.ok(!at('deck',id));
   assert.ok(at('battle',t.uid)?.under?.some(x=>x.uid===id));
  };
 }
 if((op==='g31_Meteor'||op==='g45_Meteor')&&id&&layers(at('battle',t.uid)?.under).includes(id))return ()=>{
  assert.ok(at('grave',id)&&!layers(at('battle',t.uid).under).includes(id));
  if(op==='g45_Meteor'&&next().op!=='g45_ManaSpell'){
   const eligible=own.mana.some(x=>e.playFaces(e.card(x)).some(c=>c.type==='spell'&&c.cost<=6&&
    (c.civilizations??[c.civ]).some(color=>['火','闇'].includes(color))));
   assert.ok(!eligible,'eligible mana spell was skipped');
  }else follow(op==='g31_Meteor'?'g34_Execute':'g45_ManaSpell');
 };
 if(op==='g45_ManaSpell'&&id){
  const card=at('mana',id).cardId;
  return ()=>{
   log('gaiaSummon',card);
   assert.ok(!at('mana',id)&&s.extSpells?.some(x=>x.inst.uid===id&&x.inst.cardId===card));
  };
 }
 if(op==='g16Smash'&&v===true)return ()=>{
  log('play',t.source);
  assert.ok(at('battle',t.uid)&&s.extSpells.some(x=>x.inst.cardId===t.source&&x.inst.uid.startsWith(t.uid+':spell:')));
 };
 if(op==='g21Zenon'&&v===true){
  const count=own.spellsThisTurn??0;
  return ()=>{log('play',t.attackerSource);assert.equal(own.spellsThisTurn,count+1)};
 }
 if(op==='g33_Charge'&&id&&at('hand',id)&&at('mana',t.uid)?.tapped){
  const revealed=at('hand',id).cardId;
  return ()=>{
   log('reveal',revealed);
   assert.ok(at('hand',id));
   assert.equal(at('mana',t.uid)?.tapped,false);
  };
 }
 if(op==='g22ManaPermit'&&id&&at('mana',id)){
  const turn=s.turn;
  return ()=>assert.equal(at('mana',id)?.g22ManaAllowed,turn);
 }
 if(op==='g35_Custom'&&t.name==='shieldForce'&&at('shields',id))return ()=>{
  assert.equal(at('battle',t.uid).g35ShieldForce,id);
  assert.ok(at('shields',id));
 };
 if(op==='g35_Custom'&&t.name==='seven'&&id&&t.ids.includes(id)){
  const cost=e.card(at('deck',id,q)).cost;
  const all=opp.battle.filter(x=>e.isCreature(s,x)&&e.card(x).cost===cost);
  const locked=all.filter(x=>protectedFromLeaving(s,q,x,e));
  const unchanged=locked.map(x=>[x.uid,x.incarnation,layers([x])]);
  const match=all.filter(x=>!locked.includes(x));
  const star=x=>e.card(x).starEvolution&&x.under?.length;
  const stay=match.filter(star).flatMap(x=>layers(x.under));
  const order=[...t.ids,...match.flatMap(x=>star(x)?[x.uid]:layers([x]))];
  const checks=match.map(x=>departure(s,q,x.uid,'deck'));
  if(order.length>1)return ()=>{
   for(const [key,incarnation,ids] of unchanged){
    const current=at('battle',key,q);
    assert.ok(current&&current.incarnation===incarnation);
    assert.deepEqual(layers([current]),ids);
   }
   checks.forEach(check=>check());
   // Star evolution moves only the top. The surviving layers may be
   // reconstructed into a creature or sent to the graveyard by state checks.
   for(const uid of stay)assert.ok(layers(s.players[q].battle).includes(uid)||at('grave',uid,q),'missing evolution source '+uid);
   follow('g35_Order',{ids:order});
   stays('deck',order,q);
  };
 }
 if(op==='g60_Kernel'&&id){
  const incarnation=at('battle',id,q).incarnation??0;
  return ()=>{
   for(const kind of ['attack','block'])limit({kind,uid:id,incarnation,player:q,who:p,expires:'start'});
  };
 }
 if(op==='g91_Protect'&&id){
  const ref=id+'@'+(at('battle',id).incarnation??0);
  return ()=>limit({kind:'g91SpellProtection',ref,player:p,who:p,expires:'start'});
 }
 if(op==='g9Number'&&t.family==='ooparts2588')return ()=>{
  log('declare',t.source);
  limit({kind:'g2588ExactExecution',cost:v,player:q,who:p,expires:'start'});
 };
 if(op==='tensaiCost'&&s.active===q){
  const turn=s.turn;
  return ()=>{
   if(s.turn!==turn+1||s.active!==p)return false;
   // The duration expires at the beginning of the controller's turn.
   assert.ok(!s.extLimits?.some(x=>x.controller===p&&x.player===q&&x.cost===v&&['attack','block'].includes(x.kind)));
   log('turn');
  };
 }
 if(op==='g47_Fight'&&id){
  const incarnation=at('battle',id).incarnation;
  return ()=>follow('g47_FightEnemy',{self:{uid:id,incarnation}});
 }
 if(['g47_FightEnemy','g10_Fight','g17_BattleReplace'].includes(op)&&id){
  const swap=op==='g17_BattleReplace';
  const ally=swap?id:t.self?.uid??t.uid,enemy=swap?t.rows.find(x=>x.p===q)?.uid:id;
  const x=at('battle',ally),y=at('battle',enemy,q);
  if(!x||!y||e.power(x,false,s)<=e.power(y,false,s))return;
  const lose=departure(s,q,enemy,'grave');
  return ()=>{
   if(swap)log('battleReplace',x.cardId);
   log('battle');lose();assert.ok(at('battle',ally));
  };
 }
 if(op==='bounceAny'&&id){
  const owner=[p,q].find(i=>at('battle',id,i));
  if(owner!==undefined)return departure(s,owner,id,'hand');
 }
 if(op==='deploy'&&a.origin==='mana'&&at('mana',a.uid)){
  const tapped=at('mana',a.uid).tapped;
  return ()=>{
   log('deploy',a.cardId);log('entryReplace',a.cardId);
   assert.equal(at('mana',a.uid)?.tapped,tapped);
   assert.ok(!at('battle',a.uid));
  };
 }
 if(op==='g47Replace'&&a.choice?.replacement==='strato')return ()=>{
  follow('g47_StrataCards',{rowUid:t.uid,owner:t.owner,p,selected:[],source:a.choice.source});
  assert.ok(at('battle',t.uid,t.owner));
 };
 if(op==='replaceMuku'){
  const turn=s.turn;
  const swap=s.extTasks?.find(x=>x.op==='swapFinish'&&x.old===t.uid&&x.p===p);
  if(swap&&s.leaving?.rows.some(r=>r.uid===t.uid&&r.exchange)){
   const previous=s.g34Muku?.[a.key],incarnation=at('battle',t.uid).incarnation;
   return ()=>{
    assert.equal(s.g34Muku?.[a.key],previous);
    assert.equal(at('battle',t.uid)?.incarnation,incarnation);
    assert.ok(at(swap.origin||'hand',swap.uid));
   };
  }
  return ()=>{assert.equal(s.g34Muku[a.key],turn);assert.ok(at('battle',t.uid))};
 }
 if(op==='replaceUra')return ()=>{
  follow('g24_UraReplace',{uid:t.uid,mode:'leave',selected:[]});
  assert.ok(at('battle',t.uid));
 };
 if(op==='replaceEx'&&a.shield&&s.leaving?.rows.some(x=>x.player===p&&x.uid===t.uid&&x.ex===a.shield)){
  const pay=move('shields','grave',a.shield);
  return ()=>{
   pay();log('exLifeReplace');
   assert.ok(at('battle',t.uid)&&!at('battle',t.uid).exLifeShieldUid);
  };
 }
 if(op==='replaceUncross2555'&&at('battle',a.gear)?.crossedTo?.uid===t.uid){
  const exchange=s.leaving?.rows.find(x=>x.uid===t.uid)?.exchange;
  return ()=>{
   assert.ok(at('battle',t.uid)&&at('battle',a.gear));
   if(exchange){
    assert.equal(s.attack?.attacker,t.uid);
    assert.equal(at('battle',a.gear).crossedTo?.uid,t.uid);
   }else{
    log('uncross');assert.ok(!at('battle',a.gear).crossedTo);
   }
  };
 }
 if(op==='g34_ShidenTransfer2555'&&id)return ()=>{
  log('crossGear');
  assert.deepEqual(at('battle',t.uid).crossedTo,{uid:id,incarnation:v.incarnation});
 };
 // Babylonia asks for the draw replacement before committing the original
 // hand-to-deck choice. Check the preview, then both players at commit.
 if(op==='g45_Babylonia'&&id&&at('hand',id,q)){
  const hand=unchanged('hand',q),[first]=availableTop(opp,1),remaining=ids(opp.hand).filter(x=>x!==id);
  return ()=>{
   if(next().type!=='drawReplacement'&&first){
    assert.deepEqual(ids(opp.hand),[...remaining,first]);
    assert.equal(opp.deck.at(-1).uid,id);
    assert.ok(events('draw').some(x=>x.player===q));
    return;
   }
   hand();follow('drawReplacement',{stage:'replace',player:p});
   assert.equal(next().baseDecision.choices[next().action.choice].value,id);
   assert.ok(next().replacementSources.some(x=>x.uid===t.uid));
  };
 }
 if(op==='replaceDraw'&&a.replace&&t.baseDecision?.task?.op==='g45_Babylonia'){
  const preview=[...ids(own.hand),...availableTop(own,2)];
  return ()=>{
   follow('drawReplacement',{stage:'discard',player:p});
   assert.deepEqual(ids(next().cards),preview);
  };
 }
 if(op==='discardDraw'&&t.baseDecision?.task?.op==='g45_Babylonia'&&at('hand',a.uid)){
  const key=t.baseDecision.choices[t.action.choice].value;
  const discard=move('hand','grave',a.uid),put=move('hand','deck',key,q);
  const draw=top(2),other=move('deck','hand',availableTop(opp,1)[0],q);
  if(draw)return ()=>{
   discard();put();draw();other();
   assert.equal(opp.deck.at(-1).uid,key);
  };
 }

 if(op==='modes'&&t.remaining===1&&v===2&&t.selected?.[0]===2){
  // These modes are legal even when both copies will find no target.
  if(t.family==='ater'&&own.entryLimitThisTurn&&own.enteredThisTurn>=1){
   const grave=unchanged('grave'),field=unchanged('battle');
   return ()=>{grave();field();assert.notEqual(next().op,'revive')};
  }
  if(t.family==='mirage'&&s.players.every(x=>x.battle.length===0)){
   const mine=unchanged('shields'),theirs=unchanged('shields',q);
   return ()=>{mine();theirs();assert.notEqual(next().op,'shieldCreature')};
  }
 }
 if(op==='skipEffect'&&t.effect==='bounceOptional'){
  const fields=[unchanged('battle'),unchanged('battle',q)];
  return ()=>{log('skip');fields.forEach(check=>check())};
 }
 if(v!==null)return;
 if(op==='g9Kaku'){
  const commit=s.extTasks.find(x=>x.op==='g19BeforeCommit');
  if(!commit?.uids.length)return;
  const repeat=s.extTasks[0].op===op,keys=[...commit.uids];
  const check=repeat?unchanged('shields',q):many('shields','hand',keys,q);
  return ()=>{
   check();assert.equal(events('play').length,0);
   if(repeat){
    follow(op,{p});
    assert.deepEqual(s.extTasks[0].uids,keys);
   }else log('break');
  };
 }
 if(op==='g10_Fight'&&at('battle',t.uid))return ()=>{
  assert.ok(at('battle',t.uid));assert.equal(events('battle').length,0);
 };
 if(op==='g27_WestUse'&&t.ids.length===1)return move('deck','hand',t.ids[0]);
 if(op==='g19Dran'){
  const shields=unchanged('shields');
  return ()=>{shields();follow('g19SelectDeploy',{p,mecha:true,max:3,origin:'hand'})};
 }
 if(op==='g28_Execute'&&t.origins?.length===1&&t.origins[0]==='hand'){
  const hand=unchanged('hand'),remaining=s.extTasks.filter(x=>x.op==='g28_Mode').length;
  return ()=>{
   hand();assert.equal(events('gaiaSummon').length,0);
   if(remaining)follow(op,{uid:t.uid});
   else assert.notEqual(next().uid,t.uid);
  };
 }
 if(op==='g20Shuffle'&&!t.selected.length){
  const finish=s.extTasks?.[0],deck=unchanged('deck',t.owner);
  const grave=ids(s.players[t.owner].grave);
  return ()=>{
   deck();stays('grave',grave,t.owner);
   assert.equal(events('shuffleGrave').length,0);
   if(finish?.op==='finishSpell'&&finish.source===t.source)
    assert.equal(at('grave',finish.uid,finish.p)?.cardId,t.source);
  };
 }
 const skipped={
  g13_JagaRevive:['grave',p],g13_Borrow:['grave',q],g19SelectDeploy:[t.origin,p],
  g49_Deploy:[t.origin,p],g19SheketAttack:['battle',q],g1_Sky:['battle',q],
  g19Yobi:['deck',p],g21MinoAttack:['mana',p],g36Recover:['mana',p],
  g48_Pakrio:['hand',q],g34_Mill:['deck',t.opponent?q:t.owner??p],g50_DuelPut:[t.origin,p]
 }[op];
 if(skipped?.[0]){
  const check=unchanged(...skipped);
  return ()=>{
   check();assert.notDeepEqual(next(),t);
   if(op==='g1_Sky')follow('g1_SkyDeploy',{uid:t.uid});
   if(op==='g48_Pakrio')assert.equal(events('shield').length,0);
  };
 }
}
