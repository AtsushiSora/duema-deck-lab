import assert from 'node:assert/strict';

// Operation contracts for resolving extended choices. Capture identity before
// step(), including the owner when the chooser is acting on the other player.
const groups=rows=>new Map(Object.entries(rows).flatMap(([value,ops])=>ops.split(' ').map(op=>[op,value])));
const zones={H:'hand',B:'battle',G:'grave',D:'deck',M:'mana',S:'shields'};
const transfers=groups({
 HB:'g14_MMMPut deployEvolve g13_SB g15_LightEvolution g19SelectDeploy g28_Execute g33_FinalPick g50_RxEvolve urEvolve',
 BG:'allowLeave g31_Heavy g33_Destroy g38_Yabadan g3_Fight g40_BadDebt g44_SchoolOpponent g49_HumptyDestroy g50_Feather darkFight destroyCost',
 BH:'g3_Bounce g17_Bounce elementBounce g48_MercuryBounce g48_Bounce s6Bounce',
 GH:'g24_GraveHand g38_Sycrill g49_JaouReturn',
 HG:'g13_Murder g24_Loot g34_HandFollow584 g34_KatsuLoot321 g37Cho g37Testa g38_DoryumCost g50_GodDiscard s6Inspect',
 MH:'g17_ReturnMana g1_ManaHand g27_Recover g2_ReturnCreature g36Recover g48_ManaHand g5Siren g81_Saiphos',
 SH:'g19AmeliaReturn g19Dran g26_Saint g31_Oni g34_Break497 g34_ShieldHandFollow1017 g40_Break g48_EmeralTake g49_Jaou jadowShield judgeBreak replaceEscape',
 HS:'g37ShieldHand g48_Emeral g48_Pakrio g56_Emeral',
 HM:'g47_HandMana g5HandMana',
 BM:'g17_Scarlet g16ManaTarget g1_Sky',
 MB:'g1_SkyDeploy g21MinoAttack',
 DH:'g14_Prison g28_TakaPick g3_Katsu g47_LookPick g82_SearchPick search',
 DB:'g8_FinalNext g12Next g17_Mekraid g18_Mekraid g19MekraidLook g27_WestUse g34_DoubleRaidUse revealEvolve',
 GB:'evolve g3_JaouDeploy g45_BruceRevive g45_SagaPick',
 BS:'g10_Shield g8_Zeos',
 BD:'g15_Korail',HD:'g27_HandTop g2_Zard g48_TopHand g50_Storie',
 SG:'replaceCryShield2633',MG:'g34_ExtremeMetalMana2642',GM:'g21MinoRecover',SM:'g38_Esmer'
});
const multi=new Set('g14_G3Pick g8_FinalPick g38_DoryumCost g48_TopHand g34_DoubleRaidPick g12Select g17_YukiCharge g1_WatchBounce g20Shuffle g21Shutter g24_UraReplace g27_Recover g27_Tap g28_Modes g34_GravePick598 g34_MarshalExchange1648 g37ChoTargets g39_Pointer g3_FinalSelect g44_SchoolSelect g49_InterviewTargets g7Select g91_NatsukiPick g34_Break497'.split(' '));
const topMoves=groups({
 hand:'g14_Helt g19SheketDraw g23_DrawUpTo g48_Flower g50_GodEnd',
 mana:'g16OptionalRamp g25_Pegasus g27_Golgy',
 shields:'g19Shield g26_TopShield g36DNA'
});
const declined=groups({
   hand:'execute g34_Execute g47_Execute g18_Bui g18_Generate g15_AQ g15_LightSeed g15_StarEvo g17_YukiCharge g20Select g34_DiscardFor248 g50_RxEvolve urEvolve g35_Custom g14_MMMPut skipDeploy skipGaiaSummon',
   grave:'g13_FootRecover g20Takeback g38_Sycrill g45_SagaPick g49_JaouReturn s6MaryRevive recycleSelect',
   shields:'g49_Jaou g34_ShieldHandFollow1017',
   mana:'g1_SkyDeploy g28_ManaDeploy g34_CrystalManaDown1175',
   deck:'g11_Search g13_Mill g34_DrawUpTo g34_RaidPick g28_PizzaPick optionalDrawOne optionalLoot g8_FinalPick g12Dragon',
   battle:'destroyCost g31_Heavy g50_JoEnd s6Sacrifice g3_Bounce g1_WatchBounce g10_Shield g34_Target g26_Ever g17_Heavy g75_Dolzark g29_Arc g40_Fiona g13_Lord g9Hime g38_Party g48_Max',
   battleEvent:'g34_FightPair586 g34_FightEnemy240 g35_Fight g50_Battle darkFight',
   reveal:'g17_RevealHand',skipTurn:'g1_Skip',ramp:'g17_TermMana',end:'endJagan',cast:'g24_Timp'
  });
const follow={
 g13_Makua:'g13_GravePlayer',g13_WMek:'g13_MekPick',g15_Slotton:'g15_LightEvolution',g15_Rune:'execute',
 g17_RevealCost:'g17_LakeBounce',g17_Terminal:'g17_TermDraw',g18_ChooseFreeCross927:'g18_FreeCross',
 g19Mekraid:'g19MekraidLook',g1_Kiinary:'g1_KiinaryBounce',g20Sharappu:'g20Shuffle',g23_Gareck:'revive',
 g27_West:'g27_WestUse',g2_FireCost:'destroyCost',g31_Metal:'g34_ExtremeMetalMana2642',
 g33_Mirror:'g33_MirrorShield',g34_Peek585:'g34_Picador2730',g37GalaxyMax:'g37ShieldHand',
 g38_Ukidu:'g38_UkiduReplace',g40_Sonkun:'g40_Break',g48_Loot:'discard',
 g5Courage:'destroyPower',g8_DragonShield:'g8_DragonShieldStack',g8_Savak:'g8_SavakShield',g9FireModes:'execute',
 replaceEver:'everShields',replaceGraveBottom1202:'graveBottomStay1202',replaceMana:'leaveMana',stopJudge:'judgeBreak'
};
const uid=x=>x?.uid??x;

// Cards set aside by a pending look/reveal are in the deck array but cannot be drawn.
export function availableTop(player,n){
 const held=new Set(Object.entries(player).filter(([key,list])=>/^g[0-9]+(Protected|Reveals)$/.test(key)&&Array.isArray(list)).flatMap(([,list])=>list));
 const ids=[];
 for(const card of player.deck){
  if(ids.length>=n)break;
  if(!held.has(card.uid))ids.push(card.uid);
 }
 return ids;
}
// A move may still be awaiting the replacement decision. Otherwise
// account for the same incarnation and every card actually spent to stay.
// A shield-force lock and Zaze's temporary protection are not replacements.
// A valid non-move must preserve the exact incarnation and its layers.
export function protectedFromLeaving(s,p,x,e){
 return x.g26Stay===p||s.players[p].battle.some(y=>y.g35ShieldForce&&!y.sealed&&!y.faceDown&&
  e.card(y).g35Role==='galaxy'&&s.players[p].shields.some(r=>r.uid===y.g35ShieldForce||r.shieldStack?.some(z=>z.uid===y.g35ShieldForce)));
}

// A choice between replacement effects temporarily holds the incoming card
// outside normal zones. Match both the entry and its outstanding decision.
export function pendingEntry(s,who,id,cardId,origin,baseUid){
 const task=s.decision?.task;
 if(task?.op!=='g22Replace'||task.entryUid!==id)return false;
 const entry=s.g22Entries?.find(r=>r.inst.uid===id);
 assert.ok(entry&&entry.p===who&&entry.inst.cardId===cardId&&entry.options.origin===origin);
 if(baseUid!==undefined)assert.equal(entry.baseUid,baseUid);
 assert.ok(entry.choices.length&&entry.choices.some(r=>r.owner===task.p));
 assert.ok(!s.players[who][origin].some(x=>x.uid===id)&&!s.players[who].battle.some(x=>x.uid===id));
 return true;
}
export function departure(s,who,id,to){
 const get=(zone,x)=>s.players[who]?.[zone]?.find(c=>c.uid===x);
 const target=get('battle',id);
 if(!target)return;
 const {incarnation,cardId,exLifeShieldUid:shield}=target;
 const under=target.under?.map(uid)??[],start=s.log.length;
 const logged=type=>s.log.slice(start).some(x=>x.type===type&&x.cardId===cardId&&x.player===who);
 return ()=>{
  const current=get('battle',id);
  if(!current)return assert.ok(get(to,id),id+' expected in '+to);
  assert.equal(current.incarnation,incarnation);
  if(s.leaving?.rows.some(r=>r.uid===id&&r.player===who&&r.to===to))return;
  if(shield&&logged('exLifeReplace')){
   assert.ok(!get('shields',shield)&&get('grave',shield)&&!current.exLifeShieldUid);
   return;
  }
  assert.ok(under.length&&logged('gNeoReplace'),id+' missing replacement');
  for(const x of under)assert.ok(get(to,x)&&!current.under?.some(y=>y.uid===x));
 };
}

