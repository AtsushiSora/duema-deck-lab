import assert from 'node:assert/strict';
import {physicalCards,createGame,step,getLegalActions,validateDeck,chooseAI,evolutionBases} from '../dist/engine.js';
import {PRESETS} from '../dist/decks.js';

// Shared by the aggregate suite and the bounded catalogue audit.
export function abilityProbe(cards){
 const game=()=>createGame([PRESETS[0],PRESETS[1]],{seed:42,first:0});
 const action=(s,kind,predicate=()=>true)=>{const a=getLegalActions(s).find(a=>a.kind===kind&&predicate(a));assert.ok(a,`missing ${kind}`);return step(s,a);};
 let unique=100;
 const inst=id=>({cardId:typeof id==='string'?id:`dm01-${String(id).padStart(3,'0')}`,uid:'fixture-'+unique++,tapped:false,entered:0,buff:0,unblocked:false});
 const give=(s,p,zone,ids)=>s.players[p][zone]=ids.map(inst);
 function completeAbilityDecisions(s,c){
  for(let count=0;s.decision&&s.winner===null;count++){
   assert.ok(count<100,c.name);
   // Explicit test input only. The CPU may not infer a player's appearance.
   if(s.decision.externalFact2742&&c.g2750Sunglasses){
    assert.equal(chooseAI(s),null);
    assert.equal(s.decision.task.op,'g34_ExternalStatus2750');
    action(s,'extended',a=>s.decision.choices[a.choice].value===false);
    continue;
   }
   if(s.decision.externalFact2742){
    assert.equal(chooseAI(s),null,c.name);
    assert.ok(getLegalActions(s).length,c.name);
    return {requiresInput:true};
   }
   // Retain GR creatures that can optionally sacrifice themselves on entry.
   const next=c.gr&&s.decision.task?.op==='g34_SelfSacrifice407'
    ? getLegalActions(s).find(a=>s.decision.choices[a.choice]?.value===null)
    : chooseAI(s);
   assert.ok(next,c.name);
   step(s,next);
  }
 }
 function abilityBaseMatches(c,condition){
  if(condition.any)return condition.any.some(branch=>abilityBaseMatches(c,branch));
  if(condition.multicolor)return c.civilizations?.length>1;
  if(condition.g2211Spell)return c.type==='spell';
  if(condition.colorless)return c.civ==='ゼロ';
  if(condition.nameIncludes)return c.name.includes(condition.nameIncludes);
  if(condition.g853Soul)return c.g558Souls?.includes(condition.g853Soul);
  if(condition.blocker)return !!c.blocker;
  if(condition.race)return c.race.includes(condition.race);
  if(condition.civilization)return (c.civilizations||String(c.civ).split('/')).includes(condition.civilization);
  return condition.creature===true;
 }
 function prepareAbilityEvolution(s,c){
  if(c.g34Role==='sirius'){
   const base=cards.find(x=>x.type==='creature'&&!x.evolution&&x.race.includes('エンジェル・コマンド')&&!x.g34Role);
   give(s,0,'battle',Array(5).fill(base.id));
  }else if(c.g31Evolution){
   const {zone,zones,minCards,g2176Colors}=c.g31Evolution;
   const conditions=g2176Colors?.map(civilization=>({civilization}))??c.g31Evolution.conditions??zones?.map(()=>({creature:true}));
   if(zone==='deck'||zone==='shields')return;
   if(zone==='gr'){
    s.format='advance';
    give(s,0,'gr',['dmsd08-016','dmsd11-014','dm26ex4-066']);
    return;
   }
   const bases=conditions.map(condition=>{
    const base=cards.find(x=>x.type===(condition.g2211Spell?'spell':'creature')&&!x.evolution&&!x.neoEvolution&&!x.sMax&&!x.gr&&!x.psychic&&!x.dragheart&&x.id!==c.id&&abilityBaseMatches(x,condition));
    assert.ok(base,'複合進化元 '+c.name);
    return base.id;
   });
   while(bases.length<(minCards||0))bases.push(bases[0]);
   if(zones){
    for(const [i,id] of bases.entries())s.players[0][zones[i%zones.length]].push(inst(id));
   }else if(zone==='mana')s.players[0].mana.push(...bases.map(inst));
   else give(s,0,zone,bases);
  }else if(c.graveEvolution){
   give(s,0,'grave',[108]);
  }else if(c.ultraEvolution){
   const base=cards.find(x=>x.type==='creature'&&!x.evolution&&!x.neoEvolution&&!x.sMax&&/コマンド|ドラゴン/.test(x.race)&&Number.isFinite(x.cost)&&x.cost>=5);
   assert.ok(base,c.name);
   give(s,0,'battle',Array(4).fill(base.id));
  }else if(c.manaEvolution){
   const base=cards.find(x=>{
    if(x.type!=='creature'||x.id===c.id)return false;
    s.players[0].mana.push(inst(x.id));
    const ok=evolutionBases(s,0,c).some(y=>y===s.players[0].mana.at(-1));
    s.players[0].mana.pop();
    return ok;
   });
   assert.ok(base,'マナ進化元 '+c.name);
   s.players[0].mana.push(inst(base.id));
  }else if(c.evolution){
   const base=cards.find(x=>{
    if(x.type!==(c.g1725GearEvolution?'gear':'creature')||x.id===c.id)return false;
    if(x.evolution&&!c.evolution.evolution&&!c.evolution.ultimate&&!c.evolution.nameIncludes)return false;
    give(s,0,'battle',[x.id]);
    return evolutionBases(s,0,c).length>0;
   });
   assert.ok(base,'進化元 '+c.name);
  }
 }
 function checkAbilityExecution(c){
  unique=100;
  if(c.ritual){
   const root=cards.find(x=>x.startCard?.kind==='zeroryu'&&x.startCard.parts.some(p=>p.id===c.id));
   assert.ok(root,c.name+' has an existing start-set parent');
   const own={...PRESETS[0],format:'advance',startCards:[{id:root.id,count:1}]};
   const s=createGame([own,{...PRESETS[1],format:'advance'}],{seed:42});
   assert.equal(s.players[0].battle.filter(x=>x.cardId===c.id).length,1,c.name);
   assert.match(validateDeck({...own,cards:[{id:'dm01-108',count:39},{id:c.id,count:1}]}).join(),/開始時カード/);
   return;
  }
  if(c.startCard){
   const first={...PRESETS[0],format:'advance',startCards:[{id:c.id,count:1}]};
   if(c.startCard.kind==='zeroryu')first.grCards=[{id:'dmex08-251',count:12}];
   const s=createGame([first,{...PRESETS[1],format:'advance'}],{seed:42});
   const start=s.players[0].battle.find(x=>x.cardId===c.id);
   assert.ok(start,c.name);
   const pieces=c.startCard.parts||[];
   assert.equal(physicalCards(s).filter(x=>pieces.some(row=>row.id===x.cardId)).length,pieces.length,c.name);
   assert.equal(s.players[0].seals.filter(x=>x.sealOf===start.uid||start.under?.some(y=>y.uid===x.sealOf)).length,c.startCard.seals,c.name);
   return;
  }
  const s=game(),own=s.players[0],target=inst(c.id);
  if(c.g50KingParts){
   own.hand=[target];
   action(s,'charge',a=>a.uid===target.uid);
   assert.ok(own.mana.includes(target),c.name);
   assert.equal(target.tapped,false,c.name);
   return;
  }
  s.phase='main';
  const fromMana=c.g298NoHandSummon&&c.manaSummon;
  own.hand=fromMana||c.g475NoSummon?[]:[target];
  give(s,0,'mana',['dm01-075','dm01-083','dm01-090','dm01-097','dm01-108',...Array.from({length:Math.max(Number.isFinite(c.cost)?c.cost:8,8)},()=>'dm01-108')]);
  give(s,0,'battle',c.mugenCrime?Array.from({length:c.mugenCrime},(_,i)=>[97,108,75,84][i%4]):[97,108]);
  give(s,1,'battle',[75,84]);
  if(c.g2486Team){
   assert.ok(!getLegalActions(s).some(a=>a.kind==='play'&&a.uid===target.uid));
   s.phase='charge';
   action(s,'charge',a=>a.uid===target.uid);
   assert.ok(own.mana.includes(target)&&target.tapped,c.name);
   return;
  }
  if(c.g2657Royal){
   s.format='advance';
   action(s,'pandora',a=>a.uid===target.uid);
   completeAbilityDecisions(s,c);
   assert.ok(own.extra.includes(target),c.name);
   return;
  }
  if(c.g1367Duelmate){
   s.format='advance';
   own.hand=[];
   own.extra=[target];
   const host=cards.find(x=>x.g1367Duelist&&c.race.includes(x.g2296DuelistRace||'シュタイン'));
   assert.ok(host,c.name);
   own.battle.push(inst(host.id));
   action(s,'duelist1367',a=>a.uid===target.uid);
   completeAbilityDecisions(s,c);
   return;
  }
  if(c.g1829Library){
   own.mana.push(target);
   own.hand=Array.from({length:7},()=>inst(108));
   action(s,'libraryDraw1829',a=>a.uid===target.uid);
   completeAbilityDecisions(s,c);
   assert.equal(own.hand.length,8,c.name);
   return;
  }
  if(c.gr||c.type==='aura'){
   s.format='advance';
   give(s,0,'gr',['dmsd08-016','dmsd11-014','dm26ex4-066']);
   if(c.gr){
    own.gr.unshift(target);
    const summon=inst('dmsd11-018');
    own.hand=[summon];
    action(s,'play',a=>a.uid===summon.uid);
    completeAbilityDecisions(s,c);
    // Optional battles can move the creature straight back to GR and reset its properties.
    assert.ok(s.log.some(ev=>ev.type==='grSummon'&&ev.cardId===c.id),c.name);
    return;
   }
  }
  if(c.type==='ruleplus'){
   const list={...PRESETS[0],format:'advance',cards:[{id:'dmr16s-040',count:45}],extraCards:[{id:c.id,count:1}]};
   assert.deepEqual(validateDeck(list),[],c.name);
   assert.ok(validateDeck({...list,cards:[{id:'dmr16s-040',count:40}]}).length,c.name);
   const start=createGame([list,{...PRESETS[1],format:'advance'}],{seed:42,first:0});
   assert.equal(start.players[0].extra[0].cardId,c.id);
   assert.equal(start.players[0].deck.length,35);
   return;
  }
  if(c.psychic||c.dragheart){
   // Isolate entry via the same extra-zone deployment task used by card effects.
   s.format='advance';
   own.hand=[];
   own.extra=[target];
   // Avoid a voluntary fight destroying the equipped creature before the entry assertion.
   if(c.type==='weapon')give(s,1,'battle',[]);
   if(c.g2498StormExtra){
    const [big]=give(s,0,'battle',['dm26ex4-016','dm25ex4-013','dm25ex4-013']);
    big.g1085Awakened=true;
   }else prepareAbilityEvolution(s,c);
   const host=own.battle[0];
   s.extTasks=[{op:'g34_Sequence',p:0,source:host.cardId,uid:host.uid,incarnation:0,
    defs:[{op:'Put',origin:'extra',target:target.uid,g1990Equip:!!c.dragheart}]}];
   action(s,'toAttack');
   completeAbilityDecisions(s,c);
   assert.ok(!own.extra.includes(target),c.name);
   return;
  }
  if(c.g2305Poison)own.battle.push(inst(90));
  if(c.g2168ShieldDeficit)own.shields.pop();
  prepareAbilityEvolution(s,c);
  if(fromMana)own.mana.push(target);
  if(c.g48HandEvolution)own.hand.push(...Array.from({length:c.g1801HandEvolutionCount||(c.g48Mercury?3:1)},()=>inst(83)));
  if(c.g1039ColorlessPayment)own.mana.push(inst('dmrp07-001'),inst('dmrp07-001'));
  if(c.g280NeedsSpell||c.g1068NeedsNoncreatureUse){
   const spell=inst('dm01-102');
   own.hand.push(spell);
   action(s,'play',a=>a.uid===spell.uid);
   completeAbilityDecisions(s,c);
   for(const mana of own.mana)mana.tapped=false;
  }
  if(c.g475NoSummon){
   const spell=inst('dmc44-001');
   own.hand.push(spell);
   own.grave.push(target);
   action(s,'play',a=>a.uid===spell.uid);
   action(s,'extended',a=>{const value=s.decision.choices[a.choice].value;return (value?.uid??value)===target.uid;});
   completeAbilityDecisions(s,c);
   assert.ok(own.battle.includes(target),c.name);
   return;
  }
  const play=getLegalActions(s).find(a=>a.uid===target.uid&&(a.kind==='play'||a.kind==='mugenStart'));
  assert.ok(play,c.name);
  step(s,play);
  return completeAbilityDecisions(s,c);
 }
 return checkAbilityExecution;
}
