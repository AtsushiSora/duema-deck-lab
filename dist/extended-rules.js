import {gameOutcome} from './game-outcome.js';
import {createDiscardDeployment2638} from './discard-deployment-rules.js';
import {createExtraExecutionPermissions2295} from './extra-execution-permissions.js';
import {createGZeroRules} from './gzero-rules.js?v=0.722.3';
import {createRequested394Rules} from './requested394-rules.js?v=0.722.38';
import {createRequested393SuperguardRules} from './requested393-superguard.js?v=0.722.38';
import {createRequested393ChangeRules} from './requested393-change-rules.js?v=0.722.38';
import {createRequested393DispectorRules} from './requested393-dispector-rules.js?v=0.722.38';
import {createRequested393JokerRules} from './requested393-joker-rules.js?v=0.722.38';
import {createRequested393PuppetRules} from './requested393-puppet-rules.js?v=0.722.3';
import {createPhoto167Rules} from './photo167-rules.js?v=0.722.38';
import{createUtility161Rules}from'./utility161-rules.js?v=0.227.0';
import{createPhoto160Rules}from'./photo160-rules.js?v=0.722.39';
import {createPhoto159Rules} from './photo159-rules.js?v=0.722.42';
import {createUtilityHandSupport} from './utility-hand-support.js?v=0.161.0';
import {createUtilityDispectorSeeds} from './utility-dispector-seeds.js?v=0.148.0';
import {createUtilityNatureDeployment} from './utility-nature-deployment.js?v=0.144.0';
import {createUtilityLightControl} from './utility-light-control.js?v=0.722.39';
import {createUtilityTwinSupport} from './utility-twin-support.js?v=0.142.0';
import {createUtilityRaidRules} from './utility-raid-rules.js?v=0.722.38';
import {createUtilityGraveKnights} from './utility-grave-knights.js?v=0.140.0';
import {createUtilityRomanoRules} from './utility-romano-rules.js?v=0.141.0';
import {createUtilityWaterChain} from './utility-water-chain.js?v=0.138.0';
import {createUtilityNatureSupport} from './utility-nature-support.js?v=0.722.39';
import {createUtilityManaSearch} from './utility-mana-search.js?v=0.163.0';
import {createUtilityGuardRules} from './utility-guard-rules.js?v=0.135.0';
import {createUtilityDragonSearch} from './utility-dragon-search.js?v=0.722.33-tabletop-20261130';
import {createUtilityEvolutionRules} from './utility-evolution-rules.js?v=0.133.0';
import {createUtilityDarkControl} from './utility-dark-control.js?v=0.167.0';
import {createUtilityGrowthRules} from './utility-growth-rules.js?v=0.131.0';
import {createUtilityTideRules} from './utility-tide-rules.js?v=0.130.0';
import {createUtilityFireRules} from './utility-fire-rules.js?v=0.169.0';
import {createUtilityLightRules} from './utility-light-rules.js?v=0.128.0';
import {createUtilityLibraryMana} from './utility-library-mana.js?v=0.127.0';
import {createUtilityBlockRules} from './utility-block-rules.js?v=0.722.3';
import {createUtilityShieldSpells} from './utility-shield-spells.js?v=0.722.42';
import {createUtilityKnightRules} from './utility-knight-rules.js?v=0.124.0';
import {createUtilityModalRules} from './utility-modal-rules.js?v=0.161.0';
import {createUtilitySacrificeRules} from './utility-sacrifice-rules.js?v=0.722.3';
import {createUtilityRecoveryRules} from './utility-recovery-rules.js?v=0.722.38';
import {createUtilityExchangeRules} from './utility-exchange-rules.js?v=0.722.39';
import {createUtilityBattleRules} from './utility-battle-rules.js?v=0.117.0';
import {createUtilityClassicRules} from './utility-classic-rules.js?v=0.116.0';
import {createUtilityTopRules} from './utility-top-rules.js?v=0.722.33-tabletop-20261130';
import {createUtilitySpellRules} from './utility-spell-rules.js?v=0.227.0';
import {createUtilityResourceRules} from './utility-resource-rules.js?v=0.722.42';
import {createUtilityRevivalRules} from './utility-revival-rules.js?v=0.116.0';
import {createUtilityManaRules} from './utility-mana-rules.js?v=0.111.0';
import {createUtilityDefenseRules} from './utility-defense-rules.js?v=0.168.0';
import {createUtilityTacticsRules} from './utility-tactics-rules.js?v=0.109.0';
import {createUtilityControlRules} from './utility-control-rules.js?v=0.722.38';
import {createUtilityExpansionRules} from './utility-expansion-rules.js?v=0.722.33-tabletop-20261130';
import {createUtilityWaterRules} from './utility-water-rules.js?v=0.722.38';
import {createUtilityNatureRules} from './utility-nature-rules.js?v=0.722.3';
import {createUtilityDarkRules} from './utility-dark-rules.js?v=0.105.0';
import {createSagaChampionRules} from './champion-saga-rules.js?v=0.722.38';
import {createControlChampionRules} from './champion-control-rules.js?v=0.104.0';
import {createSeedChampionRules} from './champion-seed-rules.js?v=0.722.42';
import {createChampionCyberRules} from './champion-cyber-rules.js?v=0.722.39';
import {createChampionFirebirdRules} from './champion-firebird-rules.js?v=0.722.39';
import {createCombatChampionRules} from './champion-combat-rules.js?v=0.722.38';
import {createJuniorChampionRules} from './champion-junior-rules.js?v=0.104.0';
import {createChampion2025Rules} from './champion-2025-rules.js?v=0.722.42';
import {createPhotoRevisionRules} from './photo-revisions-rules.js?v=0.103.0';
import {createChampionContinuationRules} from './champion-continuation-rules.js?v=0.722.38';
import {createOriginalChampionRules} from './champion-original-rules.js?v=0.722.138';
import {createChampionRules} from './champion-rules.js?v=0.722.33-tabletop-20261130';
import {createEnvironmentRules} from './environment-rules.js?v=0.722.38';
import {createRecommendedRules} from './recommended-rules.js?v=0.722.42';
import {createSixPhotoRules} from './six-photo-rules.js?v=0.722.138';
import {createShieldPhotoRules} from './shield-photo-rules.js?v=0.722.107';
import {createKenjiPhotoRules} from './kenji-photo-rules.js?v=0.722.39';
import {createPhoenixRules} from './phoenix-rules.js?v=0.722.42';
import {createBolshackRules} from './bolshack-rules.js?v=0.722.38';
import {createBandeRules} from './bande-rules.js';
import {blockedLibraryTask} from './library-policy.js?v=0.89';
import {createGolgyRules} from './golgy-rules.js?v=0.722.38';
import {createVirideRules} from './viride-rules.js';
import {createHachiRules} from './hachi-rules.js?v=0.722.33-tabletop-20261130';
import {createAbyssRules} from './abyss-rules.js?v=0.722.42';
import {createRedzoneRules} from './redzone-rules.js?v=0.722.42';
import {createMadoRules} from './mado-rules.js?v=0.722.59';
import {createGirlsRules} from './girls-rules.js?v=0.722.42';
import {createMaruruRules} from './maruru-rules.js?v=0.722.38';
import {createGraveRules} from './grave-rules.js?v=0.722.33-tabletop-20261130';
import {createTravelRules} from './travel-rules.js?v=0.722.42';
import {createKenjiRules} from './kenji-rules.js?v=0.722.42';
import {createLionelRules} from './lionel-rules.js?v=0.722.42';
import {createSamuraiRules} from './samurai-rules.js?v=0.722.39';
import {createGachiroboRules} from './gachirobo-rules.js?v=0.722.42';
import {createGiantRules} from './giant-rules.js?v=0.722.42';
import {createJaouRules} from './jaou-rules.js?v=0.722.42';
import {createZardRules} from './zard-rules.js?v=0.722.144';
import {createHunterRules} from './hunter-rules.js?v=0.722.39';
import {createArmoredRules} from './armored-rules.js?v=0.722.38';
import {createMagicRules} from './magic-rules.js?v=0.722.42';
import {createMechaRules} from './mecha-rules.js?v=0.722.42';
import {createKiyonagaRules} from './kiyonaga-rules.js?v=0.722.42';
import {createGransectRules} from './gransect-rules.js?v=0.722.42';
import {createGateRules} from './gate-rules.js?v=0.722.42';
import {createGalaxyRules} from './galaxy-rules.js?v=0.722.39';
import {createGospelRules} from './gospel-rules.js?v=0.722.33-tabletop-20261130';
import {createStarterRules} from './starter-rules.js?v=0.722.42';
// Serializable continuations for the verified tournament-card effects.
export function createExtendedRules(api){
 const {card,faces,cost,colors,effective,power,layers,draw,mill,move,enter,cast,remove,removeShield,clear,enqueue,log,random,canEnter,canCast,evolutionBases}=api;
 const creatures=(s,p)=>s.players[p].battle.filter(x=>api.isCreature(s,x));
 // Evaluate shield-trigger permission independently of G・ストライク and S・バック.
 function triggerLocked597(s,p,c,remaining=s.players[p].shields.length,breaker){
  if(s.extLimits?.some(l=>l.kind==='g2193NoST'&&l.player===p))return true;
  const other=1-p,field=creatures(s,other);
  const applies=(x,own)=>{
   const lock=!x.sealed&&!x.faceDown&&effective(x,s).g597TriggerLock;
   return lock&&(own?lock.both||lock.ownOnly:!lock.ownOnly)&&(!lock.type||lock.type===c.type)&&(!lock.color||colors(c).includes(lock.color))&&(!lock.exceptColor||!colors(c).includes(lock.exceptColor))&&(!lock.tapped||x.tapped)
    &&(!lock.ownBreak||x.uid===breaker?.uid&&(breaker.incarnation===undefined||(x.incarnation||0)===breaker.incarnation))
    &&(lock.minShields===undefined||remaining>=lock.minShields)
    &&(!lock.allColors||['光','水','闇','火','自然'].every(color=>field.some(y=>!y.sealed&&colors(effective(y,s)).includes(color))));
  };
  return field.some(x=>applies(x,false))||creatures(s,p).some(x=>{const lock=card(x).g597TriggerLock;return (lock?.both||lock?.ownOnly)&&applies(x,true);});
 }
 const put=(s,...tasks)=>{
  (s.extTasks??=[]).unshift(...tasks.filter(Boolean).map(t=>{
   const origin=t.creatureOrigin??api.inheritedAbilityOrigin1362(s,t.source)??api.battlefieldAbilityOrigin1362(s,t.source,t.uid);
   const elementOrigin1411=origin===undefined?
    t.elementOrigin1411??api.inheritedElementOrigin1411(s,t.source)??api.battlefieldElementOrigin1411(s,t.source,t.uid):undefined;
   const carrier=t.uid&&s.players.flatMap(p=>p.battle).find(x=>api.layers(x).some(y=>y.uid===t.uid&&(y.incarnation||0)===(t.incarnation||0)));
   const carrierCost=t.g1772CarrierCost??(carrier&&card(t.source)?.type!=='spell'?cost(effective(carrier,s)):undefined);
   const discardContext=discardContexts2423.get(s),passed=discardContext?.source===t.source&&['discard','discardChosen','g34_DesignatedDiscard822'].includes(t.op)?discardContext.g2423LastorPassed:undefined;
   const may2461=api.deckTaskContext2461(s)?.g2461May;
   return {...t,...(card(t.source)?.type!=='spell'?{g2678SourceNames:t.g2678SourceNames??api.abilityNames2678(s,t.source,t.uid,t.incarnation)}:{}),...(may2461?{g2461May:true,replacement:true}:{}),...(passed===undefined||t.g2423LastorPassed!==undefined?{}:{g2423LastorPassed:passed}),controller:t.controller??api.effectActor(s)??t.causedBy??t.p,
    ...(carrierCost===undefined?{}:{g1772CarrierCost:carrierCost===Infinity?'∞':carrierCost}),
    ...(origin===0||origin===1?{creatureOrigin:origin}:{}),
    ...(elementOrigin1411===undefined?{}:{elementOrigin1411})};
  }));
 };
 const task=(op,p,source,more={})=>({op,p,source,...more});
 // These tasks choose a player; grave/card choices and numeric amount choices are separate.
 const playerChoices2231=new Set(['recyclePlayer','g22Shuffle','g36Olive','g36Love','g32_RecyclePlayer','g393D_NextReset','g4_Blood','s6Charon','g34_AstiWheel1996','g34_KareilTop1959','g34_PrayerPlayer1609','g34_Patrol1683','g34_Lagoon2028','g47_Party','g15_Song','g40_PlayerRamp','g34_GraveShuffle545','g34_GraveBottom589']);
 const choice=(s,t,title,options,chooser=t.p)=>{if(t.op==='g34_RevealDiscard839'&&t.shown&&offerLastor2423(s,t,1-t.p))return;options=options.filter(x=>api.deckChoiceValid1365(s,x.value));
  if(playerChoices2231.has(t.op)&&six.playerSelector2231(s))options=options.filter(o=>![0,1].includes(o.value)||!six.memoryProtected2231(s,o.value));if(!api.implicitChoice1369(t)&&options.some(o=>{const uid=typeof o.value==='string'?o.value:o.value?.uid,x=uid&&s.players.flatMap(own=>own.battle.flatMap(api.layers)).find(x=>x.uid===uid);return x&&api.battleChooser1369(s,chooser,x)!==chooser;}))options=options.filter(o=>{const uid=typeof o.value==='string'?o.value:o.value?.uid,owner=uid?s.players.findIndex(own=>own.battle.some(top=>api.layers(top).some(x=>x.uid===uid))):-1;if(owner<0)return true;const x=s.players[owner].battle.flatMap(api.layers).find(x=>x.uid===uid);return targetable(s,chooser,owner,x);});if(options.length)s.decision=api.replaceExtendedChoice1369(s,{type:'extended',player:chooser,source:t.source,title,task:t,choices:options});};
 const opt=(label,value,score=0,cardId=null)=>({label,value,score:Number.isFinite(score)?Math.max(-1000,Math.min(1000,score)):score>0?1000:-1000,...(cardId?{cardId}:{})});
 const skip=()=>opt('使わない',null,0);
 const extra2295=createExtraExecutionPermissions2295({...api,hasManaTapCost2292:(s,p,c)=>six.hasManaTapCost2292(s,p,c),creatures,put,task,choice,opt,skip});
 api={...api,extra2295};
 const targetOptions=(s,p,list)=>forceTargets(s,p,list.filter(x=>{const owner=s.players.findIndex(y=>y.battle.some(z=>z.uid===x.uid));return owner<0||targetable(s,p,owner,x);})).map(x=>opt(card(x).name,x.uid,cost(card(x))*3,card(x).id));
 const forcedCreatureTarget=(s,p,owner,x)=>owner>=0&&owner!==api.battleChooser1369(s,p,x)&&api.isCreature(s,x)&&
  (effective(x,s).forceTarget||forcedByGitaro1258(s,p,owner,x));
 const forcedByGitaro1258=(s,p,owner,x)=>owner!==api.battleChooser1369(s,p,x)&&(s.extLimits||[]).some(l=>l.grant?.g1258ForceTarget)&&
  !!six.externalProtection565(s,x).g1258ForceTarget;
 const forceTargets=(s,p,list)=>{
  const forced=list.filter(x=>forcedCreatureTarget(s,p,s.players.findIndex(y=>y.battle.some(z=>z.uid===x.uid)),x));
  return forced.length?forced:list;
 };
 const nowCreature=(s,p,uid)=>s.players[p].battle.find(x=>x.uid===uid);
 const lock=(s,p,more)=>{(s.extLimits??=[]).push({controller:p,expires:'start',who:p,...more});};
 const matchesRef=(unit,ref)=>api.allLayers(unit).some(y=>y.uid===ref.uid&&(y.incarnation||0)===ref.incarnation);
 const attackEffect2701=(s,p,x,l,kind)=>kind!=='attack'||!api.ignoresOpponentAttack2701?.(s,p,x,l.controller??l.g2310HandController??l.who??p);
 const pairedCombatLocked=(s,x,p,kind)=>(s.extLimits||[]).some(l=>l.kind==='g1260PairedCombatLock'&&attackEffect2701(s,p,x,l,kind)&&
  l.refs.some(ref=>matchesRef(x,ref))&&
  l.refs.every(ref=>s.players.some(own=>own.battle.some(unit=>!unit.sealed&&matchesRef(unit,ref)))));
 const locked=(s,p,x,kind)=>{
  if(kind==='attack'&&samurai.nobleAttackLocked(s,p,x))return true;
  if(kind==='attack'&&s.g481Attackers?.turn===s.turn&&!api.ignoresOpponentAttack2701?.(s,p,x)&&!creatures(s,p).some(y=>effective(y,s).ignoreAttackLocks)&&creatures(s,1-p).some(y=>!y.sealed&&effective(y,s).g2231DefenseAttackLimit&&s.g481Attackers.events.filter(e=>e.p===p).length>=effective(y,s).g2231DefenseAttackLimit))return true;
  if(kind==='attack'&&s.g481Attackers?.turn===s.turn&&
   (s.extLimits||[]).some(l=>l.kind==='g627AttackCap'&&attackEffect2701(s,p,x,l,kind)&&l.player===p&&l.active&&(l.turn===undefined||l.turn===s.turn)&&
    s.g481Attackers.events.filter(event=>event.p===p).length>=(l.max??1)&&
    (l.spellSource===undefined||!api.spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}))&&
    (l.max===undefined||!creatures(s,p).some(y=>effective(y,s).ignoreAttackLocks))))return true;
  if(kind==='attack'&&(s.extLimits||[]).some(l=>l.kind==='g677OnlyAttacker'&&attackEffect2701(s,p,x,l,kind)&&l.player===p&&
   !api.allLayers(x).some(y=>l.refs.includes(y.uid+'@'+(y.incarnation||0)))))return true;
  if(kind==='attack'&&creatures(s,p).some(y=>!y.sealed&&!y.faceDown&&effective(y,s).g1963Forbidden))return true;
  // Ignoring opponents' attack effects never cancels an attack prohibition from one's own card.
  if(kind==='attack'&&(s.extLimits||[]).some(l=>l.kind==='attack'&&l.player===p&&l.controller===p&&!l.uid&&!l.refs&&!l.g190Freeze&&(l.spellCost===undefined||!api.spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}))))return true;
  if(kind==='attack'&&creatures(s,p).some(y=>effective(y,s).ignoreAttackLocks))return false;
  if(kind==='attack'&&!api.ignoresOpponentAttack2701?.(s,p,x)&&creatures(s,1-p).some(y=>!y.sealed&&!y.faceDown&&effective(y,s).g1963Forbidden))return true;
  if((kind==='attack'||kind==='block')&&pairedCombatLocked(s,x,p,kind))return true;
  if((kind==='attack'||kind==='block')&&six.namedCombatLocked1643(s,p,x,kind))return true;
  if((kind==='attack'||kind==='block')&&(s.extLimits||[]).some(l=>l.kind==='g1315ParityCombat'&&attackEffect2701(s,p,x,l,kind)&&l.player===p&&
   l.refs.some(ref=>matchesRef(x,ref))&&cost(effective(x,s,true))%2===l.parity))return true;
  if(kind==='attack'&&utilityLightControl.locked(s,x))return true;
  if((kind==='attack'||kind==='block')&&(s.extLimits||[]).some(l=>
   l.kind==='g1257AttackCreatureLock'&&attackEffect2701(s,p,x,l,kind)&&(kind==='attack'||l.block)&&matchesRef(x,l.ref)&&
   (l.g2310HandController===undefined||cost(effective(x,s,true))<=s.players[l.g2310HandController].hand.length)))return true;
  if(kind==='attack'&&x.entered===s.turn&&effective(x,s).speedAttacker&&[0,1].some(q=>!api.ignoresOpponentAttack2701?.(s,p,x,q)&&creatures(s,q).some(y=>effective(y,s).g163Dione)))return true;
  if(['attack','block'].includes(kind)&&s.g4Combat?.[p]?.turn===s.turn&&(s.extLimits||[]).some(l=>l.kind==='g4Combat'&&attackEffect2701(s,p,x,l,kind)&&l.player===p&&s.g4Combat[p].count>=(l.max??1)&&!api.spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource})))return true;
  if((s.extLimits||[]).some(l=>l.kind==='numberLock'&&attackEffect2701(s,p,x,l,kind)&&(l.creatureSource||!api.spellIgnored(s,{type:'spell',cost:2}))&&l.player===p&&x.g9LockScopes?.includes(l.scope)&&cost(card(x))===(l.cost==='∞'?Infinity:l.cost)))return true;
  return (s.extLimits||[]).some(l=>l.kind===kind&&attackEffect2701(s,p,x,l,kind)&&(l.player===p||l.g190Freeze)&&
   (l.spellCost===undefined||!api.spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}))&&
   (l.g190Freeze&&l.ref?matchesRef(x,l.ref):!l.uid||layers(x).some(y=>y.uid===l.uid&&(y.incarnation||0)===(l.incarnation||0)))&&
   (!l.g2142Race||String(effective(x,s).race||'').includes(l.g2142Race))&&
   (l.g1411MaxCost===undefined||cost(effective(x,s,true))<=(l.g1411MaxCost==='∞'?Infinity:l.g1411MaxCost))&&
   (l.g1961MinCost===undefined||cost(effective(x,s,true))>=(l.g1961MinCost==='∞'?Infinity:l.g1961MinCost))&&
   (l.cost===undefined||faces(card(x)).some(c=>cost(c)===(l.cost==='∞'?Infinity:Number(l.cost)))));
 };
 const shieldTo=(s,p,uid,to,options)=>api.moveShield(s,p,uid,to,options)[0];
 // Shield-trigger windows continue the attack after its damage frame has cleared.
 const gsAllowed=(s,p)=>{const a=s.attack||s.attackLifecycle,x=a&&s.players[s.active].battle.find(x=>x.uid===(a.attacker??a.uid)&&(a.incarnation===undefined||(x.incarnation||0)===a.incarnation));return !(x&&p!==s.active&&effective(x,s).attackNoGS);};
 // Creature-only protection follows the battlefield ability's saved origin, not a hand G-Strike.
 const conditionalChoiceProtection1598=(s,c)=>{
  const rule=c?.g1598ChoiceProtection;if(!rule)return false;
  const spell=api.isSpellChoice(s),source=spell?api.choosingSpell996(s):
   api.inheritedAbilityOrigin1362(s,s.g35ChoosingSource)!==undefined?card(s.g35ChoosingSource):null;
  if(!source||rule.creatureOnly&&spell)return false;
  const sourceColors=colors(source);
  return rule.color?sourceColors.includes(rule.color):rule.mono?sourceColors.length<2:true;
 };
 const xxProtected1664=(s,owner,x)=>api.isCreature(s,x)&&six.battleNames1664(s,x).some(name=>name.includes('XX'))&&s.players[owner].battle.some(source=>!source.sealed&&!source.faceDown&&effective(source,s).g1664XXProtect);
 const targetable=(s,p,owner,x)=>{const sourcePlayer=api.effectActor(s)??p,originalChooser=p;p=api.battleChooser1369(s,p,x);const c=x&&effective(x,s),spellBlocked=x&&sourcePlayer!==owner&&api.isSpellChoice(s)&&(c.g1560AttackingSpellProtection!==undefined&&(s.attack?.attacker===x.uid||s.attackLifecycle?.uid===x.uid&&(s.attackLifecycle.incarnation||0)===(x.incarnation||0))&&api.choosingEffectCost(s)<=c.g1560AttackingSpellProtection||c.g1303NonMulticolorSpellUntargetable&&api.isNonMulticolorSpellChoice1303(s)||c.g996NonLightSpellUntargetable&&api.isNonLightSpellChoice(s)||c.g1125FireSpellUntargetable&&api.isFireSpellChoice(s));return !x||!(p!==owner&&s.extLimits?.some(l=>l.kind==='g2763ElementProtection'&&l.player===owner&&l.turn===s.turn))&&!(api.isSpellChoice(s)&&s.extLimits?.some(l=>l.kind==='g2697AllSpellProtection'&&l.player===owner&&l.turn===s.turn))&&!six.purpleChoice2303(s,p,owner,x)&&!six.memoryProtected2231(s,owner,x)&&!((originalChooser!==owner||p!==owner)&&api.isSpellChoice(s)&&(c.spellUntargetable||six.bearSpell2259(s,owner,x)||six.berProtected2196(s,owner,x)||c.g2195SpellProtection!==undefined&&api.choosingEffectCost(s)<=c.g2195SpellProtection))&&!six.spellChoiceProtected1674(s,p,owner,x)&&!six.spellChoiceProtected1857(s,sourcePlayer,owner,x)&&!spellBlocked&&!(sourcePlayer!==owner&&p!==owner&&c.g2530CreatureAbilityProtection&&api.choosingCreatureAbility2529(s))&&!(p!==owner&&c.g2529CreatureSpellProtection!==undefined&&c.g2529CreatureSpellProtection!==null&&api.choosingCardCost1772(s)<=c.g2529CreatureSpellProtection&&(api.isSpellChoice(s)||api.choosingCreatureAbility2529(s)))&&!(sourcePlayer!==owner&&p!==owner&&c.g2564LiberaFirst&&api.firstUsedCardChoice2564(s,sourcePlayer))&&!(sourcePlayer!==owner&&conditionalChoiceProtection1598(s,c))&&!(sourcePlayer!==owner&&c.g1411TuneProtection&&api.choosingEffectCost(s)<=7&&(api.isSpellChoice(s)||api.inheritedElementOrigin1411(s,s.g35ChoosingSource)!==undefined))&&!(s.g1364EntryRules&&s.extLimits?.some(l=>
  l.kind==='g1364Diver'&&l.player===p&&matchesRef(x,l)))&&utilityDispectorSeeds.targetable(s,p,owner,x)&&continuation.targetable(s,p,owner,x)&&six.fifteen.targetable(s,p,owner,x)&&!x.sealed&&!(card(x.cardId)?.nemesis&&effective(x,s).nemesis&&api.choosingEffectCost(s)<=5)&&!(p!==owner&&card(x.cardId)?.startCard&&x.startFlipped&&effective(x,s).forbiddenSpellProtection&&cost(api.choosingSpell996(s)||{cost:Infinity})<=4)&&(!s.extLimits?.length||!six.externalProtection565(s,x).g1082ChoiceProtected)&&!six.civilProtection1280(s,owner,x)&&!six.blockBreakSpellProtection1280(s,p,owner,x)&&(p===owner||!(api.isCreature(s,x)&&s.extLimits?.some(l=>l.kind==='g1896ArmyProtection'&&l.player===owner)||xxProtected1664(s,owner,x)||six.decoyProtected1256(s,owner,x)||samurai.protected(s,owner,x)||six.protects608(s,owner,x)||c.g2463Protagonist&&api.isCreature(s,x)&&s.players[owner].battle.some(y=>y.uid!==x.uid&&!y.sealed&&!y.faceDown&&api.isCreature(s,y))||effective(x,s).untargetable||c.g1772CostChoiceProtection&&api.choosingCardCost1772(s)<=cost(c)||effective(x,s).g1029TargetProtection&&(api.isSpellChoice(s)||card(s.g35ChoosingSource)?.type==='creature')||effective(x,s).justDiver&&x.justDiverActive));};
 const environment=createEnvironmentRules({...api,creatures,put,task,choice,opt,skip,targetOptions,targetable,lock,discardSelected:(s,t,ids)=>beginDiscardBatch(s,t,ids)});
 const shared={...api,creatures,put,task,choice,opt,skip,targetOptions};
 const photo159=createPhoto159Rules(shared),photo160=createPhoto160Rules(shared),utility161=createUtility161Rules(shared);
 const utilityHandSupport=createUtilityHandSupport(shared),utilityDispectorSeeds=createUtilityDispectorSeeds(shared),utilityNatureDeployment=createUtilityNatureDeployment(shared),utilityLightControl=createUtilityLightControl(shared),utilityTwinSupport=createUtilityTwinSupport(shared),utilityRaid=createUtilityRaidRules(shared),utilityGraveKnights=createUtilityGraveKnights(shared),utilityRomano=createUtilityRomanoRules(shared),utilityWaterChain=createUtilityWaterChain(shared),utilityNatureSupport=createUtilityNatureSupport(shared),utilityManaSearch=createUtilityManaSearch(shared),utilityGuard=createUtilityGuardRules(shared),utilityDragon=createUtilityDragonSearch(shared),utilityEvolution=createUtilityEvolutionRules(shared),utilityDarkControl=createUtilityDarkControl(shared),utilityGrowth=createUtilityGrowthRules(shared),utilityTide=createUtilityTideRules(shared),utilityFire=createUtilityFireRules(shared),utilityLight=createUtilityLightRules({...shared,discardSelected:(s,t,ids)=>beginDiscardBatch(s,t,ids)}),utilityLibrary=createUtilityLibraryMana(shared),utilityBlock=createUtilityBlockRules(shared),utilityShield=createUtilityShieldSpells(shared),utilityKnight=createUtilityKnightRules(shared),utilityModal=createUtilityModalRules(shared),utilitySacrifice=createUtilitySacrificeRules(shared),utilityRecovery=createUtilityRecoveryRules(shared),utilityExchange=createUtilityExchangeRules(shared),utilityBattle=createUtilityBattleRules(shared),utilityClassic=createUtilityClassicRules(shared),utilityTop=createUtilityTopRules(shared),utilitySpell=createUtilitySpellRules(shared),utilityResource=createUtilityResourceRules(shared),utilityRevival=createUtilityRevivalRules({...shared,lock}),utilityMana=createUtilityManaRules(shared),utilityDefense=createUtilityDefenseRules(shared),utilityTactics=createUtilityTacticsRules({...shared,targetable}),utilityControl=createUtilityControlRules(shared),utilityExpansion=createUtilityExpansionRules(shared),utilityWater=createUtilityWaterRules(shared);
 const photo167=createPhoto167Rules({...shared,galaxyZonePermits2299:(s,p,x,c,origin)=>costAltPermits568(s,p,x,c,origin).filter(k=>typeof k==='string'&&k.startsWith('g35:ben:')),consumeGalaxyZonePermit2299:(s,p,permit)=>{(s.g35Permits??={})[permit]=s.turn;},shieldAbilitiesMuted:(s,p)=>shieldPhoto.shieldAbilitiesMuted(s,p),beforeExecution:(...args)=>shieldPhoto.beforeExecution(...args)});
 const utilityNature=createUtilityNatureRules(shared),utilityDark=createUtilityDarkRules(shared);
 const saga=createSagaChampionRules(shared);
 const control=createControlChampionRules(shared);
 const optionalExecution={
  offerExecution464:(...args)=>six.offerExecution464(...args),
  consumeExecution464:(...args)=>six.consumeExecution464(...args),
  validGamma2739:(...args)=>six.validGamma2739(...args),
  payGamma2739:(...args)=>six.payGamma2739(...args)
 };
 const seed=createSeedChampionRules(shared),cyber=createChampionCyberRules(shared),firebird=createChampionFirebirdRules({...shared,discardSelected:(s,t,ids)=>beginDiscardBatch(s,t,ids)}),combat=createCombatChampionRules({...shared,...optionalExecution,targetable,battleNames1664:(s,x)=>six.battleNames1664(s,x)});
 const junior=createJuniorChampionRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const history=createChampion2025Rules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const canLeave=(s,p,x,context={})=>{
  if(api.nonleaveIgnored2456(s,x))return true;
  const c=card(x);
  // Phase1715: mandatory bounce replacement; never apply after another replacement.
  if(context.to==='hand'&&!context.replacement&&s.active!==p&&!x.sealed&&api.isCreature(s,x)&&six.hasSoul(card(x),'H')&&creatures(s,p).some(y=>!y.sealed&&!y.faceDown&&effective(y,s).g1715HHandStay))return false;
  if(!api.ignored(s,x)&&((c.ritual||c.startCard)&&!x.startFlipped||c.g2667Pulse||
     c.zeroryuBattle&&power(x,x.uid===s.attack?.attacker,s)<=0))return false;
  return x.g26Stay===undefined&&mecha.canLeave(s,p,x)&&photo.canLeave(s,p,x)&&six.canLeave(s,p,x,context)&&requested393J.canLeave(s,p,x)&&history.canLeave(s,p,x,context);
 };
 const revisions=createPhotoRevisionRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const continuation=createChampionContinuationRules({...api,creatures,put,task,choice,opt,skip,targetOptions,conditionalFreeSpell261:(s,p,c)=>!!c.g261Free&&six.ownCondition(s,p,c.g261Free.filter)});
 const original=createOriginalChampionRules({...shared,...optionalExecution,
  phoenixBeginSasage:(...args)=>phoenix.beginSasage(...args),
  phoenixHasChosenBases:(...args)=>phoenix.hasChosenBases(...args),
  summonTapDonors1293:(s,p)=>six.summonTapDonors1293(s,p),projectSummonTap1293:(s,p,uid)=>six.projectSummonTap1293(s,p,uid),gravePermits:(s,p,x,c)=>[...utilityDispectorSeeds.gravePermits(s,p,x,c),...six.gravePermits294(s,p,x,c)],manaPermits:(s,p,x)=>[...(card(x).manaSummon?[null]:[]),...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x)]});
 const champion=createChampionRules({...api,creatures,put,task,choice,opt,skip,targetOptions,discardSelected:(s,t,ids)=>beginDiscardBatch(s,t,ids)});
 const recommended=createRecommendedRules({...api,creatures,put,task,choice,opt,skip,targetOptions,targetable,lock});
 const six=createSixPhotoRules({...api,unlinkGods2485:(s,p,source)=>phoenix.unlinkAll2485(s,p,source),unlinkGod2506:(s,p,uid,source)=>phoenix.unlinkSelected2506(s,p,uid,source),shieldAbilitiesMuted:(s,p)=>shieldPhoto.shieldAbilitiesMuted(s,p),discardAlternative1791:(s,p,ids,source)=>beginDiscardBatch(s,{p,source,causedBy:p,controller:p,selfDiscard:true,replacement:true,n:ids.length},ids),stratoReplacements:seed.stratoReplacements,crossGearGroup:(...args)=>samurai.crossOnEntry(...args),shieldGoCount:(s,p)=>shieldPhoto.shieldGoCount(s,p),costAltPermits568:(...args)=>costAltPermits568(...args),snowVariants:(s,p,c)=>galaxy.reductionVariants(s,p,c),creatures,put,task,choice,opt,skip,targetOptions,targetable,lock,canLeave,snapshot:(s,rows)=>({six:six.snapshot(s,rows)}),handProtected:(s,t)=>handProtected(s,t),
  discardSelected:(s,p,ids,source,causedBy,afterDiscard248=null,afterDiscard321=null,afterDiscardCount=null)=>
   beginDiscardBatch(s,{p,source,causedBy,n:ids.length,...(afterDiscard248?{afterDiscard248}:{}),
    ...(afterDiscard321?{afterDiscard321}:{}),...(afterDiscardCount?{afterDiscardCount}:{})},ids)});
 const costAltPermits568=(s,p,x,c,origin)=>origin==='extra'?extra2295.permits(s,p,x,c):origin==='deck'?(api.deckSummonAllowed2424(s,p,x)||api.visionUse2030(s,p,x,c)?[null]:[]):origin==='hand'?[null]:origin==='mana'?[...((c.manaSummon||c.g568Alt?.origin==='mana')?[null]:[]),...giant.manaPermissions396(s,p,x),...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x,c),...six.fifteen.zonePermits396(s,p,x,c,origin)]:[...(c.graveSummon||c.g38GraveSummon?[null]:[]),...(c.g568Alt?.g2725NightRush&&!api.handAbilityIgnored(s,x)?['g2725:night']:[]),...utilityDispectorSeeds.gravePermits(s,p,x,c),...six.gravePermits294(s,p,x,c),...six.fifteen.zonePermits396(s,p,x,c,origin),...six.gravePermits1226(s,p,x,c),...(c.abyssRush||String(c.race).includes('アビス')&&creatures(s,p).some(y=>effective(y,s).abyssLordGrave)?['abyssRush']:[])];
 const zero396=createGZeroRules({...api,condition:(s,p,f)=>six.ownCondition(s,p,f),permits:(s,p,x,c,origin)=>origin==='extra'?extra2295.permits(s,p,x,c):origin==='hand'?[null]:origin==='mana'?[...(c.type==='creature'?[...giant.manaPermissions396(s,p,x),...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x,c)]:[]),...six.fifteen.zonePermits396(s,p,x,c,origin)]:[...(c.graveSummon||c.g38GraveSummon?[null]:[]),...utilityDispectorSeeds.gravePermits(s,p,x,c),...six.gravePermits294(s,p,x,c),...six.fifteen.zonePermits396(s,p,x,c,origin),...six.gravePermits1226(s,p,x,c)]});
 const requested393Api={...api,creatures,put,task,choice,opt,skip,targetOptions,canLeave,lock,targetable};
 const requested393C=createRequested393ChangeRules({...requested393Api,entryWouldReplace393:(s,p,c,origin)=>galaxy.entryWouldReplace(s,p,c,origin,false),beginSwap2603:(...a)=>galaxy.beginSwap2603(...a),swapped393:(s,old,x)=>magic.swapped(s,old,x),destroyToHand393:six.destroyToHand390});
 const requested393D=createRequested393DispectorRules({...requested393Api,discardSelected:(s,p,ids,source,causedBy,afterDiscard248=null,afterDiscard321=null)=>beginDiscardBatch(s,{p,source,causedBy,n:ids.length,...(afterDiscard248?{afterDiscard248}:{}),...(afterDiscard321?{afterDiscard321}:{})},ids)});
 const requested393J=createRequested393JokerRules(requested393Api);
 const requested393P=createRequested393PuppetRules(requested393Api);
 const requested393SG=createRequested393SuperguardRules({...requested393Api,ownCondition:six.ownCondition});
 const requested394=createRequested394Rules({...requested393Api,discardMode:(s,t,x)=>discardMode(s,t,x),canReplaceDiscard:(s,t,x)=>canReplaceDiscard(s,t,x),discardReplacementOptions,discardManaSource,handProtected:(s,t)=>handProtected(s,t),replaceDiscard:(s,t,x,v)=>replaceDiscard(s,t,x,v),discardCard:(s,t,x)=>discardCard(s,t,x)});
 const shieldPhoto=createShieldPhotoRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const photo=createKenjiPhotoRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const bolshack=createBolshackRules({...api,creatures,put,task,choice,opt,skip,targetOptions,targetable,lock});
 const phoenix=createPhoenixRules({...api,creatures,put,task,choice,opt,skip,targetOptions,targetable,stratoReplacements:seed.stratoReplacements,evolutionBase:(s,p,x)=>{
  six.evolutionBase397(s,p,x);seed.evolutionBase(s,p,x);combat.evolutionBase(s,p,x);bande.evolutionBase(s,p,x);
 },inherit:(s,b,x,split=false)=>{six.inherit(s,b,x,true);thisInherit(s,b,x,split);viride.inherit(s,b,x);hachi.inherit(s,b,x);travel.inherit(s,b,x);lionel.inherit(s,b,x);samurai.inherit(s,b,x);zard.inherit(s,b,x);armored.inherit(s,b,x);magic.inherit(s,b,x);}});
 function thisInherit(s,b,x,split=false){
  if(b.g1357Copies?.length&&b!==x){
   const copies=new Map([...(x.g1357Copies||[]),...b.g1357Copies].map(copy=>[copy.order,copy]));
   x.g1357Copies=structuredClone([...copies.values()].sort((a,b)=>a.order-b.order));
   if(!split)delete b.g1357Copies;
  }
  if(b.g170StartFreeze)x.g170StartFreeze=[...new Map([...(x.g170StartFreeze||[]),...b.g170StartFreeze].map(e=>[JSON.stringify(e),structuredClone(e)])).values()];
  if(b.g31EndDeath)(x.g31EndDeath??=[]).push(...structuredClone(b.g31EndDeath));
  // Lasting effects on a creature survive evolution and reconstruction of that creature.
  const ref={uid:x.uid,incarnation:x.incarnation||0};
  for(const effect of (s.extLimits||[]).filter(effect=>effect.g1058FollowUnit&&effect.ref.uid===b.uid&&
   effect.ref.incarnation===(b.incarnation||0))){
   if(split)s.extLimits.push({...structuredClone(effect),ref});
   else effect.ref=ref;
  }
 }
 const starter=createStarterRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo});
 const gospel=createGospelRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const galaxy=createGalaxyRules({...api,attachShieldEvolution2693:(s,p,x,ids,options)=>phoenix.attach(s,p,x,ids,options),attachMarsDeck:(s,p,x)=>phoenix.attach(s,p,x,[],{}),attachHandEvolution:cyber.attachHandEvolution,fifteen:six.fifteen,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const gate=createGateRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const gran=createGransectRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const kiyo=createKiyonagaRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const armored=createArmoredRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock,energyPermits2140:(s,p,x,c,origin)=>origin==='hand'?[null]:['mana','grave'].includes(origin)?[...costAltPermits568(s,p,x,c,origin),...(origin==='grave'&&c.type==='spell'&&c.graveCast&&!api.spellIgnored(s,c)?['g2665OwnGrave']:[])]:[...(origin==='deck'&&api.visionUse2030(s,p,x,c)?[null]:[]),...six.fifteen.zonePermits396(s,p,x,c,origin)]});
 const magic=createMagicRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const mecha=createMechaRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const hunter=createHunterRules({...api,zeroSafeForLoss2392:(s,x)=>six.zeroSafe(s,x),creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock,canLeave,uraLoss:(s,p,uid)=>grave.beginUra(s,p,uid),oniLoss:(s,p,uid)=>kenji.beginOni(s,p,uid)});
 const zard=createZardRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock,gearCleanup:s=>samurai.cleanup(s),inherit:(s,a,b)=>{viride.inherit(s,a,b);hachi.inherit(s,a,b);travel.inherit(s,a,b);lionel.inherit(s,a,b);samurai.inherit(s,a,b);armored.inherit(s,a,b);magic.inherit(s,a,b);}});
 const jaou=createJaouRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const giant=createGiantRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock,canLeave,canSacrifice1723:(s,p,x)=>canLeave(s,p,x,{destroy:true,replacement:true})&&!six.zeroSafe(s,x)&&!six.destroySafe409(s,x)});
 const gachi=createGachiroboRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock});
 const samurai=createSamuraiRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock,canLeave,attackNames1726:six.attackNames1081,canSacrifice1723:(s,p,x)=>canLeave(s,p,x,{destroy:true,replacement:true})&&!six.zeroSafe(s,x)&&!six.destroySafe409(s,x)});
 const lionel=createLionelRules({...api,creatures,put,task,choice,opt,skip,targetOptions,nowCreature,shieldTo,targetable,lock,canLeave,triggersAllowed:hunter.triggersAllowed,triggerLocked597});
 const kenji=createKenjiRules({...api,creatures,put,task,choice,opt,skip,targetOptions,canLeave});
 const travel=createTravelRules({...api,creatures,put,task,choice,opt,skip,targetOptions,lock,shieldTo,manaPermits:(s,p,x)=>[...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x)]});
 const grave=createGraveRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const mado=createMadoRules({...api,creatures,put,task,choice,opt,skip,targetOptions,targetable,lock});
 const girls=createGirlsRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const redzone=createRedzoneRules({...api,creatures,put,task,choice,opt,skip,targetOptions,targetable,canLeave,gearCleanup:s=>samurai.cleanup(s),inherit:(s,a,b)=>{viride.inherit(s,a,b);hachi.inherit(s,a,b);travel.inherit(s,a,b);lionel.inherit(s,a,b);samurai.inherit(s,a,b);armored.inherit(s,a,b);magic.inherit(s,a,b);},manaPermits:(s,p,x)=>[...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x)].filter(k=>!['g450:','g2596:'].some(prefix=>String(k).startsWith(prefix))),useOrigin:(s,p,c,x,origin,permit)=>{galaxy.played(s,p,{...c,snowReducers:[]},x,origin,permit);kenji.played(s,p,c,x,origin,permit);gran.played(s,p,c,x,origin,permit);girls.played(s,p,c,x,origin,permit);}});
 const maruru=createMaruruRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const abyss=createAbyssRules({...api,creatures,put,task,choice,opt,skip,targetOptions,canLeave,discardSelected:(s,t,ids)=>beginDiscardBatch(s,t,ids)});
 const enemyDiscardEffect=(s,t)=>!t.selfDiscard&&(t.causedBy??t.controller??s.active)===1-t.p&&['spell','creature'].includes(card(t.source)?.type);
 const discardedSpell1207=(s,t)=>{
  if(!api.canMoveZone(s,t.p,'grave'))return;
  const x=s.players[t.p].grave.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial&&
   (x.g1207GraveExecutions||0)===(t.g1207GraveExecutions||0));
  if(x&&canCast(s,t.p,card(x),'grave'))return x;
 };
 const handProtected=(s,t)=>enemyDiscardEffect(s,t)&&creatures(s,t.p).some(x=>effective(x,s).g591HandShield);

 const gladian2638=createDiscardDeployment2638({...api,creatures,put,task,choice,opt,afterDiscard});
 // A Lastor choice precedes random/opponent hand selection, even for an empty hand (QA34833/35343).
 const discardContexts2423=new WeakMap();
 function withDiscardContext2423(s,t,fn){const prior=discardContexts2423.get(s);discardContexts2423.set(s,t);try{return fn();}finally{if(prior)discardContexts2423.set(s,prior);else discardContexts2423.delete(s);}}
 function lastorSources2423(s,p){return p!==s.active?creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&effective(x,s).g2423Lastor&&api.canLeave(s,p,x,{to:'grave',destroy:true,replacement:true})&&!six.zeroSafe(s,x)&&!six.destroySafe409(s,x)):[];}
 function offerLastor2423(s,t,p,original=t,selected=null){
  if(t.replacement||t.g2423LastorPassed===p||handProtected(s,{...t,p}))return false;
  const sources=lastorSources2423(s,p);if(!sources.length)return false;
  const next={...original,g2423LastorPassed:p};
  choice(s,task('lastor2423',p,t.source,{original:next,...(selected?{selected2423:[...selected]}:{})}),
   '捨てるカードを選ぶ前に、ラストル1体を破壊して手札全体を守る？',
   [...sources.map(x=>opt(card(x).name+'を破壊して置き換える',{uid:x.uid,incarnation:x.incarnation||0},20,x.cardId)),opt('置き換えずに進める',null,0)],p);
  return true;
 }

 function destroyLastor2423(s,p,ref){
  const x=lastorSources2423(s,p).find(x=>x.uid===ref.uid&&(x.incarnation||0)===(ref.incarnation||0));if(!x)throw Error('ラストルの破壊元を確認できません');
  api.withEffect(s,p,()=>api.withAbilitySource(s,x.cardId,()=>move(s,[{player:p,uid:x.uid,to:'grave',destroy:true,replacement:true,controller:p}]),p,p,{uid:x.uid,incarnation:x.incarnation||0}));
  log(s,p,'lastor',card(x).name+'を破壊し、この手札破棄全体を置き換えた',{cardId:x.cardId});
 }
 function lastorIntent2423(s,t){
  if(t.op==='g34_GenmVictims2570'||t.op==='g34_VilHand2571')return 1-t.p;
  if(t.op==='discard'&&(t.all||t.n>0)||t.op==='discardSelect')return t.p;
  if(t.op==='s6Inspect')return 1-t.p;
  if(t.op==='g34_InspectHand'&&t.discard&&!t.g822OpponentDiscardChoice)return 1-t.p;
  if(['g34_BlindDiscard773','g34_PrisonDiscard1652','g37DarkMasters'].includes(t.op))return 1-t.p;
  if(t.op==='g34_BlindReveal803'&&t.g1568Discard)return t.owner==='opponent'?1-t.p:t.p;
  if(t.op==='g34_DiscardCost1961')return t.mode==='evil'?t.p:1-t.p;
  if(t.op==='g34_Custom'&&t.name==='violetDiscard'||t.op==='g35_Custom'&&t.name==='graveName')return 1-t.p;
  if(t.op==='g34_Select'&&t.origin==='hand'&&t.to==='grave'&&!t.g1779PhysicalOwnCards)return t.owner==='self'?t.p:t.owner==='opponent'?1-t.p:t.owner??t.p;
  if(t.op==='g34_DiscardAll244'&&(!t.optional||t.accepted))return t.p;
  if(t.op==='g34_Discard'&&!(t.g1308DiscardElse&&s.players[t.owner==='self'?t.p:t.owner??1-t.p].hand.length<(t.g1895Minimum??1)))return t.owner==='self'?t.p:t.owner??1-t.p;
  return null;
 }
 function finishLastorDiscard2423(s,t){
  if(t.op==='g34_GenmVictims2570'||t.op==='g34_VilHand2571')put(s,{...t,g2570HandReplaced:true});
  if(t.afterDiscard321)put(s,{...t.afterDiscard321,discarded:false,...(t.afterDiscard321.g1223PowerPerDiscard?{actualDiscards:0}:{})});
  if(t.afterDiscardCount?.g1528AllowZero)put(s,{...t.afterDiscardCount,p:t.afterDiscardCount.p??t.p,source:t.afterDiscardCount.source??t.source,n:0});
  if(t.op==='g34_DiscardAll244'&&t.draw)put(s,task('draw',t.p,t.source,{n:t.draw}));
  if(t.op==='g34_InspectHand')put(s,{...t,discard:false,chooseOne:false,g2423NoDiscard:true});
  if(t.op==='s6Inspect')put(s,{...t,op:'g34_InspectHand',discard:false,chooseOne:false,g1891FullInspect:true,g2423NoDiscard:true});
  if(t.op==='g34_Select')put(s,{...t,g2423NoDiscard:true});
  if(t.op==='g37DarkMasters'||t.op==='g34_DiscardCost1961'&&t.mode==='touch')put(s,{...t,op:'g34_InspectHand',discard:false,chooseOne:false,g1891FullInspect:true,g2423NoDiscard:true});
  if(t.op==='g34_DiscardCost1961'&&t.g2350Flare)put(s,{...t,op:'g34_FlareReveal2350',costs:[]});
  if(t.op==='g34_RevealDiscard839'){const cards=s.players[1-t.p].hand.filter(x=>t.shown.includes(x.uid));if(cards.length)choice(s,task('lastorShown2423',t.p,t.source,{g585Peek:cards.map(x=>({id:x.cardId,label:'公開された手札'}))}),'公開された手札を確認（破棄はラストルで置換）',[opt('確認を終える',true,0)]);}
 }
 function neoDiscardHosts977(s,p){
  return creatures(s,p).filter(y=>!y.sealed&&!y.faceDown&&api.zoneCard(s,p,y,'battle').neoEvolution);
 }
 function discardManaSource(s,p){if(!api.canHandMana(s,p))return null;
  return s.players[p].battle.find(x=>card(x).g1090DiscardToMana&&!api.ignored(s,x)&&api.isCreature(s,x));
 }
 function canUseCardDiscardReplacement(s,t,x){
  const c=card(x);
  if(c.carolReturns)return api.carolReturns(s,t.p,x)&&!api.handAbilityIgnored(s,x);
  if(c.g977DiscardUnderNeo)return neoDiscardHosts977(s,t.p).length>0;
  return c.g843DiscardToMana?api.canHandMana(s,t.p):canEnter(s,t.p,c,{origin:'hand',execution:false});
 }
 function canReplaceDiscard(s,t,x){
  return api.graveManaOptions2604(s,t.p,x,{zone:'hand',p:t.p}).length>0||!!discardManaSource(s,t.p)||canUseCardDiscardReplacement(s,t,x);
 }
 function discardReplacementOptions(s,t,x){
  const rules=api.graveManaOptions2604(s,t.p,x,{zone:'hand',p:t.p});
  if(rules.length&&!t.g2604DiscardNative){const prior=cardDiscardMode(s,t,x),native=prior&&canUseCardDiscardReplacement(s,t,x)||discardManaSource(s,t.p)?discardReplacementOptions(s,{...t,g2604DiscardNative:true},x):{options:[],mandatory:false};return{title:'手札を捨てる時の置換効果を選ぶ',options:[...rules.map(r=>opt(card(r.source).name+'で'+(r.to==='extra'?'超次元ゾーン':'マナ')+'へ置く',{g2604GraveMana:r},30,r.source)),...native.options],mandatory:rules.some(r=>!r.optional)||native.mandatory};}
  const mana=discardManaSource(s,t.p),mode=cardDiscardMode(s,t,x);
  if(mana){
   const printed=mode&&canUseCardDiscardReplacement(s,t,x)?cardDiscardReplacementOptions(s,t,x).options:[];
   return {title:'手札を捨てる時の置換効果を選ぶ',options:[...printed,opt('アモデゴラス：墓地のかわりにマナへ置く',{g1090Mana:true},25,mana.cardId)],
    mandatory:mode==='mandatory'&&printed.length>0};
  }
  return cardDiscardReplacementOptions(s,t,x);
 }
 function cardDiscardReplacementOptions(s,t,x){
  const c=card(x),own=s.players[t.p];
  if(c.carolReturns)return {title:'捨てる時の置換効果を選ぶ',options:[opt('手札にとどめる',true,35,x.cardId)]};
  if(c.g977DiscardUnderNeo)return {
   title:'捨てるかわりに下に置く自分のNEOクリーチャーを選ぶ',
   options:neoDiscardHosts977(s,t.p).map(y=>opt(card(y).name+'の下に置く',{uid:y.uid,incarnation:y.incarnation||0},25,y.cardId))
  };
  if(c.g843DiscardToMana)return {
   title:'捨てるかわりにマナゾーンに置きますか？',options:[opt('墓地のかわりにマナへ置く',true,30,x.cardId)]
  };
  return {title:'捨てるかわりにバトルゾーンに出しますか？',
   options:[opt('墓地のかわりに出す',true,c.g591Discard==='drawTwo'&&own.deck.length<=2?-1000:30,x.cardId)]};
 }
 function discardMode(s,t,x){
  if(t.replacement)return null;
  return api.graveManaOptions2604(s,t.p,x,{zone:'hand',p:t.p}).length||discardManaSource(s,t.p)?'optional':cardDiscardMode(s,t,x);
 }
 function cardDiscardMode(s,t,x){
  const c=card(x),enemyTurn=t.p!==s.active;
  if(c.carolReturns&&api.carolReturns(s,t.p,x)&&!api.handAbilityIgnored(s,x))return 'mandatory';
  if(c.g977DiscardUnderNeo&&!api.handAbilityIgnored(s,x))return 'optional';
  if(c.g843DiscardToMana&&api.canHandMana(s,t.p)&&!api.handAbilityIgnored(s,x)&&enemyDiscardEffect(s,t))return 'optional';
  if(c.g591Discard==='opponentEffect607'||c.g591Discard==='opponentElement1114'){
   return !api.handAbilityIgnored(s,x)&&!t.selfDiscard&&(t.causedBy??t.controller??s.active)===1-t.p&&
    ['spell','creature','seed','gear','field','aura','artifact','land'].includes(card(t.source)?.type)?(c.g591Discard==='opponentEffect607'?'mandatory':'optional'):null;
  }
  if(c.g591Discard&&!api.handAbilityIgnored(s,x)){
   if(c.g591Discard==='opponentTurn'&&enemyTurn)return 'mandatory';
   if(c.g591Discard!=='opponentTurn'&&enemyDiscardEffect(s,t))return 'optional';
  }
  if(c.discardDeploy&&enemyTurn||c.enemyDiscardDeploy&&(t.causedBy??s.active)!==t.p&&['spell','creature'].includes(card(t.source)?.type))return 'optional';
  return null;
 }
 const hachi=createHachiRules({...api,creatures,put,task,choice,opt,skip,targetOptions,manaPermits:(s,p,x)=>[...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x)],discardSelected:(s,t,ids)=>beginDiscardBatch(s,t,ids)});
 const viride=createVirideRules({...api,shieldAbilitiesMuted:shieldPhoto.shieldAbilitiesMuted,creatures,put,task,choice,opt,skip,targetOptions,manaPermits:(s,p,x)=>[...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x)]});
 const bande=createBandeRules({...api,creatures,put,task,choice,opt,skip,targetOptions});
 const golgy=createGolgyRules({...api,creatures,put,task,choice,opt,skip,targetOptions,manaPermits:(s,p,x)=>[...galaxy.manaPermits(s,p,x),...kenji.manaPermits(s,p,x),...gran.manaPermits(s,p,x),...girls.manaPermits(s,p,x),...six.manaPermits297(s,p,x)]});
 const ninjaAllowed=(s,p,c)=>s.players[p].mana.length>=(c.ninjaMin??3)&&(c.ninjaColors??['水']).every(color=>s.players[p].mana.some(y=>api.manaColors(card(y),s,p).includes(color)));
 // Only attacks with Ninja-K gain a durable usage record, so declarations remain
 // independent when returning the attacking creature ends that attack.
 function ninjaUsage2281(s,t){
  const token=t.g2281NinjaToken;
  if(!token)return s.attack?.ninjaUsed?.[t.p]||{};
  const frames=s.g2281NinjaFrames??={};
  if(s.attack?.g2281NinjaToken===token)frames[token]=s.attack.ninjaUsed??={};
  return frames[token]?.[t.p]||{};
 }
 function markNinja2281(s,t,used){
  const token=t.g2281NinjaToken;
  if(!token){if(s.attack)(s.attack.ninjaUsed??={})[t.p]=used;return;}
  ((s.g2281NinjaFrames??={})[token]??={})[t.p]=used;
  if(s.attack?.g2281NinjaToken===token)(s.attack.ninjaUsed??={})[t.p]=used;
 }
 function ninjaKDonors2281(s,p,min){return creatures(s,p).filter(y=>!y.sealed&&!y.faceDown&&
  cost(effective(y,s))>=min&&/メカ|シノビ/.test(effective(y,s).race||''));}
 // An attack/evolution trigger can impose a summon lock between windows.
 // Check the hand visit and current restrictions again at resolution.
 // Re-entering the hand creates a new visit. Legacy saves may lack the serial.
 function ninjaInHand(own,uid,serial){
  return own.hand.find(x=>x.uid===uid&&(serial===undefined||(x.zoneSerial||0)===serial));
 }
 function handNinjaStrike(s,p,x){
  const c=card(x);
  return c.ninjaStrike&&!api.handAbilityIgnored(s,x)&&ninjaAllowed(s,p,c)&&canCast(s,p,c,'hand')&&
   canEnter(s,p,c,{origin:'hand',execution:true})&&api.canExecuteUnpaid(s,p,c);
 }
 function ninjaZoneRows2094(s,p){
  return ['mana','grave','extra'].flatMap(origin=>s.players[p][origin].flatMap(x=>{
   const c=card(x);
   if(x.faceDown||!c.ninjaStrike||!ninjaAllowed(s,p,c)||api.handAbilityIgnored(s,x)||
    !canCast(s,p,c,origin)||!canEnter(s,p,c,{origin,execution:true})||!api.canExecuteUnpaid(s,p,c))return [];
   return costAltPermits568(s,p,x,c,origin).map(permit=>({uid:x.uid,serial:x.zoneSerial||0,origin,permit,cardId:x.cardId}));
  }));
 }

 const entryTask=(s,p,c,uid,entry)=>{
  if(requested394.effect(s,p,c,uid,entry))return true;
  if([requested393D.effect(s,p,c,uid,entry),requested393J.effect(s,p,c,uid,entry),requested393P.effect(s,p,c,uid,entry)].some(Boolean))return true;
  if(photo167.effect(s,p,c,uid,entry)||utility161.effect(s,p,c,uid,entry)||photo160.effect(s,p,c,uid,entry)||photo159.effect(s,p,c,uid,entry)||utilityHandSupport.effect(s,p,c,uid,entry)||utilityDispectorSeeds.effect(s,p,c,uid,entry)||utilityNatureDeployment.effect(s,p,c,uid,entry)||utilityLightControl.effect(s,p,c,uid,entry)||utilityTwinSupport.effect(s,p,c,uid,entry)||utilityRaid.effect(s,p,c,uid,entry)||utilityGraveKnights.effect(s,p,c,uid,entry)||utilityRomano.effect(s,p,c,uid,entry)||utilityWaterChain.effect(s,p,c,uid,entry)||utilityNatureSupport.effect(s,p,c,uid,entry)||utilityManaSearch.effect(s,p,c,uid,entry)||utilityGuard.effect(s,p,c,uid,entry)||utilityDragon.effect(s,p,c,uid,entry)||utilityEvolution.effect(s,p,c,uid,entry)||utilityDarkControl.effect(s,p,c,uid,entry)||utilityGrowth.effect(s,p,c,uid,entry)||utilityTide.effect(s,p,c,uid,entry)||utilityFire.effect(s,p,c,uid,entry)||utilityLight.effect(s,p,c,uid,entry)||utilityLibrary.effect(s,p,c,uid,entry)||utilityBlock.effect(s,p,c,uid,entry)||utilityShield.effect(s,p,c,uid,entry)||utilityKnight.effect(s,p,c,uid,entry)||utilityModal.effect(s,p,c,uid,entry)||utilitySacrifice.effect(s,p,c,uid,entry)||utilityRecovery.effect(s,p,c,uid,entry)||utilityExchange.effect(s,p,c,uid,entry)||utilityBattle.effect(s,p,c,uid,entry)||utilityClassic.effect(s,p,c,uid,entry)||utilityTop.effect(s,p,c,uid,entry)||utilitySpell.effect(s,p,c,uid,entry)||utilityResource.effect(s,p,c,uid,entry)||utilityRevival.effect(s,p,c,uid,entry)||utilityMana.effect(s,p,c,uid,entry)||utilityDefense.effect(s,p,c,uid,entry)||utilityTactics.effect(s,p,c,uid,entry)||utilityControl.effect(s,p,c,uid,entry)||utilityExpansion.effect(s,p,c,uid,entry)||utilityWater.effect(s,p,c,uid,entry)||utilityNature.effect(s,p,c,uid,entry)||utilityDark.effect(s,p,c,uid,entry)||saga.effect(s,p,c,uid,entry)||control.effect(s,p,c,uid,entry)||seed.effect(s,p,c,uid,entry)||cyber.effect(s,p,c,uid,entry)||firebird.effect(s,p,c,uid,entry)||combat.effect(s,p,c,uid,entry)||junior.effect(s,p,c,uid)||history.effect(s,p,c,uid)||revisions.effect(s,p,c,uid)||continuation.effect(s,p,c,uid,entry)||original.effect(s,p,c,uid,entry)||champion.effect(s,p,c,uid,entry)||environment.effect(s,p,c,uid,entry)||recommended.effect(s,p,c,uid,entry)||six.effect(s,p,c,uid,entry)||shieldPhoto.effect(s,p,c,uid,entry)||photo.effect(s,p,c,uid,entry)||phoenix.effect(s,p,c,uid,entry)||bolshack.effect(s,p,c,uid,entry)||bande.effect(s,p,c,uid,entry)||golgy.effect(s,p,c,uid,entry)||viride.effect(s,p,c,uid,entry)||hachi.effect(s,p,c,uid,entry)||abyss.effect(s,p,c,uid,entry)||redzone.effect(s,p,c,uid,entry)||mado.effect(s,p,c,uid,entry)||girls.effect(s,p,c,uid,entry)||maruru.effect(s,p,c,uid,entry)||grave.effect(s,p,c,uid,entry)||travel.effect(s,p,c,uid,entry)||kenji.effect(s,p,c,uid,entry)||lionel.effect(s,p,c,uid,entry)||samurai.effect(s,p,c,uid,entry)||gachi.effect(s,p,c,uid,entry)||giant.effect(s,p,c,uid,entry)||jaou.effect(s,p,c,uid,entry)||zard.effect(s,p,c,uid,entry)||hunter.effect(s,p,c,uid,entry)||armored.effect(s,p,c,uid,entry)||magic.effect(s,p,c,uid,entry)||mecha.effect(s,p,c,uid,entry)||kiyo.effect(s,p,c,uid,entry)||gran.effect(s,p,c,uid,entry)||gate.effect(s,p,c,uid,entry)||galaxy.effect(s,p,c,uid,entry)||gospel.effect(s,p,c,uid,entry)||starter.effect(s,p,c,uid,entry))return true;
  const more={uid};switch(c.effect){
   case 'jadowShield':put(s,task('jadowShield',p,c.id,more));break;
   case 'vamBounce':put(s,task('elementBounce',p,c.id,{...more,discardAfter:true}));break;
   case 'goodEvil':put(s,task('draw',p,c.id,{n:3}),task('discard',p,c.id,{causedBy:p,n:2,optional:true,randomDiscardAfter:true}));break;
   case 'aterModes':put(s,task('modes',p,c.id,{family:'ater',remaining:2,selected:[]}));break;
   case 'jaganRevive':put(s,task('mill',p,c.id,{n:2}),task('revive',p,c.id,{max:5,optional:true}));break;
   case 'reverseLock':for(const x of creatures(s,1-p))for(const kind of ['attack','block'])lock(s,p,{kind,player:1-p,uid:x.uid,incarnation:x.incarnation||0,spellCost:c.cost,spellSource:c.id});break;
   case 'urEvolve':put(s,task('urEvolve',p,c.id,more));break;
   case 'muteLoot':put(s,task('optionalLoot',p,c.id,{n:2}));break;
   case 'tensaiLoot':put(s,task('draw',p,c.id,{n:2}),task('discard',p,c.id,{causedBy:p,n:1,costLock:true}));break;
   case 'graveRecycle':put(s,task('recyclePlayer',p,c.id));break;
   case 'destroyMin':put(s,task('destroyMin',p,c.id));break;
   case 'vtBounce':put(s,task('vtBounce',p,c.id));break;
   case 'miradaCast':put(s,task('execute',p,c.id,{origin:'hand',max:5,light:true,spellOnly:true,fallbackDraw:1}));break;
   case 'spellLock':lock(s,p,{kind:'cast',player:1-p,expires:'end',who:1-p});break;
   case 'miracleDraw':put(s,task('draw',p,c.id,{n:3}),task('execute',p,c.id,{origin:'hand',max:5,spellOnly:true}));break;
   case 'serpentModal':put(s,task('discard',p,c.id,{causedBy:p,n:1}),task('modes',p,c.id,{family:'serpent',remaining:1,total:1,selected:[]}));break;
   case 'icicleModes':put(s,task('modes',p,c.id,{family:'icicle',remaining:2,selected:[]}));break;
   case 'mirageModes':put(s,task('modes',p,c.id,{family:'mirage',remaining:2,selected:[]}));break;
   default:return false;
  }return true;
 };
 function run(s,t){return withDiscardContext2423(s,t,()=>api.withDeckTask1365(s,t,()=>{const p=lastorIntent2423(s,t);if(p!==null&&offerLastor2423(s,t,p))return;return runDeck1365(s,t);}));}
 function runDeck1365(s,t){api.preparePacketTask2767(s,t);if(gladian2638.run(s,t))return;if(t.op==='g1366_DG'||t.op==='g34_DGBreak1366'){const rows=t.selected||[],player=rows.length?1-t.p:t.p;if(rows.length===2){api.beginDGBreak1366(s,t,rows);return;}const choices=s.players[player].shields.map((x,i)=>opt('シールド'+(i+1),{player,uid:x.uid},0));if(choices.length)choice(s,t,'DG：ブレイクする'+(player===t.p?'自分':'相手')+'のシールドを選ぶ',choices);else put(s,{...t,selected:[...rows,{player,uid:null}]});return;}if(requested394.run(s,t))return;if(requested393SG.run(s,t))return;if(requested393C.run(s,t)||requested393D.run(s,t)||requested393J.run(s,t)||requested393P.run(s,t))return;if(six.run(s,t))return;if(t.op.startsWith('g33_')){shieldPhoto.run(s,t);return;}if(t.op.startsWith('g32_')){photo.run(s,t);return;}if(blockedLibraryTask(s,t,{...api,put,task}))return;if(photo167.run(s,t)||utility161.run(s,t)||photo160.run(s,t)||photo159.run(s,t)||utilityHandSupport.run(s,t)||utilityDispectorSeeds.run(s,t)||utilityNatureDeployment.run(s,t)||utilityLightControl.run(s,t)||utilityTwinSupport.run(s,t)||utilityRaid.run(s,t)||utilityGraveKnights.run(s,t)||utilityRomano.run(s,t)||utilityWaterChain.run(s,t)||utilityNatureSupport.run(s,t)||utilityManaSearch.run(s,t)||utilityGuard.run(s,t)||utilityDragon.run(s,t)||utilityEvolution.run(s,t)||utilityDarkControl.run(s,t)||utilityGrowth.run(s,t)||utilityTide.run(s,t)||utilityFire.run(s,t)||utilityLight.run(s,t)||utilityLibrary.run(s,t)||utilityBlock.run(s,t)||utilityShield.run(s,t)||utilityKnight.run(s,t)||utilityModal.run(s,t)||utilitySacrifice.run(s,t)||utilityRecovery.run(s,t)||utilityExchange.run(s,t)||utilityBattle.run(s,t)||utilityClassic.run(s,t)||utilityTop.run(s,t)||utilitySpell.run(s,t)||utilityResource.run(s,t)||utilityRevival.run(s,t)||utilityMana.run(s,t)||utilityDefense.run(s,t)||utilityTactics.run(s,t)||utilityControl.run(s,t)||utilityExpansion.run(s,t)||utilityWater.run(s,t)||utilityNature.run(s,t)||utilityDark.run(s,t)||saga.run(s,t)||control.run(s,t)||seed.run(s,t)||cyber.run(s,t)||firebird.run(s,t)||combat.run(s,t)||junior.run(s,t)||history.run(s,t)||revisions.run(s,t)||continuation.run(s,t)||original.run(s,t)||champion.run(s,t)||environment.run(s,t)||recommended.run(s,t))return;const own=s.players[t.p],opp=s.players[1-t.p],c=card(t.source);
  switch(t.op){
   case 'lastorPrevented2423':finishLastorDiscard2423(s,t.original);break;
   case 'castleLeave':put(s,task('discard',t.p,t.source,{causedBy:t.p,n:1}),task('draw',t.p,t.source,{n:2}));break;
   case 'tapAll':for(const x of creatures(s,1-t.p))api.tap(s,1-t.p,x);break;
   case 'gsTarget':combat.guardStrike(s,t.p);if(api.spellIgnored(s,c)||!gsAllowed(s,t.p))break;if(!t.g545Declared)six.gsRevealed545(s,t.p,t.source,t.uid);choice(s,t,'G・ストライク：攻撃できなくする相手を選ぶ',[...targetOptions(s,t.p,creatures(s,1-t.p)).map(o=>{const x=nowCreature(s,1-t.p,o.value),n=s.players[1-t.p].battle.indexOf(x)+1;return {...o,label:'場'+n+' '+o.label+'（'+(x.tapped?'タップ中':'アンタップ')+'）'};}),skip()]);break;
   case 'bottomOrder':if(t.uids.length===1){const x=remove(own.deck,t.uids[0]);if(x)own.deck.push(x);}else if(t.uids.length>1)choice(s,t,'山札の下に置くシールドの順序を選ぶ',t.uids.map((uid,i)=>opt('元のシールド '+(i+1),uid)));break;
   case 'draw':draw(s,t.p,t.n,{unreplaceable:t.unreplaceable});break;
   case 'finishJudgeCharger':api.finishCharger(s);break;
   case 'mill':mill(s,t.p,t.n);break;
   case 'muteAttackLock':lock(s,t.p,{kind:'attack',player:1-t.p,expires:'end',who:s.active});break;
   case 'optionalDrawOne':choice(s,t,'カードを1枚引きますか？',[opt('1枚引く',true,own.deck.length>1?10:-10),skip()]);break;
   case 'optionalLoot':choice(s,t,`カードを${t.n}枚引いて、1枚捨てますか？`,[opt('引いてから1枚捨てる',true,own.deck.length>t.n?20:-10),skip()]);break;
   case 'discardSelect':{const available=own.hand.filter(x=>!t.selected.includes(x.uid));if(t.selected.length>=t.n||!available.length){beginDiscardBatch(s,t,t.selected);break;}choice(s,t,'捨てる手札を選ぶ（'+t.selected.length+'枚選択済み）',[...available.map(x=>opt(card(x).name,x.uid,((t.selfDiscard?-1:1)*Math.min(1000,cost(card(x))))||0,x.cardId)),...(t.optional?[opt('ここまでで確定',null,0)]:[])]);break;}
   case 'discardBatch':{
    const b=s.extDiscardBatches[t.batchId];
    if(!b)break;
    if(gladian2638.offer(s,t,b))break;
    if(!b.uids.length){
     delete s.extDiscardBatches[t.batchId];
     notifyDiscard848(s,b.p,b.g848Watchers,b.actual);
     queueFirstDiscardUses1268(s,b.p,b.firstDiscardUse);queueFirstSmallSpell2066(s,b.p,b.firstSmallSpell2066);
     if(b.actual&&t.afterDiscard248)put(s,t.afterDiscard248);
     if(t.afterDiscard321)put(s,{...t.afterDiscard321,discarded:!!b.actual,
      ...(t.afterDiscard321.g1223PowerPerDiscard?{actualDiscards:b.actual}:{})});
     if(t.afterDiscardCount&&(b.actual||t.afterDiscardCount.g1528AllowZero))put(s,{...t.afterDiscardCount,n:t.afterDiscardCount.g2820Cells?2*(b.cells2820||0):t.afterDiscardCount.g2535NameIncludes?(b.namedMatches2535||0):b.actual,...(t.afterDiscardCount.g2662DiscardCosts?{costs:b.costs2662||[]}:{} )});
     if(b.randomDiscardAfter&&b.actual)put(s,task('discard',1-b.p,b.source,{causedBy:b.p,n:b.actual,random:true}));
     // Finish the simultaneous discard before a replacement's following sentence (QA49034).
     if(b.afterReplacements2588?.length)put(s,...b.afterReplacements2588);
     break;
    }
    const [uid,...rest]=b.uids;
    b.uids=rest;
    if(own.hand.some(x=>x.uid===uid))put(s,{...t,op:'discardChosen',uid,n:1});
    else put(s,t);
    break;
   }
   case 'discard':{
    if(handProtected(s,t)){if(t.afterDiscard321)put(s,{...t.afterDiscard321,discarded:false});break;}
    if((t.n>1||t.n===1&&t.afterDiscardCount)&&!t.all){if(t.random){const available=[...own.hand],chosen=[];while(chosen.length<t.n&&available.length)chosen.push(available.splice(Math.floor(random(s)*available.length),1)[0].uid);beginDiscardBatch(s,t,chosen);}else put(s,{...t,op:'discardSelect',selected:[]});break;}
    if(t.all&&(t.afterDiscardCount||gladian2638.sources(s,t.p).length||own.hand.some(x=>discardMode(s,t,x)))){beginDiscardBatch(s,t,own.hand.map(x=>x.uid));break;}
    if(!t.n||!own.hand.length){if(t.randomDiscardAfter&&t.discarded)put(s,task('discard',1-t.p,t.source,{causedBy:t.p,n:t.discarded,random:true}));break;}
    if(t.all){
     const all=[...own.hand],watchers=discardWatchers848(s,t.p),group={g1284Watchers:graveDiscardWatch1284(s,t.p)};
     for(const x of all){
      remove(own.hand,x.uid);clear(x);api.withGraveManaChecked2604([x],()=>{if(t.replacement)api.addAlternativeDiscardGrave1791(s,t.p,x);else api.addZone(s,own,'grave',x);});
      afterDiscard(s,{...t,n:1,g848Grouped:true},x,true,group);
     }
     notifyDiscard848(s,t.p,watchers,all.length);
     queueFirstDiscardUses1268(s,t.p,group.firstDiscardUse);queueFirstSmallSpell2066(s,t.p,group.firstSmallSpell2066);
     log(s,t.p,'discard',`手札${all.length}枚をすべて捨てる`,{cardId:t.source});break;
    }
    const candidates=t.random?[own.hand[Math.floor(random(s)*own.hand.length)]]:own.hand;
    if(t.random){const x=candidates[0];put(s,{...t,op:'discardChosen',uid:x.uid});}
    else choice(s,t,`${t.n}枚${t.optional?'まで':''}手札を捨てる${t.discarded?'（'+t.discarded+'枚選択済み）':''}`, [...candidates.map(x=>opt(card(x).name,x.uid,(t.selfDiscard?-1:1)*Math.min(20,cost(card(x))),x.cardId)),...(t.optional?[opt('ここまでで確定',null,own.hand.length>4?-1:0)]:[])]);
    break;
   }
   case 'discardChosen':{
    const x=own.hand.find(x=>x.uid===t.uid);if(!x)break;
    if(handProtected(s,t)){if(t.batchId)put(s,{...t,op:'discardBatch'});break;}
    if(!t.batchId&&!t.replacement&&gladian2638.sources(s,t.p).length){beginDiscardBatch(s,t,[x.uid]);break;}
    const mode=discardMode(s,t,x);
    if(mode&&canReplaceDiscard(s,t,x)){
     if(mode==='mandatory')replaceDiscard(s,t,x);
     else {
      const {title,options,mandatory}=discardReplacementOptions(s,t,x);
      choice(s,t,title,[...options,...(mandatory?[]:[opt('そのまま捨てる',false,0)])]);
     }
     break;
    }
    discardCard(s,t,x);break;
   }
   case 'elementBounce':choice(s,t,'手札に戻す相手のエレメントを選ぶ',targetOptions(s,t.p,opp.battle));if(!targetOptions(s,t.p,opp.battle).length&&t.discardAfter)put(s,task('discard',1-t.p,t.source,{causedBy:t.p,n:1,random:true}));break;
   case 'jadowShield':choice(s,t,'手札に加える自分のシールドを選ぶ（S・トリガー不可）',own.shields.map((x,i)=>opt('シールド'+(i+1),x.uid,0)));if(!own.shields.length)put(s,task('destroyUntapped',t.p,t.source));break;
   case 'destroyUntapped':choice(s,t,'破壊するアンタップ中の相手を選ぶ',targetOptions(s,t.p,creatures(s,1-t.p).filter(x=>!x.tapped)));break;
   case 'modes':{
    if(!t.remaining){const sorted=[...t.selected].sort((a,b)=>a-b);put(s,...sorted.map(mode=>task('mode',t.p,t.source,{family:t.family,mode})));break;}
    const labels={ater:['相手1体のパワーを-4000','山札の上4枚を墓地へ','墓地のコスト4以下を出す'],serpent:['カードを2枚引く','パワー9000以下の相手を破壊'],icicle:['相手1体の攻撃とブロックを止める','手札を1枚捨て、2枚引く','手札のコスト2以下のエレメントを出す'],mirage:['カードを2枚引いて1枚捨てる','墓地のS・トリガーを実行する','クリーチャー1体をシールド化']}[t.family]||[];
    choice(s,t,`効果を${3-t.remaining}/2つ目に選ぶ（同じ効果も選べます）`,labels.map((label,value)=>opt(label,value,value===2&&own.grave.some(x=>card(x).type==='creature'&&cost(card(x))<=4)?25:value===0&&creatures(s,1-t.p).length?20:5)));break;
   }
   case 'mode':if(t.family==='serpent'){if(t.mode===0)draw(s,t.p,2);else put(s,task('destroyPower',t.p,t.source,{max:9000}));}if(t.family==='icicle'){if(t.mode===0)put(s,task('attackBlock',t.p,t.source));if(t.mode===1)put(s,task('discard',t.p,t.source,{causedBy:t.p,n:1}),task('draw',t.p,t.source,{n:2}));if(t.mode===2)put(s,task('execute',t.p,t.source,{origin:'hand',max:2,elementOnly:true,deploy:true,optional:false}));}if(t.family==='mirage'){if(t.mode===0)put(s,task('draw',t.p,t.source,{n:2}),task('discard',t.p,t.source,{causedBy:t.p,n:1}));if(t.mode===1)put(s,task('execute',t.p,t.source,{origin:'grave',max:'∞',trigger:true,bottomAfter:true,optional:false}));if(t.mode===2)put(s,task('shieldCreature',t.p,t.source));}if(t.family==='ater'){if(t.mode===0)put(s,task('powerMinus',t.p,t.source));if(t.mode===1)mill(s,t.p,4);if(t.mode===2)put(s,task('revive',t.p,t.source,{max:4}));}break;
   case 'powerMinus':choice(s,t,'パワーを-4000する相手を選ぶ',targetOptions(s,t.p,creatures(s,1-t.p)));break;
   case 'revive':{
    const list=own.grave.filter(x=>card(x).type==='creature'&&cost(card(x))<=t.max&&(!t.multi||colors(card(x)).length>1)&&canEnter(s,t.p,card(x),{origin:'grave',execution:false}));
    choice(s,t,'墓地から出すクリーチャーを選ぶ',[...list.map(x=>opt(card(x).name,x.uid,10+cost(card(x))*3,x.cardId)),...(t.optional?[skip()]:[])]);break;
   }
   case 'putCreature':{
    const x=own[t.origin].find(x=>x.uid===t.uid);if(!x||!canEnter(s,t.p,card(x),{origin:t.origin,execution:t.execution??false}))break;
    const c=card(x);if(c.evolution||c.neoEvolution&&!t.noEvolve){const bases=evolutionBases(s,t.p,c).filter(b=>b.uid!==x.uid);choice(s,t,'出す方法・進化元を選ぶ',[...(c.neoEvolution?[opt('進化させずに出す',false,1)]:[]),...bases.map(b=>opt(card(b).name+'の上に置く',b.uid,b.tapped?-1:2,b.cardId))]);}
    else{if(c.gCastle&&!api.canAddShield(s,t.p))break;remove(own[t.origin],x.uid);if(c.gCastle){x.faceUp=true;if(api.replaceShieldCards1781(s,t.p,[x]).length){own.shields.push(x);six.shieldAdded918(s,t.p,1,[x]);photo159.shieldAdded(s,t.p,x);shieldPhoto.shieldAdded(s,t.p,x,{fortified1746:true});mecha.shieldAdded(s,t.p,x);viride.shieldAdded(s,t.p,x);}(s.noManaUse??=[false,false])[t.p]=true;}else enter(s,t.p,x,null,{origin:t.origin,execution:false});if(t.deckCheck)api.deckCheck(s,t.p);}break;
   }
   case 'urEvolve':{
    const base=own.battle.find(x=>x.uid===t.uid);if(!base)break;
    const list=own.hand.filter(x=>card(x).neoEvolution&&cost(card(x))<=6&&evolutionBases(s,t.p,card(x)).some(y=>y.uid===base.uid)&&canEnter(s,t.p,card(x),{origin:'hand',execution:false}));choice(s,t,'このタマシードの上に置くNEOクリーチャーを選ぶ',[...list.map(x=>opt(card(x).name,x.uid,20+cost(card(x)),x.cardId)),skip()]);break;
   }
   case 'endJagan':{
    const source=nowCreature(s,t.p,t.uid);if(!source||!source.tapped)break;choice(s,t,'手札に戻す自分の他のクリーチャーを選ぶ',[...creatures(s,t.p).filter(x=>x.uid!==t.uid).map(x=>opt(card(x).name,x.uid,own.hand.some(y=>y.cardId===x.cardId)?20:-2,x.cardId)),skip()]);break;
   }
   case 'sameName':{
    const list=own.hand.filter(x=>x.cardId===t.nameId&&canEnter(s,t.p,card(x),{origin:'hand',execution:false}));choice(s,t,'同名のクリーチャーを手札から出す',[...list.map(x=>opt(card(x).name,x.uid,25,x.cardId)),skip()]);break;
   }
   case 'execute':{
    const list=own[t.origin||'hand'].flatMap(x=>faces(card(x)).map((c,face)=>({x,c,face}))).filter(({c})=>(!t.creatureOnly||c.type==='creature')&&(!t.elementOnly||c.type!=='spell')&&(!t.noncreature||c.type!=='creature')&&(!t.spellOnly||c.type==='spell')&&cost(c)<=(t.max==='∞'?Infinity:t.max)&&(!t.light||colors(c).includes('光'))&&(!t.trigger||c.trigger)&&(t.deploy||api.canExecuteUnpaid(s,t.p,c))&&canCast(s,t.p,c,t.origin||'hand')&&(c.type==='spell'||canEnter(s,t.p,c,{origin:t.origin||'hand',execution:!t.deploy})&&(!c.evolution||evolutionBases(s,t.p,c).length)));
    choice(s,t,'コストを支払わずに使うカードを選ぶ',[...list.map(({x,c,face})=>opt(c.name,{uid:x.uid,face},15+cost(c),x.cardId)),...(t.optional!==false?[skip()]:[])]);break;
   }
   case 'g1344MelkisBreak':{
    const uids=t.uids.filter(uid=>api.findShield(opp,uid));
    if(!uids.length)break;
    if(!api.shieldBreakSource1344(s,t.defender,t.context)){
     s.breakContext=t.context;
     api.breakShields(s,t.defender,uids);
     break;
    }
    const rows=api.shieldCards(api.findShield(opp,uids[0])).filter(x=>!x.g37ShieldHeld);
    for(const x of rows)log(s,t.p,'reveal',c.name+'がシールドを公開：'+card(x).name,{cardId:x.cardId});
    const spells=rows.flatMap(x=>faces(card(x)).flatMap((spell,face)=>
     spell.type==='spell'&&api.shieldFaceHasTrigger1162(s,t.defender,x,spell)?[{uid:x.uid,face}]:[]));
    put(s,{...t,op:'g1344MelkisSpells',uids:uids.slice(1),spells,shown:rows.map(x=>x.uid)});
    break;
   }
   case 'g1344MelkisSpells':{
    const shields=opp.shields.flatMap(api.shieldCards);
    const choices=t.spells.flatMap(({uid,face})=>{
     const x=shields.find(y=>y.uid===uid&&!y.g37ShieldHeld),spell=x&&faces(card(x))[face];
     return spell&&api.canExecuteUnpaid(s,t.p,spell)&&canCast(s,t.p,spell,'shields',t.defender)?[opt(spell.name,{uid,face},10,x.cardId)]:[];
    });
    if(choices.length){
     choice(s,t,'ブルー・メルキス：唱えるシールドの呪文を選ぶ',choices);
     break;
    }
    const other=t.shown.filter(uid=>shields.some(x=>x.uid===uid&&!x.g37ShieldHeld));
    const next={...t,op:'g1344MelkisBreak'};
    if(other.length)api.interruptBreak(s,t.defender,other,next,{g842Hand:true,cardOnly:true,source:t.source,controller:t.p});
    else put(s,next);
    break;
   }
   case 'stealSpell':{
    const x=api.canMoveZone(s,t.owner,'grave')&&s.players[t.owner].grave.find(x=>x.uid===t.uid);
    if(x&&faces(card(x)).some(c=>c.type==='spell'&&api.canExecuteUnpaid(s,t.p,c)&&canCast(s,t.p,c,'grave',t.owner)))
     choice(s,t,'相手の墓地から呪文を唱えますか？',[opt('唱える',true,20,x.cardId),skip()]);
    break;
   }
   case 'discardedSpell1207':{
    const x=discardedSpell1207(s,t);
    if(x)choice(s,t,'捨てられた呪文を墓地から唱えますか？',[opt('唱える',true,20,x.cardId),skip()]);
    break;
   }
   case 'kakuReturn':{const x=nowCreature(s,t.p,t.uid);if(x)choice(s,t,'出したクリーチャーを山札のどちらに置く？',[opt('山札の上', 'deckTop',0),opt('山札の下','deck',1)]);break;}
   case 'tensaiCost':choice(s,t,'捨てたカードのどちらのコストを使う？',faces(card(t.discardId)).map(c=>opt(c.name+'：'+c.cost,c.cost,0)));break;
   case 'bounceAny':choice(s,t,'手札に戻すクリーチャーを選ぶ',[...targetOptions(s,t.p,[...creatures(s,t.p),...creatures(s,1-t.p)]),skip()]);break;
   case 'redUntap':{const x=nowCreature(s,t.p,t.uid);if(x)api.untap(s,t.p,x);break;}
   case 'destroyMin':{const list=creatures(s,1-t.p);if(list.length){const min=Math.min(...list.map(x=>power(x,x.uid===s.attack?.attacker,s)));move(s,list.filter(x=>power(x,x.uid===s.attack?.attacker,s)===min).map(x=>({player:1-t.p,uid:x.uid,to:'grave'})));}break;}
   case 'vtBounce':{const list=creatures(s,1-t.p).filter(x=>power(x,x.uid===s.attack?.attacker,s)<=5000);lock(s,t.p,{kind:'entryPower',player:1-t.p,max:5000,startsPlayer:1-t.p,active:false,expires:'end',who:1-t.p});if(list.length)move(s,list.map(x=>({player:1-t.p,uid:x.uid,to:'hand'})));break;}
   case 'recyclePlayer':choice(s,t,'カードを戻す墓地を選ぶ',[opt('自分の墓地',t.p,own.grave.length),opt('相手の墓地',1-t.p,opp.grave.length)]);break;
   case 'recycleSelect':choice(s,t,'戻すカードを選ぶ（'+t.chosen.length+'枚選択）',[...(api.canMoveZone(s,t.owner,'grave')?s.players[t.owner].grave:[]).filter(x=>!t.chosen.includes(x.uid)).map(x=>opt(card(x).name,x.uid,1,x.cardId)),opt('ここまでで確定',null,t.chosen.length>0?2:0)]);break;
   case 'recycleOrder':if(t.chosen.length)choice(s,t,'山札の下に置く順序を選ぶ',t.chosen.map(uid=>{const x=own.grave.find(x=>x.uid===uid);return opt(card(x).name,uid,0,x.cardId);}));else put(s,task('destroyCost',t.controller,t.source,{max:t.count}));break;
   case 'destroyCost':choice(s,t,'破壊するコスト'+t.max+'以下の相手を選ぶ',[...targetOptions(s,t.p,creatures(s,1-t.p).filter(x=>cost(card(x))<=t.max)),...(t.optional!==false?[skip()]:[])]);break;
   case 'destroyPower':choice(s,t,'破壊するパワー'+t.max+'以下の相手を選ぶ',targetOptions(s,t.p,creatures(s,1-t.p).filter(x=>power(x,x.uid===s.attack?.attacker,s)<=(t.max==='∞'?Infinity:t.max))));break;
  case 'attackBlock':choice(s,t,'攻撃もブロックもできなくする相手を選ぶ',targetOptions(s,t.p,creatures(s,1-t.p)));break;
   case 'shieldCreature':choice(s,t,'シールド化するクリーチャーを選ぶ',targetOptions(s,t.p,[...creatures(s,t.p),...creatures(s,1-t.p)]));break;
   case 'ninjaZoneDeclare2094':{
    const x=own[t.origin]?.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
    if(x&&ninjaZoneRows2094(s,t.p).some(r=>r.uid===t.uid&&r.permit===t.permit))
     choice(s,t,card(x).name+'のニンジャ・ストライクを宣言する？',[opt('宣言する',true,10,x.cardId),skip()]);
    break;
   }
   case 'ninjaZoneResolve2094':{
    const x=own[t.origin]?.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
    if(x&&(s.attack||t.g2281NinjaToken)&&!ninjaUsage2281(s,t).strike&&ninjaZoneRows2094(s,t.p).some(r=>r.uid===t.uid&&r.permit===t.permit))
     choice(s,t,'ニンジャ・ストライクで召喚する？',[opt('召喚する',true,30,x.cardId),skip()]);
    break;
   }
   case 'ninjaDeclare':if(t.remaining.length){const uid=t.remaining[0],x=ninjaInHand(own,uid,t.handVisits?.[uid]);if(x)choice(s,t,card(x).name+'の使用を宣言する？',[opt('宣言する',true,10,x.cardId),skip()]);else put(s,{...t,remaining:t.remaining.slice(1)});}else for(const uid of t.declared){
    const x=ninjaInHand(own,uid,t.handVisits?.[uid]);
    if(!x)continue;
    const effect=t.g1232HandDefend?.includes(uid)?'g1232HandDefend':'ninjaResolve';
    enqueue(s,t.p,{uid,source:x.cardId,effect:'extended',task:task(effect,t.p,x.cardId,{uid,
     serial:x.zoneSerial||0,...(t.g2281NinjaToken?{g2281NinjaToken:t.g2281NinjaToken}:{})})});
   }break;
   case 'g1232HandDefend':{
    const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
    const c=x&&card(x);
    if(c&&canEnter(s,t.p,c,{origin:'hand',execution:false})&&
     own.battle.some(y=>!y.sealed&&!y.faceDown&&six.matches(s,t.p,y,c.g1232HandDefend)))
     choice(s,t,c.name+'を手札から出す？',[opt('出す',true,25,c.id),skip()]);
    break;
   }
   case 'ninjaResolve':{
    const x=ninjaInHand(own,t.uid,t.serial),used=ninjaUsage2281(s,t);if(!x||!s.attack&&!t.g2281NinjaToken)break;const c=card(x);
    if(c.g2281NinjaK&&(x.zoneSerial||0)===t.serial&&!used.any&&!api.handAbilityIgnored(s,x)&&canCast(s,t.p,c,'hand')&&api.canExecuteUnpaid(s,t.p,c))choice(s,t,'ニンジャ・K：手札に戻すコスト'+c.g2281NinjaK+'以上のメカかシノビを選ぶ',[...targetOptions(s,t.p,ninjaKDonors2281(s,t.p,c.g2281NinjaK)),skip()]);
    if(!used.strike&&handNinjaStrike(s,t.p,x)){choice(s,t,'ニンジャ・ストライクで召喚する？',[opt('召喚する','strike',30,x.cardId),skip()]);}
    if(c.ninjaChange&&!used.any&&canEnter(s,t.p,c,{origin:'hand',execution:false}))choice(s,t,'ニンジャ・チェンジで入れ替える相手を選ぶ',[...targetOptions(s,t.p,creatures(s,t.p).filter(y=>cost(card(y))>=(typeof c.ninjaChange==='number'?c.ninjaChange:5)&&/メカ|シノビ/.test(card(y).race))),skip()]);break;
   }
   case 'ninjaKCast2281':{
    const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial),c=x&&card(x);
    if(c?.g2281NinjaK&&!api.handAbilityIgnored(s,x)&&canCast(s,t.p,c,'hand')&&api.canExecuteUnpaid(s,t.p,c))
     cast(s,t.p,x.uid,true,null,0,null,'hand','ニンジャ・K');
    break;
   }
   case 'grSummon':api.grSummon(s,t.p);break;
   case 'forbiddenSealAll':api.resolveForbiddenSeal(s,t.p);break;
   case 'finalForbiddenUnseal':{
    const rows=own.seals.filter(x=>api.mayMoveSeal(s,t.p,x,'grave',true));
    choice(s,t,'外す封印を選ぶ',rows.map(x=>{
     const host=own.battle.find(c=>c.uid===x.sealOf),corner=x.forbiddenCorner;
     const name=corner===undefined?card(host.cardId).name:card(host).startCard.parts[corner].name;
     return opt(name+'の封印を外す',x.uid,30);
    }));
    break;
   }
   case 'finalForbiddenCorner':{
    const owner=t.effect==='destroy'?1-t.p:t.p;
    const rows=creatures(s,owner).filter(x=>t.effect!=='destroy'||power(x,x.uid===s.attack?.attacker,s)<=1111);
    choice(s,t,t.effect==='destroy'?'パワー1111以下の相手クリーチャーを破壊する':'能力を与える自分のクリーチャーを選ぶ',targetOptions(s,t.p,rows));
    break;
   }
   case 'finalForbiddenFlip':api.flipFinalForbidden(s,t.p,t.uid);break;
   case 'zeroryuRitual':{
    const active=api.activeRitual(s,t.p,t.kind,true);
    // 603.4: conditions are checked at resolution, never at the triggering event.
    const ready=t.kind==='hand'?s.players.some(x=>!x.hand.length):t.kind==='grave'?own.grave.length>=8:t.kind==='destroy'?s.ritualDestruction?.turn===s.turn&&s.ritualDestruction.count>=3:true;
    if(active&&ready&&(t.uid===undefined||active.piece.uid===t.uid&&(active.piece.incarnation||0)===(t.incarnation||0)))choice(s,t,card(active.piece).name+'をリンクしますか？',[opt('リンクする',true,40),skip()]);
    break;
   }
   case 'zeroryuBirth2666':api.resolveZeroryu2666(s,t.p,t);break;
   case 'zeroryuPower':
    for(const x of creatures(s,1-t.p))(x.powerModifiers??=[]).unshift({fixedPower:0,expires:'end',who:s.active});
    break;
   case 'zeroryuGrave':choice(s,t,'相手クリーチャーのパワーを−3000する',targetOptions(s,t.p,creatures(s,1-t.p)));break;
   case 'zeroryuRecover':{
    if(api.canMoveZone(s,t.p,'grave')){
     const options=own.grave.filter(x=>colors(card(x)).includes('闇')).map(x=>opt(card(x).name,x.uid,20,x.cardId));
     choice(s,t,'闇のカードを手札に戻す',options);
    }
    break;
   }
   case 'jayTornado':{
    const rows=creatures(s,t.p).filter(x=>x.uid!==t.uid&&String(effective(x,s).race).includes('ジョーカーズ')&&canLeave(s,t.p,x));
    if(rows.length)choice(s,t,'Jトルネードでジョーカーズを手札に戻しますか？',[
     ...rows.map(x=>opt(card(x).name,x.uid,cost(effective(x,s)),x.cardId)),skip()]);
    break;
   }
   case 'waveGraveCast':{
    const rows=own.grave.flatMap(x=>faces(card(x)).flatMap((c,face)=>
     c.type==='spell'&&cost(c)<=4&&api.canCast(s,t.p,c,'grave')?[opt(c.name,{uid:x.uid,face},20,c.id)]:[]));
    if(rows.length)choice(s,t,'墓地からコスト4以下の呪文を唱えますか？',[...rows,skip()]);
    break;
   }
   case 'revDeclare':if(t.remaining.length){const uid=t.remaining[0],x=revTaskCard2668(s,t,uid);if(x&&revOrigin486(own,x,t.g486Origins?.[uid],t.g2668DeckRefs?.[uid]))choice(s,t,card(x).name+'の革命チェンジを宣言する？',[opt('宣言する',true,15,x.cardId),skip()]);else put(s,{...t,remaining:t.remaining.slice(1)});}else for(const uid of t.declared){const x=revTaskCard2668(s,t,uid);if(x&&revOrigin486(own,x,t.g486Origins?.[uid],t.g2668DeckRefs?.[uid]))enqueue(s,t.p,{uid,source:x.cardId,effect:'extended',task:task('revResolve',t.p,x.cardId,{uid,attacker:t.attacker,...(t.g2668DeckRefs?.[uid]?{g2668DeckRef:t.g2668DeckRefs[uid]}:{}),...(t.g486Refs?{g486Refs:t.g486Refs}:{}),...(t.g486Origins?.[uid]!==undefined?{g486Serial:t.g486Origins[uid]}:{})})});}break;
   case 'revResolve':{const x=revTaskCard2668(s,t),a=t.g486Refs?own.battle.find(y=>y.uid===s.attack?.attacker&&api.allLayers(y).some(z=>t.g486Refs.some(r=>z.uid===r.uid&&(z.incarnation||0)===r.incarnation&&(z.zoneSerial||0)===r.serial))):nowCreature(s,t.p,t.attacker);if(x&&revOrigin486(own,x,t.g486Serial,t.g2668DeckRef)&&a&&s.attack?.attacker===a.uid&&revMatches(s,a,card(x))&&canEnter(s,t.p,card(x),{origin:t.g2668DeckRef?'deck':own.hand.includes(x)?'hand':'shields',execution:false}))choice(s,t,'革命チェンジを実行する？',[opt('入れ替える',a.uid,25,x.cardId),skip()]);break;}
   case 'psychicChange1349':{
    const x=psychicChangeCard1349(s,t),attacker=own.battle.find(y=>y.uid===s.attack?.attacker&&!y.sealed);
    if(x&&attacker&&revMatches(s,attacker,card({...x,g1085Awakened:true})))
     choice(s,t,'P革命チェンジで入れ替える？',[opt('入れ替える',attacker.uid,25,x.cardId),skip()]);
    break;
   }
   case 'swapResume2603':startSwap(s,t,t.g2603SwapUid,t.g2603Revolution);break;
   case 'swapFinish':{
    const origin=t.origin||'hand',zone=origin==='shields'?own.shields.flatMap(api.shieldCards):own[origin];
    const old=zone.find(x=>x.uid===t.old),x=origin==='extra'?psychicChangeCard1349(s,t):
     origin==='hand'?own.hand.find(x=>x.uid===t.uid):origin==='deck'?own.deck.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.g2668DeckRef?.serial):revCard(s,t.p,t.uid);
    const c=x&&card(origin==='extra'?{...x,g1085Awakened:true}:x);
    if(old&&x&&(origin==='extra'||revOrigin486(own,x,t.g486Serial,t.g2668DeckRef))&&!own.battle.some(y=>y.uid===t.old)&&
     canEnter(s,t.p,c,{origin,execution:false})){
     if(origin==='shields'){api.removeShieldCard(s,t.p,x.uid,{originalGroupLeft:!!t.g1930SingleShield});clear(x,'battle');}
     else remove(own[origin],x.uid);
     if(origin==='extra')x.g1085Awakened=true;
     enter(s,t.p,x,null,{origin,execution:false,revolution:t.revolution,tapped:origin==='extra'&&t.tapped,g2603Declined:t.g2603SwapDeclined});
     if(origin!=='extra')x.tapped=t.tapped;
     if(t.attack){s.attack={...t.attack};magic.swapped(s,t.old,x);for(const key of ['attacker','target','blockUid'])if(s.attack[key]===t.old)s.attack[key]=x.uid;}
    }
    break;
   }
   case 'finalDark':if(!s.finalUsed?.[t.p]){(s.finalUsed??=[false,false])[t.p]=true;(s.finalHistory??=[false,false])[t.p]=true;put(s,task('mill',t.p,t.source,{n:2}),task('revive',t.p,t.source,{max:7,multi:true,optional:false}));}break;
   case 'finalLight':if(!s.finalUsed?.[t.p]){(s.finalUsed??=[false,false])[t.p]=true;(s.finalHistory??=[false,false])[t.p]=true;lock(s,t.p,{kind:'summon',player:1-t.p,max:7,expires:'end',who:1-t.p});}break;
   case 'darkFight':{const x=nowCreature(s,t.p,t.uid);if(x&&(t.incarnation===undefined||t.incarnation===(x.incarnation||0)))choice(s,t,'ドギラゴン悪でバトルする相手を選ぶ',[...targetOptions(s,t.p,creatures(s,1-t.p)),skip()]);break;}
   case 'ninjaBottom':{const x=own.battle.find(x=>layers(x).some(y=>y.uid===t.uid&&(y.incarnation||0)===t.incarnation));if(x&&card(x).race?.includes('シノビ'))move(s,[{player:t.p,uid:x.uid,to:'deck'}]);break;}
   case 'mirageCast':{const x=own.hand.find(x=>x.uid===t.uid);if(x&&(s.creaturesEntered||0)>=3&&canCast(s,t.p,card(x)))cast(s,t.p,x.uid,true,null,0,null,'hand','ターン終了時の能力');break;}
   case 'invasionZero1315':{
    const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
    if(x&&card(x).g1563InvasionDeploy)put(s,task('g34_Put',t.p,t.source,{origin:'hand',target:x.uid,execution:false}));
    else if(x&&canCast(s,t.p,card(x),'hand'))cast(s,t.p,x.uid,true,null,0,null,'hand','侵略ZERO');
    break;
   }
   case 'finishSpell':{const i=(s.extSpells||[]).findIndex(x=>x.inst.uid===t.uid);if(i>=0){const f=s.extSpells[i];
    if(six.finishWonder2770(s,f))break;
    // QA35529 explicitly ends the borrowed spell in its owner's grave, overriding its own finish replacement.
    if(f.g2510ForceOwnerGrave){
     s.extSpells.splice(i,1);combat.finishSpell(s,f);
     if(f.shieldCast)api.finishShieldSpell(s,f,'grave');
     else if(!f.g1647EarlyMoved&&!f.virtual){delete f.inst.finishTo;delete f.inst.crystalFinish;delete f.inst.normalFinish;f.to='grave';clear(f.inst,'grave');api.addZone(s,s.players[f.owner],'grave',f.inst);}
     six.afterSpell566(s,f);break;
    }

    if(!f.g1647EarlyMoved&&!f.g2093FinishResolved&&f.spell?.g2093FinishShuffle&&(!f.virtual||f.shieldCast)&&!api.spellIgnored(s,f.spell)){
     const charger=f.spell.g1746GrantedCharger&&!(f.spell.summonOrigin==='hand'&&!api.canHandMana(s,f.caster));
     if(charger&&!t.g2093FinishChoice){choice(s,{...t,op:'g2093SpellFinish'},'唱え終えた呪文の移動先を選ぶ',[
      opt('自身の能力で山札に加えてシャッフルする','shuffle',20),opt('チャージャーでマナに置く','mana',15)],f.caster);break;}
     if(t.g2093FinishChoice==='mana'){f.to='mana';f.g416SelfFinish=true;f.g1746Finish=true;f.g2093FinishResolved=true;}
     else api.moveSpellShuffle1938(s,f.caster,f.inst.uid);
    }
    if(f.g1647EarlyMoved){s.extSpells.splice(i,1);combat.finishSpell(s,f);six.afterSpell566(s,f);break;}
    if(f.to==='mana'&&f.spell?.summonOrigin==='hand'&&!api.canHandMana(s,f.caster)){f.to='grave';delete f.inst.normalFinish;delete f.inst.crystalFinish;f.g416SelfFinish=false;}
    if(api.duelistSpellFinish1367(s,f,t))break;
    if(f.g1339Creature&&finishBenzoSide(s,f)){six.afterSpell566(s,f);break;}
// Granted Charger and Cyclone are both self-replacement effects (101.5b, 609.8a).
    if(f.spell?.g1746GrantedCharger&&f.spell.g420CycloneReturn&&!api.spellIgnored(s,f.spell)&&(!f.virtual||f.shieldCast)&&!f.g1746Finish&&!(f.spell.summonOrigin==='hand'&&!api.canHandMana(s,f.caster))){choice(s,{...t,op:'g1746SpellFinish'},'唱え終えた呪文の移動先を選ぶ',[opt('サイクロンで手札に戻す','hand',15),opt('チャージャーでマナに置く','mana',15)],f.caster);break;}
if(!f.g1746Finish&&f.spell?.g420CycloneReturn&&!api.spellIgnored(s,f.spell)){f.to='hand';f.g416SelfFinish=true;}if(f.shieldCast){const ownFinish=f.g416SelfFinish||f.spell?.normalCharger||f.spell?.crystalCharger||f.spell?.g393PAfterExtra;if(!ownFinish&&six.spellManaFinish1647(s,t,f))break;s.extSpells.splice(i,1);api.finishShieldSpell(s,f,f.g416SelfFinish||f.g1647ExternalFinish?f.to:null);six.afterSpell566(s,f);break;}
    // A spell's own destination replacement precedes an external one (609.8a).
    if(!f.virtual&&f.spell?.g1027Crest&&f.spell.summonOrigin==='hand'&&
       !api.spellIgnored(s,f.spell)&&api.canAddShield(s,f.caster)){
     const own=s.players[f.caster],shields=own.shields;
     if(shields.length){
      if(!api.findShield(own,t.g1027Shield)){
       choice(s,{...t,op:'g1027CrestShield'},'呪文を表向きで重ねるシールドを選ぶ',
        shields.map((root,n)=>opt('シールド'+(n+1),api.shieldGroup(root))),f.caster);
       break;
      }
      s.extSpells.splice(i,1);
      delete f.inst.finishTo;
      clear(f.inst,'shields');
      api.addShieldCard(s,f.caster,t.g1027Shield,f.inst,{replacement:true});
      f.to='shields';
      six.afterSpell566(s,f);
      break;
     }
    }
    if(six.byrasFinish2278(s,t,f))break;
    const selfFinish=f.g416SelfFinish||f.g1647ExternalFinish||f.inst.normalFinish||f.inst.crystalFinish||f.spell?.graveCast&&f.to==='deck';if(!selfFinish&&!f.g159FinishResolved&&mado.finishSpell(s,t,f))break;if(!selfFinish&&six.spellManaFinish1647(s,t,f))break;
    if(!f.virtual&&!selfFinish&&f.to==='grave'&&f.spell?.summonOrigin==='hand'&&
       !f.spell.g393PAfterExtra&&f.owner===f.caster&&t.g1338Choice!==null){
     const hosts=s.players[f.caster].battle.filter(x=>!x.sealed&&!x.faceDown&&
      card(x).g1338ClanFinish&&effective(x,s).g1338ClanFinish);
     const host=hosts.find(x=>x.uid===t.g1338Choice);
     if(host){
      s.extSpells.splice(i,1);
      clear(f.inst,'battle');
      f.inst.entered=s.turn;
      (host.under??=[]).push(f.inst);
      six.afterSpell566(s,f);
      break;
     }
     if(hosts.length&&t.g1338Choice===undefined){
      choice(s,{...t,op:'g1338ClanFinish'},'呪文をクランヴィアの下に置く？',[
       ...hosts.map(x=>opt(card(x).name,x.uid,18,x.cardId)),skip()
      ]);
      break;
     }
    }
    if(!selfFinish&&f.to==='grave'&&f.g2505Infinity){const result=finishInfinity2505(s,f,t);if(result){if(result==='entered')six.afterSpell566(s,f);break;}}
    if(!selfFinish&&!f.spell?.g393PAfterExtra&&f.inst.g795CycleFinish&&f.to==='extra'){
     choice(s,{...t,op:'g795SpellDestination'},'唱え終えた呪文の移動先を選ぶ',[
      opt('インターステラで超次元ゾーンに置く','extra',20),opt('サイクルペディアで山札の下に置く','deck',15)]);
     break;
    }
    if(!f.virtual&&f.to==='grave'&&!selfFinish&&f.spell?.summonOrigin==='hand'&&f.spell?.type==='spell'&&
       !f.spell?.g393PAfterExtra&&six.twinFinish1088(s,f.caster)){
     const creature=faces(card(f.inst))[0],p=f.caster;
     if(creature.type==='creature'&&card(f.inst).spellFace&&cost(f.spell)>=cost(creature)&&
        canEnter(s,p,creature,{origin:'hand',execution:false})){
      const bases=(creature.evolution||creature.neoEvolution)?api.evolutionBases(s,p,creature):[];
      if(!creature.evolution||bases.length){
       if(bases.length){
        choice(s,{...t,op:'g1088TwinFinish',p},'SC龍飛→SC風流：出すクリーチャーの進化元を選ぶ',[
         ...bases.map(x=>opt(card(x).name,x.uid,10,x.cardId)),...(!creature.evolution?[opt('進化させずに出す',null,5)]:[])
        ]);
       }else finishTwin1088(s,f,null);
       break;
      }
     }
    }
    six.byrasFinish2278(s,t,f,true);
    delete f.inst.g795CycleFinish;
    if(!selfFinish&&(f.inst.g159SpellShield||f.inst.g159SYes)&&!f.g159FinishResolved){if(api.canAddShield(s,f.owner)){if(f.to!=='grave'){choice(s,{...t,op:'photo159FinishSpell'},'唱え終えた呪文の移動先を選ぶ',[opt('イエス・ザナドゥで表向きのシールドにする','shields',20),opt(f.to==='mana'?'チャージャーでマナに置く':'元の移動先に置く',f.to,15)]);break;}f.to='shields';}f.g159FinishResolved=true;}s.extSpells.splice(i,1);if(f.virtual){six.afterSpell566(s,f);break;}delete f.inst.finishTo;delete f.inst.crystalFinish;delete f.inst.normalFinish;combat.finishSpell(s,f);if(f.spell?.g393PAfterExtra)f.to='extra';const heldOrigin2479=f.spell?.summonOrigin;if(['grave','mana'].includes(heldOrigin2479)&&f.to!==heldOrigin2479&&!api.canMoveZone(s,f.owner,heldOrigin2479))f.to=heldOrigin2479;if(f.to==='shields'&&!api.canAddShield(s,f.owner))f.to='grave';// Ending a held spell in its original mana zone is not a move (rule 409.2a).
    if(f.to==='mana'&&f.spell?.summonOrigin==='mana'){
     s.players[f.owner].mana.push(f.inst);
     six.afterSpell566(s,f);
     break;
    }
    const sameGrave=f.to==='grave'&&f.spell?.summonOrigin==='grave',heldSerial=f.inst.zoneSerial;clear(f.inst,f.to);if(sameGrave){if(heldSerial===undefined)delete f.inst.zoneSerial;else f.inst.zoneSerial=heldSerial;}if(f.to==='shields')f.inst.faceUp=true;if(f.to==='mana'&&f.spell?.manaFinishTapped)f.inst.tapped=true;if(f.crystal&&f.to==='mana'){f.inst.faceDown=true;f.inst.tapped=false;api.addZone(s,s.players[f.owner],'mana',f.inst);}else{if(sameGrave){if(!api.finishSameGrave2605(s,f.owner,f.inst))s.players[f.owner].grave.push(f.inst);}else (f.to==='shields'?api.addZoneReplacement1781:api.addZone)(s,s.players[f.owner],['deck','deckTop','mana','hand','shields','extra'].includes(f.to)?f.to:'grave',f.inst);if(f.to==='shields')api.notifyShieldAdded(s,f.owner,f.inst);}six.afterSpell566(s,f);}break;}
   default:if(!phoenix.run(s,t)&&!bolshack.run(s,t)&&!bande.run(s,t)&&!golgy.run(s,t)&&!viride.run(s,t)&&!hachi.run(s,t)&&!abyss.run(s,t)&&!redzone.run(s,t)&&!mado.run(s,t)&&!girls.run(s,t)&&!maruru.run(s,t)&&!grave.run(s,t)&&!travel.run(s,t)&&!kenji.run(s,t)&&!lionel.run(s,t)&&!samurai.run(s,t)&&!gachi.run(s,t)&&!giant.run(s,t)&&!jaou.run(s,t)&&!zard.run(s,t)&&!hunter.run(s,t)&&!armored.run(s,t)&&!magic.run(s,t)&&!mecha.run(s,t)&&!kiyo.run(s,t)&&!gran.run(s,t)&&!gate.run(s,t)&&!galaxy.run(s,t)&&!gospel.run(s,t)&&!starter.run(s,t))throw Error('未実装の継続効果です：'+t.op);
  }
 }
 // The external Infinity replacement follows the spell's own Charger/Cyclone (QA41281).
 function finishInfinity2505(s,f,t){
  if(f.virtual||f.shieldCast)return false;
  const p=f.caster,c=card(f.inst),origin=f.spell.summonOrigin;
  if(!['creature','seed','field','gear','aura','duelist','artifact'].includes(c.type)||!canEnter(s,p,c,{origin,execution:false})||c.evolution&&!api.evolutionBases(s,p,c,{origin,execution:false}).length)return false;
  if(f.g2505Destination===undefined&&(f.inst.g159SpellShield||f.inst.g159SYes)&&!f.g159FinishResolved&&api.canAddShield(s,f.owner)){
   choice(s,{...t,op:'g2505InfinityFinish'},'唱え終えたカードの移動先を選ぶ',[
    opt('天上天下双極∞でバトルゾーンに出す','battle',20,f.inst.cardId),opt('表向きのシールドにする','shields',15,f.inst.cardId)],f.owner);return 'pending';
  }
  s.extSpells.splice(s.extSpells.indexOf(f),1);
  (s.players[p].g34Holding??=[]).push(f.inst);
  put(s,task('g34_Put',p,f.g2505Infinity.source,{origin,target:f.inst.uid,g2505Held:true,g1651Serial:f.inst.zoneSerial||0,spell:true}));
  f.to='battle';return 'entered';
 }
 function finishBenzoSide(s,f){
  const {owner,spell,shieldCast}=f,own=s.players[owner];
  if(f.virtual&&!shieldCast)return false;
  const origin=shieldCast?'shields':spell.summonOrigin;
  const x=shieldCast?own.shields.flatMap(api.shieldCards).find(y=>y.uid===shieldCast.uid):f.inst;
  if(!x||origin!=='battle'&&!canEnter(s,owner,card(x),{origin,execution:false}))return false;
  s.extSpells.splice(s.extSpells.indexOf(f),1);
  if(shieldCast){
   delete x.g37ShieldHeld;
   api.removeShieldCard(s,owner,x.uid);
  }
  if(origin==='battle'){
   // From below Clanvia the card remains in the same zone and keeps the stack's tap state (QA45545).
   const {tapped,zoneSerial}=x;
   clear(x,'battle');
   x.tapped=tapped;
   if(zoneSerial===undefined)delete x.zoneSerial;else x.zoneSerial=zoneSerial;
   own.battle.push(x);
  }else{
   clear(x,'battle');
   enter(s,owner,x,null,{origin,execution:false});
  }
  f.to='battle';
  return true;
 }
 function finishTwin1088(s,f,base){
  s.extSpells.splice(s.extSpells.indexOf(f),1);
  clear(f.inst,'battle');
  enter(s,f.caster,f.inst,base,{origin:'hand',execution:false,replacement:true});
  six.afterSpell566(s,f);
 }
 const parsumTop2668=(s,p)=>{if(s.active!==p||!creatures(s,p).some(x=>!x.sealed&&!x.faceDown&&effective(x,s).g2668ParSum))return null;const x=api.visionTop(s,p),c=x&&card(x);return c?.type==='creature'&&String(c.race).includes('ジャイアント')?x:null;};
 const revCard=(s,p,uid)=>s.players[p].hand.find(x=>x.uid===uid)||shieldPhoto.activeUp(s,p).find(x=>x.uid===uid&&card(x).sRev)||((x)=>x?.uid===uid?x:null)(parsumTop2668(s,p));
 const revTaskCard2668=(s,t,uid=t.uid)=>{const ref=t.g2668DeckRef||t.g2668DeckRefs?.[uid];if(!ref)return revCard(s,t.p,uid);const x=api.inspectTop2428(s,t.p);return x?.uid===uid&&(x.zoneSerial||0)===ref.serial?x:null;};
 function psychicChangeCard1349(s,t){
  return s.players[t.p].extra.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial&&card(x.cardId).g1349PsychicInvasion);
 }
 // A new hand incarnation is not the card whose trigger was declared.
 function revOrigin486(own,x,serial,deckRef){return deckRef?own.deck.includes(x)&&(x.zoneSerial||0)===deckRef.serial:serial===undefined||own.hand.includes(x)&&(x.zoneSerial||0)===serial;}
 function revMatches(s,x,c){const r=c.rev,d=r?.g486Current?effective(x,s):card(x);return !!r&&api.isCreature(s,x)&&!(r.g1349NonPsychic&&d.psychic)&&(r.any|| (r.categories?r.categories.some(q=>String(d.race).includes(q)):r.race?String(d.race).includes(r.race):d.race.includes('ドラゴン')))&&(!r.nameIncludes||d.name.includes(r.nameIncludes))&&(!r.multicolor||colors(d).length>1)&&(!r.powerMin||power(x,x.uid===s.attack?.attacker,s)>=r.powerMin)&&cost(d)>=(r.min||0)&&(!r.colors||colors(d).some(v=>r.colors.includes(v)));}
 function startSwap(s,t,uid,revolution){
  const own=s.players[t.p],psychic=t.op==='psychicChange1349';
  const incoming=psychic?psychicChangeCard1349(s,t):revTaskCard2668(s,t);
  const origin=psychic?'extra':t.g2668DeckRef?'deck':incoming&&own.hand.includes(incoming)?'hand':'shields';
  const c=incoming&&card(psychic?{...incoming,g1085Awakened:true}:incoming);
  const old=nowCreature(s,t.p,uid);
  if(!old||!incoming||(!psychic&&!revOrigin486(own,incoming,t.g486Serial,t.g2668DeckRef)))return;
  if(psychic&&!revMatches(s,old,c))return;
  if(!canEnter(s,t.p,c,{origin,execution:false}))return;
  if(galaxy.entryWouldReplace(s,t.p,c,origin,false)){
   log(s,t.p,'swapFailed','登場の置き換えにより入れ替えは実行されない',{cardId:t.source});return;
  }
  if(galaxy.beginSwap2603(s,t.p,c,origin,{...t,op:'swapResume2603',g2603SwapUid:uid,g2603Revolution:revolution}))return;
  if(card(old).starEvolution&&old.under?.length){log(s,t.p,'swapFailed','スター進化の構成カードすべては戻せないため入れ替えできない',{cardId:t.source});return;}
  const attack=s.attack&&[s.attack.attacker,s.attack.target,s.attack.blockUid].includes(uid)?structuredClone(s.attack):null;
  put(s,{...t,op:'swapFinish',old:uid,tapped:old.tapped,attack,revolution,origin,...(origin==='shields'?{g1930SingleShield:api.shieldCards(own.shields.find(root=>api.shieldCards(root).some(y=>y.uid===incoming.uid))).length===1}:{})});
  move(s,[{player:t.p,uid,exchange:true,to:origin==='deck'?'deckTop':origin,...(origin==='deck'?{orderDeckTop:true}:{}),
   ...(origin==='shields'?{shieldAttach:api.shieldGroup(own.shields.find(root=>api.shieldCards(root).some(y=>y.uid===incoming.uid)))}:{}),destroy:false}]);
 }
 function discardWatchers848(s,p){
  const own=s.players[p].battle.flatMap(x=>{
   const printed=card(x);
   if((!printed.g848DiscardWatch&&!printed.g1168DiscardWatch)||x.sealed||!api.isCreature(s,x))return [];
   const {g848DiscardWatch:mode,g1168DiscardWatch:defs}=effective(x,s);
   if(defs)return [{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId,defs}];
   return mode==='opponentDiscard'||mode==='draw'&&s.active!==p?
    [{uid:x.uid,cardId:x.cardId,mode}]:[];
  });
  const enemy=s.players[1-p].battle.flatMap(x=>{
   const printed=card(x);if((!printed.g949OpponentDiscardDraw&&!printed.g1582OpponentDiscardWatch)||x.sealed||!api.isCreature(s,x))return [];
   const c=effective(x,s),defs=c.g1582OpponentDiscardWatch;
   return [...(c.g949OpponentDiscardDraw?[{uid:x.uid,cardId:x.cardId,mode:'opponentDraw949'}]:[]),
    ...(defs?[{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId,defs,player:1-p}]:[])];
  });
  return [...own,...enemy];
 }
 function notifyDiscard848(s,p,watchers,n){
  if(!n)return;
  for(const {uid,incarnation,cardId,mode,defs,player:watchOwner=p} of watchers||[]){
   if(defs){
    for(let i=0;i<n;i++)enqueue(s,watchOwner,{uid,incarnation,source:cardId,effect:'extended',
     task:task('g34_Sequence',watchOwner,cardId,{uid,incarnation,defs})});
    continue;
   }
   if(mode==='opponentDraw949'){
    const player=1-p;
    enqueue(s,player,{uid,source:cardId,effect:'extended',task:task('g34_Offer',player,cardId,{
     title:'相手が捨てた枚数と同じ'+n+'枚を引きますか？',defs:[{op:'Draw',n}]
    })});
    continue;
   }
   const tasks=mode==='draw'?[task('draw',p,cardId,{n})]:
    Array.from({length:n},()=>task('discard',1-p,cardId,{n:1,causedBy:p}));
   for(const effect of tasks)enqueue(s,p,{uid,source:cardId,effect:'extended',task:effect});
  }
 }
 function graveDiscardWatch1284(s,p){
  return s.players[p].grave.filter(x=>!x.faceDown&&card(x).g1284GraveDiscardReturn)
   .map(x=>({uid:x.uid,incarnation:x.incarnation||0,serial:x.zoneSerial||0,cardId:x.cardId}));
 }
 function notifyGraveDiscard1284(s,p,watchers){
  for(const ref of watchers)six.send(s,p,ref,'GraveDiscardReturn1284',{serial:ref.serial});
 }
 function beginDiscardBatch(s,t,uids){
  const current=discardContexts2423.get(s);if(current?.source===t.source&&current.g2423LastorPassed===t.p)t={...t,g2423LastorPassed:t.p};
  if(offerLastor2423(s,t,t.p,t,uids))return;
  if(handProtected(s,t))uids=[];
  const batchId=String(s.extDiscardSerial=(s.extDiscardSerial||0)+1);
  const batch={p:t.p,source:t.source,uids:[...uids],actual:0,randomDiscardAfter:t.randomDiscardAfter};
  const watchers=discardWatchers848(s,t.p),graveWatchers=graveDiscardWatch1284(s,t.p);
  if(watchers.length)batch.g848Watchers=watchers;
  if(graveWatchers.length)batch.g1284Watchers=graveWatchers;
  (s.extDiscardBatches??={})[batchId]=batch;
  put(s,{...t,op:'discardBatch',batchId,n:1,randomDiscardAfter:false});
 }
 function replaceDiscard(s,t,x,selected=true){
  const c=card(x);
  if(selected?.g2604GraveMana){remove(s.players[t.p].hand,x.uid);api.graveManaMove2604(s,t.p,x,selected.g2604GraveMana,{zone:'hand',p:t.p});afterDiscard(s,t,x,false);return;}
  if(selected?.g1090Mana){
   if(!t.g1090Simultaneous&&!discardManaSource(s,t.p)){
    if(cardDiscardMode(s,t,x)==='mandatory'&&canUseCardDiscardReplacement(s,t,x))replaceDiscard(s,t,x);
    else discardCard(s,t,x);
    return;
   }
   discardToMana(s,t,x);return;
  }
  if(c.carolReturns){
   log(s,t.p,'discardReplace',c.name+'を手札にとどめる',{cardId:c.id});
   afterDiscard(s,t,x,false);
   return;
  }
  if(c.g977DiscardUnderNeo){
   const host=neoDiscardHosts977(s,t.p).find(y=>y.uid===selected?.uid&&(y.incarnation||0)===selected.incarnation);
   if(!host){discardCard(s,t,x);return;}
   remove(s.players[t.p].hand,x.uid);
   clear(x,'under');
   (host.under??=[]).push(x);
   log(s,t.p,'discardReplace',c.name+'を墓地のかわりに'+card(host).name+'の下に置く',{cardId:x.cardId});
   afterDiscard(s,t,x,false);
   return;
  }
  if(c.g843DiscardToMana){
   discardToMana(s,t,x);return;
  }
  remove(s.players[t.p].hand,x.uid);
  enter(s,t.p,x,null,{origin:'hand',execution:false,...(c.g591Discard||c.discardDeploy||c.enemyDiscardDeploy?{replacement:true}:{})});
  afterDiscard(s,t,x,false);
  const follows=[...(c.discardBounce?[task('bounceAny',t.p,x.cardId)]:[]),...(c.g591Discard==='drawTwo'?[task('draw',t.p,x.cardId,{n:2,controller:t.p})]:[])],batch=s.extDiscardBatches?.[t.batchId];
  if(batch)(batch.afterReplacements2588??=[]).push(...follows);else put(s,...follows);
 }
 function discardToMana(s,t,x){
  if(!api.canHandMana(s,t.p)){discardCard(s,t,x);return;}
  remove(s.players[t.p].hand,x.uid);
  clear(x,'mana');
  api.addZone(s,t.p,'mana',x);
  api.handMana(s,t.p,x);
  log(s,t.p,'discardReplace',card(x).name+'を墓地のかわりにマナゾーンへ置く',{cardId:x.cardId});
  afterDiscard(s,t,x,false);
 }
 function discardCard(s,t,x,graveWatchers=t.batchId?s.extDiscardBatches?.[t.batchId]?.g1284Watchers??[]:graveDiscardWatch1284(s,t.p)){
  const own=s.players[t.p];
  remove(own.hand,x.uid);clear(x);api.withGraveManaChecked2604([x],()=>{if(t.replacement)api.addAlternativeDiscardGrave1791(s,t.p,x);else api.addZone(s,own,'grave',x);});
  const discarded=own.grave.includes(x);
  if(discarded)log(s,t.p,'discard',`${card(x).name}を手札から捨てる`,{cardId:x.cardId});
  afterDiscard(s,t,x,discarded,undefined,graveWatchers);
 }
 function discardByType1241(s,p,discarded){
  // Remember actual hand discards even before a Skid enters or while it is ignored.
  // A replacement that moves the hand card elsewhere never calls this hook.
  if(faces(card(discarded)).some(f=>String(f.race||'').split('/').some(r=>r.includes('ムートピア')))){
   if(s.g1699MuutopiaDiscard?.turn!==s.turn)s.g1699MuutopiaDiscard={turn:s.turn,players:[false,false]};
   if(!s.g1699MuutopiaDiscard.players[p]){
    s.g1699MuutopiaDiscard.players[p]=true;
    for(const x of creatures(s,p))if(!x.sealed&&!x.faceDown&&effective(x,s).g1699FirstMuutopiaDiscard)
     enqueue(s,p,{uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,defs:[{op:'Draw',n:1}]})});
   }
  }
  let types;
  for(const x of s.players[p].battle){
   if(x.sealed||!card(x).g1241DiscardTypes||!api.isCreature(s,x))continue;
   const rule=effective(x,s).g1241DiscardTypes;
   if(!rule)continue;
   const incarnation=x.incarnation||0;
   // Both faces of a discarded twinpact count (QA31877).
   types??=new Set(faces(card(discarded)).map(f=>f.type));
   for(const type of types){
    const defs=rule[type];
    if(defs)enqueue(s,p,{uid:x.uid,incarnation,source:x.cardId,effect:'extended',
     task:task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation,defs})});
   }
  }
 }
 function queueFirstSmallSpell2066(s,p,first){
  if(!first)return;
  for(const {uid,incarnation,source} of first.sources)enqueue(s,p,{uid,incarnation,source,effect:'extended',task:task('g34_Execute',p,source,{uid,incarnation,origin:'grave',max:5,spellOnly:true,g1616Refs:first.refs,title:'このターンはじめて捨てたコスト5以下の呪文を1つ唱える？'})});
 }
 function noteSmallSpellDiscard2066(s,p,x,group){
  if(!faces(card(x)).some(c=>c.type==='spell'&&cost(c)<=5))return;
  const ref={uid:x.uid,serial:x.zoneSerial||0},own=s.players[p];
  if(own.g2066FirstSmallSpellTurn===s.turn){group?.firstSmallSpell2066?.refs.push(ref);return;}
  own.g2066FirstSmallSpellTurn=s.turn;
  const sources=creatures(s,p).filter(y=>!y.sealed&&!y.faceDown&&effective(y,s).g2066FirstSmallSpell).map(y=>({uid:y.uid,incarnation:y.incarnation||0,source:y.cardId}));
  const first={sources,refs:[ref]};if(group)group.firstSmallSpell2066=first;else queueFirstSmallSpell2066(s,p,first);
 }
 function queueFirstDiscardUses1268(s,p,first){
  if(!first)return;
  for(const {uid,incarnation,source} of first.sources)
   enqueue(s,p,{uid,incarnation,source,effect:'extended',task:task('g34_FirstDiscardUse1268',p,source,{refs:first.refs})});
 }
 function discardCarol1700(s,p,x){
  if(card(x).g1700DiscardCarol&&!api.handAbilityIgnored(s,x))six.send(s,p,x,'IfOwn',{filter:{all:[{g568ManaColors:['水','火']},{g1485BattleName:{name:'世露詞駆 キャロル',absent:true}}]},defs:[{op:'GraveSummonWatch766',serial:x.zoneSerial||0}]});
 }
 function afterDiscard(s,t,x,discarded,group=t.g2066DiscardGroup??s.extDiscardBatches?.[t.batchId],graveWatchers=group?.g1284Watchers){photo.discarded2640(s,discarded);saga.discarded(s,t,x,discarded);environment.discarded(s,t,x,discarded);six.fifteen.discarded(s,t,x,discarded);
  travel.discarded(s,t,x,discarded);zard.discarded(s,t,x,discarded);magic.discarded(s,t,x,discarded);galaxy.discarded(s,t,x,discarded);gospel.discarded(s,t,x,discarded);photo160.discarded(s,t,x,discarded);
  const count=(t.discarded||0)+(discarded?1:0);if(t.batchId&&s.extDiscardBatches?.[t.batchId])s.extDiscardBatches[t.batchId].actual+=discarded?1:0;
  if(discarded){
   if(t.batchId&&t.afterDiscardCount?.g2820Cells&&card(x).type==='cell')s.extDiscardBatches[t.batchId].cells2820=(s.extDiscardBatches[t.batchId].cells2820||0)+1;
   if(t.batchId&&t.afterDiscardCount?.g2662DiscardCosts){const b=s.extDiscardBatches[t.batchId];b.costs2662=[...new Set([...(b.costs2662||[]),...faces(api.zoneCard(s,t.p,x,'hand')).map(c=>cost(c)===Infinity?'∞':cost(c))])];}
   if(t.batchId&&t.afterDiscardCount?.g2535NameIncludes&&faces(card(x)).some(c=>[c.name,c.g1117NameReading,...(c.additionalNames||[])].some(n=>n?.includes(t.afterDiscardCount.g2535NameIncludes))))s.extDiscardBatches[t.batchId].namedMatches2535=(s.extDiscardBatches[t.batchId].namedMatches2535||0)+1;
   noteSmallSpellDiscard2066(s,t.p,x,group);
   const selfDiscardTasks2117=card(x).g2117DiscardTasks;
   if(selfDiscardTasks2117&&!api.handAbilityIgnored(s,x))enqueue(s,t.p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Sequence',t.p,x.cardId,{uid:x.uid,defs:selfDiscardTasks2117})});
   const discardTasks=card(x).g1864EnemyDiscardTasks;
   if(discardTasks&&(!card(x).g1897DiscardCreatureSpell||enemyDiscardEffect(s,t))&&!api.handAbilityIgnored(s,x)&&!t.selfDiscard&&(t.causedBy??t.controller??s.active)===1-t.p&&
    ['spell','creature','seed','gear','field','aura','duelist','artifact'].includes(card(t.source)?.type))
    enqueue(s,t.p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Sequence',t.p,x.cardId,{uid:x.uid,defs:discardTasks})});
   discardCarol1700(s,t.p,x);
   if(card(x).g1686DiscardGaia&&t.p!==s.active&&!api.handAbilityIgnored(s,x))enqueue(s,t.p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Select',t.p,x.cardId,{origin:'extra',n:1,deploy:true,optional:true,filter:{creature:true,g1085Psychic:true,exactId:'dmr01-v02'},title:'元のガイアール・カイザーを1体まで出す'})});
   if(card(x).g1207DiscardCast&&enemyDiscardEffect(s,t))
    enqueue(s,t.p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('discardedSpell1207',t.p,x.cardId,{uid:x.uid,serial:x.zoneSerial||0,g1207GraveExecutions:x.g1207GraveExecutions||0})});
   if(card(x).g1315EnemyDiscardRevive&&enemyDiscardEffect(s,t))
    six.send(s,t.p,x,'GraveSummonWatch766',{serial:x.zoneSerial||0});
   if(!t.batchId&&!t.g848Grouped)notifyDiscard848(s,t.p,discardWatchers848(s,t.p),1);
   discardByType1241(s,t.p,x);
   if(graveWatchers?.length)notifyGraveDiscard1284(s,t.p,graveWatchers);
   six.discarded472(s,t.p,x,t);
   abyss.discarded(s,t.p);starter.discarded(s,t.p);
   if(t.costLock)put(s,task('tensaiCost',t.p,t.source,{discardId:x.cardId}));
   if(t.g869ReturnUid&&faces(card(x)).some(c=>c.type==='spell'))
    put(s,task('g34_SpellFinish416',t.causedBy,t.source,{uid:t.g869ReturnUid,to:'hand'}));
   if(recordFirstDiscard1037(s,t.p)){
    for(const castle of s.players[t.p].shields.flatMap(api.shieldCards))if(castle.faceUp&&card(castle).id==='dm26rp1-043')enqueue(s,t.p,{uid:castle.uid,source:castle.cardId,effect:'extended',task:task('optionalDrawOne',t.p,castle.cardId)});
    const sources=creatures(s,t.p).filter(y=>card(y).g1268FirstDiscardUse&&!y.sealed&&effective(y,s).g1268FirstDiscardUse)
     .map(y=>({uid:y.uid,incarnation:y.incarnation||0,source:y.cardId}));
    if(sources.length){
     const first={sources,refs:[]};
     if(group)group.firstDiscardUse=first;
     else queueFirstDiscardUses1268(s,t.p,{sources,refs:[{uid:x.uid,serial:x.zoneSerial||0}]});
    }
   }
   group?.firstDiscardUse?.refs.push({uid:x.uid,serial:x.zoneSerial||0});
   for(const y of creatures(s,1-t.p))if(effective(y,s).stealDiscardedSpell&&faces(card(x)).some(c=>c.type==='spell'))enqueue(s,1-t.p,{uid:y.uid,source:y.cardId,effect:'extended',task:task('stealSpell',1-t.p,y.cardId,{owner:t.p,uid:x.uid})});
  }
  if(t.batchId)put(s,{...t,op:'discardBatch'});else if(t.n>1)put(s,{...t,op:'discard',n:t.n-1,discarded:count});else if(t.randomDiscardAfter&&count)put(s,task('discard',1-t.p,t.source,{causedBy:t.p,n:count,random:true}));
 }
 function recordFirstDiscard1037(s,p){
  if(s.players[p].discardedThisTurn)return false;
  s.players[p].discardedThisTurn=true;
  six.firstOpponentDiscard1037(s,p);
  return true;
 }
 function chooseHyperCost(s,p,uid,selected=[]){
  const x=nowCreature(s,p,uid),n=x&&Number(effective(x,s).hyperTap);if(!x||!n||x.hyperActive)return;
  const paid=selected.map(id=>nowCreature(s,p,id));if(new Set(selected).size!==selected.length||paid.some(y=>!y||y.uid===uid||y.tapped||y.sealed))return;
  if(paid.length===n){
   for(const y of paid)api.tap(s,p,y);
   // QA45091: finish state-based destruction caused by the tap cost before enabling Hyper.
   (s.g2536PendingHyper??=[]).push({p,uid:x.uid,incarnation:x.incarnation||0});
   finishHyper2536(s);return;
  }
  const rows=creatures(s,p).filter(y=>y.uid!==uid&&!y.tapped&&!selected.includes(y.uid));if(rows.length<n-paid.length)return;
  choice(s,task('hyperCost',p,x.cardId,{uid,n,selected}),n===2?'OVERハイパー化：他の2体を選ぶ':'ハイパー化のため他の1体をタップする',[...targetOptions(s,p,rows),...selected.map(uid=>opt('選択を解除：'+card(nowCreature(s,p,uid)).name,{removeUid:uid},-100000)),...(n===2?[opt('ハイパー化をやめる',null,-100)]:[])]);
 }
 function finishHyper2536(s){
  if(!s.g2536PendingHyper?.length)return;
  api.powerCleanup(s);
  if(s.leaving||s.decision||s.lossEvent||!!gameOutcome(s))return;
  const refs=s.g2536PendingHyper;delete s.g2536PendingHyper;
  for(const r of refs){const x=nowCreature(s,r.p,r.uid);if(x&&(x.incarnation||0)===r.incarnation){x.hyperActive=true;x.hyperResolved=true;}}
 }
 function chosen(s,t,value){if(gladian2638.chosen(s,t,value))return;return withDiscardContext2423(s,t,()=>api.withDeckTask1365(s,t,()=>chosenDeck1365(s,t,value)));}
 function chosenDeck1365(s,t,value){if(t.op==='g1367SpellHost'){put(s,{...t,op:'finishSpell',g1367Host:value});return;}if(t.op==='g1366_DG'||t.op==='g34_DGBreak1366'){put(s,{...t,selected:[...(t.selected||[]),value]});return;}if(['g1366_GS','g1366_SB'].includes(t.op)){api.chooseDGBreak1366(s,t,value);return;}if(requested394.chosen(s,t,value))return;if(requested393SG.chosen(s,t,value))return;if(requested393C.chosen(s,t,value)||requested393D.chosen(s,t,value)||requested393J.chosen(s,t,value)||requested393P.chosen(s,t,value))return;if(t.op==='g12Loss'&&value?.kind==='grandchild2756'){api.replaceGrandchildLoss2756(s,t.p,value);return;}if(t.op==='g12Loss'&&value?.kind==='diceLoss2538'){six.beginDiceLoss2538(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='defense2069'){api.replaceDefense2069(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='badFlare2175'){six.replaceBadFlare2175(s,t.p,value.token);return;}if(t.op==='g12Loss'&&value?.kind==='lemon1983'){six.replaceLemon1983(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='g35Baku'){api.replaceLossBaku(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='seedLoss2634'){six.beginSeedLoss2634(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='cryShield2633'){api.replaceCryLoss2633(s,t.p,value);return;}if(t.op==='g12Loss'&&value?.kind==='crystalLoss2632'){six.beginCrystalLoss2632(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='graveLoss2435'){six.beginGraveLoss2435(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='manaLoss2735'){six.beginManaLoss2735(s,t.p,value.uid);return;}if(t.op==='g12Loss'&&value?.kind==='g34Mino'){six.beginLoss(s,t.p,value.uid);return;}if(photo167.chosen(s,t,value)||utility161.chosen(s,t,value)||photo160.chosen(s,t,value)||photo159.chosen(s,t,value)||utilityHandSupport.chosen(s,t,value)||utilityDispectorSeeds.chosen(s,t,value)||utilityNatureDeployment.chosen(s,t,value)||utilityLightControl.chosen(s,t,value)||utilityTwinSupport.chosen(s,t,value)||utilityRaid.chosen(s,t,value)||utilityGraveKnights.chosen(s,t,value)||utilityRomano.chosen(s,t,value)||utilityWaterChain.chosen(s,t,value)||utilityNatureSupport.chosen(s,t,value)||utilityManaSearch.chosen(s,t,value)||utilityGuard.chosen(s,t,value)||utilityDragon.chosen(s,t,value)||utilityEvolution.chosen(s,t,value)||utilityDarkControl.chosen(s,t,value)||utilityGrowth.chosen(s,t,value)||utilityTide.chosen(s,t,value)||utilityFire.chosen(s,t,value)||utilityLight.chosen(s,t,value)||utilityLibrary.chosen(s,t,value)||utilityBlock.chosen(s,t,value)||utilityShield.chosen(s,t,value)||utilityKnight.chosen(s,t,value)||utilityModal.chosen(s,t,value)||utilitySacrifice.chosen(s,t,value)||utilityRecovery.chosen(s,t,value)||utilityExchange.chosen(s,t,value)||utilityBattle.chosen(s,t,value)||utilityClassic.chosen(s,t,value)||utilityTop.chosen(s,t,value)||utilitySpell.chosen(s,t,value)||utilityResource.chosen(s,t,value)||utilityRevival.chosen(s,t,value)||utilityMana.chosen(s,t,value)||utilityDefense.chosen(s,t,value)||utilityTactics.chosen(s,t,value)||utilityControl.chosen(s,t,value)||utilityExpansion.chosen(s,t,value)||utilityWater.chosen(s,t,value)||utilityNature.chosen(s,t,value)||utilityDark.chosen(s,t,value)||saga.chosen(s,t,value)||control.chosen(s,t,value)||seed.chosen(s,t,value)||cyber.chosen(s,t,value)||firebird.chosen(s,t,value)||combat.chosen(s,t,value)||junior.chosen(s,t,value)||history.chosen(s,t,value)||revisions.chosen(s,t,value)||continuation.chosen(s,t,value)||original.chosen(s,t,value)||champion.chosen(s,t,value)||environment.chosen(s,t,value)||recommended.chosen(s,t,value))return;if(six.chosen(s,t,value))return;if(shieldPhoto.chosen(s,t,value))return;if(photo.chosen(s,t,value))return;const own=s.players[t.p];switch(t.op){
  case 'gsDeclare':{
   const window=s.triggers;
   const index=window.gsUndeclared.indexOf(t.uid);
   if(index>=0)window.gsUndeclared.splice(index,1);
   if(value){
    window.gsDeclared.push(t.uid);
    if(t.sbPayment)(window.gsSBSource??={})[t.uid]=t.source;
    six.gsRevealed545(s,t.p,t.source,t.uid);
   }
   log(s,t.p,'gStrike',card(t.source).name+'のG・ストライクを'+(value?'使用宣言':'使わない'),{cardId:t.source});
   break;
  }
  case 'gsTarget':if(value){const x=nowCreature(s,1-t.p,value);if(x){lock(s,t.p,{kind:'attack',reason:'gStrike',player:1-t.p,uid:value,incarnation:x.incarnation||0,expires:'end',who:s.active});log(s,t.p,'gStrike','G・ストライク：場'+(s.players[1-t.p].battle.indexOf(x)+1)+' '+card(x).name+'は'+(locked(s,1-t.p,x,'attack')?'このターン攻撃できない':'攻撃制限を受けない')+'（'+(x.tapped?'タップ中のまま':'アンタップのまま')+'）',{cardId:x.cardId,targetUid:x.uid,tapped:!!x.tapped});}}else log(s,t.p,'gStrike','G・ストライク：対象を選ばず終了',{cardId:t.source});break;
  case 'bottomOrder':{const x=remove(own.deck,value);own.deck.push(x);put(s,{...t,uids:t.uids.filter(x=>x!==value)});break;}
  case 'hyperCost':if(value?.removeUid)chooseHyperCost(s,t.p,t.uid,t.selected.filter(uid=>uid!==value.removeUid));else if(value)chooseHyperCost(s,t.p,t.uid,[...(t.selected||[]),value]);break;
  case 'g1088TwinFinish':{
   const f=s.extSpells?.find(x=>x.inst.uid===t.uid);
   if(f)finishTwin1088(s,f,value);
   break;
  }
  case 'optionalDrawOne':if(value)draw(s,t.p,1);break;
  case 'optionalLoot':if(value)put(s,task('draw',t.p,t.source,{n:t.n}),task('discard',t.p,t.source,{causedBy:t.p,n:1}));break;
  case 'lastorShown2423':break;
  case 'lastor2423':{
   const original=t.original;
   if(value===null){if(t.selected2423)beginDiscardBatch(s,original,t.selected2423);else put(s,original);break;}
   const x=lastorSources2423(s,t.p).find(x=>x.uid===value.uid&&(x.incarnation||0)===value.incarnation);if(!x)throw Error('ラストルの破壊元を確認できません');
   put(s,task('lastorPrevented2423',t.p,x.cardId,{original}));
   destroyLastor2423(s,t.p,value);break;
  }
  case 'discardSelect':if(value)put(s,{...t,selected:[...t.selected,value]});else beginDiscardBatch(s,t,t.selected);break;
  case 'discard':if(value)put(s,{...t,op:'discardChosen',uid:value});else if(t.randomDiscardAfter&&t.discarded)put(s,task('discard',1-t.p,t.source,{causedBy:t.p,n:t.discarded,random:true}));break;
  case 'discardChosen':{const x=own.hand.find(x=>x.uid===t.uid);if(!x)break;if(value)replaceDiscard(s,t,x,value);else discardCard(s,t,x);break;}
  case 'elementBounce':move(s,[{player:1-t.p,uid:value,to:'hand'}]);if(t.discardAfter)put(s,task('discard',1-t.p,t.source,{causedBy:t.p,n:1,random:true}));break;
  case 'jadowShield':{const counts=new Map(api.shieldCards(api.findShield(own,value)).map(x=>[x.uid,api.shieldGStrikes(s,t.p,x)]));const all=api.moveShield(s,t.p,value,'hand',{handEffects:false});abyss.beginSB(s,t.p,all);for(const x of all){lionel.shieldHand(s,t.p,x,false);gachi.shieldHand(s,t.p,x);}put(s,...all.filter(x=>own.hand.includes(x)).flatMap(x=>Array.from({length:counts.get(x.uid)||0},()=>task('gsTarget',t.p,x.cardId,{uid:x.uid}))),task('destroyUntapped',t.p,t.source));break;}
  case 'destroyUntapped':move(s,[{player:1-t.p,uid:value,to:'grave'}]);break;
  case 'modes':put(s,{...t,remaining:t.remaining-1,selected:[...t.selected,value]});break;
  case 'powerMinus':{const x=nowCreature(s,1-t.p,value);if(x)(x.powerModifiers??=[]).push({amount:-4000,expires:'end',who:s.active});break;}
  case 'revive':if(value)put(s,task('putCreature',t.p,t.source,{uid:value,origin:'grave'}));break;
  case 'putCreature':{const x=t.execution?own[t.origin].find(x=>x.uid===t.uid):remove(own[t.origin],t.uid);if(x)if(t.execution)cast(s,t.p,x.uid,true,value||null,t.face||0,null,t.origin,'カードの能力');else enter(s,t.p,x,value||null,{origin:t.origin,execution:false});if(t.deckCheck)api.deckCheck(s,t.p);break;}
  case 'urEvolve':if(value){const x=remove(own.hand,value);enter(s,t.p,x,t.uid,{origin:'hand',execution:false});}break;
  case 'endJagan':if(value){const x=nowCreature(s,t.p,value);if(x){put(s,task('sameName',t.p,t.source,{nameId:x.cardId}));move(s,[{player:t.p,uid:x.uid,to:'hand'}]);}}break;
  case 'sameName':if(value)put(s,task('putCreature',t.p,t.source,{uid:value,origin:'hand'}));break;
  case 'execute':if(value){const x=own[t.origin||'hand'].find(x=>x.uid===value.uid);if(t.deploy)put(s,task('putCreature',t.p,t.source,{uid:value.uid,origin:t.origin||'hand'}));else{const c=faces(card(x))[value.face];if(x&&t.bottomAfter&&c.type==='spell')x.finishTo='deck';if(c.evolution||c.neoEvolution)put(s,task('putCreature',t.p,t.source,{uid:x.uid,origin:t.origin||'hand',execution:true,face:value.face}));else cast(s,t.p,value.uid,true,null,value.face,null,t.origin||'hand','カードの能力');}}else if(t.fallbackDraw)draw(s,t.p,t.fallbackDraw);break;
  case 'g1344MelkisSpells':{
   const x=api.removeShieldCard(s,t.defender,value.uid);
   put(s,{...t,spells:t.spells.filter(y=>y.uid!==value.uid),shown:t.shown.filter(uid=>uid!==value.uid)});
   if(x){
    clear(x,'g34Holding');
    x.cardOwner??=t.defender;
    x.g5Origin='shields';
    (own.g34Holding??=[]).push(x);
    cast(s,t.p,x.uid,true,null,value.face,null,'g34Holding','ブルー・メルキス');
   }
   break;
  }
  case 'stealSpell':{
   const grave=s.players[t.owner].grave,x=value&&grave.find(x=>x.uid===t.uid);
   const face=x?faces(card(x)).findIndex(c=>c.type==='spell'&&api.canExecuteUnpaid(s,t.p,c)&&canCast(s,t.p,c,'grave',t.owner)):-1;
   if(face>=0){
    remove(grave,x.uid);
    x.cardOwner=t.owner;
    x.g5Origin='grave';
    (own.g34Holding??=[]).push(x);
    cast(s,t.p,x.uid,true,null,face,null,'g34Holding','相手の墓地から');
   }
   break;
  }
  case 'discardedSpell1207':if(value&&discardedSpell1207(s,t))cast(s,t.p,t.uid,true,null,0,null,'grave','捨てられた時の能力');break;
  case 'kakuReturn':move(s,[{player:t.p,uid:t.uid,to:value}]);break;
  case 'tensaiCost':for(const x of creatures(s,1-t.p))if(faces(card(x)).some(c=>cost(c)===(value==='∞'?Infinity:Number(value))))for(const kind of ['attack','block'])lock(s,t.p,{kind,player:1-t.p,cost:value,uid:x.uid,incarnation:x.incarnation||0});break;
  case 'bounceAny':if(value){const owner=s.players.findIndex(p=>p.battle.some(x=>x.uid===value));move(s,[{player:owner,uid:value,to:'hand'}]);}break;
  case 'recyclePlayer':put(s,{...t,op:'recycleSelect',owner:value,chosen:[]});break;
  case 'recycleSelect':if(value)put(s,{...t,chosen:[...t.chosen,value]});else put(s,{...t,op:'recycleOrder',p:t.owner,controller:t.p,count:t.chosen.length});break;
  case 'recycleOrder':{const x=api.canMoveZone(s,t.p,'grave')&&remove(own.grave,value);if(x){clear(x);own.deck.push(x);}put(s,{...t,chosen:t.chosen.filter(x=>x!==value)});break;}
  case 'g2505InfinityFinish':{
   const f=s.extSpells?.find(f=>f.inst.uid===t.uid);
   if(f){f.g2505Destination=value;if(value==='shields'){f.to='shields';f.g159FinishResolved=true;}put(s,task('finishSpell',f.caster,t.source,{uid:t.uid}));}break;
  }
  case 'g795SpellDestination':{
   const f=s.extSpells?.find(f=>f.inst.uid===t.uid);
   if(f){delete f.inst.g795CycleFinish;f.to=value;put(s,task('finishSpell',t.p,t.source,{uid:t.uid}));}
   break;
  }
  case 'g2093SpellFinish':if(['shuffle','mana'].includes(value))put(s,{...t,op:'finishSpell',g2093FinishChoice:value});break;
  case 'g1746SpellFinish':{const f=s.extSpells?.find(f=>f.inst.uid===t.uid);if(f){f.g1746Finish=value;f.to=value;f.g416SelfFinish=true;put(s,{...t,op:'finishSpell'});}break;}
  case 'photo159FinishSpell':{const f=s.extSpells?.find(f=>f.inst.uid===t.uid);if(f){f.g159FinishResolved=true;f.to=value;put(s,task('finishSpell',t.p,t.source,{uid:t.uid}));}break;}
  case 'g1338ClanFinish':put(s,{...t,op:'finishSpell',g1338Choice:value});break;
  case 'g1027CrestShield':put(s,{...t,op:'finishSpell',g1027Shield:value});break;
  case 'destroyCost':case 'destroyPower':if(value)move(s,[{player:1-t.p,uid:value,to:'grave'}]);break;
  case 'finalForbiddenUnseal':api.chooseFinalForbiddenSeal(s,t.p,value);break;
  case 'finalForbiddenCorner':{
   const owner=t.effect==='destroy'?1-t.p:t.p,x=nowCreature(s,owner,value);
   if(!x)break;
   if(t.effect==='destroy')api.move(s,[{player:owner,uid:x.uid,to:'grave',destroy:true,controller:t.p}]);
   else if(t.effect==='attack')(x.powerModifiers??=[]).push({amount:2222,attackOnly:true,expires:'end',who:s.active});
   else (x.g34Grants??=[]).push({slayer:true,turn:s.turn});
   break;
  }
  case 'zeroryuRitual':if(value&&api.linkRitual(s,t.p,t.kind,{uid:t.uid,incarnation:t.incarnation||0})){
   if(t.kind==='hand')api.grSummon(s,t.p);
   if(t.kind==='grave')put(s,{...t,op:'zeroryuGrave'});
   if(t.kind==='destroy')put(s,{...t,op:'zeroryuRecover'});
   if(t.kind==='revive')api.mill(s,t.p,2);
  }break;
  case 'zeroryuGrave':{
   const x=nowCreature(s,1-t.p,value);
   if(x)(x.powerModifiers??=[]).push({amount:-3000,expires:'end',who:s.active});
   break;
  }
  case 'zeroryuRecover':{
   const x=remove(own.grave,value);
   if(x){clear(x,'hand');api.addZone(s,t.p,'hand',x);}
   break;
  }
  case 'jayTornado':if(value){
   const x=own.battle.find(x=>x.uid===value);
   if(x)api.move(s,[{player:t.p,uid:x.uid,to:'hand',toOwnerHand:true,controller:t.p}],{
    kind:'jayTornado',p:t.p,owner:x.cardOwner??t.p,uid:x.uid,cost:cost(effective(x,s))});
   break;
  }break;
  case 'waveGraveCast':if(value)api.cast(s,t.p,value.uid,true,null,value.face,null,'grave','Wave ウェイブ',true);break;
  case 'attackBlock':{const x=nowCreature(s,1-t.p,value);if(x)for(const kind of ['attack','block'])lock(s,t.p,{kind,player:1-t.p,uid:x.uid,incarnation:x.incarnation||0,...(t.spellCost===undefined?{}:{spellCost:t.spellCost,spellSource:t.spellSource||t.source})});break;}
  case 'shieldCreature':{const owner=s.players.findIndex(p=>p.battle.some(x=>x.uid===value));move(s,[{player:owner,uid:value,to:'shields'}]);break;}
  case 'ninjaZoneDeclare2094':if(value)enqueue(s,t.p,{uid:t.uid,source:t.source,effect:'extended',task:{...t,op:'ninjaZoneResolve2094'}});break;
  case 'ninjaZoneResolve2094':{
   if(!value)break;
   const x=own[t.origin]?.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
   if(!x||!s.attack&&!t.g2281NinjaToken||ninjaUsage2281(s,t).strike||!ninjaZoneRows2094(s,t.p).some(r=>r.uid===t.uid&&r.permit===t.permit))break;
   markNinja2281(s,t,{any:true,strike:true});
   cast(s,t.p,x.uid,true,null,0,null,t.origin,'ニンジャ・ストライク',false,t.permit);
   const entered=nowCreature(s,t.p,t.uid);if(entered)entered.uraNinja={turn:s.turn,incarnation:entered.incarnation};
   for(const y of creatures(s,t.p))if(effective(y,s).ninjaDraw)enqueue(s,t.p,{uid:y.uid,source:y.cardId,effect:'extended',task:task('optionalDrawOne',t.p,y.cardId)});
   break;
  }
  case 'ninjaDeclare':case 'revDeclare':{
   const [uid,...remaining]=t.remaining;
   if(value&&t.g1232HandDefend?.includes(uid)){
    const x=own.hand.find(x=>x.uid===uid);
    if(x)api.log(s,t.p,'attackDeclare',card(x).name+'の使用を宣言',{cardId:x.cardId});
   }
   put(s,{...t,remaining,declared:value?[...t.declared,uid]:t.declared});
   break;
  }
  case 'g1232HandDefend':if(value){
   const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
   if(x){remove(own.hand,x.uid);clear(x,'battle');enter(s,t.p,x,null,{origin:'hand',execution:false});}
  }break;
  case 'ninjaResolve':if(value){const x=ninjaInHand(own,t.uid,t.serial);if(!x)break;
   if(card(x).g2281NinjaK){
    if(ninjaUsage2281(s,t).any||(x.zoneSerial||0)!==t.serial)break;
    const donor=ninjaKDonors2281(s,t.p,card(x).g2281NinjaK).find(y=>y.uid===value);
    if(!donor)break;
    markNinja2281(s,t,{...ninjaUsage2281(s,t),any:true});
    put(s,{...t,op:'ninjaKCast2281'});
    move(s,[{player:t.p,uid:donor.uid,to:'hand',toOwnerHand:true,destroy:false,controller:t.p}]);
    break;
   }
   if(value==='strike'){if(!handNinjaStrike(s,t.p,x))break;markNinja2281(s,t,{any:true,strike:true});cast(s,t.p,x.uid,true,null,0,null,'hand','ニンジャ・ストライク');const entered=nowCreature(s,t.p,t.uid);if(entered)entered.uraNinja={turn:s.turn,incarnation:entered.incarnation};for(const y of creatures(s,t.p))if(effective(y,s).ninjaDraw)enqueue(s,t.p,{uid:y.uid,source:y.cardId,effect:'extended',task:task('optionalDrawOne',t.p,y.cardId)});}else{markNinja2281(s,t,{...ninjaUsage2281(s,t),any:true});startSwap(s,{...t,g486Serial:t.serial},value,false);}}break;
  case 'psychicChange1349':case 'revResolve':if(value)startSwap(s,t,value,true);break;
  case 'darkFight':if(value){const x=nowCreature(s,t.p,t.uid),y=nowCreature(s,1-t.p,value);if(x&&y){(s.darkFights??={})[t.uid+'@'+(x.incarnation||0)]=s.turn;api.battle(s,t.p,x,1-t.p,y,s.attack?.attacker);}}break;
  default:if(!phoenix.chosen(s,t,value)&&!bolshack.chosen(s,t,value)&&!bande.chosen(s,t,value)&&!golgy.chosen(s,t,value)&&!viride.chosen(s,t,value)&&!hachi.chosen(s,t,value)&&!abyss.chosen(s,t,value)&&!redzone.chosen(s,t,value)&&!mado.chosen(s,t,value)&&!girls.chosen(s,t,value)&&!maruru.chosen(s,t,value)&&!grave.chosen(s,t,value)&&!travel.chosen(s,t,value)&&!kenji.chosen(s,t,value)&&!lionel.chosen(s,t,value)&&!samurai.chosen(s,t,value)&&!gachi.chosen(s,t,value)&&!giant.chosen(s,t,value)&&!jaou.chosen(s,t,value)&&!zard.chosen(s,t,value)&&!hunter.chosen(s,t,value)&&!armored.chosen(s,t,value)&&!magic.chosen(s,t,value)&&!mecha.chosen(s,t,value)&&!kiyo.chosen(s,t,value)&&!gran.chosen(s,t,value)&&!gate.chosen(s,t,value)&&!galaxy.chosen(s,t,value)&&!gospel.chosen(s,t,value)&&!starter.chosen(s,t,value))throw Error('未実装の選択です：'+t.op);
 }}
 return {extra2295,joeKeywords2582:travel.joeKeywords2582,joeDiscounts2424:travel.joeDiscounts2424,markJoe2424:travel.markJoe2424,
  beginSwap2603:(...a)=>galaxy.beginSwap2603(...a),entryWouldReplace753:(s,p,c)=>galaxy.entryWouldReplace(s,p,c,'mana',false),swapped753:magic.swapped,
  requested393C,requested393D,requested393J,requested393P,photo160,photo159,utilityLightControl,utilityTwinSupport,utilityRaid,utilityGraveKnights,utilityRomano,utilityNatureSupport,utilityGuard,utilityDragon,utilityTide,utilityTop,utilityControl,spellTax:(s,p,c)=>utilityControl.spellTax(s,p,c)+samurai.spellTax(s,p,c)+(c.type!=='creature'?creatures(s,1-p).reduce((n,x)=>n+(!x.sealed&&!x.faceDown?effective(x,s).g2372NonCreatureTax||0:0),0):0),utilityExpansion,utilityWater,utilityNature,utilityDark,saga,control,seed,cyber,firebird,combat,junior,history,revisions,continuation,original,environment,recommended,six,photo,golgy,viride,originAllowed:viride.originAllowed,everSaver:viride.everSaver,virideDiscount:viride.discount,
  replacementDiscard2065(s,p,uids,context){
   const group={},t={p,...context,n:1,replacement:true,g848Grouped:true,g2066DiscardGroup:group},watchers=discardWatchers848(s,p),grave=graveDiscardWatch1284(s,p);let count=0;
   for(const uid of uids){const x=s.players[p].hand.find(x=>x.uid===uid);if(x){discardCard(s,t,x,grave);count++;}}
   notifyDiscard848(s,p,watchers,count);queueFirstSmallSpell2066(s,p,group.firstSmallSpell2066);
  },
  notifyHandDiscard848(s,p,x){photo.discarded2640(s,true);if(x&&s.players[p].grave.includes(x))noteSmallSpellDiscard2066(s,p,x);notifyGraveDiscard1284(s,p,graveDiscardWatch1284(s,p).filter(r=>r.uid!==x?.uid));recordFirstDiscard1037(s,p);notifyDiscard848(s,p,discardWatchers848(s,p),1);if(x){discardCarol1700(s,p,x);discardByType1241(s,p,x);}},
  lastorSources2423,destroyLastor2423,
  drawDiscardOptions1944(s,p,source,x){const t={p,source,causedBy:p};return [...(cardDiscardMode(s,t,x)==='optional'&&canUseCardDiscardReplacement(s,t,x)?cardDiscardReplacementOptions(s,t,x).options.map(({label,value,cardId})=>({label,value,cardId})):[]),...gladian2638.drawOptions(s,p,x)];},
  abyss,abyssDiscount:abyss.discount,abyssPlayer:abyss.playerPermission,hasSB:(s,p,a)=>abyss.hasSB(s,p,a),beginSB:(s,p,a,w,escape)=>abyss.beginSB(s,p,a,w,escape),discardManaSource,forcedDiscard(s,p,uids,source,{allowTurnReplacement=false,replaceToMana=false,cardReplacement1944=undefined}={}){
   const group={},event={p,source,n:1,causedBy:p,replacement:!allowTurnReplacement,g848Grouped:true,g2066DiscardGroup:group},watchers=discardWatchers848(s,p);
   const graveWatchers=graveDiscardWatch1284(s,p);
   let actual=0;
   for(const uid of uids){
    const x=s.players[p].hand.find(x=>x.uid===uid);if(!x)continue;
    if(allowTurnReplacement&&cardReplacement1944?.g2638Draw){gladian2638.drawReplace(s,p,x,cardReplacement1944);afterDiscard(s,event,x,false);}
    else if(allowTurnReplacement&&replaceToMana&&discardManaSource(s,p))replaceDiscard(s,event,x,{g1090Mana:true});
    else if(allowTurnReplacement&&cardReplacement1944!==undefined&&cardDiscardMode(s,event,x)==='optional'&&canUseCardDiscardReplacement(s,event,x)){if(!cardDiscardReplacementOptions(s,event,x).options.some(o=>JSON.stringify(o.value)===JSON.stringify(cardReplacement1944)))throw Error('捨てるカードの置換を確認できません');replaceDiscard(s,event,x,cardReplacement1944);}
    else if(allowTurnReplacement&&cardDiscardMode(s,event,x)==='mandatory'&&canUseCardDiscardReplacement(s,event,x))replaceDiscard(s,event,x);
    else{discardCard(s,event,x,graveWatchers);actual++;}
   }
   notifyDiscard848(s,p,watchers,actual);queueFirstSmallSpell2066(s,p,group.firstSmallSpell2066);
  },
  dashCommitted2441:(s,p)=>travel.committedDash2441(s,p),
  shieldPhoto,phoenix,bolshack,redzone,manaTap:(s,p)=>utilityExpansion.manaTap(s,p)||redzone.manaTap(s,p),extraAdded:(s,p,x)=>redzone.extraAdded(s,p,x),command:(s,p,x)=>redzone.command(s,p,x),pandora:(s,p,a)=>redzone.pandora(s,p,a),gsAllowed,
  mado,spellPermission:(s,p,c)=>c.type==='spell'&&c.g1977IgnoreCastProhibitions||mado.spellPermission(s,p,c)||c.type==='spell'&&colors(c).includes('光')&&creatures(s,p).some(x=>!x.sealed&&!x.faceDown&&effective(x,s).g1947LightSpellFreedom),beforeSpell:(s,p,c,x)=>mado.beforeSpell(s,p,c,x),beforeEnd(s){six.lacrimaActive1224(s);mado.beforeEnd(s);six.revengeEnd795(s);},beforeUntap(s,p,preventMana){const limit=junior.takeUntapLimit(s,p);return !preventMana&&mado.beforeUntap(s,p,limit);},graveAdded(s,p,all,snapshot){photo160.graveAdded(s,p,all,snapshot);photo159.graveAdded(s,p,all,snapshot);saga.graveAdded(s,p,all);cyber.graveAdded(s,p,all);mado.graveAdded(s,p,all,snapshot);six.graveAdded(s,p,all);},block(s,p,x){samurai.block(s,p,x);utilityBlock.block(s,p,x);mado.block(s,p,x);six.block(s,p,x);phoenix.quadUntap1860(s,p,x);six.fifteen.block(s,p,x);},
  requested394,evolutionBase(s,p,x,existingHost){
   // QA47363–47364: only an evolution or NEO creature can gain an evolution base this way.
   if(existingHost&&!api.isEvolution(existingHost)&&!card(existingHost).neoEvolution)return;
   six.evolutionBase397(s,p,x);seed.evolutionBase(s,p,x);combat.evolutionBase(s,p,x);bande.evolutionBase(s,p,x);
  },copyEntry:maruru.copyEntry,photo167,put,task,choice,lock,locked,forcedCreatureTarget,forcedByGitaro1258,beginGraveCast:grave.beginCast,beginGravePut:grave.beginPut,beginUra:grave.beginUra,uraBelow:grave.below,selectBreaker:travel.selectBreaker,broken(s,context,count,defender){samurai.broken(s,context,count,defender);six.broken484(s,context,count);requested393J.broken(s,context,count);photo159.broken(s,context,count);combat.broken(s,context,count);travel.broken(s,context,count);},advanceAfterAttack(s){travel.advanceAfter(s);redzone.advanceAfter(s);six.advanceAfterAttack1197(s);},travelDecorate:travel.decorate,beginOni:kenji.beginOni,oniCards:kenji.oniCards,manaRedirect:kenji.manaRedirect,lionelPower:lionel.power,lionelDecorate:lionel.decorate,elevenState(s){history.stateCheck(s);six.stateCheck1918(s);},smaxState2633:lionel.stateCheck, lionelState(s){combat.stateCheck(s);history.stateCheck(s);six.stateCheck1918(s);return lionel.stateCheck(s); },gearIdentity:samurai.identity,samuraiPower:samurai.power,samuraiEvolutionRace:samurai.evolutionRace,samuraiBattleTasks:samurai.battleTasks1719,samuraiNobleAttackLocked:samurai.nobleAttackLocked,samuraiNobleTargetAllowed:samurai.nobleTargetAllowed,samuraiNobleBlockAllowed:(s,a,b)=>samurai.nobleBlockAllowed(s,a,b),samuraiPowerMultiplier:samurai.powerMultiplier,samuraiSoulSacrifices:samurai.soulSacrifices,samuraiSagaSources:samurai.sagaSources,samuraiBattlePower:samurai.battlePower,samuraiUncrossedBreakCap:samurai.uncrossedBreakCap,samuraiCrossDestroyShield:samurai.crossDestroyShield,samuraiCrossDestroyToHand:samurai.crossDestroyToHand,samuraiCrossDestroyStay:samurai.crossDestroyStay,bushidoDestroyStay:samurai.bushidoDestroyStay,samuraiExtraBreak:samurai.extraBreak,samuraiDecorate932:samurai.decorate932,samuraiSummonDiscount932:samurai.summonDiscount932,samuraiUnblocked:samurai.unblocked,samuraiSpeed:samurai.speed,samuraiDiscount:samurai.discount,crossOnEntry:samurai.crossOnEntry,crossAction:samurai.crossAction,gearCleanup:samurai.cleanup,gearInherit:samurai.inherit,variants:samurai.variants,muteEntry:giant.muteEntry,deckSafe:(s,p)=>gachi.deckSafe(s,p)||!!s.players[p].g38LibrarySafe||creatures(s,p).some(x=>!x.sealed&&!x.faceDown&&effective(x,s).g1969DeckSafe),shieldDeclarations:gachi.shieldDeclarations,allowedCard:giant.allowedCard,giantDiscount:giant.discount,replaceBattle:(s,...a)=>requested393SG.replaceBattle(s,...a)||giant.replaceBattle(s,...a),creatures,shieldTo,targetable,allowedSpell:(s,p,c)=>mado.allowedSpell(s,p,c)&&travel.allowedSpell(s,p)&&zard.allowedSpell(s,p,c)&&lionel.allowedSpell(s,p,c),forceActions:(s,p,out)=>requested393J.forceActions(s,p,photo160.forceActions(s,p,history.forceActions(s,p,phoenix.forceActions(s,p,abyss.attackFilter(s,p,kiyo.forceActions(s,p,out)))))),spellShieldTrigger:kiyo.spellShieldTrigger,handMana(s,p,x){if(!s.players[p].mana.some(y=>y.uid===x.uid))return;six.handMana1087(s,p,x);shieldPhoto.handMana(s,p,x);redzone.handMana(s,p,x);lionel.handMana(s,p,x);kiyo.handMana(s,p,x);},mechaDiscount:mecha.discount,canLeave,shieldAdded(s,p,x,options={}){if(!s.players[p].shields.some(root=>api.shieldCards(root).some(y=>y.uid===x.uid)))return;six.shieldAdded1737(s,p,x);photo167.shieldAdded(s,p,x);photo160.shieldAdded(s,p,x);photo159.shieldAdded(s,p,x);six.fifteen.shieldAdded(s,p,x);shieldPhoto.shieldAdded(s,p,x,options);mecha.shieldAdded(s,p,x);viride.shieldAdded(s,p,x);},beforeBreak:(s,p,uids)=>six.beforeBreak1136(s,p,uids)||photo159.beforeBreak(s,p,uids)||environment.beforeBreak(s,p,uids)||six.fifteen.beforeBreak(s,p,uids)||girls.beforeBreak(s,p,uids)||lionel.beforeBreak(s,p,uids)||magic.beforeBreak(s,p,uids)||mecha.beforeBreak(s,p,uids),advanceBreak:mecha.advanceBreak,inherit(s,base,x,split=false){if(base.g393JCopies?.length){const present=new Map();for(const r of x.g393JCopies||[]){const k=r.key||JSON.stringify(r);present.set(k,(present.get(k)||0)+1);}for(const r of base.g393JCopies){const k=r.key||JSON.stringify(r),n=present.get(k)||0;if(n)present.set(k,n-1);else(x.g393JCopies??=[]).push(structuredClone(r));}}if(base.g393JZero)x.g393JZero=structuredClone(base.g393JZero);seed.inherit(s,base,x);combat.inherit(s,base,x);continuation.inherit(s,base,x);six.inherit(s,base,x);thisInherit(s,base,x,split);viride.inherit(s,base,x);hachi.inherit(s,base,x);travel.inherit(s,base,x);lionel.inherit(s,base,x);samurai.inherit(s,base,x);zard.inherit(s,base,x);armored.inherit(s,base,x);magic.inherit(s,base,x);},armoredDiscount:armored.discount,noLose:(s,p,kind)=>seed.noLose(s,p,kind)||viride.noLose(s,p)||armored.noLose(s,p)||hunter.noLose(s,p)||six.noLose(s,p,kind),hunterDiscount:hunter.discount,beforeNonActive(s){
  if(six.invasionZeroNonActive1315(s)||six.lacrimaNonActive1224(s)||six.revengeNonActive910(s))return true;
  const w=s.g3Window;
  if(w&&!w.done){const added=jaou.beforeNonActive(s);if(w.done&&s.attack){const ninja=this.ninjaWindow(s,w.p);return added||ninja;}return added;}
  const p=1-s.active;
  return s.attack?.stage==='effects'&&!s.decision&&!s.extTasks?.length&&!s.attackDeclarations&&
   !s.leaving&&!s.battleResolution&&!s.judge&&!s.g19Interrupt&&
   s.players[p].hand.some(x=>card(x).g1232HandDefend)&&this.ninjaWindow(s,p);
 },lossOptions(s,p,context=s.lossEvent){const grandchild=api.grandchildLossOptions2756(s,p,context),old=hunter.lossOptions(s,p,context),johnny=lionel.lossOptions(s,p),stack=six.stackLossSources1137(s,p).map(x=>opt(card(x).name+'の下のカードをすべて墓地に置いて敗北を回避',{kind:'stackLoss1137',uid:x.uid},45,x.cardId)),more=[...grandchild,...johnny,...stack,...grave.lossOptions(s,p),...kenji.lossOptions(s,p),...jaou.lossOptions(s,p),...six.lossOptions(s,p,context),...six.fifteen.lossOptions(s,p)];if(!more.length)return old;const out=[...old.filter(x=>x.value),...more];if(!grandchild.length&&!six.lossOptions(s,p,context).some(o=>o.value?.kind!=='lemon1983'&&o.value?.kind!=='defense2069'&&o.value?.kind!=='graveLoss2435'&&o.value?.kind!=='manaLoss2735'&&o.value?.kind!=='crystalLoss2632'&&o.value?.kind!=='cryShield2633'&&o.value?.kind!=='seedLoss2634')&&!six.fifteen.lossOptions(s,p).length&&!johnny.length&&!old.some(x=>x.value?.kind==='diehard'||x.value?.kind==='noir2392'))out.push(opt('置換せず敗北する',null,-1000));return out;},triggerLocked597,triggersAllowed:(s,p,c)=>hunter.triggersAllowed(s,p)&&(!c||firebird.triggerAllowed(s,p,c)),tapEntry:(s,p)=>armored.tapEntry(s,p)||lionel.tapEntry(s,p),beforeBattle(s,pa,a,pd,b){const v=armored.beforeBattle(s,pa,a,pd,b);return[v[0]||six.winBattle(s,a)||shieldPhoto.winBattle1973(s,pa,a),v[1]||six.winBattle(s,b)||shieldPhoto.winBattle1973(s,pd,b)];},advanceAttackEnd(s){const a=s.attackLifecycle,x=a&&s.players[a.player].battle.find(x=>x.uid===a.uid&&(x.incarnation||0)===a.incarnation);magic.advanceAttackEnd(s);if(a&&!s.attackLifecycle){photo160.attackEnd(s,a,x);photo159.attackEnd(s,a,x);combat.attackEnd(s,a,x);firebird.attackEnd(s,a,x);bolshack.attackEnd(s,a);bande.attackEnd(s,a,x);if(x)lionel.attackEnd(s,a,x);travel.attackEnd(s,a);redzone.attackEnd(s,a,x);hachi.attackEnd(s,a,x);six.attackEnd(s,a,x);continuation.attackEnd(s,a);}},magicDiscount:magic.discount,
  raceDiscount:(s,p,c)=>utilityNature.discount(s,p,c)+photo160.discount(s,p,c)+utilityGraveKnights.discount(s,p,c)+utilityManaSearch.discount(s,p,c)+utilityWater.discount(s,p,c)+seed.discount(s,p,c)+firebird.discount(s,p,c)+galaxy.discount(s,p,c)+continuation.discount(s,p,c)+history.discount(s,p,c),granDiscount:gran.discount,played(s,p,c,inst,origin,permit){if(c.type!=='spell')six.execution1088(s,p,c);if(typeof permit==='string'&&permit.startsWith('g1088Platinum:'))(s.once??={})[permit]=s.turn;requested393D.played(s,p,c,inst,origin,permit);photo160.played(s,p,c,inst,origin,permit);photo159.played(s,p,c,inst,origin,permit);utilityDispectorSeeds.played(s,p,c,inst,origin,permit);control.played(s,p,c,inst,origin,permit);six.played(s,p,c,inst,origin,permit);photo.played(s,p,c,inst,origin,permit);bande.played(s,p,c);viride.played(s,p,c);abyss.played(s,p,c,inst,origin,permit);girls.played(s,p,c,inst,origin,permit);kenji.played(s,p,c,inst,origin,permit);giant.played(s,p,c,inst,origin,permit);armored.played(s,p,c,inst);magic.played(s,p,c);galaxy.played(s,p,c,inst,origin,permit);gran.played(s,p,c,inst,origin,permit);},spellCast(s,p,c,inst,origin,face=0,paidMana=false,costPaid=paidMana){six.cardUsedNoMana2528(s,p,paidMana);if(!costPaid)six.unpaidSpell2377(s,p);six.rokka1372(s,p,paidMana);if(!paidMana)six.magnum1087(s,p);six.execution1088(s,p,c);shieldPhoto.execution(s,p);shieldPhoto.spellCast(s,p,c);requested393D.spellCast(s,p,c,inst,origin,face);photo160.spellCast(s,p,c,inst,origin,face);photo159.spellCast(s,p,c,inst,origin,face);utilityTwinSupport.spellCast(s,p,c);history.spellCast(s,p,c,inst);environment.spellCast(s,p,c);six.spellCast(s,p,c,origin,inst?.cardOwner??p,inst,face);viride.spellCast(s,p,c);api.waveSpellCast(s,p);mado.spellCast(s,p,c);maruru.spellCast(s,p);travel.spellCast(s,p);jaou.spellCast(s,p,c,inst,origin,face);zard.spellCast(s,p,c);gran.spellCast(s,p,c);kiyo.spellCast(s,p,c);},replaceEntry:(s,p,x,base,options)=>!options.replacement&&((galaxy.hasOptional2603(s,p,card(x),options)&&galaxy.replaceEntry(s,p,x,base,options))||firebird.beforeEnter(s,p,x,base,options)||seed.replaceEntry(s,p,x,base,options)||galaxy.replaceEntry(s,p,x,base,options)),
  offerDiscard1240:hachi.offerDiscard1240,
  nextDiscount:(s,p)=>requested393J.nextDiscount(s,p)+gospel.nextDiscount(s,p)+environment.nextDiscount(s,p),summoned(s,p,x){six.alchemistSummoned1670(s,p,x);shieldPhoto.execution(s,p);requested393J.summoned(s,p,x);seed.summoned(s,p,x);continuation.summoned(s,p,x);environment.summoned(s,p,x);phoenix.summoned(s,p,x);gospel.summoned(s,p,x);mado.summoned(s,p,x);},beginAlternative(s,p,a){if(a.alternative==='g167Craft')photo167.alternative(s,p,a);else if(a.alternative==='photo160Bad')photo160.alternative(s,p,a);else if(a.alternative==='photo159Bad')photo159.alternative(s,p,a);else if(a.alternative==='g44Mana')control.alternative(s,p,a);else if(a.alternative==='g47Seed')seed.alternative(s,p,a);else if(a.alternative==='g48Mercury')cyber.alternative(s,p,a);else if(['combatZero','combatKing'].includes(a.alternative))combat.alternative(s,p,a);else if(['championRush','akashicPaid'].includes(a.alternative))continuation.alternative(s,p,a);else if(['sasage','rinne'].includes(a.alternative))original.alternative(s,p,a);else if(a.alternative==='champion')champion.alternative(s,p,a);else if(a.alternative==='fifteenPhoto')six.fifteen.alternative(s,p,a);else if(a.alternative==='sixPhoto')six.alternative(s,p,a);else if(['phoenixPluto','phoenixMars'].includes(a.alternative))phoenix.alternative(s,p,a);else if(a.alternative==='bad')bolshack.alternative(s,p,a);else if(a.alternative==='golgy')golgy.alternative(s,p,a);else if(a.alternative==='viride')viride.alternative(s,p,a);else if(a.alternative==='redtron')hachi.beginAlternative(s,p,a);else if(a.alternative==='joe')travel.beginJoe(s,p,a);else if(a.alternative==='fushigibirth')kenji.beginAlternative(s,p,a);else if(a.alternative==='hyperEnergy')armored.beginEnergy(s,p,a);else if(a.alternative==='gio')gate.beginAlternative(s,p,a);else gospel.beginAlternative(s,p,a);},start(s,p,tappedBefore){return [...requested393J.start(s,p),...photo167.start(s,p),...photo160.start(s,p),...photo159.start(s,p),...saga.start(s,p),...firebird.start(s,p),...history.start(s,p),...champion.start(s,p),...six.turnStart(s,p,tappedBefore),...shieldPhoto.start(s,p),...photo.start(s,p),...phoenix.start(s,p),...abyss.start(s,p),...redzone.start(s,p),...grave.start(s,p),...travel.start(s,p),...samurai.start(s,p),...giant.start(s,p),...jaou.start(s,p),...armored.start(s,p),...mecha.start(s,p),...gate.start(s,p),...gran.start(s,p)];},explodeRefs2637:samurai.explodeRefs2637,battleWins:(s,p,w)=>[...samurai.battleWins(s,p,w),...photo160.battleWins(s,p,w),...photo159.battleWins(s,p,w),...utilityFire.battleWins(s,p,w),...combat.battleWins(s,p,w),...continuation.battleWins(s,p,w),...six.battleWins(s,p,w),...six.fifteen.battleWins(s,p,w),...travel.battleWins(s,p,w),...gachi.battleWins(s,p,w),...giant.battleWins(s,p,w),...zard.battleWins(s,p,w),...gate.battleWins(s,p),...hunter.battleWins(s,p,w)],
  finishSwap(s){requested393C.finishSwap(s);if(!s.decision&&!s.leaving&&s.extTasks?.[0]?.op==='swapFinish'){const t=s.extTasks.shift();api.withEffect(s,t.controller??t.p,()=>api.withAbilitySource(s,t.source,()=>run(s,t),t.creatureOrigin,t.elementOrigin1411,t)); }},
  finishJayTornado(s,{p,owner,uid,cost}){
   const own=s.players[owner];
   if(own.hand.some(x=>x.uid===uid)||own.gr?.some(x=>x.uid===uid))
    lock(s,p,{kind:'jayEntry',player:1-p,cost});
  },
  attackStart(s,p,x){
   if(card(x.cardId)?.jayTornado&&effective(x,s).jayTornado)api.enqueue(s,p,{uid:x.uid,incarnation:x.incarnation,source:x.cardId,effect:'extended',task:task('jayTornado',p,x.cardId,{uid:x.uid})});
   requested393D.attackStart(s,p,x);utilityTide.attackStart(s,p,x);combat.attackStart(s,p,x);six.attackStart(s,p,x);redzone.attackStart(s,p,x);redzone.psychicInvasions1349(s,p,x);
   for(const y of s.players[p].extra){
    if(!card(y.cardId).g1349PsychicInvasion||!revMatches(s,x,card({...y,g1085Awakened:true})))continue;
    enqueue(s,p,{uid:y.uid,source:y.cardId,effect:'extended',label:'P革命チェンジ',
     task:task('psychicChange1349',p,y.cardId,{uid:y.uid,serial:y.zoneSerial||0})});
   }
   requested393J.attackStart(s,p,x);jaou.attackStart(s,p,x);zard.attackStart(s,p,x);magic.attackStart(s,p,x);continuation.attackStart(s,p,x);travel.attackStart(s,p,x);const top2668=parsumTop2668(s,p),remaining=[...s.players[p].hand,...shieldPhoto.activeUp(s,p).filter(y=>card(y).sRev),...(top2668?[top2668]:[])].filter(y=>revMatches(s,x,card(y))).map(y=>y.uid);if(remaining.length){// Track the declared hand visit independently of the attacker's current characteristics.
    // Shield and deck declarations use their own zone checks.
    const handEntries=s.players[p].hand.filter(y=>remaining.includes(y.uid));
    put(s,task('revDeclare',p,x.cardId,{remaining,declared:[],attacker:x.uid,...(top2668&&remaining.includes(top2668.uid)?{g2668DeckRefs:{[top2668.uid]:{serial:top2668.zoneSerial||0}}}:{}),g486Refs:api.allLayers(x).map(z=>({uid:z.uid,incarnation:z.incarnation||0,serial:z.zoneSerial||0})),...(handEntries.length?{g486Origins:Object.fromEntries(handEntries.map(y=>[y.uid,y.zoneSerial||0]))}:{})}));}},
  unblockedAttack(s,p,x){
   const creatureTriggered=six.unblocked482(s,p,x),gearTriggered=samurai.unblockedAttack(s,p,x);
   const godTriggered=s.attack.target==='player'&&!s.attack.g484Blocked&&phoenix.godCombat(s,p,x,'unblocked');
   const castleTriggered=shieldPhoto.unblocked1974(s,p,x);
   return creatureTriggered||gearTriggered||godTriggered||castleTriggered;
  },
  attackTriggers(s,p,x){requested394.attack(s,p,x);requested393C.attack(s,p,x);requested393D.attack(s,p,x);requested393J.attack(s,p,x);photo160.attack(s,p,x);photo159.attack(s,p,x);utilityResource.attack(s,p,x);utilityFire.attack(s,p,x);utilityLightControl.attack(s,p,x);utilityRaid.attack(s,p,x);utilityGraveKnights.attack(s,p,x);utilityRomano.attack(s,p,x);utilityDragon.attack(s,p,x);utilityEvolution.attack(s,p,x);utilityDarkControl.attack(s,p,x);saga.attack(s,p,x);seed.attack(s,p,x);cyber.attack(s,p,x);firebird.attack(s,p,x);combat.attack(s,p,x);history.attack(s,p,x);continuation.attack(s,p,x);champion.attack(s,p,x);environment.attack(s,p,x);six.attack(s,p,x);shieldPhoto.attack(s,p,x);photo.attack(s,p,x);phoenix.attack(s,p,x);bolshack.attack(s,p,x);bande.attack(s,p,x);golgy.attack(s,p,x);viride.attack(s,p,x);abyss.attack(s,p,x);mado.attack(s,p,x);maruru.attack(s,p,x);grave.attack(s,p,x);travel.attack(s,p,x);kenji.attack(s,p,x);samurai.attack(s,p,x);gachi.attack(s,p,x);giant.attack(s,p,x);hunter.attack(s,p,x);armored.attack(s,p,x);mecha.attack(s,p,x);kiyo.attack(s,p,x);gran.attack(s,p,x);gate.attack(s,p,x);galaxy.attack(s,p,x);gospel.attack(s,p,x);const c=effective(x,s);if(c.attackEffect&&!api.selfStopped(s,p))enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task(c.effect==='graveRecycle'?'recyclePlayer':c.effect==='destroyMin'?'destroyMin':'tapAll',p,x.cardId)});},
  ninjaWindow(s,p){
   if(!s.attack)return false;
   // QA41446: a remaining tamaseed cannot open a new defensive declaration window.
   const attacking=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);
   if(!attacking||attacking.sealed||attacking.faceDown||!api.isCreature(s,attacking))return false;
   const key=p+'@'+s.attack.stage;
   (s.attack.ninjaWindows??={});
   if(s.attack.ninjaWindows[key])return false;
   s.attack.ninjaWindows[key]=true;
   const hand=s.players[p].hand;
   if(hand.some(x=>card(x).g2281NinjaK)&&!s.attack.g2281NinjaToken){
    s.attack.g2281NinjaToken=String(s.g2281NinjaSerial=(s.g2281NinjaSerial||0)+1);
    (s.g2281NinjaFrames??={})[s.attack.g2281NinjaToken]=s.attack.ninjaUsed??={};
   }
   const ninjaContext=s.attack.g2281NinjaToken?{g2281NinjaToken:s.attack.g2281NinjaToken}:{};
   const target=s.attack.target;
   const g1232HandDefend=p!==s.active&&s.attack.stage==='effects'&&attacking&&
    !attacking.sealed&&creatures(s,s.active).includes(attacking)&&
    (target==='player'||creatures(s,p).some(x=>x.uid===target&&!x.sealed))
    ?hand.filter(x=>card(x).g1232HandDefend&&!api.handAbilityIgnored(s,x)).map(x=>x.uid):[];
   const remaining=hand.filter(x=>card(x).g2281NinjaK&&!api.handAbilityIgnored(s,x)||card(x).ninjaChange||
    handNinjaStrike(s,p,x)||g1232HandDefend.includes(x.uid)).map(x=>x.uid);
   const zoneRows=ninjaZoneRows2094(s,p);
   if(!remaining.length&&!zoneRows.length)return false;
   put(s,...zoneRows.map(r=>task('ninjaZoneDeclare2094',p,r.cardId,{...r,...ninjaContext})),...(remaining.length?[task('ninjaDeclare',p,hand.find(x=>x.uid===remaining[0]).cardId,{remaining,declared:[],...ninjaContext,
    handVisits:Object.fromEntries(hand.filter(x=>remaining.includes(x.uid)).map(x=>[x.uid,x.zoneSerial||0])),
    ...(g1232HandDefend.length?{g1232HandDefend}:{})})]:[]));
   return true;
  },
  tapped(s,p,x){if(effective(x,s).g1366DG)enqueue(s,p,{uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:task('g1366_DG',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0})});seed.tapped(s,p,x);junior.tapped(s,p,x);six.tapped(s,p,x);if(effective(x,s).tapLoot)enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('optionalLoot',p,x.cardId,{n:2})});},
  leaveSnapshot(s,rows){const doubles=api.departureSnapshot1345(s),deaths=api.departureSnapshot1345(s,true);return {...(doubles?{g1345Departure:doubles}:{}),...(deaths?{g2091Death:deaths}:{}),samurai933:samurai.snapshot933(s,rows),crossDeath:samurai.snapshotCrossDeath(s,rows),photo160:photo160.snapshot(s,rows),utilityResource:utilityResource.snapshot(s),utilityDispectorSeeds:utilityDispectorSeeds.snapshot(s),utilityLightControl:utilityLightControl.snapshot(s),utilityDarkControl:utilityDarkControl.snapshot(s),utilityExpansion:utilityExpansion.snapshot(s,rows),firebird:firebird.snapshot(s),combat:combat.snapshot(s,rows),junior:junior.snapshot(s,rows),continuation:continuation.snapshot(s,rows),environment:environment.snapshot(s),six:six.snapshot(s,rows),shieldPhoto:shieldPhoto.snapshot(s),photo:photo.snapshot(s),phoenix:phoenix.snapshot(s,rows),bolshack:bolshack.snapshot(s,rows),golgy:golgy.snapshot(s,rows),hachi:hachi.leaveSnapshot(s,rows),redzone:redzone.snapshot(s),mado:mado.graveWatchers(s),girls:girls.leaveSnapshot(s,rows),hunter:hunter.leaveSnapshot(s,rows),armored:armored.leaveSnapshot(s,rows),starter:starter.leaveSnapshot(s,rows),kiyo:kiyo.leaveSnapshot(s,rows),mecha:mecha.leaveSnapshot(s,rows)};},
  leaving(s,p,x,enabled=!!effective(x,s).kakuLeave,snapshot,to='grave',destroy=true,destination={}){api.withDeparture1345(s,p,x,snapshot,to,()=>{samurai.leaving933(s,x,to,snapshot?.samurai933);if(to==='grave'&&destroy)samurai.crossedCreatureDestroyed(s,x,snapshot?.crossDeath);if(requested393D.leaving(s,p,x,snapshot,to,destroy))shieldPhoto.firstDestruction(s);photo160.leaving(s,p,x,snapshot?.photo160,to,destroy);utilityResource.leaving(s,p,x,snapshot?.utilityResource,to,destroy);utilityDispectorSeeds.leaving(s,p,x,snapshot?.utilityDispectorSeeds,to,destroy);utilityLightControl.leaving(s,p,x,snapshot?.utilityLightControl,to,destroy);utilityDarkControl.leaving(s,p,x,snapshot?.utilityDarkControl,to,destroy);utilityExpansion.leaving(s,p,x,snapshot?.utilityExpansion,to,destroy);firebird.leaving(s,p,x,snapshot?.firebird,to,destroy);combat.leaving(s,p,x,snapshot?.combat,to,destroy);junior.leaving(s,p,x,snapshot?.junior);continuation.leaving(s,p,x,snapshot?.continuation,to,destroy);environment.leaving(s,p,x,snapshot?.environment,destroy);six.leaving(s,p,x,snapshot?.six,to,destroy,destination);shieldPhoto.leaving(s,p,x,snapshot?.shieldPhoto,to,destroy);photo.leaving(s,p,x,snapshot?.photo,to,destroy);phoenix.leaving(s,p,x,snapshot?.phoenix,to,destroy);bolshack.leaving(s,p,x,snapshot?.bolshack);golgy.leaving(s,p,x,snapshot?.golgy,to,destroy);hachi.leaving(s,p,x,snapshot?.hachi);girls.leaving(s,p,x,snapshot?.girls,to,destroy);kenji.leaving(s,p,x);hunter.leaving(s,p,x,snapshot?.hunter,to,destroy);armored.leaving(s,p,x,snapshot?.armored,to,destroy);starter.leaving(s,p,x,snapshot?.starter||snapshot);kiyo.leaving(s,p,x,snapshot?.kiyo,to);mecha.leaving(s,p,x,snapshot?.mecha);if(s.active!==p&&enabled)enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('optionalLoot',p,x.cardId,{n:1})});},destroy);},
  shieldLeft(s,p,x,group,context2477){requested394.shieldLeft(s,p,x,group);requested393J.shieldLeft(s,p,x,group);photo160.shieldLeft(s,p,x,group);photo159.shieldLeft(s,p,x,group);firebird.shieldLeft(s,p,x);six.shieldLeft(s,p,x,group,context2477);shieldPhoto.shieldLeft(s,p,x);if(group!==null)zard.shieldLeft(s,p,{uid:group});gate.shieldLeft(s,p,x);if(x.faceUp&&card(x).id==='dm26rp1-043'&&!shieldPhoto.shieldAbilitiesMuted(s,p))enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('castleLeave',p,x.cardId)});},
  finishSpell(s,p,inst,spell){const future=spell.g1977Future&&spell.summonOrigin==='hand'&&!api.spellIgnored(s,spell);(s.extSpells??=[]).push({inst,caster:p,spell,...(spell.g2770Execution?{g2770Execution:spell.g2770Execution,g2770Prior:spell.g2770Prior}:{}),...(inst.g2619ForceOwnerGrave?{g2510ForceOwnerGrave:true}:{}),...(spell.summonOrigin==='deck'?{deckOrigin2421:api.deckState2421(s,inst)}:{}),owner:inst.cardOwner??p,to:future?'extra':inst.normalFinish||inst.crystalFinish?'mana':inst.finishTo||'grave',...(future?{g416SelfFinish:true}:{}),crystal:!!inst.crystalFinish});},
  shieldHand(s,p,x,broken=false,{noST=false,gsCount}={}){if(!noST)lionel.shieldHand(s,p,x,broken);gachi.shieldHand(s,p,x);if(!broken)for(let i=gsCount??api.shieldGStrikes(s,p,x);i>0;i--)enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('gsTarget',p,x.cardId,{uid:x.uid})});},
  reverseBreak(s,p,uids){const context=s.breakContext,attacker=context?.reverse?{cardId:context.source}:s.players[s.active].battle.find(x=>x.uid===s.attack?.attacker);if(!attacker||(!context?.reverse&&!effective(attacker,s).reverseBurn))return false;s.breakContext=null;const n=uids.filter(uid=>api.findShield(s.players[p],uid)).length,moved=[];for(const uid of uids){moved.push(...api.moveShield(s,p,uid,'deck',{replacement:true}).map(x=>x.uid));}put(s,task('bottomOrder',p,attacker.cardId,{uids:moved,newCards:true}),task('draw',s.active,attacker.cardId,{n,unreplaceable:true}),task('draw',p,attacker.cardId,{n,unreplaceable:true}));log(s,s.active,'reverseBurn','シールドを手札のかわりに山札の下へ置く（ブレイク数には数えない）',{cardId:attacker.cardId});return true;},
  mainActions(s,p){return [...zero396.mainActions(s,p),...photo167.mainActions(s,p),...photo160.mainActions(s,p),...photo159.mainActions(s,p),...utilityControl.mainActions(s,p),...utilityDispectorSeeds.mainActions(s,p),...utilityRomano.mainActions(s,p),...utilityGuard.mainActions(s,p),...control.mainActions(s,p),...seed.mainActions(s,p),...cyber.mainActions(s,p),...combat.mainActions(s,p),...revisions.mainActions(s,p),...continuation.mainActions(s,p),...original.mainActions(s,p),...champion.mainActions(s,p),...six.mainActions(s,p),...photo.mainActions(s,p),...phoenix.mainActions(s,p),...mado.mainActions(s,p),...bolshack.mainActions(s,p),...golgy.mainActions(s,p),...viride.mainActions(s,p),...hachi.mainActions(s,p),...abyss.mainActions(s,p),...redzone.mainActions(s,p),...girls.mainActions(s,p),...travel.mainActions(s,p),...kenji.mainActions(s,p),...samurai.mainActions(s,p),...gachi.mainActions(s,p),...giant.mainActions(s,p),...armored.mainActions(s,p),...magic.mainActions(s,p),...gran.mainActions(s,p),...gate.mainActions(s,p),...galaxy.mainActions(s,p),...gospel.mainActions(s,p),...starter.mainActions(s,p),...creatures(s,p).filter(x=>effective(x,s).hyperTap&&!x.hyperActive&&creatures(s,p).filter(y=>y.uid!==x.uid&&!y.tapped).length>=Number(effective(x,s).hyperTap)).map(x=>({kind:'hyper',uid:x.uid,cardId:x.cardId,label:card(x).name+(Number(effective(x,s).hyperTap)===2?'をOVERハイパー化する':'をハイパー化する')}))];},
  hyper(s,p,uid){chooseHyperCost(s,p,uid);},finishHyper2536,
  effect:entryTask,
  resolve(s,e){if(e.task)put(s,e.task);},
  actions(s,d){return d.choices.map((x,index)=>({kind:'extended',...(d.task.op==='g9Number'?{number:x.value}:{}),label:x.label,choice:index,score:x.score,...(x.cardId?{cardId:x.cardId}:{})}));},
  step(s,a,d){s.decision=null;api.withEffect(s,d.task.controller??d.task.causedBy??d.task.p,()=>api.withAbilitySource(s,d.task.source,()=>{const value=d.task.op==='g9Number'?a.number:d.choices[a.choice].value;if(!api.virtualPacketChoice2767(s,d.task,value))chosen(s,d.task,value);},d.task.creatureOrigin,d.task.elementOrigin1411,d.task));},
  pendingEscapeSB(s){return s.extTasks?.some(t=>t.escapeSBDeclaration||t.escapeSBResolution);},
  advanceEscapeSB(s){
   const index=s.extTasks?.findIndex(t=>t.escapeSBDeclaration)??-1;
   if(index<0)return false;
   const [t]=s.extTasks.splice(index,1);
   api.withEffect(s,t.controller??t.p,()=>api.withAbilitySource(s,t.source,()=>run(s,t),t.creatureOrigin,t.elementOrigin1411,t));
   return true;
  },
  releaseEscapeSB(s){
   if(!s.extTasks?.some(t=>t.escapeSBResolution))return;
   const tasks=s.extTasks.filter(t=>t.escapeSBResolution);
   s.extTasks=s.extTasks.filter(t=>!t.escapeSBResolution);
   for(const {escapeSBResolution,...t} of tasks)enqueue(s,t.p,{uid:t.uid,source:t.source,effect:'extended',task:t});
  },
  advance(s){if(s.lossEvent||s.judge?.stage==='compare'||s.decision||s.leaving||(s.battleResolution&&!s.battleResolution.gateWait)||!!gameOutcome(s))return;api.ensureExternalConditions2752(s);if(s.decision)return;let n=0;while(s.extTasks?.length&&!s.decision&&!s.leaving&&(!s.battleResolution||s.battleResolution.gateWait)&&!gameOutcome(s)){if(n++>0)break;if(n>200)throw Error('継続効果の処理が長すぎます');const may2461=s.extTasks.findIndex(t=>t.g2461May),replacement=s.extTasks.findIndex(t=>t.op==='g22Replace'&&(s.g22Entries?.length||s.g22Entry));const priority=may2461>=0?may2461:replacement;const t=priority>=0?s.extTasks.splice(priority,1)[0]:s.extTasks.shift();api.withEffect(s,t.controller??t.causedBy??t.p,()=>api.withAbilitySource(s,t.source,()=>run(s,t),t.creatureOrigin,t.elementOrigin1411,t)); }},
  entry(s,p,inst,options={}){requested393D.entry(s,p,inst,options);photo160.entry(s,p,inst,options);photo159.entry(s,p,inst,options);utilityTwinSupport.entry(s,p,inst,options);utilityWaterChain.entry(s,p,inst,options);utilityTop.entry(s,p,inst,options);control.entry(s,p,inst,options);seed.entry(s,p,inst,options);cyber.entry(s,p,inst,options);firebird.entry(s,p,inst,options);combat.entry(s,p,inst,options);junior.entry(s,p,inst,options);original.entry(s,p,inst,options);recommended.entry(s,p,inst,options);six.entry(s,p,inst,options);shieldPhoto.entry(s,p,inst,options);bolshack.entry(s,p,inst,options);bande.entry(s,p,inst,options);golgy.entry(s,p,inst,options);abyss.entry(s,p,inst,options);mado.entry(s,p,inst,options);girls.entry(s,p,inst,options);maruru.entry(s,p,inst,options);grave.entry(s,p,inst,options);travel.entry(s,p,inst,options);lionel.entry(s,p,inst,options);samurai.entry(s,p,inst,options);gachi.entry(s,p,inst,options);giant.entry(s,p,inst,options);hunter.entry(s,p,inst,options);armored.entry(s,p,inst,options);magic.entry(s,p,inst,options);mecha.entry(s,p,inst,options);kiyo.entry(s,p,inst,options);gran.entry(s,p,inst,options);starter.entry(s,p,inst,options);const c=card(inst);if(c.redUntap&&!options.selfMuted&&!api.selfStopped(s,p)&&!api.ignored(s,inst))enqueue(s,p,{uid:inst.uid,source:c.id,effect:'extended',task:task('redUntap',p,c.id,{uid:inst.uid})});if(c.finalRev&&(options.revolution||c.finalRev==='extreme')&&!options.selfMuted&&!api.selfStopped(s,p)&&!api.ignored(s,inst))enqueue(s,p,{uid:inst.uid,source:c.id,effect:'extended',task:task(c.finalRev==='ooparts2588'?'g34_OopartsFinal2588':c.finalRev==='sf2112'?'g34_MiradaSF2112':c.finalRev==='dogiten2403'?'g34_DogitenFinal2403':c.finalRev==='dogiradis1744'?'g34_DogiradisFinal1744':c.finalRev==='extreme'?'g26_Final':c.finalRev==='burst'?'g3_Final':c.finalRev==='dark'?'finalDark':c.finalRev==='nova'?'g8_Final':c.finalRev==='gira'?'g11_Final':'finalLight',p,c.id,{uid:inst.uid})});if(api.isCreature(s,inst)){if(options.execution===false)for(const x of creatures(s,1-p))if(effective(x,s).kakuReturn)enqueue(s,1-p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('kakuReturn',p,x.cardId,{uid:inst.uid})});if(colors(c).length>1)for(const x of creatures(s,p))if(effective(x,s).darkEntryFight&&(!(options.selfMuted||api.selfStopped(s,p))||x.uid!==inst.uid)){const key=x.uid+'@'+(x.incarnation||0);if(s.darkTriggers?.[key]!==s.turn){(s.darkTriggers??={})[key]=s.turn;enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('darkFight',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0})});}}for(const x of creatures(s,1-p))if(effective(x,s).opponentEntryDraw)enqueue(s,1-p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('optionalDrawOne',1-p,x.cardId)});}},
  drawn(s,p,n,turnDraw){photo.drawn(s,p,n);const own=s.players[p],before=own.drawsThisTurn||0;own.drawsThisTurn=before+n;magic.drawn(s,p,before,n);six.drawn676(s,p,n,before,turnDraw);for(let i=0;i<n;i++)if(before+i>=1)for(const x of creatures(s,1-p))if(effective(x,s).drawDiscard)enqueue(s,1-p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('discard',p,x.cardId,{causedBy:1-p,n:1})});},
  end(s){const bottom=[];for(const p of [0,1])for(const x of creatures(s,p))for(const y of layers(x))if(y.uraNinja?.turn===s.turn)bottom.push({player:p,uid:x.uid,source:y.cardId,effect:'extended',task:task('ninjaBottom',p,y.cardId,{uid:y.uid,incarnation:y.uraNinja.incarnation})});return [...requested393D.end(s),...photo160.end(s),...photo159.end(s),...utilityFire.end(s),...utilityMana.end(s),...saga.end(s),...combat.end(s),...firebird.end(s),...continuation.end(s),...environment.end(s),...six.end(s),...shieldPhoto.end(s),...photo.end(s),...phoenix.end(s),...bolshack.end(s),...viride.end(s),...abyss.end(s),...mado.end(s),...girls.end(s),...travel.end(s),...samurai.end(s,s.active),...zard.end(s),...armored.end(s),...mecha.end(s),...gate.end(s),...galaxy.end(s),...bottom,...creatures(s,s.active).filter(x=>effective(x,s).endSameName&&x.tapped).map(x=>({uid:x.uid,source:x.cardId,effect:'extended',task:task('endJagan',s.active,x.cardId,{uid:x.uid})}))];},
  expire(s,when,p){requested393D.expire(s,when,p);requested393J.expire(s,when,p);photo160.expire(s,when,p);photo159.expire(s,when,p);combat.expire(s,when,p);history.expire(s,when,p);continuation.expire(s,when,p);six.expire(s,when,p);bolshack.expire(s,when,p);viride.expire(s,when,p);travel.expire(s,when,p);lionel.expire(s,when,p);samurai.expire(s,when,p);zard.expire(s,when,p);if(when==='end')s.g12NoLose=(s.g12NoLose||[]).filter(x=>x.turn!==s.turn);armored.expire(s,when,p);mecha.expire(s,when,p);if(when==='end')s.g5NextSummons=(s.g5NextSummons||[]).filter(x=>x.turn!==s.turn);for(const l of s.extLimits||[])if(when==='start'&&l.startsPlayer===p)l.active=true;s.extLimits=(s.extLimits||[]).filter(l=>!(when==='end'&&l.kind==='g627AttackCap'&&l.turn===s.turn)&&!(l.expires===when&&l.who===p&&l.active!==false&&(l.afterTurns===undefined||s.players[p].turns>l.afterTurns)));if(when==='start')s.finalUsed=[false,false];for(const own of s.players){if(when==='start'){own.drawsThisTurn=0;own.brokenThisTurn=0;own.discardedThisTurn=false;}for(const x of own.battle){x.powerModifiers=(x.powerModifiers||[]).filter(l=>!(when==='end'&&l.kind==='g627AttackCap'&&l.turn===s.turn)&&!(l.expires===when&&l.who===p));if(when==='start'&&own===s.players[p]){delete x.hyperActive;delete x.justDiverActive;}}}},
 };
}