// A successful entry and an immediate trip to the bottom of the deck
// can occur in the same step. Check both the trigger and the physical card.
export function oriotisBottom(s,p,card,e){
 if(!card||e.card(card).cost<=s.players[p].mana.length||
    !s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).name==='制御の翼 オリオティス'))return;
 const {uid,cardId}=card,start=s.log.length;
 return ()=>{
  const own=s.players[p];
  assert.equal(own.deck.at(-1)?.uid,uid);
  assert.ok(!own.battle.some(x=>x.uid===uid));
  assert.ok(s.log.slice(start).some(x=>x.type==='leave'&&x.player===p&&x.cardId===cardId));
 };
}

export function resolutionExpectation(s,a,e){
 const d=s.decision,t=d?.task??d??{},op=t.op??a.kind,v=d?.choices?.[a.choice]?.value;
 const p=t.p??a.player,q=1-p,id=uid(v)??a.uid??a.shield??(op==='allowLeave'?t.uid:undefined);
 const at=(zone,id,who=p)=>s.players[who]?.[zone]?.find(c=>c.uid===id);
 const owner=(zone,id)=>[p,q].find(i=>at(zone,id,i));
 const next=()=>s.decision?.task??s.decision??{};
 const expectNext=name=>()=>assert.equal(next().op??next().type,name,op);
 const start=s.log.length,events=type=>s.log.slice(start).filter(x=>x.type===type);
 const moved=(zone,to,ids,who=p)=>{
  if(!ids.length||!ids.every(x=>at(zone,x,who)))return;
  return ()=>{for(const x of ids){
   assert.ok(!at(zone,x,who),op+' retained '+x+' in '+zone);
   assert.ok(at(to,x,who),op+' expected '+x+' in '+to);
  }};
 };
 const top=(to,n=1,who=p)=>moved('deck',to,availableTop(s.players[who],n),who);
 const selected=Array.isArray(t.selected)?t.selected:[],picks=selected.map(uid);
 if(op==='g2_Five'&&Number.isInteger(v)&&v>=0&&v<5){
  if(!picks.length)return ()=>{
   expectNext(op)();assert.deepEqual(next().selected,[v]);assert.equal(next().source,t.source);
  };
  if(v===1&&t.selected.length===1&&t.selected[0]===1&&availableTop(s.players[p],4).length===4)return top('hand',4);
 }
 if(op==='g37TapTarget'&&id&&at('battle',id,q))return ()=>{
  expectNext('g37TapMode')();assert.equal(next().target,id);assert.equal(next().p,p);
 };
 if(op==='g37TapMode'&&v==='tap'&&at('battle',t.target,q))return ()=>assert.ok(at('battle',t.target,q)?.tapped);
 if(op==='g28_ExecuteBase'&&id&&at('battle',id)&&at(t.origin,t.uid))return ()=>{
  assert.ok(at('battle',t.uid)?.under?.some(x=>x.uid===id));
  assert.ok(!at('battle',id)&&!at(t.origin,t.uid));
 };
 if(op==='g11_Discard'&&id&&at('hand',id)&&at(t.origin,t.uid)&&id!==t.uid){
  const pay=moved('hand','grave',[id]);
  return ()=>{
   if(next().op!=='g11_Fight')return false;
   pay();assert.equal(next().uid,t.uid);assert.ok(at('battle',t.uid)&&!at(t.origin,t.uid));
  };
 }
 if(op==='g2_BossDeploy'&&v===null){
  const hand=s.players[p].hand.map(uid);
  return ()=>{assert.notEqual(s.decision,d);assert.deepEqual(s.players[p].hand.map(uid),hand);};
 }
 if(op==='g2_BossDeploy'&&id&&at('hand',id))return ()=>{
  if(next().op==='putCreature'){
   assert.equal(next().uid,id);assert.equal(next().p,p);
   assert.equal(next().origin,'hand');assert.equal(next().source,t.source);
   assert.ok(at('hand',id));return;
  }
  assert.ok(!at('hand',id)&&at('battle',id));
 };
 if(op==='g15_Korail'&&id){
  const who=owner('battle',id),target=at('battle',id,who);
  if(target&&(target.exLifeShieldUid||target.under?.length&&e.card(target).gNeo)){
   const verifyLeave=departure(s,who,id,'deck');
   const [drawn]=availableTop(s.players[who],1);
   if(drawn)return ()=>{
    verifyLeave();
    assert.ok(at('hand',drawn,who)&&!at('deck',drawn,who));
   };
  }
 }
 if(op==='g34_Choose'&&t.modes?.[v]?.defs?.[0]?.family==='perfectVictory1372'&&t.modeSelections?.length===1&&t.modeSelections[0]===v)return ()=>{
  expectNext('g9Number')();
  assert.equal(next().family,'perfectVictory1372');
  assert.equal(next().uid,t.uid);
 };
 if(op==='g9Number'&&t.family==='perfectVictory1372'){
  const locks=()=>s.extLimits?.filter(l=>l.kind==='g1372ExactSpellLock'&&l.player===q&&l.cost===v).length||0;
  const before=locks();
  return ()=>{
   assert.equal(locks(),before+1);
   assert.ok(events('declare').some(r=>r.cardId===t.source&&r.text===String(v)+'を宣言'));
  };
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.[0]?.name==='finalRemove'&&!s.players[q].battle.length&&s.attack?.attacker===t.uid){
  const deck=s.players[q].deck.map(x=>x.uid);
  return ()=>{
   if(next().op!=='revResolve')return false;
   assert.equal(next().attacker,t.uid);
   assert.equal(s.attack?.attacker,t.uid);
   assert.ok(at('battle',t.uid)&&at('hand',next().uid));
   assert.equal(s.players[q].battle.length,0);
   assert.deepEqual(s.players[q].deck.map(x=>x.uid),deck);
  };
 }
 if(op==='g40_PlayerRamp'&&[p,q].includes(v)){
  const ids=availableTop(s.players[v],2);
  if(ids.length===2)return moved('deck','mana',ids,v);
  if(ids.length===1&&s.players[v].deck.length===1)return ()=>{
   assert.ok(at('mana',ids[0],v)&&!s.players[v].deck.length);
   assert.equal(s.winner,1-v);
  };
 }
 if(op==='g26_Deploy'&&v===null){
  const before=()=>['hand','battle'].map(zone=>s.players[p][zone].map(x=>x.uid));
  const untouched=before();
  return ()=>{
   if(next().op===op&&next().uid===t.uid)return false;
   assert.deepEqual(before(),untouched);
   assert.equal(events('enter').length,0);
  };
 }
 if(op==='g35_Custom'&&t.name==='hulcusLock'&&at('battle',id,q)){
  const start=s.extLimits?.length||0;
  return ()=>{
   const limits=s.extLimits.slice(start).filter(l=>l.uid===id&&l.player===q&&l.who===p&&l.expires==='start');
   assert.deepEqual(limits.map(l=>l.kind).sort(),['attack','block']);
  };
 }
 if(op==='g35_Custom'&&t.name==='galaxyShield'&&id&&at('shields',id)){
  const take=moved('shields','hand',[id]);
  return ()=>{
   take();
   assert.equal(events('trigger').length,0);
   assert.equal(next().name,'galaxyHand');
   assert.equal(next().uid,t.uid);
  };
 }
 if(op==='g35_Custom'&&t.name==='galaxyHand'&&id&&at('hand',id))return ()=>{
  assert.ok(at('hand',id)&&!at('shields',id));
  assert.equal(next().name,'galaxyFace');
  assert.equal(next().target,id);
  assert.equal(next().uid,t.uid);
 };
 if(op==='g35_Custom'&&t.name==='galaxyFace'&&typeof v==='boolean'&&at('hand',t.target)){
  const place=moved('hand','shields',[t.target]);
  return ()=>{place();assert.equal(at('shields',t.target).faceUp,v);};
 }
 if(op==='g34_Offer'&&v===true&&t.defs?.[0]?.name==='finalRemove')return ()=>{
  if(next().op!=='g35_Custom')return false;
  expectNext('g35_Custom')();
  assert.equal(next().name,'finalRemove');
  assert.equal(next().uid,t.uid);
  assert.deepEqual(next().chosen,[]);
 };
 if(op==='g35_Custom'&&t.name==='finalRemove'&&id&&at('battle',id,q)&&t.chosen?.length===0)return ()=>{
  assert.ok(!at('battle',id,q));
  assert.equal(s.players[q].deck.at(-1)?.uid,id);
 };
 if(op==='g159C_Nyani'&&v==='jbig')return ()=>{
  expectNext('g159C_JBig')();
  assert.equal(next().source,t.source);
  assert.equal(next().uid,t.uid);
 };
 if(op==='g159C_JBig'&&v===0&&t.source.startsWith('ability-copy:dm26rp3-013:dm26rp3-S003')){
  const ids=availableTop(s.players[p],3);
  return ()=>{
   expectNext('g34_LookPick')();
   assert.deepEqual(next().ids,ids);
   assert.equal(next().uid,t.uid);
   assert.ok(next().public&&events('reveal').length);
  };
 }
 if(op==='g28_Gyai'&&v===false||op==='g26_End'&&v===null||op==='g26_DrawDeploy'&&v===null){
  const prior=s.players[p].deck.map(x=>x.uid);
  return ()=>{
   const follow={g28_Gyai:'g28_GyaiRecover',g26_End:'g26_Select',g26_DrawDeploy:'g26_Deploy'}[op];
   if(next().op!==follow)return false;
   assert.equal(next().source,t.source);
   assert.deepEqual(s.players[p].deck.map(x=>x.uid),prior);
  };
 }
 if(op==='breakShields'&&a.shields?.length){
  const broken=moved('shields','hand',a.shields,q);
  if(broken)return ()=>{
   const pending=s.extTasks?.find(x=>x.op==='g19BeforeCommit');
   if(!pending)return broken();
   assert.equal(pending.defender,q);assert.deepEqual(pending.uids,a.shields);
   assert.ok(a.shields.every(x=>at('shields',x,q))&&['g19Shield','g9Kaku'].includes(next().op));
   if(next().op==='g9Kaku')assert.equal(next().source,pending.source);
  };
 }
 if(multi.has(op)&&Array.isArray(t.selected)&&v!=null){
  const expected=structuredClone([...selected,v]),ids=expected.map(uid);
  const plan={
   g37ChoTargets:['battle','grave',q],g44_SchoolSelect:['battle','grave',p],
   g27_Recover:['mana','hand',p],
   g34_GravePick598:['grave','deck',t.owner],g49_InterviewTargets:['battle','grave',q]
  }[op];
  const bounce=op==='g1_WatchBounce'&&ids.map(x=>departure(s,owner('battle',x),x,'hand'));
  const verify=plan&&moved(plan[0],plan[1],ids,plan[2]);
  const broken=op==='g34_Break497'?owner('shields',id):undefined;
  const shields=s.players[broken]?.shields.map(uid);
  const castles=new Set(s.players[broken]?.shields.filter(x=>x.faceUp&&e.card(x).gCastle).map(uid));
  const remaining=t.ids?.filter(x=>!ids.includes(x));
  const firstMode=op==='g28_Modes'?Math.min(...expected):undefined;
  const drawn=firstMode===0?availableTop(s.players[p],2):[];
  return ()=>{
   if(next().op===op&&next().selected?.length===expected.length){
    if(op==='g28_Modes')assert.equal(next().remaining,t.remaining-1);
    assert.deepEqual(next().selected,expected,op);
    return;
   }
   if(op==='g14_G3Pick'){
    for(const x of ids)assert.ok(at('battle',x)?.g14G?.some(row=>row.turn===s.turn));
    return;
   }
   if(bounce){
    for(const check of bounce){assert.ok(check);check();}
    return;
   }
   if(verify)return verify();
   if(op==='g48_TopHand')return assert.deepEqual(s.players[p].deck.slice(0,ids.length).map(uid),ids);
   if(op==='g38_DoryumCost')return assert.ok(ids.every(x=>at('grave',x)));
   if(op==='g34_Break497'&&shields){
    for(const x of shields){
     const hit=t.keep==null?ids.includes(x):!ids.includes(x);
     assert.ok(at(hit?(castles.has(x)?'grave':'hand'):'shields',x,broken));
    }
   }else if(op==='g28_Modes'){
    assert.equal(t.remaining,1);
    assert.equal(next().op,['g28_HandDeck','g28_Execute','g28_ElementMana'][firstMode]);
    assert.equal(next().source,t.source);
    assert.deepEqual(next().selected,expected);
    if(firstMode===0){
     assert.equal(drawn.length,2);
     for(const key of drawn)assert.ok(at('hand',key)&&!at('deck',key));
    }
   }else if(op==='g34_DoubleRaidPick'||op==='g12Select'){
    if(op==='g34_DoubleRaidPick'&&next().op==='g34_Order'){
     // Both picks can be revealed even if neither can currently enter.
     assert.deepEqual(next().ids,t.ids);assert.equal(next().rest,'bottom');
     assert.equal(events('reveal').length,expected.length);
     for(const x of expected)assert.ok(at('deck',x.uid)&&events('reveal').some(y=>y.cardId===at('deck',x.uid).cardId));
     return;
    }
    assert.equal(next().op,op==='g12Select'?'g12Next':'g34_DoubleRaidUse');
    assert.deepEqual(next().remaining,expected);
   }else if(op==='g7Select'){
    if(expected.length===1&&at('battle',id))return assert.ok(!at('deck',id));
    assert.equal(next().op,'g7Next');assert.deepEqual(s.decision.choices.map(c=>c.value),expected);
   }else if(op==='g24_UraReplace'){
    for(const x of ids)assert.ok(at('deck',x));assert.ok(events('uraReplace').length);
   }else if(op==='g91_NatsukiPick'){
    assert.ok(at('shields',ids[0])&&at('mana',ids[1])&&at('grave',remaining[0]));
   }else if(op==='g21Shutter'||op==='g27_Tap'){
    for(const x of ids){
     const card=at('battle',x,q);assert.ok(card?.tapped);
     if(op==='g21Shutter')assert.ok(card.skipUntap);
    }
   }else if(op==='g39_Pointer'){
    for(const x of ids)assert.ok(s.leaving?.rows.some(r=>r.uid===x&&r.to==='deck')||at('deck',x,owner('deck',x)));
   }else return false;
  };
 }
 if(op==='g34_LookPick'&&t.ids?.includes(id)&&t.stages?.[t.stage]&&Array.isArray(t.chosen)){
  const verify=moved('deck',t.stages[t.stage].to,[...t.chosen.map(uid),id]);
  return ()=>{
   if(next().op===op&&next().chosen?.length&&next().stage===t.stage)
    assert.deepEqual(next().chosen,[...t.chosen,id]);
   else if(verify)verify();
   else return false;
  };
 }
 if(op==='g1_Look'&&['hand','mana'].includes(v))return top(v);
 if(op==='s6Slash'&&Array.isArray(v))return v[0]===0?top('hand',3):expectNext('revive');
 if(op==='useRamp'){
  const ids=s.players[p].deck.slice(0,4).map(uid);
  if(ids.length===4)return ()=>{
   for(const x of ids)assert.ok(at('mana',x)?.tapped);
   expectNext('manaTop')();assert.equal(next().count,2);
  };
 }
 if(op==='g17_TermDraw'&&v===true)return top('hand',s.players[p].hand.length);
 if(op==='g10_Draws'&&Number.isInteger(t.n)&&t.n>0){
  const remaining=t.n-1,source=t.source;
  const snapshot=()=>['hand','grave','battle'].map(z=>s.players[p][z].map(uid));
  const skipped=v==null?snapshot():null,draws=s.players[p].drawsThisTurn;
  assert.equal(s.players[p].deck.length,0);
  if(v!=null)assert.ok(at('grave',id));
  return ()=>{
   if(v!=null&&next().op==='putCreature'&&next().uid===id){
    assert.ok(at('grave',id)&&next().origin==='grave'&&next().source===source);
    const queued=s.extTasks[0];
    assert.ok(queued.op===op&&queued.p===p&&queued.source===source&&queued.n===remaining);
    return;
   }
   if(v!=null){
    assert.ok(!at('grave',id)&&at('battle',id));
   }else{
    assert.deepEqual(snapshot(),skipped);
    assert.equal(s.players[p].drawsThisTurn,draws);
    assert.equal(s.players[p].deck.length,0);
   }
   if(s.winner===p&&id&&e.card(at('battle',id)).g42Eleven){
    assert.ok(s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&e.isCreature(s,x)&&e.effectiveCard(x,s).civilizations.includes('水')).length>=11);
    assert.equal(s.decision,null);return;
   }
   if(remaining>0){
    assert.equal(next().op,op);
    assert.equal(next().p,p);
    assert.equal(next().source,source);
    assert.equal(next().n,remaining);
   }else if(v==null)assert.notEqual(next().op,op);
  };
 }
 if(op==='g14_MomoShield'&&id)return moved('shields','hand',[id]);
 if((op==='g14_MomoShield'||op==='g7Terminal')&&v===null){
  const shields=s.players[p].shields.map(uid);
  return ()=>{
   assert.deepEqual(s.players[p].shields.map(uid),shields);
   if(op==='g7Terminal')assert.ok(!s.g7TerminalUsed?.[p]);
   assert.notEqual(next().op,op);
  };
 }
 if(topMoves.has(op)&&(v===true||Number.isInteger(v)&&v>0))
  return top(topMoves.get(op),v===true?1:v);
 if(follow[op]&&v!==null){
  const mode={g13_Makua:'grave',g15_Slotton:'deploy',g23_Gareck:'revive',g37GalaxyMax:'both',
   g40_Sonkun:3,g5Courage:1,g8_DragonShield:'stack',g9FireModes:0}[op];
  if(mode===undefined||mode===v){
   const move=op==='g15_Rune'?top('grave',3):op==='g48_Loot'?top('hand'):undefined;
   if(op==='g9FireModes'&&t.selected?.[0]===0&&v===0){
    const hand=s.players[p].hand,field=s.players[p].battle.map(uid),before=hand.map(uid);
    const possible=hand.some(x=>{
     const c=e.card(x);
     return c.type==='creature'&&Number(c.cost)<=3;
    });
    if(!possible)return ()=>{
     assert.notEqual(next().op,'execute');
     assert.deepEqual(s.players[p].hand.map(uid),before);
     assert.deepEqual(s.players[p].battle.map(uid),field);
    };
   }
   if(op==='g34_Peek585'&&!t.g2730Picador)return;
   if(op==='g5Courage'&&!s.players[q].battle.some(x=>!x.sealed&&!e.card(x).untargetable&&e.power(x,false,s)<=2000)){
    const field=s.players[q].battle.map(uid);
    return ()=>{assert.notEqual(next().op,'destroyPower');assert.deepEqual(s.players[q].battle.map(uid),field);};
   }
   return ()=>{
    expectNext(follow[op])();
    move?.();
    if(op==='g20Sharappu')assert.equal(next().owner,v);
    if(op==='g38_Ukidu')assert.deepEqual(next().target,v);
    if(op==='g34_Peek585')assert.equal(next().shieldUid,id);
    if(op==='g8_Savak'||op==='g1_Kiinary')assert.equal(next().target,id);
    if(op==='g17_Terminal')assert.ok(s.g7TerminalUsed[p]);
   };
  }
 }
 const field=owner('battle',id),target=at('battle',id,field),still=()=>at('battle',id,field);
 if(op==='g34_GravePick598'&&Number.isInteger(v))return ()=>{
  assert.equal(next().op,op);assert.equal(next().owner,v);
 };
 if(op==='g15_LightEvolution'&&id)return ()=>{
  if(next().op==='g15_Deploy')assert.equal(next().uid,id);
  else assert.ok(at('battle',id));
 };
 if(['g25_Put','g25_PegEnter','g15_Deploy','putCreature'].includes(op)&&v!==null){
  const host=t.target??t.uid;
  const origin=op==='putCreature'&&t.origin&&at(t.origin,host);
  const base=id&&at('battle',id);
  const baseSerial=base?.incarnation;
  if(host)return ()=>{
   if(origin&&base&&at('mana',host)&&events('entryReplace').some(x=>x.player===p&&x.cardId===origin.cardId)){
    assert.ok(!at('battle',host)&&at('battle',id));
    assert.equal(at('battle',id).incarnation,baseSerial);
    if(t.origin!=='mana')assert.ok(!at(t.origin,host));
    return;
   }
   const creature=at('battle',host);assert.ok(creature);
   if(id)assert.ok(creature.under?.some(c=>c.uid===id)&&!still());
  };
 }
 if(op==='replaceEscape'&&a.shield&&at('shields',a.shield))return ()=>{
  const row=s.leaving?.rows.find(r=>r.uid===t.uid);
  if(row?.plan?.kind==='escape')return assert.equal(row.plan.shield,a.shield);
  assert.ok(events('escape').some(x=>x.player===p)&&!at('shields',a.shield));
  if(!at('hand',a.shield))assert.ok(at('grave',a.shield)&&events('discard').length);
  if(!at('battle',t.uid)){
   const grave=at('grave',t.uid);
   assert.ok(grave&&events('leave').some(x=>x.cardId===grave.cardId&&x.index>events('escape')[0].index));
  }
 };
 if(op==='replaceSavak')return ()=>assert.ok(at('battle',t.uid)&&at('grave',a.shieldCard,a.owner));
 if(op==='replaceGneo'){
  const row=s.leaving?.rows.find(r=>r.uid===t.uid);
  const under=at('battle',t.uid)?.under?.map(uid);
  if(row&&under?.length)return ()=>assert.ok(at('battle',t.uid)&&under.every(x=>at(row.to,x)));
 }
 if(target&&['g1_Orugate','g3_Bounce','g17_Bounce','g48_MercuryBounce','g48_Bounce','s6Bounce','elementBounce','destroyCost'].includes(op))
  return departure(s,field,id,op==='destroyCost'?'grave':'hand');
 if(op==='g7Next'&&id)return ()=>assert.ok(at('battle',id)||next().op==='g7Held'&&next().uid===id&&at('g7Holding',id));
 if(op==='g23_Unseal'&&id)return ()=>assert.ok(at('grave',id));
 if(op==='g15_Keep'&&target)return ()=>assert.ok(still()&&t.kept.every(x=>at('battle',uid(x),owner('battle',uid(x)))));
 if(op==='g19VenerakLeave'&&target)return ()=>assert.ok(still()?.skipUntap);
 if(op==='g7EnemyTap'&&target){
  const chosen=[...t.selected,id];
  const more=chosen.length<2&&s.players[p].battle.some(x=>!x.tapped&&!x.sealed&&!x.faceDown&&e.isCreature(s,x)&&!chosen.includes(x.uid));
  return ()=>{
   if(more){
    assert.equal(next().op,op);
    assert.deepEqual(next().selected,chosen);
    for(const key of chosen)assert.equal(at('battle',key,p)?.tapped,false);
   }else for(const key of chosen)assert.ok(at('battle',key,p)?.tapped);
  };
 }
 if(['dragonTap','g15_Tap'].includes(op)&&target)return ()=>assert.ok(still()?.tapped);
 if(op==='g159C_Nyani'&&v==='tap'){
  const ids=s.players[q].battle.filter(x=>!x.sealed&&e.card(x).type==='creature').map(uid);
  return ()=>assert.ok(ids.every(x=>at('battle',x,q)?.tapped)&&next().op!==op);
 }
 if(op==='g9Peecap'&&target)return ()=>assert.ok(still()?.g9Speed?.some(x=>x.spellSource===t.source));
 if(op==='attackBlock'||op==='g17_Lock'){
  const turn=s.turn;
  return ()=>{
  if(s.turn!==turn&&s.active===p)return assert.ok(!s.extLimits.some(x=>x.uid===id&&x.who===p&&x.expires==='start'));
  for(const kind of ['attack','block'])assert.ok(s.extLimits?.some(x=>x.kind===kind&&x.uid===id&&x.player===field&&x.expires==='start'));
  };
 }
 if(['g23_Minus','powerMinus'].includes(op)&&target){
  const amount=op==='g23_Minus'?-3000:-4000,n=target.powerModifiers?.length??0;
  return ()=>assert.ok(at('grave',id,field)||still()?.powerModifiers?.slice(n).some(x=>x.amount===amount&&x.expires==='end'));
 }
 if(op==='g14_Order'||op==='g18_Order'||op==='g29_Order'){
  const rest=(t.remaining??t.ids).filter(x=>x!==id);
  return ()=>{
   if(rest.length>1&&next().op===op)assert.deepEqual(next().ids??next().remaining,rest);
   else assert.deepEqual(s.players[p].deck.slice(-rest.length-1).map(uid),[id,...rest]);
  };
 }
 if(op==='g15_Peace'&&v==='look'){
  const ids=s.players[p].deck.slice(0,2).filter(x=>/[光水]/.test(e.card(x).civ)).map(uid);
  return moved('deck','hand',ids);
 }
 if(op==='g20Shuffle'&&v===null&&picks.length)return moved('grave','deck',picks,t.owner);
 if(op==='g3_FinalSelect'&&v===null&&picks.length)return ()=>{for(const x of picks)assert.ok(at('battle',x));};
 if(op==='g34_MarshalExchange1648'&&v===null&&picks.length)return moved('hand','shields',picks);
 if(op==='discardSelect'&&v===null&&picks.length)return moved('hand','grave',picks);
 if(op==='g35_Custom'&&t.name==='alternative'&&v===null&&picks.length)return ()=>{
  if(!pendingEntry(s,p,t.uid,t.source,'hand'))assert.ok(at('battle',t.uid));
  for(const x of picks)assert.ok(at('hand',x));
 };
 if(op==='g34_PayOnce464'&&v===null)return ()=>assert.ok(at('battle',t.args[0])&&events('play').some(x=>x.cardId===t.source));
 if(op==='judgeCost')return ()=>assert.equal(s.judge?.costs?.[p],a.cost);
 if(['g34_GraveSpell594','g38_Plaisir','g47_Execute','g2_Zard','g159S_ElbolomEnd','g28_Execute','g33_FinalPick'].includes(op)&&id){
  const origin=v.origin??(['g34_GraveSpell594','g38_Plaisir','g47_Execute'].includes(op)?'grave':'hand');
  if(at(origin,id))return ()=>{
   if(op==='g28_Execute'&&next().op==='g28_ExecuteBase'){
    assert.equal(next().uid,id);assert.equal(next().origin,origin);
    assert.equal(next().face,v.face);assert.equal(next().p,p);assert.ok(at(origin,id));
    return;
   }
   assert.ok(!at(origin,id));
   if(op==='g28_Execute'&&at('shields',id)?.faceUp){
    assert.ok(e.card(at('shields',id)).gCastle);
    assert.ok(events('gaiaSummon').some(x=>x.cardId===at('shields',id).cardId&&x.player===p));
    return;
   }
   if(['g28_Execute','g33_FinalPick'].includes(op)&&at('battle',id))return;
   const spell=s.extSpells?.find(x=>x.inst.uid===id);
   if(op==='g159S_ElbolomEnd'&&!spell&&at('grave',id))return assert.ok(events('gaiaSummon').some(x=>x.cardId===at('grave',id).cardId));
   if(op==='g2_Zard'&&!spell)return assert.ok(at('deck',id));
   assert.equal(spell?.caster,p);
   if(op==='g2_Zard')assert.equal(spell.to,'deck');
  };
 }
 // Declining an optional effect must leave its possible targets untouched.
 // A confirmation with prior picks is a resolution, never a decline.
 if(op==='g17_YukiCharge'&&picks.length&&v===null)return moved('hand','mana',picks);
 if(op==='g50_JoEnd'&&v===null){
  const kept=t.track.map(uid).filter(x=>at('battle',x));
  return ()=>assert.ok(kept.every(x=>at('battle',x))&&!events('reconstruct').length);
 }
 if((v===null&&!picks.length&&!t.chosen?.length)||['skipDeploy','skipGaiaSummon'].includes(op)){
  const skip=declined.get(op);
  if(!skip)return;
  if(op==='g35_Custom'&&!['brandDiscard','gerachoSwap','punisher','rebirth'].includes(t.name))return;
  const players=skip==='battle'?[p,q]:[p];
  const kept=players.flatMap(i=>(s.players[i][skip]??[]).map(c=>[i,c.uid,!!c.tapped,!!c.faceDown]));
  const turn=s.turn,topId=s.players[p].deck[0]?.uid;
  return ()=>{
   const current=next();
   if(current.op===op&&current.source===t.source&&current.uid===t.uid)return false;
   if(skip==='battleEvent')return assert.equal(events('battle').length,0);
   if(skip==='ramp')return assert.ok(!at('mana',topId));
   if(skip==='end')return assert.ok(s.turn>turn&&s.active===q);
   if(skip==='cast')return assert.equal(events('gaiaSummon').length,0);
   if(['reveal','skipTurn'].includes(skip))return assert.equal(events(skip).length,0);
   for(const [i,x,tapped,down] of kept){
    if(skip==='deck'&&s.turn>turn&&s.active===p&&topId===x&&at('hand',x))continue;
    const card=at(skip,x,i);assert.ok(card,op+' lost '+x);
    if(skip==='mana')assert.equal(!!card.faceDown,down);
    if(skip==='battle'&&t.tap&&turn===s.turn)assert.equal(!!card.tapped,tapped);
   }
   if(!kept.length)assert.equal(events('gaiaSummon').length+events('deploy').length,0);
  };
 }
 if(op==='g34_Choose'){
  const mode=t.modes?.[v]?.defs?.[0];
  switch(mode?.op){
   case 'ShieldTop':return top('shields');
   case 'Ramp':return top('mana');
   case 'Draw':return top('hand',mode.n);
   case 'Select':return expectNext('g34_Select');
   case 'PhysicalReturn2174':return moved('battle','hand',s.players[q].battle.filter(x=>e.card(x).cost<=mode.max).map(uid),q);
   case 'CountPower561':{
    const limit=s.players[p].grave.length*1000;
    const ids=s.players[q].battle.filter(x=>e.card(x).power>0&&e.card(x).power<=limit).map(uid);
    return moved('battle','grave',ids,q);
   }
   case 'HandCycle460':return moved('hand','grave',s.players[p].hand.map(uid));
  }
 }
 if(op==='g34_GrulName2049'&&t.g2818OptionalReveal&&typeof v==='string'&&t.source==='dm26rp4-S008'){
  const deck=availableTop(s.players[p],4);
  return ()=>{
   assert.ok(events('declare').some(x=>x.cardId===t.source&&x.text.endsWith(v)));
   assert.equal(next().op,'g34_Offer');
   const def=next().defs[0];
   assert.equal(def.n,4);
   assert.equal(def.stages[0].filter.g2049DeclaredName,v);
   assert.deepEqual(availableTop(s.players[p],4),deck);
  };
 }
 if(op==='g34_Offer'&&v===true){
  const def=t.defs?.[0];
  if(t.source==='dm26rp4-S008'&&def?.stages?.[0]?.filter?.g2049DeclaredName){
   const declared=def.stages[0].filter.g2049DeclaredName;
   const top=availableTop(s.players[p],4).map(key=>{
    const card=e.card(at('deck',key));
    const names=[card.name,card.spellFace?.name].filter(Boolean);
    return [key,names.includes(declared)?'hand':'grave'];
   });
   return ()=>{
    assert.ok(events('reveal').some(x=>x.cardId===t.source));
    for(const [key,zone] of top)assert.ok(at(zone,key)&&!at('deck',key));
   };
  }
  if(def?.op==='Look'){
   const seen=s.players[p].deck.slice(0,def.n).map(uid);
   return ()=>{
    if(next().op==='g34_Order'&&def.stages?.[0]?.n==='all'){
     assert.ok(events('reveal').length);assert.deepEqual(next().ids,seen);return;
    }
    expectNext('g34_LookPick')();
   };
  }
  if(def?.op==='Raid767')return expectNext('g34_RaidPick');
  if(['ExactMove','Target'].includes(def?.op)&&def.to==='hand'){
   const ids=def.g403Refs?.map(uid)??s.players[q].battle.map(uid);
   if(s.g26Extreme?.[q]&&ids.length&&ids.every(x=>at('battle',x,q)&&e.isCreature(s,at('battle',x,q)))){
    const serials=ids.map(x=>at('battle',x,q).incarnation);
    return ()=>assert.deepEqual(ids.map(x=>at('battle',x,q)?.incarnation),serials);
   }
   return ()=>assert.ok(ids.some(x=>at('hand',x,q)||s.leaving?.rows.some(r=>r.player===q&&r.uid===x&&r.to==='hand')));
  }
  if(def?.op==='GroupUntap'){
   const ids=s.players[p].battle.filter(x=>e.card(x).race?.includes(def.filter.race)).map(uid);
   return ()=>assert.ok(ids.every(x=>at('battle',x)?.tapped===false)&&next().op!==op);
  }
  if(def?.name==='graveAllMana')return ()=>assert.equal(s.players[p].grave.length,0);
 }
 if(op==='g34_Target'&&t.power<0&&target){
  const n=target.powerModifiers?.length??0;
  return ()=>assert.ok(at('grave',id,field)||still()?.powerModifiers?.slice(n).some(x=>x.amount===t.power));
 }
 if(op==='g34_Target'&&t.to&&target)return moved('battle',t.to,[id],field);
 if(op==='g34_Picador2730'&&['hand','deploy'].includes(v)){
  const card=t.shieldUid;
  if(!s.players[p].shields.some(x=>x.uid===card||x.shieldStack?.some(y=>y.uid===card)))return;
  return ()=>{
   if(v==='deploy'&&next().op==='g34_Put')assert.equal(next().target,card);
   else assert.ok(at(v==='deploy'?'battle':'hand',card));
  };
 }
 if(op==='g35_Custom'&&t.name==='containerRevive'&&v===true)return moved('grave','battle',[t.target]);
 if(op==='g34_Custom'&&t.name==='alternative'&&t.role==='zero'&&typeof v==='string'){
  const ids=[...picks,v],destroy=t.stage==='destroy';
  if(ids.length>3||new Set(ids).size!==ids.length||!ids.every(x=>at(destroy?'battle':'hand',x)))return;
  const hand=destroy?[...t.hand]:ids,topFour=s.players[p].deck.slice(0,4).map(uid);
  return ()=>{
   if(ids.length<3||!destroy){
    const task=next();
    assert.equal(task.uid,t.uid);assert.equal(task.role,'zero');
    assert.ok(at('hand',t.uid));
    if(ids.length<3){
     assert.equal(task.stage,t.stage);assert.deepEqual(task.selected,ids);
    }else{
     assert.equal(task.stage,'destroy');assert.deepEqual(task.selected,[]);
    }
    if(destroy||ids.length===3)assert.deepEqual(task.hand,hand);
    for(const x of hand)assert.ok(at('hand',x));
    if(destroy)for(const x of ids)assert.ok(at('battle',x));
    return;
   }
   assert.ok(!at('hand',t.uid));
   for(const x of [...hand,...ids,...topFour])assert.ok(at('grave',x),'missing cost or mill '+x);
   assert.ok(s.extSpells?.some(x=>x.inst.uid===t.uid&&x.caster===p));
   assert.equal(next().op,'g34_Select');assert.equal(next().origin,'grave');
   assert.ok(next().deploy&&next().filter.creature&&next().filter.color==='闇');
  };
 }
 if(op==='g34_Draw'&&v===0)return ()=>assert.ok(events('draw').some(x=>/を0枚/.test(x.text)));
 if(op==='g34_HandCycle460'&&v)return moved('hand','grave',s.players[p].hand.map(uid));
 if(op==='g34_PayCount499'&&v)return expectNext('discard');
 if(op==='g34_SelfSacrifice407'&&v)return moved('battle','grave',[t.uid]);
 if(op==='g31_Reduce')return moved('hand','battle',[t.args[0]]);
 if(op==='g34_Chance417'||op==='g40_LastBurst')return ()=>assert.ok(s.extSpells?.some(x=>x.inst.uid===t.uid&&x.caster===p));
 if(op==='effect'&&a.targets?.length===1&&t.source==='dm01-101')return moved('battle','grave',[a.targets[0].uid],q);
 if(op==='kakuReturn'&&v==='deck')return moved('battle','deck',[t.uid]);
 if(op==='g16NachtReturn'&&v)return moved('mana','hand',[t.uid]);
 if(op==='g17_TermMana'&&v)return top('mana');
 if(op==='g38_YabadanMill'||op==='s6MaryEntry')return top('grave');
 if(op==='g42_MinoAttack'&&v?.uid){
  const face=at('battle',v.uid);
  assert.equal(face.cardId,v.source);
  return ()=>{
   assert.ok(events('play').some(x=>x.cardId===v.source&&x.player===p));
   if(!e.card(face).g42QX)return;
   const top=s.players[p].deck[0];
   assert.ok(events('reveal').some(x=>x.cardId===top.cardId&&x.player===p));
   if(next().op==='g42_BigGuard'){
    assert.equal(next().target,top.uid);
    assert.ok(s.players[p].g34Protected?.includes(top.uid));
   }
  };
 }
 if(op==='g42_BigGuard'&&v===true){
  const x=t.target;
  assert.equal(s.players[p].deck[0].uid,x);
  return ()=>{
   if(next().op==='g34_Put')return assert.equal(next().target,x);
   assert.ok(at('battle',x)?.tapped&&!at('deck',x));
   assert.ok(s.g42Lures?.some(r=>r.p===p&&r.uid===x&&r.incarnation===t.targetIncarnation&&r.source===t.source));
  };
 }
 if(op==='g8_DragonShield'&&v==='new')return top('shields');
 if(op==='g38_UkiduReplace'&&v){
  const shield=s.players[t.target.p].deck[0]?.uid;
  return ()=>assert.ok(at('grave',t.target.uid,t.target.p)&&at('shields',shield,t.target.p));
 }
 if(op==='g3_BabaDeploy'&&v)return moved('grave','battle',[t.uid]);
 if(op==='g34_ShieldEnter2613'&&picks.length<2)return ()=>assert.deepEqual(next().selected,[...selected,v]);
 if(op==='g37Blue'&&v&&at('hand',t.uid)){
  const bottom=oriotisBottom(s,p,at('hand',t.uid),e);
  if(bottom)return ()=>{
   assert.ok(!at('hand',t.uid)&&events('gaiaSummon').some(x=>x.cardId===t.source&&x.player===p));
   bottom();
  };
 }
 if(['discardChosen','g37Blue','g14_MMM','g10_RevDeclare','g34_ShieldEnter2613'].includes(op)&&v)
  return moved('hand','battle',[t.uid]);
 if(op==='g13_GravePlayer'||op==='g16RecyclePlayer'){
  const ids=s.players[v].grave.map(uid);return moved('grave','deck',ids,v);
 }
 if(op==='g27_KanDeath'){
  const cards=t.cards.map(uid);
  return ()=>{
   const base=at('shields',cards[0]);
   if(v==='shield')assert.ok(base&&cards.slice(1).every(x=>base.shieldStack?.some(y=>y.uid===x)));
   else for(const x of cards)assert.ok(still()?.under?.some(y=>y.uid===x));
  };
 }
 if(op==='g1_Skip'&&v)return ()=>assert.ok(events('skipTurn').length);
 if(op==='g26_Zaze'&&v==='stay')return ()=>assert.equal(at('battle',t.uid)?.g26Stay,p);
 // Assign every selected creature before moving any. A linked EX Life
 // shield may be spent instead of attaching its creature to the chosen pile.
 if(op==='g34_JudgeAssign2265'&&id&&t.refs?.length){
  const assigned=[...t.assigned,id],refs=t.refs.map(r=>({...r}));
  const root=key=>s.players[q].shields.find(x=>(x.shieldGroup||x.uid)===key);
  assert.ok(root(id));assert.ok(assigned.length<=refs.length);
  if(assigned.length<refs.length)return ()=>{
   expectNext(op)();
   assert.deepEqual(next().assigned,assigned);assert.deepEqual(next().refs,refs);
   for(const r of refs){const host=at('battle',r.uid,q);assert.ok(host&&(host.incarnation||0)===r.incarnation);}
  };
  const checks=refs.map((r,i)=>{
   const host=at('battle',r.uid,q);
   assert.equal(r.p,q);assert.ok(host&&(host.incarnation||0)===r.incarnation);
   const check=host.exLifeShieldUid&&departure(s,q,r.uid,'shields');
   return ()=>{
    if(check&&at('battle',r.uid,q))return check();
    assert.ok(!at('battle',r.uid,q));
    assert.ok(root(assigned[i])?.shieldStack?.some(x=>x.uid===r.uid&&x.faceUp));
   };
  });
  return ()=>{for(const check of checks)check();};
 }
 if(['g1027CrestShield','g34_DiamondStack2639','g8_SavakShield','g71_Plus','g33_MirrorShield','g8_DragonShieldStack'].includes(op)){
  const who=owner('shields',id);
  const add=op==='g8_SavakShield'?t.target:
   ['g1027CrestShield','g34_DiamondStack2639'].includes(op)?t.uid:s.players[p].deck[0]?.uid;
  const host=at('battle',add,who);
  if(host&&/パワーが０より大きければ、離れるかわりにとどまる/.test(e.card(host).text)&&e.power(host,false,s)>0){
   const incarnation=host.incarnation;
   return ()=>assert.ok(at('battle',add,who)&&at('battle',add,who).incarnation===incarnation&&!at('shields',id,who)?.shieldStack?.some(x=>x.uid===add));
  }
  return ()=>assert.ok(at('shields',id,who)?.shieldStack?.some(x=>x.uid===add));
 }
 const event=(type,source)=>()=>assert.ok(events(type).some(x=>!source||x.cardId===source),op+' missing '+type);
 if(op==='stealSpell'&&v){
  const card=at('grave',t.uid,t.owner);
  if(card)return ()=>{
   if(s.extSpells?.some(x=>x.inst.uid===t.uid&&x.caster===p))return;
   event('gaiaSummon',card.cardId)();
  };
 }
 if(op==='g47_Party'&&[0,1].includes(v)){
  const cards=s.players[v].grave.map(uid),before=s.players[v].deck.map(uid);
  return ()=>{
   const deck=s.players[v].deck.map(uid);
   if(cards.length){
    assert.deepEqual(deck.slice(-cards.length).sort(),cards.slice().sort());
    assert.ok(cards.every(x=>!at('grave',x,v)));
   }else{
    // Empty graveyard. Any ramp or reveal is a separate queued effect.
    assert.deepEqual(deck,before.filter(x=>!at('mana',x,v)));
    assert.ok(next().op!==op);
   }
  };
 }
 if(op==='g7Held'&&id)return ()=>assert.ok(at('battle',t.uid)?.under?.some(x=>x.uid===id));
 if(op==='g34_FaceUpGrave1805'&&v){
  const rows=[...selected,v];
  return ()=>{
   if(rows.length<t.n&&next().op===op)return assert.deepEqual(next().selected,rows);
   for(const x of rows)assert.ok(at('grave',x.uid,q)&&!at(x.origin,x.uid,q));
  };
 }
 if(op==='g34_Custom'&&t.name==='nightmare'&&v){
  const base=s.players[p].deck.at(-1);
  if(!base)return;
  const card=e.card(base),blocked=s.players[q].battle.some(x=>!x.sealed&&!x.faceDown&&e.card(x).g26Poppi);
  if(blocked)return ()=>assert.ok(at('grave',base.uid)&&at('hand',t.uid));
  if(!card.evolution&&card.race?.includes('デーモン・コマンド'))
   return ()=>assert.ok(at('battle',t.uid)?.under?.some(x=>x.uid===base.uid));
 }
 if(op==='g1_Copy'&&v)return event('copyEntry');
 if(op==='g14_G3'&&v)return expectNext('g14_G3Pick');
 if(op==='g14_Breaker'&&v==='normal'&&s.attack?.target==='player'&&!s.players[q].shields.length)
  return ()=>assert.equal(s.winner,p);
 if(op==='g8_FinalPick'&&v===null&&picks.length)return ()=>{
  assert.equal(next().op,'g8_FinalNext');assert.deepEqual(next().selected,picks);
 };
 if(op==='g12ManaRest'&&v==='top')return ()=>{
  assert.deepEqual(s.players[p].deck.slice(0,t.uids.length).map(uid),t.uids);
  assert.ok(!s.players[p].g12Reveals?.some(x=>t.uids.includes(x)));
 };
 if(op==='g13_Borrow'&&id)return ()=>{
  expectNext('g13_BorrowAbility')();assert.equal(next().target,id);
 };
 if(op==='g13_BorrowAbility')return event('borrowEntry');
 if(op==='g13_Seal'&&target){
  const card=s.players[field].deck[0]?.uid;
  return ()=>assert.ok(still()?.sealed&&!at('deck',card,field)&&events('seal').length);
 }
 if(op==='g14_Zero'&&v)return ()=>assert.ok(s.extLimits.some(x=>x.kind==='travelIgnore'&&x.controller===p));
 if(op==='g18_FreeCross'&&id)return ()=>assert.ok(events('crossGear').some(x=>x.target===id));
 if(op==='g1_KiinaryBounce'&&v)return moved('battle','hand',[t.target],q);
 if(op==='g28_Balance'&&v===1){
  const ids=s.players[p].battle.filter(x=>e.isCreature(s,x)).map(uid);
  return ()=>assert.ok(ids.every(x=>at('battle',x)?.tapped===false));
 }
 if(op==='g2_End'&&v){
  const draw=top('hand');
  return ()=>{
   if(next().op==='destroyPower')return assert.equal(next().max,5500);
   if(!draw)return false;
   draw();
  };
 }
 if(op==='g34_CrystalSwitch1175'&&v)return ()=>{event('dSwitch',t.source)();event('untapMana',t.source)();};
 if(op==='g34_Custom'&&t.name==='happouSummon'&&v)return event('gaiaSummon',t.source);
 if(op==='g34_Custom'&&t.name==='justiceBreak'&&id)return moved('shields','hand',[id],q);
 if(op==='g34_FightBuff241'&&target)return ()=>{
  assert.ok(still()?.powerModifiers?.some(x=>x.amount===t.power&&x.expires==='end'));
  expectNext('g34_FightEnemy240')();
 };
 if(op==='g34_KatsuFight321'&&v)return event('battle');
 if(op==='g34_ManaDown426'&&id)return ()=>assert.ok(at('mana',id)?.faceDown);
 if(op==='g34_ManaReveal1087'&&id)return event('reveal',at('hand',id)?.cardId);
 if(op==='g34_Select'&&id&&t.origin==='battle')return ()=>{
  if(next().op!=='g34_JudgeAssign2265')return false;
  assert.ok(next().selected.includes(id));
 };
 if(op==='g34_Target'&&t.g971AttackTarget&&target){
  const ref=id+'@'+target.incarnation;
  return ()=>assert.ok(s.extLimits.some(x=>x.kind==='g971AttackTarget'&&x.player===p&&x.refs.includes(ref)));
 }
 if(['g34_Smash320','g37Smash'].includes(op)&&v)return event('play');
 if(op==='g35_Custom'){
  if(t.name==='alternative'&&v==='cancel')return ()=>assert.ok(at('hand',t.uid)&&!at('battle',t.uid));
  if(t.name==='copyEntry'&&v===0)return ()=>{
   if(next().op==='g159C_Nyani'){
    assert.equal(next().source,'ability-copy:'+t.copy+':'+t.source);
    assert.equal(next().uid,t.uid);
    return;
   }
   if(next().name==='brandDiscard')return assert.ok(next().source?.startsWith('ability-copy:')&&next().uid===t.uid);
   if(next().op==='g34_LookPick')event('reveal')();
   else {event('draw')();expectNext('discard')();}
  };
  if(t.name==='hyperBolshackPut'&&v)return moved('deck','battle',[t.top]);
  if(['mobiusWin','mobiusChosen'].includes(t.name)&&v){
   const first=s.players[q].shields[0]?.uid;
   if(!first)return ()=>assert.equal(events('break').length,0);
   return ()=>assert.ok(events('break').length&&!at('shields',first,q));
  }
  if(t.name==='sinberosRecover'&&v)return moved('grave','hand',[t.target]);
  if(t.name==='punisher'&&id)return ()=>assert.ok(events('trigger').length&&(at('grave',id)||s.extSpells?.some(x=>x.inst.uid===id)));
 }
 if(op==='g36Love'&&v===1)return event('zoneShuffle');
 if(op==='g393SG_Battle'&&id&&v.kind!=='abyssOther2738')return ()=>{event('battleReplace')();event('battle')();};
 if(op==='g3_CycleRepeat'&&v)return event('gaiaSummon',at('grave',t.spell)?.cardId);
 if(op==='g3_Jaouga'&&v){
  const ids=s.players[p].shields.map(uid);
  return ()=>assert.ok(ids.every(x=>at('hand',x))&&!s.players[p].shields.length&&!events('trigger').length);
 }
 if(op==='g42_MinoReturn'&&v)return moved('grave','hand',[t.uid]);
 if(op==='g49_HumptyCost'&&t.discardedCosts.includes(v)){
  const matches=s.players[1-t.actor].battle.filter(x=>e.isCreature(s,x)&&e.card(x).cost===v);
  if(!matches.length)return ()=>assert.ok(next().op!=='g49_HumptyDestroy'&&!events('leave').length);
 }
 if(op==='g49_Kent'){
  const ids=[...picks,id],n=Math.min(4,s.players[p].mana.length);
  return ()=>ids.length<n?assert.deepEqual(next().selected,ids):assert.ok(ids.every(x=>at('mana',x)?.tapped===false));
 }
 if(op==='g50_JoEnd'&&v){
  const host=t.track.find(x=>at('battle',x.uid));
  if(host)return ()=>assert.ok(at('grave',host.uid)&&events('reconstruct').length);
 }
 if(op==='g50_Rev0Offer'&&v)return event('reveal',t.source);
 if(op==='g80_Genji'&&target){
  const shield=target.exLifeShieldUid;
  return ()=>assert.ok(at('grave',id,field)||(shield&&at('grave',shield,field)&&still()));
 }
 if(op==='guardman'&&target)return ()=>{event('guardman',target.cardId)();event('battle')();};
 if(op==='modes'&&t.remaining===1&&selected.every(x=>x===v)){
  if(t.family==='ater'&&v===0&&!s.players[q].battle.some(x=>e.isCreature(s,x)))
   return ()=>assert.ok(next().op!=='powerMinus'&&!events('leave').length);
  if(t.family==='icicle'&&v===0&&!s.players[q].battle.length){
   const limits=s.extLimits?.length??0;
   return ()=>{
    assert.notEqual(next().op,'attackBlock');
    assert.ok(!s.extLimits?.slice(limits).some(x=>x.kind==='attack'||x.kind==='block'));
   };
  }
  if(t.family==='icicle'&&v===2&&s.players[p].hand.every(x=>e.card(x).cost>2))
   return ()=>assert.ok(next().op!=='execute'&&!events('deploy').length);
 }
 if(op==='tensaiCost'&&!s.players[q].battle.some(x=>e.isCreature(s,x)&&e.playFaces(e.card(x)).some(c=>c.cost===v))){
  const before=s.extLimits?.length??0;
  return ()=>assert.ok(!s.extLimits?.slice(before).some(x=>x.kind==='attack'||x.kind==='block'));
 }
 if(['revDeclare','g14_DashDeclare'].includes(op)&&v&&t.remaining.length===1){
  const card=uid(t.remaining[0]),serial=s.effectSerial,origin=t.remaining[0].origin??'hand';
  if(!at(origin,card))return;
  return ()=>{
   if(next().op==='revResolve'||next().op==='g14_DashResolve')return assert.equal(next().uid,card);
   assert.ok(s.effectSerial>serial&&at(origin,card));
   if(op==='revDeclare'){
    assert.equal(s.attack?.attacker,t.attacker);
    if(next().op==='g34_Custom'&&next().name==='souzanStop'){
     assert.equal(next().p,q);assert.equal(at('battle',next().uid,q)?.cardId,'dm26ex4-010');
     assert.equal(s.attack.stage,'effects');
    }else assert.equal(s.decision?.type,'block');
   }
  };
 }
 let path=transfers.get(op);
 if((op==='deployEvolve'&&a.origin==='mana')||(op==='g33_FinalPick'&&v?.origin==='mana'))path='MB';
 if(path&&typeof id==='string'){
  const from=zones[path[0]],to=zones[path[1]],who=owner(from,id);
  if(who===undefined)return;
  const shield=op==='judgeBreak'&&at('shields',id,who);
  if(shield?.faceUp&&e.card(shield).gCastle&&!shield.shieldStack?.length){
   const grave=moved('shields','grave',[id],who),remaining=s.judge.remaining;
   return ()=>{
    grave();assert.ok(!at('hand',id,who));
    if(remaining>1&&s.players[who].shields.length)assert.equal(s.judge.remaining,remaining-1);
   };
  }
  if(op==='allowLeave'){
   const row=s.leaving?.rows.find(x=>x.uid===id&&x.player===who);
   if(row?.to)return departure(s,who,id,row.to);
  }
  if(op==='g34_DoubleRaidUse'){
   const remaining=(t.remaining||[]).filter(x=>x.uid!==id).map(x=>x.uid);
   return ()=>{
    if(next().op==='g34_Put'){
     assert.equal(next().origin,'deck');
     if(next().target===id)return assert.ok(at('deck',id));
     assert.ok(remaining.includes(next().target)&&at('deck',next().target));
    }
    assert.ok(!at('deck',id)&&at('battle',id));
   };
  }
  if(op==='deployEvolve'){
   const cardId=at(from,id,who).cardId;
   return ()=>{
    if(pendingEntry(s,who,id,cardId,from,a.baseUid))return;
    // A non-summon from mana may be redirected back into mana (QA 48488).
    // A no-op or another copy of the same card must not pass this check.
    const replaced=events('entryReplace').some(x=>x.cardId===cardId&&x.player===who);
    if(replaced){
     assert.ok(events('deploy').some(x=>x.cardId===cardId&&x.player===who));
     assert.equal(at('mana',id,who)?.cardId,cardId);
     assert.equal(at('battle',id,who),undefined);
     if(from!=='mana')assert.ok(!at(from,id,who));
    }else{
     assert.ok(!at(from,id,who));
     assert.ok(at(to,id,who));
    }
   };
  }
  if(op==='g19MekraidLook'&&t.uids.includes(id)){
   const cardId=at(from,id,who).cardId,face=e.playFaces(e.card(cardId))[v.face??0];
   if(face?.type==='spell')return ()=>{
    assert.ok(!at(from,id,who)&&!at('battle',id,who));
    assert.ok(events('gaiaSummon').some(x=>x.cardId===cardId&&x.player===who));
    const casting=s.extSpells?.find(x=>x.inst.uid===id&&x.caster===who);
    if(casting)assert.equal(casting.spell.name,face.name);
    else assert.equal(at('grave',id,who)?.cardId,cardId);
   };
  }
  if(op==='g17_Mekraid'&&to==='battle'){
   const cardId=at(from,id,who).cardId;
   return ()=>{
    const replaced=events('entryReplace').some(x=>x.cardId===cardId);
    assert.ok(!at(from,id,who)&&at(replaced?'mana':'battle',id,who));
   };
  }
  if(op==='g33_Destroy'||op==='g49_HumptyDestroy')return departure(s,who,id,'grave');
  if(op==='g45_SagaPick'&&e.card(at(from,id,who)).g45MDeck)return ()=>{
   assert.equal(next().op,'g45_MDeck');assert.equal(next().uid,id);
   assert.ok(!at(from,id,who)&&s.players[who].g31Holding.some(x=>x.uid===id));
  };
  // S-back on a broken shield reserves both spells and non-spells.
  // Payment happens now. Using the declared card is a separate trigger.
  if(op==='g13_SB'&&!t.window&&e.card(at(from,id,who)).type==='creature'&&!v.face&&
     s.players[who].enteredThisTurn>=2&&s.players[1-who].battle.some(x=>!x.sealed&&!x.faceDown&&e.effectiveCard(x,s).g39Clinn)){
   const original=at(from,id,who).cardId;
   return ()=>{
    if(next().op===op||next().op==='gsDeclare')return false;
    assert.equal(at(from,id,who)?.cardId,original);
    assert.ok(at('grave',v.cost,who)&&!at('hand',v.cost,who)&&!at('battle',id,who));
    assert.ok(!events('gaiaSummon').some(x=>x.cardId===original));
   };
  }
  if(op==='g13_SB'&&(t.window||e.card(at(from,id,who)).type==='spell')){
   const cardId=at(from,id,who).cardId;
   return ()=>{
    if(t.window&&s.triggers?.sbDeclared?.includes(id)&&s.triggers.declared.includes(id)){
     assert.ok(at(from,id,who)&&at('grave',v.cost,who));
     assert.equal(s.triggers.player,who);
     assert.equal(s.triggers.sbSerials[id],at(from,id,who).zoneSerial||0);
     return;
    }
    if(next().op==='gsDeclare'&&next().sbPayment)return assert.ok(at(from,id,who)&&s.extTasks.some(x=>x.op===op&&x.afterGS?.uid===id&&x.afterGS.cost===next().uid));
    if(e.card(cardId).type!=='spell')return assert.ok(!at(from,id,who)&&at('battle',id,who)&&at('grave',v.cost,who));
    assert.ok(!at(from,id,who)&&events('gaiaSummon').some(x=>x.cardId===cardId));
   };
  }
  if(op==='g3_Fight'&&at('battle',t.uid)){
   const fighter=at('battle',t.uid),enemy=at('battle',id,q);
   if(enemy){
    const names=[e.card(fighter).name,e.card(enemy).name];
    const left=e.power(fighter,s.attack?.attacker===fighter.uid,s),right=e.power(enemy,s.attack?.attacker===enemy.uid,s);
    const losers=[];
    if(left<=right)losers.push(departure(s,p,fighter.uid,'grave'));
    if(right<=left)losers.push(departure(s,q,id,'grave'));
    return ()=>{
     assert.ok(events('battle').some(x=>names.every(name=>x.text.includes(name))));
     if(!losers.length)return false;
     for(const check of losers)check();
    };
   }
  }
  return moved(from,to,[id],who);
 }
}
