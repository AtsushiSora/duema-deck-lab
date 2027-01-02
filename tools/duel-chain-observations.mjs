import assert from 'node:assert/strict';
import {availableTop,departure} from './duel-resolution-observations.mjs';

const ids=xs=>xs.map(x=>x.uid);
// Capture identities before a choice. One step can finish other pending effects,
// start a replacement or start another copy of the same ability.
export function chainExpectation(s,a,e){
 const d=s.decision;
 if(!d)return;
 const t=d.task??d,op=t.op??a.kind,p=t.p??a.player,q=1-p;
 const own=s.players[p],enemy=s.players[q],v=d.choices?.[a.choice]?.value;
 const id=typeof v==='string'?v:v?.uid;
 const at=(zone,x,i=p)=>s.players[i][zone]?.find(y=>y.uid===x);
 const n=s.log.length,events=()=>s.log.slice(n);
 const logged=(type,card)=>events().some(x=>x.type===type&&(!card||x.cardId===card));
 const next=()=>s.decision?.task??s.decision??{};
 const follow=(name,fields={})=>{
  assert.equal(next().op??next().type,name);
  for(const [key,value] of Object.entries(fields))assert.deepEqual(next()[key],value,name+' '+key);
 };
 const move=(from,to,x,i=p)=>{
  const card=at(from,x,i);assert.ok(card,op+' origin '+x);
  return ()=>{
   assert.ok(!at(from,x,i),op+' retained '+x);
   assert.equal(at(to,x,i)?.cardId,card.cardId,op+' destination '+x);
  };
 };
 // When the creature itself is redirected the selected evolution bases never leave the grave.
 const redirectedToMana=(x,from,cardId)=>{
  if(!events().some(r=>r.type==='entryReplace'&&r.player===p&&r.cardId===cardId&&r.text.endsWith('マナへ')))return false;
  assert.equal(at('mana',x)?.cardId,cardId);
  assert.ok(!at('battle',x)&&(from==='mana'||!at(from,x)));
  return true;
 };
 const origin=d.playAction?.origin??'hand';
 if(op==='evolve'&&at(origin,a.uid)&&(origin==='mana'||(a.baseUid&&at('grave',a.baseUid)&&e.card(at(origin,a.uid)).meteorDoom))){
  if(a.baseUid&&at('grave',a.baseUid))return ()=>{
   follow('g24_Bases',{uid:a.uid,mode:'cast',selected:[a.baseUid],p});
   assert.ok(at('grave',a.baseUid)&&at(origin,a.uid));
  };
  if(a.baseUid&&at('battle',a.baseUid)){
   if(enemy.battle.some(x=>e.card(x).g38Bell&&!x.sealed&&!x.faceDown&&!e.abilitiesIgnored(s,x)&&
      (e.card(x).g898BellMax??Infinity)>=e.card(at(origin,a.uid)).cost)){
    const back=move('mana','hand',a.uid);
    return ()=>{
     back();assert.ok(at('battle',a.baseUid)&&logged('entryReplace',a.cardId));
     assert.ok(!at('battle',a.uid));
    };
   }
   const enter=move('mana','battle',a.uid);
   return ()=>{
    enter();assert.ok(!at('battle',a.baseUid)&&at('battle',a.uid).under.some(x=>x.uid===a.baseUid));
   };
  }
  if(!a.baseUid){
   const enter=move('mana','battle',a.uid);
   return ()=>{enter();assert.ok(!at('battle',a.uid).under?.length&&logged('play',a.cardId));};
  }
 }
 if(op==='g24_Bases'&&t.mode==='cast'){
  const selected=[...t.selected];
  if(v==='reset'){
   const grave=ids(own.grave);
   return ()=>{
    follow(op,{p,uid:t.uid,selected:[]});
    assert.deepEqual(ids(own.grave),grave);
   };
  }
  if(id){
   assert.ok(at('grave',id)&&!selected.includes(id));
   return ()=>{
    follow(op,{p,uid:t.uid,selected:[...selected,id]});
    for(const x of [...selected,id])assert.ok(at('grave',x));
   };
  }
  if(v===false&&['hand','mana'].includes(t.args?.[5])&&at(t.args[5],t.uid)){
   const from=t.args[5],cardId=at(from,t.uid).cardId,enter=move(from,'battle',t.uid);
   const pp=enemy.battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).g35Role==='pp')&&e.card(cardId).cost>own.mana.length;
   return ()=>{
    if(pp&&redirectedToMana(t.uid,from,cardId)){
     for(const x of selected)assert.ok(at('grave',x));
     return;
    }
    enter();assert.deepEqual(ids(at('battle',t.uid).under),selected);
    for(const x of selected)assert.ok(!at('grave',x));
   };
  }
 }
 if(op==='g20Deploy'&&v===false&&at('g20Holding',t.uid)){
  const enter=move('g20Holding','battle',t.uid);
  const rest=own.g20Holding.filter(x=>x.uid!==t.uid);
  const remaining=ids(rest),automatic=rest.map(x=>[x.uid,x.cardId]);
  return ()=>{
   enter();
   // Gate can immediately deploy the next non-evolution and stop for trigger ordering.
   if(remaining.length&&!own.g20Holding?.length&&s.decision?.type==='effectOrder'){
    for(const [uid,cardId] of automatic){
     assert.equal(at('battle',uid)?.cardId,cardId);
     assert.ok(!e.card(cardId).evolution);
    }
    return;
   }
   assert.deepEqual(ids(own.g20Holding??[]),remaining);
   if(remaining.length)follow(op,{uid:remaining[0],p});
  };
 }
 if(op==='g34_ShidenEntry2555'&&v===true){
  const ref={...t.entrant};
  return ()=>{
   assert.equal(at('battle',ref.uid)?.incarnation,ref.incarnation);
   assert.deepEqual(at('battle',t.uid)?.crossedTo,ref);
   assert.ok(logged('crossGear'));
  };
 }
 if(op==='g44_Bella'&&[0,1].includes(v)){
  const [uid]=availableTop(s.players[v],1);
  if(uid)return ()=>follow('g44_BellaLook',{p,owner:v,uid,source:t.source});
 }
 if(op==='g44_BellaLook'){
  const deck=ids(s.players[t.owner].deck);
  assert.ok(deck.includes(t.uid));
  if(v)deck.push(...deck.splice(deck.indexOf(t.uid),1));
  return ()=>{assert.deepEqual(ids(s.players[t.owner].deck),deck);assert.notEqual(s.decision,d);};
 }
 if(op==='g18_Mekraid'&&v===null&&t.uids){
  const remaining=[...t.uids];
  return ()=>{follow('g18_Order',{p,remaining});for(const x of remaining)assert.ok(at('deck',x));};
 }
 if(op==='g18_MusashiDraw'&&v===null){
  const deck=ids(own.deck),hand=ids(own.hand);
  return ()=>{assert.notEqual(s.decision,d);assert.deepEqual(ids(own.deck),deck);assert.deepEqual(ids(own.hand),hand);};
 }
 if(op==='g7Terminal'&&v===null&&s.pendingEffects?.some(x=>x.task?.op===op&&x.source===t.source)){
  const shields=s.players.map(x=>ids(x.shields)),queued=s.pendingEffects.find(x=>x.task?.op===op&&x.source===t.source);
  return ()=>{
   assert.ok(!s.g7TerminalUsed?.[p]&&!s.pendingEffects.includes(queued));
   assert.notEqual(s.decision,d);assert.deepEqual(s.players.map(x=>ids(x.shields)),shields);
  };
 }
 if(op==='g34_DrawUpTo'&&v===null&&own.deck.length===1&&s.pendingEffects?.some(x=>x.player===p&&x.effect==='entry')){
  const draw=move('deck','hand',own.deck[0].uid),pending=[...s.pendingEffects];
  return ()=>{
   if(!own.deck.length){
    draw();assert.ok(logged('draw')&&pending.some(x=>!s.pendingEffects.includes(x)));
    assert.ok(e.gameFinished(s)&&s.winner===q);
   }else{assert.notEqual(s.decision,d);assert.equal(own.deck.length,1);}
  };
 }
 if(op==='g9FireModes'&&t.remaining===1&&t.selected[0]===0&&v===1)return ()=>{
  follow('execute',{origin:'hand',max:3,deploy:true,p});
  assert.ok(s.extTasks.some(x=>x.op==='g9FireMode'&&x.mode===1&&x.source===t.source));
 };
 if(op==='g9FireMode'&&t.mode===1&&at('battle',id)){
  const turn=s.turn;
  return ()=>assert.ok(at('battle',id)?.g9Speed?.some(x=>x.spellSource===t.source&&x.turn===turn));
 }
 if(op==='g34_Choose'&&t.modes?.[v]?.defs?.[0]?.op==='Choose'){
  const mode=t.modes[v].defs[0];
  return ()=>follow(op,{p,source:t.source,modes:mode.modes,g1045Preselect:mode.g1045Preselect});
 }
 if(op==='g34_Choose'&&t.modes?.[v]?.defs?.[0]?.op==='CountPower561'&&t.modes[v].defs[0].zone==='grave'&&t.modeSelections?.length===1&&t.modeSelections[0]===v){
  const change=t.modes[v].defs[0].amount*own.grave.length;
  const targets=enemy.battle.filter(x=>e.isCreature(s,x)).map(x=>({uid:x.uid,before:e.power(x,false,s),dest:e.card(x).death==='mana'?'mana':'grave',shield:x.exLifeShieldUid}));
  if(targets.length)return ()=>{
   for(const x of targets){
    const current=at('battle',x.uid,q);
    if(x.before+2*change<=0){
     assert.ok(!current&&at(x.dest,x.uid,q));
     if(x.shield){
      assert.ok(!at('shields',x.shield,q)&&at('grave',x.shield,q));
      if(x.dest==='grave')assert.ok(enemy.grave.indexOf(at('grave',x.shield,q))<enemy.grave.indexOf(at('grave',x.uid,q)));
     }
    }else assert.equal(e.power(current,false,s),x.before+2*change);
   }
  };
 }
 if(op==='g159C_JBig'||(op==='g35_Custom'&&t.name==='copyEntry')){
  const entry=t.entries?.[v];
  if(entry?.effect==='entry'&&entry.original==='dm25ex2-008'){
   const pending=s.pendingEffects.map(x=>x.effectId);
   if(!own.hand.length)return ()=>{
    follow('effectOrder',{player:p});
    assert.deepEqual(s.pendingEffects.map(x=>x.effectId),pending);
    assert.equal(own.hand.length,0);
   };
   return ()=>follow('g34_Select',{source:entry.source,uid:t.uid,origin:'hand',deploy:true,n:2});
  }
  if(entry?.effect==='entry'&&entry.original==='dm26rp3-S003'&&op==='g159C_JBig'){
   return ()=>{follow('g34_LookPick',{source:entry.source,uid:t.uid,n:3});assert.ok(logged('reveal',entry.source));};
  }
 }
 if(op==='g43_Razel'){
  const selected=[...t.selected,v];
  assert.ok(!t.selected.includes(v));
  return ()=>{
   follow(selected.length===1?op:'g43_OpponentMode',{p,selected,source:t.source});
   assert.equal(s.decision.player,selected.length===1?p:q);
  };
 }
 if(op==='g43_OpponentMode'&&t.selected.includes(v)){
  assert.equal(a.player,q);
  if(v===3&&enemy.shields.length){
   const count=Math.min(2,enemy.shields.length);
   return ()=>follow('g43_Shields',{p,n:count,selected:[]});
  }
  if(v===2){
   const start=s.g43UntapLimits?.length??0,turns=enemy.turns;
   return ()=>assert.ok(s.g43UntapLimits?.slice(start).some(x=>x.p===q&&x.source===t.source&&x.turns===turns));
  }
 }
 if(op==='g43_Shields'&&id){
  const selected=[...t.selected,id];
  if(selected.length<t.n)return ()=>{follow(op,{selected});assert.ok(at('shields',id,q));};
  const checks=selected.map(x=>move('shields','hand',x,q));
  return ()=>{checks.forEach(f=>f());assert.ok(logged('break'));};
 }
 if(op==='g39_Katsu'&&v===0)return ()=>follow('g39_KatsuTarget',{p,uid:t.uid,remaining:t.remaining});
 if(op==='g39_KatsuTarget'&&id&&t.stage===0&&at('battle',id,q)){
  const blocker=e.card(at('battle',id,q)).blocker;
  const destroyed=blocker&&departure(s,q,id,'grave');
  return ()=>{
   if(blocker)destroyed();
   else assert.ok(at('battle',id,q)?.tapped);
   if(t.remaining>1)follow('g39_Katsu',{remaining:t.remaining-1,uid:t.uid});
  };
 }
 if(op==='judgeAgain'&&s.judge){
  const {round,wins}=s.judge,tops=s.players.map(x=>availableTop(x,1)[0]);
  return ()=>{
   if(s.decision?.type==='judgeCost'){
    assert.equal(s.judge.round,round+1);
    assert.ok(logged('judgeReveal'));
    assert.deepEqual(ids(s.judge.revealed),tops);
    return;
   }
   assert.ok(logged('judgeReveal')&&logged('judgeResult'));
   if(s.judge?.round===round+1){
    if(!s.judge.prohibited?.some(Boolean)){
     assert.deepEqual(ids(s.judge.revealed),tops);
     for(const [i,uid] of tops.entries())assert.equal(s.players[i].deck.at(-1)?.uid,uid);
    }
    const costs=s.judge.costs.map(x=>x==='∞'?Infinity:x==='no-card'?-Infinity:x);
    assert.equal(s.judge.wins,wins+Number(costs[p]>=costs[q]));
   }else assert.notEqual(s.decision,d);
  };
 }

 if(op==='g34_KareilTop1959'&&[0,1].includes(v)){
  const [target]=availableTop(s.players[v],1);
  if(target)return ()=>{follow('g34_KareilFinish1959',{owner:v,target});assert.ok(logged('look')||logged('reveal'));};
 }
 if(op==='g34_KareilFinish1959'&&v===true&&at('deck',t.target,t.owner))return move('deck','grave',t.target,t.owner);
 if(op==='g34_Offer'&&v===true&&t.defs?.[0]?.op==='RevealMove514'&&t.defs[0].to==='battle'){
  const x=t.defs[0].target;
  if(at('deck',x))return move('deck','battle',x);
 }
 if(op==='g34_GravePick598'&&t.mode==='destroy'&&v===null&&!t.selected.length){
  const grave=ids(own.grave);
  return ()=>{follow('g34_Target',{source:t.source,p});assert.deepEqual(ids(own.grave),grave);};
 }
 if(op==='g34_Break278'&&at('shields',id,q)){
  const broken=move('shields','hand',id,q);
  return ()=>{broken();assert.ok(logged('break'));};
 }
 if(op==='g34_Target'&&t.g1438ExtraBreak&&t.untap&&at('battle',id,v.p)){
  const ref={uid:id,incarnation:at('battle',id,v.p).incarnation},start=s.extLimits?.length??0;
  return ()=>{
   assert.equal(at('battle',id,v.p)?.tapped,false);
   const limit=s.extLimits.slice(start).find(x=>x.kind==='g412ExtraBreak'&&x.player===v.p&&x.ref.uid===id);
   assert.deepEqual(limit?.ref,ref);assert.equal(limit.amount,t.g1438ExtraBreak);
  };
 }
 if(op==='g34_Target'&&t.g1739Shuffle&&t.to==='deck'&&at('battle',id,v.p)){
  const card=at('battle',id,v.p).cardId;
  return ()=>{
   assert.ok(!at('battle',id,v.p)&&logged('leave',card));
   if(!at('deck',id,v.p)){
    assert.ok(at('hand',id,v.p)&&events().some(x=>x.type==='draw'&&x.player===v.p));
    assert.ok(events().find(x=>x.type==='leave'&&x.cardId===card).text.includes('山札'));
   }
  };
 }
 if(op==='g34_Ramp'&&Number.isInteger(v)&&v>0&&enemy.battle.some(x=>e.card(x).ningyo&&!x.sealed&&!x.faceDown)){
  const checks=availableTop(own,v).map(x=>move('deck','grave',x));
  if(checks.length)return ()=>checks.forEach(f=>f());
 }
 if(op==='g34_Select'&&t.n==='all'&&t.origin==='hand'&&t.deploy&&id&&own.deck.length===1){
  const chosen=[...t.selected,id],top=own.deck[0].uid;
  const position=chosen.findIndex(x=>at('hand',x)&&e.card(at('hand',x)).exLife);
  if(position>=0)return ()=>{
   if(!e.gameFinished(s)&&next().op===op&&next().source===t.source){
    follow(op,{selected:chosen,uid:t.uid,p});
    for(const x of chosen)assert.ok(at('hand',x)&&!at('battle',x));
    assert.ok(at('deck',top)&&!logged('exLifeAdd'));
    return;
   }
   assert.ok(e.gameFinished(s));
   assert.ok(logged('exLifeAdd')&&logged('finish')&&!own.deck.length&&at('shields',top));
   assert.equal(at('battle',chosen[position])?.exLifeShieldUid,top);
   for(const [i,x] of chosen.entries()){
    assert.ok(at(i<=position?'battle':'hand',x));
    assert.ok(!at(i<=position?'hand':'battle',x));
   }
  };
 }
 if(op==='g29_ArcLeave'&&v===true){
  const [top]=availableTop(own,1);
  if(top){
   const add=move('deck','shields',top);
   return ()=>{add();assert.ok(logged('shieldAdd'));};
  }
 }
 if(op==='g82_SearchPick'&&id&&t.to==='grave'&&t.ids?.includes(id)){
  const selected=move('deck','grave',id);
  return ()=>{selected();assert.ok(!own.g34Protected?.includes(id)&&logged('reveal'));};
 }
 if(op==='g85_RomanoCast'&&id&&at('grave',id)){
  const card=at('grave',id).cardId,cast=move('grave','deck',id);
  return ()=>{
   assert.ok(logged('gaiaSummon',card));
   if(s.extSpells?.some(x=>x.inst.uid===id))assert.ok(!at('grave',id));
   else{cast();assert.equal(own.deck.at(-1).uid,id);}
  };
 }
 if(op==='g4_World'&&v?.origin==='grave'&&at('grave',id)){
  const card=at('grave',id).cardId;
  return ()=>{
   assert.ok(!at('grave',id)&&logged('gaiaSummon',card));
   assert.ok(s.extSpells?.some(x=>x.inst.uid===id&&x.inst.cardId===card)||at('deck',id)||at('battle',id));
  };
 }
 if(op==='g24_Meteor'&&id&&at('battle',t.uid)?.under?.some(x=>x.uid===id)){
  const base=ids(at('battle',t.uid).under).filter(x=>x!==id);
  return ()=>{
   assert.deepEqual(ids(at('battle',t.uid).under??[]),base);
   assert.ok(at('grave',id));follow('g24_Minus',{amount:9000,p});
  };
 }
 if(op==='g24_DoomRevive'&&at('grave',id)&&enemy.shields.some(x=>x.faceUp&&e.card(x).g26Hustle)){
  const cardId=at('grave',id).cardId;
  return ()=>assert.ok(redirectedToMana(id,'grave',cardId));
 }
 if(['g1_KiinaryRevive','g24_DoomRevive'].includes(op)&&at('grave',id))return move('grave','battle',id);
 if(op==='g19SheketAttack'&&at('battle',id,q))return departure(s,q,id,'shields');
 if(op==='g15_PeaceElement'&&at('battle',id))return departure(s,p,id,'shields');
 if(op==='g19Venerak'&&v===true&&at('battle',t.target,q))return departure(s,q,t.target,'shields');
 if(op==='g17_Scarlet'&&at('battle',id))return departure(s,p,id,'mana');
 if(op==='g75_Destroy'&&at('battle',id,q))return departure(s,q,id,'grave');
 if(op==='g12Loss'&&v?.kind==='hunter'&&at('battle',id)){
  const sacrifice=move('battle','grave',id);
  return ()=>{sacrifice();assert.ok(logged('lossReplace')&&s.winner!==q);};
 }
 if(op==='replaceMillStay1351'&&at('battle',d.uid)){
  const row=s.leaving.rows.find(x=>x.uid===d.uid),top=availableTop(own,5),serial=at('battle',d.uid).incarnation;
  return ()=>{
   assert.equal(at('battle',d.uid)?.incarnation,serial);
   if(row.exchange){
    assert.deepEqual(availableTop(own,5),top);
    assert.ok(!logged('stay')&&!s.leaving);
   }else{
    assert.ok(logged('stay'));
    for(const uid of top)assert.ok(at('grave',uid)&&!at('deck',uid));
   }
  };
 }
 if(op==='g47_ManhattanEnemy'&&t.self===null&&id&&at('battle',id,q)){
  const rest=enemy.battle.filter(x=>x.uid!==id&&e.isCreature(s,x)).map(x=>departure(s,q,x.uid,'mana'));
  return ()=>{assert.ok(at('battle',id,q));rest.forEach(f=>f());};
 }
 if(op==='g19Minus'&&at('battle',id,q)){
  const before=e.power(at('battle',id,q),false,s);
  if(before<=3000)return departure(s,q,id,'grave');
  return ()=>assert.equal(e.power(at('battle',id,q),false,s),before-3000);
 }
 if(op==='g24_Minus'&&at('battle',id,q)&&e.card(at('battle',id,q)).starEvolution){
  const victim=at('battle',id,q),under=victim.under?.[0];
  // A reduced-cost attacker can destroy itself after the final trigger.
  // An intervening choice must still see the reduced top, not the base.
  const after=e.power(victim,false,s)-t.amount;
  const reckless=s.attackLifecycle?.g40Reckless?.ids.some(x=>x.uid===id&&x.incarnation===victim.incarnation);
  if(under&&(after<=0||reckless)){
   const base=under.uid,top=victim.cardId;
   const basePower=e.card(under).power+after-e.card(victim).power;
   return ()=>{
    if(after>0&&s.attackLifecycle?.uid===id){
     const current=at('battle',id,q);
     assert.equal(current?.under?.[0]?.uid,base);
     assert.equal(e.power(current,false,s),after);
     return;
    }
    assert.ok(!at('battle',id,q)&&at('grave',id,q)&&logged('reconstruct',top));
    // A restored Tamaseed is not a zero-power creature.
    const seed=e.card(under).type==='seed'&&e.card(under).power===0;
    assert.ok(at(!seed&&basePower<=0?'grave':'battle',base,q));
   };
  }
 }
 if((op==='g18_Musashi'||(op==='g34_Target'&&t.g242PowerMinus))&&at('battle',id,q)){
  const x=at('battle',id,q);
  if(e.card(x).caddy&&(op==='g18_Musashi'||e.power(x,false,s)+t.power<=0)){
   const send=move('battle','mana',id,q);
   return ()=>{send();assert.ok(logged('leave',x.cardId));};
  }
 }
 if((op==='g16Deathmatch'&&v===true)||(op==='g17_BattleReplace'&&v===null)){
  const rows=t.rows??[{p,uid:t.uid},{p:t.owner,uid:t.target}];
  const names=rows.map(x=>e.card(at('battle',x.uid,x.p)).name.split(' / ')[0]);
  return ()=>{
   const battle=events().find(x=>x.type==='battle');
   assert.ok(battle&&names.every(x=>battle.text.includes(x)));
  };
 }
 if(op==='effect'&&a.targets?.length===1){
  const {player,uid}=a.targets[0];
  if(d.effect==='tap'&&at('battle',uid,player)?.tapped)return ()=>{
   assert.ok(at('battle',uid,player)?.tapped&&logged('effect'));
  };
  if(d.effect==='manaRemoval'&&at('battle',uid,player))return departure(s,player,uid,'mana');
 }


 if(op==='g34_Choose'&&t.modes?.[v]?.defs?.[0]?.op==='GravePick598'){
  const {mode}=t.modes[v].defs[0];
  return ()=>follow('g34_GravePick598',{source:t.source,mode,uid:t.uid});
 }
 if(op==='modes'&&t.family==='icicle'&&t.selected.length===1&&t.selected[0]===0&&v===0&&
    enemy.battle.length&&enemy.battle.every(x=>x.justDiverActive)){
  const limits=s.extLimits?.length??0,spell=s.extSpells?.find(x=>x.inst.cardId===t.source);
  return ()=>{
   assert.notEqual(s.decision,d);
   assert.ok(!s.extLimits?.slice(limits).some(x=>x.player===q&&['attack','block'].includes(x.kind)));
   if(spell)assert.ok(at('grave',spell.inst.uid));
  };
 }
 if(op==='g15_Peace'&&v==='element'&&t.remaining===1&&!own.battle.length&&
    enemy.battle.every(x=>e.card(x).cost>3||e.card(x).untargetable)){
  const field=ids(enemy.battle);
  return ()=>{assert.deepEqual(ids(enemy.battle),field);assert.ok(at('grave',t.uid));};
 }
 if(op==='g28_ManaDeploy'&&at('mana',id)&&enemy.battle.filter(x=>e.card(x).tokoshie).length>=2){
  const cardId=at('mana',id).cardId;
  return ()=>{
   const pending=s.g22Entries?.find(x=>x.inst.uid===id);
   follow('g22Replace',{entryUid:id});
   assert.ok(!at('mana',id)&&!at('battle',id)&&pending?.choices.length>=2);
   assert.equal(pending.inst.cardId,cardId);assert.equal(pending.p,p);
  };
 }
 // Check the source of the redirect before accepting a non-battle destination.
 const active=flag=>enemy.battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x)[flag]&&!e.abilitiesIgnored(s,x));
 const redirected=(from,to,uid)=>{
  const cardId=at(from,uid).cardId;
  return ()=>{
   assert.ok(logged('entryReplace',cardId));
   assert.equal(at(to,uid)?.cardId,cardId);
   assert.ok(!at('battle',uid)&&(from===to||!at(from,uid)));
  };
 };
 if(['g19SelectDeploy','g23_BalPut'].includes(op)&&t.origin==='hand'&&
    enemy.shields.some(x=>x.faceUp&&e.card(x).g26Hustle)){
  const target=op==='g23_BalPut'&&v===true?t.uid:id;
  if(at('hand',target))return redirected('hand','mana',target);
 }
 if(op==='g29_Arc'&&at('hand',id)&&s.active===p&&enemy.battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).g35Role==='zoro'))
  return redirected('hand','extra',id);
 if(op==='g17_Heavy'&&at('mana',id)&&active('tokoshie'))return redirected('mana','mana',id);
 if(op==='g13_Lord'&&v?.origin==='grave'&&at('grave',id)&&active('tokoshie'))return redirected('grave','mana',id);
 if(op==='summonGaia'&&at('hand',a.uid)&&active('gaiaEntry')){
  const sent=redirected('hand','mana',a.uid);
  return ()=>{sent();assert.ok(logged('gaiaSummon',a.cardId));};
 }
 if(v===null){
  if(['g3_Fight','g11_Fight'].includes(op)&&at('battle',t.uid)){
   const serial=at('battle',t.uid).incarnation;
   return ()=>{
    assert.notEqual(s.decision,d);
    assert.equal(at('battle',t.uid)?.incarnation,serial);
    assert.ok(!logged('battle'));
   };
  }
  if(op==='g9Bounce'||op==='g37Bounce'){
   if(t.selected.length){
    const checks=t.selected.map(x=>departure(s,at('battle',x)?p:q,x,'hand'));
    return ()=>checks.forEach(f=>f());
   }
   const fields=s.players.map(x=>ids(x.battle));
   return ()=>{assert.notEqual(s.decision,d);assert.deepEqual(s.players.map(x=>ids(x.battle)),fields);};
  }
  const unchanged={g85_RomanoCast:'grave',g5Recover:'grave',g38_Esmer:'shields',g38_YabadanMill:'deck'}[op];
  if(unchanged&&!t.selected?.length){
   const before=ids(own[unchanged]);
   return ()=>{
    assert.notEqual(s.decision,d);assert.deepEqual(ids(own[unchanged]),before);
    if(op==='g85_RomanoCast')assert.ok(!logged('gaiaSummon'));
   };
  }
 }
}
