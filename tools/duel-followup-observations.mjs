import assert from 'node:assert/strict';
import {protectedFromLeaving,departure} from './duel-resolution-observations.mjs';

const ids=xs=>xs.map(x=>x.uid);
const uid=v=>v?.uid??v;
const live=x=>!x.sealed&&!x.faceDown;
const inList=(op,list)=>list.split(' ').includes(op);

// A move may include several automatic steps. Capture the objects before
// resolution and use the continuation only to distinguish the applicable rule.
export function followupExpectation(s,a,e){
 const d=s.decision,t=d?.task??{},op=t.op??a.kind,v=d?.choices?.[a.choice]?.value;
 const p=t.p??a.player,q=1-p,source=t.source??d?.source??a.cardId;
 const id=uid(v)??a.uid??a.shield,turn=s.turn,start=s.log.length;
 const zone=(z,i=p)=>s.players[i][z]??[];
 const at=(z,k,i=p)=>zone(z,i).find(x=>x.uid===k);
 const own=k=>at('battle',k),enemy=k=>at('battle',k,q);
 const watch=(i,fn)=>zone('battle',i).some(x=>live(x)&&fn(e.effectiveCard(x,s),x));
 const events=()=>s.log.slice(start);
 const has=(type,i,card)=>events().some(x=>x.type===type&&(i===undefined||x.player===i)&&(!card||x.cardId===card));
 const next=()=>s.decision?.task??s.decision??{};
 const follow=(name,i=p)=>{
  const n=next();
  assert.equal(n.op,name);
  assert.equal(n.p,i);
  assert.equal(n.source,source);
  return n;
 };
 const move=(from,to,k,i=p)=>{
  const x=at(from,k,i);
  assert.ok(x,op+' missing '+from+' '+k);
  const card=x.cardId;
  return ()=>{
   assert.equal(at(to,k,i)?.cardId,card,op+' expected '+k+' in '+to);
   assert.ok(!at(from,k,i));
  };
 };
 const keep=(z,k,i=p)=>{
  const x=at(z,k,i);
  assert.ok(x);
  const {cardId,incarnation,zoneSerial}=x;
  return ()=>{
   const y=at(z,k,i);
   assert.equal(y?.cardId,cardId);
   assert.equal(y.incarnation,incarnation);
   assert.equal(y.zoneSerial,zoneSerial);
  };
 };
 const same=(z,i=p)=>{
  const list=ids(zone(z,i));
  return ()=>assert.deepEqual(ids(zone(z,i)),list,op+' changed '+z);
 };
 const taskRef=(name,k,i=p)=>()=>{
  const n=follow(name,i);
  assert.equal(n.target??n.uid,k);
 };
 // Repeated modes can legally resolve without a deployment when the
 // per-turn limit was already reached before selecting the second mode.
 if(t.remaining===1&&t.selected?.[0]===v){
  const seat=s.players[p];
  const capped=seat.entryLimitThisTurn&&seat.enteredThisTurn>=1||
   seat.enteredThisTurn>=2&&watch(q,c=>c.id==='dm25rp4-012');
  if(capped&&(op==='g9FireModes'&&v===0||op==='modes'&&t.family==='ater'&&v===2)){
   const unchanged=same(op==='modes'?'grave':'hand'),field=same('battle'),count=seat.enteredThisTurn;
   return ()=>{
    unchanged();field();
    assert.equal(s.players[p].enteredThisTurn,count);
    assert.notEqual(next().op,op==='modes'?'revive':'execute');
   };
  }
 }
 if(op==='g29_LandPick'&&id&&t.ids.includes(id)&&at('deck',id)&&t.ids.length>2){
  const deploy=move('deck','battle',id),rest=t.ids.filter(k=>k!==id);
  return ()=>{deploy();assert.deepEqual(follow('g29_Order').ids,rest);};
 }
 if(op==='g159C_JBig'&&t.entries[v]?.task?.op==='g159C_TapEnemies'){
  const targets=zone('battle',q).filter(x=>live(x)&&e.isCreature(s,x)).map(x=>x.uid);
  if(targets.length)return ()=>{for(const k of targets)assert.ok(enemy(k)?.tapped);};
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.length===1&&t.defs[0].op==='ShieldTop'&&
    t.defs[0].n===2&&t.defs[0].g779Simultaneous&&zone('deck').length>2){
  const cards=zone('deck').slice(0,2).map(x=>move('deck','shields',x.uid));
  return ()=>{
   for(const check of cards)check();
   assert.equal(events().filter(x=>x.player===p&&x.type==='shieldAdd'&&x.cardId===source).length,2);
  };
 }
 if(op==='g34_GoldShield2688'&&v?.group&&v.refs.length===1){
  const chosen=[...(t.selected??[]),v];
  if(chosen.length===1&&zone('shields',q).length>=2){
   const unchanged=same('shields',q);
   return ()=>{unchanged();assert.deepEqual(follow(op).selected,chosen);};
  }
  if(chosen.length===2&&chosen.every(r=>r.refs.length===1&&e.card(at('shields',r.group,q)).type==='creature')){
   const keys=chosen.map(r=>r.group),checks=keys.map(k=>move('shields','g34Holding',k,q));
   return ()=>{
    for(const check of checks)check();
    const n=follow('g34_NightmareOrder1651');
    assert.equal(n.owner,q);
    assert.deepEqual(ids(n.remaining),keys);
    for(const r of n.remaining)assert.equal(at('g34Holding',r.uid,q).zoneSerial,r.serial);
   };
  }
 }
 if(op==='g34_NightmareOrder1651'&&t.owner===q&&v?.p===q&&at('g34Holding',id,q)){
  const deploy=move('g34Holding','battle',id,q),rest=t.remaining.filter(x=>x.uid!==id);
  const held=keep('g34Holding',id,q);
  return ()=>{
   if(next().op==='g34_Put'&&next().target===id){
    held();
    assert.equal(follow('g34_Put',q).origin,'grave');
    assert.equal(at('g34Holding',id,q).zoneSerial,v.serial);
    return;
   }
   deploy();
   if(rest.length)assert.deepEqual(follow(op).remaining,rest);
   else assert.notEqual(next().op,op);
  };
 }
 // The entry trigger still resolves after Black Bean moves Casablanca to mana.
 if(op==='g34_Select'&&t.deploy&&t.origin==='grave'&&t.n===1&&at('grave',id)?.cardId==='dm24bd5-010'&&
    watch(q,c=>c.id==='dmrp05-009')&&zone('deck').length){
  const ramp=move('deck','mana',zone('deck')[0].uid),relocate=move('grave','mana',id);
  return ()=>{
   if(!has('leave',p,'dm24bd5-010'))return false;
   relocate();ramp();
   assert.ok(!own(id));
  };
 }
 if(op==='g27_Recover'&&id&&t.selected?.length===2&&watch(q,c=>c.g44Apul||c.g1743ManaStay)){
  const checks=[...t.selected,id].map(k=>keep('mana',k));
  return ()=>{for(const check of checks)check();assert.ok(has('recover',p,source));};
 }
 if(op==='g20Shuffle'&&v===null&&t.owner===p&&t.selected?.length&&watch(q,c=>c.g44Apul)){
  const checks=t.selected.map(k=>keep('grave',k));
  return ()=>{for(const check of checks)check();assert.ok(has('shuffleGrave',p,source));};
 }
 if(op==='g17_TermMana'&&v===true&&zone('mana').length&&zone('deck').length>zone('mana').length){
  const dest=s.players.some((_,i)=>watch(i,c=>c.deckRedirect))?'grave':'mana';
  const checks=zone('deck').slice(0,zone('mana').length).map(x=>move('deck',dest,x.uid));
  return ()=>{for(const check of checks)check();};
 }
 if(op==='g34_Ramp'&&Number.isInteger(v)&&v>0&&v<=zone('deck').length&&
    s.players.some((_,i)=>watch(i,c=>c.deckRedirect))){
  const checks=zone('deck').slice(0,v).map(x=>move('deck','grave',x.uid));
  return ()=>{for(const check of checks)check();};
 }
 if(op==='g35_Custom'&&t.name==='copyEntry'&&t.copy==='dm26ex4-092'&&
    t.entries?.[v]?.effect==='entry'&&!own(t.uid)&&at('hand',t.uid)){
  // The creature that would fight is no longer in play. A second copy
  // with a different physical ID must not take its place.
  const hand=keep('hand',t.uid),mine=same('battle'),theirs=same('battle',q);
  const queue=s.pendingEffects.map(x=>x.effectId);
  return ()=>{
   hand();mine();theirs();
   assert.notEqual(s.decision?.type,'fight');
   assert.deepEqual(s.pendingEffects.map(x=>x.effectId),queue);
  };
 }
 if(inList(op,'g14_ReturnMana g17_ReturnMana g2_ReturnCreature g8_ArshuReturn')&&at('mana',id)&&
    watch(q,c=>c.g44Apul||c.g1743ManaStay))return keep('mana',id);
 if(op==='g10_Cougar'&&t.uids?.includes(id)&&!s.players.some((_,i)=>watch(i,c=>c.deckRedirect))){
  const checks=t.uids.map(k=>move('deck',k===id?'hand':'mana',k));
  return ()=>{for(const check of checks)check();};
 }
 if(op==='g10_RevDeclare'&&v===true&&at('hand',t.uid)){
  const held=keep('hand',t.uid);
  return ()=>{
   assert.ok(has('revolutionZero',p,source));
   assert.ok(!s.g10RevDeclarations?.some(x=>x.uid===t.uid));
   if(has('gaiaSummon',p,source)){
    assert.ok(!at('hand',t.uid)&&own(t.uid)?.cardId===source);
   }else if(!has('play',p,source))held();
  };
 }
 if(op==='g12Loss'&&v?.kind==='diehard'&&own(id)){
  const paid=move('battle','grave',id);
  return ()=>{paid();assert.ok(has('lossReplace',p)&&has('noLose',p));};
 }
 if(op==='g35_Custom'&&t.name==='gerachoSwap'&&own(t.uid)&&at('grave',id)){
  const out=move('battle','grave',t.uid),into=move('grave','battle',id);
  return ()=>{if(next().op!=='g34_Target')return false;out();into();assert.equal(next().uid,id);assert.equal(next().p,p);};
 }
 if(op==='g34_Execute'&&v?.uid&&at(v.origin,id)){
  const hold=keep(v.origin,id);
  return ()=>{if(next().op!=='g34_Put'||next().source!==source)return false;
   const put=follow('g34_Put');assert.equal(put.target,id);assert.equal(put.origin,v.origin);assert.equal(put.face??0,v.face??0);hold();};
 }
 if(op==='g34_Offer'&&v&&t.defs?.[0]?.op==='RevealMove514'&&t.defs[0].to==='battle'&&watch(q,c=>c.g35Role==='pp')){
  const target=t.defs[0].target;
  if(at('deck',target)){
   const ramp=move('deck','mana',target);
   return ()=>{if(!has('entryReplace'))return false;ramp();};
  }
 }
 if(op==='g40_ShieldPick'&&v&&t.n===1&&at('shields',v)&&s.pendingEffects?.some(x=>x.source===source)){
  const take=move('shields','hand',v);
  return ()=>{if(next().op!==op)return false;take();assert.deepEqual(follow(op).selected,[]);};
 }
 if(op==='g84_Pick'&&v&&t.ids.length===1&&at('deck',v)&&!e.canEnterCreature(s,p,e.card(at('deck',v)),{origin:'deck',execution:false})){
  const deck=same('deck');
  return ()=>{deck();assert.ok(!own(v));assert.ok(!s.players[p].g34Protected?.includes(v));};
 }
 if(op==='g34_ShieldEnter2613'&&v&&t.selected?.length===2&&at('hand',t.uid)&&watch(q,c=>c.name.startsWith('奇石 ミクセル'))){
  const bottom=move('hand','deck',t.uid),paid=[...t.selected,v].map(x=>x.uid);
  const exposed=()=>zone('shields').flatMap(x=>[x,...x.shieldStack??[]]);
  return ()=>{if(!has('leave',p,source))return false;
   bottom();assert.equal(zone('deck').at(-1).uid,t.uid);assert.ok(has('shieldDown',p));
   assert.equal(new Set(paid).size,3);
   for(const uid of paid)assert.equal(exposed().find(x=>x.uid===uid)?.faceUp,false);
  };
 }
 if(op==='g13_Murder'&&v&&at('hand',v,q)){
  const discarded=move('hand','grave',v,q),card=at('hand',v,q).cardId;
  return ()=>{
   if(next().op==='discardChosen'||!has('discard',q,card))return false;
   discarded();
  };
 }
 if(op==='g13_BellaMode'&&v==='discard')return ()=>{if(has('discard',q))return false;follow('discardChosen',q);};
 if(op==='g13_Use'&&v===null&&at('deck',t.uid)){
  const put=move('deck','battle',t.uid);
  return ()=>{
   if(next().op!=='g13_Order')return false;
   put();follow('g13_Order');
  };
 }
 if(inList(op,'g12Mechade g17_TouchDeploy')&&v&&at('mana',id)){
  const put=move('mana','battle',id);
  return ()=>{if(!own(id))return false;put();};
 }
 if(op==='g17_Touch'&&enemy(id)){
  const send=move('battle','mana',id,q);
  return ()=>{if(next().op!=='g17_TouchDeploy')return false;send();follow('g17_TouchDeploy');};
 }
 if(inList(op,'g1_SkyDeploy g26_Deploy')&&v){
  const origin=op==='g1_SkyDeploy'?'mana':'hand';
  if(!at(origin,id))return;
  const held=keep(origin,id);
  return ()=>{
   if(next().op!=='putCreature')return false;
   const n=follow('putCreature');
   assert.equal(n.uid,id);assert.equal(n.origin,origin);held();
  };
 }
 if(op==='g20GioBase'&&own(id)&&at('hand',t.uid)){
  const put=move('hand','battle',t.uid);
  return ()=>{
   if(!has('evolve',p))return false;
   put();assert.ok(!own(id)&&own(t.uid).under?.some(x=>x.uid===id));
  };
 }
 if(op==='g20Deploy'&&v===false&&at('g20Holding',t.uid)){
  const put=move('g20Holding','battle',t.uid);
  return ()=>{if(s.decision?.type!=='entryOrder')return false;put();};
 }
 if(op==='g23_Purin'&&v===true&&own(t.uid))return move('battle','extra',t.uid);
 if(op==='g26_End'&&v===true&&zone('deck').length>=2){
  const checks=ids(zone('deck').slice(0,2)).map(k=>move('deck','mana',k));
  return ()=>{if(has('deckReplace'))return false;for(const check of checks)check();};
 }
 if(op==='g28_ExecuteBase'&&v===null&&at('hand',t.uid)){
  const put=move('hand','battle',t.uid);
  return ()=>{if(next().op!=='g28_Execute')return false;put();follow('g28_Execute');};
 }
 if(op==='g22Speed'&&own(id))return ()=>assert.ok(own(id)?.gospelSpeed);
 if(inList(op,'g9Hime g37Yobirin g19Untap g5TapThree')&&v){
  const who=op==='g5TapThree'?q:p,x=at('battle',id,who);
  if(!x||x.tapped!==(op==='g19Untap'))return;
  const spell=op==='g37Yobirin'&&e.playFaces(e.card(source))[1];
  const prohibited=spell&&!e.canCastSpell(s,p,spell,'battle');
  return ()=>{
   if(op==='g37Yobirin'&&s.turn!==turn){
    assert.ok(has('play',p,source)&&has('turn',q));assert.ok(own(id)?.tapped);return;
   }
   if(s.turn!==turn||!at('battle',id,who))return false;
   if(op==='g5TapThree'&&next().op===op){
    assert.deepEqual(follow(op).uids,[...t.uids,id]);
    assert.equal(at('battle',id,who).tapped,false);
    return;
   }
   if(op==='g19Untap'&&next().op===op&&next().selected?.length)return false;
   assert.equal(at('battle',id,who).tapped,op!=='g19Untap');
   if(op==='g37Yobirin'){
    if(prohibited){assert.ok(!has('play',p,source)&&at('battle',t.uid)?.cardId===source);}
    else assert.ok(has('play',p,source));
   }
  };
 }
 if(op==='g7Select'&&v&&at('deck',id)){
  const hold=move('deck','g7Holding',id);
  return ()=>{if(next().op!=='g7Held')return false;hold();follow('g7Held');};
 }
 if(op==='g7VolShield'&&v===true&&zone('deck').length&&s.players.some((_,i)=>watch(i,c=>c.deckRedirect))){
  const milled=move('deck','grave',zone('deck')[0].uid);
  return ()=>{if(!has('deckReplace',p))return false;milled();};
 }
 if(op==='g34_HeldNext2578'&&v&&at('g34Holding',id)){
  const held=keep('g34Holding',id);
  return ()=>{if(next().op!=='g34_Put')return false;held();assert.equal(follow('g34_Put').target,id);};
 }
 if(op==='g34_TopElementSpell2583'&&v?.mode==='element'&&at('deck',t.target)){
  const held=keep('deck',t.target);
  return ()=>{if(next().op!=='g34_Put')return false;held();assert.equal(follow('g34_Put').target,t.target);};
 }
 if(op==='g34_Draw'&&v===1&&t.n===1&&zone('deck').length){
  const take=move('deck','hand',zone('deck')[0].uid);
  return ()=>{if(!has('draw',p))return false;take();};
 }
 if(op==='g34_Draw'&&Number.isInteger(v)&&v>0)return ()=>{
  if(s.decision?.type!=='drawReplacement')return false;
  assert.equal(s.decision.action.choice,a.choice);
  assert.equal(s.decision.action.player,p);
 };
 if(op==='g34_Break497'&&at('shields',id,q)){
  const broken=move('shields','hand',id,q);
  return ()=>{if(next().op!==op||!has('break'))return false;broken();follow(op);};
 }
 if(op==='g34_FightBuff241'&&own(id)&&t.power&&!t.powerMultiplier&&!t.grant){
  const old=own(id).powerModifiers?.length??0;
  return ()=>{
   if(!own(id)||s.turn!==turn)return false;
   assert.ok(own(id).powerModifiers.slice(old).some(x=>x.amount===t.power));
  };
 }
 if(op==='g34_HandCycle460'&&v===true&&t.mode==='all'&&t.to==='grave'&&t.fixedDraw&&zone('deck').length>=t.fixedDraw){
  const checks=[...ids(zone('hand')).map(k=>move('hand','grave',k)),...ids(zone('deck').slice(0,t.fixedDraw)).map(k=>move('deck','hand',k))];
  return ()=>{if(!has('draw',p))return false;for(const check of checks)check();};
 }
 if(op==='g34_GraveSpell594'&&at('grave',id)){
  const cast=move('grave','deck',id);
  return ()=>{if(!has('gaiaSummon',p)||!at('deck',id))return false;cast();};
 }
 if(op==='g38_Esmer'&&at('shields',id)&&watch(q,c=>c.ningyo))return move('shields','grave',id);
 if(op==='g38_TeaReturn'&&at('shields',id))return move('shields','hand',id);
 if(op==='g38_TrialCost'&&Number.isInteger(v))return ()=>{
  assert.ok(has('trial',p)&&has('reveal'));
 };
 if(op==='g45_ManaSpell'&&v&&at('mana',id)){
  const cast=move('mana','grave',id),spell=at('mana',id).cardId;
  return ()=>{
   if(!has('gaiaSummon',p))return false;
   if(next().op==='g45_BruceRevive'){
    assert.equal(next().uid,id);assert.equal(next().source,spell);
    assert.ok(!at('mana',id)&&!at('grave',id)&&s.extSpells.some(x=>x.caster===p&&x.inst.uid===id&&x.inst.cardId===spell));
    return;
   }
   cast();
  };
 }
 if(op==='g45_WozNext'&&v&&at('grave',id)){
  const cast=move('grave','deck',id);
  return ()=>{if(!has('gaiaSummon',p)||!at('deck',id))return false;cast();};
 }
 if(op==='g49_HumptyCost'&&Number.isInteger(v))return ()=>assert.equal(follow('g49_HumptyDestroy',t.controller).discardedCost,v);
 if(op==='g50_HandDragon'&&v&&at('hand',id))return taskRef('g50_Deploy',id);
 if((op==='g48_Mercury'||op==='g32_ComplexAttack'&&watch(q,c=>c.handEntryOnly))&&own(t.uid)?.under?.some(x=>x.uid===id)){
  const top=t.uid,remaining=ids(own(top).under).filter(k=>k!==id);
  return ()=>{
   assert.ok(at('grave',id));assert.ok(own(top));
   assert.deepEqual(ids(own(top).under??[]),remaining);
  };
 }
 // Declining an optional payment must not consume the relevant cards.
 // If a later effect changes that zone, let its combined rule handle it.
 if(v===null&&a.kind==='extended'){
  const skipped={
   g1_ManaHand:['mana','hand'],g2_Aqua:['hand','battle'],g12Mechade:['mana','battle'],
   g13_FootRecover:['hand'],g14_Prison:['hand'],g15_LightEvolution:['hand','battle'],
   g16Deathmatch:['battle'],g17_Terminal:['mana'],g17_TouchDeploy:['mana','battle'],
   g18_Mekraid:['deck','battle'],g19MekraidLook:['battle'],g19SheketDraw:['deck','hand'],
   g19Shield:['shields','deck'],g24_Loot:['deck','hand'],g27_RaidPick:['battle'],
   g34_DiscardDraw:['hand'],g34_Smash320:['battle'],g36DNA:['shields','deck'],
   g37Smoke:['battle'],g37Hogan:['battle'],g37Watergate:['hand'],g38_LandFight:['battle'],
   g40_Fiona:['mana'],g42_MinoAttack:['battle'],g48_Emeral:['shields','hand'],
   g48_Mercury:['grave'],g49_Deploy:['battle'],g50_Battle:['battle'],
   g7VolDeath:['hand','battle'],revive:['grave','battle']
  }[op];
  if(skipped){
   const snapshots=skipped.map(z=>[z,ids(zone(z))]);
   const taps=op==='g37Smoke'?zone('battle').map(x=>[x.uid,x.tapped]):null;
   return ()=>{
    if(next()===t||s.decision===d)return false;
    for(const [z,list] of snapshots)assert.deepEqual(ids(zone(z)),list);
    if(taps)assert.deepEqual(zone('battle').map(x=>[x.uid,x.tapped]),taps);
    if(inList(op,'g16Deathmatch g50_Battle g38_LandFight'))assert.ok(!has('battle'));
    if(inList(op,'g42_MinoAttack g34_Smash320 g37Smoke'))assert.ok(!has('play',p,source));
   };
  }
  if(op==='g15_Rune'){
   const deck=same('deck');
   return ()=>{if(next().op!=='execute')return false;deck();assert.equal(follow('execute').origin,'grave');};
  }
  if(op==='g15_LightSeed'){
   const field=same('battle');
   return ()=>{if(has('play',p)||has('evolve',p))return false;field();assert.ok(!has('gaiaSummon',p));};
  }
  if(op==='g1_Orugate'||op==='g48_MercuryBounce'&&!t.selected?.length){
   const field=same('battle',q),hand=same('hand',q);
   return ()=>{field();hand();assert.ok(!has('leave',q));};
  }
  if(op==='g37Yobirin'||op==='g2_End'||op==='g13_Lord'){
   const field=same('battle'),target=own(t.uid),grave=same('grave');
   return ()=>{
    assert.ok(!has('play',p,source)&&!has('gaiaSummon',p,source));
    if(op==='g37Yobirin'){assert.ok(target&&own(t.uid));field();}
    if(op==='g13_Lord')grave();
    if(op==='g2_End'){assert.ok(!has('leave',q)&&!has('draw',p));field();}
   };
  }
  if(op==='g1_Skip')return ()=>{assert.ok(!has('skipTurn'));assert.equal(s.turn,turn);assert.notEqual(s.decision,d);};
  if(op==='g34_SelfSacrifice407'&&own(t.uid))return keep('battle',t.uid);
  if(op==='g35_Custom'&&t.name==='galaxyHand'){
   const hand=same('hand'),shields=same('shields');
   return ()=>{hand();shields();};
  }
  if(op==='g28_Execute'){
   const field=same('battle');
   return ()=>{field();assert.ok(!has('gaiaSummon',p)&&!has('play',p));};
  }
  if(op==='g38_Party'&&!t.selected.length){
   const field=ids(zone('battle',q));
   return ()=>{assert.deepEqual(ids(zone('battle',q)),field);assert.notEqual(next()?.op,'g38_PartySend');};
  }
  if(op==='g38_Party')return ()=>assert.deepEqual(follow('g38_PartySend',q).selected,t.selected);
  if(op==='g50_HadoukSuper')return ()=>assert.ok(follow('g50_OrderBottom').ids.length);
  if(op==='g50_Egg'){
   const pool=ids(zone('deck')).sort(),hand=same('hand');
   return ()=>{assert.deepEqual(ids(zone('deck')).sort(),pool);hand();};
  }
  if(op==='g7ValSelect'&&!t.selected?.length||op==='g21Shutter'&&!t.selected?.length){
   const field=same('battle',q);
   return ()=>{field();assert.ok(!has('leave',q));};
  }
  if(op==='g20Shuffle'&&!t.selected?.length){
   // A just-finished spell may enter the grave even when no card was picked.
   const kept=zone('grave',t.owner).map(x=>keep('grave',x.uid,t.owner)),deck=ids(zone('deck',t.owner));
   const finish=s.extTasks?.[0];
   return ()=>{
    for(const check of kept)check();
    const returned=finish?.op==='finishSpell'&&finish.p===t.owner&&at('deck',finish.uid,t.owner);
    assert.deepEqual(ids(zone('deck',t.owner)),returned?[...deck,finish.uid]:deck);
    assert.ok(!has('shuffleGrave'));
    if(finish?.op==='finishSpell'&&finish.source===source)
     assert.ok(['deck','grave','mana','hand'].some(z=>at(z,finish.uid,finish.p)?.cardId===source));
   };
  }
 }
 if(op==='g28_Balance'&&v===0&&!zone('battle',q).some(x=>e.isCreature(s,x)))return same('battle',q);
 if(op==='g33_Mirror'&&v===true&&!zone('shields').length){
  const deck=same('deck');return ()=>{deck();assert.equal(zone('shields').length,0);};
 }
 if(op==='g19Held'&&own(id)&&at('g19Holding',t.uid)){
  const put=move('g19Holding','battle',t.uid),bounce=move('battle','hand',id);
  return ()=>{
   if(next().op==='g22Replace'){
    const entry=s.g22Entries?.find(x=>x.inst.uid===t.uid);
    assert.equal(next().entryUid,t.uid);assert.equal(entry?.baseUid,id);
    assert.equal(entry.p,p);assert.equal(entry.options.origin,'deck');
    assert.ok(!at('g19Holding',t.uid)&&own(id));return;
   }
   if(!has('gNeoReplace',p)||!has('evolve',p))return false;
   put();bounce();assert.ok(!own(t.uid).under?.length);
  };
 }
 if(op==='g40_Orzekia'&&own(id)&&own(t.uid)){
  const paid=move('battle','grave',id);
  return ()=>{if(!has('leave',p))return false;paid();};
 }
 if(op==='g45_Dinner'&&own(id)&&v?.cost!==undefined){
  const paid=move('battle','grave',id);
  return ()=>{if(!has('leave',p))return false;paid();};
 }
 if(op==='g34_Custom'&&t.name==='alternative'&&t.role==='zero'&&t.stage==='destroy'&&t.selected?.length===2&&v){
  const checks=[...t.hand.map(k=>move('hand','grave',k)),...[...t.selected,v].map(k=>move('battle','grave',k))];
  return ()=>{
   if(!has('finish')||!has('play',p,source))return false;
   assert.equal(t.hand.length,3);
   for(const check of checks)check();
   assert.equal(zone('deck').length,0);
  };
 }
 if(op==='g35_Custom'&&t.name==='alternative'&&v===null&&at('hand',t.uid)){
  const put=move('hand','battle',t.uid);
  return ()=>{if(!has('play',p,source))return false;put();};
 }
 if(op==='g35_Custom'&&t.name==='galaxyShield'&&at('shields',id)?.faceUp&&e.card(at('shields',id)).type==='castle'){
  const check=move('shields','grave',id);
  return ()=>{if(next().op!==op)return false;check();follow(op);};
 }
 if(op==='g35_Custom'&&t.name==='punisher'&&at('hand',id)){
  const check=move('hand','mana',id),card=at('hand',id).cardId;
  return ()=>{if(!has('trigger',p,card)||s.extSpells?.some(x=>x.inst.uid===id))return false;check();};
 }
 if(op==='g35_Custom'&&t.name==='copyEntry'&&t.copy==='promoy19-014'&&zone('deck').length){
  const ramp=move('deck','mana',zone('deck')[0].uid);
  return ()=>{assert.ok(has('ramp',p));ramp();};
 }
 if(op==='g35_Custom'&&t.name==='freedomBottom'&&v?.uid){
  const top=zone('battle',v.p).find(x=>x.under?.some(y=>y.uid===id));
  if(top)return ()=>{
   assert.equal(zone('deck',v.p).at(-1)?.uid,id);
   assert.ok(!at('battle',top.uid,v.p)?.under?.some(x=>x.uid===id));
  };
 }
 if(op==='g35_Custom'&&t.name==='infinityPick'&&at('deck',id)){
  const spell=at('deck',id).cardId;
  return ()=>{
   if(!has('trigger',p,spell))return false;
   assert.ok(!at('deck',id));assert.ok(s.extSpells?.some(x=>x.inst.uid===id));
  };
 }

 // Destruction is redirected by the target's own text. A leave lock takes
 // precedence over selecting the destination, even in a batch.
 const leave=(i,k,to,destroy=true)=>{
  const x=at('battle',k,i);
  if(!x)return;
  const c=e.effectiveCard(x,s);
  if(live(x)&&(protectedFromLeaving(s,i,x,e)||s.g26Extreme?.[i]||
    c.g34Role==='perfect'&&e.power(x,false,s)>0||c.g32Complex&&(x.under?.length??0)<8))
   return keep('battle',k,i);
  if(live(x)&&!x.exLifeShieldUid&&!(c.gNeo&&x.under?.length)){
   if(c.g34Omega)to='hand';
   else if(to==='grave'&&destroy){
    if(c.caddy||c.destroyToMana||c.death==='mana')to='mana';
    if(c.death==='hand')to='hand';
   }
  }
  return departure(s,i,k,to);
 };
 const all=checks=>checks.length&&checks.every(Boolean)?()=>{for(const check of checks)check();}:undefined;
 if(inList(op,'g85_Strike g3_Minus g24_Minus powerMinus')&&enemy(id)){
  const x=enemy(id),n=x.powerModifiers?.length??0;
  const amount=op==='g85_Strike'?t.amount:op==='g3_Minus'?-Infinity:-t.amount;
  if(op==='g85_Strike'&&amount<0&&e.power(x,false,s)+amount>0){
   const held=keep('battle',id,q);
   return ()=>{held();assert.equal(enemy(id).powerModifiers[n]?.amount,amount);};
  }
  const c=e.effectiveCard(x,s);
  if(op==='g24_Minus'&&c.g34Omega&&e.power(x,false,s)+amount<=0)return leave(q,id,'grave');
  if((c.caddy||c.death==='mana')&&(op==='powerMinus'||e.power(x,false,s)+amount<=0))
   return leave(q,id,'grave');
 }
 if(inList(op,'destroyCost destroyPower')&&enemy(id)){
  const c=e.effectiveCard(enemy(id),s);
  if(c.g34Omega||c.death==='hand')return leave(q,id,'grave');
 }
 // Dead Damned moves the target directly, without destroying it.
 if(op==='g2_DamdTo'&&v==='grave')return leave(q,t.target,v,false);
 if(op==='g34_Custom'&&t.name==='opponentExtreme'&&own(id))return leave(p,id,t.to);
 if(op==='g34_EachPlayer459'&&v?.uid&&t.index===1&&t.to==='grave')
  return all([...t.selected,v].map(r=>leave(r.p,r.uid,t.to)));
 if(inList(op,'g37ChoTargets g37Bounce g50_HadoukPick')&&Array.isArray(t.selected)){
  const list=v?[...t.selected,id]:t.selected,check=all(list.map(k=>leave(q,uid(k),op==='g37Bounce'?'hand':'grave')));
  if(check)return ()=>{if(next().op===op)return false;check();};
 }
 if(op==='g34_Select'&&t.origin==='battle'&&v?.uid&&t.to&&t.rows){
  const check=all([...t.rows,v].map(r=>leave(r.p,r.uid,t.to)));
  if(check)return ()=>{if(next().op===op)return false;check();};
 }
 if(op==='g38_PartySend'&&own(id)&&e.effectiveCard(own(id),s).g34Omega)return leave(p,id,'hand');
 const pendingMoves={
  g1_Sky:[q,id,'mana'],g1_KiinaryBounce:[q,t.target,'hand'],g8_SavakShield:[q,t.target,'shields'],
  g34_SelfSacrifice407:[p,t.uid,'grave']
 };
 if(v&&Object.hasOwn(pendingMoves,op)){
  const [i,k,z]=pendingMoves[op];
  if(at('battle',k,i)){
   const held=keep('battle',k,i);
   return ()=>{
    if(!s.leaving)return false;
    held();assert.ok(s.leaving.rows.some(r=>r.player===i&&r.uid===k&&r.to===z));
    if(op==='g8_SavakShield')assert.ok(at('shields',id,i));
   };
  }
 }


 // Replacement costs are reserved until the whole batch is decided. A
 // failed exchange spends nothing. Zero power is checked again after saving.
 const row=s.leaving?.rows.find(r=>r.player===p&&r.uid===d?.uid);
 if(row&&own(d.uid)){
  const target=d.uid,body=own(target),saved=keep('battle',target);
  const plan=()=>s.leaving?.rows.find(r=>r.player===p&&r.uid===target)?.plan;
  if(row.exchange&&inList(op,'leaveMana replaceSavak')){
   const unchanged=all(['hand','mana','shields','battle'].map(z=>same(z)));
   return ()=>{if(s.leaving)return false;saved();unchanged();};
  }
  if(op==='godLeave'&&a.uid===target&&body.godLinks?.length){
   const unlink=move('battle',row.to,target),links=ids(body.godLinks);
   return ()=>{if(s.leaving)return false;unlink();assert.ok(has('godUnlink'));
    assert.ok(links.some(k=>own(k)));};
  }
  if(op==='replaceYamata'&&row.to==='grave')return move('battle','mana',target);
  if(op==='replaceGneo'||op==='replaceSavak'){
   const expected=op==='replaceGneo'?{kind:'gneo'}:{kind:'savak',uid:a.shieldCard,owner:a.owner};
   return ()=>{if(!s.leaving)return false;saved();assert.deepEqual(plan(),expected);};
  }
  const dies=row.stateBased&&e.power(body,false,s)<=0;
  if(op==='graveBottomStayPick1202'){
   const cards=[...d.selected,a.uid],paid=all(cards.map(k=>move('grave','deck',k)));
   const gone=move('battle','grave',target);
   return ()=>{
    if(s.leaving){
     if(!plan())return false;
     saved();assert.equal(plan().kind,'graveBottomStay1202');
     assert.deepEqual(plan().cards,cards);
     for(const k of cards)assert.ok(at('grave',k));
    }else if(dies){paid();assert.ok(has('stay'));gone();}
    else return false;
   };
  }
  if(op==='g49Replace'&&a.choice.mode==='molnarlk'&&a.choice.sourceUid===target&&at('hand',a.choice.target))
   return all([move('hand','battle',a.choice.target),saved]);
  if(dies){
   const gone=move('battle','grave',target);
   let cost,signal;
   if(op==='replaceUltra'){cost=move('battle','grave',a.uid);signal='ultraSaver';}
   if(op==='replaceMuku')cost=keep('battle',a.key.split('@')[0]);
   if(op==='g49Replace'&&a.choice.mode==='queen')cost=move('battle','grave',a.choice.target);
   if(inList(op,'leaveHand leaveMana')){
    cost=all([...d.chosen,a.uid].map(k=>move(op==='leaveMana'?'mana':'hand','grave',k)));
    signal=op==='leaveMana'?'manaGuard':'discard';
   }
   if(cost)return ()=>{
    if(s.leaving)return false;
    cost();gone();assert.ok(has('leave',p,body.cardId));if(signal)assert.ok(has(signal));
   };
  }
 }
 if(op==='kakuReturn'&&v==='deck')return leave(p,t.uid,'deck');
 if(op==='breakShields'&&a.shields?.length&&a.shields.every(k=>at('shields',k,q))){
  const check=all(a.shields.map(k=>move('shields','grave',k,q)));
  const attacker=own(s.attack?.attacker)?.cardId;
  return ()=>{if(!has('shieldGrave',p,attacker))return false;check();};
 }
 if(op==='discardDraw'&&at('deck',id)&&d?.cards?.some(x=>x.uid===id)){
  const check=move('deck','grave',id);
  return ()=>{if(!has('discard',p,a.cardId))return false;assert.ok(has('draw',p));check();};
 }
 if(op==='dragonTap'&&enemy(id)){
  const gone=move('battle','grave',id,q),card=enemy(id).cardId;
  return ()=>{if(!has('leave',q,card))return false;assert.ok(has('dragonTap',p));gone();};
 }
 if(inList(op,'fight g3_Fight g35_Fight g10_Fight')){
  const one=own(t.uid??a.uid),two=enemy(a.target??id);
  if(one&&two){
   const rows=[one,two].map((x,j)=>({p:j?q:p,uid:x.uid,inc:x.incarnation}));
   const first=e.power(one,s.attack?.attacker===one.uid,s),second=e.power(two,s.attack?.attacker===two.uid,s);
   const toMana=e.effectiveCard(two,s).death==='mana';
   const check=all([first<=second?leave(p,one.uid,'grave'):keep('battle',one.uid),
    second<=first?leave(q,two.uid,'grave'):keep('battle',two.uid,q)]);
   return ()=>{
    if(next().op==='g17_BattleReplace'){assert.deepEqual(next().rows,rows);return;}
    if(op==='g3_Fight'&&first>second&&toMana){
     assert.ok(has('battle'));check();return;
    }
    if(op!=='g10_Fight'||!has('battle')||first>second)return false;
    check();
   };
  }
 }


 if(op==='revive'&&at('grave',id)){
  const c=e.card(at('grave',id));
  if(c.evolution&&!c.neoEvolution&&!e.evolutionBases(s,p,c).length)
   return all([keep('grave',id),same('battle')]);
 }
 if(op==='g24_Minus'&&!t.amount&&enemy(id)&&s.pendingEffects?.some(r=>
    r.uid===id&&r.task?.defs?.some(h=>h.op==='MutualDestroy430')))
  return leave(q,id,'grave');

 // Entry and reactive removal can finish in a single step. In particular,
 // a bounced summon must have a fresh incarnation even when back in hand.
 if(inList(op,'g15_LightEvolution g15_StarEvo g20Select g2_Sign g25_Milled g27_WestUse g34_Put g34_Select g7Energy revResolve revive summonGaia g13_SB')){
  const k=inList(op,'g7Energy revResolve g34_Put')?t.uid:id;
  const z=['hand','grave','deck'].find(z=>at(z,k)),x=at(z,k);
  if(x){
   const c=e.card(x),inc=x.incarnation??0,card=x.cardId;
   const over=c.cost>zone('mana').length;
   const castle=over&&zone('shields',q).some(r=>[r,...r.shieldStack??[]].some(y=>y.faceUp&&e.card(y).g33Shachi));
   const burn=castle||over&&watch(q,y=>y.g49Hatter)||watch(q,y=>y.g403Bloom&&(s.active===p||y.g403Bloom==='eitherTurn'));
   const bounce=watch(q,y=>y.g1112UnpaidBounce&&(s.active===p||y.g1112UnpaidBounce==='mandatoryEitherTurn'));
   const bottom=over&&watch(q,y=>y.recommendRole==='mixel'||y.name==='制御の翼 オリオティス');
   const mana=z!=='hand'&&watch(q,y=>y.g601OffHandMana);
   const redirect=op==='summonGaia'&&s.active!==p&&watch(q,y=>y.g49Red);
   const cost=op==='g13_SB'&&v?.cost&&at('hand',v.cost)?move('hand','grave',v.cost):null;
   const swap=op==='revResolve'&&own(id)?move('battle','hand',id):null;
   if(op==='revResolve'&&!castle)return;
   if(burn||bounce||bottom||mana||redirect)return ()=>{
    if(redirect&&has('entryReplace',q)){
     assert.ok(has('gaiaSummon',p,card));assert.equal(at('grave',k)?.cardId,card);assert.ok(!own(k));return;
    }
    if(!has('leave',p,card))return false;
    const destinations=[burn&&'grave',bounce&&'hand',bottom&&'deck',mana&&'mana'].filter(Boolean);
    const dest=destinations.find(to=>at(to,k));
    assert.ok(dest,'entry response destination '+card);
    assert.equal(at(dest,k).cardId,card);
    assert.equal(at(dest,k).incarnation,inc+1);
    assert.ok(!own(k));
    if(dest==='deck')assert.equal(zone('deck').at(-1).uid,k);
    if(swap)swap();
    if(cost)cost();
    if(op==='g34_Put'&&dest==='hand'){assert.ok(has('evolve',p));assert.ok(at('hand',id));}
   };
  }
 }
 if(inList(op,'g20Select g34_RainbowSelect2669')&&at('deck',id)){
  const held=move('deck',op==='g20Select'?'g20Holding':'g34Holding',id);
  return ()=>{if(!has('finish'))return false;held();assert.equal(zone('deck').length,0);assert.equal(s.winner,q);};
 }
 if(op==='g4_World'&&v?.origin==='grave'&&at('grave',id)&&own(t.uid)){
  const card=at('grave',id).cardId;
  return ()=>{if(next().op==='g5Dolsuzaku')return false;assert.ok(own(t.uid)?.g4WorldUsed);assert.ok(has('gaiaSummon',p,card));assert.equal(at('grave',id)?.cardId,card);};
 }
 if(op==='g4_Gate'&&v&&[3,5].includes(t.selected.length)&&at(t.origin,t.uid)){
  const parts=[...t.selected,v],card=at(t.origin,t.uid).cardId;
  const check=all([...parts.map(r=>move(r.origin,'deck',r.uid)),move(t.origin,'deck',t.uid)]);
  return ()=>{
   if(!has('mugenSummon',p,card)||!at('deck',t.uid))return false;
   assert.ok(has('gaiaSummon',p,card));check();
  };
 }
 if(op==='g37Hogan'&&v?.spell===false&&at('deck',id)){
  const deploy=move('deck','battle',id),top=at('deck',id);
  const handToMana=top.cardId==='dmrp13-km3'?zone('hand',q).map(x=>move('hand','mana',x.uid,q)):[];
  return ()=>{
   if(next().op==='g34_Put'){assert.equal(follow('g34_Put').target,id);return;}
   if(!own(id))return false;
   deploy();
   for(const check of handToMana)check();
  };
 }
 if(op==='g34_Select'&&!t.origin&&v?.uid&&Array.isArray(t.rows)){
  const rows=[...t.rows,v];
  return ()=>{
   if(!inList(next().op,'g34_Put g34_ChrisUse2632'))return false;
   assert.deepEqual(ids(next().rows),ids(rows));
   for(const r of rows)assert.ok(at(r.origin,r.uid,r.p));
  };
 }
 if(op==='g15_Order'&&t.remaining.length===2)
  return ()=>assert.deepEqual(ids(zone('deck').slice(-2)),[id,...t.remaining.filter(k=>k!==id)]);
 if(op==='g15_Peace'&&v==='look'){
  const top=ids(zone('deck').slice(0,2));
  if(!top.length)return all([same('deck'),same('hand'),same('shields')]);
  return ()=>{if(next().op!=='g15_Order')return false;assert.deepEqual(follow('g15_Order').remaining,top);};
 }


 const draw=n=>zone('deck').length>=n?all(ids(zone('deck').slice(0,n)).map(k=>move('deck','hand',k))):undefined;
 const bodies=i=>zone('battle',i).filter(x=>live(x)&&e.isCreature(s,x));
 const untouched=i=>{
  const before=bodies(i).map(x=>[x.uid,x.incarnation,x.tapped,x.skipUntap,structuredClone(x.powerModifiers??[])]);
  return ()=>assert.deepEqual(bodies(i).map(x=>[x.uid,x.incarnation,x.tapped,x.skipUntap,x.powerModifiers??[]]),before);
 };
 const graveLock=watch(q,c=>c.handEntryOnly||c.g26Poppi||c.g44Apul||
   c.g39Clinn&&s.players[p].enteredThisTurn>=2);
 if(graveLock&&(op==='modes'&&t.family==='ater'&&v===2||op==='s6Modes'&&t.family==='darkness'&&v===1||
    op==='s6Slash'&&v?.length===1&&v[0]===1))
  return all([...zone("grave").map(x=>keep("grave",x.uid)),same("battle")]);
 if(op==='modes'&&t.selected?.every(x=>x===v)&&v===0){
  if(t.family==='ater'&&bodies(q).length>1&&bodies(q).every(x=>e.effectiveCard(x,s).g40Fiona))return untouched(q);
  if(t.family==='icicle'&&bodies(q).every(x=>e.effectiveCard(x,s).spellUntargetable))
   return untouched(q);
  if(t.family==='mirage'&&zone('deck').every(x=>s.players[p].g34Protected?.includes(x.uid))){
   const original=same('hand');
   return ()=>{if(!has('draw',p)||next().op!=='discard')return false;
    original();assert.equal(next().n,1);assert.equal(next().p,p);};
  }
 }
 if(op==='g2_FireCost'&&bodies(q).every(x=>e.effectiveCard(x,s).cost>v))return untouched(q);
 if(op==='g40_Sonkun'){
  if(v===3&&!zone('shields',q).length)return all([same('shields',q),same('hand',q)]);
  if(v===0&&bodies(q).every(x=>x.justDiverActive||!e.effectiveCard(x,s).blocker))return untouched(q);
 }
 if(op==='g26_Zaze'&&v==='tap'&&bodies(q).every(x=>e.effectiveCard(x,s).g50Kingdom||x.justDiverActive))
  return untouched(q);
 if(op==='g5Courage'&&v===0&&!zone('hand').length)return draw(2);
 if(op==='optionalLoot'&&v===true&&zone('deck').length){
  const pick=draw(1);
  return ()=>{if(next().op!=='discard')return false;pick();assert.equal(next().p,p);assert.equal(next().n,1);};
 }
 const redirectMana=watch(q,c=>c.deckRedirect||s.active===p&&c.ningyo);
 if(!redirectMana&&op==='g2_ChooseMana'&&t.fire&&t.uids.includes(id)&&at('deck',id)){
  const put=move('deck','mana',id),remaining=t.uids.filter(k=>k!==id);
  return ()=>{
   if(next().op!=='g2_ChooseHand')return false;
   put();assert.deepEqual(follow('g2_ChooseHand').uids,remaining);
  };
 }
 if(redirectMana&&(op==='g2_ChooseMana'||op==='g35_Custom'&&t.name==='majin'&&v?.to==='mana')&&at('deck',id))
  return move('deck','grave',id);
 if(op==='g35_Custom'&&t.name==='ppEnd'&&v&&watch(q,c=>c.g44Apul)){
  const checks=zone('deck').slice(0,2).map(x=>move('deck','mana',x.uid));
  return all([...checks,...zone('mana').map(x=>keep('mana',x.uid))]);
 }
 if(op==='g35_Custom'&&t.name==='freedom'&&v===0){
  const cheap=x=>e.card(x).cost<=3||x.under?.some(cheap);
  if(!s.players.some(r=>r.battle.some(cheap))){
   const intact=all([same('battle'),same('battle',q)]);
   return ()=>{intact();assert.notEqual(next().name,'freedomBottom');
    if(t.left>1)assert.equal(follow('g35_Custom').left,t.left-1);};
  }
 }
 if(op==='g35_Custom'&&t.name==='seven'&&at('deck',id,q)){
  const n=e.card(at('deck',id,q)).cost,targets=bodies(q).filter(x=>e.card(x).cost===n);
  if(targets.some(x=>e.card(x).starEvolution))return;
  const layers=x=>[x.uid,...(x.under??[]).flatMap(layers)];
  const stack=targets.flatMap(layers);
  const remove=all(targets.map(x=>leave(q,x.uid,'deck')));
  return ()=>{
   if(remove)remove();
   if(!s.leaving){
    assert.equal(next().op,'g35_Order');
    const moved=stack.filter(k=>at('deck',k,q));
    assert.deepEqual(next().ids,[...t.ids,...moved]);
    for(const k of t.ids)assert.ok(at('deck',k,q));
   }
  };
 }
 if(op==='g2_Five'&&v==='all'&&zone('deck').length>=3){
  const [shield,...hand]=ids(zone('deck').slice(0,3));
  return all([move('deck','shields',shield),...hand.map(k=>move('deck','hand',k))]);
 }
 if(op==='g13_Makua'&&v==='mana'&&zone('deck').length===1){
  const ramp=move('deck','mana',zone('deck')[0].uid);
  return ()=>{ramp();assert.equal(s.winner,q);};
 }
 if(op==='g15_Keep'&&!v&&t.other===undefined){
  const checks=[];
  for(const i of [p,q])for(const x of zone('battle',i)){
   if(t.kept.includes(x.uid))checks.push(keep('battle',x.uid,i));
   else if(e.isCreature(s,x)||e.card(x).shinkalize){
    const k=x.uid,depart=leave(i,k,"deck");
    checks.push(()=>{if(at("shields",k,i)){assert.ok(has("shieldAdd",i));assert.ok(!at("battle",k,i));}else depart();});
   }
  }
  return all(checks);
 }


 if(op==='charge'&&a.origin==='grave'&&watch(q,c=>c.ningyo)&&s.active===p){
  const stayed=all([keep('grave',id),same('mana')]);
  return ()=>{stayed();assert.equal(s.phase,'main');assert.ok(has('charge',p,a.cardId));};
 }
 if(op==='g2_Declare'&&v&&t.remaining?.length===1){
  const r=t.remaining[0];
  if(r.origin!=='battle'&&!e.canEnterCreature(s,p,e.card(r.cardId),{origin:r.origin,execution:false})){
   const stay=keep(r.origin,r.uid),base=keep('battle',t.attacker);
   return ()=>{stay();base();assert.equal(s.attack?.attacker,t.attacker);assert.notEqual(next().op,'g2_Invade');};
  }
 }
 if(op==='g14_DashDeclare'&&v&&t.remaining.length===1&&zone('mana').every(x=>e.card(x).civ==='ゼロ')){
  const r=t.remaining[0];
  if(e.card(r.source).civ!=='ゼロ')return all([keep(r.origin,r.uid),same('mana')]);
 }
 if(op==='g35_BottomGroups1689'&&t.groups[v]){
  const rest=t.groups.filter((_,i)=>i!==v);
  const wanted=[...t.ordered,...t.groups[v],...rest.length===1?rest[0]:[]];
  return ()=>{
   if(rest.length===1)assert.deepEqual(ids(zone('deck').slice(-wanted.length)),wanted);
   if(rest.length>1){
    const n=follow(op);assert.deepEqual(n.ordered,wanted);assert.deepEqual(n.groups,rest);
   }
  };
 }
 if(op==='g159C_Nyani'&&v==='tap'){
  const targets=ids(bodies(q));
  return ()=>{for(const k of targets)assert.ok(enemy(k)?.tapped);};
 }
 if(op==='g159C_JBig'&&t.entries[v]){
  const card=t.entries[v].borrowedFrom;
  const expected={'dmex12-s03':'discard','dm26rp3-S005':'g35_Custom','dm26ex4-092':'fight'}[card];
  if(expected)return ()=>{
   assert.equal(next().op??next().type,expected);
   assert.ok(next().source.startsWith('ability-copy:'+card+':'));
   if(expected==='discard')assert.ok(has('draw',p));
   if(expected==='g35_Custom')assert.equal(next().uid,t.uid);
  };
 }
 if(op==='g159C_Fight'&&v===null&&own(t.uid)){
  const held=keep('battle',t.uid);
  return ()=>{if(next().op!=='ninjaDeclare')return false;held();assert.ok(!has('battle'));};
 }
 if(op==='g159C_Deploy'||op==='revealEvolve'||op==='g7Held'){
  const k=t.target??t.uid??id,z=op==='g7Held'?'g7Holding':op==='revealEvolve'?'deck':t.origin;
  if(at(z,k)){
   const stage=move(z,'g31Holding',k);
   return ()=>{
    if(next().op!==(op==='g7Held'?'g7Next':'g31_Bases'))return false;
    if(op==='g7Held'&&has('evolve'))return false;
    stage();if(op!=='g7Held')assert.equal(next().uid,k);
   };
  }
 }
 const contains=(x,k)=>x.uid===k||x.under?.some(y=>contains(y,k));
 if(op==='g27_RaidPick'&&at('deck',id)&&!own(t.uid)){
  const parent=zone('battle').find(x=>contains(x,t.uid));
  if(parent)return ()=>{
   assert.ok(has('evolve',p));assert.ok(!at('deck',id));
   const host=own(parent.uid);
   assert.ok(host&&contains(host,id)&&contains(host,t.uid));follow('g27_Order');
  };
 }
 if(op==='g27_WestUse'&&at('deck',id)&&e.card(at('deck',id)).type==='spell'){
  const card=at('deck',id).cardId;
  return ()=>{if(next().op!=='g27_BlueprintPick')return false;
   assert.ok(has('gaiaSummon',p,card)&&has('reveal',p));assert.equal(next().uid,id);
   assert.ok(s.extSpells.some(x=>x.inst.uid===id));
  };
 }
 if(op==='g16RecyclePlayer'&&v===p&&watch(q,c=>c.g44Apul))return same('grave');
 if(op==='g22Shuffle'&&(v===0||v===1)){
  const checks=ids(zone('grave',v)).map(k=>move('grave','deck',k,v));
  return ()=>{assert.ok(has('shuffleGrave',p));for(const check of checks)check();};
 }
 if(op==='s6MaryRevive'&&at('grave',id)){
  const enter=move('grave','battle',id);
  return ()=>{if(!has('discard',q))return false;enter();};
 }
 if(op==='discardSelect'&&at('hand',id)&&t.selected?.length){
  const selected=[...t.selected,id];
  return ()=>{if(next().op!=='discardChosen')return false;assert.deepEqual(next().selected,selected);assert.equal(next().uid,selected[0]);};
 }
 if(op==='discardChosen'&&v&&at('hand',t.uid)){
  const x=at('hand',t.uid),card=x.cardId,old=x.incarnation??0;
  return ()=>{
   if(!has('leave',p,card)||!has('draw',p))return false;
   assert.equal(at('hand',t.uid)?.incarnation,old+1);assert.ok(!own(t.uid));
  };
 }
 if(op==='discard'&&at('hand',id)){
  const enter=move('hand','battle',id);
  return ()=>{if(next().type!=='entryOrder')return false;enter();};
 }


 if(op==='g34_Choose'&&t.modes?.[v]){
  const [mode,second]=t.modes[v].defs??[];
  if(mode?.op==='Target'&&mode.g1543FirstEnd&&!bodies(p).length)return same('battle');
  if(mode?.op==='Target'&&second?.op==='Draw'&&!bodies(q).some(x=>!x.justDiverActive)){
   if(second.owner==='opponent'&&zone('deck',q).length){
    const drawOther=move('deck','hand',zone('deck',q)[0].uid,q);
    return all([drawOther,same('battle',q)]);
   }
   if(!second.owner)return draw(1);
  }
  if(t.source==='dmr23-024'&&v===0){
   const list=zone('battle',q).filter(x=>e.card(x).cost<=5);
   if(list.some(x=>e.card(x).gNeo&&x.under?.length))
    return all(list.map(x=>leave(q,x.uid,'hand')));
  }
  if(t.source==='dm26rp4-007'&&v===0&&watch(q,c=>c.deckRedirect)&&zone('deck').length){
   const redir=move('deck','grave',zone('deck')[0].uid);
   return ()=>{assert.ok(has('deckReplace'));redir();};
  }
  if(mode?.op==='Draw'&&second?.op==='Execute'&&zone('deck').every(x=>s.players[p].g34Protected?.includes(x.uid))){
   const unchanged=same('hand');
   return ()=>{if(!has('draw',p)||next().op!=='g34_Execute')return false;
    unchanged();assert.equal(follow('g34_Execute').origin,second.origin);};
  }
  if(t.g1045Preselect&&mode?.op==='Select'&&mode.deploy&&zone('shields',q).length){
   const shields=ids(zone('shields',q));
   return ()=>{if(next().type!=='trigger'||!has('break'))return false;
    assert.ok(shields.some(k=>at('hand',k,q)));assert.equal(s.decision.player,q);};
  }
 }
 if(op==='g34_FortunePick1694'&&v?.uid&&t.selected.length===3)
  return all([...t.selected,id].map(k=>move('deck','hand',k)));
 if(op==='g34_LookPick'&&t.ids?.includes(id)&&t.ids.length===2){
  const pick=move('deck','grave',id);
  return ()=>{if(!at('grave',id))return false;pick();
   const other=t.ids.find(k=>k!==id);
   assert.ok(at(t.rest==='hand'?'hand':'deck',other));
  };
 }
 if(op==='g34_Offer'&&v&&t.defs?.[0]?.op==='Draw'&&zone('deck').length<=2&&zone('deck').length){
  const taken=draw(zone('deck').length);
  return ()=>{if(next().op!=='g12Loss'&&!has('finish'))return false;
   assert.ok(has('draw',p));taken();assert.equal(zone('deck').length,0);};
 }
 if(op==='g34_GravePick598'&&t.mode==='destroy'&&t.owner===p&&v===null&&t.selected?.length===5){
  const checks=all(t.selected.map(k=>move('grave','deck',k)));
  return ()=>{checks();assert.deepEqual(ids(follow('g78_BottomOrder').rows),t.selected);};
 }
 if(op==='g34_ChrisUse2632'&&t.entries?.[v]){
  const entry=t.entries[v];
  if(entry.original==='dmex12-015'&&!zone('hand').some(x=>String(e.card(x).race).includes('ドリームメイト')))
   return all([same('battle'),same('hand')]);
  if(inList(entry.original,'dm05-024 dm24rp4-053'))return ()=>{
   assert.equal(next().source,entry.source);
   assert.equal(next().op??next().type,entry.original==='dm05-024'?'effect':'g34_Target');
  };
 }
 if(op==='g34_Custom'&&t.name==='seedLoss2634'&&v?.uid&&own(t.uid)){
  const paid=move('hand','grave',id);
  return ()=>{if(!has('reconstruct'))return false;paid();assert.ok(own(t.uid));assert.ok(has('evolve')&&has('lossReplace')&&has('reconstruct'));};
 }
 if(op==='g34_Custom'&&t.name==='declareName'&&own(t.uid)&&watch(q,c=>c.name.startsWith('黒豆だんしゃく'))){
  const gone=move('battle','mana',t.uid);
  return ()=>{if(!has('leave',p,source))return false;gone();};
 }
 if(op==='g34_RevealHand2583'&&t.args){
  const played=t.args[0];
  if(v&&at('hand',id))return ()=>assert.deepEqual(follow(op).selected,[...t.selected,id]);
  if(!v&&at('hand',played)){
   const play=move('hand','battle',played);
   return ()=>{assert.ok(has('reveal',p,t.c.id)&&has('play',p,t.c.id));play();};
  }
 }
 if(op==='g34_PayOnce464'&&v)return ()=>{if(next().op!=='g34_GammaPick2739')return false;assert.equal(follow('g34_GammaPick2739').provider,v);};
 if(op==='g34_GammaPick2739'&&v)return ()=>{
  const n=follow('g34_PayOnce464');
  assert.deepEqual(n.g2739Costs.at(-1),{...v,source:t.provider});assert.ok(at('shields',v.group));
 };
 if(op==='g34_PayOnce464'&&!v&&t.g2739Costs?.length){
  const pay=all(t.g2739Costs.map(r=>move('shields','grave',r.group)));
  const candidates=ids(zone('hand').filter(x=>x.cardId===t.c.id));
  return ()=>{pay();assert.ok(has('play',p,t.c.id));assert.ok(candidates.some(k=>own(k)));};
 }
 if(op==='g34_DoubleRaidPick'&&v?.uid&&t.selected?.length===1){
  const k=t.selected[0].uid,put=move('deck','battle',k);
  return ()=>{if(next().op!=='g34_Order')return false;
   assert.ok(has('gaiaSummon',p)&&has('reveal',p));put();
   assert.deepEqual(next().ids,t.ids.filter(x=>x!==k));
  };
 }
 if(op==='g34_Select'&&t.g193Tap&&v?.uid&&t.rows.length===1){
  const targets=[...t.rows,v].map(r=>at('battle',r.uid,r.p));
  if(targets.every(Boolean)){
   const tapped=targets.filter(x=>!x.tapped).map(x=>x.uid+'@'+x.incarnation);
   const checks=all(targets.map(x=>leave(q,x.uid,'grave')));
   return ()=>{if(!targets.every(x=>has('leave',q,x.cardId)))return false;
    for(const k of tapped)assert.equal(s.g191Tapped[k],turn);checks();};
  }
 }
 if(op==='g34_Target'&&t.g190Freeze&&enemy(id))return ()=>{
  if(!has('skipTurn'))return false;assert.ok(enemy(id)?.tapped);assert.ok(s.turn>turn);
 };
 if(op==='g34_Order'&&t.ids.length===2&&t.rest==='bottom'&&t.ordered.length===0){
  const other=t.ids.find(k=>k!==id);
  const picked=at('deck',id),n=zone('deck').length;
  if(picked)return ()=>{
   if(has('shuffleGrave')){
    assert.ok(at('deck',id)&&at('deck',other));assert.ok(has('draw'));return;
   }
   if(n===3&&zone('deck').length===1){
    assert.equal(zone('deck')[0].uid,other);assert.ok(at(t.g259OrderTop?'mana':'hand',id));return;
   }
   if(!has('leave'))return false;
   const pos=ids(zone('deck')).indexOf(id);
   assert.ok(pos>=0);assert.equal(zone('deck')[pos+1].uid,other);
  };
 }
 if(op==='g80_Genji'&&enemy(id)&&s.extLimits?.some(r=>r.kind==='g627Stay'&&r.ref.uid===id&&r.ref.incarnation===enemy(id).incarnation))
  return keep('battle',id,q);
 if(op==='g80_Genji'&&enemy(id)){
  const held=keep('battle',id,q);
  return ()=>{if(next().type!=='leaveReplace')return false;assert.equal(next().uid,id);assert.equal(next().player,q);held();};
 }
 if(op==='s6Bounce'&&enemy(id)&&watch(q,c=>c.g42Jista)&&e.power(enemy(id),false,s)>=12000)
  return keep('battle',id,q);
 if(op==='g47_ManhattanEnemy'&&enemy(id)&&t.self)
  return all([keep('battle',id,q),keep('battle',t.self),...bodies(p).filter(x=>x.uid!==t.self).map(x=>leave(p,x.uid,'mana'))]);
 if(op==='effect'&&a.targets?.length===1){
  const {uid:k,player:i,topUid}=a.targets[0];
  if(d.effect==='destroyWeakerLimitNextTurn'&&enemy(k)){
   const check=leave(q,k,'grave');
   return ()=>{if(next().type==='leaveReplace')return false;assert.ok(has('effect')&&has('entryLimit'));check();};
  }
  const host=at('battle',topUid,i);
  if(d.effect==='destroyBattleCard3'&&topUid&&(at('seals',k,i)||host&&k!==topUid&&contains(host,k)))return ()=>{
   assert.ok(at('grave',k,i));assert.ok(has('unseal')||has('cardLeave'));
  };
 }


 if(op==='g34_Order'&&t.g259OrderTop&&t.ids?.length===2&&t.ordered?.length===1&&zone('deck').length===3){
  if(s.pendingEffects?.some(x=>x.source==='dmrp03-s03')){
   const pool=[...ids(zone('deck')),...ids(zone('grave')),...s.extTasks.filter(x=>x.op==='finishSpell').map(x=>x.uid)].sort();
   return ()=>{if(!has('shuffleGrave'))return false;assert.equal(zone('grave').length,0);assert.deepEqual(ids(zone('deck')).sort(),pool);};
  }
  if(!s.pendingEffects?.some(x=>x.source===source))return;
  const last=t.ids.find(k=>k!==id);
  return all([...t.ordered,id].map(k=>move('deck','mana',k)).concat(keep('deck',last)));
 }
 if(op==='bottomOrder'&&t.uids?.length===2&&zone('deck').length===4){
  const last=t.uids.find(k=>k!==id),picked=move('deck','hand',id);
  return ()=>{if(!has('draw',p))return false;picked();assert.deepEqual(ids(zone('deck')),[last]);};
 }
 if(op==='g20Bottom'&&t.uids.length===2&&zone('deck').length===3&&s.pendingEffects?.some(x=>x.source==='dm26ex1-N003')){
  const first=zone('deck').find(x=>!t.uids.includes(x.uid)),last=t.uids.find(k=>k!==id);
  const checks=all([move('deck','mana',first.uid),move('deck','mana',id),keep('deck',last)]);
  return ()=>{checks();assert.equal(next().op,'g34_Select');assert.equal(next().source,'dm26ex1-N003');};
 }
 if(op==='g20Bottom'&&t.uids.length===2){
  const order=[id,...t.uids.filter(k=>k!==id)],judge=zone('deck').find(x=>!order.includes(x.uid));
  return ()=>{if(!has('judgeResult'))return false;
   assert.ok(has('judgeReveal'));assert.deepEqual(ids(zone('deck').slice(-3)),[...order,judge.uid]);};
 }
 if(op==='execute'&&!v&&t.origin==='hand'&&t.spellOnly){
  const top=zone('deck')[0]?.uid,hand=ids(zone('hand'));
  return ()=>{if(!has('draw',p)||!has('discard',p))return false;
   assert.ok(at('hand',top));assert.ok(hand.some(k=>at('grave',k)));assert.ok(!has('play',p));};
 }
 if(op==='g13_SB'&&v?.cost&&at('hand',v.cost)&&at('hand',id)&&
     !e.canEnterCreature(s,p,e.card(at('hand',id)),{origin:'hand',execution:true}))
  return all([move('hand','grave',v.cost),keep('hand',id)]);
 if(op==='g17_BattleReplace'&&own(id)&&t.rows?.some(r=>r.p===q&&enemy(r.uid)&&e.effectiveCard(enemy(r.uid),s).g34Role==='perfect')){
  const check=all(t.rows.map(r=>keep('battle',r.uid,r.p)).concat(keep('battle',id)));
  return ()=>{check();assert.ok(has('battleReplace',p)&&has('battle'));};
 }
 if(op==='g23_DrawUpTo'&&v===0){
  const unchanged=all([same('deck'),same('hand')]);
  return ()=>{if(!has('draw',p))return false;unchanged();};
 }
 if(op==='g24_Ura'&&t.selected.length===4&&watch(q,c=>c.g44Apul))
  return all([draw(1),...[...t.selected,id].map(k=>keep('grave',k))]);
 if(op==='g36Love'&&v===q){
  const selected=[...ids(zone('hand',q)),...ids(zone('grave',q)),...ids(bodies(q))];
  return ()=>{
   assert.ok(has('zoneShuffle'));
   assert.ok(!zone('grave',q).length&&!bodies(q).length);
   for(const k of selected)assert.ok(at('deck',k,q)||has('draw',q)&&at('hand',k,q));
  };
 }
 if(op==='g37GalaxyMax'&&v==='bounce'&&t.uid)
  return ()=>{if(next().op!=='g34_Draw')return false;assert.equal(next().p,q);assert.equal(at('grave',t.uid)?.cardId,source);};
 if(op==='g37Hogan'&&v?.spell&&at('deck',id)){
  const enter=move('deck','battle',id),card=at('deck',id).cardId;
  return ()=>{if(next().op!=='g34_HeldNext2578')return false;enter();assert.ok(has('trigger',p,card));};
 }
 if(op==='g37Never'&&at('hand',id)&&e.card(at('hand',id)).exLife){
  const enter=move('hand','battle',id),shield=move('deck','grave',zone('deck')[0].uid);
  return ()=>{if(!has('exLifeReplace',p))return false;enter();shield();assert.ok(has('exLifeAdd',p)&&!own(id).exLifeShieldUid);};
 }
 if(op==='g38_Mantis'&&t.owner===p&&bodies(p).length===1&&own(id))return keep('battle',id);
 if(op==='g38_UkiduReplace'&&v===false&&zone('deck').length){
  const taken=draw(1);
  return ()=>{if(next().op!=='g4_Store')return false;assert.ok(has('draw',p));taken();};
 }
 if(op==='g39_Pointer'&&!v&&t.selected.length===1){
  const {player,uid:k}=t.selected[0],send=leave(player,k,'deck');
  return ()=>{if(!has('reveal')||!send)return false;
   send();assert.ok(has('leave',player)&&has('draw'));};
 }
 if(op==='g3_AttackSpell'&&v||op==='g85_RomanoCast'&&v?.uid){
  const z=op==='g3_AttackSpell'?'hand':'grave',k=op==='g3_AttackSpell'?t.uid:id;
  if(at(z,k))return ()=>{
   if(next().op!=='g33_Counter')return false;
   assert.equal(next().target,k);assert.equal(next().p,q);assert.ok(!at(z,k));
  };
 }
 if(op==='g40_Sword'&&redirectMana&&at('deck',id))return move('deck','grave',id);
 if(op==='g43_SkipOffer'&&v){
  const before=s.g43Skip?.[q]??0;
  return ()=>assert.equal(s.g43Skip[q],before+1);
 }
 if(op==='g44_BellaLook'&&v===false&&zone('deck',t.owner)[0]?.uid===t.uid){
  const k=t.uid;
  return ()=>{if(!has('draw',t.owner))return false;assert.ok(at('hand',k,t.owner));};
 }
 if(op==='g45_MDeck'&&t.ids.length===2&&zone('deck').length===2){
  const rest=move('deck','grave',t.ids.find(k=>k!==id));
  return ()=>{assert.ok(has('finish'));assert.equal(s.winner,q);
   assert.ok(zone('g31Holding').some(x=>contains(x,id)));rest();};
 }
 if(op==='g45_WozNext'&&v?.owner===q&&at('grave',id,q)){
  const cast=move('grave','deck',id,q),card=at('grave',id,q).cardId;
  return ()=>{assert.ok(has('gaiaSummon',p,card));cast();};
 }
 if(op==='g47_Fight'&&own(id)&&!bodies(q).length){
  const held=keep('battle',id);
  return ()=>{held();assert.ok(!has('battle'));};
 }
 if(op==='g47_Party'&&v===p){
  if(watch(q,c=>c.g44Apul))return same('grave');
  if(zone('deck').length+zone('grave').length===2){
   const ramp=all(['deck','grave'].flatMap(z=>ids(zone(z)).map(k=>move(z,'mana',k))));
   return ()=>{if(!has('finish'))return false;ramp();assert.equal(s.winner,q);};
  }
 }
 if(op==='g48_Mercury'&&zone('battle').some(x=>x.under?.some(y=>y.uid===id)))
  return ()=>{if(next().op!=='g34_Draw')return false;assert.ok(at('grave',id));assert.equal(next().p,p);};
 if(op==='g49_AlicePick'&&!v&&!t.selected.length&&t.ids?.length)return all(t.ids.map(k=>move('deck','grave',k)));
 if(op==='g4_Airvo'&&v?.uid&&!enemy(id)&&!own(id)){
  const i=zone('battle',q).some(x=>contains(x,id))||at('seals',id,q)?q:p;
  if(at('seals',id,i))return move('seals','hand',id,i);
  if(zone('battle',i).some(x=>contains(x,id)))return ()=>{
   assert.ok(at('hand',id,i));assert.ok(!zone('battle',i).some(x=>contains(x,id)));
  };
 }
 if(op==='g50_Battle'&&enemy(id)&&!own(t.uid)){
  const host=zone('battle').find(x=>contains(x,t.uid));
  if(host){
   const lost=move('battle','grave',host.uid);
   return ()=>{if(!has('reconstruct'))return false;lost();assert.ok(has('battle')&&own(t.uid)&&enemy(id));};
  }
 }
 if(op==='g50_DimensionBottom'&&t.origin==='mana'&&at('mana',id,q)){
  const locked=t.refs?.find(x=>x.origin==='battle'&&enemy(x.uid)&&protectedFromLeaving(s,q,enemy(x.uid),e));
  if(!locked)return;
  const refs=t.refs.filter(x=>x!==locked);
  const moved=all([...refs.map(x=>move(x.origin,'deck',x.uid,q)),move('mana','deck',id,q),keep('battle',locked.uid,q)]);
  return ()=>{if(next().op!=='g78_BottomOrder')return false;
   moved();assert.deepEqual(ids(follow('g78_BottomOrder',q).rows),[...ids(refs),id]);};
 }
 if(op==='g5AltPay'&&t.selected?.length===4&&at('hand',id))
  return all([...t.selected,id,t.uid].map(k=>move('hand','grave',k)));
 if(op==='g5Dolsuzaku'&&v?.origin==='hand'&&t.selected.length===2&&t.selected.every(x=>x.origin==='hand')){
  const check=all([move('hand','battle',id),...t.selected.map(r=>move('hand','mana',r.uid))]);
  return ()=>{if(events().filter(x=>x.type==='entryReplace').length!==2)return false;
   check();assert.equal(events().filter(x=>x.type==='gaiaSummon').length,3);};
 }
 if(op==='g91_NatsukiPick'&&redirectMana&&t.ids?.length===3)
  return all(t.ids.map(k=>move('deck','grave',k)));
 if(op==='g9Bounce'&&enemy(id)&&t.selected?.length===1){
  const send=move('battle','hand',id,q);
  return ()=>{if(next().op!=='g9Kaku')return false;send();assert.ok(has('leave',q));};
 }
 if(op==='g9Number'&&t.g45Mode==='Deal'&&!bodies(q).length)return same('battle',q);
 if(op==='g9Number'&&t.family==='ooparts2588'){
  const targets=ids(bodies(q).filter(x=>e.effectiveCard(x,s).cost===v&&!protectedFromLeaving(s,q,x,e)));
  return ()=>{if(!s.leaving)return false;assert.ok(has('declare',p));
   assert.deepEqual(s.leaving.rows.filter(x=>x.player===q&&x.to==='grave').map(x=>x.uid).sort(),targets.sort());};
 }
 if(op==='mugenTap'&&own(id)&&!own(id).tapped){
  return ()=>{if(next().op!=='g43_SkipOffer')return false;
   assert.ok(own(id)?.tapped&&has('mugenCrime',p,next().source)&&has('play',p,next().source));};
 }
 if(op==='ninjaResolve'&&own(id)&&at('hand',t.uid)){
  const unchanged=all([keep('battle',id),keep('hand',t.uid)]);
  const swap=all([move('battle','hand',id),move('hand','grave',t.uid)]);
  return ()=>{
   if(has('swapFailed')){unchanged();return;}
   if(!has('leave',p)||!has('effect'))return false;swap();
  };
 }

}
