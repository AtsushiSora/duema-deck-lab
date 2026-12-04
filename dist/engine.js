import {godEdges2285,godComponents2285} from './central-god-links.js';
import {cleanDeckArt} from './card-printings.js';
import {strikeBackVariants2097,strikeBackPayment2097} from './strikeback2097-rules.js?v=0.722.33-tabletop-20261130';
import {trackManaOrigins1653,noteZone1653,deckState2421,manaState2144,removedZone1653,manaOrigins1653,graveState2088,observeGraveExits2089} from './mana-origin1653.js?v=0.722.33-tabletop-20261130';
import {overdriveEntry1439} from './overdrive1439-rules.js?v=0.722.33-tabletop-20261130';
import {borrowedAttackAbilities} from './borrowed-attack-abilities.js';
import {replacementSacrifices} from './kenji-rules.js?v=0.722.33-tabletop-20261130';
import {decorateSurvivor406} from './survivor-rules.js?v=0.722.3';
import {inheritSoul404} from './super-soul.js?v=0.722.33-tabletop-20261130';
import {wdDefinition393,copiedDefinition393} from './requested393-joker-rules.js?v=0.722.33-tabletop-20261130';
import {displayTurn,completeDisplayTurn} from './turn-count.js';
export {displayTurn} from './turn-count.js';
import {ADVANCE,deckFormat,sameDeckFormat,extraDeckErrors,extraDeckZone,EXTRA_DECK_ZONES} from './deck-format.js';
import {deckCopyLimit} from './historical-regulations.js?v=0.98.0';
import {CHALLENGER_IDS,chooseHeroDraw,chooseHeroOpening} from './hero-draw.js?v=0.722.3';
import {shieldCards,shieldGroup,findShield,attachShield,detachShieldCard} from './shield-state.js';
import {sinActions1432,sinReduction1432} from './aura1432-rules.js?v=0.722.3';
import {buzzAdditional1411,tunePayment1411,buzzEntry1411,buzzVariants1411} from './requested1411-rules.js?v=0.722.33-tabletop-20261130';
import {createExtendedRules} from './extended-rules.js?v=0.722.33-tabletop-20261130';
import {createStrategicAI} from './strategic-ai.js?v=0.722.33-tabletop-20261130';
// Supported-card rules engine. No strength-based or precomputed win rates.
export const RULE_VERSION='総合ルール 1.53 / 対応カード版 0.227';
export const ENGINE_VERSION='0.604.20';
export const AI_VERSION='2.3.441';
const EFFECTS=new Set(['champion','environment','recommended','sixPhoto','phoenixProjectGod2231','ramp1','ramp2','discard','teamBuff','optionalDraw','drawUpTo3','searchCreature','tap','tapTwo','buff','unblock','bounce','destroySmall','destroyUntapped','draw2','destroy','manaRemoval','tapAll','discardAll','bounceOptional','bounceSmall','bounceBlockers','dragonRamp2','ramp2Return1','optionalRamp4Return2','purgeNonDragonMana','fightOptional','destroyWeakerLimitNextTurn','shieldTop1','deployMulticolor7','superheroSweep','destroyBattleCard3','destroyBattleCard2','jadowShield','vamBounce','goodEvil','aterModes','jaganRevive','reverseLock','urEvolve','muteLoot','tensaiLoot','graveRecycle','destroyMin','vtBounce','miradaCast','spellLock','miracleDraw','serpentModal','icicleModes','mirageModes','judgeDraw','maryRevive','darknessModes','fumiModes','brainSlash','charonReset','jennySacrifice','inspectDiscard','gospelRecover','dolsuzakuTurn','frozenCarnival','finalStop','oriotisJudge','nextSummonSpeed','tripleMode','sirenMana','courageMode','burningLoot','lastDragonFlame','destroy6000','masterGGGLoot','untapTwoMana','fairyDiscard6000','graveShuffle','permitManaSummon','wellkius','mikadoreo','sheva','rudolf','saiphogate','heavensGate','stargaze','bambooRamp','sharappu','fairyPower','takeback','hugePlan','shakoRecycle','naturalGo','herculesRecycle','jurassicHowl','corenReveal','plantRamp','sonicMana','jumboReveal','granRamp','kiyonagaReveal','gohaten','zenonRamp','wiseShutter','dokiBounce','minogamiRecover','hazardPact','fortress','casablancaBounce','sheketDraw','petrovaProtect','bojiMill','dranEntry','goldShield','c0braRevive','mechaDraw','ameliaShield','mechaMinus','goryuShield','magicNapo','magicSmallDestroy','magicIgnore','magicNumberLock','magicFire','magicKaraku','magicHime','magicBounce','magicPeecap','magicDraw','armoredBaku','armoredValkyria','armoredVal','armoredMonster','hunterMekraid','hunterBambi','hunterSweep4','hunterSweep2','hunterVictory','hunterMana','hunterDraw','zardCast','dogiRamp','dolfSweep','damdRemove','fiveModes','dragonSign','aquaReveal','bossDeploy','dedoAllocate','fireAllocate','fairyMiracle','babaBottom','cycleEntry','jaougaShields','katsuLook','reverseMinus','jaoumon','fortuneRamp','giantHeavy','giantLake','giantTouch','giantYuki','giantSpace','giantSineraria','giantFirefly','gachiRobo','gachiCambiare','gachiFight','gachiMystery','gachiNicol','gachiBigBang','gachiMagrul','gachiRice','gachiGuignol','samuraiBui','samuraiMusashi','samuraiMekraid','samuraiFlash','lionelPeace','lionelRune','lionelHeart','lionelSlotton','lionelAQ','lionelKorail','lionelGera','lionelSong','lionelStar','kenjiCrymax','kenjiDida','kenjiMill','kenjiPlan','kenjiHeart','travelJourney','travelAfro','travelKatsura','travelPrison','travelRevZero','travelG3','travelZero','travelHelt','travelOra','travelChicken','graveGT','graveObuza','graveKaibyaku','graveUra','graveAbaku','graveLoot','graveDoor','graveMinus4','maruruOrugate','maruruKiinary','maruruWatch','maruruBunker','maruruSky','girlsDaiou','girlsSavak','girlsZeos','girlsTry','girlsMega','girlsGyai','girlsArshu','girlsRupia','madoNothing','madoAirvo','madoBarred','madoGon','madoBlood','madoBock','madoCombat','madoDollar','madoDraw','madoShuno','madoGokusatsu','madoGyap','redBlack','redMax','redRoyal','redCircle','redClock','redGareck','abyssJaga','abyssSis','abyssMurder','abyssMakua','abyssMill','abyssMek','abyssSeal','abyssBella','hachiRedZ','hachiStorm','hachiFight','hachiForbidden','hachiShibire','hachiPower','hachiSSD','virideEver','golgyEntry','golgyKohaku','golgyBig','golgyShield','golgyHerc','golgyWest','golgyGin','golgyBlueprint','golgyJasmine','bandeRadio','bandePizza','bandeDecision','bandeDagra','bandeBalance','bandeSeal','bandeTaka','madoZadan','madoMaou','madoNameless','madoJaw','madoGride','madoFunz','madoVoga','madoLab','madoTin','bolBaro','bolBT','bolAgony','bolLoot','bolMol','bolLand','bolJura','bolDuel','bolBird','phoenixFel','phoenixGate','phoenixMetal','phoenixReverse','phoenixRecover','phoenixXeno','phoenixLoot','phoenixAbu','phoenixHeavy','phoenixOriginalMetal','phoenixMill','phoenixReload','phoenixOni','kenjiMysteryCube','kenjiCocoon','kenjiPanda','kenjiJaouga8','shieldDogi','shieldResolve','shieldBounce','shieldD4','shieldMirror','shieldMirrorSpell','shieldParfe','shieldDeka','shieldFaceTop']);
let catalogue=new Map();
const borrowedDefinition1370=new WeakMap();
const standardDDD495=c=>['creature','spell','seed'].includes(c.type)&&!c.evolution&&Number.isSafeInteger(c.ddd?.cost)&&c.ddd.cost>0&&Object.keys(c.ddd).length===2&&Array.isArray(c.ddd.civilizations)&&c.ddd.civilizations.length>0&&c.ddd.civilizations.length<=c.ddd.cost&&new Set(c.ddd.civilizations).size===c.ddd.civilizations.length&&c.ddd.civilizations.every(v=>['光','水','闇','火','自然'].includes(v));
export function setCards(cards){for(const c of cards){if(c.effect&&!EFFECTS.has(c.effect))throw Error('未実装の効果です：'+c.effect);if(c.breaker!=null&&![2,3,4,6,'∞'].includes(c.breaker)&&!(c.breaker===13&&c.g202TabooBreaker===true)&&!(c.breaker===0&&c.g471NullBreaker===true))throw Error('未実装のブレイカーです');if(c.evolution&&c.exLife&&c.ultraEvolution!==20&&!c.g34EvoExLife)throw Error('進化EXライフは未対応です');if(c.evolution&&c.trigger&&!c.g32EvoTrigger)throw Error('進化S・トリガーは未対応です');if(c.costReduction&&!['opponentMulticolorMana3','ownFourDragonsMana3','ownFiveLightFireMana3','allCreatures'].includes(c.costReduction))throw Error('未実装のコスト軽減です');for(const key of ['dragonEntryTap','attackDragonReveal','exLife','zRush','shieldEntryTapLock','soulShieldGuard','attackJudge','stopSelfEntryAttack','gNeo','dream','g401ShieldSaver','g423OriginMana','g826OriginSpellMana','multiAssault','manaSummon','entryGate','manaGuard','machFighter','ignoreSmall','gaia'])if(c[key]!=null&&c[key]!==true&&!(key==='attackJudge'&&c[key]==='draw'))throw Error('未実装の能力です：'+key);}for(const c of cards)if(c.g471NullBreaker!=null&&(c.type!=='creature'||c.g471NullBreaker!==true||c.breaker!==0))throw Error('未実装のヌル・ブレイカーです');for(const c of cards)if(c.g434CrystalSoul!=null&&!(c.type==='creature'&&[2,3].includes(c.g434CrystalSoul)||c.type==='spell'&&c.g434CrystalSoul===3))throw Error('未実装の水晶ソウルです');for(const c of cards)if(c.hyper&&(!(c.zRush||c.hyperTap)||!Number.isFinite(c.hyper.power)||(c.hyper.breaker!=null&&![2,3,4,'∞'].includes(c.hyper.breaker))||Object.keys(c.hyper).some(k=>!['power','blocker','breaker','spellLockMaxCost','stopEntryAttack','attackExecuteHand','drawDiscard','reverseBurn','manaOnce','blazeLoot','engelsProtect','petrovaAttack','machFighter','g28ManaEnd','g32DemonOnce','g34HLock','g35Venom','g35Dogi','g35Mobius','g38Revive','g38Plaisir','g172Death','trueEscape','g189BattleWin','g252WinWatch','g1929UnpaidEntry','g1929DoubleDraw','g431AttackMe','g188Tapped','g781ReleaseAll','g174End','g34Attack','g559Blocked','g290SummonAura','g208Auras','g252AttackWatch','g633DoubleBreaker','g2534GraveSaver','g303DeathWatch','slayer','speedAttacker','untargetable','g403Bloom','noPlayerAttack','g206NoBlock','guardman','g1200ShieldStrikeRace','g1231DoubleAttack','g1681LossDestroy','worldBreaker','g224ForceAttack','g1245HandSpellRecast'].includes(k))))throw Error('未実装のハイパーモードです');for(const c of cards)if(c.hyper?.g303DeathWatch&&(c.hyper.g303DeathWatch.g2536Once!==true||c.hyper.g303DeathWatch.self!==true||Object.keys(c.hyper.g303DeathWatch).some(k=>!['g2536Once','self','defs'].includes(k))))throw Error('未実装のハイパー破壊監視です');for(const c of cards)if(c.hyper?.g2534GraveSaver&&(c.hyper.g2534GraveSaver.n!==3||c.hyper.g2534GraveSaver.once!==true||Object.keys(c.hyper.g2534GraveSaver).some(k=>!['n','once'].includes(k))))throw Error('未実装のハイパー墓地置換です');for(const c of cards){if(c.hyper?.worldBreaker!==undefined&&c.hyper.worldBreaker!==true)throw Error('未実装のハイパー・ブレイカーです');if(c.hyper?.g224ForceAttack&&(c.hyper.g224ForceAttack.owner!=='opponent'||Object.keys(c.hyper.g224ForceAttack).length!==1))throw Error('未実装のハイパー攻撃強制です');}for(const c of cards)if(c.spellFace&&!(c.spellFace.type==='spell'&&EFFECTS.has(c.spellFace.effect)&&Number.isFinite(c.spellFace.cost)&&Array.isArray(c.spellFace.civilizations||String(c.spellFace.civ).split('/'))&&(!c.spellFace.charger||c.spellFace.effect==='judgeDraw')))throw Error('未実装のツインパクトです');for(const c of cards){if(c.neoEvolution&&!(c.gr&&JSON.stringify(c.neoEvolution)==='{"g1428Gr":true}')&&JSON.stringify(c.neoEvolution)!=='{"all":[{"civilization":"光"},{"g1806CurrentCost":9}]}'&&(!c.neoEvolution.any||![1,2,3].includes(c.neoEvolution.any.length)||c.neoEvolution.any.some(x=>Object.keys(x).length!==1||!(['光','水','闇','火','自然'].includes(x.civilization)||['ドラゴン','アビス'].includes(x.category)||x.creature===true||x.g1936Text==='ジャンケン'||x.multicolor===true||['ジョーカーズ','レクスターズ','リキッド・ピープル'].includes(x.race)||x.nameIncludes==='ケングレンオー'||x.nameExcludes==='・'))))throw Error('未実装のNEO進化です');if(c.neoEvolution&&c.evolution)throw Error('進化形式が重複しています');if(c.ddd&&!(standardDDD495(c)||(c.type==='creature'&&c.neoEvolution&&c.gNeo&&c.ddd.graveBottom===13&&Object.keys(c.ddd).length===1)||(c.type==='creature'&&c.neoEvolution&&c.ddd.cost===3&&JSON.stringify(c.ddd.civilizations)==='["光"]'&&Object.keys(c.ddd).length===2)||(c.type==='creature'&&c.ddd.discardColor==='火'&&Object.keys(c.ddd).length===1)||(c.g320Next&&c.ddd.cost===4&&JSON.stringify(c.ddd.civilizations)==='["光","水","自然"]'&&Object.keys(c.ddd).length===2)||(c.ddd.cost===3&&JSON.stringify(c.ddd.civilizations)==='["光","火"]'&&Object.keys(c.ddd).length===2)||(c.neoEvolution&&c.g167Danger&&c.ddd.cost===5&&c.ddd.fromGrave===true&&Object.keys(c.ddd).length===2)||(c.neoEvolution&&(([4,7].includes(c.ddd.cost)&&Object.keys(c.ddd).length===1)||(c.ddd.cost===8&&c.ddd.attackDiscount===true&&Object.keys(c.ddd).length===2)))||(c.g49Red&&c.ddd.cost===4&&JSON.stringify(c.ddd.civilizations)==='["火","火"]'||c.neoEvolution&&c.ddd.cost===2&&JSON.stringify(c.ddd.civilizations)==='["自然","自然"]'&&Object.keys(c.ddd).length===2)||(c.g2557NoEnemyDeckEntry&&c.neoEvolution&&c.ddd.cost===2&&JSON.stringify(c.ddd.civilizations)==='["光","光"]'&&Object.keys(c.ddd).length===2)||(c.type==='spell'&&c.ddd.cost===5&&c.ddd.fromMana===true&&Object.keys(c.ddd).length===2)))throw Error('未実装のD・D・Dです');if(c.mugenCrime!=null&&![1,2,3,4,5].includes(c.mugenCrime))throw Error('未実装のムゲンクライムです');}catalogue=new Map([...cards.flatMap(c=>[[c.id,c],...(c.startCard?.parts||[]).map(part=>[part.id,part])]),[FACE_DOWN.id,FACE_DOWN],[SEAL_CARD.id,SEAL_CARD]]);}
const SEAL_CARD={id:'face-down-seal',name:'裏向きの封印',type:'seal',cost:0,power:0,civ:'',civilizations:[],race:'',manaValue:0};
const FACE_DOWN={id:'face-down-mana',name:'裏向きのマナ',type:'unknown',cost:0,power:0,race:'',civ:'',civilizations:[],manaValue:1};
export const copySource=(original,reference)=>'ability-copy:'+encodeURIComponent(original)+':'+encodeURIComponent(reference);
// A rules action may read printed definitions by ID, including during nested spells.
// Bind the game only for synchronous rules evaluation; catalogue and deck data stay printed.
let civilizationContext1363;
function withCivilizationContext1363(s,resolve){
 const previous=civilizationContext1363;
 civilizationContext1363=s;
 try{return resolve();}
 finally{civilizationContext1363=previous;}
}
function withoutCivilizations1363(c){
 if(!c||c===FACE_DOWN||c===SEAL_CARD)return c;
 return {...c,civ:'ゼロ',civilizations:[],manaValue:manaValue(c),
  ...(c.g568PaymentColors?{g568PaymentColors:c.g1439TextColors||[]}:{}),
  ...(c.spellFace?{spellFace:withoutCivilizations1363(c.spellFace)}:{}),
  ...(c.g393JWDFaces?{g393JWDFaces:c.g393JWDFaces.map(withoutCivilizations1363)}:{})};
}
export function card(id){
 const printed=printedCard1363(id),raw=overdriveEntry1439(printed,typeof id==='string'?0:id?.g1439PaidMask||0),s=civilizationContext1363;
 const chosenNames=typeof id==='object'&&id?[id,...(id.godLinks||[])].flatMap(x=>x.g2466ChosenName?[x.g2466ChosenName]:[]):[];
 const named=chosenNames.length?{...raw,additionalNames:[...new Set([...(raw.additionalNames||[]),...chosenNames])]}:raw;
 const c=s?.g1363JoePlayed&&joeOrder1363(s)!==null?withoutCivilizations1363(named):named;
 // Zone consumers must see the physical grave card's current spell colors, while
 // definition-by-ID reads and cards outside this game retain their printed data.
 if(s&&typeof id!=='string'&&id?.uid){const p=s.players.findIndex(own=>own.grave.includes(id));if(p>=0)return graveSpellColors2458(s,p,id,c);}
 return c;
}
function graveSpellColors2458(s,p,inst,c){
 if(!c||inst.faceDown||inst.sealed||!playFaces(c).some(f=>f.type==='spell'))return c;
 const joe=joeOrder1363(s);
 if(!s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&printedCard1363(x).g2458Goldonov&&colorEffectAfter1363(joe,x)&&!abilitiesIgnored(s,x)))return c;
 const dark=f=>f?.type==='spell'?{...f,civilizations:[...new Set([...civilizations(f),'闇'])],civ:[...new Set([...civilizations(f),'闇'])].join('/'),manaValue:manaValue(f)}:f;
 return {...dark(c),...(c.spellFace?{spellFace:dark(c.spellFace)}:{})};
}
function printedCard1363(id){
 if(typeof id!=='string'&&id?.g50KingFace){const c=printedCard1363(id.g50KingDefinition||id.cardId);return {...c.g50KingFace,id:id.cardId,limit:c.limit};}
 if(typeof id!=='string'&&id?.sealOf)return SEAL_CARD;
 if(typeof id!=='string'&&id?.faceDown)return id.g2186ManaColors?{...FACE_DOWN,g2186ManaColors:id.g2186ManaColors}:FACE_DOWN;
 if(typeof id!=='string'&&id?.sealed){const c=printedCard1363(id.cardId);return {id:c.id,name:c.name,type:'ignored',cost:Infinity,power:0,civ:'',civilizations:[],race:'',limit:c.limit};}
 if(typeof id!=='string'&&id?.g1357Copies?.length)return id.g1357Copies.at(-1).definition;
 if(typeof id!=='string'&&id?.godLinks?.length){
  const defs=[id,...id.godLinks].map(x=>printedCard1363(x.cardId)),base={...defs[0]};
  const union=key=>[...new Set(defs.flatMap(c=>key==='civilizations'?civilizations(c):String(c[key]||'').split('/')))];
  for(const c of defs)for(const [k,v] of Object.entries(c))if(v===true)base[k]=true;
  const completeHdm=['heavy','death','metal'].every(role=>defs.some(c=>c.g1334God===role));
  const breaker=completeHdm?'∞':Math.max(...defs.map(c=>c.g1922LinkedBreaker||c.g1081LinkedQuadBreaker?c.g1922LinkedBreaker||4:c.g1334God==='metal'?3:c.g1079LinkedDoubleBreaker?2:Number(c.breaker)||(c.breaker===0?0:1)));
  return {...base,...(defs.some(c=>c.g2527SvaLoss)?{g2527GodCountPowers:defs.flatMap(c=>c.g207CountPower?[c.g207CountPower]:[]),g207CountPower:undefined}:{}),...(defs.some(c=>c.g31God==='central'&&c.g290SummonAura)?{g290SummonAura:undefined,g349SummonAuras:defs.flatMap(c=>[...(c.g290SummonAura?[c.g290SummonAura]:[]),...(c.g349SummonAuras||[])])}:{}),...Object.assign({},...defs.map(c=>c.g1964LinkedGrants||{})),...(defs.some(c=>c.g1965GodColorProtection)?{g1965GodColorProtection:[...new Set(defs.flatMap(c=>c.g1965GodColorProtection||[]))]}:{}),name:defs.map(c=>c.name).join('＋'),cost:defs.reduce((n,c)=>n+costValue(c),0),
   power:defs.reduce((n,c)=>n+numeric(c.power),0),...(defs.some(c=>c.g2208GodAura)?{g205Aura:defs.flatMap(c=>c.g205Aura?Array.isArray(c.g205Aura)?c.g205Aura:[c.g205Aura]:[])}:{}),civilizations:union('civilizations'),civ:union('civilizations').join('/'),
   race:union('race').join('/'),g31GodHeavy:defs.some(c=>c.g1334God==='heavy'||c.id==='dmex17-033'),
   breaker:breaker===1?undefined:breaker,...(defs.some(c=>c.g1922LinkedPlayerAttack)?{noPlayerAttack:defs.some(c=>c.noPlayerAttack&&!c.g1922LinkedPlayerAttack)}:{}),...(completeHdm||defs.some(c=>c.g1866LinkedUntargetable)?{untargetable:true}:{}),...((base.g1079LinkedAttackBonus||defs.some(c=>c.g1921LinkedAttackBonus||c.g2229AttackBonus))?{attackBonus:(base.attackBonus||0)+(base.g1079LinkedAttackBonus?4000:0)+defs.reduce((n,c)=>n+(c.g1921LinkedAttackBonus||0),0)+defs.filter(c=>c.g2229AttackBonus).length*2000*(defs.length-1)}:{}),...(defs.some(c=>c.g2229ExtraBreak)?{extraBreak:(base.extraBreak||0)+defs.length-1}:{})};
 }
 const key=typeof id==='string'?id:id?.cardId,base=catalogue.get(key);if(base?.g39Verde&&typeof id!=='string'&&id.g39GraveColors)return {...base,civilizations:['光','水','闇','火','自然'],civ:'光/水/闇/火/自然',g39InGrave:true};if(base){
  if(typeof id==='string')return base;
  if(id.startFlipped&&base.startCard?.back)return {...base,...base.startCard.back};
  if(id.g2387Field&&base.g2387Fortress)return {...base,...base.g2387Fortress};
  if(id.dragheartFlipped&&base.dragheartBack)return {...base,...base.dragheartBack};
  if(id.psychicLinks?.length)return {...base.g1355LinkedFace,id:base.id,limit:base.limit,...(base.g2381WorldCell?{dragheart:true}:base.g1367Duelmate?{g1367Duelmate:true}:{psychic:true}),manaValue:0};
  if(id.psychicCell&&base.g1355LinkedFace)return {
   id:base.id,name:base.g1355LinkedFace.name,type:'cell',cost:0,power:0,race:'',
   civilizations:base.g1355LinkedFace.civilizations,civ:base.g1355LinkedFace.civ,...(base.g2381WorldCell?{dragheart:true}:base.g1367Duelmate?{g1367Duelmate:true}:{psychic:true}),manaValue:0
  };
  const definition=id.g1085Awakened&&base.g1085Back?{...base,...base.g1085Back,g1085AwakenOnWin:false}:base.g393JWDFaces?wdDefinition393(id,base):base;
  const result=id.g393JCopies?.length?copiedDefinition393(id,definition,printedCard1363):definition;return id.g2186ManaColors?{...result,g2186ManaColors:id.g2186ManaColors}:result;
 }if(!key?.startsWith('ability-copy:')||key.length>4096)return base;
 const parts=key.split(':');if(parts.length!==3)return undefined;
 try{const source=printedCard1363(decodeURIComponent(parts[1])),reference=printedCard1363(decodeURIComponent(parts[2]));if(!source||!reference)return undefined;return {...source,...Object.fromEntries(['name','cost','printedCost','civ','civilizations','power','race','type'].map(k=>[k,reference[k]])),id:key,copyOf:source.id,referenceId:reference.id};}catch{return undefined;}
}
export const numeric=value=>value==='∞'?Infinity:Number(value);
const rulesCost=c=>c.type==='cell'||c.forbiddenCore?0:(c.startCard||c.ritual)&&c.cost==null?NaN:c.cost;
export const costValue=c=>numeric(rulesCost(c));
function copyCreature1357(s,p,host,target,thisTurn=false){
 // Only the target's copiable characteristics survive a change of identity.
 // Attachments, counters, choices, and the physical card remain separate.
 const definition=structuredClone(printedCard1363(target.g393JCopies?.length?{...target,g393JCopies:null}:target));
 (host.g1357Copies??=[]).push({definition,evolution:isEvolution(target),appliedTurn:s.turn,
  ...(thisTurn?{expiresTurn:s.turn}:{expiresPlayer:1-p}),
  order:s.g1357CopyOrder=(s.g1357CopyOrder||0)+1,
  ...(grantsCivilizations1363(definition)?{g1363ColorOrder:nextColorOrder1363(s)}:{})});
 log(s,p,'copy',card(host.cardId).name+'が'+definition.name+'になる',{cardId:host.cardId,uid:host.uid});
}
// Preserve each connected subunit when an Origin God linking the groups leaves.
function chainComponents2229(parts,order){
 const groups=[],remaining=new Set(parts),position=x=>order.indexOf(x.uid);
 for(const first of parts){if(!remaining.delete(first))continue;const group=[first];
  for(let i=0;i<group.length;i++)for(const x of [...remaining])if(Math.abs(position(group[i])-position(x))===1){remaining.delete(x);group.push(x);}
  groups.push(group);
 }
 return groups;
}
// Rule804.4: unlinking to one survivor preserves the same creature identity.
function followGodPowerSource2234(s,p,old,next){
 const compares=t=>['TargetBelowSource692','g34_TargetBelowSource692'].includes(t.op)||t.defs?.some(compares)||t.elseDefs?.some(compares);
 const entries=[...(s.pendingEffects||[]),...(s.triggers?.entries||[]),...(s.judge?.deferredEffects||[])];
 for(const entry of entries){const t=entry.task;if(t?.p===p&&t.uid===old.uid&&(t.incarnation||0)===(old.incarnation||0)&&compares(t)){
  t.uid=next.uid;t.incarnation=next.incarnation||0;
  if(entry.uid===old.uid){entry.uid=next.uid;entry.incarnation=next.incarnation||0;}
 }}
 for(const t of s.extTasks||[])if(t.p===p&&t.uid===old.uid&&(t.incarnation||0)===(old.incarnation||0)&&compares(t)){t.uid=next.uid;t.incarnation=next.incarnation||0;}
}
function gridComponents1966(parts){
 const groups=[],remaining=new Set(parts);
 for(const first of parts){if(!remaining.delete(first))continue;const group=[first];
  for(let i=0;i<group.length;i++)for(const x of [...remaining]){
   const a=card(group[i].cardId).g1859GodGrid.position,b=card(x.cardId).g1859GodGrid.position;
   if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1){remaining.delete(x);group.push(x);}
  }
  groups.push(group);
 }
 return groups;
}
function splitCopiedGod1357(s,p,x,namedOnly=false){
 if(namedOnly&&x.g2285GodEdges){
  const pieces=[x,...x.godLinks],graph=godEdges2285(x,card),own=s.players[p],attack=s.attack?.attacker===x.uid;
  const ignored=pieces.filter(part=>{const probe={...part,godLinks:undefined},state={...s,players:s.players.map((q,who)=>who===p?{...q,battle:[...q.battle.filter(y=>y!==x),probe]}:q)};return rawAtariNamed1964(state,probe);}).map(y=>y.uid);
  const valid=graph.filter(e=>!e.some(uid=>ignored.includes(uid))),groups=godComponents2285(pieces,valid);if(groups.length===1)return;
  const state=Object.fromEntries(psychicLinkCombatKeys.filter(k=>k!=='entered'&&x[k]!==undefined).map(k=>[k,structuredClone(x[k])]));
  remove(own.battle,x.uid);for(const part of pieces){delete part.godLinks;delete part.g2285GodEdges;}
  const roots=[];for(const group of groups){const root=group[0];if(root!==x){Object.assign(root,structuredClone(state));extra.inherit(s,x,root,true);}if(group.length>1){root.godLinks=group.slice(1);root.g2285GodEdges=valid.filter(e=>e.every(uid=>group.some(y=>y.uid===uid)));}roots.push(root);}
  own.battle.push(...roots);if(s.attack)for(const key of ['attacker','target','blockUid'])if(s.attack[key]===x.uid)s.attack[key]=roots[0].uid;
  if(attack)extra.put(s,extra.task('g31_CentralAttack2285',p,x.cardId,{refs:pieces.map(y=>y.uid),provisional:s.attack.attacker}));
  return;
 }
 const central2285=!!x.g2285GodEdges;delete x.g2285GodEdges;
 // One copy effect covers the linked creature. Both parts inherit it when
 // the resulting characteristics make their link invalid (QA 40889).
 const parts=x.godLinks;
 delete x.godLinks;
 for(const part of parts){
  for(const key of psychicLinkCombatKeys.filter(k=>!central2285||k!=='entered'))
   if(x[key]===undefined)delete part[key];else part[key]=structuredClone(x[key]);
  extra.inherit(s,x,part,true);
 }
 const units=s.players[p].battle;
 units.splice(units.indexOf(x)+1,0,...parts);
}
function rawTravelIgnored(s,x){return !!s&&(s.extLimits||[]).some(l=>l.kind==='travelIgnore'&&x.g14IgnoreScopes?.includes(l.scope));}
function travelIgnored(s,x){return rawTravelIgnored(s,x)&&!genmuActive(s);}
function rawNumberIgnored(s,x){return !!s&&(s.extLimits||[]).some(l=>l.kind==='numberIgnore'&&x.g9IgnoreScopes?.includes(l.scope)&&costValue(card(x))===(l.cost==='∞'?Infinity:l.cost));}
const aceColor=c=>c.aceCivilization??(c.natureAce4?'自然':null);
function rawSixCreature(s,x){const c=card(x);if(c.type!=='creature')return false;if(!aceColor(c))return true;const p=s?.players.findIndex(p=>p.battle.some(y=>y.uid===x.uid));return p>=0&&(!!x.aceIgnored||aceElements(s,p,aceColor(c))>=4);}
function rawSixMute(s,x){
 const limits=s?.extLimits||[];
 if(!limits.some(l=>l.kind==='g34Mute')||!rawSixCreature(s,x))return false;
 const p=s.players.findIndex(p=>p.battle.some(y=>y.uid===x.uid));
 return p>=0&&limits.some(l=>l.kind==='g34Mute'&&(l.g1736TargetRef?
  layers(x).some(y=>y.uid===l.g1736TargetRef.uid&&(y.incarnation||0)===l.g1736TargetRef.incarnation):l.player===p));
}
function rawSixNamed(s,x){
 if(!s)return false;
 if(!s.players.some(p=>p.battle.some(y=>y.g34ChosenName))||!rawSixCreature(s,x))return false;
 const p=s.players.findIndex(owner=>owner.battle.includes(x));
 const identity=p>=0?extra.gearIdentity(s,p,x,card(x)):card(x);
 const names=[identity.name,...(identity.additionalNames||[])];
 const sourceMatches=y=>!y.sealed&&names.includes(y.g34ChosenName)&&card(y).g34Role==='emotional';
 if(!s.players.some(p=>p.battle.some(sourceMatches)))return false;
 const monoMasked=s.players.some(p=>p.battle.some(y=>card(y).g32Momo&&y.g35Ignored!==s.turn&&!rawNumberIgnored(s,y)&&!rawTravelIgnored(s,y)&&!rawSixMute(s,y)));
 return s.players.some(p=>p.battle.some(y=>sourceMatches(y)&&!rawSixMute(s,y)&&!rawNumberIgnored(s,y)&&!rawTravelIgnored(s,y)&&!(monoMasked&&civilizations(card(y)).length<=1)));
}
const atariReading1964=new Set();
const nameKey1964=name=>String(name||'').normalize('NFKC').replace(/\s/g,'');
function creatureName1964(c){return c.spellFrontName||(c.spellFace?c.name.slice(0,-c.spellFace.name.length).replace(/[\s/／]+$/,''):c.name);}
function rawAtariNamed1964(s,x){
 if(!s||atariReading1964.has(x)||!s.players.some(own=>own.battle.some(y=>card(y).g1964Atari&&y.g34ChosenName))||
  !s.players.some(own=>own.battle.includes(x))||!rawSixCreature(s,x))return false;
 atariReading1964.add(x);
 try{
  const p=s.players.findIndex(own=>own.battle.includes(x)),identity=extra.gearIdentity(s,p,x,card(x)),
   names=new Set([creatureName1964(identity),...(identity.additionalNames||[]),
    ...[x,...(x.godLinks||[])].map(y=>creatureName1964(card({...y,godLinks:[]})))].map(nameKey1964));
  const monoMasked=s.players.some(own=>own.battle.some(y=>card(y).g32Momo&&y.g35Ignored!==s.turn&&
   !rawNumberIgnored(s,y)&&!rawTravelIgnored(s,y)&&!rawSixMute(s,y)));
  return s.players.some(own=>own.battle.some(y=>card(y).g1964Atari&&!y.sealed&&!y.faceDown&&
   y.g35Ignored!==s.turn&&names.has(nameKey1964(y.g34ChosenName))&&!rawSixMute(s,y)&&!rawSixNamed(s,y)&&
   !rawNumberIgnored(s,y)&&!rawTravelIgnored(s,y)&&!(monoMasked&&civilizations(card(y)).length<=1)&&
   !(costValue(card(y))<=5&&genmuActive(s))));
 }finally{atariReading1964.delete(x);}
}
export function momoActive(s){return !!s?.players.some(p=>p.battle.some(x=>card(x).g32Momo&&x.g35Ignored!==s.turn&&!rawNumberIgnored(s,x)&&!rawTravelIgnored(s,x)&&!rawSixMute(s,x)&&!rawSixNamed(s,x)&&!rawAtariNamed1964(s,x)));}
export function genmuActive(s){return !!s?.players.some(p=>p.battle.some(x=>card(x).ignoreSmall&&!rawNumberIgnored(s,x)&&!rawTravelIgnored(s,x)&&!rawAtariNamed1964(s,x)));}
export function numberIgnored(s,x){return rawNumberIgnored(s,x)&&!genmuActive(s);}
const checkingJoe1363=new WeakSet();
function joeOrder1363(s){
 if(!s?.g1363JoePlayed||checkingJoe1363.has(s))return null;
 checkingJoe1363.add(s);
 try{
  const stars=s.players.flatMap(p=>p.battle.filter(x=>!x.faceDown&&!x.sealed&&
   printedCard1363(x).g1363JoeStar&&!abilitiesIgnoredBeforeCivilization920(s,x)));
  return stars.length?Math.max(...stars.map(x=>x.g1363ColorOrder??0)):null;
 }finally{checkingJoe1363.delete(s);}
}
function grantsCivilizations1363(c){
 return c.g1822CrystalManaColors!==undefined||c.g1363JoeStar||c.casablanca||c.g51Courtney||c.g972TwinManaColors||c.g1114ManaRace||c.g1274AllBattleColors||c.g2170AllBattleColors||c.g2458Goldonov;
}
function nextColorOrder1363(s){return s.g1363ColorOrder=(s.g1363ColorOrder||0)+1;}
// Both battle entries and temporary civilization grants use the same order.
function colorEffectAfter1363(joe,x){
 return joe===null||(x.g1357Copies?.at(-1)?.g1363ColorOrder??x.g1363ColorOrder??0)>joe;
}
function allBattleColors2170(s,x,joe){
 if(!x?.uid||x.faceDown||x.sealed)return false;
 const own=s.players.find(own=>own.battle.some(top=>top.uid===x.uid||layers(top).some(y=>y.uid===x.uid)));
 return !!own&&own.battle.some(source=>!source.sealed&&!source.faceDown&&printedCard1363(source).g2170AllBattleColors&&colorEffectAfter1363(joe,source)&&!abilitiesIgnoredBeforeCivilization920(s,source));
}
function battleCivilizations805(s,x,c=card(x)){
 const joe=joeOrder1363(s);
 if(allBattleColors2170(s,x,joe))return ['光','水','闇','火','自然'];
 if(joe!==null&&!x.faceDown&&!x.sealed)c=withoutCivilizations1363(c);
 else if(c.g39Verde&&!x.faceDown&&!x.sealed&&!abilitiesIgnoredBeforeCivilization920(s,x))c={...c,civilizations:fullManaColors};
 if(c.g1274AllBattleColors&&!x.faceDown&&colorEffectAfter1363(joe,x)&&!abilitiesIgnoredBeforeCivilization920(s,x))
  return ['光','水','闇','火','自然'];
 const additions=(s.extLimits||[]).filter(r=>r.kind==='g805BattleColor'&&r.turn===s.turn&&colorEffectAfter1363(joe,r));
 if(!additions.length||x.sealed||x.faceDown)return civilizations(c);
 const refs=layers(x);
 const added=additions.filter(r=>refs.some(y=>y.uid===r.uid&&(y.incarnation||0)===r.incarnation)).map(r=>r.color);
 return added.length?[...new Set([...civilizations(c).filter(color=>color!=='ゼロ'),...added])]:civilizations(c);
}
const KARS_COLORS={from:['闇','自然'],add:'火'};
const civilizationAura920=c=>c.g920Colors??(c.g918Kars?KARS_COLORS:null);
function applyCivilizationAuras920(colors,rules){
 let result=colors,changed;
 // All of these effects add a civilization. Follow newly qualifying effects
 // until no further civilization can be added, regardless of battle order.
 do{
  changed=false;
  for(const {from,add} of rules)if(!result.includes(add)&&from.some(c=>result.includes(c))){
   result=[...result.filter(c=>c!=='ゼロ'),add];changed=true;
  }
 }while(changed);
 return result;
}
function battleCivilizations920(s,x,c=card(x),own){
 const colors=battleCivilizations805(s,x,c);
 if(x.sealed||x.faceDown||c.type!=='creature'||!colors.length)return colors;
 const board=(own??s.players.find(p=>p.battle.includes(x)))?.battle;
 const sources=board?.filter(y=>!y.sealed&&!y.faceDown&&civilizationAura920(card(y)))??[];
 if(!sources.length||aceColor(c)&&!isCreature(s,x))return colors;
 const rules=[],pending=[],monoMasked=momoActive(s);
 for(const y of sources){
  if(abilitiesIgnoredBeforeCivilization920(s,y))continue;
  const source=card(y),rule=civilizationAura920(source);
  if(!monoMasked)rules.push(rule);
  else pending.push({rule,colors:battleCivilizations805(s,y,source)});
 }
 // Under モモムゲン, only already enabled sources may make another source
 // multicolored. Muted mono sources cannot supply each other a starting color.
 for(let changed=true;changed;){
  changed=false;
  for(let i=pending.length-1;i>=0;i--){
   const source=pending[i];
   if(applyCivilizationAuras920(source.colors,rules).length<2)continue;
   rules.push(source.rule);pending.splice(i,1);changed=true;
  }
 }
 return applyCivilizationAuras920(colors,rules);
}
function aceElements(s,p,color){
 const own=s.players[p],hasAura=own.battle.some(x=>civilizationAura920(card(x))?.add===color);
 return own.battle.filter(x=>{
  const c=card(x);
  return !x.sealed&&!x.faceDown&&['creature','seed'].includes(c.type)&&
   (battleCivilizations805(s,x,c).includes(color)||
    hasAura&&c.type==='creature'&&!aceColor(c)&&battleCivilizations920(s,x,c,own).includes(color));
 }).length;
}
export function natureElements(s,p){return aceElements(s,p,'自然');}
function aceMutesOnEntry(s,c){
 return genmuActive(s)&&costValue(c)<=5||momoActive(s)&&civilizations(c).length<=1;
}
function wouldEnterCreature(s,p,c){
 const color=aceColor(c);
 return c.type==='creature'&&(!color||aceMutesOnEntry(s,c)||aceElements(s,p,color)+1>=4);
}
export function isCreature(s,x){
 const c=card(x),color=aceColor(c);
 if(c.type!=='creature')return false;
 if(!color)return true;
 const p=s.players.findIndex(p=>p.battle.some(y=>y.uid===x.uid));
 return p<0||numberIgnored(s,x)||travelIgnored(s,x)||!!x.aceIgnored||aceElements(s,p,color)>=4;
}
function auraHost1352(s,p,ref){
 const host=ref&&s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);
 return host&&isCreature(s,host)?host:null;
}
function attachedAuras1352(s,p,host){
 const own=s.players[p];
 if(!own.hasAuras1352)return [];
 return own.battle.filter(a=>a.auraTo1352?.uid===host.uid&&
  a.auraTo1352.incarnation===(host.incarnation||0)&&card(a.cardId).type==='aura');
}
function auraDefs1808(s,p,host,defs){
 const n=defs.some(d=>d.op==='AstraBounce2315')?power(host,host.uid===s.attack?.attacker,s):undefined;
 return defs.map(d=>['AuraMinus1808','AuraGrPerCount1808','AuraHostPower1808','AuraDestroyCount1810','AstraBounce2315','Yulian2366','AuraSacrifice2366','Fenrir2367','Yamaion2367'].includes(d.op)?{
  ...d,host:{uid:host.uid,incarnation:host.incarnation||0},
  ...(d.op==='AuraHostPower1808'?{}:{g1808AuraCount:attachedAuras1352(s,p,host).length}),
  ...(d.op==='Fenrir2367'?{g2367AuraCost:attachedAuras1352(s,p,host).reduce((n,a)=>n+costValue(card(a)),0)}:{}),
  ...(d.op==='Yulian2366'?{g2366Auras:attachedAuras1352(s,p,host).map(a=>({uid:a.uid,incarnation:a.incarnation||0}))}:{}),
  ...(d.op==='AstraBounce2315'?{g2315HostPower:n===Infinity?'∞':n===-Infinity?'-∞':n}:{})
 }:d);
}
function auraBattleWins1808(s,p,host){
 return attachedAuras1352(s,p,host).flatMap(a=>{
  const defs=card(a).g1808HostBattleWin;
  return defs&&!abilitiesIgnored(s,a)?[{player:p,uid:a.uid,incarnation:a.incarnation||0,source:a.cardId,
   task:extra.task('g34_Sequence',p,a.cardId,{uid:a.uid,incarnation:a.incarnation||0,defs:auraDefs1808(s,p,host,defs)})}]:[];
 });
}
function auraEvent1434(s,p,host,field,event={}){
 let queued=false;
 for(const aura of attachedAuras1352(s,p,host)){
  const defs=card(aura)[field]?.map(d=>d.op==='AuraBreakEnd1812'?{...d,n:event.brokenShields||0}:d);
  if(!defs||abilitiesIgnored(s,aura))continue;
  queued=true;enqueueEffect(s,p,{uid:aura.uid,incarnation:aura.incarnation||0,source:aura.cardId,effect:'extended',
   task:extra.task('g34_Sequence',p,aura.cardId,{uid:aura.uid,incarnation:aura.incarnation||0,host:{uid:host.uid,incarnation:host.incarnation||0},defs:auraDefs1808(s,p,host,defs.map(d=>['AuraFromGrave1354','AuraIf1444','AuraBlockDeath2353'].includes(d.op)?{...d,host:{uid:host.uid,incarnation:host.incarnation||0}}:d))})});
 }
 return queued;
}
function auraHandAttack1437(s,p,host){
 if(!zoneCard(s,p,host,'battle').gr||attachedAuras1352(s,p,host).length<2)return;
 for(const x of s.players[p].hand){
  if(!card(x).g1437HandAttach||rawSixNamed(s,x))continue;
  enqueueEffect(s,p,{source:x.cardId,effect:'extended',task:extra.task('g34_HandAura1437',p,x.cardId,{
   uid:x.uid,serial:x.zoneSerial||0,host:{uid:host.uid,incarnation:host.incarnation||0}})});
 }
}
function auraCost1431(s,p,c){
 const result={tax:0,reduction:0};
 for(const [owner,own] of s.players.entries())for(const x of own.battle){
  const d=card(x);
  if(d.type!=='aura'||!x.auraTo1352||!auraHost1352(s,owner,x.auraTo1352)||abilitiesIgnored(s,x))continue;
  if(c.type==='spell'&&owner!==p)result.tax+=d.g1431AuraSpellTax||0;
  if(c.type==='aura'&&owner===p)result.reduction+=d.g1431AuraReduction||0;
 }
 return result;
}
function auraTargets1352(s,p){
 return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&card(x).gr&&isCreature(s,x)&&canPlaceAbove2275(s,x));
}
function grProhibited1450(s,p){return s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&effectiveCard(x,s).g1450NoGR);}
function canSummonForAura1352(s,p){
 if(grProhibited1450(s,p))return false;
 const top=s.players[p].gr?.[0];
 return !!top&&canEnterCreature(s,p,card(top),{origin:'gr',execution:true});
}
function auraPlacementPossible1352(s,p){
 return auraTargets1352(s,p).length>0||canSummonForAura1352(s,p);
}
function csAuraHosts2252(s,p){
 if(s.players[1-p].battle.some(x=>effectiveCard(x,s).noCostReduction))return [];
 return auraTargets1352(s,p).filter(x=>effectiveCard(x,s).g2252CS);
}
function auraUseModes1811(s,p,c){
 return [...auraTargets1352(s,p).map(x=>({...c,g1811AuraHost:{uid:x.uid,incarnation:x.incarnation||0}})),
  ...(canSummonForAura1352(s,p)?[{...c,g1811AuraHost:null}]:[]),
  ...csAuraHosts2252(s,p).map(x=>({...c,g1811AuraHost:{uid:x.uid,incarnation:x.incarnation||0},g2252CSReduction:true}))];
}
function auraUseActions1811(s,p,a){
 if(a.kind!=='play'||a.alternative||a.freeSummon||a.freeSpell)return [a];
 const origin=a.origin||'hand',x=s.players[p][origin]?.find(x=>x.uid===a.uid),c=x&&playFaces(zoneCard(s,p,x,origin))[a.face||0];
 if(c?.type!=='aura'||!c.g1811AuraReduction&&!csAuraHosts2252(s,p).length)return [a];
 return auraUseModes1811(s,p,{...c,summonOrigin:origin,executionUid:x.uid}).filter(mode=>validMana(s,p,mode)).map(mode=>{
  const cost=summonCost(s,p,mode),host=mode.g1811AuraHost&&auraHost1352(s,p,mode.g1811AuraHost);
  return {...a,auraHost1811:mode.g1811AuraHost,...(mode.g2252CSReduction?{g2252CSReduction:true}:{}),requiresMethod:true,cost,
   label:c.name+'を'+(host?card(host).name+'に付ける':'GR召喚して付ける')+'（'+(mode.g2252CSReduction?'CS-20で1軽減・':'')+cost+'マナ）'};
 });
}
function equipmentHost1361(s,p,ref){
 return ref&&s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);
}
// Equipment restrictions use the current host and physical attachment incarnation.
function canEquip2358(s,p,host,weapon){
 if(!host||host.sealed||!isCreature(s,host)||!effectiveCard(host,s).g2358DistinctWeapons)return true;
 const definition=weapon?.cardId||typeof weapon==='string'?card(weapon):weapon;
 const name=String(definition.name).normalize('NFKC').replace(/\s/g,'');
 return !s.players[p].battle.some(x=>x.uid!==weapon.uid&&!x.faceDown&&card(x).type==='weapon'&&
  x.weaponTo?.uid===host.uid&&x.weaponTo.incarnation===(host.incarnation||0)&&String(card(x).name).normalize('NFKC').replace(/\s/g,'')===name);
}
function extraFaces2387(x){const b=card(x.cardId);return[x,...(b.g2387Fortress?[{...x,g2387Field:true}]:[]),...(b.dragheartBack?[{...x,dragheartFlipped:true}]:[])];}
function dragonReleaseBlocked2384(s,p){return s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2384ReleaseLock);}
function dragonRelease1361(s,p,weapon,options={}){
 if(dragonReleaseBlocked2384(s,p))return;
 const base=card(weapon.cardId);
 if(base.g2355OnlySoul&&!options.soulRelease2355)return;
 if(!base.dragheartBack||!(card(weapon).type==='weapon'||options.g2389Captured&&options.g2387ToField&&base.g2387Fortress&&card(weapon).type==='creature'||options.fortress&&card(weapon).type==='field'&&base.dragheart||options.soulRelease2355&&card(weapon).type==='seed'&&base.dragheart))return;
 if(options.soulRelease2355&&!canEquip2358(s,p,equipmentHost1361(s,p,options.soulRelease2355),{...weapon,dragheartFlipped:true}))return;
 const host=equipmentHost1361(s,p,weapon.weaponTo);
 if(!options.fortress&&!options.soulRelease2355&&(!host?.tapped||!isCreature(s,host)))return;
 delete weapon.weaponTo;
 if(options.g2387ToField&&base.g2387Fortress){weapon.g2387Field=true;delete weapon.dragheartFlipped;}else{weapon.dragheartFlipped=true;delete weapon.g2387Field;}
 if(options.soulRelease2355){weapon.weaponTo={...options.soulRelease2355};s.players[p].hasWeapons1361=true;}else if(!options.noUntap2358)weapon.tapped=false;
 log(s,p,'dragonRelease',card(weapon).name+'に龍解',{cardId:weapon.cardId,uid:weapon.uid});
 const releaseDefs=effectiveCard(weapon,s).g2383ReleaseDefs;
 if(releaseDefs&&!selfTriggersStopped(s,p))enqueueEffect(s,p,{uid:weapon.uid,incarnation:weapon.incarnation||0,source:weapon.cardId,effect:'extended',task:extra.task('g34_Sequence',p,weapon.cardId,{uid:weapon.uid,incarnation:weapon.incarnation||0,defs:releaseDefs})});
}
function refreshDynamicTypes(s){
 refreshSeals(s);
 for(const p of [0,1])for(const x of s.players[p].battle){
  const c=card(x),color=aceColor(c);
  if(!color)continue;
  const directlyMuted=numberIgnored(s,x)||travelIgnored(s,x)||rawSixMute(s,x)||rawSixNamed(s,x);
  if(!directlyMuted&&!aceMutesOnEntry(s,c))delete x.aceIgnored;
  else if(directlyMuted||aceElements(s,p,color)>=4)x.aceIgnored=true;
 }
 extra.gearCleanup(s);for(const own of s.players)for(const x of own.battle)if(card(x).g32Complex||x.g32NoUntap)x.g32NoUntap=extra.photo.noUntap(s,x);for(const own of s.players)for(const x of own.battle){x.g34NoUntap=extra.six.noUntap(s,x);x.g2397NoEffectUntap=extra.six.noEffectUntap2397(s,x);}}
function abilitiesIgnoredBeforeCivilization920(s,c){
 if(s&&borrowedDefinition1370.get(s)===c.uid)return false;
 if(c.auraTo1352&&s?.players.some(p=>p.battle.some(x=>x.uid===c.auraTo1352.uid&&
    (x.incarnation||0)===c.auraTo1352.incarnation&&x.sealed)))return true;
 return c.g35Ignored===s?.turn||!!c.sealed||rawSixMute(s,c)||rawSixNamed(s,c)||rawAtariNamed1964(s,c)||travelIgnored(s,c)||numberIgnored(s,c)||
  genmuActive(s)&&isCreature(s,c)&&costValue(card(c))<=5;
}
export function abilitiesIgnored(s,c){
 if(s&&borrowedDefinition1370.get(s)===c.uid)return false;
 return abilitiesIgnoredBeforeCivilization920(s,c)||
  isCreature(s,c)&&momoActive(s)&&battleCivilizations920(s,c).length<=1;
}
// Continuous race changes follow the physical card's current zone, including
// evolution sources. Definitions and hidden/face-down characteristics stay intact.
const battleNameReading1485=new WeakSet();
export function zoneCard(s,p,inst,zone=null,definition=card(inst)){
 let c=definition;if(!c||!s?.players?.[p]||typeof inst==='string'||inst.faceDown||inst.sealed)return c;
 const own=s.players[p],joe=joeOrder1363(s);
 if(c.g2515DeckSevLight&&(zone==='deck'||!zone&&(own.deck?.includes(inst)||manaOrigins1653(s,[inst])[0]?.zone==='deck'))&&extra.six.ownCondition(s,p,{g2515OwnSev:true})){const cs=[...new Set([...civilizations(c),'光'])];c={...c,civilizations:cs,civ:cs.join('/')};}
 if(joe!==null)c=withoutCivilizations1363(c);
 if((zone==='deck'||!zone&&(own.deck?.includes(inst)||manaOrigins1653(s,[inst])[0]?.zone==='deck'))&&own.battle.some(source=>!source.sealed&&!source.faceDown&&printedCard1363(source).g2294AllDeckColors&&colorEffectAfter1363(joe,source)&&!abilitiesIgnoredBeforeCivilization920(s,source)))c={...c,manaValue:manaValue(definition),civilizations:[...fullManaColors],civ:fullManaColors.join('/')};
 if(zone==='battle'||!zone&&own.battle.includes(inst)){
  c=extra.gearIdentity(s,p,inst,c);
  if(c.g1485BattleName&&own.battle.includes(inst)&&!battleNameReading1485.has(inst)){
   battleNameReading1485.add(inst);let ignored;try{ignored=abilitiesIgnored(s,inst);}finally{battleNameReading1485.delete(inst);}
   if(!ignored)c={...c,additionalNames:[...new Set([...(c.additionalNames||[]),c.g1485BattleName])]};
  }
  const cs=own.battle.includes(inst)?battleCivilizations920(s,inst,c,own):battleCivilizations805(s,inst,c);
  if(cs.join('/')!==civilizations(c).join('/'))c={...c,civilizations:cs,civ:cs.join('/')};
 }
 if(zone==='mana'||!zone&&own.mana.includes(inst)){
  const cs=manaColors(c,s,p);
  if(cs.join('/')!==civilizations(c).join('/')&&(joe!==null||cs.length>manaCivilizations(c).length))
   c={...c,civilizations:cs,civ:cs.join('/')||'ゼロ'};
 }
 if(zone==='grave'||!zone&&own.grave.includes(inst))c=graveSpellColors2458(s,p,inst,c);
 if(c.type==='creature'&&own.battle.some(x=>!x.faceDown&&!x.sealed&&card(x).g2272WorldDragon&&!abilitiesIgnored(s,x)))
  c={...c,race:[...new Set([...String(c.race||'').split('/').filter(Boolean),'ワールド・ドラゴン'])].join('/')};
 const eternalZone=zone??(own.battle.includes(inst)?'battle':own.mana.includes(inst)?'mana':own.grave.includes(inst)?'grave':null);
 if(['battle','mana','grave'].includes(eternalZone)&&String(c.race).split('/').some(r=>r==='エイリアン'||r==='ハンター')&&own.battle.some(x=>!x.faceDown&&!x.sealed&&card(x).g2052EternalRaces&&!abilitiesIgnored(s,x))){
  c={...c,race:[...new Set([...String(c.race).split('/'),'ハンター','エイリアン'])].join('/')};
 }
 const madoZone=zone??(own.battle.includes(inst)?'battle':own.grave.includes(inst)?'grave':null);
 if((madoZone==='battle'||madoZone==='grave')&&String(c.race).split('/').includes('マフィ・ギャング')&&
  !String(c.race).split('/').includes('魔導具')&&own.battle.some(x=>!x.faceDown&&!x.sealed&&
  card(x).g1304Myoo&&!abilitiesIgnored(s,x))){
  c={...c,race:c.race+'/魔導具'};
 }
 if((madoZone==='battle'||madoZone==='grave')&&String(c.race).split('/').includes('グランド・デビル')&&!String(c.race).split('/').includes('デーモン・コマンド')&&own.battle.some(x=>!x.faceDown&&!x.sealed&&card(x).g2036Jumazoll&&!abilitiesIgnored(s,x)))c={...c,race:c.race+'/デーモン・コマンド'};
 if(!own.battle.some(x=>!x.faceDown&&!x.sealed&&card(x).g395Rapia&&!abilitiesIgnored(s,x)))return c;
 const covered=['mana','deck','grave','battle'];
 if(zone?!covered.includes(zone):!covered.some(z=>(own[z]||[]).some(x=>z==='battle'?layers(x).some(y=>y.uid===inst.uid):x.uid===inst.uid)))return c;
 const grant=face=>({...face,race:[...new Set([...String(face.race||'').split('/').filter(Boolean),'フェニックス'])].join('/')});
 return {...grant(c),...(c.spellFace?{spellFace:grant(c.spellFace)}:{})};
}
// Read-only UI access to the same physical-layer permissions used by legal moves.
export function graveSummonSources(s,p=0){return extra.six.fifteen.graveSummonSources(s,p);}
export function spellIgnored(s,c){if(c.g2434Nullified)return true;if(c.spellSource){const source=card(c.spellSource),face=source&&playFaces(source).find(f=>f.type==='spell');if(face)c={...face,cost:c.cost};}return c.type==='spell'&&(costValue(c)<=5&&genmuActive(s)||momoActive(s)&&(joeOrder1363(s)!==null||civilizations(c.civilizations||c.civ?c:c.id?(card(c.id)||c):c).length<=1));}
// This changes departure protections, not the creature's other abilities.
function nonleaveIgnored2456(s,x){return !!s.extLimits?.some(l=>l.kind==='g2456IgnoreNonleave'&&l.turn===s.turn&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.source}))&&!x.sealed&&!x.faceDown&&isCreature(s,x);}
const activeTurnGrant=(s,g)=>g.turn===s.turn&&(g.spellCost===undefined||!spellIgnored(s,{type:'spell',cost:g.spellCost,spellSource:g.spellSource}));
function externalBlockState(s,p,x,c){
 if(extra.six.shikiProtect2214(s,p,x,c))c={...c,untargetable:true,g34AlwaysWin:true};
 if(c.type==='creature'&&extra.six.parlockUnblocked2190(s,p,x))c={...c,unblockable:true};
 if(c.type==='creature'&&c.g2152EntryUnblockable&&(x.originalEntryTurn??x.entered)===s.turn)c={...c,unblockable:true};
 if(c.type==='creature'&&/ドラゴン|フェニックス/.test(c.race||'')&&s.players[p].battle.some(y=>!y.faceDown&&!y.sealed&&card(y).g1679EternalAttackUntapped&&!abilitiesIgnored(s,y)))c={...c,attackUntapped:true};
 if(c.type==='creature'&&c.g1938EvenEntry&&(x.originalEntryTurn??x.entered)===s.turn&&s.players[1-p].shields.length%2===0)c={...c,entryPlayerAttack:true};
 if(c.type==='creature'&&(x.originalEntryTurn??x.entered)===s.turn&&s.players[p].battle.some(y=>!y.faceDown&&!y.sealed&&(card(y).g1699EntryPlayerAttack||card(y).g1678GamboPlayerAttack&&String(c.race||'').split('/').includes('ジョーカーズ'))&&!abilitiesIgnored(s,y)))c={...c,entryPlayerAttack:true};
 if(c.type==='creature'&&c.g1475AttackDestroySafe&&extra.six.ownCondition(s,p,{g1475Attacking:true},x.uid,x.incarnation||0))c={...c,g465DestroySafe:true};
 if(c.type==='creature'&&c.g1477GRProtection&&extra.six.ownCondition(s,p,{g1471GrCount:c.g1477GRProtection},x.uid,x.incarnation||0))c={...c,untargetable:true};
 if(c.type==='creature'&&s.players[p].hasWeapons1361&&isCreature(s,x)&&s.players[p].battle.some(y=>
  card(y).weaponBlocker&&y.weaponTo?.uid===x.uid&&y.weaponTo.incarnation===(x.incarnation||0)&&!abilitiesIgnored(s,y)))
  c={...c,blocker:true};
 if(!x.sealed&&c.type==='creature'&&!c.g838FreshUntapped&&x.g34Grants?.some(g=>g.g838FreshUntapped&&activeTurnGrant(s,g)))c={...c,attackUntapped:true,g838FreshUntapped:true};
 if(!x.sealed&&c.type==='creature'&&!c.attackUntapped&&x.g34Grants?.some(g=>g.g737CreatureAttackUnblockable&&activeTurnGrant(s,g)))c={...c,attackUntapped:true};
 if(!x.sealed&&isCreature(s,x)&&s.players[p].battle.some(field=>card(field).g682FieldUnblockable&&!abilitiesIgnored(s,field)))c={...c,unblockable:true};
 if(c.g2386Miroku&&s.players[p].battle.some(host=>host.uid!==x.uid&&!host.sealed&&!host.faceDown&&isCreature(s,host)&&s.players[p].battle.some(g=>!g.sealed&&!g.faceDown&&((g.weaponTo?.uid===host.uid&&g.weaponTo.incarnation===(host.incarnation||0))||(g.crossedTo?.uid===host.uid&&g.crossedTo.incarnation===(host.incarnation||0))))))c={...c,spellUntargetable:true};
 if(c.type==='creature'&&extra.six.playerStop567(s,p,x))c={...c,noPlayerAttack:true};if(c.type==='creature'&&s.extLimits?.length){const protection=extra.six.externalProtection565(s,x);if(protection.untargetable||protection.cannotBeAttacked||protection.g1082ChoiceProtected||protection.unblockable||protection.attackUntapped||protection.g736ForcedAttack||protection.g1954DestroyStay)c={...c,...protection};}const n=c.type==='creature'?extra.six.extraBreak412(s,p,x)+extra.six.extraBreak557(s,p,x,c)+extra.six.crossExtraBreak948(s,p,x)+extra.samuraiExtraBreak(s,p,x):0;if(n)c={...c,extraBreak:(c.extraBreak||0)+n};const stealth=c.type==='creature'&&c.g226Stealth&&s.players[1-p].mana.some(y=>manaColors(card(y),s,1-p).includes(c.g226Stealth));return stealth||c.g227EmptyShieldUnblockable&&s.players[1-p].shields.length===0||extra.samuraiUnblocked(s,p,x,c)?{...c,unblockable:true}:c;}
// Identity and printed stats stay intact; all abilities, including granted ones, are ignored.
// These conditional grants change power/keywords only. Suppress them while reading
// the board's types and civilizations so continuous effects cannot recurse.
const conditional260Reading=new WeakSet();
export function effectiveCard(inst,context,forPower=false){
 let base=card(inst);const owner=context?.players.findIndex(p=>p.battle.some(x=>x.uid===inst.uid));
 if(owner==null||owner<0){
  if(context){
   // Use the actual owner of mana and grave cards before applying an all-zone effect.
   const player=context.g1363JoePlayed?context.players.findIndex(p=>p.mana.includes(inst)||p.grave.includes(inst)):-1;
   if(player>=0)return zoneCard(context,player,inst);
   for(const p of [0,1]){const c=zoneCard(context,p,inst);if(c!==base)return c;}
  }
  return base;
 }
 base=zoneCard(context,owner,inst,'battle');
 const attached=base.type==='creature'&&context.players[owner].hasAuras1352
  ?attachedAuras1352(context,owner,inst).filter(x=>!x.sealed&&!x.faceDown):[];
 const weaponPower2300=context.players[owner].hasWeapons1361?context.players[owner].battle.filter(x=>!x.sealed&&!x.faceDown&&x.weaponTo?.uid===inst.uid&&x.weaponTo.incarnation===(inst.incarnation||0)&&!abilitiesIgnored(context,x)).reduce((n,x)=>n+(card(x).g2300WeaponPower||0),0):0;
 const powerFromAuras=attached.reduce((n,x)=>n+(card(x.cardId).auraPower||0),0)+weaponPower2300;
 const poweredFromAuras=attached.some(x=>card(x.cardId).g1352Powered&&!abilitiesIgnored(context,x));
 const weaponGrants=context.players[owner].hasWeapons1361?context.players[owner].battle.filter(x=>!x.sealed&&!x.faceDown&&x.weaponTo?.uid===inst.uid&&x.weaponTo.incarnation===(inst.incarnation||0)&&!abilitiesIgnored(context,x)).map(x=>({...card(x).g1475WeaponGrants,...(card(x).g2365Beginning?{...(civilizations(base).includes('光')?{blocker:true}:{}),...(civilizations(base).includes('闇')?{slayer:true}:{})}:{}),...(card(x).g2383Gaisaga&&civilizations(base).includes('火')&&String(base.race).includes('ドラグナー')?{speedAttacker:true}:{}),...(card(x).g2384LegendHorn?{...(civilizations(base).includes('水')?{blocker:true}:{}),...(civilizations(base).includes('火')?{speedAttacker:true}:{}),...(civilizations(base).includes('自然')?{machFighter:true}:{})}:{})})):[];
 const weaponAttackBonus2379=weaponGrants.reduce((n,g)=>n+(g.attackBonus||0),0),weaponRaces2379=weaponGrants.flatMap(g=>g.raceAdd||[]);
 const g2365WeaponBattlePower=context.players[owner].hasWeapons1361&&civilizations(base).includes('火')?context.players[owner].battle.filter(x=>!x.sealed&&!x.faceDown&&x.weaponTo?.uid===inst.uid&&x.weaponTo.incarnation===(inst.incarnation||0)&&!abilitiesIgnored(context,x)&&card(x).g2365Beginning).length*2000:0;
 const grantsFromAuras=Object.assign({},...(g2365WeaponBattlePower?[{g2365WeaponBattlePower}]:[]),...attached.filter(x=>!abilitiesIgnored(context,x)).map(x=>({...card(x.cardId).g1421AuraGrants,...(card(x).g1811TappedProtection&&inst.tapped?{untargetable:true}:{})})),...weaponGrants);

 if(weaponAttackBonus2379)grantsFromAuras.attackBonus=(base.attackBonus||0)+weaponAttackBonus2379;
 // A resolved spell can change the recipient's race even while its own abilities are ignored.
 const races=[...(inst.g34Grants?.flatMap(g=>g.raceAdd&&activeTurnGrant(context,g)?g.raceAdd:[])||[]),...weaponRaces2379];
 if(races?.length&&!inst.sealed&&isCreature(context,inst))
  base={...base,race:[...new Set([...String(base.race||'').split('/').filter(Boolean),...races])].join('/')};
 if(abilitiesIgnored(context,inst)){const {id,name,additionalNames,type,civ,civilizations,manaValue,cost,power,race,limit,sMax,starEvolution,psychic,g1367Super,g1367Duelmate}=extra.six.grantAuras(context,owner,inst,base,true);return ignoreBreakers1963(context,externalBlockState(context,owner,inst,extra.utilityNatureSupport.decorate(context,owner,inst,{id,name,...(additionalNames?.length?{additionalNames}:{}),type,civ,civilizations,manaValue,cost,...(psychic?{psychic:true}:{}),...(g1367Super?{g1367Super:true}:{}),...(g1367Duelmate?{g1367Duelmate:true}:{}),...(inst.g40Reckless?.turn===context.turn||extra.six.forced546(context,owner,inst)?{mustAttack:true}:{}),...(sMax?{sMax:true}:{}),...(starEvolution?{starEvolution:true}:{}),...Object.fromEntries(Object.entries(grantsFromAuras).filter(([key])=>!['blocker','speedAttacker','guardman','slayer','machFighter','poweredBreaker','attackBonus'].includes(key))),power:powerFromAuras?powerFromAuras+numeric(base.hyper&&inst.hyperActive&&(base.hyperTap||inst.hyperResolved)?base.hyper.power:power):base.hyper&&inst.hyperActive&&(base.hyperTap||inst.hyperResolved)?base.hyper.power:power,race,limit,...(poweredFromAuras?{poweredBreaker:true,breaker:forPower?undefined:Math.max(1,1+Math.floor(powerForAuraBreaker1352(context,inst)/6000))}:{})})));}
 if(poweredFromAuras)base={...base,poweredBreaker:true,g1116PoweredChoice:true};
 // Track ordinary Blocker grants separately from printed restricted Blockers.
 const printed=base.g716DragonBlock||base.g911BlockColors?{...base,blocker:false}:base;
 let c={...inheritSoul404(base.hyper&&inst.hyperActive?{...printed,...base.hyper}:printed,inst,card,layers),...grantsFromAuras};if(aceColor(base)&&!isCreature(context,inst))c={...c,type:'seed',power:0};else if(powerFromAuras)c={...c,power:numeric(c.power)+powerFromAuras};
 if(c.g2290Kent&&inst.g2289DashTurn===context.turn)c={...c,g2290EntryMana:true};
 if(c.g2289Canbero&&inst.g2289DashTurn===context.turn)c={...c,g252AttackWatch:{who:'self',defs:[{op:'GroupUntap',filter:{race:'チーム切札'}}]}};
 if(c.g2286TripleQ&&inst.godLinks?.length===2)c={...c,breaker:c.breaker==='∞'?'∞':Math.max(c.breaker||1,4),untargetable:true};
 if(c.g1304ShieldForce&&findShield(context.players[owner],inst.g35ShieldForce))c={...c,blocker:true,g1304ShieldForceActive:true};
 if(c.g1486ShieldForce&&findShield(context.players[owner],inst.g35ShieldForce)){
  const g=c.g1486ShieldForce;c={...c,...g,power:numeric(c.power)+(g.power||0),...(g.attackBonus?{attackBonus:(c.attackBonus||0)+g.attackBonus}:{}),...(g.breaker?{breaker:c.breaker==='∞'?'∞':Math.max(c.breaker||1,g.breaker)}:{})};
 }
 if(c.g787AttackAfterShieldLeaves&&context.g787ShieldLeftTurns?.[owner]!==context.turn)c={...c,noAttack:true};
 if(c.g1031PlayerAttackRequiresShield&&context.g159ShieldAddedTurns?.[owner]!==context.turn)c={...c,noPlayerAttack:true};
 if(c.type==='creature'&&c.g662ShieldGoStats){
  const count=extra.shieldPhoto.shieldGoCount(context,owner);
  if(count)c={...c,power:numeric(c.power)+count*c.g662ShieldGoStats,extraBreak:(c.extraBreak||0)+count};
 }
 if(c.g1086EvolvedWorld&&isEvolution(inst))c={...c,power:c.power+10000,breaker:'∞'};
 if(c.type==='creature'&&c.g2590UnderPower)c={...c,power:numeric(c.power)+(inst.under||[]).flatMap(layers).reduce((n,y)=>n+(card(y).type==='creature'?numeric(card(y).power):0),0)};
 if(c.type==='creature'&&c.g1063PowerPerBase){
  const count=(inst.under||[]).flatMap(layers).length;
  c={...c,power:numeric(c.power)+count*c.g1063PowerPerBase};
 }
 if(c.type==='creature'&&c.g607StackPower&&layers(inst).length>=3)c={...c,power:numeric(c.power)+c.g607StackPower,poweredBreaker:true};
 for(const rule of [...(c.g260Self?[c.g260Self]:[]),...(c.g268ManaGrants||[])])if(!conditional260Reading.has(context)&&(!rule.turn||rule.turn==='opponent'&&context.active!==owner)){
  let ready=false;conditional260Reading.add(context);try{ready=!!(c.g422Holy&&rule===c.g260Self&&inst.g2293HolyUntil&&context.players[inst.g2293HolyUntil.p].turns<=inst.g2293HolyUntil.turns)||extra.six.ownCondition(context,owner,rule.filter,inst.uid,inst.incarnation||0);}finally{conditional260Reading.delete(context);}
  if(ready){const {raceAdd,...g}=rule.grants;c={...c,...g,...(raceAdd?{race:[...new Set([...String(c.race||'').split('/').filter(Boolean),...raceAdd])].join('/')} : {}),power:c.power+(g.power||0),...(g.attackBonus?{attackBonus:(c.attackBonus||0)+g.attackBonus}:{}),...(g.breaker?{breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,g.breaker)}:{}),...(g.g1575ExtraBreak?{extraBreak:(c.extraBreak||0)+g.g1575ExtraBreak}:{})};}
 }
 // The GGG bonus exists only while this creature is attacking a creature.
 if(c.g1950LowHandCreatureAttackPower&&context.players[owner].hand.length<=1){
  const attack=context.attack,lifecycle=context.attackLifecycle;
  const current=attack?.attacker===inst.uid&&attack.target!=='player';
  const last=context.g481Attackers?.turn===context.turn&&context.g481Attackers.events.findLast(e=>e.refs.includes(inst.uid+'@'+(inst.incarnation||0)));
  const ending=lifecycle?.uid===inst.uid&&(lifecycle.incarnation||0)===(inst.incarnation||0)&&last&&!last.playerTarget;
  if(current||ending)c={...c,power:c.power+c.g1950LowHandCreatureAttackPower};
 }
 // G・G・G grants are continuous and disappear immediately when the hand grows.
 if(c.g246LowHand&&context.players[owner].hand.length<=c.g246LowHand.max){const g=c.g246LowHand.grants;c={...c,...g,power:c.power+(g.power||0),...(g.attackBonus?{attackBonus:(c.attackBonus||0)+g.attackBonus}:{}),...(g.breaker?{breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,g.breaker)}:{})};}
 if(c.nemesis&&hasColorlessMana(context,owner))c={...c,entryPlayerAttack:true};
 if(c.g1266AttackWithLargerHand&&context.players[owner].hand.length<=context.players[1-owner].hand.length)
  c={...c,noAttack:true};
 if(c.g1270NoExLifePower&&!context.players[owner].shields.some(x=>
  [inst.exLifeShieldUid,...(inst.exLifeShieldUids||[])].includes(shieldGroup(x))))
  c={...c,power:c.power+c.g1270NoExLifePower};
 if(c.g247HandStats){const h=c.g247HandStats,n=context.players[owner].hand.length,ready=h.moreThanOpponent?n>context.players[1-owner].hand.length:(h.min===undefined||n>=h.min)&&(h.max===undefined||n<=h.max);if(ready)c={...c,power:c.power+h.power,...(h.breaker?{breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,h.breaker)}:{}),...(h.unblockable?{unblockable:true}:{})};}
 if(c.g136AllyAttackPower)c={...c,attackBonus:1000*context.players[owner].battle.filter(x=>x.uid!==inst.uid&&!x.sealed&&isCreature(context,x)).length};
 if(c.g136EnemyHandPower)c={...c,power:c.power+2000*context.players[1-owner].hand.length};
 if(c.g1333Delfin&&c.type==='creature'&&!inst.sealed&&!inst.faceDown)
  c={...c,power:c.power+2000*context.players[1-owner].hand.filter(x=>!x.hidden&&playFaces(card(x)).some(f=>f.type==='spell')).length};
 if(c.g143Heart&&context.players[owner].shields.length<=2)c={...c,power:c.power+4000,unblockable:true};
 if(c.g135NoShields&&!context.players[owner].shields.length)c={...c,power:c.power+4000,breaker:2};
 if(c.g135EnemyTappedPower)c={...c,power:c.power+c.g135EnemyTappedPower*context.players[1-owner].mana.filter(x=>x.tapped).length};
 if(c.g134Solo&&!context.players[owner].battle.some(x=>x.uid!==inst.uid&&!x.sealed&&isCreature(context,x)))c={...c,attackBonus:4000,breaker:2};
 if(c.g134SameNamePower)c={...c,power:c.power+1000*context.players[owner].battle.filter(x=>x.uid!==inst.uid&&!x.sealed&&isCreature(context,x)&&card(x).name===base.name).length};
 if(c.g133Tropico&&context.players[owner].battle.filter(x=>x.uid!==inst.uid&&!x.sealed&&isCreature(context,x)).length>=2)c={...c,unblockable:true};
 if(String(c.race).includes('生徒会組')&&context.players[owner].battle.some(x=>card(x).g28Suzu&&!abilitiesIgnored(context,x)))c={...c,slayer:true};
 if(c.g38EnemyTurnBonus&&context.active!==owner)c={...c,power:c.power+c.g38EnemyTurnBonus};

 if(c.g39Fuujin&&!context.players[1-owner].shields.length)c={...c,speedAttacker:true};
 if(c.g38Mela&&!context.players[owner].shields.length)c={...c,blocker:true};
 if(c.madoDeSuzaku&&layers(inst).length>=5||c.g974UntappedOpponentTap&&!inst.tapped)c={...c,opponentTapEntry:true};
 if(c.type==='creature'&&context.players[owner].battle.some(x=>card(x).madoGiruUnblock&&!abilitiesIgnored(context,x)))c={...c,unblockable:true};
 if(c.sheket&&context.players[owner].battle.filter(x=>['creature','seed'].includes(card(x).type)&&civilizations(card(x)).includes('光')).length>=5)c={...c,power:c.power+10000,breaker:3,sheketAttack:true};
 if(c.type==='creature'&&context.players[owner].battle.some(x=>x.uid!==inst.uid&&card(x).bakteras&&!abilitiesIgnored(context,x)))c={...c,blocker:true,speedAttacker:true};
 if(c.type==='creature'&&String(c.race).includes('ドラゴン')&&(context.players.some(p=>p.battle.some(x=>card(x).g142AllDragonSpeed&&!abilitiesIgnored(context,x)))||String(c.race).includes('ハンター')&&context.players[owner].battle.some(x=>card(x).g142HunterDragonSpeed&&!abilitiesIgnored(context,x))))c={...c,speedAttacker:true};
 if(c.type==='creature'&&String(c.race).split('/').includes('ジョーカーズ')&&context.players[owner].battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g2424JokerSpeed&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true};
 if(c.type==='creature'&&context.players[owner].battle.some(x=>card(x).gachiTeamSpeed&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true};
 if(c.type==='creature'&&civilizations(c).includes('水')&&context.players[1-owner].shields.length<=2&&context.players[owner].battle.some(x=>card(x).gachiRoboProtect&&!abilitiesIgnored(context,x)))c={...c,unblockable:true,cannotBeAttacked:true};
 if(c.type==='creature'&&String(c.race).includes('コマンド')&&context.players[owner].battle.some(x=>card(x).giraCommands&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true,machFighter:true,unblockable:true};
 if((inst.g11Triple||[]).some(g=>g.turn===context.turn&&!spellIgnored(context,{type:'spell',cost:g.cost,spellSource:g.spellSource})))c={...c,breaker:c.breaker==='∞'?'∞':Math.max(3,Number(c.breaker)||1)};
 if(c.hachiStorm)c={...c,power:c.power+new Set(context.players[owner].battle.filter(x=>isCreature(context,x)).map(x=>costValue(card(x)))).size*3000};
 if(inst.justDiverActive)c={...c,justDiver:true};
 if(context.g1364EntryRules&&context.extLimits?.some(l=>l.kind==='g1364Diver'&&
  layers(inst).some(x=>x.uid===l.uid&&(x.incarnation||0)===l.incarnation)))c={...c,cannotBeAttacked:true};
 if(inst.g2Blocker?.length)c={...c,blocker:true};
 if(inst.g19Blocker!==undefined)c={...c,blocker:true};
 if(civilizations(base).length>1&&context.players[owner].battle.some(x=>x.uid!==inst.uid&&card(x).multiAssault&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true,machFighter:true,escape:true};
 if(c.type==='creature'&&context.players[owner].battle.some(x=>card(x).hades&&!abilitiesIgnored(context,x)))c={...c,escape:true};
 if(c.oniTime&&oniTime1303(context,owner))c={...c,power:c.power+4000,breaker:2};
 if((inst.g18Blocker||[]).some(x=>!spellIgnored(context,{type:'spell',cost:x.cost,spellSource:x.spellSource})))c={...c,blocker:true};
 if(extra.samuraiSpeed(context,owner,inst))c={...c,speedAttacker:true};
 const kohaku=(c.g27Kohaku?1:0)+(inst.under?.length?layers(inst).slice(1).filter(x=>card(x).g27Kohaku).length:0);if(kohaku)c={...c,g27KohakuCount:kohaku};
 if(layers(inst).slice(1).some(x=>card(x).soulBlocker))c={...c,blocker:true};
 if(c.gggSpeed&&context.players[owner].hand.length<=1)c={...c,speedAttacker:true};
 if((inst.g9Speed||[]).some(g=>g.turn===context.turn&&!spellIgnored(context,{type:'spell',cost:g.cost,spellSource:g.spellSource})))c={...c,speedAttacker:true};
 if(c.race?.includes('マジック')&&context.players[owner].battle.some(x=>card(x).kakumeijin&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true};
 if(inst.gospelSpeed===context.turn)c={...c,speedAttacker:true};if(extra.bolshack.grants(context,owner,inst))c={...c,blocker:true,speedAttacker:true};
 if(c.type==='creature'&&context.players[owner].battle.some(x=>card(x).hunterSpeed&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true};
 if(c.hunterShieldSpeed&&context.players[1-owner].shields.length>=5)c={...c,speedAttacker:true};
 if(c.type==='creature'&&base.spellFace&&context.players[owner].battle.some(x=>card(x).zenon&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true};
 if(c.race?.includes('デスパペット')&&context.players[owner].battle.some(x=>card(x).puppetLord&&!abilitiesIgnored(context,x)))c={...c,blocker:true};
 if(c.katsuZero&&context.players[owner].shields.length===0)c={...c,power:c.power+10000,speedAttacker:true,breaker:3};
 if(c.type==='creature'&&civilizations(c).length>1&&context.players[owner].battle.some(x=>card(x).burstSpeed&&!abilitiesIgnored(context,x)))c={...c,speedAttacker:true};
 if(c.type==='creature'&&String(c.race).includes('ジャイアント')&&context.players[owner].battle.some(x=>card(x).giantUnblock&&!abilitiesIgnored(context,x)))c={...c,unblockable:true};
 if(c.type==='creature'&&String(c.race).includes('アビス')&&context.players[owner].battle.some(x=>card(x).abyssLord&&!abilitiesIgnored(context,x)))c={...c,machFighter:true};
 if(c.abyssTeresco)c={...c,power:c.power+context.players.filter(p=>!p.hand.length).length*5000};
 c=extra.lionelDecorate(context,owner,inst,c);c=extra.travelDecorate(context,owner,inst,c);
 c=extra.photo160.decorate(context,owner,inst,c);c=extra.photo159.decorate(context,owner,inst,c);
 if(c.g31GravePower)c={...c,power:c.power+context.players[owner].grave.length*1000};
 if(c.g31Gar&&context.players[owner].battle.some(x=>x.uid!==inst.uid&&!x.sealed&&String(card(x).race).includes('ドラゴン')))c={...c,attackBonus:6000,breaker:3};
 if(c.g122DarkGravePower&&!forPower){const n=power(inst,inst.uid===context.attack?.attacker,context);c={...c,breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,n>=6000?2:1)};}
 if(c.g116ShieldDragon&&!forPower){const n=power(inst,inst.uid===context.attack?.attacker,context);c={...c,breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,n>=15000?3:n>=6000?2:1)};}
 if(c.g207Breakers&&!forPower){const n=power(inst,inst.uid===context.attack?.attacker||inst.uid===context.attackLifecycle?.uid&&(inst.incarnation||0)===(context.attackLifecycle.incarnation||0),context);c={...c,breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,...c.g207Breakers.filter(r=>n>=r.power).map(r=>r.breaker))};}
 c=extra.utilityDragon.decorate(context,owner,inst,c);
 c=extra.utilityRaid.decorate(context,owner,inst,c);
 c=extra.utilityGraveKnights.decorate(context,owner,inst,c);
 c=extra.utilityRomano.decorate(context,owner,inst,c);
 c=extra.utilityTide.decorate(context,owner,inst,c);
 c=extra.utilityTop.decorate(context,owner,inst,c);
 c=extra.six.grantAuras(context,owner,inst,externalBlockState(context,owner,inst,extra.utilityNatureSupport.decorate(context,owner,inst,extra.utilityGuard.decorate(context,owner,inst,extra.saga.decorate(context,owner,inst,extra.combat.decorate(context,owner,inst,extra.firebird.decorate(context,owner,inst,extra.history.decorate(context,owner,inst,extra.continuation.decorate(context,owner,inst,extra.six.decorate(context,owner,inst,extra.shieldPhoto.decorate(context,owner,inst,extra.photo.decorate(context,owner,inst,c))))))))))));
 c=decorateSurvivor406(context,owner,inst,c,{card,ignored:abilitiesIgnored,isCreature});
 c=extra.samuraiDecorate932(context,owner,inst,c);
 // Super Guardman also counts as Guardman for this aura (QA48917).
 if(c.type==='creature'&&(c.guardman||c.superGuardman)&&context.players[owner].battle.some(x=>
  card(x).g1142GuardAura&&isCreature(context,x)&&!abilitiesIgnored(context,x))){
  c={...c,speedAttacker:true,poweredBreaker:true,g1116PoweredChoice:true,noAttack:false,
   noPlayerAttack:extra.six.playerStop567(context,owner,inst),noCreatureAttack:false};
 }
 if(c.type==='creature'&&c.speedAttacker){
  // Evaluate after all speed-attacker grants, without decorating the aura sources.
  for(const source of context.players[owner].battle){
   const aura=card(source).g813SpeedAura;
   if(aura&&isCreature(context,source)&&!abilitiesIgnored(context,source))
    c={...c,power:numeric(c.power)+aura.power,extraBreak:(c.extraBreak||0)+aura.extraBreak};
  }
 }
 if(!forPower&&c.g965OpponentCivilizationBreak){
  const n=extra.six.countBattleCivilizations(context,context.players[1-owner].battle);
  if(n)c={...c,extraBreak:(c.extraBreak||0)+n};
 }
 if(!forPower&&c.g1075ExtraBreakRace){
  const n=extra.six.countPower(context,inst,c,false,{zone:'battle',g561Elements:true,filter:{race:c.g1075ExtraBreakRace},amount:1});
  if(n)c={...c,extraBreak:(c.extraBreak||0)+n};
 }
 if(!forPower&&c.g1721PowerBreakers){
  const n=power(inst,inst.uid===context.attack?.attacker||inst.uid===context.attackLifecycle?.uid&&(inst.incarnation||0)===(context.attackLifecycle.incarnation||0),context);
  c={...c,...(n>=6000?{g818DoubleBreaker:true}:{}),...(n>=15000?{g1716TripleBreaker:true}:{})};
 }
 if(c.type==='creature'&&!inst.sealed&&!inst.faceDown){const n=extra.six.ladyAura2030(context,owner);if(n&&!abilitiesIgnored(context,inst))c={...c,blocker:true};}
 if(!forPower&&drakeSources2038(context,inst,c)&&power(inst,inst.uid===context.attack?.attacker,context)>=6000&&c.breaker!=='∞'&&!(c.breaker>=2))c={...c,breaker:2};
 const attackBreaker=context.attackLifecycle?.g807DoubleBreaker;
 const attackDouble=!forPower&&attackBreaker&&layers(inst).some(x=>x.uid===attackBreaker.uid&&(x.incarnation||0)===attackBreaker.incarnation);
 const grantedTriple=!forPower&&c.g1716TripleBreaker,priorTriple=c.breaker;
 if(grantedTriple&&!(c.breaker>=3)&&c.breaker!=='∞')c={...c,breaker:3};
 const grantedDouble=!forPower&&(attackDouble||c.g818DoubleBreaker);
 if(grantedDouble&&!(c.breaker>=2)&&c.breaker!=='∞')c={...c,breaker:2};
 const doubleBreakerChoice=c.g633DoubleBreaker||grantedDouble;
 if(c.type==='creature'&&(c.blocker||c.g716DragonBlock||c.g911BlockColors||
    context.attackLifecycle?.g814Blockers?.some(ref=>layers(inst).some(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation)))){
  const bonus=extra.six.blockerAura1226(context,owner);
  if(bonus)c={...c,power:numeric(c.power)+bonus,poweredBreaker:true,g1116PoweredChoice:true,
   g1226PlayerAttack:true,noPlayerAttack:extra.six.playerStop567(context,owner,inst)};
 }
 if(c.g2590UnderPower&&!forPower){const n=power(inst,inst.uid===context.attack?.attacker,context);c={...c,breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,n>=18000?4:n>=12000?3:n>=6000?2:1)};}
 // A granted threshold breaker reads power after continuous ability grants.
 if(c.g135PowerBreaker&&!forPower){const n=power(inst,inst.uid===context.attack?.attacker||inst.uid===context.attackLifecycle?.uid&&(inst.incarnation||0)===(context.attackLifecycle.incarnation||0),context);c={...c,breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,n>=6000?2:1)};}
 const choosePowered=(c.g1116PoweredChoice||c.poweredBreaker&&inst.godLinks?.length)&&c.breaker!==undefined&&c.breaker!==0;
 const civilizationBreaker=c.g1188CivilizationBreaker&&!forPower;
 const breakerChoices=(doubleBreakerChoice||choosePowered||civilizationBreaker||c.g1512Breaker||grantedTriple)&&!forPower?
  (civilizationBreaker&&c.breaker===undefined?[]:[c.breaker]):null;
 if(c.g444Crew&&!forPower){
  const n=extra.six.crewBreak444(context,owner,inst,c);
  breakerChoices?.push(n);
  c={...c,breaker:c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,n)};
 }
 if(c.poweredBreaker&&!forPower){
  const n=power(inst,inst.uid===context.attack?.attacker,context),count=n===Infinity?'∞':Math.max(1,1+Math.floor(n/6000));
  breakerChoices?.push(count);
  c={...c,breaker:count==='∞'||c.breaker==='∞'?'∞':Math.max(Number(c.breaker)||1,count)};
 }
 if(civilizationBreaker){
  const n=context.attack?.attacker===inst.uid&&context.attack.g1188CivilizationCount!==undefined?
   context.attack.g1188CivilizationCount:extra.six.manaCivilizationCount(context,owner);
  breakerChoices.push(n);
  c={...c,breaker:c.breaker==='∞'?'∞':Math.max(c.breaker??0,n)};
 }
 if(grantedTriple){breakerChoices.push(3);if(priorTriple!==undefined)breakerChoices.push(priorTriple);}
 if(c.g1512Breaker)breakerChoices?.push(c.g1512Breaker);
 if(breakerChoices)c={...c,g633BreakerChoices:[...new Set(doubleBreakerChoice?[2,...breakerChoices]:breakerChoices)]};
 if(!forPower&&c.g1021WorldBreaker){
  // Rule 509.2b: retain the other breaker abilities without adding a normal one-shield option.
  const existing=c.g633BreakerChoices??(c.breaker===undefined?[]:[c.breaker]);
  const choices=existing.filter(n=>n==='∞'?!c.worldBreaker:n>0);
  if(c.gBreaker)choices.push('g');
  c={...c,breaker:'∞',g633BreakerChoices:[...new Set([...choices,'world'])]};
 }
 if(!forPower&&c.g1816InfinityBreaker){
  const choices=[...(c.g633BreakerChoices||[]),
   ...(base.breaker!==undefined&&!base.worldBreaker?[base.breaker]:[]),
   ...(c.worldBreaker||c.g1021WorldBreaker?['world']:[]),'∞'];
  c={...c,breaker:'∞',g633BreakerChoices:[...new Set(choices)]};
 }
 if(context.attackLifecycle?.g814Blockers?.some(ref=>layers(inst).some(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation)))
  c={...c,blocker:true};
 if(c.g716DragonBlock)c={...c,blocker:true,g716DragonBlockOnly:!c.blocker};
 if(c.g911BlockColors)c={...c,blocker:true,g911ColorBlockOnly:!c.blocker};
 // These cards invalidate attack-prohibiting abilities, not summoning sickness or external effects.
 if(c.type==='creature'&&(c.g1693OwnAttackFree||c.blocker&&context.players[owner].battle.some(y=>!y.sealed&&!y.faceDown&&card(y).g1693BlockerAttack&&!abilitiesIgnored(context,y)&&isCreature(context,y))))
  c={...c,noAttack:false,noPlayerAttack:extra.six.playerStop567(context,owner,inst),noCreatureAttack:false,twoTappedAttack:false,needsBigAttack:false,g840PlayerAttackRequires:null,g692AttackOnlyBlockers:false,g483AttackCreatureColors:null};
 return ignoreBreakers1963(context,c);
}
// These continuous prohibitions remain external to the affected creature's abilities.
function globalCreatureRule1963(s,flag,owner=null){return (owner===null?s.players:[s.players[owner]]).some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&card(x)[flag]&&isCreature(s,x)&&!abilitiesIgnored(s,x)));}
function ignoreBreakers1963(s,c){
 if(c.type!=='creature'||!globalCreatureRule1963(s,'g1963IgnoreBreakers'))return c;
 return Object.fromEntries(Object.entries(c).filter(([key])=>key==='g1963IgnoreBreakers'||!/breaker/i.test(key)&&key!=='g444Crew'&&key!=='g1116PoweredChoice'));
}
export const playFaces=c=>c.g393JWDFaces?c.g393JWDFaces.map(f=>({id:c.id,limit:c.limit,...f})):c.spellFace?[c.spellFrontName?{...c,name:c.spellFrontName}:c,{id:c.id,limit:c.limit,...c.spellFace}]:[c];
const executionCard=c=>c.g39InGrave?{...c,civilizations:card(c.id).civilizations,civ:card(c.id).civ,g39InGrave:false}:c;
const graveLockSpell614=c=>c.type==='spell'&&civilizations(c).some(color=>color==='光'||color==='自然');
function graveNameSpellBlocked614(s,p,c){
 if(!s.players[1-p].battle.some(x=>card(x).g614GraveNameSpellLock&&!abilitiesIgnored(s,x)&&isCreature(s,x)))return false;
 const name=c.name.normalize('NFKC').replace(/\s/g,'');
 return s.players[p].grave.some(x=>!x.faceDown&&playFaces(card(x)).some(f=>graveLockSpell614(f)&&f.name.normalize('NFKC').replace(/\s/g,'')===name));
}
function labyrinthSpellBlocked1297(s,p,c,pendingBreak){
 if(c.type!=='spell')return false;
 const shields=owner=>{
  if(pendingBreak?.defender===owner)return pendingBreak.remaining;
  const current=s.players[owner].shields;
  return typeof current==='number'?current:current.length;
 };
 return shields(1-p)>shields(p)&&s.players[1-p].battle.some(x=>
  card(x).g1297LabyrinthSpellMax&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&
  costValue(c)<=(effectiveCard(x,s).g1297LabyrinthSpellMax??-1));
}
export function handIsPublic(s,p){
 return s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1333Delfin&&
  isCreature(s,x)&&!abilitiesIgnored(s,x));
}
function handHasPublicCards(s,p){
 return handIsPublic(s,p)||s.players[p].hand.some(x=>vividRevealed1335(s,p,x));
}
export function visibleOpponentHand(s,p){
 const d=s.decision,opponent=1-p;
 if(d?.player===p&&['g34_BlindReveal803','g34_BlindDiscard773','g34_BlindHandMana675','g34_BlindHandBottom1154'].includes(d.task?.op))return [];
 const hand=s.players[opponent].hand;
 return handIsPublic(s,opponent)?hand:hand.filter(x=>vividRevealed1335(s,opponent,x));
}
const judgmentCrest1348=c=>String(c.race).split('/').some(r=>r==='裁きの紋章'||r==='裁きの紋章Z');
function crestPermission1348(s,p,c){
 return c.type==='spell'&&judgmentCrest1348(c)&&Array.isArray(s.players[p].shields)&&
  s.players[p].shields.some(root=>shieldCards(root).some(x=>x.faceUp&&card(x).g1348Justice));
}
function needsZoneMana1359(s,p,c){
 return c?.type==='creature'&&!c.crossing&&s.active===p&&(s.players[1-p].battle.some(x=>
  card(x).g1359Radon&&isCreature(s,x)&&effectiveCard(x,s).g1359Radon)||
  (s.extLimits||[]).some(l=>l.kind==='g2227MomoMana'&&l.player===p&&l.targetTurns===s.players[p].turns))&&wouldEnterCreature(s,p,c);
}
function unpaidExecutionBlocked1358(s,p,c){
 if(c?.type==='spell'&&extra.spellPermission(s,p,c))return false;
 return (c?.type==='spell'||c?.type==='creature')&&s.players[1-p].battle.some(x=>
  (x.psychicLinks?.length||x.g1357Copies?.length)&&effectiveCard(x,s).g1358UnpaidLock)||
  c?.type==='spell'&&!extra.spellPermission(s,p,c)&&s.players[1-p].battle.some(x=>
   !x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1634UnpaidSpellLock);
}
function canExecuteUnpaid(s,p,c){return !unpaidExecutionBlocked1358(s,p,c)&&!needsZoneMana1359(s,p,c);}

function d2EntryLocked2184(s,c){return !!c?.d2Field&&s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2184D2Lock)&&own.battle.some(x=>!x.faceDown&&card(x).d2Field));}
// Reading a spell in a held state is not a zone departure (QA31886,44363).
// Keep the explicit zone-wide casting ban on Atmosphere Kill distinct from
// Genka's otherwise identical stay-in-grave ability; old definitions stay intact.
function spellOriginAllowed2479(s,origin,owner){
 if(origin==='grave')return !s.players[1-owner].battle.some(x=>{
  const d=effectiveCard(x,s);
  return !x.sealed&&!x.faceDown&&isCreature(s,x)&&d.g277GraveLock&&
   String(d.text||'').split('【呪文面】')[0].includes('呪文は、相手の墓地から唱えられない');
 });
 return origin==='mana'||canMoveZone(s,owner,origin);
}
export function canCastSpell(s,p,c,origin=null,originOwner=p,pendingBreak=null){
 c=executionCard(c);
 if(origin==='deck'&&c?.type!=='spell'&&deckEntryBlocked2557(s,p))return false;
 if(d2EntryLocked2184(s,c))return false;
 if(c.g2168ShieldDeficit&&s.players[1-p].shields.length<=s.players[p].shields.length)return false;
 if(c.g1968TraditionalCastle&&(!s.players[p].shields.length||!canAddShield(s,p)))return false;
 // This permission ignores casting-prohibition abilities, while physical zone movement remains required.
 if(extra.spellPermission(s,p,c))return ['grave','mana'].includes(origin)||canMoveZone(s,originOwner,origin);
 // Casting from another player's grave/mana still obeys the caster's Apul prohibition (QA44363).
 if(c.type==='spell'&&['grave','mana'].includes(origin)&&s.players[1-p].battle.some(x=>isCreature(s,x)&&effectiveCard(x,s).g44Apul))return false;
 if(c.type==='land')return false;
 if(c.type==='spell'&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2201NoSpells))return false;
 if(c.g1627NoExtraTurnCast&&s.g31ExtraTurn)return false;
 if(duplicateDuelist1367(s,p,c)||c.g1367Duelmate&&origin!==null&&origin!=='extra')return false;
 if(joeOrder1363(s)!==null){c=withoutCivilizations1363(c);if(origin==='grave')c=graveSpellColors2458(s,originOwner,{},c);}
 if(c.forbiddenCore||c.ritual||c.startCard)return false;
 if(['creature','spell'].includes(c.type)&&s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2018SmallCastLock&&costValue(c)<=s.players[1-p].hand.length))return false;
 if(c.type==='spell'&&!spellOriginAllowed2479(s,origin,originOwner)||origin&&!extra.originAllowed(s,p,origin))return false;
 if(c.type==='spell'&&origin!==null&&origin!=='hand'&&opponentHandOnly2218(s,p))return false;
 // Recheck the visible shield when actually casting a declared trigger (QA44311).
 if(crestPermission1348(s,p,c))return true;
 if(labyrinthSpellBlocked1297(s,p,c,pendingBreak))return false;
 if(c.type==='spell'&&s.active===p&&costValue(c)>=4&&s.players.some(owner=>owner.battle.some(x=>card(x).g671OwnTurnSpellMin&&costValue(c)>=effectiveCard(x,s).g671OwnTurnSpellMin)))return false;
 if(c.type==='spell'&&[c.name,...(c.additionalNames||[]),...(c.g1705RubyNameParts||[])].some(name=>String(name||'').includes('・'))&&s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2068MiddleDotSpellLock))return false;
 if(c.type==='spell'&&graveNameSpellBlocked614(s,p,c))return false;
 if(c.type==='spell'&&s.players.some(v=>v.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1617GraveColorLock))&&
  s.players[p].grave.some(x=>playFaces(zoneCard(s,p,x,'grave')).some(f=>f.type==='spell'&&civilizations(f).some(color=>civilizations(c).includes(color)))))return false;
 if(c.type==='spell'&&s.attackLifecycle?.g494SpellLock===p)return false;
 if(c.type==='spell'&&!civilizations(c).includes('光')&&s.players[1-p].battle.some(x=>effectiveCard(x,s).g595NonLightSpellLock))return false;
 if(!extra.requested393D.allowedCast(s,p,c))return false;
 if(c.type==='spell'&&s.attack&&s.active===1-p&&s.players[1-p].battle.some(x=>x.uid===s.attack.attacker&&effectiveCard(x,s).g277AttackSpellLock))return false;
 if(!extra.saga.allowedCast(s,p,c)||!extra.cyber.allowedCast(s,p,c,origin)||!extra.combat.allowedCast(s,p,c,origin))return false;
 if(c.type==='spell'&&origin==='grave'&&s.players.some(v=>v.battle.some(x=>card(x).g592GraveSpellLock&&!abilitiesIgnored(s,x)&&isCreature(s,x))))return false;
 if(c.type==='castle'&&!canAddShield(s,p))return false;
 if(!extra.environment.allowedCast(s,p,c)||!extra.six.allowedCast(s,p,c))return false;
 if(c.type==='spell'&&s.active===1-p&&s.players[1-p].battle.some(x=>effectiveCard(x,s).g32Dolf))return false;
 if(!extra.viride.spellAllowed(s,p,c))return false;
 return extra.spellPermission(s,p,c)||extra.allowedCard(s,p,c)&&(c.type!=='spell'||(extra.allowedSpell(s,p,c)&&extra.six.allowsNonLightSpells687(s,c)&&!s.players[1-p].battle.some(x=>!x.sealed&&effectiveCard(x,s).g473OpponentSpellLock)&&!s.players[1-p].battle.some(x=>c.cost<=(effectiveCard(x,s).spellLockMaxCost??-1))&&!(s.extLimits||[]).some(l=>l.player===p&&(l.kind==='cast'||l.kind==='spellCostLock'&&costValue(c)<=l.max||l.kind==='g2173HandSpellLock'&&costValue(c)<=s.players[1-p].hand.length&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource})||l.kind==='numberCast'&&(l.creatureSource||!spellIgnored(s,{type:'spell',cost:4}))&&costValue(c)===(l.cost==='∞'?Infinity:l.cost)))));
}
export const canUntap=(c,atStart=false)=>!c.sealed&&!c.tapLocks?.length&&!c.g32NoUntap&&!c.g34NoUntap&&(atStart===true||!c.g2397NoEffectUntap);
function cannotUntapSpellMana(s,x){
 return !x.faceDown&&playFaces(card(x)).some(c=>c.type==='spell')&&
  s.players.some(owner=>owner.battle.some(y=>!y.sealed&&!y.faceDown&&card(y).g1302SpellManaLock&&
   isCreature(s,y)&&!abilitiesIgnored(s,y)));
}
const canUntapMana=(s,x)=>canUntap(x)&&!cannotUntapSpellMana(s,x);
export const skipsStartUntap=(s,c)=>!!c.skipUntap||(c.g170StartFreeze||[]).some(e=>!spellIgnored(s,{type:'spell',cost:e.spellCost,spellSource:e.spellSource}));
function preventsStartUntap(s,p,c,definition=effectiveCard(c,s)){
 return isCreature(s,c)&&s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g2407Luna&&effectiveCard(x,s).g2407Luna))||definition.g26Zaze||definition.g40StartNoUntap||
  definition.g1166StartUntapRequiresD2&&!extra.six.ownCondition(s,p,{g580D2Field:true});
}
export function validateDeck(deck){
 const errors=[];
 if(!deck||!Array.isArray(deck.cards))return ['デッキ形式が正しくありません'];
 let total=0;const counts={};
 for(const row of deck.cards){
  if(!row||typeof row.id!=='string'||!Number.isSafeInteger(row.count)||row.count<1||row.count>40){errors.push('カードの枚数が正しくありません');continue;}
  total+=row.count;counts[row.id]=(counts[row.id]||0)+row.count;
 }
 for(const[id,n]of Object.entries(counts)){const c=catalogue.get(id);if(!c)errors.push(`未対応カード：${id}`);else if(c.ritual||c.forbiddenCore)errors.push(c.name+'は対戦開始時カードのセットに含まれます');else if(extraDeckZone(c))errors.push(c.name+'は'+EXTRA_DECK_ZONES[extraDeckZone(c)].label+'に設定してください');else if(n>deckCopyLimit(c,deck))errors.push(`${c.name}は${deckCopyLimit(c,deck)}枚までです`);}
 if(total!==40)errors.push(`40枚必要です（現在${total}枚）`);
 errors.push(...extraDeckErrors(deck,id=>catalogue.get(id)));
 return [...new Set(errors)];
}
const effectContexts=new WeakMap();
const effectActor=s=>effectContexts.get(s)??null;
function withEffect(s,p,fn){const prev=effectContexts.get(s),graves=extra.requested393P.graveSnapshot(s);let completed=false;effectContexts.set(s,p);try{const result=fn();completed=true;return result;}finally{const graveTriggered=completed&&extra.requested393P.graveObserved(s,graves);if(prev===undefined)effectContexts.delete(s);else effectContexts.set(s,prev);if(graveTriggered&&prev===undefined)advance(s);}}
let randomSource=null;
let manaTransaction=null;
const deckLists1365=new WeakMap(),committedDeckMoves1365=new WeakSet();
const deckTaskContexts1365=new WeakMap();
const deckProtected1365=(s,p)=>Object.entries(s.players[p]).filter(([k,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(k)).flatMap(([,v])=>v);
function pruneDeckReferences1365(s,t){
 if(!t||!s.g1365InvalidDeckRefs)return;
 const invalid=new Set(s.g1365InvalidDeckRefs.flat());
 for(const key of ['ids','uids','remaining','ordered','selected','g255Plans'])if(Array.isArray(t[key]))
  t[key]=t[key].filter(x=>!invalid.has(typeof x==='string'?x:x?.uid));
}
function withDeckTask1365(s,t,fn){
 const previous=deckTaskContexts1365.get(s);deckTaskContexts1365.set(s,t);
 pruneDeckReferences1365(s,t);
 try{return fn();}finally{if(previous)deckTaskContexts1365.set(s,previous);else deckTaskContexts1365.delete(s);}
}
function freshDeckLook1365(s,p,cards){
 if(s.g1365DeckOrigins)for(const x of cards)s.g1365DeckOrigins[x.uid]={p,index:s.players[p].deck.indexOf(x),serial:x.zoneSerial,tapped:x.tapped};
 if(s.g1365InvalidDeckRefs){const ids=new Set(cards.map(x=>x.uid));s.g1365InvalidDeckRefs[p]=s.g1365InvalidDeckRefs[p].filter(uid=>!ids.has(uid));}
}
function deckChoiceValid1365(s,value){
 const uid=typeof value==='string'?value:value?.uid;
 if(!uid||!s.g1365InvalidDeckRefs)return true;
 return !s.g1365InvalidDeckRefs.some((ids,p)=>ids.includes(uid)&&s.players[p].deck.some(x=>x.uid===uid)&&!deckProtected1365(s,p).includes(uid));
}
const deckShuffleSources1365=s=>s.players.flatMap((own,owner)=>own.battle.flatMap(x=>{
 if(x.sealed||x.faceDown)return [];
 const printed=card(x);if(!printed.g1365DeckShuffle&&!printed.g2430DeckBottom)return [];
 const c=effectiveCard(x,s),bottom=c.g2430DeckBottom;
 return printed.g1365DeckShuffle&&c.g1365DeckShuffle?[{source:x.cardId,owner,to:'deckShuffle1365'}]:
  bottom&&isCreature(s,x)?[{source:x.cardId,owner,to:'deckBottom2430',bottom}]:[];
}));
function trackDeckOrigins1365(s){
 if(!s.g1365DeckOrigins&&!deckShuffleSources1365(s).length)return;
 const origins=s.g1365DeckOrigins??={};
 for(const [p,own] of s.players.entries()){
  for(const [index,x] of own.deck.entries())origins[x.uid]={p,index,serial:x.zoneSerial,tapped:x.tapped};
  for(const zone of ['deck','hand','grave','mana','battle','shields','extra','seals','abyss']){
   if(!own[zone])continue;
   deckLists1365.set(own[zone],{s,p,zone});
   if(zone!=='deck')for(const x of own[zone])for(const y of zone==='shields'?shieldCards(x):layers(x))delete origins[y.uid];
  }
 }
}
// A destination token records that a replacement has already applied. It must
// never pass through the ordinary deck/grave replacements a second time.
function deckEntryBlocked2557(s,p){return s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2557NoEnemyDeckEntry);}
// Attaching beneath a battle card is not zone entry (QA47361).
function deckDestinationBlocked2557(s,p,to){return !['hand','deck','deckTop','deckFourth','under','deckShuffle1365','deckBottom2430'].includes(to)&&deckEntryBlocked2557(s,p);}
function deckGraveBlocked2421(s,p){return deckEntryBlocked2557(s,p)||s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2421NoEnemyDeckGrave);}
function retainDeckCards2421(s,cards){
 const rows=cards.map(x=>({x,before:deckState2421(s,x)})).filter(r=>r.before);
 // Never reorder cards already moved elsewhere in the library by this effect.
 for(const {x,before}of rows.sort((a,b)=>a.before.index-b.before.index)){
  const freePosition=x.g2557ShuffledCast;
  for(const k of Object.keys(x))delete x[k];Object.assign(x,structuredClone(before.state));const deck=s.players[before.p].deck;
  if(!deck.some(y=>y.uid===x.uid)){const after=(before.order||[]).slice(before.index+1).find(uid=>deck.some(y=>y.uid===uid)),prior=(before.order||[]).slice(0,before.index).findLast(uid=>deck.some(y=>y.uid===uid));const index=after?deck.findIndex(y=>y.uid===after):prior?deck.findIndex(y=>y.uid===prior)+1:Math.min(before.index,deck.length);deck.splice(index,0,x);}
  delete x.g2557ShuffledCast;
  noteZone1653(s,before.p,'deck',x);
  if(freePosition)extra.put(s,extra.task('g11_Insert',before.p,x.cardId,{uids:[x.uid]}));
 }
 return cards.filter(x=>!rows.some(r=>r.x===x));
}
function deckDestination1365(s,p,to,fallback=to){
 if(deckDestinationBlocked2557(s,p,to))return 'deckStay2421';
 if(deckGraveBlocked2421(s,p)){if(to==='grave')return 'deckStay2421';if(fallback==='grave')fallback=to;}
 const shuffles=deckShuffleSources1365(s).filter(r=>!r.bottom||(!r.bottom.opponentsOnly||r.owner!==p)&&(!r.bottom.zones||r.bottom.zones.includes(to==='under'?'battle':to)));
 if(!shuffles.length)return fallback;
 if(['hand','deck','deckTop','deckFourth'].includes(to))return to;
 const options=[...shuffles];
 for(const [owner,own] of s.players.entries())for(const x of own.battle){
  const c=effectiveCard(x,s);
  if(c.deckRedirect&&!deckGraveBlocked2421(s,p))options.push({source:x.cardId,owner,to:'graveReplacement1365'});
  if(owner===1-p&&!deckGraveBlocked2421(s,p)&&(to==='mana'&&c.ningyo&&s.active===p||to==='shields'&&(c.g1781OwnTurnShieldGrave&&s.active===p||c.g2372OwnEffectShieldGrave&&effectActor(s)===p)))
   options.push({source:x.cardId,owner,to:'graveReplacement1365'});
 }
 const owner=options.some(x=>x.owner===s.active)?s.active:1-s.active;
 const choices=options.filter(x=>x.owner===owner);
 if(new Set(choices.map(x=>x.to)).size===1)return choices[0].to;
 const tx=manaTransaction;
 if(!tx)throw Error('山札移動の置換を選ぶための処理がありません');
 const index=tx.deckIndex++,selected=tx.deckChoices[index];
 if(selected===undefined)throw new DeckSelectionRequired1365({player:owner,deckIndex:index,
  choices:choices.map(x=>({...x,label:card(x.source).name+'で'+(x.to==='deckShuffle1365'?'山札をシャッフル':x.to==='deckBottom2430'?'山札の下へ置く':'墓地へ置く')}))});
 if(!Number.isInteger(selected)||!choices[selected])throw Error('山札移動の置換を確認できません');
 return choices[selected].to;
}
function commitDeckMove1365(s,p,to,cards){
 if(to==='deckStay2421'){if(retainDeckCards2421(s,cards).length)throw Error('山札にとどめるカードの元の位置がありません');return;}
 if(to==='deckBottom2430'){
  // This replacement does not change zones or expose an unknown card (QA49081).
  const own=s.players[p];
  if(cards.length>1){
   const left=[...cards],ordered=[],tx=manaTransaction;
   if(!tx)throw Error('山札の下に置く順序を選ぶための処理がありません');
   while(left.length>1){
    const index=tx.deckIndex++,selected=tx.deckChoices[index];
    if(selected===undefined)throw new DeckSelectionRequired1365({player:p,deckIndex:index,g2430BottomOrder:true,
     title:'山札の下に置く順序を選ぶ（先に置くカードから）',
     choices:left.map((x,i)=>({label:'元の順番で'+(cards.indexOf(x)+1)+'枚目',g2430Position:cards.indexOf(x),score:cards.length-i}))});
    if(!Number.isInteger(selected)||!left[selected])throw Error('山札の下に置く順序を確認できません');
    ordered.push(left.splice(selected,1)[0]);
   }
   cards=[...ordered,...left];
  }
  for(const x of cards){
   const before=deckState2421(s,x),origin=s.g1365DeckOrigins?.[x.uid];
   if(before){for(const k of Object.keys(x))delete x[k];Object.assign(x,structuredClone(before.state));}
   else{clearBattleState(x,'deck');if(origin?.serial===undefined)delete x.zoneSerial;else x.zoneSerial=origin.serial;x.tapped=origin?.tapped??false;}
   remove(own.deck,x.uid);own.deck.push(x);noteZone1653(s,p,'deck',x);delete s.g1365DeckOrigins?.[x.uid];
  }
  log(s,p,'deckBottom2430','山札からの移動を置換し、カードを確認せず山札の下に置く');return;
 }
 const origins=cards.map(x=>s.g1365DeckOrigins?.[x.uid]);
 if(s.g1365Shuffled?.action!==s.actions)s.g1365Shuffled={action:s.actions,uids:[]};
 const movedIds=new Set(cards.map(x=>x.uid));
 s.g1365Shuffled.uids=s.g1365Shuffled.uids.filter(uid=>!movedIds.has(uid));
 for(const x of cards){
  delete s.g1365DeckOrigins?.[x.uid];
  committedDeckMoves1365.add(x);
 }
 if(to==='deckShuffle1365'){
  s.g1365Shuffled.uids.push(...movedIds);
  const own=s.players[p];
  const task=deckTaskContexts1365.get(s),possible=new Set([...deckProtected1365(s,p),...(task?.ids||[]),...(task?.uids||[]),...movedIds]);
  const elsewhere=new Set(s.players.flatMap(own=>['hand','grave','mana','battle','shields','extra','seals','abyss'].flatMap(z=>(own[z]||[]).flatMap(x=>z==='shields'?shieldCards(x):layers(x))).map(x=>x.uid)));
  const invalid=[...possible].filter(uid=>!elsewhere.has(uid));
  (s.g1365InvalidDeckRefs??=[[],[]])[p]=[...new Set([...(s.g1365InvalidDeckRefs?.[p]||[]),...invalid])];
  for(const [key,v] of Object.entries(own))if(Array.isArray(v)&&/Protected$|Reveals$/.test(key))own[key]=[];
  for(const t of [task,...(s.extTasks||[])])pruneDeckReferences1365(s,t);
  for(const [i,x] of cards.entries()){
   remove(own.deck,x.uid);clearBattleState(x,'deck');
   const old=origins[i];
   if(old?.serial===undefined)delete x.zoneSerial;else x.zoneSerial=old.serial;
   x.tapped=old?.tapped??false;
  }
  if(deckLocked(s,p)){for(const [i,x] of cards.entries()){const before=own.deck.findIndex(y=>(s.g1365DeckOrigins?.[y.uid]?.index??origins[cards.findIndex(x=>x.uid===y.uid)]?.index??Infinity)>(origins[i]?.index??Infinity));own.deck.splice(before<0?own.deck.length:before,0,x);}shuffleLibrary(s,p);}else shuffleLibrary(s,p,cards);
  deckLists1365.set(own.deck,{s,p,zone:'deck'});
  log(s,p,'deckShuffle1365','山札からの移動を置換し、カードを確認せず山札をシャッフルする');
 }else{
  if(to==='graveReplacement1365')for(const x of cards){skipCarolReturn.add(x);skipGraveShuffle1346.add(x);}
  addZone(s,p,to==='graveReplacement1365'?'grave':to,...cards);
 }
 for(const x of cards)committedDeckMoves1365.delete(x);
}
function attachDeckUnder2430(s,p,host,x,{faceDown=false}={}){
 const hostOwner=host.cardOwner??s.players.findIndex(own=>own.battle.includes(host));
 if(hostOwner!==(x.cardOwner??p)){
  if(retainDeckCards2421(s,[x]).length)throw Error('置けない進化元の山札内の位置を確認できません');
  return false;
 }
 const to=deckDestination1365(s,p,'under');
 if(to!=='under'){commitDeckMove1365(s,p,to,[x]);return false;}
 clearBattleState(x,'battle');if(faceDown)x.faceDown=true;
 (host.under??=[]).push(x);noteZone1653(s,p,'battle',x);return true;
}
function addDeckZone1365(s,p,to,...cards){
 if(!cards.length)return;noteZone1653(s,p,'deck',...cards);
 const destination=deckDestination1365(s,p,to);
 if(destination===to&&!deckShuffleSources1365(s).length){addZone(s,p,to,...cards);return;}
 commitDeckMove1365(s,p,destination,cards);
}
function redirectTrackedDeckCards1365(s,player,zone,cards){
 if(!s.g1365DeckOrigins)return cards;
 if(['hand','deck','deckTop','deckFourth'].includes(zone)){
  if(zone==='hand')for(const x of cards)delete s.g1365DeckOrigins[x.uid];
  return cards;
 }
 const intercepted=new Set();
 for(const p of [0,1]){
  const moved=cards.filter(x=>!committedDeckMoves1365.has(x)&&s.g1365DeckOrigins[x.uid]?.p===p);
  if(!moved.length||!deckShuffleSources1365(s).length)continue;
  const to=deckDestination1365(s,p,zone);
  if(to===zone)continue;
  commitDeckMove1365(s,p,to,moved);
  for(const x of moved)intercepted.add(x);
 }
 return cards.filter(x=>!intercepted.has(x));
}
// Hypothetical positions use their own deterministic RNG, including on the server.
const aiProjections=new WeakSet();
let aiPlanningDepth=0;
export function setRandomSource(source=null){if(source!==null&&typeof source!=='function')throw TypeError('乱数源が正しくありません');randomSource=source;}
export function random(state){
 const external=randomSource&&!aiPlanningDepth&&!aiProjections.has(state),next=()=>{if(external)return randomSource();let t=state.rng+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
 // Replay the same random samples when a human revises a payment. Never reroll.
 if(manaTransaction){const t=manaTransaction,i=t.randomIndex++;if(i===t.randomTape.length)t.randomTape.push(next());else if(!external)next();return t.randomTape[i];}return next();
}
export function shuffled(items,seed){const s={rng:seed>>>0},out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const instance=(id,uid,artId)=>({cardId:id,uid,...(artId?{artId}:{}),tapped:false,entered:0,buff:0,unblocked:false});
export function createGame(decks,{seed=1,first=0,challenge=null}={}){
 for(const d of decks){const e=validateDeck(d);if(e.length)throw Error(e.join(' / '));}
 if(!sameDeckFormat(...decks))throw Error('同じフォーマットのデッキを選んでください');
 const s={seed:seed>>>0,rng:(seed^0x317)>>>0,first,active:first,turn:1,round:1,roundEnded:0,phase:'charge',winner:null,reason:'',decision:null,after:[],log:[],actions:0,version:ENGINE_VERSION,metrics:[0,1].map(()=>({played:{},earlyPlayed:{},firstCreature:null,charges:0,breaks:0,triggers:0,turns:0}))};
 if(decks.some(d=>d.cards.some(x=>(card(x.id)?.g1365DeckShuffle||card(x.id)?.g2430DeckBottom))))s.g1365DeckRules=true;
 s.players=decks.map((d,p)=>{
  let n=0;const artwork=cleanDeckArt(d),copies=new Map();
  const instances=rows=>rows.flatMap(r=>Array.from({length:r.count},()=>{const index=copies.get(r.id)||0;copies.set(r.id,index+1);return instance(r.id,`${p}-${n++}`,artwork[r.id]?.[index]);}));
  const deck=shuffled(instances(d.cards),seed^(p?0x9e3779b9:0x42));
  const startingExtra=deckFormat(d)===ADVANCE?instances(d.extraCards||[]):[];
  const player={name:d.name,knownDeck:d.cards.map(r=>({id:r.id,count:r.count})),deck,hand:[],shields:[],mana:[],battle:[],grave:[],extra:startingExtra,seals:[],turns:0};
  if(d.grCards?.length)player.gr=shuffled(instances(d.grCards),seed^(p?0x85ebca6b:0xc2b2ae35));
  if(d.startCards?.length){
   const [start]=instances(d.startCards);
   player.battle.push(start);start.cardOwner=p;
   const {startCard}=card(start);
   if(startCard.parts)for(const part of startCard.parts){
    const piece=instance(part.id,`${p}-${n++}`);
    piece.cardOwner=p;piece.startHost=start.uid;
    if(part.forbiddenCore)(start.under??=[]).push(piece);
    else player.battle.push(piece);
   }
   for(let i=0;i<startCard.seals;i++){
    const seal=deck.shift();seal.faceDown=true;seal.sealOf=start.uid;
    if(startCard.kind==='finalForbidden')seal.forbiddenCorner=i;
    player.seals.push(seal);
   }
  }
  player.shields=deck.splice(0,5);
  player.hand=deck.splice(0,5);
  return player;
 });
 if(deckFormat(decks[0])===ADVANCE)s.format=ADVANCE;
 for(const p of [0,1])if(s.players[p].battle.some(x=>card(x).startCard?.kind==='zeroryu'))
  s.players[1-p].hand.push(s.players[1-p].deck.shift());
 if(challenge){if(challenge.seat!==1||!CHALLENGER_IDS.includes(challenge.heroId))throw Error('チャレンジの設定が正しくありません');s.challenge={heroId:challenge.heroId,seat:1,signature:[...(challenge.signature||[])]};
  const own=s.players[1],pool=[...own.hand,...own.deck],chosen=new Set(chooseHeroOpening(pool.map(x=>({id:x.cardId,uid:x.uid,faces:playFaces(card(x))})),challenge.heroId));
  own.hand=pool.filter(x=>chosen.has(x.uid));own.deck=pool.filter(x=>!chosen.has(x.uid));
 }
 s.players[first].turns=1;s.metrics[first].turns=1;
 const firstFields=extra.six.firstFields2123(s,first);
 for(const e of firstFields)enqueueEffect(s,first,e);
 if(firstFields.length)s.decision={type:'effectOrder',player:first};
 log(s,first,'start','対戦開始。先攻の最初のドローを省略');return s;
}
function log(s,p,type,text,extra={}){s.log.push({index:s.log.length,turn:s.turn,round:displayTurn(s),player:p,type,text,...extra});}
function endGame(s,winner,reason){
 const attacker=reason==='ダイレクトアタックが成立'&&s.attack&&s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);
 s.winner=winner;s.reason=reason;s.decision=null;delete s.lossEvent;
 log(s,winner,'finish',attacker?`${card(attacker).name}の${reason}`:reason,attacker?{cardId:attacker.cardId}:{});
}
function finish(s,winner,reason,kind='win',condition=null){
 if(s.winner!==null)return;if(extra.noLose(s,1-winner,condition==='directAttack'?'directAttack':kind)){log(s,1-winner,'lossPrevented','ゲームに負けない効果が適用中');return;}
 const attackWin=condition==='directAttack'||kind==='win'&&winner===s.active&&!!(s.attack||s.attackLifecycle);
 const g2069AbilityWin=kind==='win'&&condition!=='directAttack';
 if(kind!=='replacementWin'&&extra.lossOptions(s,1-winner,{attackWin,g2069AbilityWin}).length){s.lossEvent??={winner,loser:1-winner,reason,condition,g2069AbilityWin,...(attackWin?{attackWin:true}:{})};return;}
 endGame(s,winner,reason);
}
function deckCheck(s,p){if(!s.players[p].deck.length&&!extra.deckSafe(s,p))finish(s,1-p,`${s.players[p].name}の山札がなくなった`,'loss','deck');}
// State-based defeat is checked before queued death abilities (official QA36823).
function advanceLoss(s){
 const e=s.lossEvent;if(!e||s.winner!==null)return false;
 if(['g12Loss','g12NoirPay2392','g25_Oni','g24_UraReplace','g34_Custom'].includes(s.decision?.task?.op))return true;
 if(!e.captured){e.resume=s.decision;e.captured=true;}
 const choices=extra.lossOptions(s,e.loser);if(!choices.length){endGame(s,e.winner,e.reason);return true;}
 s.decision={type:'extended',player:e.loser,source:choices[0].cardId,title:'敗北を置き換える効果を選ぶ',task:extra.task('g12Loss',e.loser,choices[0].cardId),choices};return true;
}
function replaceStackLoss1137(s,p,uid){
 const event=s.lossEvent,host=s.players[p].battle.find(x=>x.uid===uid);
 if(!event||event.loser!==p||!host||!extra.six.stackLossSources1137(s,p).includes(host))
  throw Error('適用できない進化元の敗北置換です');
 const below=[host,...(host.godLinks||[])].flatMap(x=>(x.under||[]).flatMap(layers));
 for(const x of below)moveBattleCard(s,p,x.uid,'grave');
 completeLossReplacement(s,card(host).name+'の下の'+below.length+'枚を墓地に置いて敗北を置換');
}
function replaceLoss(s,p,uid){
 const e=s.lossEvent,own=s.players[p],x=own.battle.find(x=>x.uid===uid);if(!e||e.loser!==p||!x||!extra.canLeave(s,p,x))throw Error('適用できない敗北置換です');
 const snapshot=extra.leaveSnapshot(s,[{player:p,uid}]),all=layers(x);recordLastPower(s,p,x,all);extra.leaving(s,p,x,!!effectiveCard(x,s).kakuLeave,snapshot,'grave',true);
 rememberEvolutionGraveSources(s,p,x,all,null,new Set([x.uid]));
 remove(own.battle,uid);for(const y of all)clearBattleState(y);addZone(s,own,'grave',...all);if(s.attack&&[s.attack.attacker,s.attack.target,s.attack.blockUid].includes(uid))s.attack=null;
 log(s,p,'lossReplace',card(x).name+'をかわりに破壊し、敗北を置換',{cardId:x.cardId});delete s.lossEvent;s.decision=e.resume;
 if(e.condition==='deck'&&!own.deck.length)finish(s,e.winner,e.reason,'loss','deck');
}
function replaceLoss2392(s,p,value){
 const event=s.lossEvent,own=s.players[p],x=own.battle.find(x=>x.uid===value.uid);if(!event||event.loser!==p||!x)throw Error('敗北置換の対象がありません');
 if(value.kind==='noir2392'){
  const ids=value.cards||[];if(ids.length!==2||new Set(ids).size!==2||own.shields.length||!effectiveCard(x,s).g2392Noir||!ids.every(uid=>{const y=own.battle.find(y=>y.uid===uid);return y&&!y.sealed&&!y.faceDown&&isCreature(s,y)&&!isEvolution(y)&&extra.canLeave(s,p,y,{replacement:true,destroy:true,skip577Stay:true})&&!extra.six.zeroSafe(s,y)&&!extra.six.destroySafe409(s,y);}))throw Error('破壊できる進化ではない2体が必要です');
  destroyReplacementCards(s,p,ids);completeLossReplacement(s,'覇王ノワールモナーク：進化ではないクリーチャー2体を破壊して敗北を置換');return;
 }
 if(!extra.lossOptions(s,p).some(o=>o.value?.kind===value.kind&&o.value.uid===value.uid))throw Error('適用できない敗北置換です');
 if(value.kind==='maximum2392'){
  (s.g12NoLose??=[]).push({p,turn:s.turn});completeLossReplacement(s,'マキシマムを山札に加えてシャッフルし、このターン敗北しない');
  moveCreatures(s,[{player:p,uid:x.uid,to:'deck',destroy:false,replacement:true,g731Shuffling:true}]);return;
 }
 if(value.kind==='gabriela2392'){
  for(const player of[0,1])(s.extLimits??=[]).push({kind:'attack',player,controller:p,who:s.active,expires:'end'});
  (s.g537Delays??=[]).push({p,source:x.cardId,uid:x.uid,incarnation:x.incarnation||0,turn:s.turn,when:'nextOwnEnd',defs:[{op:'Lose1779'}]});replaceLoss(s,p,x.uid);
 }
}
function replaceHandLoss(s,p,uid){const e=s.lossEvent,x=s.players[p].hand.find(x=>x.uid===uid);if(!e||e.loser!==p||!x||!extra.lossOptions(s,p).some(o=>o.value?.kind==='baba'&&o.value.uid===uid))throw Error('適用できない手札の敗北置換です');remove(s.players[p].hand,uid);clearBattleState(x,'deck');s.players[p].deck.push(x);delete s.lossEvent;s.decision=e.resume;log(s,p,'lossReplace',card(x).name+'を公開して山札の下に置き、敗北を置換',{cardId:x.cardId});}
function replaceJohnnyHandLoss(s,p,uid){const e=s.lossEvent,own=s.players[p],x=own.hand.find(x=>x.uid===uid);if(!e||e.loser!==p||!x||!extra.lossOptions(s,p).some(o=>o.value?.kind==='johnnyHand'&&o.value.uid===uid))throw Error('適用できない手札の敗北置換です');remove(own.hand,uid);clearBattleState(x,'grave');addZone(s,own,'grave',x);extra.notifyHandDiscard848(s,p,x);delete s.lossEvent;s.decision=e.resume;log(s,p,'lossReplace',card(x).name+'を手札から捨てて敗北を置換',{cardId:x.cardId});}
function replaceDefense2069(s,p,uid){
 const event=s.lossEvent,x=s.players[p].hand.find(x=>x.uid===uid);
 if(!event||event.loser!==p||!x||!extra.lossOptions(s,p).some(o=>o.value?.kind==='defense2069'&&o.value.uid===uid))throw Error('適用できない勝利置換です');
 completeLossReplacement(s,card(x).name+'を捨て、攻撃以外の勝利を置換');
 extra.replacementDiscard2065(s,p,[uid],{source:x.cardId,causedBy:p,selfDiscard:true});
}
function declineLoss(s){const e=s.lossEvent;if(e)endGame(s,e.winner,e.reason);}
function completeLossReplacement(s,message='鬼S-MAX：表向きのカード3枚を破壊して敗北を置換'){const e=s.lossEvent;delete s.lossEvent;s.decision=e.resume;log(s,e.loser,'lossReplace',message);if(e.condition==='deck'&&!s.players[e.loser].deck.length)finish(s,e.winner,e.reason,'loss','deck');}
// Replacement payments destroy physical cards directly, including evolution layers.
// They cannot apply Star, EX Life, or another leave/destroy replacement again.
function destroyReplacementCards(s,p,uids,snapshot=null){
 const own=s.players[p],ids=new Set(uids),tops=own.battle.filter(x=>layers(x).some(y=>ids.has(y.uid)));
 snapshot??=extra.leaveSnapshot(s,tops.filter(x=>ids.has(x.uid)).map(x=>({player:p,uid:x.uid})));
 for(const top of tops){
  const selected=layers(top).filter(x=>ids.has(x.uid));rememberEvolutionGraveSources(s,p,top,selected,null,ids);for(const x of selected)if(x!==top)extra.combat.layerLeaving(s,p,top,x);recordLastPower(s,p,top,selected);
  if(ids.has(top.uid))extra.leaving(s,p,top,!!effectiveCard(top,s).kakuLeave,snapshot,'grave',true);
 }
 const prune=x=>{const below=(x.under||[]).flatMap(prune);if(ids.has(x.uid))return below;if(below.length)x.under=below;else delete x.under;return [x];};
 for(const top of tops){const selected=layers(top).filter(x=>ids.has(x.uid)),index=own.battle.indexOf(top),wasEvolution=isEvolution(top),survivors=prune(top);if(ids.has(top.uid)&&!wasEvolution){selected.push(...survivors.flatMap(layers));survivors.length=0;}
  if(ids.has(top.uid)&&!wasEvolution)rememberBattleGrave(s,p,selected.filter(x=>!ids.has(x.uid)),null,ids);
  if(ids.has(top.uid)){own.battle.splice(index,1,...survivors);const base=survivors[0];if(base){const underEntered=base.entered||0;base.originalEntryTurn??=underEntered;for(const k of['tapped','entered','buff','unblocked','tapLocks','buffSources','unblockSpellCost','powerModifiers','skipUntap','gospelSpeed','g19Protected','g19Blocker','justDiverActive','g393JCopies','g393JZero'])if(top[k]!==undefined)base[k]=structuredClone(top[k]);base.entered=Math.max(base.entered||0,underEntered);extra.inherit(s,top,base);}if(s.attack)for(const k of['attacker','target','blockUid'])if(s.attack[k]===top.uid){if(base)s.attack[k]=base.uid;else s.attack=null;break;}}
  for(const x of selected){if(card(x.cardId)?.carolReturns)skipCarolReturn.add(x);clearBattleState(x,'grave');addZone(s,own,'grave',x);}
 }
 refreshDynamicTypes(s);
}
export function canHandMana1647(s,p){return !(s.extLimits||[]).some(l=>l.kind==='g1647HandManaStop'&&l.player===p&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}));}
export function canMoveZone(s,p,origin){if(origin==='shields'&&attackShieldStay2338(s,p))return false;if(origin==='grave'&&s.players.some(v=>v.battle.some(x=>card(x).g592GravesStay&&!abilitiesIgnored(s,x)&&isCreature(s,x))))return false;return !['mana','grave'].includes(origin)||!s.players[1-p].battle.some(x=>(card(x)?.g44Apul||origin==='mana'&&card(x)?.g1743ManaStay||origin==='grave'&&card(x)?.g277GraveLock)&&!abilitiesIgnored(s,x)&&isCreature(s,x));}
export function lookPublic(s,p){return s.players[1-p].battle.some(x=>card(x)?.g44Tsu&&!abilitiesIgnored(s,x)&&isCreature(s,x));}
export function lookCount(s,p,n){return deckLocked(s,p)?0:lookPublic(s,p)?Math.min(1,n):n;}
export function deckLocked(s,p){if(s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2017NoLibraryLook)))return true;return s.players[1-p].battle.some(x=>{const c=effectiveCard(x,s);return c.qqLock||c.g42QX;});}
function checkSidewaysHand(s,p){if(s.winner!==null||s.lossEvent)return;for(const x of s.players[p].hand)if(x.g11FromSideways){delete x.g11FromSideways;if(s.players[1-p].battle.some(x=>effectiveCard(x,s).qqLock)){finish(s,1-p,'Q.Q.QX.：山札の横向きのカードを手札に加えた','loss','qq');break;}}}
export function shuffleLibrary(s,p,added=[],source=null){const own=s.players[p];own.deck.push(...added);if(added.length)noteZone1653(s,p,'deck',...added);if(deckLocked(s,p)){if(added.length)extra.put(s,extra.task('g11_Insert',p,source||added[0].cardId,{uids:added.map(x=>x.uid)}));return;}for(const x of own.deck){delete x.g11Sideways;delete x.faceUp;delete x.g2428FaceUpTurn;}own.deck=shuffled(own.deck,Math.floor(random(s)*4294967296));}
function deckTopIndex(s,p){const own=s.players[p],protectedIds=[...(own.g39Protected||[]),...(own.g38Protected||[]),...(own.g36Protected||[]),...(own.g35Protected||[]),...(own.g34Protected||[]),...(own.g33Protected||[]),...(own.g29Protected||[]),...(own.g28Protected||[]),...(own.g27Protected||[]),...(own.g13Protected||[]),...(own.g4Protected||[]),...(own.g8Protected||[]),...(own.g14Protected||[]),...(own.g25Protected||[]),...(own.g18Protected||[]),...(own.g10Protected||[]),...(own.g17Protected||[]),...(own.g3Protected||[]),...(own.g2Protected||[]),...(own.g19Reveals||[]),...(own.g21Protected||[]),...(own.g7Reveals||[]),...(own.g12Reveals||[])];return own.deck.findIndex(x=>!protectedIds.includes(x.uid));}
function takeDeckTop(s,p){const shown=publicDeckTop2028(s,p);if(shown)log(s,p,'reveal','ラグーン・マーメイドで山札の一番上を公開：'+card(shown).name,{cardId:shown.cardId});const i=deckTopIndex(s,p);if(i<0)return null;const x=s.players[p].deck.splice(i,1)[0];noteZone1653(s,p,'deck',x);if(deckShuffleSources1365(s).length)(s.g1365DeckOrigins??={})[x.uid]??={p,index:i,serial:x.zoneSerial,tapped:x.tapped};return x;}
function takeDeckBottom2169(s,p){
 const own=s.players[p],held=new Set(Object.entries(own).filter(([key,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(key)).flatMap(([,v])=>v));
 const i=own.deck.findLastIndex(x=>!held.has(x.uid));if(i<0)return null;
 const x=own.deck.splice(i,1)[0];noteZone1653(s,p,'deck',x);
 if(deckShuffleSources1365(s).length)(s.g1365DeckOrigins??={})[x.uid]??={p,index:i,serial:x.zoneSerial,tapped:x.tapped};
 return x;
}
function takeDrawCard(s,p){
 if(s.challenge?.seat!==p||!CHALLENGER_IDS.includes(s.challenge.heroId)||deckLocked(s,p))return takeDeckTop(s,p);
 const own=s.players[p],protectedIds=new Set(Object.entries(own).filter(([k,v])=>Array.isArray(v)&&(/Protected$|Reveals$/.test(k))).flatMap(([,v])=>v));
 const describe=x=>{const c=card(x);return {uid:x.uid,id:c.id,faces:playFaces(c).map(f=>({...f,usable:canCastSpell(s,p,f)&&(f.type!=='creature'||canEnterCreature(s,p,f))&&validMana(s,p,f)&&(!f.evolution||f.g31Evolution?.g2590BaseLimit||evolutionBases(s,p,f).length>0)}))};};
 const choices=own.deck.filter(x=>!protectedIds.has(x.uid)).map(describe);
 const publicCreature=(x,who)=>{const c=effectiveCard(x,s);return {id:x.cardId,type:c.type,evolution:c.evolution,ultimateEvolution:c.ultimateEvolution,g31God:c.g31God,cost:costValue(c),race:c.race,name:c.name,civilizations:civilizations(c),tapped:x.tapped,sealed:!!x.sealed,power:power(x,false,s),blocker:!!c.blocker,breaker:c.breaker==='∞'?'∞':(c.breaker??1)+(c.extraBreak||0),noPlayerAttack:!!(c.noAttack||c.noPlayerAttack),attackLocked:attackLocked(s,who,x)};};
 const uid=chooseHeroDraw(choices,{heroId:s.challenge.heroId,signature:s.challenge.signature,...(s.challenge.heroId&&!['shobu','katta','joe','win','hakuoh','basara','kira','kaiza'].includes(s.challenge.heroId)?{manaCards:own.mana.filter(x=>!x.faceDown).map(x=>({...card(x),civilizations:manaCivilizations(card(x))})),grave:own.grave.map(card)}:{}),mana:own.mana.length,colors:[...new Set(own.mana.flatMap(x=>manaCivilizations(card(x))))],hand:own.hand.map(describe),battle:own.battle.map(x=>publicCreature(x,p)),enemyBattle:s.players[1-p].battle.map(x=>publicCreature(x,1-p)),shields:own.shields.length,enemyShields:s.players[1-p].shields.length,active:s.active===p});
 const i=own.deck.findIndex(x=>x.uid===uid);return i<0?null:own.deck.splice(i,1)[0];
}
function vividRevealed1335(s,p,x){
 return s.active===p&&x.g1335Vivid===s.turn;
}
// Hidden-zone triggers are declared at the actual draw (603.2e), before resolving other abilities.
function declareHiddenDraw2465(s,p,x){
 const c=card(x),tx=manaTransaction;
 if(!tx||!c.g2465HiddenDraw||rawSixNamed(s,x))return;
 const index=tx.drawIndex++,selected=tx.drawChoices[index];
 if(selected===undefined)throw new DrawSelectionRequired({player:p,source:c.id,drawIndex:index,stage:'hiddenDraw2465'});
 if(selected.declare2465){
  log(s,p,'g2465DrawDeclare',c.name+'の引いた時の能力を使用宣言',{cardId:c.id});
  extra.six.declaredDraw2465(s,p,x);
 }
}
function markVividDraw1335(s,p,x){
 const c=card(x),tx=manaTransaction;
 if(!tx||!c.g1335VividDraw||s.active!==p||!['start','draw','charge','main'].includes(s.phase)||rawSixNamed(s,x))return;
 const index=tx.drawIndex++,selected=tx.drawChoices[index];
 if(selected===undefined)throw new DrawSelectionRequired({player:p,source:c.id,drawIndex:index,stage:'vivid'});
 if(selected.reveal){
  x.g1335Vivid=s.turn;
  log(s,p,'vividDraw','ビビッドローを宣言：'+c.name,{cardId:c.id});
 }
}
function librarySources1829(s,p){
 return s.active===p&&s.players[p].hand.length===7?s.players[p].mana.filter(x=>!x.tapped&&!x.faceDown&&card(x).g1829Library):[];
}
function activateLibrary1829(s,p,uid){
 const x=librarySources1829(s,p).find(x=>x.uid===uid);
 if(!x)return;
 x.tapped=true;
 log(s,p,'manaAbility',card(x).name+'をタップしてカードを1枚引く',{cardId:x.cardId});
 draw(s,p,1,{activated1829:true});
}
// A first-draw untap is resolved inside the existing replayable draw transaction.
// Nested replacement draws belong to the same draw event and do not offer it twice.
const bayDrawScope2061=new WeakSet();
function bayFirstDraw2061(s,p,firstDraw){
 if(!firstDraw||p!==s.active||!manaTransaction||bayDrawScope2061.has(s))return;
 const own=s.players[p],handled=new Set();
 while(true){
  const pool=own.mana.filter(y=>!y.tapped),sources=own.battle.filter(x=>!handled.has(x.uid)&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2061FirstDrawUntap<=pool.length&&effectiveCard(x,s).g2061FirstDrawUntap>0);
  if(!sources.length)break;
  const tx=manaTransaction,index=tx.drawIndex++,selected=tx.drawChoices[index];
  if(selected?.bayFinish2061)break;
  if(selected===undefined&&sources.length>1)throw new DrawSelectionRequired({player:p,source:sources[0].cardId,drawIndex:index,stage:'baySource2061',sources:sources.map(x=>({uid:x.uid,cardId:x.cardId,tapped:!!x.tapped,canUntap:canUntap(x)}))});
  const x=selected?.baySourceUid?sources.find(x=>x.uid===selected.baySourceUid):sources[0];
  if(!x)throw Error('最初のドローで解決する能力を確認できません');
  const n=effectiveCard(x,s).g2061FirstDrawUntap;handled.add(x.uid);
  if(selected?.baySkip2061)continue;
  if(!selected?.bayMana2061)throw new DrawSelectionRequired({player:p,source:x.cardId,sourceUid:x.uid,drawIndex:index,stage:'bayMana2061',sourceTapped:!!x.tapped,canUntapSource:canUntap(x),count:n,selected:[],cards:pool.map(y=>({uid:y.uid,cardId:y.faceDown?null:y.cardId,faceDown:!!y.faceDown}))});
  const ids=selected.bayMana2061;
  if(!Array.isArray(ids)||ids.length!==n||new Set(ids).size!==n||ids.some(uid=>!pool.some(y=>y.uid===uid)))throw Error('タップするマナを確認できません');
  for(const uid of ids)own.mana.find(y=>y.uid===uid).tapped=true;
  untapCard(s,p,x);
  log(s,p,'manaUntap',card(x).name+'：マナ'+n+'枚をタップし、アンタップする',{cardId:x.cardId});
 }
}
function piroronDraw2450(s,p,n,options){
 if(!n||!manaTransaction||options.unreplaceable||options.replacementEvent)return null;
 const own=s.players[p];
 // On the opponent's turn their mandatory draw replacement takes priority.
 if(p!==s.active&&(own.drawsThisTurn||0)>0&&s.players[1-p].battle.some(x=>!abilitiesIgnored(s,x)&&isCreature(s,x)&&effectiveCard(x,s).g1090DrawToMana))return null;
 const sources=own.battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2450Piroron);
 if(!sources.length)return null;
 const tx=manaTransaction,index=tx.drawIndex++,selected=tx.drawChoices[index];
 if(selected===undefined)throw new DrawSelectionRequired({player:p,source:sources[0].cardId,drawIndex:index,stage:'piroronReplace2450',sources:sources.map(x=>({uid:x.uid,cardId:x.cardId})),drawCount:n});
 if(!selected.replace)return null;
 const source=sources.find(x=>x.uid===selected.sourceUid);if(!source)throw Error('ピロロンのドロー置換元を確認できません');
 // QA35639: finish the entire doubled draw before selecting any hand cards.
 const actual=draw(s,p,n==='∞'?n:2*n,{...options,unreplaceable:true,replacementEvent:true,g2230Resolved:true,g1178Resolved:true});
 if(s.winner!==null||s.lossEvent||!canMoveZone(s,p,'hand'))return actual;
 const count=Math.min(Math.floor(actual/2),own.hand.length),ids=selected.bottomUids||[];
 if(ids.length>count||new Set(ids).size!==ids.length||ids.some(uid=>!own.hand.some(x=>x.uid===uid)))throw Error('山札の下に置く手札を確認できません');
 if(ids.length<count)throw new DrawSelectionRequired({player:p,source:source.cardId,drawIndex:index,stage:'piroronBottom2450',count,selected:[...ids],cards:own.hand.filter(x=>!ids.includes(x.uid)).map(x=>({uid:x.uid,cardId:x.cardId}))});
 const cards=ids.map(uid=>remove(own.hand,uid));for(const x of cards)clearBattleState(x,'deck');addZone(s,p,'deck',...cards);
 log(s,p,'drawReplace','ピロロン：'+actual+'枚引き、手札'+cards.length+'枚を選んだ順に山札の下へ置いた（内容は非公開）',{cardId:source.cardId});return actual;
}
function draw(s,p,n,{unreplaceable=false,drawn,turnDraw=false,g1178Resolved=false,g2230Resolved=false,replacementEvent=false,activated1829=false}={}){
 if(n&&manaTransaction&&!g2230Resolved&&!replacementEvent&&!activated1829&&s.active===p&&!(s.players[p].drawsThisTurn||0)){
  const sources=s.players[p].battle.filter(x=>!x.sealed&&!abilitiesIgnored(s,x)&&isCreature(s,x)&&effectiveCard(x,s).g2230Poseidon&&x.godLinks?.length);
  for(const x of sources){
   const index=manaTransaction.drawIndex++,selected=manaTransaction.drawChoices[index];
   const source=[x,...x.godLinks].find(y=>card(y).g2230Poseidon)?.cardId||x.cardId;
   if(selected===undefined)throw new DrawSelectionRequired({player:p,source,sourceUid:x.uid,drawIndex:index,stage:'poseidon2230',count:x.godLinks.length,drawCount:n,
    title:card(source).name+'：最初のドローを何枚増やす？'});
   const extra=selected.poseidonExtra2230;
   if(!Number.isInteger(extra)||extra<0||extra>x.godLinks.length)throw Error('追加ドローの枚数を確認できません');
   if(n!=='∞')n+=extra;
  }
 }
 if(n&&!activated1829&&!replacementEvent&&!g1178Resolved&&s.active===p&&(turnDraw||s.phase==='start'&&s.startStep)){
  const sources=s.players[p].battle.filter(x=>card(x).g1178StartDrawCondition&&isCreature(s,x))
   .filter(x=>{const condition=effectiveCard(x,s).g1178StartDrawCondition;
    return condition&&s.once?.['g1178:'+x.uid+'@'+(x.incarnation||0)]!==s.turn&&extra.six.ownCondition(s,p,condition);
   }).map(x=>({id:x.cardId,key:'g1178:'+x.uid+'@'+(x.incarnation||0)}));
  if(sources.length){
   extra.put(s,extra.task('g34_StartDraw729',p,sources[0].id,{sources:sources.map(x=>x.id),g1178Keys:sources.map(x=>x.key),n,
    drawOptions:{unreplaceable,drawn,turnDraw,g1178Resolved:true,g2230Resolved}}));
   return 0;
  }
 }
 const piroron=piroronDraw2450(s,p,n,{unreplaceable,drawn,turnDraw,g1178Resolved,g2230Resolved,replacementEvent,activated1829});if(piroron!==null)return piroron;
 unreplaceable||=replacementEvent;
 const own=s.players[p],infinite=n==='∞';let actual=0,replacementDraws=0;
 for(let i=0;(infinite||i<n)&&s.winner===null;i++){
  const firstDraw=actual+(own.drawsThisTurn||0)===0;
  const amo=!unreplaceable&&!firstDraw&&s.players[1-p].battle.find(x=>card(x).g1090DrawToMana&&!abilitiesIgnored(s,x)&&isCreature(s,x));
  // The turn player's replacement has priority; neither draw replacement chains onto the other.
  bayFirstDraw2061(s,p,firstDraw);
  const outerBay2061=bayDrawScope2061.has(s);bayDrawScope2061.add(s);
  let replaced;
  try{replaced=unreplaceable||amo&&p!==s.active?null:babyloniaDraw(s,p,firstDraw,{drawn,turnDraw,g1178Resolved,g2230Resolved,activated1829});}
  finally{if(!outerBay2061)bayDrawScope2061.delete(s);}
  if(replaced!==null){replacementDraws+=replaced;continue;}
  if(amo){
   const top=takeDeckTop(s,p);
   if(top){
    clearBattleState(top,'mana');committedDeckMoves1365.add(top);addZone(s,p,'mana',top);committedDeckMoves1365.delete(top);
    log(s,p,'drawReplace','アモデゴラス：引くかわりに山札の上からマナゾーンへ置く',{cardId:amo.cardId});
   }
   deckCheck(s,p);
   if(s.lossEvent||infinite&&!top)break;
   continue;
  }
  if(!unreplaceable&&!s.players[p].deck.length&&extra.deckSafe(s,p)&&s.players[p].battle.some(x=>effectiveCard(x,s).bigBang)){extra.put(s,extra.task("g10_Draws",p,s.players[p].battle.find(x=>effectiveCard(x,s).bigBang).cardId,{n:infinite?n:n-i}));break;}const last=!replacementEvent&&s.players[p].deck.length===1&&!extra.deckSafe(s,p)&&!extra.seed.noLose(s,1-p,'replacementWin')&&s.players[p].battle.some(x=>effectiveCard(x,s).shako),c=takeDrawCard(s,p);if(c){clearBattleState(c,'hand');s.players[p].hand.push(c);drawn?.push(c.uid);actual++;extra.six.drawnCard2464(s,p,c);if(!last&&c.g11FromSideways){checkSidewaysHand(s,p);if(s.winner!==null||s.lossEvent){if((infinite||n-i-1)&&s.lossEvent)extra.put(s,extra.task('draw',p,c.cardId,{n:infinite?n:n-i-1}));break;}}}if(last&&c){finish(s,p,'シャコガイル：山札の最後の1枚を引いて勝利','replacementWin');if(s.winner===null)deckCheck(s,p);}else deckCheck(s,p);checkSidewaysHand(s,p);if(c&&s.winner===null&&!s.lossEvent){declareHiddenDraw2465(s,p,c);markVividDraw1335(s,p,c);}if(infinite&&!c)break;}
 if(turnDraw&&actual&&s.winner===null)extra.six.turnDrawn947(s,p,actual);
 extra.drawn(s,p,actual,turnDraw);if(actual||!replacementDraws)log(s,p,'draw',`カードを${actual}枚引いた`);return actual+replacementDraws;}
// A fixed number of cards moves together; replacements must not shuffle between those cards (QA40188).
function mill(s,p,n,{together=true,replacement=false,bottom=false}={}){
 if(s.g2422AlcPending)flushAlcadiaShields2422(s);
 if(deckGraveBlocked2421(s,p))return [];
 if(!replacement&&n>0&&deckShuffleSources1365(s).length){
  const destination=deckDestination1365(s,p,'grave');
  if(destination==='deckShuffle1365'||destination==='deckBottom2430'){
   const held=new Set(Object.entries(s.players[p]).filter(([key,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(key)).flatMap(([,v])=>v));
   const cards=s.players[p].deck.filter(x=>!held.has(x.uid)).slice(bottom?-n:0,bottom?undefined:n);
   if(cards.length)commitDeckMove1365(s,p,destination,cards);
   return [];
  }
  if(destination==='graveReplacement1365')return mill(s,p,n,{together,replacement:true,bottom});
 }
 if(together&&s.winner===null){
  const moved=[];
  for(let i=0;i<n;i++){
   const x=bottom?takeDeckBottom2169(s,p):takeDeckTop(s,p);
   if(!x)break;
   clearBattleState(x);
   if(replacement&&card(x.cardId).carolReturns)skipCarolReturn.add(x);
   if(replacement&&card(x.cardId).g1346GraveShuffle)skipGraveShuffle1346.add(x);
   moved.push(x);
  }
  if(replacement)for(const x of moved)committedDeckMoves1365.add(x);
  addZone(s,p,'grave',...moved);
  if(replacement)for(const x of moved)committedDeckMoves1365.delete(x);
  deckCheck(s,p);
  return moved;
 }
 for(let i=0;i<n&&s.winner===null;i++){const x=bottom?takeDeckBottom2169(s,p):takeDeckTop(s,p);if(x){clearBattleState(x);if(replacement)committedDeckMoves1365.add(x);addZone(s,s.players[p],'grave',x);committedDeckMoves1365.delete(x);}deckCheck(s,p);}
}

// Only committed moves mark a card, and addZone consumes the mark synchronously.
const evolutionGraveSources=new WeakSet(),battleGraveSources1122=new WeakSet();
const battleGraveWatchers1126=new WeakMap(),leaveWatchers1126=new WeakMap();
function graveWatchers1126(s,p){
 return s.players[p].battle.flatMap(x=>{
  const underMado=!!card(x).g1677MadoUnderGrave,c=effectiveCard(x,s),underEvolution2070=!!c.g2070EvoUnderGrave,underCreature2078=!!c.g2078UnderGrave;
  const defs=!x.faceDown&&!x.sealed&&(!underCreature2078||isCreature(s,x))&&(c.g1126OwnBattleCardGrave||c.g2070EvoUnderGrave||c.g2078UnderGrave||underMado&&c.g1677MadoUnderGrave&&[{op:'DrawUpTo',n:1}]);
  return defs?[{x,defs,underMado,underEvolution2070,underCreature2078}]:[];
 });
}
function rememberBattleGrave(s,p,cards,batch=null,departures=null,underMado=new Set(),underEvolution2070=new Set(),underCreature2078=new Set()){
 const snapshot=leaveWatchers1126.get(batch);
 const watchers=snapshot?.watchers[p]??graveWatchers1126(s,p),leaving=snapshot?.departures??departures;
 for(const x of cards){
  if(card(x.cardId)?.g1122BattleGrave)battleGraveSources1122.add(x);
  const triggered=watchers.filter(w=>(!leaving?.has(w.x.uid)||w.x===x)&&(!w.underMado||underMado.has(x))&&(!w.underEvolution2070||underEvolution2070.has(x))&&(!w.underCreature2078||underCreature2078.has(x)));
  if(triggered.length)battleGraveWatchers1126.set(x,{p,triggered});
 }
}
function rememberEvolutionGraveSources(s,p,host,cards,batch=null,departures=null){
 const madoUnder=!host.sealed&&isCreature(s,host)?new Set([host,...(host.godLinks||[])].flatMap(x=>(x.under||[]).flatMap(layers)).filter(x=>String(card(x).race||'').split('/').includes('魔導具'))):new Set();
 const evolutionUnder2070=!host.sealed&&isCreature(s,host)&&isEvolution(host)?new Set([host,...(host.godLinks||[])].flatMap(x=>(x.under||[]).flatMap(layers))):new Set();
 const creatureUnder2078=!host.sealed&&isCreature(s,host)?new Set([host,...(host.godLinks||[])].flatMap(x=>(x.under||[]).flatMap(layers))):new Set();
 rememberBattleGrave(s,p,cards,batch,departures,madoUnder,evolutionUnder2070,creatureUnder2078);
 const watchers=cards.filter(x=>card(x.cardId)?.g823EvolutionGraveDraw);
 if(!watchers.length||host.sealed||!isEvolution(host))return;
 const under=[host,...(host.godLinks||[])].flatMap(x=>(x.under||[]).flatMap(layers));
 for(const x of watchers)if(under.includes(x))evolutionGraveSources.add(x);
}
function opponentTapsPlacement1038(s,p){
 return s.players[1-p].battle.some(x=>{
  const definition=card(x);
  return (definition.g1038OpponentTap||definition.g260Self?.grants.g1038OpponentTap)&&effectiveCard(x,s).g1038OpponentTap;
 });
}
function multicolorManaUntapped1157(s,p){
 return s.players[p].battle.some(x=>card(x).g1157UntappedMulticolor&&!x.faceDown&&!x.sealed&&
  effectiveCard(x,s).g1157UntappedMulticolor);
}
function carolReturns(s,p,x){
 if(!card(x.cardId)?.carolReturns||x.faceDown||x.sealed)return false;
 const colors=new Set(s.players[p].mana.flatMap(y=>manaColors(card(y),s,p)));
 return colors.has('水')&&colors.has('火');
}
const skipCarolReturn=new WeakSet(),carolMarkedInMana=new WeakSet();
const skipGraveShuffle1346=new WeakSet(),previousGraves1346=new WeakMap();
function shuffleGraveEntries1346(s,p,arrivals,mode=null){
 const selfOnly=mode==='self'||mode===null&&arrivals.every(x=>card(x.cardId).g1346GraveShuffle==='self');
 const own=s.players[p],previous=previousGraves1346.get(s.leaving)?.[p];
 // Cards entering the graveyard in this event are not part of the graveyard being returned (QA41288).
 const grave=!selfOnly&&canMoveZone(s,p,'grave')?own.grave.filter(x=>!previous||previous.has(x.uid)):[];
 for(const x of grave)remove(own.grave,x.uid);
 for(const x of [...arrivals,...grave]){
  const sideways=x.g11Sideways;
  clearBattleState(x,'deck');
  if(sideways)x.g11Sideways=true;
  evolutionGraveSources.delete(x);
  doubledGraveArrivals1345.delete(x);
 }
 shuffleLibrary(s,p,[...arrivals,...grave],arrivals[0].cardId);
 log(s,p,'graveReplace',card(arrivals[0]).name+(selfOnly?'を':'と墓地のカードを')+'山札に加えてシャッフルする',{cardId:arrivals[0].cardId});
}
function markCarolFromMana(s,p,x){
 if(x&&carolReturns(s,p,x))carolMarkedInMana.add(x);
}
// Shield placement is replaced before any shield-arrival triggers or EX Life links.
// Marks exist only during a synchronous committed replacement; no saved-card format changes.
const shieldReplacementCards1781=new WeakSet();
function withShieldReplacement1781(cards,fn){
 const fresh=cards.flatMap(shieldCards).filter(x=>!shieldReplacementCards1781.has(x));
 for(const x of fresh)shieldReplacementCards1781.add(x);
 try{return fn();}finally{for(const x of fresh)shieldReplacementCards1781.delete(x);}
}
function shieldGraveSource2372(s,p){
 return s.players[1-p].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&
  (s.active===p&&effectiveCard(x,s).g1781OwnTurnShieldGrave||effectActor(s)===p&&effectiveCard(x,s).g2372OwnEffectShieldGrave));
}
function replaceShieldCards1781(s,p,cards,replacement=false){
 if(replacement)return cards;
 const source=s.leaving?.after?.kind==='jail2594'?s.leaving.after.g2594ShieldGrave[p]:shieldGraveSource2372(s,p);
 if(!source)return cards;
 const origins=manaOrigins1653(s,cards);
 const replaced=cards.filter((x,i)=>!shieldReplacementCards1781.has(x)&&!committedDeckMoves1365.has(x)&&!(origins[i]?.zone==='deck'&&deckGraveBlocked2421(s,origins[i].p)));
 if(!replaced.length)return cards;
 const physical=replaced.flatMap(shieldCards);
 for(const x of physical){clearBattleState(x,'grave');if(card(x.cardId)?.carolReturns)skipCarolReturn.add(x);if(card(x.cardId)?.g1346GraveShuffle)skipGraveShuffle1346.add(x);}
 addZone(s,p,'grave',...physical);
 log(s,p,'shieldReplace',card(source).name+'でシールド化のかわりに'+physical.length+'枚を墓地に置いた',{cardId:source.cardId});
 return cards.filter(x=>!replaced.includes(x));
}
function addZoneReplacement1781(s,p,to,...cards){return withShieldReplacement1781(cards,()=>addZone(s,p,to,...cards));}
const deferredZone2058=new WeakMap();
function zoneArrival2058(s,notify){const pending=deferredZone2058.get(s);if(pending)pending.push(notify);else notify();}
function swapHandMana2058(s,caster,source){
 const order=[s.active,1-s.active],rows=s.players.map((own,p)=>({
  hand:canHandMana1647(s,p)?own.hand.slice():[],mana:canMoveZone(s,p,'mana')?own.mana.slice():[]
 }));
 // Remove both original piles before publishing any arrivals; new hand cards never swap twice.
 for(const p of order){const own=s.players[p],row=rows[p];
  noteZone1653(s,p,'hand',...row.hand);noteZone1653(s,p,'mana',...row.mana);
  for(const x of row.hand){remove(own.hand,x.uid);clearBattleState(x,'mana');}
  for(const x of row.mana){remove(own.mana,x.uid);clearBattleState(x,'hand');}
 }
 const pending=[];deferredZone2058.set(s,pending);
 try{
  for(const p of order){addZone(s,p,'hand',...rows[p].mana);addZone(s,p,'mana',...rows[p].hand);}
  // Current official wording taps the entire resulting mana zone after the exchange.
  for(const p of order)for(const x of s.players[p].mana)x.tapped=true;
  for(const p of order)for(const x of rows[p].hand)if(s.players[p].mana.includes(x))extra.handMana(s,p,x);
 }finally{deferredZone2058.delete(s);for(const notify of pending)notify();}
 log(s,caster,'handManaSwap','魔天降臨：両プレイヤーの手札とマナゾーンを入れ替え、マナをすべてタップした',{cardId:source});
}
function graveHandBlocked2088(s,p,x){return !!x&&playFaces(card(x)).some(c=>c.type==='spell')&&s.players[1-p].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s).g2088GraveSpellHandLock);}
function addZone(s,player,zone,...cards){
 if(zone==='deckStay2421'||zone==='deckBottom2430'){commitDeckMove1365(s,typeof player==='number'?player:s.players.indexOf(player),zone,cards);return;}
 {const origins=manaOrigins1653(s,cards),blocked=cards.filter((x,i)=>origins[i]?.zone==='deck'&&(deckDestinationBlocked2557(s,origins[i].p,zone)||['grave','graveReplacement1365'].includes(zone)&&deckGraveBlocked2421(s,origins[i].p)));if(blocked.length){const retained=retainDeckCards2421(s,blocked);if(retained.length)throw Error('禁止された山札移動の元の位置がありません');cards=cards.filter(x=>!blocked.includes(x));if(!cards.length)return;}}
 for(const x of cards)delete x.g2557ShuffledCast;
 if(zone==='deckTop'){const own=typeof player==='number'?s.players[player]:player;addZone(s,player,'deck',...cards);const top=cards.map(x=>remove(own.deck,x.uid)).filter(Boolean);own.deck.unshift(...top);return;}
 if(zone==='hand'){
  const p=typeof player==='number'?player:s.players.indexOf(player),origins=new Map(manaOrigins1653(s,cards).map(r=>[r.uid,r]));
  cards=cards.filter(x=>{
   if(origins.get(x.uid)?.zone!=='grave'||origins.get(x.uid)?.p!==p||!graveHandBlocked2088(s,p,x))return true;
   const before=graveState2088(s,x)?.state;
   if(before){for(const k of Object.keys(x))delete x[k];Object.assign(x,structuredClone(before));}
   for(const k of ['g5Origin','g1337GraveHeld','finishTo','normalFinish','crystalFinish'])delete x[k];
   if(!s.players[p].grave.some(y=>y.uid===x.uid))s.players[p].grave.push(x);
   noteZone1653(s,p,'grave',x);return false;
  });
 }
if(!cards.length)return;if(zone==='deckShuffle1365'||zone==='graveReplacement1365'){const p=typeof player==='number'?player:s.players.indexOf(player);commitDeckMove1365(s,p,zone,cards);return;}cards=redirectTrackedDeckCards1365(s,player,zone,cards);if(!cards.length)return;if(zone==='abyss'){const own=typeof player==='number'?s.players[player]:player;(own.abyss??=[]).push(...cards);noteZone1653(s,typeof player==='number'?player:s.players.indexOf(player),'abyss',...cards);return;}for(const x of cards){if(zone!=='hand')delete x.g1335Vivid;if(zone==='grave'&&card(x.cardId)?.g39Verde)x.g39GraveColors=true;else delete x.g39GraveColors;}const p=typeof player==='number'?player:s.players.indexOf(player);if(p<0)throw Error('移動先のプレイヤーを確認できません');
 // Only GR creatures can remain in the super-GR zone (QA32005).
 if(zone==='gr'){
  s.players[p].gr??=[];
  const invalid=cards.filter(x=>!card(x.cardId).gr);
  for(const x of invalid)clearBattleState(x,'grave');
  if(invalid.length)addZone(s,p,'grave',...invalid);
  cards=cards.filter(x=>!invalid.includes(x));if(!cards.length)return;
 }
 // Mana burial replacements are chosen before the original grave arrival (609.8).
 // Keep mana provenance/state in the existing transient action transaction, never in saves.
 if(zone==='grave'){
  const origins=manaOrigins1653(s,cards);
  cards=cards.filter((x,i)=>{
   const previous=origins[i],owner=previous?.p,saved=manaState2144(s,x);
   if(previous?.zone!=='mana'||!saved||saved.p!==owner||committedDeckMoves1365.has(x)||skipCarolReturn.has(x)||skipGraveShuffle1346.has(x)||deckTaskContexts1365.get(s)?.replacement)return true;
   const sources=s.players[owner].battle.filter(y=>!y.sealed&&!y.faceDown&&isCreature(s,y));
   const parolo=sources.find(y=>effectiveCard(y,s).g2460Parolo);
   const tels=owner===p&&effectActor(s)===1-p&&sources.find(y=>effectiveCard(y,s).g2144ManaStay);
   if(!parolo&&!tels)return true;
   const c=card(x),carol=c.carolReturns&&(carolMarkedInMana.has(x)||carolReturns(s,p,x)),shuffle=c.g1346GraveShuffle;
   const choices=[...(parolo?[{source:parolo.cardId,label:'パロロで墓地のかわりに手札に加える',mode2460:'hand',g2460Parolo:true,score:30}]:[]),
    ...(tels?[{source:tels.cardId,label:'テルス・ルースでマナゾーンにとどめる',mode2460:'stay',g2460Parolo:!!parolo,score:20}]:[]),
    ...(carol||shuffle?[{source:x.cardId,label:carol?c.name+'で手札に戻す':c.name+'で山札をシャッフルする',mode2460:'native',g2460Parolo:!!parolo,score:10}]:[]),
    ...(!tels&&!carol&&!shuffle?[{source:parolo.cardId,label:'置換せず墓地に置く',mode2460:'grave',g2460Parolo:true,score:0}]:[])];
   let selected=0;
   if(choices.length>1){const tx=manaTransaction;if(!tx)throw Error('マナ移動の置換を選ぶ処理がありません');const index=tx.deckIndex++;selected=tx.deckChoices[index];
    if(selected===undefined)throw new DeckSelectionRequired1365({player:owner,deckIndex:index,title:'マナ移動の置換を選ぶ',choices});
    if(!Number.isInteger(selected)||!choices[selected])throw Error('マナ移動の置換を確認できません');
   }
   const chosen=choices[selected];
   if(chosen.mode2460==='native'||chosen.mode2460==='grave')return true;
   if(chosen.mode2460==='hand'){
    battleGraveSources1122.delete(x);battleGraveWatchers1126.delete(x);evolutionGraveSources.delete(x);
    addZone(s,x.cardOwner??owner,'hand',x);
    log(s,owner,'graveReplace',card(x).name+'をパロロで墓地のかわりに手札に加える',{cardId:x.cardId,source:parolo.cardId});return false;
   }
   for(const k of Object.keys(x))delete x[k];Object.assign(x,structuredClone(saved.state));
   if(!s.players[owner].mana.some(y=>y.uid===x.uid))s.players[owner].mana.splice(Math.max(0,saved.index),0,x);
   noteZone1653(s,owner,'mana',x);log(s,owner,'manaProtect',card(x).name+'はテルス・ルースの効果でマナゾーンにとどまる',{cardId:x.cardId});return false;
  });if(!cards.length)return;
 }
 if(zone==='shields'){cards=replaceShieldCards1781(s,p,cards);if(!cards.length)return;}
 const handReplacements1550=zone==='grave'?cards.filter(x=>x.g1550Origin==='hand'&&s.active!==p&&card(x.cardId)?.g1550EnemyTurnHandGrave&&!abilitiesIgnored(s,x)&&canEnterCreature(s,p,card(x),{origin:'hand',execution:false})):[];
 for(const x of handReplacements1550){clearBattleState(x,'battle');enterCreature(s,p,x,null,{origin:'hand',execution:false});}
 if(handReplacements1550.length)cards=cards.filter(x=>!handReplacements1550.includes(x));
 if(!cards.length)return;
 const arrivals1550=zone==='grave'?cards.filter(x=>x.g1550Origin==='deck'&&card(x.cardId)?.g1550DeckGrave):[];
 for(const x of cards){if(zone==='hand'&&card(x.cardId)?.g1550EnemyTurnHandGrave)x.g1550Origin='hand';else if(zone==='deck'&&card(x.cardId)?.g1550DeckGrave)x.g1550Origin='deck';else delete x.g1550Origin;}
 if(zone==='grave'&&cards.some(x=>card(x.cardId)?.carolReturns)){
  const returning=cards.filter(x=>!skipCarolReturn.has(x)&&(x.cardOwner??p)===p&&
   (carolMarkedInMana.has(x)||carolReturns(s,p,x)));
  for(const x of cards){skipCarolReturn.delete(x);carolMarkedInMana.delete(x);}
  for(const x of returning){
   battleGraveSources1122.delete(x);battleGraveWatchers1126.delete(x);evolutionGraveSources.delete(x);
   addZone(s,p,'hand',x);
   log(s,p,'graveReplace',card(x).name+'を墓地のかわりに手札に戻す',{cardId:x.cardId});
  }
  if(returning.length)cards=cards.filter(x=>!returning.includes(x));
  if(!cards.length)return;
 }
 if(zone==='grave'&&cards.some(x=>card(x.cardId)?.g1346GraveShuffle)){
  const arrivals=cards.filter(x=>card(x.cardId)?.g1346GraveShuffle&&!skipGraveShuffle1346.has(x)&&(x.cardOwner??p)===p);
  for(const x of cards)skipGraveShuffle1346.delete(x);
  if(arrivals.length){shuffleGraveEntries1346(s,p,arrivals);cards=cards.filter(x=>!arrivals.includes(x));}
  if(!cards.length)return;
 }
 if(zone==='mana'){
 const untapped=s.leaving?.g1157ManaUntapped?.[p]??multicolorManaUntapped1157(s,p);
 if(untapped)for(const x of cards)if(x.tapped&&!x.faceDown&&manaCivilizations(card(x)).length>1)x.tapped=false;
 if(opponentTapsPlacement1038(s,p)||extra.manaTap(s,p)||s.players[1-p].battle.some(x=>effectiveCard(x,s).g35Venom))
  for(const x of cards)x.tapped=true;
}if(zone==='deckFourth'){for(const x of cards)x.g11Sideways=true;s.players[p].deck.splice(Math.min(3,s.players[p].deck.length),0,...cards);noteZone1653(s,p,'deck',...cards);if(s.format===ADVANCE&&cards.some(x=>card(x.cardId)?.gr||card(x.cardId)?.dragheart||card(x.cardId)?.g1367Duelmate))returnExtraCards(s,p,'deck');return;}if(zone!=='deck')for(const x of cards){if(x.g11Sideways&&zone==='hand')x.g11FromSideways=true;delete x.g11Sideways;}if(zone==='shields'&&s.leaving?.after?.kind==='jail2594'&&!s.leaving.g2594Publishing){const batch=s.leaving,held=cards.filter(x=>batch.after.g2594Physical.includes(x.uid));if(held.length)(batch.g2594Arrivals??=[[],[]])[p].push(...held);cards=cards.filter(x=>!held.includes(x));if(!cards.length)return;}const list=s.players[p][zone],origins1653=['mana','shields','hand','grave','deck'].includes(zone)?manaOrigins1653(s,cards):null;list.push(...cards);noteZone1653(s,p,zone,...(zone==='shields'&&s.leaving?.g2594Publishing?cards.flatMap(shieldCards):cards));
 if(zone==='shields'){
  extra.six.recordDeckShield1958(s,p,origins1653);
  if(s.active===p){
   const turn=s.players[p].turns,history=(s.g618ShieldTurns??=[[],[]])[p];
   if(history.at(-1)!==turn)s.g618ShieldTurns[p]=[...history.slice(-1),turn];
  }
  // Every committed placement counts, including moves without other shield notifications.
  extra.photo159.shieldAdded(s,p);
  extra.six.shieldAdded918(s,p,s.leaving?.g2594Publishing?cards.flatMap(shieldCards).length:cards.length,s.leaving?.g2594Publishing?cards.flatMap(shieldCards):cards);
 }if(zone==='hand')zoneArrival2058(s,()=>{extra.six.handArrived2025(s,p,cards);extra.six.returnedJokers1975(s,p,cards);extra.six.graveReturned1967(s,p,origins1653);extra.six.handArrived1968(s,p,cards,origins1653);checkSidewaysHand(s,p);});if(zone==='grave'){
  extra.six.recordShieldGrave1980(s,p,cards,origins1653);
  extra.graveAdded(s,p,cards,s.leaving?.snapshot?.mado);
  extra.six.handGrave2340(s,p,cards,origins1653);
  extra.six.manaGrave2474(s,p,cards,origins1653,effectActor(s));
  for(const x of arrivals1550)if(list.includes(x)&&!abilitiesIgnored(s,x))enqueueEffect(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:extra.task(card(x).g1743DeckGraveHand?'g34_Offer':card(x).g1615ZombieRequirement?'g34_IfOwn':'g34_SelfGraveRevive644',p,x.cardId,{uid:x.uid,serial:x.zoneSerial||0,...(card(x).g1743DeckGraveHand?{defs:[{op:'SelfGraveHand476',serial:x.zoneSerial||0}]}:card(x).g1615ZombieRequirement?{filter:{race:'ドラゴン・ゾンビ'},defs:[{op:'Offer',defs:[{op:'SelfGraveRevive644',serial:x.zoneSerial||0}]}]}:{})})});
  for(const x of cards)doubledGraveArrivals1345.delete(x);
  if(s.format===ADVANCE&&list.length>=8)for(let n=0;n<cards.length;n++)queueRitual(s,p,'grave');
  for(const x of cards)if(evolutionGraveSources.delete(x))enqueueEffect(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:extra.task('optionalDrawOne',p,x.cardId)});
  // The ability belongs to the card in the graveyard, even if it was ignored or face down in battle.
  for(const x of cards){
   if(battleGraveSources1122.delete(x))extra.six.battleGrave1122(s,p,x);
   const observed=battleGraveWatchers1126.get(x);
   if(!observed)continue;
   battleGraveWatchers1126.delete(x);
   for(const {x:watcher,defs} of observed.triggered)extra.six.battleCardDestroyed1126(s,observed.p,watcher,defs,x);
  }
 }if(zone==='mana')zoneArrival2058(s,()=>{extra.six.manaAdded449(s,p,cards);extra.six.manaAdded1653(s,p,cards,origins1653);extra.revisions.manaAdded(s,p,cards);extra.photo159.manaAdded(s,p,cards);});if(zone==='extra'){extra.extraAdded(s,p,cards);if(s.leaving?.g2408MainMoves)(s.leaving.g2408ExtraArrivals??=[]).push({p,n:cards.length});else extra.six.extraPlaced2408(s,p,cards.length);}
 if(zone==='deck'){extra.six.bottomArrived2051(s,p,cards);extra.six.bottomArrived2232(s,p,cards,origins1653);}
 if(s.format===ADVANCE&&zone!=='battle'&&cards.some(x=>(zone==='shields'?shieldCards(x):[x]).some(y=>card(y.cardId)?.psychic||card(y.cardId)?.dragheart||card(y.cardId)?.gr||card(y.cardId)?.g1367Duelmate)))returnExtraCards(s,p,zone);
}
export const visibleBattleCards=(s,p)=>[...s.players[p].battle.filter(x=>!x.sealed),...(s.players[p].seals||[])];
// Seals ignore creatures, not crossgears (116.2). Use the current face even
// when restoring an older state that already marked the gear as sealed.
const gearFace2545=x=>card({...x,sealed:false})?.type==='gear';
function refreshSeals(s){for(const own of s.players)for(const x of own.battle){if(!gearFace2545(x)&&card(x.cardId)?.type!=='artifact'&&!card(x.cardId)?.g2541ForbiddenSunrise&&(!card(x.cardId)?.startCard||x.startFlipped)&&(own.seals||[]).some(y=>y.sealOf===x.uid))x.sealed=true;else delete x.sealed;}}
function finalForbiddenField(s,p){
 if(s.format!==ADVANCE)return null;
 return s.players[p].battle.find(x=>!x.startFlipped&&card(x.cardId)?.startCard?.kind==='finalForbidden'&&!abilitiesIgnored(s,x));
}
function mayMoveSeal(s,p,x,to='grave',forbidden=false){
 if(!x||!forbidden&&finalForbiddenField(s,p))return false;
 const host=s.players[p].battle.find(y=>y.uid===x.sealOf);
 if(host&&(card(host.cardId)?.type==='creature'||host.startFlipped)&&globalCreatureRule1963(s,'g1963Forbidden'))return false;
 if(s.format===ADVANCE&&to==='grave'&&host&&(card(host.cardId)?.type==='creature'||host.startFlipped)&&s.players[1-p].battle.some(y=>
  !y.sealed&&card(y.cardId)?.startCard?.kind==='finalForbidden'&&y.startFlipped&&effectiveCard(y,s).forbiddenStopsSealGrave))return false;
 return true;
}
function finalForbiddenSummon(s,p,c){
 const field=finalForbiddenField(s,p);
 if(!field||field.forbiddenUnsealTurn===s.turn||costValue(c)<5||!String(c.race).includes('コマンド')||
  !civilizations(c).some(v=>v==='闇'||v==='火')||!s.players[p].seals.some(x=>mayMoveSeal(s,p,x,'grave',true)))return;
 extra.put(s,extra.task('finalForbiddenUnseal',p,field.cardId,{uid:field.uid}));
}
function chooseFinalForbiddenSeal(s,p,uid){
 const field=finalForbiddenField(s,p),x=s.players[p].seals.find(y=>y.uid===uid);
 if(!field||field.forbiddenUnsealTurn===s.turn||!mayMoveSeal(s,p,x,'grave',true))return;
 field.forbiddenUnsealTurn=s.turn;
 moveSeal(s,p,uid,'grave',null,null,true);
}
function moveSeal(s,p,uid,to='grave',shield=null,drawWatchers=null,forbidden=false,destinationOwner){
 if((to==='shields'||shield)&&!canAddShield(s,p))return null;
 const own=s.players[p],seal=(own.seals||[]).find(x=>x.uid===uid);
 if(!mayMoveSeal(s,p,seal,to,forbidden))return null;
 destinationOwner??=seal.cardOwner??p;
 const leftWatchers1857=extra.six.sealLeftWatchers1857(s,p);
 const x=remove(own.seals,uid),corner=x.forbiddenCorner;
 delete x.forbiddenCorner;
 const target=x.sealOf,intoShield=to==='shields'||!!shield,toGrave=to==='grave'&&!shield;
 if(toGrave)drawWatchers??=extra.six.sealDrawWatchers1156(s,p);
 if(intoShield)refreshSeals(s);
 if(toGrave)rememberBattleGrave(s,p,[x]);
 const tapped2033=x.g2033Tapped;delete x.g2033Tapped;clearBattleState(x,to);if(tapped2033&&to==='mana')x.tapped=true;
 if(shield)addShieldCard(s,p,shield,x);
 else if(to==='deckTop')s.players[destinationOwner].deck.unshift(x);
 else addZone(s,destinationOwner,to,x);
 if(!intoShield)refreshSeals(s);
 if(toGrave&&own.grave.includes(x))extra.six.sealGrave1140(s,p,x,drawWatchers);
 extra.six.sealLeft1857(s,p,leftWatchers1857);
 extra.six.fifteen.unsealed(s,p,target);extra.six.lotusUnsealed2034(s,p,target);extra.six.sunriseUnsealed2541(s,p,target);
 releaseForbidden(s,p,target);
 if(corner!==undefined)queueFinalForbiddenCorner(s,p,target,corner);
 log(s,p,'unseal',to==='grave'?'封印を墓地へ置く':'封印を'+
  ({hand:'手札',mana:'マナ',deck:'山札の下',shields:'シールド',extra:'超次元ゾーン'}[to]||to)+'へ移動');
 return x;
}
function releaseForbidden(s,p,target){
 const own=s.players[p],x=own.battle.find(c=>c.uid===target);
 if(!x||x.startFlipped||card(x).startCard?.kind!=='dokindam'||own.seals.some(y=>y.sealOf===target))return;
 if(abilitiesIgnored(s,x))return;
 x.startFlipped=true;
 log(s,p,'forbiddenRelease',card(x).name+'に禁断解放',{cardId:x.cardId});
 if(!abilitiesIgnored(s,x))enqueueEffect(s,p,{uid:x.uid,incarnation:x.incarnation,source:x.cardId,effect:'extended',
  task:extra.task('forbiddenSealAll',p,x.cardId)});
}
function queueFinalForbiddenCorner(s,p,target,corner){
 const own=s.players[p],field=own.battle.find(x=>x.uid===target&&!x.startFlipped);
 if(!field||abilitiesIgnored(s,field))return;
 const effect=card(field).startCard.parts[corner].forbiddenCore.effect;
 if(effect!=='flip')enqueueEffect(s,p,{uid:field.uid,incarnation:field.incarnation,source:field.cardId,effect:'extended',
  task:extra.task('finalForbiddenCorner',p,field.cardId,{effect})});
 if(effect==='flip'&&!own.seals.some(x=>x.sealOf===target))enqueueEffect(s,p,{uid:field.uid,incarnation:field.incarnation,source:field.cardId,effect:'extended',
  task:extra.task('finalForbiddenFlip',p,field.cardId,{uid:field.uid})});
}
function flipFinalForbidden(s,p,uid){
 const own=s.players[p],field=own.battle.find(x=>x.uid===uid&&!x.startFlipped);
 if(!field||own.seals.some(x=>x.sealOf===uid))return;
 field.startFlipped=true;
 for(const x of field.under||[])x.startFlipped=true;
 log(s,p,'finalForbidden','終焉の禁断 ドルマゲドンXに禁断爆発',{cardId:field.cardId});
 if(!abilitiesIgnored(s,field))enqueueEffect(s,p,{uid:field.uid,incarnation:field.incarnation,source:field.cardId,effect:'extended',
  task:extra.task('forbiddenSealAll',p,field.cardId)});
}
function resolveForbiddenSeal(s,p){
 const opponent=1-p;
 seal(s,opponent,s.players[opponent].battle.filter(x=>!x.sealed&&isCreature(s,x)).map(x=>x.uid));
}
function activeRitual(s,p,kind){
 const own=s.players[p],piece=own.battle.find(x=>card(x).ritual===kind&&!x.ritualLinked&&!abilitiesIgnored(s,x));
 if(!piece)return null;
 const host=own.battle.find(x=>x.uid===piece.startHost&&!x.startFlipped);
 return host&&{piece,host};
}
function ritualEntry(s,p,kind){
 const active=activeRitual(s,p,kind);
 if(!active)return null;
 const {piece}=active;
 return {uid:piece.uid,incarnation:piece.incarnation,source:piece.cardId,effect:'extended',task:extra.task('zeroryuRitual',p,piece.cardId,{kind})};
}
function queueRitual(s,p,kind){
 const entry=ritualEntry(s,p,kind);
 if(entry)enqueueEffect(s,p,entry);
}
function linkRitual(s,p,kind){
 const active=activeRitual(s,p,kind);
 if(!active)return false;
 const {piece,host}=active,own=s.players[p];
 piece.ritualLinked=true;
 log(s,p,'ritual',card(piece).name+'を滅亡の起源 零無にリンク',{cardId:piece.cardId});
 const linked=own.battle.filter(x=>x.startHost===host.uid&&x.ritualLinked);
 if(linked.length===4){
  host.startFlipped=true;
  host.under=linked.map(x=>{x.startFlipped=true;return remove(own.battle,x.uid);});
  log(s,p,'zeroryu','零龍が卍誕',{cardId:host.cardId});
  if(!abilitiesIgnored(s,host))enqueueEffect(s,p,{uid:host.uid,incarnation:host.incarnation,source:host.cardId,
   effect:'extended',task:extra.task('zeroryuPower',p,host.cardId)});
 }
 return true;
}
function recordRitualDestruction(s,rows){
 if(s.format!==ADVANCE||!s.players.some(own=>own.battle.some(x=>card(x).startCard?.kind==='zeroryu'&&!x.startFlipped)))return;
 const count=rows.filter(row=>{
  const top=ownCardForRow(s,row);
  return top&&isCreature(s,top)&&row.to==='grave'&&row.destroy!==false&&(!row.death||row.death==='grave')&&
   row.plan.kind==='leave'&&!(row.cardOnly&&top.under?.length&&isEvolution(top));
 }).length;
 if(!count)return;
 const before=s.ritualDestruction?.turn===s.turn?s.ritualDestruction.count:0;
 s.ritualDestruction={turn:s.turn,count:before+count};
 for(let n=Math.max(3,before+1);n<=before+count;n++)for(const p of [s.active,1-s.active])queueRitual(s,p,'destroy');
}
function moveSealsToGrave1156(s,p,uids){
 // For one effect moving several seals, only abilities active before the move see it.
 const watchers=extra.six.sealDrawWatchers1156(s,p);
 for(const uid of uids)moveSeal(s,p,uid,'grave',null,watchers);
}
function opponentHandOnly2218(s,p){
 return Number.isInteger(p)&&s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g2218OpponentHandOnly&&isCreature(s,x)&&!abilitiesIgnored(s,x));
}
function handOnly1275(s,p=null){
 return opponentHandOnly2218(s,p)||s.players.some(p=>p.battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1275HandOnly&&
  isCreature(s,x)&&!abilitiesIgnored(s,x)));
}
function seal(s,p,uids,n=1,{replacement=false,g2351Entering=false}={}){
 if(!replacement&&handOnly1275(s,p))return;
 const own=s.players[p];
 for(const uid of uids){
  const x=own.battle.find(x=>x.uid===uid&&!x.sealed);
  if(!x||!g2351Entering&&isCreature(s,x)&&extra.six.protected2351(s,p)||!canPlaceAbove2275(s,x)||x.startFlipped&&effectiveCard(x,s).forbiddenNoSeal)continue;
  for(let i=0;i<n;i++){
   const deckOwner=x.cardOwner??p;if(deckEntryBlocked2557(s,deckOwner))continue;const top=takeDeckTop(s,deckOwner);
   if(top){
    if(!replacement&&deckShuffleSources1365(s).length){const to=deckDestination1365(s,deckOwner,'seals');if(to!=='seals'){commitDeckMove1365(s,deckOwner,to,[top]);continue;}}
    const gear=gearFace2545(x),affected=layers(x);
    if(!gear)rememberBattleInformation(s,p,x,affected);
    // A sealed creature is treated as absent (116.2a), ending the paired duration.
    if(!gear&&s.extLimits)s.extLimits=s.extLimits.filter(l=>l.kind!=='g1260PairedCombatLock'||
     !l.refs.some(ref=>affected.some(y=>y.uid===ref.uid&&(y.incarnation||0)===ref.incarnation)));
    if(!gear&&x.powerModifiers?.some(modifier=>modifier.g694ClearOnSeal))
     x.powerModifiers=x.powerModifiers.filter(modifier=>!modifier.g694ClearOnSeal);
    top.cardOwner??=deckOwner;
    clearBattleState(top,'seals');
    top.faceDown=true;top.sealOf=x.uid;if(!gear)delete x.g40Reckless;
    (own.seals??=[]).push(top);if(!gear&&card(x.cardId)?.type!=='artifact'&&!card(x.cardId)?.g2541ForbiddenSunrise)x.sealed=true;else if(gear)delete x.sealed;
    log(s,p,'seal',card(x.cardId).name+'に封印を付ける',{cardId:x.cardId});
   }
   deckCheck(s,deckOwner);
   if(s.winner!==null||s.lossEvent)break;
  }
 }
 refreshDynamicTypes(s);
}
function recordCombat(s,p){s.g4Combat??=[null,null];const x=s.g4Combat[p];s.g4Combat[p]={turn:s.turn,count:x?.turn===s.turn?x.count+1:1};}
function attachMugenBases(s,p,inst,refs){const all=[];for(const r of refs){const own=s.players[p],x=remove(own[r.origin],r.uid);if(!x)throw Error('無月の門の素材がありません');const cards=layers(x);if(r.origin==='battle')recordLastPower(s,p,x,cards);for(const y of cards){if(r.origin!=='battle')clearBattleState(y,'battle');else{delete y.under;delete y.godLinks;}}all.push(...cards);}inst.under=all;log(s,p,'mugenSummon',card(inst).name+'の下に'+(card(inst).mugenKind==='joker'?'魔導具・ジョーカーズを':'魔導具を')+refs.length+'つ重ねる',{cardId:inst.cardId});}
// QA46869–46870: each card moved out from under a creature triggers separately.
function underCardsLeft(s,p,host,count){
 if(!count||host.sealed||!isCreature(s,host))return;
 for(const source of s.players[p].battle){
  const printed=card(source);
  if(source.sealed||!(printed.g1084UnderLeave||source===host&&printed.g1131OwnUnderLeave))continue;
  const c=effectiveCard(source,s);
  const defs=c.g1084UnderLeave?
   [{op:'Discard',n:1},{op:'Break497',n:1,optional:true,g747CreatureBreak:true,g1084FixedBreak:true}]:
   source===host?c.g1131OwnUnderLeave:null;
  if(!defs)continue;
  const {uid,cardId}=source,incarnation=source.incarnation||0;
  for(let i=0;i<count;i++)enqueueEffect(s,p,{uid,incarnation,source:cardId,effect:'extended',
   label:'カードが'+(c.g1084UnderLeave?'自分のクリーチャー':'このクリーチャー')+'の下を離れた時',
   task:extra.task('g34_Sequence',p,cardId,{uid,incarnation,defs})});
 }
}
function returnExtraCards(s,p,zone){
 if(s.format!==ADVANCE)return;
 const own=s.players[p],cards=(zone==='shields'?own.shields.flatMap(shieldCards):own[zone]).filter(x=>{const def=card(x.cardId);return def?.gr&&zone!=='gr'||(def?.psychic||def?.dragheart||def?.g1367Duelmate)&&zone!=='extra';});
 if(!cards.length)return;
 const graves=zone==='grave'?extra.requested393P.graveSnapshot(s):null;
 for(const x of cards){
  if(zone==='shields'){if(!removeShieldCard(s,p,x.uid))continue;}else remove(own[zone],x.uid);
  const owner=x.cardOwner??p;
  if(card(x.cardId).gr){
   clearBattleState(x,'gr');
   (s.players[owner].gr??=[]).push(x);
   log(s,owner,'grReturn',card(x).name+'が超GRの下に戻る',{cardId:x.cardId});
  }else{
   clearBattleState(x,'extra');
   addZone(s,owner,'extra',x);
   log(s,owner,card(x).dragheart?'dragheartReturn':'psychicReturn',card(x).name+'が超次元ゾーンに戻る',{cardId:x.cardId});
  }
 }
 if(graves)extra.requested393P.graveObserved(s,graves);
}
function transferBattleBases(s,p,source,host,uids){
 const ids=new Set((source.under||[]).flatMap(layers).map(x=>x.uid));
 if(!uids.length||!uids.every(uid=>ids.has(uid)))return;
 underCardsLeft(s,p,source,uids.length);
 for(const uid of uids){
  const x=detachBattleSource(s,p,source,uid,false);
  if(x){
   delete x.under;
   delete x.godLinks;
   (host.under??=[]).push(x);
  }
 }
}
function attachBattleUnder2427(s,p,source,host,ordered){
 const own=s.players[p],cards=layers(source);
 if(source===host||!own.battle.includes(source)||!own.battle.includes(host)||source.sealed||host.sealed||
    source.tapped||!isCreature(s,source)||!isCreature(s,host)||cards.some(x=>(x.cardOwner??p)!==(host.cardOwner??p))||ordered.length!==cards.length||
    new Set(ordered).size!==cards.length||!ordered.every(uid=>cards.some(x=>x.uid===uid)))return false;
 // This changes a creature into evolution bases within the battle zone. It is
 // neither a departure nor a new entry, and its entire physical stack remains.
 extra.evolutionBase(s,p,source,host);
 recordLastPower(s,p,source,cards);
 remove(own.battle,source.uid);
 const arranged=ordered.map(uid=>cards.find(x=>x.uid===uid));
 for(const x of arranged)clearBattleState(x,'battle');
 (host.under??=[]).push(...arranged);
 log(s,p,'under',card(source).name+'を'+card(host).name+'の下へ置いた',{cardId:source.cardId});
 return true;
}
function detachBattleSource(s,p,top,uid,notify=true){for(const parent of layers(top))for(const key of ['under','godLinks']){const i=parent[key]?.findIndex(x=>x.uid===uid)??-1;if(i<0)continue;const x=parent[key][i];if(key==='under'&&notify)underCardsLeft(s,p,top,1);parent[key].splice(i,1,...(key==='under'?[...(x.under||[]),...(x.godLinks||[])]:[]));if(key==='godLinks'&&x.under?.length)(parent.under??=[]).push(...x.under);return x;}return null;}
// Moving an evolution base into battle does not pass through the graveyard.
function deployUnder1554(s,p,ref,uid){
 const top=s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);
 const below=top&&!top.sealed&&layers(top).slice(1).find(x=>x.uid===uid);
 if(!below)return;
 const c=card(below.cardId);
 if(c.evolution||!['creature','seed','gear','field','aura','duelist','artifact'].includes(c.type)||
  !canEnterCreature(s,p,c,{origin:'battle',execution:false}))return;
 const base=detachBattleSource(s,p,top,uid);
 if(!base)return;
 clearBattleState(base,'battle');
 enterCreature(s,p,base,null,{origin:'battle',execution:false});
}
function finalForbiddenCoreChoices(s,p,host,row){
 if(row.replacement||!host?.startFlipped||card(host.cardId).startCard?.kind!=='finalForbidden'||!effectiveCard(host,s).forbiddenCoreSave)return [];
 const cores=(host.under||[]).filter(x=>card(x).forbiddenCore&&!x.forbiddenCoreSpent);
 const shields=s.players[p].shields;
 return cores.flatMap((a,i)=>cores.slice(i+1).flatMap(b=>(shields.length?shields:[null]).map(shield=>
  ({cores:[a.uid,b.uid],labels:[card(a).name,card(b).name],shield:shield?.uid??null}))));
}
function detachZeroryuPiece(s,p,host,piece,to){
 if(!host.startFlipped||card(host.cardId).startCard?.kind!=='zeroryu')return false;
 if(!extra.canLeave(s,p,host))return true;
 const x=detachBattleSource(s,p,host,piece.uid,false);
 if(!x)return true;
 clearBattleState(x,to);
 addZone(s,p,to,x);
 // The piece carrying the power and abilities is required to remain a creature (QA33094).
 if(card(piece.cardId).ritual==='revive')
  moveCreatures(s,[{player:p,uid:host.uid,to:'grave',destroy:false,replacement:true}]);
 return true;
}
function moveBattleCard(s,p,uid,to,{destroy=false,controller,destinationOwner,toOwnerGrave=false,toOwnerHand=false,toOwnerDeck=false}={}){const original=visibleBattleCards(s,p).flatMap(layers).find(x=>x.uid===uid);if(original)noteZone1653(s,p,'battle',original);if(to==='shields'&&!canAddShield(s,p))return;if((s.players[p].seals||[]).some(x=>x.uid===uid)){moveSeal(s,p,uid,to,null,null,false,toOwnerHand?(original.cardOwner??p):p);return;}const own=s.players[p],top=own.battle.find(x=>layers(x).some(y=>y.uid===uid));if(!top)return;if(top.psychicLinks?.length&&(top.uid===uid||top.psychicLinks.some(x=>x.uid===uid))){
 moveCreatures(s,[{player:p,uid:top.uid,to,destroy,cardOnly:true,psychicPart:uid,controller,...(toOwnerDeck?{toOwnerDeck:true}:{}),...(toOwnerHand?{toOwnerHand:true}:{})}]);return;
 }if(top.godLinks?.some(x=>x.uid===uid)||top.uid===uid){moveCreatures(s,[{player:p,uid:top.uid,to,destroy,cardOnly:true,...(toOwnerDeck?{toOwnerDeck:true}:{}),...(toOwnerGrave?{toOwnerGrave:true}:{}),...(toOwnerHand?{toOwnerHand:true}:{}),...(controller===undefined?{}:{controller}),...(top.godLinks?.length?{godPart:uid}:{})}]);return;}const departing=layers(top).find(y=>y.uid===uid);if(departing&&card(departing).forbiddenCore&&!departing.forbiddenCoreSpent){moveCreatures(s,[{player:p,uid:top.uid,to,destroy:false,controller,coreUids:[uid]}]);return;}if(departing&&detachZeroryuPiece(s,p,top,departing,to))return;if(departing){if(to==='grave')rememberEvolutionGraveSources(s,p,top,[departing]);extra.combat.layerLeaving(s,p,top,departing);}const x=detachBattleSource(s,p,top,uid);if(!x)return;recordLastPower(s,p,top,[x]);if(to==='grave'&&card(x.cardId)?.carolReturns)skipCarolReturn.add(x);clearBattleState(x,to);const destination=destinationOwner??(toOwnerDeck?(x.cardOwner??p):p);if(destinationOwner!==undefined&&to==='mana')x.tapped=manaCivilizations(card(x)).length>1;addZone(s,destination,to,x);if(to==='shields')extra.shieldAdded(s,destination,x);}
function remove(list,uid){const i=list.findIndex(x=>x.uid===uid);if(i<0)return null;const context=deckLists1365.get(list);if(context?.zone==='deck'&&!committedDeckMoves1365.has(list[i])&&deckTaskContexts1365.has(context.s)&&!deckChoiceValid1365(context.s,uid))return null;if(context?.zone!=='deck'&&context?.s.g1365DeckOrigins)delete context.s.g1365DeckOrigins[uid];removedZone1653(list,list[i]);return list.splice(i,1)[0];}
const layers=c=>[c,...(c.under||[]).flatMap(layers),...(c.godLinks||[]).flatMap(layers),...(c.psychicLinks||[]).flatMap(layers)];
function physicalBattleFace1355(top,x){
 return x===top&&top.psychicLinks?.length?card({...x,psychicLinks:null,psychicCell:true}):card(x);
}
// Original saves did not store the component UID list. Recover one copy of each
// required cell name, preserving unrelated cards later attached underneath.
function kingComponent2473(top,x){
 if(!top.g50KingFace)return false;
 if(top.g2473KingComponents)return top.g2473KingComponents.includes(x.uid);
 const parts=printedCard1363(top.g50KingDefinition||top.cardId)?.g50KingParts||[],all=layers(top);
 return parts.some(name=>all.find(y=>printedCard1363(y.cardId)?.name===name)?.uid===x.uid);
}
// A card-wide sweep selects physical cards, but linked creatures leave as one unit.
// Keep buried-card moves in the same serializable batch as replacement choices.
function moveBattleCardSweep(s,targets,controller,after={}){
 const rows=[],buried=[],seals2033=[];const to=after.g2033To||'grave';
 for(const p of [0,1]){
  const selected=new Set(targets.filter(r=>r.player===p).map(r=>r.uid));
  for(const top of s.players[p].battle){
   const roots=top.g50KingFace?layers(top).filter(x=>kingComponent2473(top,x)):[top,...(top.godLinks||[]),...(top.psychicLinks||[])];
   const hits=roots.filter(x=>selected.has(x.uid));
   for(const x of layers(top))if(!roots.includes(x)&&selected.has(x.uid))
    buried.push({player:p,host:top.uid,incarnation:top.incarnation||0,uid:x.uid,...(after.g2033PhysicalMove?{to,destinationOwner:x.cardOwner??p,tapped:!!after.g2033Tapped}:{} )});
   if(hits.length)rows.push({player:p,uid:top.uid,to,destroy:!after.g1805NotDestroyed,cardOnly:!top.g50KingFace,controller,...(after.g2033PhysicalMove?{tapped:!!after.g2033Tapped,toOwnerHand:to==='hand',toOwnerMana:to==='mana',toOwnerGrave:to==='grave',toOwnerDeck:to==='deck'}:{}),
    ...(after.g1805NotDestroyed&&top.godLinks?.length?hits.length===roots.length?
     (after.g2481GlobalCardReturn?{}:{g1347MoveAll:true}):{godPart:hits[0].uid,godParts1805:hits.map(x=>x.uid)}:{}),
    ...(after.g1805NotDestroyed&&top.psychicLinks?.length?hits.length===roots.length?{g1805WholePsychic:true,cardOnly:false}:{psychicUnlink:hits[0].uid,psychicUnlinkParts1805:hits.map(x=>x.uid)}:{})});
  }
 if(after.g2033PhysicalMove)for(const x of s.players[p].seals||[])if(selected.has(x.uid))seals2033.push({player:p,uid:x.uid,serial:x.zoneSerial||0,owner:x.cardOwner??p,to,tapped:!!after.g2033Tapped});
 }
 if(rows.length||buried.length||seals2033.length||after.manaDeck2530?.length||after.manaGraves1805?.length||after.manaReturns1802?.length||after.handBottom2330?.length||after.g2571HandZones||after.shieldDeck2593?.length)moveCreatures(s,rows,{kind:'physicalCardSweep',buried,...after,...(seals2033.length?{seals2033}:{})});
}
function moveFaceUpGrave1805(s,p,refs){
 const manaGraves1805=canMoveZone(s,p,'mana')?refs.filter(r=>r.origin==='mana').flatMap(r=>{
  const x=s.players[p].mana.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
  return x?[{player:p,uid:x.uid,serial:r.serial,owner:x.cardOwner??p}]:[];
 }):[];
 const battle=refs.filter(r=>r.origin==='battle').map(r=>({player:p,uid:r.uid}));
 moveBattleCardSweep(s,battle,1-p,{g1805NotDestroyed:true,manaGraves1805});
}
// Meteor burn pays with distinct physical cards beneath one unchanged creature.
function returnBattleAndMana1802(s,controller){
 const player=1-controller,own=s.players[player];
 const manaReturns1802=canMoveZone(s,player,'mana')?own.mana.map(x=>({player,uid:x.uid,serial:x.zoneSerial||0,owner:x.cardOwner??player})):[];
 const rows=own.battle.filter(x=>!x.sealed&&isCreature(s,x)).map(x=>({player,uid:x.uid,to:'hand',destroy:false,toOwnerHand:true,controller}));
 // Keep the initial mana prohibition and all replacement choices on one board.
 // The commit moves mana after recording creature LKI, before zone triggers run.
 moveCreatures(s,rows,{kind:'physicalCardSweep',buried:[],manaReturns1802});
}
const godUnder2436=x=>[x,...(x.godLinks||[])].flatMap(part=>(part.under||[]).flatMap(layers));
function moveMeteorSources1796(s,p,ref,picks,controller){
 const host=s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation&&!x.sealed&&isCreature(s,x));
 const under=host&&(ref.g2436GodUnder?godUnder2436(host):(host.under||[]).flatMap(layers));
 if(!under||!picks.length||new Set(picks.map(r=>r.uid)).size!==picks.length||!picks.every(r=>under.some(x=>x.uid===r.uid)))return false;
 if(picks.some(r=>r.to==='shields')&&!canAddShield(s,p))return false;
 moveCreatures(s,[],{kind:'physicalCardSweep',buried:picks.map(r=>({player:p,host:host.uid,incarnation:host.incarnation||0,uid:r.uid,meteor1796:true,g2437Replacement:!!ref.g2437Replacement,to:r.to,destinationOwner:r.to==='shields'?p:under.find(x=>x.uid===r.uid).cardOwner??p})),controller});
 return true;
}
// Reserve all selected zones before moving any card. A shield's optional
// replacement is decided on the same board as the creature departure plans.
function physicalBottom2593(s,p,source,refs,choices={}){
 const shieldRefs=refs.filter(r=>r.origin==='shields').flatMap(r=>{
  const x=s.players[r.p].shields.flatMap(shieldCards).find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
  if(!x)return [];const protector=shieldStaySource1352(s,r.p);
  return [{...r,owner:x.cardOwner??r.p,zaha1352:{source:protector||false,choices},blocked:attackShieldStay2338(s,r.p)}];
 });
 for(const r of shieldRefs){
  const x=s.players[r.p].shields.flatMap(shieldCards).find(x=>x.uid===r.uid);
  if(!r.blocked&&r.zaha1352.source&&shieldLeavesToGrave(s,r.p,x)&&!Object.hasOwn(choices,r.uid)){
   s.decision={type:'shieldStay1352',player:r.p,title:'シールドの置換効果を選ぶ',source:r.zaha1352.source,uid:r.uid,context:{kind:'physicalBottom2593',caster:p,spell:source,refs,choices}};return;
  }
 }
 const manaDeck2530=refs.filter(r=>r.origin==='mana'&&canMoveZone(s,r.p,'mana')).flatMap(r=>{
  const x=s.players[r.p].mana.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);return x?[{player:r.p,uid:r.uid,serial:r.serial,owner:x.cardOwner??r.p}]:[];
 });
 const battle=refs.filter(r=>r.origin==='battle'&&visibleBattleCards(s,r.p).flatMap(layers).some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation));
 moveBattleCardSweep(s,battle.map(r=>({player:r.p,uid:r.uid})),p,{g2033PhysicalMove:true,g2033To:'deck',g1805NotDestroyed:true,manaDeck2530,shieldDeck2593:shieldRefs,g2593BottomOrder:{p,source,refs}});
}
function moveSweepSources(s,batch){
 if(batch.after?.kind!=='physicalCardSweep')return;
 const together2591=batch.after.g2591Together?new Map():null;
 for(const ref of batch.after.buried){
  // A replacement for a creature also replaces its simultaneous component-card moves (QA39561/40612).
  const row=batch.rows.find(r=>r.player===ref.player&&r.uid===ref.host);
  if(row&&(row.plan.kind!=='leave'||row.to!==(ref.to||'grave')||row.death||row.destroy===false&&!batch.after.g1805NotDestroyed))continue;
  const top=s.players[ref.player].battle.find(x=>x.uid===ref.host&&(x.incarnation||0)===ref.incarnation);
  const source=top&&layers(top).slice(1).find(x=>x.uid===ref.uid);
  if(!source)continue;
  if(card(source).forbiddenCore&&!source.forbiddenCoreSpent&&!extra.canLeave(s,ref.player,top))continue;
  const to=ref.to||'grave',destination=ref.destinationOwner??ref.player;
  if(to==='grave')rememberEvolutionGraveSources(s,ref.player,top,[source],batch);
  extra.combat.layerLeaving(s,ref.player,top,source);
  const x=detachBattleSource(s,ref.player,top,source.uid);
  if(!x)continue;
  recordLastPower(s,ref.player,top,[x]);
  if(to==='grave'&&card(x.cardId)?.carolReturns)skipCarolReturn.add(x);
  if(to==='grave'&&ref.g2437Replacement)skipGraveShuffle1346.add(x);
  clearBattleState(x,to);
  if(to==='mana')x.tapped=ref.tapped||manaCivilizations(card(x)).length>1;
  if(together2591){const key=destination+':'+to,row=together2591.get(key)||{destination,to,cards:[]};row.cards.push(x);together2591.set(key,row);}else addZone(s,destination,to,x);
  if(to==='shields'&&s.players[destination].shields.some(root=>shieldCards(root).some(y=>y.uid===x.uid)))extra.shieldAdded(s,destination,x);
 }
 if(together2591)for(const {destination,to,cards}of together2591.values())addZone(s,destination,to,...cards);
}
function psychicLinkPartners1355(s,p,x,partner){
 if(!x||x.sealed||x.faceDown||x.psychicLinks?.length||!(card(x).type==='creature'||card(x.cardId).g2381WorldCell&&card(x).type==='field'))return [];
 return s.players[p].battle.filter(y=>y!==x&&!y.sealed&&!y.faceDown&&
  !y.psychicLinks?.length&&(typeof partner==='object'?[creatureName1964(card(y)),...(card(y).additionalNames||[])].some(n=>nameKey1964(n).includes(nameKey1964(partner.nameIncludes))):y.cardId===partner)&&(card(y).type==='creature'||card(x.cardId).g2381WorldCell&&card(y.cardId).g2381WorldCell&&card(y).type==='field'));
}
function linkedPsychicParts(x){return [x,...(x.psychicLinks||[])];}
const psychicLinkCombatKeys=[
 'tapped','entered','buff','unblocked','powerModifiers','tapLocks','buffSources',
 'unblockSpellCost','skipUntap','gospelSpeed','g19Protected','g19Blocker','justDiverActive','g1085AwakenedTurn'
];
function followPsychicAttack(s,old,next){
 if(s.attack)for(const key of ['attacker','target','blockUid'])if(s.attack[key]===old.uid)s.attack[key]=next.uid;
 if(s.attackLifecycle?.uid===old.uid){
  s.attackLifecycle.uid=next.uid;
  s.attackLifecycle.incarnation=next.incarnation||0;
 }
}
function linkPsychic1355(s,p,x,...partners){
 const own=s.players[p];
 if(card(x.cardId).g2381WorldCell&&dragonReleaseBlocked2384(s,p))return;
 x.g1085AwakenedTurn=s.turn;
 for(const y of partners){
  remove(own.battle,y.uid);
  x.tapped||=y.tapped;
  x.entered=Math.max(x.entered??0,y.entered??0);
  x.buff=(x.buff||0)+(y.buff||0);
  for(const key of ['powerModifiers','buffSources','tapLocks']){
   if(y[key]?.length)(x[key]??=[]).push(...structuredClone(y[key]));
  }
  for(const key of ['unblocked','skipUntap','justDiverActive','gospelSpeed','g19Protected','g19Blocker'])
   if(y[key])x[key]=structuredClone(y[key]);
  extra.inherit(s,y,x);
  for(const aura of attachedAuras1352(s,p,y))aura.auraTo1352={uid:x.uid,incarnation:x.incarnation||0};
  followPsychicAttack(s,y,x);
  y.psychicCell=true;
 }
 x.psychicLinks=partners;
 if(card(x.cardId).g2381WorldCell){
  x.tapped=false;delete x.g2381QueuedInc;
  log(s,p,'dragonRelease',card(x).name+'にスーパー龍解',{cardId:x.cardId,uid:x.uid});
  enqueueEffect(s,p,{uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:extra.task('g34_WorldReset2381',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0})});
 }else{
  log(s,p,'awaken',card(x).name+'に覚醒リンク',{cardId:x.cardId,uid:x.uid});
  if(card(x).psychic)extra.six.psychicSeen2498(s,p,false);
  const defs=effectiveCard(x,s).g2492PsychicLinkTasks;
  if(defs&&!x.sealed&&!abilitiesIgnored(s,x))enqueueEffect(s,p,{uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:extra.task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,defs})});
 }
}
// Choosing a card and resolving the effect are separate events (QA44324/39545).
function battleChooser1369(s,p,x){
 if(s.decision?.g1369OriginalChooser!==undefined||s.decision?.g1369Resolver!==undefined)return s.decision.player;
 if(!x||!s.players.some(own=>own.battle.some(top=>layers(top).some(y=>y.uid===x.uid))))return p;
 if(isCreature(s,x)&&!extra.shieldPhoto.shieldAbilitiesMuted(s,1-p)&&extra.shieldPhoto.up(s,1-p).some(y=>card(y).g2413ChooseCreature))return 1-p;
 return s.players[1-p].battle.some(y=>{const c=card(y);if(!c.g1369ChooseBattle&&!c.g1369ChooseCreature||y.faceDown||y.sealed||!isCreature(s,y))return false;const rule=effectiveCard(y,s);return rule.g1369ChooseBattle||rule.g1369ChooseCreature&&isCreature(s,x)&&s.players.reduce((n,o)=>n+o.shields.length,0)<=6;})?1-p:p;
}
function choiceCard1369(s,v){const uid=typeof v==='string'?v:v?.uid;return uid&&s.players.flatMap(o=>o.battle.flatMap(layers)).find(x=>x.uid===uid);}
function choiceZone1369(s,v){const uid=typeof v==='string'?v:v?.uid;if(!uid)return null;if(v?.origin==='shields')return s.players.some(o=>o.shields.flatMap(shieldCards).some(x=>x.uid===uid))?'shields':null;for(const z of ['battle','grave','mana','hand','deck','extra'])if(s.players.some(o=>o[z].some(top=>(z==='battle'?layers(top):[top]).some(x=>x.uid===uid))))return z;return null;}
function implicitChoice1369(t){return !String(card(t.source)?.text||'').includes('選')||t.implicitSelection||t.g1044ImplicitTap||t.op==='g34_FriendBurst1210'||t.op==='jayTornado'||t.op==='g34_JTornado1975'||t.op==='g31_Link'||t.op==='g31_Bases'&&!String(card(t.source).text).split('\n').some(l=>l.includes('進化')&&/選[ぶび]/.test(l))||t.op==='g34_Select'&&t.title?.startsWith('Jトルネード');}
// Shield identities remain hidden when a replacement changes who chooses them.
function shieldChoiceRule2108(s,chooser,owner){
 if(chooser===owner)return null;
 const active=p=>s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)).map(x=>effectiveCard(x,s).g2108ShieldChooser);
 const own=active(owner),other=active(chooser);
 return own.includes('both')||other.includes('both')?'mandatory':own.includes('optional')?'optional':null;
}
function replaceShieldChoice2108(s,d){
 const t=d.task;if(t.g2108Chooser!==undefined)return {...d,player:t.g2108Chooser};
 const opts=d.choices.filter(o=>o.value!==null&&o.value!=='cancel'&&o.value!=='reset');
 const owners=opts.map(o=>{const uid=typeof o.value==='string'?o.value:o.value?.uid;return uid?s.players.findIndex(p=>p.shields.some(root=>shieldCards(root).some(x=>x.uid===uid))):-1;});
 if(!owners.length||owners.some(p=>p<0||p!==owners[0]))return d;
 const owner=owners[0],rule=shieldChoiceRule2108(s,d.player,owner);if(!rule)return d;
 const skip=d.choices.findIndex(o=>o.value===null);
 if(skip>=0&&!t.g2108FixedCount){
  const max=Math.min(t.n==='all'?opts.length:t.n??1,opts.length);
  return {type:'shieldChoiceCount2108',player:d.player,owner,source:d.source,title:'選ぶシールドの数を決める',counts:Array.from({length:max+1},(_,n)=>n).filter(n=>n>=(t.minimum??0)&&(!t.exactOptional||n===0||n===max)),base:d,skip};
 }
 const base={...d,task:{...t,g2108ShieldOwner:owner}};
 if(rule==='mandatory')return {...base,player:owner,task:{...base.task,g2108Chooser:owner},choices:base.choices.map(o=>({...o,score:o.score?-o.score:0}))};
 return {type:'shieldChoiceOffer2108',player:owner,source:d.source,title:'相手のかわりに自分のシールドを選びますか？',base};
}
function replaceExtendedChoice1369(s,d){
 // A named creature is an abstract name, never a physical card chosen from a zone.
 if(d.task?.op==='g31_CentralName2466')return d;
 const shield=replaceShieldChoice2108(s,d);if(shield!==d)return shield;
 const t=d.task;if(implicitChoice1369(t))return d;
 if(t.op==='g31_Bases'&&d.choices.some(o=>battleChooser1369(s,d.player,choiceCard1369(s,o.value))!==d.player))d={...d,choices:d.choices.filter(o=>o.value!=='cancel'&&o.value!=='reset'&&(!t.g1369ChosenCount||o.value!==null))};
 const options=d.choices.filter(o=>o.value!==null),rows=options.map(o=>choiceCard1369(s,o.value));
 const physical=options.filter(o=>o.value!=='cancel'),zones=physical.map(o=>choiceZone1369(s,o.value));
 if(t.op==='g34_TonginusSelect2593'&&zones.includes('shields')&&new Set(zones).size>1&&shieldChoiceRule2108(s,d.player,1-t.p))
  return {type:'battleChoiceZone1369',player:d.player,source:d.source,base:d,zones:[...new Set(zones)],cancel:-1};
 const evolution=card(t.source)?.g31Evolution;
 const variableEvolution=t.op==='g31_Bases'&&(evolution?.variable||evolution?.minCards);
 const mixed=zones.includes('battle')&&zones.some(z=>z&&z!=='battle')&&zones.every(Boolean);
 if((mixed||variableEvolution)&&battleChooser1369(s,d.player,rows.find(Boolean))!==d.player){
  if(!t.g1369ChosenCount&&(t.op==='g34_Select'&&t.optional||variableEvolution&&!t.selected.length)){
   const max=variableEvolution||t.n==='all'?physical.length:Math.min(t.n??1,physical.length),min=variableEvolution?1:t.minimum??0;
   const weights=physical.map(o=>{const x=choiceCard1369(s,o.value);return x?layers(x).length:1;}).sort((a,b)=>b-a);
   const affordable=n=>{if(!card(t.source).g1362SoulShift||t.mode!=='cast'||t.args[1])return true;const ids=physical.map(o=>choiceCard1369(s,o.value)).filter(Boolean).sort((a,b)=>costValue(effectiveCard(b,s))-costValue(effectiveCard(a,s))).slice(0,n).map(x=>x.uid);return validMana(s,t.p,{...card(t.source),summonOrigin:t.args[5],executionUid:t.uid,g27BaseUid:ids});};
   const counts=Array.from({length:max+1},(_,n)=>n).filter(n=>n>=min&&affordable(n)&&(!evolution?.minCards||weights.slice(0,n).reduce((a,b)=>a+b,0)>=evolution.minCards));
   return {type:'battleChoiceCount1369',player:d.player,chooser:battleChooser1369(s,d.player,rows.find(Boolean)),source:d.source,counts,base:d,skip:d.choices.findIndex(o=>o.value===null)};
  }
  if(mixed)return {type:'battleChoiceZone1369',player:d.player,source:d.source,base:d,zones:[...new Set(zones)],cancel:d.choices.findIndex(o=>o.value==='cancel')};
 }

 if(!rows.length||rows.some(x=>!x))return d;
 const chooser=rows.map(x=>battleChooser1369(s,d.player,x)).find(p=>p!==d.player)??d.player;
 if(chooser===d.player)return d;
 if(rows.some(x=>battleChooser1369(s,d.player,x)!==chooser)){
  const skip=d.choices.findIndex(o=>o.value===null);
  if(skip>=0&&!t.g1369ChosenCount){const max=t.op==='g34_Select'?Math.min(t.n==='all'?rows.length:t.n??1,rows.length):1;return {type:'battleChoiceCount1369',player:d.player,chooser,source:d.source,counts:Array.from({length:max+1},(_,n)=>n),base:d,skip};}
  return {type:'battleChoiceKind1369',player:d.player,source:d.source,base:d};
 }
 const skip=d.choices.findIndex(o=>o.value===null);
 if((skip>=0||t.op==='g34_Select'&&t.optional)&&!t.g1369ChosenCount){
  const max=t.op==='g34_Select'?Math.min(t.n==='all'?rows.length:t.n??1,rows.length):1;
  const budget=t.g513CostBudget??t.g550CostBudget;
  const costs=rows.map(x=>costValue(effectiveCard(x,s))).sort((a,b)=>a-b);
  const counts=Array.from({length:max+1},(_,n)=>n).filter(n=>n>=(t.minimum??0)&&(!t.exactOptional||n===0||n===max)&&(budget===undefined||costs.slice(0,n).reduce((a,b)=>a+b,0)<=budget));
  return {type:'battleChoiceCount1369',player:d.player,chooser,source:d.source,counts,base:d,skip};
 }
 if(t.op==='g34_Select'&&t.g1369ChosenCount){
  const need=t.n-(t.selected?.length||0),budget=t.g513CostBudget??t.g550CostBudget;
  if(Number.isFinite(budget)&&need>1){const used=(t.rows||[]).reduce((sum,r)=>{const x=choiceCard1369(s,r);return sum+(x?costValue(effectiveCard(x,s)):0);},0);d={...d,choices:d.choices.filter(o=>{const x=choiceCard1369(s,o.value);if(!x)return false;const other=rows.filter(y=>y.uid!==x.uid).map(y=>costValue(effectiveCard(y,s))).sort((a,b)=>a-b);return other.length>=need-1&&used+costValue(effectiveCard(x,s))+other.slice(0,need-1).reduce((a,b)=>a+b,0)<=budget;})};}
 }
 if(t.op==='g31_Bases'&&t.g1369ChosenCount&&evolution?.minCards){
  const selected=(t.selected||[]).map(uid=>choiceCard1369(s,uid)).filter(Boolean).reduce((n,x)=>n+layers(x).length,0),need=t.g1369ChosenCount-t.selected.length;
  d={...d,choices:d.choices.filter(o=>{const x=choiceCard1369(s,o.value);if(!x)return false;const other=rows.filter(y=>y.uid!==x.uid).map(y=>layers(y).length).sort((a,b)=>b-a);return other.length>=need-1&&selected+layers(x).length+other.slice(0,need-1).reduce((a,b)=>a+b,0)>=evolution.minCards;})};
 }
 if(t.op==='g31_Bases'&&t.g1369ChosenCount&&card(t.source).g1362SoulShift&&t.mode==='cast'&&!t.args[1]){
  const need=t.g1369ChosenCount-t.selected.length;
  d={...d,choices:d.choices.filter(o=>{const x=choiceCard1369(s,o.value);if(!x)return false;const other=rows.filter(y=>y.uid!==x.uid).sort((a,b)=>costValue(effectiveCard(b,s))-costValue(effectiveCard(a,s))).slice(0,need-1);return other.length===need-1&&validMana(s,t.p,{...card(t.source),summonOrigin:t.args[5],executionUid:t.uid,g27BaseUid:[...t.selected,x.uid,...other.map(y=>y.uid)]});})};
 }
 return {...d,player:chooser,g1369OriginalChooser:d.player,choices:d.choices.map(o=>({...o,score:-o.score}))};
}
function normalizeNativeChoice1369(s){
 const d=s.decision;if(!d||d.g1369Resolver!==undefined)return;
 if(['evolution','deployEvolution'].includes(d.type)){if(!String(card(d.source)?.text).split('\n').some(l=>l.includes('進化')&&/選[ぶび]/.test(l)))return;const actions=getLegalActions(s),rows=actions.filter(a=>a.baseUid).flatMap(a=>(Array.isArray(a.baseUid)?a.baseUid:[a.baseUid]).map(uid=>choiceCard1369(s,uid)));if(rows.length&&rows.every(Boolean)){const chooser=battleChooser1369(s,d.player,rows[0]);if(chooser!==d.player)s.decision={...d,player:chooser,g1369Resolver:d.player};}return;}
 if(d.type==='godLeave'){const x=choiceCard1369(s,d.uid),chooser=battleChooser1369(s,d.player,x);if(chooser!==d.player)s.decision={...d,player:chooser,g1369Resolver:d.player};return;}
 if(d.type!=='effect')return;
 const rows=d.targets?.map(t=>choiceCard1369(s,t));if(!rows?.length||rows.some(x=>!x))return;
 const chooser=battleChooser1369(s,d.player,rows[0]);if(chooser===d.player)return;
 if(d.optional||d.effect==='tapTwo'){
  const counts=d.effect==='tapTwo'?Array.from({length:Math.min(2,rows.length)+1},(_,n)=>n):[0,1];
  s.decision={type:'battleChoiceCount1369',player:d.player,chooser,source:d.source,counts,base:d};
 }else s.decision={...d,player:chooser,g1369Resolver:d.player};
}

const stein1367='dm25ex4-SPR01';
const duelistName1367=c=>c.g2296DuelistName||card(stein1367).name;
const duelistRace1367=c=>c.g2296DuelistRace||'シュタイン';
function duelists1367(s,p){return s.players[p].battle.filter(x=>!x.faceDown&&!x.sealed&&effectiveCard(x,s).g1367Duelist);}
function duplicateDuelist1367(s,p,c){return c?.type==='duelist'&&s.players.some(own=>own.battle.some(x=>(x.cardOwner??s.players.indexOf(own))===p&&card(x).type==='duelist'&&card(x).name===c.name));}
function duelistActions1367(s,p){
 if(s.phase!=='main'||p!==s.active)return [];
 return duelists1367(s,p).flatMap(host=>s.once?.['duelist1367:'+host.uid+'@'+(host.incarnation||0)]===s.turn?[]:
 s.players[p].extra.flatMap(x=>{const c=card(x);return c.g1367Duelmate&&String(c.race||'').includes(duelistRace1367(effectiveCard(host,s)))&&costValue(c)<=s.players[p].mana.length&&canExecuteUnpaid(s,p,c)&&canCastSpell(s,p,c,'extra')&&(c.type==='spell'||canEnterCreature(s,p,c,{origin:'extra',execution:true}))?
 [option('duelist1367',card(host).name+'で'+c.name+'を実行',{uid:x.uid,host:host.uid,cardId:x.cardId})]:[];}));
}
function duelistSpellFinish1367(s,f,t){
 if(!f.spell?.g1367Duelmate||f.virtual||spellIgnored(s,f.spell))return false;
 const hosts=s.players[f.caster].battle.filter(x=>card(x).type==='duelist'&&card(x).name===duelistName1367(f.spell));
 if(!hosts.length)return false;
 let host=hosts.find(x=>x.uid===t.g1367Host)||hosts[0];
 if(hosts.length>1&&!t.g1367Host){extra.choice(s,{...t,op:'g1367SpellHost'},'呪文を下に置く'+duelistName1367(f.spell)+'を選ぶ',hosts.map(x=>({label:card(x).name,value:x.uid,score:0})));return true;}
 s.extSpells.splice(s.extSpells.indexOf(f),1);clearBattleState(f.inst,'battle');f.inst.entered=s.turn;(host.under??=[]).push(f.inst);
 log(s,f.caster,'duelmateUnder',card(f.inst).name+'を'+card(host).name+'の下に置く',{cardId:f.inst.cardId});return true;
}
function steinLinkGroups1367(s,p){
 const own=s.players[p],families=[...new Set(duelists1367(s,p).map(x=>duelistRace1367(effectiveCard(x,s))))],groups=[];
 for(const family of families){
  const candidates=own.battle.flatMap(x=>layers(x).filter(y=>!x.psychicLinks?.length&&!y.faceDown&&!y.psychicCell&&card(y).g1367Duelmate&&String(card(y).race||'').includes(family)));
  for(let i=0;i<candidates.length;i++)for(let j=i+1;j<candidates.length;j++)for(let k=j+1;k<candidates.length;k++){
   const parts=[candidates[i],candidates[j],candidates[k]];
   if(new Set(parts.map(x=>card(x).name)).size===3)groups.push(parts.sort((a,b)=>Number(card(a).type!=='creature')-Number(card(b).type!=='creature')).map(x=>x.uid));
  }
 }
 return groups;
}
function linkStein1367(s,p,uids){
 const own=s.players[p],parts=uids.map(uid=>own.battle.flatMap(layers).find(x=>x.uid===uid));if(parts.some(x=>!x))return;
 for(const x of parts){const top=own.battle.find(y=>layers(y).some(z=>z.uid===x.uid));if(top!==x)detachBattleSource(s,p,top,x.uid,false);}
 const host=parts[0];if(!own.battle.includes(host))own.battle.push(host);
 linkPsychic1355(s,p,host,...parts.slice(1));
 for(const key of ['g9AttackTurn','g9AttackCount'])if(host[key]===undefined)delete host[key];
 s.g1367Duelists=true;
 log(s,p,'duelistLink',card(host).name+'にデュエリスト・リンク',{cardId:host.cardId});
}
function advanceSteinLinks1367(s){
 if(!s.g1367Duelists||s.extSpells?.some(f=>f.spell?.g1367Duelmate))return false;
 for(const p of [s.active,1-s.active]){const groups=steinLinkGroups1367(s,p);if(!groups.length)continue;
 if(groups.length>1){s.decision={type:'duelistLink1367',player:p,groups};return true;}
 linkStein1367(s,p,groups[0]);return true;}
 return false;
}
function duelmateCellDeparture1367(s,row,top){
 if(!row.psychicPart||!top.psychicLinks?.length||!card(top).g1367Super)return false;
 const parts=linkedPsychicParts(top),out=parts.find(x=>x.uid===row.psychicPart);remove(s.players[row.player].battle,top.uid);
 const cards=parts.flatMap(x=>[x,...(x.under||[]).flatMap(layers)]);
 for(const x of cards){const to=x===out?row.to:'grave';clearBattleState(x,to);addZone(s,x.cardOwner??row.player,to,x);}
 log(s,row.player,'duelistCell','デュエルメイト・セルの移動でリンクが解かれた',{cardId:out.cardId});return true;
}
function psychicAttachments1356(s,p,x){
 const gear=s.players.flatMap(own=>own.battle).filter(y=>y.crossedTo?.uid===x.uid&&
  (y.crossedTo.incarnation||0)===(x.incarnation||0));
 return [...gear,...attachedAuras1352(s,p,x)];
}
function unlinkPsychic1355(s,row,top){
 const p=row.player,own=s.players[p],parts=linkedPsychicParts(top),out=parts.find(x=>x.uid===row.psychicUnlink),outgoing=row.psychicUnlinkParts1805?parts.filter(x=>row.psychicUnlinkParts1805.includes(x.uid)):[out];
 const remaining=parts.filter(x=>!outgoing.includes(x)),name=card(top).name,attachments=psychicAttachments1356(s,p,top);
 delete top.psychicLinks;
 for(const next of remaining){
  delete next.psychicCell;
  if(next===top)continue;
  for(const key of psychicLinkCombatKeys)
   if(top[key]===undefined)delete next[key];else next[key]=structuredClone(top[key]);
  delete next.g34Grants;
  extra.inherit(s,top,next,remaining.length>1);
 }
 for(const item of attachments){
  const dest=remaining.find(x=>x.uid===row.psychicAttachments?.[item.uid])??remaining[0];
  item[item.auraTo1352?'auraTo1352':'crossedTo']={uid:dest.uid,incarnation:dest.incarnation||0};
 }
 const continuing=remaining.find(x=>x.uid===row.psychicContinue)??remaining[0];
 own.battle.splice(own.battle.indexOf(top),1,...remaining);
 followPsychicAttack(s,top,continuing);
 for(const x of outgoing){clearBattleState(x,'extra');addZone(s,x.cardOwner??p,'extra',x);}
 if(!row.g2496PureFlip)log(s,p,'psychicUnlink',name+'がリンク解除し、'+remaining.map(x=>card(x).name).join('と')+'は残る',{cardId:out.cardId});
}
// V Awakening Link is a rule action. A copy has to be physically flippable (QA40886).
function victoryLinkGroups1356(s,p){
 const own=s.players[p].battle;
 const groups=[];
 for(const host of own){
  const ids=card(host.cardId).g1356VictoryLink;
  if(!ids||host.psychicLinks?.length||host.faceDown||host.sealed||!effectiveCard(host,s).g1356VictoryLink)continue;
  const [left,right]=ids.map(id=>psychicLinkPartners1355(s,p,host,id));
  for(const a of left)for(const b of right)groups.push([host,a,b]);
 }
 return groups;
}
function resolveVictoryLink1356(s,p,parts,entry){
 const [host,...partners]=parts;
 // Keep entry observers' references until the original entry abilities have been queued.
 linkPsychic1355(s,p,host,...partners);
 if(entry)extra.command(s,p,parts.includes(entry)?host:entry);
}
function advanceVictoryLink1356(s,p,entry=null){
 const groups=victoryLinkGroups1356(s,p);
 if(groups.length===1)resolveVictoryLink1356(s,p,groups[0],entry);
 else if(groups.length>1){
  s.decision={type:'victoryLink1356',player:p,source:groups[0][0].cardId,entry:entry?.uid,
   title:'V覚醒リンクする3体を選ぶ',groups:groups.map(xs=>xs.map(x=>x.uid))};
 }
 return groups.length>0;
}
// Only the marked soul ability transfers; entry effects and other base abilities do not.
export function shieldGuardSources(s,p){return s.players[p].battle.filter(c=>!abilitiesIgnored(s,c)&&c.under?.length&&layers(c).some(x=>card(x).soulShieldGuard));}
// A first simultaneous break is one event, even when another replacement prevents it.
function jogiSources2282(s,p){return s.breakContext?.g2282FirstBreak&&!s.breakContext.replacementBreak?s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2282Jogi):[];}
function noteBreak2282(s,p){const c=s.breakContext;if(!c||c.g842Hand||c.g2282BreakSeen)return;c.g2282BreakSeen=true;const turns=s.g2282ShieldBreakTurns??=[null,null];c.g2282FirstBreak=turns[p]!==s.turn&&(s.players[p].brokenThisTurn||0)===0;turns[p]=s.turn;}
function shieldGuardChoices(s){const b=s.shieldBreak;return shieldGuardSources(s,b.player).filter(c=>!b.protections.some(x=>!['tap2065','discard2065'].includes(x.kind)&&x.uid===c.uid));}
export function shieldSaverSources(s,p){
 const own=s.players[p];
 const grant=own.battle.some(x=>card(x).g1361Rozia&&!abilitiesIgnored(s,x)&&isCreature(s,x))&&
  own.mana.filter(x=>!x.faceDown&&manaColors(card(x),s,p).includes('光')).length>=5;
 return own.battle.filter(x=>!abilitiesIgnored(s,x)&&
  (effectiveCard(x,s).g401ShieldSaver||grant&&isCreature(s,x)&&civilizations(effectiveCard(x,s)).includes('光'))&&
  extra.canLeave(s,p,x,{replacement:true})&&!extra.six.zeroSafe(s,x)&&!(effectiveCard(x,s).caddy&&shevaProtection(s,p)));
}
function shieldSaverChoices(s){const b=s.shieldBreak;return shieldSaverSources(s,b.player).filter(x=>!b.protections.some(r=>!['gaia1685','tap2065','discard2065'].includes(r.kind)&&r.uid===x.uid));}
// Reserve each physical payment until every simultaneously breaking shield has a plan.
function shieldPaymentSources2065(s,p){
 const own=s.players[p],battle=own.battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x));
 const shields=own.shields.flatMap(shieldCards).filter(x=>x.faceUp&&card(x).g2066ShieldFace&&!rawSixNamed(s,x));
 return [...battle,...shields].filter(x=>card(x).g2065ShieldTap||card(x).g2065ShieldDiscard);
}
function shieldDiscardPool2065(s){const b=s.shieldBreak,used=new Set(b.protections.flatMap(r=>r.kind==='discard2065'?r.hand:[]));return s.players[b.player].hand.filter(x=>!used.has(x.uid));}
function shieldDiscardSources2065(s){const n=shieldDiscardPool2065(s).length;return shieldPaymentSources2065(s,s.shieldBreak.player).filter(x=>card(x).g2065ShieldDiscard<=n);}
function shieldTapChoices2065(s){const b=s.shieldBreak;if(!shieldPaymentSources2065(s,b.player).some(x=>card(x).g2065ShieldTap))return [];const used=new Set(b.protections.filter(r=>r.kind==='tap2065').map(r=>r.uid));return s.players[b.player].battle.filter(x=>!x.sealed&&!x.faceDown&&!x.tapped&&isCreature(s,x)&&!used.has(x.uid));}
// A fortified castle can replace only an opponent creature's unreplaced break.
function castleShieldCosts2411(s,pending=null){
 const b=pending??s.shieldBreak;if(!b||attackShieldStay2338(s,b.player))return [];
 const used=new Set(b.protections.filter(r=>r.kind==='castle2411').map(r=>r.costShield));
 return s.players[b.player].shields.filter(root=>!used.has(root.uid));
}
function castleShieldChoices2411(s,pending=null){
 const b=pending??s.shieldBreak,c=s.breakContext;if(!b||!c||c.g842Hand||c.replacementBreak||c.player!==1-b.player||!castleShieldCosts2411(s,b).length)return [];
 const source=card(c.source);if(extra.shieldPhoto.shieldAbilitiesMuted(s,b.player)||!source||!playFaces(source).some(face=>face.type==='creature'))return [];
 const used=new Set(b.protections.filter(r=>r.kind==='castle2411').map(r=>r.costShield));
 return b.uids.filter(uid=>!used.has(uid)&&!b.protections.some(r=>r.shield===uid)).flatMap(uid=>{
  const root=findShield(s.players[b.player],uid),fortified=root&&shieldCards(root).filter(fortifiedCastle1968);
  return fortified?.length===1&&extra.shieldPhoto.up(s,b.player).some(x=>x.uid===fortified[0].uid&&card(x).g2411FortifiedGuard)?[{shield:uid,castle:fortified[0]}]:[];
 });
}
function lastAvatarSources2457(s,p,uids){
 const ctx=s.breakContext,own=s.players[p];
 if(!ctx||ctx.g842Hand||ctx.replacementBreak||ctx.g2457AvatarDeclined||!uids?.length||!own.shields.length||!own.shields.every(root=>uids.some(uid=>{const selected=findShield(own,uid);return selected&&shieldGroup(root)===shieldGroup(selected);})))return [];
 return own.battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2457Avatar);
}
function lastAvatarChoices2457(s){const b=s.shieldBreak;return b?lastAvatarSources2457(s,b.player,b.uids.filter(uid=>!b.protections.some(r=>r.shield===uid||r.kind==='castle2411'&&r.costShield===uid))):[];}
function lastAvatarOther2457(s,p){
 const ctx=s.breakContext;if(!ctx||ctx.player!==p||ctx.replacementBreak)return false;
 const x=s.players[p].battle.find(x=>x.uid===ctx.sourceUid&&(x.incarnation||0)===(ctx.incarnation||0)),c=x?effectiveCard(x,s):card(ctx.source);
 return !!(ctx.burn||ctx.reverse||ctx.qqBreak||ctx.g1577BottomBurn||c?.g37Role==='adamski'||c?.g2342Ajari||c?.g1968NextBreaker&&s.players[p].shields.some(root=>{const cards=shieldCards(root);return cards.length&&cards.every(y=>!y.faceUp);})||c?.g1239ReplaceBreakWithShield&&canAddShield(s,p)&&deckTopIndex(s,p)>=0);
}
function beginAvatarWindow2457(s,p,uids){
 const ctx=s.breakContext,sources=lastAvatarSources2457(s,p,uids);
 if(!sources.length||ctx.g2457AvatarOffered)return false;
 ctx.g2457AvatarOffered=true;
 if(beginGaiaShield1685(s,p,uids))return true;
 s.shieldBreak={player:p,uids:[...uids],protections:[]};
 s.decision={type:'shieldGuard',player:p,source:sources[0].cardId,title:'最後のシールドのブレイクに適用する置換効果を選ぶ'};
 return true;
}
function applyLastAvatar2457(s,p,uid){
 const source=lastAvatarChoices2457(s).find(x=>x.uid===uid),b=s.shieldBreak,context=s.breakContext;
 if(!source)throw Error('最後のシールドの置換を適用できません');
 const uids=b.uids.filter(uid=>findShield(s.players[p],uid));
 s.shieldBreak=null;s.decision=null;s.breakContext=null;
 log(s,p,'lastAvatar','最後のシールドのブレイクを'+card(source).name+'自身の能力によるブレイクに置き換える',{cardId:source.cardId});
 extra.put(s,extra.task('g34_Sequence',p,source.cardId,{uid:source.uid,incarnation:source.incarnation||0,creatureOrigin:p,defs:[{op:'Draw',n:1},{op:'AvatarStop2457'},{op:'AvatarBreak2457',uids,firstBreak:context?.g2282FirstBreak}]}));
}
function breakLastAvatar2457(s,t){
 const own=s.players[t.p],uids=t.uids.filter(uid=>findShield(own,uid)),source=own.battle.find(x=>layers(x).some(y=>y.uid===t.uid&&(y.incarnation||0)===(t.incarnation||0)));
 if(!uids.length||source&&effectiveCard(source,s).g977CannotBreak)return;
 interruptBreak(s,t.p,uids,extra.task('g34_AfterBreak278',t.p,t.source,{uid:t.uid,incarnation:t.incarnation}),{player:t.p,controller:t.p,source:t.source,sourceUid:t.uid,incarnation:t.incarnation,replacementBreak:true,g2457AvatarReplacement:true,g913DepartedBreaker:true,g278Effect:true,g2282BreakSeen:true,g2282FirstBreak:t.firstBreak});
}
function finishShieldChoice2065(s){const b=s.shieldBreak;s.decision={type:'shieldGuard',player:b.player};if(b.protections.length===b.uids.length||!castleShieldChoices2411(s).length&&!shieldGuardChoices(s).length&&!shieldSaverChoices(s).length&&!gaiaShieldChoices1685(s).length&&!alcadiaChoices2422(s).length&&!shieldTapChoices2065(s).length&&!shieldDiscardSources2065(s).length&&!jogiSources2282(s,b.player).length&&!lastAvatarChoices2457(s).length)finishShieldGuards(s);}
// Commit the replacement for all simultaneously breaking shield groups before any S-Trigger.
function beginZero1686(s,defender,uids){
 const context=s.breakContext;
 if(!context||context.player===defender||context.replacementBreak||context.g1686Applied)return false;
 const p=context.player,x=s.players[p]?.battle.find(x=>x.uid===context.sourceUid&&
  (context.incarnation===undefined||(x.incarnation||0)===context.incarnation));
 if(!x||!isCreature(s,x)||abilitiesIgnored(s,x)||!effectiveCard(x,s).g1686Zero)return false;
 context.g1686Applied=true;
 const groups=uids.map(uid=>shieldCards(findShield(s.players[defender],uid)).filter(x=>!x.faceUp||!card(x).gCastle));
 for(const cards of groups)for(const y of cards)log(s,p,'g1686ZeroReveal',card(x).name+'がシールドを公開：'+card(y).name,{cardId:y.cardId});
 const limits=groups.map(cards=>Math.max(0,...cards.flatMap(x=>playFaces(card(x)).map(costValue)))),g1660PublicPeek=groups.flatMap((cards,i)=>cards.map(y=>({id:y.cardId,label:'ガイアール・ゼロが公開したシールド'+(i+1)})));
 s.breakContext=null;
 extra.put(s,...limits.map(n=>extra.task('g34_Select',p,x.cardId,{origin:'extra',n:1,deploy:true,optional:true,
  filter:{creature:true,g1085Psychic:true,belowCost:n===Infinity?'∞':n},g1660PublicPeek,title:'公開したシールドよりコストが小さいサイキックを1体まで出す'})),
  extra.task('g34_ZeroResume1686',p,x.cardId,{defender,uids:[...uids],context}));
 return true;
}
// Gaia's private inspection is available in the same replacement window as Shield Saver.
function alcadiaSources2422(s,p){return creatureBreak2422(s,p)?s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2422Alcadia):[];}
function alcadiaChoices2422(s){const b=s.shieldBreak;if(!b?.alc2422)return [];return alcadiaSources2422(s,b.player).flatMap(source=>b.uids.filter(uid=>!b.protections.some(r=>r.shield===uid)).map(shield=>({source,shield})));}
function gaiaShieldSources1685(s,p){return s.players[p].battle.filter(x=>!abilitiesIgnored(s,x)&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1685ShieldCall);}
function nemeSources1698(s,p){return (s.players[p].brokenThisTurn||0)===0&&s.players[p].g1698NemeTurn!==s.turn?s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1698Neme):[];}
function beginNeme1698(s,p,uids){
 const context=s.breakContext,source=nemeSources1698(s,p)[0];
 if(!source||!context||context.g1698NemeOffered||context.replacementBreak)return false;
 s.players[p].g1698NemeTurn=s.turn;s.breakContext=null;
 extra.put(s,extra.task('g34_NemeBreak1698',p,source.cardId,{uids:[...uids],context}));return true;
}
function gaiaPriority1685(s,p){const c=s.breakContext;return !c?.replacementBreak&&(p===s.active&&(!c?.g1685Offered&&gaiaShieldSources1685(s,p).length>0||!c?.g1698NemeOffered&&nemeSources1698(s,p).length>0||!c?.g2422AlcOffered&&alcadiaSources2422(s,p).length>0)||!c?.g2457AvatarOffered&&(p===s.active||c?.player===p)&&lastAvatarSources2457(s,p,c?.g2457PendingUids).length>0);}
function beginGaiaShield1685(s,p,uids){
 const context=s.breakContext,sources=gaiaShieldSources1685(s,p),alc=alcadiaSources2422(s,p);
 if(!context||context.g1685Offered||context.replacementBreak||!sources.length&&!alc.length)return false;
 context.g1685Offered=true;context.g2422AlcOffered=true;
 s.shieldBreak={player:p,uids:[...uids],protections:[],gaia1685:!!sources.length,alc2422:!!alc.length};
 if(!sources.length){s.decision={type:'shieldGuard',player:p,source:alc[0].cardId,title:'中身を見る前に、墓地に置くシールドを選ぶ'};return true;}
 const peek=uids.flatMap(uid=>{const root=findShield(s.players[p],uid),i=s.players[p].shields.indexOf(root)+1;return shieldCards(root).filter(x=>!x.faceUp||!card(x).gCastle).map(x=>({id:x.cardId,label:'ブレイクされる自分のシールド'+i}));});
 s.decision={type:'shieldGuard',player:p,source:sources[0].cardId,title:'確認したシールドの置換効果を選ぶ',task:{g585Peek:peek}};
 log(s,p,'look',card(sources[0]).name+'でブレイクされるシールドを確認（内容は非公開）',{cardId:sources[0].cardId});
 return true;
}
function gaiaShieldChoices1685(s){
 const b=s.shieldBreak;if(!b?.gaia1685)return [];
 const sources=gaiaShieldSources1685(s,b.player);if(!sources.length)return [];
 return b.uids.filter(uid=>!b.protections.some(x=>x.shield===uid)).map(shield=>({source:sources[0],shield}));
}
function finishGuardBreak1685(s,p,uids,gaia=[],window=false,jogi=null,alc=[]){
 if(alc.length)s.breakContext.g2422AlcPlans=alc;
 const next=jogi?extra.task('g34_Break497',p,jogi.source,{uid:jogi.uid,incarnation:jogi.incarnation,n:1,g747CreatureBreak:true,g913DepartedBreaker:true,g2282Replacement:true}):null;
 if(next)extra.put(s,next);
 if(!window){if(uids.length){if(alc.length){s.breakContext.g1685GuardsDone=true;breakShields(s,p,uids);}else commitBreakReplacements401(s,p,uids);}else s.breakContext=null;return;}
 const context=s.breakContext;context.g1685GuardsDone=true;
 const plans=gaia.map(r=>({source:r.source,shield:r.shield,cards:shieldCards(findShield(s.players[p],r.shield)).filter(x=>!x.faceUp||!card(x).gCastle).map(x=>({uid:x.uid,costs:playFaces(card(x)).map(costValue)}))}));
 // Only the shield movement is a replacement. The subsequent deployment uses ordinary entry replacements (QA39982).
 const moved=new Set(moveShields535(s,p,plans.map(r=>r.shield),'grave',{replacement:true,handEffects:false}).map(x=>x.uid));
 s.breakContext=null;
 extra.put(s,...plans.map(r=>extra.task('g34_GaiaSpawn1685',p,r.source,{costs:[...new Set(r.cards.filter(x=>moved.has(x.uid)).flatMap(x=>x.costs).map(n=>n===Infinity?'∞':n))]})),extra.task('g34_GaiaResume1685',p,context.source,{uids,context}));
}
// Preserve information needed by pending effects when their source leaves or is sealed.
function rememberBattleInformation(s,owner,host,leaving){
 // A delayed Ultima attack ability retains its own creature, even if a later
 // revolution changes the attacker; leaving or sealing supplies last-known power.
 for(const r of s.attackLifecycle?.g2361Ultima||[])if(r.p===owner&&leaving.some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation)){
  const n=power(host,host.uid===s.attack?.attacker,s);r.lastPower=n===Infinity?'∞':n===-Infinity?'-∞':n;
 }
 const pending=[...(s.pendingEffects||[]),...(s.triggers?.entries||[]),...(s.judge?.deferredEffects||[])];
 const all=[...pending.map(e=>e.task),...(s.extTasks||[])].filter(Boolean);
 const departs=ref=>leaving.some(card=>card.uid===ref.uid&&(card.incarnation||0)===(ref.incarnation||0));
 // A pending Molto Ha mode reads its last equipment state if the source leaves.
 const readsEquipment2364=t=>t.op==='NoWeapon2364'||t.op==='g34_NoWeapon2364'||(t.defs||[]).some(readsEquipment2364)||(t.modes||[]).some(m=>(m.defs||[]).some(readsEquipment2364));
 for(const t of [...all,s.decision?.task].filter(Boolean))if(t.p===owner&&departs(t)&&readsEquipment2364(t))t.g2364HadWeapon=s.players[owner].battle.some(y=>card(y).type==='weapon'&&y.weaponTo?.uid===host.uid&&y.weaponTo.incarnation===(host.incarnation||0));
 // An already-triggered God attack retains the current creature's cost on departure.
 // Physical source and unit refs also survive a root changing during G-link.
 const stampGod2287=(t,actor=t.p??t.player)=>{
  const frame=t.g2287GodSource;
  if(frame){const matches=(x,r)=>layers(x).some(y=>y.uid===r.uid&&(y.incarnation||0)===(r.incarnation||0)),pool=s.players[owner].battle;
   const current=pool.find(x=>matches(x,frame.primary))||pool.find(x=>frame.root&&matches(x,frame.root))||pool.find(x=>frame.refs.some(r=>matches(x,r)));
   if(actor===owner&&current===host){const n=costValue(effectiveCard(host,s));frame.lastCost=n===Infinity?'∞':n;frame.lastGodCount=1+(host.godLinks?.length||0);frame.root={uid:host.uid,incarnation:host.incarnation||0};frame.refs=layers(host).map(y=>({uid:y.uid,incarnation:y.incarnation||0}));}
  }
  for(const d of t.defs||[])stampGod2287(d,actor);
 };
 for(const t of [...pending.filter(e=>e.g2287GodSource),...all,s.decision?.task].filter(Boolean))stampGod2287(t);

 // Bals reads the attacking creature even after that creature leaves.
 const rememberBals2310=t=>{
  if(t.g399Attacker&&departs(t.g399Attacker)&&(t.op==='g34_BalsMill2310'||t.defs?.some(d=>d.op==='BalsMill2310'))){const n=costValue(effectiveCard(host,s));t.g399Attacker.cost=n===Infinity?'∞':n;}
  for(const d of t.defs||[])rememberBals2310(d);
 };
 for(const t of all)rememberBals2310(t);
 const tasks=all.filter(task=>{
  const readsDepartingPower=def=>{
   if(['TargetBelowSource692','g34_TargetBelowSource692','Ouga2218','g34_Ouga2218','g159D_PuchoFinal'].includes(def.op))
    return def.g828CompareAttacker?task.g399Attacker&&departs(task.g399Attacker):task.p===owner&&departs(task);
   return def.defs?.some(readsDepartingPower)||def.elseDefs?.some(readsDepartingPower);
  };
  return readsDepartingPower(task);
 });
 if(host.sealed)return;
 // These already-triggered Aura abilities read their creature's last known Aura count.
 if(isCreature(s,host)&&departs(host)){
  const refs=[...layers(host),...(host.g47ElementRefs||[])],count=attachedAuras1352(s,owner,host).length;
  const stamp=t=>{
   if(t.host&&t.g1808AuraCount!==undefined&&refs.some(r=>r.uid===t.host.uid&&(r.incarnation||0)===(t.host.incarnation||0)))t.g1808AuraCount=count;
   if(t.host&&t.g2367AuraCost!==undefined&&refs.some(r=>r.uid===t.host.uid&&(r.incarnation||0)===(t.host.incarnation||0))){const n=attachedAuras1352(s,owner,host).reduce((n,a)=>n+costValue(card(a)),0);t.g2367AuraCost=n===Infinity?'∞':n;}
   if(t.host&&t.g2315HostPower!==undefined&&refs.some(r=>r.uid===t.host.uid&&(r.incarnation||0)===(t.host.incarnation||0))){const n=power(host,host.uid===s.attack?.attacker,s);t.g2315HostPower=n===Infinity?'∞':n===-Infinity?'-∞':n;}
   for(const d of t.defs||[])stamp(d);
  };
  const resultEntries=[...(s.battleResolution?.wins||[]),...(s.battleStack||[]).flatMap(r=>r.wins||[]),
   ...(s.leaving?.after?.winning?.g1808AuraWins||[]),...(s.leaving?.after?.both||[]).flatMap(w=>w.g1808AuraWins||[])];
  for(const t of [...all,...resultEntries.map(e=>e.task)].filter(Boolean))stamp(t);
 }
 const latestRaces=()=>String(effectiveCard(host,s).race||'').split('/').filter(Boolean);
 for(const entry of pending){
  const defs=entry.effect==='entry'?card(entry.source).g34Tasks:entry.task?.defs;
  if(entry.player===owner&&departs(entry)&&defs?.some(def=>def.op==='Korok2272'))(entry.task??entry).g2272LastGraveArrival=host.g1236GraveArrival;
  if(entry.effect==='entry'&&entry.player===owner&&departs(entry)&&defs?.some(def=>def.g1071Evolution||def.g1059NonEvolution))
   entry.g1059LastEvolution=isEvolution(host);
  if(entry.player===owner&&departs(entry)&&defs?.some(def=>['SearchSharedRaceEvolution1184','Virginia1979'].includes(def.op)))
   (entry.task??entry).g1184LastRaces=latestRaces();
 }
 for(const task of s.extTasks||[]){
  if(task.p===owner&&departs(task)&&(['g34_SearchSharedRaceEvolution1184','g34_Virginia1979'].includes(task.op)||
   task.defs?.some(def=>['SearchSharedRaceEvolution1184','Virginia1979'].includes(def.op))))task.g1184LastRaces=latestRaces();
 }
 const powerEntries=pending.filter(e=>e.effect==='entry'&&e.player===owner&&departs(e)&&
  card(e.source).g34Tasks?.some(def=>['TargetBelowSource692','Ouga2218'].includes(def.op)));
 const readsLayerCount=def=>def.op==='DrawThenDestroy1126'||def.op==='g34_DrawThenDestroy1126'||
  def.filter?.g650SourceCards||def.defs?.some(readsLayerCount)||def.elseDefs?.some(readsLayerCount);
 for(const task of all){
  if(task.g399Attacker?.g1081Names&&departs(task.g399Attacker))
   task.g399Attacker.g1081Names=extra.six.attackNames1081(s,host);
  if(departs(task)&&(task.g1059NonEvolution||task.g1071Evolution||task.defs?.some(def=>def.g1059NonEvolution||def.g1071Evolution)))
   task.g1059LastEvolution=isEvolution(host);
  if(departs(task)&&(task.op==='g34_Korok2272'||task.defs?.some(d=>d.op==='Korok2272')))task.g2272LastGraveArrival=host.g1236GraveArrival;
  if(departs(task)&&readsLayerCount(task))task.lastKnownCount=layers(host).length;
  if(departs(task)&&(task.g1064Tapped||task.defs?.some(def=>def.g1064Tapped)))
   task.g1064LastTapped=!!host.tapped;
 }
 const resultEffects=[
  ...(s.leaving?.after?.losses||[]),...(s.battleResolution?.wins||[]),
  ...(s.battleStack||[]).flatMap(result=>result.wins||[])
 ];
 for(const {task} of resultEffects){
  if(task?.op==='g34_OpponentBattleWin986'&&departs(task))task.lastTapped=!!host.tapped;
 }
 for(const task of all.filter(task=>task.g831Subject?.uid===host.uid&&departs(task.g831Subject))){
  const value=costValue(effectiveCard(host,s));
  task.g831LastCost=value===Infinity?'∞':value;
 }
 for(const t of all){const r=t.entrant2023;if(r&&layers(host).some(x=>x.uid===r.uid)&&departs(r)){const n=costValue(effectiveCard(host,s));r.cost=n===Infinity?'∞':n;}}
 // Pending entry sequences retain the cost of an evolved or linked second entrant.
 const rememberSecond1962=t=>{
  if(['Tsukuyomi1962','g34_Tsukuyomi1962'].includes(t.op)&&t.g831Subject&&
   layers(host).some(x=>x.uid===t.g831Subject.uid)&&departs(t.g831Subject)){
   const value=costValue(effectiveCard(host,s));t.g831LastCost=value===Infinity?'∞':value;
  }
  for(const def of t.defs||[])rememberSecond1962(def);
 };
 for(const t of all)rememberSecond1962(t);
 const rememberDestrade2521=t=>{if(['Destrade2521','g34_Destrade2521','AsebiMana2576','g34_AsebiMana2576','g19Yobi'].includes(t.op)&&t.g831Subject&&layers(host).some(x=>x.uid===t.g831Subject.uid)&&departs(t.g831Subject)){const n=costValue(effectiveCard(host,s));t.g831LastCost=n===Infinity?'∞':n;}for(const d of t.defs||[])rememberDestrade2521(d);};
 for(const t of all)rememberDestrade2521(t);
 const rememberEntrant1997=t=>{const r=t.g1997Entrant;if(r&&layers(host).some(x=>x.uid===r.uid)&&departs(r)){const n=power(host,host.uid===s.attack?.attacker,s);t.g1997LastPower=n===Infinity?'∞':n;}for(const d of t.defs||[])rememberEntrant1997(d);};
 for(const t of all)rememberEntrant1997(t);
 const copies=all.filter(task=>task.g765Subject&&departs(task.g765Subject));
 const dragons=all.filter(task=>task.g1226Dragon&&departs(task.g1226Dragon));
 const grFollowers=all.filter(task=>task.op==='g34_GrFollow1668'&&task.arrived&&task.grRef&&departs(task.grRef));
 if(!tasks.length&&!copies.length&&!powerEntries.length&&!dragons.length&&!grFollowers.length)return;
 const attack=s.attackLifecycle;
 const attacking=host.uid===s.attack?.attacker||host.uid===attack?.uid&&(host.incarnation||0)===(attack.incarnation||0);
 const current=power(host,attacking,s);
 const savedPower=current===Infinity?'∞':current===-Infinity?'-∞':current;
 for(const task of tasks)task.g692LastPower=savedPower;
 for(const task of copies)task.g765LastPower=savedPower;
 if(isCreature(s,host)&&isDragon(effectiveCard(host,s,true)))
  for(const task of dragons)task.g1226LastDragonPower=savedPower;
 for(const entry of powerEntries)entry.g692LastPower=savedPower;
 for(const follow of grFollowers)follow.grLastPower=savedPower;
}
function recordLastPower(s,p,c,leaving){extra.cyber.recordBattleCards(s,p,leaving);
 rememberBattleInformation(s,p,c,leaving);
 // Conditional NEO abilities use the creature immediately before departure (QA46945).
 for(const x of leaving)(s.g563LastNeo??={})[x.uid+'@'+(x.incarnation||0)]=!c.sealed&&isCreature(s,c)&&!!zoneCard(s,p,c,'battle').neoEvolution&&isEvolution(c);
 // Attack-duration cast restrictions remain through pending effects after the attacker leaves (QA41551).
 const a=s.attackLifecycle;if(a&&a.player===p&&a.uid===c.uid&&a.incarnation===(c.incarnation||0)&&leaving.some(x=>x.uid===c.uid&&(x.incarnation||0)===a.incarnation)&&(effectiveCard(c,s).g277AttackSpellLock||(c.g35Maximum||[]).some(g=>g.turn===s.turn)))a.g494SpellLock=1-p;
 // Attack effects may read the original creature's last cost after an exchange (QA34245).
 for(const t of [...(s.extTasks||[]),s.decision?.task,...(s.pendingEffects||[]).map(e=>e.task),...(s.triggers?.entries||[]).map(e=>e.task),...(s.judge?.deferredEffects||[]).map(e=>e.task)].filter(Boolean)){const r=t.g399Attacker;if(r&&r.cost!==undefined&&leaving.some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation))r.cost=costValue(effectiveCard(c,s))===Infinity?'∞':costValue(effectiveCard(c,s));}
 for(const e of [...(s.pendingEffects||[]),...(s.triggers?.entries||[]),...(s.judge?.deferredEffects||[])])if(e.player===p&&leaving.some(x=>x.uid===e.uid&&(x.incarnation||0)===(e.incarnation||0))){e.lastKnownCost=effectiveCard(c,s).cost;e.lastKnownPower=power(c,c.uid===s.attack?.attacker,s);e.lastKnownCount=layers(c).length;if(e.task)e.task.lastKnownCount=e.lastKnownCount;}
}
// Emit one battlefield event only when an existing tapped card really untaps.
function bellSources2459(s){return s.players.flatMap((own,p)=>own.battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2459Bell&&!abilitiesIgnored(s,x)).map(x=>({p,x})));}
function bellUntap2459(s,p,x){
 if(!s.players[p].battle.includes(x)||!isCreature(s,x))return true;
 const sources=bellSources2459(s);if(!sources.length)return true;
 const tx=manaTransaction;if(!tx)throw Error('アンタップの置換を選ぶ処理がありません');
 const index=tx.drawIndex++,selected=tx.drawChoices[index];
 if(typeof selected?.untap2459!=='boolean')throw new DrawSelectionRequired({player:x.cardOwner??p,source:sources[0].x.cardId,title:card(x).name+'をアンタップする？',drawIndex:index,stage:'untap2459',uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId,destructionRisk:sources.some(r=>r.x.uid!==x.uid)});
 if(!selected.untap2459)log(s,x.cardOwner??p,'untapPrevented',card(x).name+'をタップしたままにする',{cardId:x.cardId,uid:x.uid});
 return selected.untap2459;
}
function untapCard(s,p,x,{atStart=false,notify=true}={}){
 if(!x?.tapped||(s.players[p].mana.includes(x)?!canUntapMana(s,x):!canUntap(x,atStart))||!bellUntap2459(s,p,x))return false;
 if(s.players[p].battle.includes(x)&&isCreature(s,x)&&effectiveCard(x,s).g2461MayUntap&&!abilitiesIgnored(s,x)){
  let pending=s.extTasks?.find(t=>t.op==='g34_MayUntapOrder2461');
  if(!pending){pending=extra.task('g34_MayUntapOrder2461',p,x.cardId,{g2461May:true,replacement:true,controller:p,entries:[]});extra.put(s,pending);pending=s.extTasks.find(t=>t.op==='g34_MayUntapOrder2461');}
  pending.entries.push({p,source:x.cardId,uid:x.uid,incarnation:x.incarnation||0});
  return false;
 }
 x.tapped=false;if(notify&&s.players[p].battle.includes(x))extra.six.untapped(s,p,x,atStart);return true;
}
function peachCastle1619(s,p){
 return s.players[p].battle.find(x=>!x.sealed&&!x.faceDown&&card(x).g1619PeachCastle&&effectiveCard(x,s).g1619PeachCastle);
}
function fortDrawTap1623(s,p,x){
 return !x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&civilizations(effectiveCard(x,s)).includes('水')&&
  s.players[p].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&
   card(y).g1623FortDrawAura&&effectiveCard(y,s).g1623FortDrawAura);
}
function grantedTapOptions1814(s,p,x){
 if(x.sealed||x.faceDown||!isCreature(s,x)||abilitiesIgnored(s,x))return [];
 const cs=civilizations(effectiveCard(x,s));
 return s.players[p].battle.flatMap(y=>{
  if(y.sealed||y.faceDown||!card(y).g1814TapAura)return [];
  const rule=effectiveCard(y,s).g1814TapAura;
  return rule&&cs.includes(rule.color)?[{uid:y.uid,incarnation:y.incarnation||0,source:y.cardId,defs:rule.defs}]:[];
 });
}
function tapCard(s,p,x,controller=effectActor(s)){
 if(!x||x.sealed||x.tapped||card(x).type==='duelist')return;
 if(controller===1-p&&card(x).g1150OpponentCannotTap&&effectiveCard(x,s).g1150OpponentCannotTap)return;
 if(controller===1-p&&isCreature(s,x)&&peachCastle1619(s,p)&&
  (resolvingSpellPlayer(s)===1-p||inheritedAbilityOrigin1362(s,s.g35ChoosingSource)===1-p))return;
 x.tapped=true;
 if(card(x).psychic&&x.g1085TappedTurn!==s.turn){
  x.g1085TappedTurn=s.turn;
  if(effectiveCard(x,s).g1085UntapOnTap&&!selfTriggersStopped(s,p)){
   const {uid,cardId}=x,incarnation=x.incarnation||0;
   enqueueEffect(s,p,{uid,incarnation,source:cardId,effect:'extended',label:'はじめてタップされた時：アンタップ',
    task:extra.task('g34_Untap',p,cardId,{uid,incarnation,g191First:true})});
  }
 }
 extra.tapped(s,p,x);
 if(controller===1-p&&(resolvingSpellPlayer(s)===1-p||inheritedAbilityOrigin1362(s,s.g35ChoosingSource)===1-p))extra.six.enemyTapped2187(s,p,x);
 auraEvent1434(s,p,x,'g1434HostTap');
}
function clearBattleState(x,to='grave'){
 delete x.g2455ZeroLoop;delete x.g2455Cycle;
 delete x.g2434OwnRecycle;
 const kirikoFaceUp2428=to==='deck'&&x.faceUp?x.g2428FaceUpTurn:undefined;
 delete x.g2428FaceUpTurn;
 if(to!=='grave'){if(to==='hand'&&card(x.cardId)?.g1550EnemyTurnHandGrave)x.g1550Origin='hand';else if(to==='deck'&&card(x.cardId)?.g1550DeckGrave)x.g1550Origin='deck';else delete x.g1550Origin;}
 delete x.g2301PowerJudge;delete x.g2295ExtraUsed;delete x.g2293HolyUntil;delete x.g2289DashTurn;delete x.g2229GodOrder;delete x.g1357Copies;delete x.g1439PaidMask;
 delete x.auraTo1352;delete x.g1867AttachOrder;delete x.psychicLinks;delete x.psychicCell;
 delete x.weaponTo;delete x.dragheartFlipped;delete x.g2387Field;
 delete x.g1337GraveHeld;
 delete x.g1335Vivid;
 delete x.g1175DSwitched;
 if(to!=='grave'){battleGraveSources1122.delete(x);battleGraveWatchers1126.delete(x);}
 if(to!=='battle'&&card(x.cardId)?.psychic){delete x.g1085Awakened;delete x.g1085AwakenedTurn;delete x.g1085TappedTurn;delete x.g1096CountedEntryTurn;}
 delete x.g2576HandSummoned;delete x.g2575ShieldStay;delete x.g1974Entry;delete x.g1968Fortified;delete x.g1875ChosenRace;delete x.g1236GraveArrival;delete x.originalEntryTurn;for(const k of['g393JWDBack','g393JCopies','g393JZero'])delete x[k];for(const k of['g170StartFreeze','g167CraftAlt','g159Sasage','g159ZagaanUsed','g159YobiTurn','g159SYes','g159SpellShield','finishFaceUp'])delete x[k];for(const k of ['g47ElementRefs','g2473KingComponents','g50KingFace','g50KingDefinition','g50KingdomCount','g50Jo','g50Rx','g50OrderGrant','g50PolecoBroke','g45LemmingBreaker'])delete x[k];if(to==='grave'&&card(x.cardId)?.g39Verde)x.g39GraveColors=true;else delete x.g39GraveColors;delete x.g464UsedTurn;delete x.g464BackUsedTurn;delete x.g89Race;delete x.g85RomanoCast;delete x.finishTo;delete x.normalFinish;delete x.crystalFinish;for(const k of['g35Ignored','g35NoAttack','g35ShieldForce','g35Maximum','g35DrawOnBottom'])delete x[k];delete x.g2466ChosenName;delete x.g34ChosenName;delete x.g34Delayed;delete x.g34Grants;delete x.g34NoUntap;delete x.g2397NoEffectUntap;delete x.g40Reckless;if(x.g11Sideways&&to==='hand')x.g11FromSideways=true;delete x.g11Sideways;delete x.g11Triple;delete x.g26Stay;delete x.g13Rush;delete x.summonedTurn;x.zoneSerial=(x.zoneSerial||0)+1;delete x.sealOf;delete x.sealed;delete x.g14IgnoreScopes;delete x.g14G;delete x.g14Joe;delete x.crossedTo;delete x.g15Blocker;delete x.g18Blocker;delete x.g2Blocker;delete x.g7Para;delete x.g9IgnoreScopes;delete x.g9LockScopes;delete x.g9Speed;delete x.g9Untap;delete x.g9AttackTurn;delete x.g9AttackCount;delete x.g19Blocker;delete x.g19Protected;delete x.g19ShieldST;delete x.under;delete x.godLinks;delete x.g2285GodEdges;delete x.g31EndDeath;delete x.g32NoUntap;delete x.g32MomoAttack;delete x.shieldStack;delete x.shieldGroup;delete x.shieldCardOnly;delete x.faceDown;delete x.g22ManaAllowed;delete x.g29Origin;delete x.g5Origin;delete x.g20Origin;delete x.aceIgnored;delete x.gospelSpeed;delete x.skipUntap;delete x.exLifeShieldUid;delete x.exLifeShieldUids;delete x.g29Origin;delete x.hyperActive;delete x.tapLocks;delete x.buffSources;delete x.unblockSpellCost;delete x.powerModifiers;delete x.triggerPlus;delete x.superTrigger;delete x.hyperResolved;delete x.faceUp;delete x.uraNinja;delete x.justDiverActive;delete x.g4WorldUsed;delete x.g30SuperFace;x.tapped=to==='mana'&&manaCivilizations(card(x)).length>1;x.buff=0;x.unblocked=false;x.entered=0;if(kirikoFaceUp2428!==undefined){x.faceUp=true;x.g2428FaceUpTurn=kirikoFaceUp2428;}}
function finishShieldGuards(s){
 const b=s.shieldBreak,p=b.player;
 if(!b.g2411CostsPaid&&b.protections.some(r=>r.kind==='castle2411')){
  const costs=b.protections.filter(r=>r.kind==='castle2411').map(r=>r.costShield);
  const pending={...b,g2411CostsPaid:true,uids:b.uids.filter(uid=>!costs.includes(uid))};
  s.shieldBreak=null;s.decision=null;
  extra.put(s,extra.task('g34_ResumeFortifiedGuards2411',p,b.protections.find(r=>r.kind==='castle2411').source,{guards:pending}));
  // This shield-to-hand move is a replacement payment. Printed S-triggers cannot be used.
  moveShields535(s,p,costs,'hand',{replacement:true,noST:true,allowPrintedST:false});
  return;
 }
 const protectedShields=new Set(b.protections.map(x=>x.shield));
 const remaining=b.uids.filter(uid=>!protectedShields.has(uid)||b.protections.some(r=>r.kind==='alc2422'&&r.shield===uid));
 // Each reserved stack pays for exactly one shield. All choices precede all moves (609.9).
 const savers=b.protections.filter(row=>row.kind==='saver'),snapshot=savers.length?extra.leaveSnapshot(s,savers.map(r=>({player:p,uid:r.uid}))):null;
 const batch=b.protections.filter(row=>!row.kind).map(row=>{const c=s.players[p].battle.find(x=>x.uid===row.uid);return {c,cards:(c.under||[]).flatMap(layers)};});
 for(const row of savers){const c=s.players[p].battle.find(x=>x.uid===row.uid);recordLastPower(s,p,c,layers(c));}
 for(const {c,cards}of batch)recordLastPower(s,p,c,cards);
 for(const {c,cards}of batch){rememberEvolutionGraveSources(s,p,c,cards);delete c.under;for(const x of cards)clearBattleState(x);addZone(s,s.players[p],'grave',...cards);log(s,p,'shieldGuard',`${card(c).name}の下のカード${cards.length}枚をすべて墓地へ置き、シールド1つを残す`,{cardId:c.cardId});}
 const gaia=b.protections.filter(row=>row.kind==='gaia1685'),alc=b.protections.filter(row=>row.kind==='alc2422');
 // These are replacement payments, so another replacement cannot change their destination.
 for(const row of b.protections.filter(r=>r.kind==='tap2065'))tapCard(s,p,s.players[p].battle.find(x=>x.uid===row.uid),p);
 const hand=b.protections.flatMap(r=>r.kind==='discard2065'?r.hand:[]);
 if(hand.length){const context=s.breakContext;extra.replacementDiscard2065(s,p,hand,{source:context?.source??b.protections.find(r=>r.kind==='discard2065').source,causedBy:context?.controller??context?.player??s.active,selfDiscard:!!context?.g2065AttackBreak});}
 s.shieldBreak=null;s.decision=null;
 if(savers.length){moveCreatures(s,savers.map(r=>({player:p,uid:r.uid,to:'grave',destroy:true,replacement:true,controller:p})),{kind:'shieldSaverBreak401',player:p,uids:remaining,snapshot401:snapshot,gaia1685:gaia,gaiaWindow1685:!!b.gaia1685,jogi2282:b.jogi2282,alc2422:alc});return;}
 finishGuardBreak1685(s,p,remaining,gaia,!!b.gaia1685,b.jogi2282,alc);
}

function oniTime1303(s,p){
 return s.g1303OniClock?.[p]===s.turn||
  s.players.reduce((n,owner)=>n+(typeof owner.shields==='number'?owner.shields:owner.shields.length),0)<=6;
}
function allShieldTrigger1303(s,p){
 return s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1303AllShieldTrigger&&(!card(x).g2213Rev2||(typeof s.players[p].shields==='number'?s.players[p].shields:s.players[p].shields.length)<=2)&&
  !s.g20LeavingUids?.includes(x.uid)&&isCreature(s,x)&&!abilitiesIgnored(s,x));
}
// Lepton grants to shield-to-hand cards, independently of printed S-trigger.
function originShieldTrigger1966(s,p,c){return String(c.name||'').includes('起源神')&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&x.godLinks?.length&&!s.g20LeavingUids?.includes(x.uid)&&isCreature(s,x)&&effectiveCard(x,s).g1966OriginShieldTrigger);}
function allShieldTriggersToHand(s,p){
 return allShieldTrigger1303(s,p)||faceUpShieldTriggers1761(s,p)||s.extLimits?.some(row=>row.kind==='g1339ShieldTriggers'&&row.who===p||row.kind==='g1945NextShieldTrigger'&&row.player===p);
}
function consumeNextShield1945(s,p,cards){if(cards.length&&s.extLimits?.some(r=>r.kind==='g1945NextShieldTrigger'&&r.player===p))s.extLimits=(s.extLimits||[]).filter(r=>r.kind!=='g1945NextShieldTrigger'||r.player!==p);}
function faceUpShieldTriggers1761(s,p){
 // QA33599/33600: snapshot the grant before any simultaneously moved shield leaves.
 return s.active!==p&&extra.shieldPhoto.activeUp(s,p).some(x=>card(x).g1761FaceUpShieldTriggers);
}
function sabakiCandidates1348(s,p,arrived){
 const own=s.players[p];
 if(!own.hand.some(x=>card(x).g1348Sabaki))return [];
 return arrived.filter(x=>judgmentCrest1348(card(x))).flatMap(x=>own.hand
  .filter(y=>y!==x&&card(y).g1348Sabaki&&canCastSpell(s,p,card(y),'hand'))
  .map(y=>({payment:x.uid,paymentSerial:x.zoneSerial||0,target:y.uid,targetSerial:y.zoneSerial||0,source:y.cardId})));
}
function shieldTriggerWindow1303(s,p,eligibleFaces,{breaker,untapBreaker,gs=[],breaking=false,sabaki=[]}={}){
 if(s.triggers)(s.triggerStack??=[]).push(s.triggers);
 s.triggers={interrupt:breaking,player:p,undeclared:Object.keys(eligibleFaces),declared:[],entries:[],eligibleFaces,
  breaker,...(untapBreaker?{g1302TriggerUntap:untapBreaker}:{}),faceByUid:{},gsUndeclared:gs,gsDeclared:[],
  ...(sabaki.length?{g1348Sabaki:sabaki}:{})};
}
export function exLifeShields(s,p,c){if(!effectiveCard(c,s).exLife)return[];const ids=new Set(layers(c).flatMap(x=>[...(x.exLifeShieldUids||[]),...(x.exLifeShieldUid?[x.exLifeShieldUid]:[])]));return s.players[p].shields.filter(x=>ids.has(shieldGroup(x)));}
export function exLifeShieldInfo(s,p,uid){
 for(const top of s.players[p].battle)for(const source of layers(top))if(s.players[p].shields.some(x=>(x.uid===uid||shieldGroup(x)===uid)&&[source.exLifeShieldUid,...source.exLifeShieldUids||[]].includes(shieldGroup(x))))return {sourceUid:source.uid,sourceCardId:source.cardId,active:exLifeShields(s,p,top).some(x=>shieldCards(x).some(c=>c.uid===uid)||shieldGroup(x)===uid)};
 return null;
}
function shieldLeft(s,p,x,group=null){
 const firstGroup2477=group!==null&&s.g1036ShieldGroupLeftTurns?.[p]!==s.turn;
 if(group!==null){if(s.g2086ShieldDepartures?.turn!==s.turn)s.g2086ShieldDepartures={turn:s.turn,n:0};s.g2086ShieldDepartures.n++;}
 (s.g787ShieldLeftTurns??=[null,null])[p]=s.turn;
 // Removing one card from a shield bundle is not a shield departure (QA48472).
 if(group!==null)(s.g1036ShieldGroupLeftTurns??=[null,null])[p]=s.turn;
 extra.shieldLeft(s,p,x,group,{firstGroup2477});delete x.g19ShieldST;delete x.g1698ShieldST;
 if(group===null)return;
 const remembered=s.players[p].g1336ExLifeGroups?.includes(group);
 const tracked=remembered||s.players[p].battle.some(top=>layers(top).some(source=>
  source.exLifeShieldUid===group||source.exLifeShieldUids?.includes(group)));
 if(remembered)s.players[p].g1336ExLifeGroups=s.players[p].g1336ExLifeGroups.filter(uid=>uid!==group);
 if(tracked)extra.phoenix.exLifeLeft(s,p);
 for(const top of s.players[p].battle)for(const c of layers(top)){if(c.exLifeShieldUid===group)delete c.exLifeShieldUid;if(c.exLifeShieldUids)c.exLifeShieldUids=c.exLifeShieldUids.filter(x=>x!==group);}
 for(const who of [0,1])for(const c of s.players[who].battle)if(card(c).zRush){if(!c.hyperActive)log(s,who,'hyper',`${card(c).name}のZラッシュでハイパーモードを解放`,{cardId:c.cardId});c.hyperActive=true;}
}
const fortifiedCastle1968=x=>!!x?.g1968Fortified&&card(x.cardId)?.g1968TraditionalCastle;
function queueCastleFall1968(s,p,x){(s.players[p].g34Holding??=[]).push(x);(s.g1968CastleFalls??=[]).push({p,uid:x.uid});}
function flushCastleFalls1968(s){
 if(!s.g1968CastleFalls?.length||s.triggers||s.triggerStack?.length||s.g1366DG&&s.g1366DG.phase!=='resolve')return;
 const refs=s.g1968CastleFalls;s.g1968CastleFalls=[];
 for(const r of refs){const x=remove(s.players[r.p].g34Holding,r.uid);if(x){noteZone1653(s,r.p,'shields',x);clearBattleState(x,'grave');addZone(s,x.cardOwner??r.p,'grave',x);log(s,r.p,'castleFall',card(x).name+'を墓地へ置いた',{cardId:x.cardId});}}
}
function removeShield(s,p,uid){if(neoShieldsStay2575(s,p))return null;const own=s.players[p],root=findShield(own,uid);if(!root)return null;if(shieldCards(root).some(x=>x.g37ShieldHeld)){const moved=shieldCards(root).filter(x=>!x.g37ShieldHeld).map(x=>removeShieldCard(s,p,x.uid)).filter(Boolean);if(!moved.length)return null;const first=moved.shift();if(moved.length)first.shieldStack=moved;return first;}remove(own.shields,root.uid);for(const [i,x] of shieldCards(root).entries())shieldLeft(s,p,x,i===0?shieldGroup(root):null);return root;}
function removeShieldCard(s,p,uid,{originalGroupLeft=false}={}){if(neoShieldsStay2575(s,p))return null;if(s.players[p].shields.flatMap(shieldCards).some(x=>x.uid===uid&&x.g37ShieldHeld))return null;const row=detachShieldCard(s.players[p],uid);if(!row)return null;noteZone1653(s,p,'shields',row.card);
 const root=findShield(s.players[p],row.group),orphan=root&&shieldCards(root).every(fortifiedCastle1968);
 if(orphan){const castles=shieldCards(root);delete root.shieldStack;remove(s.players[p].shields,root.uid);for(const castle of castles){shieldLeft(s,p,castle,null);queueCastleFall1968(s,p,castle);}}
 shieldLeft(s,p,row.card,row.removedGroup||originalGroupLeft||orphan?row.group:null);return row.card;}
// A face-up Shield Go card still counts as a broken shield (official QA 36950).
// This is a continuous prohibition, distinct from Zaha's optional replacement.
function neoShieldsStay2575(s,p){
 return s.players.some(own=>own.battle.some(x=>x.tapped&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&
  x.g2575ShieldStay?.some(r=>r.p===p&&s.players[p].turns<r.untilTurns)));
}
function attackShieldStay2338(s,p){
 if(neoShieldsStay2575(s,p))return true;
 const a=s.attackLifecycle||(s.attack?{player:s.active,uid:s.attack.attacker}:null);
 if(!a||a.player!==p||s.players[0].shields.length+s.players[1].shields.length>6)return false;
 const x=s.players[p].battle.find(x=>x.uid===a.uid&&(a.incarnation===undefined||(x.incarnation||0)===a.incarnation));
 return !!x&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&!!effectiveCard(x,s).g2338AttackShieldStay;
}
function shieldStaySource1352(s,p){
 const own=s.players[p];if(!own.hasAuras1352)return undefined;
 return own.battle.find(a=>a.auraTo1352&&card(a.cardId).g1352ShieldStay&&
   auraHost1352(s,p,a.auraTo1352)&&!a.faceDown&&!abilitiesIgnored(s,a))?.cardId;
}
function shieldLeavesToGrave(s,p,x){
 return x.faceUp&&(card(x).gCastle||card(x).shieldGo&&!extra.shieldPhoto.shieldAbilitiesMuted(s,p));
}
function faceUpShieldTriggerBlocked1343(s,p,x){
 return x.faceUp&&extra.shieldPhoto.shieldAbilitiesMuted(s,p);
}
function canSwapShield585(s,p,uid){
 if(attackShieldStay2338(s,p))return false;
 if(shieldGraveSource2372(s,p))return false;
 return canAddShield(s,p)&&!shieldStaySource1352(s,p)&&!deckRedirect(s)&&!deckShuffleSources1365(s).some(r=>r.bottom&&(!r.bottom.opponentsOnly||r.owner!==p)&&(!r.bottom.zones||r.bottom.zones.includes('shields')))&&deckTopIndex(s,p)>=0&&s.players[p].shields.some(root=>shieldCards(root).some(x=>x.uid===uid&&!x.g37ShieldHeld&&!shieldLeavesToGrave(s,p,x)));
}
function swapShield585(s,p,uid){
 if(!canSwapShield585(s,p,uid))return false;
 const own=s.players[p],slot=own.shields.findIndex(root=>shieldCards(root).some(x=>x.uid===uid));
 const root=own.shields[slot],group=shieldGroup(root),stack=shieldCards(root),index=stack.findIndex(x=>x.uid===uid);
 const incoming=takeDeckTop(s,p),outgoing=removeShieldCard(s,p,uid);
 clearBattleState(outgoing,'deck');
 own.deck.unshift(outgoing);
 clearBattleState(incoming,'shields');
 if(stack.length===1)own.shields.splice(slot,0,incoming);
 else{
  stack[index]=incoming;
  const [next,...rest]=stack;
  for(const x of rest){delete x.shieldGroup;delete x.shieldStack;}
  next.shieldGroup=group;
  next.shieldStack=rest;
  own.shields[slot]=next;
 }
 extra.shieldAdded(s,p,incoming);
 extra.six.shieldAdded918(s,p,1,[incoming]);
 for(const x of own.battle)if(effectiveCard(x,s).shieldEntryTapLock)enqueueEffect(s,p,{uid:x.uid,source:x.cardId,effect:'shieldEntryTapLock'});
 return true;
}
function canSwapShieldGroup1262(s,p,uid){
 if(attackShieldStay2338(s,p))return false;
 if(shieldStaySource1352(s,p))return false;
 const root=findShield(s.players[p],uid);
 return (uid==null||!!root&&!shieldCards(root).some(x=>x.g37ShieldHeld))&&deckTopIndex(s,p)>=0;
}
function beginShieldGroupSwap1262(s,p,uid,source){
 if(!canSwapShieldGroup1262(s,p,uid))return false;
 // Attempt placement before ordering. Prohibition or replacement still
 // satisfies the continuation (QA40275); deck loss stops it (QA35366).
 shieldTop(s,p,card(source));
 return s.winner===null;
}
function finishShieldGroupSwap1262(s,p,uid,ordered){
 const own=s.players[p],root=findShield(own,uid);
 if(!root||shieldCards(root).some(x=>x.g37ShieldHeld))return false;
 const outgoing=shieldCards(removeShield(s,p,uid));
 const byUid=new Map(outgoing.map(x=>[x.uid,x])),deck=[];
 for(const id of ordered){
  const x=byUid.get(id);if(!x)continue;
  byUid.delete(id);clearBattleState(x,'deck');deck.push(x);
 }
 own.deck.unshift(...deck);
 for(const x of byUid.values()){clearBattleState(x,'grave');addZone(s,p,'grave',x);}
 return true;
}
// Rules 113.6b/c distinguish cards in shields from cards being added to hand.
function lightShieldTrigger1019(s,p,c,remaining,inShields=false){
 if(!civilizations(c).includes('光'))return false;
 return s.players[p].battle.some(x=>{
  if(x.sealed||x.faceDown||!card(x).g1019LightShieldTrigger)return false;
  const grant=effectiveCard(x,s).g1019LightShieldTrigger;
  if(!grant)return false;
  return grant.creatureCost===undefined?s.players[p].shields.length<=2:
   !inShields&&remaining<=2&&c.type==='creature'&&costValue(c)===grant.creatureCost;
 });
}
// Check abilities present in the shield zone, before any grants for the move to hand (113.6b/c).
function shieldHasTrigger1162(s,p,x){
 return playFaces(card(x)).some(c=>shieldFaceHasTrigger1162(s,p,x,c));
}
function shieldFaceHasTrigger1162(s,p,x,c){
 if(faceUpShieldTriggerBlocked1343(s,p,x))return false;
 return extra.shieldPhoto.fortifiedST1973(s,p,x)||originShieldTrigger1966(s,p,c)||allShieldTrigger1303(s,p)||faceUpShieldTriggers1761(s,p)||extra.six.rainbowShield2045(s,p,x)||dgGrant1366(s,p,c)||c.trigger||c.triggerPlus||c.superTrigger||x.g19ShieldST!==undefined||x.g1698ShieldST===s.turn||
  c.type==='spell'&&extra.spellShieldTrigger(s,p)||
  c.g26Viride&&s.players[1-p].battle.filter(y=>isCreature(s,y)).length>=3||
  c.graveTotalTrigger&&s.players.reduce((n,own)=>n+own.grave.length,0)>=c.graveTotalTrigger||
  c.shieldConditionalTrigger&&s.players[p].grave.filter(y=>playFaces(card(y)).some(f=>f.type==='spell')).length>=(c.g1509GraveSpellTrigger||2)||
  c.rev2Trigger&&!String(c.text||'').includes('手札に加えるこの')&&s.players[p].shields.length<=2||extra.six.shieldTrigger(s,p,x,c)||
  extra.requested393J.shieldTrigger(s,p,x,c)||lightShieldTrigger1019(s,p,c,s.players[p].shields.length,true);
}
// Count a shield once when its group leaves and at least one of its cards reaches hand.
const shieldGroupSnapshot1313=roots=>new Map(roots.map(root=>[shieldGroup(root),shieldCards(root).map(x=>x.uid)]));
function recordShieldHand1313(s,p,groups,hand){
 if(!hand.length)return;
 const moved=new Set(hand.map(x=>x.uid));
 const count=[...groups].filter(([group,uids])=>!findShield(s.players[p],group)&&uids.some(uid=>moved.has(uid))).length;
 if(!count)return;
 if(s.g1313ShieldHand?.turn!==s.turn)s.g1313ShieldHand={turn:s.turn,count:0};
 s.g1313ShieldHand.count+=count;
 if(s.g1966ShieldHand?.turn!==s.turn)s.g1966ShieldHand={turn:s.turn,counts:[0,0]};
 s.g1966ShieldHand.counts[p]+=count;
}
// Select every shield first, move all physical cards, then enqueue hand-entry effects.
function moveShields535(s,p,uids,to,options={}){
 if(s.g2422AlcPending&&!options.g2422AlcFlush)flushAlcadiaShields2422(s);
 if(attackShieldStay2338(s,p))return [];
 const {cardOnly=false,handEffects=true,replacement=false,noST=false,allowPrintedST=false,escapeSBDeclaration=false,toOwnerMana=false,toOwnerGrave=false,toOwnerDeck=false,zaha1352:planned}=options;
 if(to==='shields'&&!canAddShield(s,p))return [];
 const selected=[...new Set(uids)];
 const protector=to!=='hand'&&!replacement&&(planned?.source??shieldStaySource1352(s,p));
 if(protector){
  const own=s.players[p],cards=cardOnly?own.shields.flatMap(shieldCards).filter(x=>selected.includes(x.uid)):
   selected.flatMap(uid=>shieldCards(findShield(own,uid)));
  const choices=cards.filter(x=>shieldLeavesToGrave(s,p,x)&&!Object.hasOwn(planned?.choices||{},x.uid));
  if(choices.length&&!s.decision){
   s.decision={type:'shieldStay1352',player:p,title:'シールドの置換効果を選ぶ',source:protector,
    uid:choices[0].uid,context:{kind:'move',uids,to,options,choices:planned?.choices||{}}};
   return [];
  }
  const toGrave=cards.filter(x=>planned?.choices?.[x.uid]==='grave').map(x=>x.uid);
  if(cards.length>toGrave.length)log(s,p,'shieldStay',card(protector).name+'でシールドはとどまる',{cardId:protector});
  return moveShields535(s,p,toGrave,'grave',{cardOnly:true,replacement:true,handEffects:false,toOwnerGrave});
 }
 const groups=to==='hand'?shieldGroupSnapshot1313(s.players[p].shields):null;
 const leaving=handEffects&&to==='hand'?(cardOnly?
  s.players[p].shields.flatMap(shieldCards).filter(x=>selected.includes(x.uid)):
  selected.flatMap(uid=>shieldCards(findShield(s.players[p],uid)))):[];
 const gsCounts=new Map(leaving.map(x=>[x.uid,shieldGStrikes(s,p,x)]));
 const mutedTriggers=new Set(leaving.filter(x=>faceUpShieldTriggerBlocked1343(s,p,x)).map(x=>x.uid));
 const grantedFaces=leaving.length?Object.fromEntries(leaving.filter(x=>!mutedTriggers.has(x.uid)).flatMap(x=>{
  const faces=playFaces(card(x)).flatMap((face,i)=>(!noST||crestPermission1348(s,p,face))&&(allShieldTriggersToHand(s,p)||extra.six.rainbowShield2045(s,p,x)||extra.shieldPhoto.fortifiedST1973(s,p,x)||originShieldTrigger1966(s,p,face)||dgGrant1366(s,p,face)||allowPrintedST&&shieldFaceHasTrigger1162(s,p,x,face))&&canUseTrigger(s,p,face,null)?[i]:[]);
  return faces.length?[[x.uid,faces]]:[];
 })):{};
 const roots=selected.map(uid=>cardOnly?removeShieldCard(s,p,uid):removeShield(s,p,uid)),all=roots.flatMap(shieldCards),hand=[];
 if(to==='deck'&&options.g1659DeckOrder){const order=new Map(options.g1659DeckOrder.map((uid,i)=>[uid,i]));all.sort((a,b)=>(order.get(a.uid)??Infinity)-(order.get(b.uid)??Infinity));}
 for(const x of all){
  const owner=(to==='mana'&&toOwnerMana||to==='grave'&&toOwnerGrave||to==='deck'&&toOwnerDeck)?x.cardOwner??p:p;
  if(!cardOnly&&fortifiedCastle1968(x)){queueCastleFall1968(s,p,x);continue;}
  const staysWithShieldOwner=!replacement&&shieldLeavesToGrave(s,p,x);
  const target=staysWithShieldOwner||to==='mana'&&extra.manaRedirect(s,owner)?'grave':to;
  if(target==='grave'&&(replacement||target!==to)&&card(x.cardId)?.g1346GraveShuffle)skipGraveShuffle1346.add(x);
  if(target==='grave'&&options.g2422NoChain)skipCarolReturn.add(x);
  clearBattleState(x,target);if(target==='mana'&&options.tapped)x.tapped=true;addZone(s,staysWithShieldOwner&&!toOwnerGrave?p:owner,target,x);
  if(target==='hand')hand.push(x);
 }
 consumeNextShield1945(s,p,hand);
 if(groups)recordShieldHand1313(s,p,groups,hand);
 if(handEffects){
  const frame={move2422:true,p,hand:hand.map(x=>x.uid),grantedFaces,gsCounts:[...gsCounts],mutedTriggers:[...mutedTriggers],noST,escapeSBDeclaration};
  if(s.g2422AlcPending)s.g2422AlcPending.windows.push(frame);else finishMovedShieldWindows2422(s,frame);
 }
 return all;
}

function finishMovedShieldWindows2422(s,frame){
 const {p,grantedFaces,noST,escapeSBDeclaration}=frame,hand=frame.hand.map(uid=>s.players[p].hand.find(x=>x.uid===uid)).filter(Boolean),gsCounts=new Map(frame.gsCounts),mutedTriggers=new Set(frame.mutedTriggers);
 for(const x of hand){const faces=playFaces(card(x));if(faces.some(c=>c.triggerPlus))x.triggerPlus=p!==s.active&&(s.players[p].brokenThisTurn||0)>=2;if(faces.some(c=>c.superTrigger))x.superTrigger=s.players[p].shields.length===0;}
 const fromHand=Object.fromEntries(hand.filter(x=>grantedFaces[x.uid]).map(x=>[x.uid,grantedFaces[x.uid]])),sabaki=sabakiCandidates1348(s,p,hand),window=Object.keys(fromHand).length>0||sabaki.length>0;
 if(window){
  const gs=extra.gsAllowed(s,p)?hand.flatMap(x=>Array(gsCounts.get(x.uid)||0).fill(x.uid)):[],pending=s.g19Interrupt;
  s.g19Interrupt={breaking:false,tasks:(s.extTasks??=[]).splice(0),effects:(s.pendingEffects??=[]).splice(0),context:s.breakContext,...(pending?{parent:pending}:{})};
  shieldTriggerWindow1303(s,p,fromHand,{gs,breaking:true,sabaki});
 }
 extra.beginSB(s,p,hand,window,escapeSBDeclaration);
 for(const x of hand)extra.shieldHand(s,p,x,window,{noST:noST||mutedTriggers.has(x.uid),gsCount:gsCounts.get(x.uid)});
}
function deferShieldMove1352(s,follow){
 const d=s.decision;
 if(d?.type!=='shieldStay1352'||d.context.kind!=='move')return false;
 d.context.follow=follow;
 return true;
}
function moveShield(s,p,uid,to,options={}){return moveShields535(s,p,[uid],to,options);}
function addShieldCard(s,p,uid,x,options={}){if(manaOrigins1653(s,[x])[0]?.zone==='deck'&&deckEntryBlocked2557(s,manaOrigins1653(s,[x])[0].p)){retainDeckCards2421(s,[x]);return false;}if(!canAddShield(s,p))return false;if(!replaceShieldCards1781(s,p,[x],!!options.replacement).length)return false;if(s.g1365DeckOrigins?.[x.uid]&&deckShuffleSources1365(s).length){const owner=s.g1365DeckOrigins[x.uid].p,to=deckDestination1365(s,owner,'shields');if(to!=='shields'){commitDeckMove1365(s,owner,to,[x]);return false;}}if(!attachShield(s.players[p],uid,x,options))return false;noteZone1653(s,p,'shields',x);extra.shieldAdded(s,p,x,options);extra.six.shieldAdded918(s,p,1,[x]);for(const y of s.players[p].battle)if(effectiveCard(y,s).shieldEntryTapLock)enqueueEffect(s,p,{uid:y.uid,source:y.cardId,effect:'shieldEntryTapLock'});if(s.format===ADVANCE&&(card(x.cardId)?.psychic||card(x.cardId)?.gr))returnExtraCards(s,p,'shields');return true;}
function sendBattleCardToShield(s,p,uid,shield){if(!canAddShield(s,p))return;if((s.players[p].seals||[]).some(x=>x.uid===uid)){moveSeal(s,p,uid,'shields',shield);return;}const own=s.players[p],top=own.battle.find(x=>layers(x).some(y=>y.uid===uid));if(!top||!findShield(own,shield))return;if(top.psychicLinks?.length&&(top.uid===uid||top.psychicLinks.some(x=>x.uid===uid))){
 moveCreatures(s,[{player:p,uid:top.uid,to:'shields',destroy:false,cardOnly:true,psychicPart:uid,shieldAttach:shield}]);return;
 }if(top.godLinks?.some(x=>x.uid===uid)||top.uid===uid){moveCreatures(s,[{player:p,uid:top.uid,to:'shields',destroy:false,cardOnly:true,shieldAttach:shield,...(top.godLinks?.length?{godPart:uid}:{})}]);return;}const x=detachBattleSource(s,p,top,uid);if(!x)return;recordLastPower(s,p,top,[x]);clearBattleState(x,'shields');addShieldCard(s,p,shield,x);}

function deckRedirect(s,p=null){const canGrave=p===null||!deckGraveBlocked2421(s,p);return canGrave&&p!==null&&extra.manaRedirect(s,p)||s.players.some(own=>own.battle.some(x=>{const c=effectiveCard(x,s);return canGrave&&c.deckRedirect||c.g1365DeckShuffle;}));}
export function canAddShield(s,p){
 if(s.players.reduce((n,own)=>n+own.shields.length,0)<=6&&s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2452NoShields)))return false;
 return s.active!==p||!s.players[1-p].battle.some(x=>effectiveCard(x,s).g39Fuujin);
}
function revealBlockedShieldTop2452(s,p,source,n=1){
 const own=s.players[p],held=new Set(Object.entries(own).filter(([k,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(k)).flatMap(([,v])=>v));
 for(const x of own.deck.filter(x=>!held.has(x.uid)).slice(0,n))log(s,p,'reveal',card(source).name+'で山札の上を公開：'+card(x).name+'。シールドに置けず裏向きに戻した',{cardId:x.cardId,source});
}
// Reveal/assignment has finished before this one simultaneous shield placement (QA47917).
function stackShieldAssignments2420(s,p,source,assignments){
 if(!canAddShield(s,p))return;
 const own=s.players[p],seen=new Set(),rows=assignments.flatMap(r=>{
  const root=findShield(own,r.group),x=own.deck.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
  if(!root||root.uid===r.rootUid&&(root.zoneSerial||0)!==r.rootSerial||!x||seen.has(x.uid))return[];
  seen.add(x.uid);return[{...r,x}];
 });
 if(deckEntryBlocked2557(s,p))return;
 const cards=rows.map(r=>remove(own.deck,r.x.uid));
 if(cards.length&&deckShuffleSources1365(s).length){const to=deckDestination1365(s,p,'shields');if(to!=='shields'){commitDeckMove1365(s,p,to,cards);deckCheck(s,p);return;}}
 if(cards.length&&!deckGraveBlocked2421(s,p)&&s.players.some(q=>q.battle.some(x=>effectiveCard(x,s).deckRedirect))){
  for(const x of cards)clearBattleState(x,'grave');addZone(s,p,'grave',...cards);deckCheck(s,p);return;
 }
 for(const {x,group}of rows){clearBattleState(x,'shields');addShieldCard(s,p,group,x,{faceUp:true});}
 if(cards.length)log(s,p,'shieldPlus',source.name+'：選んだシールドに公開したカードを1枚ずつ表向きで重ねる',{cardId:source.id});
 deckCheck(s,p);
}
function shieldTop(s,p,source,exLifeSource=null,{uid=null,faceUp=false,count=1,stackNext=false,stackNextFaceUp=false,replacement=false,intoGroup=null}={}){
 if(deckEntryBlocked2557(s,p))return null;
 if(s.g2422AlcPending)flushAlcadiaShields2422(s);
 if(!canAddShield(s,p))return null;
 if(intoGroup!==null&&!findShield(s.players[p],intoGroup))return null;
 const own=s.players[p];
 const available=x=>![...(own.g39Protected||[]),...(own.g38Protected||[]),...(own.g36Protected||[]),...(own.g34Protected||[]),...(own.g33Protected||[]),...(own.g29Protected||[]),...(own.g28Protected||[]),...(own.g27Protected||[]),...(own.g13Protected||[]),...(own.g4Protected||[]),...(own.g8Protected||[]),...(own.g14Protected||[]),...(own.g25Protected||[]),...(own.g18Protected||[]),...(own.g10Protected||[]),...(own.g17Protected||[]),...(own.g3Protected||[]),...(own.g2Protected||[]),...(own.g21Protected||[]),...(own.g19Reveals||[]),...(own.g7Reveals||[]),...(own.g12Reveals||[])].includes(x.uid);
 const shields=[];
 for(let i=0;i<count;i++){
  const index=own.deck.findIndex(uid===null?available:x=>x.uid===uid);
  if(index<0)break;
  shields.push(own.deck.splice(index,1)[0]);
 }
 if(!replacement&&shields.length&&deckShuffleSources1365(s).length){const to=deckDestination1365(s,p,'shields');if(to!=='shields'){commitDeckMove1365(s,p,to,shields);deckCheck(s,p);return null;}}
 if(!replacement&&shields.length&&!deckGraveBlocked2421(s,p)&&s.players.some(q=>q.battle.some(x=>effectiveCard(x,s).deckRedirect))){
  for(const shield of shields){
   clearBattleState(shield);addZone(s,own,'grave',shield);
   log(s,p,'deckReplace','カレイコの黒像でシールドのかわりに墓地へ置く',{cardId:shield.cardId});
  }
  deckCheck(s,p);return;
 }
 for(const shield of shields){
  clearBattleState(shield,'shields');if(faceUp)shield.faceUp=true;if(replacement)committedDeckMoves1365.add(shield);
 }
 if(intoGroup!==null){
  for(const shield of shields)addShieldCard(s,p,intoGroup,shield,{faceUp});
  if(shields.length)log(s,p,'shieldAdd',source.name+'：山札の上'+shields.length+'枚を裏向きでこのシールドの下に置いた',{cardId:source.id});
  deckCheck(s,p);return findShield(own,intoGroup)??null;
 }
 // A count-based shield addition is one simultaneous placement event.
 if(shields.length)addZone(s,p,'shields',...shields);
 for(const shield of shields){
  committedDeckMoves1365.delete(shield);
  if(exLifeSource&&findShield(own,shield.uid)){
   (own.g1336ExLifeGroups??=[]).push(shieldGroup(shield));
   if(card(exLifeSource).extraExLife)(exLifeSource.exLifeShieldUids??=[]).push(shield.uid);else exLifeSource.exLifeShieldUid=shield.uid;}
 }
 for(const shield of shields){
  if(!findShield(own,shield.uid))continue;
  log(s,p,exLifeSource?'exLifeAdd':'shieldAdd',faceUp?`${source.name}で${card(shield).name}を表向きでシールド化`:`${source.name}${exLifeSource?'のEXライフ':''}で山札の上から1枚をシールド化（内容は非公開）`,{cardId:source.id});
  extra.shieldAdded(s,p,shield);
  for(const c of own.battle)if(effectiveCard(c,s).shieldEntryTapLock)enqueueEffect(s,p,{uid:c.uid,source:c.cardId,effect:'shieldEntryTapLock'});
 }
 deckCheck(s,p);
 const first=shields.find(x=>findShield(own,x.uid));
 if(stackNext&&shields[0]&&s.winner===null){
  const next=takeDeckTop(s,p);
  if(next){
   clearBattleState(next,'shields');
   if(stackNextFaceUp)next.faceUp=true;
   const placed=first?addShieldCard(s,p,first.uid,next,{faceUp:stackNextFaceUp}):(addZone(s,p,'shields',next),!!findShield(own,next.uid));
   if(placed)log(s,p,'shieldAdd',stackNextFaceUp?`${source.name}で${card(next).name}を表向きで新しいシールドに重ねる`:`${source.name}で山札の上から1枚を新しいシールドに重ねる（内容は非公開）`,{cardId:source.id});
  }
  deckCheck(s,p);
 }
 return first??null;
}
function creatureCapReached616(s,p,c,pendingEntries=0){
 const count=(s.players[p].enteredThisTurn||0)+pendingEntries;if(count<1)return false;
 if(c&&!wouldEnterCreature(s,p,c))return false;
 return s.players[1-p].battle.some(x=>{
  const source=card(x),rule=source.g616EntryLimit;
  return (count>=2&&(rule==='eachTurn'||rule==='opponentTurn'&&s.active===p)||source.g1517EnemyOwnTurnMax&&count>=source.g1517EnemyOwnTurnMax&&s.active===p)&&!x.faceDown&&!abilitiesIgnored(s,x)&&isCreature(s,x);
 });
}
function summonLocked1019(s,p){
 const opponent=s.players[1-p];
 return opponent.shields.length===0&&opponent.battle.some(x=>
  !x.sealed&&!x.faceDown&&card(x).g260Self?.grants.g1019SummonLock&&effectiveCard(x,s).g1019SummonLock);
}
function kedoActive(s,unit=null){
 if(unit&&nonleaveIgnored2456(s,unit))return false;
 return s.players.some(own=>own.battle.some(x=>card(x.cardId)?.kedoZoneLock&&!x.sealed&&!x.faceDown&&
  isCreature(s,x)&&!abilitiesIgnored(s,x)));
}
function exileLimitIgnored2486(s,p){
 const own=s.players[p];
 return own.hand.some(x=>!x.faceDown&&card(x).g2486Team&&!rawSixNamed(s,x))||own.battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g2486Team&&!abilitiesIgnored(s,x));
}
export function canEnterCreature(s,p,c=null,{origin='hand',execution=true,committed=false,ignoreMovement=false,declare=false,pendingEntries=0,auraHost=null,paidMana=false}={}){
 if(origin==='deck'&&c?.type!=='spell'&&deckEntryBlocked2557(s,p))return false;
 if(d2EntryLocked2184(s,c))return false;
 if(c?.g2513SummonOnly&&!execution)return false;
 if(c?.g1490Exile&&!exileLimitIgnored2486(s,p)&&!(origin==='hand'&&c.g2486Team&&!rawSixNamed(s,{cardId:c.id}))&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&x.uid!==c.executionUid&&card(x).g1490ExileLimit&&!abilitiesIgnored(s,x)&&String(c.name).includes(card(x).g1490ExileLimit)))return false;
 if(duplicateDuelist1367(s,p,c))return false;
 if(!declare&&(!execution||origin==='gr'||committed&&!paidMana)&&needsZoneMana1359(s,p,c))return false;
 if((origin==='mana'||origin==='shields')&&(!c||wouldEnterCreature(s,p,c))&&kedoActive(s))return false;
 if(c?.type==='aura'&&(auraHost?!auraHost1352(s,p,auraHost):!auraPlacementPossible1352(s,p)))return false;
 if(!declare&&creatureCapReached616(s,p,c,pendingEntries))return false;
 const attack=s.attackLifecycle;
 if(!declare&&attack?.player===1-p&&(!c||wouldEnterCreature(s,p,c))&&s.players[1-p].battle.some(x=>
  x.uid===attack.uid&&(x.incarnation||0)===attack.incarnation&&!x.sealed&&!x.faceDown&&
  effectiveCard(x,s).g2488AttackHandLock&&(!c||costValue(c)<=s.players[1-p].hand.length)))return false;
 if(!declare&&attack?.player===1-p&&(!c||wouldEnterCreature(s,p,c))&&s.players[1-p].battle.some(x=>
  x.uid===attack.uid&&(x.incarnation||0)===attack.incarnation&&card(x).g1261AttackEntryLock&&
  !abilitiesIgnored(s,x)))return false;
 if(execution&&c?.type==='creature'&&c.g475NoSummon)return false;
 if(execution&&!committed&&c?.type==='creature'&&extra.six.useOnce2348Blocked(s,p))return false;
 if(execution&&!committed&&c?.g755SummonHandMax!==undefined&&s.players[p].hand.length>c.g755SummonHandMax)return false;
 if(execution&&c?.type==='creature'&&c.g280NeedsSpell&&!(s.players[p].spellsThisTurn||0))return false;
 if(execution&&c?.type==='creature'&&c.g1068NeedsNoncreatureUse&&!extra.six.ownCondition(s,p,{g448NoncreatureUses:1}))return false;
 if(execution&&(!c||c.type==='creature')&&summonLocked1019(s,p))return false;
 if(execution&&(!c||c.type==='creature')&&s.active===1-p&&s.players[1-p].battle.some(x=>effectiveCard(x,s).g277OwnTurnSummonLock))return false;
 if(origin!=='hand'&&c?.type!=='spell'&&(handOnly1275(s,p)||
  s.players[1-p].battle.some(x=>!x.sealed&&effectiveCard(x,s).g607HandOnly)))return false;
 if((!c||wouldEnterCreature(s,p,c))&&s.players.some(own=>own.battle.some(x=>
  !x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&
  (origin!=='hand'&&card(x).g1833CreatureHandOnly||origin==='grave'&&card(x).g1833GraveCreatureEntryLock))))return false;
 if(!ignoreMovement&&!canMoveZone(s,p,origin)||!extra.originAllowed(s,p,origin)||!extra.viride.entryAllowed(s,p,c))return false;
 if(!extra.photo160.allowedEntry(s,p,c)||!extra.combat.allowedEntry(s,p,c,{origin,execution})||!extra.original.allowedEntry(s,p,c))return false;
 if(!extra.environment.allowedEntry(s,p,c)||!extra.recommended.allowedEntry(s,p,c,{execution}))return false;
 if(c&&wouldEnterCreature(s,p,c)&&extra.six.namedEntryLocked1643(s,p,c))return false;
 if(c&&(s.extLimits||[]).some(l=>l.kind==='jayEntry'&&l.player===p&&l.cost===costValue(c)))return false;
 if(c&&(s.extLimits||[]).some(l=>l.kind==='g1330ExactEntry'&&l.player===p&&
  (l.cost==='∞'?Infinity:l.cost)===costValue(c)&&wouldEnterCreature(s,p,c)&&
  !spellIgnored(s,{spellSource:l.spellSource,cost:l.spellCost,type:'spell'})))return false;
 if(c&&execution&&!extra.allowedCard(s,p,c))return false;
 const own=s.players[p];if(c?.g48HandEvolution&&!committed&&!extra.cyber.allowedCast(s,p,c,origin,true))return false;if((!c||c.type==='creature')&&own.entryLimitThisTurn&&(own.enteredThisTurn||0)>=1)return false;
 if(!c)return true;if(execution&&!committed&&!extra.six.allowedCast(s,p,c))return false;if(!extra.six.allowedEntry(s,p,c,{origin,execution}))return false;
 if((s.extLimits||[]).some(l=>l.player===p&&l.active!==false&&((l.kind==='entryCost'&&c.type==='creature'&&costValue(c)<=l.max)||(l.kind==='entryPower'&&c.type==='creature'&&numeric(c.power)<=l.max)||(l.kind==='summon'&&execution&&c.type==='creature'&&costValue(c)<=l.max))))return false;
 if(c.type==='creature'&&s.players[1-p].battle.some(x=>effectiveCard(x,s).handEntryOnly)&&origin!=='hand')return false;
 if(origin==='extra'&&s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2163ExtraEntryLock)))return false;
 if(c.psychic&&s.players.some(y=>y.battle.some(x=>card(x).g1095PsychicEntryLock&&effectiveCard(x,s).g1095PsychicEntryLock)))return false;
 if(c.type==='creature'&&s.players.some(y=>y.battle.some(x=>effectiveCard(x,s).smallSummonLock))&&(c.psychic||execution&&numeric(c.power)<=5000))return false;
 if(c.dream&&own.battle.some(x=>x.cardId===c.id))return false;
 if(s.players[1-p].battle.some(x=>effectiveCard(x,s).entryGate)&&(origin!=='hand'||!execution))return false;
 return true;
}
export function dddPayment(s,p,c){
 if(!c.ddd)return null;
 if(c.ddd.discardColor)return {cost:0,civilizations:[],g2060DiscardDDD:true};
 if(c.ddd.graveBottom)return s.players[p].grave.length>=c.ddd.graveBottom?{cost:0,civilizations:[],g2588GraveDDD:c.ddd.graveBottom}:null;
 if(c.ddd.attackDiscount&&s.players[1-p].battle.some(x=>effectiveCard(x,s).noCostReduction))return null;
 if(!c.ddd.attackDiscount)return {cost:c.ddd.cost,civilizations:joeOrder1363(s)===null?(c.ddd.civilizations||civilizations(c)):[]};
 const colors=new Set(s.players[p].mana.flatMap(x=>manaColors(card(x),s,p)));if(!['光','火','自然'].every(x=>colors.has(x)))return null;
 const attacker=s.players[p].battle.find(x=>x.uid===s.attack?.attacker);return {cost:Math.max(1,8-(attacker?costValue(card(attacker)):0)),civilizations:[]};
}

function limitNextTurn(s,p,source){s.players[1-p].entryLimitNextTurn=true;log(s,p,'entryLimit',`${source.name}：次の相手のターン、相手が出せるクリーチャーは1体まで`,{cardId:source.id});}
export const civilizations=c=>c.civilizations||String(c.civ).split('/');
export const manaCivilizations=c=>[...new Set(playFaces(c).flatMap(civilizations))];
const zeroManaValue=(s,p,x)=>(s.g35ZeroMana||[]).some(l=>l.p===p&&
 (!l.refs||l.refs.some(ref=>ref.uid===x.uid&&ref.serial===(x.zoneSerial||0))));
export const manaValueAt=(s,p,x)=>x.paymentBird?manaValue(card(x)):
 zeroManaValue(s,p,x)?0:extra.six.manaValue1282(s,p)?2:extra.six.multiManaOne2243(s,p,x)?1:manaValue(card(x));
export const manaValue=c=>c.manaValue??(civilizations(c).length===5?0:1);
export const isDragon=c=>c.type==='creature'&&String(c.race).includes('ドラゴン');
function heldJudgeSpells(frame){
 const held=[];
 for(let r=frame;r;r=r.previous)if(!r.virtual&&!r.shieldCast)held.push(r);
 return held;
}
export function physicalCards(s){const flatten=c=>[c,...[...(c.under||[]),...(c.shieldStack||[]),...(c.godLinks||[]),...(c.psychicLinks||[])].flatMap(flatten)];return [...s.players.flatMap(p=>['deck','hand','shields','mana','battle','grave','extra','gr','seals','abyss'].flatMap(z=>(p[z]||[]).flatMap(flatten))),...(s.aura1352?[s.aura1352.inst]:[]),...s.players.flatMap(p=>[...(p.g34Holding||[]),...(p.g31Holding||[]),...(p.g29Holding||[]),...(p.g29Reviving||[]),...(p.g24Holding||[]),...(p.g5Holding||[]),...(p.g20Holding||[]),...(p.g21Holding||[]),...(p.g21ManaPending||[]),...(p.g19Holding||[]),...(p.g7Holding||[])].flatMap(flatten)),...(s.g33Executions||[]).filter(x=>!x.options.virtualArgs).flatMap(x=>flatten(x.inst)),...(s.g22Entry?flatten(s.g22Entry.inst):[]),...(s.g22Entries||[]).flatMap(e=>flatten(e.inst)),...heldJudgeSpells(s.resolvingSpell).flatMap(r=>flatten(r.inst)),...(s.extSpells||[]).filter(f=>!f.virtual&&!f.g1647EarlyMoved).flatMap(f=>flatten(f.inst))];}
// Shared Survivor keywords remain independent of any Saver printed on the recipient.
function sharedSaverRules1664(s,row,source,c){
 const shared=(c.g406Inherited||[]).flatMap(({grants:g})=>g.g571Saver?[g.g571Saver]:[]);
 if(!row.replacement&&row.to==='grave'&&row.destroy!==false&&effectiveCard(ownCardForRow(s,row),s).g2392Maximum&&String(c.race||'').includes('ビートジョッキー'))shared.push({filter:{creature:true}});
 // Haragyati supplies the replacement itself; the sacrificed Shinobi need not have an active ability.
 if(!source.sealed&&!source.faceDown&&extra.six.matches(s,row.player,source,{race:'シノビ',faceUp:true})&&s.players[row.player].battle.some(host=>!host.sealed&&!host.faceDown&&isCreature(s,host)&&effectiveCard(host,s).g2321ShinobiDestroySaver))shared.push({filter:{creature:true},other:true});
 if(!source.sealed&&!source.faceDown&&isCreature(s,source)&&costValue(c)<=3&&s.players[row.player].battle.some(host=>!host.sealed&&!host.faceDown&&effectiveCard(host,s).g1859SaverAura))shared.push({filter:{creature:true,min:4}});
 // Test the fully decorated Blocker ability, and retain every recipient's own Saver.
 if(c.blocker&&s.players[row.player].battle.some(host=>host.uid!==source.uid&&!host.sealed&&!host.faceDown&&effectiveCard(host,s).g1664PhoenixSaverAura))shared.push({filter:{race:'フェニックス'}});
 if(!source.sealed&&!source.faceDown&&s.players[row.player].battle.some(host=>card(host).g1665SaverAura)&&!abilitiesIgnored(s,source))for(const host of s.players[row.player].battle){
  if(host.sealed||host.faceDown||!card(host).g1665SaverAura)continue;
  const rule=effectiveCard(host,s).g1665SaverAura;
  if(rule&&(!rule.condition||extra.six.ownCondition(s,row.player,rule.condition))&&(!rule.other||host.uid!==source.uid)&&extra.six.matches(s,row.player,source,rule.filter))shared.push(rule.saver);
 }
 return shared;
}
function survivorSaverRule1555(s,row,source){
 const c=effectiveCard(source,s),shared=sharedSaverRules1664(s,row,source,c);
 if(!shared.length)return null;
 return [c.g571Saver,...shared].find(rule=>rule&&saver571(s,row,source,rule))??null;
}
// A Saver belongs to its source and can protect a matching allied element, including itself.
function saver571(s,row,source,override=null){
 const sourceCard=effectiveCard(source,s);
 if(!override&&sharedSaverRules1664(s,row,source,sourceCard).length)return !!survivorSaverRule1555(s,row,source);
 const rule=override??sourceCard.g571Saver;
 if(sourceCard.type==='gear'&&!source.sealed&&!source.faceDown&&source.crossedTo?.uid===row.uid){
  const host=s.players[row.player].battle.find(x=>x.uid===row.uid&&(x.incarnation||0)===source.crossedTo.incarnation);
  if(host&&row.to==='grave'&&row.destroy!==false&&card(host).g260Self?.grants?.g729CrossSaver&&effectiveCard(host,s).g729CrossSaver)return true;
  if(host&&!row.replacement&&!row.stateBased&&row.g2320OpposingSpell&&effectiveCard(host,s).g2320CrossSpellSaver)return true;
 }
 if(!rule||source.sealed||rule.other&&row.uid===source.uid)return false;
 if(!rule.ultra&&(row.to!=='grave'||row.destroy===false&&!rule.graveMove))return false;
 const target=s.players[row.player].battle.find(x=>x.uid===row.uid);
 if(rule.to==='deck')return !!target&&extra.six.matches(s,row.player,target,rule.filter)&&
  extra.canLeave(s,row.player,source,{to:'deck',destroy:false,replacement:true});
 if(rule.to==='mana'){
  if(!target||shevaProtection(s,row.player))return false;
  if(rule.filter.evolution)return isCreature(s,target)&&isEvolution(target);
  return row.battlePower===undefined?extra.six.matches(s,row.player,target,rule.filter)
   :isCreature(s,target)&&row.battlePower>=rule.filter.minPower;
 }
 return !!target&&extra.six.matches(s,row.player,target,rule.filter)
  &&!extra.six.zeroSafe(s,source)&&!extra.six.destroySafe409(s,source)
  &&!(sourceCard.caddy&&shevaProtection(s,row.player));
}
const snowSaverRule793={filter:{race:'スノーフェアリー',faceUp:true},graveMove:true};
function snowSaver793(s,row,source,definition=effectiveCard(source,s)){
 return !!definition.g793SnowSaver&&saver571(s,row,source,snowSaverRule793);
}
// Hand-return replacements share a movement plan, with their own mandatory or optional choice.
function paneskoSacrifice785(s,p,x){
 return !x.sealed&&extra.canLeave(s,p,x,{skip577Stay:true,destroy:true})&&!extra.six.zeroSafe(s,x)&&!extra.six.destroySafe409(s,x);
}
const leaveDiscardCount=row=>row.g831Sunshine||row.g845LightDiscard||row.g846SpellDiscard||row.g897LeaveDiscard?1:2;
function leaveDiscardEligible(row,x){
 if(row.g897LeaveDiscard&&typeof row.g897LeaveDiscard==='object'){const f=row.g897LeaveDiscard;return playFaces(card(x)).some(c=>(!f.creature||c.type==='creature')&&(!f.color||civilizations(c).includes(f.color)));}
 if(row.g2174NineLightDiscard)return playFaces(card(x)).some(face=>costValue(face)===9&&civilizations(face).includes('光'));
 if(row.g994SoloCreatureDiscard)return playFaces(card(x)).some(face=>face.type==='creature');
 if(row.g845LightDiscard)return playFaces(card(x)).some(face=>(row.g845LightDiscard==='card'||face.type==='creature')&&civilizations(face).includes('光'));
 if(row.g1695DestroyDiscardRace){const raw=row.g1695DestroyDiscardRace,r=typeof raw==='string'?{race:raw}:raw;return playFaces(card(x)).some(face=>(r.anyCard||face.type==='creature')&&(!r.race||String(face.race||'').includes(r.race))&&(!r.color||civilizations(face).includes(r.color)));}
 if(row.g846SpellDiscard)return playFaces(card(x)).some(face=>face.type==='spell');
 return !row.g831Sunshine||playFaces(card(x)).every(face=>face.type!=='creature');
}
const lGateSelected955=plan=>plan.recoveries??[plan.recovery];
function reservedLeaveGraveCards(s,row){
 return s.leaving.rows.flatMap(r=>{
  if(r.player!==row.player||r===row)return [];
  if(r.plan?.kind==='lGate955')return lGateSelected955(r.plan);
  if(r.plan?.kind==='graveBottomStay1202'&&!r.plan.g1969HandShuffle&&!r.plan.g2363ManaBottom)return r.plan.cards;
  return [];
 });
}
function lGateOptions955(s,row,firstUid){
 if(!row.g955LGate||!canMoveZone(s,row.player,'grave'))return [];
 const reserved=new Set(reservedLeaveGraveCards(s,row));
 const races=[row.g955LGate].flat(),grave=s.players[row.player].grave;
 const matches=(x,race)=>extra.six.matches(s,row.player,x,{g228Face:{type:'creature',raceAll:[race]}});
 const available=x=>!x.faceDown&&!reserved.has(x.uid);
 if(firstUid===undefined)return grave.filter(x=>available(x)&&races.some(race=>matches(x,race)));
 if(races.length!==2)return [];
 const first=grave.find(x=>x.uid===firstUid&&available(x));
 if(!first)return [];
 return grave.filter(x=>x!==first&&available(x)&&
  races.some((race,i)=>matches(first,race)&&matches(x,races[1-i])));
}
function hunterSavers1138(s,row,host,sacrifices){
 const p=row.player,own=s.players[p],batch=s.leaving;
 if(row.replacement||!isCreature(s,host)||!String(effectiveCard(host,s).race).includes('ハンター'))return [];
 const payments=own.battle.filter(x=>x!==host&&!sacrifices.has(x.uid)&&isCreature(s,x)&&
  paneskoSacrifice785(s,p,x)&&!(effectiveCard(x,s).caddy&&shevaProtection(s,p)));
 if(!payments.length)return [];
 return own.battle.flatMap(source=>{
  if(source.sealed||source.faceDown||!isCreature(s,source)||!effectiveCard(source,s).g1138HunterSaver)return [];
  const key='g1138HunterSaver:'+source.uid+'@'+(source.incarnation||0);
  if(s.once?.[key]===s.turn||batch.rows.some(r=>r.plan?.key===key))return [];
  return payments.map(x=>({uid:x.uid,cardId:x.cardId,key,source:source.cardId}));
 });
}
function handSaveOptions1157(s,row,batch){
 if(!row.g1157HandSave)return [];
 const plans=batch.rows.filter(r=>r.player===row.player).map(r=>r.plan);
 const planned=plans.filter(plan=>plan?.kind==='handSave1157');
 const used=new Set(plans.flatMap(plan=>plan?.kind==='buddhi2442'?[plan.uid]:plan?.kind==='jashin'?plan.cards:
  plan?.kind==='handSave1157'?[plan.uid]:plan?.kind==='g49'&&plan.mode==='molnarlk'?[plan.target]:[]));
 return s.players[row.player].hand.filter(x=>!used.has(x.uid)&&
  playFaces(card(x)).some(c=>c.type==='creature'&&c.name===row.g1157HandSave)&&
  canEnterCreature(s,row.player,card(x),{origin:'hand',execution:false,pendingEntries:planned.length}));
}
function graveProviders2534(s,row){
 if(!s||row.replacement||row.to!=='grave'||row.destroy===false)return [];
 const victim=ownCardForRow(s,row);if(!victim||victim.sealed||victim.faceDown||!isCreature(s,victim))return [];
 return s.players[row.player].battle.flatMap(source=>{
  if(source.sealed||source.faceDown||!isCreature(s,source))return [];
  const rule=effectiveCard(source,s).g2534GraveSaver;if(!rule||rule.victim&&!extra.six.matches(s,row.player,victim,rule.victim))return [];
  const key='g2534Save:'+source.uid+':'+(source.incarnation||0);
  if(rule.once&&(s.once?.[key]===s.turn||s.leaving?.rows.some(r=>r!==row&&r.plan?.g2534Provider?.key===key)))return [];
  return [{n:rule.n,g2534Provider:{uid:source.uid,incarnation:source.incarnation||0,key,once:!!rule.once,filter:rule.filter||null,cardId:source.cardId}}];
 });
}
function validProvider2534(s,row,provider,refs=[]){return !provider||graveProviders2534(s,row).some(r=>r.g2534Provider.key===provider.key)&&refs.every(r=>s.players[row.player].grave.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial));}
function graveBottomChoices1202(row,s){return [...graveProviders2534(s,row),...(row.g2363ManaBottomStay?[{n:row.g2363ManaBottomStay,g2363ManaBottom:true}]:[]),...(row.g1202GraveBottomStay?[{n:row.g1202GraveBottomStay,...(row.g2284GraveHandStay?{g2284GraveHandStay:true}:{}),...(row.g1202GraveBottomShuffle?{g1689Shuffle:true}:{}),...(row.g2011GraveShuffle?{g2011GraveShuffle:true}:{})}]:[]),...(row.g1689JabloodStay?[{n:4,g1689Shuffle:true}]:[]),...(row.g1969DripStay?[{n:5,g1969HandShuffle:true}]:[]),...(row.g2236SkullStay?[{n:2,g2236SkullStay:true}]:[])];}
function graveBottomPayment1202(s,row,selected=[],hand=false,skull=false,mana=false,provider=null){
 const zone=mana?'mana':hand?'hand':'grave';if(!graveBottomChoices1202(row,s).length||!canMoveZone(s,row.player,zone))return [];
 const held=mana?s.leaving.rows.filter(r=>r!==row&&r.player===row.player).flatMap(r=>r.plan?.mana||r.plan?.g2363ManaBottom?r.plan.mana||r.plan.cards:[]):hand?s.leaving.rows.flatMap(r=>r===row||r.player!==row.player?[]:r.plan?.kind==='buddhi2442'?[r.plan.uid]:r.plan?.kind==='jashin'||r.plan?.kind==='graveBottomStay1202'&&r.plan.g1969HandShuffle?r.plan.cards:r.plan?.kind==='handSave1157'?[r.plan.uid]:r.plan?.kind==='g49'&&r.plan.mode==='molnarlk'?[r.plan.target]:[]):reservedLeaveGraveCards(s,row);
 const reserved=new Set([...selected,...held]);
 return s.players[row.player][zone].filter(x=>!reserved.has(x.uid)&&(!provider?.filter||extra.six.matches(s,row.player,x,provider.filter))&&(provider||!row.g2284GraveHandStay||!graveHandBlocked2088(s,row.player,x))&&(provider||mana||skull||!row.g2011GraveStayFilter||extra.six.matches(s,row.player,x,row.g2011GraveStayFilter))&&(provider||mana||skull||!row.g1745HyperdimensionalStay||playFaces(card(x)).some(c=>c.type==='spell'&&c.name.includes('超次元'))));
}
// Read only public board characteristics while offering a conditional replacement.
function raceMillChoices2102(s,row){
 if(row.replacement)return [];
 const x=ownCardForRow(s,row);if(!x||x.sealed||x.faceDown)return [];
 const c=effectiveCard(x,s),self=c.g2102MillRaceStay;
 const sources=String(c.race||'').includes('ドラゴン')?s.players[row.player].battle.filter(y=>
  !y.sealed&&!y.faceDown&&effectiveCard(y,s).g2102DragonMillStay):[];
 return [...sources.map(y=>({source:y.cardId,races:['ドラゴン','ファイアー・バード'],mandatory:true})),
  ...(self&&(deckTopIndex(s,row.player)>=0||self.mandatory)?[{source:x.cardId,races:[typeof self==='string'?self:self.race],...(typeof self==='object'?{mandatory:!!self.mandatory,defs:self.defs}:{} )}]:[])];
}
function graveMillAvailable1351(s,p){
 if(handOnly1275(s,p)||deckTopIndex(s,p)<0)return 0;
 const own=s.players[p],held=new Set(Object.entries(own).filter(([k,v])=>Array.isArray(v)&&(/Protected$|Reveals$/.test(k))).flatMap(([,v])=>v));
 return own.deck.filter(x=>!held.has(x.uid)).length;
}
function kappaMana1603(s,row){
 const host=row&&s.players[row.player].battle.find(x=>x.uid===row.uid);
 return host&&!row.replacement&&isCreature(s,host)&&effectiveCard(host,s).g1603Kappa
  ?s.players[row.player].mana.filter(x=>x.faceDown&&!s.leaving?.rows.some(r=>r!==row&&r.plan?.kind==='kappa1603'&&r.plan.cards.includes(x.uid))):[];
}
// These five creatures remain in the battle zone as a NEO creature's base.
// The destination is a card type, independent of its NEO evolution's base restrictions.
function neoDeathHosts1661(s,row,sacrifices){
 const victim=ownCardForRow(s,row);
 return s.players[row.player].battle.filter(x=>x.uid!==row.uid&&!x.sealed&&!x.faceDown&&
  !sacrifices.has(x.uid)&&isCreature(s,x)&&(
   row.g1661DestroyUnderNeo&&(row.g1661DestroyUnderNeo==='evolution'?isEvolution(x):zoneCard(s,row.player,x,'battle').neoEvolution)||
   !row.replacement&&row.to==='grave'&&row.destroy!==false&&victim&&isCreature(s,victim)&&
    effectiveCard(x,s).g1802DeathUnder&&extra.six.matches(s,row.player,victim,effectiveCard(x,s).g1802DeathUnder.filter)));
}
function jinnaiGuard1676(s,row,host){
 return !row.replacement&&isCreature(s,host)&&extra.six.matches(s,row.player,host,{race:'シノビ'})&&
  s.players[row.player].battle.some(source=>source.uid!==host.uid&&!source.sealed&&!source.faceDown&&
   card(source).g1676Jinnai&&isCreature(s,source)&&effectiveCard(source,s).g1676Jinnai);
}
// Aura abilities belong to the attachment, independently of the host's abilities.
function auraSoulSacrifices1807(s,row,host,sacrifices){
 if(row.replacement||row.to!=='grave'||row.destroy===false||host.sealed||!isCreature(s,host)||
    !attachedAuras1352(s,row.player,host).some(a=>card(a).g1807AuraSoul&&!a.sealed&&!a.faceDown&&!abilitiesIgnored(s,a)))return [];
 return s.players[row.player].battle.filter(x=>x!==host&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&
  !sacrifices.has(x.uid)&&extra.canLeave(s,row.player,x,{destroy:true,replacement:true})&&
  !extra.six.zeroSafe(s,x)&&!extra.six.destroySafe409(s,x));
}
function auraStayChoices1807(s,row){
 const host=ownCardForRow(s,row);
 if(!host||row.replacement||host.sealed||host.faceDown||!isCreature(s,host)||row.godPart||row.cardOnly&&host.under?.length)return [];
 const reserved=replacementSacrifices(s.leaving.rows.filter(r=>r!==row)),auras=attachedAuras1352(s,row.player,host).filter(a=>
  !a.faceDown&&!a.sealed&&!reserved.has(a.uid));
 const result=auras.filter(a=>card(a).g1807AuraStay&&!abilitiesIgnored(s,a)).map(a=>
  ({to:'grave',n:1,source:a.cardId,only:a.uid,ids:[a.uid]}));
 if(!abilitiesIgnored(s,host)&&effectiveCard(host,s).g1807TwoAuraStay&&auras.length>=2)
  result.push({to:'deck',n:2,source:host.cardId,ids:auras.map(a=>a.uid)});
 return result;
}
function auraPaymentRows1807(s,d){
 const row=s.leaving?.rows.find(r=>r.player===d.player&&r.uid===d.uid),host=row&&ownCardForRow(s,row);
 if(!host||(host.incarnation||0)!==d.incarnation)return [];
 const option=auraStayChoices1807(s,row).find(r=>r.to===d.to&&r.n===d.n&&r.source===d.source);
 return option?attachedAuras1352(s,d.player,host).filter(a=>option.ids.includes(a.uid)&&!d.chosen.some(r=>r.uid===a.uid)):[];
}
// QA41084/41085: only current, visible battlefield seeds can pay this replacement.
function seedStayCards2472(s,row,chosen=[]){
 const host=row&&ownCardForRow(s,row),own=row&&s.players[row.player];
 if(!host||row.replacement||host.sealed||host.faceDown||!isCreature(s,host)||
  !own.battle.some(x=>!x.sealed&&!x.faceDown&&!abilitiesIgnored(s,x)&&isCreature(s,x)&&effectiveCard(x,s).g2472SeedStay))return [];
 const reserved=replacementSacrifices(s.leaving.rows.filter(r=>r!==row));
 return own.battle.filter(x=>{
  const c=zoneCard(s,row.player,x,'battle');
  return !x.sealed&&!x.faceDown&&!reserved.has(x.uid)&&!chosen.some(r=>r.uid===x.uid)&&
   (c.type==='seed'||c.seedCreature||c.natureAce4)&&
   extra.canLeave(s,row.player,x,{to:'deck',destroy:false,replacement:true,skip577Stay:true});
 });
}
function seedStayPayment2472(s,exchangeChecked=false){
 const batch=s.leaving,row=batch?.rows.find(r=>r.plan?.kind==='seedStay2472');
 if(!row||!exchangeChecked&&batch.rows.some(r=>r.exchange))return false;
 const plan=row.plan,own=s.players[row.player];
 const cards=plan.cards.map(ref=>own.battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation));
 if(cards.some(x=>!x))throw Error('山札の下へ置くタマシードがありません');
 row.plan={kind:'stay577'};
 // Payment interrupts the original event, including a card-wide sweep (QA41083).
 // Its physical card movements cannot be replaced again (QA41082).
 const ids=new Set(cards.map(x=>x.uid));
 batch.rows=batch.rows.filter(r=>r.player!==row.player||!ids.has(r.uid));
 s.leaving=null;
 const source=plan.source2472;
 log(s,row.player,'seedStay',card(source.cardId).name+'でタマシード2枚を選んだ順で山札の下へ置き、離脱を置き換える',{cardId:source.cardId});
 withEffect(s,row.player,()=>withAbilitySource(s,source.cardId,()=>moveCreatures(s,
  cards.map(x=>({player:row.player,uid:x.uid,to:'deck',toOwnerDeck:true,destroy:false,cardOnly:true,replacement:true,controller:row.player})),
  {kind:'seedStayResume2472',batch}),row.player,row.player,source));
 return true;
}
const leaveManaCounts2066=row=>row.g2066ManaCounts||[3];
function soulMana2245(s,row,chosen=[]){
 if(!row.g2245SoulGaldas||!canMoveZone(s,row.player,'mana'))return [];
 const reserved=new Set(s.leaving.rows.filter(r=>r!==row&&r.player===row.player).flatMap(r=>r.plan?.mana||[]));
 const own=s.players[row.player],rows=own.mana.filter(x=>!x.faceDown&&!reserved.has(x.uid)&&!chosen.includes(x.uid));
 const has=(x,race)=>extra.six.matches(s,row.player,x,{g228Face:{type:'creature',raceAll:[race]}});
 const pair=(a,b)=>has(a,'ファイアー・バード')&&has(b,'アース・ドラゴン')||has(b,'ファイアー・バード')&&has(a,'アース・ドラゴン');
 if(chosen.length){const first=own.mana.find(x=>x.uid===chosen[0]);return first?rows.filter(x=>pair(first,x)):[];}
 return rows.filter(x=>rows.some(y=>y!==x&&pair(x,y)));
}

// Hand replacements reserve exact physical cards across the simultaneous departure batch.
function handStayChoices2133(s,row,used){
 const x=ownCardForRow(s,row);
 if(row.replacement||!x||x.sealed||x.faceDown||!isCreature(s,x))return [];
 const names=extra.six.battleNames1664(s,x);
 return s.players[row.player].hand.filter(y=>!used.has(y.uid)&&!rawSixNamed(s,y)).flatMap(y=>
  playFaces(card(y)).some(c=>c.g2133HandStay&&names.some(n=>n.includes(c.g2133HandStay.name))&&
   (!c.g2133HandStay.destroyOnly||(row.to||'grave')==='grave'&&row.destroy!==false))?[{uid:y.uid,cardId:y.cardId}]:[]);
}
function namedStay2133(s,p,x){
 return !x.sealed&&!x.faceDown&&isCreature(s,x)&&(s.extLimits||[]).some(l=>
  l.kind==='g2133NamedStay'&&l.player===p&&extra.six.battleNames1664(s,x).some(n=>n.includes(l.name))&&
  !spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.source}));
}
function kaiserSources2407(s,row){
 const victim=ownCardForRow(s,row);if(!victim||row.replacement||row.to!=='grave'||row.destroy===false||victim.sealed||!isCreature(s,victim))return [];
 const used=new Set(s.leaving.rows.filter(r=>r!==row&&r.plan?.source2407).flatMap(r=>r.plan.cards.map(x=>x.uid)));
 return s.players[row.player].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&card(x).g2407Kaiser&&effectiveCard(x,s).g2407Kaiser&&(x.uid===victim.uid||isDragon(effectiveCard(victim,s)))&&(x.under||[]).flatMap(layers).filter(y=>!used.has(y.uid)).length>=2);
}
function underStayCards2275(s,row,chosen=[],source2407=null){
 if(source2407){const x=kaiserSources2407(s,row).find(x=>x.uid===source2407.uid&&(x.incarnation||0)===source2407.incarnation),used=new Set(s.leaving.rows.filter(r=>r!==row&&r.plan?.source2407).flatMap(r=>r.plan.cards.map(x=>x.uid)));return x?(x.under||[]).flatMap(layers).filter(y=>!used.has(y.uid)&&!chosen.some(r=>r.uid===y.uid)):[];}

 const x=ownCardForRow(s,row),c=x&&effectiveCard(x,s);
 if(!x||row.replacement||row.to!=='grave'||row.destroy===false||x.sealed||x.faceDown||!isCreature(s,x)||!c.g2275UnderStay)return [];
 const all=(x.under||[]).flatMap(layers);
 return all.length>=c.g2275UnderStay?all.filter(y=>!chosen.some(r=>r.uid===y.uid)):[];
}
function vulpShields2279(s,row){
 const x=ownCardForRow(s,row),d=x&&zoneCard(s,row.player,x,'battle');
 if(!x||row.replacement||row.to!=='grave'||row.destroy===false||x.sealed||x.faceDown||
   !layers(x).every(y=>canAddShield(s,y.cardOwner??row.player))||!(isCreature(s,x)||d.type==='seed'||d.seedCreature||d.natureAce4))return [];
 return s.players[row.player].battle.flatMap(y=>{
  if(y.sealed||y.faceDown||!isCreature(s,y)||!effectiveCard(y,s).g2279Vulp)return [];
  const key='vulp2279:'+y.uid+'@'+(y.incarnation||0);
  return s.once?.[key]===s.turn||s.leaving.rows.some(r=>r.plan?.key===key)?[]:[{uid:y.uid,key,cardId:y.cardId}];
 });
}
// Buddhi's replacement attaches a hand creature; it is not a discard or entry.
// Reserve physical payment cards across every simultaneous departure.
function buddhiReserved2442(s,p){return new Set((s.leaving?.rows||[]).filter(r=>r.player===p&&r.plan?.kind==='buddhi2442').map(r=>r.plan.uid));}
function buddhiCards2442(s,row,used){
 const x=ownCardForRow(s,row);
 if(!x||row.replacement||row.to!=='grave'||row.destroy===false||x.sealed||x.faceDown||
   !isCreature(s,x)||!effectiveCard(x,s).g2442Buddhi||!canMoveZone(s,row.player,'hand'))return [];
 return s.players[row.player].hand.filter(y=>!used.has(y.uid)&&playFaces(card(y)).some(c=>c.type==='creature'));
}
const aterOnceKey2526=(p,x)=>'g2526Ater:'+p+':'+x.uid+':'+(x.incarnation||0);
function leaveOptions(s,row){
 const own=s.players[row.player],batch=s.leaving,usedShields=new Set(batch.rows.flatMap(r=>r.plan?.shield?[r.plan.shield]:r.plan?.kind==='ever'?r.plan.shields:[])),usedMana=new Set(batch.rows.flatMap(r=>r.plan?.mana||(r.plan?.g2363ManaBottom?r.plan.cards:[])));
 const sacrifices=replacementSacrifices(batch.rows);
 const snowSavers=own.battle.some(x=>card(x).g208Auras?.some(a=>a.grants.g793SnowSaver));
 if(row.selfDeath||sacrifices.has(row.uid))return {raceMill2102:[],fuutaMana:[],arctic:[],kappaMana:[],driverMana:[],hachi:[],lGate:[],kent:[],g393J:[],g47:[],g49:[],ever:[],jashin:[],savak:[],ura:[],ex:null,exChoices:[],gneo:false,star:false,ningyo:false,oni:[],escape:[],mana:[],ultra:[],ater:[],g33:[],muku:[],omega:false,hawk:false,yamata:false};
 const usedSavak=new Set(batch.rows.filter(r=>['savak','g33'].includes(r.plan?.kind)).map(r=>r.plan.uid)),available=x=>!neoShieldsStay2575(s,row.player)&&!usedShields.has(shieldGroup(x))&&!shieldCards(x).some(c=>usedSavak.has(c.uid)),savak=row.savak?[0,1].flatMap(owner=>s.players[owner].shields.filter(x=>!usedShields.has(shieldGroup(x))).flatMap(shieldCards).filter(x=>x.faceUp&&!usedSavak.has(x.uid)).map(x=>({owner,uid:x.uid,cardId:x.cardId}))):[];
 const usedHand=new Set(batch.rows.flatMap(r=>r.plan?.kind==='buddhi2442'?[r.plan.uid]:r.plan?.kind==='jashin'||r.plan?.kind==='graveBottomStay1202'&&r.plan.g1969HandShuffle?r.plan.cards:
  r.plan?.kind==='handSave1157'?[r.plan.uid]:r.plan?.kind==='g49'&&r.plan.mode==='molnarlk'?[r.plan.target]:[])),exChoices=exLifeShields(s,row.player,own.battle.find(x=>x.uid===row.uid)).filter(available).map(x=>x.uid);
 const host=ownCardForRow(s,row),targetRace=String(card(host).race),current=effectiveCard(host,s);
 if(row.g2134ShieldCardStay&&!neoShieldsStay2575(s,row.player))for(const [i,root]of own.shields.entries())if(!usedShields.has(shieldGroup(root)))
  for(const [j,x]of shieldCards(root).entries())if(!usedSavak.has(x.uid))savak.push({owner:row.player,uid:x.uid,cardId:x.faceUp?x.cardId:undefined,g2134:true,label:'自分のシールド'+(i+1)+'のカード'+(j+1)+'を墓地に置いて残す'});

 const jinnai=jinnaiGuard1676(s,row,host);
 const fuuta=!row.replacement&&row.to==='deck'&&isCreature(s,host)&&extra.six.matches(s,row.player,host,{race:'シノビ'})&&own.battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1677Fuuta&&isCreature(s,x)&&effectiveCard(x,s).g1677Fuuta);
 const usedTaps=new Set(batch.rows.filter(r=>r.plan?.kind==='g1677Tap').map(r=>r.plan.uid));
 const arctic=!row.replacement&&isCreature(s,host)&&extra.six.matches(s,row.player,host,{race:'グランセクト'})?own.battle.filter(x=>x.uid!==host.uid&&!x.sealed&&!x.faceDown&&!x.tapped&&!usedTaps.has(x.uid)&&card(x).g1677Arctic&&isCreature(s,x)&&effectiveCard(x,s).g1677Arctic):[];
 if(!row.replacement&&!row.godPart&&(!row.cardOnly||!host.under?.length)&&current.g1772SelfTapStay&&!host.sealed&&!host.faceDown&&!host.tapped&&!usedTaps.has(host.uid))arctic.push(host);
 const zoneLocked=kedoActive(s,host)&&isCreature(s,host);
 const selfTappedMana=!zoneLocked&&!row.replacement&&!row.godPart&&(!row.cardOnly||!host.under?.length)&&!!current.g1772SelfTappedMana;
 const ninjaToMana=!zoneLocked&&!row.replacement&&row.to!=='mana'&&isCreature(s,host)&&
  String(current.race||'').split('/').includes('シノビ')&&own.battle.some(x=>x!==host&&!x.sealed&&!x.faceDown&&
   card(x).g1158NinjaToMana&&isCreature(s,x)&&effectiveCard(x,s).g1158NinjaToMana);
 const selfShieldSources=!row.replacement&&isCreature(s,host)?[
  ...(current.g1136ShieldSaver?[host]:[]),
  ...(current.g404Inherited||[]).filter(r=>r.grants.g1136ShieldSaver)
   .map(r=>layers(host).find(x=>x.uid===r.uid))
 ]:[];
 const otherShieldSources=!row.replacement&&isCreature(s,host)?own.battle.filter(x=>
  x!==host&&!x.sealed&&!x.faceDown&&card(x).g1214OtherShieldSaver&&isCreature(s,x)&&
  effectiveCard(x,s).g1214OtherShieldSaver):[];
 const shieldSavers=[...selfShieldSources,...otherShieldSources].flatMap(source=>{
  const savesOther=source!==host&&otherShieldSources.includes(source);
  const sourceKey=source.uid+'@'+(source.incarnation||0);
  const key=savesOther?'g1214OtherShieldSaver:'+sourceKey:
   'g1136ShieldSaver:'+host.uid+'@'+(host.incarnation||0)+':'+sourceKey;
  if(s.once?.[key]===s.turn||batch.rows.some(r=>r.plan?.kind==='g1088Kent'&&r.plan.key===key))return [];
  return own.shields.filter(x=>available(x)&&!shieldCards(x).some(y=>y.g37ShieldHeld)).map(x=>({key,shield:shieldGroup(x),cardId:source.cardId,...(savesOther?{g1214OtherShieldSaver:true}:{})}));
 });
 const usedFlip=new Set(batch.rows.filter(r=>r.plan?.kind==='g33').map(r=>r.plan.uid));
 const attachShields=!zoneLocked&&row.g1299DestroyToShield?own.shields.filter(x=>available(x)&&
  !shieldCards(x).some(y=>usedFlip.has(y.uid)||y.g37ShieldHeld)):[];
 const reservedSeals=batch.rows.filter(r=>r.player===row.player&&r.plan?.kind==='dokindam1276').length;
 const dokindam=!row.replacement&&!row.cardOnly&&!row.godPart&&isCreature(s,host)&&
  own.battle.find(x=>!x.sealed&&!x.faceDown&&card(x).g1276DokindamArea&&effectiveCard(x,s).g1276DokindamArea);
 const dokindamSeal=dokindam&&!handOnly1275(s,row.player)&&deckTopIndex(s,row.player)>=0&&own.deck.length>reservedSeals?dokindam.cardId:null;
 const driverMana=!zoneLocked&&!row.replacement&&!row.godPart&&(!row.cardOnly||!host.under?.length)&&
  isCreature(s,host)?own.battle.flatMap(source=>{
   if(source.sealed||source.faceDown||!card(source).g1280LeaveToMana||!effectiveCard(source,s).g1280LeaveToMana)return [];
   const key='g1280LeaveToMana:'+source.uid+'@'+(source.incarnation||0);
   return s.once?.[key]===s.turn||batch.rows.some(r=>r.plan?.key===key)?[]:[{key,cardId:source.cardId}];
  }):[];
 const skullMoon=current.g1332SkullMoon&&row.to==='grave'&&row.destroy!==false&&!row.replacement&&!row.godPart?
  s.players[1-row.player].battle.filter(x=>!sacrifices.has(x.uid)&&isCreature(s,x)&&
   extra.targetable(s,row.player,1-row.player,x)&&extra.canLeave(s,1-row.player,x,{destroy:true,replacement:true})):[];
 const alreadyMilling=batch.rows.filter(r=>r.player===row.player&&r.plan?.kind==='millStay1351').length;
 const millStay1351=!row.replacement&&isCreature(s,host)&&current.g1351MillStay&&
  (!current.g1691DestroyMill||row.to==='grave'&&row.destroy!==false&&(row.battlePower??power(host,host.uid===s.attack?.attacker,s))>0)&&
  graveMillAvailable1351(s,row.player)>=(alreadyMilling+1)*current.g1351MillStay;
 const meteor1741=!row.replacement&&!host.sealed&&!host.faceDown&&isCreature(s,host)&&current.g1741MeteorStay?(current.g2436GodUnder?godUnder2436(host):(host.under||[]).flatMap(layers)):[];
 const glend2357=!row.replacement&&!host.sealed&&!host.faceDown&&isCreature(s,host)&&current.g2357GlendStay?
  own.battle.filter(x=>!x.sealed&&!x.faceDown&&card(x).dragheart&&!sacrifices.has(x.uid)&&extra.canLeave(s,row.player,x,{to:'extra',destroy:false,replacement:true})):[];
 const proto2365=(row.g2365OpposingEffect||row.to==='grave'&&row.destroy!==false)&&!row.replacement&&!host.sealed&&!host.faceDown&&isCreature(s,host)?own.battle.filter(x=>!x.sealed&&!x.faceDown&&card(x).type==='weapon'&&(row.g2365OpposingEffect&&effectiveCard(x,s).g2365ProtoStay||row.to==='grave'&&row.destroy!==false&&effectiveCard(x,s).g2391MigaStay&&!dragonReleaseBlocked2384(s,row.player))&&x.weaponTo?.uid===host.uid&&x.weaponTo.incarnation===(host.incarnation||0)&&!sacrifices.has(x.uid)):[];
 const uncross2555=!row.replacement&&!row.godPart&&!(row.cardOnly&&layers(host).length>1)&&isCreature(s,host)?own.battle.filter(g=>!g.faceDown&&card(g).type==='gear'&&effectiveCard(g,s).g2555Shiden&&g.crossedTo?.uid===host.uid&&g.crossedTo.incarnation===(host.incarnation||0)):[];
 const options={uncross2555,seedStay2472:seedStayCards2472(s,row).length>=2,master2455:!row.replacement&&!host.sealed&&!host.faceDown&&isCreature(s,host)&&!!current.g2455Master,buddhi2442:buddhiCards2442(s,row,usedHand),battlePairMana2432:!row.replacement&&row.g2432BattlePairMana,kaiser2407:kaiserSources2407(s,row),evasion2385:!row.replacement&&!row.godPart&&!!host.dragheartFlipped&&!!current.g2385Evasion&&(!current.g2388NoOtherEvasion||!s.players[row.player].battle.some(y=>y.uid!==host.uid&&!y.sealed&&!y.faceDown&&isCreature(s,y))),proto2365,glend2357,vulp2279:!zoneLocked?vulpShields2279(s,row):[],underStay2275:underStayCards2275(s,row),soulMana2245:soulMana2245(s,row),handStay2133:handStayChoices2133(s,row,usedHand),raceMill2102:raceMillChoices2102(s,row),desperado2028:!!row.g2028Desperado,selfTappedMana,meteor1741,auraStay1807:auraStayChoices1807(s,row),soulSacrifice:[...extra.samuraiSoulSacrifices(s,row,host,sacrifices),...auraSoulSacrifices1807(s,row,host,sacrifices)],saga:extra.samuraiSagaSources(s,row,host,sacrifices),jinnai,neoUnder:neoDeathHosts1661(s,row,sacrifices),kappaMana:kappaMana1603(s,row),millStay1351,millStayMandatory1691:!!(millStay1351&&current.g1691DestroyMill),graveBottomStay:graveBottomChoices1202(row,s).some(r=>graveBottomPayment1202(s,row,[],r.g1969HandShuffle,r.g2236SkullStay,r.g2363ManaBottom,r.g2534Provider).length>=r.n),skullMoon,battleBottomSource:row.battleBottomSource,battleTapSource1682:row.battleTapSource1682,ninjaToMana,hachi:hunterSavers1138(s,row,host,sacrifices),psychicRelease:row.psychicRelease,psychicAwaken2021:row.g2021AwakenLeave,psychicGear2546:row.g2546LeaveToGear,lGate:row.g2470GreatGate?[]:lGateOptions955(s,row),greatGate2470:!zoneLocked&&!!row.g2470GreatGate,g393J:extra.requested393J.leaveOptions(s,row,batch),g47:extra.seed.leaveOptions(s,row,batch),g49:extra.firebird.leaveOptions(s,row,batch,sacrifices).filter(r=>r.value.mode!=='molnarlk'||!buddhiReserved2442(s,row.player).has(r.value.target)),deathShield:!zoneLocked&&!!row.g842DestroyShield,deathDeck:!!row.destroyToDeck,optionalDeck1745:!!row.g1745LooksRevive,deathShuffle:!!row.g731DestroyShuffle,deathMana:!zoneLocked&&!!(row.destroyToMana||row.g575TappedMana),crystalMana:!zoneLocked&&!!row.crystalMana,tappedMana:row.g575TappedMana,yamata:!zoneLocked&&(row.yamata||row.destroyToMana||row.g575OptionalMana),omega:row.omega||row.destroyToHand,optionalHand:row.g708OptionalGraveToHand||row.g1088LeaveToHand||!row.replacement&&row.g2085BattleHand?.controller===row.player,foreignBattleHand2085:!row.replacement&&!row.g47StratoDeclined&&row.g2085BattleHand?.controller!==row.player?row.g2085BattleHand:null,allyLeaveHand:row.g1294AllyLeaveHand,
  attachShields,takonchu1274:row.takonchu1274,dokindamSeal,driverMana,returnDiscard1156:row.g1156ReturnDiscard,discardReturn2438:row.g2438DiscardReturn&&own.hand.some(x=>!buddhiReserved2442(s,row.player).has(x.uid)),handSave1157:handSaveOptions1157(s,row,batch),
  kent:[...shieldSavers,...(!row.replacement&&String(effectiveCard(host,s).race).includes('ジョーカーズ')?
   own.battle.flatMap(x=>{
    const key=x.uid+'@'+(x.incarnation||0),id='g1088Kent:'+key;
    if(!card(x).g1088Kent||!isCreature(s,x)||abilitiesIgnored(s,x)||s.once?.[id]===s.turn||
       batch.rows.some(r=>r.plan?.kind==='g1088Kent'&&r.plan.key===id))return [];
    return own.shields.filter(available).map(shield=>({key:id,shield:shieldGroup(shield),cardId:x.cardId}));
   }):[])],optionalTop:row.g846DestroyToTop===true,mandatoryTop:row.g846DestroyToTop==='mandatory',muku:(row.muku||[]).filter(x=>!batch.rows.some(r=>r.plan?.kind==='g34Stay'&&r.plan.key===x.key)),g33:row.g33?extra.shieldPhoto.up(s,row.player).filter(x=>!usedFlip.has(x.uid)&&!usedSavak.has(x.uid)&&!usedShields.has(shieldGroup(own.shields.find(r=>shieldCards(r).includes(x))))):[],hawk:row.hawk||row.destroyToDeck,ever:row.ever?own.shields.filter(x=>available(x)&&(!row.trueEscape||!shieldCards(x).some(y=>y.g37ShieldHeld))):[],jashin:row.jashin||row.g831Sunshine||row.g845LightDiscard||row.g846SpellDiscard||row.g897LeaveDiscard||row.g994SoloCreatureDiscard?own.hand.filter(x=>!usedHand.has(x.uid)&&leaveDiscardEligible(row,x)):[],savak,ura:row.ura?extra.uraBelow(own.battle.find(x=>x.uid===row.uid)):[],ningyo:row.to==='shields'&&!row.replacement&&(row.g2372ShieldRedirect||!!shieldGraveSource2372(s,row.player))||row.to==='mana'&&!row.star&&!row.gneo&&!row.ex&&extra.manaRedirect(s,row.player),oni:row.oni?extra.oniCards(s,row.player,[...sacrifices]):[],ex:exChoices[0]||null,exChoices,allUnderGrave:row.g1773AllUnderGrave,gneo:row.gneo,stay577:row.stay577,star:row.star,escape:row.escape?own.shields.filter(available):[],fuutaMana:fuuta?own.mana.filter(x=>!usedMana.has(x.uid)&&canMoveZone(s,row.player,'mana')):[],arctic,mana:row.manaGuard?own.mana.filter(x=>!usedMana.has(x.uid)&&canMoveZone(s,row.player,'mana')&&(!row.g2535ManaGuardName||!x.faceDown&&playFaces(zoneCard(s,row.player,x,'mana')).some(c=>[c.name,c.g1117NameReading,...(c.additionalNames||[])].some(n=>n?.includes(row.g2535ManaGuardName))))):[],ultra:own.battle.filter(x=>(jinnai&&isCreature(s,x)&&!x.sealed&&!x.faceDown&&!extra.six.zeroSafe(s,x)&&!extra.six.destroySafe409(s,x)||saver571(s,row,x)&&(!card(x).g571Saver?.mandatory||extra.canLeave(s,row.player,x))||snowSavers&&snowSaver793(s,row,x)||x.uid!==row.uid&&row.to==='grave'&&row.destroy!==false&&effectiveCard(x,s).g40Saver&&targetRace.includes('グランセクト')
  ||effectiveCard(x,s).ultraArmored&&targetRace.includes('アーマード')
  ||effectiveCard(x,s).ultraMecha&&targetRace.includes('メカ')
  ||effectiveCard(x,s).ultraGiant&&targetRace.includes('ジャイアント'))&&(effectiveCard(x,s).g571Saver?.to==='deck'?extra.canLeave(s,row.player,x,{to:'deck',destroy:false,replacement:true}):extra.canLeave(s,row.player,x))&&!sacrifices.has(x.uid)),ater:effectiveCard(host,s).g1367Super&&!row.replacement?own.battle.filter(x=>card(x).g1367Duelist&&card(x).name===duelistName1367(effectiveCard(host,s))&&!sacrifices.has(x.uid)&&extra.canLeave(s,row.player,x,{destroy:true,replacement:true})):row.aterGuard&&(!current.g2526OnceAter||s.once?.[aterOnceKey2526(row.player,host)]!==s.turn)?own.battle.filter(x=>x.uid!==row.uid&&!sacrifices.has(x.uid)&&(extra.canLeave(s,row.player,x,{destroy:true,replacement:true})&&!extra.six.zeroSafe(s,x)&&!extra.six.destroySafe409(s,x))&&
   (row.aterGuard==='mecha'?['creature','seed','field','gear','artifact'].includes(card(x).type)&&!x.faceDown&&
    extra.six.matches(s,row.player,x,{race:'メカ'})&&paneskoSacrifice785(s,row.player,x)&&
    !(effectiveCard(x,s).caddy&&shevaProtection(s,row.player)):
    row.aterGuard==='creatureOrSeed1199'?(isCreature(s,x)||extra.six.matches(s,row.player,x,{g295Tamaseed:true}))&&
     !x.faceDown&&paneskoSacrifice785(s,row.player,x)&&!(effectiveCard(x,s).caddy&&shevaProtection(s,row.player)):
    isCreature(s,x)&&(row.aterGuard!=='light2330'||civilizations(effectiveCard(x,s)).includes('光'))&&(row.aterGuard!=='オラクル'||extra.six.matches(s,row.player,x,{race:'オラクル'}))&&(row.aterGuard!=='panesko'||paneskoSacrifice785(s,row.player,x)))):[]};
 if(nonleaveIgnored2456(s,host)){
  // Redirections that actually remove the whole creature still work. Every
  // protection that leaves it on the battlefield is unavailable, including
  // conditional payments before a prediction (QA34212/34214/34215).
  const redirects=new Set(['battlePairMana2432','g47','deathShield','deathDeck','optionalDeck1745','deathShuffle','deathMana','crystalMana','tappedMana','yamata','omega','optionalHand','foreignBattleHand2085','allyLeaveHand','optionalTop','mandatoryTop','hawk','ningyo','selfTappedMana','battleBottomSource','returnDiscard1156','discardReturn2438','ninjaToMana','attachShields','driverMana','lGate','greatGate2470']);
  for(const key of Object.keys(options))if(!redirects.has(key))options[key]=Array.isArray(options[key])?[]:key==='ex'?null:false;
 }
 return options;
}

function shevaProtection(s,p){if(s.extLimits?.some(l=>l.kind==='g2456IgnoreNonleave'&&l.turn===s.turn&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.source})))return false;const own=s.players[p];return own.battle.some(x=>effectiveCard(x,s).sheva)&&new Set(own.battle.map(x=>costValue(card(x)))).size>=5;}
function addDepartingCards(s,row,to,cards){if(to==='shields'&&(row.replacement||row.g1781ShieldReplacement)&&!cards.every(x=>shieldReplacementCards1781.has(x)))return withShieldReplacement1781(cards,()=>addDepartingCards(s,row,to,cards));noteZone1653(s,row.player,'battle',...cards);
 const heart=s.leaving?.after;
 if(to==='deck'&&heart?.kind==='jokerHeart1355'){
  for(const x of cards)if(card(x.cardId)?.gr&&heart.uids[row.player].includes(x.uid))
   heart.grArrivals[row.player].push(x.uid);
 }
 if(to==='grave')for(const x of cards){
  if(card(x.cardId)?.carolReturns&&(row.replacement||row.g1781ShieldGraveApplied||row.carolReplacementChecked||x.uid!==row.uid))skipCarolReturn.add(x);
  if(card(x.cardId)?.g1346GraveShuffle&&(row.replacement||row.g1781ShieldGraveApplied||x.uid===row.uid||row.plan?.kind==='gneo'))skipGraveShuffle1346.add(x);
 }

 if(to==='abyss'||to==='mana'&&row.toOwnerMana||to==='hand'&&row.toOwnerHand||to==='deck'&&row.toOwnerDeck||to==='extra'&&row.toOwnerExtra||to==='grave'&&row.toOwnerGrave||to==='shields'&&row.toOwnerShields){
  // Return each physical card to its owner, including cards under an evolution.
  for(const owner of [row.player,1-row.player])
   addZone(s,owner,to,...cards.filter(x=>(x.cardOwner??row.player)===owner));
 }else addZone(s,row.player,to,...cards);
}
// A spell can be cast out of the other player's zone (QA35384).
function resolvingSpellPlayer(s){
 let source=s.g35ChoosingSource;
 const delayed=delayedSpellContexts2027.get(s);if(delayed&&delayed.source===source)return delayed.player;
 if(borrowedAttackSource1370(source)){let c=card(source);for(let i=0;c?.referenceId&&i<12;i++){source=c.referenceId;c=card(source);}}
 if(!source)return undefined;
 const judge=s.resolvingSpell;
 if(judge?.source===source)return judge.player;
 return s.extSpells?.findLast(f=>f.spell?.id===source)?.caster;
}
// QA42056 (2022): 'opponent's spell' refers to its owner. Casting triggers still use the caster.
function psychicBounceStay2378(s,p,x,m){
 if(m.replacement||m.to!=='hand'||x.sealed||x.faceDown||!isCreature(s,x)||!effectiveCard(x,s).psychic)return false;
 const source=s.g35ChoosingSource,enemy=inheritedAbilityOrigin1362(s,source)===1-p||!!choosingSpell996(s)&&opposingSpell1262(s,p);
 return enemy&&s.players[p].battle.some(y=>{if(y.sealed||y.faceDown||!isCreature(s,y))return false;const rule=effectiveCard(y,s).g2378PsychicBounceStay;return rule==='any'||rule==='opponentTurn'&&s.active!==p;});
}
function opposingSpell1262(s,p){
 let source=s.g35ChoosingSource;if(!source)return false;
 if(borrowedAttackSource1370(source)){let c=card(source);for(let i=0;c?.referenceId&&i<12;i++){source=c.referenceId;c=card(source);}}
 const judge=s.resolvingSpell;
 const frame=source&&s.extSpells?.findLast(f=>f.spell?.id===source);
 const owner=judge?.source===source?(judge.inst.cardOwner??judge.player):frame?(frame.inst.cardOwner??frame.owner??frame.caster):resolvingSpellPlayer(s);
 return owner===1-p;
}
function allDelete1347(s,p,source,choices={},world2381=null){
 for(const owner of [s.active,1-s.active]){
  const protector=!world2381&&shieldStaySource1352(s,owner);
  if(!protector)continue;
  const conflict=s.players[owner].shields.flatMap(shieldCards).find(x=>
   shieldLeavesToGrave(s,owner,x)&&!Object.hasOwn(choices,x.uid));
  if(conflict){
   s.decision={type:'shieldStay1352',player:owner,title:'シールドの置換効果を選ぶ',source:protector,
    uid:conflict.uid,context:{kind:'allDelete',caster:p,spell:source,choices}};
   return;
  }
 }
 const zones=s.players.map((own,owner)=>({
  hand:own.hand.map(x=>x.uid),
  grave:canMoveZone(s,owner,'grave')?own.grave.map(x=>x.uid):[],
  shields:world2381||attackShieldStay2338(s,owner)?[]:own.shields.map(shieldGroup),
  zaha1352:{source:shieldStaySource1352(s,owner)||false,choices},
  seals:(own.seals||[]).filter(x=>mayMoveSeal(s,owner,x,'deck')).map(x=>x.uid)
 }));
 // Plan all battlefield replacements while the other zones still contain their original cards (QA37768).
 const moves=s.players.flatMap((own,player)=>own.battle.filter(x=>!world2381||x.uid!==world2381.uid||(x.incarnation||0)!==world2381.incarnation).map(x=>({
  player,uid:x.uid,to:'deck',destroy:false,toOwnerDeck:true,controller:p,g1347MoveAll:!x.godLinks?.length
 })));
 moveCreatures(s,moves,{kind:'allDelete1347',zones,source});
}
function finishAllDelete1347(s,{zones,source}){
 for(const [p,own] of s.players.entries()){
  const {hand,grave,shields}=zones[p];
  moveShields535(s,p,shields,'deck',{toOwnerDeck:true,handEffects:false,zaha1352:zones[p].zaha1352});
  for(const [zone,uids] of [['hand',hand],['grave',grave]]){
   for(const uid of uids){
    const x=remove(own[zone],uid);
    if(!x)continue;
    clearBattleState(x,'deck');
    addZone(s,x.cardOwner??p,'deck',x);
   }
  }
 }
 for(const [p,zone] of zones.entries())for(const uid of zone.seals)moveSeal(s,p,uid,'deck');
 for(const p of [s.active,1-s.active])shuffleLibrary(s,p,[],source);
}
// Keep the physical creature that caused a destruction; a card name or controller
// cannot distinguish another copy or an ability whose source has already left.
function destructionCause2454(s,row,after){
 if(row.g2454Cause)return row.g2454Cause;
 if(row.stateBased||row.replacement||row.destroy===false||(row.to||'grave')!=='grave'||after?.kind==='battleResult')return null;
 const context=cardAbilityContexts1772.get(s);
 if(!context?.uid||context.spell||resolvingSpellPlayer(s)!==undefined)return null;
 const player=1-row.player,x=s.players[player].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&layers(x).some(y=>y.uid===context.uid&&(y.incarnation||0)===(context.incarnation||0)));
 return x&&effectiveCard(x,s).g2454DestroyedBy?{player,uid:x.uid,incarnation:x.incarnation||0}:null;
}
function moveCreatures(s,moves,after=null){
 if(after?.kind==='jail2594')after.g2594ShieldGrave=[0,1].map(p=>shieldGraveSource2372(s,p)?.cardId||false);
 for(const m of moves)if((s.players[m.player].seals||[]).some(x=>x.uid===m.uid))moveSeal(s,m.player,m.uid,m.to||'grave',m.shieldAttach);
 const rows=moves.flatMap(m=>{const top=s.players[m.player].battle.find(x=>x.uid===m.uid);
 // An already selected creature moves with all its physical cards, including linked Gods (QA 47943).
 if(m.to==='abyss')return top?[{...m,abyssSend:true,destroy:false,leaveKaku:!!effectiveCard(top,s).kakuLeave,plan:{kind:'leave'}}]:[];
 if(!top||top.sealed||(m.to==='mana'||m.to==='shields')&&kedoActive(s,top)&&isCreature(s,top)||!extra.canLeave(s,m.player,top,{battleLoss:after?.kind==='battleResult',battlePower:m.battlePower,skip577Stay:true,replacement:m.replacement,to:m.to||'grave',destroy:(m.to||'grave')==='grave'&&m.destroy!==false})||m.to==='shields'&&!(m.toOwnerShields?
  layers(top).every(x=>canAddShield(s,x.cardOwner??m.player)):canAddShield(s,m.player)))return [];const by=m.controller??m.by??effectActor(s);if(!m.stateBased&&after?.kind!=='battleResult'&&by===1-m.player&&isCreature(s,top)&&s.g26Extreme?.[m.player])return [];const c=effectiveCard(top,s);if(!m.psychicPart&&(extra.six.zeroSafe(s,top)||extra.six.destroySafe409(s,top))&&(m.to||'grave')==='grave'&&m.destroy!==false)return [];if(c.caddy&&(m.to||'grave')==='grave'&&shevaProtection(s,m.player))return [];if(c.type==='creature'&&((m.to||'grave')!=='grave'||m.destroy===false)&&shevaProtection(s,m.player))return [];const isDestruction=(m.to||'grave')==='grave'&&m.destroy!==false;
 const libraStay1641=!m.replacement&&!m.stateBased&&after?.kind!=='battleResult'&&isCreature(s,top)&&opposingSpell1262(s,m.player)&&s.players[m.player].battle.some(y=>!y.sealed&&!y.faceDown&&(y.uid!==top.uid&&effectiveCard(y,s).g1641OtherSpellStay&&(!effectiveCard(y,s).g2184DarkSpellStay||civilizations(c).includes('闇'))||card(y).g1825SpellNameStay&&!abilitiesIgnored(s,y)&&extra.six.battleNames1664(s,top).some(name=>name.includes(card(y).g1825SpellNameStay))));
 const g1358RigelDestroy=isDestruction&&!m.stateBased&&!m.replacement&&!m.godPart&&
  !(m.cardOnly&&layers(top).length>1)&&by===1-m.player&&c.race?.split('/').includes('エイリアン')&&
  opposingSpell1262(s,m.player);
 const shuffleGrave1346=(m.to||'grave')==='grave'&&!m.replacement&&c.g1346GraveShuffle&&
  (top.cardOwner??m.player)===m.player&&isCreature(s,top);
 const carolChecked=!!card(top.cardId)?.carolReturns;
 const carolReplacement=carolChecked&&!m.replacement&&(m.to||'grave')==='grave'&&
  (top.cardOwner??m.player)===m.player&&!abilitiesIgnored(s,top)&&carolReturns(s,m.player,top);
 const battleBottomSource=m.battleBottomSource&&!shevaProtection(s,m.player)?m.battleBottomSource:undefined;
 const stay1954=!m.replacement&&isCreature(s,top)&&((isDestruction&&c.g1954DestroyStay&&(!m.stateBased||power(top,false,s)>0))||((m.to||'grave')!=='grave'&&c.g1954NonGraveStay));
 const armorStay=stay1954||isDestruction&&!m.replacement&&isCreature(s,top)&&(extra.six.destroyStay1193(s,m.player)||extra.samuraiCrossDestroyStay(s,m.player,top)||s.players.some(own=>own.battle.some(y=>y.uid!==top.uid&&card(y).g1879OtherDestroyStay&&!abilitiesIgnored(s,y)&&isCreature(s,y)))||c.g1873RainbowDestroyStay&&s.players[m.player].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&civilizations(effectiveCard(y,s)).length>1));
 const kamikazeStay=isDestruction&&!m.replacement&&m.g1312Bushido&&extra.bushidoDestroyStay(s,m.player,top);
 // Decide against the board before any member of this movement batch leaves (QA35145).
 const handRule=isDestruction&&!m.replacement&&(extra.samuraiCrossDestroyToHand(s,m.player,top)?true:extra.six.destroyToHand390(s,m.player,top));
 const returnToOwner=handRule==='owner'&&!shevaProtection(s,m.player);
 const handReturn=handRule==='owner'?returnToOwner:handRule;
 // Use the normal replacement choice when Caddy has competing destinations.
 const caddyManaReplacement=!!(c.caddy&&isDestruction&&(battleBottomSource||m.battleTapSource1682||armorStay||handReturn));
 const returnDiscard=!m.replacement&&(isDestruction&&c.g1156ReturnDiscard||(m.to||'grave')==='grave'&&(!m.toOwnerGrave||(top.cardOwner??m.player)===m.player)&&c.g1608GraveReturnDiscard);
 const handSave=isDestruction&&!m.replacement&&c.g1157HandSave;
 const manaMoves=isDestruction&&!m.replacement?extra.six.deathMana575(s,m.player,top):null;
 const schwarzGuard2280=isDestruction&&!m.replacement&&isCreature(s,top)&&isEvolution(top)&&s.players[m.player].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2280Schwarz);
 const dragonTotem2059=!m.replacement&&(m.to||'grave')==='grave'&&(!m.toOwnerGrave||(top.cardOwner??m.player)===m.player)&&c.g2059DragonTotem&&s.players[m.player].mana.some(x=>!x.faceDown&&playFaces(card(x)).some(f=>isDragon(f)));
 const ogaMana2067=!m.replacement&&isCreature(s,top)&&s.players[m.player].battle.some(source=>
  !source.sealed&&!source.faceDown&&isCreature(s,source)&&effectiveCard(source,s).g2067OgaMana&&
  (source.uid===top.uid||['K','W'].some(soul=>extra.six.hasSoul(card(top),soul))));
 const selfMana=(isDestruction&&!m.replacement&&c.g1242SelfMana||dragonTotem2059||ogaMana2067)&&!shevaProtection(s,m.player);
 const crystalMana=isDestruction&&!m.replacement&&c.g908DestroyToCrystal;
 const lGate=isDestruction&&!m.replacement&&c.g955LGate&&isCreature(s,top)&&!shevaProtection(s,m.player);
 const graveShield916=c.g916GraveShield&&!m.replacement&&(m.to||'grave')==='grave';
 const soloDiscard=c.g994SoloCreatureDiscard&&extra.six.ownCondition(s,m.player,{g479OnlyCreature:true},top.uid,top.incarnation||0);
 const crossedShield=isDestruction&&!m.replacement&&isCreature(s,top)&&extra.samuraiCrossDestroyShield(s,m.player,top);
 const taiyoShield2039=isDestruction&&!m.replacement&&extra.six.taiyoShield2039(s,m.player,top);
 const destroyShield=isDestruction&&(c.g842DestroyShield||crossedShield||taiyoShield2039||!m.replacement&&
  (c.g1069DestroyShieldStack||extra.six.destroyToShield877(s,m.player,top)));
 const attachShield=isDestruction&&!m.replacement&&c.g1299DestroyToShield&&canAddShield(s,m.player);
 const mandatoryShield=graveShield916||destroyShield;
 const optionalShield=isDestruction&&!m.replacement&&!mandatoryShield&&c.g842OptionalDestroyShield&&
  extra.six.ownCondition(s,m.player,c.g842OptionalDestroyShield);
 const shieldReplacement={
  ...(attachShield?{g1299DestroyToShield:true}:{}),
  ...((mandatoryShield||optionalShield)&&canAddShield(s,m.player)?
   {g842DestroyShield:true,...(c.g1911FaceUpDestroyShield||taiyoShield2039?{g1911FaceUpDestroyShield:true}:{}),...(crossedShield?{g1231CrossShield:true}:{}),...(c.g1069DestroyShieldStack?{g1069DestroyShieldStack:true}:{}),...(c.g2407Balfort?{g2407Balfort:true}:{}),...(optionalShield?{g842ShieldOptional:true,...(c.g2333ShieldOrder?{g2333ShieldOrder:true}:{})}:{})}:{})
 };
 const takonchu1274=c.g1274Takonchu&&isDestruction&&!m.replacement&&s.active!==m.player&&isCreature(s,top);
 const allyLeaveHand=!m.replacement&&m.to!=='hand'&&!m.godPart&&(!m.cardOnly||!top.under?.length)&&
  isCreature(s,top)&&s.players[m.player].battle.some(source=>
   !source.faceDown&&card(source).g1294AllyLeaveHand&&isCreature(s,source)&&!abilitiesIgnored(s,source));
 const dragonBirdShuffle1614=isDestruction&&!m.replacement&&isCreature(s,top)&&
  String(c.race).split('/').some(r=>r.includes('ドラゴン')||r==='ファイアー・バード')&&
  s.players[m.player].battle.some(x=>!x.sealed&&isCreature(s,x)&&effectiveCard(x,s).g1614DragonBirdShuffle);
 const shidenShuffle1662=isDestruction&&!m.replacement&&isCreature(s,top)&&
  String(c.name).includes('紫電・ドラゴン')&&s.players[m.player].battle.some(x=>
   !x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1662ShidenShuffle);
 const skullStay2236=isDestruction&&!m.replacement&&isCreature(s,top)&&extra.six.battleNames1664(s,top).some(name=>name.includes('Z'))&&s.players[m.player].battle.some(source=>!source.sealed&&!source.faceDown&&isCreature(s,source)&&effectiveCard(source,s).g2236SkullStay);
 const jabloodStay1689=!m.replacement&&String(c.race||'').includes('アビス')&&s.players[m.player].battle.some(y=>!y.sealed&&!y.faceDown&&!abilitiesIgnored(s,y)&&effectiveCard(y,s).g1689JabloodStay);
 const sameName=c.g738GraveToHandWithName;
 const sameNameReturn=(m.to||'grave')==='grave'&&sameName&&s.players.some(p=>p.battle.some(y=>
  y.uid!==top.uid&&!y.sealed&&isCreature(s,y)&&effectiveCard(y,s).name===sameName));
 const shieldSave2391=!m.replacement&&isCreature(s,top)&&!top.sealed&&!top.faceDown&&s.players[m.player].battle.some(w=>!w.sealed&&!w.faceDown&&(effectiveCard(w,s).g2391LeoStay&&civilizations(c).includes('光')||isDestruction&&effectiveCard(w,s).g2391JaveStay&&w.weaponTo?.uid===top.uid&&w.weaponTo.incarnation===(top.incarnation||0)));
 const fruitMana1694=!m.replacement&&isDestruction&&(!m.toOwnerGrave||(top.cardOwner??m.player)===m.player)&&(s.extLimits||[]).some(l=>l.kind==='g1694Fruit'&&l.player===m.player&&l.turn===s.turn&&layers(top).some(y=>y.uid===l.ref.uid&&(y.incarnation||0)===l.ref.incarnation)&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.source}));
 return [{...m,...(m.to==='shields'&&!m.replacement&&shieldGraveSource2372(s,m.player)?{g2372ShieldRedirect:true}:{}),...(c.g2320CrossSpellSaver&&!m.replacement&&!m.stateBased&&after?.kind!=='battleResult'&&opposingSpell1262(s,m.player)?{g2320OpposingSpell:true}:{}),...(isDestruction&&!m.replacement&&c.g2245SoulGaldas?{g2245SoulGaldas:true}:{}),...(skullStay2236?{g2236SkullStay:true}:{}),...(!m.replacement&&c.g2363ManaBottomStay?{g2363ManaBottomStay:c.g2363ManaBottomStay}:{}),...(isDestruction&&!m.replacement&&c.g2028Desperado&&!(m.cardOnly&&layers(top).length>1)?{g2028Desperado:true}:{}),...(!m.replacement&&!top.sealed&&!top.faceDown&&c.g2021AwakenLeave&&card(top.cardId).psychic&&card(top.cardId).g1085Back&&!top.g1085Awakened?{g2021AwakenLeave:true}:{}),...(!m.replacement&&!top.sealed&&!top.faceDown&&c.g2546LeaveToGear&&(c.g2546LeaveToGear!=='destroyCross'||isDestruction)&&card(top.cardId).psychic&&card(top.cardId).g1085Back?.type==='gear'&&!top.g1085Awakened?{g2546LeaveToGear:true,...(c.g2546LeaveToGear==='destroyCross'?{g2554CrossAfterFlip:true}:{})}:{}),...(isDestruction&&!m.replacement&&c.g1745LooksRevive?{g1745LooksRevive:true}:{}),...(jabloodStay1689?{g1689JabloodStay:true}:{}),...(!m.replacement&&isCreature(s,top)&&c.g1969DripStay?{g1969DripStay:true}:{}),...(isDestruction&&!m.replacement&&c.g1663RapiaRecover?{g1663RapiaRecover:true}:{}),...(dragonTotem2059?{g1663RapiaRecover:true,g2059DragonTotem:true}:{}),...(isDestruction&&!m.replacement&&isCreature(s,top)&&c.g1661DestroyUnderNeo?{g1661DestroyUnderNeo:c.g1661DestroyUnderNeo}:{}),...(g1358RigelDestroy?{g1358RigelDestroy:true}:{}),...(carolChecked?{carolReplacementChecked:true}:{}),...(allyLeaveHand?{g1294AllyLeaveHand:true}:{}),...(takonchu1274?{takonchu1274}:{}),...(!m.replacement&&c.g1202GraveBottomStay&&(!c.g1223DestroyOnlyStay||isDestruction)?{g1202GraveBottomStay:c.g1202GraveBottomStay,...(c.g2284GraveHandStay?{g2284GraveHandStay:true}:{}),...(c.g1202GraveBottomShuffle?{g1202GraveBottomShuffle:true}:{}),...(c.g2011GraveStayFilter?{g2011GraveStayFilter:c.g2011GraveStayFilter}:{}),...(c.g2011GraveShuffle?{g2011GraveShuffle:true}:{}),...(c.g1745HyperdimensionalStay?{g1745HyperdimensionalStay:true}:{})}:{}),...(m.battleBottomSource?{battleBottomSource}:{}),...(returnToOwner?{jagglaReturn1190:true}:{}),...(handSave?{g1157HandSave:handSave}:{}),...(returnDiscard?{g1156ReturnDiscard:true}:{}),...(isDestruction&&!m.replacement&&c.g2438DiscardReturn?{g2438DiscardReturn:true}:{}),...(lGate?{g955LGate:c.g955LGate,...(c.g2470GreatGate?{g2470GreatGate:true}:{})}:{}),...(crystalMana?{crystalMana:true}:{}),yamata:isCreature(s,top)&&s.players[m.player].battle.some(x=>effectiveCard(x,s).g40Yamata),to:m.to||'grave',ex:exLifeShields(s,m.player,top)[0]?.uid||null,gneo:!!(c.gNeo&&top.under?.length),...(c.g2554UnderToGear?{g2554UnderToGear:true}:{}),g1773AllUnderGrave:!m.replacement&&!!c.g1773AllUnderGrave&&isCreature(s,top)&&!m.godPart&&!m.cardOnly&&!!top.under?.length,g1088LeaveToHand:!m.replacement&&m.to!=='hand'&&!!c.g1088LeaveToHand,psychicRelease:!m.replacement&&!!c.g1085Release,stay577:!!(psychicBounceStay2378(s,m.player,top,m)||!m.replacement&&namedStay2133(s,m.player,top)||isDestruction&&!m.replacement&&after?.kind==='battleResult'&&c.g2052BattleStay||isDestruction&&!m.replacement&&after?.kind==='battleResult'&&String(c.race).includes('ハンター')&&s.players[m.player].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&card(y).g2028Mother&&!abilitiesIgnored(s,y))||libraStay1641||!m.replacement&&c.g1304ShieldForceActive||!m.replacement&&!m.stateBased&&after?.kind!=='battleResult'&&c.g1262OpponentSpellStay&&opposingSpell1262(s,m.player)||armorStay||kamikazeStay||c.g577Stay&&extra.six.stay577(s,m.player,top,m.battlePower)||!m.replacement&&extra.six.allyStay1246(s,m.player,top,m.battlePower)),star:!!card(top).starEvolution,escape:!!(shieldSave2391||(c.escape||c.g112ShieldGrave)&&m.destroy!==false&&(m.to||'grave')==='grave'),escapeTo:shieldSave2391?'hand':c.g112ShieldGrave?'grave':'hand',...(isDestruction&&!m.replacement&&c.g2535ManaGuardName?{g2535ManaGuardName:c.g2535ManaGuardName}:{}),manaGuard:!!((isDestruction&&!m.replacement&&c.g1662DestroyManaGuard||c.type==='creature'&&s.players[m.player].battle.some(x=>effectiveCard(x,s).manaGuard))||!m.replacement&&c.g2066ManaGuard&&isCreature(s,top)),...(!m.replacement&&c.g2066ManaGuard&&isCreature(s,top)?{g2066ManaCounts:[...((isDestruction&&!m.replacement&&c.g1662DestroyManaGuard||c.type==='creature'&&s.players[m.player].battle.some(x=>effectiveCard(x,s).manaGuard))?[3]:[]),c.g2066ManaGuard]}:{}),ura:!!c.uraGuard,oni:!!c.oniMax,leaveKaku:!!c.kakuLeave,savak:isCreature(s,top)&&s.players[m.player].battle.some(x=>effectiveCard(x,s).savakGuard),death:m.replacement?null:c.caddy?(!armorStay&&(m.to||'grave')==='grave'&&!kedoActive(s,top)?'mana':null):c.death||null,selfDeath:!!m.replacement||!!(c.caddy&&!caddyManaReplacement&&(m.to||'grave')==='grave'&&!kedoActive(s,top)),aterGuard:schwarzGuard2280?true:c.g1645DestroyGuard?isDestruction&&c.g1645DestroyGuard:c.aterGuard==='creatureOrSeed1199'?isDestruction&&(!m.cardOnly||!top.under?.length)&&c.aterGuard:c.aterGuard==='panesko'||c.aterGuard==='mecha'||c.aterGuard==='light2330'?(!m.cardOnly||!top.under?.length)&&c.aterGuard:!!c.aterGuard,jashin:!!c.abyssGuard,...(c.g831Sunshine?{g831Sunshine:true}:{}),...(!m.replacement&&isCreature(s,top)&&c.g2134ShieldCardStay?{g2134ShieldCardStay:true}:{}),...(c.g897LeaveDiscard?{g897LeaveDiscard:c.g897LeaveDiscard}:{}),...(!m.replacement&&!m.cardOnly&&extra.six.nineLightStay2174(s,m.player,top)?{g897LeaveDiscard:true,g2174NineLightDiscard:true}:{}),...(soloDiscard?{g994SoloCreatureDiscard:true}:{}),...(isDestruction&&!m.replacement&&c.g845LightDiscard?{g845LightDiscard:c.g845LightDiscard}:{}),...(isDestruction&&!m.replacement&&(c.g846SpellDiscard||c.g1695DestroyDiscardRace)?{g846SpellDiscard:true,...(c.g1695DestroyDiscardRace?{g1695DestroyDiscardRace:c.g1695DestroyDiscardRace}:{})}:{}),...(isDestruction&&!m.replacement&&c.g846DestroyToTop&&!shevaProtection(s,m.player)?{g846DestroyToTop:c.g846DestroyToTop}:{}),trueEscape:!m.replacement&&!!c.trueEscape,ever:isCreature(s,top)&&(!m.replacement&&c.trueEscape||extra.everSaver(s,m.player,top)),g33:isCreature(s,top)&&extra.shieldPhoto.guard(s,m.player,top),hawk:isCreature(s,top)&&s.players[m.player].battle.some(x=>effectiveCard(x,s).g32Hawk),omega:!!c.g34Omega,...(isDestruction&&(c.g708OptionalGraveToHand||!m.replacement&&extra.six.optionalDestroyToHand720(s,m.player,top))?{g708OptionalGraveToHand:true}:{}),...shieldReplacement,...(isDestruction&&c.g731DestroyShuffle||dragonBirdShuffle1614||shidenShuffle1662||shuffleGrave1346?{g731DestroyShuffle:true,...((dragonBirdShuffle1614||shidenShuffle1662)&&!c.g731DestroyShuffle&&!shuffleGrave1346?{g1614OptionalShuffle:true}:{})}:{}),...(shuffleGrave1346?{g1346GraveShuffle:c.g1346GraveShuffle}:{}),destroyToDeck:!!((c.destroyToDeck||!m.replacement&&c.g1745LooksRevive)&&(m.to||'grave')==='grave'&&m.destroy!==false),destroyToMana:!!((fruitMana1694||c.graveToMana||c.destroyToMana&&m.destroy!==false)&&(m.to||'grave')==='grave'||selfMana||manaMoves?.untapped||caddyManaReplacement),...(manaMoves?.tapped?{g575TappedMana:true}:{}),...(isDestruction&&(c.g575OptionalMana||manaMoves?.optional)?{g575OptionalMana:true}:{}),destroyToHand:!!(fruitMana1694&&c.death==='hand'||carolReplacement||sameNameReturn||!m.replacement&&(m.to||'grave')==='grave'&&(!m.toOwnerGrave||(top.cardOwner??m.player)===m.player)&&extra.six.graveToHand1657(s,m.player,top)||(c.graveToHand||(c.destroyToHand||handReturn)&&m.destroy!==false)&&(m.to||'grave')==='grave'),muku:extra.six.muku(s,m.player,top),plan:null}];});
 const sourcePlayer=resolvingSpellPlayer(s)??inheritedAbilityOrigin1362(s,s.g35ChoosingSource);
 for(const row of rows){
  const cause2454=destructionCause2454(s,row,after);if(cause2454)row.g2454Cause=cause2454;
  const from=row.creatureOrigin??sourcePlayer;
  if(!row.stateBased&&!row.replacement&&after?.kind!=='battleResult'&&from===1-row.player&&
     effectiveCard(ownCardForRow(s,row),s).g1362DepartureWin)row.g1362DepartureWin=true;
  if(!row.stateBased&&!row.replacement&&after?.kind!=='battleResult'&&(opposingSpell1262(s,row.player)||row.creatureOrigin===1-row.player||inheritedAbilityOrigin1362(s,s.g35ChoosingSource)===1-row.player))row.g2365OpposingEffect=true;
 }
 if(s.leaving)throw Error('未完了の移動があります');const batch={rows,after};s.leaving=batch;advanceLeaving(s);return batch;
}
function batchRows(s,p){return s.leaving.rows.filter(r=>r.player===p&&r.to==='deckFourth').flatMap(r=>{const x=s.players[p].battle.find(x=>x.uid===r.uid);return x?layers(x).map(y=>y.uid):[];});}
function ownCardForRow(s,row){return s.players[row.player].battle.find(x=>x.uid===row.uid);}
// QA35021: an earlier simultaneous replacement may provide the hand card for
// Gigastand. Choose the order, commit the replacement and its payment, then
// resume the other pending departures with their original last-known board.
function handReturnOrder2438(s){
 const batch=s.leaving;if(!batch||batch.g2438Mini||!batch.rows.some(r=>r.g2438DiscardReturn))return false;
 const current=batch.rows.find(r=>r.uid===batch.g2438Current?.uid&&r.player===batch.g2438Current.player);
 if(current){
  if(!current.plan)return false;
  delete batch.g2438Current;
  if(current.plan.kind==='discardReturn2438'){
   const top=ownCardForRow(s,current),cost=s.players[current.player].hand.find(x=>x.uid===current.plan.handUid);
   if(!top||!cost)current.plan={kind:'leave'};
   else{
    batch.after={...batch.after,snapshot401:batch.after?.snapshot401??extra.leaveSnapshot(s,batch.rows)};
    // The discard is inside this replacement, so Carol, mana redirection and
    // Forever Princess cannot replace it. Native discard watchers still run.
    skipCarolReturn.add(cost);skipGraveShuffle1346.add(cost);
    extra.forcedDiscard(s,current.player,[cost.uid],top.cardId);
    current.toOwnerHand=true;current.plan={kind:'omega'};
   }
  }
  if(current.plan.kind==='omega'||current.plan.kind==='leave'&&current.death==='hand'){
   const snapshot=batch.after?.snapshot401??extra.leaveSnapshot(s,batch.rows);
   batch.after={...batch.after,snapshot401:snapshot};
   batch.rows=batch.rows.filter(r=>r!==current);
   s.leaving={rows:[{...current,replacement:true}],g2438Mini:true,after:{kind:'g2438Resume',batch,snapshot401:snapshot}};
   advanceLeaving(s);return true;
  }
 }
 const p=[s.active,1-s.active].find(p=>batch.rows.some(r=>r.player===p&&!r.plan));if(p===undefined)return false;
 const rows=batch.rows.filter(r=>r.player===p&&!r.plan).filter(r=>{
  if(r.g2438DiscardReturn)return true;
  const opts=leaveOptions(s,r);return r.death==='hand'||opts.omega||opts.optionalHand||opts.allyLeaveHand;
 });
 if(!rows.length)return false;
 if(rows.length>1){s.decision={type:'handReturnOrder2438',player:p,uids:rows.map(r=>r.uid),title:'先に適用する手札への置換を選ぶ'};return true;}
 batch.g2438Current={player:p,uid:rows[0].uid};
 batch.rows=[rows[0],...batch.rows.filter(r=>r!==rows[0])];
 return false;
}
function reconstructSources(s,p,top){while(top.under?.length){const first=top.under[0];if(!first.faceDown&&['creature','seed','field','gear','artifact'].includes(card(first).type))break;rememberEvolutionGraveSources(s,p,top,[first],s.leaving);underCardsLeft(s,p,top,1);top.under.shift();top.under.unshift(...(first.under||[]));clearBattleState(first,'grave');addZone(s,s.players[p],'grave',first);}return top.under||[];}
// Gashigashi replaces its own battle-loss destruction with one compound move.
// Previously selected APNAP replacements resolve first; they cannot be cancelled
// merely because the other combatant subsequently replaces its destruction.
function battlePairMana2432(s){
 const batch=s.leaving,row=batch?.rows.find(r=>r.plan?.kind==='battlePairMana2432');
 if(!row)return false;
 const host=ownCardForRow(s,row),ref=row.g2432BattlePairMana;
 if(!host||!ref){row.plan={kind:'leave'};return false;}
 const peer=batch.rows.find(r=>r.player===ref.player&&r.uid===ref.uid);
 if(peer?.plan&&peer.plan.kind!=='leave'&&!peer.g2432PriorResolved){
  peer.g2432PriorResolved=true;
  const snapshot=batch.after?.snapshot401??extra.leaveSnapshot(s,batch.rows);
  batch.after={...batch.after,snapshot401:snapshot};
  s.leaving={rows:[peer],after:{kind:'g2432Resume',batch,snapshot401:snapshot}};
  advanceLeaving(s);return true;
 }
 const opponent=s.players[ref.player].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);
 const source=host.cardId,controller=row.player;
 const pair=[{player:row.player,uid:host.uid},...(opponent?[{player:ref.player,uid:opponent.uid}]:[])];
 const rest=batch.rows.filter(r=>!pair.some(v=>r.player===v.player&&r.uid===v.uid)&&r!==peer);
 const moves=[...pair.map(r=>({...r,to:'mana',toOwnerMana:true,destroy:false,replacement:true,controller,creatureOrigin:controller})),...rest];
 s.leaving=null;
 log(s,controller,'battleLossReplace',card(host).name+'でバトルの破壊を置換し、バトルしたクリーチャーを持ち主のマナへ置く',{cardId:source});
 withEffect(s,controller,()=>withAbilitySource(s,source,()=>moveCreatures(s,moves,batch.after),controller,controller,{uid:host.uid,incarnation:host.incarnation||0}));
 return true;
}
// The declaration precedes the public reveal. Each physical departure has one
// replacement, even if the prediction fails; another replacement cannot chain.
function masterDeck2455(s,p){return JSON.stringify(s.players[1-p].deck.map(x=>[x.uid,x.cardId,playFaces(zoneCard(s,1-p,x,'deck')).map(costValue)]).sort((a,b)=>a[0].localeCompare(b[0])));}
function masterZero2455(s,p,x,c,currentPower){
 const memo=x.g2455ZeroLoop;
 if(!memo&&!x.g2455Cycle)return false;
 if(!c.g2455Master||x.sealed||x.faceDown||currentPower>0||nonleaveIgnored2456(s,x)){delete x.g2455ZeroLoop;delete x.g2455Cycle;return false;}
 if(!memo)return false;
 if(memo.incarnation!==(x.incarnation||0)||memo.deck!==masterDeck2455(s,p)){delete x.g2455ZeroLoop;return false;}
 return true;
}
function finishMaster2455(s,row,cost){
 const plan=row.plan,host=ownCardForRow(s,row),enemy=1-row.player;
 const x=s.players[enemy].deck.find(x=>x.uid===plan.revealed);
 if(x){remove(s.players[enemy].deck,x.uid);s.players[enemy].deck.push(x);delete x.faceUp;delete x.g2428FaceUpTurn;}
 const stays=!!x&&Number.isFinite(cost)&&Math.abs(cost%2)===plan.parity;
 row.plan={kind:stays?'stay577':'leave'};
 log(s,row.player,'masterPrediction',card(host).name+'：'+(plan.parity?'奇数':'偶数')+'を宣言し、'+(x?card(x).name+'（コスト'+cost+'）を山札の下へ':'公開するカードなし')+'。'+(stays?'バトルゾーンにとどまる':'元の移動を行う'),{cardId:host.cardId,...(x?{revealedCardId:x.cardId}:{})});
 if(!host)return;
 if(!stays||!row.stateBased||power(host,false,s)>0){delete host.g2455Cycle;return;}
 const deck=masterDeck2455(s,row.player),prior=host.g2455Cycle;
 const cycle=prior&&prior.deck===deck&&prior.parity===plan.parity&&prior.incarnation===(host.incarnation||0)?prior:{deck,parity:plan.parity,seen:[],incarnation:host.incarnation||0};
 if(!cycle.seen.includes(x.uid))cycle.seen.push(x.uid);
 host.g2455Cycle=cycle;
 if(cycle.seen.length===s.players[enemy].deck.length&&cycle.seen.every(uid=>s.players[enemy].deck.some(y=>y.uid===uid))){
  // QA37268: after a complete successful circuit, cut once and continue.
  const own=s.players[enemy],n=own.deck.length,k=n>1?1+Math.floor(random(s)*(n-1)):0;
  if(k)own.deck=[...own.deck.slice(k),...own.deck.slice(0,k)];
  host.g2455ZeroLoop={deck,incarnation:host.incarnation||0};delete host.g2455Cycle;
  log(s,row.player,'masterLoop','相手の山札を一周して離れないことを確認。山札をカットしてゲームを続行する',{cardId:host.cardId});
 }
}
function resolveMaster2455(s){
 for(const p of[s.active,1-s.active]){
  const rows=s.leaving.rows.filter(r=>r.player===p&&r.plan.kind==='master2455');
  if(rows.length>1){s.decision={type:'masterOrder2455',player:p,uids:rows.map(r=>r.uid),title:'先に相手の山札を公開するクリーチャーを選ぶ'};return true;}
  if(rows.length){beginMaster2455(s,rows[0]);return !!s.decision;}
 }
 return false;
}
function beginMaster2455(s,row){
 const p=row.player,plan=row.plan,enemy=1-p;
 if(plan.parity===undefined){s.decision={type:'masterParity2455',player:p,uid:row.uid,title:'相手の山札を公開する前に偶数か奇数を宣言する'};return;}
 const index=deckTopIndex(s,enemy),x=s.players[enemy].deck[index];
 if(!x){finishMaster2455(s,row,NaN);return;}
 plan.revealed=x.uid;
 log(s,enemy,'reveal',card(ownCardForRow(s,row)).name+'で山札の一番上を公開：'+card(x).name,{cardId:x.cardId});
 const costs=[...new Set(playFaces(zoneCard(s,enemy,x,'deck')).map(costValue))];
 if(costs.length>1){s.decision={type:'masterCost2455',player:ownCardForRow(s,row).cardOwner??p,owner:p,uid:row.uid,costs:costs.map(n=>Number.isFinite(n)?n:'∞'),title:'公開したツインパクトで参照するコストを選ぶ',task:{g585Peek:[{id:x.cardId,label:'公開した山札の一番上'}]}};return;}
 finishMaster2455(s,row,costs[0]);
}
function advanceLeaving(s){if(s.lossEvent)return;
 if(!s.leaving||s.decision||s.winner!==null)return;
 if(seedStayPayment2472(s))return;
 if(battlePairMana2432(s))return;
 if(handReturnOrder2438(s))return;
 for(const who of [s.active,1-s.active])for(const row of s.leaving.rows.filter(x=>x.player===who&&!x.plan)){
  if(battlePairMana2432(s))return;
  if(!s.leaving.g2438Current&&handReturnOrder2438(s))return;
  const opts=leaveOptions(s,row),foreign=[...opts.g47.filter(x=>x.controller!==who),...(opts.foreignBattleHand2085?[opts.foreignBattleHand2085]:[])],ownSeed=opts.g47.filter(x=>x.controller===who);
  const godHost1923=ownCardForRow(s,row);
  // QA35573 selects the departing God card before choosing Prodigy's hand replacement.
  if(opts.optionalHand&&godHost1923?.godLinks?.length&&!row.godPart&&!row.g1347MoveAll&&
     extra.six.optionalDestroyToHand720(s,who,godHost1923,true)){
   s.decision={type:'godLeave',player:who,uid:row.uid,title:'離れるゴッドを1枚選ぶ'};return;
  }
  if(s.active!==who){
   if((opts.battleBottomSource||opts.battleTapSource1682)&&!foreign.length){row.plan={kind:opts.battleTapSource1682?'battleTap1682':'battleBottom1190'};continue;}
   if(foreign.length){s.decision={type:'leaveReplace',player:s.active,owner:who,uid:row.uid,foreignOnly:true};return;}
  }
  // Keep both choices when a replacement specifies tapped mana and another does not.
  const optionalManaChoice=opts.selfTappedMana||opts.neoUnder?.length||opts.driverMana.length||opts.ninjaToMana||opts.yamata&&(!opts.deathMana||opts.tappedMana);
  const optionalShield=opts.deathShield&&row.g842ShieldOptional;
  const coreChoices=finalForbiddenCoreChoices(s,who,ownCardForRow(s,row),row);
  // A mandatory replacement with a choice of shield groups uses the same prompt as competing replacements.
  if(opts.attachShields?.length){s.decision={type:'leaveReplace',player:who,uid:row.uid,mandatory:true};return;}
  const mandatory=!!(opts.master2455||opts.battlePairMana2432||opts.evasion2385||opts.proto2365?.length||opts.raceMill2102.some(x=>x.mandatory)||opts.saga?.length||opts.millStayMandatory1691||opts.ater.length&&effectiveCard(ownCardForRow(s,row),s).g1367Super||opts.dokindamSeal||opts.takonchu1274||opts.ultra.some(x=>card(x).g571Saver?.mandatory)||opts.deathShield&&!optionalShield||opts.deathMana||opts.crystalMana||opts.omega||opts.ex||opts.psychicRelease||opts.psychicAwaken2021||opts.psychicGear2546||opts.stay577||opts.desperado2028||opts.allUnderGrave||opts.gneo||opts.star||opts.ningyo||opts.hawk&&!opts.optionalDeck1745||opts.deathShuffle&&!row.g1614OptionalShuffle||opts.mandatoryTop||ownSeed.some(x=>x.mandatory)),optional=opts.uncross2555?.length||opts.seedStay2472||opts.master2455||opts.buddhi2442?.length||opts.kaiser2407?.length||opts.proto2365?.length||opts.glend2357?.length||opts.vulp2279?.length||opts.underStay2275?.length||opts.soulMana2245?.length||opts.handStay2133?.length||opts.raceMill2102.length||opts.auraStay1807?.length||opts.optionalDeck1745||opts.meteor1741?.length||opts.saga?.length||opts.soulSacrifice?.length||opts.deathShuffle&&row.g1614OptionalShuffle||opts.kappaMana.length>=3||opts.millStay1351||coreChoices.length||opts.skullMoon?.length||opts.graveBottomStay||optionalShield||ownSeed.length||opts.lGate.length||opts.greatGate2470||opts.g393J.length||opts.g49.length||opts.kent.length||opts.hachi.length||optionalManaChoice||opts.optionalHand||opts.allyLeaveHand||opts.returnDiscard1156||opts.discardReturn2438||opts.handSave1157?.length||opts.optionalTop||opts.muku.length||opts.g33.length||(opts.hawk&&!opts.deathDeck)||opts.exChoices.length>1||opts.ever.length>=2||opts.jashin.length>=leaveDiscardCount(row)||opts.savak.length||opts.ura.length>=5||opts.oni.length>=3||opts.escape.length||opts.mana.length>=Math.min(...leaveManaCounts2066(row))||opts.fuutaMana.length||opts.arctic.length||opts.ater.length||opts.ultra.length;
  if(!optional&&Number(!!opts.battlePairMana2432)+Number(!!opts.evasion2385)+Number(!!opts.desperado2028)+Number(!!opts.dokindamSeal)+Number(!!opts.takonchu1274)+Number(!!opts.ex)+Number(!!opts.allUnderGrave)+Number(!!opts.gneo)+Number(!!opts.psychicRelease)+Number(!!opts.psychicAwaken2021)+Number(!!opts.psychicGear2546)+Number(!!opts.stay577)+Number(!!opts.star)+Number(!!opts.ningyo)+Number(!!opts.omega)+Number(!!opts.deathMana)+Number(!!opts.deathDeck)+Number(!!opts.deathShuffle)+Number(!!opts.deathShield)+Number(!!opts.crystalMana)+Number(!!opts.mandatoryTop)<=1)row.plan=opts.battlePairMana2432?{kind:'battlePairMana2432'}:opts.evasion2385?{kind:'evasion2385'}:opts.desperado2028?{kind:'desperado2028'}:opts.dokindamSeal?{kind:'dokindam1276'}:opts.takonchu1274?{kind:'takonchu1274'}:opts.mandatoryTop?{kind:'deckTop846'}:opts.deathShield?{kind:'shield842'}:opts.crystalMana?{kind:'yamata',faceDown:true}:opts.deathMana?{kind:'yamata',...(opts.tappedMana?{tapped:true}:{})}:opts.deathDeck?{kind:'hawk'}:opts.deathShuffle?{kind:'shuffle731'}:opts.omega?{kind:'omega'}:opts.ningyo?{kind:'ningyo'}:opts.ex?{kind:'ex',shield:opts.ex}:opts.stay577?{kind:'stay577'}:opts.psychicRelease?{kind:'psychicRelease'}:opts.psychicAwaken2021?{kind:'psychicAwaken2021'}:opts.psychicGear2546?{kind:'psychicGear2546'}:opts.allUnderGrave?{kind:'gneo',toGrave:true}:opts.gneo?{kind:'gneo'}:opts.star?{kind:'star'}:{kind:'leave'};
  else{s.decision={type:'leaveReplace',player:who,uid:row.uid,mandatory};return;}
  if(row.plan?.kind==='leave'&&foreign.length&&!row.g47StratoDeclined){delete row.plan;s.decision={type:'leaveReplace',player:1-who,owner:who,uid:row.uid,foreignOnly:true,ownerPassed:true};return;}
  if(s.leaving.g2438Current?.uid===row.uid){advanceLeaving(s);return;}
 }
 if(battlePairMana2432(s))return;
 for(const row of s.leaving.rows){
  if(!row.abyssSend&&row.plan?.kind==='leave'){
   const opts=leaveOptions(s,row),foreign=[...opts.g47.filter(x=>x.controller!==row.player),...(opts.foreignBattleHand2085?[opts.foreignBattleHand2085]:[])];
   if(foreign.length){delete row.plan;s.decision={type:'leaveReplace',player:1-row.player,owner:row.player,uid:row.uid,foreignOnly:true,ownerPassed:true};return;}
   if(opts.battleTapSource1682)row.plan={kind:'battleTap1682'};
   else if(opts.battleBottomSource)row.plan={kind:'battleBottom1190'};
  }
  const top=ownCardForRow(s,row);
  if(row.plan.kind==='shield842'&&row.g2333ShieldOrder&&top){
   const group=[...layers(top),...attachedAuras1352(s,row.player,top)];
   if((row.plan.order1802?.length||0)<group.length-1){
    s.decision={type:'leaveReplace',player:top.cardOwner??row.player,owner:row.player,uid:row.uid,underOrder1802:true,shieldOrder2333:true,title:'別々にシールド化するカードの順番を選ぶ'};return;
   }
  }
  if(row.plan.kind==='underNeo1661'&&top){
   const group=[top,...attachedAuras1352(s,row.player,top)];
   if((row.plan.order1802?.length||0)<group.length-1){
    s.decision={type:'leaveReplace',player:top.cardOwner??row.player,owner:row.player,uid:row.uid,underOrder1802:true,title:'下に置く順番を選ぶ（上から）'};return;
   }
  }
  const mustUnlink=['leave','battleBottom1190'].includes(row.plan.kind)||row.plan.kind==='omega'&&(row.jagglaReturn1190||row.plan.allyLeaveHand)||
   row.plan.kind==='yamata'&&!!row.plan.key;
  if(top?.psychicLinks?.length&&!row.psychicUnlink&&!row.g1805WholePsychic&&effectiveCard(top,s).g1355Unlink&&
   (mustUnlink||['hawk','shield842','shieldAttach1299','lGate955','deckTop846','shuffle731','ningyo'].includes(row.plan.kind))){
   s.decision={type:'psychicUnlink',player:top.cardOwner??row.player,owner:row.player,uid:row.uid,title:'超次元ゾーンに戻すサイキック・セルを選ぶ'};return;
  }
  if(row.psychicUnlink&&top.psychicLinks?.length>1){
   if(s.attack?.attacker===top.uid&&!row.psychicContinue){
    s.decision={type:'psychicUnlink',stage:'continue',player:s.active,owner:row.player,uid:row.uid,
     title:'攻撃を続けるクリーチャーを選ぶ'};return;
   }
   const attachment=psychicAttachments1356(s,row.player,top).find(x=>!row.psychicAttachments?.[x.uid]);
   if(attachment){
    s.decision={type:'psychicUnlink',stage:'attachment',player:attachment.cardOwner??row.player,owner:row.player,
     uid:row.uid,attachment:attachment.uid,source:attachment.cardId,title:card(attachment).name+'を引き継ぐクリーチャーを選ぶ'};return;
   }
  }
  if(row.abyssSend)continue;
  if(mustUnlink&&top?.godLinks?.length&&!row.godPart&&!row.g1347MoveAll){
   s.decision={type:'godLeave',player:row.player,uid:row.uid,title:'離れるゴッドを1枚選ぶ'};return;
  }
 }
 for(const row of s.leaving.rows)if(row.psychicUnlink)row.plan={kind:'psychicUnlink'};
 // An exchange requires the complete creature to reach the intended zone.
 // Star evolution with no cards underneath still moves the whole creature (QA41430).
 // Other replacements, including Kappa, fail before any replacement costs occur.
 if(s.leaving.rows.some(row=>row.exchange&&row.plan.kind!=='leave'&&
  !(row.plan.kind==='star'&&layers(ownCardForRow(s,row)).length===1))){s.leaving=null;return;}
 if(seedStayPayment2472(s,true))return;
 if(resolveMaster2455(s))return;
 // Order distinct complete payments before any card moves or subsequent shuffle.
 for(const player of[s.active,1-s.active]){
  const groups=s.leaving.rows.filter(r=>r.player===player&&r.plan.kind==='auraStay1807'&&r.plan.to==='deck').map(r=>r.uid);
  if(groups.length>1&&!s.leaving.auraOrder1807?.[player]){s.decision={type:'auraGroups1807',player,groups,chosen:[]};return;}
 }
 // Resolve conditional mills only after the native exchange-failure check.
 // For simultaneous departures, the owner chooses which mill applies first.
 for(const player of[s.active,1-s.active]){
  const rows=s.leaving.rows.filter(r=>r.player===player&&r.plan.kind==='raceMill2102');
  if(rows.length>1&&!s.leaving.raceMillOrder2102?.[player]){
   s.decision={type:'raceMillOrder2102',player,uids:rows.map(r=>r.uid),chosen:[],title:'先に山札の上のカードを使うクリーチャーを選ぶ'};return;
  }
 }
 const raceMillBatch2102=s.leaving;
 for(const player of[s.active,1-s.active]){
  const rows=raceMillBatch2102.rows.filter(r=>r.player===player&&r.plan.kind==='raceMill2102');
  for(const uid of raceMillBatch2102.raceMillOrder2102?.[player]||rows.map(r=>r.uid)){
   const row=rows.find(r=>r.uid===uid),rule=row.plan;
   const moved=mill(s,player,1,{together:true,replacement:true});
   const stays=moved.some(x=>playFaces(zoneCard(s,player,x,'grave')).some(c=>rule.races.some(r=>String(c.race||'').includes(r))));
   row.plan={kind:stays?'stay577':'leave'};
   if(stays&&rule.defs?.length)extra.put(s,extra.task('g34_Sequence',player,rule.source,{uid:row.uid,incarnation:ownCardForRow(s,row)?.incarnation||0,defs:rule.defs}));
   log(s,player,'raceMillStay',card(rule.source).name+'で山札の上の1枚を墓地へ置き、'+(stays?'バトルゾーンに残る':'元の移動を行う'),{cardId:rule.source});
   if(s.winner!==null||s.lossEvent)return;
  }
 }
 if(s.leaving.after?.kind==='jail2594'&&!s.leaving.g2594Order){
  const batch=s.leaving,refs=[];
  for(const row of batch.rows){
   const top=ownCardForRow(s,row);if(!top||!['leave','star','gneo'].includes(row.plan.kind))continue;
   const chosen=row.plan.kind==='star'?[top]:row.plan.kind==='gneo'?(top.under||[]).flatMap(layers):row.godPart?[top,...(top.godLinks||[])].filter(x=>row.godParts1805?row.godParts1805.includes(x.uid):x.uid===row.godPart).flatMap(layers):[...layers(top),...attachedAuras1352(s,row.player,top)];
   for(const x of chosen)if(!refs.some(r=>r.uid===x.uid)&&!batch.after.g2594ShieldGrave[x.cardOwner??row.player])refs.push({uid:x.uid,cardId:x.cardId,owner:x.cardOwner??row.player});
  }
  if(refs.length>1){s.decision={type:'shieldOrder2594',player:batch.after.player,refs,chosen:[],title:'新しいシールドを上から並べる'};return;}
  batch.g2594Order=refs.map(x=>x.uid);
 }
 const batch=s.leaving,fourth=[0,1].map(p=>({p,uids:batchRows(s,p)}));
 // Exchange failure is checked before any Kappa payment (QA45513, 701.26b).
 for(const row of batch.rows)if(row.plan.kind==='kappa1603'){
  for(const uid of row.plan.cards)s.players[row.player].mana.find(x=>x.uid===uid).faceDown=false;
  row.plan={kind:'stay577'};
  log(s,row.player,'eternalKappa','エターナル・Κでマナ3枚を表向きにしてバトルゾーンに残す',{cardId:ownCardForRow(s,row).cardId});
 }
 // Check the impending departure after replacements and before moving any card.
 for(const player of [s.active,1-s.active])for(const row of batch.rows){
  if(row.player!==player||!row.g1362DepartureWin||row.plan.kind!=='leave'||row.death)continue;
  delete row.g1362DepartureWin;
  const top=ownCardForRow(s,row);
  if(!top)continue;
  finish(s,player,effectiveCard(top,s).name+'の離脱時の能力で勝利');
  if(s.winner!==null){s.leaving=null;return;}
  if(s.lossEvent)return;
 }
 const rapiaReturns1663=[];
 for(const row of batch.rows)if(row.plan.kind==='yamata'){
  // The return belongs to Rapia's own replacement, not Driver or a crystal/tapped alternative.
  if(row.g1663RapiaRecover&&!row.plan.key&&!row.plan.faceDown&&!row.plan.tapped){const top=ownCardForRow(s,row);rapiaReturns1663.push({p:row.player,uid:row.uid,source:top.cardId,...(row.g2059DragonTotem?{g2059DragonTotem:true}:{})});}
  if(row.plan.key){
   (s.once??={})[row.plan.key]=s.turn;
   row.toOwnerMana=true;
  }
  row.to='mana';row.destroy=false;row.death=null;
  if(row.plan.faceDown)row.faceDown=true;else if(row.plan.tapped)row.tapped=true;
  row.plan={kind:'leave'};
 }
 for(const row of batch.rows)if(row.plan.kind==='shield842'){
  if(row.g2407Balfort){const top=ownCardForRow(s,row),below=(top?.under||[]).flatMap(layers);if(top&&below.length){underCardsLeft(s,row.player,top,below.length);delete top.under;for(const x of below){extra.combat.layerLeaving(s,row.player,top,x);clearBattleState(x,'mana');}addZone(s,row.player,'mana',...below);}}
  if(row.g2333ShieldOrder)row.g2333ShieldOrdered=row.plan.order1802||[];
  if(row.plan.key){(s.once??={})[row.plan.key]=s.turn;row.toOwnerShields=true;}
  row.g1781ShieldReplacement=true;
  if(row.g1911FaceUpDestroyShield)row.faceUp=true;
  row.to='shields';row.destroy=false;row.death=null;row.plan={kind:'leave'};
  if(row.g1069DestroyShieldStack)row.cardOnly=false;
  if(row.g1231CrossShield){row.faceUp=false;row.faceDown=true;}
 }
 for(const row of batch.rows)if(row.plan.kind==='shieldAttach1299'){
  row.g1781ShieldReplacement=true;
  row.to='shields';row.destroy=false;row.death=null;
  row.shieldAttach=row.plan.shield;row.plan={kind:'leave'};
 }
 for(const row of batch.rows)if(row.plan.kind==='omega'){
  if(row.jagglaReturn1190||row.plan.allyLeaveHand)row.toOwnerHand=true;
  if(row.plan.allyLeaveHand)delete row.shieldAttach;
  row.to='hand';row.destroy=false;row.death=null;row.plan={kind:'leave'};
 }
 const returnDiscards=[];
 for(const row of batch.rows)if(row.plan.kind==='returnDiscard1156'){
  const top=ownCardForRow(s,row);
  returnDiscards.push({p:row.player,uid:row.uid,source:top.cardId,owner:top.cardOwner??row.player});
  row.to='hand';row.toOwnerHand=true;row.destroy=false;row.death=null;row.plan={kind:'leave'};
 }
 const looksReturns1745=[];
 const lGateRows=batch.rows.filter(row=>row.plan.kind==='lGate955');
 const lGateBottom=[[],[]];
 const bottomCards=(row,top)=>layers(top).slice(0,row.cardOnly?1:undefined).map((x,i)=>({
  uid:x.uid,label:x.faceDown?'裏向きのカード '+(i+1):card(x).name,cardId:x.faceDown?null:x.cardId
 }));
 const moveToBottom=row=>{row.to='deck';row.destroy=false;row.death=null;row.plan={kind:'leave'};};
 const lGateRecoveries=lGateRows.map(row=>{
  const recoveries=lGateSelected955(row.plan),top=ownCardForRow(s,row),great=!!row.plan.g2470GreatGate;
  const cards=bottomCards(row,top);
  if(great){
   const physical=layers(top);
   for(const item of cards)lGateBottom[physical.find(x=>x.uid===item.uid).cardOwner??row.player].push(item);
   row.toOwnerDeck=true;
  }else lGateBottom[row.player].push(...cards);
  moveToBottom(row);
  return {player:row.player,recoveries,source:top.cardId,great};
 });
 for(const row of batch.rows)if(row.plan.kind==='battleBottom1190'){
  moveToBottom(row);
  if(row.g2224BattleMana){row.to='mana';row.toOwnerMana=true;}
  else{row.toOwnerDeck=true;row.g1089OrderDeck=true;}
 }
 for(const row of batch.rows)if(row.plan.kind==='hawk'){
  const top=ownCardForRow(s,row);
  if(row.destroyToDeck&&effectiveCard(top,s).g1745LooksRevive)looksReturns1745.push({p:row.player,uid:top.uid,source:top.cardId});
  if(lGateBottom[row.player].length)lGateBottom[row.player].push(...bottomCards(row,top));
  else if(row.destroyToDeck){
   const rows=bottomCards({...row,cardOnly:false},top);
   if(rows.length>1)(batch.bottomOrders??=[]).push(extra.task('g78_BottomOrder',row.player,top.cardId,{rows,ordered:[],newCards:true}));
  }
  moveToBottom(row);
 }
 const topOrders=[[],[]],shufflesAfterMoves=[[],[]];
 // In a mixed replacement batch, cards enter the deck together before the shuffle.
 const returnAndShuffle=(row,cards,source)=>{
  if(row.toOwnerDeck&&cards.some(x=>(x.cardOwner??row.player)!==row.player)){
   for(const owner of [row.player,1-row.player]){
    const group=cards.filter(x=>(x.cardOwner??row.player)===owner);
    if(group.length)returnAndShuffle({...row,player:owner,toOwnerDeck:false},group,source);
   }
   return;
  }
  const p=row.player;
  if(batch.after?.kind==='g1900Aegis')(batch.g1900AegisShuffles??=[false,false])[p]=true;
  if(row.g1346GraveShuffle){shuffleGraveEntries1346(s,p,cards,row.g1346GraveShuffle);return;}
  const gr=cards.filter(x=>card(x.cardId)?.gr);
  if(gr.length)addZone(s,p,'deck',...gr);
  cards=cards.filter(x=>!card(x.cardId)?.gr);
  // Pacific merges the hand and grave before its one final shuffle. A shuffle
  // lock still needs the existing insertion choices for the departing source.
  if(row.g1614DeferShuffle&&!deckLocked(s,p)){s.players[p].deck.push(...cards);return;}
  if(batch.after?.kind==='g1900Aegis'||topOrders[p].length||lGateBottom[p].length)shufflesAfterMoves[p].push(...cards);
  else shuffleLibrary(s,p,cards,source);
 };
 const orderTop=(p,cards,row)=>topOrders[p].push(...cards.map((x,i)=>({
  ...(row?.g1803GroupedTop?{group1803:row.uid}:{}),uid:x.uid,label:x.faceDown?'裏向きのカード '+(i+1):card(x).name,cardId:x.faceDown?null:x.cardId
 })));
 const placeOnTop=(row,cards)=>{
  if(row.g2369FaceUpDeck)for(const x of cards)if(x.uid===row.uid)x.faceUp=true;
  for(const owner of row.toOwnerDeck?[row.player,1-row.player]:[row.player]){
   const moved=row.toOwnerDeck?cards.filter(x=>(x.cardOwner??row.player)===owner):cards;
   if((row.orderDeckTop||row.g1803GroupedTop)&&!row.cardOnly)orderTop(owner,moved.filter(x=>!card(x.cardId)?.gr),row);
   s.players[owner].deck.unshift(...moved);
   if(moved.some(x=>card(x.cardId)?.gr))returnExtraCards(s,owner,'deck');
  }
 };
 for(const row of batch.rows)if(row.plan.kind==='deckTop846'){
  const top=ownCardForRow(s,row);
  orderTop(row.player,row.cardOnly?[top]:layers(top));
  row.to='deckTop';row.destroy=false;row.death=null;row.plan={kind:'leave'};
 }
 if(batch.rows.some(row=>{const top=ownCardForRow(s,row);return top&&layers(top).some(x=>card(x.cardId)?.g1346GraveShuffle);}))
  previousGraves1346.set(batch,s.players.map(own=>new Set(own.grave.map(x=>x.uid))));
 for(const row of batch.rows)if(row.plan.kind==='shuffle731'){
  row.to='deck';row.destroy=false;row.death=null;row.g731Shuffling=true;row.plan={kind:'leave'};
 }
 for(const row of batch.rows)if(row.plan.kind==='desperado2028'){row.g2028SplitApplied=true;row.destroy=false;row.plan={kind:'leave'};}
 for(const row of batch.rows)if(row.plan.kind==='ningyo'){if(row.to==='shields')row.g1781ShieldGraveApplied=true;row.to='grave';row.destroy=false;row.death=null;row.plan={kind:'leave'};}
 for(const row of batch.rows)if(row.plan.kind==='g1677Tap'){const source=s.players[row.player].battle.find(x=>x.uid===row.plan.uid&&(x.incarnation||0)===row.plan.incarnation);if(!source||source.tapped||source.sealed)row.plan={kind:'leave'};else tapCard(s,row.player,source,row.player);}
 // An attachment paid for a replacement cannot also make its original simultaneous move.
 const auraCosts1807=[s.active,1-s.active].flatMap(p=>{
  const rows=batch.rows.filter(r=>r.player===p&&r.plan.kind==='auraStay1807'),order=batch.auraOrder1807?.[p]||[];
  return [...order.map(uid=>rows.find(r=>r.uid===uid)),...rows.filter(r=>!order.includes(r.uid))]
   .flatMap(r=>r.plan.cards.map(ref=>({player:r.player,...ref,to:r.plan.to})));
 });
 for(const cost of auraCosts1807){const paid=batch.rows.find(r=>r.player===cost.player&&r.uid===cost.uid);if(paid)paid.plan={kind:'auraCost1807'};}
 const savers=[...new Set(batch.rows.filter(r=>r.plan.kind==='ultra'&&!r.plan.g2365Flip).map(r=>r.plan.uid))];
 if(batch.after?.kind==='physicalCardSweep')for(const row of batch.rows){
  // A creature's replacement moves its stack as a creature; Star evolution only moves its top.
  if(row.plan.kind!=='star'&&(row.plan.kind!=='leave'||row.to!==(batch.after.g2033To||'grave')||row.death||row.destroy===false&&!batch.after.g1805NotDestroyed))row.cardOnly=false;
 }
 batch.snapshot=batch.after?.snapshot401??extra.leaveSnapshot(s,batch.rows.flatMap(r=>r.plan.kind==='auraStay1807'?r.plan.cards.map(a=>({player:r.player,uid:a.uid})):r.plan.kind==='oni'?s.players[r.player].battle.filter(x=>r.plan.cards.includes(x.uid)).map(x=>({player:r.player,uid:x.uid})):r.plan.kind==='ultra'?(r.plan.g2365Flip?[]:[{player:r.plan.player??r.player,uid:r.plan.uid}]):['leave','star','g47','g49'].includes(r.plan.kind)&&!savers.includes(r.uid)?[{player:r.player,uid:r.uid,godPart:r.godPart,linkCardOnly:!!r.godPart&&r.cardOnly}]:r.plan.kind==='ater'?[{player:r.player,uid:r.plan.uid}]:[]));
 if(s.players.some(p=>p.battle.some(x=>card(x).g1157UntappedMulticolor)))
  batch.g1157ManaUntapped=[0,1].map(p=>multicolorManaUntapped1157(s,p));
 s.g20LeavingUids=[...savers,...auraCosts1807.map(r=>r.uid),...batch.rows.flatMap(r=>['leave','star','g47','g49'].includes(r.plan.kind)?[r.uid]:r.plan.kind==='ater'?[r.plan.uid]:[])];
 // Physical card selections include seals; keep their arrivals in this same movement batch.
 for(const ref of batch.after?.seals2033||[]){const x=s.players[ref.player].seals?.find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);if(!x)continue;noteZone1653(s,ref.player,'battle',x);if(ref.tapped&&ref.to==='mana')x.g2033Tapped=true;moveSeal(s,ref.player,ref.uid,ref.to,null,null,false,ref.owner);}
 // Pay each fully reserved attachment group in the elected order before main departures.
 for(const cost of auraCosts1807){
  const own=s.players[cost.player],a=own.battle.find(x=>x.uid===cost.uid&&(x.incarnation||0)===cost.incarnation);
  if(!a)continue;
  extra.leaving(s,cost.player,a,false,batch.snapshot,cost.to,false);
  remove(own.battle,a.uid);clearBattleState(a,cost.to);
  addZone(s,a.cardOwner??cost.player,cost.to,a);
 }
 // Flip selected replacement weapons before any original simultaneous move (QA40415/42960).
 for(const row of batch.rows.filter(r=>r.plan.kind==='ultra'&&r.plan.g2365Flip)){const weapon=s.players[row.player].battle.find(x=>x.uid===row.plan.uid);if(weapon)dragonRelease1361(s,row.player,weapon,{fortress:true,...(card(weapon).g2391MigaStay?{g2387ToField:true,noUntap2358:true}:{})});}
 moveSweepSources(s,batch);
 // The movement made by a replacement cannot be replaced again.
 for(const uid of savers){
  const row=batch.rows.find(r=>r.plan.kind==='ultra'&&r.plan.uid===uid);
  const controller=row.plan.player??row.player,own=s.players[controller];
  const x=own.battle.find(x=>x.uid===uid);
  if(!x)continue;
  if(row.plan.key)(s.once??={})[row.plan.key]=s.turn;
  const to=row.plan.to||'grave',all=layers(x);
  if(to==='grave')rememberEvolutionGraveSources(s,controller,x,all,null,new Set([x.uid]));
  recordLastPower(s,controller,x,all);
  extra.leaving(s,controller,x,!!effectiveCard(x,s).kakuLeave,batch.snapshot,to,to==='grave');
  remove(own.battle,uid);
  for(const y of all)clearBattleState(y,to);
  if(row.plan.player!==undefined)addDepartingCards(s,{player:controller,uid:x.uid,replacement:true,toOwnerGrave:true},to,all);
  else if(to==='extra')for(const y of all)addZone(s,y.cardOwner??controller,to,y);
  else addZone(s,own,to,...all);
  if(s.attack&&[s.attack.attacker,s.attack.target,s.attack.blockUid].includes(uid))s.attack=null;
  log(s,row.player,'ultraSaver',card(x).name+(to==='extra'?'をかわりに超次元ゾーンへ戻す':to==='mana'?'をかわりにマナゾーンへ置く':to==='deck'?'をかわりに山札の下へ置く':'をかわりに破壊する'),{cardId:x.cardId});
  if(row.plan.g1723Recover)extra.put(s,extra.task('g34_Select',row.player,row.plan.source,{origin:'mana',to:'hand',n:1,optional:true,filter:{creature:true},title:'マナゾーンのクリーチャーを1体まで手札に戻す'}));
 }
 for(const row of batch.rows)if(row.plan.kind==='underNeo1661'){
  const own=s.players[row.player],top=ownCardForRow(s,row),plan=row.plan;
  const host=own.battle.find(x=>x.uid===plan.uid&&(x.incarnation||0)===plan.incarnation);
  if(!top||!host){row.plan={kind:'leave'};continue;}
  const auras=attachedAuras1352(s,row.player,top);
  const group=[top,...auras],order=plan.order1802||[];
  const cards=[...order.map(uid=>group.find(x=>x.uid===uid)).filter(Boolean),...group.filter(x=>!order.includes(x.uid))].flatMap(layers);
  remove(own.battle,top.uid);
  for(const aura of auras)remove(own.battle,aura.uid);
  for(const x of cards)clearBattleState(x,'under');
  (host.under??=[]).push(...cards);
  // A change of characteristics within the same zone is neither destruction nor
  // a zone departure. Evolution-base triggers still see the attached physical card.
  for(const x of cards)extra.evolutionBase(s,row.player,x,host);
  if(s.attack&&[s.attack.attacker,s.attack.target,s.attack.blockUid].includes(top.uid))s.attack=null;
  log(s,row.player,'destroyUnderNeo',card(top).name+'を破壊するかわりに'+card(host).name+'の下に置く',{cardId:top.cardId});
 }
 // Preserve LKI for every card before applying any of the simultaneous moves.
 if(batch.after?.kind!=='shieldSaverBreak401')for(const row of batch.rows){const c=s.players[row.player].battle.find(x=>x.uid===row.uid);if(!c)continue;if(['leave','star'].includes(row.plan.kind))recordLastPower(s,row.player,c,row.cardOnly||row.plan.kind==='star'?[c]:layers(c));else if(row.plan.kind==='gneo')recordLastPower(s,row.player,c,(c.under||[]).flatMap(layers));}
 // A physical-card return from hand is not a discard. Commit it with the
 // battlefield choices before their leave triggers, and track the exact visit.
 // Raimar's hand and creature placements are one simultaneous event (QA33628).
 // All creature prohibitions/replacement choices and LKI are fixed above.
 for(const ref of batch.after?.handMana2433||[]){
  const own=s.players[ref.player],x=own.hand.find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);
  if(!x||!canMoveZone(s,ref.player,'hand')||!canHandMana1647(s,ref.player))continue;
  remove(own.hand,x.uid);clearBattleState(x,'mana');addZone(s,ref.player,'mana',x);
  if(own.mana.some(y=>y.uid===x.uid))extra.handMana(s,ref.player,x);
 }
 // A Jashin replacement may discard a hand card selected for this same return.
 // Keep that reserved card in hand until the replacement discard commits below.
 const handDiscards2330=new Set(batch.rows.filter(r=>r.plan.kind==='jashin').flatMap(r=>r.plan.cards.map(uid=>r.player+':'+uid)));
 for(const ref of batch.after?.handBottom2330||[]){
  const own=s.players[ref.player],x=own.hand.find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);
  if(!x||handDiscards2330.has(ref.player+':'+ref.uid)||!canMoveZone(s,ref.player,'hand'))continue;
  remove(own.hand,x.uid);clearBattleState(x,'deck');addZone(s,x.cardOwner??ref.player,'deck',x);
 }

 for(const ref of batch.after?.manaReturns1802||[]){
  const own=s.players[ref.player],x=own.mana.find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);
  if(!x)continue;
  remove(own.mana,x.uid);clearBattleState(x,'hand');addZone(s,ref.owner,'hand',x);
 }
 // EX Life is a replacement payment: it uses a selected shield before the
 // original simultaneous return can try to move that same physical card.
 if(batch.after?.shieldDeck2593?.length)for(const row of batch.rows)if(row.plan.kind==='ex'){
  moveShield(s,row.player,row.plan.shield,'grave',{replacement:true});row.g2593ExPaid=true;
 }
 const reservedShields2593=new Set(batch.rows.filter(row=>['ex','escape'].includes(row.plan.kind)).map(row=>row.player+':'+row.plan.shield));
 for(const ref of batch.after?.shieldDeck2593||[]){
  if(reservedShields2593.has(ref.p+':'+ref.uid))continue;
  if(ref.blocked)continue;
  const x=s.players[ref.p].shields.flatMap(shieldCards).find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);
  if(x)moveShield(s,ref.p,x.uid,'deck',{cardOnly:true,handEffects:false,noST:true,toOwnerDeck:true,zaha1352:ref.zaha1352});
 }
 // Diabolos Z's battlefield and mana cards move in the same reserved batch.
 for(const ref of batch.after?.manaDeck2530||[]){
  const own=s.players[ref.player],x=own.mana.find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);
  if(x){remove(own.mana,x.uid);clearBattleState(x,'deck');addZone(s,ref.owner,'deck',x);}
 }
 for(const ref of batch.after?.manaGraves1805||[]){
  const own=s.players[ref.player],x=own.mana.find(x=>x.uid===ref.uid&&(x.zoneSerial||0)===ref.serial);
  if(x){remove(own.mana,x.uid);clearBattleState(x,'grave');addZone(s,ref.owner,'grave',x);}
 }
 for(const {player,recoveries,source,great} of lGateRecoveries){
  const cards=recoveries.map(uid=>remove(s.players[player].grave,uid));
  for(const x of cards)clearBattleState(x,'hand');
  addZone(s,player,'hand',...cards);
  log(s,player,'lGate',great?'G・L・ゲートで'+cards.length+'枚を墓地から手札へ戻す':'L・ゲートで'+cards.map(x=>card(x).name).join('と')+'を墓地から手札へ戻す',{cardId:source});
 }
 for(const row of batch.rows.filter(r=>r.plan.kind==='ater')){
  const own=s.players[row.player],other=own.battle.find(x=>x.uid===row.plan.uid);
  if(!other)continue;
  if(row.plan.g2526OnceKey)(s.once??={})[row.plan.g2526OnceKey]=s.turn;
  const kaku=!!effectiveCard(other,s).kakuLeave,cards=layers(other),nia=row.aterGuard==='creatureOrSeed1199';
  rememberEvolutionGraveSources(s,row.player,other,cards,null,new Set([other.uid]));
  remove(own.battle,other.uid);
  recordLastPower(s,row.player,other,cards);
  if(nia)extra.leaving(s,row.player,other,kaku,batch.snapshot,'grave',true);
  else extra.leaving(s,row.player,other,kaku,batch.snapshot,'grave');
  for(const x of cards)clearBattleState(x);
  if(nia)addDepartingCards(s,{...row,toOwnerGrave:true},'grave',cards);
  else addZone(s,own,'grave',...cards);
  log(s,row.player,'aterGuard',`${card(other).name}をかわりに破壊する`,{cardId:other.cardId});
 }
 for(const p of[s.active,1-s.active]){const ids=batch.rows.filter(r=>r.player===p&&r.plan.kind==='oni').flatMap(r=>r.plan.cards);if(ids.length)destroyReplacementCards(s,p,ids,batch.snapshot);}
 for(const row of batch.rows)if(row.plan.kind==='handSave1157'){
  const x=s.players[row.player].hand.find(x=>x.uid===row.plan.uid);
  if(x&&canEnterCreature(s,row.player,card(x),{origin:'hand',execution:false})){
   remove(s.players[row.player].hand,x.uid);
   clearBattleState(x,'battle');
   enterCreature(s,row.player,x,null,{origin:'hand',execution:false,replacement:true});
  }else row.plan={kind:'leave'};
 }
 // Meteor payments are committed before any simultaneous main departure, even if their source also leaves.
 for(const row of batch.rows)if(row.plan.kind==='underStay2275'&&row.plan.source2407){const ref=row.plan.source2407,host=s.players[row.player].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation),cards=row.plan.cards.map(r=>(host?.under||[]).flatMap(layers).find(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation));if(!host||cards.some(x=>!x))throw Error('メテオバーンの進化元2枚がありません');rememberEvolutionGraveSources(s,row.player,host,cards,batch);for(const x of cards){extra.combat.layerLeaving(s,row.player,host,x);detachBattleSource(s,row.player,host,x.uid);recordLastPower(s,row.player,host,[x]);clearBattleState(x,'grave');}addZone(s,row.player,'grave',...cards);log(s,row.player,'meteorStay',card(host).name+'の進化元2枚を墓地に置き、'+card(ownCardForRow(s,row)).name+'を残す',{cardId:host.cardId});row.plan={kind:'kaiserPaid2407'};}
 // Determine triggers from the board before any of the simultaneous main moves.
 for(const row of batch.rows)if(row.plan.kind==='dokindam1276')seal(s,row.player,[row.uid],1,{replacement:true});
 for(const row of batch.rows)if(row.plan.kind==='gneo'){
  const host=ownCardForRow(s,row);
  if(host)underCardsLeft(s,row.player,host,(host.under||[]).flatMap(layers).length);
 }
 // A watcher leaving in this batch can only see its own destruction (603.5d).
 const departures=new Set(batch.rows.filter(r=>['leave','star','g47'].includes(r.plan.kind)).flatMap(r=>{
  const top=ownCardForRow(s,r);
  if(!top)return [];
  return [r.godPart||top.uid];
 }));
 for(const p of [s.active,1-s.active]){
  const destroyed=batch.rows.filter(r=>r.player===p&&r.g1358RigelDestroy&&
   ['leave','star'].includes(r.plan.kind)&&r.to==='grave'&&r.destroy!==false&&!r.death&&!savers.includes(r.uid));
  if(destroyed.length){
   const rigels=rigelWatchers1358(s,p);
   for(const row of destroyed)for(const rigel of rigels)
    if(!departures.has(rigel.uid)||rigel.uid===row.uid)extra.six.rigel1358(s,p,rigel);
  }
 }
 const watchers=[graveWatchers1126(s,0),graveWatchers1126(s,1)];
 if(watchers.some(rows=>rows.length))leaveWatchers1126.set(batch,{watchers,departures});
 recordRitualDestruction(s,batch.rows);
 batch.g2408MainMoves=true;
 const takonchuReplacements=[];
 let directDestructions=0;
 for(const row of batch.rows){
  const own=s.players[row.player],top=own.battle.find(x=>x.uid===row.uid),plan=row.plan;if(!top)continue;
  // Count direct destructions that still put the selected creature in the graveyard (QA 34924).
  if((batch.after?.kind==='g2208Sard'||batch.after?.kind==='g865DrawDestroyed'||batch.after?.kind==='g1271HellReikon'||batch.after?.kind==='g1334HeavySacrifice')&&
   row.destroy!==false&&row.to==='grave'&&(!row.death||row.death==='grave')&&(plan.kind==='leave'||plan.kind==='star'))
   directDestructions++;
  if(plan.kind==='auraStay1807'){log(s,row.player,'stay',card(top).name+'を残し、装着中のオーラ'+plan.cards.length+'枚を'+(plan.to==='deck'?'山札の下':'墓地')+'へ置いた',{cardId:top.cardId});continue;}
  if(plan.kind==='kaiserPaid2407')continue;
  if(plan.kind==='underStay2275'){
   const all=(top.under||[]).flatMap(layers),cards=plan.cards.map(r=>all.find(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation));
   if(cards.some(x=>!x))throw Error('選んだ進化元がありません');
   rememberEvolutionGraveSources(s,row.player,top,cards,batch);
   for(const x of cards){extra.combat.layerLeaving(s,row.player,top,x);detachBattleSource(s,row.player,top,x.uid);recordLastPower(s,row.player,top,[x]);clearBattleState(x,'grave');}
   addZone(s,row.player,'grave',...cards);
   log(s,row.player,'meteorStay',card(top).name+'の下のカード'+cards.length+'枚を墓地に置き、本体は残る',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='meteor1741'){
   const below=(effectiveCard(top,s).g2436GodUnder?godUnder2436(top):(top.under||[]).flatMap(layers)).find(x=>x.uid===plan.uid&&(x.incarnation||0)===plan.incarnation);
   if(!below)throw Error('メテオバーンの進化元がありません');
   moveBattleCard(s,row.player,below.uid,'grave',{controller:row.player,destinationOwner:below.cardOwner??row.player});
   log(s,row.player,'meteorStay',card(top).name+'の下のカード1枚を墓地に置き、本体は残る',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='buddhi2442'){
   const x=remove(own.hand,plan.uid);
   if(!x)throw Error('ブッディの進化元にする手札がありません');
   clearBattleState(x,'under');(top.under??=[]).push(x);
   log(s,row.player,'underStay',card(x).name+'を'+card(top).name+'の下に置き、本体は残る',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='takonchu1274'){takonchuReplacements.push(top);continue;}
  if(plan.kind==='millStay1351'){
   mill(s,row.player,5,{together:true,replacement:true});
   log(s,row.player,'stay',card(top).name+'を残すかわりに山札から5枚を墓地へ',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='battleTap1682'){
   tapCard(s,row.player,top,1-row.player);
   top.skipUntap=true;
   log(s,row.player,'battleTap',card(row.battleTapSource1682).name+'で破壊するかわりにタップし、次のターン開始にアンタップしない',{cardId:row.battleTapSource1682});
   continue;
  }
  if(plan.kind==='dokindam1276')continue;
  if(plan.kind==='finalForbiddenCore'){
   for(const x of top.under||[])if(plan.cores.includes(x.uid))x.forbiddenCoreSpent=true;
   if(plan.shield)moveShield(s,row.player,plan.shield,'grave',{noST:true,replacement:true});
   log(s,row.player,'finalForbiddenCore',card(top).name+'の禁断コアを2枚下に置く',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='leave'&&duelmateCellDeparture1367(s,row,top))continue;
  if(row.coreUids?.length){
   for(const uid of row.coreUids){
    const x=detachBattleSource(s,row.player,top,uid,false);
    if(x){
     clearBattleState(x,row.to);
     const owner=x.cardOwner??row.player;
     if(row.to==='deckTop')s.players[owner].deck.unshift(x);
     else addZone(s,owner,row.to,x);
    }
   }
   continue;
  }
  if(plan.kind==='graveBottomStay1202'){
   const cards=plan.cards.map(uid=>remove(plan.g2363ManaBottom?own.mana:plan.g1969HandShuffle?own.hand:own.grave,uid));
   for(const x of cards)clearBattleState(x,plan.g2284GraveHandStay?'hand':'deck');
   if(plan.g2284GraveHandStay){addZone(s,row.player,'hand',...cards);observeGraveDepartures1300(s);log(s,row.player,'stay',card(top).name+'を残すかわりに、進化デーモン・コマンドを墓地から手札へ戻した',{cardId:top.cardId});continue;}
   if(plan.g1969HandShuffle){shuffleLibrary(s,row.player,cards,top.cardId);log(s,row.player,'stay',card(top).name+'を残すため手札5枚を山札に加えてシャッフルした',{cardId:top.cardId});continue;}
   if(plan.g2011GraveShuffle){shuffleLibrary(s,row.player,cards,top.cardId);observeGraveDepartures1300(s);log(s,row.player,'stay',card(top).name+'を残すため墓地から'+cards.length+'枚を山札に加えてシャッフルした',{cardId:top.cardId});continue;}
   if(plan.g1689Shuffle)for(let i=cards.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
   addZone(s,row.player,'deck',...cards);
   // The grave payment occurs while every other simultaneous destruction is still pending.
   observeGraveDepartures1300(s);
   if(plan.g1689Shuffle)(batch.bottomPaymentGroups1689??=[[],[]])[row.player].push(cards.map(x=>x.uid));
   log(s,row.player,'stay',card(top).name+'を残すため、'+(plan.g2363ManaBottom?'マナゾーン':'墓地')+'から'+cards.length+'枚を山札の下へ置いた',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='g1088Kent'){
   (s.once??={})[plan.key]=s.turn;
   moveShield(s,row.player,plan.shield,'hand',{noST:true,replacement:true,
    ...(plan.g1214OtherShieldSaver&&row.stateBased?{escapeSBDeclaration:true}:{})});
   continue;
  }
  if(plan.kind==='g393JWD'&&extra.requested393J.applyLeaveReplacement(s,row,plan))continue;
  if(plan.kind==='g47'){extra.seed.replaceLeaving(s,row,plan);continue;}
  if(plan.kind==='handSave1157')continue;
  if(plan.kind==='g49'){extra.firebird.replaceLeaving(s,row,plan);continue;}
  if(plan.kind==='psychicUnlink'){unlinkPsychic1355(s,row,top);continue;}
  if(plan.kind==='psychicAwaken2021'){awakenPsychic(s,row.player,top);continue;}
  if(plan.kind==='psychicGear2546'){flipFace2496(s,{owner:row.player,uid:top.uid,incarnation:top.incarnation||0,face:'back'});if(row.g2554CrossAfterFlip)extra.put(s,extra.task('g34_CrossSelf2554',row.player,top.cardId,{uid:top.uid,incarnation:top.incarnation||0}));continue;}
  if(plan.kind==='evasion2385'){const name=card(top).name;delete top.dragheartFlipped;if(card(top.cardId).g2387Fortress)top.g2387Field=true;log(s,row.player,'dragonEvasion',name+'が龍回避して'+card(top).name+'に戻る',{cardId:top.cardId,uid:top.uid});continue;}
  if(plan.kind==='psychicRelease'){
   const name=card(top).name;delete top.g1085Awakened;
   log(s,row.player,'psychicRelease',name+'が解除して'+card(top).name+'に戻る',{cardId:top.cardId});
   continue;
  }
  if(plan.kind==='uncross2555'){const g=own.battle.find(g=>g.uid===plan.gear&&g.crossedTo?.uid===top.uid&&g.crossedTo.incarnation===(top.incarnation||0));if(g){delete g.crossedTo;log(s,row.player,'uncross',card(g).name+'を外し、'+card(top).name+'を残す',{cardId:g.cardId,target:top.uid});}continue;}
  if(plan.kind==='stay577'){log(s,row.player,'stay',card(top).name+'はバトルゾーンにとどまる',{cardId:top.cardId});continue;}
  if(plan.kind==='g34Stay'){extra.six.useMuku(s,row.player,plan.key);continue;}
  if(plan.kind==='g1677Tap'){log(s,row.player,'stay',card(top).name+(plan.uid===top.uid?'自身をタップして残す':'を別のグランセクトのタップで残す'),{cardId:top.cardId});continue;}
  if(plan.kind==='g33'){const x=extra.shieldPhoto.up(s,row.player).find(x=>x.uid===plan.uid);if(x)x.faceUp=false;log(s,row.player,'shieldGuard',card(top).name+'を表向きシールドの裏返しで残す',{cardId:top.cardId});continue;}
  if(plan.kind==='jashin'||plan.kind==='ura'||plan.kind==='ater'||plan.kind==='ultra'||plan.kind==='oni'){continue;}
  if(plan.kind==='ever'){
   if(row.trueEscape)moveShields535(s,row.player,plan.shields,'hand',{replacement:true,noST:true,escapeSBDeclaration:row.stateBased});
   else for(const uid of plan.shields)moveShield(s,row.player,uid,'hand',{replacement:true,noST:true});
   log(s,row.player,'everSaver',card(top).name+'を残し、シールド2つを手札へ（S・トリガー不可）',{cardId:top.cardId});continue;
  }
  if(plan.kind==='savak'){moveShield(s,plan.owner,plan.uid,'grave',{cardOnly:true,...(row.g2134ShieldCardStay?{replacement:true,toOwnerGrave:true}:{})});log(s,row.player,'savakReplace',row.g2134ShieldCardStay?`${card(top).name}を自分のシールドカード1枚で残す`:`${card(top).name}を表向きのシールドカード1枚で残す`,{cardId:top.cardId});continue;}
  if(plan.kind==='ex'||plan.kind==='escape'){if(!row.g2593ExPaid)moveShield(s,row.player,plan.shield,plan.kind==='ex'?'grave':row.escapeTo||'hand',{replacement:true,noST:plan.kind==='escape',escapeSBDeclaration:plan.kind==='escape'&&row.stateBased});log(s,row.player,plan.kind==='ex'?'exLifeReplace':'escape',`${card(top).name}は${plan.kind==='ex'?'EXライフのシールドを墓地へ':row.escapeTo==='grave'?'シールド1つを墓地へ':'シールド1つを手札へ（S・トリガー不可）'}置いて残る`,{cardId:top.cardId});}
  else if(plan.kind==='mana'){const soulPaid2245=[];for(const uid of plan.mana){markCarolFromMana(s,row.player,own.mana.find(x=>x.uid===uid));const x=remove(own.mana,uid);clearBattleState(x);if(plan.g2066Replacement){if(card(x).carolReturns)skipCarolReturn.add(x);if(card(x).g1346GraveShuffle)skipGraveShuffle1346.add(x);}if(plan.g2245SoulGaldas)soulPaid2245.push(x);else addZone(s,plan.g2535OwnerGrave?(x.cardOwner??row.player):own,'grave',x);}if(soulPaid2245.length){const actor=effectContexts.get(s);effectContexts.set(s,row.player);try{addZone(s,own,'grave',...soulPaid2245);}finally{if(actor===undefined)effectContexts.delete(s);else effectContexts.set(s,actor);}}log(s,row.player,'manaGuard',`${card(top).name}を残し、マナ${plan.mana.length}枚を墓地へ置く`,{cardId:top.cardId});}
  else if(plan.kind==='gneo'){const below=(top.under||[]).flatMap(layers),underRow=plan.toGrave?{...row,to:'grave',destroy:false,death:null,tapped:false}:row;if(underRow.to==='grave')rememberEvolutionGraveSources(s,row.player,top,below,batch);delete top.under;for(const x of below){clearBattleState(x,underRow.to);if(underRow.tapped&&underRow.to==='mana')x.tapped=true;}if(underRow.to==='deckTop')placeOnTop(underRow,below);else addDepartingCards(s,underRow,underRow.to,below);log(s,row.player,'gNeoReplace',`${card(top).name}の下の${below.length}枚がかわりに${underRow.to==='hand'?'手札':underRow.to==='mana'?'マナ':'墓地'}へ移動し、本体は残る`,{cardId:top.cardId});if(row.g2554UnderToGear&&plan.toGrave)flipFace2496(s,{owner:row.player,uid:top.uid,incarnation:top.incarnation||0,face:'front'});}
  else if(row.godPart&&top.godLinks?.length){
   const parts=[top,...top.godLinks],out=parts.find(x=>x.uid===row.godPart),outgoing=row.godParts1805?parts.filter(x=>row.godParts1805.includes(x.uid)):[out];
   const remaining=parts.filter(x=>!outgoing.includes(x)),next=remaining[0],centralGraph2285=top.g2285GodEdges&&godEdges2285(top,card),centralAttacker2285=!!centralGraph2285&&s.attack?.attacker===top.uid;
   if(row.to==='grave'&&!row.death)
    rememberEvolutionGraveSources(s,row.player,top,out===top?(out.under||[]).flatMap(layers):layers(out),batch);
   delete top.godLinks;
   remove(own.battle,top.uid);
   const chainOrder=top.g2229GodOrder;for(const part of parts)delete part.g2229GodOrder;
   const gridGroups=centralGraph2285?godComponents2285(remaining,centralGraph2285):chainOrder?chainComponents2229(remaining,chainOrder):remaining.some(x=>card(x.cardId).g1966OriginGod)?gridComponents1966(remaining):null;
   const split=gridGroups?gridGroups.length>1:extra.phoenix.splitDeath(s,row.player,out,remaining);
   if(centralGraph2285)for(const part of parts)delete part.g2285GodEdges;
   if(gridGroups){for(const group of gridGroups){if(group.length>1){group[0].godLinks=group.slice(1);if(centralGraph2285)group[0].g2285GodEdges=centralGraph2285.filter(e=>e.every(uid=>group.some(x=>x.uid===uid)));}if(chainOrder&&group.length>1)group[0].g2229GodOrder=chainOrder.filter(uid=>group.some(x=>x.uid===uid));}}
   else if(remaining.length>1&&!split)next.godLinks=remaining.slice(1);
   if(!centralGraph2285&&gridGroups?.length>1&&s.attack&&parts.some(x=>s.attack.attacker===x.uid))s.attack=null;
   if(next!==top)for(const aura of attachedAuras1352(s,row.player,top))aura.auraTo1352={uid:next.uid,incarnation:next.incarnation||0};
   const shared=['tapped','buff','unblocked','powerModifiers','tapLocks','gospelSpeed'];
   if(next!==top){
    for(const key of shared)if(top[key]!==undefined)next[key]=structuredClone(top[key]);
    if(centralGraph2285)delete next.g34Grants;
    extra.inherit(s,top,next,!!centralGraph2285);
    if(remaining.length===1)followGodPowerSource2234(s,row.player,top,next);
   }
   own.battle.push(next);
   if(split)for(const other of gridGroups?gridGroups.slice(1).map(g=>g[0]):[remaining[1]]){
    for(const key of shared)if(next[key]!==undefined)other[key]=structuredClone(next[key]);
    if(centralGraph2285){delete other.g34Grants;extra.inherit(s,top,other,true);}
    own.battle.push(other);
   }
   if(s.attack)for(const key of ['attacker','target','blockUid'])if(s.attack[key]===top.uid)s.attack[key]=next.uid;
   if(centralAttacker2285&&gridGroups?.length>1)extra.put(s,extra.task('g31_CentralAttack2285',row.player,out.cardId,{refs:remaining.map(x=>x.uid),provisional:s.attack.attacker}));
   const to=row.to==='grave'&&row.death?row.death:row.to,all=outgoing.flatMap(layers);
   if(to==='grave')rememberBattleGrave(s,row.player,all,batch);
   for(const y of outgoing)extra.leaving(s,row.player,y,false,batch.snapshot,to,row.destroy!==false&&to==='grave');
   for(const x of all){
    clearBattleState(x,to);
    if(row.tapped&&to==='mana')x.tapped=true;
    if(row.faceUp&&to==='shields')x.faceUp=true;
   }
   if(to==='deckTop')placeOnTop(row,all);
   else if(row.shieldAttach)for(const x of all)addShieldCard(s,row.g2214ShieldOwner??row.player,row.shieldAttach,x);
   else addDepartingCards(s,row,to,all);
   if(row.faceUp&&to==='shields'&&!row.shieldAttach)for(const x of all)extra.shieldAdded(s,row.toOwnerShields?(x.cardOwner??row.player):row.player,x);
   log(s,row.player,'godUnlink',card(out.cardId).name+'だけが離れ、残りのゴッドは場に残る',{cardId:out.cardId});
  }
  else if((row.cardOnly&&isEvolution(top)||plan.kind==='star')&&reconstructSources(s,row.player,top).length){
   const [base,...other]=top.under;
   const reconstructAuras2275=attachedAuras1352(s,row.player,top);
   for(const aura of reconstructAuras2275)aura.auraTo1352={uid:base.uid,incarnation:base.incarnation||0};
   const underEntered=base.entered||0;underCardsLeft(s,row.player,top,1);const index=own.battle.indexOf(top);own.battle[index]=base;if(other.length)(base.under??=[]).push(...other);
   // Reconstruction retains attack state but does not change when the surviving card entered.
   base.originalEntryTurn??=underEntered;
   for(const key of ['tapped','entered','buff','unblocked','tapLocks','buffSources','unblockSpellCost','powerModifiers','skipUntap','gospelSpeed','g19Protected','g19Blocker','justDiverActive','g393JCopies','g393JZero'])if(top[key]!==undefined)base[key]=structuredClone(top[key]);base.entered=Math.max(base.entered||0,underEntered);
   if(s.attack?.attacker===top.uid)s.attack.attacker=base.uid;if(s.attack?.target===top.uid)s.attack.target=base.uid;
   extra.inherit(s,top,base);
   if(!canPlaceAbove2275(s,base)){
    for(const aura of reconstructAuras2275){extra.leaving(s,row.player,aura,false,batch.snapshot,'grave',false);remove(own.battle,aura.uid);clearBattleState(aura,'grave');}
    if(reconstructAuras2275.length)addZone(s,row.player,'grave',...reconstructAuras2275);
   }
   extra.leaving(s,row.player,top,row.leaveKaku,batch.snapshot,row.to,row.to==='grave'&&row.destroy!==false);if(row.to==='grave')rememberBattleGrave(s,row.player,[top],batch);clearBattleState(top,row.to);if(row.faceDown){top.faceDown=true;top.tapped=false;}else if(row.tapped&&row.to==='mana')top.tapped=true;if(row.faceUp&&row.to==='shields')top.faceUp=true;if(row.to==='deckTop')placeOnTop(row,[top]);else if(row.shieldAttach)addShieldCard(s,row.g2214ShieldOwner??row.player,row.shieldAttach,top,{replacement:!!(row.replacement||row.g1781ShieldReplacement)});else if(row.to==='deck'&&row.g731Shuffling)returnAndShuffle(row,[top],top.cardId);else addDepartingCards(s,row,row.to,[top]);if(batch.after?.kind==='g1900Aegis'&&row.to==='deck')(batch.g1900AegisDraws??=[0,0])[top.cardOwner??row.player]++;log(s,row.player,'reconstruct',`${card(top).name}だけが${({hand:'手札',mana:'マナ',grave:'墓地',deck:row.g731Shuffling?'山札':'山札の下',deckTop:'山札の上',shields:'シールド',extra:'超次元ゾーン'})[row.to]||row.to}へ移動し、下の${card(base).name}が残る`,{cardId:top.cardId});
  }
  else{remove(own.battle,top.uid);if(s.attack&&(s.attack.attacker===top.uid||s.attack.target===top.uid))s.attack=null;const to=row.to==='grave'&&row.death?row.death:row.to,auras=attachedAuras1352(s,row.player,top),creatureCards=layers(top),cards=[...creatureCards,...auras];
   if(row.g2333ShieldOrdered?.length){const order=row.g2333ShieldOrdered;cards.sort((a,b)=>(order.includes(a.uid)?order.indexOf(a.uid):order.length)-(order.includes(b.uid)?order.indexOf(b.uid):order.length));}
   if(row.g2028SplitApplied){const below=creatureCards.slice(1);rememberEvolutionGraveSources(s,row.player,top,[top,...auras],batch);for(const aura of auras){remove(own.battle,aura.uid);extra.leaving(s,row.player,aura,false,batch.snapshot,'grave',false);}extra.leaving(s,row.player,top,false,batch.snapshot,'grave',false);for(const y of [...creatureCards,...auras])clearBattleState(y,below.includes(y)?'hand':'grave');addDepartingCards(s,{...row,replacement:true},'grave',[top,...auras]);addDepartingCards(s,{...row,replacement:true,toOwnerHand:true},'hand',below);log(s,row.player,'leave',card(top).name+'の一番上を墓地に置き、進化元'+below.length+'枚を手札に戻した',{cardId:top.cardId});continue;}
   for(const aura of auras){remove(own.battle,aura.uid);extra.leaving(s,row.player,aura,false,batch.snapshot,to,false);}if(to==='grave'||row.cardOnly)rememberEvolutionGraveSources(s,row.player,top,to==='grave'?cards:creatureCards.slice(1),batch);if(row.g1089OrderDeck&&to==='deck')for(const owner of [row.player,1-row.player]){const rows=bottomCards(row,top).filter(r=>(cards.find(x=>x.uid===r.uid)?.cardOwner??row.player)===owner);if(rows.length>1)(batch.bottomOrders??=[]).push(extra.task('g78_BottomOrder',owner,top.cardId,{rows,ordered:[],newCards:true}));}if(row.cardOnly){const rest=cards.splice(1,creatureCards.length-1);for(const x of rest)clearBattleState(x,'grave');addZone(s,own,'grave',...rest);}extra.leaving(s,row.player,top,row.leaveKaku,batch.snapshot,to,row.destroy!==false&&to==='grave');for(const x of cards){clearBattleState(x,to);if(row.faceDown){x.faceDown=true;x.tapped=false;}else if(row.tapped&&to==='mana')x.tapped=true;if(to==='shields'&&(row.faceUp||auras.includes(x)))x.faceUp=true;}if(to==='deckTop')placeOnTop(row,cards);else if(row.shieldAttach)for(const x of cards)addShieldCard(s,row.g2214ShieldOwner??row.player,row.shieldAttach,x);else if(to==='deck'&&row.g731Shuffling)returnAndShuffle(row,cards,top.cardId);else if(to==='shields'&&!row.g2594Group&&(auras.length||row.g1069DestroyShieldStack&&cards.length>1)){
   cards[0].shieldStack=cards.slice(1);
   if(row.replacement||row.g1781ShieldReplacement)addZoneReplacement1781(s,own,to,cards[0]);else addZone(s,own,to,cards[0]);
  }else addDepartingCards(s,row,to,cards);if(batch.after?.kind==='g1900Aegis'&&to==='deck'&&!row.cardOnly)(batch.g1900AegisDraws??=[0,0])[top.cardOwner??row.player]++;if(to==='shields'&&!row.shieldAttach)for(const x of cards)extra.shieldAdded(s,row.toOwnerShields?x.cardOwner??row.player:row.player,x);log(s,row.player,'leave',`${card(top).name}${cards.length>1?`と進化元${cards.length-1}枚`:''}が${{grave:'墓地',hand:'手札',mana:'マナ',abyss:'深淵ゾーン',deck:row.g731Shuffling?'山札':'山札の下',deckTop:'山札の上',deckFourth:'山札の4枚目（横向き）',shields:'シールド',extra:'超次元ゾーン',abyss:'深淵ゾーン'}[to]}へ移動`,{cardId:top.cardId});}
 }
 if(batch.after?.kind==='jail2594'){
  batch.g2594Publishing=true;
  for(const p of[s.active,1-s.active]){
   const cards=batch.g2594Arrivals?.[p]||[],order=batch.g2594Order||[];
   if(!cards.length)continue;
   cards.sort((a,b)=>order.indexOf(a.uid)-order.indexOf(b.uid));
   for(const x of cards){delete x.shieldStack;delete x.shieldGroup;x.faceUp=true;}
   if(cards.length>1)cards[0].shieldStack=cards.slice(1);
   // Replacements were applied to each actual arrival; they cannot chain at publication.
   addZoneReplacement1781(s,p,'shields',cards[0]);
   for(const x of cards)extra.shieldAdded(s,p,x);
  }
  delete batch.g2594Publishing;
 }
 for(const row of batch.rows)if(row.plan.kind==='jashin')extra.forcedDiscard(s,row.player,row.plan.cards,row.plan.source??card(ownCardForRow(s,row)).id);
 const orders=[...(batch.bottomOrders||[])];
 if(batch.after?.g2593BottomOrder){
  const {p,source,refs}=batch.after.g2593BottomOrder;
  for(const owner of[s.active,1-s.active]){
   const rows=refs.flatMap(r=>{const x=s.players[owner].deck.find(x=>x.uid===r.uid);return x?[{uid:x.uid,label:card(x).name,cardId:x.cardId}]:[];});
   if(rows.length>1)orders.push(extra.task('g78_BottomOrder',owner,source,{rows,ordered:[],newCards:true,controller:p}));
  }
 }
 // Queue matching draws before shuffle/order continuations so those resolve first.
 if(batch.after?.kind==='g1900Aegis')extra.put(s,...[s.active,1-s.active].filter(p=>batch.g1900AegisDraws?.[p]).map(p=>extra.task('draw',p,batch.after.source,{n:batch.g1900AegisDraws[p],controller:batch.after.player})));
 // Each Jablood payment is a separate shuffled group. The owner orders groups, never their cards.
 for(const p of[s.active,1-s.active]){
  const groups=batch.bottomPaymentGroups1689?.[p]||[],seven=batch.after?.kind==='g1689SevenBottom'&&batch.after.player===p;
  if(seven)orders.push(extra.task('g35_Custom',p,batch.after.source,{name:'bottomBatch',ids:batch.after.ids,g1689PaymentGroups:groups}));
  else if(groups.length>1)orders.push(extra.task('g35_BottomGroups1689',p,'dm22rp2-OR2',{groups,ordered:[]}));
 }

 for(const p of [0,1]){
  const rows=topOrders[p],shuffled=shufflesAfterMoves[p],keepOrder=!shuffled.length||deckLocked(s,p);
  if(shuffled.length||batch.g1900AegisShuffles?.[p])shuffleLibrary(s,p,shuffled);
  if(keepOrder&&rows.length>1)orders.push(extra.task('g78_TopOrder',p,rows[0].cardId,{rows,ordered:[],...(rows.some(x=>x.group1803)?{g1803GroupedTop:true}:{})}));
  const bottom=lGateBottom[p];
  if(keepOrder&&bottom.length>1)orders.push(extra.task('g78_BottomOrder',p,bottom[0].cardId,{rows:bottom,ordered:[],newCards:true}));
 }
 if(s.format===ADVANCE)for(const p of [0,1])returnExtraCards(s,p,'deck');
 s.leaving=null;for(const {p,n}of batch.g2408ExtraArrivals||[])extra.six.extraPlaced2408(s,p,n);const looksTasks1745=looksReturns1745.filter(r=>s.players[r.p].deck.some(x=>x.uid===r.uid)).map(r=>extra.task('g34_Select',r.p,r.source,{controller:r.p,creatureOrigin:r.p,origin:'grave',deploy:true,n:1,optional:false,filter:{creature:true,max:6},title:'ルックスで墓地から出すコスト6以下のクリーチャーを1体選ぶ'}));if(looksTasks1745.length)extra.put(s,...looksTasks1745);const rapiaTasks1663=rapiaReturns1663.filter(r=>s.players[r.p].mana.some(x=>x.uid===r.uid)).map(r=>extra.task('g34_Select',r.p,r.source,{origin:'mana',to:'hand',n:1,optional:!r.g2059DragonTotem,filter:{creature:true,race:'ドラゴン'},title:r.g2059DragonTotem?'竜舞の化身：マナから手札に戻すドラゴンを1体選ぶ':'ルピア・ラピアでマナから手札に戻すドラゴンを1体選ぶ（任意）'}));if(rapiaTasks1663.length)extra.put(s,...rapiaTasks1663);if(orders.length)extra.put(s,...orders.sort((a,b)=>Number(b.p===s.active)-Number(a.p===s.active)));for(const row of fourth){const uids=row.uids.filter(uid=>s.players[row.p].deck.some(x=>x.uid===uid&&x.g11Sideways));if(uids.length>1)extra.put(s,extra.task('g11_FourthOrder',row.p,'dmrp07-m01',{uids,selected:[]}));}delete s.g20LeavingUids;refreshDynamicTypes(s);extra.six.flushMana1653(s,batch);extra.photo159.flushShieldBatch(s,batch);extra.six.flushShieldAdded918(s,batch);extra.six.flushSecondMana1205(s,batch);extra.six.flushGrave838(s,batch.g838GraveCount);extra.six.flushElementLeaves617(s,batch.g617Draws);extra.six.flushShield536(s);
 if(['g2432Resume','g2438Resume','seedStayResume2472'].includes(batch.after?.kind)){s.leaving=batch.after.batch;advanceLeaving(s);return;}
 if(batch.after?.kind==='g1975Tornado')extra.put(s,batch.after.task);
 if(batch.after?.kind==='jayTornado')extra.finishJayTornado(s,batch.after);
 if(batch.after?.kind==='manaExchange753')finishManaExchange753(s,batch.after);
 if(batch.after?.kind==='g394Cut')extra.requested394.finishZones(s,batch.after);
 if(batch.after?.g2571HandZones)extra.requested394.finishZones(s,batch.after.g2571HandZones);
 if(batch.after?.kind==='allDelete1347')finishAllDelete1347(s,batch.after);
 if(batch.after?.kind==='jokerHeart1355'){
  const {player,source,uids,grArrivals}=batch.after;
  const counts=s.players.map((own,p)=>new Set([
   ...own.deck.filter(x=>uids[p].includes(x.uid)).map(x=>x.uid),...grArrivals[p]
  ]).size);
  extra.put(s,extra.task('g15_HeartFinish',player,source,{counts}));
 }
 if(batch.after?.kind==='alcBreak2422')advanceAlcadia2422(s,batch.after.frame);
 if(batch.after?.kind==='shieldSaverBreak401'){log(s,batch.after.player,'shieldSaver',`シールド・セイバーでシールド${batch.rows.length}つを残す`);finishGuardBreak1685(s,batch.after.player,batch.after.uids,batch.after.gaia1685,batch.after.gaiaWindow1685,batch.after.jogi2282,batch.after.alc2422);}
 const discardTasks=returnDiscards.filter(({uid,owner})=>s.players[owner].hand.some(x=>x.uid===uid)).map(({p,source})=>
  extra.task('discard',p,source,{n:1,causedBy:p,selfDiscard:true,controller:p}));
 if(discardTasks.length)extra.put(s,...discardTasks);
 if(directDestructions&&batch.after.kind==='g2208Sard')extra.put(s,extra.task('g34_SardBoost2208',batch.after.player,batch.after.source,{uid:batch.after.uid,incarnation:batch.after.incarnation,n:directDestructions}));
 if(directDestructions&&batch.after.kind==='g865DrawDestroyed')
  extra.put(s,extra.task('draw',batch.after.player,batch.after.source,{n:directDestructions*(batch.after.drawMultiplier||1)}));
 if(directDestructions&&batch.after.kind==='g1334HeavySacrifice')
  extra.put(s,extra.task('draw',batch.after.player,batch.after.source,{n:1}),
   extra.task('g24_EnemySacrifice',1-batch.after.player,batch.after.source));
 if(directDestructions&&batch.after.kind==='g1271HellReikon')extra.six.hellReikonAgain1271(s,batch.after);
 if(batch.after?.kind==='limit')limitNextTurn(s,batch.after.player,card(batch.after.source));
 if(batch.after?.kind==='battleResult'){
  finishBattleResult(s,batch.after.winner,batch.after.late,batch.after.winning,batch.after.both,batch.after.losses,batch.after.g1155PriorEffect,batch.after.resumeTasks,batch.after.g1237BattleToken,batch.after.g1237Blocker);
  if(discardTasks.length||looksTasks1745.length)s.battleResolution.gateWait=true;
 }
 // Simultaneous replacement choices use the original board (QA39667).
 for(const x of takonchuReplacements){
  if(s.winner!==null||s.lossEvent)break;
  const powerBefore=power(x,false,s);
  const modifiers=x.powerModifiers??=[];
  const bonus={amount:5000,expires:'end',who:s.active};
  modifiers.push(bonus);
  log(s,1-s.active,'stay',card(x).name+'の破壊を置換してパワーを+5000する',{cardId:x.cardId});
  const drawn=draw(s,s.active,5,{replacementEvent:true});
  // Let the state-based check stop when a protected library and fixed power leave nothing to advance.
  if(!drawn&&s.winner===null&&!s.lossEvent&&power(x,false,s)===powerBefore){
   modifiers.pop();
   if(!modifiers.length)delete x.powerModifiers;
  }
 }
}
// Resolve the mana side only after the normal leave pipeline accepts the exchange (701.26b).
function manaExchangeCards753(s,t){
 const {owner:p,uid,incarnation}=t.element,own=s.players[p];
 const old=own.battle.find(x=>x.uid===uid&&(x.incarnation||0)===incarnation&&!x.sealed&&!x.faceDown);
 const incoming=own.mana.find(x=>x.uid===t.incoming.uid&&(x.zoneSerial||0)===t.incoming.serial&&!x.faceDown);
 const face=incoming&&playFaces(card(incoming.cardId))[t.incoming.face];
 if(!old||!face||!['creature','seed','field','gear','aura','artifact'].includes(face.type)||costValue(face)>=costValue(effectiveCard(old,s)))return null;
 return {p,old,incoming,face};
}
function manaExchangeBases753(s,t){
 const pair=manaExchangeCards753(s,t);
 if(!pair)return {bases:[],optional:false};
 const {p,old,incoming,face}=pair,own=s.players[p],options={origin:'mana',execution:false,exclude:old.uid};
 // The departing element and the incoming card cannot also serve as evolution bases.
 const projected={...s,players:s.players.map((pl,i)=>i===p?{...pl,
  battle:pl.battle.filter(x=>x!==old),mana:pl.mana.filter(x=>x!==incoming)
 }:pl)};
 if(face.g45MDeck)return {bases:[],optional:own.deck.length>0};
 if(face.g48HandEvolution)return {bases:[],optional:extra.cyber.allowedCast(s,p,face,'mana')};
 if(face.ultraEvolution)return {bases:[],optional:ultraBases(projected,p,face).reduce((n,x)=>n+costValue(effectiveCard(x,projected)),0)>=face.ultraEvolution};
 if(extra.phoenix.complex(s,p,face,options)||face.graveEvolution)
  return {bases:[],optional:!!face.g31Evolution?.g2590BaseLimit||evolutionBases(projected,p,face,options).length>0};
 return {bases:evolutionBases(projected,p,face,options),optional:!face.evolution&&!face.manaEvolution};
}
function beginManaExchange753(s,t,baseUid){
 const pair=manaExchangeCards753(s,t);
 if(!pair)return;
 const {p,old,incoming,face}=pair,{bases,optional}=manaExchangeBases753(s,t);
 if(baseUid?!bases.some(x=>x.uid===baseUid):!optional)return;
 const controller=p; // The current printing has the chosen element's owner perform the exchange.
 const allowed=withEffect(s,controller,()=>canEnterCreature(s,p,face,{origin:'mana',execution:false})&&
  !extra.entryWouldReplace753(s,p,face));
 if(!allowed||old.godLinks?.length||card(old).psychic)return;
 const attack=s.attack&&[s.attack.attacker,s.attack.target,s.attack.blockUid].includes(old.uid)?structuredClone(s.attack):null;
 moveCreatures(s,[{player:p,uid:old.uid,to:'mana',destroy:false,exchange:true,controller}],{
  kind:'manaExchange753',p,old:old.uid,incoming:incoming.uid,face:t.incoming.face,baseUid,attack,tapped:!!old.tapped,source:t.source
 });
}
function finishManaExchange753(s,t){
 const own=s.players[t.p];
 if(!own.mana.some(x=>x.uid===t.old))return;
 const x=remove(own.mana,t.incoming);
 if(!x)return;
 clearBattleState(x,'battle');
 if(card(x.cardId).g393JWDFaces)x.g393JWDBack=t.face===1;
 withEffect(s,t.p,()=>enterCreature(s,t.p,x,t.baseUid,{
  origin:'mana',execution:false,effectController:t.p,tapped:t.tapped,g753Swap:t
 }));
}
// An ignored Blocker ability is still present (QA 34384); it cannot be used
// to block, but can qualify an evolution base or Woods' continuous effect.
function blockerAbility1675(s,p,x){
 if(x.sealed||x.faceDown||!isCreature(s,x))return false;
 return !!card(x).blocker||!!effectiveCard(x,s).blocker||x.g19Blocker!==undefined||
  !!x.g34Grants?.some(g=>g.blocker&&activeTurnGrant(s,g))||p>=0&&
  !!extra.six.grantAuras(s,p,x,{...card(x),blocker:false}).blocker;
}
function blockerAttackFreedom1675(s,p,x,allowFresh=false){
 return !x.sealed&&!x.faceDown&&isCreature(s,x)&&
  s.players[p].battle.some(y=>{if(y.sealed||y.faceDown||!isCreature(s,y))return false;const rule=effectiveCard(y,s);if(!rule.g1675BlockerAttacks)return false;const c=effectiveCard(x,s);return !rule.g2382RetainSickness||x.entered<s.turn||c.speedAttacker||isEvolution(x)||x.g1085AwakenedTurn===s.turn||c.g1367Super||allowFresh;})&&
  blockerAbility1675(s,p,x);
}
function canPlaceAbove2275(s,x){
 return !s.players.some(p=>p.battle.includes(x))||!effectiveCard(x,s).g2275NoAbove;
}
function matchesEvolution(base,condition,context,evolving){
 if(!canPlaceAbove2275(context,base))return false;
 if(condition.g1428Gr)return !base.sealed&&!base.faceDown&&isCreature(context,base)&&!!card(base).gr;
 if(condition.nameExcludes)return !base.sealed&&!base.faceDown&&isCreature(context,base)&&!extra.six.battleNames1664(context,base).some(name=>name.includes(condition.nameExcludes));
 if(condition.g1936Text)return isCreature(context,base)&&String(card(base).text||'').split('【呪文面】')[0].includes(condition.g1936Text);
 if(condition.g853Soul)return !base.sealed&&!base.faceDown&&isCreature(context,base)&&extra.six.hasSoul(card(base),condition.g853Soul);
 const phoenixBase=context.players.some(p=>p.battle.includes(base))&&!!evolving&&String(evolving.race).includes('フェニックス')&&!base.sealed&&!base.faceDown&&!abilitiesIgnored(context,base)&&(!!effectiveCard(base,context).g1863PhoenixBase||effectiveCard(base,context).g404Inherited?.some(r=>r.grants.g1863PhoenixBase));
 const c=effectiveCard(base,context),races=String(c.race).split('/'),owner=context.players.findIndex(p=>p.battle.includes(base)),anyRace=owner>=0&&(phoenixBase||!!c.g293AnyEvolutionRace||extra.samuraiEvolutionRace(context,owner,base)),anyCivilization=owner>=0&&(phoenixBase||!!c.g1613AnyEvolutionCivilization||c.type==='gear'&&c.g1725AnyGearEvolutionCivilization&&!abilitiesIgnored(context,base)||isCreature(context,base)&&context.players[owner].battle.some(x=>!x.sealed&&isCreature(context,x)&&effectiveCard(x,context).g1614EvolutionCivilizations));
 if(condition.g1806CurrentCost!==undefined)return costValue(c)===condition.g1806CurrentCost;
 if(condition.nameIncludes)return isCreature(context,base)&&
  [c.name,...(c.additionalNames||[])].some(name=>name.includes(condition.nameIncludes));
 if(condition.creature)return isCreature(context,base)||!base.sealed&&!base.faceDown&&!abilitiesIgnored(context,base)&&!!c.shinkalize;if(condition.nonEvolution&&isEvolution(base))return false;if(condition.evolution)return isEvolution(base)&&(!condition.civilization||anyCivilization||civilizations(c).includes(condition.civilization));
 if(condition.ultimate)return !!card(base).ultimateEvolution;
 if(condition.all)return condition.all.every(x=>matchesEvolution(base,x,context,evolving));
 if(condition.any)return condition.any.some(x=>matchesEvolution(base,x,context,evolving));
 if(condition.race)return anyRace||races.some(r=>r.includes(condition.race));
 if(condition.category)return (anyRace||races.some(r=>r.includes(condition.category)))&&(!condition.civilization||anyCivilization||civilizations(c).includes(condition.civilization));
 if(condition.civilization)return anyCivilization||civilizations(c).includes(condition.civilization);
 if(condition.colorless)return civilizations(c).length===0;
 if(condition.multicolor)return civilizations(c).length>1;
 if(condition.blocker)return blockerAbility1675(context,owner,base);
 return false;
}
export function ultraBases(s,p,c){return s.players[p].battle.filter(x=>isCreature(s,x)&&!isEvolution(x)&&(effectiveCard(x,s).g293AnyEvolutionRace||extra.samuraiEvolutionRace(s,p,x)||/コマンド|ドラゴン/.test(String(effectiveCard(x,s).race))));}
function graveNeoBases1351(s,p,c){
 return c.g1351GraveNeo&&canMoveZone(s,p,'grave')?s.players[p].grave.filter(x=>
  x.uid!==c.executionUid&&card(x).type==='creature'&&matchesEvolution(x,c.neoEvolution,s,c)):[];
}
export function evolutionBases(s,p,c,options={}){if(c.g1725GearEvolution)return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&card(x).type==='gear'&&matchesEvolution(x,c.evolution,s,c));if(c.g1351GraveNeo)return [
 ...s.players[p].battle.filter(x=>isCreature(s,x)&&matchesEvolution(x,c.neoEvolution,s,c)),
 ...graveNeoBases1351(s,p,c)
];if(c.g45MDeck)return s.players[p].deck.slice(0,1);if(extra.phoenix.complex(s,p,c))return extra.phoenix.bases(s,p,c,options);if(c.ultraEvolution){const list=ultraBases(s,p,c);return list.reduce((n,x)=>n+costValue(effectiveCard(x,s)),0)>=c.ultraEvolution?list:[];}const condition=c.evolution||c.neoEvolution;if(c.manaEvolution&&!canMoveZone(s,p,'mana'))return[];if(c.graveEvolution&&!canMoveZone(s,p,'grave'))return[];if(c.manaEvolution)return s.players[p].mana.filter(x=>!x.faceDown&&card(x).type==='creature'&&matchesEvolution(x,condition,s,c)&&!(s.players[p].g34ManaHeld||[]).includes(x.uid)&&!(s.players[p].g20Holding||[]).includes(x));if(c.graveEvolution)return s.players[p].grave.filter(x=>card(x).type==='creature');return condition?s.players[p].battle.filter(x=>(isCreature(s,x)||card(x).shinkalize)&&matchesEvolution(x,condition,s,c)):[];}
export function isEvolution(inst){if(inst.g1357Copies?.length&&!inst.sealed&&!inst.faceDown)return inst.g1357Copies.at(-1).evolution;return !!(!inst.sealed&&!inst.faceDown&&inst.godLinks?.some(x=>isEvolution(x))||card(inst).g45MDeck||card(inst).g50ForbiddenEvolution||card(inst).g48HandEvolution&&inst.under?.length||card(inst).sMax||card(inst).evolution||(card(inst).neoEvolution&&inst.under?.length));}
export function selfTriggersStopped(s,p){return s.players[1-p].battle.some(x=>effectiveCard(x,s).stopSelfEntryAttack&&isEvolution(x));}
function smallEntrySilence2333(s,p,inst){
 if(!isCreature(s,inst)||power(inst,false,s)>=12000)return null;
 return s.players[1-p].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&isEvolution(x)&&effectiveCard(x,s).g2333SmallEntrySilence);
}
function fixedPower1111(x,s){
 return (x.powerModifiers||[]).find(m=>m.fixedPower!==undefined&&
  (!s||m.spellCost===undefined||!spellIgnored(s,{type:'spell',cost:m.spellCost,spellSource:m.spellSource})))?.fixedPower;
}
function drakeSources2038(s,x,data=null){
 if(!s||x.sealed||x.faceDown)return 0;
 const c=data||effectiveCard(x,s,true);if(!String(c.race||'').split('/').includes('ティラノ・ドレイク'))return 0;
 const owner=s.players.findIndex(p=>p.battle.some(y=>y.uid===x.uid));if(owner<0||!isCreature(s,x))return 0;
 return s.players[owner].battle.filter(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s,true).g2038Drake).length;
}
function powerMultiplier1147(x,s=null,data=null){
 const owner=s&&isEvolution(x)?s.players.findIndex(p=>p.battle.some(y=>y.uid===x.uid)):-1;
 const evolutionSources=owner>=0?s.players[owner].battle.filter(y=>
  (card(y).g2333EvolutionPowerDouble||y.g393JCopies?.length)&&!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s,true).g2333EvolutionPowerDouble).length:0;
 const axeSources=s?s.players.flatMap(p=>p.battle).filter(y=>!y.sealed&&!y.faceDown&&card(y).type==='weapon'&&card(y).g2388Axe&&y.weaponTo?.uid===x.uid&&y.weaponTo.incarnation===(x.incarnation||0)&&!abilitiesIgnored(s,y)).length:0;
 return (s?extra.samuraiPowerMultiplier(s,x)*2**(drakeSources2038(s,x,data)+evolutionSources+axeSources):1)*(x.powerModifiers||[]).reduce((factor,m)=>factor*(m.multiplier??1),1);
}
export function power(c,attacking=false,context=null){
 if(context&&c.g393JZero?.turn===context.turn)return 0;
 const fixed=fixedPower1111(c,context);
 if(fixed!==undefined)return fixed;
 const modifiers=(c.powerModifiers||[]).filter(x=>(!x.attackOnly||attacking)&&(!x.grantedAbility||!context||!abilitiesIgnored(context,c))&&(x.spellCost===undefined||!spellIgnored(context,{type:'spell',cost:x.spellCost,spellSource:x.spellSource})));if(modifiers.some(x=>x.amount==='-infinity'))return -Infinity;if(modifiers.some(x=>x.amount==='∞'))return Infinity;
 if(attacking&&effectiveCard(c,context,true).g1470InfiniteAttacker)return Infinity;
 const data=effectiveCard(c,context,true),owner=data.ownTurnBonus&&context?context.players.findIndex(p=>p.battle.some(x=>x.uid===c.uid)):-1;
 const writtenOwner=data.g2334LargestEnemyPrintedPower&&context?context.players.findIndex(p=>p.battle.some(x=>x.uid===c.uid)):-1;
 const writtenPowers=writtenOwner>=0?context.players[1-writtenOwner].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(context,x)).map(x=>{
  const d=card(x),values=[d.power,...(d.hyper?[d.hyper.power]:[])].map(p=>p==='∞'?Infinity:parseInt(p,10)).filter(p=>!Number.isNaN(p));
  return values.length?Math.max(...values):0;
 }):[];
 const writtenBonus=writtenPowers.length?Math.max(...writtenPowers):0;
 const darkOwner=context&&data.g137DarkAllyPower?context.players.findIndex(p=>p.battle.some(x=>x.uid===c.uid)):-1,darkAllies=darkOwner>=0?context.players[darkOwner].battle.filter(x=>x.uid!==c.uid&&!x.sealed&&isCreature(context,x)&&civilizations(effectiveCard(x,context,true)).includes('闇')).length:0;
 const gobaOwner=context&&data.g155Goba?context.players.findIndex(p=>p.battle.some(x=>x.uid===c.uid)):-1,gobaBonus=gobaOwner>=0&&context.players[gobaOwner].battle.some(x=>!x.sealed&&isCreature(context,x)&&String(effectiveCard(x,context,true).race).includes('ティラノ・ドレイク'))?2000:0;
 const graveFireCopies=attacking&&context?Number(!!data.g29GraveFire)+(data.g995GraveFire
  ?(c.g34Grants||[]).filter(g=>g.g995GraveFire&&activeTurnGrant(context,g)).length:0):0;
 const graveFireBonus=graveFireCopies?context.players.find(p=>p.battle.some(x=>x.uid===c.uid))
  ?.grave.filter(x=>playFaces(card(x)).some(f=>civilizations(f).includes('火'))).length*1000*graveFireCopies||0:0;
 const tappedAllyPower=attacking&&context&&data.g1246TappedAllyPower
  ?(context.players.find(p=>p.battle.some(x=>x.uid===c.uid))?.battle||[])
   .filter(x=>x.uid!==c.uid&&x.tapped&&!x.sealed&&isCreature(context,x))
   .reduce((total,x)=>total+power(x,false,context),0)
  :0;
 return powerMultiplier1147(c,context,data)*(tappedAllyPower+(context&&poweredBlockerActive(context,c)?(data.g209PoweredBlocker||0)+blockPower570(context,c,data):0)+numeric(data.power)+writtenBonus+(data.g2322PowerBonus||0)+(context?extra.six.countPower(context,c,data,attacking):0)+(context?extra.six.auraPower(context,c,data,attacking):0)+(context&&data.type==='creature'?extra.shieldPhoto.powerModifier(context,c,data):0)+darkAllies*1000+gobaBonus+(context?extra.utilityLightControl.power(context,c,data):0)+(context?extra.lionelPower(context,context.players.findIndex(p=>p.battle.some(x=>x.uid===c.uid)),c):0)+(context?extra.samuraiPower(context,context.players.findIndex(p=>p.battle.some(x=>x.uid===c.uid)),c,data):0)+modifiers.reduce((n,x)=>n+(x.g1939TappedMana!==undefined&&context?context.players[x.g1939TappedMana].mana.filter(y=>y.tapped).length*1000:x.g561DarkMana!==undefined&&context?context.players[x.g561DarkMana].mana.filter(y=>!y.faceDown&&manaColors(card(y),context,x.g561DarkMana).includes('闇')).length*1000:x.amount),0)+(attacking?(data.attackBonus||0)+(c.buff||0)-(c.buffSources||[]).filter(x=>spellIgnored(context,{type:'spell',cost:x.cost,spellSource:x.spellSource})).reduce((n,x)=>n+x.amount,0):0)+graveFireBonus+(owner>=0&&context.active===owner?data.ownTurnBonus:0));
}
// Called only while a library card is publicly revealed (official QA48920).
export function revealedPower(x,s){return card(x).g321Katsu&&s.players.some(p=>p.deck.some(y=>y.uid===x.uid))?Infinity:power(x,false,s);}
// Conditional power against a particular opponent does not affect power outside that battle.
function huntingPower(x,s){if(!s||!effectiveCard(x,s).g166Hunting)return 0;const p=s.players.findIndex(p=>p.battle.some(y=>y.uid===x.uid));return p<0?0:s.players[p].battle.filter(y=>!y.sealed&&isCreature(s,y)&&String(effectiveCard(y,s).race).includes('ハンター')).length*1000*(effectiveCard(x,s).g2135HuntingCount||1);}
// Conditional blocker bonuses apply after a block is declared, or in an explicit block preview.
function blockPower570(s,x,c,y=null){
 const r=c.g570BlockPower;
 if(!s||!r||x.sealed)return 0;
 const p=s.players.findIndex(v=>v.battle.some(z=>z.uid===x.uid));
 if(p<0||r.shieldsMax!==undefined&&s.players[p].shields.length>r.shieldsMax||r.evolution&&!isEvolution(x))return 0;
 const opposing=s.players[1-p].battle;
 if(r.opponentHasEvolution&&!opposing.some(z=>!z.faceDown&&!z.sealed&&isCreature(s,z)&&isEvolution(z)))return 0;
 if(r.opponentNonEvolution){
  y??=opposing.find(z=>z.uid===s.attack?.attacker);
  if(!y||!isCreature(s,y)||isEvolution(y))return 0;
 }
 return r.amount;
}
function powerForAuraBreaker1352(s,x){return power(x,x.uid===s.attack?.attacker,s);}
function poweredBlockerActive(s,x){
 const paused=s?.battleResolution?.g1237Compare?.blocker??s?.battleResolution?.g1237Blocker;
 return !!(paused?.uid===x.uid&&(x.incarnation||0)===paused.incarnation||
  s?.attack&&s.attack.g209BlockingUid===x.uid&&(s.attack.target===x.uid||s.attack.stage==='blockedEffects'&&s.attack.blockUid===x.uid));
}
function battleBasePower(x,attacking,s,y=null,blocking=false){const c=effectiveCard(x,s);if(c.g321Katsu)return Infinity;return power(x,attacking,s)+powerMultiplier1147(x,s)*(huntingPower(x,s)+(c.g38BattleBonus||0)+extra.six.battlePower209(s,x,y,c)+extra.six.battleRacePower1875(s,x,y)+extra.samuraiBattlePower(s,x,y)+extra.six.battlePower446(s,x)+extra.six.battleAuraPower466(s,x,c)+(blocking&&!poweredBlockerActive(s,x)?(c.g209PoweredBlocker||0)+blockPower570(s,x,c,y):0));}
function costBattle2335(s){return s.players.some(own=>own.battle.some(x=>card(x).g2335CostBattle&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2335CostBattle));}
// Battle-only multipliers apply after every additive/subtractive battle modifier (QA40267).
function battleMultiplier2291(x,s){
 if(!s||fixedPower1111(x,s)!==undefined)return 1;
 const p=s.players.findIndex(own=>own.battle.includes(x));
 return p<0?1:2**s.players[p].battle.filter(source=>!source.sealed&&!source.faceDown&&isCreature(s,source)&&card(source).g2291BattleDoubleAura&&!abilitiesIgnored(s,source)).length;
}
export function matchupPower(x,y,attacking=false,s=null,otherAttacking=y?.uid===s?.attack?.attacker,blocking=false,battleReduced=false){
 const fixed=fixedPower1111(x,s);if(fixed!==undefined)return fixed;
 const c=effectiveCard(x,s),factor=battleMultiplier2291(x,s)*(c.g2383VsMulticolorTriple&&y&&civilizations(effectiveCard(y,s)).length>1?3:1),other=y&&(c.g116FireBattleBonus||c.g118LargeBattleBonus)?effectiveCard(y,s):null;
 const fire=c.g116FireBattleBonus&&other&&civilizations(other).includes('火')?c.g116FireBattleBonus*powerMultiplier1147(x,s):0;
 const ownBase=battleBasePower(x,attacking,s,y,blocking);
 const otherPower=c.g118LargeBattleBonus&&other?(battleBasePower(y,otherAttacking,s,x)+(other.g116FireBattleBonus&&civilizations(c).includes('火')?other.g116FireBattleBonus*powerMultiplier1147(y,s):0)+(other.g118LargeBattleBonus&&(ownBase+fire)*factor>=12000?other.g118LargeBattleBonus*powerMultiplier1147(y,s):0))*battleMultiplier2291(y,s):0;
 return (ownBase+fire-(battleReduced?0:(y?effectiveCard(y,s).g1237BattleMinus||0:0))*powerMultiplier1147(x,s)+(c.g118LargeBattleBonus&&y&&otherPower>=12000?c.g118LargeBattleBonus*powerMultiplier1147(x,s):0))*factor;
}
function speedEntryAttackLocked(s,p,x,c){
 if(!c.speedAttacker||(x.originalEntryTurn??x.entered)!==s.turn)return false;
 const hasSource=player=>s.players[player].battle.some(y=>
  card(y).g1005SpeedEntryLock&&isCreature(s,y)&&!abilitiesIgnored(s,y));
 return hasSource(p)||hasSource(1-p)&&!s.players[p].battle.some(y=>effectiveCard(y,s).ignoreAttackLocks);
}
function finalForbiddenAttackLocked(s,p,definition){
 return !!finalForbiddenField(s,p)&&!/コマンド|イニシャルズ/.test(definition.race||'')&&!definition.name.includes('禁断');
}
function diamondPlayerAttack1331(s,p,x){
 if(x.sealed||x.faceDown||!s.extLimits?.length)return false;
 return s.extLimits.some(l=>l.kind==='g521Grant'&&l.grant.g1331Diamond&&l.who===p&&
  layers(x).some(y=>y.uid===l.ref.uid&&(y.incarnation||0)===l.ref.incarnation)&&
  !spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}));
}
function tappedEnemyAttackLock1739(s,p){
 return s.players[1-p].battle.some(x=>x.tapped&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1739TappedAttackLock);
}
// Koala Colonel also invalidates summoning sickness (QA_old35555). This is
// a continuous effect on the chosen creature, independent of its own abilities.
function diamondAllAttack2443(s,p,x){
 return !x.sealed&&!x.faceDown&&isCreature(s,x)&&(s.extLimits||[]).some(l=>
  l.kind==='g521Grant'&&l.active!==false&&l.grant.g2443DiamondAll&&
  layers(x).some(y=>y.uid===l.ref.uid&&(y.incarnation||0)===l.ref.incarnation));
}
// These spells remove attack prohibitions, but never the rules' summoning sickness.
// Portal's permission is restricted to attacks against the opposing player.
function attackFreedom1739(s,p,x,playerOnly=true){
 if(x.sealed||x.faceDown||!isCreature(s,x))return false;
 if(diamondAllAttack2443(s,p,x))return true;
 const c=effectiveCard(x,s);
 const ready=x.entered<s.turn||x.g1085AwakenedTurn===s.turn||c.g1367Super||c.speedAttacker||isEvolution(x)||
  (playerOnly?c.entryPlayerAttack||extra.abyssPlayer(s,x):c.machFighter);
 return !!ready&&(s.players[p].battle.some(y=>!y.sealed&&!y.faceDown&&effectiveCard(y,s).g1863AttackFreedomAura)||!!c.g1739AttackFreedom&&(playerOnly||c.g1739AttackFreedom==='all')||!!c.g2529BlockerAttackFreedom&&!!c.blocker||!!s.extLimits?.some(l=>l.kind==='g521Grant'&&l.active!==false&&
  l.grant.g1739AttackFreedom&&(playerOnly||l.grant.g1739AttackFreedom==='all')&&
  layers(x).some(y=>y.uid===l.ref.uid&&(y.incarnation||0)===l.ref.incarnation)&&
  (l.spellCost===undefined||!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}))));
}
export function attackLocked(s,p,c){
 if(!s||!c||c.sealed)return false;
 if(attackFreedom1739(s,p,c)||attackFreedom1739(s,p,c,false))return false;
 if(isCreature(s,c)&&extra.samuraiNobleAttackLocked(s,p,c)&&!diamondPlayerAttack1331(s,p,c))return true;
 const data=effectiveCard(c,s);
 return data.type==='creature'&&!blockerAttackFreedom1675(s,p,c)&&!diamondPlayerAttack1331(s,p,c)&&(tappedEnemyAttackLock1739(s,p)||finalForbiddenAttackLocked(s,p,data)||extra.locked(s,p,c,'attack')||speedEntryAttackLocked(s,p,c,data));
}
export function canCreatureAttack(s,p,c){
 const rule=effectiveCard(c,s);
 const allowFresh=rule.g1182FreshTappedAttack&&c.entered===s.turn;
 return rule.type==='creature'&&!c.tapped&&(diamondPlayerAttack1331(s,p,c)||attackFreedom1739(s,p,c))||
  canAttack(s,p,c,allowFresh,rule)||!!(rule.g1226PlayerAttack&&!rule.noPlayerAttack&&
  canAttack(s,p,c,allowFresh,rule,true)&&canAttackPlayer(s,c,rule));
}
function canAttack(s,p,c,allowFresh=false,d=effectiveCard(c,s),ignoreOwnAttackLimit=false){if(!c.tapped&&attackFreedom1739(s,p,c,false))return true;if(tappedEnemyAttackLock1739(s,p)&&!blockerAttackFreedom1675(s,p,c))return false;if(extra.samuraiNobleAttackLocked(s,p,c))return false;if(!c.tapped&&blockerAttackFreedom1675(s,p,c,allowFresh))return true;return d.type==='creature'&&!extra.six.freshNonDragon2354(s,p,c,d)&&!(String(d.race||'').includes('ドラゴン')&&!s.players[p].battle.some(y=>effectiveCard(y,s).ignoreAttackLocks)&&s.players[1-p].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s).g1560OpponentDragonAttackLock))&&!finalForbiddenAttackLocked(s,p,d)&&!speedEntryAttackLocked(s,p,c,d)&&extra.history.canAttack(s,p,c)&&extra.six.fifteen.canAttack(s,p,c)&&extra.six.attackCostAvailable2129(s,p,c,d)&&(!d.g2099AttackTap2||s.players[p].battle.filter(x=>x.uid!==c.uid&&!x.tapped&&!x.sealed&&!x.faceDown&&isCreature(s,x)).length>=2)&&(!d.twoTappedAttack||s.players[p].battle.filter(x=>isCreature(s,x)&&x.tapped).length>=2)&&!c.tapped&&(!d.noAttack||ignoreOwnAttackLimit)&&(!d.needsBigAttack||s.g16BigAttack?.[p]===s.turn)&&!extra.locked(s,p,c,'attack')&&!extra.six.attackPower593(s,p,c,false)&&!(c.entered===s.turn&&s.players[1-p].battle.some(x=>{const guard=effectiveCard(x,s);return guard.stopEntryAttack||guard.g475StopNonEvolutionEntryAttack&&!isEvolution(c);})&&!s.players[p].battle.some(x=>effectiveCard(x,s).ignoreAttackLocks))&&(c.entered<s.turn||d.g1367Super||c.g1085AwakenedTurn===s.turn||d.speedAttacker||isEvolution(c)||d.machFighter||d.entryPlayerAttack||extra.abyssPlayer(s,c)||allowFresh);}
function canAttackPlayer(s,c,rule=effectiveCard(c,s)){
 const p=s.players.findIndex(x=>x.battle.some(y=>y.uid===c.uid));
 if(p>=0&&(blockerAttackFreedom1675(s,p,c)||attackFreedom1739(s,p,c)))return true;
 const requires=rule.g840PlayerAttackRequires;
 if(!rule.g1226PlayerAttack&&requires&&!extra.six.ownCondition(s,p,requires,c.uid))return false;
 const defenders=s.players[1-p].battle;
 const tappedGuard=defenders.some(x=>{
  const min=card(x).g780TappedPlayerGuard;
  return min&&!x.sealed&&effectiveCard(x,s).g780TappedPlayerGuard&&
   defenders.filter(y=>y.tapped&&!y.sealed&&isCreature(s,y)).length>=min;
 });
 const moonGuard=!s.players[1-p].shields.length&&defenders.some(x=>x.tapped&&!x.sealed&&effectiveCard(x,s).g830MoonGuard);
 const selfTappedGuard=defenders.some(x=>card(x).g1268TappedPlayerGuard&&x.tapped&&!x.sealed&&effectiveCard(x,s).g1268TappedPlayerGuard);
 const psychicGuard=rule.psychic&&defenders.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1734PsychicPlayerLock);
 const emptyShieldGuard=!s.players[1-p].shields.length&&defenders.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2293EmptyShieldGuard);
 const guarded=emptyShieldGuard||psychicGuard||tappedGuard||moonGuard||selfTappedGuard||s.extLimits?.some(l=>l.kind==='g750CannotAttackPlayer'&&l.player===1-p&&l.turn===s.turn&&(l.spellCost===undefined||!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource})));
 if(guarded&&!s.players[p].battle.some(x=>effectiveCard(x,s).ignoreAttackLocks))return false;
 return extra.photo160.canAttackPlayer(s,p,c)&&!extra.six.attackPower593(s,p,c,true)&&(s.players[p].battle.some(x=>effectiveCard(x,s).ignoreAttackLocks)||!s.players[1-p].battle.some(x=>effectiveCard(x,s).didaGuard&&power(c,false,s)<power(x,false,s)))&&!(c.entered===s.turn&&s.players[1-p].battle.some(x=>effectiveCard(x,s).gaia||effectiveCard(x,s).g40EntryPlayerStop)&&!s.players[p].battle.some(x=>effectiveCard(x,s).ignoreAttackLocks))&&(c.entered<s.turn||c.g1085AwakenedTurn===s.turn||rule.g1367Super||effectiveCard(c,s).speedAttacker||effectiveCard(c,s).entryPlayerAttack||extra.abyssPlayer(s,c)||isEvolution(c));
}
function unblockedNow(s,c){return effectiveCard(c,s).unblockable||c.unblocked&&(!c.unblockSpellCost||!spellIgnored(s,{type:'spell',cost:c.unblockSpellCost}));}
function targets(s,p,effect){
 const own=s.players[p],opp=s.players[1-p];let ts;
 if(['destroyBattleCard2','destroyBattleCard3'].includes(effect))ts=visibleBattleCards(s,1-p).flatMap(top=>layers(top).filter(x=>(x===top?[physicalBattleFace1355(top,x)]:playFaces(card(x))).some(c=>costValue(c)<=(effect==='destroyBattleCard2'?2:3))).map(x=>({player:1-p,uid:x.uid,cardId:card(x).id,topUid:top.uid})));
 else if(['buff','unblock'].includes(effect))ts=own.battle.filter(x=>isCreature(s,x)).map(x=>({player:p,uid:x.uid}));
 else if(['bounce','bounceOptional','bounceSmall','bounceBlockers'].includes(effect))ts=[p,1-p].flatMap(player=>s.players[player].battle.filter(x=>isCreature(s,x)).filter(x=>effect!=='bounceSmall'||card(x).cost<=6).map(x=>({player,uid:x.uid})));
 else ts=opp.battle.filter(x=>isCreature(s,x)).filter(x=>effect!=='destroyUntapped'||!x.tapped).filter(x=>effect!=='destroySmall'||power(x,x.uid===s.attack?.attacker,s)<=2000).map(x=>({player:1-p,uid:x.uid}));
 const rows=ts.filter(t=>extra.targetable(s,p,t.player,s.players[t.player].battle.find(x=>layers(x).some(y=>y.uid===t.uid))));
 return effect==='tapTwo'?rows:prioritizeGitaro1258(s,p,rows);
}
function prioritizeGitaro1258(s,p,rows){
 const legal=rows.flatMap(t=>{
  const x=s.players[t.player].battle.find(x=>x.uid===t.uid);
  return x?[[t,x]]:[];
 });
 if(!legal.some(([t,x])=>extra.forcedCreatureTarget(s,p,t.player,x)))return rows;
 return legal.filter(([t,x])=>extra.forcedCreatureTarget(s,p,t.player,x)).map(([t])=>t);
}
const paymentColors=x=>x.paymentColors??(x.paymentBird||x.paymentAllColors?['光','水','闇','火','自然']:manaCivilizations(card(x)));
// One distinct mana card per required civilization; five-color mana has value zero.
export function manaPayment(mana,c){
 const pool=mana.filter(x=>!x.tapped),colors=c.g568PaymentColors??civilizations(c),cost=costValue(c);
 // Radon requires a card from the mana zone to contribute to this payment (QA39626–39628).
 const zoneBit=c.requireZoneMana?1<<colors.length:0,goal=((1<<colors.length)-1)|zoneBit;
 if(zoneBit&&(!pool.some(x=>!x.paymentBird)||cost===0&&!colors.length))return null;
 const exact=mana.some(x=>x.paymentExact423),max=exact?Math.max(cost,2*colors.length):cost;
 if(pool.reduce((n,x)=>n+(x.paymentOptional2020?Math.max(2,x.paymentBase2020):(x.paymentValue??manaValue(card(x)))),0)<cost)return null;
 if(!zoneBit&&!pool.some(x=>x.paymentOptional2020)&&colors.length===1&&pool.every(x=>(x.paymentValue??manaValue(card(x)))===1)){const same=pool.find(x=>paymentColors(x).includes(colors[0]));return same?[same,...pool.filter(x=>x!==same).slice(0,Math.max(0,cost-1))].map(x=>x.uid):null;}
 let states=new Map([['0:0',{mask:0,amount:0,ids:[]}]]);
 for(const x of pool){const next=new Map(states),value=x.paymentValue??manaValue(card(x)),bits=[0,...colors.flatMap((v,i)=>paymentColors(x).includes(v)?[1<<i]:[])];
  for(const st of states.values())for(const bit of bits)for(const paidValue of x.paymentOptional2020?[value,x.paymentBase2020===value?2:x.paymentBase2020]:[value]){const amount=exact?st.amount+paidValue:Math.min(cost,st.amount+paidValue);if(amount>max)continue;const mask=st.mask|bit|(!x.paymentBird&&(value>0||bit)?zoneBit:0),key=mask+':'+amount,ids=[...st.ids,x.uid],old=next.get(key);if(!old||ids.length<old.ids.length)next.set(key,{mask,amount,ids});}
  states=next;
 }
 return states.get(goal+':'+cost)?.ids||(exact&&cost<colors.length?[...states.values()].find(st=>st.mask===goal&&st.amount>cost&&st.ids.length===colors.length)?.ids:null)||null;
}
// Printed cost remains unchanged for all references, searches, and card details (201.2a).
export function summonCost(s,p,c){if(c.g2416ShieldAlternative&&!c.g2416Handled&&c.printedCost===undefined&&s.players[p].shields.length&&canMoveZone(s,p,'shields'))return Math.min(summonCost(s,p,{...c,g2416Handled:true}),summonCost(s,p,{...c,cost:c.g2416ShieldAlternative,printedCost:c.cost,g2416Handled:true}));if(!c.fixedPayment&&!c.g40PayNormally&&freeExecution2386(s,p,c))return 0;return Math.max(c.g568PaymentColors===undefined&&manaExecutionAllColors(s,p,c)?5:0,(c.g2441DashReduction>0||c.g2540DashReduction>0)&&!freeSpell(s,p,c)?2:0,baseSummonCost297(s,p,c));}
function evolutionBaseReduction1863(s,x,c){
 if(x.sealed||x.faceDown)return 0;
 const seedReduction=c.g1869SeedBaseReduction&&extra.six.matches(s,s.players.findIndex(p=>p.battle.includes(x)),x,{g295Tamaseed:true})?c.g1869SeedBaseReduction:0;
 if(abilitiesIgnored(s,x))return seedReduction;
 const current=effectiveCard(x,s),rules=[current.g1863EvolutionBaseReduction,...(current.g404Inherited||[]).map(r=>r.grants.g1863EvolutionBaseReduction)].filter(Boolean);
 return (card(x).g1239EvolutionBaseDiscount||0)+seedReduction+rules.reduce((n,r)=>n+(civilizations(c).includes(r.color)?r.amount:0),0);
}
function hasEvolutionBaseDiscount1239(s,p,c){
 return !!(c.evolution||c.neoEvolution||c.ultraEvolution)&&s.players[p].battle.some(
  x=>evolutionBaseReduction1863(s,x,c)>0);
}
// Quote eligible base choices when the choice changes the payment (QA41070).
function summonModes384(s,p,c){
 if(c.type==='aura'&&c.g1811AuraHost===undefined&&(c.g1811AuraReduction||csAuraHosts2252(s,p).length))return auraUseModes1811(s,p,c);
 if(c.type!=='creature'||c.g27BaseUid!==undefined||
  !c.neoEvolution&&!c.g1362SoulShift&&!hasEvolutionBaseDiscount1239(s,p,c))return [c];
 const bases=evolutionBases(s,p,c);
 if(c.g1362SoulShift&&c.g31Evolution?.variable)return bases.length?[{...c,g27BaseUid:bases.map(base=>base.uid)}]:[];
 const modes=bases.map(base=>({...c,g27BaseUid:base.uid}));
 if(c.neoEvolution)modes.unshift({...c,g27BaseUid:null});
 return modes;
}
function quotedSummonCost384(s,p,c){
 const modes=c.g1240DiscardReduction?payableSummonModes1240(s,p,c):summonModes384(s,p,c).filter(mode=>validMana(s,p,mode));
 return Math.min(...modes.map(mode=>summonCost(s,p,mode)));
}
function hasColorlessMana(s,p){
 return s.players[p].mana.some(x=>!manaColors(card(x),s,p).length);
}
function baseSummonCost297(s,p,c){
 c=executionCard(c);
 if(joeOrder1363(s)!==null)c=withoutCivilizations1363(c);
 if(c.fixedPayment)return c.type==='spell'&&costValue(c)>0&&extra.spellTax(s,p,c)===Infinity?Infinity:costValue(c)+buzzAdditional1411(c)+(c.g1439ExtraCost||0);
 if((freeSpell(s,p,c)||freeExecution2386(s,p,c))&&!c.g40PayNormally)return 0;
 if(tunePayment1411(s,p,c,effectiveCard,costValue))return 8+buzzAdditional1411(c)+(c.g1439ExtraCost||0);
 const handTax=(c.summonOrigin||'hand')==='hand'?(c.g653HandSummonTax||0):0;
 const handCountTax=c.g1136HandTax?s.players[p].hand.filter(x=>x.uid!==c.executionUid).length:0;
 const tax=(c.g1918ShieldTax?extra.six.shieldCount1918(s,p):0)+auraCost1431(s,p,c).tax+extra.spellTax(s,p,c)+handTax+handCountTax+buzzAdditional1411(c)+(c.g1439ExtraCost||0);
 if(s.players[1-p].battle.some(x=>effectiveCard(x,s).noCostReduction))return costValue(c)+tax;
 if(c.crossing)return Math.max(1,costValue(c)-extra.samuraiDiscount(s,p,c)-(c.g933CrossReduction||0));
 const reduce=c.type==='creature'&&((c.costReduction==='opponentMulticolorMana3'&&s.players[1-p].mana.some(x=>manaColors(card(x),s,p).length>1))||(c.costReduction==='ownFourDragonsMana3'&&s.players[p].mana.filter(x=>isDragon(card(x))).length>=4)||(c.costReduction==='ownFiveLightFireMana3'&&s.players[p].mana.filter(x=>manaColors(card(x),s,p).some(v=>v==='光'||v==='火')).length>=5));
 const gaia=c.type==='creature'&&numeric(c.printedCost??c.cost)>=10?s.players[p].battle.filter(x=>effectiveCard(x,s).gaia).length*4:0;
 const graveReduction=c.graveCreatureReduction?s.players[p].grave.filter(x=>card(x).type==='creature'&&!(c.summonOrigin==='grave'&&x.uid===c.executionUid)).length:c.graveEvolution?(c.graveBaseCount??s.players[p].grave.filter(x=>card(x).type==='creature').length-(c.summonOrigin==='grave'?1:0)):0;
 const creatureSympathy=c.g168Sympathy?s.players[p].battle.filter(x=>isCreature(s,x)).length:0;
 const base=c.g2326AllGraveReduction?Math.max(2,costValue(c)+tax-s.players.reduce((n,own)=>n+own.grave.length,0)):c.g29BT?Math.max(3,costValue(c)+tax-s.players.reduce((n,p)=>n+p.battle.filter(x=>isCreature(s,x)).length,0)):c.graveSpellReduction?Math.max(2,costValue(c)+tax-s.players[p].grave.filter(x=>playFaces(card(x)).some(c=>c.type==='spell')).length):extra.golgy.baseCost(s,p,c)+tax;
 const rupias=extra.utilityTop.rupias(s,p,c);
 const discount=extra.six.discount(s,p,c);
 const elementColors1603=c.g1603ElementColorDiscount?new Set(s.players[1-p].battle.filter(x=>!x.sealed&&!x.faceDown&&['creature','seed','field','gear','aura','duelist','artifact'].includes(card(x).type)).flatMap(x=>civilizations(effectiveCard(x,s,true)))).size*c.g1603ElementColorDiscount:0;
 const beforeMinimum=extra.six.floorCost500(s,p,c,base)-elementColors1603-(c.nemesis&&hasColorlessMana(s,p)?1:0)-2*rupias-(c.g40Reduction||0)-(c.g39Reduction||0)-discount.amount-extra.shieldPhoto.discount(s,p,c)-extra.phoenix.discount(s,p,c)-extra.mado.discount(s,p,c)-(c.g29Arc&&s.players[p].battle.some(x=>isCreature(s,x)&&String(effectiveCard(x,s).race).includes('アーマード'))?1:0)-(c.type==='creature'&&String(c.race).includes('ドラゴン')?s.players[p].battle.filter(x=>effectiveCard(x,s).g29Bird).length:0)-extra.golgy.discount(s,p,c)-extra.virideDiscount(s,p,c)-graveReduction-creatureSympathy-(c.madoMomo&&s.players[p].grave.filter(x=>card(x).type!=='creature').length>=4?90:0)-(c.type==='spell'?s.players[p].battle.filter(x=>effectiveCard(x,s).kurokami).length:0)-(c.opponentCreatureReduction?s.players[1-p].battle.filter(x=>!x.sealed&&isCreature(s,x)).length:0)-(c.manaSympathy?s.players[p].mana.length:0)-extra.abyssDiscount(s,p,c)-extra.samuraiDiscount(s,p,c)-extra.giantDiscount(s,p,c)-extra.hunterDiscount(s,p,c)-extra.armoredDiscount(s,p,c)-extra.magicDiscount(s,p,c)-extra.mechaDiscount(s,p,c)-extra.granDiscount(s,p,c)-(c.gio?c.gioRevealCount||0:0)-(c.gggReduction&&s.players[p].hand.length<=1?c.gggReduction:0)-extra.raceDiscount(s,p,c)-(c.type==='creature'?extra.nextDiscount(s,p):0)-(reduce?3:0)-gaia-(c.costReduction==='allCreatures'?s.players.reduce((n,p)=>n+p.battle.filter(x=>isCreature(s,x)).length,0):0)-(c.g2441DashReduction||0)-(c.g2540DashReduction||0);
 const baseUids=c.type==='creature'&&(c.evolution||c.neoEvolution||c.ultraEvolution||c.g1362SoulShift)?(Array.isArray(c.g27BaseUid)?c.g27BaseUid:[c.g27BaseUid]):[];
 const baseDiscount=s.players[p].battle.reduce((n,x)=>n+(baseUids.includes(x.uid)?evolutionBaseReduction1863(s,x,c):0),0);
 const soulShift=c.g1362SoulShift?s.players[p].battle.reduce((total,x)=>
  total+(!x.sealed&&baseUids.includes(x.uid)?costValue(effectiveCard(x,s)):0),0):0;
 const gearDiscount=extra.samuraiSummonDiscount932(s,p,c);
 const aura=extra.six.summonAuraDiscount290(s,p,c);
 const dddReduction=c.g28DDD?s.players[p].battle.reduce((n,x)=>n+
  (x.sealed?0:effectiveCard(x,s).g1064DDDDiscount||0),0):0;
 const once=extra.six.onceDiscount464(s,p,c);
 const turnUntap=s.g1285StartUntap;
 const startUntapReduction=c.g1285StartUntapReduction&&turnUntap?.turn===s.turn&&turnUntap.player===p
  ?Math.min(turnUntap.count,Math.max(0,base-2)):0;
 const zeroUseReduction=extra.six.useDiscount468(s,p,c,true);
 const auraHost1811=c.g1811AuraHost&&auraHost1352(s,p,c.g1811AuraHost);
 const attachedReduction1811=c.g1811AuraReduction&&auraHost1811&&attachedAuras1352(s,p,auraHost1811).length?c.g1811AuraReduction:0;
 const csReduction2252=c.g2252CSReduction&&auraHost1811&&csAuraHosts2252(s,p).some(x=>x.uid===auraHost1811.uid)?1:0;
 const laterReduction=(c.g2463Vivid?(c.g2463VividAmount??2*vividSources2463(s,p).length):0)+extra.six.frogDiscount2173(s,p,c)+attachedReduction1811+csReduction2252+auraCost1431(s,p,c).reduction+startUntapReduction+(c.g1269Reduction||0)+(c.g1240DiscardPaid||0)+baseDiscount+soulShift+dddReduction+extra.six.sympathyDiscount211(s,p,c)+extra.six.countDiscount212(s,p,c)+extra.six.conditionalDiscount261(s,p,c)+extra.utilityControl.firstSpellDiscount(s,p,c)+aura.amount+extra.six.firstSummonDiscount463(s,p,c)+once.summon+extra.six.spellDiscount467(s,p,c)+extra.six.useDiscount468(s,p,c)+extra.six.revealDiscount470(s,p,c)+extra.six.revealDiscount2583(s,p,c)+extra.six.untapDiscount472(s,p,c);
 // QA34383 / QA37790: a mandatory minimum survives every other reduction.
 const mandatoryMinimum=Math.max(rupias||c.graveSpellReduction||c.g2326AllGraveReduction?2:0,extra.six.minimumExtraCost2532(s,p,c),extra.six.minimumDestroyCost2533(s,p,c));
 const applyExecutionReduction=total=>Math.max(mandatoryMinimum,total>1?Math.max(1,total-once.execution):total);
 // A printed zero costs nothing until a reduction with a positive minimum applies (QA40378).
 if(costValue(c)===0&&base===0&&beforeMinimum===0&&laterReduction===0&&!gearDiscount)return 0;
 // A minimum from another applied reduction still applies (QA39980).
 if(aura.zeroAmount+discount.zeroAmount+zeroUseReduction>0&&beforeMinimum+discount.zeroAmount===base&&laterReduction===aura.zeroAmount+zeroUseReduction&&!gearDiscount)
  return applyExecutionReduction(Math.max(0,beforeMinimum-aura.zeroAmount-zeroUseReduction));
 const reduced=Math.max(rupias||c.graveSpellReduction||c.g2326AllGraveReduction?2:1,beforeMinimum-gearDiscount);
 const total=Math.max(mandatoryMinimum,c.g2098DiscardCost&&c.g1240DiscardPaid>0?2:c.g212CountDiscount?.minimum===0&&!gearDiscount&&!dddReduction&&!baseDiscount?0:1,reduced-laterReduction);
 return extra.shieldPhoto.minimumCost1759(s,p,c,applyExecutionReduction(total));
}
// These printed color-granting abilities do not depend on creature power or stealth.
// Reading them without decorating the whole board avoids a cycle through stealth.
function allManaColors(s,p,joe=joeOrder1363(s)){
 return s.players[p].battle.some(x=>!x.sealed&&(card(x).casablanca||card(x).g51Courtney)&&
  colorEffectAfter1363(joe,x)&&!abilitiesIgnored(s,x));
}
const fullManaColors=['光','水','闇','火','自然'];
function twinManaColors(s,p,joe=joeOrder1363(s)){
 return s.players[p].battle.some(x=>card(x).g972TwinManaColors&&colorEffectAfter1363(joe,x)&&!abilitiesIgnored(s,x));
}
function raceManaColors(s,p,c,joe=joeOrder1363(s)){
 const races=playFaces(c).flatMap(face=>String(face.race||'').split('/'));
 return s.players[p].battle.some(x=>!x.sealed&&races.includes(card(x).g1114ManaRace)&&colorEffectAfter1363(joe,x)&&
  effectiveCard(x,s).g1114ManaRace);
}
function manaExecutionAllColors(s,p,c){
 return c.summonOrigin==='mana'&&(c.type==='creature'&&allManaColors(s,p)||
  !!c.id&&!!card(c.id)?.spellFace&&twinManaColors(s,p)||raceManaColors(s,p,card(c.id)||c));
}
function natureManaColors1261(s,p,c){
 const printed=manaCivilizations(c);
 if(!printed.includes('自然')||!s.players[p].battle.some(x=>
  card(x).g1261NatureManaColors&&!x.faceDown&&!abilitiesIgnored(s,x)))return printed;
 return [...new Set([...printed,'光','火'])];
}
// Only the owner's face-down mana gain civilizations from crystal armour.
function crystalManaColors1822(s,p,joe=joeOrder1363(s)){
 const own=s.players[p],count=own.mana.filter(x=>x.faceDown).length;
 return own.battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1822CrystalManaColors!==undefined&&
  count>=card(x).g1822CrystalManaColors&&colorEffectAfter1363(joe,x)&&!abilitiesIgnored(s,x));
}
function snapshotManaColors2186(s,p,c,joe=joeOrder1363(s)){
 const r=c.g2186ManaColors;return !!r&&r.turn===s.turn&&colorEffectAfter1363(joe,r)&&s.players[p].mana.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
}
export function manaColors(c,s=null,p=null,forPower=false){
 if(!s||p===null||c===SEAL_CARD)return manaCivilizations(c);
 if(c===FACE_DOWN||c.id===FACE_DOWN.id)return snapshotManaColors2186(s,p,c)||crystalManaColors1822(s,p)||allManaColors(s,p)?[...fullManaColors]:[];
 const joe=joeOrder1363(s);
 if(snapshotManaColors2186(s,p,c,joe)||allManaColors(s,p,joe)||c.spellFace&&twinManaColors(s,p,joe)||raceManaColors(s,p,c,joe))return [...fullManaColors];
 return joe===null?natureManaColors1261(s,p,c):[];
}
export function paymentPool(s,p,exclude=[],c=null){
 if(c?.g2292Paid)exclude=[...exclude,...c.g2292Paid.selected];
 const extraColors2295=extra.extra2295.allMana(s,p,c)||String(c?.race||'').split('/').includes('ジョーカーズ')&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2424JokerPaymentColors);
 const fairy=extra.six.manaValue1282(s,p);
 const optionalMana=s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)).map(x=>effectiveCard(x,s).g2020OptionalMana).filter(Boolean);
 if(s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2062MultiMana)))optionalMana.push('multicolor2062');
 const jackMana2062=s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2062JackMana);
 const origin=!fairy&&(c?.type==='creature'&&(c.g423OriginMana||c.g2190GodManaDouble||c.g2352GodManaTriple)||c?.type==='spell'&&c.g826OriginSpellMana);
 const joe=joeOrder1363(s);
 const crystal=c?.g434CrystalSoul,all=s.players[p].battle.some(x=>
  colorEffectAfter1363(joe,x)&&(effectiveCard(x,s).casablanca||effectiveCard(x,s).g51Courtney)||
  String(c?.race).includes('生徒会組')&&effectiveCard(x,s).g28Gyai);
 // Printed mana stays unchanged. Crystal Soul applies only to face-down mana
 // for this payment, and overrides a prior zero-mana effect (official Q&A 45912).
 const summonColors=c?.type==='creature'&&!c.crossing&&s.players[p].battle.some(x=>
  !x.sealed&&!x.faceDown&&card(x).g1237SummonManaColors&&isCreature(s,x)&&effectiveCard(x,s).g1237SummonManaColors);
 const twins=twinManaColors(s,p),colorlessOnly=c?.type==='creature'&&c.g1039ColorlessPayment;
 const paymentType=c;
 const liberaSpellColors=paymentType?.type==='spell'&&!paymentType.crossing&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&colorEffectAfter1363(joe,x)&&effectiveCard(x,s).g2564ColorlessSpellMana);
 const mana=s.players[p].mana.filter(x=>!colorlessOnly||!manaColors(card(x),s,p).length);
 return [...mana.map(x=>{
  const c=card(x),zero=zeroManaValue(s,p,x),one=extra.six.multiManaOne2243(s,p,x),value=zero?0:fairy?2:one?1:manaValue(c),boost=crystal&&x.faceDown;
  const double=origin&&value===1&&(paymentType?.g2190GodManaDouble||paymentType?.g2352GodManaTriple?!x.faceDown&&String(c.race||'').includes('ゴッド'):String(c.race||'').split('/').includes('オリジン'));
  const jokerPayment=!x.faceDown&&c.g1324JokerMana&&
   paymentType?.type==='creature'&&String(paymentType.race).includes('ジョーカーズ');
  const anyColor=liberaSpellColors&&(x.faceDown||!manaCivilizations(c).length)||extraColors2295||snapshotManaColors2186(s,p,c,joe)||all||summonColors||x.faceDown&&crystalManaColors1822(s,p,joe)||twins&&c.spellFace||jokerPayment||!x.faceDown&&raceManaColors(s,p,c);
  const colors=x.faceDown||anyColor?null:joe===null?natureManaColors1261(s,p,c):[];
  const changedColors=colors&&(joe!==null||colors.length>manaCivilizations(c).length);
  const dragonDouble=paymentType?.type==='creature'&&!paymentType.crossing&&paymentType.g2239DragonManaDouble&&!x.faceDown&&value===1&&String(c.race||'').includes('ドラゴン');
  const base=boost?crystal:double?(paymentType?.g2352GodManaTriple?3:2):value,optional=dragonDouble||!c.forbiddenCore&&!c.startCard&&!c.ritual&&!c.psychic&&!c.dragheart&&optionalMana.some(mode=>mode==='firstSpell2558'?paymentType?.type==='spell'&&!paymentType.crossing&&s.g2558SpellManaTurn?.[p]!==s.turn:mode==='spell2222'?paymentType?.type==='spell'&&!paymentType.crossing:mode==='all'||(mode==='multicolor2062'?manaColors(c,s,p).length>1:!manaColors(c,s,p).length))&&base!==2;
  return one||zero||fairy||origin||crystal||anyColor||changedColors||optional?{...x,
   ...(changedColors?{paymentColors:colors}:{}),
   ...(one||zero||fairy||double||boost||optional?{paymentValue:optional?Math.max(2,base):base}:{}),
   ...(optional?{paymentOptional2020:true,paymentBase2020:base}:{}),
   ...(fairy?{paymentFairy1282:true}:{}),
   ...(origin?{paymentExact423:true}:{}),...(crystal?{paymentCrystal434:true}:{}),
   ...(anyColor?{paymentAllColors:true}:{})
  }:x;
 }),...s.players[p].battle.flatMap(x=>{
  if(colorlessOnly)return [];
  const data=effectiveCard(x,s);
  // Jack grants a permission to the player, including for ignored recipients.
  const jack=jackMana2062&&!x.sealed&&!x.faceDown&&isCreature(s,x);
  if(!data.manaBird&&!jack)return [];
  return [{...x,paymentBird:true,...(data.manaBird==='ownColors'||jack&&!data.manaBird?{paymentColors:civilizations(data)}:{}),...(jack?{paymentValue:1}:{}),
   ...(origin?{paymentExact423:true}:{}),...(crystal?{paymentCrystal434:true}:{})}];
 })].filter(x=>!exclude.includes(x.uid));
}
function freeExecution2386(s,p,c){
 if(c.fixedPayment||c.g40PayNormally||!['creature','spell'].includes(c.type)||!civilizations(c).includes('水'))return false;
 const h=c.type==='creature'?s.g463Summons?.[p]:s.g2386WaterSpells?.[p],used=h?.turn===s.turn?(c.type==='creature'?h.colors?.['水']||0:h.n):0;
 return !used&&s.players[p].battle.some(x=>(card(x).g2386QED||x.g393JCopies?.length||x.g34Grants?.some(g=>g.g2386QED))&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2386QED)&&canExecuteUnpaid(s,p,c);
}
function freeSpell(s,p,c){return !unpaidExecutionBlocked1358(s,p,c)&&c.type==='spell'&&(freeExecution2386(s,p,c)||c.g261Free&&extra.six.ownCondition(s,p,c.g261Free.filter)||s.players[p].battle.some(x=>card(x).g40Acashic&&!abilitiesIgnored(s,x)));}
function freeSpellReason(s,p,c){return freeExecution2386(s,p,c)?'龍素王 Q.E.D.':c.g261Free&&extra.six.ownCondition(s,p,c.g261Free.filter)?c.g261Free.label:'アカシック3';}
// A card still has its mana-zone civilizations while its cost is being paid (official 31410).
function paymentCard297(s,p,c){
 c=executionCard(c);
 const joe=joeOrder1363(s);
 if(joe!==null){
  c=withoutCivilizations1363(c);
  if(c.summonOrigin==='mana'&&!c.fixedPayment&&c.g568PaymentColors===undefined){
   const original=printedCard1363(c.id)||c;
   const colors=manaColors(original,s,p);
   if(colors.length)c={...c,civilizations:colors};
  }
  return c;
 }
 if(c.summonOrigin!=='mana')return c;
 if(manaExecutionAllColors(s,p,c))return {...c,civilizations:[...fullManaColors]};
 const colors=natureManaColors1261(s,p,card(c.id)||c);
 return colors.length>manaCivilizations(card(c.id)||c).length?{...c,civilizations:colors}:c;
}
const discardReduction2048=(s,p,c)=>c.g2098DiscardCost?Math.max(0,...discardCandidates1240(s,p,c).flatMap(x=>playFaces(card(x)).map(f=>Math.min(Number.MAX_SAFE_INTEGER,costValue(f))))):c.g2048Mgg?2*((s.g1235Discards?.[p]?.turn===s.turn?s.g1235Discards[p].n:0)+Number(discardCandidates1240(s,p,c).some(x=>!card(x).carolReturns||!carolReturns(s,p,x)||rawSixNamed(s,x)))):c.g1240DiscardReduction;
function discardCandidates1240(s,p,c){
 if(!c.g1240DiscardReduction||c.fixedPayment||c.g1240DiscardPaid!==undefined)return [];
 const hand=s.players[p].hand,source=(s.players[p][c.summonOrigin||'hand']||[])
  .find(x=>c.executionUid?x.uid===c.executionUid:x.cardId===c.id);
 if(!source||rawSixNamed(s,source)||s.players[1-p].battle.some(x=>effectiveCard(x,s).noCostReduction))return [];
 return hand.filter(x=>x.uid!==source.uid);
}
function zeroManaCost1358(c,cost){
 return cost===0&&!(c.g568PaymentColors??civilizations(c)).length;
}
function affordableSummonMode(s,p,mode){
 return manaPayment(paymentPool(s,p,[],mode),{...mode,cost:summonCost(s,p,mode),requireZoneMana:needsZoneMana1359(s,p,mode)})!==null;
}
function payableSummonModes1240(s,p,c){
 c=paymentCard297(s,p,c);
 const modes=summonModes384(s,p,c);
 return modes.flatMap(mode=>{
  if(mode.g1858DiscardMax){const n=Math.min(mode.g1858DiscardMax,discardCandidates1240(s,p,mode).length);return [mode,...Array.from({length:n},(_,i)=>({...mode,g1240DiscardPaid:(i+1)*mode.g1240DiscardReduction}))].filter(m=>affordableSummonMode(s,p,m));}
  const paid=discardCandidates1240(s,p,mode).length>=(mode.g1700DiscardCount||1)?{...mode,g1240DiscardPaid:discardReduction2048(s,p,mode)}:null;
  return [...(affordableSummonMode(s,p,mode)?[mode]:[]),...(paid&&affordableSummonMode(s,p,paid)?[paid]:[])];
 });
}
function validMana(s,p,c){
 if(c.g2269Curry&&!c.g2269Normal&&extra.six.curryAlternative2269(s,p,c))return true;
 if(c.g1240DiscardReduction)return payableSummonModes1240(s,p,c).length>0;
 c=paymentCard297(s,p,c);
 if((freeSpell(s,p,c)||freeExecution2386(s,p,c))&&!c.g40PayNormally)return true;
 return summonModes384(s,p,c).some(mode=>affordableSummonMode(s,p,mode));
}
class DeckSelectionRequired1365 extends Error{constructor(request){super('山札移動の置換を選んでください');this.request=request;}}
class DrawSelectionRequired extends Error{constructor(request){super('ドローの置換を選んでください');this.request=request;}}
class ManaSelectionRequired extends Error{constructor(request){super('支払うマナを選んでください');this.request=request;}}
export function manaSelectionStatus(d){
 const selected=d.pool.filter(x=>d.selected.includes(x.uid)),amount=selected.reduce((n,x)=>n+(x.paymentValue??manaValue(card(x))),0),colors=d.colors;
 // A multicolor physical card can satisfy only one required civilization.
 const zoneBit=d.requireZoneMana?1<<colors.length:0,goal=((1<<colors.length)-1)|zoneBit;
 let masks=new Set([0]);
 for(const x of selected){
  const next=new Set(masks),available=paymentColors(x);
  const positive=(x.paymentValue??manaValue(card(x)))>0;
  for(const mask of masks){
   if(zoneBit&&!x.paymentBird&&positive)next.add(mask|zoneBit);
   for(const [i,color] of colors.entries())if(available.includes(color))
    next.add(mask|(1<<i)|(x.paymentBird?0:zoneBit));
  }
  masks=next;
 }
 const colorMask=(1<<colors.length)-1;
 const best=[...masks].reduce((a,b)=>(b&colorMask).toString(2).replaceAll('0','').length>
  (a&colorMask).toString(2).replaceAll('0','').length?b:a,0);
 const exact=d.pool.some(x=>x.paymentExact423),amountValid=amount>=d.cost&&(!exact||amount===d.cost||d.cost<colors.length&&selected.length===colors.length);
 const status={amount,cost:d.cost,colors:colors.map((name,i)=>({name,paid:!!(best&1<<i)})),
  valid:new Set(d.selected).size===d.selected.length&&selected.length===d.selected.length&&
   selected.every(x=>!x.tapped)&&amountValid&&masks.has(goal)};
 // A needed two-mana card may overpay by one (Q&A 44611 and 42509),
 // but an extra card that can be removed without losing payment is not.
 if(status.valid&&d.pool.some(x=>x.paymentCrystal434||x.paymentFairy1282||x.paymentOptional2020)){
  const pool=d.pool.map(x=>({...x,paymentCrystal434:false,paymentFairy1282:false,paymentOptional2020:false}));
  status.valid=!selected.some(x=>manaSelectionStatus({...d,pool,selected:d.selected.filter(uid=>uid!==x.uid)}).valid);
 }
 return status;
}
// Optional mana-number effects apply to the tap being paid, never to the stored card.
function optionalManaPlan2020(d,ids){
 let states=new Map([[0,{}]]);
 for(const x of d.pool.filter(x=>ids.includes(x.uid))){const next=new Map();for(const [amount,values]of states)for(const value of x.paymentOptional2020?[2,x.paymentBase2020]:[x.paymentValue??manaValue(card(x))]){const n=amount+value;if(!next.has(n))next.set(n,{...values,...(x.paymentOptional2020?{[x.uid]:value}:{})});}states=next;}
 for(const values of states.values()){const pool=d.pool.map(x=>values[x.uid]===undefined?x:{...x,paymentValue:values[x.uid]});if(manaSelectionStatus({...d,pool,selected:ids}).valid)return values;}return null;
}
function paymentIds(s,p,c,exclude=[],fixed=false){
 c=paymentCard297(s,p,c);if(!fixed&&(freeSpell(s,p,c)||freeExecution2386(s,p,c))&&!c.g40PayNormally)return [];
 const pool=paymentPool(s,p,exclude,c),cost=fixed?costValue(c):summonCost(s,p,c),request={cost,colors:c.g568PaymentColors??civilizations(c),pool:pool.map(x=>({...x})),...(needsZoneMana1359(s,p,c)?{requireZoneMana:true}:{}),selected:[],source:c.id||null,use:{name:c.name||null,type:c.type||null,origin:c.summonOrigin||null,baseUids:Array.isArray(c.g27BaseUid)?[...c.g27BaseUid]:c.g27BaseUid?[c.g27BaseUid]:[]}};
 const automatic=manaPayment(pool,{...c,cost,requireZoneMana:request.requireZoneMana});if(!automatic)return null;
 if(manaTransaction?.manualMana&&p===manaTransaction.player&&automatic.length){
  const t=manaTransaction,entry=t.payments[t.paymentIndex++];if(!entry)throw new ManaSelectionRequired(request);
  const selected=Array.isArray(entry)?entry:entry.ids,values=Array.isArray(entry)?[]:entry.values2020||[];
  for(const [uid,value]of values){const row=request.pool.find(x=>x.uid===uid);if(!row?.paymentOptional2020||![2,row.paymentBase2020].includes(value))throw Error('マナの数字を確認できません');row.paymentValue=value;}
  if(!manaSelectionStatus({...request,selected}).valid)throw Error('選んだマナでは支払えません');return selected;
 }
 return automatic;
}
function tapPayment(s,p,ids){let real=false;for(const x of s.players[p].mana)if(ids.includes(x.uid)){x.tapped=true;real=true;}for(const x of s.players[p].battle)if(ids.includes(x.uid))tapCard(s,p,x);return real;}
function pay(s,p,c,exclude=[]){const ids=paymentIds(s,p,c,exclude);if(!ids)throw Error('必要な文明・マナが足りません');return tapPayment(s,p,ids);}
// Probe a private copy until the next payment, then commit the original move once.
// This also covers alternative costs, evolution, cross gear and deferred payments.
function withManaTransaction(t,fn){const previous=manaTransaction;manaTransaction=t;try{return fn();}finally{manaTransaction=previous;}}
function executeManaMove(s,action,baseDecision=s.decision,payments=[],randomTape=[],drawChoices=[],manualMana=true,deckChoices=[]){
 const t={player:action.player,manualMana,payments,randomTape,drawChoices,deckChoices,deckIndex:0,randomIndex:0,paymentIndex:0,drawIndex:0},preview=structuredClone(s);preview.decision=structuredClone(baseDecision);
 try{withManaTransaction(t,()=>withEffect(preview,baseDecision?.type==='effect'?(baseDecision.g1369Resolver??baseDecision.player):null,()=>stepCore(preview,action)));}catch(error){
  if(!(error instanceof ManaSelectionRequired)&&!(error instanceof DrawSelectionRequired)&&!(error instanceof DeckSelectionRequired1365))throw error;
  const draw=error instanceof DrawSelectionRequired;
  if(error instanceof DeckSelectionRequired1365){s.decision={type:'deckMove1365',title:'山札移動の置換を選ぶ',...error.request,action:structuredClone(action),baseDecision:structuredClone(baseDecision),payments:structuredClone(payments),drawChoices:structuredClone(drawChoices),deckChoices:structuredClone(deckChoices),manualMana,randomTape};return;}
  s.decision={type:draw?'drawReplacement':'manaPayment',title:draw?card(error.request.source).name+(error.request.stage==='untap2459'?'：アンタップするか選ぶ':error.request.stage==='hiddenDraw2465'?'：引いた時の能力を使用宣言する？':error.request.stage==='vivid'?'：ビビッドローを宣言する？':error.request.stage==='bayMana2061'?'：タップするマナ'+error.request.count+'枚を選ぶ':'：ドローを選ぶ'):'支払うマナを選ぼう',player:action.player,...error.request,action:structuredClone(action),baseDecision:structuredClone(baseDecision),payments:structuredClone(payments),drawChoices:structuredClone(drawChoices),deckChoices:structuredClone(deckChoices),manualMana,randomTape,cancellable:!draw&&(!baseDecision&&['play','crossGear','pandora','galaxyShield'].includes(action.kind)||baseDecision?.type==='extended'&&['g34_GloryPay2233','g34_RevealPayment470','g34_PaySpell485','g34_ODrive1439','g34_ZaessaPay2220','g7Energy'].includes(baseDecision.task?.op)&&!payments.length)};if(action.kind==='play'&&action.origin==='deck'&&visionSources1332(s,action.player).some(c=>c.g2424JokerVision)){s.decision.g2424DeclaredDeck=action.uid;s.decision.cancellable=false;}return;
 }
 const previous=s.decision;s.decision=baseDecision;
 try{return withManaTransaction({...t,randomIndex:0,paymentIndex:0,drawIndex:0,deckIndex:0},()=>withEffect(s,baseDecision?.type==='effect'?(baseDecision.g1369Resolver??baseDecision.player):null,()=>stepCore(s,action)));}catch(error){s.decision=previous;throw error;}
}
function vividSources2463(s,p){return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2463Protagonist);}
function vividPayment2463(s,p,c){return {...c,cost:c.g1335VividDraw,printedCost:c.cost,summonOrigin:'hand',g2463Vivid:true};}
function chooseVividReduction2463(s,p,c,payment){
 const max=2*vividSources2463(s,p).length;if(!max)return payment;
 const choices=Array.from({length:max+1},(_,amount)=>({amount,cost:summonCost(s,p,{...payment,g2463VividAmount:amount})})).filter(r=>validMana(s,p,{...payment,g2463VividAmount:r.amount})).map(r=>({...r,g2463Vivid:true,label:'ビビッドローを'+r.amount+'軽減（支払い'+r.cost+'）',score:r.amount}));
 if(!choices.length)throw Error('ビビッドローのコストを支払えません');
 let selected=0;
 if(choices.length>1){const tx=manaTransaction;if(!tx)throw Error('ビビッドローの軽減を選ぶ処理がありません');const index=tx.deckIndex++;selected=tx.deckChoices[index];if(selected===undefined)throw new DeckSelectionRequired1365({player:p,deckIndex:index,title:'ビビッドローの軽減を選ぶ',choices});if(!Number.isInteger(selected)||!choices[selected])throw Error('ビビッドローの軽減を確認できません');}
 return {...payment,g2463VividAmount:choices[selected].amount};
}
function shakoLastDraw2462(s,p){return s.players[p].deck.length===1&&!extra.deckSafe(s,p)&&!extra.seed.noLose(s,1-p,'replacementWin')&&s.players[p].battle.some(x=>effectiveCard(x,s).shako);}
function doroSpells2462(s,p){return canMoveZone(s,p,'grave')?s.players[p].grave.filter(x=>!x.faceDown&&playFaces(card(x)).some(c=>c.type==='spell')):[];}
function graveDrawReturn1826(s,p,x){const c=effectiveCard(x,s);return !!c.g1826LastDrawReturn&&isCreature(s,x)&&(c.g2585DrawMax!==undefined?s.players[p].deck.length<=c.g2585DrawMax:s.players[p].deck.length===1)&&canMoveZone(s,p,'grave')&&s.players[p].grave.length>0;}
function babyloniaDraw(s,p,firstDraw,drawOptions={}){
 if(!manaTransaction)return null;
 const sources=s.players[p].battle.filter(x=>!abilitiesIgnored(s,x)&&
  (firstDraw&&p===s.active&&effectiveCard(x,s).g2463Protagonist&&isCreature(s,x)||firstDraw&&p===s.active&&effectiveCard(x,s).g2014FirstDrawSearch&&isCreature(s,x)&&!deckLocked(s,p)||effectiveCard(x,s).g1929DoubleDraw&&isCreature(s,x)||card(x)?.g45Babylonia||firstDraw&&card(x)?.g1273FirstDrawReplacement&&isCreature(s,x)&&(!card(x).g1944RainbowBonus||s.players[p].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&civilizations(effectiveCard(y,s)).length>1))||effectiveCard(x,s).g2462LastDrawTop&&isCreature(s,x)&&s.players[p].deck.length===1||graveDrawReturn1826(s,p,x)));
 if(!sources.length)return null;
 const tx=manaTransaction,index=tx.drawIndex++,selected=tx.drawChoices[index],source=selected?.sourceUid?sources.find(x=>x.uid===selected.sourceUid):sources[0];
 if(!source)throw Error('ドローの置換元を確認できません');
 if(selected===undefined)throw new DrawSelectionRequired({player:p,source:source.cardId,drawIndex:index,stage:'replace',normalWin2462:shakoLastDraw2462(s,p),replacementSources:sources.map(x=>({uid:x.uid,cardId:x.cardId,...(effectiveCard(x,s).g2463Protagonist?{kind:'handShuffle2463',mandatory:true}:effectiveCard(x,s).g2462LastDrawTop?{kind:'lastDrawTop2462',mandatory:true}:effectiveCard(x,s).g2014FirstDrawSearch?{kind:'searchDraw2014'}:card(x).g1826LastDrawReturn?{kind:'graveReturn1826'}:effectiveCard(x,s).g1929DoubleDraw?{kind:'doubleDraw1929'}:{})}))});
 if(!selected.replace){if(sources.some(x=>effectiveCard(x,s).g2462LastDrawTop||effectiveCard(x,s).g2463Protagonist)&&!shakoLastDraw2462(s,p))throw Error('必須のドロー置換を選んでください');return null;}
 if(effectiveCard(source,s).g2463Protagonist){
  const own=s.players[p],cards=own.hand.splice(0),n=cards.length;
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
  for(const x of cards){clearBattleState(x,'deck');committedDeckMoves1365.add(x);}
  try{addZone(s,p,'deck',...cards);}finally{for(const x of cards)committedDeckMoves1365.delete(x);}
  log(s,p,'drawReplace',card(source).name+'：手札'+n+'枚をシャッフルして山札の下に置き、カードを'+(n+1)+'枚引く（内容は非公開）',{cardId:source.cardId});
  return draw(s,p,n+1,{...drawOptions,unreplaceable:true,replacementEvent:true,g2230Resolved:true});
 }
 if(effectiveCard(source,s).g2014FirstDrawSearch){
  const own=s.players[p],held=new Set(Object.entries(own).filter(([k,v])=>Array.isArray(v)&&(/Protected$|Reveals$/.test(k))).flatMap(([,v])=>v));
  const rows=own.deck.filter(x=>!held.has(x.uid)).slice(0,lookCount(s,p,own.deck.length));
  if(!rows.length)return null;
  if(!selected.searchUid&&!lookPublic(s,p))throw new DrawSelectionRequired({player:p,source:source.cardId,drawIndex:index,stage:'searchDraw2014',cards:rows.map(x=>({uid:x.uid,cardId:x.cardId}))});
  const chosen=lookPublic(s,p)?rows[0]:rows.find(x=>x.uid===selected.searchUid);if(!chosen)throw Error('山札から選ぶカードを確認できません');
  if(lookPublic(s,p))log(s,p,'reveal','曲通風により山札の上1枚を公開：'+card(chosen).name,{cardId:chosen.cardId});
  remove(own.deck,chosen.uid);clearBattleState(chosen,'hand');addZone(s,p,'hand',chosen);shuffleLibrary(s,p,[],source.cardId);
  log(s,p,'drawReplace',card(source).name+'：ドローのかわりに山札を見てカード1枚を手札に加えた（内容は非公開）',{cardId:source.cardId});deckCheck(s,p);return 0;
 }
 if(effectiveCard(source,s).g2462LastDrawTop){
  const cards=doroSpells2462(s,p),ids=selected.topUids2462||[];
  if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(uid=>!cards.some(x=>x.uid===uid)))throw Error('山札に戻す呪文を確認できません');
  if(!selected.topFinish2462)throw new DrawSelectionRequired({player:p,source:source.cardId,drawIndex:index,stage:'lastDrawTop2462',title:'山札の上から置く順に墓地の呪文を選ぶ',selected:ids,cards:cards.map(x=>({uid:x.uid,cardId:x.cardId}))});
  const moved=ids.map(uid=>remove(s.players[p].grave,uid));for(const x of moved)clearBattleState(x,'deck');
  if(moved.length){for(const x of moved)committedDeckMoves1365.add(x);try{addZone(s,p,'deckTop',...moved);}finally{for(const x of moved)committedDeckMoves1365.delete(x);}}
  log(s,p,'drawReplace',card(source).name+'：墓地の呪文'+moved.length+'枚を山札の上へ置き、カードを1枚引く',{cardId:source.cardId});
  return draw(s,p,1,{unreplaceable:true,replacementEvent:true,g2230Resolved:true});
 }
 if(card(source).g1826LastDrawReturn){
  const cards=canMoveZone(s,p,'grave')?s.players[p].grave:[];
  if(!cards.length)return null;
  if(!selected.returnUid)throw new DrawSelectionRequired({player:p,source:source.cardId,drawIndex:index,
   stage:'graveReturn1826',cards:cards.map(x=>({uid:x.uid,cardId:x.cardId}))});
  const chosen=cards.find(x=>x.uid===selected.returnUid);
  if(!chosen)throw Error('手札に戻す墓地のカードを確認できません');
  remove(s.players[p].grave,chosen.uid);clearBattleState(chosen,'hand');addZone(s,p,'hand',chosen);
  log(s,p,'drawReplace',card(source).name+'：ドローのかわりに'+card(chosen).name+'を墓地から手札へ戻す',{cardId:chosen.cardId,source:source.cardId});
  return 0;
 }
 const drawn=draw(s,p,2,{unreplaceable:true,g2230Resolved:true});if(effectiveCard(source,s).g1929DoubleDraw||s.winner!==null||!s.players[p].hand.length)return drawn;
 if(selected.lastor2423){if(effectiveCard(source,s).g1611DrawDiscardWithinReplacement)throw Error('置換効果は連鎖しません');extra.destroyLastor2423(s,p,selected.lastor2423);return drawn;}
 if(!selected.discard)throw new DrawSelectionRequired({player:p,source:source.cardId,drawIndex:index,stage:'discard',lastorSources2423:!effectiveCard(source,s).g1611DrawDiscardWithinReplacement?extra.lastorSources2423(s,p).map(x=>({uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId})):[],manaSource:!effectiveCard(source,s).g1611DrawDiscardWithinReplacement?extra.discardManaSource(s,p)?.cardId:undefined,cards:s.players[p].hand.map(x=>({uid:x.uid,cardId:x.cardId,...(!effectiveCard(source,s).g1611DrawDiscardWithinReplacement?{replacements1944:extra.drawDiscardOptions1944(s,p,source.cardId,x)}:{})}))});
 if(!s.players[p].hand.some(x=>x.uid===selected.discard))throw Error('捨てる手札を確認できません');
 extra.forcedDiscard(s,p,[selected.discard],source.cardId,{allowTurnReplacement:!effectiveCard(source,s).g1611DrawDiscardWithinReplacement,replaceToMana:selected.discardMana,cardReplacement1944:selected.cardReplacement1944});return drawn;
}

// Move the whole batch together (400.7). Looking/revealing alone does not empty the library.
function rampTapped(s,p,c,n,dragonsOnly=false){
 const own=s.players[p],batch=own.deck.splice(0,dragonsOnly?lookCount(s,p,n):n);noteZone1653(s,p,'deck',...batch);
 if(deckShuffleSources1365(s).length){if(dragonsOnly)log(s,p,'reveal',`${c.name}で公開：${batch.map(x=>card(x).name).join('・')}`,{cardId:c.id});const mana=batch.filter(x=>!dragonsOnly||isDragon(card(x))),grave=batch.filter(x=>!mana.includes(x));for(const x of mana)x.tapped=true;addDeckZone1365(s,p,'mana',...mana);addDeckZone1365(s,p,'grave',...grave);deckCheck(s,p);return;}
 if(dragonsOnly)log(s,p,'reveal',`${c.name}で公開：${batch.map(x=>card(x).name).join('・')}`,{cardId:c.id});
 const redirected=deckRedirect(s,p),mana=batch.filter(x=>!redirected&&(!dragonsOnly||isDragon(card(x)))),grave=batch.filter(x=>redirected||dragonsOnly&&!isDragon(card(x)));
 for(const x of batch){x.tapped=mana.includes(x);x.buff=0;x.unblocked=false;x.entered=0;}
 addZone(s,own,'mana',...mana);addZone(s,own,'grave',...grave);if(redirected&&batch.length)log(s,p,'deckReplace','カレイコの黒像でマナのかわりに墓地へ置く',{cardId:c.id});
 log(s,p,'ramp',`${c.name}：${mana.length}枚をタップしてマナへ${grave.length?`、${grave.length}枚を墓地へ`:''}`,{cardId:c.id});
 deckCheck(s,p);
}
function chooseManaTop(s,p,c,n){
 const count=canMoveZone(s,p,'mana')?Math.min(n,s.players[p].mana.length):0;
 if(s.winner===null&&count)s.decision={type:'manaTop',player:p,source:c.id,count,chosen:[]};
}
function isNonMulticolorSpellChoice1303(s){const c=choosingSpell996(s);return !!c&&civilizations(c).length<=1;}
// Match the first executed physical card, rather than the current total uses.
// The first spell can resume after it casts a second spell; an old creature
// ability can also resolve after its source has left the battlefield.
function firstUsedCardChoice2564(s,p){
 const spell=choosingSpell996(s);if(spell)return spell.g2564FirstUseTurn===s.turn;
 const ref=s.g2564FirstUseEntries?.[p],ctx=cardAbilityContexts1772.get(s);
 return !!ref&&ref.turn===s.turn&&!!ctx&&ctx.source===s.g35ChoosingSource&&ctx.uid===ref.uid&&(ctx.incarnation||0)===ref.incarnation;
}
function choosingEffectCost(s){
 const spell=choosingSpell996(s);
 const source=spell||card(s.g35ChoosingSource);
 return source?costValue(source):Infinity;
}
function choosingCardCost1772(s){
 const spell=choosingSpell996(s);if(spell)return costValue(spell);
 const context=cardAbilityContexts1772.get(s);
 if(context&&context.source===s.g35ChoosingSource){
  const host=s.players.flatMap(p=>p.battle).find(x=>layers(x).some(y=>y.uid===context.uid&&(y.incarnation||0)===(context.incarnation||0)));
  if(host)return costValue(effectiveCard(host,s));
  if(context.g1772CarrierCost!==undefined)return context.g1772CarrierCost==='∞'?Infinity:context.g1772CarrierCost;
 }
 return choosingEffectCost(s);
}
// Restrict this protection to spells and abilities of creature carriers, not other elements.
function choosingCreatureAbility2529(s){
 if(choosingSpell996(s))return false;
 const source=s.g35ChoosingSource,context=cardAbilityContexts1772.get(s);
 if(context&&context.source===source){
  if(context.g2530CreatureAbility!==undefined)return context.g2530CreatureAbility;
  const host=s.players.flatMap(own=>own.battle).find(x=>layers(x).some(y=>y.uid===context.uid&&(y.incarnation||0)===(context.incarnation||0)));
  if(host)return isCreature(s,host);
  if(context.creatureOrigin!==undefined)return true;
  if(context.elementOrigin1411!==undefined)return false;
 }
 return inheritedAbilityOrigin1362(s,source)!==undefined;
}
function choosingSpell996(s){
 const delayed=delayedSpellContexts2027.get(s);if(delayed&&delayed.source===s.g35ChoosingSource)return delayed.spell;
 const copied=card(s.g35ChoosingSource);if(copied?.type==='spell'&&borrowedAttackSource1370(s.g35ChoosingSource))return copied;
 const source=s.g35ChoosingSource,frame=s.extSpells?.findLast(x=>!source||x.spell.id===source);
 if(frame)return frame.spell;
 const judge=s.resolvingSpell;
 return judge&&(!source||source===judge.source)?playFaces(card(judge.inst))[judge.face??0]:null;
}
function rigelWatchers1358(s,p){
 return s.players[p].battle.filter(x=>(card(x).g1358Rigel||x.g1357Copies?.length)&&
  isCreature(s,x)&&effectiveCard(x,s).g1358Rigel);
}
function powerDuringAction1358(s,x){
 return power(x,x.uid===s.attack?.attacker||
  s.attackLifecycle?.uid===x.uid&&(s.attackLifecycle.incarnation||0)===(x.incarnation||0),s);
}
const elementAbilityOrigins1411=new WeakMap();
function battlefieldElementOrigin1411(s,source,uid){
 if(!uid)return;
 const p=s.players.findIndex(own=>own.battle.some(x=>x.uid===uid&&
  (x.cardId===source||card(x)?.id===source)&&!x.sealed&&!x.faceDown));
 return p<0?undefined:p;
}
function inheritedElementOrigin1411(s,source){
 const active=elementAbilityOrigins1411.get(s);
 return active&&active.source===source?active.player:inheritedAbilityOrigin1362(s,source);
}
const creatureAbilityOrigins1362=new WeakMap();
const cardAbilityContexts1772=new WeakMap();
const delayedSpellContexts2027=new WeakMap();
function battlefieldAbilityOrigin1362(s,source,uid){
 if(!uid)return;
 const p=s.players.findIndex(own=>own.battle.some(x=>x.uid===uid&&
  (x.cardId===source||card(x)?.id===source)&&isCreature(s,x)));
 return p<0?undefined:p;
}
function inheritedAbilityOrigin1362(s,source){
 const active=creatureAbilityOrigins1362.get(s);
 return active&&active.source===source?active.player:undefined;
}
function withAbilitySource(s,source,fn,creatureOrigin,elementOrigin1411,context){
 const previous=s.g35ChoosingSource,previousOrigin=creatureAbilityOrigins1362.get(s),decision=s.decision;
 const previousCardContext=cardAbilityContexts1772.get(s);
 const previousDelayed2027=delayedSpellContexts2027.get(s);
 if(context?.g2027DelayedSpell){const spell=playFaces(card(source)).find(c=>c.type==='spell');if(spell)delayedSpellContexts2027.set(s,{source,spell,player:context.controller??context.p});}
 else if(previousDelayed2027?.source!==source)delayedSpellContexts2027.delete(s);
 if(context?.uid)cardAbilityContexts1772.set(s,{...context,source});
 else if(previousCardContext?.source!==source)cardAbilityContexts1772.delete(s);
 const previousElement=elementAbilityOrigins1411.get(s);
 if(elementOrigin1411!==undefined)elementAbilityOrigins1411.set(s,{source,player:elementOrigin1411});
 else if(previousElement?.source!==source)elementAbilityOrigins1411.delete(s);
 if(creatureOrigin===0||creatureOrigin===1)creatureAbilityOrigins1362.set(s,{source,player:creatureOrigin});
 else if(previousOrigin?.source!==source)creatureAbilityOrigins1362.delete(s);
 s.g35ChoosingSource=source;
 try{
  const caster=previous===source?undefined:resolvingSpellPlayer(s);
  const p=1-caster,rigels=caster===undefined?[]:rigelWatchers1358(s,p);
  const aliens=rigels.length?s.players[p].battle.filter(x=>isCreature(s,x)&&
   String(effectiveCard(x,s).race).split('/').includes('エイリアン')&&powerDuringAction1358(s,x)>0):[];
  const result=withoutBorrowedAttack1370(s,source,fn);
  const origin=inheritedAbilityOrigin1362(s,source);
  if(origin!==undefined&&s.decision!==decision&&s.decision?.type==='effect'&&s.decision.source===source)
   s.decision.creatureOrigin=origin;
  const element=inheritedElementOrigin1411(s,source);
  if(element!==undefined&&origin===undefined&&s.decision!==decision&&s.decision?.type==='effect'&&s.decision.source===source)
   s.decision.elementOrigin1411=element;
  for(const x of aliens)if(s.players[p].battle.includes(x)&&isCreature(s,x)&&powerDuringAction1358(s,x)<=0)
   for(const rigel of rigels)extra.six.rigel1358(s,p,rigel);
  return result;
 }finally{
  if(previousDelayed2027)delayedSpellContexts2027.set(s,previousDelayed2027);else delayedSpellContexts2027.delete(s);
  if(previousCardContext)cardAbilityContexts1772.set(s,previousCardContext);
  else cardAbilityContexts1772.delete(s);
  if(previousElement)elementAbilityOrigins1411.set(s,previousElement);
  else elementAbilityOrigins1411.delete(s);
  if(previousOrigin)creatureAbilityOrigins1362.set(s,previousOrigin);
  else creatureAbilityOrigins1362.delete(s);
  if(previous===undefined)delete s.g35ChoosingSource;
  else s.g35ChoosingSource=previous;
 }
}
function doEffect(s,p,c,sourceUid=null,entry=null){
 const origin=entry?.creatureOrigin??battlefieldAbilityOrigin1362(s,c.id,sourceUid);
 return withAbilitySource(s,c.id,()=>withEffect(s,p,()=>doEffectCore(s,p,c,sourceUid,entry)),origin,entry?.elementOrigin1411??battlefieldElementOrigin1411(s,c.id,sourceUid),{...entry,uid:sourceUid,incarnation:entry?.incarnation||0});
}
function castSpellAbilities1118(s,p,c,sourceUid,entry){
 // Check Maximilian after the regular body and Knight Magic, since the spell
 // can bring Maximilian into play during its own resolution (QA 40362).
 if(String(c.race||'').split('/').includes('ナイト'))
  extra.put(s,extra.task('g34_Maximilian1118',p,c.id,{uid:sourceUid,spell:c,entry}));
 doEffect(s,p,c,sourceUid,entry);
}
function doEffectCore(s,p,c,sourceUid=null,entry=null){
 const e=c.effect;if(!e)return;
 if(extra.effect(s,p,c,sourceUid,entry))return;
 if(e==='destroyWeakerLimitNextTurn'){
  const sourcePlayer=entry?.creatureOrigin??inheritedAbilityOrigin1362(s,c.id)??p;
  const source=s.players[sourcePlayer].battle.find(top=>layers(top).some(x=>x.uid===sourceUid&&(x.incarnation||0)===(entry?.incarnation||0))),max=source?power(source,source.uid===s.attack?.attacker,s):entry?.lastKnownPower??c.power;
  const ts=s.players[1-p].battle.filter(x=>isCreature(s,x)&&extra.targetable(s,p,1-p,x)).filter(x=>power(x,x.uid===s.attack?.attacker,s)<max).map(x=>({player:1-p,uid:x.uid}));
  if(ts.length)s.decision={type:'effect',player:p,effect:e,source:c.id,targets:prioritizeGitaro1258(s,p,ts),limitAfter:true};else limitNextTurn(s,p,c);
  return;
 }
 if(e==='deployMulticolor7'){s.decision={type:'deploy',player:p,source:c.id};return;}
 if(e==='shieldTop1'){shieldTop(s,p,c);return;}
 if(e==='fightOptional'){
  const sourcePlayer=entry?.creatureOrigin??inheritedAbilityOrigin1362(s,c.id)??p;
  const x=s.players[sourcePlayer].battle.find(x=>x.uid===sourceUid&&(entry?.incarnation===undefined||(x.incarnation||0)===entry.incarnation));
  // QA39777/40635: the source remains the fighter, and cannot battle itself.
  if(x&&s.players[1-p].battle.some(y=>y.uid!==x.uid&&isCreature(s,y)))
   s.decision={type:'fight',player:p,source:c.id,uid:sourceUid,sourceIncarnation:x.incarnation||0,
    ...(sourcePlayer!==p?{sourcePlayer}:{})};
  return;
 }
 if(e==='dragonRamp2'&&deckLocked(s,p))return;
 if(e==='searchCreature'&&deckLocked(s,p))return;
 if(e==='dragonRamp2'){rampTapped(s,p,c,2,true);return;}
 if(e==='ramp2Return1'){rampTapped(s,p,c,2);chooseManaTop(s,p,c,1);return;}
 if(e==='optionalRamp4Return2'){s.decision={type:'optionalRamp',player:p,source:c.id};return;}
 if(e==='purgeNonDragonMana'){
  for(const who of [0,1]){if(!canMoveZone(s,who,'mana'))continue;const own=s.players[who],removed=own.mana.filter(x=>!isDragon(card(x)));for(const x of removed)markCarolFromMana(s,who,x);own.mana=own.mana.filter(x=>isDragon(card(x)));for(const x of removed){x.tapped=false;x.buff=0;x.unblocked=false;x.entered=0;}addZone(s,own,'grave',...removed);log(s,who,'manaLeave',`${c.name}でドラゴン以外のマナ${removed.length}枚を墓地へ`,{cardId:c.id});}return;
 }
 if(e==='bounceBlockers'){const batch=[0,1].flatMap(who=>s.players[who].battle.filter(x=>isCreature(s,x)&&effectiveCard(x,s).blocker).map(x=>({who,uid:x.uid})));moveCreatures(s,batch.map(x=>({player:x.who,uid:x.uid,to:'hand',toOwnerHand:true})));return;}
 if(e==='superheroSweep'){
  extra.six.start(s,{p,source:c.id,uid:sourceUid,incarnation:entry?.incarnation},[
   {op:'Sweep',both:true,filter:{creature:true,g1085Psychic:false,maxPower:3000,g199Power:true}},
   {op:'Sweep',both:true,filter:{creature:true,g1085Psychic:true,maxPower:5000,g199Power:true}}
  ]);
  return;
 }
 if(e==='draw2'){draw(s,p,2);return;}
 if(e==='tapAll'){
  for(const x of s.players[1-p].battle.filter(x=>isCreature(s,x)))tapCard(s,1-p,x);
  const attacker=s.active!==p&&s.attack&&s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);
  const continuation=attacker?`。攻撃宣言済みの「${card(attacker).name}」の攻撃は、タップだけでは中止されません`:'';
  log(s,p,'effect',`${c.name}で相手のクリーチャーすべてをタップ${continuation}`,{cardId:c.id,...(attacker?{attackContinues:attacker.uid}:{})});return;
 }
 if(e==='discardAll'){extra.put(s,extra.task('discard',1-p,c.id,{causedBy:p,n:s.players[1-p].hand.length,all:true}));return;}
 if(e==='ramp1'||e==='ramp2'){const n=e==='ramp1'?1:2;if(deckShuffleSources1365(s).length){const cards=Array.from({length:n},()=>takeDeckTop(s,p)).filter(Boolean);addDeckZone1365(s,p,'mana',...cards);deckCheck(s,p);return;}let added=0;for(let i=0;i<n&&s.winner===null;i++){const x=takeDeckTop(s,p);if(x){x.tapped=manaCivilizations(card(x)).length>1;if(deckRedirect(s,p)){clearBattleState(x);addZone(s,s.players[p],'grave',x);log(s,p,'deckReplace','カレイコの黒像でマナのかわりに墓地へ置く',{cardId:x.cardId});}else{addZone(s,s.players[p],'mana',x);added++;}}deckCheck(s,p);}log(s,p,'ramp',`${c.name}でマナを${added}枚追加`,{cardId:c.id});return;}
 if(e==='discard'){extra.put(s,extra.task('discard',1-p,c.id,{causedBy:p,n:1,random:true}));return;}
 if(e==='teamBuff'){for(const x of s.players[p].battle.filter(x=>isCreature(s,x))){x.buff+=2000;if(c.type==='spell')(x.buffSources??=[]).push({amount:2000,cost:c.cost,spellSource:c.id});}log(s,p,'buff','このターン、攻撃中のパワーを+2000');return;}
 if(e==='optionalDraw'||e==='drawUpTo3'){s.decision={type:'draw',player:p,max:e==='optionalDraw'?1:3,source:c.id};return;}
 if(e==='searchCreature'){if(lookPublic(s,p)){const x=s.players[p].deck[0];if(x)log(s,p,'reveal','曲通風により山札の上1枚を公開：'+card(x).name,{cardId:x.cardId});}s.decision={type:'search',player:p,source:c.id};return;}
 const ts=targets(s,p,e);if(ts.length)s.decision={type:'effect',player:p,effect:e,source:c.id,targets:ts,optional:e==='bounceOptional'};
}
const canDoubleEntry1300=(s,p)=>s.g1Entering?.player===p&&s.g1Entering.g2009DoubleEntry||s.extLimits?.some(r=>r.kind==='g1300DoubleEntry'&&r.player===p);
const departureTriggers1345=new WeakMap();
const doubledGraveArrivals1345=new WeakMap();
function departureSnapshot1345(s,deathOnly=false){
 const active=s.players.map(own=>own.battle.some(x=>card(x).g1345DoubleDeparture&&
  !x.faceDown&&!x.sealed&&isCreature(s,x)&&!abilitiesIgnored(s,x)));
 if(deathOnly)for(const [p,own] of s.players.entries())active[p]=own.battle.some(x=>
  card(x).g2091DoubleDeath&&!x.faceDown&&!x.sealed&&isCreature(s,x)&&!abilitiesIgnored(s,x));
 if(!active.some(Boolean))return null;
 return s.players.map((own,p)=>active[p]?own.battle.filter(x=>!x.sealed&&isCreature(s,x)).map(x=>x.uid):[]);
}
function withDeparture1345(s,p,x,snapshot,to,resolve,destroy=false){
 const creatures=[...new Set([...(snapshot?.g1345Departure?.[p]||[]),
  ...(to==='grave'&&destroy?snapshot?.g2091Death?.[p]||[]:[])])];
 if(!creatures?.includes(x.uid))return resolve();
 const old=departureTriggers1345.get(s);
 departureTriggers1345.set(s,{p,creatures});
 if(to==='grave')doubledGraveArrivals1345.set(x,p);
 try{return resolve();}
 finally{
  if(old)departureTriggers1345.set(s,old);
  else departureTriggers1345.delete(s);
 }
}
// Determine trigger replacements when the creature enters. The queue keeps
// the original player's ordering rights even if someone else uses the ability.
function keshAvailable2480(s,p,ref){
 const x=s.players[p].battle.find(y=>y.uid===ref.uid&&(y.incarnation||0)===(ref.incarnation||0));
 return x&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2480Kesh&&
  extra.canLeave(s,p,x,{replacement:true,destroy:true,skip577Stay:true})&&
  !extra.six.zeroSafe(s,x)&&!extra.six.destroySafe409(s,x)?x:null;
}
function removeCopiedTrigger2480(queue,e){
 if(!e.g2480TriggerKey)return;
 for(let i=queue.length-1;i>=0;i--)if(queue[i].task?.op==='g1_Copy'&&
  queue[i].task.original?.g2480TriggerKey===e.g2480TriggerKey)queue.splice(i,1);
}
function allForOneFields2539(s,p){
 return extra.six.d2SwitchAllowed2539(s,p)?s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&!x.g1175DSwitched&&effectiveCard(x,s).g2539EntryDSwitch).map(x=>({uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId})):[];
}
function entryReplacements1364(s,p,inst){
 const allOne2539=isCreature(s,inst)?allForOneFields2539(s,p):[];
 const vulcan2591=isCreature(s,inst)?s.players[1-p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2591Vulcan).map(x=>({uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId})):[];
 if(allOne2539.length||vulcan2591.length)s.g1364EntryRules=true;
 if(!s.g1364EntryRules)return null;
 const creature=isCreature(s,inst),d=zoneCard(s,p,inst,'battle'),seed=d.type==='seed'||d.seedCreature||d.natureAce4;
 const select=(who,key)=>s.players[who].battle.flatMap(x=>
  (key==='g1275Brakkio'?effectiveCard(x,s)[key]:card(x)[key])&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)?
   [{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId}]:[]);
 const gyou=creature?select(1-p,'g1364Gyou')[0]:undefined,sonic=creature?select(p,'g1364Sonic'):[],
  blue=seed&&civilizations(d).includes('水')?select(p,'g2277Blue'):[],
  nori=creature&&String(d.race||'').includes('ジョーカーズ')?select(p,'g2277Nori').filter(x=>x.uid!==inst.uid):[],
  kesh2480=creature?select(1-p,'g2480Kesh'):[];
 if(!gyou&&!sonic.length&&!blue.length&&!nori.length&&!kesh2480.length&&!allOne2539.length&&!vulcan2591.length)return null;
 const ouka=smallEntrySilence2333(s,p,inst);
 const silence=(creature?['entrySilence','g1275Brakkio','selfEntrySilence'].flatMap(key=>select(1-p,key))[0]:undefined)||
  (ouka?{uid:ouka.uid,incarnation:ouka.incarnation||0,cardId:ouka.cardId}:undefined);
 return {gyou,sonic,blue,nori,silence,kesh2480,allOne2539,vulcan2591};
}
// Reserve one physical lower card per replaced ability, then commit the whole
// event together (QA49603). A reservation survives an encrypted saved choice.
function vulcanChoices2591(s,queue,e){
 const p=1-e.player,options=[];
 for(const target of queue){
  const r=target.g1364EntryReplacement;
  if(!r||target.player!==e.player||target.uid!==e.uid)continue;
  // Do not select a different ability before its active player's optional
  // replacement has been offered. The once-per-turn source is still unspent.
  if(s.active===target.player&&!r.ownDeclined&&(
   (r.sonic||[]).some(x=>s.once?.['sonic:'+x.uid+'@'+x.incarnation]!==s.turn)||
   (r.blue||[]).some(x=>s.once?.['blue2277:'+x.uid+'@'+x.incarnation]!==s.turn)||
   (r.allOne2539||[]).some(ref=>allForOneFields2539(s,target.player).some(x=>x.uid===ref.uid&&x.incarnation===ref.incarnation))||
   (r.nori||[]).some(ref=>s.players[target.player].battle.some(x=>x.uid===ref.uid&&!x.tapped&&!x.sealed&&!x.faceDown&&!abilitiesIgnored(s,x)))))continue;
  for(const ref of r.vulcan2591||[]){
   const host=s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&!abilitiesIgnored(s,x)&&effectiveCard(x,s).g2591Vulcan);
   if(!host)continue;
   const reserved=new Set((s.g2591VulcanCosts||[]).map(x=>x.uid));
   for(const x of (host.under||[]).flatMap(layers)){
    if(reserved.has(x.uid)||card(x.cardId).forbiddenCore&&!x.forbiddenCoreSpent&&!extra.canLeave(s,p,host))continue;
    options.push({mode:'vulcan2591',cardId:host.cardId,uid:host.uid,incarnation:host.incarnation||0,under:x.uid,serial:x.zoneSerial||0,targetEffectId:target.effectId,
     label:card(host).name+'の下の'+(x.faceDown?'裏向きのカード':card(x).name)+'を墓地に置き、'+(target.label||'出た時の能力 '+(queue.indexOf(target)+1))+'を止める'});
   }
  }
 }
 return options;
}
function flushVulcanCosts2591(s){
 const costs=s.g2591VulcanCosts;if(!costs?.length)return;delete s.g2591VulcanCosts;
 for(const p of[s.active,1-s.active]){
  const rows=costs.filter(x=>x.player===p);if(!rows.length)continue;
  const source=rows[0];
  withAbilitySource(s,source.cardId,()=>withEffect(s,p,()=>moveCreatures(s,[],{kind:'physicalCardSweep',g2591Together:true,controller:p,buried:rows.map(x=>({player:p,host:x.host,incarnation:x.incarnation,uid:x.uid,meteor1796:true,g2437Replacement:true,to:'grave',destinationOwner:x.owner}))})),p,undefined,{uid:source.host,controller:p});
 }
}
function entryReplacementOption1364(s,queue){
 for(let i=0;i<queue.length;i++){
  const e=queue[i],r=e.g1364EntryReplacement;
  if(!r)continue;
  const {player:p}=e,foreign=1-p;
  const available=r.sonic.filter(x=>s.once?.['sonic:'+x.uid+'@'+x.incarnation]!==s.turn);
  const own=[...(r.allOne2539||[]).filter(ref=>allForOneFields2539(s,p).some(x=>x.uid===ref.uid&&x.incarnation===ref.incarnation)).map(x=>({...x,
   label:card(x.cardId).name+'のDスイッチでこの能力を2度トリガーする',mode:'allOne2539'})),...available.map(x=>({uid:x.uid,cardId:x.cardId,
   label:card(x.cardId).name+'で2度トリガーする',mode:'sonic',key:'sonic:'+x.uid+'@'+x.incarnation})),
   ...(r.blue||[]).filter(x=>s.once?.['blue2277:'+x.uid+'@'+x.incarnation]!==s.turn).map(x=>({uid:x.uid,cardId:x.cardId,
    label:card(x.cardId).name+'で2度トリガーする',mode:'blue2277',key:'blue2277:'+x.uid+'@'+x.incarnation})),
   ...(r.nori||[]).filter(x=>s.players[p].battle.some(y=>y.uid===x.uid&&(y.incarnation||0)===x.incarnation&&!y.tapped&&!y.sealed&&!y.faceDown&&!abilitiesIgnored(s,y))).map(x=>({uid:x.uid,cardId:x.cardId,
    label:card(x.cardId).name+'をタップして2度トリガーする',mode:'nori2277'}))];
  const other=[...(r.gyou?[{cardId:r.gyou.cardId,label:card(r.gyou.cardId).name+'でこの能力を使う',mode:'gyou'}]:[]),
   ...(r.silence?[{cardId:r.silence.cardId,label:card(r.silence.cardId).name+'でトリガーを止める',mode:'silence'}]:[]),
   ...vulcanChoices2591(s,queue,e),
   ...(!r.keshDeclined?(r.kesh2480||[]).filter(x=>keshAvailable2480(s,foreign,x)).map(x=>({...x,mode:'kesh2480',label:'ノーン!!：'+card(x.cardId).name+'を破壊してこの能力のトリガーを止める'})):[])];
  const choices=r.ownDeclined||own.length===0||s.active===foreign&&other.length?other:own;
  if(!choices.length){delete e.g1364EntryReplacement;continue;}
  const player=choices===own?p:foreign;
  if(player===foreign&&choices.length===1&&choices[0].mode!=='kesh2480'){
   applyEntryReplacement1364(s,queue,e,choices[0]);
   if(choices[0].mode==='silence'||choices[0].mode==='vulcan2591')i--;
   continue;
  }
  s.decision={type:'entryReplacement1364',player,source:e.source,effectId:e.effectId,
   entries:queue===s.pendingEffects?'pending':'triggers',options:player===p?
    [...choices,{label:'この能力には使わない',mode:'decline'}]:
    choices.every(x=>x.mode==='kesh2480')?[...choices,{label:'この能力には使わない',mode:'keshDecline2480'}]:choices};
  return true;
 }
 flushVulcanCosts2591(s);
 return false;
}
function applyEntryReplacement1364(s,queue,e,choice){
 if(choice.mode==='vulcan2591'){
  const chosen=queue.find(x=>x.effectId===choice.targetEffectId),legal=chosen&&vulcanChoices2591(s,queue,chosen).find(x=>x.targetEffectId===choice.targetEffectId&&x.uid===choice.uid&&x.under===choice.under&&x.serial===choice.serial);
  if(!legal)throw Error('メテオバーンの進化元を確認できません');
  const p=1-chosen.player,host=s.players[p].battle.find(x=>x.uid===legal.uid),under=(host.under||[]).flatMap(layers).find(x=>x.uid===legal.under);
  (s.g2591VulcanCosts??=[]).push({player:p,host:host.uid,incarnation:host.incarnation||0,cardId:host.cardId,uid:under.uid,owner:under.cardOwner??p});
  queue.splice(queue.indexOf(chosen),1);removeCopiedTrigger2480(queue,chosen);
  log(s,p,'entrySuppressed',card(host).name+'で'+card(chosen.source).name+'の能力はトリガーしなかった',{cardId:host.cardId});return;
 }
 const index=queue.indexOf(e);
 if(choice.mode==='decline'){e.g1364EntryReplacement.ownDeclined=true;return;}
 if(choice.mode==='keshDecline2480'){e.g1364EntryReplacement.keshDeclined=true;return;}
 if(choice.mode==='kesh2480'){
  const p=1-e.player,x=keshAvailable2480(s,p,choice);
  if(!x)return;
  queue.splice(index,1);removeCopiedTrigger2480(queue,e);
  const ids=layers(x).map(y=>y.uid),source=x.cardId;
  withAbilitySource(s,source,()=>destroyReplacementCards(s,p,ids),p,undefined,{uid:x.uid,controller:p});
  log(s,p,'entrySuppressed',card(source).name+'を破壊し、'+card(e.source).name+'の能力はトリガーしなかった',{cardId:source});
  return;
 }
 delete e.g1364EntryReplacement;
 if(choice.mode==='silence'){queue.splice(index,1);removeCopiedTrigger2480(queue,e);return;}
 if(choice.mode==='gyou'){removeCopiedTrigger2480(queue,e);e.g1364Resolver=1-e.player;return;}
 if(choice.mode==='allOne2539'){
  const ref=allForOneFields2539(s,e.player).find(x=>x.uid===choice.uid&&x.incarnation===choice.incarnation),field=ref&&s.players[e.player].battle.find(x=>x.uid===ref.uid);
  if(!field)return;field.g1175DSwitched=true;
  log(s,e.player,'dSwitch',card(field).name+'のDスイッチを使い、この能力を2度トリガーする',{cardId:field.cardId});
 }else if(choice.mode==='nori2277'){
  const source=s.players[e.player].battle.find(y=>y.uid===choice.uid);
  if(!source||source.tapped)return;
  tapCard(s,e.player,source,e.player);
 }else (s.once??={})[choice.key]=s.turn;
 queue.splice(index+1,0,{...structuredClone(e),effectId:++s.effectSerial});
}
// Entry-trigger copies wait until trigger replacements are settled. Record even
// entries made before a watcher appears, so later sources cannot reopen a first.
function flushEntryCopies2479(s,queue){
 const rows=queue.filter(e=>e.g2479Entry&&!e.g2479CopyDone&&!e.g1364EntryReplacement);
 if(!rows.length)return;
 if(s.g2479EntryHistory?.turn!==s.turn)s.g2479EntryHistory={turn:s.turn,first:[null,null]};
 for(const e of [...rows].sort((a,b)=>a.g2479Entry.id-b.g2479Entry.id||a.effectId-b.effectId)){
  const ev=e.g2479Entry;e.g2479CopyDone=true;
  // A replacement that suppresses or takes over triggering did not let the
  // entering creature's ability trigger under its controller.
  if(e.g1364Resolver!==undefined)continue;
  const first=s.g2479EntryHistory.first;
  if(first[ev.player]===null)first[ev.player]=ev.id;
  if(first[ev.player]!==ev.id)continue;
  for(const ref of ev.watchers){
   const original=structuredClone(e);original.uid??=ev.uid;original.incarnation??=ev.incarnation;delete original.g2479Entry;delete original.g2479CopyDone;
   enqueueEffect(s,1-ev.player,{uid:ref.uid,incarnation:ref.incarnation,source:ref.cardId,effect:'extended',
    task:extra.task('g1_Copy',1-ev.player,ref.cardId,{uid:ref.uid,incarnation:ref.incarnation,
     original,lastKnownPower:ref.power,g2479Zett:true})});
  }
 }
}
function enqueueEffect(s,p,entry,deferred){
 const ctx=s.g1Entering,self=ctx?.player===p&&(entry.uid?entry.uid===ctx.uid:entry.source===ctx.cardId);
 const doubles=self&&!ctx.g2277Tamaseed&&(ctx.doubleEntry||canDoubleEntry1300(s,p));
 const eligible=self&&(entry.source===ctx.cardId||entry.source===ctx.definition);
 const replacements=eligible?ctx.replacements:null;
 const opposing=!!(replacements?.gyou||replacements?.silence||replacements?.kesh2480?.length||replacements?.vulcan2591?.length);
 const competing=doubles&&s.active!==p&&opposing;
 const hasPriority=doubles&&!competing&&s.active===p;
 if(!replacements&&!hasPriority&&s.g24EntryMute===p&&s.players[p].battle.some(x=>(entry.uid?x.uid===entry.uid:x.cardId===entry.source)&&isCreature(s,x)))return;
 if(self&&!replacements&&!hasPriority&&s.players[1-p].battle.some(x=>effectiveCard(x,s).selfEntrySilence))return;
 const queue=deferred??(s.triggers?s.triggers.entries:(s.pendingEffects??=[]));
 if(replacements&&!hasPriority&&(!doubles||competing))entry={...entry,g1364EntryReplacement:structuredClone(replacements)};
 if(eligible&&!ctx.g2277Tamaseed){
  if(!ctx.g2479Event)ctx.g2479Event={turn:s.turn,id:s.g2479EntrySerial=(s.g2479EntrySerial||0)+1,player:p,uid:ctx.uid,incarnation:entry.incarnation||0,
   watchers:s.players[1-p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2479Zett)
    .map(x=>({uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId,power:power(x,false,s)===Infinity?'∞':power(x,false,s)}))};
  entry={...entry,g2479Entry:structuredClone(ctx.g2479Event)};
 }
 if(replacements?.kesh2480?.length||replacements?.vulcan2591?.length)entry={...entry,g2480TriggerKey:s.g2480TriggerSerial=(s.g2480TriggerSerial||0)+1};
 const creatureOrigin=entry.creatureOrigin??battlefieldAbilityOrigin1362(s,entry.source,entry.uid);
 if(creatureOrigin===0||creatureOrigin===1)entry={...entry,creatureOrigin};
 const elementOrigin1411=entry.elementOrigin1411??(creatureOrigin===undefined?battlefieldElementOrigin1411(s,entry.source,entry.uid):undefined);
 if(elementOrigin1411!==undefined)entry={...entry,elementOrigin1411};
 const carrier1772=entry.uid&&s.players.flatMap(own=>own.battle).find(x=>layers(x).some(y=>y.uid===entry.uid&&(y.incarnation||0)===(entry.incarnation||0)));
 if(entry.g2530CreatureAbility===undefined&&card(entry.source)?.type!=='spell')entry={...entry,g2530CreatureAbility:creatureOrigin!==undefined||!!carrier1772&&isCreature(s,carrier1772)};
 if(carrier1772&&card(entry.source)?.type!=='spell'&&(card(carrier1772)?.id!==entry.source||carrier1772.godLinks?.length))
  entry={...entry,g1772CarrierCost:costValue(effectiveCard(carrier1772,s))===Infinity?'∞':costValue(effectiveCard(carrier1772,s))};
 if(entry.task)entry={...entry,task:{...entry.task,controller:entry.task.controller??p,
  ...(entry.g1772CarrierCost!==undefined?{g1772CarrierCost:entry.g1772CarrierCost}:{}),
  ...(entry.g2530CreatureAbility!==undefined?{g2530CreatureAbility:entry.g2530CreatureAbility}:{}),
  ...(entry.elementOrigin1411!==undefined?{elementOrigin1411:entry.elementOrigin1411}:{}),
  ...(entry.creatureOrigin!==undefined?{creatureOrigin:entry.creatureOrigin}:{})}};
 queue.push({...entry,player:p,effectId:s.effectSerial=(s.effectSerial||0)+1});
 const departure=departureTriggers1345.get(s);
 if(departure?.p===p&&departure.creatures.includes(entry.uid)&&card(entry.source)?.type==='creature')
  queue.push({...structuredClone(entry),player:p,effectId:++s.effectSerial});
 if(self){
  if(doubles&&!competing){
   if(!ctx.doubleEntry){
    s.extLimits=(s.extLimits||[]).filter(r=>r.kind!=='g1300DoubleEntry'||r.player!==p);
    ctx.doubleEntry=true;
   }
   queue.push({...structuredClone(entry),player:p,effectId:++s.effectSerial});
  }
  if(!ctx.g2277Tamaseed)extra.copyEntry(s,p,ctx,entry);
  if(doubles&&!competing)extra.copyEntry(s,p,ctx,entry);
 }
}
function speedTapOnEntry(s,p,c,evolved){
 if(c.type==='creature'&&evolved&&s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1933EvolutionTap)))return true;
 // Static grants on the battlefield do not give the entering creature a keyword yet.
 return c.type==='creature'&&s.players[1-p].battle.some(x=>{
  const rule=card(x).g609TapEntry;
  return rule&&(evolved||c.speedAttacker||rule.mach&&c.machFighter)&&isCreature(s,x)&&!abilitiesIgnored(s,x);
 });
}
function typedTapOnEntry720(s,p,c){
 if(c.type!=='creature')return false;
 const colors=civilizations(c);
 return s.players.some((owner,who)=>owner.battle.some(source=>{
  const rule=!source.sealed&&isCreature(s,source)&&effectiveCard(source,s).g720TapEntry;
  if(rule?.silentOwn)return who===p&&!!c.g496Silent;
  if(!rule||who===p&&!rule.both)return false;
  if(rule.all)return true;
  if(rule.belowOwnMana)return costValue(c)<owner.mana.length;
  if(rule.exceptColor)return !colors.includes(rule.exceptColor);
  return rule.colors.some(color=>colors.includes(color));
 }));
}
function lowerPowerTapOnEntry2078(s,p,inst){
 return s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&
  effectiveCard(x,s).g2078LowerPowerEntryTap&&power(inst,false,s)<power(x,x.uid===s.attack?.attacker,s));
}
function evolutionPlaced849(s,p,entrant,battleBase=true,entry=false){
 if(!isEvolution(entrant)||!isCreature(s,entrant))return;
 const placed=effectiveCard(entrant,s);
 if(!entry&&placed.g2498Placed&&!entrant.sealed&&!abilitiesIgnored(s,entrant)&&!selfTriggersStopped(s,p)&&entrant.under?.some(x=>isCreature(s,x)&&!isEvolution(x)))enqueueEffect(s,p,{uid:entrant.uid,incarnation:entrant.incarnation||0,source:entrant.cardId,effect:'extended',task:extra.task('g34_Sequence',p,entrant.cardId,{uid:entrant.uid,incarnation:entrant.incarnation||0,defs:placed.g34Tasks})});
 if(battleBase)for(const x of s.players[p].battle){
  if(x===entrant||x.sealed||x.faceDown||!card(x).g849EvolutionPlaced||!isCreature(s,x))continue;
  const mode=effectiveCard(x,s).g849EvolutionPlaced;
  if(!mode)continue;
  const op={draw:'draw',discard:'discard',ramp:'g34_Ramp',shield:'g34_ShieldTop',destroyBlocker:'g34_Target'}[mode];
  const effect=mode==='discard'?extra.task(op,1-p,x.cardId,{n:1,causedBy:p}):
   extra.task(op,p,x.cardId,mode==='destroyBlocker'?{to:'grave',filter:{blocker:true}}:{n:1});
  enqueueEffect(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:effect});
 }
 for(const owner of [s.active,1-s.active])for(const x of s.players[owner].battle){
  if(x===entrant||x.sealed||x.faceDown||!card(x).g1159OtherEvolutionDestroy||!isCreature(s,x)||
   !effectiveCard(x,s).g1159OtherEvolutionDestroy)continue;
  const task=extra.task('g34_SelfDestroy',owner,x.cardId,{uid:x.uid,incarnation:x.incarnation||0});
  enqueueEffect(s,owner,{uid:x.uid,source:x.cardId,effect:'extended',task});
 }
}
// Watchers stay face up after evolution, while each base supplies its pre-evolution race.
function evolutionWatch721(s,p,entrant,baseRaces){
 for(const source of s.players[p].battle){
  if(source===entrant||source.sealed||!isCreature(s,source))continue;
  const races=effectiveCard(source,s).g721EvolutionWatch;
  if(!races)continue;
  for(const base of entrant.under||[]){
   if(!races.some(race=>baseRaces.get(base.uid)?.includes(race)))continue;
   enqueueEffect(s,p,{uid:source.uid,source:source.cardId,effect:'extended',task:extra.task('g34_Draw',p,source.cardId,{n:1,optional:true})});
  }
 }
}
// Check all entry triggers after the new top card has entered (603.5a).
function entryBreakShort770(s,p,c){
 return c.g770EntryBreakMin!==undefined&&p!==s.active&&(s.players[p].brokenThisTurn||0)<c.g770EntryBreakMin;
}
function eligibleExtraEntry527(c,origin,options={}){
 return (c.g527ExtraEntry||[]).filter(a=>(!a.g2572DDDOnly||origin===null||options.ddd)&&(!a.g2495PaidVividOnly||options.g2495VividPaid)&&(a.origin===undefined||a.origin===origin)&&
  (a.fromHand===undefined||origin!=null&&a.fromHand===(origin==='hand')));
}
function attachAura1352(s,p,aura,host,origin,options={}){
 if(!canPlaceAbove2275(s,host))return;
 const alreadyAttached=!!aura.auraTo1352;
 // 310.6/310.7a: attachment order is fixed; evolution goes below the auras.
 const ordered=s.players.flatMap(own=>own.battle);
 s.g1867AuraAttachSerial=Math.max(s.g1867AuraAttachSerial||0,ordered.length,...ordered.map(x=>x.g1867AttachOrder||0))+1;
 aura.g1867AttachOrder=s.g1867AuraAttachSerial;
 aura.auraTo1352={uid:host.uid,incarnation:host.incarnation||0};
 const c=card(aura);
 let firstAttach1812=false;
 if(c.g1812FirstAttachName){
  const stamp=p+':aura1812:'+c.g1812FirstAttachName;
  firstAttach1812=s.once?.[stamp]!==s.turn;
  (s.once??={})[stamp]=s.turn;
 }
 if(!alreadyAttached){
  aura.incarnation=(aura.incarnation||0)+1;
  aura.entered=s.turn;aura.tapped=false;aura.cardOwner??=p;
  s.players[p].hasAuras1352=true;
  s.players[p].battle.push(aura);
 }
 log(s,p,'entry',c.name+'を'+card(host).name+'に付ける',{cardId:c.id});
 if(!alreadyAttached){extra.six.elementEntry2574(s,p,aura,options);extra.six.rokka1372(s,p,options.paidMana);extra.entry(s,p,aura,{selfMuted:false,allEntryMuted:false,origin});}
 if(c.g1421AuraAttach&&!abilitiesIgnored(s,aura))
  enqueueEffect(s,p,{uid:aura.uid,incarnation:aura.incarnation,source:c.id,effect:'extended',
   task:extra.task('g34_Sequence',p,c.id,{uid:aura.uid,incarnation:aura.incarnation,defs:auraDefs1808(s,p,host,c.g1421AuraAttach.map(d=>d.op==='PokopySearch1812'?{...d,firstAttach:firstAttach1812}:['AuraCountDraw1431','ManaAura1437','AuraIf1444','AuraHostGrant1460','AuraHostUntap1472'].includes(d.op)?{...d,host:{...aura.auraTo1352}}:d))})});
 if(c.g1362AuraBounce&&!abilitiesIgnored(s,aura))
  enqueueEffect(s,p,{uid:aura.uid,incarnation:aura.incarnation,source:c.id,effect:'extended',
   task:extra.task('g34_Target',p,c.id,{anyOwner:true,to:'hand',toOwnerHand:true,optional:true,
    title:'持ち主の手札に戻すクリーチャーを1体まで選ぶ'})});
 if(c.g1354AttachFromGrave&&!abilitiesIgnored(s,aura)){
  enqueueEffect(s,p,{uid:aura.uid,incarnation:aura.incarnation,source:c.id,effect:'extended',
   label:'墓地からオーラを付ける',task:extra.task('g34_AuraFromGrave1354',p,c.id,{
    host:{...aura.auraTo1352},max:c.g1354AttachFromGrave
   })});
 }
 if(c.g2366Giga&&!options.g2366NoGR)extra.put(s,extra.task('g34_GigaRun2366',p,c.id,{uid:aura.uid,mode:'grOnly',left:1,newHosts:[]}));
 auraEvent1434(s,p,host,'g1808HostAttach');
 for(const source of s.players[p].battle){
  if(!source.auraTo1352||!card(source.cardId).g1352AuraDraw||abilitiesIgnored(s,source)||
     !auraHost1352(s,p,source.auraTo1352))continue;
  enqueueEffect(s,p,{uid:source.uid,source:source.cardId,effect:'extended',
   task:extra.task('g34_Sequence',p,source.cardId,{defs:[{op:'Draw',n:1,optional:true}]})});
 }
}
function auraAttackEnd1353(s,p,host,attack={}){
 auraEvent1434(s,p,host,'g1437HostAttackEnd',{brokenShields:attack.g1812BrokenShields||0});
 for(const a of attachedAuras1352(s,p,host)){
  const c=card(a.cardId);
  if(!c.g1353DLSys||abilitiesIgnored(s,a))continue;
  const ref={uid:a.uid,incarnation:a.incarnation||0};
  enqueueEffect(s,p,{...ref,source:c.id,effect:'extended',label:'DL-Sys',
   task:extra.task('g34_GraveSpell594',p,c.id,{...ref,g1353DLSys:true})});
 }
}
function finishAura1352(s){
 const a=s.aura1352;
 if(!a?.grUid||s.decision||s.leaving||s.lossEvent||gameFinished(s))return;
 const own=s.players[a.player],host=own.battle.find(x=>x.uid===a.grUid&&!x.sealed&&!x.faceDown&&isCreature(s,x));
 if(!host&&(s.extTasks?.length||s.pendingEffects?.length))return;
 delete s.aura1352;
 if(host)attachAura1352(s,a.player,a.inst,host,a.origin,a);
 else own[a.origin].splice(a.originIndex??own[a.origin].length,0,a.inst);
}
function beginAura1352(s,p,inst,entryOptions){
 const origin=entryOptions.origin||'hand',originIndex=entryOptions.auraOriginIndex;
 if(!auraPlacementPossible1352(s,p)){
  s.players[p][origin].splice(originIndex??s.players[p][origin].length,0,inst);
  return;
 }
 s.aura1352={player:p,inst,origin,originIndex,...(entryOptions.paidMana?{paidMana:true}:{})};
 if(card(inst).g2366Giga&&entryOptions.g1811AuraHost){const host=auraHost1352(s,p,entryOptions.g1811AuraHost);delete s.aura1352;if(host){attachAura1352(s,p,inst,host,origin,entryOptions);}else s.players[p][origin].splice(originIndex??s.players[p][origin].length,0,inst);return;}
 if(entryOptions.g1811AuraHost!==undefined){
  if(entryOptions.g1811AuraHost){
   const host=auraHost1352(s,p,entryOptions.g1811AuraHost);
   delete s.aura1352;
   if(host)attachAura1352(s,p,inst,host,origin,entryOptions);
   else s.players[p][origin].splice(originIndex??s.players[p][origin].length,0,inst);
  }else{s.aura1352.grUid=s.players[p].gr[0].uid;grSummon(s,p);}
  return;
 }
 s.decision={type:'aura1352',player:p,title:'オーラを付ける方法を選ぶ',source:inst.cardId};
}
function enterCreature(s,p,inst,baseUid=null,entryOptions={}){
 if(card(inst).type==='weapon'&&inst.weaponTo&&!canEquip2358(s,p,equipmentHost1361(s,p,inst.weaponTo),inst)){
  // An impossible attachment from extra stays there; no entry/extra-arrival event occurs.
  delete inst.weaponTo;delete inst.dragheartFlipped;delete inst.g2387Field;
  if(!s.players[p].extra.some(x=>x.uid===inst.uid))s.players[p].extra.push(inst);
  return;
 }

 if(card(inst).type==='aura'){if(extra.replaceEntry(s,p,inst,null,entryOptions))return;beginAura1352(s,p,inst,entryOptions);return;}
 delete inst.g39GraveColors;if(extra.saga.beginMDeck(s,p,inst,baseUid,entryOptions))return;if(extra.cyber.beforeEnter(s,p,inst,baseUid,entryOptions))return;
 if(!entryOptions.g753Swap&&!canEnterCreature(s,p,card(inst),{...entryOptions,committed:true}))throw Error('このクリーチャーは現在出せません');
 if(!entryOptions.g31Force&&extra.phoenix.complex(s,p,card(inst),entryOptions)&&!Array.isArray(baseUid)){extra.phoenix.beginPut(s,p,inst,baseUid,entryOptions);return;}
 if(extra.phoenix.beginLink(s,p,inst,baseUid,entryOptions))return;
 if(card(inst).ultraEvolution&&!Array.isArray(baseUid)){extra.bolshack.beginPut(s,p,inst,baseUid,entryOptions);return;}
 if(card(inst).graveEvolution&&!Array.isArray(baseUid)){extra.beginGravePut(s,p,inst,baseUid,entryOptions);return;}
 const baseWasCreature=!!baseUid&&s.players[p].battle.some(x=>x.uid===baseUid&&isCreature(s,x)),baseWasEvolution=!!baseUid&&s.players[p].battle.some(x=>x.uid===baseUid&&isEvolution(x));
 const innocentBases2556=s.players[p].battle.filter(x=>card(x.cardId).psychic&&card(x.cardId).g1085Back?.type==='gear'&&!x.g1085Awakened&&!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2556Innocent).map(x=>({uid:x.uid,incarnation:x.incarnation||0}));
 const printed=card(inst);
 let c=printed;if(c.triggerPlus)inst.triggerPlus=!!entryOptions.plus;delete inst.g11Sideways;
 // Inherited/explicit tapped entry exists before static entry-state effects (QA40969).
 const initialTap1619=!!entryOptions.tapped||s.players[p].battle.some(x=>
  (Array.isArray(baseUid)?baseUid.includes(x.uid):x.uid===baseUid)&&x.tapped);
 if(!entryOptions.g753Swap&&extra.replaceEntry(s,p,inst,baseUid,{...entryOptions,g1619InitialTap:initialTap1619}))return;
 if(c.g1357CopyOnEntry&&!abilitiesIgnored(s,inst)&&!Object.hasOwn(entryOptions,'g1357BecomeTarget')){
  (s.players[p].g34Holding??=[]).push(inst);
  extra.put(s,extra.task('g34_CopyOnEntry1357',p,inst.cardId,{held:inst.uid,baseUid,entryOptions}));
  return;
 }
 if((c.g1304ShieldForce||c.g1486ShieldForce)&&!entryOptions.g1304ShieldChosen&&!abilitiesIgnored(s,inst)&&extra.six.entryShieldForce1304(s,p,inst,baseUid,entryOptions))return;
 if(c.g728CrossOnEntry&&extra.six.crossEntry728(s,p,inst,baseUid,entryOptions))return;
 if(baseUid){
  const baseIds=Array.isArray(baseUid)?baseUid:[baseUid];
  const psychic=s.players[p].battle.find(x=>x.psychicLinks?.length&&baseIds.includes(x.uid)&&
   !entryOptions.psychicBaseOrder?.[x.uid]);
  if(psychic){
   const owner=psychic.cardOwner??p;
   (s.players[p].g34Holding??=[]).push(inst);
   extra.put(s,extra.task('g34_PsychicBaseOrder1355',owner,inst.cardId,{
    target:inst.uid,baseUid,entryOptions,controller:p,host:psychic.uid
   }));
   return;
  }
 }
 const placementTapped=opponentTapsPlacement1038(s,p);
 const asCreature=wouldEnterCreature(s,p,c);
 // Entry state can refer to the printed creature type before an ACE becomes a Tamaseed (QA 41990, 42928).
 const unpaidTap2309=asCreature&&!entryOptions.paidMana&&s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2309UnpaidTap);
 const typedTap=unpaidTap2309||placementTapped||typedTapOnEntry720(s,p,c)||asCreature&&lowerPowerTapOnEntry2078(s,p,inst)||asCreature&&c.speedAttacker&&
  s.players.some(owner=>owner.battle.some(x=>card(x).g847SpeedTap&&isCreature(s,x)&&!abilitiesIgnored(s,x)));
 const firstCreatureTap=c.type==='creature'&&extra.tapEntry(s,p);
 const baseIds=Array.isArray(baseUid)?baseUid:[baseUid];
 const evolvingAuras1807=baseIds.flatMap(uid=>{const base=s.players[p].battle.find(x=>x.uid===uid);return base?attachedAuras1352(s,p,base):[];});
 const baseWasTamaseed=c.g1052TamaseedEntry&&s.players[p].battle.some(x=>
  baseIds.includes(x.uid)&&extra.six.matches(s,p,x,{g295Tamaseed:true}));
 const baseRaces=baseUid?new Map(s.players[p].battle
  .filter(x=>baseIds.includes(x.uid)&&isCreature(s,x))
  .map(x=>[x.uid,String(effectiveCard(x,s,true).race||'')])):null;
 if(c.g432EntryTap&&extra.six.optionalEntry432(s,p,inst,baseUid,entryOptions,!!(entryOptions.tapped||typedTap||extra.tapEntry(s,p)||speedTapOnEntry(s,p,c,isEvolution(inst)||!!(c.neoEvolution&&baseUid))||s.players[1-p].battle.some(x=>effectiveCard(x,s).opponentTapEntry||effectiveCard(x,s).g35Venom)||s.players[p].battle.some(x=>(Array.isArray(baseUid)?baseUid.includes(x.uid):x.uid===baseUid)&&x.tapped))))return;
 if(entryOptions.mugenBases)attachMugenBases(s,p,inst,entryOptions.mugenBases);delete inst.g22ManaAllowed;delete inst.originalEntryTurn;if(inst.g2428FaceUpTurn!==undefined){delete inst.faceUp;delete inst.g2428FaceUpTurn;}inst.entered=s.turn;if(entryOptions.execution!==false&&entryOptions.origin==='hand')inst.g2576HandSummoned=s.turn;else delete inst.g2576HandSummoned;inst.g1974Entry={active:s.active,ownTurn:s.players[s.active].turns};inst.tapped=!!(entryOptions.tapped||typedTap||firstCreatureTap||asCreature&&(c.g295EnterTapped&&!abilitiesIgnored(s,inst)||c.g32Complex&&!abilitiesIgnored(s,inst)||c.g26Zaze&&!abilitiesIgnored(s,inst)||s.players[1-p].battle.some(x=>effectiveCard(x,s).opponentTapEntry||effectiveCard(x,s).g35Venom)));inst.incarnation=(inst.incarnation||0)+1;
 if(entryOptions.origin==='grave')inst.g1236GraveArrival=s.turn;
 if(entryOptions.g31Force||extra.phoenix.complex(s,p,c,entryOptions))extra.phoenix.attach(s,p,inst,baseUid,entryOptions);
 else if(c.g831SingleDeckEvolution){
  const own=s.players[p],uid=entryOptions.g831DeckBase;
  own.g34Protected=own.g34Protected.filter(x=>x!==uid);
  const base=remove(own.deck,uid);
  clearBattleState(base,'battle');inst.under=[base];
 }
 else if(c.g45MDeck&&entryOptions.g45MDeckReady){inst.under=entryOptions.g45MDeckBase?[entryOptions.g45MDeckBase]:[];}
 else if(c.g48HandEvolution){extra.cyber.attachHandEvolution(s,p,inst,baseUid);}
 else if(c.graveEvolution){if(!baseUid.length||new Set(baseUid).size!==baseUid.length||!baseUid.every(uid=>s.players[p].grave.some(x=>x.uid===uid&&card(x).type==='creature')))throw Error('墓地進化元が正しくありません');inst.under=baseUid.map(uid=>{const x=remove(s.players[p].grave,uid);clearBattleState(x,'battle');x.g1236GraveArrival=s.turn;return x;});}
 else if(c.ultraEvolution){const list=baseUid.map(uid=>s.players[p].battle.find(x=>x.uid===uid)),allowed=ultraBases(s,p,c);if(!list.length||new Set(baseUid).size!==baseUid.length||list.some(x=>!allowed.includes(x))||list.reduce((n,x)=>n+costValue(effectiveCard(x,s)),0)<20)throw Error('超無限進化の進化元が正しくありません');if(!entryOptions.ignoreEntry)for(const x of list)extra.evolutionBase(s,p,x);inst.under=list;inst.tapped=!!entryOptions.tapped||typedTap||list.some(x=>x.tapped)||extra.tapEntry(s,p)||s.players[1-p].battle.some(x=>effectiveCard(x,s).opponentTapEntry);inst.buff=list.reduce((n,x)=>n+(x.buff||0),0);inst.unblocked=list.some(x=>x.unblocked);inst.powerModifiers=list.flatMap(x=>structuredClone(x.powerModifiers||[]));inst.tapLocks=list.flatMap(x=>x.tapLocks||[]);if(list.some(x=>x.gospelSpeed===s.turn))inst.gospelSpeed=s.turn;for(const x of list){remove(s.players[p].battle,x.uid);extra.inherit(s,x,inst);if(s.attack?.attacker===x.uid)s.attack.attacker=inst.uid;if(s.attack?.target===x.uid)s.attack.target=inst.uid;}log(s,p,'evolve','コスト合計'+list.reduce((n,x)=>n+costValue(card(x)),0)+'の'+list.length+'体から'+c.name+'へ進化',{cardId:c.id});}
 else if(c.manaEvolution){const base=s.players[p].mana.find(x=>x.uid===baseUid&&x.uid!==inst.uid);if(!base||!matchesEvolution(base,c.evolution,s,c))throw Error('マナ進化元が正しくありません');remove(s.players[p].mana,baseUid);clearBattleState(base,'battle');inst.under=[base];}
 else if(c.g1351GraveNeo&&baseUid&&graveNeoBases1351(s,p,c).some(x=>x.uid===baseUid)){
  const base=remove(s.players[p].grave,baseUid);
  clearBattleState(base,'battle');inst.under=[base];
  log(s,p,'evolve',`${card(base).name}を墓地から進化元にして${c.name}へ進化`,{cardId:c.id});
 }
 else if(c.evolution||(c.neoEvolution&&baseUid)){const base=s.players[p].battle.find(x=>x.uid===baseUid);if(!base||!(c.g1725GearEvolution?evolutionBases(s,p,c).includes(base):matchesEvolution(base,c.evolution||c.neoEvolution,s,c)))throw Error('進化元が正しくありません');if(!entryOptions.ignoreEntry)extra.evolutionBase(s,p,base);remove(s.players[p].battle,baseUid);inst.under=[base];inst.tapped=!!entryOptions.tapped||typedTap||base.tapped||extra.tapEntry(s,p)||s.players[1-p].battle.some(x=>effectiveCard(x,s).opponentTapEntry);inst.buff=base.buff||0;inst.unblocked=base.unblocked||false;if(base.tapLocks)inst.tapLocks=[...base.tapLocks];if(base.buffSources)inst.buffSources=base.buffSources.map(x=>({...x}));if(base.unblockSpellCost)inst.unblockSpellCost=base.unblockSpellCost;if(base.powerModifiers)inst.powerModifiers=structuredClone(base.powerModifiers);if(base.skipUntap)inst.skipUntap=true;if(base.justDiverActive)inst.justDiverActive=true;for(const k of['g393JCopies','g393JZero'])if(base[k])inst[k]=structuredClone(base[k]);if(base.gospelSpeed===s.turn)inst.gospelSpeed=s.turn;if(base.g19Protected)inst.g19Protected=true;if(base.g19Blocker!==undefined)inst.g19Blocker=base.g19Blocker;

  extra.inherit(s,base,inst);if(s.attack?.attacker===baseUid)s.attack.attacker=inst.uid;
  if(s.attack?.target===baseUid)s.attack.target=inst.uid;
  log(s,p,'evolve',`${card(base).name}から${c.name}へ進化`,{cardId:c.id});
 }
 // An already blocking unit remains the blocker when its top card changes by evolution.
 if(s.attack?.blockUid&&baseIds.includes(s.attack.blockUid)&&layers(inst).some(y=>y.uid===s.attack.blockUid)){
  const before=s.attack.blockUid;s.attack.blockUid=inst.uid;
  if(s.attack.g209BlockingUid===before)s.attack.g209BlockingUid=inst.uid;
 }
 // Rule310.7 also preserves attachments through compound and multi-base evolution.
 for(const aura of evolvingAuras1807)if(s.players[p].battle.includes(aura))aura.auraTo1352={uid:inst.uid,incarnation:inst.incarnation||0};
 // Linked Psychic cards become individual cells under an evolution (QA48139).
 if(inst.under?.some(x=>x.psychicLinks?.length))inst.under=inst.under.flatMap(x=>{
  if(!x.psychicLinks?.length)return [x];
  const parts=[x,...x.psychicLinks],order=entryOptions.psychicBaseOrder?.[x.uid];
  delete x.psychicLinks;
  for(const part of parts)part.psychicCell=true;
  if(Array.isArray(order))return order.map(uid=>parts.find(y=>y.uid===uid));
  return order?parts.sort((a,b)=>Number(b.uid===order)-Number(a.uid===order)):parts;
 });
 if(placementTapped||asCreature&&!inst.tapped&&speedTapOnEntry(s,p,c,isEvolution(inst)))inst.tapped=true;
 if(asCreature&&entryOptions.g1619Untapped){
  // The replacement removes inherited tapping, then every state-defining effect applies.
  inst.tapped=!!(typedTap||firstCreatureTap||c.g295EnterTapped&&!abilitiesIgnored(s,inst)||
   c.g32Complex&&!abilitiesIgnored(s,inst)||c.g26Zaze&&!abilitiesIgnored(s,inst)||
   s.players[1-p].battle.some(x=>effectiveCard(x,s).opponentTapEntry||effectiveCard(x,s).g35Venom)||
   speedTapOnEntry(s,p,c,isEvolution(inst)));
 }
 // A prior replacement (including discarded Baiken) prevents another replacement (QA39415).
 if(asCreature&&inst.tapped&&!entryOptions.replacement&&peachCastle1619(s,p))inst.tapped=false;
 if(aceColor(c)&&aceMutesOnEntry(s,c))inst.aceIgnored=true;
 // A creature entering from the graveyard cannot observe its own departure (QA 43059).
 observeGraveDepartures1300(s);
 const colorSource=printedCard1363(inst);
 if(colorSource.g1363JoeStar)s.g1363JoePlayed=true;
 if(colorSource.g1364Gyou||colorSource.g1364Sonic||colorSource.g2277Blue||colorSource.g2277Nori||colorSource.g2480Kesh||colorSource.g2591Vulcan)s.g1364EntryRules=true;
 if(grantsCivilizations1363(colorSource))inst.g1363ColorOrder=nextColorOrder1363(s);
 s.players[p].battle.push(inst);noteZone1653(s,p,'battle',inst);
 if(isEvolution(inst)&&isCreature(s,inst))for(const ref of innocentBases2556){
  const source=layers(inst).find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);
  if(!source||source===inst)continue;
  const gear=detachBattleSource(s,p,inst,source.uid,false);if(!gear)continue;
  // detachBattleSource already promotes earlier cards in place. Only Innocent changes face.
  delete gear.under;delete gear.godLinks;
  s.players[p].battle.push(gear);
  flipFace2496(s,{owner:p,uid:gear.uid,incarnation:gear.incarnation||0,face:'back'});
  if(card(gear).type==='gear')extra.crossOnEntry(s,p,inst,[gear.uid]);
 }
 if(entryOptions.g2347BadPaid)(s.g29Delays??=[]).push({p,uid:inst.uid,incarnation:inst.incarnation||0,turn:s.turn,kind:'destroy',source:c.id});
 if(entryOptions.g1498Grant){const g=entryOptions.g1498Grant,scope=g.spell?{spellSource:g.source,spellCost:costValue(playFaces(card(g.source)).at(-1))}:{};if(g.permanent||g.untilStart)(s.extLimits??=[]).push({kind:'g521Grant',ref:{uid:inst.uid,incarnation:inst.incarnation||0},grant:g.grant,...(g.untilStart?{expires:'start',who:g.controller}:{}),...scope});else(inst.g34Grants??=[]).push({turn:s.turn,...g.grant,...scope});if(g.delayed)inst.g34Delayed={turn:s.turn,to:g.delayed,source:g.source,controller:g.controller};}
 if(c.g1367Duelist)s.g1367Duelists=true;if(c.g1365DeckShuffle||c.g2430DeckBottom){s.g1365DeckRules=true;trackDeckOrigins1365(s);}
 const copyTarget=entryOptions.g1357BecomeTarget&&s.players[1-p].battle.find(x=>x.uid===entryOptions.g1357BecomeTarget);
 if(copyTarget)copyCreature1357(s,p,inst,copyTarget,true);
 if(inst.g1357Copies?.length)c=card(inst);
 if(s.format===ADVANCE&&entryOptions.origin==='grave')queueRitual(s,p,'revive');
 if(c.g1240HandEnd)(s.g1240FishEntry??=[null,null])[p]=s.turn;
 if(entryOptions.origin==='extra'&&isCreature(s,inst))(s.g2143ExtraEntryTurns??=[null,null])[p]=s.turn;
 if(entryOptions.g1084SealedEntry){
  // Placement restrictions and replacements above still apply (QA48927).
  // Apply placement states, including EX Life, before any entry observer sees this creature.
  const lifeDefinition=inst.g1357Copies?.length?printed:effectiveCard(inst,s);
  if(lifeDefinition.exLife)for(let n=0;n<(lifeDefinition.extraExLife?2:1)&&s.winner===null&&!s.lossEvent;n++)shieldTop(s,p,lifeDefinition,inst);
  if(s.winner===null&&!s.lossEvent)seal(s,p,[inst.uid],1,{g2351Entering:true});
  (s.noManaUse??=[false,false])[p]=true;
  return;
 }
 if(entryOptions.g2289Dash)inst.g2289DashTurn=s.turn;
 const godEntry1877=extra.six.captureGodEntry1877(s,p,inst);
 const godEntryRef2288=c.g2288EntryGodSource?{uid:inst.uid,incarnation:inst.incarnation||0}:null;
 if(entryOptions.g728CrossIds?.length)extra.crossOnEntry(s,p,inst,entryOptions.g728CrossIds);extra.history.d2Entry(s,p,inst);inst=extra.phoenix.link(s,p,inst,entryOptions);inst=extra.saga.linkM(s,p,inst,entryOptions);if(c.balchuris)(s.g23BalEntered??=[null,null])[p]=s.turn;if(c.g790AttackDeclare)(s.g790CTEntered??=[null,null])[p]=s.turn;if(c.type==='creature')(s.g7Entries??=[0,0])[p]++;refreshDynamicTypes(s);if(isCreature(s,inst)&&s.metrics[p].firstCreature===null)s.metrics[p].firstCreature=s.players[p].turns;
 if(entryOptions.g1082Dragon||entryOptions.g31Partner)extra.six.kachuaDragon(s,p,inst,entryOptions);
 if(entryOptions.g791Grant&&!inst.sealed&&isCreature(s,inst))extra.six.deploymentGrant791(s,p,inst,entryOptions.g791Grant,entryOptions.g791Spell,entryOptions.g793FightOnEntry);
 if(entryOptions.g771SpeedSpell&&!inst.sealed&&isCreature(s,inst))extra.six.deploymentSpeed771(s,p,inst,entryOptions.g771SpeedSpell,entryOptions.g774Banky,entryOptions.g1317SpeedFromCreature);
 if(isCreature(s,inst)){
  s.players[p].enteredThisTurn=(s.players[p].enteredThisTurn||0)+1;
  entryOptions={...entryOptions,g1962EntryOrdinal:s.players[p].enteredThisTurn};
  s.creaturesEntered=(s.creaturesEntered||0)+1;
  if(!entryOptions.costPaid&&!entryOptions.paidMana)(s.g1315UnpaidEntryTurns??=[null,null])[p]=s.turn;
  if(c.g174End?.some(d=>d.g1096OtherEntries!==undefined)||c.g314OtherEntry?.g2091FirstOther)inst.g1096CountedEntryTurn=s.turn;
  if(c.g314OtherEntry?.g2091FirstOther)inst.g2091EntryOrdinal=s.players[p].enteredThisTurn;
 }
 if(entryOptions.g753Swap){
  const swap=entryOptions.g753Swap;
  if(card(inst).type==='seed'&&swap.tapped)inst.tapped=true;
  if(swap.attack&&isCreature(s,inst)){
   s.attack={...swap.attack};
   for(const key of ['attacker','target','blockUid'])if(s.attack[key]===swap.old)s.attack[key]=inst.uid;
   extra.swapped753(s,swap.old,inst);
  }
  log(s,p,'manaExchange',card(swap.source).name+'で'+card(inst).name+'をマナから入れ替えた',{cardId:inst.cardId});
 }
 if(c.g831SingleDeckEvolution&&entryOptions.execution)extra.summoned(s,p,inst);
 if(!entryOptions.ignoreEntry&&baseRaces?.size)evolutionWatch721(s,p,inst,baseRaces);
 if(!entryOptions.ignoreEntry&&inst.under?.length)evolutionPlaced849(s,p,inst,inst.under.some(x=>baseRaces?.has(x.uid)),true);
 extra.viride.entry(s,p,inst,!!entryOptions.ignoreEntry);
 const graveMuted=isCreature(s,inst)&&s.players[1-p].battle.some(x=>effectiveCard(x,s).entrySilence);if(graveMuted)s.g24EntryMute=p;
 const replacements=entryReplacements1364(s,p,inst);
 if(isCreature(s,inst)||replacements?.blue?.length)s.g1Entering={player:p,uid:inst.uid,cardId:inst.cardId,
  ...(!isCreature(s,inst)?{g2277Tamaseed:true}:{}),...(entryOptions.g2009DoubleEntry?{g2009DoubleEntry:true}:{}),
  ...(replacements?{replacements,definition:c.id}:{})};
 const brakkio=isCreature(s,inst)&&s.players[1-p].battle.find(x=>!x.sealed&&!x.faceDown&&
  effectiveCard(x,s).g1275Brakkio&&isCreature(s,x)&&!abilitiesIgnored(s,x));
 const oukaMuted=smallEntrySilence2333(s,p,inst);
 const allEntryMuted=graveMuted||isCreature(s,inst)&&(selfTriggersStopped(s,p)||extra.muteEntry(s,p));
 const selfMuted=allEntryMuted||!!brakkio||oukaMuted;
 // Entry history and opposing watchers also see entries that suppress the entering card's abilities.
 if(entryOptions.g2024Duelist&&isCreature(s,inst))extra.six.duelistEntry2024(s,p,inst,entryOptions.g2024Duelist);
 extra.six.observedEntry(s,p,inst,{...entryOptions,allEntryMuted,selfMuted});
 if(entryOptions.g1087Grant)extra.six.lostSignGrant1087(s,p,inst,entryOptions.g1087Grant);
 if(entryOptions.g1305ReductionSources&&!allEntryMuted&&!entryOptions.ignoreEntry&&!inst.sealed&&isCreature(s,inst)){
  const {uid,incarnation}=inst;
  for(const source of entryOptions.g1305ReductionSources)
   enqueueEffect(s,p,{uid,incarnation,source,effect:'extended',
    task:extra.task('g34_SelfGrant754',p,source,{uid,incarnation,g770LiveCreature:true,
     grant:{speedAttacker:true}})});
 }
 const deferCommand=card(inst.cardId).g1356VictoryPart&&victoryLinkGroups1356(s,p).length;
 if(!entryOptions.ignoreEntry)extra.entry(s,p,inst,{...entryOptions,selfMuted,allEntryMuted});
 // Removing a seal for a command entering is a state-based process, not a triggered ability (QA43351).
 // Ignoring entry effects also explicitly ignores this entry rule (QA47927).
 if(!deferCommand&&!entryOptions.ignoreEntry)extra.command(s,p,inst);
 if(!entryOptions.paidMana&&isCreature(s,inst)){
  (s.noManaUse??=[false,false])[p]=true;
  if(s.g2115NoManaCreatures?.turn!==s.turn)s.g2115NoManaCreatures={turn:s.turn,players:[false,false]};
  s.g2115NoManaCreatures.players[p]=true;
 }
 const lifeDefinition=inst.g1357Copies?.length?printed:effectiveCard(inst,s);
 if(lifeDefinition.exLife){for(let n=0;n<(lifeDefinition.extraExLife?2:1)&&s.winner===null;n++)withEffect(s,p,()=>shieldTop(s,p,lifeDefinition,inst));if(s.winner!==null){delete s.g24EntryMute;delete s.g1Entering;return;}}
 const firstNamedEntry=c.g1086FirstNamedEntry&&!(s.g1086NamedEntries?.[p]||[]).includes(c.name);
 if(firstNamedEntry)(s.g1086NamedEntries??=[[],[]])[p].push(c.name);
 // The turn player's replacement takes priority over an opponent's entry-trigger replacement (QA 33614).
 const doublePriority=s.active===p&&canDoubleEntry1300(s,p);
 const stopped=!replacements&&!doublePriority&&(graveMuted||!!brakkio||oukaMuted)||c.g31God&&genmuActive(s)&&costValue(c)<=5||c.abakuOni&&oniTime1303(s,p)||entryOptions.ignoreEntry||(isCreature(s,inst)&&(!c.stackOnlyEntry&&selfTriggersStopped(s,p)||extra.muteEntry(s,p)))||abilitiesIgnored(s,inst);
 extra.six.completeGodEntry1877(s,p,inst,godEntry1877,{...entryOptions,selfMuted:stopped,allEntryMuted});
 if(stopped&&(c.effect||c.dragonEntryTap))log(s,p,'triggerPrevented',`${c.name}自身の登場時能力は${abilitiesIgnored(s,inst)?'能力の無視':graveMuted?'ブラキオ龍樹':brakkio?card(brakkio).name:c.abakuOni&&oniTime1303(s,p)?'鬼タイム':extra.muteEntry(s,p)?'マリニャンX':oukaMuted?card(oukaMuted).name:'GG'}によりトリガーしない`,{cardId:c.id});
 if(!stopped){
  if(c.waveSummonCast&&entryOptions.execution)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',task:extra.task('waveGraveCast',p,c.id)});
  for(const index of entryOptions.g1994FortE||[]){const rule=c.g1994FortE?.[index];if(rule)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:rule.defs.map(d=>d.g1996PaidPower?{...d,filter:{...d.filter,belowPower:entryOptions.g1996FortEPowers?.[index]??0}}:d)})});}
  const defs=entryOptions.g1738FortE?c.g1738FortE?.defs:firstNamedEntry&&entryOptions.execution?[{op:'Custom',name:'extraTurn'}]:
   entryOptions.g1086FreeSummon?c.g1086FreeSummonEntry:entryOptions.execution?
    (entryOptions.origin==='mana'&&c.g1124ManaSummonEntry||c.g1087SummonEntry):entryOptions.g2402Doron?c.g1087SummonEntry:null;
  if(defs)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',
   task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs})});
 }
 // The alternative summon finishes before the entry triggers resolve (QA 48123).
 if(entryOptions.g1117MoveToExtra)
  extra.put(s,extra.task('g34_ExactMove',p,c.id,{
   owner:p,target:inst.uid,targetIncarnation:inst.incarnation,to:'extra',toOwnerExtra:true,controller:p
  }));
 if(!stopped&&entryOptions.g499Reduced&&c.g212CountDiscount?.entry&&!inst.sealed)
  enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',
   task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:c.g212CountDiscount.entry})});
 if(!stopped&&entryOptions.g777AltEntry&&c.g568Alt?.entry&&!inst.sealed)
  enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:c.g568Alt.entry})});
 if(!stopped&&effectiveCard(inst,s,true).justDiver)
  enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'justDiver'});
 if(c.g493SuperEntry&&entryOptions.super&&!stopped)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:c.g493SuperEntry})});
 if(c.g2447SeparateSuper&&entryOptions.super&&!stopped)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',label:'スーパー・S・トリガー（墓地の呪文を唱える）',task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:c.g437Super})});
 if(c.triggerPlus&&inst.triggerPlus&&!stopped&&c.g34Plus)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'extended',task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:c.g34Plus})});
 if(c.triggerPlus&&inst.triggerPlus&&!stopped&&!c.g34Plus)enqueueEffect(s,p,{uid:inst.uid,source:c.id,effect:'extended',task:extra.task('muteAttackLock',p,c.id)});
 if(c.g2312SeparateODrive&&c.g34Tasks?.length>1&&!stopped){
  for(const def of c.g34Tasks)enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,effect:'entry',label:def.entryLabel??(def.op==='Execute'?'光のO・ドライブ（呪文を唱える）':'闇のO・ドライブ（墓地から出す）'),g1357Entry:{...c,g34Tasks:[def]}});
 }else if(c.effect&&!(c.effect==='sixPhoto'&&!c.g34Tasks?.length)&&!stopped&&(!c.evolvedEntryOnly||isEvolution(inst))&&(!c.stackOnlyEntry||baseWasCreature)&&(!c.nonEvolutionBase||baseWasCreature&&!baseWasEvolution)&&(!c.summonedEntryOnly||entryOptions.execution!==false)&&(!c.g1052TamaseedEntry||baseWasTamaseed)&&(!c.g1982HandEntryOnly||entryOptions.origin==='hand'))enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,lastKnownPower:power(inst,false,s),lastKnownCost:effectiveCard(inst,s).cost,source:c.id,lastKnownCount:layers(inst).length,...(c.g2444Doran?{g2444TyrannoBase:[...(baseRaces?.values()||[])].some(r=>r.includes('ティラノ・ドレイク'))}:{}),super:!!entryOptions.super,effect:'entry',...(godEntryRef2288?{g2287GodSource:{primary:godEntryRef2288,root:{uid:inst.uid,incarnation:inst.incarnation||0},refs:layers(inst).map(y=>({uid:y.uid,incarnation:y.incarnation||0})),lastGodCount:1+(inst.godLinks?.length||0),lastCost:effectiveCard(inst,s).cost}}:{}),...(inst.g1357Copies?.length||inst.g1439PaidMask||inst.g1085Awakened&&card(inst.cardId).g1085Back||c.g1411BuzzRenda&&entryOptions.g1411BuzzN?{g1357Entry:buzzEntry1411(c,entryOptions.g1411BuzzN||0)}:{})});
 if(!stopped&&entryBreakShort770(s,p,c))enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,
  label:'シールド条件による自壊',effect:'extended',task:extra.task('g34_SelfDestroy',p,c.id,{uid:inst.uid,incarnation:inst.incarnation})});
 if(!stopped)for(const ability of eligibleExtraEntry527(c,entryOptions.origin??'hand',entryOptions)){
  if(ability.opponentTurnOnly&&s.active===p)continue;
  enqueueEffect(s,p,{uid:inst.uid,incarnation:inst.incarnation,source:c.id,label:ability.label,effect:'extended',
   task:extra.task('g34_Sequence',p,c.id,{uid:inst.uid,incarnation:inst.incarnation,defs:ability.defs})});
 }
 if(!entryOptions.ignoreEntry&&isDragon(c))for(const x of s.players[p].battle)if(effectiveCard(x,s).dragonEntryTap&&(!stopped||x.uid!==inst.uid)){const key=x.uid+'@'+(x.incarnation||0);if(s.once?.[key]!==s.turn)enqueueEffect(s,p,{uid:x.uid,source:x.cardId,effect:'dragonEntryTap',key});}
 if(!entryOptions.ignoreEntry&&!allEntryMuted&&isDragon(c))for(const x of s.players[p].battle)if(effectiveCard(x,s).g142Rip)enqueueEffect(s,p,{uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',task:extra.task('g34_Draw',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,n:1,optional:true})});
 if(entryOptions.g781HyperEntry&&!inst.sealed&&isCreature(s,inst))
  extra.six.hyperEntry781(s,p,inst,entryOptions.g781HyperEntry);
 if(entryOptions.g1668Receipt)for(const follow of s.extTasks||[]){
  const ref=follow.grRef;if(['g34_GrFollow1668','g34_GrFollow2366'].includes(follow.op)&&ref?.uid===inst.uid&&ref.incarnation===(inst.incarnation||0)){follow.arrived=true;const n=power(inst,false,s);follow.grLastPower=n===Infinity?'∞':n===-Infinity?'-∞':n;}
 }
 delete s.g24EntryMute;delete s.g1Entering;
 if(deferCommand&&!s.decision)advanceVictoryLink1356(s,p,entryOptions.ignoreEntry?null:inst);
}
// A borrowed ability is read even when its creature's abilities are ignored (QA49221).
export function attackAbilities(s,p,x,reference){
 const definition=(state,unit)=>{const old=borrowedDefinition1370.get(state);borrowedDefinition1370.set(state,unit.uid);try{return effectiveCard(unit,state);}finally{if(old===undefined)borrowedDefinition1370.delete(state);else borrowedDefinition1370.set(state,old);}};
 return borrowedAttackAbilities(s,p,x,reference,{definition,card,copySource,cost:costValue,layers,turboReady:(s,p,x)=>extra.six.turboReady756(s,p,x)});
}
function borrowedAttackSource1370(source){
 let c=card(source);if(!c?.referenceId)return false;for(let i=0;c?.referenceId&&i<12;i++)c=card(c.referenceId);
 return !!c?.g1370BorrowAttack;
}
function withoutBorrowedAttack1370(s,source,fn){
 if(!borrowedAttackSource1370(source))return fn();
 const attack=s.attack,lifecycle=s.attackLifecycle;delete s.attack;delete s.attackLifecycle;
 try{return fn();}finally{if(attack===undefined)delete s.attack;else s.attack=attack;if(lifecycle===undefined)delete s.attackLifecycle;else s.attackLifecycle=lifecycle;}
}
function resolveBorrowedAttack1370(s,entry){
 return withEffect(s,entry.player,()=>withAbilitySource(s,entry.source,()=>resolveEntryCore(s,entry),undefined,undefined,entry));
}
// Borrowing chooses a printed entry ability; no creature enters and no watchers fire.
export function entryAbilities(s,p,original,reference){
 const c=card(original),source=copySource(original,reference.source),uid=reference.uid,incarnation=reference.incarnation||0,key=uid+'@'+incarnation+':borrow:'+original;
 const base={player:p,uid,incarnation,source,original,lastKnownPower:reference.lastKnownPower},out=[];
 const add=(label,effect,more={})=>out.push({...base,label,effect,...more});
 const extended=(label,op,more={})=>add(label,'extended',{task:extra.task(op,p,source,{uid,incarnation,...more})});
 const ordinaryJBig=reference.jBig&&{
  Nyani:{label:'相手のクリーチャーをすべてタップする',op:'g159C_TapEnemies'},
  Benzaman:{label:'カードを1枚引く',op:'g34_Draw',n:1},
  HitoridachiCamp:{label:'自分のクリーチャー1体をバトル中の破壊から守る',op:'g159C_BattleSafe1088'},
  HitoridachiKent:{label:'山札の上から1枚をシールド化する',op:'g34_ShieldTop',n:1},
  HitoridachiMonkid:{label:'クリーチャーをタップまたはアンタップする',op:'g159C_TapOrUntap'},
 }[c.g159CEffect];
 if(ordinaryJBig){
  const {label,op,...args}=ordinaryJBig;
  extended(label,op,args);
 }else if(c.type!=='spell'&&c.effect)add('出た時の効果','entry');
 if(c.g1635DragonWatch)extended('自分のドラゴンが出た時の破壊','g34_Sequence',{defs:c.g250EntryDraw.defs});
 if(c.g1698SummonEntry)extended('召喚による登場時の能力','g34_Sequence',{defs:c.g1698SummonEntry});
 if(reference.literal){
  const extraCount=Math.max(0,reference.literal-out.length);
  for(const ability of eligibleExtraEntry527(c,null).slice(0,extraCount))
   extended(ability.label,'g34_Sequence',{defs:ability.defs});
  return out;
 }
 const summonEntry=c.g997SummonEntry||c.g1087SummonEntry;
 if(summonEntry)extended('召喚して出た時','g34_Sequence',{defs:summonEntry});
 if(c.g1738FortE)extended('フォートE：'+c.g1738FortE.race,'g34_Sequence',{defs:c.g1738FortE.defs});
 for(const rule of c.g1994FortE||[])extended('フォートE：'+rule.race,'g34_Sequence',{defs:rule.defs});
 for(const ability of eligibleExtraEntry527(c,null))extended(ability.label,'g34_Sequence',{defs:ability.defs});
 if(c.justDiver)add('ジャストダイバー','justDiver');
 if(c.g414ShieldPlus)extended('シールド・プラス','g34_ShieldPlus414');
 if(c.g27Raid)extended('超魂レイド','g27_Raid');
 if(c.g2576DragonYobinion)extended('ドラゴン・ヨビニオン','g19Yobi',{max:costValue(card(reference.source))===Infinity?'∞':costValue(card(reference.source)),dragon2576:true,g831Subject:{uid,incarnation},g831LastCost:costValue(card(reference.source))===Infinity?'∞':costValue(card(reference.source))});
 if(c.yobinion)extended('ヨビニオン','g19Yobi',{max:costValue(card(reference.source))});
 if(c.g799DoubleYobi)extended('W・ヨビニオン','g19Yobi',{max:costValue(card(reference.source)),double799:true});
 if(c.samuraiGenerate)extended('侍流ジェネレート','g18_Generate');
 if(c.finalRev)extended('ファイナル革命',c.finalRev==='dogiten2403'?'g34_DogitenFinal2403':c.finalRev==='dogiradis1744'?'g34_DogiradisFinal1744':c.finalRev==='extreme'?'g26_Final':c.finalRev==='burst'?'g3_Final':c.finalRev==='dark'?'finalDark':c.finalRev==='nova'?'g8_Final':c.finalRev==='gira'?'g11_Final':'finalLight');
 if(c.shiroLock)extended('革命チェンジ登場時の呪文制限','g18_ShiraLock');
 if(c.redUntap)extended('アンタップ','redUntap');
 if(c.dragonEntryTap&&isDragon(c))add('ドラゴン登場時のタップ','dragonEntryTap',{key});
 if(c.darkEntryFight)extended('多色登場時のバトル','darkFight');
 if(c.g33Golgini)extended('アーマード・ドラゴン登場時のタップとアンタップ制限','g33_TapLock');
 if(c.voljaak)extended('クリーチャー登場時のシールド化','g7VolShield',{key});
 if(c.nacht)extended('大型クリーチャー登場時のマナ追加','g16Nacht');
 if(c.secondEntryLook)extended('2体目登場時の手札・マナ追加','g1_Look');
 if(c.secondEntrySacrifice)extended('2体目登場時の破壊','g24_Timp');
 if(c.abyssJaga)extended('山札から登場時のアビス展開','g13_JagaRevive',{key,max:costValue(card(reference.source))});
 if(entryBreakShort770(s,p,c))extended('シールド条件による自壊','g34_SelfDestroy');
 if(c.cobra&&p!==s.active&&(s.players[p].brokenThisTurn||0)<2)extended('シールド条件による自壊','g19CobraDie');
 if(c.tryshot&&p!==s.active)extended('相手ターン登場時の自壊','g8_TryDie');
 if(c.prisonZero&&!s.players[p].shields.length)extended('シールド0枚での登場時能力','g14_RevZero');
 return out;
}
function resolveEntry(s,entry){
 const controller=entry.g1364Resolver??entry.player;
 if(entry.g1364Resolver!==undefined&&entry.task)entry={...entry,task:{...entry.task,p:controller,controller}};
 return withEffect(s,controller,()=>resolveEntryCore(s,entry));
}
function resolveEntryCore(s,entry){
 const p=entry.g1364Resolver??entry.player;
 if(entry.effect==='extended'){extra.resolve(s,entry);return;}
 if(entry.effect==='justDiver'){
  // A pending effect follows the same unit through evolution or Psychic Link
  // (QA43932), while an actual departure/re-entry changes its incarnation.
  const x=s.players[entry.player].battle.find(x=>layers(x).some(y=>y.uid===entry.uid&&(y.incarnation||0)===(entry.incarnation||0)));
  if(x&&p===entry.player)x.justDiverActive=true;
  else if(x)(s.extLimits??=[]).push({kind:'g1364Diver',uid:x.uid,incarnation:x.incarnation||0,
   player:entry.player,expires:'start',who:p});
  return;
 }
 if(entry.effect==='ddd'){s.decision={type:'dddSummon',player:p,uid:entry.uid,source:entry.source,origin:entry.origin||'hand',serial:entry.serial};}
 else if(entry.effect==='g166EndUntap'){const x=s.players[p].battle.find(x=>x.uid===entry.uid&&(x.incarnation||0)===(entry.incarnation||0));untapCard(s,p,x);return;}
 else if(entry.effect==='endUntap'){s.decision={type:'untap',player:p,uids:entry.uids};}
 else if(entry.effect==='attackDragonReveal')revealDragon(s,p,card(entry.source));
 else if(entry.effect==='attackExecuteHand'){extra.put(s,extra.task('execute',p,entry.source,{origin:'hand',max:s.players[p].hand.length,noncreature:true}));}
 else if(entry.effect==='deploy')doEffect(s,p,{...card(entry.source),effect:'deployMulticolor7'},entry.uid,entry);
 else if(entry.effect==='attackJudge')startJudge(s,p,entry.source,entry.uid,entry.judgeDraw880?'attackDraw':'attack');
 else if(entry.effect==='shieldEntryTapLock'){
  const ts=targets(s,p,'tap');if(ts.length)s.decision={type:'effect',player:p,effect:'shieldEntryTapLock',source:entry.source,targets:ts};
 }else if(entry.effect==='dragonEntryTap'){
  if(s.once?.[entry.key]!==s.turn&&s.players[1-p].battle.length)s.decision={type:'dragonTap',player:p,source:entry.source,key:entry.key};
 }else doEffect(s,p,entry.g1357Entry??card(entry.source),entry.uid,entry);
}
function availableEffects(s,queue){return queue.filter(e=>e.effect!=='dragonEntryTap'||s.once?.[e.key]!==s.turn);}
function pendingBattleEffects1155(s){
 const prior=s.battleResolution?.g1155PriorEffect;
 const pending=s.pendingEffects||[];
 const ready=prior===undefined?pending:pending.filter(e=>e.effectId>prior);
 // QA34840: child triggers finish between Neo Wave casts; older pending abilities keep waiting.
 const gate=ready.filter(e=>e.g1726Continue).at(-1);
 if(!gate)return ready;
 const children=ready.filter(e=>!e.g1726Continue&&e.effectId>gate.g1726Prior);
 return children.length?children:[gate];
}
function advanceEffects(s){if(s.lossEvent)return;
 while(!s.lossEvent&&s.pendingEffects?.length&&!s.triggers&&!s.extTasks?.length&&!s.decision&&s.winner===null&&(!s.judge||s.judge.stage==='breaks')){
  s.pendingEffects=availableEffects(s,s.pendingEffects);
  if(s.g1364EntryRules&&entryReplacementOption1364(s,s.pendingEffects))return;
  flushEntryCopies2479(s,s.pendingEffects);
  const ready=pendingBattleEffects1155(s);if(!ready.length)return;
  if(!ready.some(e=>e.player===s.active)&&extra.beforeNonActive(s))return;
  const p=ready.some(e=>e.player===s.active)?s.active:1-s.active,entries=ready.filter(e=>e.player===p);
  if(entries.length>1){s.decision={type:'effectOrder',player:p};return;}
  s.pendingEffects.splice(s.pendingEffects.indexOf(entries[0]),1);resolveEntry(s,entries[0]);advanceBattle(s);
 }
}
function playCard(s,p,uid,free=false,baseUid=null,face=0,alternativeCost=null,origin='hand',freeReason='S・トリガー',ownGraveCast=false,permit=null,snowReducers=null,gioReveals=null,magicReducers=null,g7Payment=null,g18Reducers=null,g26Reducers=null,g42Reduction=null,g456Reduction=null,g463Reduction=null,g464Reducers=null,discardPaid1240=null){
 if(!free&&freeReason==='ビビッドロー')alternativeCost={...alternativeCost,g2463Vivid:true};
 const source=s.players[p][origin].find(x=>x.uid===uid),ruleOrigin=source?.g5Origin||origin;
 const definition=source&&card(alternativeCost?.g2387Field?{...source,g2387Field:true}:alternativeCost?.g2295DragheartBack?{...source,dragheartFlipped:true}:alternativeCost?.g1321PsychicBack?{...source,g1085Awakened:true}:source.cardId);
 const c=source&&{...playFaces(zoneCard(s,ruleOrigin==='grave'?(source.cardOwner??p):p,source,ruleOrigin,definition))[face],summonOrigin:ruleOrigin,executionUid:uid,g27BaseUid:baseUid,...(freeReason==='D・D・D'?{g28DDD:true}:{}),...(g464Reducers!==null?{g464Reducers}:{}),...(g463Reduction!==null?{g463Reduction}:{}),...(g456Reduction!==null?{g456Reduction}:{}),...(g42Reduction!==null?{g42Reduction}:{}),...(g26Reducers!==null?{g26Reducers}:{}),...(g18Reducers!==null?{g18Reducers}:{}),...(g7Payment?{g7Payment}:{}),...(magicReducers?{magicReducers}:{}),...(snowReducers?{snowReducers}:{}),...(gioReveals?{gioRevealCount:gioReveals.length}:{})};const originBlocked402=!!(c?.type==='creature'&&((c.fushigibirth&&freeReason==='フシギバース'||freeReason==='ムゲンクライム')&&ruleOrigin==='grave'||c.kirifudaDash&&freeReason==='キリフダッシュ'&&ruleOrigin==='mana')&&!canMoveZone(s,p,ruleOrigin));if(!c||!canCastSpell(s,p,c,ruleOrigin,source?.cardOwner??p)||(c.type!=='spell'&&!canEnterCreature(s,p,c,{origin:ruleOrigin,execution:true,ignoreMovement:originBlocked402})))throw Error('このカードは使えません');
 if(ruleOrigin==='extra'&&typeof permit==='string'&&permit.startsWith('g2295:')&&!extra.extra2295.source(s,p,c,permit))throw Error('超次元ゾーンから実行する許可がありません');
 if(!free&&(freeSpell(s,p,c)||freeExecution2386(s,p,c))&&!alternativeCost?.g40PayNormally){free=true;freeReason=freeExecution2386(s,p,c)?'龍素王 Q.E.D.':freeSpellReason(s,p,c);}
 if(free&&(freeReason==='跳次元召喚'?needsZoneMana1359(s,p,c):!canExecuteUnpaid(s,p,c)))return;
 if(extra.six.beginShieldAlternative2416(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers,discardPaid1240]))return;
 if(c.g1439ODrive&&extra.six.beginManaTapCost2292(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers,discardPaid1240]))return;
 if(extra.six.beginOverdrive1439(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers,discardPaid1240]))return;
 if(extra.utilityWater.beforeCast(s,p,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.cyber.beforeCast(s,p,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.phoenix.beginPayment(s,p,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.phoenix.complex(s,p,c)&&!Array.isArray(baseUid)){extra.phoenix.beginCast(s,p,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]);return;}
 if(c.ultraEvolution&&!Array.isArray(baseUid)){extra.bolshack.beginCast(s,p,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]);return;}
 if(c.graveEvolution&&!Array.isArray(baseUid)){extra.beginGraveCast(s,p,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]);return;}
 if(extra.six.beginManaTapCost2292(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginCurry2269(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginFrog2173(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment560(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment500(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment499(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment485(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment2583(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment470(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(extra.six.beginPayment464(s,p,c,[uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]))return;
 if(gioReveals?.length)log(s,p,'reveal','超七極 Gioの召喚のため手札を公開：'+gioReveals.map(uid=>card(s.players[p].hand.find(x=>x.uid===uid)).name).join('、'),{cardId:c.id});
 let payment=alternativeCost===null?c:{...c,...(typeof alternativeCost==='object'?alternativeCost:{cost:alternativeCost}),costReduction:typeof alternativeCost==='object'&&alternativeCost.cost===undefined&&!alternativeCost.fixedPayment?c.costReduction:undefined,printedCost:c.cost};
 if(!free&&c.g1240DiscardReduction&&discardPaid1240===null){
  const cards=discardCandidates1240(s,p,{...payment,summonOrigin:origin});
  const discardReduction1858=discardReduction2048(s,p,c)*(c.g1858DiscardMax?Math.min(c.g1858DiscardMax,cards.length):1);
  if(cards.length>=(c.g1700DiscardCount||1)&&validMana(s,p,{...payment,g1240DiscardPaid:discardReduction1858})){
   extra.offerDiscard1240(s,p,source,c,origin,cards,validMana(s,p,{...payment,g1240DiscardPaid:0}),
    [uid,free,baseUid,face,alternativeCost,origin,freeReason,ownGraveCast,permit,snowReducers,gioReveals,magicReducers,g7Payment,g18Reducers,g26Reducers,g42Reduction,g456Reduction,g463Reduction,g464Reducers]);
   return;
  }
 }
 if(discardPaid1240||c.g2048Mgg&&discardPaid1240!==null)payment={...payment,g1240DiscardPaid:discardPaid1240};
 const auraOriginIndex=c.type==='aura'?s.players[p][origin].findIndex(x=>x.uid===uid):undefined;
 if(!free&&freeReason==='ビビッドロー')payment=chooseVividReduction2463(s,p,c,{...payment,g2463Vivid:true});
 const cost=summonCost(s,p,payment);
 if(alternativeCost?.g2533Refs&&!extra.six.validDestroyCost2533(s,p,alternativeCost.g2533Refs))return;
 const manaTap2292=alternativeCost?.g2292Paid;
 if(manaTap2292&&!extra.six.validManaTapCost2292(s,p,c,manaTap2292))return;
 const unpaid=free?freeReason!=='跳次元召喚':!manaTap2292&&!payment.g2060DiscardDDD&&!payment.g2588GraveDDD&&zeroManaCost1358(paymentCard297(s,p,payment),cost);
 if(unpaid&&!canExecuteUnpaid(s,p,c))return;
 const otherPayment=alternativeCost?.g976TapPayment??c.g7Payment?.energy??[];
 const requireZoneMana=needsZoneMana1359(s,p,c);
 const ids=manaTap2292?paymentIds(s,p,payment,manaTap2292.selected):requireZoneMana?paymentIds(s,p,payment,otherPayment):null;
 if((requireZoneMana||manaTap2292)&&!ids)return;
 const fortEMana1994=(c.g1994FortE||[]).map(rule=>free?[]:s.players[p].mana.filter(x=>!x.tapped&&!x.faceDown&&String(zoneCard(s,p,x,'mana').race||'').split('/').some(r=>r.includes(rule.race))));
 const fortEMana1738=c.g1738FortE&&!free?s.players[p].mana.filter(x=>!x.tapped&&!x.faceDown&&String(zoneCard(s,p,x,'mana').race||'').split('/').some(r=>r.includes(c.g1738FortE.race))):[];
 if(!free)for(const id of otherPayment){const x=s.players[p].battle.find(x=>x.uid===id);tapCard(s,p,x);if(freeReason==='ムゲンクライム')extra.six.mugenTapped415(s,p,x);}
 const untappedMana1977=c.g1977ManaCount?new Set(s.players[p].mana.filter(x=>!x.tapped).map(x=>x.uid)):null;
 const paidMana=free?false:manaTap2292?tapPayment(s,p,[...manaTap2292.selected,...ids]):requireZoneMana?tapPayment(s,p,ids):pay(s,p,payment);const originIndex402=originBlocked402?s.players[p][origin].findIndex(x=>x.uid===uid):-1,inst=remove(s.players[p][origin],uid),grantedSuper=free&&!!c.superTrigger&&inst.g30SuperFace===face;delete inst.g30SuperFace;
 if(c.type==='spell'&&paidMana)(s.g2558SpellManaTurn??=[null,null])[p]=s.turn;
 if(!free&&(payment.g1432SinPaid||c.g2345SinDiscount&&alternativeCost?.g499Reduction>0))(s.g40BadDebt??=[]).push({p,source:c.id,turn:s.turn});
 const g1977ManaPaid=untappedMana1977?(free?0:s.players[p].mana.filter(x=>x.tapped&&untappedMana1977.has(x.uid)).length):undefined;
 const fortE1738=!!paidMana&&fortEMana1738.some(x=>x.tapped);
 const fortE1994=fortEMana1994.flatMap((rows,index)=>paidMana&&rows.some(x=>x.tapped)?[index]:[]);
 const fortEPowers1996=fortEMana1994.map(rows=>{const n=Math.max(0,...rows.filter(x=>x.tapped).map(x=>{const v=zoneCard(s,p,x,'mana').power;return v==='∞'?Infinity:Number(v)||0;}));return n===Infinity?'∞':n;});
 delete inst.g1335Vivid;
 if(ruleOrigin==='grave'){
  extra.six.consumeGraveUse1226(s,p,inst);
  // QA48755: entering the pending state loses the spell's own waiting discard effect,
  // including when the resolved spell returns to the same graveyard.
  if(c.g1207DiscardCast)inst.g1207GraveExecutions=(inst.g1207GraveExecutions||0)+1;
 }
 if(!free&&!payment.fixedPayment)extra.six.consumeExecution464(s,p,payment);
 if(freeReason==='キリフダッシュ'||alternativeCost?.g2441DashUse)extra.dashCommitted2441(s,p);
 extra.six.revealCommitted470(s,p,c,alternativeCost);
 const execution={ruleOrigin,origin,free,freeReason,alternativeCost,paidMana,g1977ManaPaid,fortE1994,fortEPowers1996,...(fortE1738?{fortE1738:true}:{}),unpaid,cost,ownGraveCast,grantedSuper,baseUid,face,permit,originBlocked402,originIndex402,auraOriginIndex};if(extra.six.payDestroyCost2533(s,p,inst,c,execution))return;
 if(!free&&alternativeCost?.g2416ShieldCost){
  (s.players[p].g34Holding??=[]).push(inst);
  extra.put(s,extra.task('g34_ShieldMove685',p,c.id,{owner:'self',n:1,to:'grave',toOwnerGrave:true,required:true}),extra.task('g34_BadsFinish2016',p,c.id,{uid:inst.uid,c,execution}));return;
 }if(!free&&payment.g2588GraveDDD){
  (s.players[p].g34Holding??=[]).push(inst);
  extra.put(s,extra.task('g34_GraveDDD2588',p,c.id,{uid:inst.uid,selected:[]}),extra.task('g34_BadsFinish2016',p,c.id,{uid:inst.uid,c,execution}));return;
 }if(!free&&payment.g2060DiscardDDD){
  // Hold the executing card while paying its non-mana DDD cost; it cannot discard itself.
  (s.players[p].g34Holding??=[]).push(inst);
  extra.put(s,extra.task('g34_Select',p,c.id,{origin:'hand',to:'grave',n:1,optional:false,filter:{anyFaceColor:c.ddd.discardColor},controller:p,title:'D・D・Dのコスト：火の手札を1枚捨てる'}),extra.task('g34_BadsFinish2016',p,c.id,{uid:inst.uid,c,execution}));return;
 }if(!free&&c.g2016Bads&&alternativeCost?.g499Reduction>0){
  (s.players[p].g34Holding??=[]).push(inst);
  extra.put(s,extra.task('discard',p,c.id,{n:1,selfDiscard:true,causedBy:p}),extra.task('g34_BadsFinish2016',p,c.id,{uid:inst.uid,c,execution}));return;
 }if(!free&&payment.g2066FushiBase){
  // Rule 601.1f: pay mana before tapping/moving the Fushigibirth base.
  (s.players[p].g34Holding??=[]).push(inst);
  extra.put(s,extra.task('g34_BadsFinish2016',p,c.id,{uid:inst.uid,c,execution}));
  const ref=payment.g2066FushiBase,b=s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);
  if(b){tapCard(s,p,b);moveCreatures(s,[{player:p,uid:b.uid,to:'mana',tapped:true,destroy:false}]);}
  return;
 }resumeBads2016(s,p,inst,c,execution);
}
// Supplementary spell costs finish before execution replacements and cast observers.
function resumeBads2016(s,p,inst,c,execution){if(extra.shieldPhoto.beforeExecution(s,p,c,inst,execution))return;completeExecution(s,p,inst,c,execution);}
// Cyclone checks the previous card used by this player in this turn, before recording this use.
// Entry effects and non-summon deployments do not overwrite that history (official QA37513).
function recordUse420(s,p,c){c=captureOraCast2434(s,p,c);if(c.g2589Max)c={...c,g2589ZeroAtCast:s.players[p].shields.length===0};if(c.g2484Hack)c={...c,g2484FirstCast:!(s.metrics[p].played[c.id]||0)};if(c.type==='spell'&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1746ChargerAura))c={...c,normalCharger:true,g1746GrantedCharger:true};const last=s.g420LastUse?.[p],ready=last?.turn===s.turn&&last.creature;c={...c,g2564FirstUseTurn:last?.turn!==s.turn?s.turn:null};(s.g420LastUse??=[null,null])[p]={turn:s.turn,creature:c.type==='creature'};return (c.g420Cyclone||c.type==='spell'&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&effectiveCard(x,s).g1657CycloneAura))?{...c,g420CycloneReturn:!!ready}:c;}
function completeExecution(s,p,inst,c,{ruleOrigin,origin,entryOrigin=ruleOrigin,free,freeReason,alternativeCost,paidMana,fortE1738=false,fortE1994=[],fortEPowers1996=[],unpaid,cost,ownGraveCast,grantedSuper,baseUid,face,permit,originBlocked402=false,originAlreadyRetained1850=false,originIndex402=-1,auraOriginIndex,g1977ManaPaid}){
 if(c.g2178Sun&&!free&&alternativeCost?.g499Reduction>0&&!alternativeCost.g2178SunDone){
  (s.players[p].g31Holding??=[]).push(inst);
  extra.put(s,extra.task('g34_Sun2178',p,c.id,{uid:inst.uid,definition:c,execution:{...arguments[4],alternativeCost:{...alternativeCost,g2178SunDone:true}}}));return;
 }
 if(!free&&alternativeCost?.g1439Mask){c=overdriveEntry1439(c,alternativeCost.g1439Mask);if(c.type==='creature')inst.g1439PaidMask=alternativeCost.g1439Mask;}
 if(c.g1977ManaCount){const paid=g1977ManaPaid??0;c={...c,g1977ManaPaid:paid,g34Tasks:[{op:'Target',to:'grave',filter:{max:paid},spell:true}]};}
 if(!free&&freeReason==='ビビッドロー')c={...c,g1990Vivid:true};
 c=recordUse420(s,p,c);
 if(c.type!=='spell'&&c.g2564FirstUseTurn===s.turn)(s.g2564FirstUseEntries??=[null,null])[p]={turn:s.turn,uid:inst.uid,incarnation:(inst.incarnation||0)+1};
 if(c.type!=='spell')extra.six.cardUsedNoMana2528(s,p,!!paidMana);
 const costPaid=freeReason==='跳次元召喚'||!free&&(cost>0||!!alternativeCost?.g2292Paid);
 if((unpaid??!costPaid)&&(c.type==='creature'||c.type==='spell'))extra.six.unpaidExecution1358(s,p);
 const reductionSources=c.type==='creature'?extra.six.reductionSpeedSources1305(s,p,c):[];
 const duelistSources2024=c.type==='creature'?extra.six.reductionDuelists2024(s,p,c):[];
 // A granted S-Trigger only counts on the face used with that grant (QA45802, QA41751).
 const grantedTrigger=free&&freeReason==='S・トリガー'&&s.triggers?.player===p&&
  !s.triggers.sbDeclared?.includes(inst.uid)&&!!s.triggers.eligibleFaces?.[inst.uid]?.includes(face);
 extra.six.triggerCardUsed1242(s,p,c,grantedTrigger);
 if(c.g129Role==='cannon'||c.g129Role==='punish')c.g129Metamorph=s.players[p].mana.length>=7;
 if(alternativeCost?.g1321PsychicBack)inst.g1085Awakened=true;
 if(alternativeCost?.g2295DragheartBack)inst.dragheartFlipped=true;if(alternativeCost?.g2387Field)inst.g2387Field=true;
 if(c.type==='weapon'){s.players[p].hasWeapons1361=true;if(alternativeCost?.g2295Host)inst.weaponTo={...alternativeCost.g2295Host};}
 if(card(inst.cardId).g393JWDFaces)inst.g393JWDBack=face===1;if(c.type==='creature')inst.summonedTurn=s.turn;extra.played(s,p,free?{...c,snowReducers:[],magicReducers:[],g7Payment:{reducers:[]},g26Reducers:[],g464Reducers:[]}:alternativeCost?.fixedPayment?{...c,fixedPayment:true,g464Reducers:[]}:c,inst,ruleOrigin,permit);if(c.type==='creature'&&!c.g831SingleDeckEvolution)extra.summoned(s,p,inst);delete inst.g5Origin;
 if(ownGraveCast&&origin==='grave'&&c.graveCast){inst.finishTo='deck';inst.g2434OwnRecycle=true;}
 const met=s.metrics[p];met.played[c.id]=(met.played[c.id]||0)+1;if(s.players[p].turns<=3)met.earlyPlayed[c.id]=true;if(free&&freeReason==='S・トリガー'){
  met.triggers++;
  if(s.triggers?.player===p&&!s.triggers.sbDeclared?.includes(inst.uid)){
   extra.six.opponentShieldTrigger699(s,p);
   const breaker=s.triggers.g1302TriggerUntap;
   const host=breaker&&s.players[breaker.player].battle.find(x=>x.uid===breaker.uid&&
    (x.incarnation||0)===breaker.incarnation&&!x.sealed&&!x.faceDown);
   if(host&&card(host).g1302TriggerUntap&&!abilitiesIgnored(s,host)){
    delete s.triggers.g1302TriggerUntap;
    const {player,uid,incarnation,source}=breaker;
    const defs=[{op:'Offer',title:'ポコルルをアンタップする？',defs:[{op:'Untap',g191First:true}]}];
    enqueueEffect(s,player,{uid,incarnation,source,effect:'extended',
     task:extra.task('g34_Sequence',player,source,{uid,incarnation,defs})});
   }
  }
 }
 if(!paidMana&&c.type==='spell')(s.noManaUse??=[false,false])[p]=true;
 log(s,p,free?(freeReason==='S・トリガー'?'trigger':'gaiaSummon'):'play',`${c.name}を${free?freeReason+'で':''}${c.type==='creature'?'召喚':c.type==='gear'?'ジェネレート':'使用'}${!free&&alternativeCost?.g2292Paid?`（マナ${alternativeCost.g2292Paid.selected.length}枚をタップ${cost?`＋追加${cost}マナ`:''} / 元のコスト${c.cost}）`:!free&&cost!==c.cost?`（支払い${cost}マナ / 元のコスト${c.cost}）`:''}`,{cardId:c.id});
 // QA40182: using a creature from a locked zone still pays its costs, but the
 // creature stays in that zone and has no battlefield entry event.
 if(c.type==='creature')finalForbiddenSummon(s,p,c);
 if(originBlocked402){delete inst.summonedTurn;if(!originAlreadyRetained1850)s.players[p][origin].splice(originIndex402<0?s.players[p][origin].length:originIndex402,0,inst);const zone=origin==='shields'?'シールドゾーン':origin==='grave'?'墓地':'マナゾーン';log(s,p,'entryPrevented',`${c.name}は${zone}から移動できず、${zone}に残る`,{cardId:c.id});return;}
 const checkDeckSpell=ruleOrigin==='deck'&&!s.players[p].deck.length&&
  ['スーパー・スペル・グレートブルー','アクア・スペルブルー','スペルサイケデリカ','ハタモチ・チュリス','ウォーター・イン・ザ・ダーク','蒼神龍スペル・グレートブルー','海底の超人'].includes(freeReason);
 if(c.type==='spell'){
  if(free&&freeReason==='S・トリガー'&&s.triggers?.player===p&&!s.triggers.sbDeclared?.includes(inst.uid))c={...c,g2278STUsed:true};
  if(ruleOrigin==='extra'&&alternativeCost?.g2219Permit){const ref=alternativeCost.g2219Permit,source=s.players[p].battle.find(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation);if(source)source.g2219SpellUsed={turn:s.turn,incarnation:ref.incarnation};}
  c=buzzEntry1411(c,free?0:alternativeCost?.g1411BuzzN||0);
  if(!free&&freeReason==='ビビッドロー'&&c.g1882VividTasks)c={...c,g34Tasks:[...c.g34Tasks,...c.g1882VividTasks]};
  if(!free&&alternativeCost?.g1023PaidAltSpell&&c.g568Alt?.spell)
   c={...c,g34Tasks:[...c.g568Alt.spell,...c.g34Tasks]};
  extra.spellCast(s,p,c,inst,ruleOrigin,face,paidMana,costPaid);
 }
 if(c.g1968TraditionalCastle){(s.players[p].g34Holding??=[]).push(inst);extra.put(s,extra.task('g34_Fortify1968',p,c.id,{target:inst.uid}));}
 else if(c.type==='castle'){inst.faceUp=true;if(replaceShieldCards1781(s,p,[inst]).length){s.players[p].shields.push(inst);extra.shieldAdded(s,p,inst,{fortified1746:true});extra.six.shieldAdded918(s,p,1,[inst]);}}
 else if(c.type==='aura')beginAura1352(s,p,inst,{origin,auraOriginIndex,paidMana,...(!free&&alternativeCost?.g1811AuraHost!==undefined?{g1811AuraHost:alternativeCost.g1811AuraHost}:{})});
 else if(['creature','seed','gear','field','duelist','artifact','weapon'].includes(c.type)){
  const altEnd=!free&&!!alternativeCost?.g1221AltEnd;
  if(altEnd)extra.six.scheduleAltEnd1221(s,p,c,inst);
  enterCreature(s,p,inst,baseUid,{origin:entryOrigin,execution:true,committed:true,paidMana,costPaid,...(c.g2533GrEntry?{g2533GrCount:alternativeCost?.g2533Actual||0}:{}),...(c.g1990Vivid?{g2495VividPaid:true}:{}),...(!free&&alternativeCost?.g2347BadPaid?{g2347BadPaid:true}:{}),...(alternativeCost?.g2241Partner?{g31Linked:true,g31Partner:alternativeCost.g2241Partner}:{}),...(alternativeCost?.g2009DoubleEntry?{g2009DoubleEntry:true}:{}),...(typeof permit==='string'&&permit.startsWith('g1288:')?{g1900ManaPermit:permit}:{}),...(fortE1738?{g1738FortE:true}:{}),...(fortE1994.length?{g1994FortE:fortE1994,g1996FortEPowers:fortEPowers1996}:{}),...(c.g1716TriggerX&&free&&freeReason==='S・トリガー'?{g1716TriggerX:true}:{}),...(!free&&c.g1411BuzzRenda?{g1411BuzzN:alternativeCost?.g1411BuzzN||0}:{}),...(reductionSources.length?{g1305ReductionSources:reductionSources}:{}),...(duelistSources2024.length?{g2024Duelist:duelistSources2024}:{}),...(altEnd?{g1221AltEnd:true}:{}),effectController:free||alternativeCost!==null?p:null,plus:!!c.triggerPlus&&free&&freeReason==='S・トリガー'&&!!inst.triggerPlus,super:!!c.superTrigger&&free&&(freeReason==='S・トリガー'&&!!inst.superTrigger||grantedSuper),ddd:freeReason==='D・D・D',...(freeReason==='キリフダッシュ'?{g2289Dash:true}:{}),...(c.g1086FreeSummonEntry&&freeReason===c.g396Zero?.label?{g1086FreeSummon:true}:{}),...(alternativeCost?.g777AltEntry?{g777AltEntry:true}:{}),...(alternativeCost?.g1498Grant?{g1498Grant:alternativeCost.g1498Grant}:{}),...(!free&&alternativeCost?.g499Reduction>0&&c.g212CountDiscount?.entry?{g499Reduced:true}:{}),...(!free&&alternativeCost?.g499Reduction>0&&c.g212CountDiscount?.tappedEntry?{tapped:true}:{}),...(alternativeCost?.g1117MoveToExtra?{g1117MoveToExtra:true}:{}),...(typeof permit==='string'&&permit.startsWith('g1087Sign:')?{g1087Grant:permit.slice('g1087Sign:'.length)}:{}),...(c.mugenGate&&Array.isArray(baseUid)?{mugenBases:baseUid}:{})});if(ruleOrigin==='deck')deckCheck(s,p);}
 else if(c.charger&&!spellIgnored(s,c)){
  s.resolvingSpell={player:p,inst,source:c.id,face,origin:ruleOrigin,...(ruleOrigin==='deck'?{deckOrigin2421:deckState2421(s,inst)}:{})};
  if(!checkDeckSpell||!checkDeckSpell841(s,p,c,inst))continueCast1293(s,p,inst.uid);
 }else{
  c.triggerPlusActive=!!c.triggerPlus&&free&&freeReason==='S・トリガー'&&!!inst.triggerPlus;
  c.superTriggerActive=!!c.superTrigger&&free&&(freeReason==='S・トリガー'&&!!inst.superTrigger||grantedSuper);
  if(c.crystalCharger&&!spellIgnored(s,c))inst.crystalFinish=true;
  if(c.normalCharger&&!spellIgnored(s,c))inst.normalFinish=true;
  extra.finishSpell(s,p,inst,c);
  if(!checkDeckSpell||!checkDeckSpell841(s,p,c,inst))continueCast1293(s,p,inst.uid);
 }
}
// Executing the spell side may be replaced even when its physical card stays in battle (QA46947).
function canReplaceExecution(s,p,uid,to='grave'){const top=s.players[p].battle.find(x=>layers(x).some(y=>y.uid===uid));return top?extra.canLeave(s,p,top,top.uid===uid?{destroy:false,to}:{})&&!s.g26Extreme?.[p]&&!(to==='mana'&&shevaProtection(s,p)):s.players[p].shields.flatMap(shieldCards).some(x=>x.uid===uid&&!x.g37ShieldHeld)||['hand','deck','mana','grave','extra'].some(z=>s.players[p][z].some(x=>x.uid===uid));}
function placeExecutionReplacement2437(s,p,x,to){if(to==='grave'){skipCarolReturn.add(x);skipGraveShuffle1346.add(x);}clearBattleState(x,to);addZone(s,x.cardOwner??p,to,x);}
function replaceExecutionCard(s,p,uid,to='grave'){
 const own=s.players[p],top=own.battle.find(x=>layers(x).some(y=>y.uid===uid));if(!canReplaceExecution(s,p,uid,to))return false;
 const shield=own.shields.flatMap(shieldCards).find(x=>x.uid===uid&&!x.g37ShieldHeld);
 if(shield){moveShield(s,p,uid,to,{cardOnly:true,replacement:true,toOwnerGrave:true,toOwnerMana:true,g2422NoChain:true});return true;}
 if(top){
  if(top.uid===uid||top.godLinks?.some(x=>x.uid===uid)||top.psychicLinks?.some(x=>x.uid===uid))moveCreatures(s,[{player:p,uid:top.uid,to,destroy:false,cardOnly:true,replacement:true,toOwnerGrave:true,toOwnerMana:true,...(top.godLinks?.length?{godPart:uid}:{}),...(top.psychicLinks?.length?{psychicPart:uid}:{})}]);
  else moveCreatures(s,[],{kind:'physicalCardSweep',buried:[{player:p,host:top.uid,incarnation:top.incarnation||0,uid,to,destinationOwner:layers(top).find(x=>x.uid===uid).cardOwner??p,g2437Replacement:true}]});
  return !own.battle.some(x=>layers(x).some(y=>y.uid===uid));
 }
 for(const zone of['hand','deck','mana','grave','extra']){const x=own[zone].find(x=>x.uid===uid);if(!x)continue;if(zone!==to||(x.cardOwner??p)!==p){remove(own[zone],uid);placeExecutionReplacement2437(s,p,x,to);}return true;}return false;
}
// QA43078: the spell leaves the deck before it resolves.
function checkDeckSpell841(s,p,c,inst){
 deckCheck(s,p);
 if(s.lossEvent)(s.extTasks??=[]).unshift(extra.task('g34_DeclareCast1293',p,c.id,{uid:inst.uid}));
 return s.winner!==null||!!s.lossEvent;
}
function declareYurufuwa1293(s,p,c,inst,uid,beforeSpell=false){
 return extra.six.declareYurufuwa1293(s,inst.cardOwner??p,c,
  extra.task(beforeSpell?'g34_ContinueDeckSpell841':'g34_ResolveSpell207',p,c.id,{uid,controller:p}),p);
}
// The cast is recorded normally; OraMach makes only this resolution blank.
function captureOraCast2434(s,p,c){
 if(c.type!=='spell')return c;
 const sources=s.players[1-p].battle.filter(x=>!x.sealed&&!x.faceDown&&(card(x).g2434OraCounter||x.g1357Copies?.length)&&isCreature(s,x)&&effectiveCard(x,s).g2434OraCounter).map(x=>({player:1-p,uid:x.uid,incarnation:x.incarnation||0,source:x.cardId}));
 if(!sources.length&&!c.g2434CastSources&&!c.g2434Nullified)return c;
 const clean={...c};delete clean.g2434CastSources;delete clean.g2434Nullified;
 return sources.length?{...clean,g2434CastSources:sources}:clean;
}
function oraSpellFrame2434(s,p,uid){return s.resolvingSpell?.player===p&&s.resolvingSpell.inst.uid===uid?s.resolvingSpell:s.extSpells?.findLast(f=>f.caster===p&&f.inst.uid===uid);}
function oraSpellCards2434(s,p,n){return s.players[p].hand.filter(x=>{
 const fs=playFaces(zoneCard(s,p,x,'hand'));
 return fs.some(c=>String(c.race||'').split('/').includes('\u30b8\u30e7\u30fc\u30ab\u30fc\u30ba'))&&fs.some(c=>costValue(c)===n);
});}
function beginOraSpell2434(s,p,c,f,kind){
 if(f.g2434Checked)return false;f.g2434Checked=true;
 const sources=c.g2434CastSources||[],source=sources[0],n=costValue(c);
 if(!source||!oraSpellCards2434(s,1-p,n).length)return false;
 f.spell??=c;
 extra.put(s,extra.task('g34_OraSpell2434',1-p,source.source,{uid:source.uid,incarnation:source.incarnation,caster:p,frameUid:f.inst.uid,spellCost:n===Infinity?'\u221e':n}),
  extra.task('g34_ContinueOraSpell2434',p,c.id,{frameUid:f.inst.uid,kind,controller:p}));
 return true;
}
function blankOraSpell2434(s,p,uid){
 const first=oraSpellFrame2434(s,p,uid);if(!first)return;
 const rows=[...new Set([first,...(s.extSpells||[]).filter(f=>f.caster===p&&f.inst.uid===uid)])];
 for(const f of rows){
  const c=f.spell??playFaces(card(f.inst.cardId))[f.face||0],blank={};
  for(const k of ['id','name','type','cost','civ','civilizations','race','manaValue','source','summonOrigin','printedCost','executionUid','spellSource'])if(c[k]!==undefined)blank[k]=c[k];
  blank.text='';blank.g2434Nullified=true;
  if(blank.summonOrigin===undefined&&f.origin)blank.summonOrigin=f.origin;
  f.spell=blank;f.g2434Nullified=true;
  const selfFinish=f.inst.normalFinish||f.inst.crystalFinish||f.g416SelfFinish||c.g393PAfterExtra||f.inst.g2434OwnRecycle;
  if(f.inst.g2434OwnRecycle)delete f.inst.finishTo;
  delete f.inst.normalFinish;delete f.inst.crystalFinish;delete f.inst.g2434OwnRecycle;
  if(selfFinish&&!f.g1647ExternalFinish)f.to=f.inst.finishTo||'grave';
  f.g416SelfFinish=false;f.crystal=false;
 }
 log(s,1-p,'spellNullify',first.spell.name+'\u306e\u52b9\u679c\u3092\u5931\u308f\u305b\u305f',{cardId:first.spell.id});
}
function continueOraSpell2434(s,p,uid,kind){
 if(kind==='normal')continueCast1293(s,p,uid);
 else if(kind==='resolve')resolveSpell(s,p,uid);
 else if(kind==='shield')continueShieldSpell2434(s,p,uid);
 else if(kind==='battle')continueBattleSpell2434(s,p,uid);
 else throw Error('Unknown spell continuation');
}
function finishBlankJudge2434(s,p,f){
 s.resolvingSpell=f.previous??null;
 let frame=s.extSpells?.find(x=>x.caster===p&&x.inst.uid===f.inst.uid);
 if(!frame){extra.finishSpell(s,p,f.inst,f.spell);frame=s.extSpells.at(-1);if(f.virtual)frame.virtual=true;}
 extra.put(s,extra.task('finishSpell',p,f.spell.id,{uid:frame.inst.uid}));
}
function continueCast1293(s,p,uid){
 const judge=s.resolvingSpell?.inst.uid===uid?s.resolvingSpell:null;
 const frame=judge??s.extSpells?.find(x=>x.inst.uid===uid);
 if(!frame)return;
 const c=judge?(judge.spell??playFaces(card(judge.inst.cardId))[judge.face]):frame.spell;
 if(beginOraSpell2434(s,p,c,frame,'normal'))return;
 if(!declareYurufuwa1293(s,p,c,frame.inst,uid,!judge))resumeCastSpell(s,p,uid,!judge);
}
function resumeCastSpell(s,p,uid,beforeSpell=false){
 const f=s.resolvingSpell;
 if(f?.inst.uid===uid){
  if(!f.virtual&&!f.shieldCast){
   powerCleanup(s);
   if(s.phase==='rematch')return;
   if(s.decision||s.leaving||s.lossEvent){
    (s.extTasks??=[]).unshift(extra.task('g34_ResolveSpell207',p,f.source,{uid}));
    return;
   }
  }
  if(f.g2434Nullified){finishBlankJudge2434(s,p,f);return;}
  startJudge(s,p,f.source,f.shieldCast?.shieldCast?.uid??uid,'spell');
  return;
 }
 if(beforeSpell){
  const frame=s.extSpells?.find(x=>x.inst.uid===uid);
  if(!frame||extra.beforeSpell(s,p,frame.spell,frame.inst))return;
 }
 resolveSpell(s,p,uid);
}
// An instruction can move its own resolving physical spell before its remaining instructions.
// Keep only the continuation in the frame; it must not move or count that card again.
function moveSpellShuffle1938(s,p,uid){
 const f=s.extSpells?.find(f=>f.inst.uid===uid&&f.caster===p);
 if(!f||f.g1647EarlyMoved||f.virtual&&!f.shieldCast)return;
 let physical=f.inst;
 if(f.shieldCast){physical=s.players[f.owner].shields.flatMap(shieldCards).find(x=>x.uid===f.shieldCast.uid);if(!physical)return;delete physical.g37ShieldHeld;physical=removeShieldCard(s,f.owner,physical.uid);if(!physical)return;}
 const owner=physical.cardOwner??f.owner;
 if(!f.shieldCast&&f.spell?.summonOrigin!=='deck'&&!canMoveZone(s,f.owner,f.spell?.summonOrigin))return;
 f.g1647EarlyMoved=true;f.to='deck';clearBattleState(physical,'deck');shuffleLibrary(s,owner,[physical],f.spell.id);
 log(s,p,'spellMove',card(physical).name+'を解決中に持ち主の山札へ戻してシャッフルした',{cardId:physical.cardId});
}
function moveSpellMana1647(s,p,uid){
 const f=s.extSpells?.find(f=>f.inst.uid===uid&&f.caster===p);
 if(!f||f.g1647EarlyMoved||f.virtual&&!f.shieldCast)return;
 const origin=f.shieldCast?'shields':f.spell.summonOrigin??'hand';
 let physical=f.inst;
 if(f.shieldCast){physical=s.players[f.owner].shields.flatMap(shieldCards).find(x=>x.uid===f.shieldCast.uid);if(!physical)return;delete physical.g37ShieldHeld;physical=removeShieldCard(s,f.owner,physical.uid);if(!physical)return;}
 const to=origin==='hand'&&!canHandMana1647(s,p)||origin!=='hand'&&origin!=='mana'&&extra.manaRedirect(s,p)?'grave':'mana';
 if(to!==origin&&!f.shieldCast&&!canMoveZone(s,f.owner,origin))return;
 f.g1647EarlyMoved=true;f.to=to;
 if(to==='mana'&&origin==='mana'&&f.owner===p){s.players[p].mana.push(physical);return;}
 clearBattleState(physical,to);addZone(s,p,to,physical);
 if(origin==='hand'&&to==='mana')extra.handMana(s,p,physical);
 log(s,p,'spellMove',card(physical).name+'を解決中に'+(to==='mana'?'マナゾーン':'墓地')+'へ置いた',{cardId:physical.cardId});
}
function moveSpellShield1692(s,p,uid){
 const f=s.extSpells?.find(f=>f.inst.uid===uid&&f.caster===p);
 if(!f||f.g1647EarlyMoved||f.virtual&&!f.shieldCast||!canAddShield(s,p))return;
 let physical=f.inst;
 if(f.shieldCast){physical=s.players[f.owner].shields.flatMap(shieldCards).find(x=>x.uid===f.shieldCast.uid);if(!physical)return;delete physical.g37ShieldHeld;physical=removeShieldCard(s,f.owner,physical.uid);if(!physical)return;}
 f.g1647EarlyMoved=true;f.to='shields';clearBattleState(physical,'shields');addZone(s,p,'shields',physical);extra.shieldAdded(s,p,physical);
 log(s,p,'spellMove',card(physical).name+'を解決中に裏向きでシールド化した',{cardId:physical.cardId});
}
function resolveSpell(s,p,uid){const f=s.extSpells?.find(x=>x.inst.uid===uid);if(!f)return;
 if(beginOraSpell2434(s,p,f.spell,f,'resolve'))return;
 // A cast card is no longer counted in its original zone (rule 409.1c).
 // Keep the spell in its existing physical frame while zero-power replacements resolve.
 if(!f.g207PowerChecked&&s.players.some(own=>own.battle.some(x=>card(x).g207CountPower&&isCreature(s,x)&&power(x,x.uid===s.attack?.attacker,s)<=0))){f.g207PowerChecked=true;powerCleanup(s);if(s.phase==='rematch')return;if(s.decision||s.leaving||s.lossEvent){(s.extTasks??=[]).unshift(extra.task('g34_ResolveSpell207',p,f.spell.id,{uid}));return;}}
 const c=f.spell,inst=f.inst,before=s.extTasks?.length||0;if(c.g2434Nullified){}else if(spellIgnored(s,c))log(s,p,'spellIgnored',c.name+'の効果はバトルゾーンの能力により無視される',{cardId:c.id});else castSpellAbilities1118(s,p,c,f.g1293BattleSource??uid,{plus:!!c.triggerPlusActive,super:!!c.superTriggerActive});(s.extTasks??=[]).splice(s.extTasks.length-before,0,extra.task('finishSpell',p,c.id,{uid}));}
// Smash Burst executes a spell without moving or duplicating its physical battlefield card.
// A spell cast by Lucky Darts remains in its shield until its resolution ends (QA48473).
function castShieldSpell(s,p,uid,face,source,counterChecked=false,reason={}){
 const owner=reason.owner2587??p,x=s.players[owner].shields.flatMap(shieldCards).find(x=>x.uid===uid&&!x.g37ShieldHeld);let c=x&&playFaces(card(x))[face];if(!c||c.type!=='spell'||!reason.paid&&unpaidExecutionBlocked1358(s,p,c)||!canCastSpell(s,p,c,'shields',owner))return;
 if(!counterChecked&&extra.shieldPhoto.beforeExecution(s,p,c,{uid:'pending-shield-'+String(s.virtualSerial=(s.virtualSerial||0)+1),cardId:x.cardId},{virtualArgs:[uid,face,source,{shield:true,...reason}],origin:'shields',g2587Owner:owner}))return;
 if(!reason.paid)extra.six.unpaidExecution1358(s,p);
 c=recordUse420(s,p,c);x.g37ShieldHeld=true;const virtualUid=uid+':shield-spell:'+String(s.virtualSerial=(s.virtualSerial||0)+1),inst={uid:virtualUid,cardId:x.cardId,cardOwner:x.cardOwner??owner},frame={inst,owner,caster:p,spell:c,virtual:true,shieldCast:{uid,face,...(reason.galaxy?{galaxy:true}:{})}};
 (s.extSpells??=[]).push(frame);s.metrics[p].played[c.id]=(s.metrics[p].played[c.id]||0)+1;(s.noManaUse??=[false,false])[p]=true;if(reason.galaxy)extra.played(s,p,{...c,fixedPayment:true},inst,'shields',null);log(s,p,'play',c.name+(reason.label?'を'+reason.label+'で唱える':reason.galaxy?'をギャラクシールドで唱える':'をラッキー・ダーツで唱える'),{cardId:x.cardId});extra.spellCast(s,p,c,inst,'shields',face,false,!!reason.paid);
 extra.six.triggerCardUsed1242(s,p,c,!reason.paid&&shieldFaceHasTrigger1162(s,p,x,c));
 if(beginOraSpell2434(s,p,c,frame,'shield'))return;
 continueShieldSpell2434(s,p,virtualUid);
}
function continueShieldSpell2434(s,p,virtualUid){
 const frame=s.extSpells?.find(f=>f.caster===p&&f.inst.uid===virtualUid);if(!frame)return;
 const {spell:c,inst,shieldCast:{uid,face}}=frame,x=s.players[frame.owner].shields.flatMap(shieldCards).find(x=>x.uid===uid);if(!x)return;
 if(c.charger&&!spellIgnored(s,c)){
  s.resolvingSpell={player:p,inst,source:x.cardId,face,shieldCast:frame};
  if(!declareYurufuwa1293(s,p,c,x,virtualUid))startJudge(s,p,x.cardId,uid,'spell');
  return;
 }
 if(!declareYurufuwa1293(s,p,c,x,virtualUid))resolveSpell(s,p,virtualUid);
}
function finishShieldSpell(s,f,to=null){
 to??=!spellIgnored(s,f.spell)?f.spell.g393PAfterExtra?'extra':(f.spell.normalCharger||f.spell.crystalCharger)?'mana':'grave':'grave';
 const x=s.players[f.owner].shields.flatMap(shieldCards).find(x=>x.uid===f.shieldCast.uid);if(!x)return;delete x.g37ShieldHeld;
 if(f.shieldCast.galaxy){moveShield(s,f.owner,x.uid,to,{cardOnly:true,handEffects:false});return;}
 const physical=removeShieldCard(s,f.owner,x.uid);if(physical){clearBattleState(physical,to);if(to==='mana'&&f.spell.manaFinishTapped)physical.tapped=true;if(to==='mana'&&f.spell.crystalCharger){physical.faceDown=true;physical.tapped=false;}(to==='shields'?addZoneReplacement1781:addZone)(s,physical.cardOwner??f.owner,to,physical);}
}
function castBattleSpell(s,p,uid,incarnation,source,reason='スマッシュ・バースト',counterChecked=false){if(reason?.shield){castShieldSpell(s,p,uid,incarnation,source,counterChecked,reason);return;}const origin=['hand','deck','mana','grave','extra','battle'].find(z=>s.players[p][z].some(x=>layers(x).some(y=>y.uid===uid)))||'battle';
 // Last Burst uses the physical grave card: it is held and is not counted or selectable (409.1b/c).
 if(origin==='grave'&&['メガ・ラスト・バースト','ラスト・バースト'].includes(reason)){playCard(s,p,uid,true,null,1,null,'grave',reason);return;}
 let c=playFaces(card(source))[1];if(!c||!reason?.paid&&unpaidExecutionBlocked1358(s,p,c)||!canCastSpell(s,p,c,origin))return;if(!counterChecked&&canReplaceExecution(s,p,uid)&&extra.shieldPhoto.beforeExecution(s,p,c,{uid:'pending-spell-'+String(s.virtualSerial=(s.virtualSerial||0)+1),cardId:source},{virtualArgs:[uid,incarnation,source,reason],origin}))return;c=recordUse420(s,p,c);if(!reason?.paid){extra.six.unpaidExecution1358(s,p);(s.noManaUse??=[false,false])[p]=true;}s.metrics[p].played[c.id]=(s.metrics[p].played[c.id]||0)+1;log(s,p,'play',c.name+'を'+(reason?.label||reason)+'で唱える',{cardId:c.id});extra.spellCast(s,p,c,null,origin,1,!!reason?.paid);extra.six.triggerCardUsed1242(s,p,c);if(reason?.rinne)extra.original.rinneCast(s,p,{uid,cardId:source,incarnation});
 const virtualUid=uid+':spell:'+String(s.virtualSerial=(s.virtualSerial||0)+1),frame={inst:{uid:virtualUid,cardId:source},owner:p,caster:p,spell:c,virtual:true,g1293BattleSource:uid,g2434Battle:{uid,incarnation,source,origin}};
 (s.extSpells??=[]).push(frame);
 if(beginOraSpell2434(s,p,c,frame,'battle'))return;
 continueBattleSpell2434(s,p,virtualUid);
}
function continueBattleSpell2434(s,p,virtualUid){
 const frame=s.extSpells?.find(f=>f.caster===p&&f.inst.uid===virtualUid);if(!frame)return;
 const c=frame.spell,{uid,incarnation,source,origin}=frame.g2434Battle;
 const physical=s.players[p][origin]?.flatMap(layers).find(x=>x.uid===uid)??{uid,cardId:source};
 const ignored=spellIgnored(s,c);
 if(ignored||!c.charger){
  if(declareYurufuwa1293(s,p,c,physical,virtualUid))return;
 }
 if(ignored){extra.put(s,extra.task('finishSpell',p,c.id,{uid:virtualUid}));return;}
 if(c.charger){
 s.extSpells.splice(s.extSpells.indexOf(frame),1);
 const previous=s.resolvingSpell??null;
 s.resolvingSpell={player:p,inst:{uid,cardId:source},source,face:1,virtual:true,previous};
 if(!declareYurufuwa1293(s,p,c,physical,uid))startJudge(s,p,c.id,uid,'spell');return;
 }resolveSpell(s,p,virtualUid);}
// The revealed card remains in its library until an actual move succeeds.
function revealDragon(s,p,c){
 const own=s.players[p],top=own.deck[0];if(deckLocked(s,p))return;if(!top){deckCheck(s,p);return;}
 const data=card(top);log(s,p,'reveal',`${c.name}で山札の上を公開：${data.name}`,{cardId:data.id});
 if(!isDragon(data)){addZone(s,own,'grave',own.deck.shift());log(s,p,'revealMove',`${data.name}はドラゴンではないため墓地へ`,{cardId:data.id});deckCheck(s,p);return;}
 if(!canEnterCreature(s,p,data,{origin:'deck',execution:false})){log(s,p,'revealStay',`${data.name}はこのターンの登場制限により山札の上に残る`,{cardId:data.id});return;}
 if(data.evolution||data.neoEvolution){
  if(data.neoEvolution||evolutionBases(s,p,data).length)s.decision={type:'revealEvolution',player:p,uid:top.uid,source:data.id};
  else log(s,p,'revealStay',`${data.name}は進化元がないため山札の上に残る`,{cardId:data.id});
  return;
 }
 enterRevealed(s,p,top.uid);
}
function enterRevealed(s,p,uid,baseUid=null){
 const inst=remove(s.players[p].deck,uid);
 const met=s.metrics[p];met.played[inst.cardId]=(met.played[inst.cardId]||0)+1;if(s.players[p].turns<=3)met.earlyPlayed[inst.cardId]=true;
 log(s,p,'enter',`${card(inst).name}を山札からバトルゾーンへ出す（召喚ではない）`,{cardId:inst.cardId});enterCreature(s,p,inst,baseUid,{origin:'deck',execution:false});deckCheck(s,p);
}
function deployCandidates(s,p){return ['hand','mana'].flatMap(origin=>s.players[p][origin].filter(x=>isCreature(s,x)&&costValue(card(x))<=7&&civilizations(card(x)).length>1&&canEnterCreature(s,p,card(x),{origin,execution:false})&&(!card(x).evolution||card(x).g31Evolution?.g2590BaseLimit||evolutionBases(s,p,card(x)).length)).map(x=>({origin,inst:x})));}
function deployCreature(s,p,uid,origin,baseUid=null){
 const inst=remove(s.players[p][origin],uid),c=card(inst),met=s.metrics[p];met.played[c.id]=(met.played[c.id]||0)+1;if(s.players[p].turns<=3)met.earlyPlayed[c.id]=true;
 log(s,p,'deploy',`${c.name}を${origin==='hand'?'手札':'マナ'}から出す（召喚ではない）`,{cardId:c.id});enterCreature(s,p,inst,baseUid,{origin,execution:false});
}
function mugenOptions2328(s,p,x,origin){
 const c=card(x),out=[c];
 if(origin==='grave'&&(c.type==='creature'||c.seedCreature||c.natureAce4)&&s.players[p].battle.some(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s).g2328GraveMugen))
  out.push({...c,mugenCrime:3,g568PaymentColors:['闇'],g2328GrantedMugen:true});
 return out;
}
function mugenDeclaration2328(d){const base=card(d.source),c=d.g2328GrantedMugen?{...base,mugenCrime:3,g568PaymentColors:['闇'],g2328GrantedMugen:true}:base;return d.joeDiscount2424?{...c,joeDiscount2424:d.joeDiscount2424}:c;}
function canMugen(s,p,c,origin,selected=[],sourceUid){if(c.joeDiscount2424&&!extra.joeDiscounts2424(s,p,s.players[p][origin].find(x=>x.uid===sourceUid),origin).includes(c.joeDiscount2424))return false;if(![1,2,3,4,5].includes(c.mugenCrime)||!canCastSpell(s,p,c,origin)||(c.type==='creature'&&!canEnterCreature(s,p,c,{origin,execution:true,ignoreMovement:origin==='grave'})))return false;const free=s.players[p].battle.filter(x=>!x.sealed&&isCreature(s,x)&&!x.tapped&&!selected.includes(x.uid)),need=c.mugenCrime-selected.length;if(need<0||free.length<need)return false;const birds=free.filter(x=>effectiveCard(x,s).manaBird),ordinary=free.length-birds.length,required=Math.max(0,need-ordinary),payment={...c,cost:summonCost(s,p,{...c,cost:Math.max(0,c.mugenCrime-(c.joeDiscount2424||0)),printedCost:c.cost,summonOrigin:origin}),requireZoneMana:needsZoneMana1359(s,p,c)};if(zeroManaCost1358(payment,payment.cost)&&unpaidExecutionBlocked1358(s,p,c))return false;return combinations(birds,required).some(bs=>manaPayment(paymentPool(s,p,[...selected,...bs.map(x=>x.uid)]),payment));}
function finishCharger(s){
 const r=s.resolvingSpell;if(!r||s.winner!==null)return;
 const c=playFaces(card(r.source))[r.face];
 // Rule 609.8a: the spell's own Charger replacement precedes Yes Xanadu.
 const to=r.origin==='hand'&&!canHandMana1647(s,r.player)?'grave':'mana';if(r.shieldCast){finishShieldSpell(s,r.shieldCast,to);s.extSpells=s.extSpells.filter(f=>f!==r.shieldCast);s.resolvingSpell=null;return;}delete r.inst.finishTo;
 const owner=s.players[r.inst.cardOwner??r.player];
 if(r.virtual){s.resolvingSpell=r.previous;return;}
 if(r.origin==='mana')owner.mana.push(r.inst);
 else {clearBattleState(r.inst,to);addZone(s,owner,to,r.inst);}
 s.resolvingSpell=null;
 log(s,r.player,'charger',`${c.name}を${to==='mana'?'チャージャーでマナへ（'+(r.inst.tapped?'タップ':'アンタップ')+'）':'手札からマナに置けないため墓地へ'}`,{cardId:r.source,face:r.face});
}
function judgeComparison2301(s,j){
 const compared=j.costs.map((printed,p)=>{
  // An older pending judge may contain the King Cell's display value.
  if(printed==='∞'&&card(j.revealed[p])?.type==='cell')printed=0;
  if(printed==='no-card'||printed==='∞')return printed;
  const dragon=playFaces(card(j.revealed[p])).some(c=>String(c.race||'').includes('ドラゴン'));
  const bonus=s.players[p].battle.reduce((sum,x)=>{if(x.sealed||!isCreature(s,x))return sum;const c=effectiveCard(x,s);return sum+(c.g873JudgeBonus||0)+(dragon?c.g2106DragonJudgeBonus||0:0);},0);
  return bonus?numeric(printed)+bonus:printed;
 });
 const [ownCost,opponentCost]=[compared[j.player],compared[1-j.player]];
 const won=ownCost==='no-card'?opponentCost==='no-card':
  opponentCost==='no-card'||numeric(ownCost)>=numeric(opponentCost);
 return {compared,ownCost,opponentCost,won};
}
function startJudge(s,p,source,uid,mode,onWin=null,onLose=null){s.judge={player:p,source,uid,mode,onWin,...(onLose?{onLose}:{}),parent:s.judge||null,wins:0,round:0,...(mode==='attack'||mode==='attackDraw'?{deferredEffects:(s.pendingEffects||[]).splice(0)}:{})};judgeRound(s);}
function judgeRound(s){
 const j=s.judge;j.round++;j.stage='compare';delete j.mana878;delete j.comparison2301;delete j.judgeEntries2301;j.prohibited=[0,1].map(p=>deckLocked(s,p));j.revealed=s.players.map((p,i)=>!deckLocked(s,i)&&p.deck[0]?{uid:p.deck[0].uid,cardId:p.deck[0].cardId}:null);
 for(const who of [s.active,1-s.active])if(!j.revealed[who]&&!s.players[who].deck.length){deckCheck(s,who);if(s.winner!==null||s.lossEvent)return;}
 j.costs=j.revealed.map(x=>{if(!x)return 'no-card';const costs=[...new Set(playFaces(card(x)).map(rulesCost))];return costs.length===1?costs[0]:null;});
 log(s,j.player,'judgeReveal',`ガチンコ・ジャッジ${j.round}回目：${j.revealed.map((x,i)=>`${s.players[i].name}は${x?card(x).name:'公開できるカードなし'}`).join(' / ')}を公開`,{cardId:j.source});
 for(const p of[s.active,1-s.active])if(j.revealed[p])extra.requested393J.judgeRevealed(s,p,j.revealed[p]);
 advanceJudgeCosts(s);
}
function advanceJudgeCosts(s){
 const j=s.judge;if(!j||!['compare','destinations878'].includes(j.stage)||s.winner!==null)return;
 if(j.stage==='compare'){
  const order=[s.active,1-s.active];
  for(const who of order)if(j.costs[who]===null){s.decision={type:'judgeCost',player:who,source:j.revealed[who].cardId};return;}
  for(const who of order){
   if(!j.revealed[who]||j.mana878?.[who]!==undefined)continue;
   const source=s.players[who].battle.find(x=>!x.sealed&&card(x).g878JudgeMana&&isCreature(s,x)&&effectiveCard(x,s).g878JudgeMana);
   if(source){s.decision={type:'judgeMana878',player:who,source:source.cardId,cardId:j.revealed[who].cardId};return;}
  }
  if(j.revealed.some(row=>row&&card(row).g2301JudgeEntry)){
   j.comparison2301??=judgeComparison2301(s,j);j.judgeEntries2301??=[];
   for(const who of order){
    const row=j.revealed[who];if(!row||j.judgeEntries2301.includes(row.uid))continue;
    j.judgeEntries2301.push(row.uid);
    if(j.mana878?.[who])continue;
    const won=who===j.player?j.comparison2301.won:!j.comparison2301.won;
    if(extra.six.judgeEntry2301(s,who,row.uid,won,[extra.task('g34_JudgeResume2301',j.player,j.source)])){j.stage='entryReplacements2301';return;}
   }
  }
  for(const who of order){
   if(!j.revealed[who])continue;
   const own=s.players[who],x=remove(own.deck,j.revealed[who].uid);
   if(!x)continue;
   if(j.mana878?.[who]){
    // The move to mana already replaces the judge's deck-bottom move.
    clearBattleState(x,'mana');
    x.tapped=manaCivilizations(card(x)).length>1;
    addZone(s,who,'mana',x);
   }else own.deck.push(x);
  }
  if(j.mana878?.includes(true)){j.stage='destinations878';return;}
 }
 // Deck-out and any loss replacement resolve before the judge result.
 j.stage='compare';
 const {compared,ownCost,opponentCost,won}=j.comparison2301||judgeComparison2301(s,j);
 log(s,j.player,'judgeResult',`ガチンコ・ジャッジ：${ownCost} 対 ${opponentCost}、${won?'勝ち':'負け'}`,{cardId:j.source});
 s.decision=null;
 if(won)extra.six.judgeWon969(s,j.player,j.deferredEffects);
 if(j.mode==='single'){s.judge=j.parent||null;const next=won?j.onWin:j.onLose;if(next)extra.put(s,next);return;}
 if(j.mode==='spell'){s.judge=j.parent||null;if(won){extra.put(s,extra.task('finishJudgeCharger',j.player,j.source));draw(s,j.player,1);}else finishCharger(s);return;}
 if(won){j.wins++;s.decision={type:'judgeContinue',player:j.player};}
 else endJudgeRounds(s);
}
function endJudgeRounds(s){
 const j=s.judge;
 s.decision=null;
 if(j.mode==='attackDraw'){
  if(j.wins)extra.put(s,extra.task('g34_Draw',j.player,j.source,{n:j.wins,optional:true}));
  finishAttackJudge(s,j);
  return;
 }
 const source=s.players[j.player].battle.find(x=>x.uid===j.uid);
 j.stage='breaks';
 // Each winning judge breaks one shield separately (QA43223).
 j.remaining=extra.six.creatureBreakCount1342(s,j.player,source,1)?j.wins:0;
}
function advanceJudgeBreaks(s){if(s.lossEvent)return;
 const j=s.judge;if(!j||j.stage!=='breaks'||s.extTasks?.length||s.decision||s.triggers||s.pendingEffects?.length||s.battleResolution||s.winner!==null)return;
 if(j.remaining){const source=s.players[j.player].battle.find(x=>x.uid===j.uid);if(!extra.six.creatureBreakCount1342(s,j.player,source,1))j.remaining=0;}
 if(j.remaining&&s.players[1-j.player].shields.length){s.decision={type:'judgeBreak',player:j.player};return;}
 finishAttackJudge(s,j);
}
function finishAttackJudge(s,j){
 if(j.deferredEffects?.length)(s.pendingEffects??=[]).push(...j.deferredEffects);
 s.judge=j.parent||null;
}
// Usage declarations precede every attack-trigger resolution (506.3b).
function advanceDeclarations(s){if(s.lossEvent)return;
 if(!s.extTasks?.length&&!s.decision&&!s.triggers?.undeclared.length&&extra.shieldDeclarations(s))return;
 if(!s.attackDeclarations||s.decision||s.winner!==null)return;
 while(s.attackDeclarations.length&&!['hand','mana','grave'].some(z=>s.players[s.active][z].some(x=>x.uid===s.attackDeclarations[0])))s.attackDeclarations.shift();
 if(s.attackDeclarations.length){const uid=s.attackDeclarations[0],origin=['hand','mana','grave'].find(z=>s.players[s.active][z].some(x=>x.uid===uid)),inst=s.players[s.active][origin].find(x=>x.uid===uid);s.decision={type:'dddDeclare',player:s.active,uid,source:inst.cardId,origin,serial:inst.zoneSerial||0};}
 else delete s.attackDeclarations;
}
function sharesProtectedCivilization806(s,protectedCard,other,definition){
 const scope=definition.g806CivilizationProtection;
 if(!scope)return false;
 const otherColors=civilizations(effectiveCard(other,s,true)).filter(color=>color!=='ゼロ');
 if(scope==='self')return otherColors.some(color=>civilizations(definition).includes(color));
 const own=s.players.find(p=>p.battle.includes(protectedCard));
 return !!own&&own.battle.some(x=>!x.sealed&&isCreature(s,x)&&
  otherColors.some(color=>civilizations(effectiveCard(x,s,true)).includes(color)));
}
function attackTargetAllowed(s,attacker,target){
 if(!attacker||!extra.samuraiNobleTargetAllowed(s,attacker,target))return false;
 const a=effectiveCard(attacker,s),d=effectiveCard(target,s),f=d.g206AttackProtection;
 if(costValue(d)===1&&power(attacker,false,s)>power(target,false,s)&&
    s.players.some(own=>own.battle.some(field=>!field.sealed&&!field.faceDown&&effectiveCard(field,s).g1673SmallPowerProtection)))return false;
 if(a.g483AttackCreatureColors&&!a.g483AttackCreatureColors.some(color=>civilizations(d).includes(color))&&!blockerAttackFreedom1675(s,s.active,attacker)&&!attackFreedom1739(s,s.active,attacker,false))return false;
 if([...(d.cannotBeAttackedByCivs||[]),...(d.g1965GodColorProtection||[])].some(c=>civilizations(a).includes(c)))return false;
 if(sharesProtectedCivilization806(s,target,attacker,d))return false;
 // This restriction belongs to the protecting creature, even if the target's abilities are ignored.
 const owner=1-s.active,allies=s.players[owner].battle;
 if(civilizations(a).some(color=>civilizations(d).includes(color))&&allies.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1557SameCivilizationAttackProtection))return false;
 if(extra.six.civilProtection1280(s,owner,target))return false;
 if(allies.some(x=>card(x).g824EvolutionAttackProtection&&!x.sealed&&effectiveCard(x,s).g824EvolutionAttackProtection)&&
    allies.some(x=>!x.sealed&&isCreature(s,x)&&isEvolution(x))&&power(target,false,s)<=3000)return false;
 for(const source of allies){
  if(!card(source).g691AttackProtection||source.sealed||!isCreature(s,source))continue;
  const rule=effectiveCard(source,s).g691AttackProtection;
  if(rule?.races.some(r=>String(d.race||'').includes(r))&&allies.some(x=>!x.sealed&&(!rule.tapped||x.tapped)&&isCreature(s,x)&&String(effectiveCard(x,s).race||'').includes(rule.requires)))return false;
 }
 if(f?.nonMulticolor&&civilizations(a).length<2&&
    !s.players[s.active].battle.some(x=>effectiveCard(x,s).ignoreAttackLocks))return false;
 return !f||!(f.maxCost!==undefined&&costValue(a)<=f.maxCost||f.nonEvolution&&!isEvolution(attacker)||f.race&&String(a.race||'').includes(f.race)||f.exceptRace&&!String(a.race||'').includes(f.exceptRace));
}
// Check the current characteristics before declaring a blocker. Battle-only
// bonuses (including Hunting) have not started; attack and continuous bonuses have.
function mindBlockRefs2027(s,attacker){
 if(s.attack?.attacker!==attacker?.uid)return [];
 const spells=(s.attack.g2027Mind||[]).filter(r=>!spellIgnored(s,{type:'spell',cost:r.spellCost,spellSource:r.spellSource}));
 // Tiger's resolved restriction lasts for the turn and follows the attacking unit.
 const tiger=(s.extLimits||[]).filter(l=>l.kind==='g2444TigerBlock'&&l.turn===s.turn&&layers(attacker).some(x=>x.uid===l.attacker.uid&&(x.incarnation||0)===l.attacker.incarnation)).map(l=>l.blocker);
 return [...spells,...tiger];
}
function blockAttackerAllowed(s,attacker,blocker){
 if(mindBlockRefs2027(s,attacker).some(r=>!layers(blocker).some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation)))return false;
 if(!extra.samuraiNobleBlockAllowed(s,attacker,blocker))return false;
 // The prohibition affects block declarations, while the Blocker ability remains.
 for(const {battle} of s.players)for(const source of battle){
  if(card(source).g1270BlockProhibition&&!abilitiesIgnored(s,source)&&isCreature(s,source))return false;
  const races=card(source).g940BlockOnlyRaces;
  if(races&&!abilitiesIgnored(s,source)&&isCreature(s,source)&&
   !races.some(race=>String(effectiveCard(blocker,s).race).includes(race)))return false;
 }
 if(card(blocker).g911BlockColors){
  const defender=effectiveCard(blocker,s);
  if(defender.g911ColorBlockOnly&&!civilizations(effectiveCard(attacker,s)).some(color=>defender.g911BlockColors.includes(color)))return false;
 }
 if(card(blocker).g716DragonBlock&&effectiveCard(blocker,s).g716DragonBlockOnly&&!isDragon(effectiveCard(attacker,s)))return false;
 if(card(blocker).g944CannotBlockMaxPower!==undefined&&
  power(attacker,true,s)<=effectiveCard(blocker,s).g944CannotBlockMaxPower)return false;
 if(card(blocker).g942NoEvolutionDragonBlock&&effectiveCard(blocker,s).g942NoEvolutionDragonBlock&&
  (isEvolution(attacker)||isDragon(effectiveCard(attacker,s))))return false;
 if(unblockedNow(s,attacker)||(effectiveCard(attacker,s).g408LessPowerBlock||(attacker.g34Grants||[]).some(g=>g.turn===s.turn&&g.g408LessPowerBlock))&&power(blocker,false,s)<power(attacker,true,s))return false;
 if(extra.six.weakerBlock569(s,attacker,blocker))return false;
 // A resolved restriction on blocking is not an ability granted to the attacker.
 const tribalGrants=(attacker.g34Grants||[]).filter(g=>g.g725NoBlockMaxPower!==undefined||g.g737CreatureAttackUnblockable);
 if(tribalGrants.some(g=>activeTurnGrant(s,g)&&(
  g.g725NoBlockMaxPower!==undefined&&power(blocker,false,s)<=g.g725NoBlockMaxPower
  ||g.g737CreatureAttackUnblockable&&s.attack?.target!=='player'
 )))return false;
 const a=effectiveCard(attacker,s),f=a.g206NoBlock;
 if(sharesProtectedCivilization806(s,attacker,blocker,a))return false;
 if((a.g1965GodColorProtection||[]).some(color=>civilizations(effectiveCard(blocker,s)).includes(color)))return false;
 if(!f)return true;
 const b=effectiveCard(blocker,s);
 return !(f.minPower!=null&&power(blocker,false,s)>=f.minPower||f.maxPower!=null&&power(blocker,false,s)<=f.maxPower||f.maxCost!=null&&costValue(b)<=f.maxCost||f.lessPower&&power(blocker,false,s)<power(attacker,true,s)||f.color&&civilizations(b).includes(f.color)||f.exceptRace&&!String(b.race||'').includes(f.exceptRace)||f.nonEvolution&&!isEvolution(blocker)||f.creatureAttack&&s.attack?.target!=='player');
}
function redirectCandidates1295(s,p,source,attacker){
 const canIntercept=effectiveCard(source,s).g1295UntapRedirect!=='otherTapped';
 return s.players[p].battle.filter(x=>
  x.uid!==s.attack.target&&!x.sealed&&!x.faceDown&&(x.uid===source.uid?canIntercept:x.tapped)&&isCreature(s,x)&&
  !effectiveCard(x,s).cannotBeAttacked&&attackTargetAllowed(s,attacker,x));
}
function canUseUntapRedirect(s,p,x,c){
 if(!c.g1295UntapRedirect||!x.tapped||!canUntap(x))return false;
 if(!c.g1297RedirectMoreCreatures)return true;
 const count=owner=>s.players[owner].battle.filter(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)).length;
 return count(p)>count(1-p);
}
function defenseOptions(s,p){
 if(!s.attack)return [];
 const a=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);
 if(!a||effectiveCard(a,s).attackUnredirectable)return [];
 const list=[];
 for(const x of s.players[p].battle){
  if(!isCreature(s,x))continue;
  const c=effectiveCard(x,s);
  if(x.tapped){
   if(canUseUntapRedirect(s,p,x,c))
    list.push({kind:'untapRedirect1295',uid:x.uid,cardId:x.cardId,label:card(x).name+'をアンタップして攻撃先を変更'});
   continue;
  }
  if(c.blocker&&s.attack.target!==x.uid&&blockAttackerAllowed(s,a,x)&&
     (!effectiveCard(a,s).flying||c.flying)&&!extra.locked(s,p,x,'block'))
   list.push({kind:'block',uid:x.uid,cardId:x.cardId,label:card(x).name+'でブロック',...(c.mustBlock||mindBlockRefs2027(s,a).length>0||extra.six.giantForcedBlock1825(s,1-p,a)?{required:true}:{})});
  if(c.guardman&&!c.cannotBeAttacked&&attackTargetAllowed(s,a,x)&&s.attack.target!==x.uid&&
     s.players[p].battle.some(y=>y.uid===s.attack.target&&isCreature(s,y)))
   list.push({kind:'guardman',uid:x.uid,cardId:x.cardId,label:card(x).name+'でガードマン'});
 }
 return list;
}
// Resolve this group before announcing a blocker or running tap/untap triggers.
function defenseSequence1295(s,p,actions){
 const selected=actions.map(({uid,kind})=>{
  const x=s.players[p].battle.find(y=>y.uid===uid);
  return {uid,kind,incarnation:x.incarnation||0};
 });
 const source=s.players[p].battle.find(x=>x.uid===selected[0].uid).cardId;
 s.attack.stage='redirecting';
 extra.put(s,extra.task('g16DefenseResolve1295',p,source,{selected}));
}
function resolveDefense1295(s,p,row,remaining,blocker,redirectUid=null){
 if(!s.attack)return;
 const a=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);
 if(!a)return;
 if(!row){if(blocker)resolveAttack(s,blocker);return;}
 const x=s.players[p].battle.find(y=>y.uid===row.uid&&(y.incarnation||0)===row.incarnation);
 const next={selected:remaining,blocker};
 const follow=()=>extra.put(s,extra.task('g16DefenseResolve1295',p,a.cardId,next));
 if(!x||x.sealed||!isCreature(s,x)){follow();return;}
 if(row.kind==='untapRedirect1295'){
  if(!x.tapped||!canUntap(x)||effectiveCard(a,s).attackUnredirectable){follow();return;}
  const targets=redirectCandidates1295(s,p,x,a);
  if(targets.length&&!redirectUid){
   extra.choice(s,extra.task('g16DefenseTarget1295',p,x.cardId,{row,...next}),
    card(x).name+'：変更する攻撃先を選ぶ',targets.map(y=>({label:card(y).name,value:y.uid,score:10,cardId:y.cardId})));
   return;
  }
  const target=targets.find(y=>y.uid===redirectUid);
  if(untapCard(s,p,x)){
   if(target){
    s.attack.target=target.uid;next.blocker=null;
    log(s,p,'guardman',card(x).name+'をアンタップし、'+card(target).name+'へ攻撃先を変更',{cardId:x.cardId});
   }else log(s,p,'untap',card(x).name+'をアンタップ',{cardId:x.cardId});
  }
 }else if(!x.tapped){
  tapCard(s,p,x);
  s.attack.target=x.uid;next.blocker=row.kind==='block'?x.uid:null;
  log(s,p,'defenseAbility',card(x).name+(row.kind==='block'?'のブロッカー能力を使用':'のガードマン能力を使用'),{cardId:x.cardId});
 }
 follow();
}
function defend(s,p,uid,kind,incarnation){if(!s.attack)return;const x=s.players[p].battle.find(x=>x.uid===uid&&(x.incarnation||0)===incarnation),a=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker);if(!x||!a||effectiveCard(a,s).attackUnredirectable||x.tapped||!isCreature(s,x))return;if(kind==='guardman'&&(!attackTargetAllowed(s,a,x)||effectiveCard(x,s).cannotBeAttacked||s.attack.target==='player'||s.attack.target===uid||s.attack.target!=='player'&&!s.players[p].battle.some(y=>y.uid===s.attack.target&&isCreature(s,y))))return;if(kind==='block'&&(!blockAttackerAllowed(s,a,x)||(effectiveCard(a,s).flying&&!effectiveCard(x,s).flying)||extra.locked(s,p,x,'block')))return;if(kind==='block')s.attack.g484Blocked=true;recordBlocker1201(s,p,kind==='block'?x:null);s.attack.g209BlockingUid=kind==='block'?uid:null;tapCard(s,p,x);s.attack.target=uid;log(s,p,kind==='block'?'block':'guardman',card(x).name+(kind==='block'?'でブロック':'へ攻撃先を変更'),{cardId:x.cardId});if(kind==='block'){recordCombat(s,p);extra.block(s,p,x);auraEvent1434(s,p,x,'g1809HostBlock');s.attack.stage='redirecting'+(s.attack.defenseSerial=(s.attack.defenseSerial||0)+1);extra.ninjaWindow(s,s.active);}}
// Resolve the selected defense abilities in order, then designate only the final blocker (507.2).
function defendRequired(s,p,selected){
 const own=s.players[p],last=selected.at(-1);
 for(const {uid,kind} of selected.slice(0,-1)){
  const x=own.battle.find(y=>y.uid===uid);
  if(!x||x.tapped)continue;
  tapCard(s,p,x);
  s.attack.target=uid;
  log(s,p,'defenseAbility',card(x).name+(kind==='block'?'のブロッカー能力を使用':'のガードマン能力を使用'),{cardId:x.cardId});
 }
 if(last.kind==='block'){s.attack.target=last.uid;resolveAttack(s,last.uid);}
 else{
  const x=own.battle.find(y=>y.uid===last.uid);
  defend(s,p,x.uid,last.kind,x.incarnation||0);
  s.attack.stage='redirecting';
 }
}
// This restriction applies only to the battle caused by a blocked attack.
function blockedBattle484(s,a){return s.attack?.g484Blocked&&(s.attack.g694SkipBattle||effectiveCard(a,s).g484NoBlockedBattle);}
function advanceAttack(s){if(s.lossEvent)return;
 if(s.attack){const a=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker),b=s.attack.target!=='player'&&s.players[1-s.active].battle.find(x=>x.uid===s.attack.target);if(a&&(a.sealed||!isCreature(s,a))||b&&(b.sealed||!isCreature(s,b)))s.attack=null;}
 if(!s.attack||s.decision||s.winner!==null||s.pendingEffects?.length||s.extTasks?.length||s.triggers||s.g19Interrupt||s.battleResolution||s.judge||s.attackDeclarations||s.leaving)return;
 if(s.attack.stage==='effects'){
  // An interrupted shield break can make defending attack declarations newly available.
  if(extra.beforeNonActive(s)||extra.ninjaWindow(s,1-s.active))return;
  s.attack.stage='block';s.decision={type:'block',player:1-s.active};
 }
 else if(s.attack.stage.startsWith('redirecting')||s.attack.stage==='unblocked482')resolveAttack(s,null);
 else if(s.attack.stage==='blockedEffects'){const a=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker),b=s.players[1-s.active].battle.find(x=>x.uid===s.attack.blockUid);if(a&&b&&!blockedBattle484(s,a))battle(s,s.active,a,1-s.active,b,a.uid,false,s.attack.g695BlockUntap,true);s.attack=null;}
}
// Capture conditional Slayer at the start of battle, alongside ordinary Slayer.
function slayerCount534(s,x,y){const c=effectiveCard(x,s);return(c.slayer?(c.g208SlayerCount||1):0)+(c.g534SlayerColors?.some(color=>civilizations(effectiveCard(y,s)).includes(color))?1:0)+(c.g2561GodSlayer&&String(effectiveCard(y,s).race||'').includes('ゴッド')?1:0);}
const battleRefs1155=x=>layers(x).map(y=>({uid:y.uid,incarnation:y.incarnation||0}));
// Dynamo is an activated window. Tap triggers wait until both players finish donating.
function dynamoCreatures2135(s,p){return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2135Dynamo);}
function dynamoRecipients2135(s,p,uid){return dynamoCreatures2135(s,p).filter(x=>x.uid!==uid&&extra.targetable(s,p,p,x));}
function dynamoDonors2135(s,p){return dynamoCreatures2135(s,p).filter(x=>!x.tapped&&dynamoRecipients2135(s,p,x.uid).length);}
function closeDynamoWindow2135(s){
 const frame=s.battleResolution?.g1237Compare;
 if(frame?.g2135Dynamo){
  const a=afterBattleHost(s,[frame.a])?.unit,b=afterBattleHost(s,[frame.b])?.unit;
  frame.effects=a&&b?battlePowerEffects1237(s,frame.pa,a,frame.pd,b):[];
  delete frame.g2135Dynamo;
 }
 s.decision=null;
}
function openDynamoWindow2135(s,stage=0){
 for(let i=stage;i<2;i++){const p=i===0?s.active:1-s.active;
  if(dynamoDonors2135(s,p).length){s.decision={type:'dynamo2135',player:p,stage:i,title:'バトル前のダイナモ：使うクリーチャーを選ぶ'};return;}
 }
 closeDynamoWindow2135(s);
}
function beginDynamo2135(s,p,uid,window){
 const x=s.players[p].battle.find(x=>x.uid===uid);if(!x||x.tapped||!dynamoRecipients2135(s,p,uid).length)throw Error('ダイナモを使えません');
 // Tapping can change a continuous power bonus (actual Amshion, QA35419).
 s.decision={type:'dynamoTarget2135',player:p,uid,window,title:'パワーと能力を加える自分の他のダイナモを選ぶ'};
 tapCard(s,p,x,p);
 const history=s.g2143DynamoTaps?.turn===s.turn?s.g2143DynamoTaps:(s.g2143DynamoTaps={turn:s.turn,players:[[],[]]});
 const donor=x.uid+'@'+(x.incarnation||0);if(!history.players[p].includes(donor))history.players[p].push(donor);
 const definition=structuredClone(effectiveCard(x,s));
 // Player-attack permission from an effect (actual Perfect Freedom) is not a granted ability, QA43928.
 for(const field of['entryPlayerAttack','mustAttack','g736ForcedAttack'])if(!card(x)[field])delete definition[field];
 // Card type and evolution status are characteristics; the granted ability does not turn a unit into an evolution card.
 for(const k of['evolution','neoEvolution','ultimateEvolution','graveEvolution','starEvolution','sMax'])delete definition[k];
 s.decision.g2135Definition=definition;
 const amount=power(x,x.uid===(s.battleResolution?.g1237Compare?.attackingUid??s.attack?.attacker),s);
 s.decision.power=Number.isFinite(amount)?amount:amount===Infinity?'∞':'-infinity';
 s.decision.source=x.cardId;
}
function donateDynamo2135(s,p,uid,d){
 const y=s.players[p].battle.find(x=>x.uid===uid);if(y){
  (y.powerModifiers??=[]).push({amount:d.power,expires:'end',who:s.active});
  (y.g393JCopies??=[]).push({cardId:d.source,g2135Definition:d.g2135Definition,expiresPlayer:s.active});
  log(s,p,'abilityGrant',card(d.source).name+'のダイナモで'+card(y).name+'にパワーと能力を加えた',{cardId:d.source});
 }
 if(d.window!==undefined)openDynamoWindow2135(s,d.window);else s.decision=null;
}
// Resolve abilities that trigger when creatures battle before comparing power.
function battlePowerEffects1237(s,pa,a,pd,b){
 const pairs=[[pa,a,pd,b],[pd,b,pa,a]].sort(([p],[q])=>Number(q===s.active)-Number(p===s.active));
 return pairs.flatMap(([controller,source,player,target])=>{
  const c=effectiveCard(source,s),amount=c.g1237BattleMinus;
  const opponentRace=c.g1310BattleOpponentRace;
  const battleTasks=c.g1305BattleTasks&&(!opponentRace||String(effectiveCard(target,s).race||'').includes(opponentRace))&&
   (!c.g2155BattleOpponentFilter||extra.six.matches(s,player,target,c.g2155BattleOpponentFilter))
   ?c.g1305BattleTasks:null;
  const effect={controller,source:source.cardId,player,ref:battleRefs1155(target)[0]};
  const watchers=s.players[controller].battle.flatMap(watcher=>{
   if(watcher.sealed||watcher.faceDown)return [];
   const c=effectiveCard(watcher,s),rule=c.g1600BattlePowerAura;
   const power=rule&&(watcher!==source||rule.includeSelf)&&(isCreature(s,watcher)||rule.fieldSource&&card(watcher).type==='field')&&extra.six.matches(s,controller,source,rule.filter)
    ?[{controller,source:watcher.cardId,player:controller,ref:battleRefs1155(source)[0],amount:rule.power,untilEnd:true}]:[];
   const loot=c.g1601BattleLoot?[{controller,source:watcher.cardId,player:controller,elementSource:!isCreature(s,watcher),
    host:{uid:watcher.uid,incarnation:watcher.incarnation||0},defs:[{op:'BattleLoot1601',fighter:battleRefs1155(source)[0]}]}]:[];
   const ruleTasks=c.g1932BattleTasks;
   const battle=ruleTasks&&isCreature(s,watcher)&&extra.six.matches(s,controller,source,ruleTasks.filter)
    ?[{controller,source:watcher.cardId,player:controller,host:battleRefs1155(source)[0],defs:ruleTasks.defs}]:[];
   const toppa=c.g2026Toppa&&isCreature(s,watcher)&&extra.six.matches(s,controller,source,{g819CreatureNameIncludes:'NEX'})
    ?[{controller,source:watcher.cardId,player:controller,host:{uid:watcher.uid,incarnation:watcher.incarnation||0},defs:[{op:'ToppaOffer2026',fighter:battleRefs1155(source)[0]}]}]:[];
   return [...power,...loot,...battle,...toppa];
  });
  return [...watchers,...extra.shieldPhoto.battleTasks1973(s,controller,source,player,target),...extra.samuraiBattleTasks(s,controller,source),...(amount?[{...effect,amount:-amount,...(c.g1600BattlePowerUntilEnd?{untilEnd:true}:{})}]:[]),
   ...(c.g1304BattleBounce?[{...effect,bounce:true}]:[]),
   ...(battleTasks?[{...effect,defs:battleTasks,
    host:{uid:source.uid,incarnation:source.incarnation||0}}]:[])];
 });
}
function beginBattlePower1237(s,pa,a,pd,b,attackingUid,blockUntap,attackBattle,follow2409=null){
 const pairs=[[pa,a,pd,b],[pd,b,pa,a]].sort(([p],[q])=>Number(q===s.active)-Number(p===s.active));
 const donors=[s.active,1-s.active].flatMap(p=>dynamoDonors2135(s,p));
 const effects=donors.length?[{controller:s.active,source:donors[0].cardId,defs:[{op:'DynamoWindow2135'}]}]:battlePowerEffects1237(s,pa,a,pd,b);
 if(!effects.length)return false;
 const token=(s.g1237BattleSerial??0)+1;
 s.g1237BattleSerial=token;
 const late=pairs.flatMap(([controller,source,player,target])=>Array.from({length:slayerCount534(s,source,target)},()=>({
  controller,player,uid:target.uid,source:source.cardId,creatureOrigin:controller
 })));
 if(s.battleResolution)(s.battleStack??=[]).push(s.battleResolution);
 s.battleResolution={wins:[],late,g1155PriorEffect:s.effectSerial||0,gateWait:true,resumeTasks:s.extTasks?.splice(0),
  g1237Compare:{pa,a:battleRefs1155(a)[0],pd,b:battleRefs1155(b)[0],attackingUid:attackingUid??null,blockUntap,attackBattle,token,effects,...(follow2409?{follow2409}:{}),...(donors.length?{g2135Dynamo:true}:{}),
   ...(poweredBlockerActive(s,b)?{blocker:battleRefs1155(b)[0]}:{})}};
 applyBattlePower1237(s,s.battleResolution.g1237Compare);
 return true;
}
function applyBattlePower1237(s,frame){
 const {controller,source,player,ref,amount,bounce,defs,host,untilEnd,elementSource}=frame.effects.shift();
 if(defs){
  const tasks=defs.map(d=>['BattleLoot1601','ToppaOffer2026'].includes(d.op)?{...d,battleToken:frame.token}:d);
  extra.put(s,extra.task('g34_Sequence',controller,source,{...host,defs:tasks,...(elementSource?{elementOrigin1411:controller}:{creatureOrigin:controller})}));
  return;
 }
 const target=afterBattleHost(s,[ref]);
 if(target?.p===player&&!target.unit.sealed&&isCreature(s,target.unit)){
  if(bounce){
   extra.put(s,extra.task('g34_ExactMove',controller,source,{owner:player,target:target.unit.uid,
    targetIncarnation:target.unit.incarnation||0,to:'hand',toOwnerHand:true,optional:true,filter:{creature:true},
    creatureOrigin:controller}));
   return;
  }
  (target.unit.powerModifiers??=[]).push(untilEnd?{amount,expires:'end',who:s.active}:{amount,g1237BattleToken:frame.token});
  log(s,controller,'battlePower',card(target.unit).name+'のパワーを'+amount+'する',{cardId:source});
  powerCleanup(s);
 }
}
function clearBattlePower1237(s,token){
 for(const own of s.players)for(const x of own.battle)
  if(x.powerModifiers?.some(m=>m.g1237BattleToken===token))
   x.powerModifiers=x.powerModifiers.filter(m=>m.g1237BattleToken!==token);
}
function battle(s,pa,a,pd,b,attackingUid=null,replaced=false,blockUntap,attackBattle=false,powerFrame=null,follow2409=null){
 // Prevent the battle before any replacement or battle-start ability (QA46131).
 if(!powerFrame)for(const [owner,unit]of [[pa,a],[pd,b]]){
  if(unit.tapped||!isCreature(s,unit))continue;
  const source=s.players[owner].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1839UntappedNoBattle);
  if(source){log(s,owner,'noBattle',card(source).name+'：アンタップしているクリーチャーのバトルは行わない',{cardId:source.cardId});return;}
 }
 if(!replaced&&extra.replaceBattle(s,pa,a,pd,b,attackingUid,blockUntap,attackBattle))return;
 if(!powerFrame&&attackBattle&&a.uid===attackingUid&&extra.six.declareBioT952(s,pa,a,pd,b,blockUntap))return;
 if(!powerFrame&&beginBattlePower1237(s,pa,a,pd,b,attackingUid,blockUntap,attackBattle,follow2409))return;
 if(s.battleResolution){(s.battleStack??=[]).push(s.battleResolution);s.battleResolution=null;}
 const bonus=(x,p)=>effectiveCard(x,s).revZero&&!s.players[p].shields.length?10000:0;
 const ap=matchupPower(a,b,a.uid===attackingUid,s,b.uid===attackingUid,false,!!powerFrame)+bonus(a,pa),bp=matchupPower(b,a,b.uid===attackingUid,s,a.uid===attackingUid,!!powerFrame?.g1237Compare.blocker,!!powerFrame)+bonus(b,pd),late=[],forced=extra.beforeBattle(s,pa,a,pd,b);
 for(let n=0,count=slayerCount534(s,a,b);n<count;n++)late.push({controller:pa,player:pd,uid:b.uid,source:a.cardId,creatureOrigin:pa,...(effectiveCard(a,s).g2454DestroyedBy?{g2454Cause:{player:pa,uid:a.uid,incarnation:a.incarnation||0}}:{})});
 for(let n=0,count=slayerCount534(s,b,a);n<count;n++)late.push({controller:pd,player:pa,uid:a.uid,source:b.cardId,creatureOrigin:pd,...(effectiveCard(b,s).g2454DestroyedBy?{g2454Cause:{player:pd,uid:b.uid,incarnation:b.incarnation||0}}:{})});
 for(const [i,unit]of [[0,a],[1,b]])if(powerFrame?.g1237Compare.g2026Wins?.some(ref=>layers(unit).some(x=>x.uid===ref.uid&&(x.incarnation||0)===(ref.incarnation||0))))forced[i]=true;
 const hasSlayer=late.length>0;
 for(const [player,unit] of [[pa,a],[pd,b]]){
  const c=effectiveCard(unit,s);
  if(c.g2202BattleBothDie){
   const other=unit===a?b:a,otherPlayer=unit===a?pd:pa;
   for(const [owner,target]of[[player,unit],[otherPlayer,other]])late.push({controller:player,player:owner,uid:target.uid,source:unit.cardId,selfRefs:layers(target).map(y=>({uid:y.uid,incarnation:y.incarnation||0}))});
  }
  if(c.afterBattleDie&&(!c.g1067NonEvolutionBattleDeath||!isEvolution(unit)))
   late.push({controller:player,player,uid:unit.uid,source:unit.cardId,
    selfRefs:layers(unit).map(y=>({uid:y.uid,incarnation:y.incarnation||0}))});
 }
 for(const effect of (Array.isArray(blockUntap)?blockUntap:blockUntap?[blockUntap]:[])){
  const ref=effect.g715BlockerRef;
  // If a replacement changes the defender, only effects for a creature that actually battled resolve.
  if(!ref||layers(b).some(x=>x.uid===ref.uid&&(x.incarnation||0)===ref.incarnation))late.push(effect);
 }
 const byCost=costBattle2335(s),compareA=byCost?costValue(effectiveCard(a,s)):ap,compareB=byCost?costValue(effectiveCard(b,s)):bp;
 log(s,pa,'battle',`${card(a).name}(${byCost?'コスト ':''}${compareA===Infinity?'∞':compareA}) 対 ${card(b).name}(${byCost?'コスト ':''}${compareB===Infinity?'∞':compareB})`);
 for(const [i,unit] of [[0,a],[1,b]])
  if(effectiveCard(unit,s).zeroryuBattle&&power(unit,unit.uid===attackingUid,s)<=0)forced[i]=true;
 const aw=forced[0]||!forced[1]&&compareA>compareB,bw=forced[1]||!forced[0]&&compareB>compareA;
 // QA44602 replaces the result itself, while after-battle abilities (e.g. Slayer) remain.
 const replaceA=aw&&effectiveCard(a,s).g2342Ajari,replaceB=bw&&effectiveCard(b,s).g2342Ajari;
 const winA=aw&&!replaceA,winB=bw&&!replaceB,lossA=!aw&&!replaceB,lossB=!bw&&!replaceA;
 const winner=winA&&!winB?pa:winB&&!winA?pd:null,winning=winA&&!winB?a:winB&&!winA?b:null,moves=[];
 for(const [replaced,player,unit,opponent]of[[replaceA,pa,a,pd],[replaceB,pd,b,pa]])if(replaced){
  withEffect(s,player,()=>withAbilitySource(s,unit.cardId,()=>mill(s,opponent,2,{together:true}),player,player,{uid:unit.uid,incarnation:unit.incarnation||0}));
  log(s,player,'battleWinReplace',card(unit).name+'：バトルに勝つかわりに相手の山札を2枚墓地へ',{cardId:unit.cardId});
 }
 const battleLoss=(player,unit,ownPower,opponentPlayer,opponent,otherPower)=>{
  if(effectiveCard(unit,s).g1550LossBounce)late.push({controller:player,source:unit.cardId,g1155Bounce:[battleRefs1155(opponent)]});
  if(extra.firebird.battleSafe(s,unit)||extra.six.battleSafe(s,unit,opponent,otherPower))return;
  const battleMana2224=player!==opponentPlayer&&effectiveCard(opponent,s).g2224BattleMana&&!kedoActive(s,unit);
  const bottom=player!==opponentPlayer&&effectiveCard(opponent,s).g1190OpponentBattleLossToBottom||battleMana2224;
  const tap=player!==opponentPlayer&&effectiveCard(opponent,s).g1682OpponentBattleTap;
  const hand=effectiveCard(opponent,s).g2085BattleHand?{controller:opponentPlayer,source:opponent.cardId}:null;
  moves.push({player,uid:unit.uid,battlePower:ownPower,...(player!==opponentPlayer&&effectiveCard(opponent,s).g2454DestroyedBy?{g2454Cause:{player:opponentPlayer,uid:opponent.uid,incarnation:opponent.incarnation||0}}:{}),...(effectiveCard(unit,s).g2432BattlePairMana?{g2432BattlePairMana:{player:opponentPlayer,uid:opponent.uid,incarnation:opponent.incarnation||0}}:{}),...(hand?{g2085BattleHand:hand}:{}),...(bottom?{battleBottomSource:opponent.cardId,...(battleMana2224?{g2224BattleMana:true}:{})}:{}),...(tap?{battleTapSource1682:opponent.cardId}:{})});
 };
 if(lossA)battleLoss(pa,a,ap,pd,b,bp);
 if(lossB)battleLoss(pd,b,bp,pa,a,ap);
 if(attackBattle&&a.uid===attackingUid&&s.attack?.g1155AttackedSource){
  late.push({...s.attack.g1155AttackedSource,g1155Bounce:[battleRefs1155(a)]});
 }
 for(const [controller,source] of [[pa,a],[pd,b]]){
  if(!card(source).g1155BounceBattleWinners||!effectiveCard(source,s).g1155BounceBattleWinners||!winA&&!winB)continue;
  late.push({controller,source:source.cardId,g1155Bounce:[...(winA?[battleRefs1155(a)]:[]),...(winB?[battleRefs1155(b)]:[])]});
 }
 const result=(player,unit,ownPower,otherPower)=>{
  const c=effectiveCard(unit,s);
  const breaks=extra.six.battleBreaks828(s,player,unit,c,ownPower,otherPower);
  const auraWins=auraBattleWins1808(s,player,unit);
  const opponent=unit===a?b:a,opponentPlayer=unit===a?pd:pa;
  const aegis2119=c.g2119Aegis&&attackBattle&&s.attack?.blockUid===unit.uid?{
   p:opponentPlayer,races:String(effectiveCard(opponent,s).race||'').split('/').filter(Boolean),
   refs:[opponent,...(opponent.godLinks||[])].map(x=>({uid:x.uid,serial:(x.zoneSerial||0)+1}))}:null;
  const g2388Axes=!selfTriggersStopped(s,player)?s.players[player].battle.filter(y=>!y.sealed&&!y.faceDown&&card(y).type==='weapon'&&card(y).g2388Axe&&!abilitiesIgnored(s,y)&&y.weaponTo?.uid===unit.uid&&y.weaponTo.incarnation===(unit.incarnation||0)).map(y=>({uid:y.uid,source:y.cardId,host:unit.uid,incarnation:unit.incarnation||0,colors:civilizations(effectiveCard(opponent,s))})):[];
  return {uid:unit.uid,incarnation:unit.incarnation||0,source:unit.cardId,...(g2388Axes.length?{g2388Axes}:{}),g2284LoserGod:String(effectiveCard(opponent,s).race||'').includes('ゴッド'),...(aegis2119?{g2119Aegis:aegis2119}:{}),...(c.g189BattleWin?.some(d=>d.g1932LoserCost)?{g1932LoserCost:costValue(effectiveCard(unit===a?b:a,s))===Infinity?'∞':costValue(effectiveCard(unit===a?b:a,s))}:{}),...(auraWins.length?{g1808AuraWins:auraWins}:{}),...(attackBattle&&unit.uid===attackingUid?{g1642AttackBattleWin:true}:{}),mechade:!!c.mechade,breakNine:!!c.breakNine,...(breaks.length?{g828Breaks:breaks}:{})};
 };
 const losses=[];
 // Record the loss and compared powers before either participant leaves.
 const queueLoss=(player,unit,opponentPlayer,opponent,ownPower,otherPower,won)=>{
  if(won)return;
  const c=effectiveCard(unit,s);
  if(c.g1885BattleLoss)losses.push({player,uid:unit.uid,source:unit.cardId,onLoss:true,task:extra.task('g34_Sequence',player,unit.cardId,{uid:unit.uid,incarnation:unit.incarnation||0,defs:c.g1885BattleLoss})});
  if(c.g1355ReturnOnLoss)losses.push({player,uid:unit.uid,source:unit.cardId,onLoss:true,
   task:extra.task('g34_ExactMove',player,unit.cardId,{owner:player,g403Refs:[{uid:unit.uid,incarnation:unit.incarnation||0}],
    followEvolution:true,to:'extra',toOwnerExtra:true})});
  if(c.g1314BattleLossRevive)losses.push({player,uid:unit.uid,source:unit.cardId,onLoss:true,
   task:extra.task('g34_SelfGraveRevive644',player,unit.cardId,{
    uid:unit.uid,serial:(unit.zoneSerial||0)+1,tapped:true
   })});
  if(!c.g1834BattleLossMana&&(otherPower<=ownPower||!c.g968LossToLarger))return;
  const refs=layers(opponent).map(x=>({uid:x.uid,incarnation:x.incarnation||0}));
  losses.push({player,uid:unit.uid,source:unit.cardId,onLoss:true,
   task:extra.task('g34_ExactMove',player,unit.cardId,{owner:opponentPlayer,to:'mana',filter:{creature:true},g403Refs:refs,followEvolution:true,...(c.g1834BattleLossMana?{toOwnerMana:true}:{})})});
 };
 queueLoss(pa,a,pd,b,ap,bp,!lossA);
 queueLoss(pd,b,pa,a,bp,ap,!lossB);
 if(winA)losses.push(...extra.six.opponentBattleWins986(s,pa,a));
 if(winB)losses.push(...extra.six.opponentBattleWins986(s,pd,b));
 // Resolve triggers from the battle loss before Slayer (QA45585).
 const followTask2409=follow2409&&lossB?extra.task('g34_JoragonSweep2409',follow2409.p,follow2409.source,{cost2409:costValue(effectiveCard(b,s))===Infinity?'∞':costValue(effectiveCard(b,s))}):null;
 const captureWin2432=w=>{
  if(!moves.some(r=>r.g2432BattlePairMana))return w;
  const player=w.player,r=markBattleWin587(s,player,w);
  return {...r,g2432Captured:true,
   g2432WinEffects:[...s.players[player].battle.filter(x=>effectiveCard(x,s).battleWinDraw).map(x=>({player,uid:x.uid,source:x.cardId})),...extra.battleWins(s,player,r),...(w.g828Breaks||[]),...(w.g1808AuraWins||[])],
   g2432HandDeclarations:extra.six.handBattleWins588(s,player,w)};
 };
 const winning2432=winning?captureWin2432({player:winner,...result(winner,winning,winA?ap:bp,winA?bp:ap)}):null;
 const both2432=winA&&winB?[captureWin2432({player:pa,...result(pa,a,ap,bp)}),captureWin2432({player:pd,...result(pd,b,bp,ap)})]:null;
 const waitForResultEffects=!!followTask2409||hasSlayer||late.some(x=>x.g1155Bounce||x.g1683BlackSlayer);
 const resumeTasks=powerFrame?.resumeTasks??(waitForResultEffects?s.extTasks?.splice(0)||[]:null);
 if(followTask2409)resumeTasks.push(followTask2409);
 moveCreatures(s,moves,{
  kind:'battleResult',winner,
  both:both2432,
  winning:winning2432,
  ...(losses.length?{losses}:{}),
  late:late.sort((x,y)=>Number(y.controller===s.active)-Number(x.controller===s.active)),
  ...(powerFrame?{g1237BattleToken:powerFrame.g1237Compare.token,g1237Blocker:powerFrame.g1237Compare.blocker}:{}),
  ...(waitForResultEffects||powerFrame?{g1155PriorEffect:powerFrame?.g1155PriorEffect??s.effectSerial??0,...(resumeTasks?.length?{resumeTasks}:{})}:{})
 });
}
function markBattleWin587(s,p,w){
 if(s.g587BattleWins?.turn!==s.turn)s.g587BattleWins={turn:s.turn,players:[false,false]};
 const first=!s.g587BattleWins.players[p];
 s.g587BattleWins.players[p]=true;
 const winCounts=s.g587BattleWins.counts??=[0,0];winCounts[p]++;
 const unit=s.players[p].battle.find(x=>x.uid===w.uid);
 const refs=unit?layers(unit).map(x=>x.uid+'@'+(x.incarnation||0)):[];
 const previous=s.g587BattleWins.refs??=[];
 const firstForUnit=!refs.some(ref=>previous.includes(ref));
 s.g587BattleWins.refs=[...new Set([...previous,...refs])];
 const nonGod=s.g587BattleWins.nonGodRefs??=[];const firstNonGod=!w.g2284LoserGod&&!refs.some(ref=>nonGod.includes(ref));
 if(!w.g2284LoserGod)s.g587BattleWins.nonGodRefs=[...new Set([...nonGod,...refs])];
 return {...w,g2384WinNumber:winCounts[p],g587First:first,g588FirstForUnit:firstForUnit,g2284FirstNonGod:firstNonGod};
}
function finishBattleResult(s,winner,late,winning=null,both=null,losses=[],g1155PriorEffect,resumeTasks,g1237BattleToken,g1237Blocker){
 const wins=[...losses],declarations=[];
 const results=both??(winner===null?[]:[{...winning,player:winner}]);
 for(const p of [s.active,1-s.active])for(const w of results.filter(x=>x.player===p)){
  const result=w.g2432Captured?w:markBattleWin587(s,p,w);
  wins.push(...(w.g2432Captured?w.g2432WinEffects:[...s.players[p].battle.filter(x=>effectiveCard(x,s).battleWinDraw).map(x=>({player:p,uid:x.uid,source:x.cardId})),...extra.battleWins(s,p,result),...(w.g828Breaks||[]),...(w.g1808AuraWins||[])]));
  const unit=s.players[p].battle.find(x=>x.uid===w.uid);
  if(unit&&card(unit).g1085AwakenOnWin&&effectiveCard(unit,s).g1085AwakenOnWin&&!selfTriggersStopped(s,p))
   wins.push({player:p,uid:unit.uid,incarnation:unit.incarnation||0,source:unit.cardId,awaken:true});
  if(w.breakNine)wins.push({...w,player:p});
  const cards=w.g2432HandDeclarations??extra.six.handBattleWins588(s,p,w);
  if(cards.length)declarations.push({p,source:w.source,cards});
 }
 // DeadAxe shares the ordinary trigger queue with simultaneous deaths (QA43948).
 // Retain every captured battle ability, including when its original host has left.
 const axeQueue=wins.some(e=>e.g2388BattleQueue);
 if(axeQueue)for(const e of wins)enqueueEffect(s,e.player,{...e,effect:e.task?'extended':e.effect||'extended',task:e.task??extra.task('g34_BattleWin2388',e.player,e.source,{entry:e})});
 s.battleResolution={wins:axeQueue?[]:wins,late,...(declarations.length?{declarations}:{}),
  ...(g1237BattleToken===undefined?{}:{g1237BattleToken,g1237Blocker}),
  ...(g1155PriorEffect===undefined?{}:{g1155PriorEffect,...(resumeTasks?{resumeTasks}:{})})};
}
// A physical face change is neither an entry, awakening, nor Dragon Release (QA37196).
function faceOptions2496(s,x,nextCost=false){
 if(x.faceDown||x.sealed)return [];
 const base=card(x.cardId),now=card(x),current=x.psychicLinks?.length?'linked':x.psychicCell?'cell':x.g2387Field?'field':x.dragheartFlipped||x.g1085Awakened?'back':'front';
 const defs=base.dragheartBack?[['front',base],...(base.g2387Fortress?[['field',{...base,...base.g2387Fortress}]]:[]),['back',{...base,...base.dragheartBack}]]:
  base.g1085Back?[['front',base],['back',{...base,...base.g1085Back}]]:
  base.g1355LinkedFace?[['front',base],['cell',{...base.g1355LinkedFace,type:'cell',cost:0}]]:[];
 if(current==='linked')return nextCost&&costValue(base)===costValue(now)?[]:[{face:'front',name:'構成するカードをすべて表に戻す',cost:costValue(base)}];
 let rows=defs.filter(([face])=>face!==current).map(([face,c])=>({face,name:c.name,cost:costValue(c)}));
 if(nextCost){const n=costValue(now),lower=Math.max(...rows.filter(r=>r.cost<n).map(r=>r.cost)),higher=Math.min(...rows.filter(r=>r.cost>n).map(r=>r.cost));rows=rows.filter(r=>r.cost===lower||r.cost===higher);}
 return rows;
}
function faceAttachments2496(s,p,x){return psychicAttachments1356(s,p,x).map(y=>({uid:y.uid,cardId:y.cardId,owner:y.cardOwner??p}));}
function flipFace2496(s,row){
 const own=s.players[row.owner],x=own.battle.find(y=>y.uid===row.uid&&(y.incarnation||0)===row.incarnation);
 if(!x||!faceOptions2496(s,x).some(r=>r.face===row.face))return;
 const before=card(x),name=before.name;
 if(x.psychicLinks?.length){
  unlinkPsychic1355(s,{player:row.owner,psychicUnlinkParts1805:[],psychicContinue:row.continuing,psychicAttachments:row.attachments,g2496PureFlip:true},x);
 }else{
  const host=x.weaponTo&&equipmentHost1361(s,row.owner,x.weaponTo);
  if(before.type==='weapon'&&host)x.tapped=!!host.tapped;
  else if(before.type==='fortress'||before.type==='field'&&card(x.cardId).dragheart)x.tapped=false;
  delete x.g1085Awakened;delete x.dragheartFlipped;delete x.g2387Field;delete x.psychicCell;
  if(row.face==='back'){if(card(x.cardId).dragheartBack)x.dragheartFlipped=true;else x.g1085Awakened=true;}
  if(row.face==='field')x.g2387Field=true;
  if(row.face==='cell')x.psychicCell=true;
  if(card(x).type!=='weapon')delete x.weaponTo;
  if(card(x).type!=='gear')delete x.crossedTo;
  if(card(x).type==='weapon')own.hasWeapons1361=true;
  if(card(x.cardId).g2499PsychicField)x.tapped=false;
 }
 log(s,row.owner,'faceFlip',name+'を裏返した',{cardId:x.cardId,uid:x.uid});
}
function awakenPsychic(s,p,x,loop=false){
 if(!card(x.cardId).g1085Back||!card(x).g1085Back||x.g1085Awakened&&!loop)return;
 if(x.g1085Awakened)delete x.g1085Awakened;
 else x.g1085Awakened=true;
 x.g1085AwakenedTurn=s.turn;
 log(s,p,'awaken',card(x).name+'に覚醒',{cardId:x.cardId,uid:x.uid});
 if(card(x).psychic)extra.six.psychicSeen2498(s,p,false);
 // Awakening is distinct from entering on a chosen Psychic face or unlinking.
 const c=effectiveCard(x,s),abilities=[...(c.g1730WhenAwaken?.length?[c.g1730WhenAwaken]:[]),...(c.g2372AwakenAbilities||[])];
 for(const defs of abilities)if(!selfTriggersStopped(s,p))enqueueEffect(s,p,{
  uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:'extended',
  task:extra.task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,defs})});
}
// Resolve battle-result triggers before Slayer and other "after the battle" effects (115.3d).
function resolveBattleWin(s,e){
 if(e.awaken){
  const x=s.players[e.player].battle.find(x=>x.uid===e.uid&&(x.incarnation||0)===e.incarnation&&!x.sealed);
  if(x&&card(x).g1085AwakenOnWin)awakenPsychic(s,e.player,x);
  return;
 }
 if(e.task){s.battleResolution.gateWait=true;extra.put(s,e.task);}else if(e.hunter){s.battleResolution.gateWait=true;extra.put(s,extra.task('g12Mechade',e.player,e.source));}else if(e.breakNine){s.battleResolution.gateWait=true;extra.put(s,extra.task('g21BreakNine',e.player,e.source,{uid:e.uid,incarnation:e.incarnation}));}else if(e.gate){s.battleResolution.gateWait=true;extra.put(s,extra.task('g20Wellkius',e.player,e.source));}else s.decision={type:'draw',player:e.player,max:1,source:e.source,reason:'battleWin'};}
function advanceBattle(s){
 while(s.battleResolution&&!s.lossEvent&&!['compare','entryReplacements2301'].includes(s.judge?.stage)&&!s.decision&&!s.leaving&&s.winner===null){
  const r=s.battleResolution;
  if(r.declaring){if(s.extTasks?.length)return;delete r.declaring;delete r.gateWait;}
  if(r.declarations?.length){
   const {p,source,cards}=r.declarations.shift();
   r.declaring=r.gateWait=true;
   extra.put(s,extra.task('g34_BattleDeclare588',p,source,{cards,controller:p}));
   return;
  }
  if(r.gateWait){if(s.extTasks?.length||pendingBattleEffects1155(s).length||s.triggers)return;delete r.gateWait;}
  if(r.g1237Compare){
   if(r.g1237Compare.effects.length){
    r.gateWait=true;
    applyBattlePower1237(s,r.g1237Compare);
    continue;
   }
   const {pa,pd,a:refA,b:refB,attackingUid,blockUntap,attackBattle,token}=r.g1237Compare;
   const a=afterBattleHost(s,[refA])?.unit,b=afterBattleHost(s,[refB])?.unit;
   if(a&&b&&s.players[pa].battle.includes(a)&&s.players[pd].battle.includes(b)&&
    !a.sealed&&!b.sealed&&isCreature(s,a)&&isCreature(s,b)){
    s.battleResolution=s.battleStack?.pop()||null;
    battle(s,pa,a,pd,b,attackingUid,true,blockUntap,attackBattle,r,r.g1237Compare.follow2409);
    continue;
   }
   delete r.g1237Compare;
   clearBattlePower1237(s,token);
  }
  const who=r.wins.some(x=>x.player===s.active)?s.active:1-s.active,available=r.wins.filter(x=>x.player===who);
  if(available.length>1){s.decision={type:'battleWinOrder',player:who};return;}
  if(available.length){const e=available[0];r.wins.splice(r.wins.indexOf(e),1);resolveBattleWin(s,e);return;}
  // Pending self-effects follow the unit's layers and incarnation across evolution or control changes.
  if(r.g1155PriorEffect!==undefined){
   if(s.triggers||s.extTasks?.length||pendingBattleEffects1155(s).length){r.gateWait=true;return;}
  }
  if(r.g1237BattleToken!==undefined){clearBattlePower1237(s,r.g1237BattleToken);delete r.g1237BattleToken;delete r.g1237Blocker;}
  if(!r.late.length){
   s.battleResolution=s.battleStack?.pop()||null;
   if(r.resumeTasks?.length)extra.put(s,...r.resumeTasks);
   continue;
  }
  if(r.g1155PriorEffect!==undefined){
   const controller=r.late[0].controller,choices=r.late.filter(e=>e.controller===controller);
   if(choices.length>1){s.decision={type:'battleWinOrder',player:controller,g1155After:true};return;}
  }
  resolveAfterBattle(s,r.late.shift());
 }
}
function afterBattleHost(s,refs){
 return s.players.flatMap((pl,p)=>pl.battle.filter(x=>layers(x).some(y=>refs.some(ref=>ref.uid===y.uid&&ref.incarnation===(y.incarnation||0)))).map(unit=>({p,unit})))[0];
}
function resolveAfterBattle(s,e){
  const host=e.selfRefs&&afterBattleHost(s,e.selfRefs);
  if(e.g1155Bounce){
   const moves=e.g1155Bounce.map(refs=>afterBattleHost(s,refs)).filter(h=>h&&!h.unit.sealed&&isCreature(s,h.unit))
    .map(h=>({player:h.p,uid:h.unit.uid,to:'hand',toOwnerHand:true,controller:e.controller,creatureOrigin:e.controller}));
   if(moves.length){
    log(s,e.controller,'afterBattle',`${card(e.source).name}のバトルの後の効果`,{cardId:e.source});
    moveCreatures(s,moves);
   }
   return;
  }
  if(e.g1683BlackSlayer){
   if(host&&!host.unit.sealed&&isCreature(s,host.unit)&&!spellIgnored(s,card(e.source))){
    s.battleResolution.gateWait=true;
    extra.put(s,extra.task('g34_DelayedMove532',e.controller,e.source,{uid:host.unit.uid,
     incarnation:host.unit.incarnation||0,spell:true,to:'grave',toOwnerGrave:true}));
   }
   return;
  }
  if(e.g695Untap){
   if(host&&isCreature(s,host.unit)&&!host.unit.sealed){
    log(s,e.controller,'afterBattle',`${card(e.source).name}のバトルの後の効果`,{cardId:e.source});
    untapCard(s,host.p,host.unit);
   }
   return;
  }
  if(e.g912Bounce){
   if(host&&isCreature(s,host.unit)&&!host.unit.sealed){
    log(s,e.controller,'afterBattle',`${card(e.source).name}のバトルの後の効果`,{cardId:e.source});
    moveCreatures(s,[{player:host.p,uid:host.unit.uid,to:'hand',controller:e.controller}]);
   }
   return;
  }
  const target=e.selfRefs?(host&&{player:host.p,uid:host.unit.uid}):s.players[e.player].battle.some(x=>x.uid===e.uid)?{player:e.player,uid:e.uid}:null;
  if(target){
   log(s,e.controller,'afterBattle',`${card(e.source).name}のバトルの後の効果`,{cardId:e.source});
   moveCreatures(s,[{...e,...target}]);
  }
}
function oneAttackBreak814(s,p){
 return extra.samuraiUncrossedBreakCap(s)||extra.shieldPhoto.activeUp(s,1-p).some(x=>card(x).g2214Rose)||
 s.players[1-p].battle.some(x=>card(x).g814OneAttackBreak&&isCreature(s,x)&&!abilitiesIgnored(s,x));
}
// Retain the current blocker until after battle effects (QA 42392).
function recordBlocker1201(s,p,x){
 if(!s.attackLifecycle)return;
 if(x)s.attackLifecycle.g1201Blocker={p,uid:x.uid,incarnation:x.incarnation||0};
 else delete s.attackLifecycle.g1201Blocker;
}
function resolveAttack(s,blockUid){
 const a=s.players[s.active].battle.find(x=>x.uid===s.attack.attacker),other=1-s.active;
 if(!a||a.sealed||!isCreature(s,a)){s.attack=null;return;}
 if(s.attack.target!=='player'){
  const target=s.players[other].battle.find(x=>x.uid===s.attack.target);
  if(!target||target.sealed||!isCreature(s,target)){s.attack=null;return;}
 }
 if(blockUid){
  recordCombat(s,other);
  const b=s.players[other].battle.find(x=>x.uid===blockUid);
  recordBlocker1201(s,other,b);
  s.attack.g484Blocked=true;s.attack.g209BlockingUid=blockUid;s.attack.blockUid=blockUid;s.attack.stage='blockedEffects';
  const blockedHistory=s.g2382Blocked?.turn===s.turn?s.g2382Blocked:(s.g2382Blocked={turn:s.turn,refs:[]}),blockedRefs=layers(a).map(x=>x.uid+'@'+(x.incarnation||0)),firstBlocked=!blockedRefs.some(r=>blockedHistory.refs.includes(r));
  for(const r of blockedRefs)if(!blockedHistory.refs.includes(r))blockedHistory.refs.push(r);
  if(firstBlocked)for(const source of s.players[s.active].battle)if(!source.sealed&&!source.faceDown&&effectiveCard(source,s).g2382FirstBlocked)enqueueEffect(s,s.active,{uid:source.uid,incarnation:source.incarnation||0,source:source.cardId,effect:'extended',task:extra.task('g34_Untap',s.active,source.cardId,{uid:source.uid,incarnation:source.incarnation||0,g904Refs:blockedRefs})});
  const blocker=effectiveCard(b,s);
  if(blocker.g695UntapAfterBlock||blocker.g699DestroyAfterBlock){
   s.attack.g695BlockUntap={controller:other,source:b.cardId,g695Untap:!!blocker.g695UntapAfterBlock,selfRefs:layers(b).map(x=>({uid:x.uid,incarnation:x.incarnation||0}))};
  }
  if(blocker.g912BounceAfterBlock){
   const prior=s.attack.g695BlockUntap;
   s.attack.g695BlockUntap=[...(Array.isArray(prior)?prior:prior?[prior]:[]),{
    controller:other,source:b.cardId,g912Bounce:true,
    g715BlockerRef:{uid:b.uid,incarnation:b.incarnation||0},
    selfRefs:layers(a).map(x=>({uid:x.uid,incarnation:x.incarnation||0}))
   }];
  }
  for(const watcher of s.players[s.active].battle){
   if(!card(watcher).g938DestroyBlockerOfRace||!isCreature(s,watcher))continue;
   const race=effectiveCard(watcher,s).g938DestroyBlockerOfRace;
   if(!race||!String(effectiveCard(a,s).race).includes(race))continue;
   const prior=s.attack.g695BlockUntap;
   s.attack.g695BlockUntap=[...(Array.isArray(prior)?prior:prior?[prior]:[]),{
    controller:s.active,source:watcher.cardId,to:'grave',destroy:true,
    g715BlockerRef:{uid:b.uid,incarnation:b.incarnation||0},
    selfRefs:layers(b).map(x=>({uid:x.uid,incarnation:x.incarnation||0}))
   }];
  }
  for(const limit of s.extLimits||[]){
   if(limit.kind!=='g1683BlackSlayer'||limit.player!==s.active)continue;
   const prior=s.attack.g695BlockUntap;
   s.attack.g695BlockUntap=[...(Array.isArray(prior)?prior:prior?[prior]:[]),{
    controller:limit.player,source:limit.source,g1683BlackSlayer:true,
    g715BlockerRef:{uid:b.uid,incarnation:b.incarnation||0},
    selfRefs:layers(b).map(x=>({uid:x.uid,incarnation:x.incarnation||0}))
   }];
  }
  extra.phoenix.godCombat(s,s.active,a,'blocked');
  tapCard(s,other,b);extra.six.firstBlock1216(s,other,b);extra.block(s,other,b);auraEvent1434(s,other,b,'g1809HostBlock');
  log(s,other,'block',`${card(b).name}でブロック`,{cardId:b.cardId});
  extra.ninjaWindow(s,s.active);return;
 }
 // Multiple defense abilities can redirect an attack. Only the final blocker counts (507.2).
 const finalBlocker=s.attack.stage.startsWith('redirecting')&&s.attackLifecycle?.g1201Blocker;
 if(finalBlocker&&s.attack.target===finalBlocker.uid){
  const b=s.players[other].battle.find(x=>x.uid===finalBlocker.uid&&(x.incarnation||0)===finalBlocker.incarnation);
  if(b&&extra.six.firstBlock1216(s,other,b))return;
 }
 if(!s.attack.g482Unblocked){
  // QA35614: fix the civilization count before resolving unblocked triggers.
  if(s.attack.target==='player'&&effectiveCard(a,s,true).g1188CivilizationBreaker)
   s.attack.g1188CivilizationCount=extra.six.manaCivilizationCount(s,s.active);
  const auraTriggered=s.attack.target==='player'&&auraEvent1434(s,s.active,a,'g1434HostUnblocked');
  const triggered=extra.unblockedAttack(s,s.active,a)||auraTriggered;
  if(s.attack.target==='player'||triggered)s.attack.g482Unblocked=true;
  if(triggered){s.attack.stage='unblocked482';return;}
 }
 // The direct-attack permission is checked after attack-time equipment and defense.
 if(s.attack.target==='player'&&s.attack.g2355OriginalTarget==='player'&&!s.attack.g484Blocked&&effectiveCard(a,s).g2355Direct&&s.attack.g2355DirectChoice!==false){if(s.attack.g2355DirectChoice!==true){extra.choice(s,extra.task('g34_GaiDirect2355',s.active,a.cardId,{uid:a.uid,incarnation:a.incarnation||0}),'この攻撃を直接攻撃にする？',[{label:'直接攻撃にする',value:true,score:100},{label:'通常の攻撃にする',value:false,score:0}]);return;}finish(s,s.active,'ダイレクトアタックが成立','loss','directAttack');s.attack=null;return;}
 if(s.attack.target==='player'&&s.players[other].shields.length&&effectiveCard(a,s).g977CannotBreak){
  s.attack=null;
  return;
 }
 if(s.attack.target==='player'&&extra.six.selectNullBreaker471(s,s.active,a))return;
 const attackCard=effectiveCard(a,s);
 if(s.attack.target==='player'&&s.attack.g471Breaker!=='null'&&!attackCard.g1021WorldBreaker&&extra.selectBreaker(s,s.active,a))return;
 const gMode=s.attack.g471Breaker!=='null'&&(s.attack.g633Breaker==='g'||s.attack.g14Breaker==='g'||!s.attack.g14Breaker&&attackCard.gBreaker&&!attackCard.g1021WorldBreaker);
 if(s.attack.target==='player'&&gMode&&s.attackLifecycle)s.attackLifecycle.g14G={p:s.active,uid:a.uid,source:a.cardId};
 if(s.attack.target==='player'&&!gMode&&s.attack.g471Breaker!=='null'&&extra.six.selectGrantedBreaker633(s,s.active,a))return;
 if(s.attack.target!=='player'){const b=s.players[other].battle.find(x=>x.uid===s.attack.target);if(b&&!blockedBattle484(s,a))battle(s,s.active,a,other,b,a.uid,false,undefined,true);}
 else if(!s.players[other].shields.length)finish(s,s.active,'ダイレクトアタックが成立','loss','directAttack');
 else{
  const shields=s.players[other].shields,c=attackCard,breaker=s.attack.g633Breaker??c.breaker??1;
  const worldBreaker=breaker==='world'||c.worldBreaker&&!c.g1816InfinityBreaker||c.g1021WorldBreaker&&s.attack.g633Breaker===undefined;
  s.breakContext={g2065AttackBreak:true,player:s.active,sourceUid:a.uid,incarnation:a.incarnation||0,source:a.cardId,g2422BreakerRace:c.race,...(c.g122NoST?{noST:true}:{}),reverse:!!c.reverseBurn,burn:!!c.shieldBurn,...(c.g1577BottomBurn?{g1577BottomBurn:c.g1577BottomBurn}:{}),
   ...(c.qqLock?{qqBreak:true}:{}),...(c.g1135DragonWorld&&worldBreaker&&s.attack.g471Breaker!=='null'?{g1135DragonWorld:true}:{})};
  const capped=oneAttackBreak814(s,s.active);
  const count=breaker==='world'?shields.length:numeric(breaker);
  const extraBreaks=(c.extraBreak||0)+(s.attack.g1076ExtraBreaks||0);
  const printed=gMode?shields.length:(s.attack.g471Breaker==='null'?0:count)+extraBreaks;
  // The two all-shield breakers have no numerical break count to reduce.
  const adjusted=s.attack.g471Breaker!=='null'&&(gMode||worldBreaker)
   ?printed:extra.six.creatureBreakCount1342(s,s.active,a,printed);
  const n=Math.min(adjusted,capped?1:shields.length);
  if(n===0)breakShields(s,other,[]);
  else if(s.attack.g471Breaker!=='null'&&!gMode&&breaker==='∞'&&!worldBreaker)
   s.decision={type:'infinityCount',player:s.active,defender:other,...(capped?{max:1}:{})};
  else if(n<shields.length&&shieldChoiceRule2108(s,s.active,other))
   extra.put(s,extra.task('g21BreakChoose',s.active,a.cardId,{n,selected:[],g1636AttackBreak:true,
    g1636ExLife:shields.filter(x=>exLifeShieldInfo(s,other,x.uid)?.active).map(x=>x.uid)}));
  else if(extra.six.defenderShieldChoice1659(s,other,s.breakContext))
   extra.put(s,extra.task('g34_DefenderBreak1659',other,a.cardId,{n,selected:[]}));
  else if(n===shields.length)breakShields(s,other,shields.map(c=>c.uid));
  else if(n===1&&extra.shieldPhoto.wargenGroups2422(s,other).length){const forced=extra.shieldPhoto.wargenGroups2422(s,other);if(forced.length===1)breakShields(s,other,[forced[0]]);else s.decision={type:'breakChoice',player:s.active,defender:other,count:n};}
  else if(n===1&&shields.some(x=>x.uid===s.attack.shield))breakShields(s,other,[s.attack.shield]);
  else if(n===1&&!capped&&!s.attack.shield&&s.attack.g633Breaker===undefined)breakShields(s,other,[shields[0].uid]);
  else if(manyShieldChoices1636(shields.length,n))extra.put(s,extra.task('g21BreakChoose',s.active,a.cardId,{
   n,selected:[],g1636AttackBreak:true,g1636ExLife:shields.filter(x=>exLifeShieldInfo(s,other,x.uid)?.active).map(x=>x.uid)
  }));
  else s.decision={type:'breakChoice',player:s.active,defender:other,count:n};
 }
 s.attack=null;
}
// Keep a large numerical break choice linear in the number of shield groups.
function manyShieldChoices1636(n,k){let choices=1;for(let i=1;i<=Math.min(k,n-k);i++){choices=choices*(n-i+1)/i;if(choices>4096)return true;}return false;}
// Rule 509.5: selected shields leave together. Declare every trigger before executing any.
function breakShields(s,defender,uids){
 if(s.breakContext?.g2422AlcPlans?.length){beginAlcadia2422(s,defender,uids);return;}
 if(attackShieldStay2338(s,defender)){s.breakContext=null;return;}
 uids=uids.filter(uid=>findShield(s.players[defender],uid));if(!uids.length){s.breakContext=null;return;}
 // A castle's break prohibition also prevents replacing that prohibited break (QA40927).
 if(!s.breakContext?.g842Hand)uids=uids.filter(uid=>!extra.shieldPhoto.cannotBreak1973(s,defender,findShield(s.players[defender],uid)));
 if(!uids.length){s.breakContext=null;return;}
 if(!s.breakContext?.g842Hand&&s.players[defender].battle.some(x=>!x.sealed&&!x.faceDown&&x.godLinks?.length===2&&isCreature(s,x)&&effectiveCard(x,s).g2286TripleNoBreak)){s.breakContext=null;return;}
 // A resolved prohibition covers current and later shields, before break replacements/triggers.
 if(!s.breakContext?.g842Hand&&(s.extLimits||[]).some(l=>l.kind==='g1830NoShieldBreak'&&l.player===defender)){s.breakContext=null;return;}
 if(s.breakContext&&s.breakContext.g756Breaker===undefined)
  s.breakContext.g756Breaker=extra.six.breakerRefs756(s,s.breakContext);
 if(defender===s.active&&beginNeme1698(s,defender,uids))return;
 if(s.breakContext)s.breakContext.g2457PendingUids=[...uids];
 if(extra.beforeBreak(s,defender,uids))return;
 if(s.breakContext?.g2457AvatarReplacement){commitShieldBreak(s,defender,uids);return;}
 if((defender===s.active||s.breakContext?.player===defender)&&beginAvatarWindow2457(s,defender,uids))return;
 if(defender===s.active&&alcadiaSources2422(s,defender).length&&beginGaiaShield1685(s,defender,uids))return;
 if(beginDanlimos2422(s,defender,uids))return;
 noteBreak2282(s,defender);
 // This break is itself the replacement event. Its before-break abilities still resolve (QA33077).
 if(s.breakContext?.g2282JogiReplacement){commitShieldBreak(s,defender,uids);return;}
 if(defender===s.active&&!s.breakContext?.g1685GuardsDone&&jogiSources2282(s,defender).length){
  if(beginGaiaShield1685(s,defender,uids))return;
  s.shieldBreak={player:defender,uids:[...uids],protections:[]};s.decision={type:'shieldGuard',player:defender};return;
 }
 // CanCam changes the break event itself; no shield leaves and no hand-entry trigger fires.
 const nextContext=s.breakContext,nextSource=nextContext&&s.players[nextContext.player]?.battle.find(x=>x.uid===nextContext.sourceUid&&(nextContext.incarnation===undefined||(x.incarnation||0)===nextContext.incarnation));
 if(!nextContext?.g842Hand&&!nextContext?.replacementBreak&&nextSource&&!nextSource.sealed&&isCreature(s,nextSource)&&effectiveCard(nextSource,s).g2342Ajari){
  s.breakContext=null;
  withEffect(s,nextContext.player,()=>withAbilitySource(s,nextSource.cardId,()=>mill(s,1-nextContext.player,2*uids.length,{together:true}),nextContext.player,nextContext.player,{uid:nextSource.uid,incarnation:nextSource.incarnation||0}));
  log(s,nextContext.player,'shieldBreakReplace',card(nextSource).name+'：シールド'+uids.length+'つのブレイクを山札破壊に置き換えた',{cardId:nextSource.cardId});
  return;
 }
 if(!nextContext?.g842Hand&&!nextContext?.replacementBreak&&nextSource&&!nextSource.sealed&&isCreature(s,nextSource)&&effectiveCard(nextSource,s).g1968NextBreaker){
  const flipped=[];
  uids=uids.filter(uid=>{const root=findShield(s.players[defender],uid),cards=shieldCards(root);if(!cards.length||cards.some(x=>x.faceUp))return true;for(const x of cards){x.faceUp=true;flipped.push(x);}return false;});
  if(flipped.length)log(s,nextContext.player,'nextBreak',card(nextSource).name+'でシールドのカードを表向きにした：'+flipped.map(x=>card(x).name).join('・'),{cardId:nextSource.cardId});
  if(!uids.length){s.breakContext=null;return;}
 }
 if(s.breakContext?.player===s.active&&beginZero1686(s,defender,uids))return;
 if(s.breakContext?.player===s.active)replaceBreakWithShields1239(s,uids);
 if(!uids.length||s.winner!==null||s.lossEvent){s.breakContext=null;return;}
 if(defender===s.active&&beginGaiaShield1685(s,defender,uids))return;
 if(s.breakContext?.player!==s.active&&beginZero1686(s,defender,uids))return;
 const context=s.breakContext,breaker=shieldBreakSource1344(s,defender,context);
 if(breaker){
  s.breakContext=null;
  extra.put(s,extra.task('g1344MelkisBreak',context.player,breaker.cardId,{defender,uids,context}));
  return;
 }
 if(!s.breakContext?.g1685Offered&&(gaiaShieldSources1685(s,defender).length||alcadiaSources2422(s,defender).length)&&!s.breakContext?.burn&&!s.breakContext?.reverse&&!qqBreakSource(s,defender)&&!s.breakContext?.g1577BottomBurn&&beginGaiaShield1685(s,defender,uids))return;
 if(!s.breakContext?.burn&&!s.breakContext?.reverse&&!qqBreakSource(s,defender)&&!s.breakContext?.g1577BottomBurn&&beginNeme1698(s,defender,uids))return;
 if(extra.viride.beforeBreak(s,defender,uids))return;
 if(!s.breakContext?.burn&&!s.breakContext?.reverse&&!qqBreakSource(s,defender)&&!s.breakContext?.g1577BottomBurn&&beginAvatarWindow2457(s,defender,uids))return;
 // Rule 609.8: the attacking player's replacement takes priority over a Shield Saver.
 if(!s.breakContext?.g1685GuardsDone&&!s.breakContext?.burn&&!s.breakContext?.reverse&&!qqBreakSource(s,defender)&&!(s.breakContext?.g1577BottomBurn&&s.breakContext.player===s.active)&&(castleShieldChoices2411(s,{player:defender,uids,protections:[]}).length||jogiSources2282(s,defender).length||shieldGuardSources(s,defender).length||shieldSaverSources(s,defender).length||shieldPaymentSources2065(s,defender).some(x=>card(x).g2065ShieldTap?s.players[defender].battle.some(y=>!y.sealed&&!y.faceDown&&!y.tapped&&isCreature(s,y)):s.players[defender].hand.length>=card(x).g2065ShieldDiscard))){s.shieldBreak={player:defender,uids:[...uids],protections:[]};s.decision={type:'shieldGuard',player:defender};return;}
 commitBreakReplacements401(s,defender,uids);
}
function creatureBreak2422(s,defender,context=s.breakContext){return !!context&&!context.g842Hand&&!context.replacementBreak&&context.player===1-defender&&!!(context.g756Breaker?.length||context.g913DepartedBreaker)&&playFaces(card(context.source)).some(c=>c.type==='creature');}
function danlimosSources2422(s,defender){
 const ctx=s.breakContext;if(!creatureBreak2422(s,defender,ctx)||ctx.g2422SkipDan)return [];
 const x=s.players[ctx.player].battle.find(x=>x.uid===ctx.sourceUid&&(x.incarnation||0)===(ctx.incarnation||0)),race=x?effectiveCard(x,s).race:ctx.g2422BreakerRace??card(ctx.source).race;
 return String(race).split('/').includes('グランド・デビル')?s.players[ctx.player].battle.filter(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s).g2422Danrimos):[];
}
function beginDanlimos2422(s,defender,uids){
 const source=danlimosSources2422(s,defender)[0],context=s.breakContext;if(!source||gaiaPriority1685(s,defender))return false;
 const x=s.players[context.player].battle.find(x=>x.uid===context.sourceUid),c=x?effectiveCard(x,s):card(context.source);
 const competing=context.burn||context.reverse||context.qqBreak||context.g1577BottomBurn||c.g37Role==='adamski'||c.g2342Ajari||c.g1968NextBreaker||c.g1239ReplaceBreakWithShield||c.g1344Melkis||c.g1279ShieldBreakMana||crimsonSource1705(s,context);
 s.breakContext=null;extra.put(s,extra.task('g34_DanlimosBegin2422',context.player,source.cardId,{uid:source.uid,incarnation:source.incarnation||0,defender,uids:[...uids],context,n:uids.length,competing:!!competing}));return true;
}
function shieldBreakSource1344(s,defender,context){
 if(context?.player!==1-defender||context.burn||context.reverse||context.qqBreak||context.replacementBreak)return null;
 return s.players[context.player].battle.find(x=>x.uid===context.sourceUid&&
  (x.incarnation||0)===(context.incarnation||0)&&card(x).g1344Melkis&&!x.faceDown&&
  isCreature(s,x)&&!abilitiesIgnored(s,x));
}
function replaceBreakWithShields1239(s,uids){
 const context=s.breakContext;
 const p=context?.player,source=s.players[p]?.battle.find(x=>x.uid===context.sourceUid&&
  (context.incarnation===undefined||(x.incarnation||0)===context.incarnation));
 if(!source||source.sealed||!isCreature(s,source)||!card(source).g1239ReplaceBreakWithShield||
    abilitiesIgnored(s,source)||!canAddShield(s,p))return;
 // The replacement shields are placed together, and other replacements cannot redirect them.
 const before=s.players[p].deck.length;
 shieldTop(s,p,card(source),null,{count:uids.length,replacement:true});
 uids.splice(0,before-s.players[p].deck.length);
}
function qqBreakSource(s,defender){
 const context=s.breakContext;
 if(!context||context.reverse)return null;
 if(context.qqBreak)return context.source;
 // Older saved attacks may still carry the attack object instead of the snapshot flag.
 const attacker=s.players[1-defender].battle.find(x=>x.uid===s.attack?.attacker&&x.uid===context.sourceUid);
 return attacker&&effectiveCard(attacker,s).qqLock?attacker.cardId:null;
}
function crimsonSource1705(s,context){
 if(!context?.g756Breaker?.length||context.replacementBreak)return null;
 const p=context.player,attacker=s.players[p]?.battle.find(x=>x.uid===context.sourceUid&&
  (x.incarnation||0)===(context.incarnation||0)&&!x.sealed&&isCreature(s,x));
 if(!attacker||!String(effectiveCard(attacker,s).race).includes('ファイアー・バード'))return null;
 return s.players[p].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1705Crimson);
}
function crimsonPeek1705(s,defender,uids){
 const context=s.breakContext,source=crimsonSource1705(s,context);
 if(!source||context.g1705Inspected)return false;
 const cards=uids.flatMap(uid=>shieldCards(findShield(s.players[defender],uid)).filter(x=>!x.g37ShieldHeld));
 if(!cards.length)return false;
 context.g1705Inspected=true;s.breakContext=null;
 log(s,context.player,'look',card(source).name+'：ブレイクするシールドを確認',{cardId:source.cardId});
 extra.choice(s,extra.task('g34_CrimsonPeek1705',context.player,source.cardId,{
  defender,uids,context,g585Peek:cards.map(x=>({id:x.cardId,label:'ブレイクするシールド'}))
 }),'ブレイクするシールドを確認',[{label:'確認して進める',value:true,score:0}]);
 return true;
}
function commitBreakReplacements401(s,defender,uids){
 if(s.breakContext&&s.breakContext.player!==s.active){
  replaceBreakWithShields1239(s,uids);
  if(!uids.length||s.winner!==null||s.lossEvent){s.breakContext=null;return;}
 }
 const qqSource=qqBreakSource(s,defender);if(qqSource){s.breakContext=null;const moved=[];for(const uid of uids)moved.push(...moveShield(s,defender,uid,'deckFourth',{replacement:true}));if(moved.length>1)extra.put(s,extra.task('g11_FourthOrder',defender,qqSource,{uids:moved.map(x=>x.uid),selected:[]}));log(s,1-defender,'fiveSD',`シールド${uids.length}つのカード${moved.length}枚を山札の4枚目へ横向きで置く`,{cardId:qqSource});return;}
 if(s.breakContext?.g1577BottomBurn){
  const {player,source,g1577BottomBurn}=s.breakContext,top=g1577BottomBurn==='top';s.breakContext=null;
  const moved=moveShields535(s,defender,uids,'deck',{replacement:true,...(top?{toOwnerDeck:true}:{})});
  if(top){for(const owner of[s.active,1-s.active]){const rows=moved.filter(x=>(x.cardOwner??defender)===owner).map((x,i)=>({uid:x.uid,label:'移動したシールドのカード '+(i+1),cardId:null}));if(rows.length)extra.put(s,extra.task('g78_TopOrder',owner,source,{rows,ordered:[]}));}}
  else if(moved.length)extra.put(s,extra.task('bottomOrder',defender,source,{uids:moved.map(x=>x.uid),newCards:true}));
  if(moved.length)log(s,player,top?'shieldTop':'shieldBottom',`ブレイクのかわりにシールドのカード${moved.length}枚を山札の${top?'一番上':'下'}へ`,{cardId:source});
  return;
 }
 if(s.breakContext?.burn){
  const {player,source}=s.breakContext;
  s.breakContext=null;
  const moved=moveShields535(s,defender,uids,'grave',{replacement:true});
  if(moved.length)log(s,player,'shieldGrave',`ブレイクのかわりにシールドのカード${moved.length}枚を墓地へ`,{cardId:source});
  return;
 }
 if(extra.reverseBreak(s,defender,uids))return;
 if(crimsonPeek1705(s,defender,uids))return;
 commitShieldBreak(s,defender,uids);
}
// Granted shield abilities are evaluated while the card is still a shield.
function shieldGStrikes(s,p,x){
 let count=playFaces(card(x)).reduce((n,face)=>n+Number(!!face.gStrike),0);
 for(const y of s.players[p].battle){
  const source=card(y);
  if((!source.g1308ShieldStrike&&!source.g1336ShieldStrikeRace&&(!y.hyperActive||!source.hyper?.g1200ShieldStrikeRace))||
   y.sealed||y.faceDown||s.g20LeavingUids?.includes(y.uid)||!isCreature(s,y))continue;
  const active=effectiveCard(y,s),faces=playFaces(card(x));
  // Nelza grants one instance to each face, including both sides of a Twinpact (QA 44110).
  if(active.g1308ShieldStrike)count+=faces.length;
  const race=active.g1336ShieldStrikeRace||active.g1200ShieldStrikeRace;
  if(race)count+=faces.filter(c=>String(c.race||'').includes(race)).length;
 }
 return count;
}
// Both players declare before the broken shields enter either hand (QA45078).
function dgGrant1366(s,p,c){return /メタリカ|裁きの紋章/.test(String(c.race||''))&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1366DG&&effectiveCard(x,s).g1366DG);}
function beginDGBreak1366(s,t,rows){
 const parent=s.g1366DG;s.g1366DG={phase:'prepare',source:t.source,controller:t.p,uid:t.uid,incarnation:t.incarnation??0,
 breakerPlayer:t.creatureOrigin??t.p,...(t.breakContext2336?{breakContext2336:t.breakContext2336}:{}),rows:[s.active,1-s.active].flatMap(p=>rows.filter(r=>r.player===p)),index:0,plans:[],windows:[],
 ...(t.g2342SelfBreak?{g2342SelfBreak:true}:{}),
 tasks:s.extTasks?.splice(0)||[],effects:s.pendingEffects?.splice(0)||[],priorTriggers:s.triggers??null,...(parent?{parent}:{})};s.triggers=null;
 for(let n=0;n<30&&s.g1366DG&&s.g1366DG.phase!=='resolve'&&!s.decision&&!s.leaving&&!s.extTasks?.length;n++)advanceDGBreak1366(s);
}
function dgShieldCard1366(s,p,uid){return s.players[p].shields.flatMap(shieldCards).find(x=>x.uid===uid);}
function dgWindow1366(s,plan){return {player:plan.defender,undeclared:Object.keys(plan.eligibleFaces),declared:[],entries:[],eligibleFaces:plan.eligibleFaces,faceByUid:{},gsUndeclared:plan.gs,gsDeclared:[],sbDeclared:[],sbSerials:{},g1366Window:true,g1366Costs:plan.handUids,g1366UsedCosts:[],breaker:plan.breaker};}
function dgSBOptions1366(s,w){
 const p=w.player,entering=new Set(w.g1366Costs),used=new Set(w.g1366UsedCosts);
 const api2097={card,faces:playFaces,colors:civilizations,manaColors,zoneCard,effective:effectiveCard,canCast:canCastSpell,
  creatures:(s,p)=>s.players[p].battle.filter(y=>!y.sealed&&!y.faceDown&&isCreature(s,y))};
 return [...s.players[p].hand,...s.players[p].extra.filter(x=>extra.extra2295.permits(s,p,x,card(x)).length)].flatMap(x=>{
  if(entering.has(x.uid)||w.sbDeclared.includes(x.uid))return [];
  return strikeBackVariants2097(s,p,x,api2097).flatMap(variant=>w.g1366Costs.flatMap(uid=>{
   const y=dgShieldCard1366(s,p,uid);if(!y||used.has(uid)||y.uid===x.uid||!strikeBackPayment2097(y,variant,api2097))return [];
   const origin=s.players[p].extra.includes(x)?'extra':'hand',reserved=Object.values(w.sbOrigins2295||{}),permits=origin==='extra'?extra.extra2295.permits(s,p,x,variant.c).filter(permit=>!extra.extra2295.source(s,p,variant.c,permit)?.rule.once||!reserved.some(r=>r.permit===permit)):[null];return permits.map(permit=>({label:variant.c.name+'：'+card(y).name+'を捨ててS・バック',value:{uid:x.uid,cost:uid,...(origin==='extra'?{origin,permit,serial:x.zoneSerial||0}:{}),...(variant.face?{face:variant.face}:{})},score:35,cardId:x.cardId}));
  }));
 });
}
function chooseDGBreak1366(s,t,v){
 const w=s.triggers,p=w.player;
 if(t.op==='g1366_GS'){w.gsUndeclared.shift();if(v)w.gsDeclared.push(t.uid);log(s,p,'declare',v?'G・ストライクを宣言':'G・ストライクを使わない');return;}
 if(t.op==='g1366_SB'){
 if(!v){w.g1366SBDone=true;return;}
 const y=removeShieldCard(s,p,v.cost),x=s.players[p][v.origin||'hand'].find(x=>x.uid===v.uid);if(!x||!y)throw Error('S・バックの宣言を確認できません');
 (w.gsSBSource??={})[y.uid]=y.cardId;w.g1366UsedCosts.push(y.uid);w.undeclared=w.undeclared.filter(uid=>uid!==y.uid);
 clearBattleState(y,'hand');addZone(s,p,'hand',y);w.declared.push(x.uid);w.sbDeclared.push(x.uid);w.sbSerials[x.uid]=x.zoneSerial||0;w.faceByUid[x.uid]=v.face||0;if(v.origin==='extra')(w.sbOrigins2295??={})[x.uid]={origin:v.origin,permit:v.permit,serial:v.serial};
 log(s,p,'declare',card(x).name+'のS・バックを宣言',{cardId:x.cardId});extra.forcedDiscard(s,p,[y.uid],x.cardId);return;
 }
}
function advanceDGBreak1366(s){
 const f=s.g1366DG;if(!f||f.phase==='resolve')return false;if(s.triggers?.g1366Window)f.windows[s.triggers.g1366Index]=s.triggers;if(s.decision||s.leaving||s.extTasks?.length)return true;
 if(f.phase==='prepare'){
 if(f.index<f.rows.length){const row=f.rows[f.index++];s.breakContext={player:f.g2342SelfBreak?row.player:f.breakerPlayer,controller:f.controller,source:f.source,sourceUid:f.uid,incarnation:f.incarnation};if(f.breakContext2336)s.breakContext={...f.breakContext2336};breakShields(s,row.player,row.uids||[row.uid]);return true;}
 f.windows=f.plans.map((plan,i)=>({...dgWindow1366(s,plan),g1366Index:i}));f.phase='declare';f.index=0;
 }
 if(f.phase==='declare'){
 const w=f.windows[f.index];if(w){s.triggers=w;const p=w.player;w.undeclared=w.undeclared.filter(uid=>dgShieldCard1366(s,p,uid));
 if(w.undeclared.length){const x=dgShieldCard1366(s,p,w.undeclared[0]);s.decision={type:'trigger',player:p,uid:x.uid,source:x.cardId};return true;}
 if(w.gsUndeclared.length){const uid=w.gsUndeclared[0],x=dgShieldCard1366(s,p,uid);if(!x){w.gsUndeclared.shift();return true;}extra.choice(s,extra.task('g1366_GS',p,x.cardId,{uid}),'G・ストライクを使いますか？',[{label:'使う',value:true,score:15},{label:'使わない',value:false,score:0}]);return true;}
 if(!w.g1366SBDone){const options=dgSBOptions1366(s,w);if(options.length){extra.choice(s,extra.task('g1366_SB',p,f.source),'S・バックを宣言しますか？',[...options,{label:'宣言を終える',value:null,score:0}]);return true;}w.g1366SBDone=true;}
 f.index++;return true;}
 s.triggers=null;f.phase='commit';for(const plan of f.plans)commitShieldBreak(s,plan.defender,plan.uids,plan);
 for(const w of f.windows){const plan=f.plans.find(x=>x.defender===w.player),arrived=plan.handUids.flatMap(uid=>s.players[w.player].hand.filter(x=>x.uid===uid));w.g1348Sabaki=sabakiCandidates1348(s,w.player,arrived);}
 f.phase='sabaki';f.index=0;
 }
 if(f.phase==='sabaki'){
 const w=f.windows[f.index];if(w){s.triggers=w;const p=w.player;
 while(w.g1348Sabaki?.length){const next=w.g1348Sabaki.shift(),own=s.players[p];if(!own.hand.some(x=>x.uid===next.target&&(x.zoneSerial||0)===next.targetSerial)||!own.hand.some(x=>x.uid===next.payment&&(x.zoneSerial||0)===next.paymentSerial)||w.g1348SabakiDeclared?.[next.target]!==undefined)continue;
 extra.choice(s,extra.task('g34_SabakiPay1348',p,next.source,next),'サバキZを宣言しますか？',[{label:'使う',value:true,score:15},{label:'使わない',value:null,score:0}]);return true;}
 f.index++;return true;}
 f.phase='resolve';f.index=0;s.triggers=f.windows[0]||null;if(!s.triggers)finishDGBreak1366(s);return true;
 }return true;
}
function finishDGWindow1366(s,t){const f=s.g1366DG;f.effects.push(...t.entries,...(s.pendingEffects?.splice(0)||[]));s.triggers=f.windows[++f.index]||null;if(!s.triggers)finishDGBreak1366(s);}
function finishDGBreak1366(s){const f=s.g1366DG;s.triggers=f.priorTriggers??null;s.extTasks=[...f.tasks,...(s.extTasks||[])];s.pendingEffects=[...f.effects,...(s.pendingEffects||[])];if(f.parent)s.g1366DG=f.parent;else delete s.g1366DG;}
function commitShieldBreak(s,defender,uids,prepared1366=null){
 if(s.g2422AlcPending)flushAlcadiaShields2422(s);
 const breakContext=prepared1366?.breakContext??s.breakContext,controller=breakContext?.controller??s.active,handOnly=!!breakContext?.g842Hand;s.breakContext=null;
 // Declaration eligibility is captured BEFORE the shields leave (official QA 48474).
 const own=s.players[defender],cardOnly=handOnly&&breakContext.cardOnly;
 const selected=cardOnly?new Set(uids):null;
 const fortified=fortifiedCastle1968;
 const groups=prepared1366?.groups??(cardOnly?own.shields.filter(root=>shieldCards(root).some(x=>selected.has(x.uid)&&!x.g37ShieldHeld)):
  uids.map(uid=>findShield(own,uid)).filter(Boolean));
 const handGroups=shieldGroupSnapshot1313(groups);
 const enemyCreature1698=!handOnly&&breakContext?.player===1-defender&&breakContext.g756Breaker?.length>0;
 if(!prepared1366&&enemyCreature1698&&groups.length&&own.g1698CreatureBreakTurn!==s.turn){
  own.g1698CreatureBreakTurn=s.turn;
  if(own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1698FirstLightST))
   for(const x of groups.flatMap(shieldCards))if(playFaces(card(x)).some(face=>civilizations(face).includes('光')))x.g1698ShieldST=s.turn;
 }
 const all=cardOnly?groups.flatMap(shieldCards).filter(x=>selected.has(x.uid)&&!x.g37ShieldHeld):groups.flatMap(shieldCards);
 // QA 31727: a Castle can be chosen, or falls when no shield card remains under it.
 const orphaned=cardOnly?groups.filter(root=>shieldCards(root).every(x=>selected.has(x.uid)||fortified(x))).map(shieldGroup):[];
 // Shields in the pending break do not count for ヤミノリミット (official QA 44581).
 const remaining=prepared1366?.remaining??(own.shields.length-(cardOnly?orphaned.length:groups.length));
 const count=cardOnly?orphaned.length:breakContext?.replacementBreak?groups.length:groups.filter(x=>shieldCards(x).some(c=>!c.faceUp||!card(c).gCastle)).length;
 const handRemaining=remaining+(cardOnly?0:groups.filter(x=>shieldCards(x).some(y=>y.g37ShieldHeld)).length);
 const mutedTriggers=new Set(all.filter(x=>faceUpShieldTriggerBlocked1343(s,defender,x)).map(x=>x.uid));
 const crimson=crimsonSource1705(s,breakContext);
 const goesToGrave=x=>(shieldLeavesToGrave(s,defender,x)||!!crimson&&shieldHasTrigger1162(s,defender,x))&&!breakContext?.replacementBreak&&!(cardOnly&&fortified(x));
 const source=breakContext?.g756Breaker?.length&&card(breakContext.source)?.g1279ShieldBreakMana&&
  s.players[breakContext.player].battle.find(x=>!x.sealed&&x.uid===breakContext.sourceUid&&
   (x.incarnation||0)===(breakContext.incarnation||0));
 const manaCondition=source&&effectiveCard(source,s).g1279ShieldBreakMana;
 const toMana=!handOnly&&manaCondition&&extra.six.ownCondition(s,breakContext.player,manaCondition,source.uid);
 const gsCandidates=new Map(all.filter(x=>!toMana&&!goesToGrave(x)).map(x=>[x.uid,shieldGStrikes(s,defender,x)]));
 const summonLocked=summonLocked1019(s,defender);
 const breaker=breakContext?.sourceUid?{uid:breakContext.sourceUid,incarnation:breakContext.incarnation}:undefined;
 const untapBreaker=count&&!handOnly&&breakContext?.player===1-defender&&breakContext.g756Breaker?.length&&
  card(breakContext.source)?.g1302TriggerUntap?
  {uid:breaker.uid,incarnation:breaker.incarnation??0,player:breakContext.player,source:breakContext.source}:null;
 // Pending broken shields are excluded from Duelangel's threshold at declaration.
 const pendingBreak={defender,remaining},allTrigger=allShieldTriggersToHand(s,defender);
 const eligibleFaces=prepared1366?.eligibleFaces??Object.fromEntries((toMana?[]:all).flatMap(x=>{if(goesToGrave(x)||mutedTriggers.has(x.uid))return [];const faces=extra.triggersAllowed(s,defender)?playFaces(card(x)).flatMap((c,face)=>(!breakContext?.noST||crestPermission1348(s,defender,c))&&(allTrigger||extra.six.rainbowShield2045(s,defender,x)||extra.shieldPhoto.fortifiedST1973(s,defender,x)||originShieldTrigger1966(s,defender,c)||dgGrant1366(s,defender,c)||c.g26Viride&&s.players[1-defender].battle.filter(x=>isCreature(s,x)).length>=3||extra.six.shieldTrigger(s,defender,x,c)||lightShieldTrigger1019(s,defender,c,handRemaining)||extra.requested393J.shieldTrigger(s,defender,x,c)||c.trigger||c.triggerPlus||c.superTrigger||c.graveTotalTrigger&&s.players.reduce((n,p)=>n+p.grave.length,0)>=c.graveTotalTrigger||c.rev2Trigger&&s.players[defender].shields.length-count<=2||x.g19ShieldST!==undefined||x.g1698ShieldST===s.turn||c.type==='spell'&&extra.spellShieldTrigger(s,defender,true)||c.shieldConditionalTrigger&&s.players[defender].grave.filter(x=>playFaces(card(x)).some(c=>c.type==='spell')).length>=(c.g1509GraveSpellTrigger||2))&&(!summonLocked||c.type!=='creature')&&extra.triggersAllowed(s,defender,c)&&!extra.triggerLocked597(s,defender,c,remaining,breaker)&&canCastSpell(s,defender,c,null,defender,pendingBreak)&&(crestPermission1348(s,defender,c)||extra.spellPermission(s,defender,c)||extra.six.allowsNonLightSpells687(s,c,pendingBreak))?[face]:[]):[];return faces.length?[[x.uid,faces]]:[];})),eligible=Object.keys(eligibleFaces);
 // QA35246: reveal the cards in the actual break before they enter the hand.
 if(!handOnly&&breakContext?.player===1-defender&&
  (breakContext.g756Breaker?.length||breakContext.g913DepartedBreaker)){
  const source=s.players[1-defender].battle.find(x=>card(x).g1189RevealAllyBreak&&
   isCreature(s,x)&&effectiveCard(x,s).g1189RevealAllyBreak);
  if(source)for(const x of all)if(!x.g37ShieldHeld&&!goesToGrave(x))
   log(s,defender,'reveal',`${card(source).name}でブレイクしたシールドを公開：${card(x).name}`,{cardId:x.cardId});
 }
 if(s.g1366DG?.phase==='prepare'){
  s.g1366DG.plans.push({defender,uids:[...uids],breakContext,remaining,groups:structuredClone(groups),eligibleFaces,breaker,
   gs:extra.gsAllowed(s,defender)?all.filter(x=>!toMana&&!goesToGrave(x)).flatMap(x=>Array(gsCandidates.get(x.uid)||0).fill(x.uid)):[],
   handUids:all.filter(x=>!toMana&&!goesToGrave(x)).map(x=>x.uid)});return;
 }
 const faceUpBroken1944=groups.filter(root=>shieldCards(root).some(x=>x.faceUp&&!card(x).gCastle)).length;
 const broken=[],mana=[];
 let shieldsToHand=0;
 for(const uid of uids){
  const root=cardOnly?removeShieldCard(s,defender,uid):removeShield(s,defender,uid);
  const before=broken.length;
  for(const x of shieldCards(root)){
   if(!cardOnly&&fortifiedCastle1968(x)){queueCastleFall1968(s,defender,x);continue;}
   const destination=goesToGrave(x)?'grave':toMana?'mana':'hand';
   clearBattleState(x,destination==='mana'?'mana':'hand');
   if(destination==='grave')addZone(s,own,'grave',x);
   else if(destination==='mana')mana.push(x);
   else broken.push(x);
  }
  if(broken.length>before)shieldsToHand++;
 }
 for(const group of orphaned)for(const x of shieldCards(removeShield(s,defender,group))){
  clearBattleState(x);
  addZone(s,own,'grave',x);
 }
 if(mana.length){
  // The replacement changes the destination, so the shield is still broken (QA42497).
  if(card(breakContext.source)?.g1986BreakOwnerMana){for(const owner of[0,1])addZone(s,owner,'mana',...mana.filter(x=>(x.cardOwner??defender)===owner));}
  else addZone(s,defender,'mana',...mana);
  log(s,controller,'shieldMana',`ブレイクしたシールドのカード${mana.length}枚をマナゾーンへ`,{cardId:breakContext.source});
 }
 if(!handOnly){
  if(count&&breakContext?.g909RequireBreak){
   const follow=s.g19Interrupt?.tasks[0];
   if(follow?.op==='g34_AfterBreak278')follow.g909Broke=true;
  }
  extra.six.recordBreak756(s,breakContext,count);
  extra.six.allyBreakDraw779(s,breakContext,count);
  extra.six.shieldRetaliate1236(s,defender,breakContext,count);
  extra.broken(s,breakContext,count,defender);
  if(count)extra.six.ownShieldBroken1012(s,defender,count,breakContext);
  if(count&&faceUpBroken1944)extra.six.faceUpBroken1944(s,defender,faceUpBroken1944);
  extra.six.recordBeastBreak1658(s,breakContext,defender,count);
 }
 addZone(s,defender,'hand',...broken);
 consumeNextShield1945(s,defender,broken);
 recordShieldHand1313(s,defender,handGroups,broken);
 if(!handOnly){s.players[defender].brokenThisTurn=(s.players[defender].brokenThisTurn||0)+count;s.metrics[controller].breaks+=count;}
 for(const x of broken){if(card(x).triggerPlus)x.triggerPlus=defender!==s.active&&s.players[defender].brokenThisTurn>=2;if(playFaces(card(x)).some(c=>c.superTrigger))x.superTrigger=s.players[defender].shields.length===0;}
 if(handOnly)log(s,controller,'shieldHand',cardOnly?`シールドゾーンのカード${broken.length}枚を手札に加えた`:
  `シールド${groups.length}つ（カード${broken.length}枚）を手札に加えた`,{cardId:breakContext.source});
 else log(s,controller,'break',`シールド${count}つ（カード${broken.length+mana.length}枚）を同時にブレイク（残り${s.players[defender].shields.length}つ）`);
 finishShieldWindows2422(s,{defender,broken:broken.map(x=>x.uid),muted:[...mutedTriggers],eligibleFaces,breaker,untapBreaker,gsCandidates:[...gsCandidates]});
 return breakContext?.g1125CountShields?shieldsToHand:broken.length;
}
// Reserve all replacement choices before exposing or moving any shield (609.9).
// Other replacement routes retain their native execution; their hand windows wait for revenge.
function beginAlcadia2422(s,defender,uids){
 const context=s.breakContext,kills=context.g2422AlcPlans,remaining=uids.filter(uid=>!kills.some(r=>r.shield===uid)),refs=(context.g756Breaker||[]).map(r=>{const i=r.lastIndexOf('@');return {uid:r.slice(0,i),incarnation:Number(r.slice(i+1))};});
 const parent=s.g2422AlcPending;
 s.g2422AlcPending={defender,attackerPlayer:context.player,refs,kills,windows:[],...(parent?{parent}:{} )};
 delete context.g2422AlcPlans;context.g1685GuardsDone=true;s.breakContext=null;
 if(remaining.length)interruptBreak(s,defender,remaining,extra.task('g34_AlcFinish2422',defender,kills[0].source),context);
 else {s.breakContext=null;finishAlcadia2422(s);}
}
function flushAlcadiaShields2422(s){
 const frame=s.g2422AlcPending;if(!frame||frame.flushed)return;frame.flushed=true;
 moveShields535(s,frame.defender,frame.kills.map(r=>r.shield),'grave',{replacement:true,handEffects:false,toOwnerGrave:true,g2422AlcFlush:true,g2422NoChain:true});
}
function finishAlcadia2422(s){
 const frame=s.g2422AlcPending;if(!frame)return;flushAlcadiaShields2422(s);
 if(frame.parent)s.g2422AlcPending=frame.parent;else delete s.g2422AlcPending;
 advanceAlcadia2422(s,frame);
}
function finishShieldWindows2422(s,frame){
 if(s.g2422AlcPending){s.g2422AlcPending.windows.push(frame);return;}
 if(frame.closed)return;frame.closed=true;
 const {defender,eligibleFaces,breaker,untapBreaker}=frame,eligible=Object.keys(eligibleFaces),own=s.players[defender],broken=frame.broken.map(uid=>own.hand.find(x=>x.uid===uid)).filter(Boolean),mutedTriggers=new Set(frame.muted),gsCandidates=new Map(frame.gsCandidates);
 for(const x of broken)extra.shieldHand(s,defender,x,true,{noST:mutedTriggers.has(x.uid)});
 const gs=extra.gsAllowed(s,defender)?broken.flatMap(x=>Array(gsCandidates.get(x.uid)||0).fill(x.uid)):[];
 const sabaki=sabakiCandidates1348(s,defender,broken);
 if(s.g1366DG?.phase!=='commit'&&(eligible.length||gs.length||sabaki.length||extra.hasSB(s,defender,broken))){
  const faces=Object.fromEntries(broken.filter(x=>eligibleFaces[x.uid]).map(x=>[x.uid,eligibleFaces[x.uid]]));
  shieldTriggerWindow1303(s,defender,faces,{breaker,untapBreaker,gs,sabaki,breaking:!!s.g19Interrupt?.breaking});
  if(s.g19Interrupt?.breaking)s.g19Interrupt.breaking=false;
 }
 if(s.g1366DG?.phase!=='commit')extra.beginSB(s,defender,broken,true);
 }
function advanceAlcadia2422(s,frame){
 if(frame.handled2422)return;frame.handled2422=true;
 const [kill,...rest]=frame.kills||[];if(!kill){for(const window of frame.windows||[frame]){if(window.move2422)finishMovedShieldWindows2422(s,window);else finishShieldWindows2422(s,window);}return;}
 const target=s.players[frame.attackerPlayer].battle.find(x=>layers(x).some(y=>frame.refs.some(r=>y.uid===r.uid&&(y.incarnation||0)===r.incarnation)));
 if(!target||!extra.canLeave(s,frame.attackerPlayer,target,{to:'grave',destroy:true})){advanceAlcadia2422(s,{...frame,kills:rest,handled2422:false});return;}
 const next={...frame,kills:rest,handled2422:false};
 withEffect(s,frame.defender,()=>withAbilitySource(s,kill.source,()=>moveCreatures(s,[{player:frame.attackerPlayer,uid:target.uid,to:'grave',destroy:true,controller:frame.defender}],{kind:'alcBreak2422',frame:next}),frame.defender,frame.defender,{uid:kill.uid,incarnation:kill.incarnation||0}));
 if(!s.leaving&&!next.closed)advanceAlcadia2422(s,next);
}
function interruptBreak(s,p,uids,follow,context=null){const parent=s.g19Interrupt;s.g19Interrupt={breaking:true,tasks:[follow,...(s.extTasks||[])],effects:(s.pendingEffects||[]).splice(0),context:s.breakContext,...(parent?{parent}:{})};s.extTasks=[];s.breakContext=context;if(context?.g842Hand)return commitShieldBreak(s,p,uids);breakShields(s,p,uids);}
function resumeInterrupt(s){const w=s.g19Interrupt;if(!w||s.shieldBreak||s.decision||!w.breaking)return;finishInterrupt(s);}
function finishInterrupt(s){const w=s.g19Interrupt;if(w.parent)s.g19Interrupt=w.parent;else delete s.g19Interrupt;s.extTasks=[...w.tasks,...(s.extTasks||[])];s.pendingEffects=[...w.effects,...(s.pendingEffects||[])];s.breakContext=w.context;}

// A declared G Strike still resolves after its card pays for Strike Back or
// uses its own Shield Trigger (QA40692 and QA47076).
function declaredGStrikeSource(s,t,uid){
 return t.gsSBSource?.[uid]??s.players[t.player].hand.find(x=>x.uid===uid)?.cardId;
}
// Rule 112.3a: spell triggers finish first; creature entry effects wait until all triggers finish.
function advanceTriggers(s){if(s.lossEvent)return;
 while(!s.lossEvent&&s.triggers&&!s.extTasks?.length&&!s.decision&&s.winner===null){
  const t=s.triggers,p=t.player;
  if(s.g1366DG&&s.g1366DG.phase!=='resolve')return;
  t.undeclared=t.undeclared.filter(uid=>s.players[p].hand.some(x=>x.uid===uid));if(t.undeclared.length){const c=s.players[p].hand.find(c=>c.uid===t.undeclared[0]);s.decision={type:'trigger',player:p,uid:c.uid,source:c.cardId};return;}
  if(extra.shieldDeclarations(s))return;
  // Retain declared triggers while another trigger may remove an entry restriction (QA45905).
  t.declared=t.declared.filter(uid=>{const x=declaredTriggerCard2295(s,p,uid,t);return !!x&&(!t.sbDeclared?.includes(uid)||(x.zoneSerial||0)===t.sbSerials?.[uid]);});
  t.gsUndeclared=t.gsUndeclared?.filter(uid=>s.players[p].hand.some(x=>x.uid===uid))??[];
  if(t.gsUndeclared.length){const uid=t.gsUndeclared[0];extra.choice(s,extra.task('gsDeclare',p,s.players[p].hand.find(x=>x.uid===uid).cardId,{uid}),'G・ストライクを使いますか？',[{label:'使う',value:true,score:15},{label:'使わない',value:false,score:0}]);return;}
  while(t.g1348Sabaki?.length){
   const next=t.g1348Sabaki.shift(),own=s.players[p];
   const spell=own.hand.find(x=>x.uid===next.target&&(x.zoneSerial||0)===next.targetSerial);
   const payment=own.hand.find(x=>x.uid===next.payment&&(x.zoneSerial||0)===next.paymentSerial);
   if(!spell||!payment||t.g1348SabakiDeclared?.[spell.uid]!==undefined||!canCastSpell(s,p,card(spell),'hand'))continue;
   extra.choice(s,extra.task('g34_SabakiPay1348',p,spell.cardId,next),
    'サバキZ：'+card(payment).name+'を捨てて唱える？',[
     {label:'使う',value:true,score:15},{label:'使わない',value:null,score:0}
    ]);
   return;
  }
  t.gsDeclared=(t.gsDeclared||[]).filter(uid=>declaredGStrikeSource(s,t,uid));
  t.declared=t.declared.filter(uid=>declaredTriggerCard2295(s,p,uid,t));
  const usable=t.declared.filter(uid=>canUseTrigger(s,p,playFaces(card(declaredTriggerCard2295(s,p,uid,t)))[t.faceByUid?.[uid]||0],uid));
  if(usable.length+new Set(t.gsDeclared).size>1){s.decision={type:'triggerOrder',player:p};return;}
  if(usable.length){const uid=usable[0];t.declared.splice(t.declared.indexOf(uid),1);executeTrigger(s,p,uid,t.faceByUid?.[uid]||0);continue;}
  if(t.gsDeclared?.length){const uid=t.gsDeclared.shift();extra.put(s,extra.task('gsTarget',p,declaredGStrikeSource(s,t,uid),{g545Declared:true}));continue;}
  for(const uid of t.declared){
   const c=playFaces(card(declaredTriggerCard2295(s,p,uid,t)))[t.faceByUid?.[uid]||0];
   if(creatureCapReached616(s,p,c))log(s,p,'entryPrevented',`${c.name}は登場制限により召喚できず手札に残る`,{cardId:c.id});
   else log(s,p,'spellPrevented',`${c.name}は実行条件を満たさないため使用できず手札に残る`,{cardId:c.id});
  }t.declared=[];
  if(t.g1366Window){finishDGWindow1366(s,t);continue;}
  if(t.interrupt){s.pendingEffects=[...(s.pendingEffects||[]),...t.entries];s.triggers=s.triggerStack?.pop()||null;finishInterrupt(s);return;}
  if(t.entries.length){
   checkContinuousPowerBeforeTriggers(s);
   if(s.decision||s.leaving||s.lossEvent||s.winner!==null)return;
  }
  if(s.pendingEffects?.length)t.entries.push(...s.pendingEffects.splice(0));
  t.entries=availableEffects(s,t.entries);
  if(s.g1364EntryRules&&entryReplacementOption1364(s,t.entries))return;
  flushEntryCopies2479(s,t.entries);
  if(!t.entries.some(x=>x.player===s.active)&&extra.beforeNonActive(s))return;
  const ep=t.entries.some(x=>x.player===s.active)?s.active:1-s.active,entries=t.entries.filter(x=>x.player===ep);
  if(entries.length>1){s.decision={type:'entryOrder',player:ep};return;}
  if(entries.length){const e=entries[0];t.entries.splice(t.entries.indexOf(e),1);resolveEntry(s,e);advanceBattle(s);continue;}
  s.triggers=s.triggerStack?.pop()||null;
 }
}
function declaredTriggerCard2295(s,p,uid,t=s.triggers){const meta=t?.sbOrigins2295?.[uid],x=s.players[p][meta?.origin||'hand']?.find(x=>x.uid===uid);return x&&(!meta||(x.zoneSerial||0)===meta.serial)?x:null;}
function canUseTrigger(s,p,c,uid=null){if(!canExecuteUnpaid(s,p,c))return false;if(s.triggers?.g1348SabakiDeclared?.[uid]!==undefined){
  const y=s.players[p].hand.find(x=>x.uid===uid);
  return y&&(y.zoneSerial||0)===s.triggers.g1348SabakiDeclared[uid]&&canCastSpell(s,p,c,'hand');
 }if(s.triggers?.sbDeclared?.includes(uid)){const meta=s.triggers.sbOrigins2295?.[uid],origin=meta?.origin||'hand',x=declaredTriggerCard2295(s,p,uid);return !!x&&(!meta||extra.extra2295.permits(s,p,x,c).includes(meta.permit))&&canCastSpell(s,p,c,origin)&&(c.type!=='creature'||canEnterCreature(s,p,c,{origin,execution:true}))&&(!c.evolution||c.g31Evolution?.g2590BaseLimit||evolutionBases(s,p,c).length>0);}return extra.triggersAllowed(s,p,c)&&!extra.triggerLocked597(s,p,c,undefined,s.triggers?.breaker)&&canCastSpell(s,p,c)&&!spellIgnored(s,c)&&(c.type!=='creature'||canEnterCreature(s,p,c))&&(!c.evolution||c.g31Evolution?.g2590BaseLimit||evolutionBases(s,p,c).length>0);}
function executeTrigger(s,p,uid,face){const meta=s.triggers?.sbOrigins2295?.[uid],origin=meta?.origin||'hand',permit=meta?.permit??null,x=declaredTriggerCard2295(s,p,uid),c=playFaces(card(x))[face],reason=s.triggers?.g1348SabakiDeclared?.[uid]!==undefined?'サバキZ':s.triggers?.sbDeclared?.includes(uid)?'S・バック':'S・トリガー';
 if(s.triggers.gsDeclared?.includes(uid))(s.triggers.gsSBSource??={})[uid]=x.cardId;
 if(c.g31Evolution?.g2590BaseLimit)playCard(s,p,uid,true,null,face,null,origin,reason,false,permit);else if(c.evolution||c.neoEvolution)s.decision={type:'triggerEvolution',player:p,uid,source:x.cardId,face,origin,permit,reason};else playCard(s,p,uid,true,null,face,null,origin,reason,false,permit);}
function combinations(items,n){if(n===0)return [[]];if(n>items.length)return [];return items.flatMap((x,i)=>combinations(items.slice(i+1),n-1).map(rest=>[x,...rest]));}

function skipTurn(s,p,source){
 log(s,p,'skipTurn',`${card(source).name}でターンの残りを飛ばす`,{cardId:source});
 // An interrupted effect may still own physical spells and reserved cards.
 for(const f of(s.g33Executions||[]).splice(0).filter(x=>!x.options.virtualArgs)){clearBattleState(f.inst,'grave');addZone(s,f.inst.cardOwner??f.p,'grave',f.inst);}
 const interruptedTasks=[];for(let w=s.g19Interrupt;w;w=w.parent)interruptedTasks.push(...(w.tasks||[]));
 const tasks=[...(s.extTasks||[]),...interruptedTasks,...(s.g19BreakSequence?.tasks||[])];
 for(const [who,own]of s.players.entries()){
  for(const [zone,fallback]of [['g34Holding','grave'],['g29Holding','hand'],['g29Reviving','grave'],['g24Holding','hand'],['g5Holding','hand'],['g20Holding','hand'],['g21Holding','deck'],['g21ManaPending','mana'],['g19Holding','deck'],['g7Holding','deck']])for(const x of (own[zone]||[]).splice(0)){
   const t=tasks.find(t=>t.p===who&&t.uid===x.uid),origin=x.g29Origin||x.g5Origin||x.g20Origin||t?.origin||t?.options?.origin||fallback;
   delete x.g5Origin;delete x.g20Origin;delete x.g1337GraveHeld;s.players[x.cardOwner??who][['deck','hand','grave','mana'].includes(origin)?origin:fallback].push(x);
  }
  for(const key of ['g34Protected','g33Protected','g29Protected','g28Protected','g27Protected','g13Protected','g4Protected','g8Protected','g14Protected','g25Protected','g18Protected','g10Protected','g17Protected','g3Protected','g2Protected','g7Reveals','g19Reveals','g21Protected','g12Reveals'])delete own[key];
 }
 for(const spell of s.extSpells||[])if(spell.g1647EarlyMoved)continue;else if(spell.shieldCast)finishShieldSpell(s,spell);else if(!spell.virtual){clearBattleState(spell.inst,'grave');addZone(s,s.players[spell.owner],'grave',spell.inst);}s.extSpells=[];
 for(const r of heldJudgeSpells(s.resolvingSpell)){clearBattleState(r.inst,'grave');addZone(s,s.players[r.inst.cardOwner??r.player],'grave',r.inst);}s.resolvingSpell=null;
 for(const frame of [s.battleResolution,...(s.battleStack||[])]){
  const token=frame?.g1237Compare?.token??frame?.g1237BattleToken;
  if(token!==undefined)clearBattlePower1237(s,token);
 }
 if(s.battleStack?.some(frame=>frame.g1237Compare||frame.g1237BattleToken!==undefined))s.battleStack=[];
 delete s.g1197AfterAttack;delete s.g23After;delete s.g25DeployBatch;delete s.g34DeployBatch;delete s.g1821EntryBatch;delete s.g15ResumeAfterMove;delete s.g15SmaxResume;
 for(const key of ['decision','attack','attackDeclarations','attackLifecycle','battleResolution','judge','endStep','startStep','leaving','triggers','g19BreakSequence','g19Interrupt','g14AfterAttack','g3Window','breakContext','shieldBreak'])s[key]=null;
 s.pendingEffects=[];s.triggerStack=[];s.extTasks=[];s.after=[];s.g10RevDeclarations=[];
 nextTurn(s);
}
// Rule409.1c: held spells still belong to their original mana zone.
function pendingManaUids1738(s,p){return [...new Set(manaOrigins1653(s,physicalCards(s)).filter(r=>r.zone==='mana'&&r.p===p).map(r=>r.uid))];}
function manaSnapshot(s){
 return s.players.map(own=>{
  const watchers=[],perCard=[],jingi=[],toGrave=[];
  for(const x of own.battle){
   const c=card(x);
   if(!(c?.g47Strato||c?.g811ManaDeparture||c?.g1124Jingi||c?.g1301ManaToGrave)||abilitiesIgnored(s,x))continue;
   const ref={uid:x.uid,cardId:x.cardId,incarnation:x.incarnation||0};
   if(c.g47Strato)watchers.push(ref);
   if(c.g811ManaDeparture)perCard.push({...ref,defs:c.g811ManaDeparture});
   if(c.g1301ManaToGrave&&!x.sealed&&!x.faceDown)toGrave.push({...ref,defs:c.g1301ManaToGrave});
   if(c.g1124Jingi&&!x.sealed&&!x.faceDown&&isCreature(s,x))jingi.push({...ref,defs:c.g1124Jingi});
  }
  const opponentPerCard1738=s.active===s.players.indexOf(own)?s.players[1-s.active].battle.flatMap(x=>{const defs=!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1738OpponentManaDeparture;return defs?[{uid:x.uid,cardId:x.cardId,incarnation:x.incarnation||0,defs}]:[];}):[];
  return {uids:own.mana.map(x=>x.uid),watchers,perCard,jingi,toGrave,opponentPerCard1738,...(opponentPerCard1738.length?{manaUids1738:pendingManaUids1738(s,s.players.indexOf(own))}:{}),creatures:jingi.length?
   own.mana.filter(x=>!x.faceDown&&playFaces(card(x)).some(face=>face.type==='creature')).map(x=>x.uid):[]};
 });
}
function manaDeparted(s,before){
 let buried=0;
 const trackBurials=before.some(x=>x.toGrave.length);
 for(let p=0;p<2;p++){
  const {uids,watchers,perCard,jingi,creatures}=before[p],mana=s.players[p].mana;
  const pending1738=before[p].manaUids1738?new Set(pendingManaUids1738(s,p)):null;
  const departed1738=pending1738?before[p].manaUids1738.filter(uid=>!pending1738.has(uid)).length:0;
  const remaining=new Set(mana.map(x=>x.uid));
  const departed=uids.filter(uid=>!remaining.has(uid)).length;
  if(!departed&&!departed1738)continue;
  if(trackBurials){
   const graveUids=new Set(s.players.flatMap(player=>player.grave.map(x=>x.uid)));
   buried+=uids.filter(uid=>!remaining.has(uid)&&graveUids.has(uid)).length;
  }
  if(departed)extra.seed.manaLeft(s,p,watchers);
  for(const {uid,cardId,incarnation,defs} of jingi)
   for(const departedUid of creatures)
    if(departedUid!==uid&&!remaining.has(departedUid))
     enqueueEffect(s,p,{uid,incarnation,source:cardId,effect:'extended',task:extra.task('g34_Sequence',p,cardId,{uid,incarnation,defs})});
  for(const {uid,cardId,incarnation,defs} of before[p].opponentPerCard1738||[])
   for(let i=0;i<departed1738;i++)
    enqueueEffect(s,1-p,{uid,incarnation,source:cardId,effect:'extended',task:extra.task('g34_Sequence',1-p,cardId,{uid,incarnation,defs})});
  for(const {uid,cardId,incarnation,defs} of perCard)
   for(let i=0;i<departed;i++)
    enqueueEffect(s,p,{uid,incarnation,source:cardId,effect:'extended',task:extra.task('g34_Sequence',p,cardId,{uid,incarnation,defs})});
 }
 for(const p of [s.active,1-s.active])
  for(const {uid,cardId,incarnation,defs} of before[p].toGrave)
   for(let i=0;i<buried;i++)
    enqueueEffect(s,p,{uid,incarnation,source:cardId,effect:'extended',task:extra.task('g34_Sequence',p,cardId,{uid,incarnation,defs})});
}
const graveHistory1300=new WeakMap();
function graveCardsWithPending(s,p){
 const own=s.players[p];
 if(!own.g34Holding?.length&&!s.extSpells?.length&&!s.g33Executions?.length)return own.grave;
 const cards=own.grave.slice();
 // Pending cards are unavailable, but they have not moved out of their original zone.
 for(const x of own.g34Holding||[])if(x.g1337GraveHeld)cards.push(x);
 for(const {owner,inst} of s.extSpells||[])if(owner===p&&inst.g1337GraveHeld)cards.push(inst);
 for(const {p:player,inst} of s.g33Executions||[])if((inst.cardOwner??player)===p&&inst.g1337GraveHeld)cards.push(inst);
 return cards;
}
const graveSnapshot1300=s=>s.players.map((_,p)=>graveCardsWithPending(s,p).map(x=>x.uid));
function observeGraveDepartures1300(s,after){
 const before=graveHistory1300.get(s);
 if(!before)return;
 after??=graveSnapshot1300(s);
 const p=s.active;
 for(const who of [p,1-p]){
  const grave=after[who];
  if(s.g1300GraveTurn?.[who]===s.turn||!before[who].some(uid=>!grave.includes(uid)))continue;
  (s.g1300GraveTurn??=[null,null])[who]=s.turn;
  for(const x of s.players[who].battle){
   if(x.sealed||x.faceDown||!isCreature(s,x))continue;
   const c=effectiveCard(x,s),triggers=[...(c.g1300FirstGraveLeft?[{source:x.cardId,rule:c.g1300FirstGraveLeft}]:[]),
    ...(c.g404Inherited||[]).flatMap(r=>r.grants.g1300FirstGraveLeft?[{source:r.source,rule:r.grants.g1300FirstGraveLeft}]:[])];
   for(const {source,rule:trigger}of triggers){
    if(trigger.ownTurn&&who!==p)continue;
    enqueueEffect(s,who,{uid:x.uid,incarnation:x.incarnation,source,effect:'extended',
     task:extra.task('g34_Sequence',who,source,{uid:x.uid,incarnation:x.incarnation,defs:trigger.defs,...(source!==x.cardId?{g1772CarrierCost:costValue(c)===Infinity?'∞':costValue(c)}:{})})});
   }
  }
 }
 graveHistory1300.set(s,after);
}
function nextTurn(s){
 observeGraveDepartures1300(s);
 if(s.g1357CopyOrder)for(const own of s.players)for(const x of own.battle){
  if(!x.g1357Copies)continue;
  x.g1357Copies=x.g1357Copies.filter(copy=>copy.expiresTurn!==s.turn&&
   !(copy.expiresPlayer===s.active&&copy.appliedTurn<s.turn));
  if(!x.g1357Copies.length)delete x.g1357Copies;
 }
 extra.expire(s,'end',s.active);for(const p of[s.active,1-s.active]){deckCheck(s,p);if(s.winner!==null||s.lossEvent)return;}s.noManaUse=[false,false];s.endStep=null;s.creaturesEntered=0;
 for(const p of s.players){p.enteredThisTurn=0;p.entryLimitThisTurn=false;for(const c of p.battle){c.buff=0;c.unblocked=false;delete c.buffSources;delete c.unblockSpellCost;}}
 completeDisplayTurn(s,s.active);
 const turnGuard=s.players.flatMap(player=>player.battle).find(x=>effectiveCard(x,s).g574NoConsecutiveTurns);
 // Additional turns interrupt, rather than replace, the ordinary turn order (QA39062).
 // Older saves without this optional continuation retain their original fallback.
 let ordinaryNext=s.g31ExtraTurn&&[0,1].includes(s.g2254OrdinaryNext)?s.g2254OrdinaryNext:1-s.active;
 let queued=s.extraTurns?.shift()??null,next=queued?.player??ordinaryNext;
 while(s.g43Skip?.[next]>0||turnGuard&&next===s.active){
  if(s.g43Skip?.[next]>0){
   s.g43Skip[next]--;
   log(s,next,'skipNextTurn','夢幻の無：次の自身のターンをとばす');
  }else{
   log(s,next,'skipNextTurn',card(turnGuard).name+'：連続する自身のターンをとばす',{cardId:turnGuard.cardId});
  }
  completeDisplayTurn(s,next);
  if(!queued)ordinaryNext=1-next;
  queued=s.extraTurns?.shift()??null;
  next=queued?.player??ordinaryNext;
 }
 if(queued)s.g2254OrdinaryNext=ordinaryNext;else delete s.g2254OrdinaryNext;
 s.g31ExtraTurn=!!queued;s.active=next;extra.expire(s,'start',s.active);s.turn++;s.phase='charge';const p=s.players[s.active];p.turns++;s.metrics[s.active].turns=p.turns;if(!p.deck.length){deckCheck(s,s.active);if(s.winner!==null||s.lossEvent)return;}
 // The loss belongs to this particular granted turn, not the next ordinary turn.
 // Skipped queued turns are discarded above and never create this delayed trigger.
 if(queued?.g2254EndLoss)(s.g537Delays??=[]).push({p:next,source:queued.source,turn:s.turn,when:'turnEnd',defs:[{op:'Lose1779'}]});
 if(queued?.g2255EndSweep)(s.g537Delays??=[]).push({p:next,source:queued.source,turn:s.turn,when:'turnEnd',defs:[{op:'Sweep',owner:'self',to:'grave',filter:{creature:true}}]});
 // Expire effects at the specified controller's turn start, before untapping.
 for(const own of s.players)for(const top of [...own.battle,...own.mana])for(const c of layers(top)){if(c.tapLocks)c.tapLocks=c.tapLocks.filter(who=>who!==s.active);}
 for(const top of p.battle)for(const c of layers(top)){delete c.hyperActive;delete c.hyperResolved;}
 refreshDynamicTypes(s);const silent=p.battle.filter(c=>canSilent496(s,c));if(silent.length){s.phase='start';s.startStep={player:s.active,stage:'silent496',remaining:silent.map(c=>({uid:c.uid,incarnation:c.incarnation||0})),chosen:[]};advanceStart(s);}else finishStartUntap496(s);
}
function startCreatureUntapLocked988(s,p){
 return s.players[1-p].battle.some(x=>x.tapped&&!x.sealed&&card(x).g988StartUntapLock&&
  isCreature(s,x)&&effectiveCard(x,s).g988StartUntapLock);
}
function canSilent496(s,x){const c=effectiveCard(x,s);return !!(isCreature(s,x)&&x.tapped&&c.g496Silent&&!startCreatureUntapLocked988(s,s.active)&&!skipsStartUntap(s,x)&&!preventsStartUntap(s,s.active,x,c)&&canUntap(x,true));}
function finishStartUntap496(s,chosen=[],selected1986=null,bonsukeDone=false){
 const p=s.players[s.active],kept=new Set(chosen.map(c=>c.uid));
 if(selected1986===null&&!startCreatureUntapLocked988(s,s.active)){
  const owner=1-s.active,fixedSource2177=s.players[owner].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2177StartUntapCap),revSource=fixedSource2177||s.players[owner].shields.length<=2&&s.players[owner].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2080Rev2UntapCap);
  const source=revSource||s.players[owner].battle.find(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1986GrUntapCap),cap=revSource?1:2;
  const gr=source&&s.players[owner].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).gr).length;
  if(source&&(revSource||gr>=3)){
   const refs=p.battle.filter(x=>x.tapped&&!kept.has(x.uid)&&isCreature(s,x)&&!skipsStartUntap(s,x)&&!preventsStartUntap(s,s.active,x)&&canUntap(x,true)).map(x=>({uid:x.uid,incarnation:x.incarnation||0}));
   if(refs.length>cap){s.phase='start';s.startStep={player:s.active,stage:'limited1986'};extra.put(s,extra.task('g34_StartUntap1986',s.active,source.cardId,{refs,chosen,selected:[],g2080Limit:cap}));return;}
   selected1986=refs.map(x=>x.uid);
  }
 }
 if(!bonsukeDone&&!startCreatureUntapLocked988(s,s.active)){
  const refs=p.battle.filter(x=>x.tapped&&!kept.has(x.uid)&&!x.sealed&&isCreature(s,x)&&effectiveCard(x,s).g2110Bonsuke&&
   (selected1986===null||selected1986.includes(x.uid))&&!skipsStartUntap(s,x)&&!preventsStartUntap(s,s.active,x)&&canUntap(x,true))
   .map(x=>({uid:x.uid,incarnation:x.incarnation||0}));
  if(refs.length){s.startStep={player:s.active,stage:'bonsuke2110'};s.phase='start';extra.put(s,extra.task('g34_Bonsuke2110',s.active,'dmrp03-042',{refs,chosen,selected1986,done:[],paid:[]}));return;}
 }
 const preventMana=p.battle.some(x=>!x.sealed&&isCreature(s,x)&&effectiveCard(x,s).g723NoStartManaUntap);
 // QA39142: the tapped condition looks at the card before turn-start untapping.
 const tappedBefore=new Set(p.battle.filter(x=>x.tapped).map(x=>x.uid));
 const limited=extra.beforeUntap(s,s.active,preventMana)||preventMana;
 const lockCreatures=startCreatureUntapLocked988(s,s.active);
 for(const c of [...p.mana,...p.battle]){const wasTapped=c.tapped;if(!kept.has(c.uid)&&(!limited||p.battle.includes(c))&&!(lockCreatures&&p.battle.includes(c)&&isCreature(s,c))&&!(selected1986!==null&&p.battle.includes(c)&&isCreature(s,c)&&!selected1986.includes(c.uid))&&!skipsStartUntap(s,c)&&!(p.battle.includes(c)&&preventsStartUntap(s,s.active,c))&&(p.battle.includes(c)?canUntap(c,true):canUntapMana(s,c)))untapCard(s,s.active,c,{atStart:true,notify:false});delete c.skipUntap;for(const layer of layers(c))delete layer.g170StartFreeze;if(wasTapped&&!c.tapped&&p.battle.includes(c))extra.six.untapped(s,s.active,c,true);}
 p.entryLimitThisTurn=!!p.entryLimitNextTurn;p.entryLimitNextTurn=false;
 log(s,s.active,'turn',`${p.name}の${displayTurn(s)}ターン目`);s.startStep={player:s.active};s.phase='start';
 for(const c of chosen)enqueueEffect(s,s.active,{uid:c.uid,incarnation:c.incarnation,source:c.source,effect:'extended',task:extra.task('g34_Sequence',s.active,c.source,{uid:c.uid,incarnation:c.incarnation,defs:c.defs})});
 for(const e of extra.start(s,s.active,tappedBefore))enqueueEffect(s,e.player??s.active,e);advanceStart(s);
}
function advanceStart(s){if(s.lossEvent)return;if(!s.startStep||s.decision||s.extTasks?.length||s.pendingEffects?.length||s.triggers||s.leaving||s.battleResolution||s.winner!==null)return;
 if(s.startStep.stage==='silent496'){while(s.startStep.remaining.length){const ref=s.startStep.remaining[0],x=s.players[s.active].battle.find(c=>c.uid===ref.uid&&(c.incarnation||0)===ref.incarnation);if(x&&canSilent496(s,x)){s.decision={type:'silent496',player:s.active,uid:x.uid,source:x.cardId,title:'サイレントスキルを使いますか？'};return;}s.startStep.remaining.shift();}const chosen=s.startStep.chosen;delete s.startStep;finishStartUntap496(s,chosen);return;}
 const p=s.startStep.player;
 if(!s.startStep.libraryDeclined1829&&librarySources1829(s,p).length){
  extra.put(s,extra.task('g34_LibraryWindow1829',p,librarySources1829(s,p)[0].cardId));
  return;
 }
 delete s.startStep;
 s.phase='charge';
 const sources=s.players[p].battle.filter(x=>{
  const printed=card(x);
  if(!(printed.g729ExtraStartDraw||printed.g948StartDrawMax)||!isCreature(s,x))return false;
  const live=effectiveCard(x,s);
  return live.g948StartDrawMax||live.g729ExtraStartDraw;
 }).map(x=>x.cardId);
 if(sources.length)extra.put(s,extra.task('g34_StartDraw729',p,sources[0],{sources,n:1}));
 else draw(s,p,1,{turnDraw:true});
}
function beginEnd(s){
 const ritual=s.format===ADVANCE&&s.players.some(p=>!p.hand.length)?ritualEntry(s,s.active,'hand'):null;
 const untappers=s.players[s.active].battle.filter(c=>effectiveCard(c,s).g166EndUntap||effectiveCard(c,s).endUntap&&c.tapped&&canUntap(c)),deferred=[...(ritual?[ritual]:[]),...extra.end(s),...untappers.flatMap(x=>Array.from({length:effectiveCard(x,s).g166EndUntap?1:(effectiveCard(x,s).g2137EndUntapCount||1)},()=>({uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,effect:effectiveCard(x,s).g166EndUntap?'g166EndUntap':'endUntap',uids:[x.uid]})))],p=1-s.active;s.endStep={player:p,stage:'declare',deferred,remaining:s.players[p].hand.filter(x=>card(x).gaia||card(x).endMirage).map(x=>x.uid),declared:[],untap:[]};extra.beforeEnd(s);advanceEnd(s);
}
function advanceEnd(s){if(s.lossEvent)return;
 const end=s.endStep;if(!end||s.decision||s.extTasks?.length||s.winner!==null||s.pendingEffects?.length||s.triggers||s.leaving||s.battleResolution||s.judge||s.attack)return;
 const p=end.player,own=s.players[p];
 if(end.stage==='declare'){
  end.remaining=end.remaining.filter(uid=>{const x=own.hand.find(x=>x.uid===uid);return x&&(card(x).endMirage||s.noManaUse?.[s.active]&&!own.battle.some(x=>card(x).gaia));});
  if(end.remaining.length){s.decision={type:card(own.hand.find(x=>x.uid===end.remaining[0])).endMirage?'mirageDeclare':'gaiaDeclare',player:p,uid:end.remaining[0],source:own.hand.find(x=>x.uid===end.remaining[0])?.cardId};return;}
  end.stage='resolve';const deferred=end.deferred||[];end.deferred=[];for(const e of deferred)enqueueEffect(s,e.player??s.active,e);if(deferred.length)return;
  if(end.untap.length){s.decision={type:'untap',player:s.active,uids:end.untap};return;}
 }
 if(extra.six.invasionZeroNonActive1315(s)||extra.six.lacrimaNonActive1224(s)||extra.six.revengeNonActive910(s))return;
 end.declared=end.declared.filter(uid=>own.hand.some(x=>x.uid===uid));
 while(end.declared.length){
  if(end.declared.length>1&&end.declared.some(uid=>card(own.hand.find(x=>x.uid===uid)).endMirage)){s.decision={type:'endAbilityOrder',player:p};return;}
  const uid=end.declared.shift(),x=own.hand.find(x=>x.uid===uid);
  if(x&&card(x).endMirage){extra.put(s,extra.task('mirageCast',p,x.cardId,{uid}));return;}
  if(x&&s.noManaUse?.[s.active]&&!own.battle.some(x=>card(x).gaia)&&canEnterCreature(s,p,card(x))){s.decision={type:'gaiaSummon',player:p,uid,source:x.cardId};return;}
 }
 nextTurn(s);
}

function option(kind,label,extra={}){return {kind,label,...extra};}
function effectOptions(entries,kind){return entries.map((e,i)=>option(kind,`${card(e.source).name} ${i+1}：${e.label||(e.effect==='g166EndUntap'?'ターン終了時の強制アンタップ':e.effect==='endUntap'?'ターン終了時の任意アンタップ':e.effect==='justDiver'?'ジャストダイバー':e.effect==='dragonEntryTap'?'ドラゴン登場時の任意タップ':e.effect==='shieldEntryTapLock'?'シールド追加時のタップとアンタップ制限':e.effect==='ddd'?'宣言したD・D・D':e.effect==='attackDragonReveal'?'攻撃時の山札公開':e.effect==='attackJudge'?'攻撃時のガチンコ・ジャッジ':e.effect==='extended'?({g19Yobi:'ヨビニオン',g1_Copy:'オルゲイトの能力コピー',g1_Look:'2体目登場時の手札・マナ追加',g1_Skip:'ターンの残りを飛ばす'}[e.task?.op]||'カードの能力'):'出た時の効果')}を先に解決`,{uid:e.uid,cardId:e.source,effectId:e.effectId}));}
export function gameFinished(s){return s.winner!==null||s.phase==='rematch';}
function wargenActions2422(s,out){
 const d=s.decision,p=s.active;
 if(!d){const groups=extra.shieldPhoto.wargenGroups2422(s,1-p);if(!groups.length)return out;const restricted=new Set(out.filter(a=>a.kind==='attack'&&a.target==='player').map(a=>a.uid));return out.filter(a=>a.kind!=='attack'||!restricted.has(a.uid)||a.target==='player'&&(!a.shield||groups.includes(shieldGroup(findShield(s.players[1-p],a.shield)))));}
 const ctx=s.breakContext;if(!ctx?.g2065AttackBreak)return out;
 const defender=d.defender??(d.task?.op==='g34_DefenderBreak1659'?d.player:1-p),groups=extra.shieldPhoto.wargenGroups2422(s,defender);if(!groups.length)return out;
 if(d.type==='breakChoice')return out.filter(a=>a.kind!=='breakShields'||a.shields.filter(uid=>groups.includes(shieldGroup(findShield(s.players[defender],uid)))).length>=Math.min(d.count,groups.length));
 if(d.type==='infinityCount')return out.filter(a=>a.kind!=='infinityCount'||a.n>0);
 const selected=d.type==='infinityShields'?d.chosen:d.task?.selected,n=d.type==='infinityShields'?d.count:d.task?.n;
 if(!Array.isArray(selected)||!['infinityShields','extended'].includes(d.type)||d.type==='extended'&&!['g21BreakChoose','g34_DefenderBreak1659'].includes(d.task?.op))return out;
 const missing=groups.filter(uid=>!selected.includes(uid)),required=Math.min(n,groups.length)-groups.filter(uid=>selected.includes(uid)).length;
 if(required<n-selected.length)return out;
 return out.filter(a=>{const uid=a.kind==='infinityShield'?a.shield:d.choices?.[a.choice]?.value;return !uid||missing.includes(shieldGroup(findShield(s.players[defender],uid)));});
}
export function getLegalActions(s){
 return s.g1363JoePlayed?withCivilizationContext1363(s,()=>legalActionsCore1363(s)):legalActionsCore1363(s);
}
function legalActionsCore1363(s){
 if(gameFinished(s))return [];
 let out=[];const d=s.decision,p=d?(d.g1369Resolver??d.player):s.active,own=s.players[p],opp=s.players[1-p];
 if(d?.type==='extended'&&d.task?.op==='g31_CentralName2466')return extra.actions(s,d).map((a,id)=>({...a,id,player:d.player}));
 if(d){
  if(d.type==='shieldChoiceOffer2108')out=[option('shieldChoiceOffer2108','自分で選ぶ',{yes:true}),option('shieldChoiceOffer2108','相手に選ばせる',{yes:false})];
  if(d.type==='shieldChoiceCount2108')out=d.counts.map(n=>option('shieldChoiceCount2108',n+'つ選ぶ',{n}));
  if(d.type==='battleChoiceZone1369')out=[...d.zones.map(zone=>option('battleChoiceZone1369',(({battle:'バトルゾーン',grave:'墓地',mana:'マナゾーン',hand:'手札',deck:'山札',extra:'超次元ゾーン',shields:'シールドゾーン'})[zone]||zone)+'から先に選ぶ',{zone})),...(d.cancel>=0?[option('battleChoiceZone1369','召喚をやめる',{zone:'cancel'})]:[])];
  if(d.type==='battleChoiceKind1369')out=[option('battleChoiceKind1369','クリーチャーから選ぶ',{creature:true}),option('battleChoiceKind1369','クリーチャー以外から選ぶ',{creature:false})];
  if(d.type==='battleChoiceCount1369')out=d.counts.map(n=>option('battleChoiceCount1369',n+'枚選ぶ',{n}));
  if(d.type==='deckMove1365')return d.choices.map((x,id)=>option('deckMove1365',x.label,{id,choice:id,player:p,cardId:x.source,...(x.g2430Position!==undefined||x.g2460Parolo?{score:x.score}:{})}));
  if(d.type==='shieldStay1352')return [
   option('chooseShieldStay1352',card(d.source).name+'でシールドに残す',{choice:'stay',cardId:d.source}),
   option('chooseShieldStay1352','シールド・ゴーの置換で墓地に置く',{choice:'grave'})
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='aura1352'){
   const a=s.aura1352;
   if(!a)return [];
   return [...auraTargets1352(s,p).map(x=>option('attachAura1352',card(x).name+(card(a.inst).g2366Giga?'に付けてGR召喚1回':'に付ける'),{uid:x.uid,cardId:a.inst.cardId})),
    ...(canSummonForAura1352(s,p)?[option('grAura1352',card(a.inst).g2366Giga?'GR召喚2回して、そのうちの1体に付ける':'GR召喚して付ける',{cardId:a.inst.cardId})]:[])]
    .map((action,id)=>({...action,id,player:p}));
  }
  if(d.type==='drawReplacement'&&d.stage==='untap2459')return [option('untap2459','アンタップする',{untap:true,uid:d.uid,cardId:d.cardId,score:d.destructionRisk?-20:10}),option('untap2459','タップしたままにする',{untap:false,uid:d.uid,cardId:d.cardId,score:d.destructionRisk?20:0})].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='poseidon2230')return Array.from({length:d.count+1},(_,n)=>({...option('poseidonDraw2230',n+'枚多く引く',{extraDraws:n,cardId:d.source,score:n===0?0:s.players[p].deck.length>d.drawCount+n?10*n:-100}),id:n,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='baySource2061')return [
   ...d.sources.map(x=>option('baySource2061',card(x.cardId).name+'の能力から解決する',{uid:x.uid,cardId:x.cardId})),
   option('bayFinish2061','能力を使わず、カードを引く')
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='bayMana2061')return [
   ...d.cards.filter(x=>d.selected.includes(x.uid)||d.selected.length<d.count).map((x,i)=>option('bayMana2061',(d.selected.includes(x.uid)?'✓ ':'○ ')+(x.faceDown?'裏向きのマナ '+(i+1):card(x.cardId).name),{uid:x.uid,...(x.cardId?{cardId:x.cardId}:{}),selected:d.selected.includes(x.uid)})),
   ...(d.selected.length===d.count?[option('bayConfirm2061',d.count+'枚をタップしてアンタップする')]:[]),
   option('baySkip2061','この能力を使わない')
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='hiddenDraw2465')return [
   option('declareDraw2465',card(d.source).name+'の能力を使用宣言する',{declare:true,cardId:d.source,score:5}),
   option('declareDraw2465','使用宣言しない',{declare:false,score:0})
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='vivid')return [
   option('vividReveal',card(d.source).name+'を表向きにする',{reveal:true,cardId:d.source,score:5}),
   option('vividReveal','表向きにしない',{reveal:false,score:0})
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='piroronReplace2450')return [...d.sources.map(x=>option('piroronDraw2450','ピロロンで'+(d.drawCount==='∞'?'無限':2*d.drawCount)+'枚引いてから手札を山札の下へ置く',{replace:true,sourceUid:x.uid,cardId:x.cardId,score:10})),option('piroronDraw2450','ピロロンの置換を使わない',{replace:false,score:0})].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='piroronBottom2450')return d.cards.map((x,id)=>({...option('piroronBottom2450',card(x.cardId).name+'を山札の下へ（'+(d.selected.length+1)+'/'+d.count+'）',{uid:x.uid,cardId:x.cardId,score:-costValue(card(x.cardId))}),id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='searchDraw2014')return d.cards.map((x,id)=>({...option('searchDraw2014',card(x.cardId).name+'を手札に加える',{uid:x.uid,cardId:x.cardId,score:costValue(card(x.cardId))}),id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='lastDrawTop2462')return [
   ...d.cards.filter(x=>!d.selected.includes(x.uid)).map(x=>option('lastDrawTop2462',card(x.cardId).name+'を上から'+(d.selected.length+1)+'枚目に置く',{uid:x.uid,cardId:x.cardId,score:10+costValue(card(x.cardId))})),
   option('lastDrawFinish2462',d.selected.length?'この順序で戻して1枚引く':'呪文を戻さず最後の1枚を引く',{score:d.selected.length?0:-1000})
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='replace'&&d.replacementSources?.some(x=>x.mandatory))return [
   ...d.replacementSources.map(x=>option('replaceDraw',card(x.cardId).name+(x.kind==='handShuffle2463'?'で手札をシャッフルして山札の下へ置き、元の手札より1枚多く引く':x.kind==='lastDrawTop2462'?'で墓地の呪文を山札の上に戻して1枚引く':x.kind==='searchDraw2014'?'で山札からカード1枚を手札に加える':x.kind==='graveReturn1826'?'で墓地のカード1枚を手札に戻す':x.kind==='doubleDraw1929'?'で2枚引く':'で2枚引いて1枚捨てる'),{replace:true,sourceUid:x.uid,cardId:x.cardId,score:10})),
   ...(d.normalWin2462?[option('replaceDraw','シャコガイルでゲームに勝つ',{replace:false,score:1000})]:[])
  ].map((a,id)=>({...a,id,player:p}));
  if(d.type==='drawReplacement'&&d.stage==='graveReturn1826')return d.cards.map((x,id)=>({...option('returnDraw1826',card(x.cardId).name+'を墓地から手札に戻す',{uid:x.uid,cardId:x.cardId,score:costValue(card(x.cardId))}),id,player:p}));
  if(d.type==='drawReplacement')return (d.stage==='replace'?[...(d.replacementSources?.length>1||d.replacementSources?.some(x=>x.kind==='searchDraw2014'||x.kind==='graveReturn1826'||x.kind==='doubleDraw1929')?d.replacementSources.map(x=>option('replaceDraw',card(x.cardId).name+(x.kind==='searchDraw2014'?'で山札からカード1枚を手札に加える':x.kind==='graveReturn1826'?'で墓地のカード1枚を手札に戻す':x.kind==='doubleDraw1929'?'で2枚引く':'で2枚引いて1枚捨てる'),{replace:true,sourceUid:x.uid,cardId:x.cardId,score:10})):[option('replaceDraw','2枚引いて1枚捨てる',{replace:true,score:10})]),option('replaceDraw','通常どおり1枚引く',{replace:false,score:0})]:d.cards.flatMap(x=>[
   option('discardDraw',card(x.cardId).name+'を捨てる',{uid:x.uid,cardId:x.cardId,score:-costValue(card(x.cardId))}),
   ...(d.manaSource?[option('discardDraw',card(x.cardId).name+'を捨てるかわりにマナへ置く',{uid:x.uid,cardId:x.cardId,toMana:true,score:15})]:[]),
   ...(x.replacements1944||[]).map(r=>option('discardDraw',card(x.cardId).name+'：'+r.label,{uid:x.uid,cardId:x.cardId,cardReplacement1944:r.value,score:20}))
  ]).concat((d.lastorSources2423||[]).map(x=>option('discardDraw',card(x.cardId).name+'を破壊し、手札を捨てない',{uid:x.uid,cardId:x.cardId,lastor2423:{uid:x.uid,incarnation:x.incarnation},score:12})))).map((a,id)=>({...a,id,player:p}));
  if(d.type==='manaPayment'){
   out=d.pool.filter(x=>!x.tapped).map(x=>option('selectMana',(d.selected.includes(x.uid)?'選択を解除：':'選ぶ：')+card(x).name,{uid:x.uid,cardId:x.cardId}));
   out.push(...d.pool.filter(x=>!x.tapped&&x.paymentOptional2020).map(x=>option('manaValue2020',card(x).name+'：'+(x.paymentValue===2?x.paymentBase2020:2)+'マナにする',{uid:x.uid,value:x.paymentValue===2?x.paymentBase2020:2,cardId:x.cardId})));
   if(manaSelectionStatus(d).valid)out.push(option('confirmMana','このマナで使う'));if(d.cancellable)out.push(option('cancelMana','キャンセル'));
   return out.map((a,i)=>({...a,...(a.kind==='play'&&typeof a.manaPermit==='string'?{label:a.label+extra.six.permitLabel450(s,p,a.manaPermit)}:{}),id:i,player:d?.player??p})).filter(a=>!(d?.g1369Resolver!==undefined&&['cancelEvolution','cancelDeploy'].includes(a.kind)));
  }
  if(d.type==='g1089AttackTarget')out=d.targets.map((x,i)=>option('g1089AttackTarget',x.label,{choice:i,uid:x.uid,target:x.target,cardId:x.cardId}));
  if(d.type==='psychicUnlink'){
   const top=s.players[d.owner??p].battle.find(x=>x.uid===d.uid);
   const returning=s.leaving.rows.find(r=>r.player===(d.owner??p)&&r.uid===d.uid).psychicUnlink;
   out=linkedPsychicParts(top).filter(x=>!d.stage||x.uid!==returning).map(x=>
    option('psychicUnlink',card(x.cardId).name+(!d.stage?'を超次元ゾーンへ':'を選ぶ'),
     {uid:x.uid,cardId:x.cardId,score:(d.stage?1:-1)*costValue(card(x.cardId))}));
  }
  if(d.type==='duelistLink1367')out=d.groups.map((uids,choice)=>option('linkDuelmate1367','リンクする3枚を選ぶ',{choice,uids}));
  if(d.type==='victoryLink1356')out=d.groups.map((uids,choice)=>option('victoryLink1356',
   uids.map(uid=>card(own.battle.find(x=>x.uid===uid)).name).join('・'),{choice,cardId:d.source}));
  if(d.type==='godLeave')out=[s.players[p].battle.find(x=>x.uid===d.uid)].flatMap(x=>[x,...x.godLinks]).map(x=>option('godLeave',card(x.cardId).name+'を移動する',{uid:x.uid,cardId:x.cardId}));
  else if(d.type==='entryReplacement1364')
   out=d.options.flatMap((x,choice)=>x.mode==='allOne2539'&&!allForOneFields2539(s,p).some(r=>r.uid===x.uid&&r.incarnation===x.incarnation)?[]:[option('entryReplacement1364',x.label,{choice,...(x.cardId?{cardId:x.cardId}:{})})]);
  else if(d.type==='extended')out=extra.actions(s,d);
  if(d.type==='shieldOrder2594')out=d.refs.filter(x=>!d.chosen.includes(x.uid)).map(x=>option('shieldOrder2594',card(x.cardId).name+'を'+(d.chosen.length+1)+'枚目に重ねる',{uid:x.uid,cardId:x.cardId}));
  if(d.type==='raceMillOrder2102')out=d.uids.filter(uid=>!d.chosen.includes(uid)).map(uid=>option('raceMillOrder2102',card(own.battle.find(x=>x.uid===uid)).name+'（自分の場'+(own.battle.findIndex(x=>x.uid===uid)+1)+'）の置換を先に適用する',{uid,cardId:own.battle.find(x=>x.uid===uid).cardId}));
  if(d.type==='handReturnOrder2438')out=d.uids.map(uid=>option('handReturnOrder2438',card(own.battle.find(x=>x.uid===uid)).name+'の置換を先に適用する',{uid,cardId:own.battle.find(x=>x.uid===uid).cardId}));
  if(d.type==='auraGroups1807')out=d.groups.filter(uid=>!d.chosen.includes(uid)).map(uid=>{
   const row=s.leaving.rows.find(r=>r.player===p&&r.uid===uid);
   return option('orderAuraGroups1807',row.plan.cards.map(ref=>card(own.battle.find(a=>a.uid===ref.uid)).name).join('・')+'の組を先に山札の下へ置く',{uid,cardId:'dmrp10-006'});
  });
  if(d.type==='masterParity2455')out=[0,1].map(parity=>option('masterParity2455',parity?'奇数を宣言する':'偶数を宣言する',{parity}));
  if(d.type==='masterOrder2455')out=d.uids.map(uid=>option('masterOrder2455',card(own.battle.find(x=>x.uid===uid)).name+'を先に解決する',{uid}));
  if(d.type==='masterCost2455')out=d.costs.map(cost=>option('masterCost2455','コスト'+cost+'を参照する',{cost}));
  if(d.type==='underPayment2275'){
   const row=s.leaving?.rows.find(r=>r.uid===d.uid&&r.player===p);
   out=underStayCards2275(s,row,d.chosen,d.source2407).map(x=>option('chooseUnderPayment2275',(x.faceDown?'裏向きのカード':card(x).name)+'を墓地に置く（'+(d.chosen.length+1)+'/'+(d.source2407?2:3)+'）',{uid:x.uid,incarnation:x.incarnation||0,...(x.faceDown?{}:{cardId:x.cardId})}));
   out.push(option('cancelUnderPayment2275','進化元の選択をやり直す'));
  }
  if(d.type==='auraPayment1807'){
   out=auraPaymentRows1807(s,d).map(x=>option('chooseAuraPayment1807',card(x).name+'を'+(d.chosen.length+1)+'枚目に山札の下へ置く',{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId}));
   out.push(option('cancelAuraPayment1807','オーラの支払いをやめる'));
  }
  if(d.type==='kappaMana1603'){
   const row=s.leaving?.rows.find(x=>x.uid===d.uid&&x.player===p);
   out=kappaMana1603(s,row).filter(x=>!d.chosen.includes(x.uid)).map((x,i)=>option('chooseKappaMana1603','裏向きのマナ '+(own.mana.indexOf(x)+1)+'を表向きにする（'+(d.chosen.length+1)+'/3）',{uid:x.uid}));
   out.push(option('cancelKappaMana1603','マナの選択をやり直す'));
  }
  if(d.type==='leaveReplace'&&d.underOrder1802){
   const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===d.owner),top=ownCardForRow(s,row);
   return [...(d.shieldOrder2333?layers(top):[top]),...attachedAuras1352(s,row.player,top)].filter(x=>!(row.plan.order1802||[]).includes(x.uid))
    .map(x=>({...option('orderUnderNeo1802',card(x).name+(d.shieldOrder2333?'を次にシールド化する':'を次に重ねる'),{uid:x.uid,cardId:x.cardId}),player:p}));
  }
  if(d.type==='leaveReplace'){
   const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===(d.owner??p)),v=leaveOptions(s,row),name=card(s.players[row.player].battle.find(x=>x.uid===row.uid)).name;
   if(!d.foreignOnly&&v.kappaMana.length>=3)out.push(option('replaceKappa1603',name+'のエターナル・Κ：裏向きのマナ3枚を表向きにして残す'));
   for(const x of v.g47.filter(x=>x.controller===p))out.push(option('g47Replace',x.label,{choice:x.value,cardId:x.cardId}));
   if(d.foreignOnly){
    if(v.foreignBattleHand2085){out.push(option('replaceBattleHand2085',name+'をかわりに持ち主の手札に戻す',{cardId:v.foreignBattleHand2085.source}));out.push(option('g47Decline','手札に戻さず、他の置換または破壊を適用する'));return out.map((a,id)=>({...a,id,player:p}));}
    if(v.battleTapSource1682)out.push(option('replaceBattleTap1682',name+'を破壊するかわりにタップする',{cardId:v.battleTapSource1682}));
    else if(v.battleBottomSource)out.push(option('replaceBattleBottom1190',name+(row.g2224BattleMana?'をかわりに持ち主のマナゾーンに置く':'をかわりに山札の一番下に置く'),{cardId:v.battleBottomSource}));
    else out.push(option('g47Decline','ストラトバッグの置換を使わない'));
    return out.map(a=>({...a,player:p}));
   }
   if(v.master2455)out.push(option('replaceMaster2455',name+'で偶数か奇数を宣言し、相手の山札を公開する',{cardId:ownCardForRow(s,row).cardId}));
   for(const rule of v.raceMill2102)out.push(option('replaceRaceMill2102',card(rule.source).name+'で山札の上の1枚を墓地へ置き、指定種族なら残す',{cardId:rule.source,source:rule.source,races:rule.races,...(rule.defs?{defs:rule.defs}:{})}));
   for(const x of v.g393J)out.push(option('g393JWD',x.label,{choice:x.value,cardId:x.cardId}));
   for(const x of v.g49)out.push(option('g49Replace',x.label,{choice:x.value,cardId:x.cardId}));
   for(const r of v.auraStay1807||[])out.push(option('replaceAuraStay1807',name+'を残し、'+(r.only?card(s.players[p].battle.find(x=>x.uid===r.only)).name+'を墓地へ':'装着中のオーラ2枚を好きな順で山札の下へ'),{to:r.to,n:r.n,source:r.source,...(r.only?{auraUid:r.only}:{}),cardId:r.source}));
   for(const x of v.buddhi2442||[])out.push(option('replaceBuddhi2442',card(x).name+'を手札から下に置き、'+name+'を残す',{uid:x.uid,cardId:x.cardId}));
   for(const x of v.kaiser2407||[])out.push(option('replaceKaiser2407',card(x).name+'のメテオバーン：進化元2枚を墓地へ置いて残す',{source2407:{uid:x.uid,incarnation:x.incarnation||0},cardId:x.cardId}));
   if(v.underStay2275?.length)out.push(option('replaceUnderStay2275',name+'の下のカード3枚を墓地に置いて残す'));
   for(const x of v.meteor1741??[])out.push(option('replaceMeteor1741',name+'のメテオバーン：下のカード1枚を墓地に置いて残す',{uid:x.uid,incarnation:x.incarnation||0,...(x.faceDown?{}:{cardId:x.cardId})}));
   for(const x of v.neoUnder??[])out.push(option('replaceUnderNeo1661',name+'を'+card(x).name+'の下に置く',{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId}));
   for(const x of v.skullMoon??[])out.push(option('replaceSkullMoon1332',card(x).name+'をかわりに破壊する',{uid:x.uid,cardId:x.cardId}));
   for(const x of v.kent)out.push(option('g1088Kent',name+'を残すためシールド'+(own.shields.findIndex(y=>shieldGroup(y)===x.shield)+1)+'を手札へ',{choice:x,cardId:x.cardId}));
   for(const x of v.handSave1157??[])out.push(option('handSave1157',card(x).name+'を手札からかわりに出す',{uid:x.uid,cardId:x.cardId}));
   if(v.battlePairMana2432)out.push(option('replaceBattlePairMana2432',name+'でバトルした2体を持ち主のマナへ置く',{cardId:ownCardForRow(s,row).cardId}));
   if(v.returnDiscard1156)out.push(option('returnDiscard1156',name+'を手札に戻し、手札を1枚捨てる',{cardId:ownCardForRow(s,row).cardId}));
   if(v.discardReturn2438)for(const x of own.hand.filter(x=>!buddhiReserved2442(s,p).has(x.uid)))out.push(option('discardReturn2438',card(x).name+'を先に捨て、'+name+'を手札に戻す',{handUid:x.uid,cardId:x.cardId}));
   if(v.allyLeaveHand)out.push(option('replaceOmega',name+'をサテライトスラム・スコーピオンで持ち主の手札に戻す',{allyLeaveHand:true}));
   if(v.omega||v.optionalHand)out.push(option('replaceOmega',name+(v.optionalHand?'をかわりに手札へ戻す':row.destroyToHand?'の破壊を手札に戻す効果で置き換える':'をエターナル・Ωで手札に戻す')));for(const x of v.muku)out.push(option('replaceMuku',card(x.cardId).name+'：'+name+'をとどまらせる',{key:x.key,cardId:x.cardId}));
   if(v.seedStay2472){const source=own.battle.find(x=>!x.sealed&&!x.faceDown&&!abilitiesIgnored(s,x)&&isCreature(s,x)&&effectiveCard(x,s).g2472SeedStay);out.push(option('replaceSeedStay2472',name+'の離脱をタマシード2枚の山札移動に置き換える',{cardId:source.cardId,source2472:{uid:source.uid,incarnation:source.incarnation||0,cardId:source.cardId}}));}
   if(v.greatGate2470)out.push(option('replaceGreatGate2470',name+'のG・L・ゲートを使う（回収0枚も可）',{cardId:ownCardForRow(s,row).cardId}));
   for(const x of v.lGate)out.push(option('replaceLGate955',name+'のL・ゲートで'+card(x).name+'を手札に戻す',
    {uid:x.uid,cardId:x.cardId}));
   if(v.optionalTop||v.mandatoryTop)out.push(option('replaceDeckTop846',name+'をかわりに山札の一番上に置く',{cardId:ownCardForRow(s,row).cardId}));
   for(const donor of v.vulp2279||[])out.push(option('replaceShield842',card(donor.cardId).name+'で'+name+'をシールド化する',{vulpKey:donor.key,cardId:donor.cardId}));
   if(v.deathShield)out.push(option('replaceShield842',name+'をかわりに新しいシールドとして加える',{cardId:ownCardForRow(s,row).cardId}));
   for(const x of v.attachShields??[])out.push(option('replaceShield842',name+'をシールド'+
    (own.shields.indexOf(x)+1)+'の上に表向きで置く',{shield:shieldGroup(x),cardId:ownCardForRow(s,row).cardId}));
   if(v.deathShuffle)out.push(option('replaceShuffle731',name+'を山札に戻してシャッフルする',{cardId:ownCardForRow(s,row).cardId}));
   if(v.hawk)out.push(option('replaceHawk',name+(v.optionalDeck1745?'をかわりに山札の下へ置く':'をブラック・ホークの効果で山札の下へ置く')));
   if(v.ningyo)out.push(option('replaceNingyo',row.to==='shields'?'シールド化のかわりに墓地へ置く':'ニンギョ：マナのかわりに墓地へ置く'));
   if(v.graveBottomStay)for(const rule of graveBottomChoices1202(row,s))if(graveBottomPayment1202(s,row,[],rule.g1969HandShuffle,rule.g2236SkullStay,rule.g2363ManaBottom,rule.g2534Provider).length>=rule.n)out.push(option('replaceGraveBottom1202',name+'を残すため'+(rule.g2534Provider?card(rule.g2534Provider.cardId).name+'で':'')+(rule.g2363ManaBottom?'マナゾーンから':rule.g1969HandShuffle?'手札から':'墓地から')+rule.n+'枚を'+(rule.g2284GraveHandStay?'手札に戻す':rule.g1969HandShuffle||rule.g2011GraveShuffle?'山札に加えてシャッフル':(rule.g1689Shuffle?'シャッフルして':'')+'山札の下へ置く'),{cardId:ownCardForRow(s,row).cardId,...rule}));
   if(v.ura.length>=5)out.push(option('replaceUra',name+'を残すため下の5枚を山札へ戻す'));
   if(v.oni.length>=3)out.push(option('replaceOni',name+'を残すため表向きのカード3枚を選ぶ'));
   for(const x of v.g33)out.push(option('replaceShieldFace',name+'を残し、'+card(x).name+'を裏返す',{shieldCard:x.uid,cardId:x.cardId}));
   for(const shield of v.exChoices)out.push(option('replaceEx',name+'をEXライフで残す'+(v.exChoices.length>1?'（シールド'+(own.shields.findIndex(x=>x.uid===shield)+1)+'）':''),{shield}));
   for(const entry of finalForbiddenCoreChoices(s,p,ownCardForRow(s,row),row)){
    const shield=entry.shield?own.shields.findIndex(x=>x.uid===entry.shield)+1:0;
    out.push(option('replaceFinalForbiddenCore',entry.labels.join('・')+'を下に置く'+
     (shield?'（シールド'+shield+'を墓地へ）':''),{cores:entry.cores,shield:entry.shield}));
   }
   if(v.dokindamSeal)out.push(option('replaceDokindam1276',name+'の離脱を封印に置き換える',{cardId:v.dokindamSeal}));
   if(v.millStay1351)out.push(option('replaceMillStay1351',name+'を残すため山札から5枚を墓地へ置く',{cardId:ownCardForRow(s,row).cardId}));
   if(v.takonchu1274)out.push(option('replaceTakonchu1274',name+'を残し、相手が5枚引いてパワーを+5000する',
    {cardId:ownCardForRow(s,row).cardId}));
   if(v.psychicAwaken2021)out.push(option('replacePsychicAwaken2021',name+'の覚醒で裏返す',{cardId:ownCardForRow(s,row).cardId}));
   if(v.psychicGear2546)out.push(option('replacePsychicGear2546',name+'をクロスギア側に裏返す',{cardId:ownCardForRow(s,row).cardId}));
   if(v.evasion2385)out.push(option('replaceEvasion2385',name+'を龍回避でフォートレス側に裏返す',{cardId:ownCardForRow(s,row).cardId}));
   if(v.psychicRelease)out.push(option('replacePsychicRelease',name+'の解除で裏返す',{cardId:ownCardForRow(s,row).cardId}));
   for(const g of v.uncross2555||[])out.push(option('replaceUncross2555',card(g).name+'を外して'+name+'を残す',{gear:g.uid,cardId:g.cardId}));
   if(v.stay577)out.push(option('replaceStay577',name+'をバトルゾーンにとどまらせる',{cardId:ownCardForRow(s,row).cardId}));
   if(v.star)out.push(option('replaceStar',`${name}の一番上だけを移動する（スター進化）`));
   if(v.desperado2028)out.push(option('replaceDesperado2028',name+'の一番上だけを墓地に置き、進化元すべてを手札に戻す'));
   if(v.allUnderGrave)out.push(option('replaceUnderGrave1773',`${name}の下のカードすべてをかわりに墓地へ置く${row.g2554UnderToGear?'、クロスギア側に裏返す':''}`));
   if(v.gneo)out.push(option('replaceGneo',`${name}の下のカードすべてをかわりに移動する`));
   for(const x of v.savak)out.push(option('replaceSavak',x.g2134?x.label:`${name}を残し、${x.owner===p?'自分':'相手'}の表向きの${card(x.cardId).name}を墓地へ`,{shieldCard:x.uid,owner:x.owner,...(x.cardId?{cardId:x.cardId}:{})}));
   for(const y of v.handStay2133||[])out.push(option('replaceHandStay2133',card(y.cardId).name+'を手札から捨てて'+name+'を残す',{uid:y.uid,cardId:y.cardId}));
   if(v.jashin.length>=leaveDiscardCount(row))out.push(option('replaceJashin',`${name}を残すため手札${leaveDiscardCount(row)}枚を選ぶ`));
   if(v.ever.length>=2)out.push(option('replaceEver',name+'を残すためシールド2つを選ぶ（S・トリガー不可）'));
   for(const shield of v.escape)out.push(option('replaceEscape',`${name}を残し、シールド${own.shields.findIndex(x=>x.uid===shield.uid)+1}を${row.escapeTo==='grave'?'墓地へ':'手札へ（S・トリガー不可）'}`,{shield:shield.uid}));
   if(v.yamata||v.ninjaToMana)out.push(option('replaceYamata',name+'をかわりにマナゾーンに置く'));
   if(v.tappedMana||v.selfTappedMana)out.push(option('replaceYamata',name+'をかわりにタップしてマナゾーンに置く',{tapped:true}));
   for(const source of v.driverMana)out.push(option('replaceYamata',card(source.cardId).name+'で'+name+
    'をかわりにタップしてマナゾーンに置く',{tapped:true,key:source.key,cardId:source.cardId}));
   if(v.crystalMana)out.push(option('replaceYamata',name+'をかわりに裏向きでマナゾーンに置く',{faceDown:true}));
   for(const x of v.proto2365||[])out.push(option('replaceUltra',name+'を残し、'+card(x).name+'をかわりに龍解する',{uid:x.uid,cardId:x.cardId,g2365Flip:true}));
   for(const x of v.glend2357||[])out.push(option('replaceUltra',name+'を残し、'+card(x).name+'をかわりに超次元ゾーンへ戻す',{uid:x.uid,cardId:x.cardId,to:'extra',g2357Dragheart:true}));
   for(const x of v.soulSacrifice||[])out.push(option('replaceUltra',name+'を残し、他の'+card(x).name+'をかわりに破壊する',{uid:x.uid,cardId:x.cardId}));
   for(const g of v.saga||[])out.push(option('replaceUltra',name+'を残し、'+card(g).name+'をかわりにマナへ置く',{uid:g.uid,cardId:g.cardId,to:'mana',g1723Recover:true,source:g.cardId}));
   for(const x of v.ultra){
    const source={...effectiveCard(x,s)},sharedRule=survivorSaverRule1555(s,row,x);
    if(sharedRule)source.g571Saver=sharedRule;
    if(v.jinnai&&isCreature(s,x)){
     out.push(option('replaceUltra',`${name}を残し、${source.name}をかわりに破壊する`,{uid:x.uid,cardId:x.cardId}));
     if(!saver571(s,row,x)||source.g571Saver?.to!=='mana')continue;
    }
    if(source.type==='gear'){
     out.push(option('replaceUltra',name+'を残し、'+source.name+'をかわりに墓地へ置く',{uid:x.uid,cardId:x.cardId}));
     continue;
    }
    const snowSaver=snowSaver793(s,row,x,source);
    if(source.g571Saver?.to==='deck'){
     out.push(option('replaceUltra',`${name}を残し、${source.name}をかわりに山札の下へ置く`,{uid:x.uid,cardId:x.cardId,to:'deck'}));
     continue;
    }
    if(source.g571Saver?.to==='mana'){
     if(!snowSaver||saver571(s,row,x))out.push(option('replaceUltra',`${name}を残し、${source.name}をかわりにマナゾーンへ置く`,{uid:x.uid,cardId:x.cardId,to:'mana'}));
     if(!snowSaver)continue;
    }
    const keyword=snowSaver||source.g40Saver||source.g571Saver&&!source.g571Saver.ultra?'セイバー':'ウルトラ・セイバー';
    out.push(option('replaceUltra',card(x).name+'を'+keyword+'でかわりに破壊する',{uid:x.uid,cardId:x.cardId}));
   }
   for(const x of v.hachi)out.push(option('replaceHunter1138',card(x.source).name+'：'+name+'を残し、'+
    card(x.cardId).name+'をかわりに破壊する',{uid:x.uid,key:x.key,cardId:x.cardId}));
   for(const x of v.ater)out.push(option('replaceAter',`${card(x).name}をかわりに破壊して残す`,{uid:x.uid,cardId:x.cardId}));
   for(const x of v.fuutaMana)out.push(option('replaceFuuta1677',`${name}を残し、マナの${card(x).name}をかわりに墓地へ置く`,{uid:x.uid,cardId:x.cardId}));
   for(const x of v.arctic)out.push(option('replaceArctic1677',`${name}を残し、${card(x).name}をかわりにタップする`,{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId}));
   if(v.soulMana2245?.length)out.push(option('replaceSoulMana2245',name+'を残すためファイアー・バードとアース・ドラゴンをマナから1体ずつ選ぶ'));
   for(const count of leaveManaCounts2066(row))if(v.mana.length>=count)out.push(option('replaceMana',`${name}を残すためマナ${count}枚を選ぶ`,row.g2066ManaCounts?{count}:{}));
   if(!d.mandatory)out.push(option('allowLeave',`${name}をそのまま移動する`));
  }
  if(d.type==='graveBottomStay1202'){
   const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);
   out=(validProvider2534(s,row,d.g2534Provider,d.g2534Refs||[])?graveBottomPayment1202(s,row,d.selected,d.g1969HandShuffle,d.g2236SkullStay,d.g2363ManaBottom,d.g2534Provider):[]).map(x=>option('graveBottomStayPick1202',
    (d.g2363ManaBottom&&x.faceDown?'裏向きのマナ':card(x).name)+(d.g2284GraveHandStay?'を手札へ（':d.g1969HandShuffle?'を山札に加える（':'を山札の下へ（')+(d.selected.length+1)+'/'+(d.n??row.g1202GraveBottomStay)+'）',{uid:x.uid,...(!d.g2363ManaBottom||!x.faceDown?{cardId:x.cardId}:{})}));
   out.push(option('graveBottomStayCancel1202','選択をやり直す'));
  }
  if(d.type==='everShields'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),v=leaveOptions(s,row);out=v.ever.filter(x=>!d.chosen.includes(shieldGroup(x))).map(x=>option('everShield','手札に加えるシールド '+(own.shields.indexOf(x)+1)+'（'+(d.chosen.length+1)+'/2）',{shield:shieldGroup(x)}));out.push(option('cancelEverShields','シールドを選び直す'));}
  if(d.type==='leaveHand'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),v=leaveOptions(s,row);out=v.jashin.filter(x=>!d.chosen.includes(x.uid)).map(x=>option('leaveHand',`${card(x).name}を捨てるカード${d.chosen.length+1}/${leaveDiscardCount(row)}枚目に選ぶ`,{uid:x.uid,cardId:x.cardId}));out.push(option('cancelLeaveHand','手札の選択をやり直す'));}
  if(d.type==='seedPayment2472'){
   const row=s.leaving.rows.find(r=>r.player===p&&r.uid===d.uid);
   out=[...seedStayCards2472(s,row,d.chosen).map(x=>option('chooseSeedPayment2472',card(x).name+'を山札の下に置く'+(d.chosen.length+1)+'枚目に選ぶ',{uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId})),option('cancelSeedPayment2472','タマシードの選択をやり直す')];
  }
  if(d.type==='leaveGreatGate2470'){
   const row=s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p);
   out=lGateOptions955(s,row).filter(x=>!d.chosen.includes(x.uid)).map(x=>option('chooseGreatGate2470',card(x).name+'を手札に戻すカードに加える',{uid:x.uid,cardId:x.cardId}));
   out.push(option('finishGreatGate2470',d.chosen.length+'枚を回収して山札の下へ置く'),option('cancelGreatGate2470','G・L・ゲートの選択をやり直す'));
  }
  if(d.type==='leaveLGate957'){
   const row=s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p);
   out=lGateOptions955(s,row,d.recovery).map(x=>option('replaceLGateSecond957',card(x).name+'も手札に戻す',{uid:x.uid,cardId:x.cardId}));
   const first=own.grave.find(x=>x.uid===d.recovery);
   out.push(option('finishLGate957',card(first).name+'だけ手札に戻す',{cardId:first.cardId}),
    option('cancelLGate957','L・ゲートの選択をやり直す'));
  }
  if(d.type==='leaveMana'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),v=leaveOptions(s,row);out=(d.soulMana2245?soulMana2245(s,row,d.chosen):v.mana.filter(x=>!d.chosen.includes(x.uid))).map(x=>option('leaveMana',`${card(x).name}を保護コスト${d.chosen.length+1}/${d.count??3}枚目に選ぶ`,{uid:x.uid,cardId:x.cardId}));out.push(option('cancelLeaveMana','マナの選択をやり直す'));}
  if(d.type==='deploy'){out=deployCandidates(s,p).map(({origin,inst})=>option('deploy',`${origin==='hand'?'手札':'マナ'}の${card(inst).name}を出す`,{uid:inst.uid,cardId:inst.cardId,origin}));out.push(option('skipDeploy','クリーチャーを出さない'));}
  if(d.type==='deployEvolution'){const c=card(d.source);out=evolutionBases(s,p,c).map(x=>option('deployEvolve',`${card(x).name}の上に${c.name}を重ねて出す`,{uid:d.uid,cardId:c.id,origin:d.origin,baseUid:x.uid}));if(c.neoEvolution)out.unshift(option('deployEvolve',`${c.name}を進化させず出す`,{uid:d.uid,cardId:c.id,origin:d.origin}));out.push(option('cancelDeploy','出すカードを選び直す'));}
  if(d.type==='mugen'){const c=mugenDeclaration2328(d);out=own.battle.filter(x=>!x.sealed&&isCreature(s,x)&&!x.tapped&&!d.chosen.includes(x.uid)&&canMugen(s,p,c,d.origin,[...d.chosen,x.uid],d.uid)).map(x=>option('mugenTap',`${card(x).name}をタップする${d.chosen.length+1}/${c.mugenCrime}体目に選ぶ`,{uid:x.uid,cardId:x.cardId}));out.push(option('cancelMugen','召喚をやめる'));}
  if(d.type==='infinityCount')out=Array.from({length:Math.min(d.max??Infinity,opp.shields.length)+1},(_,n)=>option('infinityCount',`${n}つのシールドをブレイクする`,{n}));
  if(d.type==='infinityShields')out=opp.shields.filter(x=>!d.chosen.includes(x.uid)).map(x=>option('infinityShield',`シールド${opp.shields.findIndex(y=>y.uid===x.uid)+1}を${d.chosen.length+1}/${d.count}つ目に選ぶ`,{shield:x.uid,exLifeHit:!!exLifeShieldInfo(s,1-p,x.uid)?.active}));
  if(d.type==='silent496')out=[option('silent496','アンタップせず能力を使う',{uid:d.uid,cardId:d.source,yes:true}),option('silent496','アンタップする',{uid:d.uid,cardId:d.source,yes:false})];
  if(d.type==='dddDeclare')out=[option('declareDDD',`${card(d.source).name}のD・D・Dを宣言（支払いは解決時）`,{uid:d.uid,cardId:d.source}),option('skipDDD','このカードは宣言しない')];
  if(d.type==='dddSummon'){
   const c=card(d.source),origin=d.origin||'hand',inst=own[origin].find(x=>x.uid===d.uid&&(d.serial===undefined||(x.zoneSerial||0)===d.serial)),payment=dddPayment(s,p,c),actual=payment&&summonCost(s,p,{...c,...payment,g28DDD:true,summonOrigin:origin});
   if(inst&&payment&&(!c.ddd.discardColor||own.hand.some(x=>x.uid!==d.uid&&manaCivilizations(card(x)).includes(c.ddd.discardColor)))&&canMoveZone(s,p,origin)&&canCastSpell(s,p,c,origin)&&(c.type==='spell'||canEnterCreature(s,p,c,{origin,execution:true}))&&manaPayment(paymentPool(s,p,[],c),{...c,...payment,cost:actual,requireZoneMana:needsZoneMana1359(s,p,c)})){out=[option('summonDDD',(c.ddd.discardColor?'火の手札1枚を捨て、'+(actual?actual+'マナで':''):actual+'マナで')+c.name+(c.type==='spell'?'を唱える':'を進化させず召喚'),{uid:d.uid,cardId:c.id,cost:actual,...(origin!=='hand'?{origin}:{})}),...(c.type==='creature'?evolutionBases(s,p,c).map(base=>option('summonDDD',actual+'マナで'+card(base).name+'の上に'+c.name+'を重ねる',{uid:d.uid,baseUid:base.uid,cardId:c.id,cost:actual,...(origin!=='hand'?{origin}:{})})):[])];}
   out.push(option('skipDDDSummon','実行せず元のゾーンに残す'));
  }
  if(d.type==='triggerEvolution'){const c=playFaces(card(d.source))[d.face];out=evolutionBases(s,p,c).map(base=>option('triggerEvolve',card(base).name+'の上にS・トリガーで召喚',{uid:d.uid,cardId:d.source,baseUid:base.uid}));if(c.neoEvolution)out.unshift(option('triggerEvolve','進化させずにS・トリガーで召喚',{uid:d.uid,cardId:d.source}));}
  if(d.type==='evolution'){
   const reductions=Object.fromEntries(['g464Reducers','g463Reduction','g456Reduction']
    .filter(k=>d.playAction?.[k]!==undefined).map(k=>[k,d.playAction[k]]));
   const c={...card(d.source),executionUid:d.uid,...reductions};
   const origin=d.playAction?.origin||'hand',free=!!d.playAction?.freeSummon;
   const baseChangesCost=c.neoEvolution||c.g1362SoulShift||hasEvolutionBaseDiscount1239(s,p,c);
   const payment=baseUid=>({...c,...(d.playAction?.alternative==='joe'?{cost:Math.max(0,costValue(c)-(d.playAction.joeDiscount2424??c.joeDiscount)),printedCost:c.cost}:{}),summonOrigin:origin,g27BaseUid:baseUid});
   const eligible=baseUid=>free||!baseChangesCost||validMana(s,p,payment(baseUid));
   const quote=baseUid=>free?0:summonCost(s,p,payment(baseUid));
   out=evolutionBases(s,p,c).filter(base=>base.uid!==d.uid&&eligible(base.uid))
    .map(base=>option('evolve',`${card(base).name}${c.g1351GraveNeo&&own.grave.includes(base)?'（墓地）':''}の上に${c.name}を重ねる`,{
     uid:d.uid,baseUid:base.uid,cardId:c.id,...(baseChangesCost?{cost:quote(base.uid)}:{})
    }));
   if(c.neoEvolution&&eligible(null))out.unshift(option('evolve',`${c.name}を進化させず召喚`,{
    uid:d.uid,cardId:c.id,cost:quote(null)
   }));
   out.push(option('cancelEvolution','召喚をやめる'));
  }
  if(d.type==='revealEvolution'){const c=card(d.source);out=evolutionBases(s,p,c).map(base=>option('revealEvolve',`${card(base).name}の上に公開した${c.name}を重ねる`,{uid:d.uid,baseUid:base.uid,cardId:c.id}));if(c.neoEvolution)out.unshift(option('revealEvolve',`公開した${c.name}を進化させず出す`,{uid:d.uid,cardId:c.id}));}
  if(d.type==='judgeCost')out=playFaces(card(d.source)).map((c,face)=>{const cost=rulesCost(c);return option('judgeCost',`${c.name}のコスト${cost}を参照`,{face,cost,cardId:d.source});});
  if(d.type==='judgeMana878')out=[
   option('judgeMana878',card(d.cardId).name+'をかわりにマナに置く',{toMana:true,cardId:d.cardId}),
   option('judgeMana878','山札の一番下に置く',{toMana:false})
  ];
  if(d.type==='judgeContinue')out=[option('judgeAgain',`もう一度ガチンコ・ジャッジ（現在${s.judge.wins}勝）`),option('stopJudge',`${s.judge.wins}勝で中止し、${s.judge.mode==='attackDraw'?'ドロー':'ブレイク'}へ進む`)];
  if(d.type==='judgeBreak')out=opp.shields.map((x,i)=>{const ex=!!exLifeShieldInfo(s,1-p,x.uid)?.active;return option('judgeBreak',`効果でシールド${i+1}${ex?'（EXライフ）':''}を1つブレイク（残り${s.judge.remaining}回）`,{shield:x.uid,exLifeHit:ex});});
  if(d.type==='shieldGuard'){
   const b=s.shieldBreak,remaining=b.uids.filter(uid=>!b.protections.some(x=>x.shield===uid||x.kind==='castle2411'&&x.costShield===uid));
   out=shieldGuardChoices(s).flatMap(c=>remaining.map(shield=>{const i=own.shields.findIndex(x=>x.uid===shield)+1,ex=!!exLifeShieldInfo(s,p,shield)?.active;return option('guardShield',`${card(c).name}の下の${layers(c).length-1}枚をすべて墓地へ置き、シールド${i}${ex?'（EXライフ）':''}を残す`,{uid:c.uid,cardId:c.cardId,shield,exLifeHit:ex});}));
   out.push(...castleShieldChoices2411(s).flatMap(({shield,castle})=>castleShieldCosts2411(s).map(root=>option('castleShield2411',card(castle).name+'：シールド'+(own.shields.indexOf(root)+1)+'を手札に加えて要塞化シールドのブレイクを置き換える',{uid:castle.uid,source:castle.cardId,cardId:castle.cardId,shield,costShield:root.uid}))));
   out.push(...shieldSaverChoices(s).flatMap(c=>remaining.map(shield=>{const i=own.shields.findIndex(x=>x.uid===shield)+1,ex=!!exLifeShieldInfo(s,p,shield)?.active;return option('saveShield',`${card(c).name}を破壊して、シールド${i}${ex?'（EXライフ）':''}を残す`,{uid:c.uid,cardId:c.cardId,shield,exLifeHit:ex});})));
   out.push(...shieldTapChoices2065(s).flatMap(x=>remaining.map(shield=>option('tapShield2065',card(x).name+'をタップしてシールド'+(own.shields.findIndex(y=>y.uid===shield)+1)+'を残す',{uid:x.uid,cardId:x.cardId,shield}))));
   out.push(...shieldDiscardSources2065(s).flatMap(x=>remaining.map(shield=>option('discardShield2065',card(x).name+'：手札'+card(x).g2065ShieldDiscard+'枚を捨ててシールド'+(own.shields.findIndex(y=>y.uid===shield)+1)+'を残す',{uid:x.uid,cardId:x.cardId,shield,n:card(x).g2065ShieldDiscard}))));
   out.push(...alcadiaChoices2422(s).map(({source,shield})=>option('alcShield2422',card(source).name+'：シールド'+(own.shields.findIndex(x=>shieldGroup(x)===shield)+1)+'を墓地に置き、ブレイクしたクリーチャーを破壊する',{uid:source.uid,incarnation:source.incarnation||0,source:source.cardId,cardId:source.cardId,shield})));
   out.push(...gaiaShieldChoices1685(s).map(({source,shield})=>{
    const i=own.shields.findIndex(x=>x.uid===shield)+1,root=findShield(own,shield),costs=shieldCards(root).filter(x=>!x.faceUp||!card(x).gCastle).flatMap(x=>playFaces(card(x)).map(costValue));
    const canCall=own.extra.some(x=>card(x).psychic&&String(card(x).race).includes('ハンター')&&costs.includes(costValue(card(x)))&&canEnterCreature(s,p,card(x),{origin:'extra',execution:false}));
    return option('gaiaShield1685','シールド'+i+'を墓地に置き、同じコストのハンター・サイキックを出す',{uid:source.uid,cardId:source.cardId,source:source.cardId,shield,gaiaValue:canCall?25: -5});
   }));
   out.push(...jogiSources2282(s,p).map(x=>option('jogiBreak2282',card(x).name+'で残りのブレイクを相手のシールドのブレイクに置き換える',{uid:x.uid,cardId:x.cardId})));
   out.push(...lastAvatarChoices2457(s).map(x=>option('lastAvatar2457',card(x).name+'：1枚引き、自身の能力で最後のシールドをブレイクし、このターン自分への攻撃を止める',{uid:x.uid,cardId:x.cardId})));
   if(lastAvatarChoices2457(s).length&&lastAvatarOther2457(s,p))out.push(option('otherAvatar2457','ブレイク元が持つ別の置換効果を適用する'));
   if((!remaining.length||!jogiSources2282(s,p).length)&&!lastAvatarChoices2457(s).length)out.push(option('finishShieldGuards',b.protections.length?'選択を確定し、残りはブレイクする':'置き換えずにブレイクする'));
  }
  if(d.type==='shieldDiscard2065'){
   const chosen=s.shieldBreak.discard2065.selected;
   out=shieldDiscardPool2065(s).filter(x=>!chosen.includes(x.uid)).map(x=>option('shieldDiscardPick2065',card(x).name+'を捨てる（'+chosen.length+'/'+d.n+'枚選択済み）',{uid:x.uid,cardId:x.cardId}));
   out.push(option('shieldDiscardCancel2065','選択を取り消す'));
  }
  if(d.type==='mirageDeclare')out=[option('declareGaia','真気楼の使用を宣言する',{uid:d.uid,cardId:d.source}),option('skipGaiaDeclare','このカードは宣言しない')];
  if(d.type==='endAbilityOrder')out=s.endStep.declared.map(uid=>option('orderEndAbility',card(own.hand.find(x=>x.uid===uid)).name+'を先に解決',{uid,cardId:own.hand.find(x=>x.uid===uid).cardId}));
  if(d.type==='gaiaDeclare')out=[option('declareGaia','ガイアッシュの使用を宣言する',{uid:d.uid,cardId:d.source}),option('skipGaiaDeclare','このカードは宣言しない')];
  if(d.type==='gaiaSummon')out=[option('summonGaia','ガイアッシュをコストを支払わずに召喚する',{uid:d.uid,cardId:d.source,origin:'hand'}),option('skipGaiaSummon','召喚せず手札に残す')];
  if(d.type==='block'){
   const defenses=defenseOptions(s,p),required=defenses.filter(a=>a.required);
   const redirects=defenses.some(x=>x.kind==='untapRedirect1295');
   out=required.length?[]:[option('noBlock',redirects?'攻撃先を変更しない':'ブロックしない')];
   const single=required.length>1?[]:required.length?required:defenses;
   for(const a of single)out.push(option(a.kind,a.kind==='guardman'?a.label+'（ブロックではありません）':a.label,{uid:a.uid,cardId:a.cardId}));
   if(defenses.length>1)out.push(option('defendMany',redirects?'攻撃先を変更する能力を複数選ぶ':'複数のブロッカー・ガードマンを選ぶ'));
  }
  if(d.type==='breakChoice')out=combinations(opp.shields.map((c,i)=>({uid:c.uid,index:i+1,ex:!!exLifeShieldInfo(s,1-p,c.uid)?.active})),d.count).map(rows=>option('breakShields',`シールド${rows.map(r=>r.index+(r.ex?'（EXライフ）':'')).join('・')}をブレイク`,{shields:rows.map(r=>r.uid),exLifeHits:rows.filter(r=>r.ex).length}));
  if(d.type==='dynamo2135'){out=dynamoDonors2135(s,p).map(x=>option('dynamo2135',card(x).name+'のダイナモを使う',{uid:x.uid,cardId:x.cardId}));out.push(option('passDynamo2135','このプレイヤーのダイナモを終える'));}
  if(d.type==='dynamoTarget2135'){out=dynamoRecipients2135(s,p,d.uid).map(x=>option('dynamoTarget2135',card(x).name+'にパワーと能力を加える',{uid:x.uid,cardId:x.cardId}));if(!out.length)out.push(option('dynamoNoTarget2135','加える相手がいないため処理を終える'));}
  if(d.type==='triggerOrder')out=s.triggers.declared.filter(uid=>canUseTrigger(s,p,playFaces(card(declaredTriggerCard2295(s,p,uid)))[s.triggers.faceByUid?.[uid]||0],uid)).map(uid=>{const c=declaredTriggerCard2295(s,p,uid);return option('orderTrigger',`${playFaces(card(c))[s.triggers.faceByUid?.[uid]||0].name}を先に使う`,{uid,cardId:c.cardId});});
  if(d.type==='triggerOrder')out.push(...[...new Set(s.triggers.gsDeclared||[])].map(uid=>option('orderGS','G・ストライクを先に使う',{uid,cardId:declaredGStrikeSource(s,s.triggers,uid)})));
  if(d.type==='entryOrder')out=effectOptions(s.triggers.entries.filter(e=>e.player===p),'orderEntry');
  if(d.type==='effectOrder')out=effectOptions(pendingBattleEffects1155(s).filter(e=>e.player===p),'orderEffect');
  if(d.type==='dragonTap'){out=opp.battle.filter(x=>isCreature(s,x)).map(x=>option('dragonTap',`${card(x).name}をタップ${x.tapped?'（タップ中）':''}`,{uid:x.uid,cardId:x.cardId}));out.push(option('skipDragonTap','今回はタップせず、次の登場時に使えるようにする'));}
  if(d.type==='trigger')out=[...(s.triggers.eligibleFaces?.[d.uid]||[0]).map(face=>option('useTrigger',`${playFaces(card(d.source))[face].name}を使う`,{uid:d.uid,cardId:d.source,...(card(d.source).spellFace?{face}:{})})),option('skipTrigger','使わず手札に加える')];
  if(d.type==='fight'){out=s.players[d.sourcePlayer??p].battle.some(x=>x.uid===d.uid&&(d.sourceIncarnation===undefined||(x.incarnation||0)===d.sourceIncarnation))?opp.battle.filter(x=>x.uid!==d.uid&&isCreature(s,x)).map(x=>option('fight',`${card(x).name}とバトル（相手のパワー${power(x,x.uid===s.attack?.attacker,s)}）`,{uid:d.uid,target:x.uid,cardId:x.cardId,...(d.sourcePlayer!==undefined?{sourcePlayer:d.sourcePlayer}:{})})):[];out.push(option('skipFight','バトルさせない'));}
  if(d.type==='battleWinOrder')out=d.g1155After?
   s.battleResolution.late.flatMap((e,index)=>e.controller===p?[option('battleWinOrder',
    `${card(e.source).name}のバトルの後の能力を先に解決`,{cardId:e.source,winIndex:index})]:[]):
   s.battleResolution.wins.flatMap((e,index)=>e.player===p?[option('battleWinOrder',`${card(e.source).name}の${e.onOpponentWin?'相手の勝利':e.onLoss?'敗北':'勝利'}時能力を先に解決`,{uid:e.uid,cardId:e.source,winIndex:index})]:[]);
  if(d.type==='draw')out=Array.from({length:d.max+1},(_,n)=>option('draw',n?`${n}枚引く`:'引かない',{n}));
  if(d.type==='optionalRamp')out=[option('useRamp','4枚をマナに置き、2枚を山札に戻す'),option('skipRamp','マナに置かない')];
  if(d.type==='manaTop')out=own.mana.filter(x=>!d.chosen.includes(x.uid)).map(x=>option('manaTop',`山札の上から${d.chosen.length+1}枚目に${card(x).name}を置く（${x.tapped?'タップ中':'アンタップ'}）`,{uid:x.uid,cardId:x.cardId}));
  if(d.type==='search'){out=[option('search','選ばずにシャッフル',{uid:null})];for(const c of own.deck.slice(0,lookCount(s,p,own.deck.length)))if(isCreature(s,c)&&!out.some(a=>a.cardId===c.cardId))out.push(option('search',`${card(c).name}を手札へ`,{uid:c.uid,cardId:c.cardId}));}
  if(d.type==='untap')out=[option('endUntap','アンタップする',{yes:true}),option('endUntap','アンタップしない',{yes:false})];
  if(d.type==='effect'){
   if(d.effect==='tapTwo'){out=[option('effect','選ばない',{targets:[]})];for(let i=0;i<d.targets.length;i++){const a=d.targets[i];out.push(option('effect',`${nameOf(s,a)}をタップ`,{targets:[a]}));for(let j=i+1;j<d.targets.length;j++){const b=d.targets[j];out.push(option('effect',`${nameOf(s,a)}・${nameOf(s,b)}をタップ`,{targets:[a,b]}));}}}
   else out=d.targets.map(t=>option('effect',`${nameOf(s,t)}を選ぶ`,{targets:[t]}));
   if(d.effect==='tapTwo'){
    const forced=new Set(d.targets.filter(t=>{
     const x=s.players[t.player].battle.find(x=>x.uid===t.uid);
     return x&&extra.forcedCreatureTarget(s,p,t.player,x);
    }).map(t=>t.uid));
    out=out.filter(a=>a.targets.filter(t=>forced.has(t.uid)).length===Math.min(forced.size,a.targets.length));
   }
   if(d.g1369Count!==undefined)out=out.filter(a=>a.targets?.length===d.g1369Count);
   if(d.optional)out.push(option('skipEffect','効果を使わない'));
  }
 }else if(s.phase==='charge'){out=(canHandMana1647(s,p)?own.hand:[]).map(c=>option('charge',`${card(c).name}をマナへ`,{uid:c.uid,cardId:c.cardId}));out.push(option('skipCharge','マナを置かずに進む'));}
 else if(s.phase==='main'){
  out=own.hand.flatMap(inst=>playFaces(card(inst)).flatMap((c,face)=>{
   if(c.g1136HandTax||c.g1240DiscardReduction||c.g2532ExtraCost)c={...c,executionUid:inst.uid};
   return canCastSpell(s,p,c)&&(c.type!=='creature'||canEnterCreature(s,p,c))&&(c.type!=='aura'||canEnterCreature(s,p,c,{origin:'hand',execution:true}))&&validMana(s,p,c)&&(!c.evolution||c.g31Evolution?.g2590BaseLimit||evolutionBases(s,p,c).length)?[option('play',`${c.name}を${c.type==='creature'?'召喚':c.type==='gear'?'ジェネレート':'使用'}`,{uid:inst.uid,cardId:inst.cardId,cost:c.g1240DiscardReduction||c.neoEvolution||c.g1362SoulShift||hasEvolutionBaseDiscount1239(s,p,c)?quotedSummonCost384(s,p,c):summonCost(s,p,c),...(freeSpell(s,p,c)?{freeSpell:freeSpellReason(s,p,c)}:{}),...(c.type==='creature'&&freeExecution2386(s,p,c)?{freeSummon:'龍素王 Q.E.D.'}:{}),...((card(inst).spellFace||card(inst).g393JWDFaces)?{face}:{})})]:[];
  }));
  for(const x of own.hand){
   const c=card(x),cost=c.g1335VividDraw;
   if(!cost||!vividRevealed1335(s,p,x)||!canCastSpell(s,p,c,'hand')||!canEnterCreature(s,p,c,{origin:'hand',execution:true}))continue;
   const payment=vividPayment2463(s,p,c);
   if(validMana(s,p,payment))out.push(option('play',c.name+'をビビッドローで召喚',{
    uid:x.uid,cardId:x.cardId,cost:summonCost(s,p,payment),alternative:'vividDraw1335'
   }));
  }
  out.push(...own.mana.filter(x=>!x.faceDown&&card(x).manaSummon&&canCastSpell(s,p,card(x),'mana')&&canEnterCreature(s,p,card(x),{origin:'mana',execution:true})&&validMana(s,p,{...card(x),summonOrigin:'mana'})&&(!card(x).evolution||card(x).g31Evolution?.g2590BaseLimit||evolutionBases(s,p,card(x)).length)).map(x=>option('play',`マナの${card(x).name}を召喚`,{uid:x.uid,cardId:x.cardId,cost:card(x).neoEvolution||hasEvolutionBaseDiscount1239(s,p,card(x))?quotedSummonCost384(s,p,{...card(x),summonOrigin:'mana'}):summonCost(s,p,{...card(x),summonOrigin:'mana'}),origin:'mana'})));
  for(const origin of['hand','grave'])for(const x of own[origin])for(const base of mugenOptions2328(s,p,x,origin))for(const discount of[0,...extra.joeDiscounts2424(s,p,x,origin)]){const c=discount?{...base,joeDiscount2424:discount}:base;if(canMugen(s,p,c,origin,[],x.uid))out.push(option('mugenStart',`${origin==='hand'?'手札':'墓地'}の${c.name}をムゲンクライム${c.mugenCrime}${discount?'＋J・O・E '+discount:''}で${c.type==='spell'?'唱える':'召喚'}`,{uid:x.uid,cardId:x.cardId,origin,...(discount?{joeDiscount2424:discount}:{}),...(c.g2328GrantedMugen?{g2328GrantedMugen:true}:{}),cost:Math.max((c.g568PaymentColors??civilizations(c)).length,summonCost(s,p,{...c,cost:Math.max(0,c.mugenCrime-discount),printedCost:c.cost,summonOrigin:origin}))}));}
  const top=visionTop1332(s,p)||kirikoTop2428(s,p);
  if(top)for(const [face,c] of playFaces(zoneCard(s,p,top,'deck')).entries()){
   if(!(visionCard1332(c,s,p)||kirikoPaidCard2428(c,s,p))||!canCastSpell(s,p,c,'deck'))continue;
   if(c.type==='creature'&&(!canEnterCreature(s,p,c,{origin:'deck',execution:true})||c.evolution&&!c.g31Evolution?.g2590BaseLimit&&!evolutionBases(s,p,c).length))continue;
   const paid=(visionPaidCard1332(c,s,p)||kirikoPaidCard2428(c,s,p))&&validMana(s,p,{...c,summonOrigin:'deck'}),free=memottaTop2360(c,s,p)&&canExecuteUnpaid(s,p,c);
   if(paid)out.push(option('play','山札の上の'+c.name+'を使用',{uid:top.uid,cardId:top.cardId,origin:'deck',face,cost:summonCost(s,p,{...c,summonOrigin:'deck'}),...(free?{requiresMethod:true}:{})}));
   if(free)out.push(option('play','山札の上の'+c.name+'をメモッタで無料召喚',{uid:top.uid,cardId:top.cardId,origin:'deck',face,cost:0,freeSummon:'メモッタ',...(paid?{requiresMethod:true}:{})}));
  }
  out.push(...extra.mainActions(s,p),...duelistActions1367(s,p));out.push(option('toAttack','攻撃へ進む'));
 }else if(s.phase==='attack'){
  const capped=oneAttackBreak814(s,p);
  const creatureAttackLocked=own.battle.some(x=>!x.sealed&&isCreature(s,x)&&effectiveCard(x,s).g720CreatureAttackLock)||s.extLimits?.some(l=>l.kind==='g1937CreatureAttackStop'&&l.player===p&&l.active!==false);
  for(const c of own.battle){
   const rule=effectiveCard(c,s),attackTargets=extra.six.attackTargets971(s,p,c);
   const freshTappedAttack=rule.g1182FreshTappedAttack&&c.entered===s.turn;
   const allowFresh=rule.g838FreshUntapped||freshTappedAttack||attackTargets.length>0;
   const woods=rule.type==='creature'&&!c.tapped&&blockerAttackFreedom1675(s,p,c);
   const canAttackNormally=canAttack(s,p,c,allowFresh,rule);
   const aura=rule.g1226PlayerAttack;
   const freedomAll=!c.tapped&&attackFreedom1739(s,p,c,false);
   const freedomPlayer=!c.tapped&&attackFreedom1739(s,p,c);
   const diamond=rule.type==='creature'&&!c.tapped&&diamondPlayerAttack1331(s,p,c);
   if(!canAttackNormally&&!diamond&&!freedomPlayer&&!(aura&&canAttack(s,p,c,allowFresh,rule,true)))continue;
   // QA43933: awakening/linking removes summoning sickness for either attack target.
   const canAttackCreaturesNormally=woods||diamondAllAttack2443(s,p,c)||c.entered<s.turn||c.g1085AwakenedTurn===s.turn||rule.g1367Super||rule.speedAttacker||isEvolution(c)||rule.machFighter;
   if(woods||diamond||freedomPlayer||!rule.noPlayerAttack&&canAttackPlayer(s,c,rule)){if(opp.shields.length&&rule.noShieldBreak){}else if(capped&&opp.shields.length&&(rule.gBreaker||rule.breaker!==undefined||rule.extraBreak))out.push(option('attack',`${card(c).name} → 相手（最大1枚ブレイク）`,{uid:c.uid,target:'player'}));else if(rule.gBreaker&&!rule.g1021WorldBreaker)out.push(option('attack',`${card(c).name} → 相手（G・ブレイカー）`,{uid:c.uid,target:'player'}));else if(opp.shields.length&&(rule.breaker!==undefined||rule.extraBreak))out.push(option('attack',`${card(c).name} → 相手（${(rule.worldBreaker||rule.g1021WorldBreaker)&&!rule.g1816InfinityBreaker?'ワールド・ブレイカー':rule.breaker==='∞'?'∞ブレイカー':Math.min(numeric(rule.breaker??1)+(rule.extraBreak||0),opp.shields.length)+'枚ブレイク'}）`,{uid:c.uid,target:'player'}));else if(opp.shields.length)for(let i=0;i<opp.shields.length;i++){const ex=!!exLifeShieldInfo(s,1-p,opp.shields[i].uid)?.active;out.push(option('attack',`${card(c).name} → シールド${i+1}${ex?'（EXライフ）':''}`,{uid:c.uid,target:'player',shield:opp.shields[i].uid,exLifeHit:ex}));}else out.push(option('attack',`${card(c).name}でダイレクトアタック`,{uid:c.uid,target:'player'}));}
   const attackUntapped=rule.attackUntapped||s.extLimits?.some(l=>l.kind==='g2292TeamUntapped'&&l.player===p&&l.turn===s.turn)||rule.g1248EntryAttackUntapped&&(c.originalEntryTurn??c.entered)===s.turn||
    extra.six.dragonAttackUntapped967(s,p,c,rule)||extra.six.allyAttackUntapped1195(s,p);
   if(canAttackNormally&&(woods||freedomAll||!creatureAttackLocked&&!rule.noCreatureAttack)&&(canAttackCreaturesNormally||rule.g838FreshUntapped||freshTappedAttack||attackTargets.length))for(const target of opp.battle.filter(x=>isCreature(s,x)&&(canAttackCreaturesNormally||rule.g838FreshUntapped&&!x.tapped||freshTappedAttack&&x.tapped||attackTargets.includes(x.uid))&&!effectiveCard(x,s).cannotBeAttacked&&(woods||freedomAll||!rule.g692AttackOnlyBlockers||effectiveCard(x,s).blocker)&&attackTargetAllowed(s,c,x)&&extra.six.fifteen.canAttackTarget(s,c,x)&&(!effectiveCard(x,s).flying||rule.flying)&&(x.tapped||attackUntapped||rule.g2217UntappedPsychic&&!!card(x).psychic||rule.g1723UntappedGod&&String(effectiveCard(x,s).race).includes('ゴッド')||extra.shieldPhoto.untappedGod1973(s,p,c,x)||attackTargets.includes(x.uid)||extra.six.attackableUntapped(s,x,rule,c)||rule.g483AttackUntappedColors?.some(color=>civilizations(effectiveCard(x,s)).includes(color))||(c.entered===s.turn&&rule.machFighter))&&(!effectiveCard(x,s).justDiver||!x.justDiverActive||extra.creatures(s,p).some(y=>effectiveCard(y,s).ignoreAttackLocks))))out.push(option('attack',`${card(c).name} → ${card(target).name}`,{uid:c.uid,target:target.uid}));
  }
  // A preference fixes the affected creatures at resolution, then uses each
  // creature's complete legal target set; it never forces an attack declaration.
  const preferences=(s.extLimits||[]).filter(l=>l.kind==='g1673PreferCreature'&&l.player===p&&l.turn===s.turn);
  if(preferences.length){
   const prefer=new Set(own.battle.filter(x=>preferences.some(l=>layers(x).some(y=>l.refs.includes(y.uid+'@'+(y.incarnation||0)))))
    .filter(x=>out.some(a=>a.kind==='attack'&&a.uid===x.uid&&a.target!=='player')).map(x=>x.uid));
   out=out.filter(a=>!(a.kind==='attack'&&a.target==='player'&&prefer.has(a.uid)));
  }
  const attackers=new Set(out.filter(a=>a.kind==='attack').map(a=>a.uid));
  for(const x of own.battle){
   const c=effectiveCard(x,s),canDeclareAttack=attackers.has(x.uid);
   if(c.g1706CrossTapOptions?.length&&canDeclareAttack&&canAttack(s,p,x)&&
      (x.entered<s.turn||c.speedAttacker||isEvolution(x))&&!(c.noPlayerAttack&&c.noCreatureAttack)&&!c.g736ForcedAttack)
    for(const g of c.g1706CrossTapOptions)out.push(option('tapAbility',
     `${c.name}の${card(g.source).name}によるタップ能力を使う`,{
      uid:x.uid,cardId:x.cardId,g1706GearUid:g.uid,g1706GearIncarnation:g.incarnation
     }));
   // Old Meteor Burn cards explicitly distinguish any own attack window from this creature's window.
   if(c.g2180Meteor&&!x.sealed&&!x.faceDown&&(x.under||[]).some(y=>layers(y).length)&&
      (c.g2180Meteor.window==='any'?own.battle.some(y=>{const r=effectiveCard(y,s);return canAttack(s,p,y)&&!(r.noPlayerAttack&&r.noCreatureAttack);}):canAttack(s,p,x)&&!(c.noPlayerAttack&&c.noCreatureAttack)))
    out.push(option('tapAbility',`${c.name}のメテオバーンを使う`,{uid:x.uid,cardId:x.cardId,g2180Meteor:true}));
   const requiresUnforcedAttack=c.g804ManaTapCost||c.g439Tap?.some(d=>d.g805AddCivilization);
   if(c.g2417AttackReady&&canAttack(s,p,x)&&(x.entered<s.turn||c.speedAttacker||isEvolution(x))&&!(c.noPlayerAttack&&c.noCreatureAttack)&&extra.six.readyVictims2417(s,p,x).length)out.push(option('tapAbility',`${c.name}：他のクリーチャーを破壊して攻撃先を広げる`,{uid:x.uid,cardId:x.cardId,g2417AttackReady:true}));
   if(c.g439Tap&&canAttack(s,p,x)&&(x.entered<s.turn||c.speedAttacker||isEvolution(x))&&!(c.noPlayerAttack&&c.noCreatureAttack)
    &&(!c.g736AttackInstead||canDeclareAttack)&&!(c.g736ForcedAttack&&canDeclareAttack)
    &&(!requiresUnforcedAttack||!c.mustAttack)&&(!c.g804ManaTapCost||own.mana.filter(y=>!y.tapped).length>=c.g804ManaTapCost))
    out.push(option('tapAbility',`${c.name}のタップ能力を使う`,{uid:x.uid,cardId:x.cardId,...(requiresUnforcedAttack?{requiresUnforcedAttack:true}:{})}));
   if(fortDrawTap1623(s,p,x)&&canAttack(s,p,x)&&(x.entered<s.turn||c.speedAttacker||isEvolution(x))&&
      !(c.noPlayerAttack&&c.noCreatureAttack)&&!(c.g736ForcedAttack&&canDeclareAttack))
    out.push(option('tapAbility',`${c.name}をタップしてカードを1枚引く`,{uid:x.uid,cardId:x.cardId,g1623FortDraw:true}));
   if(canAttack(s,p,x)&&(x.entered<s.turn||c.speedAttacker||isEvolution(x))&&
      !(c.noPlayerAttack&&c.noCreatureAttack)&&!(c.g736ForcedAttack&&canDeclareAttack))
    for(const g of grantedTapOptions1814(s,p,x))out.push(option('tapAbility',
     `${c.name}の${card(g.source).name}によるタップ能力を使う`,{
      uid:x.uid,cardId:x.cardId,g1814AuraUid:g.uid,g1814AuraIncarnation:g.incarnation
     }));
  }
  if(!out.some(a=>a.kind==='attack'&&effectiveCard(own.battle.find(c=>c.uid===a.uid),s).mustAttack))out.push(option('endTurn','ターン終了'));
 }
 out=out.filter(a=>(!['fight','dragonTap'].includes(a.kind)||extra.targetable(s,p,1-p,s.players[1-p].battle.find(x=>x.uid===(a.target||a.uid))))&&(!a.targets||a.targets.every(t=>extra.targetable(s,p,t.player,s.players[t.player].battle.find(x=>layers(x).some(y=>y.uid===t.uid))))));
 out=extra.six.variants463(s,p,extra.six.variants456(s,p,extra.utilityWater.variants(s,p,extra.history.variants(s,p,extra.viride.variants(s,p,extra.variants(s,p,extra.forceActions(s,p,out))))))).filter(a=>!['play','mugenStart'].includes(a.kind)||extra.originAllowed(s,p,a.origin||'hand'));
 for(const a of [...out]){if(a.kind!=='play'||a.alternative||a.g2386PayNormally)continue;const face=playFaces(card(a.cardId))[a.face||0];if(!freeExecution2386(s,p,face))continue;const paid={...face,g40PayNormally:true,summonOrigin:a.origin||'hand',executionUid:a.uid};if(!validMana(s,p,paid))continue;const normal={...a,g2386PayNormally:true,cost:summonCost(s,p,paid),requiresMethod:true,label:face.name+'を通常のコストで使う'};delete normal.freeSpell;delete normal.freeSummon;out.push(normal);}
 out=buzzVariants1411(s,p,out,{card,faces:playFaces,freeSpell,canPay:validMana,summonCost});
 out.push(...sinActions1432(s,p,{card,faces:playFaces,freeSpell,canCast:canCastSpell,canEnter:canEnterCreature,canPay:validMana,summonCost,effective:effectiveCard}).filter(()=>extra.originAllowed(s,p,'hand')));
 if(s.phase==='attack'){const preferred=new Set(out.filter(a=>a.kind==='attack'&&a.target==='player'&&effectiveCard(own.battle.find(x=>x.uid===a.uid),s).g2227PreferPlayer).map(a=>a.uid));out=out.filter(a=>a.kind!=='attack'||a.target==='player'||!preferred.has(a.uid));}
 const forceSmallCreatureAttack=s.phase==='attack'&&extra.shieldPhoto.forcesCreatureAttack(s,p);
 const firstCreatureTarget2315=s.phase==='attack'&&(s.g23Attacks?.[p]?.turn!==s.turn||!s.g23Attacks[p].count)&&s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g2315FirstCreatureTarget);
 const creatureTargetsRequired=s.phase==='attack'&&(firstCreatureTarget2315||s.extLimits?.some(l=>l.kind==='g2201CreatureTarget'&&l.player===p&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}))||s.extLimits?.some(l=>l.kind==='g1021CreatureAttackTarget'&&
  l.player===p&&l.active&&!spellIgnored(s,{type:'spell',cost:l.spellCost,spellSource:l.spellSource}))||
  s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1128CreatureAttackTarget&&
   effectiveCard(x,s).g1128CreatureAttackTarget&&(!effectiveCard(x,s).g2114Rev2CreatureTarget||s.players[1-p].shields.length<=2)));
 const creatureAttackGrants=s.phase==='attack'&&own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g1173AttackCreatureIfAble);
 if(s.phase==='attack'&&(creatureTargetsRequired||creatureAttackGrants||forceSmallCreatureAttack||own.battle.some(x=>!x.sealed&&!x.faceDown&&(effectiveCard(x,s).g847MustAttackCreature||extra.six.chomo2201(s,p,x)>0)))){
  // Check the available creature targets after all other attack restrictions.
  const attackers=new Set(out.filter(a=>a.kind==='attack'&&a.target!=='player').map(a=>a.uid));
  const forced=new Set(own.battle.filter(x=>attackers.has(x.uid)&&
   (forceSmallCreatureAttack&&power(x,false,s)<=6000||effectiveCard(x,s).g847MustAttackCreature||extra.six.chomo2201(s,p,x)>0)).map(x=>x.uid));
  if(forced.size)out=out.filter(a=>a.kind!=='endTurn'&&(!forced.has(a.uid)||!a.requiresUnforcedAttack&&(a.kind!=='attack'||a.target!=='player')));
  if(creatureTargetsRequired||creatureAttackGrants){
   const restricted=creatureTargetsRequired?attackers:new Set(own.battle
    .filter(x=>attackers.has(x.uid)&&effectiveCard(x,s).g1173AttackCreatureIfAble).map(x=>x.uid));
   out=out.filter(a=>a.kind!=='attack'||a.target!=='player'||!restricted.has(a.uid));
  }
 }
 if(s.phase==='attack')out=extra.six.gigaActions2264(s,p,out);
 const mizuhanome=s.phase==='attack'&&mizuhanomeSource1089(s,p);
 if(mizuhanome){
  const seen=new Set();
  out=out.flatMap(a=>{
   if(a.kind!=='attack')return [a];
   if(seen.has(a.uid))return [];
   seen.add(a.uid);
   const {label,target,shield,...action}=a;
   const targets=[...new Map(out.filter(x=>x.kind==='attack'&&x.uid===a.uid).map(x=>[x.target,x])).values()]
    .map(x=>({uid:x.uid,target:x.target,label:x.target==='player'?'プレイヤーを攻撃させる':card(opp.battle.find(y=>y.uid===x.target)).name+'を攻撃させる',
     cardId:x.target==='player'?mizuhanome.cardId:opp.battle.find(y=>y.uid===x.target)?.cardId}));
   return [{...action,label:card(own.battle.find(x=>x.uid===a.uid)).name+'で攻撃（攻撃先は相手が選択）',target:'player',g1089Targets:targets}];
  });
 }
 if(!d&&s.phase==='attack'){const attackers=new Set(out.filter(a=>a.kind==='attack').map(a=>a.uid));for(const x of dynamoDonors2135(s,p))if(attackers.has(x.uid)&&(x.entered<s.turn||effectiveCard(x,s).speedAttacker||isEvolution(x)))out.push(option('dynamo2135',card(x).name+'のダイナモを使う',{uid:x.uid,cardId:x.cardId}));}
 if(!d&&['charge','main'].includes(s.phase))
  out.push(...librarySources1829(s,p).map(x=>option('libraryDraw1829',card(x).name+'をタップして1枚引く',{uid:x.uid,cardId:x.cardId})));
 out=out.flatMap(a=>auraUseActions1811(s,p,a));
 out=out.filter(a=>{
  if(a.kind!=='play'||!a.freeSummon&&a.cost!==0)return true;
  const c=playFaces(card(a.cardId))[a.face??0];
  if(a.freeSummon==='跳次元召喚')return !needsZoneMana1359(s,p,c);
  return !(a.freeSummon||zeroManaCost1358(c,a.cost))||canExecuteUnpaid(s,p,c);
 });
 if(s.players.some(o=>o.battle.some(x=>!x.sealed&&!x.faceDown&&card(x).g1841TapLock&&isCreature(s,x)&&!abilitiesIgnored(s,x))))
  out=out.filter(a=>a.kind!=='tapAbility'||a.g2180Meteor||!own.battle.some(x=>x.uid===a.uid&&isCreature(s,x)));
 out=wargenActions2422(s,out);
 return out.map((a,i)=>({...a,...(a.kind==='play'&&typeof a.manaPermit==='string'?{label:a.label+extra.six.permitLabel450(s,p,a.manaPermit)}:{}),id:i,player:d?.player??p})).filter(a=>!(d?.g1369Resolver!==undefined&&['cancelEvolution','cancelDeploy'].includes(a.kind)));
}
function mizuhanomeSource1089(s,p){
 return s.players[1-p].battle.find(x=>card(x).g1089ChooseDefense&&!abilitiesIgnored(s,x)&&isCreature(s,x));
}
function nameOf(s,t){const seal=(s.players[t.player].seals||[]).find(x=>x.uid===t.uid);if(seal)return '裏向きの封印';const top=s.players[t.player].battle.find(x=>layers(x).some(y=>y.uid===t.uid)),x=top&&layers(top).find(x=>x.uid===t.uid);return card(x).name+(top.uid!==x.uid?'（'+card(top).name+'の下）':'');}
const evolutionFace=a=>playFaces(card(a.cardId))[a.face||0];
export function step(s,action,{manualMana=false}={}){
 const result=withCivilizationContext1363(s,()=>stepWithEffect1363(s,action,manualMana));normalizeNativeChoice1369(s);return result;
}
function stepWithEffect1363(s,action,manualMana){return withEffect(s,s.decision?.type==='effect'?(s.decision.g1369Resolver??s.decision.player):null,()=>{
 if(s.decision?.type==='deckMove1365'){const d=s.decision,opts=getLegalActions(s),a=typeof action==='number'?opts[action]:opts.find(x=>JSON.stringify(x)===JSON.stringify(action));if(!a)throw Error('選択できない行動です');const choices=[...d.deckChoices];choices[d.deckIndex]=a.choice;return executeManaMove(s,d.action,d.baseDecision,d.payments,d.randomTape,d.drawChoices,d.manualMana,choices);}
 if(s.decision?.type==='drawReplacement'){
  const d=s.decision,a=(typeof action==='number'?getLegalActions(s)[action]:getLegalActions(s).find(x=>JSON.stringify(x)===JSON.stringify(action)));if(!a)throw Error('選択できない行動です');
  if(a.kind==='bayMana2061'){d.selected=d.selected.includes(a.uid)?d.selected.filter(uid=>uid!==a.uid):[...d.selected,a.uid];return;}
  const choices=structuredClone(d.drawChoices);choices[d.drawIndex]=a.kind==='declareDraw2465'?{declare2465:a.declare}:a.kind==='lastDrawTop2462'?{...choices[d.drawIndex],topUids2462:[...(choices[d.drawIndex]?.topUids2462||[]),a.uid]}:a.kind==='lastDrawFinish2462'?{...choices[d.drawIndex],topFinish2462:true}:a.kind==='untap2459'?{untap2459:a.untap}:a.kind==='poseidonDraw2230'?{poseidonExtra2230:a.extraDraws}:a.kind==='bayFinish2061'?{bayFinish2061:true}:a.kind==='baySource2061'?{baySourceUid:a.uid}:a.kind==='baySkip2061'?{baySourceUid:d.sourceUid,baySkip2061:true}:a.kind==='bayConfirm2061'?{baySourceUid:d.sourceUid,bayMana2061:[...d.selected]}:a.kind==='vividReveal'?{reveal:a.reveal}:a.kind==='piroronDraw2450'?{replace:a.replace,sourceUid:a.sourceUid}:a.kind==='piroronBottom2450'?{...choices[d.drawIndex],bottomUids:[...(choices[d.drawIndex]?.bottomUids||[]),a.uid]}:a.kind==='replaceDraw'?{replace:a.replace,...(a.sourceUid?{sourceUid:a.sourceUid}:{})}:a.kind==='searchDraw2014'?{...choices[d.drawIndex],searchUid:a.uid}:a.kind==='returnDraw1826'?{...choices[d.drawIndex],returnUid:a.uid}:{...choices[d.drawIndex],discard:a.uid,...(a.lastor2423?{lastor2423:a.lastor2423}:{}),...(a.toMana?{discardMana:true}:{}),...(a.cardReplacement1944!==undefined?{cardReplacement1944:a.cardReplacement1944}:{})};
  return executeManaMove(s,d.action,d.baseDecision,d.payments,d.randomTape,choices,d.manualMana,d.deckChoices||[]);
 }
 if(s.decision?.type==='manaPayment'){
  const d=s.decision,opts=getLegalActions(s),a=typeof action==='number'?opts[action]:opts.find(x=>JSON.stringify(x)===JSON.stringify(action));if(!a)throw Error('選択できない行動です');
  if(a.kind==='selectMana'){d.selected=d.selected.includes(a.uid)?d.selected.filter(x=>x!==a.uid):[...d.selected,a.uid];return;}
  if(a.kind==='manaValue2020'){d.pool.find(x=>x.uid===a.uid).paymentValue=a.value;return;}
  if(a.kind==='cancelMana'){s.decision=d.baseDecision;return;}
  if(a.kind==='confirmMana')return executeManaMove(s,d.action,d.baseDecision,[...d.payments,d.pool.some(x=>x.paymentOptional2020)?{ids:[...d.selected],values2020:d.pool.filter(x=>x.paymentOptional2020).map(x=>[x.uid,x.paymentValue])}:[...d.selected]],d.randomTape,d.drawChoices||[],d.manualMana??true,d.deckChoices||[]);
 }
 if(!manualMana&&(s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&effectiveCard(x,s).g2144ManaStay))||s.g1365DeckRules||deckShuffleSources1365(s).length||s.players.some(own=>[...own.battle,...own.hand,...own.grave].some(x=>card(x).g1365DeckShuffle||card(x).g2430DeckBottom))||s.players.some(p=>p.deck.some(x=>card(x).g1335VividDraw))||
  physicalCards(s).some(x=>card(x)?.g2465HiddenDraw||card(x)?.g2463Protagonist||card(x)?.g2462LastDrawTop||card(x)?.g2144ManaStay||card(x)?.g2460Parolo||card(x)?.g2459Bell||x.g1357Copies?.length&&(effectiveCard(x,s).g2014FirstDrawSearch||effectiveCard(x,s).g2230Poseidon||effectiveCard(x,s).g2460Parolo||effectiveCard(x,s).g2462LastDrawTop||effectiveCard(x,s).g2463Protagonist)||card(x)?.g2230Poseidon||card(x)?.g2014FirstDrawSearch||card(x)?.g2061FirstDrawUntap||card(x)?.g45Babylonia||card(x)?.g1273FirstDrawReplacement||card(x)?.g1826LastDrawReturn||card(x)?.g1486ShieldForce?.g2450Piroron||card(x)?.hyper?.g1929DoubleDraw)))
  return executeManaMove(s,typeof action==='number'?getLegalActions(s)[action]:action,s.decision,[],[],[],false);
 if(manualMana)return executeManaMove(s,typeof action==='number'?getLegalActions(s)[action]:action);
 return stepCore(s,action);
 });}
function declareAttack(s,p,a){
  const source2099=s.players[p].battle.find(x=>x.uid===a.uid);
  if(!a.g2099Paid&&effectiveCard(source2099,s).g2099AttackTap2&&!diamondPlayerAttack1331(s,p,source2099)&&!attackFreedom1739(s,p,source2099)&&!blockerAttackFreedom1675(s,p,source2099)){
   extra.put(s,extra.task('g34_FukkiTap2099',p,source2099.cardId,{uid:source2099.uid,incarnation:source2099.incarnation||0,attack2099:a,selected:[]}));return;
  }
  if(!a.g2129Paid&&effectiveCard(source2099,s).g2129AttackCost&&
   !blockerAttackFreedom1675(s,p,source2099)&&!attackFreedom1739(s,p,source2099,a.target==='player')&&
   !(a.target==='player'&&diamondPlayerAttack1331(s,p,source2099))){
   extra.put(s,extra.task('g34_AttackCost2129',p,source2099.cardId,
    {uid:source2099.uid,incarnation:source2099.incarnation||0,attack2129:a}));return;
  }
  recordCombat(s,p);const c=s.players[p].battle.find(x=>x.uid===a.uid),data=effectiveCard(c,s),stopped=selfTriggersStopped(s,p);s.attack={attacker:a.uid,target:a.target,g2355OriginalTarget:a.target,shield:a.shield,stage:'effects'};extra.six.gigaDeclared2264(s,p,c,a.target);if(power(c,true,s)>=12000)(s.g16BigAttack??={})[p]=s.turn;tapCard(s,p,c);
  const defender=s.players[1-p].battle.find(x=>x.uid===a.target&&card(x).g1155BounceAfterAttacked);
  if(defender&&effectiveCard(defender,s).g1155BounceAfterAttacked)
   s.attack.g1155AttackedSource={controller:1-p,source:defender.cardId};
  const startOfAttackEffects=s.pendingEffects?.length??0;
  extra.attackStart(s,p,c);extra.attackTriggers(s,p,c);auraEvent1434(s,p,c,'g1434HostAttack');
  for(const weapon of s.players[p].battle)if(weapon.weaponTo?.uid===c.uid&&weapon.weaponTo.incarnation===(c.incarnation||0)&&!abilitiesIgnored(s,weapon)&&card(weapon).g1480HostAttack)enqueueEffect(s,p,{uid:weapon.uid,incarnation:weapon.incarnation||0,source:weapon.cardId,effect:'extended',task:extra.task('g34_Sequence',p,weapon.cardId,{uid:weapon.uid,incarnation:weapon.incarnation||0,defs:card(weapon).g1480HostAttack})});
  auraHandAttack1437(s,p,c);log(s,p,'attack',a.label,{cardId:c.cardId});
  s.attackDeclarations=[...s.players[p].hand,...s.players[p].mana.filter(x=>card(x).ddd?.fromMana),...s.players[p].grave.filter(x=>card(x).ddd?.fromGrave&&canMoveZone(s,p,'grave'))].filter(x=>dddPayment(s,p,card(x))).map(x=>x.uid);
  for(const effect of ['attackDragonReveal','attackJudge','deployMulticolor7','attackExecuteHand'])if(data[effect]||(effect==='deployMulticolor7'&&data.effect===effect)){if(stopped)log(s,p,'triggerPrevented',`${data.name}自身の攻撃時能力はGGによりトリガーしない`,{cardId:data.id});else enqueueEffect(s,p,{uid:c.uid,source:data.id,effect:effect==='deployMulticolor7'?'deploy':effect,...(effect==='attackJudge'&&data.attackJudge==='draw'?{judgeDraw880:true}:{})});}
  const doubled=c.g34Grants?.some(grant=>grant.g1083Training&&activeTurnGrant(s,grant))||
   s.players[p].battle.some(x=>card(x).hyper?.g1231DoubleAttack&&x.hyperActive&&effectiveCard(x,s).g1231DoubleAttack);
  if(doubled){
   const sources=[c.cardId,...(c.godLinks||[]).map(part=>part.cardId)];
   const triggered=(s.pendingEffects||[]).slice(startOfAttackEffects);
   for(const effect of triggered)if(effect.player===p&&effect.uid===c.uid&&sources.includes(effect.source))
    enqueueEffect(s,p,structuredClone(effect));
  }
 }
// Apollo's choose-time instruction is not a triggered ability. Resolve it before
// the selected action, using the actual chooser and normal mana-grave replacements.
function choosingMana2471(s,chooser,a,d){
 if(a.kind==='attack')return;
 const value=a.kind==='extended'?d?.choices?.[a.choice]?.value:null;
 const ids=new Set([...(a.targets||[]).map(x=>x.uid),...(['effect','fight','dragonTap','replaceSkullMoon1332'].includes(a.kind)?[a.target||a.uid]:[]),...(typeof value==='string'?[value]:value?.uid?[value.uid]:[])]);
 if(!ids.size)return;
 const sources=s.players[1-chooser].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&[x,...(x.godLinks||[]),...(x.psychicLinks||[])].some(part=>ids.has(part.uid))&&effectiveCard(x,s).g2471ChooseMana);
 for(const source of sources){
  if(!canMoveZone(s,chooser,'mana'))continue;
  const own=s.players[chooser],cards=[...own.mana];
  for(const x of cards)markCarolFromMana(s,chooser,x);
  own.mana=[];
  for(const x of cards)clearBattleState(x,'grave');
  withEffect(s,1-chooser,()=>withAbilitySource(s,source.cardId,()=>{
   for(const owner of [chooser,1-chooser])addZone(s,owner,'grave',...cards.filter(x=>(x.cardOwner??chooser)===owner));
  },1-chooser,1-chooser,{uid:source.uid,incarnation:source.incarnation||0}));
  log(s,chooser,'chosenMana2471',card(source).name+'を選ぶ時、マナ'+cards.length+'枚を墓地へ置く',{cardId:source.cardId});
 }
}
function stepCore(s,action){return withCivilizationContext1363(s,()=>applyStepCore1363(s,action));}
function applyStepCore1363(s,action){
 trackManaOrigins1653(s,(owner,before)=>{
  const c=card(before),defs=c.g2089GraveLeave;
  if(defs)enqueueEffect(s,owner,{uid:before.uid,incarnation:before.incarnation||0,source:c.id,effect:'extended',task:extra.task('g34_Sequence',owner,c.id,{uid:before.uid,incarnation:before.incarnation||0,defs})});
 });
 for(const own of s.players){for(const x of own.deck)if(card(x.cardId)?.g1550DeckGrave)x.g1550Origin='deck';for(const x of own.hand)if(card(x.cardId)?.g1550EnemyTurnHandGrave)x.g1550Origin='hand';}
 if(s.g1365DeckRules)s.g1365DeckOrigins??={};trackDeckOrigins1365(s);
 const opts=getLegalActions(s);let a=typeof action==='number'?opts[action]:opts.find(x=>JSON.stringify(x)===JSON.stringify(action));
 // Only the declared number may differ from a legal template; all other fields stay validated.
 if(!a&&s.decision?.task?.op==='g9Number'&&(action?.number==='∞'||Number.isSafeInteger(action?.number)&&action.number>=(s.decision.task.minNumber??0))){const template=opts.find(x=>JSON.stringify({...x,number:action.number})===JSON.stringify(action));if(template)a={...template,number:action.number};}
 if(!a)throw Error('選択できない行動です');
 const manaBefore=manaSnapshot(s),graveBefore=graveSnapshot1300(s);graveHistory1300.set(s,graveBefore);const d=s.decision,p=d?.g1369Resolver??a.player;s.actions++;choosingMana2471(s,a.player,a,d);extra.combat.selected(s,a.player,a,d);extra.original.selected(s,a.player,a,d);extra.phoenix.selected(s,a.player,a,d);extra.six.fifteen.selected(s,a.player,a,d);extra.six.selected447(s,a.player,a,d);extra.abyss.selected(s,a.player,a,d);
 if(a.kind==='dynamo2135')beginDynamo2135(s,p,a.uid,d?.type==='dynamo2135'?d.stage:undefined);
 if(a.kind==='passDynamo2135')openDynamoWindow2135(s,d.stage+1);
 if(a.kind==='dynamoTarget2135')donateDynamo2135(s,p,a.uid,d);
 if(a.kind==='dynamoNoTarget2135'){if(d.window!==undefined)openDynamoWindow2135(s,d.window);else s.decision=null;}
 if(a.kind==='chooseShieldStay1352'){
  const context=d.context,choices={...context.choices,[d.uid]:a.choice};s.decision=null;
  if(context.kind==='allDelete')allDelete1347(s,context.caster,context.spell,choices);
  else if(context.kind==='physicalBottom2593')physicalBottom2593(s,context.caster,context.spell,context.refs,choices);
  else{
   const moved=moveShields535(s,p,context.uids,context.to,
    {...context.options,zaha1352:{source:d.source,choices}});
   if(context.follow&&!deferShieldMove1352(s,context.follow))
    extra.put(s,{...context.follow,g1352Moved:moved.map(x=>x.uid)});
  }
 }
 if(a.kind==='shieldChoiceOffer2108'){
  const base=d.base;s.decision=a.yes?{...base,player:d.player,task:{...base.task,g2108Chooser:d.player},choices:base.choices.map(o=>({...o,score:o.score?-o.score:0}))}:{...base,task:{...base.task,g2108Chooser:base.player}};
 }
 if(a.kind==='shieldChoiceCount2108'){
  const base=d.base;s.decision=null;
  if(!a.n)extra.step(s,{kind:'extended',choice:d.skip},base);
  else s.decision=replaceShieldChoice2108(s,{...base,task:{...base.task,g2108FixedCount:true,optional:false,n:(base.task.selected?.length||0)+a.n},choices:base.choices.filter(o=>o.value!==null)});
 }
 if(a.kind==='battleChoiceKind1369'){
  const base=d.base;s.decision=null;const choices=base.choices.filter(o=>{const x=choiceCard1369(s,o.value);return x&&isCreature(s,x)===a.creature;});s.decision=replaceExtendedChoice1369(s,{...base,choices});
 }
 if(a.kind==='battleChoiceZone1369'){
  const base=d.base;s.decision=null;
  if(a.zone==='cancel')extra.step(s,{kind:'extended',choice:d.cancel},base);
  else {const choices=base.choices.filter(o=>{return choiceZone1369(s,o.value)===a.zone;});s.decision=replaceExtendedChoice1369(s,{...base,choices});}
 }
 if(a.kind==='battleChoiceCount1369'){
  const base=d.base;s.decision=null;
  if(!a.n){if(base.type==='extended')extra.step(s,{kind:'extended',choice:d.skip},base);}
  else if(base.type==='extended'){const task={...base.task,g1369ChosenCount:a.n,...(base.task.op==='g34_Select'?{n:(base.task.selected?.length||0)+a.n,optional:false}:{})};s.decision=replaceExtendedChoice1369(s,{...base,task,choices:base.choices.filter(o=>o.value!==null)});}
  else s.decision={...base,player:d.chooser,g1369Resolver:base.player,optional:false,g1369Count:a.n};
 }
 if(a.kind==='duelist1367'){const host=s.players[p].battle.find(x=>x.uid===a.host);(s.once??={})['duelist1367:'+host.uid+'@'+(host.incarnation||0)]=s.turn;playCard(s,p,a.uid,true,null,0,null,'extra','デュエリスト：'+duelistRace1367(effectiveCard(host,s)));}
 if(a.kind==='linkDuelmate1367'){s.decision=null;linkStein1367(s,p,a.uids);}
 if(a.kind==='attachAura1352'){
  const pending=s.aura1352,host=ownCardForRow(s,{player:p,uid:a.uid});
  s.decision=null;delete s.aura1352;attachAura1352(s,p,pending.inst,host,pending.origin,pending);
 }
 if(a.kind==='grAura1352'){
  s.decision=null;if(card(s.aura1352.inst).g2366Giga)extra.put(s,extra.task('g34_GigaRun2366',p,s.aura1352.inst.cardId,{uid:s.aura1352.inst.uid,mode:'giga',left:2,newHosts:[]}));else{s.aura1352.grUid=s.players[p].gr[0].uid;grSummon(s,p);}
 }
 if(a.kind==='silent496'){const x=s.players[p].battle.find(c=>c.uid===d.uid),state=s.startStep;if(!state||state.stage!=='silent496'||!x||!canSilent496(s,x))throw Error('サイレントスキルを使えない状態です');if(a.yes)state.chosen.push({uid:x.uid,incarnation:x.incarnation||0,source:x.cardId,defs:structuredClone(effectiveCard(x,s).g496Silent)});state.remaining.shift();s.decision=null;log(s,p,'ability',card(x).name+(a.yes?'：アンタップせずサイレントスキルを使う':'：サイレントスキルを使わずアンタップする'),{cardId:x.cardId});}
 if(a.kind==='psychicUnlink'){
  const row=s.leaving.rows.find(r=>r.player===(d.owner??p)&&r.uid===d.uid);
  if(d.stage==='continue')row.psychicContinue=a.uid;
  else if(d.stage==='attachment')(row.psychicAttachments??={})[d.attachment]=a.uid;
  else row.psychicUnlink=a.uid;
  s.decision=null;
 }
 if(a.kind==='victoryLink1356'){
  const own=s.players[p],parts=d.groups[a.choice].map(uid=>own.battle.find(x=>x.uid===uid));
  s.decision=null;
  resolveVictoryLink1356(s,p,parts,own.battle.find(x=>x.uid===d.entry));
 }
 if(a.kind==='godLeave'){s.leaving.rows.find(r=>r.player===p&&r.uid===d.uid).godPart=a.uid;s.decision=null;}
 if(a.kind==='entryReplacement1364'){
  const queue=d.entries==='pending'?s.pendingEffects:s.triggers.entries,e=queue.find(row=>row.effectId===d.effectId);
  applyEntryReplacement1364(s,queue,e,d.options[a.choice]);
  s.decision=null;
  if(s.g2591VulcanCosts?.length&&!queue.some(x=>x.g1364EntryReplacement))flushVulcanCosts2591(s);
 }
 if(a.kind==='extended')extra.step(s,a,d);
 if(a.kind==='g1088Kent'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'g1088Kent',...a.choice};s.decision=null;}
 if(a.kind==='g393JWD'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);row.plan={kind:'g393JWD',...a.choice};s.decision=null;}
 if(a.kind==='g47Replace'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===(d.owner??p));s.decision=null;extra.seed.beginReplacement(s,row,a.choice);}
 if(a.kind==='replaceBattleHand2085'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===d.owner).plan={kind:'omega'};s.decision=null;}
 if(a.kind==='replaceBattleTap1682'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===d.owner).plan={kind:'battleTap1682'};
  s.decision=null;
 }
 if(a.kind==='replaceBattleBottom1190'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===d.owner).plan={kind:'battleBottom1190'};
  s.decision=null;
 }
 if(a.kind==='g47Decline'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===d.owner);row.g47StratoDeclined=true;if(d.ownerPassed)row.plan={kind:'leave'};s.decision=null;}
 if(a.kind==='g49Replace'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'g49',...a.choice};s.decision=null;}
 if(a.kind==='pandora')extra.pandora(s,p,a);
 if(a.kind==='crossGear')extra.crossAction(s,p,a);
 if(a.kind==='hyper')extra.hyper(s,p,a.uid);
 if(a.kind==='replacePsychicAwaken2021'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'psychicAwaken2021'};s.decision=null;}
 if(a.kind==='replacePsychicGear2546'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'psychicGear2546'};s.decision=null;}
 if(a.kind==='replaceEvasion2385'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'evasion2385'};s.decision=null;}
 if(a.kind==='replacePsychicRelease'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'psychicRelease'};s.decision=null;}
 if(a.kind==='replaceKappa1603')s.decision={type:'kappaMana1603',player:p,uid:d.uid,mandatory:d.mandatory,chosen:[]};
 if(a.kind==='cancelKappaMana1603')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='chooseKappaMana1603'){
  const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),available=kappaMana1603(s,row);
  const chosen=[...d.chosen,a.uid];
  if(chosen.length===3&&chosen.every(uid=>available.some(x=>x.uid===uid))&&new Set(chosen).size===3){
   row.plan={kind:'kappa1603',cards:chosen};s.decision=null;
  }else d.chosen=chosen;
 }
 if(a.kind==='replaceMaster2455'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'master2455'};s.decision=null;}
 if(a.kind==='masterParity2455'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);row.plan.parity=a.parity;s.decision=null;beginMaster2455(s,row);}
 if(a.kind==='masterOrder2455'){const row=s.leaving.rows.find(x=>x.uid===a.uid&&x.player===p);s.decision=null;beginMaster2455(s,row);}
 if(a.kind==='masterCost2455'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===(d.owner??p));s.decision=null;finishMaster2455(s,row,numeric(a.cost));}
 if(a.kind==='replaceStay577'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'stay577'};s.decision=null;}
 if(a.kind==='replaceDesperado2028'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'desperado2028'};s.decision=null;}
 if(a.kind==='replaceUnderGrave1773'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'gneo',toGrave:true};s.decision=null;}
 if(['replaceEx','replaceGneo','replaceStar','replaceEscape','allowLeave'].includes(a.kind)){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);row.plan=a.kind==='replaceEx'?{kind:'ex',shield:a.shield}:a.kind==='replaceGneo'?{kind:'gneo'}:a.kind==='replaceStar'?{kind:'star'}:a.kind==='replaceEscape'?{kind:'escape',shield:a.shield}:{kind:'leave'};s.decision=null;}
 if(a.kind==='handSave1157'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'handSave1157',uid:a.uid};s.decision=null;}
 if(a.kind==='orderAuraGroups1807'){
  const chosen=[...d.chosen,a.uid],rest=d.groups.filter(uid=>!chosen.includes(uid));
  if(rest.length<=1){(s.leaving.auraOrder1807??={})[p]=[...chosen,...rest];s.decision=null;}else d.chosen=chosen;
 }
 if(a.kind==='replaceAuraStay1807'){
  const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),host=ownCardForRow(s,row);
  if(a.n===1){const aura=attachedAuras1352(s,p,host).find(x=>x.uid===a.auraUid);row.plan={kind:'auraStay1807',to:a.to,cards:[{uid:aura.uid,incarnation:aura.incarnation||0}]};s.decision=null;}
  else s.decision={type:'auraPayment1807',player:p,uid:host.uid,incarnation:host.incarnation||0,mandatory:d.mandatory,to:a.to,n:a.n,source:a.source,chosen:[]};
 }
 if(a.kind==='cancelAuraPayment1807')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='chooseAuraPayment1807'){
  const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),chosen=[...d.chosen,{uid:a.uid,incarnation:a.incarnation}];
  if(chosen.length===d.n){row.plan={kind:'auraStay1807',to:d.to,cards:chosen};s.decision=null;}else d.chosen=chosen;
 }
 if(a.kind==='replaceKaiser2407')s.decision={type:'underPayment2275',player:p,uid:d.uid,mandatory:d.mandatory,chosen:[],source2407:a.source2407};
 if(a.kind==='replaceUnderStay2275')s.decision={type:'underPayment2275',player:p,uid:d.uid,mandatory:d.mandatory,chosen:[]};
 if(a.kind==='cancelUnderPayment2275')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='chooseUnderPayment2275'){
  const row=s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p),chosen=[...d.chosen,{uid:a.uid,incarnation:a.incarnation}];
  if(chosen.length===(d.source2407?2:3)){row.plan={kind:'underStay2275',cards:chosen,...(d.source2407?{source2407:d.source2407}:{})};s.decision=null;}else d.chosen=chosen;
 }
 if(a.kind==='replaceMeteor1741'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'meteor1741',uid:a.uid,incarnation:a.incarnation};s.decision=null;}
 if(a.kind==='orderUnderNeo1802'){
  const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===d.owner);
  (row.plan.order1802??=[]).push(a.uid);s.decision=null;
 }
 if(a.kind==='replaceUnderNeo1661'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'underNeo1661',uid:a.uid,incarnation:a.incarnation};s.decision=null;}
 if(a.kind==='replaceBattlePairMana2432'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'battlePairMana2432'};s.decision=null;}
 if(a.kind==='returnDiscard1156'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'returnDiscard1156'};s.decision=null;}
 if(a.kind==='discardReturn2438'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'discardReturn2438',handUid:a.handUid};s.decision=null;}
 if(a.kind==='handReturnOrder2438'){const batch=s.leaving,row=batch.rows.find(r=>r.player===p&&r.uid===a.uid);batch.g2438Current={player:p,uid:row.uid};batch.rows=[row,...batch.rows.filter(r=>r!==row)];s.decision=null;}
 if(a.kind==='replaceOmega'||a.kind==='replaceMuku'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan=a.kind==='replaceOmega'?{kind:'omega',...(a.allyLeaveHand?{allyLeaveHand:true}:{})}:{kind:'g34Stay',key:a.key};s.decision=null;}
 if(a.kind==='replaceDokindam1276'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'dokindam1276'};
  s.decision=null;
 }
 if(a.kind==='replaceFinalForbiddenCore'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'finalForbiddenCore',cores:a.cores,shield:a.shield};s.decision=null;
 }
 if(a.kind==='shieldOrder2594'){d.chosen.push(a.uid);if(d.chosen.length===d.refs.length){s.leaving.g2594Order=d.chosen;s.decision=null;}}
 if(a.kind==='raceMillOrder2102'){d.chosen.push(a.uid);if(d.chosen.length===d.uids.length){(s.leaving.raceMillOrder2102??={})[p]=d.chosen;s.decision=null;}}
 if(a.kind==='replaceRaceMill2102'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'raceMill2102',source:a.source,races:a.races,...(a.defs?{defs:a.defs}:{})};s.decision=null;}
 if(a.kind==='replaceMillStay1351'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'millStay1351'};s.decision=null;}
 if(a.kind==='replaceTakonchu1274'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'takonchu1274'};
  s.decision=null;
 }
 if(a.kind==='replaceGraveBottom1202')s.decision={type:'graveBottomStay1202',player:p,uid:d.uid,n:a.n??s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).g1202GraveBottomStay,...(a.g2534Provider?{g2534Provider:a.g2534Provider,g2534Refs:[]}:{}),g2011GraveShuffle:!!a.g2011GraveShuffle,g1689Shuffle:!!a.g1689Shuffle,g1969HandShuffle:!!a.g1969HandShuffle,g2284GraveHandStay:!!a.g2284GraveHandStay,...(a.g2363ManaBottom?{g2363ManaBottom:true}:{}),...(a.g2236SkullStay?{g2236SkullStay:true}:{}),selected:[],mandatory:d.mandatory};
 if(a.kind==='graveBottomStayCancel1202')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='graveBottomStayPick1202'){
  const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);
  if(!validProvider2534(s,row,d.g2534Provider,d.g2534Refs||[])){s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};return;}
  if(d.g2534Provider){const card=s.players[p].grave.find(x=>x.uid===a.uid);if(!card)return;d.g2534Refs.push({uid:card.uid,serial:card.zoneSerial||0});}
  d.selected.push(a.uid);
  if(d.selected.length===(d.n??row.g1202GraveBottomStay)){
   if(d.g2534Provider?.once)(s.once??={})[d.g2534Provider.key]=s.turn;
   row.plan={kind:'graveBottomStay1202',cards:d.selected,...(d.g2534Provider?{g2534Provider:d.g2534Provider}:{}),...(d.g2363ManaBottom?{g2363ManaBottom:true}:{}),...(d.g2284GraveHandStay?{g2284GraveHandStay:true}:{}),...(d.g2011GraveShuffle?{g2011GraveShuffle:true}:{}),...(d.g1689Shuffle?{g1689Shuffle:true}:{}),...(d.g1969HandShuffle?{g1969HandShuffle:true}:{})};s.decision=null;
  }
 }
 if(a.kind==='replaceEver')s.decision={type:'everShields',player:p,uid:d.uid,chosen:[],mandatory:d.mandatory};
 if(a.kind==='everShield'){d.chosen.push(a.shield);if(d.chosen.length===2){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'ever',shields:d.chosen};s.decision=null;}}
 if(a.kind==='cancelEverShields')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='replaceBuddhi2442'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'buddhi2442',uid:a.uid};s.decision=null;}
 if(a.kind==='replaceHandStay2133'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'jashin',cards:[a.uid],source:a.cardId};s.decision=null;}
 if(a.kind==='replaceJashin')s.decision={type:'leaveHand',player:p,uid:d.uid,chosen:[]};
 if(a.kind==='leaveHand'){
  const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);
  d.chosen.push(a.uid);if(d.chosen.length===leaveDiscardCount(row)){row.plan={kind:'jashin',cards:d.chosen};s.decision=null;}
 }
 if(a.kind==='cancelLeaveHand')s.decision=null;
 if(a.kind==='replaceShieldFace'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'g33',uid:a.shieldCard};s.decision=null;}
 if(a.kind==='replaceSavak'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'savak',uid:a.shieldCard,owner:a.owner};s.decision=null;}
 if(a.kind==='replaceSeedStay2472')s.decision={type:'seedPayment2472',player:p,uid:d.uid,mandatory:d.mandatory,source2472:a.source2472,chosen:[]};
 if(a.kind==='cancelSeedPayment2472')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='chooseSeedPayment2472'){
  const row=s.leaving.rows.find(r=>r.player===p&&r.uid===d.uid),chosen=[...d.chosen,{uid:a.uid,incarnation:a.incarnation}];
  if(chosen.length===2){row.plan={kind:'seedStay2472',cards:chosen,source2472:d.source2472};s.decision=null;}else d.chosen=chosen;
 }
 if(a.kind==='replaceGreatGate2470')s.decision={type:'leaveGreatGate2470',player:p,uid:d.uid,mandatory:d.mandatory,chosen:[],title:'G・L・ゲート：戻すカードを好きな数選ぶ（0枚も可）'};
 if(a.kind==='chooseGreatGate2470')d.chosen.push(a.uid);
 if(a.kind==='finishGreatGate2470'){s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p).plan={kind:'lGate955',recoveries:d.chosen,g2470GreatGate:true};s.decision=null;}
 if(a.kind==='cancelGreatGate2470')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='replaceLGate955'){
  const row=s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p);
  if(lGateOptions955(s,row,a.uid).length){
   s.decision={type:'leaveLGate957',player:p,uid:d.uid,mandatory:d.mandatory,recovery:a.uid,
    title:'L・ゲートでもう1体戻すか選ぶ'};
  }else{
   row.plan={kind:'lGate955',recovery:a.uid};
   s.decision=null;
  }
 }
 if(a.kind==='replaceLGateSecond957'||a.kind==='finishLGate957'){
  const row=s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p);
  row.plan=a.kind==='replaceLGateSecond957'?{kind:'lGate955',recoveries:[d.recovery,a.uid]}:
   {kind:'lGate955',recovery:d.recovery};
  s.decision=null;
 }
 if(a.kind==='cancelLGate957')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='replaceDeckTop846'){
  s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p).plan={kind:'deckTop846'};
  s.decision=null;
 }
 if(a.kind==='replaceShield842'){
  s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p).plan=a.shield?
   {kind:'shieldAttach1299',shield:a.shield}:{kind:'shield842',...(a.vulpKey?{key:a.vulpKey}:{})};
  s.decision=null;
 }
 if(a.kind==='replaceShuffle731'){
  s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p).plan={kind:'shuffle731'};
  s.decision=null;
 }
 if(a.kind==='replaceHawk'){s.leaving.rows.find(r=>r.uid===d.uid&&r.player===p).plan={kind:'hawk'};s.decision=null;advanceLeaving(s);}
 if(a.kind==='replaceNingyo'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'ningyo'};s.decision=null;}
 if(a.kind==='replaceUra')extra.beginUra(s,p,d.uid,'leave');
 if(a.kind==='replaceOni')extra.beginOni(s,p,d.uid,'leave');
 if(a.kind==='replaceYamata'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'yamata',...(a.tapped?{tapped:true}:{}),...(a.faceDown?{faceDown:true}:{}),...(a.key?{key:a.key}:{})};s.decision=null;}
 if(a.kind==='replaceUncross2555'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'uncross2555',gear:a.gear};s.decision=null;}
 if(a.kind==='replaceUltra'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'ultra',uid:a.uid,...(a.g2365Flip?{g2365Flip:true}:{}),...(a.to?{to:a.to}:{}),...(a.g1723Recover?{g1723Recover:true,source:a.source}:{})};s.decision=null;}
 if(a.kind==='replaceHunter1138'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'ultra',uid:a.uid,key:a.key};s.decision=null;
 }
 if(a.kind==='replaceSkullMoon1332'){
  s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'ultra',uid:a.uid,player:1-p};
  s.decision=null;
 }
 if(a.kind==='replaceAter'){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p),host=ownCardForRow(s,row);row.plan={kind:'ater',uid:a.uid,...(effectiveCard(host,s).g2526OnceAter?{g2526OnceKey:aterOnceKey2526(p,host)}:{})};s.decision=null;}
 if(a.kind==='replaceFuuta1677'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'mana',mana:[a.uid]};s.decision=null;}
 if(a.kind==='replaceArctic1677'){s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p).plan={kind:'g1677Tap',uid:a.uid,incarnation:a.incarnation};s.decision=null;}
 if(a.kind==='replaceSoulMana2245')s.decision={type:'leaveMana',player:p,uid:d.uid,chosen:[],mandatory:d.mandatory,count:2,soulMana2245:true};
 if(a.kind==='replaceMana')s.decision={type:'leaveMana',player:p,uid:d.uid,chosen:[],mandatory:d.mandatory,...(a.count?{count:a.count}:{})};
 if(a.kind==='leaveMana'){d.chosen.push(a.uid);if(d.chosen.length===(d.count??3)){const row=s.leaving.rows.find(x=>x.uid===d.uid&&x.player===p);row.plan={kind:'mana',mana:[...d.chosen],...(row.g2535ManaGuardName?{g2535OwnerGrave:true}:{}),...(row.g2066ManaCounts||d.soulMana2245||row.g2535ManaGuardName?{g2066Replacement:true}:{}),...(d.soulMana2245?{g2245SoulGaldas:true}:{})};s.decision=null;}}
 if(a.kind==='cancelLeaveMana')s.decision={type:'leaveReplace',player:p,uid:d.uid,mandatory:d.mandatory};
 if(a.kind==='deploy'){const c=card(a.cardId);if(c.evolution||c.neoEvolution)s.decision={type:'deployEvolution',player:p,uid:a.uid,source:c.id,origin:a.origin};else{s.decision=null;deployCreature(s,p,a.uid,a.origin);}}
 if(a.kind==='deployEvolve'){s.decision=null;deployCreature(s,p,a.uid,a.origin,a.baseUid);}
 if(a.kind==='cancelDeploy')s.decision={type:'deploy',player:p};
 if(a.kind==='skipDeploy')s.decision=null;
 if(a.kind==='mugenStart')s.decision={type:'mugen',player:p,uid:a.uid,source:a.cardId,origin:a.origin,chosen:[],...(a.joeDiscount2424?{joeDiscount2424:a.joeDiscount2424}:{}),...(a.g2328GrantedMugen?{g2328GrantedMugen:true}:{})};
 if(a.kind==='mugenTap'){const c=mugenDeclaration2328(d);d.chosen.push(a.uid);if(d.chosen.length===c.mugenCrime){s.decision=null;if(d.joeDiscount2424)extra.markJoe2424(s,p,s.players[p][d.origin].find(x=>x.uid===d.uid),d.joeDiscount2424);log(s,p,'mugenCrime',`${card(d.source).name}をムゲンクライム${c.mugenCrime}で召喚`,{cardId:d.source});playCard(s,p,d.uid,false,null,0,{cost:Math.max(0,c.mugenCrime-(d.joeDiscount2424||0)),g976TapPayment:d.chosen,...(d.g2328GrantedMugen?{g568PaymentColors:['闇']}:{})},d.origin,'ムゲンクライム');}}
 if(a.kind==='cancelMugen')s.decision=null;
 if(a.kind==='infinityCount'){
  const context=s.breakContext,source=context&&s.players[p].battle.find(x=>x.uid===context.sourceUid&&(x.incarnation||0)===context.incarnation);
  const n=Math.min(extra.six.creatureBreakCount1342(s,p,source,a.n),s.players[d.defender].shields.length,d.max??Infinity);
  if(!n)s.breakContext=null;
  s.decision=n?{type:'infinityShields',player:p,defender:d.defender,count:n,chosen:[]}:null;
  if(n&&shieldChoiceRule2108(s,p,d.defender)){s.decision=null;extra.put(s,extra.task('g21BreakChoose',p,context.source,{n,selected:[],g1636AttackBreak:true}));}
  else if(n&&extra.six.defenderShieldChoice1659(s,d.defender,context)){s.decision=null;extra.put(s,extra.task('g34_DefenderBreak1659',d.defender,context.source,{n,selected:[]}));}
 }
 if(a.kind==='infinityShield'){d.chosen.push(a.shield);if(d.chosen.length===d.count){s.decision=null;breakShields(s,d.defender,d.chosen);}}
 if(a.kind==='charge'){if(!canHandMana1647(s,p))return;const c=remove(s.players[p].hand,a.uid);c.tapped=manaCivilizations(card(c)).length>1;addZone(s,s.players[p],'mana',c);extra.handMana(s,p,c);s.metrics[p].charges++;s.phase='main';log(s,p,'charge',`${card(c).name}をマナへ`,{cardId:c.cardId});}
 if(a.kind==='skipCharge'){s.phase='main';log(s,p,'skip','マナチャージを省略');}
 if(a.kind==='libraryDraw1829'&&['charge','main'].includes(s.phase))activateLibrary1829(s,p,a.uid);
 if(a.kind==='galaxyShield')extra.photo167.galaxy(s,p,a);
 if(a.kind==='play'&&a.auraHost1811!==undefined){playCard(s,p,a.uid,false,null,a.face||0,{g1811AuraHost:a.auraHost1811,...(a.g2252CSReduction?{g2252CSReduction:true}:{})},a.origin||'hand','オーラ使用',!!a.ownGraveCast,a.manaPermit,a.snowReducers,null,a.magicReducers,a.g7Payment,a.g18Reducers??null,a.g26Reducers??null,a.g42Reduction??null,a.g456Reduction??null,a.g463Reduction??null,a.g464Reducers??null);}
 else if(a.kind==='play'&&a.alternative==='sin1432'){
  const c=playFaces(card(a.cardId))[a.face||0];
  playCard(s,p,a.uid,false,null,a.face||0,{g39Reduction:sinReduction1432(s,p,c,{card,faces:playFaces}),g1432SinPaid:true},'hand','無月の大罪');
 }
 else if(a.kind==='play'&&a.alternative==='buzzRenda1411'){
  if(evolutionFace(a).evolution||evolutionFace(a).neoEvolution)s.decision={type:'evolution',player:p,uid:a.uid,source:a.cardId,playAction:a};
  else playCard(s,p,a.uid,false,null,a.face||0,{g1411BuzzN:a.g1411BuzzN},a.origin||'hand','バズレンダ',!!a.ownGraveCast,a.manaPermit,a.snowReducers,null,a.magicReducers,a.g7Payment,a.g18Reducers??null,a.g26Reducers??null,a.g42Reduction??null,a.g456Reduction??null,a.g463Reduction??null,a.g464Reducers??null);
 }
 else if(a.kind==='play'&&a.alternative==='vividDraw1335'){
  const c=card(a.cardId);
  const payment={cost:c.g1335VividDraw,g2463Vivid:true,
   ...(a.g456Reduction===undefined?{}:{g456Reduction:a.g456Reduction}),
   ...(a.g463Reduction===undefined?{}:{g463Reduction:a.g463Reduction})};
  playCard(s,p,a.uid,false,null,0,payment,'hand','ビビッドロー');
 }
 else if(a.kind==='play'&&a.alternative==='joe'&&(evolutionFace(a).evolution||evolutionFace(a).neoEvolution))s.decision={type:'evolution',player:p,uid:a.uid,source:a.cardId,playAction:a};
 else if(a.kind==='play'&&a.g2386PayNormally){const c=evolutionFace(a);if((c.evolution||c.neoEvolution)&&!extra.phoenix.complex(s,p,c))s.decision={type:'evolution',player:p,uid:a.uid,source:a.cardId,playAction:a};else playCard(s,p,a.uid,false,null,a.face||0,{g40PayNormally:true},a.origin||'hand','通常コスト',!!a.ownGraveCast,a.manaPermit);}
 else if(a.kind==='play'){if(evolutionFace(a).g45MDeck&&!a.alternative)playCard(s,p,a.uid,!!a.freeSummon,null,a.face||0,null,a.origin||'hand',a.freeSummon||'S・トリガー',!!a.ownGraveCast,a.manaPermit,a.snowReducers,null,a.magicReducers,a.g7Payment,a.g18Reducers??null,a.g26Reducers??null,a.g42Reduction??null,a.g456Reduction??null,a.g463Reduction??null,a.g464Reducers??null);else if(extra.phoenix.complex(s,p,evolutionFace(a))&&!a.alternative)playCard(s,p,a.uid,!!a.freeSummon,null,a.face||0,null,a.origin||'hand',a.freeSummon||'S・トリガー',!!a.ownGraveCast,a.manaPermit,a.snowReducers,null,a.magicReducers,a.g7Payment,a.g18Reducers??null,a.g26Reducers??null,a.g42Reduction??null,a.g456Reduction??null,a.g463Reduction??null,a.g464Reducers??null);else if(a.freeSummon&&(evolutionFace(a).evolution||evolutionFace(a).neoEvolution))s.decision={type:'evolution',player:p,uid:a.uid,source:a.cardId,playAction:a};else if(a.freeSummon)playCard(s,p,a.uid,true,null,a.face||0,null,a.origin||'hand',a.freeSummon,false,a.manaPermit,a.snowReducers,null,a.magicReducers,a.g7Payment,a.g18Reducers??null,a.g26Reducers??null,a.g42Reduction??null,a.g456Reduction??null,a.g463Reduction??null,a.g464Reducers??null);else if(a.alternative)extra.beginAlternative(s,p,a);else if(evolutionFace(a).evolution||evolutionFace(a).neoEvolution)s.decision={type:'evolution',player:p,uid:a.uid,source:a.cardId,playAction:a};else playCard(s,p,a.uid,false,null,a.face||0,null,a.origin||'hand','S・トリガー',!!a.ownGraveCast,a.manaPermit,a.snowReducers,null,a.magicReducers,a.g7Payment,a.g18Reducers??null,a.g26Reducers??null,a.g42Reduction??null,a.g456Reduction??null,a.g463Reduction??null,a.g464Reducers??null);}
 if(a.kind==='evolve'&&d.playAction?.alternative==='joe'){s.decision=null;extra.beginAlternative(s,p,{...d.playAction,g2424JoeBase:a.baseUid});}
 else if(a.kind==='evolve'){s.decision=null;playCard(s,p,a.uid,!!d.playAction?.freeSummon,a.baseUid,d.playAction?.face||0,d.playAction?.g2386PayNormally?{g40PayNormally:true}:d.playAction?.alternative==='buzzRenda1411'?{g1411BuzzN:d.playAction.g1411BuzzN}:null,d.playAction?.origin||'hand',d.playAction?.freeSummon||'S・トリガー',!!d.playAction?.ownGraveCast,d.playAction?.manaPermit,d.playAction?.snowReducers,null,d.playAction?.magicReducers,d.playAction?.g7Payment,d.playAction?.g18Reducers??null,d.playAction?.g26Reducers??null,d.playAction?.g42Reduction??null,d.playAction?.g456Reduction??null,d.playAction?.g463Reduction??null,d.playAction?.g464Reducers??null);}
 if(a.kind==='revealEvolve'){s.decision=null;enterRevealed(s,p,a.uid,a.baseUid);}
 if(a.kind==='cancelEvolution')s.decision=null;
 if(a.kind==='toAttack'){s.phase='attack';log(s,p,'phase','攻撃ステップへ');}
 if(a.kind==='tapAbility'){
  const x=s.players[p].battle.find(x=>x.uid===a.uid),c=effectiveCard(x,s);
  const gearTap=a.g1706GearUid&&c.g1706CrossTapOptions?.find(g=>g.uid===a.g1706GearUid&&g.incarnation===a.g1706GearIncarnation);
  const auraTap=a.g1814AuraUid&&grantedTapOptions1814(s,p,x).find(g=>g.uid===a.g1814AuraUid&&g.incarnation===a.g1814AuraIncarnation);
  const context={uid:x.uid,incarnation:x.incarnation||0,defs:a.g1623FortDraw?[{op:'Draw',n:1}]:structuredClone(auraTap?.defs||gearTap?.defs||c.g439Tap)};
  if(gearTap?.defs.some(d=>d.op==='DrumSpirit1718'))context.g399Attacker={uid:x.uid,incarnation:x.incarnation||0,g1081Names:extra.six.attackNames1081(s,x)};
  if(a.g2417AttackReady){extra.put(s,extra.task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,defs:structuredClone(c.g2417AttackReady)}));log(s,p,'ability',`${c.name}の攻撃前の能力を使う`,{cardId:x.cardId});}
  else if(a.g2180Meteor){
   extra.put(s,extra.task('g34_MeteorSources1796',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,n:1,to:'grave',defs:structuredClone(c.g2180Meteor.defs)}));
   log(s,p,'ability',`${c.name}のメテオバーンを使う`,{cardId:x.cardId});
  }
  else if(!a.g1623FortDraw&&!gearTap&&!auraTap&&c.g804ManaTapCost)extra.put(s,extra.task('g34_TapAbilityMana804',p,x.cardId,{...context,n:c.g804ManaTapCost}));
  else{
   tapCard(s,p,x);
   extra.put(s,extra.task('g34_Sequence',p,x.cardId,context));
   log(s,p,'ability',`${c.name}のタップ能力を使った`,{cardId:x.cardId});
  }
 }
 if(a.kind==='attack'&&a.g1089Targets){
  s.decision={type:'g1089AttackTarget',player:1-p,source:mizuhanomeSource1089(s,p).cardId,
   uid:a.uid,title:'水神 ミヅハノメノカミ：相手の攻撃先を選ぶ',targets:a.g1089Targets};
 }
 if(a.kind==='g1089AttackTarget'){
  s.decision=null;
  const target=d.targets[a.choice];
  declareAttack(s,1-p,{...target,label:card(s.players[1-p].battle.find(x=>x.uid===target.uid)).name+' → '+(target.target==='player'?'相手':card(target.cardId).name)});
 }
 if(a.kind==='attack'&&!a.g1089Targets)declareAttack(s,p,a);
 if(a.kind==='declareDDD'||a.kind==='skipDDD'){s.decision=null;s.attackDeclarations.shift();if(a.kind==='declareDDD'){enqueueEffect(s,p,{uid:a.uid,source:a.cardId,effect:'ddd',origin:d.origin||'hand',serial:d.serial});log(s,p,'dddDeclare',`${card(a.cardId).name}のD・D・Dを宣言`,{cardId:a.cardId});}}
 if(a.kind==='summonDDD'){s.decision=null;log(s,p,'dddSummon',`${card(a.cardId).name}のD・D・Dを解決（${a.cost}マナ）`,{cardId:a.cardId});playCard(s,p,a.uid,false,a.baseUid||null,0,dddPayment(s,p,card(a.cardId)),a.origin||'hand','D・D・D');}
 if(a.kind==='skipDDDSummon'){s.decision=null;log(s,p,'skip',`${card(d.source).name}のD・D・Dで実行しない`,{cardId:d.source});}
 if(a.kind==='defendMany'){
  const defenses=defenseOptions(s,p);
  s.decision=null;
  extra.put(s,extra.task('g16DefenseSelect',p,defenses[0].cardId,{selected:[],...(defenses.some(x=>x.required)?{g577Required:true}:{})}));
 }
 if(a.kind==='untapRedirect1295'){s.decision=null;defenseSequence1295(s,p,[a]);}
 if(a.kind==='guardman'){s.decision=null;const x=s.players[p].battle.find(x=>x.uid===a.uid);tapCard(s,p,x);s.attack.target=x.uid;log(s,p,'guardman',card(x).name+'へ攻撃先を変更',{cardId:x.cardId});s.attack.stage='redirecting'+(s.attack.defenseSerial=(s.attack.defenseSerial||0)+1);}
 if(a.kind==='block'||a.kind==='noBlock'){s.decision=null;resolveAttack(s,a.kind==='block'?a.uid:null);}
 if(a.kind==='useTrigger'){s.decision=null;s.triggers.undeclared.shift();s.triggers.declared.push(a.uid);(s.triggers.faceByUid??={})[a.uid]=a.face||0;log(s,p,'declare',`${playFaces(card(d.source))[a.face||0].name}のS・トリガーを宣言`,{cardId:d.source});}
 if(a.kind==='skipTrigger'){s.decision=null;s.triggers.undeclared.shift();log(s,p,'skip','S・トリガーを使わない');}
 if(a.kind==='breakShields'){s.decision=null;breakShields(s,d.defender,a.shields);}
 if(a.kind==='judgeCost'){s.judge.costs[p]=a.cost;s.decision=null;advanceJudgeCosts(s);}
 if(a.kind==='judgeMana878'){(s.judge.mana878??=[])[p]=a.toMana;s.decision=null;advanceJudgeCosts(s);}
 if(a.kind==='judgeAgain'){s.decision=null;judgeRound(s);}
 if(a.kind==='stopJudge')endJudgeRounds(s);
 if(a.kind==='judgeBreak'){
  s.decision=null;
  const j=s.judge,host=s.players[p].battle.find(x=>x.uid===j.uid&&!x.sealed);
  j.remaining--;
  if(host&&(s.extLimits||[]).some(l=>l.g1158FirstAttackBreak&&
   layers(host).some(x=>x.uid===l.ref.uid&&(x.incarnation||0)===l.ref.incarnation))){
   extra.put(s,extra.task('g34_Break497',p,j.source,{
    uid:host.uid,incarnation:host.incarnation||0,n:1,selected:[a.shield],g747CreatureBreak:true,g1342AlreadyCounted:true
   }));
  }else breakShields(s,1-p,[a.shield]);
 }
 if(a.kind==='alcShield2422'){s.shieldBreak.protections.push({kind:'alc2422',uid:a.uid,incarnation:a.incarnation,source:a.source,shield:a.shield});finishShieldChoice2065(s);}
 if(a.kind==='guardShield'||a.kind==='saveShield'||a.kind==='gaiaShield1685'){const b=s.shieldBreak;b.protections.push({uid:a.uid,shield:a.shield,...(a.kind==='saveShield'?{kind:'saver'}:a.kind==='gaiaShield1685'?{kind:'gaia1685',source:a.source}:{})});finishShieldChoice2065(s);}
 if(a.kind==='castleShield2411'){s.shieldBreak.protections.push({kind:'castle2411',uid:a.uid,source:a.source,shield:a.shield,costShield:a.costShield});finishShieldChoice2065(s);}
 if(a.kind==='tapShield2065'){s.shieldBreak.protections.push({kind:'tap2065',uid:a.uid,shield:a.shield});finishShieldChoice2065(s);}
 if(a.kind==='discardShield2065'){s.shieldBreak.discard2065={uid:a.uid,source:a.cardId,shield:a.shield,n:a.n,selected:[]};s.decision={type:'shieldDiscard2065',player:p,n:a.n};}
 if(a.kind==='shieldDiscardPick2065'){const b=s.shieldBreak,r=b.discard2065;r.selected.push(a.uid);if(r.selected.length===r.n){b.protections.push({kind:'discard2065',uid:r.uid,source:r.source,shield:r.shield,hand:r.selected});delete b.discard2065;finishShieldChoice2065(s);}}
 if(a.kind==='shieldDiscardCancel2065'){delete s.shieldBreak.discard2065;s.decision={type:'shieldGuard',player:p};}
 if(a.kind==='lastAvatar2457')applyLastAvatar2457(s,p,a.uid);
 if(a.kind==='otherAvatar2457'){const b=s.shieldBreak;s.breakContext.g2457AvatarDeclined=true;s.shieldBreak=null;s.decision=null;breakShields(s,p,b.uids);}
 if(a.kind==='jogiBreak2282'){
  const b=s.shieldBreak,x=jogiSources2282(s,p).find(x=>x.uid===a.uid);
  if(!x)throw Error('ジョギラスタのブレイク置換を適用できません');
  b.jogi2282={source:x.cardId,uid:x.uid,incarnation:x.incarnation||0};
  for(const shield of b.uids)if(!b.protections.some(r=>r.shield===shield))b.protections.push({kind:'jogi2282',shield});
  finishShieldGuards(s);
 }
 if(a.kind==='finishShieldGuards')finishShieldGuards(s);
 if(a.kind==='orderGS'){s.decision=null;s.triggers.gsDeclared.splice(s.triggers.gsDeclared.indexOf(a.uid),1);extra.put(s,extra.task('gsTarget',p,a.cardId,{g545Declared:true}));}
 if(a.kind==='orderTrigger'){s.decision=null;s.triggers.declared.splice(s.triggers.declared.indexOf(a.uid),1);executeTrigger(s,p,a.uid,s.triggers.faceByUid?.[a.uid]||0);}
 if(a.kind==='triggerEvolve'){s.decision=null;playCard(s,p,a.uid,true,a.baseUid||null,d.face,null,d.origin||'hand',d.reason||'S・トリガー',false,d.permit??null);}
 if(a.kind==='orderEntry'||a.kind==='orderEffect'){s.decision=null;const queue=a.kind==='orderEntry'?s.triggers.entries:s.pendingEffects,i=queue.findIndex(e=>e.effectId===a.effectId),[entry]=queue.splice(i,1);resolveEntry(s,entry);}
 if(a.kind==='dragonTap'){s.decision=null;tapCard(s,1-p,s.players[1-p].battle.find(x=>x.uid===a.uid),p);(s.once??={})[d.key]=s.turn;log(s,p,'dragonTap',`${card(d.source).name}：${card(a.cardId).name}をタップ（このターンの1回を使用）`,{cardId:d.source});}
 if(a.kind==='skipDragonTap'){s.decision=null;log(s,p,'skip',`${card(d.source).name}の任意タップを見送る（このターンは未使用）`,{cardId:d.source});}
 if(a.kind==='fight'){s.decision=null;const sourcePlayer=d.sourcePlayer??p,source=s.players[sourcePlayer].battle.find(x=>x.uid===a.uid),target=s.players[1-p].battle.find(x=>x.uid===a.target);if(source&&target&&source.uid!==target.uid){log(s,p,'fight',`${card(source).name}の効果で${card(target).name}とバトル`,{cardId:source.cardId});battle(s,sourcePlayer,source,1-p,target,s.attack?.attacker);}}
 if(a.kind==='skipFight'){s.decision=null;log(s,p,'skip',`${card(d.source).name}の登場時バトルを使わない`,{cardId:d.source});}
 if(a.kind==='battleWinOrder'){
  s.decision=null;
  if(d.g1155After)resolveAfterBattle(s,s.battleResolution.late.splice(a.winIndex,1)[0]);
  else{const i=a.winIndex??s.battleResolution.wins.findIndex(e=>e.uid===a.uid),[e]=s.battleResolution.wins.splice(i,1);resolveBattleWin(s,e);}
 }
 if(a.kind==='draw'){s.decision=null;if(d.reason==='battleWin')log(s,p,'battleWin',`${card(d.source).name}：バトル勝利時のドローを${a.n?'使う':'使わない'}`,{cardId:d.source});if(a.n)draw(s,p,a.n);else log(s,p,'skip','任意のドローを省略');}
 if(a.kind==='useRamp'){s.decision=null;const source=card(d.source);rampTapped(s,p,source,4);chooseManaTop(s,p,source,2);}
 if(a.kind==='skipRamp'){s.decision=null;log(s,p,'skip',`${card(d.source).name}のマナ加速を使わない`,{cardId:d.source});}
 if(a.kind==='manaTop'){
  d.chosen.push(a.uid);
  if(d.chosen.length===d.count){const returned=d.chosen.map(uid=>remove(s.players[p].mana,uid));for(const x of returned)clearBattleState(x,'deck');s.players[p].deck.unshift(...returned);s.decision=null;log(s,p,'manaTop',`${card(d.source).name}でマナ${returned.length}枚を山札の上へ（順序は非公開）`,{cardId:d.source});}
 }
 if(a.kind==='skipEffect'){s.decision=null;log(s,p,'skip','任意の効果を使わない');}
 if(a.kind==='search'){s.decision=null;if(a.uid){const c=remove(s.players[p].deck,a.uid);addZone(s,p,'hand',c);log(s,p,'search',`${card(c).name}を探して手札へ`,{cardId:c.cardId});}shuffleLibrary(s,p);deckCheck(s,p);}
 if(a.kind==='effect')withAbilitySource(s,d.source,()=>{
  s.decision=null;const moves=[];
  if(['destroyBattleCard2','destroyBattleCard3'].includes(d.effect)){const t=a.targets[0],top=s.players[t.player].battle.find(x=>layers(x).some(y=>y.uid===t.uid)),under=top&&top.uid!==t.uid&&!top.godLinks?.some(x=>x.uid===t.uid)&&!top.psychicLinks?.some(x=>x.uid===t.uid),name=under?card(layers(top).find(x=>x.uid===t.uid)).name:null;moveBattleCard(s,t.player,t.uid,'grave',{destroy:true,controller:p});if(under&&!s.players[t.player].battle.some(x=>layers(x).some(y=>y.uid===t.uid)))log(s,p,'cardLeave',`${(card(d.source).spellFace||card(d.source)).name}で進化元の${name}を墓地へ`,{cardId:d.source});}

  for(const t of ['destroyBattleCard2','destroyBattleCard3'].includes(d.effect)?[]:a.targets){const c=s.players[t.player].battle.find(x=>x.uid===t.uid);if(!c)continue;
   if(['tap','tapTwo','shieldEntryTapLock'].includes(d.effect))tapCard(s,t.player,c);
   if(d.effect==='shieldEntryTapLock')c.tapLocks=[...new Set([...(c.tapLocks||[]),p])];
   if(d.effect==='buff'){c.buff+=2000;const source=card(d.source);if(source.type==='spell')(c.buffSources??=[]).push({amount:2000,cost:source.cost,spellSource:source.id});}
   if(d.effect==='unblock'){c.unblocked=true;const source=card(d.source);if(source.type==='spell')c.unblockSpellCost=source.cost;}
   if(['bounce','bounceOptional','bounceSmall','bounceBlockers','destroy','destroySmall','destroyUntapped','destroyWeakerLimitNextTurn','manaRemoval'].includes(d.effect))moves.push({player:t.player,uid:t.uid,to:['bounce','bounceOptional','bounceSmall','bounceBlockers'].includes(d.effect)?'hand':d.effect==='manaRemoval'?'mana':'grave',...(d.effect.startsWith('bounce')?{toOwnerHand:true}:{}),...(d.effect==='manaRemoval'?{toOwnerMana:true}:{})});
   log(s,p,'effect',`${card(d.source).name}：${card(c).name}を選択`,{cardId:d.source});
  }
  if(moves.length)moveCreatures(s,moves,d.limitAfter?{kind:'limit',player:p,source:d.source}:null);else if(d.limitAfter)limitNextTurn(s,p,card(d.source));
 },d.creatureOrigin,d.elementOrigin1411,d);
 if(a.kind==='orderEndAbility'){const ids=s.endStep.declared;s.endStep.declared=ids.filter(x=>x!==a.uid);const x=s.players[p].hand.find(x=>x.uid===a.uid);s.decision=null;if(card(x).endMirage)extra.put(s,extra.task('mirageCast',p,x.cardId,{uid:a.uid}));else if(s.noManaUse?.[s.active]&&!s.players[p].battle.some(x=>card(x).gaia)&&canEnterCreature(s,p,card(x)))s.decision={type:'gaiaSummon',player:p,uid:x.uid,source:x.cardId};}
 if(a.kind==='declareGaia'||a.kind==='skipGaiaDeclare'){s.endStep.remaining.shift();if(a.kind==='declareGaia'){s.endStep.declared.push(d.uid);log(s,p,'gaiaDeclare',`${card(d.source).name}の使用を宣言`,{cardId:d.source});}s.decision=null;}
 if(a.kind==='summonGaia'){s.decision=null;playCard(s,p,a.uid,true,null,0,null,'hand','ターン終了時の能力');}
 if(a.kind==='skipGaiaSummon')s.decision=null;
 if(a.kind==='endTurn')beginEnd(s);
 if(a.kind==='endUntap'){s.decision=null;if(a.yes)for(const c of s.players[p].battle)if(d.uids.includes(c.uid))untapCard(s,p,c);if(!s.endStep)nextTurn(s);}
 const checkGraveDepartures=before=>{
  observeGraveExits2089(s,x=>!!card(x).g2089GraveLeave);
  const after=graveSnapshot1300(s);
  extra.six.fifteen.graveDeparted(s,before,after);
  observeGraveDepartures1300(s,after);
  return after;
 };
 manaDeparted(s,manaBefore);let manaPrevious=manaSnapshot(s);
 let gravePrevious=checkGraveDepartures(graveBefore);
 for(let n=0;n<1000;n++){
  manaDeparted(s,manaPrevious);manaPrevious=manaSnapshot(s);
  gravePrevious=checkGraveDepartures(gravePrevious);
  for(const p of[s.active,1-s.active])checkSidewaysHand(s,p);
  if(s.g1366DG&&s.g1366DG.phase!=='resolve'){advanceLeaving(s);if(!s.decision&&!s.leaving){extra.advance(s);advanceDGBreak1366(s);}if(s.decision||s.winner!==null)break;continue;}
  if(advanceLoss(s)){if(s.decision||s.winner!==null)break;continue;}
  refreshDynamicTypes(s);if(extra.lionelState(s)){if(s.decision)break;continue;}advanceLeaving(s);if(extra.lionelState(s)){if(s.decision)break;continue;}if(!s.leaving&&!s.decision)for(const p of[s.active,1-s.active]){deckCheck(s,p);if(s.winner!==null||s.lossEvent)break;}if(s.winner!==null)break;if(s.lossEvent)continue;if(!s.decision&&s.judge?.stage==='destinations878')advanceJudgeCosts(s);resumeInterrupt(s);advanceDeclarations(s);advanceBattle(s);extra.finishSwap(s);
  if(s.aura1352?.grUid||extra.pendingEscapeSB(s))powerCleanup(s);
  else if(s.pendingEffects?.length)checkContinuousPowerBeforeTriggers(s);
  if(s.phase==='rematch')break;
  finishAura1352(s);
  extra.finishHyper2536(s);
  flushCastleFalls1968(s);if(!s.attackDeclarations&&!s.leaving)advanceEffects(s);if(s.phase==='rematch')break;
  if(!s.leaving)advanceTriggers(s);advanceJudgeBreaks(s);flushCastleFalls1968(s);
  // Native effects and extended tasks can each move mana before power is checked.
  manaDeparted(s,manaPrevious);manaPrevious=manaSnapshot(s);
  powerCleanup(s);if(s.phase==='rematch')break;if(!s.pendingEffects?.length&&!s.triggers)extra.beforeNonActive(s);extra.advance(s);
  if(s.phase==='rematch')break;
  // An effect that broke a shield without opening a trigger window still has to finish before blocking.
  if(s.g19Interrupt?.tasks[0]?.g909AfterBreak)resumeInterrupt(s);
  manaDeparted(s,manaPrevious);manaPrevious=manaSnapshot(s);
  refreshDynamicTypes(s);if(extra.lionelState(s)){if(s.decision)break;continue;}powerCleanup(s);if(s.phase==='rematch')break;advanceAttack(s);extra.advanceBreak(s);flushCastleFalls1968(s);const attackEnding=s.attackLifecycle;extra.advanceAttackEnd(s);extra.advanceAfterAttack(s);if(attackEnding&&!s.attackLifecycle)powerCleanup(s);if(s.phase==='rematch')break;advanceEnd(s);advanceStart(s);
  manaDeparted(s,manaPrevious);manaPrevious=manaSnapshot(s);gravePrevious=checkGraveDepartures(gravePrevious);for(const p of[s.active,1-s.active])checkSidewaysHand(s,p);if(s.lossEvent){advanceLoss(s);if(s.decision||s.winner!==null)break;continue;}
  if(s.decision||gameFinished(s)||!(s.pendingEffects?.length||s.triggers||s.battleResolution||s.judge||s.attackDeclarations||s.leaving||s.endStep||s.startStep||s.extTasks?.length||s.g19BreakSequence||s.g19Interrupt||s.attackLifecycle||s.g14AfterAttack||s.g1197AfterAttack?.length||s.g10RevDeclarations?.length||s.g3Window&&!s.g3Window.done||s.aura1352?.grUid))break;
  if(n===999)throw Error('待機中の処理を完了できません');
 }
 graveHistory1300.delete(s);
 return s;
}
// This observation deliberately omits both players' shield identities and deck order,
// and the opponent's hand. The AI receives only this object and its legal choices.
function visionSources1332(s,p){
 return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&
  (card(x).g1332Vision||card(x).g260Self?.grants?.g1332Vision)).map(x=>effectiveCard(x,s)).filter(c=>
  c.g1332Vision&&(p===s.active||c.g1823GGGVision));
}
function activeVision1332(s,p){return visionSources1332(s,p).length>0;}
function visionTop1332(s,p){return p===s.active&&visionSources1332(s,p).some(c=>!c.g1823GGGVision||s.phase==='main')?peekDeckTop(s,p):null;}
function memottaTop2360(c,s,p){return c.type==='creature'&&costValue(c)<=6&&String(c.race||'').split('/').includes('超化獣')&&visionSources1332(s,p).some(source=>source.g2360TopFreeHyper);}
function visionPaidCard1332(c,s,p){return visionSources1332(s,p).some(source=>!source.g2360TopFreeHyper&&(source.g2577NeoVision?c.type==='creature'&&!!c.neoEvolution:source.g2424JokerVision?c.type==='creature'&&String(c.race).split('/').includes('ジョーカーズ'):source.g1823GGGVision?
 ['creature','spell'].includes(c.type):c.type==='spell'||c.type==='seed'||!!c.seedCreature||!!c.natureAce4));}
function visionCard1332(c,s,p){return visionPaidCard1332(c,s,p)||memottaTop2360(c,s,p);}
function kirikoTop2428(s,p){return p===s.active&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&effectiveCard(x,s).g2428Kiriko)?publicDeckTop2028(s,p):null;}
function kirikoPaidCard2428(c,s,p){return c.type==='creature'&&!!(c.evolution||c.g45MDeck||c.g50ForbiddenEvolution||c.g48HandEvolution||c.sMax)&&!!kirikoTop2428(s,p);}
export function publicDeckTop2028(s,p){if(s.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&effectiveCard(x,s).g42QX))return null;const top=s.players[p].deck.find(x=>x.uid!==s.decision?.g2424DeclaredDeck&&!Object.entries(s.players[p]).some(([k,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(k)&&v.includes(x.uid)))||null;return top&&(top.faceUp||s.players.some(own=>own.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&card(x).g2028PublicTop&&!abilitiesIgnored(s,x))))?top:null;}
export function peekDeckTop(s,p){const shown=publicDeckTop2028(s,p);if(shown)return shown;if(deckLocked(s,p)||!activeVision1332(s,p)&&!(p===s.active&&s.players[p].battle.some(x=>effectiveCard(x,s).orochiTop)))return null;const own=s.players[p],excluded=[...(s.decision?.player===p&&s.decision.g2424DeclaredDeck?[s.decision.g2424DeclaredDeck]:[]),...(own.g34Protected||[]),...(own.g33Protected||[]),...(own.g29Protected||[]),...(own.g28Protected||[]),...(own.g27Protected||[]),...(own.g13Protected||[]),...(own.g4Protected||[]),...(own.g8Protected||[]),...(own.g14Protected||[]),...(own.g25Protected||[]),...(own.g18Protected||[]),...(own.g10Protected||[]),...(own.g17Protected||[]),...(own.g3Protected||[]),...(own.g2Protected||[]),...(own.g7Reveals||[]),...(own.g19Reveals||[]),...(own.g21Protected||[]),...(own.g12Reveals||[])];return own.deck.find(x=>!excluded.includes(x.uid))||null;}
function visibleBattleState(x){if(x.faceDown)return {...x,cardId:FACE_DOWN.id};return {...x,...(x.under?{under:x.under.map(visibleBattleState)}:{}),...(x.godLinks?{godLinks:x.godLinks.map(visibleBattleState)}:{}),...(x.psychicLinks?{psychicLinks:x.psychicLinks.map(visibleBattleState)}:{})};}
export function observation(s,p){const publicHand=new Set(visibleOpponentHand(s,p));return {...(s.g2259PowerEntryTurns?{g2259PowerEntryTurns:[...s.g2259PowerEntryTurns]}:{}),...(s.g2143DynamoTaps?{g2143DynamoTaps:structuredClone(s.g2143DynamoTaps)}:{}),...(s.g2143ExtraEntryTurns?{g2143ExtraEntryTurns:[...s.g2143ExtraEntryTurns]}:{}),...(s.g2086ShieldDepartures?{g2086ShieldDepartures:{...s.g2086ShieldDepartures}}:{}),...(s.g1985KingPs?{g1985KingPs:{...s.g1985KingPs}}:{}),...(s.attackLifecycle?.g814Blockers?{attackLifecycle:{g814Blockers:structuredClone(s.attackLifecycle.g814Blockers)}}:{}),...(s.g47ManaLeft?{g47ManaLeft:[...s.g47ManaLeft]}:{}),...(s.g787ShieldLeftTurns?{g787ShieldLeftTurns:[...s.g787ShieldLeftTurns]}:{}),g618ShieldTurns:structuredClone(s.g618ShieldTurns||[[],[]]),g587BattleWins:structuredClone(s.g587BattleWins||null),g563LastNeo:structuredClone(s.g563LastNeo||{}),g501EndDelays:structuredClone(s.g501EndDelays||[]),g496Kept:(s.startStep?.stage==='silent496'?s.startStep.chosen:[]).map(x=>x.uid),g484BreakEnds:structuredClone(s.g484BreakEnds||[]),g481Attackers:structuredClone(s.g481Attackers||null),g472Untapped:structuredClone(s.g472Untapped||null),...(s.g1285StartUntap?.turn===s.turn?{g1285StartUntap:{...s.g1285StartUntap}}:{}),g463Summons:structuredClone(s.g463Summons||[]),g450ZoneUses:structuredClone(s.g450ZoneUses||[]),g448NoncreatureUses:structuredClone(s.g448NoncreatureUses||[]),g37Spells:structuredClone(s.g37Spells||[]),g420LastUse:structuredClone(s.g420LastUse||[]),g393PGraveFirst:structuredClone(s.g393PGraveFirst||{}),g393DExecutions:structuredClone(s.g393DExecutions||[]),g393DExecuteLimits:structuredClone(s.g393DExecuteLimits||[]),g393DUnitAttacks:structuredClone(s.g393DUnitAttacks||{}),g393JDiscounts:structuredClone(s.g393JDiscounts||[]),active:s.active,turn:s.turn,phase:s.phase,extLimits:structuredClone(s.extLimits||[]),attack:s.attack?{attacker:s.attack.attacker,target:s.attack.blockUid||s.attack.target}:null,leaving:s.leaving?{rows:s.leaving.rows.map(r=>({player:r.player,uid:r.uid,to:r.to})),uid:s.decision?.uid}:null,decision:s.decision?{type:s.decision.type,effect:s.decision.effect,...(s.decision.type==='judgeContinue'?{wins:s.judge.wins,...(s.judge.mode==='attackDraw'?{judgeDraw880:true}:{})}:{})}:null,judge:s.judge?.stage==='compare'?{revealed:s.judge.revealed,costs:s.judge.costs}:null,resolvingSpell:s.resolvingSpell?{player:s.resolvingSpell.player,cardId:s.resolvingSpell.source,face:s.resolvingSpell.face}:null,players:s.players.map((x,i)=>({turns:x.turns,...(x.g2355DragonEntries?{g2355DragonEntries:{...x.g2355DragonEntries}}:{}),...(x.g2365DragheartEntries?{g2365DragheartEntries:structuredClone(x.g2365DragheartEntries)}:{}),...(x.g1823FireEntries?{g1823FireEntries:{...x.g1823FireEntries}}:{}),enteredThisTurn:x.enteredThisTurn||0,drawsThisTurn:x.drawsThisTurn||0,battle:x.battle.map(visibleBattleState),mana:x.mana.map(c=>c.faceDown&&i!==p?{uid:c.uid,tapped:c.tapped,faceDown:true,cardId:FACE_DOWN.id}:c),grave:x.grave,extra:x.extra||[],seals:(x.seals||[]).map(y=>({uid:y.uid,sealOf:y.sealOf,faceDown:true})),hand:i===p?x.hand:x.hand.map(c=>publicHand.has(c)?c:{hidden:true}),...(i===p&&x.knownDeck?{knownDeck:structuredClone(x.knownDeck)}:{}),shields:x.shields.length,publicShields:structuredClone(x.shields.flatMap(shieldCards).filter(x=>x.faceUp).map(({uid,cardId,faceUp})=>({uid,cardId,faceUp}))),deckCount:x.deck.length,sidewaysPositions:x.deck.flatMap((c,j)=>c.g11Sideways?[j+1]:[]),grSidewaysPositions:(x.gr||[]).flatMap((c,j)=>c.g11Sideways?[j+1]:[]),...((i===p?peekDeckTop(s,p):publicDeckTop2028(s,i))?{deckTop:i===p?peekDeckTop(s,p):publicDeckTop2028(s,i)}:{})}))};}
function canSummonGR2523(s,p,x,pendingEntries=0){return !!x&&!grProhibited1450(s,p)&&!needsZoneMana1359(s,p,card(x))&&canEnterCreature(s,p,card(x),{origin:'gr',execution:true,pendingEntries});}
function takeGR2523(s,p,uid){
 const own=s.players[p],x=own.gr?.find(x=>x.uid===uid);if(!x||!canMoveZone(s,p,'gr'))return null;
 const watchers=x.g11Sideways?s.players[1-p].battle.filter(y=>!y.sealed&&!y.faceDown&&isCreature(s,y)&&effectiveCard(y,s).g2523GRQX):[];
 remove(own.gr,uid);delete x.g11Sideways;
 for(const y of watchers)enqueueEffect(s,1-p,{uid:y.uid,incarnation:y.incarnation||0,source:y.cardId,effect:'extended',task:extra.task('g34_GRQXLose2523',1-p,y.cardId,{uid:y.uid,incarnation:y.incarnation||0,loser:p})});
 return x;
}
function grSummon(s,p,options={}){
 if(grProhibited1450(s,p)){log(s,p,'grPrevented','GR召喚を禁止する効果によりGR召喚できない');return;}
 const own=s.players[p],inst=options.g2523Uid?own.gr?.find(x=>x.uid===options.g2523Uid&&(options.g2523Serial===undefined||(x.zoneSerial||0)===options.g2523Serial)):own.gr?.[0];
 if(!inst)return;
 const c=card(inst);
 if(needsZoneMana1359(s,p,c)){
  log(s,p,'grPrevented','マナゾーンのカードをタップして召喚する必要があるため、GR召喚できない');
  return;
 }
 if(!canEnterCreature(s,p,c,{origin:'gr',execution:true})){
  log(s,p,'grPrevented',c.name+'をGR召喚できないため超GRの上に戻す',{cardId:c.id});
  return;
 }
 if(!takeGR2523(s,p,inst.uid))return;
 inst.cardOwner??=p;
 inst.summonedTurn=s.turn;
 log(s,p,'grSummon',c.name+'をGR召喚',{cardId:c.id});
 extra.six.recordGRSummon2074(s,p,zoneCard(s,p,inst,'gr'));
 extra.six.cardUsedNoMana2528(s,p,false);
 extra.summoned(s,p,inst);
 finalForbiddenSummon(s,p,c);
 const entryOptions={origin:'gr',execution:true,costPaid:true,effectController:p,...(options.tapped?{tapped:true}:{}),...(options.g1498Grant?{g1498Grant:options.g1498Grant}:{}),...(options.g1668Receipt?{g1668Receipt:options.g1668Receipt}:{})};
 if(c.neoEvolution&&evolutionBases(s,p,c).length){(own.g34Holding??=[]).push(inst);extra.put(s,extra.task('g34_PrinceNeo2219',p,c.id,{target:inst.uid,entryOptions}));return;}
 enterCreature(s,p,inst,null,entryOptions);
}
function waveSpellCast(s,p){
 const own=s.players[p];
 if(own.spellsThisTurn!==1)return;
 for(const x of own.battle)if(card(x.cardId)?.grOnFirstSpell&&!x.sealed&&!x.faceDown&&effectiveCard(x,s).grOnFirstSpell){
  enqueueEffect(s,p,{uid:x.uid,incarnation:x.incarnation,source:x.cardId,effect:'extended',
   task:extra.task('grSummon',p,x.cardId)});
 }
}
const aiCost=c=>Math.min(20,costValue(c));
export function rankHeuristicActions(s){
 const acts=getLegalActions(s);if(!acts.length)return [];const p=acts[0].player,v=observation(s,p),me=v.players[p],them=v.players[1-p];
 const find=(who,uid)=>v.players[who].battle.find(x=>x.uid===uid);
 const currentPower=x=>power(x,x.uid===v.attack?.attacker,v),living=xs=>xs.filter(x=>isCreature(v,x)&&!x.sealed);
 const cheapExecution=x=>playFaces(card(x)).some(f=>f.type!=='creature'&&costValue(f)<=3&&canCastSpell(v,p,f,'hand')&&!spellIgnored(v,f));
 const destroyAndMill631=x=>{
  const cost=costValue(effectiveCard(x,v));
  if(!deckLocked(v,p)&&cost>0&&cost>=me.deckCount)return -1000;
  return (extra.canLeave(v,1-p,x)?22:3)+Math.min(12,currentPower(x)/1000)-Math.min(12,cost);
 };
 const manaEffects=defs=>(defs||[]).flatMap(d=>d.op==='IfMana'?(me.mana.filter(x=>{const cs=manaColors(card(x),v,p);return d.multi?cs.length>1:cs.includes(d.color);}).length>=d.n?manaEffects(d.defs):[]):[d]);
 const fireSweepValue=c=>{const matches=x=>c.g75Effect==='Duel'?effectiveCard(x,v).blocker:currentPower(x)<=(c.g75Effect==='Shark'?2000:c.g75Effect==='Burst'?3000:4000),value=xs=>living(xs).filter(matches).reduce((n,x)=>n+aiCost(effectiveCard(x,v))+2,0);return value(them.battle)-(c.g75Effect==='Burst'?0:value(me.battle));};
 // Grave deployments use public grave identities and normal entry rules, not summoning costs.
 const entryExhaustion236=(c,x,{entry=true,defs:overrides=null,count=me.deckCount,budget=null}={})=>{
  let remaining=count;
  if(entry&&c.exLife&&canAddShield(v,p)&&--remaining<=0)return -1000;
  if(x&&(abilitiesIgnored(v,x)||selfTriggersStopped(v,p)||entry&&(extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence)))){if(budget)budget.remaining=remaining;return null;}
  const defs=overrides??(c.effect==='draw2'?[{op:'Draw',n:2}]:c.effect==='magicDraw'?[{op:'Draw',n:1}]:c.effect==='ramp1'?[{op:'Ramp',n:1}]:c.g34Tasks||[]);
  for(const d of defs){if(d.optional||!['Draw','Mill','Ramp','ShieldTop','Refill261'].includes(d.op))break;if(d.owner==='opponent')continue;const hand=me.hand.length-(entry&&x&&me.hand.some(y=>y.uid===x.uid)?1:0),n=d.op==='Refill261'?(hand<=d.max?Math.max(0,d.n-hand):0):(d.n||1);if(!n)continue;remaining-=n;if(remaining<=0)return ['Draw','Refill261'].includes(d.op)&&living(me.battle).some(y=>effectiveCard(y,v).shako)?1000:-1000;}
  if(budget)budget.remaining=remaining;return null;
 };
 const score=a=>{
  const c=a.cardId?(a.kind==='play'?playFaces(card(a.cardId))[a.face||0]:card(a.cardId)):null;
  if(a.kind==='battleChoiceCount1369')return a.n?10:0;
 if(a.kind==='duelist1367'){
   if(c.type==='spell'&&spellIgnored(v,c))return -1;
   const already=me.battle.flatMap(layers).some(x=>x.cardId===c.id),body=c.type==='creature'?30+aiCost(c)*2:0;
   return body+extra.six.modeScore(v,{p,source:c.id},c.g34Tasks||[])+(already?0:18);
  }
  if(a.kind==='play'&&c?.g1367Duelist)return 22+me.extra.filter(x=>card(x).g1367Duelmate&&costValue(card(x))<=me.mana.length).length*5;

  if(a.kind==='attack'){
   const n=extra.six.attackDraws613(v,p,find(p,a.uid)).filter(l=>l.player===p&&!l.optional).reduce((sum,l)=>sum+(l.n??1),0);
   if(n&&n>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
  }
  // Entry counts include the new Joker, but a mana summon moves an already-counted card.
  if(c?.type==='creature'&&['play','useTrigger'].includes(a.kind)&&c.g34Tasks?.some(d=>d.filter?.g539Jokers)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),n=extra.six.jokerCount539(v,p)+(a.origin==='mana'?0:1),defs=c.g34Tasks.flatMap(d=>d.filter?.g539Jokers?(n>=d.filter.g539Jokers?d.defs.filter(d=>d.op==='Draw'):[]):[d]),danger=entryExhaustion236(c,source,{defs});if(danger!==null)return danger;
  }
  if(a.kind==='attack'){const x=find(p,a.uid),body=x&&effectiveCard(x,v);if(body?.g539SelfMana){const danger=entryExhaustion236(body,x,{entry:false,defs:body.g34Attack});if(danger!==null)return danger;}}
  // EX-life is an entry replacement even on bodies without an entry effect.
  if(c?.type==='creature'&&c.exLife&&['play','useTrigger'].includes(a.kind)&&canAddShield(v,p)){
   const x=me[a.origin||'hand']?.find?.(y=>y.uid===a.uid),entering=effectiveCard(x||{cardId:c.id,uid:a.uid},v);
   if(entering.exLife&&me.deckCount<=(entering.extraExLife?2:1))return -1000;
  }
  // Mandatory shield additions can exhaust a library even after shield recovery or scheduling clauses.
  if(c?.type==='creature'&&['play','useTrigger'].includes(a.kind)&&canAddShield(v,p)){
   const n=(c.g34Tasks||[]).filter(d=>d.op==='ShieldTop'&&!d.optional).reduce((n,d)=>n+(d.n||1),0),source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence)||source&&abilitiesIgnored(v,source);
   if(n>0&&n>=me.deckCount&&!muted)return -1000;
  }
  if(c?.g527ExtraEntry&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),defs=[...(c.g34Tasks||[]),...eligibleExtraEntry527(c,a.origin??(a.kind==='useTrigger'?'shields':'hand')).flatMap(r=>r.defs)].flatMap(d=>d.op==='IfMana'?(me.mana.filter(y=>{const cs=manaColors(card(y),v,p);return d.multi?cs.length>1:cs.includes(d.color);}).length>=d.n?d.defs:[]):[d]).filter(d=>d.op!=='Discard'),danger=entryExhaustion236(c,source,{defs});if(danger!==null)return danger;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Select'&&card(s.decision.task.source)?.supportBatch==='phase-384'&&s.decision.task.origin==='mana'&&s.decision.task.owner==='opponent'&&s.decision.task.to==='grave'){
   const uid=s.decision.choices[a.choice]?.value?.uid,x=them.mana.find(x=>x.uid===uid);return x?20+(x.tapped?0:12)+(x.faceDown?1:card(x).manaValue??1)*4:0;
  }
  if(c?.supportBatch==='phase-377'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   if(spellIgnored(v,c))return -20;const own=living(me.battle),enemy=living(them.battle),value=(enemy.length?Math.min(...enemy.map(x=>16+aiCost(effectiveCard(x,v))*3)):0)-(own.length?Math.min(...own.map(x=>10+aiCost(effectiveCard(x,v))*3)):0);return value>0?value:-20;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Offer'&&card(s.decision.task.source)?.supportBatch==='phase-376'){
   const accepted=s.decision.choices[a.choice]?.value,n=s.decision.task.defs.filter(d=>d.op==='Draw').reduce((n,d)=>n+d.n,0),reserve=s.phase==='start'&&s.active===p?1:0;if(accepted&&n&&n+reserve>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
  }
  if(c?.supportBatch==='phase-375'&&c.g34Tasks&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=c.type==='creature'?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(muted)return body||-20;
   const d=c.g34Tasks[0],enemy=living(them.battle).filter(x=>extra.six.matches(v,1-p,x,d.filter)&&extra.targetable(v,p,1-p,x));if(c.type==='creature')return body+(enemy.length?Math.max(...enemy.map(x=>12+aiCost(effectiveCard(x,v))*3)):0);
   const danger=entryExhaustion236(c,null,{entry:false,defs:c.g34Tasks.filter(d=>d.op==='Draw')});if(danger!==null)return danger;const targets=enemy.filter(x=>!x.tapped);return 12+(targets.length?Math.max(...targets.map(x=>8+aiCost(effectiveCard(x,v))*2)):0);
  }
  if(c?.supportBatch==='phase-374'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=30+aiCost(c)*2,muted=source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(muted)return body;
   const d=c.g34Tasks[0];if(d.op==='Mill'){const defs=c.g34Tasks.flatMap(d=>d.op==='IfOwn'?(extra.six.ownCondition(v,p,d.filter,source?.uid)?d.defs:[]):[d]),danger=entryExhaustion236(c,source,{defs});return danger??body+16;}
   if(d.op==='Target'){const rows=them.battle.filter(x=>!x.sealed&&extra.six.matches(v,1-p,x,{element:true,...d.filter})&&extra.targetable(v,p,1-p,x));return body+(rows.length?Math.max(...rows.map(x=>12+aiCost(effectiveCard(x,v))*3)):0);}
   return body+(me.deckCount>1||living(me.battle).some(x=>effectiveCard(x,v).shako)?8:0);
  }
  if(c?.supportBatch==='phase-373'&&['play','useTrigger'].includes(a.kind)&&(c.type==='spell'||c.g34Tasks?.[0]?.op==='IfOwn')){
   if(c.type==='spell'){if(spellIgnored(v,c))return -20;const ready=living(me.battle).filter(x=>{const d=effectiveCard(x,v);return!x.tapped&&!d.noAttack&&(x.entered<v.turn||d.speedAttacker||isEvolution(x));});return ready.length?ready.reduce((n,x)=>n+12+aiCost(effectiveCard(x,v))*2,0):-20;}
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));return muted||extra.six.ownCondition(v,p,c.g34Tasks[0].filter,source?.uid)?30+aiCost(c)*2:-20;
  }
  if(c?.supportBatch==='phase-372'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=c.type==='creature'?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(muted)return body||-20;
   const haste=living(me.battle).filter(x=>!x.tapped&&x.entered===v.turn&&!effectiveCard(x,v).speedAttacker&&!effectiveCard(x,v).cannotAttack&&!effectiveCard(x,v).noPlayerAttack),d=c.g34Tasks[0];
   if(d.op==='IfMana'){if(me.mana.filter(x=>manaColors(card(x),v,p).length>1).length<d.n)return body;const targets=me.grave.filter(x=>extra.six.matches(v,p,x,d.defs[0].filter));return body+12+haste.length*8+(targets.length?Math.max(...targets.map(x=>8+aiCost(card(x))*2)):0);}
   const draw=me.shields>them.shields&&(me.deckCount>1||living(me.battle).some(x=>effectiveCard(x,v).shako))?8:0,targets=d.op==='Select'?me.grave.filter(x=>extra.six.matches(v,p,x,d.filter)):[],value=draw+(d.op==='Select'?(targets.length?Math.max(...targets.map(x=>10+aiCost(card(x))*2)):0):(haste.length?Math.max(...haste.map(x=>18+aiCost(card(x))*2)):0));return value>0?value:-20;
  }
  if(c?.supportBatch==='phase-371'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=30+aiCost(c)*2,muted=source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(muted)return body;
   const d=c.g34Tasks[0],hand=me.hand.filter(x=>x.uid!==source?.uid);
   if(d.op==='IfOwn'&&extra.six.ownCondition(v,p,d.filter))return body-(hand.length?10+Math.min(15,...hand.map(x=>aiCost(card(x)))):0);
   if(d.op==='DiscardFor248')return body+(hand.length&&living(them.battle).length?8:0);
   return body+(them.hand.length?8:0);
  }
  if(c?.supportBatch==='phase-368'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),entry=c.type==='creature',body=entry?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(muted)return body||-20;
   if(entry){const allies=living(me.battle).filter(x=>x.uid!==source?.uid),targets=allies.filter(x=>extra.targetable(v,p,p,x));if(me.deckCount<=2)return targets.some(x=>allies.some(y=>y.uid!==x.uid&&effectiveCard(y,v).shako))?1000:-1000;return body+18-(targets.length?Math.min(...targets.map(x=>extra.canLeave(v,p,x)?aiCost(effectiveCard(x,v))*3:0)):0);}
   if(c.g34Tasks[0].op==='Draw'){const exhausted=entryExhaustion236(c,null,{entry:false});return exhausted??(me.hand.length<4?24:16);}
   const enemy=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)),own=living(me.battle).filter(x=>extra.targetable(v,p,p,x)),bounce=enemy.length?Math.max(...enemy.map(x=>14+3*aiCost(effectiveCard(x,v)))):own.length?Math.max(...own.map(x=>-3*aiCost(effectiveCard(x,v)))):0,value=bounce+(me.shields>them.shields&&me.deckCount>1?8:0);return value>0?value:-20;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.supportBatch==='phase-368'){
   const t=s.decision.task,o=s.decision.choices[a.choice]?.value,x=o&&find(o.p,o.uid);if(!x)return 0;if(t.owner==='self'){const allies=living(me.battle);if(me.deckCount<=2)return allies.some(y=>y.uid!==x.uid&&effectiveCard(y,v).shako)?1000:-1000;return(extra.canLeave(v,p,x)?-aiCost(effectiveCard(x,v))*4:40)-(effectiveCard(x,v).shako?80:0);}return o.p===p?-3*aiCost(effectiveCard(x,v)):14+3*aiCost(effectiveCard(x,v));
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Draw'&&['phase-368','phase-372','phase-374','phase-377'].includes(card(s.decision.task.source)?.supportBatch)){const n=s.decision.choices[a.choice]?.value;if(n&&n>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;}
  if(c?.supportBatch==='phase-367'&&c.type==='creature'&&c.g172Leave&&['play','useTrigger'].includes(a.kind)){const x=me[a.origin||'hand']?.find(x=>x.uid===a.uid),value=entryExhaustion236(c,x);if(value!=null)return value;}
  if(c?.supportBatch==='phase-345'&&['play','useTrigger'].includes(a.kind)&&!(c.type==='spell'&&spellIgnored(v,c))){
   const source=c.type==='creature'?me[a.origin||'hand']?.find(x=>x.uid===a.uid):null,value=entryExhaustion236(c,source,{entry:c.type==='creature'});if(value!=null)return value;
  }
  if(c?.g34Tasks?.length&&c.g34Tasks.every(d=>d.op==='RecoverAll326'||d.op==='Offer'&&d.defs?.length===1&&d.defs[0].op==='RecoverAll326')&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=c.type==='creature'?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p));if(muted)return body||-20;
   const paid=new Set(a.kind==='play'?manaPayment(paymentPool(v,p,[],c),{...c,cost:a.cost??c.cost})||[]:[]),view={...v,players:v.players.map((row,i)=>i===p?{...row,mana:row.mana.map(y=>paid.has(y.uid)?{...y,tapped:true}:y)}:row)};
   return body+c.g34Tasks.reduce((n,d)=>n+(d.op==='Offer'?Math.max(0,extra.six.recoveryScore326(view,{p,source:c.id,...d.defs[0]})):extra.six.recoveryScore326(view,{p,source:c.id,...d})),0);
  }
  if(a.kind==='attack'){
   const x=find(p,a.uid),attack=effectiveCard(x,v).g34Attack;
   if(attack&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)){
    // Conditional rewards cannot avert losing to the mandatory first mill.
    if(attack.some(d=>d.op==='MillMatch520')&&me.deckCount<=1)return -1000;
    const draws=attack.filter(d=>d.op==='IfHand246'&&me.hand.length<=d.max).flatMap(d=>d.defs||[]).filter(d=>d.op==='Draw'&&!d.optional);
    if(draws.length){const exhaustion=entryExhaustion236(effectiveCard(x,v),x,{entry:false,defs:draws});if(exhaustion!==null)return exhaustion;}
    // A judge may win; use public deck size rather than unseen top-card costs.
    const drain=attack.filter(d=>d.op==='Judge318').flatMap(d=>d.defs).filter(d=>!d.optional&&['Ramp','ShieldTop','Mill'].includes(d.op)).reduce((n,d)=>n+(d.n||1),0);
    if(drain>0&&drain>=me.deckCount)return -1000;
   }
  }
  if(c?.supportBatch==='phase-300'&&c.type==='creature'&&['play','useTrigger'].includes(a.kind)){const x=me[a.origin||'hand']?.find(x=>x.uid===a.uid),defs=(c.g34Tasks||[]).filter(d=>d.op!=='Discard'||d.owner!=='self'),value=entryExhaustion236(c,x,{defs});if(value!=null)return value;}
  // Tap triggers are independent of the GG entry/attack-trigger suppression.
  if(a.kind==='attack'){const x=me.battle.find(x=>x.uid===a.uid),d=x&&effectiveCard(x,v);if(x&&!x.tapped&&d.supportBatch==='phase-300'){const n=(d.g188Tapped||[]).filter(d=>d.op==='Ramp'&&!d.optional).reduce((n,d)=>n+(d.n||0),0);if(n&&me.deckCount<=n)return -1000;}}
  if(c?.supportBatch==='phase-288'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;if(spellIgnored(v,c))return decline;
   const condition=c.g34Tasks.find(d=>d.op==='IfOwn');
   if(condition?.elseDefs){const d=(extra.six.ownCondition(v,p,condition.filter)?condition.defs:condition.elseDefs)[0],rows=canMoveZone(v,p,'grave')?me.grave.filter(y=>extra.six.matches(v,p,y,d.filter)&&extra.six.canPut(v,p,y,'grave')):[];return rows.length?Math.max(...rows.map(y=>entryExhaustion236(card(y),y)??18+aiCost(card(y))*2)):decline;}
   const redirected=deckRedirect(v,p),count=me.mana.filter(y=>y.faceDown).length,n=1+(count+(redirected?0:1)>=2?1:0);
   if(n>=me.deckCount)return -1000;
   return redirected?decline:n*(me.mana.length<6?14:8);
  }
  if(c?.supportBatch==='phase-286'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;if(spellIgnored(v,c))return decline;
   const active=defs=>defs.flatMap(d=>d.op==='IfOwn'?(extra.six.ownCondition(v,p,d.filter)?active(d.defs):[]):[d]),defs=active(c.g34Tasks||[]),exhaustion=entryExhaustion236(c,null,{entry:false,defs});
   if(exhaustion!=null)return exhaustion;
   let value=0;for(const d of defs){
    if(d.op==='Draw')value+=d.n*10;
    if(d.op==='TapAll')value+=living(them.battle).filter(y=>!y.tapped).reduce((n,y)=>n+8+aiCost(effectiveCard(y,v)),0);
    if(d.op==='Select'&&d.g195HandDeploy){const rows=me.hand.filter(y=>y.uid!==a.uid&&extra.six.matches(v,p,y,d.filter)&&extra.six.canPut(v,p,y,'hand'));value+=Math.max(0,...rows.map(y=>18+aiCost(card(y))*2));}
   }return value>0?value:decline;
  }
  if(a.kind==='extended'&&s.decision?.task?.g186GraveMill&&s.decision.choices[a.choice]?.value===true){
   const t=s.decision.task,d=t.defs?.[1];if(d?.g236GraveDeploy&&canMoveZone(v,p,'grave')){const rows=me.grave.filter(x=>extra.six.matches(v,p,x,d.filter)&&extra.six.canPut(v,p,x,'grave'));if(rows.length&&rows.every(x=>(entryExhaustion236(card(x),x,{count:me.deckCount-(t.defs[0].n||1)})??0)<=-1000))return -1000;}
  }
  if(a.kind==='extended'&&s.decision?.task?.g236GraveDeploy&&c){const uid=s.decision.choices[a.choice]?.value?.uid,x=me.grave.find(x=>x.uid===uid),t=s.decision.task;let remaining=me.deckCount;for(const chosen of t.n>1?t.selected||[]:[]){const y=me.grave.find(y=>y.uid===chosen);if(!y)continue;const budget={},value=entryExhaustion236(card(y),y,{count:remaining,budget});if(value!=null)return value;remaining=budget.remaining;}const value=x&&entryExhaustion236(c,x,{count:remaining});if(value!=null)return value;}
  const attack237=a.kind==='attack'?find(p,a.uid):null,card237=attack237?effectiveCard(attack237,v):c;
  if(card237?.supportBatch==='phase-237'&&['play','useTrigger','attack'].includes(a.kind)){const x=attack237||me[a.origin||'hand']?.find(x=>x.uid===a.uid),value=entryExhaustion236(card237,x,{entry:!attack237,defs:attack237?card237.g34Attack:null});if(value!=null)return value;}
  // Pure face-down ramp shares one policy across cards, using only public counts.
  if(c?.g34Tasks?.length&&c.g34Tasks.every(d=>d.op==='Ramp'&&d.faceDown&&!d.optional&&d.owner!=='opponent')&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),entry=c.type==='creature',body=entry?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)),n=c.g34Tasks.reduce((n,d)=>n+d.n,0);
   if(!muted&&n>=me.deckCount)return -1000;
   return body+(muted?(entry?0:-20):deckRedirect(v,p)?-20:n*(me.mana.length<6?16:7));
  }
  if(['phase-236','phase-238','phase-239','phase-261','phase-262','phase-269','phase-274','phase-275','phase-281','phase-287','phase-294','phase-309'].includes(c?.supportBatch)&&c.type==='creature'&&['play','useTrigger'].includes(a.kind)){const x=me[a.origin||'hand']?.find(x=>x.uid===a.uid),value=entryExhaustion236(c,x);if(value!=null)return value;}
  if(c?.supportBatch==='phase-270'&&c.type==='creature'&&['play','useTrigger'].includes(a.kind)){
   const x=me[a.origin||'hand']?.find(x=>x.uid===a.uid),defs=(c.g34Tasks||[]).flatMap(d=>d.op==='IfOwn'?(extra.six.ownCondition(v,p,d.filter)?d.defs:[]):[d]),value=entryExhaustion236(c,x,{defs});if(value!=null)return value;
  }
  if(c?.supportBatch==='phase-240'&&['play','useTrigger'].includes(a.kind)&&!(c.type==='spell'&&spellIgnored(v,c))){const x=c.type==='creature'?me[a.origin||'hand']?.find(x=>x.uid===a.uid):null,value=entryExhaustion236(c,x,{defs:c.g34Tasks?.filter(d=>d.op!=='Fight240')});if(value!=null)return value;}
  if(c?.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   const forced=extra.six.spellWatches(v,p,c).filter(w=>w.owner===p).flatMap(w=>w.watch.defs).filter(d=>d.op==='Draw'&&!d.optional).reduce((n,d)=>n+d.n,0);
   if(forced){let n=forced;if(!spellIgnored(v,c)){n+=({draw2:2,ramp1:1,ramp2:2}[c.effect]||0);for(const d of manaEffects(c.g34Tasks))if(!d.optional&&d.owner!=='opponent'){if(['Draw','Ramp','ShieldTop'].includes(d.op))n+=d.n||0;else if(d.op==='CountDraw')n+=extra.six.countDraw(v,p,d);}}
    if(n>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
   }
  }
  if(c?.supportBatch==='phase-292'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;if(spellIgnored(v,c))return decline;
   const condition=c.g34Tasks[0],sweep=me.hand.filter(y=>y.uid!==a.uid).length<=condition.max,d=(sweep?condition.defs:condition.elseDefs)[0],rows=living(them.battle).filter(y=>extra.six.matches(v,1-p,y,d.filter)&&extra.canLeave(v,1-p,y)&&(sweep||extra.targetable(v,p,1-p,y))),values=rows.map(y=>14+2*aiCost(effectiveCard(y,v))+currentPower(y)/3000);
   return values.length?(sweep?values.reduce((n,x)=>n+x,0):Math.max(...values)):decline;
  }
  if(c?.supportBatch==='phase-244'&&c.type==='creature'&&['play','useTrigger'].includes(a.kind)){const x=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=x&&(abilitiesIgnored(v,x)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(!muted){const n=(c.g34Tasks||[]).filter(d=>d.op==='DiscardAll244'&&!d.optional).reduce((n,d)=>n+d.draw,0);if(n&&n>=me.deckCount)return living(me.battle).some(y=>effectiveCard(y,v).shako)?1000:-1000;}}
  if(c?.g207CountPower?.amount<0&&!c.effect&&!c.g172Death&&['play','useTrigger'].includes(a.kind)){const view=structuredClone(v),unit={...(me[a.origin||'hand']?.find(x=>x.uid===a.uid)||{}),cardId:c.id,uid:a.uid,entered:v.turn};view.players[p].battle.push(unit);if(power(unit,false,view)<=0)return a.kind==='useTrigger'?-1:-100;}
  if(c?.supportBatch==='phase-243'&&c.g207CountPower?.amount<0&&['play','useTrigger'].includes(a.kind)){const view=structuredClone(v),unit={...(me[a.origin||'hand']?.find(x=>x.uid===a.uid)||{}),cardId:c.id,uid:a.uid,entered:v.turn};view.players[p].battle.push(unit);if(power(unit,false,view)<=0&&(selfTriggersStopped(view,p)||extra.muteEntry(view,p)||living(them.battle).some(x=>effectiveCard(x,view).selfEntrySilence)||!living(me.battle).length||!living(them.battle).some(x=>extra.targetable(view,p,1-p,x))))return a.kind==='useTrigger'?-1:-20;}
  if(c?.supportBatch==='phase-242'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)){const n=manaEffects(c.g34Tasks).filter(d=>d.op==='Draw'&&!d.optional&&d.owner!=='opponent').reduce((n,d)=>n+d.n,0);if(n&&n>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;}
  if(c?.supportBatch==='phase-236'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   if(spellIgnored(v,c))return a.kind==='useTrigger'?-1:-20;
   const d=c.g34Tasks?.find(d=>d.g236GraveDeploy),rows=d&&canMoveZone(v,p,'grave')?me.grave.filter(x=>extra.six.matches(v,p,x,d.filter)&&extra.six.canPut(v,p,x,'grave')):[];
   return rows.length?18+Math.max(...rows.map(x=>aiCost(card(x))*2)):a.kind==='useTrigger'?-1:-20;
  }
  const deployment197=a.kind==='extended'&&s.decision?.task?.g195HandDeploy,attacker197=a.kind==='attack'?find(p,a.uid):null,card197=attacker197?effectiveCard(attacker197,v):c;
  if(['phase-203','phase-274'].includes(card197?.supportBatch)&&(deployment197||['play','useTrigger','attack'].includes(a.kind))){
   const uid=deployment197?s.decision.choices[a.choice]?.value?.uid:a.uid,origin=a.origin||'hand',x=attacker197||me[origin]?.find(x=>x.uid===uid),defs=a.kind==='attack'?card197.g34Attack:card197.g34Tasks,muted=card197.type==='spell'?spellIgnored(v,card197):x&&(abilitiesIgnored(v,x)||selfTriggersStopped(v,p)||a.kind!=='attack'&&extra.muteEntry(v,p));
   if(defs&&!muted){const publicState=structuredClone(v);if(a.kind!=='attack'&&x){publicState.players[p][origin]=publicState.players[p][origin].filter(y=>y.uid!==uid);if(card197.type==='creature')publicState.players[p].battle.push(x);}
    let required=0,value=0;for(const d of defs){if(d.op==='CountDraw'){let n=extra.six.countDraw(publicState,p,d);if(card197.type==='spell'&&d.zone==='battle'&&d.filter?.tapped&&defs.some(q=>q.g193Tap))n+=Math.min(2,living(them.battle).filter(y=>!y.tapped&&extra.targetable(v,p,1-p,y)).length);if(!d.optional)required+=n;value+=n*10;}if(d.g193Tap)value+=Math.min(d.n,living(them.battle).filter(y=>!y.tapped&&extra.targetable(v,p,1-p,y)).length)*14;}
    if(required>0&&required>=me.deckCount)return living(me.battle).some(y=>effectiveCard(y,v).shako)?1000:-1000;
    if(card197.type==='spell')return value||(a.kind==='useTrigger'?-1:-20);
   }
  }
  if(['phase-197','phase-198'].includes(card197?.supportBatch)&&(deployment197||['play','useTrigger','attack'].includes(a.kind))){
   const defs=a.kind==='attack'?card197.g34Attack:card197.g34Tasks,x=attacker197||me.hand.find(x=>x.uid===(deployment197?s.decision.choices[a.choice]?.value?.uid:a.uid)),muted=card197.type==='spell'?spellIgnored(v,card197):x&&(abilitiesIgnored(v,x)||selfTriggersStopped(v,p)||a.kind!=='attack'&&extra.muteEntry(v,p));
   if(defs&&!muted){const effects=manaEffects(defs),drains=effects.filter(d=>['Draw','Ramp'].includes(d.op)&&!d.optional&&d.owner!=='opponent'),n=drains.reduce((n,d)=>n+d.n,0);
    if(n>0&&n>=me.deckCount)return drains.every(d=>d.op==='Draw')&&living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
    if(card197.type==='spell'&&card197.supportBatch==='phase-198'){
     // Untapped-only bounce is targeted; a sweep can return untargetable creatures too.
     let value=0;for(const d of effects)if(['Target','Sweep'].includes(d.op)){
      const targets=living(them.battle).filter(x=>(d.op==='Sweep'||extra.targetable(v,p,1-p,x))&&(!d.filter?.untapped||!x.tapped));
      value+=targets.map(x=>14+2*aiCost(effectiveCard(x,v))+currentPower(x)/3000).sort((a,b)=>b-a).slice(0,d.op==='Sweep'?Infinity:1).reduce((n,x)=>n+x,0);
     }return value||(a.kind==='useTrigger'?-1:-20);
    }
    if(card197.type==='spell'){let value=0;for(const d of effects){if(d.op==='Ramp'||d.op==='Draw')value+=d.n*(d.op==='Ramp'?12:10);else if(['Select','Target'].includes(d.op)){const targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)&&(d.filter?.maxPower===undefined||currentPower(x)<=d.filter.maxPower));value+=targets.map(x=>14+2*aiCost(effectiveCard(x,v))+currentPower(x)/3000).sort((a,b)=>b-a).slice(0,d.n||1).reduce((n,x)=>n+x,0);}}
     return value||(a.kind==='useTrigger'?-1:-20);
    }
   }
  }
  if(c?.supportBatch==='phase-556'&&['play','useTrigger'].includes(a.kind)){const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),danger=entryExhaustion236(c,source);if(danger!==null)return danger;}
  if(c?.supportBatch==='phase-554'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)){const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),{exhaustion}=extra.six.entryPlan549(v,p,c,source);if(exhaustion!==null)return exhaustion;}
  if(c?.supportBatch==='phase-550'&&['play','useTrigger'].includes(a.kind)&&!deckLocked(v,p)){
   const n=(c.g34Tasks||[]).filter(d=>d.op==='Mill').reduce((n,d)=>n+d.n,0);if(n>0&&n>=me.deckCount)return -1000;
  }
  if(c?.supportBatch==='phase-549'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=c.type==='creature'?30+aiCost(c)*2:0,muted=source&&(abilitiesIgnored(v,source)||c.type==='creature'&&(selfTriggersStopped(v,p)||extra.muteEntry(v,p)));if(muted)return body||-20;
   const {defs,exhaustion}=extra.six.entryPlan549(v,p,c,source);if(exhaustion!==null)return exhaustion;const modes=defs.find(d=>d.op==='Choose')?.modes,ctx={p,source:c.id},value=(modes?Math.max(...modes.map(m=>extra.six.modeScore(v,ctx,m.defs))):extra.six.modeScore(v,ctx,defs))+defs.filter(d=>d.op==='ShieldTop'&&canAddShield(v,p)).length*10;return body+value>0?body+value:(a.kind==='useTrigger'?-1:-20);
  }
  if(c?.g548SeedEntry&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),defs=source?extra.six.seedWatches548(v,p,source,{prospective:true}).flatMap(w=>w.defs):[],value=extra.six.modeScore(v,{p,source:c.id},defs);return value<=-900||value>0?value:(a.kind==='useTrigger'?-1:-20);
  }
  if(c?.supportBatch==='phase-234'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)),shield=c.exLife&&canAddShield(v,p)?1:0,draw=muted?0:(c.g34Tasks||[]).filter(d=>d.op==='Draw').reduce((n,d)=>n+d.n,0);
   if(shield&&shield>=me.deckCount)return -1000;
   if(draw&&draw+shield>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
  }
  if(c?.supportBatch==='phase-233'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p));
   if(!muted){const drains=(c.g34Tasks||[]).filter(d=>['Draw','Ramp'].includes(d.op)&&!d.optional&&d.owner!=='opponent'),n=drains.reduce((n,d)=>n+d.n,0);if(n&&n>=me.deckCount)return drains.every(d=>d.op==='Draw')&&living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;}
  }
  if(c?.supportBatch==='phase-232'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)),decline=a.kind==='useTrigger'?-1:-20;
   // Until a beneficial replay line is evaluated, avoid spending mana to return Laiya itself.
   if(c.g34Tasks?.some(d=>d.op==='Target'&&d.owner==='self'&&d.to==='hand'))return muted?30+aiCost(c)*2:decline;
   if(c.type==='spell'){
    if(muted)return decline;
    const draw=c.g34Tasks.filter(d=>d.op==='Draw').reduce((n,d)=>n+d.n,0);
    if(draw&&draw>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
    let value=draw*10;
    for(const d of c.g34Tasks)if(d.op==='Target'||d.op==='Sweep'){
     const values=(xs,owner)=>living(xs).filter(x=>extra.six.matches(v,owner,x,d.filter)&&extra.canLeave(v,owner,x)&&(d.op==='Sweep'||extra.targetable(v,p,owner,x))).map(x=>14+2*aiCost(effectiveCard(x,v))+currentPower(x)/3000);
     value+=d.op==='Target'?Math.max(0,...values(them.battle,1-p)):values(them.battle,1-p).reduce((n,v)=>n+v,0)-(d.both?values(me.battle,p).reduce((n,v)=>n+v,0):0);
    }
    return value>0?value:decline;
   }
  }
  if(['phase-264','phase-266','phase-270'].includes(c?.supportBatch)&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)){
   const depletion=(c.g34Tasks||[]).filter(d=>d.op==='IfOwn'&&extra.six.ownCondition(v,p,d.filter)).flatMap(d=>d.defs).filter(d=>['Ramp','ShieldTop'].includes(d.op)).reduce((n,d)=>n+d.n,0);if(depletion&&depletion>=me.deckCount)return -1000;
  }
  if(c?.supportBatch==='phase-262'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),entry=c.type==='creature',body=entry?30+aiCost(c)*2:c.type==='seed'?18+aiCost(c):0,muted=c.type==='spell'?spellIgnored(v,c):entry&&source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p));
   if(muted)return body||-20;
   const exhaustion=entryExhaustion236(c,entry?source:null,{entry});if(exhaustion!=null)return exhaustion;
   const tasks=c.g34Tasks||[],count=tasks.find(d=>d.op==='CountDraw'),shako=living(me.battle).some(y=>effectiveCard(y,v).shako),potential=count?me.battle.filter(y=>!y.sealed&&extra.six.matches(v,p,y,count.filter)).length+(c.type==='seed'&&extra.six.matches(v,p,{cardId:c.id},count.filter)?1:0):0;
   if(count&&shako&&potential>=me.deckCount&&me.deckCount>0)return 1000;
   const draw=tasks.filter(d=>d.op==='Draw').reduce((n,d)=>n+d.n,0)+(count?Math.min(potential,Math.max(0,me.deckCount-1)):0),hand=me.hand.length-(source&&me.hand.some(y=>y.uid===source.uid)?1:0)+draw,wrapper=tasks.find(d=>d.op==='HandCost262'),d=wrapper?.defs[0],filter={...d?.filter,...(wrapper?.below?{belowCost:hand}:{max:hand})},targets=(xs,owner)=>living(xs).filter(y=>extra.six.matches(v,owner,y,filter)&&(d?.op==='Freeze262'||extra.canLeave(v,owner,y))).map(y=>12+2*aiCost(effectiveCard(y,v))+currentPower(y)/3000),enemy=targets(them.battle,1-p),net=d?.op==='Target'?Math.max(0,...enemy):enemy.reduce((n,x)=>n+x,0)-(d?.both?targets(me.battle,p).reduce((n,x)=>n+x,0):0);
   return body+draw*5+net;
  }
  if(['phase-212','phase-215','phase-380'].includes(c?.supportBatch)&&c.g34Tasks?.some(d=>d.op==='Sweep'&&(d.both||d.g215Sweep))&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)),body=c.type==='creature'?30+aiCost(c)*2:0;
   if(muted)return body||-20;
   const sweep=c.g34Tasks.find(d=>d.op==='Sweep'&&(d.both||d.g215Sweep)),value=(xs,owner)=>living(xs).filter(x=>extra.six.matches(v,owner,x,sweep.filter)&&extra.canLeave(v,owner,x)).reduce((n,x)=>n+14+2*aiCost(effectiveCard(x,v))+currentPower(x)/3000,0),net=value(them.battle,1-p)-(sweep.both?value(me.battle,p):0);
   return body+net>0?body+net:(a.kind==='useTrigger'?-1:-20);
  }
  if(c?.supportBatch==='phase-223'&&['play','useTrigger'].includes(a.kind)){const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=c.type==='creature'?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)),draw=muted?0:(c.g34Tasks||[]).filter(t=>t.op==='Draw').reduce((n,t)=>n+t.n,0);if(draw&&draw>=me.deckCount&&!living(me.battle).some(y=>effectiveCard(y,v).shako))return -1000;return body+(muted?-20:them.hand.length?8+Math.min(5,them.hand.length)*(c.g34Tasks?.some(t=>t.discard)?8:1):draw?10:-20);}
  if(c?.supportBatch==='phase-221'&&['play','useTrigger'].includes(a.kind)){
   const x=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=c.type==='spell'?spellIgnored(v,c):x&&(abilitiesIgnored(v,x)||selfTriggersStopped(v,p)||extra.muteEntry(v,p));
   if(!muted){const active=defs=>defs.flatMap(d=>d.op==='IfOwn'?(extra.six.ownCondition(v,p,d.filter)?active(d.defs):[]):[d]),defs=active(c.g34Tasks||[]),draw=defs.filter(d=>d.op==='Draw').reduce((n,d)=>n+d.n,0),shield=canAddShield(v,p)?defs.filter(d=>d.op==='ShieldTop').reduce((n,d)=>n+d.n,0):0,shako=living(me.battle).some(y=>effectiveCard(y,v).shako);if((shield>0&&shield>=me.deckCount)||(draw>0&&draw+shield>=me.deckCount&&!shako))return -1000;}
  }
  if(c?.supportBatch==='phase-218'&&['play','useTrigger'].includes(a.kind)){
   const body=c.type==='creature'?30+aiCost(c)*2:0,source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p));if(muted)return body||-20;
   const t=c.g34Tasks[0],value=(xs,owner)=>living(xs).filter(x=>!x.tapped&&extra.six.matches(v,owner,x,t.filter)).reduce((n,x)=>n+8+aiCost(effectiveCard(x,v)),0),net=value(them.battle,1-p)-(t.both?value(me.battle,p):0);return body+net>0?body+net:(a.kind==='useTrigger'?-1:-20);
  }
  if(c?.supportBatch==='phase-366'&&['play','useTrigger'].includes(a.kind)){
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),entry=c.type==='creature',body=entry?30+aiCost(c)*2:0,muted=c.type==='spell'?spellIgnored(v,c):source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)||living(them.battle).some(y=>effectiveCard(y,v).selfEntrySilence));if(muted||deckLocked(v,p))return body||-20;
   const d=c.g34Tasks[0],n=d.g201Search?me.deckCount:Math.min(lookCount(v,p,d.n),me.deckCount),required=d.rest==='mana'||d.stages.some(q=>q.to==='hand'&&!q.optional);if(required&&n>=me.deckCount&&n>0)return -1000;
   const useful=d.g201Search?n>1:n>0;return body+(useful?(d.rest==='mana'&&me.mana.length<7?28:20):body?0:-20);
  }
  if(c?.type==='creature'&&c.g34Tasks?.some(d=>d.op==='GroupGrant364')&&['play','useTrigger'].includes(a.kind)){const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid),body=30+aiCost(c)*2,muted=source&&(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p));return body+(muted?0:extra.six.modeScore(v,{p,source:c.id},c.g34Tasks));}
  if(c?.supportBatch==='phase-607'&&['play','useTrigger'].includes(a.kind)){
   const body=c.type==='creature'?25+aiCost(c)*2:0,decline=a.kind==='useTrigger'?-1:-20;
   if(c.g607HandOnly||c.g1275HandOnly)return body+14;
   if(!body&&spellIgnored(v,c))return decline;
   if(body&&(selfTriggersStopped(v,p)||extra.muteEntry(v,p)))return body;
   const defs=c.g34Tasks,ctx={p,source:c.id},modes=defs[0].modes;
   const score=modes?Math.max(...modes.filter(m=>!m.condition||extra.six.ownCondition(v,p,m.condition)).map(m=>extra.six.modeScore(v,ctx,m.defs))):extra.six.modeScore(v,ctx,defs);
   return body+Math.max(0,score)||decline;
  }
  if(['phase-606','phase-608'].includes(c?.supportBatch)&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;
   if(spellIgnored(v,c))return decline;
   const defs=c.g34Tasks,ctx={p,source:c.id},modes=defs[0].modes;
   const score=modes?Math.max(...modes.filter(m=>!m.condition||extra.six.ownCondition(v,p,m.condition)).map(m=>extra.six.modeScore(v,ctx,m.defs))):extra.six.modeScore(v,ctx,defs);
   return score>0?score:decline;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&s.decision.task.owner==='self'&&card(s.decision.task.source).supportBatch==='phase-613'){
   const {grant}=s.decision.task,uid=s.decision.choices[a.choice]?.value?.uid,x=uid&&find(p,uid);
   if(!x)return 0;
   const target=effectiveCard(x,v);
   if(grant?.speedAttacker)return !x.tapped&&x.entered===v.turn&&!target.speedAttacker&&!isEvolution(x)&&!target.noAttack?20+aiCost(target):0;
   if(grant?.unblockable)return canAttack(v,p,x)&&!target.unblockable?20+aiCost(target):0;
   return (canAttack(v,p,x)?20:0)+aiCost(target);
  }
  if(a.kind==='play'&&c&&(card(c.id).supportBatch==='phase-613'||c.g34Tasks?.some(d=>d.op==='TurnAttackDraw613'))){
   const defs=c.g34Tasks,ctx={p,source:c.id};
   const ready=()=>living(me.battle).filter(x=>canAttack(v,p,x));
   const blockers=()=>living(them.battle).some(x=>!x.tapped&&effectiveCard(x,v).blocker);
   if(c.type==='spell'){
    if(spellIgnored(v,c))return -20;
    if(defs.some(d=>d.op==='TurnAttackDraw613')){
     const attacks=ready().length,draws=extra.six.attackDraws613(v,p).length+1;
     if(!attacks||me.deckCount<=draws)return -20;
     return 10+Math.min(attacks,Math.floor((me.deckCount-1)/draws))*12+(blockers()?16:0);
    }
    const remove=extra.six.modeScore(v,ctx,defs.filter(d=>d.owner!=='self'));
    const boost=defs.some(d=>d.owner==='self'&&ready().some(x=>extra.six.matches(v,p,x,d.filter)))?14:0;
    return remove+boost||-20;
   }
   const body=25+aiCost(c)*2;
   if(c.neoEvolution)return body;
   return body+Math.min(12,living(me.battle).filter(x=>!x.tapped&&x.entered===v.turn&&!effectiveCard(x,v).speedAttacker&&!isEvolution(x)).length*6);
  }
  if(c&&card(c.id).supportBatch==='phase-612'&&['play','useTrigger'].includes(a.kind)){
   const face=a.kind==='useTrigger'?playFaces(card(c.id))[a.face??0]:c;
   const ctx={p,source:face.id};
   if(face.type==='spell'){
    const value=spellIgnored(v,face)?0:extra.six.modeScore(v,ctx,face.g34Tasks);
    return value>0?value+(a.kind==='useTrigger'?10:-8):a.kind==='useTrigger'?-1:-20;
   }
   const body=25+aiCost(face)*2,source=me.hand.find(x=>x.uid===a.uid);
   if(source&&abilitiesIgnored(v,source))return body;
   if(face.g349SummonAuras)return body+Math.min(16,me.hand.filter(x=>card(x).type==='creature'&&numeric(card(x).power)>=6000).length*5);
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p)||them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return body;
   const modes=face.g34Tasks[0].modes;
   const value=modes?Math.max(...modes.map(m=>extra.six.modeScore(v,ctx,m.defs))):extra.six.modeScore(v,ctx,face.g34Tasks);
   return body+value;
  }
  if(c&&card(c.id).supportBatch==='phase-611'&&['play','useTrigger'].includes(a.kind)){
   const face=a.kind==='useTrigger'?playFaces(card(c.id))[a.face??0]:c;
   const ctx={p,source:face.id};
   if(face.type==='spell'){
    const shield=face.g34Tasks[0].to==='shields';
    const decline=a.kind==='useTrigger'?-1:-20;
    if(spellIgnored(v,face)||shield&&!canAddShield(v,1-p))return decline;
    const value=extra.six.modeScore(v,ctx,face.g34Tasks)-(shield?(them.shields<=1?20:8):0);
    return value>0?value+10:decline;
   }
   const body=25+aiCost(face)*2,source=me[a.origin||'hand']?.find(x=>x.uid===a.uid);
   if(source&&abilitiesIgnored(v,source))return body;
   if(face.g401ShieldSaver)return body+(me.shields>0?10:0);
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p)||them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return body;
   return body+Math.min(them.hand.length,face.g34Tasks[0].n)*12;
  }
  if(a.kind==='play'&&c?.supportBatch==='phase-610'){
   const body=25+aiCost(c)*2;
   if(abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return body;
   if(c.g204SpellWatch)return body+12;
   if(c.g174End)return body+(them.hand.length>=me.hand.length&&me.deckCount>1?10:0);
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p)||them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)||them.mana.length<=me.mana.length)return body;
   if(me.deckCount<=2)return -1000;
   return body+24;
  }
  if(c?.supportBatch==='phase-622'&&c.triggerPlus&&['play','useTrigger'].includes(a.kind)){
   const allies=living(me.battle),attacks=living(them.battle).filter(x=>!x.tapped&&!effectiveCard(x,v).noPlayerAttack);
   if(!allies.length||!attacks.length||spellIgnored(v,c))return -1;
   const available=allies.filter(x=>!x.tapped||canUntap(x));
   const added=available.filter(x=>x.tapped||!effectiveCard(x,v).blocker).length;
   const plus=a.kind==='useTrigger'&&me.hand.some(x=>x.uid===a.uid&&x.triggerPlus);
   return Math.min(attacks.length,added)*19+(plus?Math.min(attacks.length,available.length)*25:0);
  }
  if(c?.supportBatch==='phase-632'&&['play','useTrigger'].includes(a.kind)){
   if(c.g571Saver){
    const targets=living(them.battle).filter(x=>costValue(effectiveCard(x,v))<=3&&extra.targetable(v,p,1-p,x));
    const ally=living(me.battle).some(x=>currentPower(x)>=12000);
    const entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!extra.muteEntry(v,p);
    return 8+(ally?14:0)+(entry&&targets.length?24:0);
   }
   if(spellIgnored(v,c))return -20;
   const allies=living(me.battle).filter(x=>currentPower(x)<=5000&&extra.targetable(v,p,p,x));
   const enemies=living(them.battle).filter(x=>currentPower(x)<=5000&&extra.targetable(v,p,1-p,x)&&extra.canLeave(v,1-p,x));
   if(!allies.length||!enemies.length)return -20;
   const sacrifice=Math.min(...allies.map(x=>extra.canLeave(v,p,x)?aiCost(effectiveCard(x,v)):0));
   const threat=Math.max(...enemies.map(x=>aiCost(effectiveCard(x,v))+(v.attack?.attacker===x.uid?3:0)));
   return threat>=sacrifice?12+(threat-sacrifice)*5:-5;
  }
  if(a.kind==='extended'&&s.decision?.task?.g587AfterSelection&&card(s.decision.task.source)?.supportBatch==='phase-632'){
   const x=find(p,s.decision.choices[a.choice]?.value?.uid);
   if(x){
    const body=effectiveCard(x,v);
    if(!extra.canLeave(v,p,x)||extra.six.destroySafe409(v,x)||body.caddy)return 30;
    return (body.g172Death?.length?8:0)-aiCost(body)*3-currentPower(x)/1000;
   }
  }
  if(c?.supportBatch==='phase-631'&&['play','useTrigger'].includes(a.kind)){
   if(spellIgnored(v,c))return -20;
   const targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x));
   if(!targets.length)return -15;
   if(c.gStrike)return deckLocked(v,1-p)?-15:Math.max(...targets.map(x=>22+aiCost(effectiveCard(x,v))*2));
   return Math.max(...targets.map(destroyAndMill631));
  }
  if(a.kind==='extended'&&s.decision?.task?.g631MillCost){
   const x=find(1-p,s.decision.choices[a.choice]?.value?.uid);
   if(x)return destroyAndMill631(x);
  }
  if(c?.supportBatch==='phase-630'&&['play','useTrigger'].includes(a.kind)){
   if(spellIgnored(v,c))return -20;
   if(c.normalCharger){
    const ramp=me.mana.length<7&&!extra.manaRedirect(v,p)?12:0;
    return me.hand.some(cheapExecution)?24+ramp:ramp-8;
   }
   const danger=entryExhaustion236(c,null,{entry:false});
   if(danger!==null)return danger;
   const trigger=a.kind==='useTrigger',bonus=trigger&&me.hand.some(x=>x.uid===a.uid&&x.superTrigger)&&me.deckCount>3&&canAddShield(v,p);
   const deployable=me.hand.filter(x=>card(x).type==='creature'&&costValue(card(x))<=4&&extra.six.canPut(v,p,x,'hand'));
   const block=deployable.some(x=>card(x).blocker);
   return (trigger?16:me.hand.length<=3?10:1)+Math.min(2,deployable.length)*13+(trigger&&block?16:0)+(bonus?35:0);
  }
  if(c?.supportBatch==='phase-629'&&['play','useTrigger','declareDDD','summonDDD','evolve','triggerEvolve'].includes(a.kind)){
   if(c.ddd){
    if(spellIgnored(v,c))return -20;
    const danger=entryExhaustion236(c,null,{entry:false});
    if(danger!==null)return danger;
    const followUp=me.hand.some(cheapExecution);
    return followUp?34:me.hand.length<=3?14:a.kind==='play'?1:-1;
   }
   const source=me.hand.find(x=>x.uid===a.uid);
   const defs=c.g34Tasks.flatMap(d=>d.op==='IfNeo563'?(a.baseUid?d.defs:[]):[d]);
   const danger=entryExhaustion236(c,source,{defs});
   if(danger!==null)return danger;
   if(a.kind==='evolve'||a.kind==='triggerEvolve'){
    const base=find(p,a.baseUid);
    return base?24-aiCost(effectiveCard(base,v))-(base.tapped?9:0):16;
   }
   return 33+(living(them.battle).some(x=>!effectiveCard(x,v).noAttack)?14:0);
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Execute'&&s.decision.task.nonCreature){
   const option=s.decision.choices[a.choice],value=option?.value;
   if(value){
    const x=me[value.origin].find(x=>x.uid===value.uid),face=x&&playFaces(card(x))[value.face];
    if(face?.type==='spell'){
     if(spellIgnored(v,face))return -20;
     const danger=entryExhaustion236(face,null,{entry:false});
     if(danger!==null)return danger;
    }
   }
  }
  if(c?.supportBatch==='phase-628'&&['play','useTrigger','declareDDD','summonDDD'].includes(a.kind)){
   if(spellIgnored(v,c))return -20;
   if(c.ddd){
    if(me.deckCount<=1&&!deckLocked(v,p)&&!living(me.battle).some(x=>effectiveCard(x,v).shako))return -1000;
    const enemies=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)&&extra.canLeave(v,1-p,x));
    const bounce=enemies.map(x=>12+aiCost(effectiveCard(x,v))*2).sort((a,b)=>b-a).slice(0,2).reduce((n,x)=>n+x,0);
    return bounce+(a.kind==='useTrigger'||me.hand.length<=3?8:0);
   }
   const allies=living(me.battle).filter(x=>!x.tapped||canUntap(x));
   const attackers=living(them.battle).filter(x=>!effectiveCard(x,v).noAttack);
   if(!allies.length||!attackers.length)return -15;
   return (allies.some(x=>x.tapped)?24:12)+(me.shields<=2?14:0);
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.supportBatch==='phase-628'){
   const x=find(p,s.decision.choices[a.choice]?.value?.uid);
   if(x){
    if(x.tapped&&!canUntap(x))return -10;
    const stronger=living(them.battle).some(y=>currentPower(y)>currentPower(x)&&currentPower(y)<=currentPower(x)+4000);
    return 10+(x.tapped?14:0)+(stronger?12:0)+Math.min(10,currentPower(x)/1500);
   }
  }
  if(c?.supportBatch==='phase-627'&&a.kind==='play'){
   if(c.type==='spell'){
    if(spellIgnored(v,c)||(v.extLimits||[]).some(l=>l.kind==='g627AttackCap'&&l.player===1-p))return -20;
    const threats=living(them.battle).filter(x=>!effectiveCard(x,v).noAttack).length;
    return threats>=2?Math.min(66,(threats-1)*(me.shields<=2?28:18)+(me.shields<=2?16:0)):-15;
   }
   const body=30+aiCost(c)*2,source=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(abilitiesIgnored(v,source))return body;
   const entry=!selfTriggersStopped(v,p)&&!extra.muteEntry(v,p);
   return body+12+(entry&&me.deckCount>1&&canAddShield(v,p)&&!deckLocked(v,p)?12:0);
  }
  if(c?.supportBatch==='phase-626'&&['play','useTrigger'].includes(a.kind)){
   const ctx={p,source:c.id};
   if(c.type==='spell'){
    if(spellIgnored(v,c))return -20;
    const value=Math.max(...c.g34Tasks[0].modes.map(m=>extra.six.modeScore(v,ctx,m.defs)));
    return value>0?value:-20;
   }
   const source=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   const body=30+aiCost(c)*2;
   if(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p))return body;
   const stays=extra.six.ownCondition(v,p,{creatureOrSeed:true,color:'火',g258Civil:2});
   return (stays?body:0)+extra.six.modeScore(v,ctx,c.g34Tasks)-(stays?0:6);
  }
  if(a.kind==='useTrigger'&&c?.supportBatch==='phase-625'&&c.triggerPlus&&!deckLocked(v,p)){
   const source=me.hand.find(x=>x.uid===a.uid&&x.triggerPlus);
   if(source&&canAddShield(v,p)&&entryExhaustion236(c,source,{defs:c.g34Plus})===-1000)return -1000;
  }
  if((c?.g624EntryResponse||c?.supportBatch==='phase-625')&&a.kind==='play'){
   const body=30+aiCost(c)*2;
   const redundant=living(me.battle).some(x=>{
    const ally=effectiveCard(x,v);
    return c.g591HandShield?ally.g591HandShield:ally.g624EntryResponse===c.g624EntryResponse;
   });
   return body+(redundant||abilitiesIgnored(v,{cardId:c.id,uid:a.uid})?0:20);
  }
  if(c?.supportBatch==='phase-621'&&a.kind==='play'){
   const body=30+aiCost(c)*2;
   if(abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return body;
   if(c.g621NonSummon==='skip')return body+(them.mana.length<=4?16:8);
   if(c.g621NonSummon==='bottom')return body+8;
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p))return body;
   return body+extra.six.modeScore(v,{p,source:c.id},c.g34Tasks);
  }
  if(c?.g619Tax&&a.kind==='play'){
   const body=30+aiCost(c)*2;
   if(abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return body;
   return body+Math.max(5,18-2*them.mana.length);
  }
  if(c?.supportBatch==='phase-618'&&c.type==='spell'&&a.kind==='play'){
   const value=spellIgnored(v,c)?0:extra.six.modeScore(v,{p,source:c.id},c.g34Tasks);
   return value>0?value:-20;
  }
  if(c?.supportBatch==='phase-617'&&['play','useTrigger'].includes(a.kind)){
   const body=25+aiCost(c)*2,source={cardId:c.id,uid:a.uid};
   if(abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p))return body;
   const ctx={p,source:c.id};
   if(c.g617OpponentElementLeaves){
    const plus=a.kind==='useTrigger'&&me.hand.some(x=>x.uid===a.uid&&x.triggerPlus);
    return body+Math.min(12,living(them.battle).length*3)+(plus?extra.six.modeScore(v,ctx,c.g34Plus):0);
   }
   if(c.evolvedEntryOnly){
    const evolves=evolutionBases(v,p,c).length>0;
    return body+(evolves?extra.six.modeScore(v,ctx,c.g34Tasks):0);
   }
   const value=extra.six.modeScore(v,ctx,c.g34Tasks);
   return value<=-900?value:body+value;
  }
  if(c?.supportBatch==='phase-614'&&['play','useTrigger'].includes(a.kind)){
   const ctx={p,source:c.id};
   if(c.type==='spell'){
    const value=spellIgnored(v,c)?0:extra.six.modeScore(v,ctx,c.g34Tasks);
    return value>0?value+12:(a.kind==='useTrigger'?-1:-20);
   }
   const body=25+aiCost(c)*2;
   if(abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return body;
   if(c.g614GraveNameSpellLock)return body+Math.min(15,them.grave.filter(x=>!x.faceDown&&playFaces(card(x)).some(graveLockSpell614)).length*5);
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p)||them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return body;
   return body+extra.six.modeScore(v,ctx,c.g34Tasks);
  }
  if(a.kind==='play'&&c&&card(c.id).supportBatch==='phase-609'){
   const ctx={p,source:c.id};
   if(c.type==='spell'){
    const value=spellIgnored(v,c)?0:extra.six.modeScore(v,ctx,c.g34Tasks);
    return value>0?value+12:-20;
   }
   const body=25+aiCost(c)*2;
   if(abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return body;
   if(c.g609TapEntry)return body+(me.battle.some(x=>effectiveCard(x,v).g609TapEntry)?0:16);
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p)||them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return body;
   return body+extra.six.modeScore(v,ctx,c.g34Tasks);
  }
  if(c?.supportBatch==='phase-605'&&['play','useTrigger'].includes(a.kind)){
   const body=25+aiCost(c)*2;
   if(c.g536ShieldLeft)return body+Math.min(16,me.hand.filter(x=>{const d=card(x);return d.blocker&&aiCost(d)<=7;}).length*8);
   if(selfTriggersStopped(v,p)||extra.muteEntry(v,p))return body;
   if(c.g31ZeroRise)return body+(living(them.battle).length?24:0);
   return body+(them.hand.length?12:0);
  }
  if(c?.supportBatch==='phase-604'&&['play','useTrigger'].includes(a.kind)){
   const body=c.type==='creature'?25+aiCost(c)*2:0,decline=a.kind==='useTrigger'?-1:-20;
   if(!body&&spellIgnored(v,c))return decline;
   if(body&&(selfTriggersStopped(v,p)||extra.muteEntry(v,p)))return body;
   const ctx={p,source:c.id},first=(c.g34Tasks||c.g174End)[0];
   if(first.op==='Choose'){
    const modes=first.modes.filter(m=>!m.condition||extra.six.ownCondition(v,p,m.condition));
    const score=Math.max(0,...modes.map(m=>extra.six.modeScore(v,ctx,m.defs)));
    return body+score||decline;
   }
   if(first.op==='IfOwn'&&!extra.six.ownCondition(v,p,first.filter))return body;
   return body+extra.six.modeScore(v,ctx,first.defs||[first]);
  }
  if(c?.supportBatch==='phase-603'&&['play','useTrigger','summonDDD'].includes(a.kind)){
   const body=c.type==='creature'?25+aiCost(c)*2:0,decline=a.kind==='play'?-20:-1,ctx={p,source:c.id};
   if(c.type==='spell'&&spellIgnored(v,c))return decline;
   if(body&&(selfTriggersStopped(v,p)||extra.muteEntry(v,p)))return body;
   const defs=c.g34Tasks,first=defs[0];
   if(first.op==='Look')return deckLocked(v,p)?decline:me.deckCount<=1?-1000:me.mana.length<6?25:11;
   if(first.g603Draw&&!first.g603Draw.optional&&me.deckCount<=2)return -1000;
   if(first.op==='Choose')return body+Math.max(0,...first.modes.map(m=>extra.six.modeScore(v,ctx,m.defs)));
   const active=defs.flatMap(d=>d.op==='IfOwn'?(extra.six.ownCondition(v,p,d.filter)?d.defs:[]):[d]);
   return extra.six.modeScore(v,ctx,active);
  }
  if(c?.type==='spell'&&c.supportBatch==='phase-602'&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;
   if(spellIgnored(v,c))return decline;
   const ctx={p,source:c.id},modes=c.g34Tasks[0]?.modes;
   const bonus=a.kind==='useTrigger'&&me.hand.some(x=>x.uid===a.uid&&x.triggerPlus)?c.g34Plus||[]:[];
   const score=modes?Math.max(...modes.filter(m=>!m.condition||extra.six.ownCondition(v,p,m.condition)).map(m=>extra.six.modeScore(v,ctx,m.defs))):
    extra.six.modeScore(v,ctx,[...c.g34Tasks,...bonus]);
   return score>0?score:decline;
  }
  if(c?.type==='spell'&&card(c.id).supportBatch==='phase-596'&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;
   if(spellIgnored(v,c))return decline;
   const ctx={p,source:c.id},bonus=a.kind==='useTrigger'&&me.hand.some(x=>x.uid===a.uid&&x.triggerPlus);
   let score=extra.six.modeScore(v,ctx,c.g34Tasks)+(bonus&&c.g34Plus?extra.six.modeScore(v,ctx,c.g34Plus):0);
   const shieldSweep=c.g34Tasks.find(d=>d.op==='IfOwn'&&d.filter.g334ZoneCount?.sumBoth);
   if(shieldSweep&&(v.g1303OniClock?.[p]===v.turn||me.shields+them.shields-Number(me.shields>0)<=shieldSweep.filter.g334ZoneCount.max))score+=extra.six.modeScore(v,ctx,shieldSweep.defs);
   const offer=c.g34Tasks.find(d=>d.op==='Offer');
   if(offer)score+=Math.max(0,extra.six.modeScore(v,ctx,offer.defs)-(me.shields===1?18:5));
   return score>0?score:decline;
  }
  if(c?.supportBatch==='phase-601'&&c.g34Tasks?.some(d=>d.op==='Target'&&d.filter?.g510NonMulticolor)&&['play','useTrigger'].includes(a.kind)){
   const creature=c.type==='creature',body=creature?27+aiCost(c)*2:0,decline=a.kind==='useTrigger'?-1:-20;
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid);
   if(creature?(source&&abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)):spellIgnored(v,c))return creature?body:decline;
   const ctx={p,source:c.id},value=extra.six.modeScore(v,ctx,c.g34Tasks);
   const hunter=c.g34Tasks.find(d=>d.op==='IfOwn');
   const tap=hunter&&extra.six.ownCondition(v,p,hunter.filter)?extra.six.modeScore(v,ctx,hunter.defs):0;
   return body+value+tap||decline;
  }
  if(c?.supportBatch==='phase-600'&&['play','useTrigger'].includes(a.kind)){
   const creature=c.type==='creature',body=creature?26+aiCost(c)*2:0,decline=a.kind==='useTrigger'?-1:-20;
   const source=me[a.origin||'hand']?.find(x=>x.uid===a.uid);
   if(creature?(source&&abilitiesIgnored(v,source)||selfTriggersStopped(v,p)||extra.muteEntry(v,p)):spellIgnored(v,c))return creature?body:decline;
   if(c.g600OverManaEntry)return body+(them.mana.length<6?10:2);
   const ctx={p,source:c.id},defs=c.g34Tasks;
   if(defs.some(d=>d.op==='Sweep'&&d.to==='shields')&&!canAddShield(v,1-p))return decline;
   const ramp=defs.find(d=>d.op==='IfOwn'&&d.filter.g334ZoneCount?.zone==='mana');
   const manaRemoval=defs.some(d=>d.op==='Select'&&d.to==='mana'&&d.owner==='opponent');
   const canRemove=manaRemoval&&living(them.battle).some(y=>extra.targetable(v,p,1-p,y)&&extra.canLeave(v,1-p,y));
   const value=manaRemoval?extra.six.modeScore(v,ctx,[{op:'Target',to:'mana'}]):extra.six.modeScore(v,ctx,defs);
   const willRamp=ramp&&me.mana.length<them.mana.length+Number(canRemove);
   const score=value+(willRamp&&!deckLocked(v,p)?extra.six.modeScore(v,ctx,ramp.defs):0);
   return score<=-900?score:body+score>0?body+score:decline;
  }
  if(c?.type==='spell'&&(c.normalCharger||c.crystalCharger)&&c.g34Tasks?.length===1&&c.g34Tasks[0].op==='Target'&&c.g34Tasks[0].filter?.blocker&&a.kind==='play'){
   if(spellIgnored(v,c))return -20;
   const removal=extra.six.modeScore(v,{p,source:c.id},c.g34Tasks);
   if(c.g66Role==='meteor')return removal+(me.mana.length<7&&!extra.manaRedirect(v,p)?23:0);
   return (me.mana.length<6?22:12)+removal;
  }
  if(c?.type==='spell'&&c.g34Tasks?.some(d=>d.op==='GroupGrant364')&&['play','useTrigger'].includes(a.kind)){
   if(spellIgnored(v,c))return -20;let value=extra.six.modeScore(v,{p,source:c.id},c.g34Tasks);if(c.normalCharger)value+=me.mana.length<6?14:8;if(c.g34Tasks.some(d=>d.op==='ShieldHand'))value+=me.shields>1?5:me.shields?-12:0;return value>0?value:(a.kind==='useTrigger'?-1:-20);
  }
  if(c?.supportBatch==='phase-214'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)){
   if(spellIgnored(v,c))return -20;const modes=c.g34Tasks?.find(d=>d.op==='Choose')?.modes,ctx={p,source:c.id},value=modes?Math.max(0,...modes.map(m=>extra.six.modeScore(v,ctx,m.defs))):extra.six.modeScore(v,ctx,c.g34Tasks);return value>0?value:(a.kind==='useTrigger'?-1:-20);
  }
  if(c?.supportBatch==='phase-201'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c))return !deckLocked(v,p)&&me.deckCount>1?20:(a.kind==='useTrigger'?-1:-20);
  if(c?.supportBatch==='phase-200'&&['play','useTrigger','extended'].includes(a.kind)){
   const deployment=a.kind==='extended'&&s.decision?.task?.g195HandDeploy,x=me.hand.find(x=>x.uid===(deployment?s.decision.choices[a.choice]?.value?.uid:a.uid)),muted=c.type==='spell'?spellIgnored(v,c):x&&(abilitiesIgnored(v,x)||c.type==='creature'&&(selfTriggersStopped(v,p)||extra.muteEntry(v,p)));
   if((a.kind!=='extended'||deployment)&&!muted){const look=c.g34Tasks?.find(d=>d.g200Search),n=look&&!deckLocked(v,p)?Math.min(lookCount(v,p,look.n),me.deckCount):0,mandatory=look&&(look.rest==='mana'||look.rest==='grave'||look.rest==='top'&&look.stages[0].to==='grave');if(n&&mandatory&&(look.rest==='top'?1:n)>=me.deckCount)return -1000;
    if(c.type==='spell')return (c.normalCharger?12:0)+(n?20:0)||(a.kind==='useTrigger'?-1:-20);
   }
  }
  if(c?.supportBatch==='phase-199'&&c.type==='spell'&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)){
   // Evaluate only public target states and hand counts; discard identities remain private.
   const power199=x=>power(x,x.uid===v.attack?.attacker||x.uid===v.attackLifecycle?.uid&&(x.incarnation||0)===(v.attackLifecycle.incarnation||0),v);let value=c.normalCharger?12:0;for(const d of manaEffects(c.g34Tasks)){
    if(d.op==='Discard')value+=d.owner==='self'?-8*Math.min(d.n,me.hand.filter(x=>x.uid!==a.uid).length):18*Math.min(d.n,them.hand.length);
    if(d.op==='Target'){const f=d.filter||{},rows=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)&&(!f.tapped||x.tapped)&&(!f.untapped||!x.tapped)&&(!f.blocker||effectiveCard(x,v).blocker)&&(f.minPower===undefined||power199(x)>=f.minPower)&&(f.maxPower===undefined||power199(x)<=f.maxPower));value+=Math.max(0,...rows.map(x=>14+2*aiCost(effectiveCard(x,v))+power199(x)/3000));}
   }return value||(a.kind==='useTrigger'?-1:-20);
  }
  if(a.kind==='extended'&&s.decision?.task?.g195HandDeploy&&c){
   const value=s.decision.choices[a.choice]?.value,x=value&&me.hand.find(x=>x.uid===value.uid);
   if(x&&!abilitiesIgnored(v,x)&&!(c.type==='creature'&&(selfTriggersStopped(v,p)||extra.muteEntry(v,p)))){
    let n=c.effect==='draw2'?2:c.effect==='magicDraw'?1:0;if(c.effect==='sixPhoto')for(const d of c.g34Tasks||[]){if(d.op!=='Draw'||d.optional||d.owner==='opponent')break;n+=d.n;}
    if(n>0&&n>=me.deckCount)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
   }
  }
  if(c?.g34Tasks?.some(d=>d.op==='IfOwnPower')&&['play','useTrigger'].includes(a.kind)){
   const decline=a.kind==='useTrigger'?-1:-20;if(spellIgnored(v,c))return decline;
   const condition=c.g34Tasks.find(d=>d.op==='IfOwnPower'),draws=living(me.battle).some(x=>power(x,x.uid===v.attack?.attacker,v)>=condition.minPower);
   if(draws&&me.deckCount<=1)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
   const first=c.g34Tasks[0],rows=living(them.battle).filter(x=>(first.op==='OpponentSelect'||extra.targetable(v,p,1-p,x))&&(!first.filter?.untapped||!x.tapped)&&(!first.g193Tap||!x.tapped));
   const removal=rows.map(x=>first.g193Tap?8+aiCost(effectiveCard(x,v)):14+aiCost(effectiveCard(x,v))*2+currentPower(x)/3000-(first.to==='mana'?3:0)).sort((a,b)=>b-a).slice(0,first.n||1).reduce((n,x)=>n+x,0);
   return removal+(draws?(me.hand.length<3?18:10):0)||decline;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&(card(s.decision.task.source)?.g143DeathTap||card(s.decision.task.source)?.g153Role==='thunder'||card(s.decision.task.source)?.g155Role==='veins'||card(s.decision.task.source)?.g157Role==='reflect')){const o=s.decision.choices[a.choice],x=find(1-p,o.value?.uid);return x?x.tapped?-5:25+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.g158Role==='twist'){const o=s.decision.choices[a.choice],x=find(1-p,o.value?.uid);return x?(currentPower(x)<=3000?40:8)+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.g143Role==='revGuillotine'){const o=s.decision.choices[a.choice],x=find(1-p,o.value?.uid);return x?(currentPower(x)<=Math.abs(s.decision.task.power)?40:8)+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Draw'&&(['rip','gaga'].includes(card(s.decision.task.source)?.g142Role)||card(s.decision.task.source)?.g145Role==='pekotan'||card(s.decision.task.source)?.g147Role==='hulk'||card(s.decision.task.source)?.g154Role==='north')){const n=s.decision.choices[a.choice]?.value;if(n&&me.deckCount<=n)return living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.g145Role==='drain'){const o=s.decision.choices[a.choice],x=find(1-p,o.value?.uid);return x?(currentPower(x)<=1000?40:8)+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='discard'&&card(s.decision.task.source)?.g129Role==='punish'){
   const o=s.decision.choices[a.choice],x=me.hand.find(x=>x.uid===o.value),d=x&&card(x);
   if(d)return (d.enemyDiscardDeploy||d.discardDeploy&&p!==v.active)&&canEnterCreature(s,p,d,{origin:'hand',execution:false})?100:15-aiCost(d);
  }
  if(c?.g129Role&&['play','useTrigger'].includes(a.kind)){
   const targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)),decline=a.kind==='useTrigger'?-1:-20;
   if(spellIgnored(v,c))return decline;
   if(c.g129Role==='stone')return them.mana.length>me.mana.length&&me.deckCount>1?38:decline;
   if(c.g129Role==='punish')return them.hand.length?38:decline;
   if(c.g129Role==='cannon')return targets.some(x=>currentPower(x)<=(me.mana.length>=7?6000:2000))?44:decline;
   if(c.g129Role==='smoke')return targets.some(x=>!x.tapped)?44:decline;
   if(c.g129Role==='swamp')return targets.some(x=>x.tapped&&currentPower(x)<=3000)?44:decline;
   if(c.g129Role==='draco'){
    if(me.deckCount<=1&&canAddShield(v,p)&&targets.some(x=>String(effectiveCard(x,v).race).includes('ドラゴン')))return decline;
    return targets.some(x=>!x.tapped||canAddShield(v,p)&&String(effectiveCard(x,v).race).includes('ドラゴン'))&&(a.kind==='useTrigger'||living(me.battle).some(x=>!x.tapped&&!effectiveCard(x,v).noAttack))?38:decline;
   }
  }
  const chainPick=a.kind==='extended'&&s.decision?.task?.op==='g84_Pick',afterDeck=me.deckCount-(chainPick?(s.decision.task.selected.length+1):0);
  if(c&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)){
   const draws=c.g92Effect==='Typhoon',snow=c.g92Effect==='Snow'&&me.mana.length<them.mana.length,reveal=c.g52Effect==='Tutor'&&c.g52TutorCount===5;
   if(draws&&me.deckCount<=1&&!me.battle.some(x=>effectiveCard(x,v).shako)||snow&&me.deckCount<=2||reveal&&!deckLocked(v,p)&&lookCount(v,p,5)>=me.deckCount)return -1000;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_LookPick'&&s.decision.task.stage===0&&(card(s.decision.task.source)?.g89Logic||card(s.decision.task.source)?.g111Role==='gagan'||card(s.decision.task.source)?.g113Role==='gogo'||card(s.decision.task.source)?.g114Role==='doremi')&&me.deckCount<=1&&s.decision.choices[a.choice]?.value)return -1000;
  if(c&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)&&me.deckCount<=1){
   if(c.g110Role==='wizard'||c.g110Role==='valhalla'&&!living(me.battle).some(x=>effectiveCard(x,v).shako))return -1000;
   if(c.g89Master&&!me.battle.some(x=>effectiveCard(x,v).shako)||c.g89Effect==='AndSpark'&&canAddShield(v,p))return -1000;
   if(c.g75Effect==='Burst'&&living(me.battle).some(x=>currentPower(x)>=6000)&&!living(me.battle).some(x=>effectiveCard(x,v).shako))return -1000;
  }
  if(a.kind==='useTrigger'&&c?.g128Role==='kurt'&&(!canMoveZone(v,p,'grave')||!me.grave.some(x=>x.cardId!==c.id&&playFaces(card(x)).some(c=>c.type==='spell'))))return -1;
  if(a.kind==='useTrigger'&&c?.g128Role==='justice'&&!living(them.battle).some(x=>!x.tapped&&!effectiveCard(x,v).blocker))return -1;
  if(a.kind==='useTrigger'&&c?.g126Role==='wave'&&me.mana.length<4)return -1;
  if(a.kind==='useTrigger'&&['Spear','Duel'].includes(c?.g75Effect)&&!spellIgnored(v,c)&&fireSweepValue(c)<=0)return -1;
  if(c?.g111Role&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)){
   const n=c.g111Role==='journey'?3:c.g111Role==='onsen'?(them.shields<=2?3:1):0;
   if(n&&me.deckCount<=n&&!living(me.battle).some(x=>effectiveCard(x,v).shako)||c.g111Role==='yell'&&me.deckCount<=1)return -1000;
  }
  if(c?.g84Effect==='Deep'&&['play','useTrigger'].includes(a.kind)&&!spellIgnored(v,c)&&them.battle.filter(x=>isCreature(v,x)&&!x.sealed).length>=me.deckCount&&!me.battle.some(x=>effectiveCard(x,v).shako))return -1000;
  if(c?.g116Role==='ulcos'&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(afterDeck<=1&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Offer'&&card(s.decision.task.source)?.g118Role==='zalms'&&(me.deckCount<=1||deckLocked(v,p)))return s.decision.choices[a.choice]?.value?-1000:0;
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&(card(s.decision.task.source)?.g118Role==='jams'||card(s.decision.task.source)?.g119Role==='malta'||card(s.decision.task.source)?.g126Role==='sol')){const o=s.decision.choices[a.choice],x=find(1-p,o.value?.uid);return x?x.tapped?-5:25+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Select'&&(card(s.decision.task.source)?.g117Role==='borgres'||s.decision.task.g343ManaReturn)){
   const t=s.decision.task,selected=t.selected||[],o=s.decision.choices[a.choice];if(!o.value)return 0;
   if(selected.length>=2||me.mana.length-selected.length<=4||me.hand.length+selected.length>=4)return -20;
   const x=me.mana.find(x=>x.uid===o.value.uid);return x?15+(x.tapped?15:0)+aiCost(card(x)):0;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Offer'&&card(s.decision.task.source)?.g117Role==='satique'){
   const rows=me.grave.filter(x=>card(x).type==='creature'&&/ヒューマノイド|アーク・セラフィム/.test(card(x).race)),value=s.decision.choices[a.choice]?.value;
   if(!value)return 0;if(!canMoveZone(v,p,'grave')||extra.manaRedirect(v,p)||!rows.length)return -20;
   return living(me.battle).some(x=>effectiveCard(x,v).g117GraveCreaturePower&&power(x,false,v)-rows.length*2000<=0)?-20:rows.length*10;
  }
  if(c?.g117Role==='curse'&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))&&!me.grave.some(x=>x.uid!==a.uid&&card(x).type==='creature'))return -1000;
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Draw'&&(card(s.decision.task.source)?.g127Role||card(s.decision.task.source)?.g129Role==='smoke'||card(s.decision.task.source)?.g132Role==='seti'||card(s.decision.task.source)?.g133Role==='lamp'||card(s.decision.task.source)?.g136Role==='fate')){const n=s.decision.choices[a.choice]?.value||0;return n>=me.deckCount&&n>0?(living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000):n*5;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Draw'&&card(s.decision.task.source)?.g116Role==='chick'&&me.deckCount<=1)return s.decision.choices[a.choice]?.value?(living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000):0;
  if(c?.g115Role==='prometheus'&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(afterDeck<=2&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.g115Role==='colon'){const o=s.decision.choices[a.choice],x=find(1-p,o.value?.uid);return x?x.tapped?-5:25+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Select'&&card(s.decision.task.source)?.g115Role==='prometheus'){const o=s.decision.choices[a.choice],x=me.mana.find(x=>x.uid===o.value?.uid);return x?(x.tapped?30:0)+aiCost(card(x)):0;}
  if(['bell','bogo'].includes(c?.g114Role)&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const n=c.g114Role==='bell'?2:1,x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(afterDeck<=n&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(['court','emerald'].includes(c?.g113Role)&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const n=c.g113Role==='court'?3:1,x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(afterDeck<=n&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)&&(c.g113Role==='court'||!living(me.battle).some(x=>effectiveCard(x,v).shako)))return -1000;
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Select'&&card(s.decision.task.source)?.g113Role==='king'){
   const selected=s.decision.task.selected||[],remaining=me.hand.filter(x=>!selected.includes(x.uid)),goal=Math.min(10,Math.max(4,...remaining.map(x=>aiCost(card(x))))),o=s.decision.choices[a.choice];
   if(!o.value)return 0;if(remaining.length<=1||me.mana.length+selected.length>=goal)return -20;
   const keeper=[...remaining].sort((a,b)=>aiCost(card(b))-aiCost(card(a)))[0];return o.value.uid===keeper?.uid?-30:30-aiCost(card(o.cardId));
  }
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Select'&&card(s.decision.task.source)?.g113Role==='zebra'){const o=s.decision.choices[a.choice],x=me.mana.find(x=>x.uid===o.value?.uid);return x?(x.tapped?30:0)+aiCost(card(x)):0;}
  if(c?.g83Nasuo&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(afterDeck<=1&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(c?.g91Effect==='Natsuki'&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const n=deckLocked(v,p)?0:lookCount(v,p,3),x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(n>0&&n>=afterDeck&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(c?.g82Effect==='Nasuro'&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(afterDeck<=1&&!deckLocked(v,p)&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(c?.g81Earl&&(chainPick||['play','deploy','useTrigger'].includes(a.kind)||a.kind==='extended'&&(s.decision?.task?.op==='g20Select'||s.decision?.task?.op==='g34_Select'&&s.decision.task.deploy))){
   const n=lookCount(v,p,3),x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(n>0&&n>=afterDeck&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence))return -1000;
  }
  if(c?.g79Effect==='Rush'&&(chainPick||['play','evolve'].includes(a.kind))){
   const n=Math.max(0,3-me.shields),x=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid};
   if(n>0&&n>=afterDeck&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)&&!me.battle.some(x=>effectiveCard(x,v).shako))return -1000;
  }
  if(a.kind==='godLeave'||a.kind==='psychicUnlink')return -aiCost(c);
  if(a.kind==='extended'&&s.decision?.task?.op==='g75_Scramble'){const x=find(p,s.decision.choices[a.choice]?.value);return x&&!x.tapped&&x.entered===v.turn&&!effectiveCard(x,v).speedAttacker&&!effectiveCard(x,v).noAttack&&!abilitiesIgnored(v,x)?50+aiCost(card(x)):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Target'&&card(s.decision.task.source)?.g121Role==='leaf'&&s.decision.task.owner==='self'){const x=find(p,s.decision.choices[a.choice]?.value?.uid);return x?-aiCost(card(x))*4+(extra.canLeave(v,p,x)?0:50):0;}
  if(a.kind==='extended'&&s.decision?.task?.op==='g34_Draw'&&card(s.decision.task.source)?.g121Role==='protection'&&me.deckCount<=1&&living(me.battle).some(x=>effectiveCard(x,v).shako))return s.decision.choices[a.choice]?.value?1000:0;
  if(a.kind==='extended')return a.score??0;
  if(a.kind==='crossGear')return a.score;
  if(a.kind==='silent496'){
   if(!a.yes)return 0;const x=find(p,a.uid),defs=x&&effectiveCard(x,v).g496Silent;if(!defs)return -100;const drain=defs.reduce((n,d)=>n+(['Draw','Ramp','ShieldTop'].includes(d.op)?d.n||1:d.op==='Look'?1:0),0);if(drain&&drain>=me.deckCount-1)return -1000;
   const projected=structuredClone(v),own=projected.players[p],lockCreatures=startCreatureUntapLocked988(projected,p);for(const y of own.battle){const c=effectiveCard(y,projected);if(!(lockCreatures&&isCreature(projected,y))&&y.uid!==x.uid&&!v.g496Kept.includes(y.uid)&&canUntap(y,true)&&!skipsStartUntap(projected,y)&&!preventsStartUntap(projected,p,y,c))y.tapped=false;}
   let score=extra.six.tapScore439(projected,p,own.battle.find(y=>y.uid===x.uid),defs);
   for(const d of defs){if(d.op==='ShieldTop')score+=12*(d.n||1);if(d.op==='Break497')score+=12*(d.n==='all'?them.shields:Math.min(d.n,them.shields));if(d.op==='InspectOne258'&&them.hand.length)score+=16;if(d.op==='ShieldExchange446'&&me.hand.length)score+=8;
    if(d.op==='GroupGrant364'&&d.grant.g313Breaker)for(const y of own.battle){const c=effectiveCard(y,projected);if(!y.sealed&&!y.tapped&&!c.noAttack&&!c.noPlayerAttack&&(y.entered<v.turn||c.speedAttacker||isEvolution(y))&&extra.six.matches(projected,p,y,d.filter)&&(c.breaker||1)<d.grant.g313Breaker)score+=8;}
   }return score;
  }
  if(a.kind==='tapAbility'&&a.g2417AttackReady)return extra.six.readyScore2417(v,p,find(p,a.uid));
  if(a.kind==='tapAbility')return extra.six.tapScore439(v,p,find(p,a.uid),a.g2180Meteor?effectiveCard(find(p,a.uid),v).g2180Meteor.defs:a.g1623FortDraw?[{op:'Draw',n:1}]:a.g1814AuraUid?grantedTapOptions1814(v,p,find(p,a.uid)).find(g=>g.uid===a.g1814AuraUid&&g.incarnation===a.g1814AuraIncarnation)?.defs:a.g1706GearUid?effectiveCard(find(p,a.uid),v).g1706CrossTapOptions?.find(g=>g.uid===a.g1706GearUid&&g.incarnation===a.g1706GearIncarnation)?.defs:null);
  if(a.kind==='hyper')return 12;
  if(a.kind==='replaceShieldFace'||a.kind==='replaceSavak')return 35;
  if(a.kind==='replaceMuku')return (s.extTasks||[]).some(t=>t.op==='swapFinish'&&t.p===p&&t.old===s.decision?.uid)?-15:45;
  if(a.kind==='handSave1157')return 30;
  if(a.kind==='orderUnderNeo1802')return 0;
  if(a.kind==='replaceUnderNeo1661')return 28;
  if(a.kind==='returnDiscard1156')return me.hand.length?12:-5;
  if(a.kind==='discardReturn2438')return 12-costValue(card(a.cardId))/4;
  if(a.kind==='replaceAuraStay1807'){const host=find(p,s.decision?.uid);return host&&power(host,false,v)>0?32:-5;}
  if(a.kind==='chooseAuraPayment1807')return 12-aiCost(c);
  if(a.kind==='cancelAuraPayment1807')return -100;
  if(a.kind==='orderAuraGroups1807')return 0;
  if(a.kind==='replaceMaster2455')return 35;
  if(a.kind==='masterParity2455'||a.kind==='masterOrder2455'||a.kind==='masterCost2455')return 20;
  if(a.kind==='replaceOmega')return 20;
  if(['replaceStay577','replacePsychicRelease','replacePsychicAwaken2021','replaceSeedStay2472'].includes(a.kind))return 55;
  if(a.kind==='replaceUnderGrave1773'||a.kind==='replaceEx'||a.kind==='replaceGneo'||a.kind==='replaceStar')return 40;
  if(a.kind==='replaceTakonchu1274')return them.deckCount<=5?1000:30;
  if(a.kind==='replaceDokindam1276')return me.deckCount<=1?-1000:10;
  if(a.kind==='replaceEscape'){const x=find(p,s.decision?.uid);return x&&power(x,false,v)<=0?-1:30;}
  if(a.kind==='replaceRaceMill2102'){const x=find(p,s.decision?.uid);return me.deckCount>1&&x&&power(x,false,v)>0?38:-100;}
  if(a.kind==='replaceMillStay1351'){const x=find(p,s.decision?.uid);return me.deckCount>6&&x&&power(x,false,v)>0?38:-100;}
  if(a.kind==='replaceGraveBottom1202')return 30;
  if(a.kind==='graveBottomStayPick1202')return 12-aiCost(c);
  if(a.kind==='graveBottomStayCancel1202')return -100;
  if(a.kind==='replaceEver')return 32;
  if(a.kind==='everShield')return 5;
  if(a.kind==='cancelEverShields')return -100;
  if(['replaceAter','replaceUltra','replaceHunter1138'].includes(a.kind))return 25-aiCost(c);
  if(a.kind==='passDynamo2135')return 0;
  if(a.kind==='dynamoTarget2135')return power(me.battle.find(x=>x.uid===a.uid),false,v)/1000+10;
  if(a.kind==='dynamo2135')return s.decision?.type==='dynamo2135'?10:effectiveCard(me.battle.find(x=>x.uid===a.uid),v).g2135TappedAbilities?12:-5;
  if(a.kind==='replaceBuddhi2442')return 35-Math.min(15,aiCost(c));
  if(a.kind==='replaceHandStay2133')return 35-Math.min(15,aiCost(c));
  if(a.kind==='replaceJashin')return me.hand.length>2?35:15;
  if(a.kind==='leaveHand')return aiCost(c)+(c.abyssRush?12:0);
  if(a.kind==='cancelLeaveHand')return -100;
  if(a.kind==='replaceMana'||a.kind==='replaceFuuta1677'||a.kind==='replaceSoulMana2245')return 20;
  if(a.kind==='replaceArctic1677')return 35;
  if(['replaceDeckTop846','replaceLGate955','replaceLGateSecond957','replaceGreatGate2470','chooseGreatGate2470'].includes(a.kind))return 20;
  if(a.kind==='allowLeave'||a.kind==='finishLGate957')return 0;
  if(a.kind==='leaveMana'){const x=me.mana.find(x=>x.uid===a.uid);return(x.tapped?15:0)-aiCost(c);}
  if(a.kind==='cancelSeedPayment2472')return -100;
  if(a.kind==='chooseSeedPayment2472')return 20-Math.min(15,aiCost(c));
  if(a.kind==='cancelLeaveMana'||a.kind==='cancelMugen'||a.kind==='cancelDeploy'||a.kind==='cancelLGate957'||a.kind==='cancelGreatGate2470')return -100;
  if(a.kind==='declareGaia')return 10;
  if(a.kind==='summonGaia')return me.deckCount>2?80:-10;
  if(a.kind==='skipGaiaDeclare'||a.kind==='skipGaiaSummon')return 0;
  if(a.kind==='mugenStart')return canMoveZone(v,p,a.origin)?95:-1000;
  if(a.kind==='mugenTap'){const x=find(p,a.uid);return(x.entered===v.turn&&!effectiveCard(x,v).speedAttacker?20:0)-aiCost(c)-(effectiveCard(x,v).blocker?8:0);}
  if(a.kind==='deploy')return 30+aiCost(c)*3+(c.effect==='destroyWeakerLimitNextTurn'?15:0);
  if(a.kind==='skipDeploy')return 0;
  if(a.kind==='infinityCount')return a.n*10;
  if(a.kind==='infinityShield')return a.exLifeHit?5:1;
  if(a.kind==='charge'){
   const duplicates=me.hand.filter(x=>x.cardId===c.id).length;
   const missingColors=manaCivilizations(c).filter(color=>!me.mana.some(x=>manaCivilizations(card(x)).includes(color)));
   const keepResponse=duplicates===1&&
    (c.supportBatch==='phase-622'&&(c.ddd||c.triggerPlus)||c.supportBatch==='phase-623'||c.g624EntryResponse||c.supportBatch==='phase-625'||c.supportBatch==='phase-626'||c.supportBatch==='phase-627'||c.supportBatch==='phase-628'||c.supportBatch==='phase-629')&&
    missingColors.every(color=>me.hand.some(x=>x.uid!==a.uid&&manaCivilizations(card(x)).includes(color)));
   return 50+missingColors.length*10+aiCost(c)*1.5+(duplicates>1?4:0)-(c.type==='creature'&&aiCost(c)<=3?10:0)-(keepResponse?18:0);
  }
  if(a.kind==='skipCharge')return me.mana.reduce((n,x)=>n+manaValue(card(x)),0)>=Math.max(7,...me.hand.map(x=>aiCost(card(x))))?100:me.hand.length<=1&&me.mana.length>=4?70:0;
  if(a.kind==='pandora')return me.mana.length<4?42:(me.extra||[]).some(x=>card(x).pandora)?5:30;
  if(a.kind==='play'){
   if(a.alternative==='fushigibirth'&&!canMoveZone(v,p,'grave'))return -1000;
   if(c.g161Role){const enemies=living(them.battle),base=30+aiCost(c)*2;if(c.g161Role==='cyberex')return base+(enemies.length?30:0);return base+(c.g161Role==='heaven'?15:c.g161Role==='triton'?10:12);}
   if(c.g160Role||c.g160NRole||c.g160SRole||c.g160FRole){
    const allies=living(me.battle),enemies=living(them.battle),role=c.g160Role||c.g160NRole||c.g160SRole||c.g160FRole,ignored=abilitiesIgnored(v,{cardId:c.id,uid:a.uid}),entry=!ignored&&!selfTriggersStopped(v,p)&&!enemies.some(x=>effectiveCard(x,v).selfEntrySilence),shako=allies.some(x=>effectiveCard(x,v).shako),base=c.type==='creature'?30+aiCost(c)*2:0;
    if(c.type==='spell'&&spellIgnored(v,c))return 0;
    if(c.exLife&&!ignored&&me.deckCount<=1&&canAddShield(v,p))return -1000;
    if(role==='abis')return entry&&me.deckCount<=3?(shako?1000:-1000):base+20+(me.grave.some(x=>playFaces(card(x)).some(y=>y.type==='spell'))?20:0);
    if(role==='apophis')return entry&&me.deckCount<=2?(shako?1000:-1000):base+25;
    if(role==='love')return me.deckCount<=2?-1000:20+(me.grave.some(x=>['creature','seed'].includes(card(x).type)&&civilizations(card(x)).includes('闇')&&aiCost(card(x))<=4)?30:0);
    if(role==='take')return entry&&me.deckCount<=1?-1000:base+20;
    if(role==='cup')return 20+(enemies.length&&me.grave.length?25:0)+(me.grave.some(x=>card(x).type==='seed'&&aiCost(card(x))<=4)?20:0);
    if(role==='sword')return enemies.length*18+Math.min(them.mana.length,2)*16;
    if(role==='souen')return base+40;
    if(role==='guard')return base+20+(me.mana.length>=8?25:0);
    if(role==='enoki')return base+20+me.mana.length*3;
    if(role==='zolge')return base+(entry&&enemies.some(x=>currentPower(x)<8000)?20:0)+10;
    if(role==='lost')return base+25;
    if(role==='parthenon')return base+10+(them.hand.length?12:0);
    if(role==='dai')return base+45+(them.hand.length?25:0);
    if(role==='scora'||role==='clash')return base+25-(a.alternative==='photo160Bad'?6:0);
    if(role==='apolo')return base+20+Math.min(45,enemies.length*12);
    if(role==='sha')return base+(entry&&enemies.length?20:0);
    if(role==='rowin')return base+20;
    if(role==='blood')return base+10+Math.min(me.shields,2)*8;
    if(role==='mach')return base+25;
   }
   if(c.g159Role||c.g159CRole||c.g159D||c.g159ShieldRole){
    const allies=living(me.battle),enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x)),role=c.g159Role||c.g159CRole||c.g159D||c.g159ShieldRole,shako=allies.some(x=>effectiveCard(x,v).shako),entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!enemies.some(x=>effectiveCard(x,v).selfEntrySilence),base=c.type==='creature'?30+aiCost(c)*2:0;
    if(c.type==='spell'&&spellIgnored(v,c))return 0;
    if(c.exLife&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&me.deckCount<=1)return -1000;
    if(role==='stone')return me.deckCount<=2?-1000:deckRedirect(v,p)?0:me.mana.length<8?30:16;
    if(role==='condama')return base+12;
    if(role==='bolshack'){const power=6000+me.grave.filter(x=>manaCivilizations(card(x)).includes('火')).length*3000;return base+(entry&&targets.some(x=>currentPower(x)<power)?30:0)+(me.mana.some(x=>card(x).type==='creature'&&civilizations(card(x)).includes('火')&&Number(card(x).power)<=power)?10:0);}
    if(role==='supreme')return base+25+(entry&&targets.length?25:0);
    if(role==='nyani')return base+(entry?Math.min(40,enemies.filter(x=>!x.tapped).length*12)+(allies.some(x=>x.uid!==a.uid&&String(card(x).race).includes('ジョーカーズ')&&card(x).effect)?12:0):0);
    if(role==='momoDM')return entry&&me.deckCount<=2?-1000:base+(entry?15+me.mana.filter(x=>card(x).type==='creature'&&(card(x).evolution||card(x).sMax)&&String(card(x).race).includes('ジョーカーズ')&&aiCost(card(x))<=8).length*12:0);
    if(role==='monkid')return base+15;
    if(role==='trio')return base+(entry?enemies.length*16:0)+15;
    if(role==='maid')return base+(entry?Math.min(5,them.battle.filter(x=>!x.sealed&&extra.targetable(v,p,1-p,x)).length)*12+(evolutionBases(v,p,c).length?Math.min(40,them.hand.length*8):0):0);
    if(role==='pucho')return base+25;
    if(role==='krai')return base+15-(a.alternative==='photo159Bad'?6:0);
    if(role==='agasa')return base+Math.min(20,me.shields*4);
    if(role==='yes')return base+(entry&&canMoveZone(v,p,'grave')&&me.grave.some(x=>playFaces(card(x)).some(c=>c.type==='spell'&&(c.trigger||c.triggerPlus||c.superTrigger)))?30:0);
    if(role==='moon')return entry&&me.deckCount<=2?-1000:base+(entry?15:0);
    if(role==='zao')return base+allies.filter(x=>/エンジェル・コマンド|デーモン・コマンド/.test(String(card(x).race))).length*6;
    if(role==='tejina')return 20+(enemies.length?20:0);
    if(role==='zagaan')return base+15;
    if(role==='elbolom')return entry&&me.deckCount<=1?(shako?1000:-1000):base+(entry?15:0);
    if(role==='christy')return me.deckCount<=1?(shako?1000:-1000):15+(me.shields?15:0);
    if(role==='perfect')return base+15+allies.length*4;
   }
   if(c.g158Role){
    if(spellIgnored(v,c))return 0;
    const allies=living(me.battle),enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x));
    if(c.g158Role==='twist')return(them.hand.length?20:0)+(targets.length?Math.max(...targets.map(x=>(currentPower(x)<=3000?35:10)+aiCost(card(x)))):0);
    if(c.g158Role==='toxic'){const xs=targets.filter(x=>x.tapped);return xs.length?Math.max(...xs.map(x=>(currentPower(x)<=1000?40:8)+aiCost(card(x)))):0;}
    if(c.g158Role==='vacuum'){const xs=targets.filter(x=>!x.tapped&&civilizations(effectiveCard(x,v)).some(c=>c==='光'||c==='自然'));return xs.length?30+Math.max(...xs.map(x=>aiCost(card(x))*3)):0;}
    if(c.g158Role==='nightmare'){const own=allies.filter(x=>!x.tapped),enemy=enemies.filter(x=>!x.tapped);return enemy.length?Math.max(0,30+Math.min(...enemy.map(x=>aiCost(card(x))))*3-(own.length?Math.min(...own.map(x=>aiCost(card(x))))*3+10:0)):0;}
    if(c.g158Role==='turbo'){const xs=allies.filter(x=>!x.tapped&&!effectiveCard(x,v).noAttack&&!abilitiesIgnored(v,x));return xs.length?Math.max(...xs.map(x=>15+aiCost(card(x))+(x.entered===v.turn&&!effectiveCard(x,v).speedAttacker?20:0))):0;}
    if(c.g158Role==='fortress')return them.shields?40+Math.min(3,them.shields)*15:0;
   }
   if(c.g157Role){
    if(spellIgnored(v,c))return 0;
    const allies=living(me.battle),enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x)),value=x=>20+Math.min(aiCost(card(x)),15)*3;
    if(c.g157Role==='bubble')return targets.some(x=>!isEvolution(x))?Math.max(...targets.filter(x=>!isEvolution(x)).map(value))+(me.shields>1?4:-8):0;
    if(c.g157Role==='stomach')return targets.length?Math.max(...targets.map(value)):0;
    if(c.g157Role==='coliseum')return Math.max(0,Math.max(0,enemies.filter(x=>!x.tapped).length-1)*15-Math.max(0,allies.filter(x=>!x.tapped).length-1)*10);
    if(c.g157Role==='reflect'){const colors=(q,owner)=>new Set(q.mana.flatMap(x=>manaColors(x.faceDown?{civilizations:[],civ:'無色'}:card(x),v,owner)).filter(c=>['光','水','闇','火','自然'].includes(c))).size;return(targets.some(x=>!x.tapped)?20:0)+(colors(me,p)>colors(them,1-p)&&canMoveZone(v,p,'grave')&&me.grave.some(x=>playFaces(card(x)).some(c=>c.type==='spell'))?20:0);}
    if(c.g157Role==='chariot')return(targets.some(x=>!x.tapped)?Math.max(...targets.filter(x=>!x.tapped).map(value)):0)+(them.hand.length&&new Set(them.grave.flatMap(x=>playFaces(card(x)).flatMap(civilizations)).filter(c=>['光','水','闇','火','自然'].includes(c))).size<2?15:0);
    if(c.g157Role==='release'){const gain=(q,owner)=>canMoveZone(v,owner,'grave')?q.grave.filter(x=>playFaces(card(x)).some(c=>c.type==='creature')).reduce((n,x)=>n+12+Math.min(aiCost(card(x)),15),0):0;return Math.max(0,gain(me,p)-gain(them,1-p));}
   }
   if(c.g156Role){
    if(spellIgnored(v,c))return 0;
    const allies=living(me.battle),enemies=living(them.battle),ready=allies.filter(x=>!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered!==v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)));
    if(c.g156Role==='abyss')return enemies.length?40+enemies.reduce((n,x)=>n+Math.min(aiCost(card(x)),15)*3,0):0;
    if(c.g156Role==='aura')return canAddShield(v,p)&&!deckRedirect(v,p)&&me.deckCount>1?25+Math.max(0,3-me.shields)*5:0;
    if(c.g156Role==='treasury'){const n=allies.length+enemies.length;return n&&n>=me.deckCount?(allies.some(x=>effectiveCard(x,v).shako)?1000:-1000):n*6;}
    if(c.g156Role==='powerCharger')return (me.mana.length<8?22:10)+(ready.length?8:0);
    if(!ready.length||!enemies.some(x=>x.tapped||effectiveCard(x,v).blocker))return 0;
    return c.g156Role==='hustle'?18+ready.reduce((n,x)=>n+(isEvolution(x)?8:3),0):15+ready.length*3;
   }
   if(c.g155Role){
    const base=30+aiCost(c)*2,entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(c.g155Role==='goba')return base+(!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&living(me.battle).some(x=>String(effectiveCard(x,v).race).includes('ティラノ・ドレイク'))?10:0);if(!entry)return base;
    const targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)),same=me.grave.some(x=>card(x).name===c.name);
    if(c.g155Role==='frog')return base+(targets.length?20:0);
    if(c.g155Role==='wine')return base+(targets.some(x=>currentPower(x)<=1000)?18:0);
    if(c.g155Role==='sensing')return base+(!deckLocked(v,p)&&me.deckCount>=2?8:0);
    if(c.g155Role==='reactor')return base-(me.hand.length>1?8:0);
    if(c.g155Role==='boneblade')return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature'&&String(card(x).race).includes('ブレイブ・スピリット')&&aiCost(card(x))<=3&&canEnterCreature(v,p,card(x),{origin:'grave',execution:false})&&(!card(x).evolution||evolutionBases(v,p,card(x)).length))?20:0);
    if(['gardener','wizard'].includes(c.g155Role))return base+(them.battle.some(x=>card(x).type==='gear'&&extra.targetable(v,p,1-p,x))?18:0);
    if(c.g155Role==='courage')return same&&me.deckCount<=1?-1000:base+(same?15:0);
    if(c.g155Role==='veins')return base+(same&&targets.some(x=>!x.tapped)?10:0);
    if(c.g155Role==='deadly')return base+(them.shields<=3&&them.hand.length?14:0);
    return base+(them.shields<=2&&targets.some(x=>currentPower(x)<=3000)?16:0);
   }
   if(c.g154Role){
    const base=30+aiCost(c)*2,entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entry)return base;
    if(c.g154Role==='blade'){const n=new Set(me.mana.flatMap(x=>manaColors(x.faceDown?{civilizations:[],civ:'無色'}:card(x),v,p)).filter(c=>['光','水','闇','火','自然'].includes(c))).size,targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x));return base+(n&&targets.some(x=>currentPower(x)<=n*1000)?20:targets.length&&n?8:0);}
    if(c.g154Role==='cubic')return !deckLocked(v,p)&&me.deckCount<=1?-1000:base+(deckLocked(v,p)?0:8);
    if(c.g154Role==='kiyomasa')return base+Math.min(Math.max(0,me.deckCount-1),them.grave.filter(x=>playFaces(card(x)).some(c=>c.type==='spell')).length)*5;
    if(c.g154Role==='medine')return base+(them.mana.length&&canMoveZone(v,1-p,'mana')?18:0);
    if(c.g154Role==='hunter')return base+(canMoveZone(v,p,'mana')&&me.mana.some(x=>!x.faceDown&&card(x).type==='gear'&&!(me.g34ManaHeld||[]).includes(x.uid))?14:0);
    return base+(me.deckCount>1||living(me.battle).some(x=>effectiveCard(x,v).shako)?10:0);
   }
   if(c.g153Role){
    const base=30+aiCost(c)*2,entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entry)return base;
    if(c.g153Role==='alchemist')return base-(canMoveZone(v,p,'mana')?Math.max(0,me.mana.length-1)*10:0);
    if(c.g153Role==='mendoza')return base+(living(them.battle).some(x=>!x.tapped&&extra.targetable(v,p,1-p,x))?24:0);
    if(c.g153Role==='naval')return base+(canMoveZone(v,p,'mana')&&me.mana.some(x=>!x.faceDown&&!(me.g34ManaHeld||[]).includes(x.uid)&&playFaces(card(x)).some(c=>c.type==='spell'))?15:0);
    if(c.g153Role==='western')return base+(them.hand.length?15:0);
    if(c.g153Role==='drill')return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature'&&isEvolution(x))?15:0);
    return base+(living(them.battle).some(x=>!x.tapped&&extra.targetable(v,p,1-p,x))?10:0);
   }
   if(c.g152Role){
    if(spellIgnored(v,c))return 0;
    const allies=living(me.battle),enemies=living(them.battle),ready=allies.filter(x=>!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered!==v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)));
    if(c.g152Role==='roulette')return enemies.some(x=>extra.targetable(v,p,1-p,x)&&currentPower(x)<=5000&&civilizations(effectiveCard(x,v)).length<=1)?28:0;
    if(c.g152Role==='bless'){const n=allies.filter(x=>civilizations(effectiveCard(x,v)).includes('光')).length;return n&&ready.length&&enemies.some(x=>x.tapped||effectiveCard(x,v).blocker)?Math.min(35,n*6+ready.length*3):0;}
    if(c.g152Role==='gate')return canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature'&&card(x).blocker&&aiCost(card(x))<=3&&canEnterCreature(v,p,card(x),{origin:'grave',execution:false})&&(!card(x).evolution||evolutionBases(v,p,card(x)).length))?32:0;
    if(c.g152Role==='growth')return me.deckCount<=2?-1000:deckLocked(v,p)?0:me.mana.length<8?27:12;
    if(c.g152Role==='law')return them.battle.some(x=>card(x).type==='gear'&&extra.targetable(v,p,1-p,x))?27:0;
    return me.deckCount<=1&&!allies.some(x=>effectiveCard(x,v).shako)?-1000:18+Math.min(15,Math.max(0,...ready.map(x=>civilizations(effectiveCard(x,v)).length*5)));
   }
   if(c.g151Role){
    if(spellIgnored(v,c))return 0;
    const allies=living(me.battle),enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x)),ready=allies.filter(x=>!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered!==v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)));
    if(c.g151Role==='pot')return targets.some(isEvolution)?28:0;
    if(c.g151Role==='marine')return enemies.some(x=>effectiveCard(x,v).blocker)&&ready.some(x=>!x.unblocked&&!effectiveCard(x,v).unblockable)?28+ready.length*5:0;
    if(c.g151Role==='spark')return targets.some(x=>!x.tapped&&currentPower(x)<=3000)?23:0;
    if(c.g151Role==='million')return Math.max(0,enemies.filter(x=>currentPower(x)<=4000).reduce((n,x)=>n+15+aiCost(card(x))*2,0)-allies.filter(x=>currentPower(x)<=4000).reduce((n,x)=>n+18+aiCost(card(x))*2,0));
    if(c.g151Role==='cube')return canMoveZone(v,p,'mana')&&me.mana.some(x=>!x.faceDown&&!(me.g34ManaHeld||[]).includes(x.uid)&&playFaces(card(x)).some(c=>c.type==='spell'))?22:0;
    return ready.length&&enemies.some(x=>x.tapped||effectiveCard(x,v).blocker)?20+ready.length*4:0;
   }
   if(c.g150Role){
    const base=30+aiCost(c)*2,entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entry)return base;
    if(c.g150Role==='jaws')return me.deckCount<=2&&!living(me.battle).some(x=>effectiveCard(x,v).shako)?-1000:base+8+(me.shields<=3?10:0);
    if(c.g150Role==='cactus')return base+(me.deckCount>1?12:0);
    if(c.g150Role==='soulVice'){const n=living(me.battle).filter(x=>String(effectiveCard(x,v).race).includes('ティラノ・ドレイク')).length;return base+Math.min(n,them.hand.length)*10;}
    if(c.g150Role==='falken')return base+living(them.battle).filter(x=>x.tapped&&!x.skipUntap).length*10;
    if(c.g150Role==='ancient')return base+(me.shields>=5?15+Math.min(me.mana.length,me.mana.filter(x=>x.tapped).length+aiCost(c))*2:0);
    return base+(canMoveZone(v,p,'mana')&&me.mana.some(x=>!x.faceDown&&card(x).type==='creature'&&String(card(x).race).includes('ゴッド'))?12:0);
   }
   if(c.g149Role){
    if(spellIgnored(v,c))return 0;
    const enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x));
    if(c.g149Role==='strategy')return them.hand.length?29:0;
    if(c.g149Role==='drill')return them.mana.length&&canMoveZone(v,1-p,'mana')?16+(me.mana.length>them.mana.length?8:0):0;
    if(c.g149Role==='picot')return targets.some(x=>currentPower(x)<=3000)?27:0;
    if(c.g149Role==='lightning')return (me.mana.length<7?18:8)+(targets.some(x=>!x.tapped)?9:0);
    if(c.g149Role==='corridor')return canMoveZone(v,p,'mana')&&me.mana.some(x=>manaColors(x.faceDown?{civilizations:[],civ:'無色'}:card(x),v,p).some(color=>['光','闇','火','自然'].includes(color)))?21:0;
    return (targets.some(x=>!isEvolution(x))?24:0)+(them.hand.length?10:0);
   }
   if(c.g148Role){
    const base=30+aiCost(c)*2,entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entry)return base;
    if(c.g148Role==='zaruba'){if(them.deckCount<=1)return living(them.battle).some(x=>effectiveCard(x,v).shako)?-1000:1000;return base-7;}
    if(c.g148Role==='crimson')return base+living(them.battle).filter(x=>effectiveCard(x,v).blocker&&currentPower(x)<=3000).length*16-living(me.battle).filter(x=>effectiveCard(x,v).blocker&&currentPower(x)<=3000).length*20;
    if(c.g148Role==='core')return base+(them.shields?20:0);
    if(c.g148Role==='zaar')return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature'&&power(x,false,v)>=6000)?15:0);
    if(c.g148Role==='belo'){if(me.shields>=5&&canAddShield(v,p)&&me.deckCount<=1)return -1000;return base+(me.shields>=5&&canAddShield(v,p)?10:0);}
    return base-(me.hand.length>1?5:0);
   }
   if(c.g147Role){
    const base=30+aiCost(c)*2,entry=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entry)return base;
    if(c.g147Role==='violet')return base+living(them.battle).filter(x=>currentPower(x)<=1000).length*18-living(me.battle).filter(x=>currentPower(x)<=1000).length*22;
    if(c.g147Role==='casius')return me.deckCount<=1&&!living(me.battle).some(x=>effectiveCard(x,v).shako)?-1000:base+8;
    if(c.g147Role==='hulk')return base+(me.shields<=3?12:4)+(me.deckCount>1?6:0);
    if(c.g147Role==='torpedo')return base+(me.mana.length>5?6:-5);
    if(c.g147Role==='tyrant')return base+Math.min(2,Math.max(0,me.hand.length-1))*8;
    return base+(me.shields>1?6:me.shields===1?-8:0);
   }
   if(c.g146Role){
    if(spellIgnored(v,c))return 0;
    const own=living(me.battle),enemies=living(them.battle),ready=own.filter(x=>!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)));
    if(c.g146Role==='wing')return ready.some(x=>!effectiveCard(x,v).noPlayerAttack)&&enemies.some(x=>!x.tapped&&effectiveCard(x,v).blocker)?24:0;
    if(c.g146Role==='booster')return ready.length?22:0;
    if(c.g146Role==='raiko')return me.shields<=4&&me.deckCount>1&&canAddShield(v,p)?23:0;
    if(c.g146Role==='roar')return canMoveZone(v,p,'mana')&&me.mana.some(x=>!x.faceDown&&card(x).type==='creature'&&costValue(card(x))>=6)?21:0;
    if(c.g146Role==='jamming')return Math.max(0,...['闇','火'].map(color=>enemies.filter(x=>!x.tapped&&civilizations(effectiveCard(x,v)).includes(color)).length*15-own.filter(x=>!x.tapped&&civilizations(effectiveCard(x,v)).includes(color)).length*12));
    const n=enemies.filter(x=>extra.targetable(v,p,1-p,x)&&currentPower(x)<=3000).length,five=['光','水','闇','火','自然'].every(color=>me.mana.some(x=>!x.faceDown&&manaColors(card(x),v,p).includes(color)));return n?23+(five&&n>1?18:0):0;
   }
   if(c.g145Role){
    const base=30+aiCost(c)*2,active=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!active)return base;
    if(c.g145Role==='gyaska')return Math.max(0,base-Math.max(0,me.hand.length-1)*12);
    if(c.g145Role==='camster')return base+(them.hand.length?12:0);
    if(c.g145Role==='searcher')return base+(me.deckCount>1?18:0);
    if(c.g145Role==='pekotan')return base+(them.hand.length>me.hand.length-1&&(me.deckCount>1||living(me.battle).some(x=>effectiveCard(x,v).shako))?12:0);
    const targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x));return base+(targets.some(x=>currentPower(x)<=(c.g145Role==='drain'?1000:2000))?18:0);
   }
   if(c.g144Role){
    if(spellIgnored(v,c))return 0;
    const enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x)),safeDraw=n=>n>0&&(n<me.deckCount||living(me.battle).some(x=>effectiveCard(x,v).shako))?18+n*8:0;
    if(c.g144Role==='ready')return safeDraw(Math.max(0,them.hand.length-(me.hand.length-1)));
    if(c.g144Role==='reaction')return Math.max(0,...['光','水','闇','火','自然'].map(color=>safeDraw(enemies.filter(x=>civilizations(effectiveCard(x,v)).includes(color)).length)));
    if(c.g144Role==='eater'){const n=enemies.filter(x=>civilizations(effectiveCard(x,v)).includes('光')).length;return n&&them.hand.length?16+Math.min(n,them.hand.length)*9:0;}
    if(c.g144Role==='disaster')return enemies.some(x=>!x.tapped)?25:0;
    if(c.g144Role==='ice')return targets.some(x=>civilizations(effectiveCard(x,v)).some(v=>v==='闇'||v==='水'))?27:0;
    return targets.some(x=>currentPower(x)<=4000)?28:0;
   }
   if(c.g143Role){
    const enemies=living(them.battle),targets=enemies.filter(x=>extra.targetable(v,p,1-p,x));
    if(c.type==='spell'){if(spellIgnored(v,c))return 0;if(c.g143Role==='revSpiral')return (targets.length?26:0)+(me.shields<=2&&them.hand.length?10:0);return targets.length?18+(targets.some(x=>currentPower(x)<=(me.shields<=2?8000:2000))?12:0):0;}
    const base=30+aiCost(c)*2;if(abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return base;
    if(c.g143Role==='heart')return base+(me.shields<=2?12+(!selfTriggersStopped(v,p)&&!enemies.some(x=>effectiveCard(x,v).selfEntrySilence)&&targets.length?18:0):0);
    return base+(me.shields<=3?12:4);
   }
   if(c.g142Role){
    const base=30+aiCost(c)*2,ownDragons=living(me.battle).filter(x=>String(effectiveCard(x,v).race).includes('ドラゴン')),handDragons=me.hand.filter(x=>playFaces(card(x)).some(c=>c.type==='creature'&&String(c.race).includes('ドラゴン')));
    if(['totto','pippy'].includes(c.g142Role)&&abilitiesIgnored(v,{cardId:c.id,uid:a.uid}))return base;
    if(c.g142Role==='totto')return base+ownDragons.filter(x=>!x.tapped&&x.entered===v.turn).length*14+handDragons.length*4-living(them.battle).filter(x=>String(effectiveCard(x,v).race).includes('ドラゴン')).length*2;
    if(c.g142Role==='pippy')return base+ownDragons.filter(x=>!x.tapped&&x.entered===v.turn&&String(effectiveCard(x,v).race).includes('ハンター')).length*14+handDragons.filter(x=>String(card(x).race).includes('ハンター')).length*4;
    const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entryActive)return base;
    if(c.g142Role==='anaris')return base+(me.deckCount>1?me.mana.length<6?20:10:0);
    if(c.g142Role==='rip')return base+handDragons.length*6;
    if(c.g142Role==='gaga')return base+(me.deckCount>1?10:0);
    return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>playFaces(card(x)).some(c=>c.type==='spell'))?14:0);
   }
   if(c.g141Role){
    const base=30+aiCost(c)*2,enemies=living(them.battle),entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!enemies.some(x=>effectiveCard(x,v).selfEntrySilence);
    if(!entryActive)return base;
    if(['doll','notoshigo'].includes(c.g141Role))return me.deckCount>1?base+10:living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:-1000;
    if(c.g141Role==='pmomy')return canAddShield(v,p)?me.deckCount>1?base+14:-1000:base;
    if(c.g141Role==='socket')return base+enemies.filter(x=>currentPower(x)<=1000&&extra.canLeave(v,1-p,x)).length*12;
    if(c.g141Role==='hammer')return base+(them.battle.some(top=>!top.sealed&&extra.targetable(v,p,1-p,top)&&layers(top).some(x=>(x===top?[card(x)]:playFaces(card(x))).some(c=>costValue(c)<=3)))?18:0);
    return base+(enemies.some(x=>!x.tapped&&extra.targetable(v,p,1-p,x))?14:0);
   }
   if(c.g140Role){
    if(spellIgnored(v,c))return 0;
    const enemies=living(them.battle),allies=living(me.battle),eligible=xs=>xs.filter(x=>extra.targetable(v,p,1-p,x)&&extra.canLeave(v,1-p,x));
    if(c.g140Role==='book')return me.deckCount>2?26:allies.some(x=>effectiveCard(x,v).shako)?80:-1000;
    if(c.g140Role==='gangan')return eligible(enemies.filter(x=>effectiveCard(x,v).blocker)).length?28:0;
    if(c.g140Role==='guillotine')return (eligible(enemies.filter(x=>aiCost(effectiveCard(x,v))<=6)).length?28:0)+(me.mana.length<9?12:0);
    if(c.g140Role==='celeb')return (me.hand.length>1&&canAddShield(v,p)?12:0)+(me.mana.length<9?12:0);
    if(c.g140Role==='kusari'){const xs=enemies.filter(x=>!x.tapped);return xs.length?xs.every(x=>extra.canLeave(v,1-p,x))?26:2:0;}
    return allies.some(x=>effectiveCard(x,v).blocker&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker))?18:0;
   }
   if(c.g139Role){
    if(spellIgnored(v,c))return 0;
    if(c.g139Role==='howeiru')return me.deckCount>3?28:living(me.battle).some(x=>effectiveCard(x,v).shako)?80:-1000;
    const max=c.g139Role==='harite'?6000:3000;
    return living(them.battle).some(x=>currentPower(x)<=max&&extra.targetable(v,p,1-p,x)&&extra.canLeave(v,1-p,x))?28:0;
   }
   if(c.g138Role){const base=30+aiCost(c)*2,entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entryActive)return base;if(c.g138Role==='grigyan')return base+(me.deckCount>3?14:0);if(c.g138Role==='zambari')return base-(me.hand.length>1?8:0);return base+(living(them.battle).length?14:0);}
   if(c.g137Role&&['unicorn','fal','thief','bronx'].includes(c.g137Role)){
    const base=30+aiCost(c)*2,entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);if(!entryActive)return base;
    if(c.g137Role==='unicorn')return base+(living(them.battle).some(x=>extra.targetable(v,p,1-p,x)&&extra.canLeave(v,1-p,x))?18:0);
    if(c.g137Role==='fal'||c.g137Role==='thief')return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>c.g137Role==='fal'?playFaces(card(x)).some(c=>c.type==='spell'):card(x).type==='creature'&&String(card(x).race).split(/[\/／]/).includes('リビング・デッド'))?14:0);
    const xs=[...living(me.battle),...living(them.battle)],min=Math.min(c.power,...xs.map(currentPower));if(living(them.battle).some(x=>currentPower(x)===min&&extra.targetable(v,p,1-p,x)))return base+20;return living(me.battle).some(x=>currentPower(x)===min)?base-12:c.power===min?-20:base;
   }
   if(c.g136Role==='fate'){const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);return 30+aiCost(c)*2+(entryActive&&me.deckCount>2?8:0);}
   if(c.g136Role==='blast'){const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);return 30+aiCost(c)*2-(entryActive&&canMoveZone(v,p,'mana')&&me.mana.length?8:0);}
   if(c.g135Role==='reiz'){const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);return 30+aiCost(c)*2+(entryActive&&canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature'&&civilizations(card(x)).some(v=>v==='水'||v==='火'))?14:0);}
   if(c.g135Role==='deformer'){const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);return 30+aiCost(c)*2+(entryActive?(canMoveZone(v,1-p,'mana')?Math.min(2,them.mana.length)*8:0)-(canMoveZone(v,p,'mana')?Math.min(2,me.mana.length)*4:0):0);}
   if(c.g134Role==='pepper'){const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);return 30+aiCost(c)*2+(entryActive&&living(me.battle).some(x=>power(x,x.uid===v.attack?.attacker,v)<=3000&&extra.canLeave(v,p,x))?10:0);}
   if(c.g133Role&&['night','nenbutsu','maria','lamp'].includes(c.g133Role)){
    const base=30+aiCost(c)*2,entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);
    if(c.g133Role==='maria')return entryActive&&!living(me.battle).some(x=>x.cardId!==c.id&&aiCost(effectiveCard(x,v))<=4)?-20:base;
    if(c.g133Role==='night')return base+(entryActive&&canMoveZone(v,1-p,'mana')&&them.mana.length?12:0);
    if(c.g133Role==='nenbutsu')return base+(entryActive&&canMoveZone(v,1-p,'grave')&&them.grave.length?14:0);
    if(c.g133Role==='lamp')return base+(entryActive&&me.grave.some(x=>card(x).name===c.name)&&(me.deckCount>1||living(me.battle).some(x=>effectiveCard(x,v).shako))?14:0);
   }
   if(c.g132Role==='negio'){const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);return 30+aiCost(c)*2+(entryActive&&canMoveZone(v,p,'mana')&&canMoveZone(v,p,'grave')&&me.mana.length&&me.grave.length?16:0);}
   if(['poseidon','jet','storm'].includes(c.g131Role)){
    const base=30+aiCost(c)*2,entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);
    if(c.g131Role==='poseidon')return base+(entryActive&&(me.deckCount>2||living(me.battle).some(x=>effectiveCard(x,v).shako))?14:0);
    if(c.g131Role==='jet')return base+(entryActive&&living(them.battle).some(x=>x.tapped&&extra.targetable(v,p,1-p,x))?24:0);
    if(c.g131Role==='storm')return base+(entryActive&&living(them.battle).some(x=>extra.canLeave(v,1-p,x))?18:0);
   }
   if(c.g130Role==='izana'||c.g130Role==='barza'){
    const entryActive=!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);
    return 30+aiCost(c)*2+(entryActive?(c.g130Role==='izana'?(living(them.battle).some(x=>currentPower(x)<=2000&&extra.targetable(v,p,1-p,x))?24:0):(them.hand.length?14:0)):0);
   }
   if(c.g128Role){
    if(c.type==='spell'&&spellIgnored(v,c))return -20;
    if(c.g128Role==='manta')return 30+aiCost(c)*2+living(me.battle).filter(x=>civilizations(effectiveCard(x,v)).some(v=>v==='光'||v==='闇')).length*8;
    if(c.g128Role==='accident'){const value=(own)=>living(own.battle).filter(x=>own.battle.some(g=>card(g).type==='gear'&&g.crossedTo?.uid===x.uid&&g.crossedTo.incarnation===(x.incarnation||0))).reduce((n,x)=>n+10+Math.min(aiCost(card(x)),15),0),gain=value(them)-value(me);return gain>0?32+gain:-20;}
    if(c.g128Role==='backflow')return them.mana.length>=4&&living(me.battle).length>living(them.battle).length?36+Math.min(them.mana.length,15):-20;
    if(c.g128Role==='kurt')return canMoveZone(v,p,'grave')&&me.grave.some(x=>x.cardId!==c.id&&playFaces(card(x)).some(c=>c.type==='spell'))?28:-20;
    if(c.g128Role==='justice'){const n=own=>living(own.battle).filter(x=>!x.tapped&&!effectiveCard(x,v).blocker).length,value=n(them)*16-n(me)*18;return value>0?25+value:-20;}
   }
   if(c.g127Role){
    if(spellIgnored(v,c))return -20;
    if(c.g127Role==='submarine')return !deckLocked(v,p)&&me.deckCount>1?32:-20;
    const strong=living(me.battle).some(x=>power(x,x.uid===v.attack?.attacker,v)>=6000),shako=living(me.battle).some(x=>effectiveCard(x,v).shako),draw=strong&&(me.deckCount>1||shako);
    if(c.g127Role==='spiritual'){const n=living(them.battle).filter(x=>x.tapped).length;return n&&shako&&n>=me.deckCount?1000:n&&me.deckCount>1?28+Math.min(n,3)*4:-20;}
    if(draw&&shako&&me.deckCount===1)return 1000;
    if(c.g127Role==='guard')return me.hand.some(x=>x.uid!==a.uid)&&canAddShield(v,p)?20+(me.shields<3?20:0)+(draw?12:0):draw?22:-20;
    const target=living(them.battle).some(x=>extra.targetable(v,p,1-p,x)&&(c.g127Role==='crash'?effectiveCard(x,v).blocker:c.g127Role==='trap'?power(x,x.uid===v.attack?.attacker,v)<=5000:!x.tapped));return target?38+(draw?12:0):draw?22:-20;
   }
   if(c.g126Role){
    if(spellIgnored(v,c))return -20;
    if(c.g126Role==='gush')return living(them.battle).some(x=>power(x,x.uid===v.attack?.attacker,v)<=3000&&extra.targetable(v,p,1-p,x))?42:-20;
    if(c.g126Role==='glory')return living(me.battle).some(x=>!x.tapped&&!(effectiveCard(x,v).noAttack)&&living(them.battle).some(y=>y.tapped&&power(y,false,v)>=power(x,true,v)&&power(y,false,v)<power(x,true,v)+4000))?38:-10;
    if(c.g126Role==='factory'||c.g126Role==='wave')return canMoveZone(v,p,'mana')&&me.mana.length>=7&&me.hand.length<=3?28:-20;
    if(c.g126Role==='sol')return living(them.battle).some(x=>!x.tapped&&extra.targetable(v,p,1-p,x))&&living(me.battle).some(x=>!x.tapped&&!effectiveCard(x,v).noAttack)?35:-20;
    if(c.g126Role==='elemental')return them.shields>me.shields&&canAddShield(v,p)&&me.deckCount>1?28+(me.shields<3?12:0):-20;
   }
   if(c.g125Role){
    if(c.type==='spell'&&spellIgnored(v,c))return -20;
    if(c.g125Role==='suit')return living(me.battle).length?35:5;
    if(c.g125Role==='eternal')return living(them.battle).some(x=>!isEvolution(x)&&aiCost(effectiveCard(x,v))<=4&&extra.targetable(v,p,1-p,x)&&canAddShield(v,1-p))?42:-20;
    if(c.g125Role==='bites')return living(them.battle).some(x=>extra.targetable(v,p,1-p,x))?40:-20;
    if(c.g125Role==='choker')return 30+aiCost(c)*2+(canMoveZone(v,p,'grave')&&me.grave.some(x=>String(card(x).race).includes('ドラゴン'))?14:0);
   }
   if(c.g124Role){
    const source=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid},entryActive=!abilitiesIgnored(v,source)&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence),enemy=living(them.battle),own=living(me.battle);
    if(c.g124Role==='demise')return enemy.length?40:-20;
    if(c.g124Role==='escort'&&entryActive&&!own.some(x=>aiCost(card(x))<=4||!extra.canLeave(v,p,x)))return -20;
    if(c.g124Role==='wave'&&entryActive){const value=xs=>xs.filter(x=>civilizations(effectiveCard(x,v)).length<2).reduce((n,x)=>n+3+Math.min(aiCost(card(x)),12),0),gain=value(enemy)-value(own);return gain>0?35+gain*3:-20;}
    if(c.g124Role==='chain'){const targets=enemy.filter(x=>extra.targetable(v,p,1-p,x));return targets.length?35+Math.min(2,targets.length)*15-(own.length?Math.min(...own.map(x=>aiCost(card(x))))*3:0):-20;}
   }
   if(c.g123Role){
    const source=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid},entryActive=!abilitiesIgnored(v,source)&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence);
    if(c.g123Role==='eco'&&entryActive&&me.deckCount<=2)return -1000;
    if(c.g123Role==='claw')return living(me.battle).length?32:5;
    if(c.g123Role==='bouncer')return 30+aiCost(c)*2+(entryActive&&living(them.battle).some(x=>extra.targetable(v,p,1-p,x))?18:0);
   }
   if(c.g122Role){
    if(c.g122Role==='izolist'&&(!me.grave.some(x=>card(x).type==='creature'&&civilizations(card(x)).includes('闇'))||abilitiesIgnored(v,me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid})))return -1000;
    if(c.g122Role==='zekira'&&!selfTriggersStopped(v,p)&&!living(them.battle).some(x=>effectiveCard(x,v).selfEntrySilence)&&!abilitiesIgnored(v,me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid})&&!living(me.battle).some(x=>!extra.canLeave(v,p,x)||aiCost(card(x))<3))return -20;
    if(c.g122Role==='vines')return 30+aiCost(c)*2+(living(them.battle).some(x=>effectiveCard(x,v).blocker)?20:0);
    if(c.g122Role==='gallium')return 30+aiCost(c)*2+(them.shields?12:0);
   }
   if(c.g121Role){
    if(c.g121Role==='genesis'){const xs=living(me.battle);return xs.some(x=>me.deckCount>3||xs.some(y=>y.uid!==x.uid&&effectiveCard(y,v).shako))?35+(me.hand.length<4?12:0):-20;}
    if(c.g121Role==='vice')return them.hand.length?30+Math.min(2,them.hand.length)*10:-20;
    if(c.g121Role==='blossom'||c.g121Role==='leaf')return living(them.battle).some(x=>extra.targetable(v,p,1-p,x))?40+(c.g121Role==='leaf'&&!living(me.battle).length?10:0):-20;
    if(c.g121Role==='protection'){const add=me.hand.some(x=>x.uid!==a.uid)&&canAddShield(v,p),draw=me.shields+(add?1:0)>them.shields;if(draw&&me.deckCount===1&&living(me.battle).some(x=>effectiveCard(x,v).shako))return 1000;return add?20+(me.shields<3?20:0):draw&&me.deckCount>1?22:-10;}
   }
   if(c.g120Role){
    if(c.g120Role==='scramble')return living(me.battle).some(x=>!x.tapped&&x.entered===v.turn&&!effectiveCard(x,v).speedAttacker&&!effectiveCard(x,v).noAttack&&!abilitiesIgnored(v,x))?48:-20;
    if(c.g120Role==='drill')return living(them.battle).some(x=>currentPower(x)<=6000&&extra.targetable(v,p,1-p,x))?45:-20;
    if(c.g120Role==='song'||c.g120Role==='shine'){const applies=x=>c.g120Role==='song'?!civilizations(effectiveCard(x,v)).includes('光'):aiCost(effectiveCard(x,v))<=3;return living(them.battle).filter(x=>!x.tapped&&applies(x)).length*16-living(me.battle).filter(x=>!x.tapped&&applies(x)).length*18;}
    if(c.g120Role==='quake')return living(me.battle).some(x=>!x.tapped&&x.entered<v.turn&&!effectiveCard(x,v).noAttack&&!effectiveCard(x,v).noCreatureAttack)?30:-20;
    if(c.g120Role==='cube')return me.deckCount>1&&!deckLocked(v,p)?30:-20;
   }
   if(c.g119Role){
    const source=me.hand.find(x=>x.uid===a.uid)||{cardId:c.id,uid:a.uid},entryActive=!abilitiesIgnored(v,source)&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence);
    if(c.g119Role==='aventure'&&entryActive&&them.mana.length>me.mana.length&&me.deckCount<=1)return -1000;
    const base=30+aiCost(c)*2;
    if(c.g119Role==='aventure')return base+(entryActive&&them.mana.length>me.mana.length?18:0);
    if(c.g119Role==='raju')return base+(me.hand.some(x=>civilizations(card(x)).includes('光')&&(card(x).evolution||card(x).sMax||card(x).neoEvolution))?14:0);
    if(c.g119Role==='malta')return base+(entryActive&&living(them.battle).some(x=>!x.tapped)?12:0);
    if(c.g119Role==='petro')return living(me.battle).length?35:5;
   }
   if(c.g118Role){const base=30+aiCost(c)*2;
    if(c.g118Role==='shadow')return base+(a.freeSummon?30:0);
    if(c.g118Role==='gregory')return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>playFaces(card(x)).some(f=>String(f.race).includes('ナイト')))?16:0);
    if(c.g118Role==='zalms')return base+Math.min(3,living(me.battle).filter(x=>String(effectiveCard(x,v).race).includes('ドラゴン')).length)*8;
    if(c.g118Role==='jams')return base+(living(me.battle).some(x=>String(effectiveCard(x,v).race).includes('アーク・セラフィム'))?12:0);
    if(c.g118Role==='muse')return base+living(them.battle).filter(x=>!x.tapped&&currentPower(x)<=3000).length*8-living(me.battle).filter(x=>!x.tapped&&currentPower(x)<=3000).length*5;
   }
   if(c.g117Role){const base=30+aiCost(c)*2;
    if(c.g117Role==='borgres')return base+(canMoveZone(v,p,'mana')&&me.mana.some(x=>card(x).type==='creature'&&String(card(x).race).includes('ドラゴン'))&&me.hand.length<4?12:0);
    if(c.g117Role==='dolzark')return base+Math.min(3,living(me.battle).filter(x=>String(effectiveCard(x,v).race).includes('ドラゴン')).length)*12;
    if(c.g117Role==='curse')return base+Math.min(6,me.grave.filter(x=>card(x).type==='creature').length)*3;
    if(c.g117Role==='swallow')return base+(me.hand.some(x=>card(x).type==='gear')?18:0);
    if(c.g117Role==='satique')return base+(canMoveZone(v,p,'grave')?Math.min(5,me.grave.filter(x=>card(x).type==='creature'&&/ヒューマノイド|アーク・セラフィム/.test(card(x).race)).length)*5:0);
   }
   if(c.g116Role&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){
    const base=30+aiCost(c)*2;
    if(c.g116Role==='ulcos')return base+(me.mana.length<8?18:5);
    if(c.g116Role==='pointer')return base+Math.min(1,them.hand.length)*18;
    if(c.g116Role==='chick')return base+(them.shields===0?80:15);
    if(c.g116Role==='librarian')return base+(them.shields===0?15:8);
   }
   if(c.g115Role&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){
    const base=30+aiCost(c)*2,targets=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x));
    if(c.g115Role==='kiryu')return base+18+(them.shields===0?80:0)+living(me.battle).filter(x=>!x.tapped&&x.entered>=v.turn&&!effectiveCard(x,v).speedAttacker&&!effectiveCard(x,v).noAttack).length*12;
    if(c.g115Role==='dolbo')return base+(targets.some(x=>currentPower(x)<=6000)?18:0)+(targets.some(x=>currentPower(x)>6000)?18:0);
    if(c.g115Role==='prometheus')return base+(me.mana.length<8?20:8);
    if(c.g115Role==='colon')return base+(targets.some(x=>!x.tapped)?12:0);
   }
   if(c.g114Role&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){
    const base=30+aiCost(c)*2;
    if(c.g114Role==='shark'){const gain=fireSweepValue(c);return gain<-2?-10:base+gain*5;}
    if(c.g114Role==='mandra')return base+(canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature')?14:0);
    if(c.g114Role==='dotsuki')return base+(living(them.battle).some(x=>x.tapped&&extra.targetable(v,p,1-p,x))?22:0);
    if(c.g114Role==='doremi')return base+(!deckLocked(v,p)&&me.deckCount>1?12:0);
    if(c.g114Role==='bogo')return base+(me.mana.length<8?18:5);
    if(c.g114Role==='bell')return base+(a.origin==='grave'?12:5);
   }
   if(c.g113Role&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){
    const base=30+aiCost(c)*2;
    if(c.g113Role==='gogo')return base+(!deckLocked(v,p)&&me.deckCount>1?12:0);
    if(c.g113Role==='shell')return base+(living(them.battle).some(x=>extra.targetable(v,p,1-p,x))?16:0);
    if(c.g113Role==='zebra')return base+8;
    if(c.g113Role==='king')return base+(me.hand.length>2&&me.mana.length<7?12:0);
    if(c.g113Role==='court')return base+(a.origin==='grave'?10:0);
    if(c.g113Role==='emerald')return base+(me.deckCount<=1&&living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:12);
   }
   if(c.g112Role&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){
    const base=30+aiCost(c)*2;
    if(c.g112Role==='ore')return base+Math.min(them.hand.length,1+living(me.battle).filter(x=>/コマンド/.test(effectiveCard(x,v).race||'')).length)*8;
    if(c.g112Role==='congrat')return base+(me.shields&&living(them.battle).length?16:0);
    if(c.g112Role==='black')return base+(them.shields?16:0)+(canAddShield(v,p)&&canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature'&&/コマンド/.test(card(x).race||''))?12:0);
    if(c.g112Role==='giga')return 24+(canMoveZone(v,p,'grave')?Math.min(2,me.grave.filter(x=>card(x).type==='creature').length)*14:0);
    if(c.g112Role==='aq')return base+(living(them.battle).some(x=>extra.targetable(v,p,1-p,x))?18:0);
   }
   if(c.g111Role){
    if(spellIgnored(v,c))return 0;
    if(c.g111Role==='gagan')return !deckLocked(v,p)&&me.deckCount>1&&lookCount(v,p,3)>0?26:0;
    if(c.g111Role==='yell')return (me.mana.length<7?24:0)+(living(them.battle).some(x=>effectiveCard(x,v).blocker&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable)?28:0);
    if(['journey','onsen'].includes(c.g111Role)){const n=c.g111Role==='journey'||them.shields<=2?3:1;return me.deckCount<=n&&living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:me.hand.length<6?20+n*4:12;}
    if(c.g111Role==='wedding'){const n=me.hand.filter(x=>{const d=card(x);return d.type==='creature'&&!d.evolution&&!d.sMax&&!civilizations(d).includes('光')&&/エンジェル・コマンド/.test(d.race||'')&&canEnterCreature(v,p,d,{origin:'hand',execution:false});}).length;return n?28+Math.min(2,n)*8:0;}
    if(c.g111Role==='portal'){const n=canMoveZone(v,p,'grave')&&me.grave.some(x=>{const d=card(x);return d.type==='creature'&&civilizations(d).includes('闇')&&canEnterCreature(v,p,d,{origin:'grave',execution:false})&&(!d.evolution||evolutionBases(v,p,d).length);});return n?38:0;}
   }
   if(c.g110Role){
    if(spellIgnored(v,c))return 0;
    const enemies=living(them.battle).filter(x=>extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable),win=living(me.battle).some(x=>effectiveCard(x,v).shako);
    if(c.g110Role==='wizard')return (canMoveZone(v,p,'mana')&&me.mana.some(x=>playFaces(card(x)).some(f=>f.type==='spell'))?24:0)+(me.mana.length<7?20:0);
    if(c.g110Role==='analyze')return enemies.length?26+Math.min(2,enemies.length)*6:me.mana.length<9?12:0;
    if(c.g110Role==='wave')return me.deckCount<=1&&win&&[...enemies,...living(me.battle).filter(x=>!effectiveCard(x,v).shako)].some(x=>/ドラゴン/.test(effectiveCard(x,v).race||''))?1000:enemies.length?30:0;
    if(c.g110Role==='valhalla')return (me.deckCount<=1&&win?1000:18)+(enemies.some(x=>!x.tapped)?10:0);
    if(c.g110Role==='ifrit')return enemies.some(x=>costValue(effectiveCard(x,v))<=9)?32:0;
    if(c.g110Role==='unseen')return (enemies.some(x=>!x.tapped)?32:0)+(canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature')?20:0);
   }
   if(c.g78Effect==='Dio'&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){
    const ownLoss=Math.min(aiCost(c),...living(me.battle).map(x=>aiCost(effectiveCard(x,v)))),enemies=living(them.battle);return enemies.length?24+(Math.min(...enemies.map(x=>aiCost(effectiveCard(x,v))))-ownLoss)*4:ownLoss<aiCost(c)?20:0;
   }
   if(c.type==='spell'&&c.g89Logic)return !spellIgnored(v,c)&&!deckLocked(v,p)&&me.deckCount>1?26:0;
   if(c.type==='spell'&&(c.g89Master||['Recover','RevSpark','AndSpark','SilentSpark'].includes(c.g89Effect))){
    if(spellIgnored(v,c))return 0;
    const n=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&!x.tapped).length,attack=me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x))),taps=n*(attack?12:5);
    if(c.g89Effect==='Recover')return (canMoveZone(v,p,'grave')&&me.grave.some(x=>playFaces(card(x)).some(f=>f.type==='spell'))?24:0)+(me.mana.length<7?12:0);
    if(c.g89Effect==='AndSpark')return (me.shields<=2?taps:0)+(canAddShield(v,p)&&me.deckCount>1?18:0);
    if(c.g89Effect==='RevSpark')return me.shields<=2?taps:n&&attack?16:0;
    return taps+(me.deckCount>1?20:me.battle.some(x=>effectiveCard(x,v).shako)?80:0);
   }
   if(c.type==='spell'&&c.g92Effect){
    if(spellIgnored(v,c))return 0;
    if(c.g92Effect==='Slash'){const n=me.battle.filter(x=>isCreature(v,x)&&!x.sealed&&!x.tapped&&x.entered>=v.turn&&!isEvolution(x)&&!effectiveCard(x,v).speedAttacker&&!effectiveCard(x,v).noAttack).length;return n?25+n*8:0;}
    if(c.g92Effect==='Neo')return me.deckCount>1||me.battle.some(x=>effectiveCard(x,v).shako)?me.hand.length<5?25:12:0;
    if(c.g92Effect==='Typhoon')return me.hand.length<=4?25:12;
    if(c.g92Effect==='Snow')return me.mana.length<them.mana.length?32:0;
    if(c.g92Effect==='Rainbow'){const target=them.battle.some(x=>isCreature(v,x)&&!x.sealed&&costValue(effectiveCard(x,v))<=5&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable),rainbow=me.mana.filter(x=>manaColors(x.faceDown?card('face-down-seal'):card(x),v,p).length>1).length>=2;return(target?30:0)+(rainbow&&them.hand.length?14:0);}
   }
   if(c.type==='spell'&&c.g52Effect==='Tutor'&&c.g52TutorCount===5)return !spellIgnored(v,c)&&!deckLocked(v,p)?me.hand.length<7?28:12:0;
   if(c.g88Effect){const value=extra.utilityTwinSupport.playScore(v,p,c);if(value!==null)return value;}
   if(c.g87Effect==='Crimson'&&!selfTriggersStopped(v,p)&&!them.battle.some(x=>effectiveCard(x,v).selfEntrySilence)){const blockers=xs=>xs.filter(x=>isCreature(v,x)&&!x.sealed&&effectiveCard(x,v).blocker).reduce((n,x)=>n+aiCost(effectiveCard(x,v))+1,0);return 44+blockers(them.battle)*4-blockers(me.battle)*8;}
   if(c.type==='spell'&&c.g85Effect==='Strike'){const targets=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&!effectiveCard(x,v).spellUntargetable&&extra.targetable(v,p,1-p,x));return !spellIgnored(v,c)&&targets.length?targets.some(x=>power(x,false,v)<=5000)?32:15:0;}
   if(c.type==='spell'&&c.g84Effect==='Deep')return !spellIgnored(v,c)&&them.battle.some(x=>isCreature(v,x)&&!x.sealed)?30:0;
   if(c.type==='spell'&&c.g83Effect==='Star')return !spellIgnored(v,c)&&extra.utilityNatureSupport.starUseful(v,p)?36:0;
   if(c.type==='spell'&&c.g82Effect==='Reload')return !spellIgnored(v,c)&&(me.deckCount>1||me.battle.some(x=>effectiveCard(x,v).shako))?me.hand.length>1?22:8:0;
   if(c.type==='spell'&&c.g82Effect==='Triple'){const n=canMoveZone(v,p,'grave')?me.grave.filter(x=>{const d=card(x);return d.type==='creature'&&!d.evolution&&!d.sMax&&costValue(d)<=3;}).length:0;return !spellIgnored(v,c)&&n?24+Math.min(3,n)*6:0;}
   if(c.type==='spell'&&c.g82Effect==='Stone')return !spellIgnored(v,c)&&!deckLocked(v,p)&&me.deckCount>1?me.mana.length<7?32:12:0;
   if(c.type==='spell'&&c.g82Effect==='Mountain')return !spellIgnored(v,c)&&!deckLocked(v,p)&&me.deckCount>1?me.hand.length<5?26:12:0;
   if(c.type==='spell'&&c.g77Effect){
    if(spellIgnored(v,c))return 0;
    if(c.g77Effect==='Fusion')return me.deckCount>me.mana.length&&!deckRedirect(v,p)&&me.mana.length<12?32:0;
    if(c.g77Effect==='Gaia')return me.mana.length<6&&me.battle.some(x=>isCreature(v,x)&&!x.sealed&&costValue(card(x))<=3)?26:0;
   }
   if(c.type==='spell'&&c.g76Effect==='Lance')return !spellIgnored(v,c)&&them.battle.some(x=>card(x).type==='gear'&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable)?28:0;
   if(c.type==='spell'&&c.g75Effect){
    if(spellIgnored(v,c))return 0;
    if(['Burst','Spear','Duel'].includes(c.g75Effect))return Math.max(0,fireSweepValue(c)*6)+(c.g75Effect==='Burst'&&living(me.battle).some(x=>currentPower(x)>=6000)?me.deckCount<=1&&living(me.battle).some(x=>effectiveCard(x,v).shako)?1000:18:0);
    const enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable);
    if(c.g75Effect==='Meteor')return enemies.some(x=>power(x,false,v)<=6000&&effectiveCard(x,v).blocker)?30:0;
    if(c.g75Effect==='Arrow')return enemies.some(x=>power(x,false,v)<=6000)&&!(me.shields<=1&&them.battle.some(x=>isCreature(v,x)&&!x.tapped))?30:0;
    if(c.g75Effect==='Rush')return enemies.some(x=>power(x,false,v)<=6000)?30:0;
    if(c.g75Effect==='Scrapper')return enemies.some(x=>costValue(card(x))<=6)?35:0;
    if(c.g75Effect==='Lion')return enemies.some(x=>power(x,false,v)<=2000)||them.battle.some(x=>card(x).type==='gear'&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable)?30:0;
   }
   if(c.type==='spell'&&(c.g74Effect||c.g74Role)){
    if(spellIgnored(v,c))return 0;
    if(c.g74Role==='spark')return !deckLocked(v,p)&&me.deckCount>1?26:0;
    if(c.g74Effect==='Mail')return canAddShield(v,p)&&me.hand.some(x=>x.uid!==a.uid)?me.shields<=2?32:12:0;
    if(c.g74Effect==='Arc')return them.battle.some(x=>isCreature(v,x)&&!x.sealed&&!/ドラゴン|フェニックス/.test(effectiveCard(x,v).race||'')&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable)&&canAddShield(v,1-p)?30:0;
   }
   if(c.type==='spell'&&(c.g73Effect||c.g73Role)){
    if(spellIgnored(v,c))return 0;
    if(c.g73Role==='slash')return deckLocked(v,p)?me.mana.length<7?25:0:me.deckCount>1?me.mana.length<7?36:20:0;
    if(c.g73Role==='forest')return canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature')?me.mana.length<7?34:18:0;
    const enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed);
    if(c.g73Effect==='Devil')return enemies.some(x=>extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable)?32:0;
    if(c.g73Effect==='Soil')return me.mana.length<7?36:enemies.length?24:0;
   }
   if(c.type==='spell'&&c.g72Effect){
    if(spellIgnored(v,c))return 0;
    const enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable);
    if(c.g72Effect==='Chaser')return enemies.some(x=>!x.tapped)?30:0;
    if(c.g72Effect==='Grudge')return enemies.some(x=>costValue(card(x))<=me.grave.length)?30:0;
    if(c.g72Effect==='Blossom')return me.deckCount>1?me.mana.length<7?35:22:0;
   }
   if(c.type==='spell'&&c.g71Effect){
    if(spellIgnored(v,c))return 0;
    const own=me.battle.filter(x=>isCreature(v,x)&&!x.sealed),enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable),shako=own.some(x=>effectiveCard(x,v).shako);
    if(c.g71Effect==='Critical')return enemies.some(x=>effectiveCard(x,v).blocker)?30:0;
    if(c.g71Effect==='Surf')return me.deckCount>1?(enemies.length?34:own.length?0:25):shako&&(enemies.length||own.some(x=>!effectiveCard(x,v).shako))?90:0;
    if(c.g71Effect==='Strong')return enemies.length?28:0;
    if(c.g71Effect==='Tornado')return enemies.some(x=>power(x,false,v)<=4000)?30:0;
    if(c.g71Effect==='Burst'){const value=xs=>xs.filter(x=>isCreature(v,x)&&!x.sealed&&power(x,false,v)<=2000).reduce((n,x)=>n+aiCost(effectiveCard(x,v))+1,0);return value(them.battle)>value(me.battle)?32:0;}
   }
   if(c.type==='spell'&&(c.g70Role||c.g70Effect)){
    if(spellIgnored(v,c))return 0;
    const enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable),win=me.battle.some(x=>effectiveCard(x,v).shako);
    if(c.g70Role==='spiralCharger')return enemies.length?32:me.mana.length<7&&!me.battle.some(x=>isCreature(v,x)&&!x.sealed)?22:0;
    if(c.g70Effect==='Phantom')return enemies.length?(enemies.some(x=>power(x,false,v)<=2000)?32:them.battle.some(x=>x.tapped)?14:0):0;
    if(c.g70Effect==='Clone')return enemies.length?32:0;
    if(c.g70Effect==='Open')return me.deckCount>1||win?27:0;
    if(c.g70Effect==='Bullet')return them.hand.length?28:0;
    if(c.g70Effect==='Zanzibar'){const knight=me.battle.some(x=>!x.sealed&&String(effectiveCard(x,v).race||'').includes('ナイト'));return enemies.length?(enemies.some(x=>power(x,false,v)<=(knight?4000:2000))?32:enemies.some(x=>x.tapped)?14:0):0;}
    if(c.g70Effect==='Soul')return canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature')?28:0;
    if(c.g70Effect==='Glory')return me.deckCount>1&&!deckLocked(v,p)?27:0;
    if(c.g70Effect==='Panda')return me.deckCount>1?(me.mana.length<7?30:16):0;
    if(c.g70Effect==='Stream')return enemies.length||them.battle.some(x=>card(x).type==='gear'&&extra.targetable(v,p,1-p,x))?32:0;
    if(c.g70Effect==='Critical')return enemies.some(x=>effectiveCard(x,v).blocker)?30:0;
    if(c.g70Effect==='Plus')return me.deckCount>1&&me.shields>0&&canAddShield(v,p)&&!v.players.some(q=>q.battle.some(x=>effectiveCard(x,v).deckRedirect))?18:0;
    if(c.g70Effect==='Chain')return enemies.some(x=>!x.tapped)&&me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)))?26:0;
   }
   if(c.type==='spell'&&(c.g69Role||c.g69Effect)){
    if(spellIgnored(v,c))return 0;
    const win=me.battle.some(x=>effectiveCard(x,v).shako),enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable);
    if(c.g69Effect==='Demon')return enemies.length?32:living(them.battle).some(x=>!x.tapped)&&living(me.battle).some(x=>!x.tapped&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)))?26:0;
    if(c.g69Role==='brain')return me.deckCount>1?me.mana.length<7?30:20:win?80:0;
    if(c.g69Effect==='Spiral')return me.deckCount>2||win||enemies.length?30:0;
    if(c.g69Effect==='Hell')return enemies.some(x=>power(x,false,v)<=8000)?32:0;
    if(c.g69Effect==='Variant')return them.battle.some(x=>isCreature(v,x)&&!x.sealed&&!x.tapped&&(me.mana.length>=7||extra.targetable(v,p,1-p,x)))&&me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)))?26:0;
   }
   if(c.type==='spell'&&(c.g68Role||c.g68Effect)){
    if(spellIgnored(v,c))return 0;
    const win=me.battle.some(x=>effectiveCard(x,v).shako);
    if(c.g68Role==='medicine')return canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature')?26:0;
    if(c.g68Effect==='Cross')return me.deckCount>2?(them.deckCount<=2?80:18):0;
    if(c.g68Effect==='Flame')return me.deckCount>2||win?(win&&me.deckCount<=2?80:me.shields===1&&them.battle.some(x=>isCreature(v,x)&&!effectiveCard(x,v).noAttack)?0:28):-10;
    if(c.g68Effect==='Bakuretsu')return them.battle.some(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable&&power(x,false,v)<=5000)?30:0;
   }
   if(c.type==='spell'&&(c.g67Role||c.g67Effect)){
    if(spellIgnored(v,c))return 0;
    const win=me.battle.some(x=>effectiveCard(x,v).shako),enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed&&extra.targetable(v,p,1-p,x)&&!effectiveCard(x,v).spellUntargetable);
    if(c.g67Role==='grip')return me.deckCount>1?22:win?80:-10;
    if(c.g67Role==='scramble')return me.deckCount>3?27:0;
    if(c.g67Effect==='Zombie')return canMoveZone(v,p,'grave')&&me.grave.some(x=>card(x).type==='creature')?29:0;
    if(c.g67Effect==='Mobius')return me.mana.length<7?23:0;
    if(c.g67Effect==='SuperHand'){const forced=enemies.filter(x=>effectiveCard(x,v).forceTarget),list=forced.length?forced:enemies;return list.some(x=>costValue(effectiveCard(x,v))<me.deckCount)?32:0;}
    if(c.g67Effect==='Castle')return enemies.some(x=>power(x,x.uid===v.attack?.attacker,v)<=3000)?30:enemies.some(x=>!x.tapped)&&me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)))?18:0;
   }
   if(c.type==='spell'&&c.g66Role==='spark'){
    if(spellIgnored(v,c))return 0;
    return them.battle.some(x=>isCreature(v,x)&&!x.sealed&&!x.tapped)&&me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)))?25:0;
   }
   if(c.type==='spell'&&c.g66Effect==='Rainbow'){
    if(spellIgnored(v,c))return 0;
    const draw=me.mana.filter(x=>manaColors(card(x),v,p).length>1).length>=2,safe=me.deckCount>2||me.battle.some(x=>effectiveCard(x,v).shako);
    if(draw&&!safe)return -10;
    const tap=them.battle.some(x=>isCreature(v,x)&&!x.tapped&&extra.targetable(v,p,1-p,x))&&me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)));
    return (draw?28:0)+(tap?18:0);
   }
   if(c.type==='spell'&&c.g65Effect){
    if(spellIgnored(v,c))return 0;
    const enemies=them.battle.filter(x=>isCreature(v,x)&&!x.sealed),chosen=enemies.filter(x=>extra.targetable(v,p,1-p,x));
    if(c.g65Effect==='Superburst'){const n=enemies.filter(x=>power(x,x.uid===v.attack?.attacker,v)<=2000).length;return n?24+n*6:0;}
    if(c.g65Effect==='Smash')return chosen.some(x=>civilizations(effectiveCard(x,v)).length<2)?30:0;
    if(c.g65Effect==='CloneLightning')return chosen.some(x=>!x.tapped)&&me.battle.some(x=>isCreature(v,x)&&!x.tapped&&!effectiveCard(x,v).noAttack&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x)))?26:0;
   }
   if(c.type==='spell'&&c.effect==='recommended'){
    const role=c.recommendRole;
    if(role==='love')return them.battle.length*14+Math.min(18,them.hand.length*3)+(me.deckCount<5&&me.grave.length>5?60:0);
    if(['dondon','surasura','memory'].includes(role))return me.deckCount>1?28+(them.battle.length?6:0):0;
    if(role==='pixie'||role==='purify')return (me.mana.length<7&&me.deckCount>1?28:3)+(role==='purify'?Math.min(15,them.grave.length*2):0);
    if(role==='dna')return them.battle.filter(x=>!x.tapped).length*12+(me.shields<=2&&me.deckCount>1?15:0);
    if(role==='scrapper')return them.battle.some(x=>isCreature(v,x)&&power(x,false,v)<=5000)?32:0;
    if(role==='chaff')return me.deckCount>1?24+(me.battle.some(x=>!x.tapped)?12:0):5;
   }
   if(c.type==='spell'&&c.g35Role)return me.deckCount>5?24:them.battle.length?15:0;if(c.type==='field'||c.type==='artifact')return c.newWorld?40:25;
   if(c.type==='spell'&&String(c.race).includes('魔導具'))return c.effect==='madoBlood'&&me.deckCount<12?50:me.battle.some(x=>effectiveCard(x,v).newWorld)?45:15;
   if(c.type==='gear')return c.doss?34:c.takion?30:26;
   if(c.effect==='samuraiFlash')return me.deckCount>1?24:-5;
   if(c.type==='seed')return 28;
   if(c.type==='creature'&&c.g68Effect==='Wyvern'){
    const value=who=>v.players[who].battle.filter(x=>isCreature(v,x)&&!x.sealed&&effectiveCard(x,v).blocker).reduce((n,x)=>n+aiCost(card(x)),0),enemy=value(1-p),own=value(p);
    return own>enemy?-10:40+enemy-own;
   }
   if(c.type==='creature'&&c.g67School)return them.battle.some(x=>isCreature(v,x)&&!x.sealed)?34:0;
   if(c.type==='creature')return 30+aiCost(c)*2+(aiCost(c)-a.cost)*2+(c.effect==='ramp1'&&me.mana.length<6?12:0)+(c.blocker&&them.battle.length>me.battle.length?8:0)+(c.unblockable?7:0)+(c.speedAttacker?8:0);
   if(c.effect==='bolDuel')return me.deckCount>3?35:0;
   if(c.effect==='bolLoot')return me.deckCount>3&&me.mana.length<10?32:0;
   if(c.effect==='bolLand')return me.deckCount>5?38:0;
   if(c.effect==='bandeRadio')return me.deckCount>1?39:0;
   if(c.effect==='bandeDecision')return me.deckCount>2||me.hand.some(x=>aiCost(card(x))<=3)||them.battle.some(x=>aiCost(card(x))<=6)?38:0;
   if(c.effect==='bandeBalance')return me.battle.some(x=>x.tapped&&canUntap(x))?42:them.battle.length&&me.battle.some(x=>!x.tapped)?18:0;
   if(c.effect==='darknessModes')return them.hand.length||them.battle.length||me.grave.some(x=>isCreature(s,x)&&costValue(card(x))<=4)?30:0;
   if(c.effect==='brainSlash')return me.deckCount>3||me.grave.some(x=>isCreature(s,x)&&costValue(card(x))<=8)?32:0;
   if(c.effect==='fumiModes')return me.deckCount>2||them.battle.length?29:0;
   if(c.effect==='judgeDraw')return me.deckCount>1?(me.mana.length<9?38:16):-5;
   if(c.effect==='discard')return them.hand.length?22:0;
   if(c.effect==='ramp2')return me.mana.length<7?20:1;
   if(c.effect==='ramp1')return me.mana.length<7&&me.deckCount>1?23:1;
   if(c.effect==='dragonRamp2')return me.mana.length<9&&me.deckCount>2?36:1;
   if(c.effect==='searchCreature')return me.hand.filter(x=>isCreature(s,x)).length<2?25:0;
   if(c.effect==='drawUpTo3')return me.deckCount>6?32:0;
   if(c.effect==='draw2')return me.deckCount>2?28:0;
   if(c.effect==='discardAll')return them.hand.length?15+them.hand.length*5:0;
   if(['destroy','manaRemoval'].includes(c.effect))return them.battle.length?28:0;
   if(c.effect==='tapAll')return them.battle.length&&me.battle.some(x=>!x.tapped&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x))&&!effectiveCard(x,v).noAttack)?25:0;
   if(c.effect==='bounceSmall')return them.battle.some(x=>aiCost(card(x))<=6)?24:0;
   if(c.effect==='bounce')return them.battle.some(x=>aiCost(card(x))>=3)?24:0;
   if(['tap','tapTwo','teamBuff','buff','unblock'].includes(c.effect))return me.battle.some(x=>!x.tapped&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x))&&!effectiveCard(x,v).noAttack)?15:0;
   if(c.effect==='destroySmall')return them.battle.some(x=>power(x,false,v)<=2000)?27:0;
   if(['destroyBattleCard2','destroyBattleCard3'].includes(c.effect))return them.battle.some(top=>layers(top).some(x=>(x===top?[physicalBattleFace1355(top,x)]:playFaces(card(x))).some(f=>costValue(f)<=(c.effect==='destroyBattleCard2'?2:3))))?29:0;
   if(c.effect==='destroyUntapped')return them.battle.some(x=>!x.tapped)?26:0;
   return 1;
  }
  if(a.kind==='galaxyShield')return 20;
  if(a.kind==='declareDDD')return 10;
  if(['skipDDD','skipDDDSummon'].includes(a.kind))return 0;
  if(['evolve','revealEvolve','summonDDD','deployEvolve','triggerEvolve'].includes(a.kind)){
   const base=a.baseUid?find(p,a.baseUid):null;
   const removal=base&&c.supportBatch==='phase-617'&&c.evolvedEntryOnly&&!abilitiesIgnored(v,{cardId:c.id,uid:a.uid})&&!selfTriggersStopped(v,p)&&!extra.muteEntry(v,p)
    ?extra.six.modeScore(v,{p,source:c.id},c.g34Tasks):0;
   return 30+aiCost(c)*2+removal+(base&&c.stopSelfEntryAttack?15:0)-(base?.tapped?(a.baseUid===v.attack?.attacker?0:20):0)-(base?aiCost(card(base)):5);
  }
  if(a.kind==='cancelEvolution')return -1;
  if(a.kind==='toAttack')return 5;
  if(a.kind==='g1089AttackTarget'){
   const x=find(1-p,a.uid),y=find(p,a.target);
   if(a.target==='player')return me.shields?0:-1000;
   return x&&y?matchupPower(y,x,false,v)>matchupPower(x,y,true,v)?35:matchupPower(y,x,false,v)===matchupPower(x,y,true,v)?10:-5:0;
  }
  if(a.kind==='attack'){const x=find(p,a.uid);if(effectiveCard(x,v).g159D==='pucho'&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&me.deckCount<=3&&!(a.target==='player'&&!them.shields&&!defenseOptions({...v,active:p,attack:{attacker:x.uid,target:'player',player:p}},1-p).length))return -1000;}
  if(a.kind==='attack'&&a.g1089Targets){
   const x=find(p,a.uid);
   return Math.min(...a.g1089Targets.map(({target})=>{
    if(target==='player')return them.shields?25:125;
    const y=find(1-p,target),ap=matchupPower(x,y,true,v),dp=matchupPower(y,x,false,v);
    return ap>dp?40+aiCost(card(y)):ap===dp?16:effectiveCard(x,v).mustAttack?1:-10;
   }));
  }
  if(a.kind==='attack'){
   const x=find(p,a.uid),recovery=!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)?Math.max(-20,(effectiveCard(x,v).g34Attack||[]).filter(d=>d.op==='RecoverAll326').reduce((n,d)=>n+extra.six.recoveryScore326(v,{p,source:x.cardId,...d}),0)):0;if(effectiveCard(x,v).g141Role==='kuchiku'&&!abilitiesIgnored(v,x)&&!selfTriggersStopped(v,p)&&me.deckCount<=1&&!living(me.battle).some(x=>effectiveCard(x,v).shako))return -1000;if(effectiveCard(x,v).g76Juggler&&extra.utilityTide.monoWater(v,p)&&me.deckCount<=1&&!me.battle.some(x=>effectiveCard(x,v).shako))return -1000;if(a.target==='player')return 25+(a.exLifeHit?3:0)+(them.shields===0?100:recovery)+(effectiveCard(x,v).unblockable?8:0)-(effectiveCard(x,v).blocker&&me.shields===0?20:0);
   const y=find(1-p,a.target),attacker=effectiveCard(x,v),enemy=effectiveCard(y,v);
   if(attacker.supportBatch==='phase-620'&&attacker.gNeo&&x.under?.length&&attacker.slayer&&aiCost(enemy)>=7&&
      !enemy.g34BattleSafe&&!y.g19Protected&&!y.under?.length&&!enemy.exLife&&
      !extra.six.destroySafe409(v,y)&&extra.canLeave(v,1-p,y))return 33+aiCost(enemy);
   if(enemy.g35Role==='venom')return effectiveCard(x,v).mustAttack?1:-5;if(effectiveCard(y,v).g34BattleSafe||y.g19Protected||them.shields>=7&&them.battle.some(z=>effectiveCard(z,v).engelsProtect))return effectiveCard(x,v).mustAttack?1:-10;return recovery+(matchupPower(x,y,true,v)>matchupPower(y,x,false,v)?40+aiCost(card(y)):matchupPower(x,y,true,v)===matchupPower(y,x,false,v)?16:effectiveCard(x,v).mustAttack?1:-10);
  }
  if(a.kind==='endTurn')return 0;
  if(a.kind==='defendMany')return -1;
  if(a.kind==='guardman'){const b=find(p,a.uid),a1=them.battle.find(x=>x.uid===v.attack?.attacker),target=find(p,v.attack?.target);return effectiveCard(b,v).superGuardman&&v.attack?.target==='player'&&!me.shields?80:a1&&matchupPower(b,a1,false,v)>=matchupPower(a1,b,true,v)?50:target&&aiCost(card(target))>aiCost(card(b))?15:-2;}
  if(a.kind==='untapRedirect1295')return me.shields===0?70:12;
  if(a.kind==='block'){const b=find(p,a.uid);const attacker=them.battle.find(x=>x.uid===v.attack?.attacker);return(me.shields===0?100:0)+(attacker&&matchupPower(b,attacker,false,v,true,true)>=matchupPower(attacker,b,true,v)?50:me.shields<=2?20:-2)-aiCost(card(b))*.1;}
  if(a.kind==='noBlock')return 0;
  if(a.kind==='breakShields')return 1+(a.exLifeHits||0)*2;
  if(a.kind==='judgeCost')return a.cost;
  if(a.kind==='judgeMana878')return a.toMana?(me.deckCount>1?15:-10):0;
  if(a.kind==='judgeAgain')return v.decision.wins<(v.decision.judgeDraw880?me.deckCount-1:them.shields)?10:-1;
  if(a.kind==='stopJudge')return 0;
  if(a.kind==='judgeBreak')return a.exLifeHit?5:1;
  if(a.kind==='guardShield'){const x=find(p,a.uid),cost=layers(x).slice(1);return 20+Math.max(0,3-me.shields)*15+(a.exLifeHit?5:0)-cost.length-cost.reduce((n,x)=>n+aiCost(card(x)),0)*.2;}
  if(a.kind==='shieldDiscardPick2065')return 30-aiCost(c);
  if(a.kind==='shieldDiscardCancel2065')return -100;
  if(a.kind==='tapShield2065')return 30+Math.max(0,3-me.shields)*15-power(find(p,a.uid),false,s)/2500;
  if(a.kind==='discardShield2065')return 25+Math.max(0,3-me.shields)*15-a.n*6;
  if(a.kind==='saveShield'){const x=find(p,a.uid),cost=layers(x);return 20+Math.max(0,3-me.shields)*15+(a.exLifeHit?5:0)-cost.reduce((n,x)=>n+aiCost(card(x)),0)*.8-power(x,false,s)/2500+(effectiveCard(x,s).g172Death||effectiveCard(x,s).g172Leave?5:0);}
  if(a.kind==='gaiaShield1685')return a.gaiaValue;
  if(a.kind==='lastAvatar2457')return 60;
  if(a.kind==='otherAvatar2457')return 10;
  if(a.kind==='jogiBreak2282')return 50;
  if(a.kind==='finishShieldGuards')return 0;
  if(a.kind==='orderTrigger')return (c.type==='creature'?35:30)+aiCost(c);
  if(a.kind==='orderEffect'&&c.g790AttackDeclare&&me.drawsThisTurn<7)return -1;
  if(a.kind==='orderEntry'||a.kind==='orderEffect')return aiCost(c)+(c.multiAssault?20:0);
  if(a.kind==='dragonTap'){const x=find(1-p,a.uid);return x.tapped?-1:10+aiCost(c)*2+(effectiveCard(x,v).blocker?12:0);}
  if(a.kind==='skipDragonTap')return 0;
  if(a.kind==='libraryDraw1829')return me.deckCount>1?18:-1000;
  if(a.kind==='useTrigger')return 30;
  if(a.kind==='skipTrigger')return 0;
  if(a.kind==='draw')return me.deckCount>a.n+2?a.n*10:-a.n;
  if(a.kind==='search')return a.cardId?20-Math.abs(aiCost(card(a.cardId))-me.mana.length)*2+(card(a.cardId).unblockable?3:0):0;
  if(a.kind==='endUntap')return a.yes?10:0;
  if(a.kind==='fight'){
   const own=find(a.sourcePlayer??p,a.uid),target=find(1-p,a.target),ap=matchupPower(own,target,own.uid===v.attack?.attacker,v),bp=matchupPower(target,own,target.uid===v.attack?.attacker,v);
   if(effectiveCard(target,v).g34BattleSafe&&!slayerCount534(v,own,target))return -20;
   return ap>bp?25+aiCost(c)*3-(slayerCount534(v,target,own)?aiCost(card(own))*4:0):ap===bp?aiCost(c)*3-aiCost(card(own))*3:-20;
  }
  if(a.kind==='skipFight'||a.kind==='battleWinOrder')return 0;
  if(a.kind==='useRamp')return me.deckCount>4&&me.mana.length<11?20:-1;
  if(a.kind==='skipRamp')return 0;
  if(a.kind==='manaTop'){
   const x=me.mana.find(x=>x.uid===a.uid),others=me.mana.filter(x=>x.uid!==a.uid),lostColors=manaCivilizations(c).filter(color=>!others.some(y=>manaCivilizations(card(y)).includes(color))).length;
   return(x.tapped?15:0)-lostColors*18+(c.type==='creature'&&aiCost(c)<=me.mana.length?10:0)-(me.hand.some(y=>y.cardId===c.id)?8:0);
  }
  if(a.kind==='effect')return a.targets.reduce((sum,t)=>{const top=v.players[t.player].battle.find(x=>layers(x).some(y=>y.uid===t.uid)),x=top&&layers(top).find(x=>x.uid===t.uid);if(!x)return sum;const e=v.decision.effect;if(['buff','unblock'].includes(e))return sum+(t.player===p&&!x.tapped&&(x.entered<v.turn||effectiveCard(x,v).speedAttacker||isEvolution(x))?20:0)+aiCost(card(x));if(['bounce','bounceOptional','bounceSmall','bounceBlockers'].includes(e)&&t.player===p)return sum-20;return sum+aiCost(card(x))*3+(effectiveCard(x,v).blocker?8:0);},0);
  return 0;
 };
 return acts.map(a=>({a,value:score(a)})).sort((a,b)=>b.value-a.value||a.a.id-b.a.id);
}
// Retained as a reproducible benchmark baseline; the app always uses chooseAI.
export const chooseHeuristicAI=s=>rankHeuristicActions(s)[0]?.a??null;
export function chooseAI(s){
 if(gameFinished(s))return null;
 if(s.decision?.task?.op==='g31_CentralName2466')return getLegalActions(s).reduce((best,a)=>!best||(a.score||0)>(best.score||0)?a:best,null);
 if(s.decision?.task?.g1636AttackBreak){
  // Hidden shield identities are not available to the chooser; retain only the public EX Life preference.
  return getLegalActions(s).reduce((best,a)=>!best||(a.score||0)>(best.score||0)?a:best,null);
 }
 if(s.decision?.type==='deckMove1365'&&s.decision.choices.every(x=>x.g2463Vivid))return getLegalActions(s).sort((a,b)=>s.decision.choices[a.choice].cost-s.decision.choices[b.choice].cost||a.choice-b.choice)[0];
 if(s.decision?.type==='drawReplacement'&&s.decision.stage==='replace'&&s.decision.normalWin2462&&s.decision.replacementSources?.some(x=>x.mandatory))return getLegalActions(s).find(a=>!a.replace);
 if(s.decision?.type==='drawReplacement'&&s.decision.stage==='untap2459')return getLegalActions(s).find(a=>a.untap===!s.decision.destructionRisk);
 if(s.decision?.type==='drawReplacement'&&s.decision.stage==='baySource2061'){
  const d=s.decision,actions=getLegalActions(s),source=d.sources.find(x=>x.tapped&&x.canUntap);
  return actions.find(a=>a.kind===(source?'baySource2061':'bayFinish2061')&&(!source||a.uid===source.uid));
 }
 if(s.decision?.type==='drawReplacement'&&s.decision.stage==='bayMana2061'){
  const d=s.decision,actions=getLegalActions(s);
  if(!d.sourceTapped||!d.canUntapSource)return actions.find(a=>a.kind==='baySkip2061');
  return actions.find(a=>a.kind==='bayConfirm2061')||actions.find(a=>a.kind==='bayMana2061'&&!d.selected.includes(a.uid))||actions.find(a=>a.kind==='baySkip2061');
 }
 if(s.decision?.type==='manaPayment'){const d=s.decision,actions=getLegalActions(s),target=manaPayment(d.pool,{cost:d.cost,civilizations:d.colors,requireZoneMana:d.requireZoneMana})||[],remove=d.selected.find(uid=>!target.includes(uid)),add=target.find(uid=>!d.selected.includes(uid));if(manaSelectionStatus(d).valid)return actions.find(a=>a.kind==='confirmMana');
  if(remove||add)return actions.find(a=>a.kind==='selectMana'&&a.uid===(remove||add));
  const plan=optionalManaPlan2020(d,target),change=plan&&d.pool.find(x=>plan[x.uid]!==undefined&&plan[x.uid]!==x.paymentValue);
  return change?actions.find(a=>a.kind==='manaValue2020'&&a.uid===change.uid):actions.find(a=>a.kind==='confirmMana')||actions[0];}
 return s.g1363JoePlayed?withCivilizationContext1363(s,()=>strategicAI.choose(s)):strategicAI.choose(s);
}
export function runGame(decks,options={}){const s=createGame(decks,options);while(!gameFinished(s)&&s.actions<2500&&s.turn<160){const a=chooseAI(s);if(!a)break;step(s,a);}return s;}
export function runSummary(s){return {seed:s.seed,first:s.first,winner:s.winner,reason:s.reason,turns:s.turn,round:displayTurn(s),metrics:s.metrics,actions:s.actions,version:s.version,aiVersion:AI_VERSION};}
export function aggregate(games){
 const total=games.length,wins=games.filter(g=>g.winner===0).length,losses=games.filter(g=>g.winner===1).length,unresolved=total-wins-losses,completed=wins+losses;
 const rate=completed?wins/completed:0,z=1.96,den=1+z*z/(completed||1),center=(rate+z*z/(2*(completed||1)))/den,half=z*Math.sqrt(rate*(1-rate)/(completed||1)+z*z/(4*(completed||1)**2))/den;
 const groups=[0,1].map(first=>{const gs=games.filter(g=>g.first===first&&g.winner!==null);return {count:gs.length,wins:gs.filter(g=>g.winner===0).length};});
 const cards={};for(const g of games){if(g.winner===null)continue;for(const id of Object.keys(g.metrics[0].earlyPlayed)){const x=cards[id]||={count:0,wins:0};x.count++;if(g.winner===0)x.wins++;}}
 return {total,wins,losses,unresolved,completed,rate,interval:completed?[Math.max(0,center-half),Math.min(1,center+half)]:null,groups,averageTurns:completed?games.filter(g=>g.winner!==null).reduce((n,g)=>n+g.turns,0)/completed:0,earlyCreatures:games.filter(g=>g.metrics[0].firstCreature!==null&&g.metrics[0].firstCreature<=3).length,cards};
}

// A continuous power reduction can destroy an entrant before its queued entry ability resolves (QA36616).
function checkContinuousPowerBeforeTriggers(s){
 if(s.decision||s.leaving)return;
 if(s.players.some(p=>p.battle.some(x=>{
  const auras=card(x).g205Aura;
  return Array.isArray(auras)&&auras.some(aura=>aura.power<0)&&isCreature(s,x)&&!abilitiesIgnored(s,x);
 })))powerCleanup(s);
}
// A single Twinpact has multiple names, but each physical card counts once per name.
function duplicateManaGrave1943(s,p){
 const seen=new Set();
 for(const zone of ['mana','grave'])for(const x of s.players[p][zone]){
  if(x.faceDown)continue;
  const c=zoneCard(s,p,x,zone),name=String(c.name||''),spell=c.spellFace?.name,front=c.spellFrontName||(spell&&name.endsWith(spell)?name.slice(0,-spell.length).replace(/[\s/／]+$/,''):name),names=new Set([front,...(c.additionalNames||[]),...(spell?[spell]:[])].filter(Boolean).map(n=>n.normalize('NFKC').replace(/\s/g,'')));
  for(const name of names){if(seen.has(name))return true;seen.add(name);}
 }
 return false;
}
function powerCleanup(s){
 if(s.phase==='rematch'||s.g25DeployBatch||s.g32DeployBatch||s.g34DeployBatch||s.lossEvent)return;
 if(s.winner===null)extra.utilityTop.flush(s);
 while(s.winner===null&&!s.leaving&&!s.decision&&!s.lossEvent){
  const orphanSeals=s.players.flatMap((own,p)=>(own.seals||[]).filter(x=>!own.battle.some(y=>y.uid===x.sealOf)).map(x=>({p,uid:x.uid})));
  if(orphanSeals.length){for(const r of orphanSeals)moveSeal(s,r.p,r.uid,'grave',null,null,true);continue;}
  if(advanceSteinLinks1367(s)){if(s.decision)return;continue;}
  for(const p of [s.active,1-s.active])for(const x of [...s.players[p].battle])
   if(x.godLinks?.length&&!x.sealed&&rawAtariNamed1964(s,x)){splitCopiedGod1357(s,p,x,true);log(s,p,'godUnlink','名前による能力無視でG・リンクを解除',{cardId:x.cardId});}
  if(s.g1357CopyOrder)for(const p of [s.active,1-s.active])for(const x of s.players[p].battle)
   if(x.g1357Copies?.length&&x.godLinks?.length&&!x.sealed)splitCopiedGod1357(s,p,x);
  if(s.players.some(p=>p.battle.some(x=>card(x.cardId).g1356VictoryLink))){
   if([s.active,1-s.active].some(p=>advanceVictoryLink1356(s,p))){
    if(s.decision)return;
    continue;
   }
  }
  const invalidFaces=s.players.flatMap((own,player)=>own.battle.filter(x=>!x.sealed&&['cell','ruleplus'].includes(card(x).type)).map(x=>({player,uid:x.uid,to:'grave',destroy:false,stateBased:true})));
  if(invalidFaces.length){moveCreatures(s,invalidFaces);if(s.leaving||s.decision||s.lossEvent||s.winner!==null)return;continue;}
  const orphaned=s.players.some(p=>p.hasAuras1352||p.hasWeapons1361)?s.players.flatMap((own,player)=>
   own.hasAuras1352||own.hasWeapons1361?own.battle.filter(a=>{
    const ref=a.auraTo1352||a.weaponTo;
    if(!ref&&!(own.hasWeapons1361&&card(a).type==='weapon'))return false;
    const host=equipmentHost1361(s,player,ref);
    // A seal hides the host's characteristics without breaking its attachments (QA42077).
    return !host||!host.sealed&&!isCreature(s,host);
   }).map(a=>({player,uid:a.uid,to:'grave',destroy:false,stateBased:true})):[]):[];
  if(orphaned.length)moveCreatures(s,orphaned);
  if(s.leaving||s.decision||s.lossEvent||s.winner!==null)return;
  // QA 42523: declare and discard before repeating a zero-power destruction.
  if(extra.advanceEscapeSB(s))continue;
  if(s.format===ADVANCE){
   const leavingStart=s.players.flatMap((own,p)=>['deck','hand','shields','mana','grave','extra'].flatMap(zone=>
    (own[zone]||[]).flatMap(x=>zone==='shields'?shieldCards(x).filter(y=>!faceUpShieldTriggerBlocked1343(s,p,y)):layers(x))))
    .find(x=>x.startFlipped&&card(x.cardId)?.startCard?.back);
   if(leavingStart){
    if(card(leavingStart.cardId).startCard.kind==='finalForbidden'&&!s.finalForbiddenLossHandled){
     s.finalForbiddenLossHandled=true;
     moveCreatures(s,[0,1].flatMap(player=>s.players[player].battle.filter(x=>isCreature(s,x)).map(x=>({player,uid:x.uid,to:'grave',destroy:true}))));
     if(s.decision||s.leaving)return;
    }
    finish(s,1-leavingStart.cardOwner,card(leavingStart).name+'がバトルゾーンを離れた','loss','forbidden');
    if(s.winner!==null||s.lossEvent)return;
   }
  }
  for(const p of[0,1])if(!s.players[p].deck.length){deckCheck(s,p);if(s.winner!==null||s.lossEvent)return;}
  const bad=[0,1].flatMap(player=>s.players[player].battle.filter(x=>{
   if(!isCreature(s,x))return false;
   const c=effectiveCard(x,s),duplicateNames=c.g1943DuplicateZones&&duplicateManaGrave1943(s,player),missingMana=c.g1532RequireManaCivilization&&!s.players[player].mana.some(y=>!y.faceDown&&manaColors(card(y),s,player).includes(c.g1532RequireManaCivilization));
   const currentPower=power(x,x.uid===s.attack?.attacker||s.attackLifecycle?.uid===x.uid&&(s.attackLifecycle.incarnation||0)===(x.incarnation||0),s);
   const masterStable=masterZero2455(s,player,x,c,currentPower);
   const zero=currentPower<=0&&!extra.six.zeroSafe(s,x)&&!masterStable;
   const highPower=c.g1950PowerDestroyAtLeast!==undefined&&currentPower>=c.g1950PowerDestroyAtLeast;
   return (missingMana||duplicateNames||zero||highPower)&&!extra.six.destroySafe409(s,x)&&extra.canLeave(s,player,x,{destroy:true});
  }).map(x=>({player,uid:x.uid,to:'grave',...(effectiveCard(x,s).g1532RequireManaCivilization||effectiveCard(x,s).g1943DuplicateZones||effectiveCard(x,s).g1950PowerDestroyAtLeast!==undefined?{destroy:true}:{}),stateBased:true})));
  if(!bad.length){extra.releaseEscapeSB(s);return;}
  // QA 36173: a continuous victory condition can be met by a creature
  // whose power has just reached zero, before the creature is destroyed.
  extra.elevenState(s);
  if(s.winner!==null||s.lossEvent)return;
  // Recheck after replacements consume shields or evolution layers; do not spin on an unchanged protected unit.
  const before=JSON.stringify(s.players),batch=moveCreatures(s,bad);
  if(JSON.stringify(s.players)===before){
   // QA 40600: a fixed zero cannot be raised by the replacement. If the
   // protected deck is empty and every replacement was mandatory, no move
   // can break the loop (tournament rules 4.5). No winner is recorded.
   if(!gameFinished(s)&&!s.lossEvent&&!s.leaving&&!s.decision&&!s.players[s.active].deck.length&&
      batch?.rows.length&&batch.rows.every(row=>row.plan.kind==='takonchu1274'&&fixedPower1111(ownCardForRow(s,row),s)===0)){
    s.phase='rematch';
    s.reason='強制ループのため再試合が必要です';
    log(s,s.active,'rematch',s.reason);
   }
   return;
  }
 }
}
function availableAttackers916(s){
 const actions=getLegalActions({...s,phase:'attack',decision:null});
 return new Set(actions.filter(a=>a.kind==='attack').map(a=>a.uid));
}
// Quote an element-to-mana summon using the same physical movement rules as payment.
// Only visible own elements are considered; optional leave replacements can be declined.
function previewManaElement2032(s,p,uid){
 const view=structuredClone(s);moveCreatures(view,[{player:p,uid,to:'mana',destroy:false,controller:p}]);
 for(let n=0;view.leaving&&n<30;n++){
  if(view.decision?.type!=='leaveReplace'||view.decision.mandatory)break;
  const row=view.leaving.rows.find(r=>r.uid===view.decision.uid&&r.player===view.decision.player);
  if(!row)break;row.plan={kind:'leave'};view.decision=null;advanceLeaving(view);
 }
 return view;
}
const extra=createExtendedRules({joeKeywords2582:(...args)=>extra.joeKeywords2582(...args),firstUsedCardChoice2564,deckEntryBlocked2557,noEffectLoss2538:(s,p)=>extra.noLose(s,p,'loss'),takeGR2523,canSummonGR2523,faceOptions2496,faceAttachments2496,flipFace2496,deckChoiceValid1365,kingComponent2473,vividPayment2463,breakLastAvatar2457,nonleaveIgnored2456,revealBlockedShieldTop2452,oraSpellCards2434,blankOraSpell2434,continueOraSpell2434,attachDeckUnder2430,topCard2461:(s,p)=>s.players[p].deck[deckTopIndex(s,p)]||null,inspectTop2428:(s,p)=>!deckLocked(s,p)?s.players[p].deck[deckTopIndex(s,p)]||null:null,attachBattleUnder2427,castingProhibitionIgnored2425:(s,p,c)=>extra.spellPermission(s,p,c),deckSummonAllowed2424:(s,p,x)=>visionTop1332(s,p)?.uid===x.uid&&visionPaidCard1332(zoneCard(s,p,x,'deck'),s,p)||kirikoTop2428(s,p)?.uid===x.uid&&kirikoPaidCard2428(zoneCard(s,p,x,'deck'),s,p),finishAlcadia2422,alcReserved2422:(s,p,uid)=>s.g2422AlcPending?.defender===p&&s.g2422AlcPending.kills.some(r=>r.shield===uid),danlimosSources2422,resumeDanlimos2422:(s,p,uids,context)=>{s.breakContext={...context,g2422SkipDan:true};breakShields(s,p,uids);},deckState2421,deckGraveBlocked2421,stackShieldAssignments2420,resumeFortifiedGuards2411:(s,b)=>{s.shieldBreak=b;finishShieldGuards(s);},replaceLoss2392,resolveBattleWin2388:resolveBattleWin,resumeJudge2301:s=>{if(s.judge?.stage==='entryReplacements2301')s.judge.stage='compare';advanceJudgeCosts(s);},judgeRevealed2301:(s,p,x)=>extra.requested393J.judgeRevealed(s,p,x),evolutionIsComplex:(s,p,c)=>extra.phoenix.complex(s,p,c),vividRevealed1335,openDynamoWindow2135,declareAttack2129:(s,p,a)=>declareAttack(s,p,{...a,g2129Paid:true}),finishBonsuke2110:(s,chosen,selected)=>finishStartUntap496(s,chosen,selected,true),declareAttack2099:(s,p,a)=>declareAttack(s,p,{...a,g2099Paid:true}),graveHandBlocked2088,replaceDefense2069,swapHandMana2058,previewManaElement2032,visionUse2030:(s,p,x,c)=>visionTop1332(s,p)?.uid===x.uid&&visionCard1332(c,s,p),freeSpell1977:freeSpell,ruleReturnedGR1975(s,p,r,zone){return s.players.some(own=>own.gr?.some(x=>x.uid===r.uid&&card(x).gr&&(x.zoneSerial||0)===r.serial+2&&manaOrigins1653(s,[x]).some(origin=>origin.p===p&&origin.zone===zone)));},addAlternativeDiscardGrave1791(s,p,x){if(card(x.cardId)?.carolReturns)skipCarolReturn.add(x);if(card(x.cardId)?.g1346GraveShuffle)skipGraveShuffle1346.add(x);addZone(s,p,'grave',x);},resumeCrimson1705(s,p,uids,context){s.breakContext=context;commitShieldBreak(s,p,uids);},resumeZero1686(s,p,uids,context){uids=uids.filter(uid=>findShield(s.players[p],uid));s.breakContext={...context,replacementBreak:true};if(uids.length)commitShieldBreak(s,p,uids);else s.breakContext=null;},gaiaPriority1685,resumeBreak1685(s,p,uids,context){s.breakContext=context;if(uids.length)breakShields(s,p,uids);else s.breakContext=null;},peachCastle1619,deployUnder1554,battlefieldElementOrigin1411,inheritedElementOrigin1411,attackAbilities,resolveBorrowedAttack1370,implicitChoice1369,battleChooser1369,replaceExtendedChoice1369,duelistSpellFinish1367,beginDGBreak1366,chooseDGBreak1366,withDeckTask1365,deckTaskContext2461:s=>deckTaskContexts1365.get(s),deckChoiceValid1365,freshDeckLook1365,deckWasShuffled1365:(s,x)=>s.g1365Shuffled?.action===s.actions&&s.g1365Shuffled.uids.includes(x.uid),deckDestination1365,addDeckZone1365,addAfterDeckReplacement1365:(s,p,to,...cards)=>{if(deckShuffleSources1365(s).length||to==='deckShuffle1365')commitDeckMove1365(s,p,to==='grave'?'graveReplacement1365':to,cards);else addZone(s,p,to,...cards);},deckShuffleActive1365:s=>deckShuffleSources1365(s).length>0,battlefieldAbilityOrigin1362,inheritedAbilityOrigin1362,canExecuteUnpaid,canEquip2358,dragonRelease1361,dragonReleaseBlocked2384,extraFaces2387,needsZoneMana1359,zeroManaCost1358,auraEntryReplacement2353:(s,p,x,origin)=>extra.replaceEntry(s,p,x,null,{origin,execution:false}),attachedAuras1352,auraHost1352,auraAttackEnd1353,auraTargets1352,attachAura1352,allDelete1347,departureSnapshot1345,withDeparture1345,doubledGraveArrival1345:(p,x)=>doubledGraveArrivals1345.get(x)===p,shieldBreakSource1344,shieldFaceHasTrigger1162,creatureBreakCount1342:(...args)=>extra.six.creatureBreakCount1342(...args),graveCardsWithPending,powerCleanup,handIsPublic,handHasPublicCards,destroySafeForLoss:(s,x)=>extra.six.destroySafe409(s,x),awakenPsychic,psychicLinkPartners1355,linkPsychic1355,physicalBattleFace1355,copyCreature1357,underCardsLeft,transferBattleBases,physicalCards,availableAttackers916,evolutionPlaced849,handAbilityIgnored:rawSixNamed,slayerCount:slayerCount534,untap:untapCard,attackTargetAllowed,battlePower(s,x,y,attacking=false){if(costBattle2335(s))return costValue(effectiveCard(x,s));const c=effectiveCard(x,s),p=s.players.findIndex(v=>v.battle.some(z=>z.uid===x.uid));return matchupPower(x,y,attacking,s)+(c.revZero&&p>=0&&!s.players[p].shields.length?10000*powerMultiplier1147(x,s):0);},canAddTurn:(s,p)=>extra.seed.canAddTurn(s,p),canMoveZone,lookCount,lookPublic,shieldGStrikes,recordLastPower,leaving:(...args)=>extra.leaving(...args),evolutionBase:(...args)=>extra.evolutionBase(...args),canLeave:(...args)=>extra.canLeave(...args),canAddShield,canHandMana:canHandMana1647,moveSpellMana1647,moveSpellShuffle1938,moveSpellShield1692,handOnly1275,replaceLossBaku(s,p,uid){const event=s.lossEvent,x=s.players[p].battle.find(x=>x.uid===uid);if(!event||event.loser!==p||!x||!extra.canLeave(s,p,x))throw Error('敗北置換を適用できません');const snapshot=extra.leaveSnapshot(s,[{player:p,uid}]),all=layers(x);extra.leaving(s,p,x,false,snapshot,'mana',false);remove(s.players[p].battle,uid);for(const y of all)clearBattleState(y,'mana');addZone(s,p,'mana',...all);delete s.lossEvent;s.decision=event.resume;},castShieldSpell,finishShieldSpell,grSummon,waveSpellCast,resolveForbiddenSeal,activeRitual,linkRitual,flipFinalForbidden,chooseFinalForbiddenSeal,mayMoveSeal,choosingSpell996,choosingEffectCost,choosingCardCost1772,choosingCreatureAbility2529,carolReturns,markCarolFromMana,kedoActive,withAbilitySource,allCards:()=>[...catalogue.values()].filter(c=>!c.ritual&&!c.forbiddenCore),isEvolution,completeExecution,canReplaceExecution,replaceExecutionCard,placeExecutionReplacement2437,resumeBads2016,ultraBases,matchesEvolution,notifyShieldAdded:(s,p,x,options)=>extra.shieldAdded(s,p,x,options),effectActor,withEffect,extremeProtected:(s,p)=>!!s.g26Extreme?.[p],saintBreak(s,p,uid,context){s.breakContext={...context,g26SaintUsed:true,replacementBreak:true};commitShieldBreak(s,p,[uid]);},deckLocked,shuffleLibrary,revealedPower,entryAbilities,allLayers:layers,rememberEvolutionGraveSources,seal,moveSeal,moveSealsToGrave1156,visibleBattleCards,addZone,noteZone1653,attachMugenBases,moveBattleCard,moveBattleCardSweep,physicalBottom2593,moveFaceUpGrave1805,moveMeteorSources1796,returnBattleAndMana1802,replaceShieldCards1781,addZoneReplacement1781,resolveSpell,resumeCastSpell,continueCast1293,oniTime1303,isNonMulticolorSpellChoice1303,isSpellResolution:s=>!!s.resolvingSpell||!!s.extSpells?.length,isSpellChoice:s=>!!choosingSpell996(s),isFireSpellChoice:s=>{const spell=choosingSpell996(s);return !!spell&&civilizations(spell).includes('火');},isNonLightSpellChoice:s=>{const spell=choosingSpell996(s);return !!spell&&!civilizations(spell).includes('光');},wouldEnterCreature,shieldCards,shieldGroup,findShield,removeShieldCard,shieldStaySource1352,deferShieldMove1352,moveShield,shieldHasTrigger1162,addShieldCard,moveShields:moveShields535,sendBattleCardToShield,skipTurn,resolveEntry,copySource,takeTop:takeDeckTop,hasAvailableDeckCard:(s,p)=>deckTopIndex(s,p)>=0,canSwapShield585,swapShield585,canSwapShieldGroup1262,beginShieldGroupSwap1262,finishShieldGroupSwap1262,shieldLeavesToGrave,resolveEffect:doEffect,resolveAttack,peekTop:peekDeckTop,visionTop:visionTop1332,finishCharger,pay,manaRedirect:(s,p)=>extra.manaRedirect(s,p),destroyReplacementCards,completeLossReplacement,replaceJohnnyHandLoss,manaMoveForbidden:shevaProtection,card,zoneCard,faces:playFaces,cost:costValue,colors:civilizations,effective:effectiveCard,power,layers:x=>x.sealed?[]:layers(x),draw,librarySources1829,activateLibrary1829,mill,move:moveCreatures,beginManaExchange753,manaExchangeBases753,enter:enterCreature,cast:playCard,remove,removeShield,clear:clearBattleState,enqueue:enqueueEffect,log,random,canEnter:canEnterCreature,canCast:canCastSpell,evolutionBases,battle,tap:tapCard,selfStopped:selfTriggersStopped,ignored:abilitiesIgnored,spellIgnored,deckRedirect,shieldTop,canPay:validMana,freeSpell,summonCost,shuffled,manaColors,deckCheck,finish,isCreature,castBattleSpell,breakShields,interruptBreak,canUntap,canUntapMana,limitedStartUntap1986(s,chosen,selected){if(s.startStep?.stage==='limited1986')finishStartUntap496(s,chosen,selected);},cannotUntapSpellMana,singleJudge:(s,p,source,uid,onWin,onLose)=>startJudge(s,p,source,uid,'single',onWin,onLose),replaceLoss,replaceStackLoss1137,replaceHandLoss,declineLoss,payDeferred(s,p,n,civ){const ids=paymentIds(s,p,{cost:n,civilizations:Array.isArray(civ)?civ:[civ]},[],true);if(!ids)return false;tapPayment(s,p,ids);return true;},shieldHand:(s,p,x)=>extra.shieldHand(s,p,x),defenseOptions,defend,defendRequired,defenseSequence1295,resolveDefense1295,handMana:(s,p,x)=>extra.handMana(s,p,x)});
const strategicAI=createStrategicAI({battleSafe:(s,x,y,n)=>extra.firebird.battleSafe(s,x)||extra.six.battleSafe(s,x,y,n),matchupPower,blockersFor:(s,p,x)=>defenseOptions({...s,active:1-p,attack:{attacker:x.uid,target:'player',player:1-p}},p).filter(a=>a.kind==='block'||a.kind==='guardman').map(a=>a.uid),directAttackProtected:(s,p)=>extra.noLose({...s,attack:{player:1-p,target:"player"}},p,'directAttack'),canAttack,canAttackPlayer,canUntap,card,faces:playFaces,effective:effectiveCard,power,isCreature,summonCost,legal:getLegalActions,step:(s,a)=>{aiPlanningDepth++;try{return step(s,a);}finally{aiPlanningDepth--;}},rank:rankHeuristicActions,observe:observation,colors:manaCivilizations,mark:s=>aiProjections.add(s)});
export const analyzeAI=s=>strategicAI.analyze(s);
