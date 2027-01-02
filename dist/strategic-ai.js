import {gameOutcome} from './game-outcome.js';
import {legendProfile,legendKeepBonus,legendPlanBonus} from './legend-strategy.js?v=0.722.59';
// Bounded planning over public positions. Unknown cards stay unknown: no actual
// deck order, shields, opponent hand, game seed or game RNG enters this module.
import {heroCardRole} from './hero-draw.js?v=0.722.138';
import {visibleFinishRoutes} from './attack-plan.js?v=0.722.185';
// Archetype, early play, payoff, partner, and optional distinguishing cards.
// Match the submitted list, so a renamed copy retains its strategy. Never use
// the order of the draw pile, shield identities or an opposing deck.
const recipes=[
 ['combo','dmr14-019','dmex12-072','dm24ex1-045','dm24rp4-051'],
 ['rush','dmrp22-042','dm25rp3-DM1','dm26rp1-S009','dm26rp3-044'],
 ['rush','dmsd01-011','dm26ex1-N002','dm26rp3-042','dm26ex4-092'],
 ['rush','dmex16-068','dm25rp3-DM1','dm26rp1-S009','dm22rp1-049'],
 ['combo','dm23sd1-014','dm23sd1-001','dmsd17-006','dm23sd1-007'],
 ['combo','dm26rp1-047','dmrp03-s03','dm26rp2-DM001','dm25rp3-006'],
 ['guard','dm26rp1-047','dmx13-s02','dm26ex3-007','dmr17-006'],
 ['combo','dmsd20-015','dm25rp4-016','dmrp20-055','dm25rp4-S07'],
 ['rush','dmex16-068','dm25rp3-DM1','dmex10-012','dm26rp3-051'],
 ['tempo','dm26rp4-058','dm26rp4-039','dm26rp4-S003'],
 ['guard','dm26rp4-029','dm26rp4-002','dm26rp4-012','dm26rp4-S003'],
 ['tempo','dm06-110','dm26rp4-S006','dm26rp4-006'],
 ['rush','dm26rp4-066','dm26rp4-010','dm26rp4-074','dm26rp4-037'],
 ['tempo','dmsd20-016','dmsd21-001','dmrp19-s05','dm22ex1-086'], // デアリデモニオ
 ['guard','dm24rp2-S10','dmr09-s04','dmrp04m-010'], // 4Cギリガザミ
 ['rush','promoy24-061','dm25rp3-DM1','dm25rp3-005'], // デアリバイク
 ['rush','dm24rp3-012','dmex12-s03','dm26ex1-N002'], // 赤零ジョーカーズ
 ['tempo','dm25rp4-050','dm25rp4-012','dm25rp2-DM1'], // 創世竜系
 ['rush','dm24ex1-051','dm25rp3-DM1','dm26rp1-S009'], // リースバイク
 ['ramp','dm26ex3-007','dm26ex3-057','dmex17-021','dmr17-006'], // アナカラー生徒会組
 ['guard','dm24rp3-S02','dm24rp1-S02','dm26rp1-S001'], // 白緑ザゼゼーン・ウィリデ系
 ['combo','dm24bd5-006','dmex12-s16','dm23ex2-009'], // フィオナアカシック
 ['tempo','dmsd20-016','dmsd21-001','dmrp19-s05','dm26ex2-035'], // デアリデモニオ（GP型）
 ['tempo','dm25rp3-006','dm24bd1-001','dm25rp4-DM1'], // 4Cドギラゴン王道／刈
 ['tempo','dmsd17-014','dm26ex2-051','dm26rp2-DM001'], // アトム革命チェンジ
 ['tempo','dm24rp1-035','dm29-s02','dm26rp1-S011'], // バイケン
 ['ramp','dmx11-012','dm25rp4-DM1','dm25sp2-014','dm26rp1-S002'], // ドギラゴン王道
 ['guard','dmrp22-027','dm25rp1-S06','dm23rp3-S03'], // 光水闇邪眼帝
 ['ramp','dmx11-012','dm25rp4-DM1','dm25sp2-014','dmex17-021'], // ドギラゴン王道
 ['guard','dm24rp3-S02','dm24rp1-S02','dm26rp2-S002','dmrp17-025'], // 白緑ウィリデ
 ['combo','dm25rp1-047','dm25rp2-S07','dm25rp4-050'], // 光水自然ゴルギーオージャー
 ['grave','dmex14-019','dmd09-001','dm22ex1-007'], // 墓地ソース
 ['guard','dm25rp4-050','dm25rp2-DM1','dm25bd2-014','dm23ex3-S07'], // 4色アルファディオス
 ['combo','dmsd20-015','dm25rp2-S07','dmrp03-s03'], // ゴルギーオージャー・シャコガイル
 ['guard','dm23rp4-S02','dm23rp3-S03','dm24ex1-028'], // 青黒COMPLEX
 ['guard','dmbd10-010','dm16-007','dmrp18-s09'], // 4色天門
 ['combo','dm23rp4-003','dm23ex3-S09','dm29-017'], // 水晶ゴスペル
 ['rush','dm23rp2-059','dm23rp3-OR2','dm23rp3-006','dm23ex1-074'], // 赤青マジック
 ['ramp','dm14-069','dm23rp3-OR1','dm23rp2-005'], // 黒緑アビス
 ['combo','dmrp08-005','dmrp08-s04','dmrp08-072','dmbd08-b-004'], // 水魔導具
 ['tempo','dm23rp4-030','dm23rp4-S07','dm23rp3-007','dm24ex1-007'], // 青緑ジャイアント
 ['ramp','dmbd10-010','dmrp17-s07','dmr13-016'], // 5色ザーディクリカ
 ['tempo','dmbd10-010','dmrp22-2B','dm25rp4-050'], // 水闇自然ジャオウガ
 ['combo','dm14-040','dmex16-077','dmex16-076'], // 闇自然ケンジ・キングダム
 ['grave','dmrp08-072','dm22ex1-008','dmrp04m-014'], // 水闇魔導具
 ['rush','dm24ex1-051','dm26rp1-S009','dmrp11-007'], // 4色バンデ
 ['ramp','dmsd17-014','dm24ex2-DM02','dm24bd4-001'], // 水闇自然バロム
 ['ramp','dmex06-011','dm24rp3-S10','dmbd10-010'], // 水闇自然マルル
 ['combo','dmex12-023','dmrp21-1A','dmsd20-008'], // 光水ライオネル.Star
 ['grave','dm26rp4-058','dm26rp4-S004','dm11-043'], // 水闇ナイトラッシュ
 ['rush','dm26rp4-066','dm26rp4-050','dm26rp4-010'], // 火闇アビス速攻
 ['tempo','dm22sd1-005','dm26rp4-011','dm26rp4-069'], // 闇自然ワニュウ
 ['guard','dm26rp4-007','dm26rp4-070','dm26rp4-021'], // 光闇シールド防衛
 ['ramp','dm06-062','dm26rp4-S005','dm06-110'], // 火自然ボルシャック
 ['grave','dm26rp4-058','dm26rp4-SPR3','dmbd10-017'], // クゥオーン速攻
 ['grave','dm26rp4-058','dm26rp4-SPR3','dm26rp4-SPR5','dm26rp4-032'], // クゥオーン・ゲルド（月面型）
 ['ramp','dmsd17-014','dm23rp3-OR1','dm23rp2-005','dm26rp4-069'], // 黒緑アビス（アビスガルド型）
 ['guard','dm24ex2-026','dm24ex4-014','dmrp17-km2'], // ジェミニアス＆ドルファディロム
 ['grave','dm22rp2-016','dm22rp1-1B','dm22rp1-017'], // 技の王道（アビス）
 ['rush','dm14-040','dmr17-l02','dmsd21-013'], // 力の王道（火自然侵略）
 ['rush','dm01-100','dmrp18-km2','dmrp01-084'], // 攻めの王道（赤単速攻）
 ['guard','dmr05-110','dm16-007','dmrp09-s03','dmex16-021'], // 守りの王道（巨大天門）
 ['rush','dmrp01-084','dmrp08-s07','dmrp01-024'], // 赤単"B-我"ライザ
 ['rush','dm01-100','dmrp18-km2','dmex16-068'], // 赤単我我我フォース型
 ['tempo','dmrp19-083','dm24rp1-003','dm09-032'], // 赤単連続バトル
 ['guard','dm26ex4-089','dm16-007','dmrp18-s09'], // 4cディスペクター天門
 ['guard','dmr05-110','dm16-007','dm24ex4-012'], // ラストジャッジ天門
 ['guard','dmr05-110','dm25rp2-DM1','dmrp09-s03'], // アルファディオス天門
 ['guard','dm23rp4-055','dm23rp2-OR01','dm23rp4-005'], // 白黒メカ
 ['guard','dm23ex3-012','dm16-007','dmex12-s04'], // 青白天門
 ['combo','dmr01-078','dm12-007','dm23ex2-009'], // オリジナルダーツ
 ['tempo','dm23rp4-030','dm23rp4-S07','dm23rp3-007','dm25rp2-012'], // ジャイアント
 ['tempo','dmrp17-025','dm23rp4-S07','dm23rp3-007','dm25rp4-050'], // トリーヴァジャイアント
 ['ramp','dmx11-012','dm23rp4-OR2','dm26ex3-070'], // リースボルシャック娘
 ['ramp','dm23rp2-040','dmr13-016','dm23rp4-010'], // 赤白ボルシャック
 ['ramp','dmx11-012','dm23rp4-OR2','dm25bd1-007','dm26rp1-S007'], // リースバクテラス
 ['tempo','dm25rp1-034','dm24ex1-015','dm25rp2-012'], // 4cスノーフェアリー(エリカッチュ入り)
 ['rush','dm23rp2-059','dm23rp3-OR2','dm23rp3-006','dm23sd3-005'], // 赤青マジック
 ['ramp','dm24sp2-010','dm23rp3-001','dm23ex3-002'], // ゼニス
 ['ramp','dmex12-045','dm23ex1-007','dmex17-021'], // ハンター刃鬼
 ['ramp','dmx11-012','dm26ex3-040','dmbd16-011'], // 5c生徒会
 ['combo','dmrp08-005','dmrp08-s04','dmrp08-072','dm23rp3-015'], // 青魔導具
 ['tempo','dm23ex1-058','dm23ex1-005','dm23ex1-024'], // 赤白サムライ
 ['guard','dm24ex4-089','dm23rp3-S03','dmsd21-011'], // 青黒デスパペット
 ['combo','dmrp20-055','dm23ex2-009','dmex12-s16','dm25rp4-010'],
 ['grave','dm26rp4-032','dm25rp1-S10','dm22rp1-017','dm20-013'],
 ['combo','dmsd20-015','dm25rp4-S07','dmrp22-013','dmrp22-025'],
 ['grave','dm26rp4-032','dm25rp1-S10','dm22rp1-017','dm25rp4-OR1'],
 ['tempo','dmex18-029','dm22rp1-7A','dm22ex1-037','dmbd10-010'],
 ['grave','dmex10-012','dm23ex1-004','dm23rp2-005','dm26rp4-024'],
 ['combo','dmsd01-011','dm26rp3-013','dmex12-s03','dm26rp3-S003'],
 ['guard','dm26rp1-047','dm26rp2-010','dm26rp4-003','dm26rp4-S011'],
 ['combo','dm26ex1-N025','dm23ex2-009','dmex12-s16','dm26rp4-S011'],
 ['tempo','dm26rp4-043','dm26rp4-S006','dm26rp4-006'],
 ['tempo','dm26rp4-058','dm26rp4-006','dm26rp4-019'],
 ['combo','dm26rp1-S002','dm25rp4-004','dm25rp3-018'],
 ['tempo','dm26rp4-058','dm26rp4-S003','dm26rp4-033'],
 ['guard','dm26rp4-029','dm26rp4-S002','dm26rp4-OR1'],
];
const strategies=new WeakMap();
export function deckTactic(known){
 if(!Array.isArray(known))return null;
 if(strategies.has(known))return strategies.get(known);
 const ids=new Set(known.map(r=>r.id));
 const match=recipes.find(([, ...keys])=>keys.every(id=>ids.has(id)));
 const tactic=match?{style:match[0],setup:match[1],payoff:match[2],partner:match[3]}:null;
 strategies.set(known,tactic);
 return tactic;
}
// Unlisted builds: infer a plan from the owner's starting list, never from
// the shuffled pile. Prefer registered recipes and leave mixed lists neutral.
export function inferPlan(rows,lookup){
 if(!Array.isArray(rows)||rows.reduce((n,r)=>n+r.count,0)!==40)return null;
 const cards=rows.map(({id,count})=>({id,count,c:lookup(id)}))
  .filter(r=>r.c&&r.count>0).sort((a,b)=>b.count-a.count||(a.id<b.id?-1:a.id>b.id?1:0));
 const copies=group=>group.reduce((n,r)=>n+r.count,0);
 const bodies=cards.filter(r=>r.c.type==='creature'&&!r.c.evolution);
 const gate=cards.find(r=>r.c.effect==='heavensGate'&&r.count>=2);
 const guards=bodies.filter(r=>r.c.blocker&&r.c.civ?.includes('光')&&r.c.cost>=5);
 if(gate&&copies(guards)>=6)return {style:'guard',setup:guards[0].id,payoff:gate.id,partner:guards[0].id};
 const ramps=cards.filter(r=>r.c.effect==='ramp1'&&r.c.cost<=3);
 const heavy=bodies.filter(r=>r.c.cost>=6);
 if(copies(ramps)>=4&&copies(heavy)>=6)return {style:'ramp',setup:ramps[0].id,payoff:heavy[0].id,partner:ramps[1]?.id};
 const fast=bodies.filter(r=>r.c.cost<=2&&!r.c.noPlayerAttack&&!r.c.blocker);
 const pressure=bodies.filter(r=>r.c.cost>=3&&r.c.cost<=5&&r.c.speedAttacker);
 if(copies(fast)>=12&&copies(pressure)>=4)return {style:'rush',setup:fast[0].id,payoff:pressure[0].id,partner:fast[1]?.id};
 return null;
}
export function tacticalKeep(plan,hand,board,mana){
 const weights=new Map();
 if(!plan)return weights;
 const {style,setup,payoff,partner}=plan;
 const copies=new Map();
 for(const x of hand)copies.set(x.cardId,(copies.get(x.cardId)||0)+1);
 const live=id=>board.some(x=>!x.faceDown&&!x.sealed&&x.cardId===id);
 const ready=id=>copies.has(id)||live(id);
 for(const x of hand){
  const id=x.cardId;
  let weight=0;
  if(id===setup&&!live(setup)&&mana<(style==='ramp'?6:4))weight=24;
  if(id===payoff&&!live(payoff))weight=ready(partner)?28:mana>=3||style==='rush'?14:5;
  if(id===partner&&ready(payoff)&&!live(partner))weight=18;
  if(weight)weights.set(x.uid,weight/copies.get(id));
 }
 return weights;
}

export function createStrategicAI(api){
 const {card,faces,effective,power,isCreature,legal,step,rank:baseRank,observe,mark}=api;
 const inferred=new WeakMap();
 function gamePlan(rows){
  const known=deckTactic(rows);
  if(known||!Array.isArray(rows))return known;
  if(!inferred.has(rows))inferred.set(rows,inferPlan(rows,card));
  return inferred.get(rows);
 }
 const cap=n=>Math.min(20,Number(n)||0);
 const body=c=>c.type==='creature';
 const damage=c=>c.breaker==='∞'?20:Number(c.breaker??1)+(Number(c.extraBreak)||0);
 const key=a=>JSON.stringify(Object.fromEntries(Object.entries(a).filter(([k])=>k!=='id'&&k!=='label')));
 // Preserve public attack prerequisites in main-phase projections. Destroyed
 // elements are tracked only by public instance references, without card faces.
 const publicCounters=['g587BattleWins','g448NoncreatureUses','g2563DestroyedElements','g2259PowerEntryTurns','g1224Uses','g1131CreatureTapTurns','g618ShieldTurns','g612CreatureDeathTurn','g484BreakEnds','g481Attackers','g160FBad','g160FDiscardSerial','g160FDiscards','g160NAttacks','g160SAbisUses','g160SGraveTurn','g160SLost','g43Skip','g43UntapLimits','g47ManaLeft','g47ManaSeedUsed','g48MimiUsed','g49MolUsed','g50DiscardSerial','g42Lures','g41MomoUsed','g40Dachi','g40Summons','g40BadDebt','g39ClinnUsed','g37Gifts','g37Spells','g35BakuNoLose','g35SpellLocks','g35ZeroMana','g35AttackStops','g35Deferred','g35Permits','g35Terminal','g35FinalRev','g35Fuji','g35FirstGrave','g35Limone','g35GraveLeft','g34Executions','g34ShieldLeftTurn','g34Muku','g34Scarlet','g34Souzan','g34FirstTap','g34Discounts','g31Discounts','g31ExtraTurn','g2254OrdinaryNext','g29Grants','g29Delays','g29MolReady','challenge','g28DragonOnce','g27WestUsed','extLimits','once','extraTurns','noManaUse','creaturesEntered','finalUsed','finalHistory','g26Extreme','g26GardenUsed','darkTriggers',
  'g13JagaUsed','g12LossUsed','g12NoLose','g15StarUsed','g16UsedMana','g17ManaUsed','g19MekraidUsed',
  'g20Attacks','g21ZenonUsed','g22UsedDiscount','g22UsedMana','g23Attacks','g23BalEntered','g25ManaUsed',
  'g2Spells','g3AttackSerial','g3CycleUsed','g3Debts','g3ReverseUsed','g5NextSummons','g7Battles',
  'g7DiscountUsed','g7Entries','g7NoLose','g7TerminalUsed','g7VolUsed','g8ManaUses','g9DiscountUsed'];
 function unknown(uid){return {cardId:'face-down-mana',uid,tapped:false,entered:0,buff:0,unblocked:false};}
 function ownSample(x,shownShields=[]){
  // A player knows their submitted list, but not which unseen cards are shields.
  // Sample from the whole unseen bag, never from the actual remaining library.
  const bag=new Map((x.knownDeck||[]).map(r=>[r.id,r.count]));
  const subtract=y=>{if(!y.faceDown&&bag.has(y.cardId))bag.set(y.cardId,Math.max(0,bag.get(y.cardId)-1));for(const z of [...(y.under||[]),...(y.godLinks||[]),...(y.psychicLinks||[])])subtract(z);};
  for(const zone of ['hand','battle','mana','grave','extra'])for(const y of x[zone])subtract(y);
  for(const y of shownShields)subtract(y);
  const pool=[...bag].sort(([a],[b])=>a.localeCompare(b)).flatMap(([id,n])=>Array(n).fill(id));
  let rng=0x21b4;for(const y of [...x.hand,...x.battle,...x.mana,...x.grave])for(const ch of y.cardId)rng=(Math.imul(rng,31)+ch.charCodeAt(0))>>>0;
  for(let i=pool.length-1;i>0;i--){rng=(Math.imul(rng,1664525)+1013904223)>>>0;const j=rng%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
  return pool;
 }
 function projection(s,p){
  const v=observe(s,p),out={active:v.active,first:s.first,turn:v.turn,phase:v.phase,winner:null,
   rng:0x51a7,seed:0,actions:0,decision:null,after:[],log:[],
   metrics:[0,1].map(()=>({played:{},earlyPlayed:{},firstCreature:null,charges:0,breaks:0,triggers:0,turns:0}))};
  for(const k of publicCounters)if(s[k]!==undefined)out[k]=structuredClone(s[k]);
  // Pending public end-of-turn losses affect planning without exposing private delayed selections.
  const losses=(s.g537Delays||[]).filter(r=>r.when==='turnEnd'&&r.defs?.length===1&&r.defs[0].op==='Lose1779');
  if(losses.length)out.g537Delays=losses.map(r=>({p:r.p,source:r.source,turn:r.turn,when:r.when,defs:[{op:'Lose1779'}]}));
  out.players=v.players.map((x,i)=>{
   const original=s.players[i],player={name:'Player '+i,turns:x.turns,
    hand:i===p?structuredClone(x.hand):x.hand.map((_,j)=>unknown('ai-hand-'+i+'-'+j)),
    battle:structuredClone(x.battle),mana:structuredClone(x.mana),grave:structuredClone(x.grave),
    extra:structuredClone(x.extra),seals:x.seals.map(y=>({...unknown(y.uid),...y})),
    deck:Array.from({length:x.deckCount},(_,j)=>unknown('ai-deck-'+i+'-'+j)),
    // Only the public shield shape/links are copied, never its card identity.
    shields:original.shields.map(x=>({...unknown(x.uid),...(x.shieldGroup?{shieldGroup:x.shieldGroup}:{}),
     ...(x.faceUp?{cardId:x.cardId,faceUp:true}:{}),...(x.shieldStack?{shieldStack:x.shieldStack.map(y=>({...unknown(y.uid),...(y.faceUp?{cardId:y.cardId,faceUp:true}:{})}))}:{} )}))};
   for(const k of ['enteredThisTurn','drawsThisTurn','blockerEnteredTurn','creatureLeftTurn','brokenThisTurn','spellsThisTurn','g26FirstEventTurn'])if(original[k]!==undefined)player[k]=original[k];
   if(original.g1219SeedEntries?.turn===out.turn)player.g1219SeedEntries=structuredClone(original.g1219SeedEntries);
   if(i===p){
    player.tactic=hero(s,p)?null:gamePlan(x.knownDeck);
    const pool=ownSample(x,player.shields.flatMap(y=>[y,...y.shieldStack||[]]).filter(y=>y.faceUp));if(x.deckTop){const j=pool.indexOf(x.deckTop.cardId);if(j>=0)pool.splice(j,1);}
    player.deck=player.deck.map((y,j)=>({...y,cardId:pool[j]||y.cardId}));
    if(x.deckTop&&player.deck.length)player.deck[0]=structuredClone(x.deckTop);
   }
   for(const pos of x.sidewaysPositions||[])if(player.deck[pos-1])player.deck[pos-1].g11Sideways=true;
   return player;
  });
  mark(out);return out;
 }
 function clone(s){const out=structuredClone(s);mark(out);return out;}
 const isEngine=c=>c.g40Acashic||c.g40Fiona||c.g40Chuchu||c.graveSpellReduction||c.gachiAttack||c.newWorld||c.kurokami||c.abyssLord||c.samuraiGenerate;
 const hero=(s,p)=>s.challenge&&s.challenge.seat===p?s.challenge.heroId:null;
 function worldPayoff(s,p,ready=true){
  const own=s.players[p],field=own.battle.find(x=>!x.sealed&&!x.faceDown&&!x.g4WorldUsed&&effective(x,s).newWorld&&(!ready||(x.under?.length||0)>=4));
  return !!field&&['hand','grave'].some(origin=>own[origin].some(x=>faces(card(x)).some(c=>c.effect==='dolsuzakuTurn'&&api.canCast(s,p,c,origin))));
 }
 // Only visible cards count. During a batch discard the chosen cards
 // are still in hand until the last choice resolves.
 function dimensionNeeds(own,selected=[]){
  const grave=own.grave.filter(x=>!x.faceDown);
  const root=grave.find(x=>card(x).dimensionParts)||own.hand.find(x=>card(x).dimensionParts);
  if(!root)return null;
  const missing=new Set(card(root).dimensionParts);
  for(const x of grave)missing.delete(x.cardId);
  for(const x of own.hand)if(selected.includes(x.uid))missing.delete(x.cardId);
  return missing;
 }
 function comboPlan(s,p){
  const keep=new Map(),own=s.players[p];let equity=0;
  if(hero(s,p)||!own)return {keep,equity};
  const plan=own.tactic||gamePlan(own.knownDeck);
  if(plan){
   for(const [uid,weight] of tacticalKeep(plan,own.hand,own.battle,own.mana.length))keep.set(uid,weight);
   const live=own.battle.filter(x=>!x.sealed&&!x.faceDown);
   if(live.some(x=>x.cardId===plan.payoff))equity+=8;
   if(plan.style==='rush')equity+=Math.min(4,live.length)*3;
   if(plan.style==='guard')equity+=Math.min(2,live.filter(x=>!x.tapped&&effective(x,s).blocker).length)*5;
   if(plan.style==='ramp')equity+=Math.min(6,own.mana.length)*2;
   if(plan.style==='grave')equity+=Math.min(5,own.grave.length)*2;
   if(plan.style==='combo'&&keep.size>1)equity+=4;
  }
  const hand=own.hand.map(x=>({x,c:card(x),faces:faces(card(x))}));
  const retain=(rows,amount)=>{for(const {x}of rows)keep.set(x.uid,(keep.get(x.uid)||0)+amount/rows.length);};
  const gates=hand.filter(r=>r.faces.some(f=>f.effect==='heavensGate'));
  const blockers=hand.filter(({c})=>body(c)&&!c.evolution&&c.blocker&&api.colors(c).includes('光'));
  if(own.mana.length>=3&&gates.length&&blockers.length){retain(gates,24);retain(blockers,28);equity+=own.mana.length>=5?28:own.mana.length===4?8:4;}
  const devices=hand.filter(r=>r.faces.some(f=>f.type==='spell'&&/魔導具/.test(f.race||'')));
  const worlds=hand.filter(r=>r.c.newWorld),field=own.battle.find(x=>!x.sealed&&!x.faceDown&&effective(x,s).newWorld);
  if(!field&&worlds.length&&devices.length>=2){retain(worlds,22);retain(devices,12);equity+=28;}
  if(field)equity+=(devices.length||field.under?.length?18:0)+Math.min(4,field.under?.length||0)*6+(devices.length?12:0);
  if(worldPayoff(s,p))equity+=60;
  const graveAbyss=own.grave.filter(x=>body(card(x))&&/アビス/.test(card(x).race||'')).length;
  const lord=own.battle.some(x=>!x.sealed&&!x.faceDown&&effective(x,s).abyssLordGrave);
  const lords=hand.filter(r=>r.c.abyssLordGrave);
  if(!lord&&own.mana.length>=2&&graveAbyss&&lords.length){retain(lords,28);equity+=(own.mana.length>=3?28:4)+Math.min(3,graveAbyss)*3;}
  if(lord)equity+=Math.min(5,graveAbyss)*6;
  // Preserve one copy per missing part during charge. Reward distinct
  // progress, but keep the value below that of the summoned creature.
  const missing=dimensionNeeds(own);
  if(missing){
   const root=own.grave.find(x=>!x.faceDown&&card(x).dimensionParts);
   if(root)equity+=(card(root).dimensionParts.length-missing.size)*3;
   for(const id of missing)retain(hand.filter(r=>r.x.cardId===id),12);
  }
  return {keep,equity};
 }
 function engineThreat(s,p,x){
  if(!x||x.sealed||x.faceDown)return 0;const c=effective(x,s),own=s.players[p];
  if(c.newWorld)return 22+Math.min(4,x.under?.length||0)*8;
  if(c.kurokami)return 24;
  if(c.abyssLordGrave)return 18+Math.min(4,own.grave.filter(y=>body(card(y))&&/アビス/.test(card(y).race||'')).length)*6;
  if(c.g40Acashic)return 30;
  if(c.wellkius||c.g88Lodriess||c.gospelAttack)return 16+Math.min(4,own.hand.length)*2;
  return 0;
 }
 // Compare single-target removals only. Keep the original ranking for
 // mandatory choices with no useful alternative and for our own sacrifices.
 function avoidProtectedTarget(s,rows,p){
  if(rows.length<2)return rows;
  const d=s.decision,t=d.task,q=1-p;
  const ordinary=d.type==='effect';
  let to;
  if(ordinary){
   if(['destroy','destroySmall','destroyUntapped','destroy6000','destroyBattleCard3','manaRemoval'].includes(d.effect))to=d.effect==='manaRemoval'?'mana':'grave';
   if(['bounce','bounceOptional','bounceSmall'].includes(d.effect))to='hand';
  }else if(t?.p===p&&(t.controller??p)===p){
   if(['destroyCost','destroyPower','g33_Destroy','g40_SonkunTarget','g5DestroyElement'].includes(t.op))to='grave';
   if(['s6Bounce','elementBounce','s6OniBounce','bounceAny','g10_Bounce','g41_Water','g48_MercuryBounce'].includes(t.op))to='hand';
   if(['shieldCreature','g10_Shield'].includes(t.op))to='shields';
   if(t.op==='g1_Sky')to='mana';
   if(t.op==='g34_Target'&&['grave','hand','mana','shields','deck'].includes(t.to))to=t.to;
  }
  if(!to)return rows;
  const blocked=new Set(),alternatives=[];
  for(const r of rows){
   const v=ordinary?r.a.targets?.[0]:d.choices[r.a.choice]?.value;
   if(ordinary&&r.a.targets?.length!==1)continue;
   if(v===null){alternatives.push(r);continue;}
   const uid=t?.op==='s6OniBounce'&&v===true?t.uid:v?.uid??v;
   const x=s.players[q].battle.find(x=>x.uid===uid);
   if(!x||x.faceDown||x.sealed)continue;
   if(s.g26Extreme?.[q]&&isCreature(s,x)||!api.canRemove(s,q,x,to))blocked.add(r);
   else alternatives.push(r);
  }
  // Do not redirect an opponent removal onto our own creature.
  return blocked.has(rows[0])&&alternatives.length?alternatives:rows;
 }
 function removalChoice(s,rows,p){
  const d=s.decision,t=d?.task;
  const ordinary=d?.type==='effect'&&['destroy','destroySmall','destroyUntapped','destroy6000','destroyBattleCard3','bounce','bounceOptional','bounceSmall','bounceBlockers'].includes(d.effect);
  const compiled=t?.op==='g34_Target'&&t.p===p&&!t.anyOwner&&t.owner!=='self'&&t.owner!==p&&['grave','hand','mana','shields','bottom','top','deck'].includes(t.to);
  if(!ordinary&&!compiled)return null;
  const urgency=s.players[p].shields.length<=1?.25:1,to=compiled?t.to:d.effect.startsWith('bounce')?'hand':'grave';
  return rows.map(r=>{
   if(r.value<=-1000||r.value>=1000)return r;
   const v=compiled?d.choices[r.a.choice]?.value:null,targets=ordinary?r.a.targets||[]:v&&typeof v==='object'?[{player:v.p,uid:v.uid}]:[];
   const bonus=targets.reduce((n,v)=>{
    const x=v.player===1-p&&s.players[1-p].battle.find(x=>x.uid===v.uid);
    if(!x)return n;
    if(!api.canRemove(s,1-p,x,to))return n-30;
    const c=effective(x,s);
    // Remove a visible lock before trying to deploy from the grave or mana.
    const lock=c.g44Apul&&s.players[p].grave.some(y=>card(y).abyssLordGrave||card(y).invasion?.origins?.includes('grave'))||
     c.caddy&&s.players[p].hand.some(y=>body(card(y))&&cap(card(y).cost)>s.players[p].mana.length);
    return n+(engineThreat(s,1-p,x)+(lock?24:0))*urgency;
   },0);
   return {...r,value:r.value+bonus};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0]?.a;
 }
 // Play/charge priorities only. Opening hands and corrected draws keep their
 // existing policy; adding a route here gives no extra cards or discounts.
 function characterRole(id,x){
  const c=card(x);
  if(['shobu','katta','kaiza'].includes(id)&&['dmbd16-008','dmex04-027'].includes(x.cardId))return 'setup';
  if(id==='joe'&&c.g35Role==='parly')return 'setup';
  if(id==='win'&&['dm06-110','dm22rp1-017'].includes(x.cardId))return 'setup';
  if(id==='hakuoh'&&(c.wellkius||c.g88Lodriess))return 'engine';
  if(id==='kira'&&x.cardId==='dm24ex4-032')return 'setup';
  return heroCardRole(id,x.cardId);
 }
 function legendPosition(s,p){const own=s.players[p];return {heroId:hero(s,p),mana:own.mana.length,hand:own.hand.map(y=>({id:y.cardId,uid:y.uid,faces:faces(card(y))})),battle:own.battle.map(y=>({...effective(y,s),id:y.cardId,sealed:!!y.sealed,faceDown:!!y.faceDown,underCount:y.under?.length||0,godLinkCount:y.godLinks?.length||0})),manaCards:own.mana.map(card),grave:own.grave.map(card)};}
 function keepValue(s,p,x,legendView=null,combo=null){
  const id=hero(s,p),own=s.players[p],c=card(x),retained=(combo||comboPlan(s,p).keep).get(x.uid)||0;if(!id&&!c.g40Fiona&&!c.g40Acashic&&!c.g40Chuchu)return retained;
  const hasField=own.battle.some(y=>card(y).g40Acashic&&effective(y,s).g40Acashic),manaField=own.mana.some(y=>card(y).g40Acashic),fiona=own.hand.some(y=>card(y).g40Fiona);
  const champion=c.g40Fiona&&!hasField&&(manaField||own.hand.some(y=>card(y).g40Acashic))?35:c.g40Acashic&&!hasField&&!manaField&&fiona?-30:c.g40Chuchu&&own.mana.length<4?15:0;
  if(!id)return champion+retained;
  const role=characterRole(id,x),copies=own.hand.filter(y=>y.cardId===x.cardId).length;
  let v=role==='setup'?(own.mana.length<4?26:3):role==='engine'?24:role==='bridge'?17:0;
  // A gate without a legal recipient is not a route. Keep the only suitable
  // recipient while the corresponding spell is still in hand.
  if(c.type==='creature'&&!c.evolution&&own.hand.some(y=>y.uid!==x.uid&&faces(card(y)).some(f=>
   f.effect==='heavensGate'&&c.blocker&&api.colors(c).includes('光')||
   f.effect==='dragonSign'&&cap(c.cost)<=7&&api.colors(c).includes('光')&&/ドラゴン/.test(c.race))))v+=18;
  if(s.challenge.signature.includes(x.cardId))v+=own.mana.length>=4?22:8;
  if(own.battle.some(y=>y.cardId===x.cardId))v*=.35;
  const extra=legendProfile(id)?legendKeepBonus({id:x.cardId,uid:x.uid,faces:faces(c)}, legendView||legendPosition(s,p)):0;
  return champion+v/Math.max(1,copies)+extra;
 }
 function rank(s,forced=false){
  const rows=baseRank(s,forced);if(forced&&rows.length===1)return rows;
  const p=rows[0]?.a.player;if(!rows.length)return rows;const combo=comboPlan(s,p).keep;if(!hero(s,p)&&!combo.size&&!s.players[p]?.hand.some(x=>card(x).g695UntapAfterBlock||card(x).g40Fiona||card(x).g40Acashic||card(x).g40Chuchu))return rows;
  const own=s.players[p],legendView=legendProfile(hero(s,p))?legendPosition(s,p):null,keepCache=new Map();
  const keep=x=>{if(!keepCache.has(x.uid))keepCache.set(x.uid,keepValue(s,p,x,legendView,combo));return keepCache.get(x.uid);};return rows.map(r=>{
   const a=r.a,x=own.hand.find(x=>x.uid===a.uid);let value=r.value;
   if(a.kind==='charge'&&x){
    value-=keep(x);
    // Retain the only near-playable repeat guard against a wide small board.
    const c=card(x);
    if(c.g695UntapAfterBlock&&c.blocker&&own.shields.length<=2&&c.cost<=own.mana.length+1&&
       !own.hand.some(y=>y!==x&&card(y).g695UntapAfterBlock)&&
       s.players[1-p].battle.filter(y=>isCreature(s,y)&&!effective(y,s).slayer&&
        !effective(y,s).unblockable&&effective(y,s).power<c.power).length>=2)value-=24;
   }
   if(a.kind==='play'&&x)value+=keep(x)*.6;
   if(hero(s,p)==='hakuoh'&&a.baseUid){
    const base=own.battle.find(y=>y.uid===a.baseUid),c=base&&effective(base,s);
    if(c?.wellkius&&!own.battle.some(y=>y.uid!==base.uid&&effective(y,s).wellkius))value-=30;
    if(c?.g88Lodriess&&!own.battle.some(y=>y.uid!==base.uid&&effective(y,s).g88Lodriess))value-=22;
   }
   return {...r,value};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id);
 }
 function expertSeat(s){return s.strongestCPU?.expert===true||s.enduranceCPU===true||s.legendExpert===true?1:null;}
 function expertChoice(s,rows,p,task){
  const choice=r=>s.decision.choices[r.a.choice]?.value;
  const own=s.players[p];
  if(task?.op==='optionalLoot'&&own.deck.length<=task.n+4||
     task?.op==='g32_AddTop'&&own.deck.length<9&&own.battle.some(x=>x.uid===task.uid&&x.under?.length>=8)){
   const skip=rows.find(r=>choice(r)===null||choice(r)===false);
   if(skip)return skip.a;
  }
  if(task?.op==='modes'&&task.family==='ater'){
   // Spend both reductions on two threats, or combine them on a single large one.
   const enemies=modeTargets(s,p);
   const small=enemies.filter(x=>power(x,false,s)<=4000).length;
   const medium=enemies.some(x=>power(x,false,s)<=8000);
   const selected=(task.selected||[]).filter(n=>n===0).length;
   if(selected<small||(!small&&medium)){
    const reduce=rows.find(r=>choice(r)===0);
    if(reduce)return reduce.a;
   }
  }
  if(task?.op==='powerMinus'){
   const finish=rows.find(r=>{
    const x=s.players[1-p].battle.find(x=>x.uid===choice(r));
    return x&&power(x,false,s)<=4000;
   });
   if(finish)return finish.a;
  }
  if(task?.op==='g22Shuffle'&&!task.creaturesThenDraw){
   const opp=s.players[1-p];
   // Recycle for survival first. Otherwise remove the opposing graveyard before
   // its contents can pay for a summon or be played again.
   const rescue=own.deck.length<8&&own.grave.length>0;
   const target=rescue||!opp.grave.length||opp.deck.length<8?p:1-p;
   const shuffle=rows.find(r=>choice(r)===target);
   if(shuffle)return shuffle.a;
  }
 }
 // Mode choices are made before either effect resolves. Only use public
 // field information, our own graveyard and the number of cards left.
 function modeTargets(s,p){
  return s.players[1-p].battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&
   (api.canTarget?api.canTarget(s,p,x):!x.justDiverActive&&!effective(x,s).untargetable));
 }
 function modeFallback(s,rows,p,task){
  const own=s.players[p],opp=s.players[1-p];
  const mode=n=>rows.find(r=>s.decision.choices[r.a.choice]?.value===n)?.a;
  const chosen=n=>(task.selected||[]).filter(x=>x===n).length;
  // Both picks are committed before either resolves. Reserve draws already
  // promised by the first pick, without looking at cards in the deck.
  const drawMode={serpent:0,icicle:1,mirage:0}[task.family];
  if(drawMode!=null&&own.deck.length<=2*(1+chosen(drawMode))){
   const outcome=api.drawOutcome(s,p);
   if(outcome==='win')return mode(drawMode);
   if(outcome==='loss'){
    const enemy=opp.battle.some(x=>!x.sealed&&!x.faceDown&&isCreature(s,x)&&!x.justDiverActive&&!effective(x,s).untargetable);
    if(task.family==='serpent')return mode(1);
    if(task.family==='icicle')return mode(enemy?0:2);
    if(enemy)return mode(2);
    if(!chosen(1)&&own.grave.some(x=>faces(card(x)).some(c=>c.type==='spell'&&c.trigger&&api.canCast(s,p,c,'grave'))))return mode(1);
    return mode(2);
   }
  }
  if(task.family==='fumi'){
   const safe=own.deck.length>1+chosen(0);
   if(!safe&&api.drawOutcome?.(s,p)==='loss')return mode(1);
   if(safe&&modeTargets(s,p).length<=chosen(1))return mode(0);
  }
  if(task.family==='icicle'){
   // A cheap spell is not an element. Count physical cards, not faces.
   const targets=modeTargets(s,p).length;
   const available=own.hand.filter(x=>faces(card(x)).some(c=>c.type!=='spell'&&
    Number(c.cost)<=2&&api.canDeploy?.(s,p,c,'hand')!==false)).length;
   const draw=own.hand.length>chosen(1)&&own.deck.length>2*(1+chosen(1))+1;
   if(available<=chosen(2)&&targets>chosen(0))return mode(0);
   if(targets<=chosen(0)){
    if(available>chosen(2))return mode(2);
    if(draw)return mode(1);
   }
  }
  if(task.family==='ater'){
   const enemy=modeTargets(s,p).length>0;
   const revive=own.grave.filter(x=>{
    const c=card(x);
    return c.type==='creature'&&Number(c.cost)<=4&&api.canDeploy?.(s,p,c,'grave')!==false;
   }).length>chosen(2);
   const mill=own.deck.length>4*(1+chosen(1))+1;
   if(!revive||own.entryLimitThisTurn&&(own.enteredThisTurn||0)>=1){
    if(enemy)return mode(0);
    return mode(mill?1:0);
   }
   if(!enemy)return mode(2);
  }
  if(task.family==='mirage'&&!own.battle.length&&!opp.battle.length){
   // Don't shield a nonexistent target or count the same draw budget twice.
   if(own.deck.length>2*(1+chosen(0))+1)return mode(0);
   if(!chosen(1)&&own.grave.some(x=>faces(card(x)).some(c=>c.type==='spell'&&c.trigger&&api.canCast(s,p,c,'grave'))))return mode(1);
   return mode(2);
  }
 }
 function decisionChoice(s,rows,expertPlayer=expertSeat(s)){
  const task=s.decision?.task,p=rows[0]?.a.player;
  rows=avoidProtectedTarget(s,rows,p);
  // Only inspect the cards already offered by Chain. A spent entry limit
  // cannot be bypassed by choosing another card from the top of the deck.
  if(task?.op==='g84_Pick'&&task.p===p&&api.canDeploy){
   const viable=rows.filter(({a})=>{
    const uid=s.decision.choices[a.choice]?.value;
    if(uid==null)return true;
    const revealed=s.players[p].deck.find(x=>x.uid===uid);
    return revealed&&api.canDeploy(s,p,card(revealed),'deck');
   });
   if(viable.length)rows=viable;
  }
  // Keep the recorded choice indices intact. An evolution without a base
  // cannot enter through putCreature. NEO can still be played by itself.
  if(task?.op==='revive'&&task.p===p&&api.evolutionBases){
   const viable=rows.filter(({a})=>{
    const uid=s.decision.choices[a.choice]?.value;
    if(!uid)return true;
    const x=s.players[p].grave.find(y=>y.uid===uid);
    if(!x)return false;
    const c=card(x);
    return !c.evolution||c.neoEvolution||api.evolutionBases(s,p,c).some(y=>y.uid!==uid);
   });
   if(viable.length)rows=viable;
  }
  if(task?.op==='g35_Custom'&&task.name==='alternative'&&task.role==='fuji'&&
     task.p===p&&api.entryCap?.(s,p,card(task.source))){
   // The costs have not been paid yet. Do not bounce our team into a hard cap.
   const stop=rows.find(r=>s.decision.choices[r.a.choice]?.value==='cancel');
   if(stop)return stop.a;
  }
  if(task?.op==='modes'||(task?.op==='s6Modes'&&task.family==='fumi')){
   const fallback=modeFallback(s,rows,p,task);
   if(fallback)return fallback;
  }
  if(expertPlayer!==null&&p===expertPlayer){
   const a=expertChoice(s,rows,p,task);
   if(a)return a;
  }
  if(s.decision?.type==='leaveReplace'&&s.players[p]){
   const own=s.players[p],uid=s.decision.uid;
   const dying=own.battle.find(x=>x.uid===uid);
   // A persistent zero-power condition immediately checks again. Paying
   // a body or shield cannot rescue this creature by itself.
   if(dying?.powerModifiers?.some(m=>m.amount==='-infinity')&&power(dying,false,s)<=0&&
      rows.every(r=>['allowLeave','replaceAter','replaceEscape'].includes(r.a.kind))){
    const accept=rows.find(r=>r.a.kind==='allowLeave');
    if(accept)return accept.a;
   }
   if(rows[0]?.a.kind==='replaceEscape'){
    // Preserve live EX Life links. Only the association, not the shield
    // face or a future draw, may influence this tie-break.
    const linked=new Set(own.battle.flatMap(x=>[x.exLifeShieldUid,...(x.exLifeShieldUids||[])].filter(Boolean)));
    const plain=rows.find(r=>r.a.kind==='replaceEscape'&&!linked.has(r.a.shield));
    if(plain&&plain.value===rows[0].value)return plain.a;
   }
   const replaceToMana=rows.find(({a})=>a.kind==='g47Replace'&&
    a.choice.replacement==='dokkoi'&&a.choice.to==='mana');
   // Returning a zero-cost, zero-power body to hand can repeat the exact
   // main phase forever. Preserve the loop only while Teacher can draw.
   if(replaceToMana&&dying&&card(dying).g47Vanilla&&power(dying,false,s)<=0){
    const active=flag=>own.battle.some(x=>!x.faceDown&&!x.sealed&&effective(x,s)[flag]&&isCreature(s,x));
    if(!active('g47Teacher')||own.deck.length<=1&&!active('shako'))return replaceToMana.a;
    // Also stop if draws were repeatedly skipped, replaced or prevented.
    // Use only public events this turn and the count of actual draws.
    let returns=0;
    for(let i=s.log.length-1;i>=0&&s.log[i].turn===s.turn;i--){
     const event=s.log[i];
     if(event.player===p&&event.type==='g47Replace'&&event.cardId===dying.cardId)returns++;
    }
    if(returns>=(own.drawsThisTurn||0)+2)return replaceToMana.a;
   }
  }
  if(task?.op==='g26_Zaze'||task?.op==='g5Courage'){
   const tap=task.op==='g26_Zaze',value=r=>s.decision.choices[r.a.choice]?.value;
   const field=s.players[1-p].battle;
   const available=field.some(x=>!x.sealed&&!x.faceDown&&!x.justDiverActive&&isCreature(s,x)&&
    !effective(x,s).untargetable&&(tap||power(x,false,s)<=2000&&api.canRemove(s,1-p,x,'grave')));
   if(!available){
    const own=s.players[p],safe=own.deck.length>(tap?1:2);
    const fallback=rows.find(r=>value(r)===(tap?(safe?'draw':'stay'):0));
    if(fallback&&(tap||safe&&own.hand.length))return fallback.a;
   }
  }
  const defense=defenseChoice(s,rows,p);if(defense)return defense;
  const removal=removalChoice(s,rows,p);if(removal)return removal;
  const deployment=characterDeployment(s,rows,p,task);if(deployment)return deployment;
  if(['g10_Fight','darkFight','g3_Fight','g35_Fight','g11_Fight'].includes(task?.op))return fightChoice(s,rows,p,task);
  if(task?.op==='g9FireModes')return fireModes(s,rows,p,task);
  if(task?.op==='g9FireMode')return fireTarget(s,rows,p,task);
  if(task?.op==='gsTarget')return rows.map(r=>{
   const uid=s.decision.choices[r.a.choice]?.value,x=s.players[1-p].battle.find(x=>x.uid===uid);
   const immune=s.players[1-p].battle.some(y=>isCreature(s,y)&&effective(y,s).ignoreAttackLocks);
   return {...r,value:x&&!immune&&api.canAttack(s,1-p,x)?100+damage(effective(x,s))*10+creatureValue(s,x):x?-10:0};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0]?.a;
  if(hero(s,p)&&task?.op==='g35_Custom'&&task.name==='alternative'&&task.role==='joragon'){
   const confirm=rows.find(r=>s.decision.choices[r.a.choice]?.value===null);if(confirm)return confirm.a;
   return rows.map(r=>{const v=s.decision.choices[r.a.choice]?.value,x=s.players[p].battle.find(x=>x.uid===v?.uid);
    return {...r,value:x?100-creatureValue(s,x)-(api.canAttack(s,p,x)?35:0)-(effective(x,s).g35Role==='man'?40:0):-1000};
   }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0]?.a;
  }
  if(hero(s,p)&&task?.op==='revResolve'){
   const x=s.players[p].battle.find(x=>x.uid===task.attacker),incoming=card(task.source),old=x&&effective(x,s);
   const keepGuard=hero(s,p)==='kira'&&old?.blocker&&old.samuraiEndUntap&&!incoming.blocker&&s.players[p].shields.length<=2&&s.players[1-p].battle.some(y=>isCreature(s,y)&&!effective(y,s).noPlayerAttack);
   if(old&&(keepGuard||x.cardId===incoming.id||old.shieldBurn&&!incoming.shieldBurn||damage(old)>damage(incoming)&&cap(old.cost)>=cap(incoming.cost)))
    return rows.find(r=>!s.decision.choices[r.a.choice]?.value)?.a||rows[0]?.a;
  }
  if(!['discard','discardSelect'].includes(task?.op))return rows[0]?.a;
  const own=observe(s,rows[0].a.player).players[rows[0].a.player],combo=comboPlan(s,p).keep;
  const missing=task.p===p?dimensionNeeds(own,task.selected):null;
  // The spell being resolved is not in the graveyard yet. Do not
  // discard another copy when that spell will supply the part itself.
  if(missing?.has(task.source)&&s.extSpells?.some(x=>x.caster===p&&x.inst?.cardId===task.source))missing.delete(task.source);
  return rows.map(r=>{
   const choice=s.decision.choices[r.a.choice],x=own.hand.find(x=>x.uid===choice?.value);if(!x)return r;
   const c=card(x),copies=own.hand.filter(y=>y.cardId===x.cardId).length;
   // Joragon copies the discarded Joker's entry ability. Value the public
   // result of that copy, rather than always discarding the largest card.
   const bigOne=hero(s,p)==='joe'&&/ジョーカーズ/.test(c.race)&&s.players[p].battle.some(y=>effective(y,s).g35Role==='joragon');
   const jokers=own.battle.filter(y=>/ジョーカーズ/.test(effective(y,s).race)).length;
   const copy=bigOne?(c.effect==='travelHelt'&&s.players[p].deck.length>jokers?jokers*16:
    c.prisonZero&&own.shields===0?35:c.g35Role==='parly'&&own.grave.length?18:0):0;
   // The same card that should stay out of mana can be the best
   // discard. Do not select a second copy for the same assembly.
   const part=missing?.has(x.cardId),reserved=keepValue(s,r.a.player,x,null,combo);
   const discard=part?(missing.size===1?50:16): -reserved;
   return {...r,value:r.value-(isEngine(c)&&copies===1?40:0)+discard+(copies>1?6:0)+(c.abyssRush||c.graveCast?8:0)+copy};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0].a;
 }
 function characterDeployment(s,rows,p,t){
  if(!hero(s,p)||!t)return null;
  const gate=t.op==='g20Select',sign=t.op==='g2_Sign',abyss=t.op==='g34_Select'&&t.deploy&&hero(s,p)==='win';
  if(!gate&&!sign&&!abyss)return null;
  const own=s.players[p],field=own.battle.map(y=>effective(y,s));
  return rows.map(r=>{
   const v=s.decision.choices[r.a.choice]?.value,origin=abyss?v?.origin:t.origin||'hand',uid=abyss?v?.uid:v;
   const x=own[origin]?.find(y=>y.uid===uid);if(!x)return r;
   const c=card(x),rest=own.hand.filter(y=>y.uid!==uid&&!(t.selected||[]).includes(y.uid)).map(card);
   let bonus=0;
   if(gate){
    if(c.wellkius&&rest.some(d=>d.blocker))bonus+=65;
    if(c.effect==='saiphogate'&&rest.some(d=>d.blocker&&!d.evolution&&api.colors(d).includes('光')))bonus+=45;
    // Deploy the draw engine first when the same gate will deploy another
    // blocker afterwards. Duplicate engines do not displace an entry chain.
    if(c.g88Lodriess&&!field.some(d=>d.g88Lodriess)&&t.max-(t.selected?.length||0)>1&&rest.some(d=>d.blocker&&!d.evolution&&api.colors(d).includes('光')))bonus+=100;
   }
   if(sign&&c.savakGuard&&s.players[1-p].battle.length)bonus+=30;
   if(abyss&&c.abyssLordGrave&&!field.some(d=>d.abyssLordGrave))bonus+=60;
   return {...r,value:r.value+bonus};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0]?.a;
 }
 // Tactical choices use our hand and public creatures, never hidden shield cards.
 function canHit(s,p,x){return api.canAttack(s,p,x)&&!effective(x,s).noPlayerAttack&&api.canAttackPlayer(s,x);}
 function combatView(s,p){const v=observe(s,p),out={...v,players:v.players.map(x=>({...x,shields:Array(x.shields).fill({}),deck:Array.from({length:x.deckCount},(_,i)=>unknown('combat-deck-'+i))}))};for(const k of publicCounters)if(s[k]!==undefined)out[k]=structuredClone(s[k]);return out;}
 // Match actual blocker restrictions, rather than subtracting a blocker count.
 // null means the existing deterministic finish-search bound was reached.
 function canBlockAgain(view,p,x,b){
  if(!b)return false;
  const guard=effective(b,view);
  if(!guard.g695UntapAfterBlock||guard.g699DestroyAfterBlock||!api.canUntap(b))return false;
  const attacker=effective(x,view);
  if(attacker.slayer||attacker.g484NoBlockedBattle||view.extLimits?.some(l=>l.kind==='g1683BlackSlayer'&&l.player===p))return false;
  if(view.players[p].battle.some(y=>{
   const race=effective(y,view).g938DestroyBlockerOfRace;
   return race&&isCreature(view,y)&&String(attacker.race).includes(race);
  }))return false;
  return api.matchupPower(b,x,false,view,true,true)>api.matchupPower(x,b,true,view);
 }
 function visibleHit(view,p,x){
  const c=effective(x,view),blockers=api.blockersFor(view,1-p,x);
  const reusable=blockers.filter(uid=>canBlockAgain(view,p,x,view.players[1-p].battle.find(b=>b.uid===uid)));
  return {uid:x.uid,damage:c.noShieldBreak?0:damage(c),blockers,reusable};
 }
 function visibleThreat(s,attacking,shields,guards){
  if(api.directAttackProtected(s,1-attacking))return false;
  const ready=s.players[attacking].battle.filter(x=>canHit(s,attacking,x));
  if(ready.length>12||shields>10)return null;
  const hits=ready.map(x=>visibleHit(s,attacking,x));
  const eligible=guards.filter(id=>hits.some(a=>a.blockers.includes(id)));
  if(eligible.length>(shields?5:10))return null;
  const routes=visibleFinishRoutes(hits,eligible,shields);
  return routes.nodes>=1800?null:routes.winning.size>0;
 }
 function defenseChoice(s,rows,p){
  if(s.decision?.type!=='block'||s.attack?.target!=='player')return null;
  const own=s.players[p],enemy=s.players[1-p],attacker=enemy.battle.find(x=>x.uid===s.attack.attacker),blocks=rows.filter(r=>r.a.kind==='block');
  if(attacker&&blocks.length){
   const view=combatView(s,p),guards=view.players[p].battle.filter(x=>!x.tapped&&isCreature(view,x)&&effective(x,view).blocker).map(x=>x.uid),protectedPlayer=api.directAttackProtected(view,p);
   const choices=rows.filter(r=>['block','noBlock'].includes(r.a.kind)).map(r=>{
    const block=r.a.kind==='block',remaining=own.shields.length-(block||effective(attacker,view).noShieldBreak?0:Math.min(own.shields.length,damage(effective(attacker,view))));
    const spent=block&&!canBlockAgain(view,1-p,attacker,view.players[p].battle.find(b=>b.uid===r.a.uid));
    const after=spent?{...view,players:view.players.map((x,i)=>i===p?{...x,battle:x.battle.map(y=>y.uid===r.a.uid?{...y,tapped:true}:y)}:x)}:view;
    return {row:r,loses:!block&&!own.shields.length&&!protectedPlayer?true:visibleThreat(after,1-p,remaining,guards.filter(uid=>!spent||uid!==r.a.uid))};
   });
   const safe=choices.filter(x=>x.loses===false);
   if(safe.length&&choices.some(x=>x.loses===true)&&choices.every(x=>x.loses!==null)){
    // On equal safe blocks, keep the more valuable engine for the next turn.
    const spent=row=>{
     const x=own.battle.find(y=>y.uid===row.a.uid);
     return row.a.kind==='block'&&x?engineThreat(view,p,x):0;
    };
    return safe.sort((a,b)=>b.row.value-a.row.value||spent(a.row)-spent(b.row)||a.row.a.id-b.row.a.id)[0].row.a;
   }
  }
  if(!attacker||!blocks.length||!own.shields.length||effective(attacker,s).noShieldBreak||damage(effective(attacker,s))<own.shields.length)return null;
  const next=enemy.battle.filter(x=>canHit(s,1-p,x)),blockable=next.filter(x=>!effective(x,s).unblockable&&!x.unblocked).length;
  // If this hit removes every shield, reserve enough defenses for the remaining
  // visible attackers. Otherwise block the large hit with the least costly body.
  if(next.length<=Math.min(blocks.length,blockable))return null;
  return blocks.map(r=>{const x=own.battle.find(x=>x.uid===r.a.uid);return {...r,value:(api.matchupPower(x,attacker,false,s,true,true)>=api.matchupPower(attacker,x,true,s)?100:0)-creatureValue(s,x)};})
   .sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0].a;
 }
 function fightChoice(s,rows,p,t){
  const own=s.players[p].battle.find(x=>x.uid===t.uid&&(t.incarnation===undefined||(x.incarnation||0)===t.incarnation));
  if(!own)return rows[0]?.a;
  const c=effective(own,s),loss=creatureValue(s,own);
  return rows.map(r=>{const uid=s.decision.choices[r.a.choice]?.value,target=s.players[1-p].battle.find(x=>x.uid===uid);if(!target)return {...r,value:0};
   const d=effective(target,s),ap=api.matchupPower(own,target,s.attack?.attacker===own.uid,s),bp=api.matchupPower(target,own,s.attack?.attacker===target.uid,s),wins=ap>bp,loses=!api.battleSafe(s,own,target,bp)&&ap<=bp||d.slayer,kills=!api.battleSafe(s,target,own,ap)&&ap>=bp||c.slayer;
   return {...r,value:(kills?creatureValue(s,target):0)-(loses?loss+1:0)+(wins&&c.gachiWinDraw&&s.players[p].deck.length>1?8:0)};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0]?.a;
 }
 function firstAttack(s,x){const n=x.g9AttackTurn===s.turn?(x.g9AttackCount||0):0;return n===0||n===1&&s.attack?.attacker===x.uid;}
 function speedGain(s,p,x,source){
  if(p!==s.active||x.tapped||api.canAttack(s,p,x))return false;
  const spell=faces(card(source)).find(c=>c.type==='spell'),y={...x,g9Speed:[...(x.g9Speed||[]),{turn:s.turn,cost:spell.cost,spellSource:source}]};
  const view={...s,players:s.players.map((own,i)=>i===p?{...own,battle:own.battle.map(z=>z.uid===x.uid?y:z)}:own)};
  return api.canAttack(view,p,y);
 }
 function untapGain(s,p,x){return p===s.active&&firstAttack(s,x)&&!(x.g9Untap||[]).some(g=>g.turn===s.turn)&&api.canUntap(x)&&(api.canAttack(s,p,x)||s.attack?.attacker===x.uid);}
 function fireModes(s,rows,p,t){
  const own=s.players[p],selected=t.selected||[],times=n=>selected.filter(x=>x===n).length;
  const small=own.hand.filter(x=>card(x).type==='creature'&&Number(card(x).cost)<=3&&api.canDeploy?.(s,p,card(x),'hand')!==false).sort((a,b)=>creatureValue(s,b)-creatureValue(s,a));
  const planned=small.slice(0,times(0)).map(x=>({...x,entered:s.turn,tapped:false}));
  const future={...s,players:s.players.map((x,i)=>i===p?{...x,battle:[...x.battle,...planned]}:x)};
  const speed=[...own.battle,...planned].filter(x=>speedGain(future,p,x,t.source));
  const untap=[...own.battle,...planned].filter(x=>untapGain(future,p,x)||times(1)>0&&speedGain(future,p,x,t.source)&&firstAttack(future,x));
  return rows.map(r=>{const mode=s.decision.choices[r.a.choice].value;return {...r,value:mode===0?(small.length>times(0)?35:0):mode===1?(speed.length>times(1)?32:0):(untap.length>times(2)?28:0)};})
   .sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0].a;
 }
 function fireTarget(s,rows,p,t){return rows.map(r=>{
  const uid=s.decision.choices[r.a.choice]?.value,x=s.players[p].battle.find(x=>x.uid===uid),useful=x&&(t.mode===1?speedGain(s,p,x,t.source):untapGain(s,p,x));
  return {...r,value:x?(useful?100:0)+creatureValue(s,x):0};
 }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0].a;}
 function creatureValue(s,x){
  const c=effective(x,s);if(!isCreature(s,x))return c.type==='field'||c.type==='artifact'?20:c.type==='gear'?12:8;
  return 24+cap(c.cost)*1.8+Math.min(12,power(x,false,s)/2000)+Math.min(8,damage(c)*2)+
   (c.blocker?5:0)+(c.speedAttacker?4:0)+(c.unblockable?4:0)+(c.effect?3:0)+
   (c.spellLockMaxCost||c.g473OpponentSpellLock||c.entrySilence||c.ignoreSmall?10:0)+(c.exLife||c.starEvolution||c.gNeo?5:0);
 }
 function board(s,p){return s.players[p].battle.reduce((n,x)=>n+creatureValue(s,x)+engineThreat(s,p,x)*.8,0);}
 function pressure(s,p){
  const own=s.players[p],opp=s.players[1-p],ready=own.battle.filter(x=>canHit(s,p,x)),blocks=opp.battle.filter(x=>!x.tapped&&effective(x,s).blocker).length;
  const hits=ready.map(x=>damage(effective(x,s))).sort((a,b)=>a-b).slice(blocks);
  let shields=opp.shields.length;for(const hit of hits){if(shields===0)return api.directAttackProtected(s,1-p)?(opp.shields.length-shields)*5:110;shields=Math.max(0,shields-hit);}
  return (opp.shields.length-shields)*5;
 }
 function entryBattleTempo(s,p){
  // Main-action search stops before attacks. Give partial credit for a fresh
  // Mach Fighter's favorable battle, rather than valuing only cards drawn.
  // Score one target only; several attackers must not claim the same removal.
  if(s.active!==p||s.decision)return 0;
  const fresh=s.players[p].battle.filter(x=>x.entered===s.turn&&effective(x,s).machFighter);
  if(!fresh.length)return 0;
  const view={...s,phase:'attack'};mark(view);let best=0;
  for(const a of legal(view)){
   if(a.kind!=='attack'||a.target==='player')continue;
   const x=fresh.find(x=>x.uid===a.uid),y=s.players[1-p].battle.find(x=>x.uid===a.target);
   if(!x||!y)continue;
   const enemy=effective(y,s),ap=api.matchupPower(x,y,true,s,false),bp=api.matchupPower(y,x,false,s,true);
   // Redirected battles, protected stacks and a first-battle Flare are not
   // ordinary removals. Leave those uncertain outcomes to the effect policy.
   if(api.blockersFor(view,1-p,x).length||enemy.slayer||enemy.exLife||y.under?.length||
      !(s.g7Battles?.[1-p]||0)&&s.players[1-p].battle.some(z=>effective(z,s).flare))continue;
   if(ap>bp&&!api.battleSafe(s,y,x,ap))best=Math.max(best,creatureValue(s,y)*.8);
  }
  return best;
 }
 function value(s,p){
  if(gameOutcome(s))return gameOutcome(s)==='win'?(s.winner===p?100000:-100000):gameOutcome(s)==='mutual-loss'?-100000:0;
  const own=s.players[p],opp=s.players[1-p],mana=own.mana.length,combo=comboPlan(s,p),legendView=legendProfile(hero(s,p))?legendPosition(s,p):null;
  const counts=new Map();for(const x of own.hand)counts.set(x.cardId,(counts.get(x.cardId)||0)+1);
  const hand=own.hand.reduce((n,x)=>{const c=card(x),engine=isEngine(c);
   return n+6+(body(c)?3:0)+(api.summonCost(s,p,c)<=mana+1?2:0)+(engine?12/counts.get(x.cardId):0)+keepValue(s,p,x,legendView,combo.keep)*.15;},0);
  const gravePlan=(own.hand.some(x=>card(x).graveSpellReduction)?own.grave.filter(x=>faces(card(x)).some(c=>c.type==='spell')).length*4:0)+
   (own.hand.some(x=>card(x).graveCreatureReduction||card(x).graveEvolution)?own.grave.filter(x=>body(card(x))).length*2:0);
  const colors=new Set(own.mana.flatMap(x=>api.colors(card(x)))).size;
  const danger=opp.battle.filter(x=>isCreature(s,x)&&!effective(x,s).noPlayerAttack).length;
  const safety=own.shields.length===0?-30:Math.min(5,own.shields.length)*7;
  const heroPlan=hero(s,p)?own.battle.reduce((n,x)=>n+(characterRole(hero(s,p),x)==='engine'?35:0),0)+
   (own.battle.some(x=>effective(x,s).abyssLordGrave)?Math.min(5,own.grave.filter(x=>/アビス/.test(card(x).race)).length)*8:0):0;
  const championPlan=own.battle.some(x=>card(x).g40Acashic&&effective(x,s).g40Acashic)?80:own.mana.some(x=>card(x).g40Acashic)&&own.hand.some(x=>card(x).g40Fiona)?50:0;
  return board(s,p)-board(s,1-p)*1.08+hand+gravePlan+heroPlan+championPlan+combo.equity+(legendView?legendPlanBonus(legendView):0)-opp.hand.length*5+
   Math.min(mana,7)*(hero(s,p)?18:11)+Math.max(0,Math.min(mana-7,5))*3+colors*2+safety+
   pressure(s,p)+entryBattleTempo(s,p)-(own.shields.length<danger?18:0)-(own.deck.length<=3?(4-own.deck.length)*16:0);
 }
 function candidates(s,ranked=rank(s)){
  // A high projected board score cannot redeem a known forced loss.
  const rows=ranked.filter(r=>(r.a.kind!=='play'||r.value>-1000)&&
   (!r.a.cardId||card(r.a.cardId)?.type!=='unknown'));
  if(s.phase==='charge')return rows;
  const out=[],seen=new Set();
  const add=r=>{if(r&&!seen.has(key(r.a))){out.push(r);seen.add(key(r.a));}};
  rows.slice(0,5).forEach(add);
  // Include previously unrecognised spell effects even if their old score was 1.
  rows.filter(r=>r.a.kind==='play'&&faces(card(r.a.cardId))[r.a.face||0].type==='spell').slice(0,5).forEach(add);
  rows.filter(r=>r.a.kind==='toAttack').forEach(add);
  return out.slice(0,11);
 }
 function advance(s,a,expertPlayer=null){
  step(s,a);
  // Choices within one action are resolved with the established effect policy.
  // A hard bound prevents optional loops from blocking the phone's UI.
  for(let i=0;s.decision&&!gameOutcome(s)&&i<24;i++){
   if((s.decision.choices?.length||0)>80)return false;
   const a=decisionChoice(s,rank(s),expertPlayer);if(!a)return false;step(s,a);
  }
  return !s.decision;
 }
 function attackChoice(s,rows,p){
  const ctx=combatView(s,p);
  const me=ctx.players[p],them=ctx.players[1-p],find=(who,uid)=>ctx.players[who].battle.find(x=>x.uid===uid);
  const playerAttacks=rows.filter(r=>r.a.kind==='attack'&&r.value>-1000&&r.a.target==='player');
  const unique=[...new Map(playerAttacks.map(r=>[r.a.uid,r.a])).values()];
  const blockers=them.battle.filter(x=>!x.tapped&&effective(x,ctx).blocker&&isCreature(ctx,x));
  const protectedPlayer=api.directAttackProtected(s,1-p);
  const lanes=new Map(unique.map(a=>[a.uid,visibleHit(ctx,p,find(p,a.uid))]));
  const routes=visibleFinishRoutes([...lanes.values()],blockers.map(x=>x.uid),them.shields.length,{protectedPlayer});
  const lethal=routes.winning.size>0;
  // A ready New World can cast the known extra-turn spell at this turn's end.
  // Do not give away shield cards before that line; a visible win still comes first.
  if(!hero(s,p)&&!lethal&&worldPayoff(s,p)){const end=rows.find(r=>r.a.kind==='endTurn');if(end)return end.a;}
  const posture=hero(s,p)?null:gamePlan(s.players[p].knownDeck)?.style;
  const defensiveHero=['hakuoh','kira'].includes(hero(s,p))||['gate','gods'].includes(legendProfile(hero(s,p))?.style);
  const reserve=new Set();let counterView=null,counterGuards=[];
  if(!lethal&&them.battle.length>(me.shields.length?1:0)&&
     me.battle.some(x=>!x.tapped&&effective(x,ctx).blocker)){
   // Estimate only the visible counterattack after untapping. Existing attack
   // locks still apply, so this does not invent threats from a hidden hand.
   const future={...ctx,active:1-p,turn:ctx.turn+1,players:ctx.players.map((own,i)=>({...own,battle:own.battle.map(x=>i===1-p&&api.canUntap(x)?{...x,tapped:false}:x)}))};
   const attacks=future.players[1-p].battle.filter(x=>canHit(future,1-p,x)).map(x=>visibleHit(future,1-p,x));
   const guards=me.battle.filter(x=>!x.tapped&&effective(x,ctx).blocker&&isCreature(ctx,x)).map(x=>x.uid);
   if(guards.length&&attacks.length&&attacks.reduce((n,a)=>n+a.damage,0)>=me.shields.length&&
      !api.directAttackProtected(future,p)&&visibleFinishRoutes(attacks,guards,me.shields.length).winning.size===0){
    counterView=future;counterGuards=guards;
    for(const uid of guards){const c=effective(find(p,uid),ctx);if(c.samuraiEndUntap||c.flare)continue;
     if(visibleFinishRoutes(attacks,guards.filter(x=>x!==uid),me.shields.length).winning.size)reserve.add(uid);
    }
   }
  }
  return rows.map(r=>{
   // Preserve decisive effect scores before estimating an attack from shield damage.
   const a=r.a;if(a.kind!=='attack'||r.value<=-1000||r.value>=1000)return r;
   const x=find(p,a.uid),c=effective(x,ctx);let score=r.value;
   if(a.target==='player'){
    if(them.shields.length===0&&protectedPlayer)return {...r,value:-10};
    score=28+Math.min(them.shields.length,damage(c))*7+(c.unblockable?10:0);
    // A small break can trigger removal before a Command gets to attack.
    // Keep an already winning route ahead of this risk estimate.
    if(expertSeat(s)===p&&!lethal&&unique.length>1&&them.shields.length>=2&&
       c.race?.includes('コマンド')&&me.hand.some(y=>{
        const inv=card(y).invasion;
        return inv?.origins?.includes('hand')&&inv.colors?.some(k=>api.colors(c).includes(k))&&damage(card(y))>damage(c);
       })&&[...them.grave,...them.mana,...them.battle].some(y=>!y.sealed&&!y.faceDown&&faces(card(y)).some(f=>f.trigger||f.graveCreatureReduction||f.discardDeploy)))score+=16;
    // A visible discard response can change the attack order. By itself it
    // should never turn a lone triple break into a pass.
    if(expertSeat(s)===p&&unique.length>1&&c.effect==='kenjiCrymax'&&them.hand.length&&them.shields.length&&
       [...them.mana,...them.grave,...them.battle].some(y=>!y.faceDown&&!y.sealed&&card(y).discardDeploy)&&!lethal)score-=14;
    // If either order can win, turn on continuous trigger protection
    // before exposing shields. Never sacrifice the only finishing line.
    if(them.shields.length&&unique.length>1&&c.g597TriggerLock?.tapped&&!lanes.get(a.uid).blockers.length){
     if(!lethal)score+=15;
     else if(routes.winning.has(a.uid))score+=55;
    }
    if(!lethal&&them.shields.length){
     if(posture==='rush'&&damage(c)>0)score+=9;
     if(posture==='guard'&&c.blocker&&them.battle.length&&!c.samuraiEndUntap&&!c.flare)score-=48;
    }
    // Against visible shield responses, hold a lone small hit for a second
    // attacker when we are safe. Never delay a visible lethal attack.
    if(expertSeat(s)===p&&!lethal&&unique.length===1&&them.shields.length>1&&
       me.shields.length>=3&&damage(c)===1&&them.grave.some(y=>!y.faceDown&&card(y).trigger)&&
       raceTurns(ctx,p)<raceTurns(ctx,1-p)&&
       me.battle.some(y=>y!==x&&y.entered===s.turn&&isCreature(ctx,y)&&!effective(y,ctx).noPlayerAttack))score-=54;
    if(them.shields.length&&damage(c)>0&&!c.noShieldBreak&&(c.g597TriggerLock?.tapped||c.g597TriggerLock?.ownBreak))score+=8;
    if(them.shields.length===0)score+=150;
    if(lethal)score+=120+damage(c)*3;
    if(routes.winning.size){score+=routes.winning.has(a.uid)?200:-200;}
    const legalBlockers=new Set(lanes.get(a.uid).blockers);
    // Finish immediately instead of offering an unnecessary block first.
    if(!them.shields.length&&!legalBlockers.size&&lethal)score+=100;
    if(blockers.some(y=>legalBlockers.has(y.uid)&&api.matchupPower(y,x,false,ctx,true,true)>=api.matchupPower(x,y,true,ctx)))score-=35;
    // Trading the only plain attacker for a larger legal blocker opens no lane.
    // Keep the card for a combined attack. Never suppress a forced attack or
    // a last chance to finish, and leave attack triggers and transformations alone.
    const repeat=lanes.get(a.uid).reusable.length>0;
    if(!lethal&&(repeat||unique.length===1&&them.shields.length)&&me.deck.length>1&&them.deck.length>1&&
       me.shields.length>=2&&legalBlockers.size&&rows.some(t=>t.a.kind==='endTurn')&&
       card(x).text==='能力なし'&&!c.slayer&&!c.effect&&!x.under?.length&&
       !me.hand.some(y=>card(y).invasion||card(y).revolutionChange||/侵略|革命チェンジ/.test(card(y).text||''))&&
       blockers.some(y=>legalBlockers.has(y.uid)&&api.matchupPower(y,x,false,ctx,true,true)>api.matchupPower(x,y,true,ctx)))score-=repeat?250:45;
    if(c.blocker&&me.shields.length===0&&!lethal&&!defensiveHero)score-=35;
    if(reserve.has(a.uid))score-=90;
    if(hero(s,p)){
     if(c.shieldBurn||c.burnShields)score+=them.shields.length?28:0;
     if(s.challenge.signature.includes(x.cardId))score+=them.shields.length?8:0;
    }
   }else{
    const y=find(1-p,a.target),d=effective(y,ctx);
    // The effect policy recognises destruction protection and mandatory attacks.
    // Keep those exclusions so an invulnerable target cannot cause a repeat loop.
    const {ap,bp,beforeBattle,safe}=api.aiCreatureAttack(ctx,p,x,y,c,d);
    const wins=beforeBattle||(!safe&&ap>bp&&!d.slayer);
    if(r.value>0&&wins)score=30+creatureValue(ctx,y)*.25+(d.blocker?18:0);
    if(r.value>0&&wins&&!d.exLife&&!y.under?.length&&(beforeBattle||!api.battleSafe(ctx,y,x,ap)))score+=engineThreat(ctx,1-p,y)*.7;
    if(reserve.has(a.uid)){
     // Spending a vital guard on a trade is safe only when that battle also
     // removes the visible counterattack. Protected stacks remain uncertain.
     const removes=beforeBattle||(!safe&&ap>=bp&&!api.battleSafe(ctx,y,x,ap)&&!d.exLife&&!y.under?.length);
     const after={...counterView,players:counterView.players.map((own,i)=>i===1-p&&removes?{...own,battle:own.battle.filter(z=>z.uid!==y.uid)}:own)};
     if(!removes||visibleThreat(after,1-p,me.shields.length,counterGuards.filter(uid=>uid!==a.uid))!==false)score-=90;
    }
    if(!lethal&&wins&&r.value>0&&['tempo','guard'].includes(posture))score+=12;
    if(lethal)score-=100;
   }
   return {...r,value:score};
  }).sort((a,b)=>b.value-a.value||a.a.id-b.a.id)[0].a;
 }
 function immediateFinish(s,rows,p){
  const advanceRow=rows.find(r=>r.a.kind==='toAttack');
  if(s.decision||s.phase!=='main'||!advanceRow||!s.players[p].battle.length)return null;
  const shields=s.players[1-p].shields.length;
  // With shields this is a visible route, never a guarantee against hidden responses.
  // Avoid extra projections if even unblocked attackers cannot finish.
  if(shields){
   const ready=s.players[p].battle.filter(x=>!x.tapped&&!x.sealed&&!x.faceDown);
   if(ready.length<2||ready.reduce((n,x)=>n+damage(effective(x,s)),0)<=shields)return null;
  }
  if(s.players[p].hand.length>12||s.players.some(x=>x.battle.length>12))return null;
  // Resolve the phase transition on public information before claiming a hit.
  // Fresh/tapped bodies, attack locks, loss protection and legal blockers still
  // matter. A costly new summon must not postpone an already available finish.
  const next=projection(s,p),advanceAction=legal(next).find(a=>a.kind==='toAttack');
  if(!advanceAction)return null;
  try{step(next,advanceAction);}catch{return null;}
  if(gameOutcome(next))return gameOutcome(next)==='win'&&next.winner===p?advanceRow.a:null;
  if(next.decision||next.active!==p||next.phase!=='attack'||api.directAttackProtected(next,1-p))return null;
  // A blocker can cover at most one lane in the visible model. At zero shields,
  // two stoppable attackers can still finish through a single available blocker.
  {
   const attacks=new Map(),guards=new Set();
   for(const {a,value} of rank(next)){
    if(a.kind!=='attack'||a.target!=='player'||value<=-1000||attacks.has(a.uid))continue;
    const hit=visibleHit(next,p,next.players[p].battle.find(x=>x.uid===a.uid));
    for(const uid of hit.blockers)guards.add(uid);
    attacks.set(hit.uid,hit);
   }
   const routes=visibleFinishRoutes([...attacks.values()],[...guards],next.players[1-p].shields.length);
   return routes.winning.size?advanceRow.a:null;
  }
 }
 // Use only revealed cards to evaluate early pressure. A field setting up
 // extra turns needs a shorter clock than a board of small attackers.
 function expertPlan(root,p){
  const opp=root.players[1-p];
  const revealed=[...opp.mana,...opp.grave,...opp.battle].filter(x=>!x.faceDown&&!x.sealed).map(x=>card(x));
  const combo=revealed.some(c=>c.newWorld||c.g40Acashic||c.graveSpellReduction);
  const swarm=opp.battle.filter(x=>isCreature(root,x)).length>=2;
  const grave=opp.grave.length>=3||revealed.some(c=>c.graveEvolution||c.graveCreatureReduction||c.abyssLord);
  const fast=revealed.some(c=>faces(c).some(f=>f.speedAttacker||f.rev||f.invasion));
  const discardPunish=revealed.some(c=>c.discardDeploy);
  // Only price the risk of a follow-up when a revealed change condition
  // matches a body on the board. No identities are inferred for hidden cards.
  const changeBases=new Set();
  if(opp.hand.length)for(const x of opp.battle){
   if(x.sealed||x.faceDown||!isCreature(root,x))continue;
   const c=effective(x,root);
   if(revealed.some(y=>y.rev?.race&&c.race?.includes(y.rev.race)&&c.cost>=(y.rev.min||0)))changeBases.add(x.uid);
  }
  const burst=opp.hand.length>0&&revealed.some(c=>faces(c).some(f=>f.speedAttacker&&f.cost<=opp.mana.length+1));
  const own=root.players[p],tactic=own.tactic;
  const keep=tacticalKeep(tactic,own.hand,own.battle,own.mana.length);
  return {combo,swarm,grave,fast,discardPunish,changeBases,burst,keep,tactic,lightGrave:opp.grave.length<3};
 }
 // Compare shield pressure for three combat steps. This is a forecast from
 // visible attackers and standing guards, not a claim about unknown draws.
 function raceTurns(state,p){
  const own=state.players[p],opp=state.players[1-p];
  const hits=[];
  for(const x of own.battle){
   if(x.faceDown||x.sealed||!isCreature(state,x))continue;
   const c=effective(x,state);
   if(c.noPlayerAttack||c.noShieldBreak||x.tapped&&!api.canUntap(x))continue;
   hits.push({damage:damage(c),free:!!(c.unblockable||x.unblocked)});
  }
  if(!hits.length)return 4;
  const guards=opp.battle.filter(x=>!x.tapped&&!x.faceDown&&!x.sealed&&isCreature(state,x)&&effective(x,state).blocker).length;
  let leftGuards=guards;
  const open=hits.sort((a,b)=>b.damage-a.damage).filter(h=>h.free||leftGuards--<=0).map(h=>h.damage);
  let left=opp.shields.length;
  for(let turn=1;turn<=3;turn++)for(const n of open){
   if(!left)return turn;
   left=Math.max(0,left-n);
  }
  return 4;
 }
 // Test the current attack and the opponent's next untap separately.
 // Search only small, plausible finishes; a bounded/unknown answer is neutral.
 function finishScore(state,p,plan){
  if(state.active!==p||state.decision)return 0;
  const own=state.players[p],opp=state.players[1-p];
  const guards=side=>side.battle.filter(x=>!x.tapped&&!x.sealed&&!x.faceDown&&isCreature(state,x)&&effective(x,state).blocker).map(x=>x.uid);
  if(own.battle.length&&own.battle.length<=8&&own.battle.length*3>opp.shields.length){
   const attack={...state,phase:'attack'};
   if(visibleThreat(attack,p,opp.shields.length,guards(opp))===true)return 850;
  }
  if(!opp.battle.length||opp.battle.length>8)return 0;
  let score=0;
  for(const x of opp.battle)if(plan.changeBases.has(x.uid))score-=14;
  const shieldCount=own.shields.length;
  if(opp.battle.length*3<shieldCount)return score;
  const next={...state,phase:'attack',active:1-p,turn:state.turn+1,
   players:state.players.map((side,i)=>i===p?side:{...side,battle:side.battle.map(x=>x.tapped&&api.canUntap(x)?{...x,tapped:false}:x)})};
  const defenders=guards(own);
  if(visibleThreat(next,1-p,shieldCount,defenders)===true)return score-170;
  // A fast follow-up is possible, not certain. Save a guard when all
  // remaining shields could already be broken by visible attackers.
  if(plan.burst&&shieldCount<=2&&!defenders.length&&opp.battle.some(x=>canHit(next,1-p,x)))score-=12;
  // With a turn to spare, distinguish a stalled board from a two-turn clock.
  // Count only creatures, not hidden cards. Do not override a forced finish.
  if(!state.attack&&own.battle.length&&opp.battle.length&&shieldCount<=4){
   const ours=raceTurns(state,p),theirs=raceTurns(next,1-p);
   if(theirs===2&&ours>theirs)score-=plan.fast||plan.swarm?16:9;
   if(ours===2&&theirs>ours)score+=plan.tactic?.style==='rush'?14:8;
  }
  return score;
 }
 function expertValue(state,p,plan){
  const own=state.players[p],opp=state.players[1-p];
  let score=finishScore(state,p,plan);
  if(plan.denyShields&&own.battle.some(x=>!x.sealed&&!x.faceDown&&effective(x,state).deckRedirect)){
   const exposed=opp.battle.some(x=>!x.sealed&&!x.faceDown&&effective(x,state).shieldEntryTapLock);
   const attackers=opp.battle.filter(x=>!x.sealed&&!x.faceDown&&isCreature(state,x)).length;
   // A visible deck deployment spell can refill the board even after a bounce.
   const deploy=[...opp.mana,...opp.grave].some(x=>!x.faceDown&&card(x).effect==='bandeRadio');
   const guarded=own.battle.some(x=>!x.tapped&&!x.faceDown&&!x.sealed&&effective(x,state).blocker);
   score+=attackers>=2&&!guarded?12:exposed?52:38;
   if(deploy&&guarded)score+=30;
  }
  const colors=new Set(own.mana.flatMap(x=>api.colors(card(x))));
  const playableSoon=own.hand.some(x=>faces(card(x)).some(c=>c.cost<=own.mana.length+1&&
    (c.speedAttacker||c.opponentManaTap)&&api.colors(c).every(color=>colors.has(color))));
  if(playableSoon)score+=5;
  // A matching Command and an invasion in hand are a potential follow-up.
  if(own.hand.some(x=>{
   const inv=card(x).invasion;
   return inv?.origins?.includes('hand')&&own.battle.some(y=>{
    const c=effective(y,state);
    return c.race?.includes('コマンド')&&inv.colors?.some(color=>api.colors(c).includes(color))&&canHit(state,p,y);
   });
  }))score+=23;
  if(own.hand.some(x=>card(x).balchuris)&&own.battle.filter(x=>canHit(state,p,x)).length>=2)score+=21;
  if(own.deck.length<8)score-=(8-own.deck.length)*12;
  if(plan.grave)score-=Math.min(opp.grave.length,8)*4;
  let drawEngines=0;
  for(const x of own.battle){
   if(x.sealed||x.faceDown)continue;
   const c=effective(x,state);
   if(plan.fast&&c.opponentEntryDraw&&++drawEngines>1&&own.hand.length>=4)score-=20;
   if(plan.fast&&(c.stopEntryAttack||c.hyper?.stopEntryAttack))score+=24;
   // A discard-triggered creature arrives from hand without a normal payment.
   if(plan.discardPunish&&(c.g598UnpaidBottom||c.oniBounce))score+=18;
   if(plan.discardPunish&&c.blocker&&!x.tapped)score+=8;
   if(plan.grave&&c.g598UnpaidBottom&&own.mana.length<=3&&opp.grave.length===0&&plan.lightGrave)score-=32;
   if(c.opponentManaTap&&opp.mana.length<=5)score+=15;
   if(plan.combo&&canHit(state,p,x))score+=10;
   if(plan.swarm&&c.blocker&&!x.tapped)score+=9;
   if(plan.grave&&c.g598UnpaidBottom)score+=10;
  }
  return score;
 }
 // Charging two ordinary copies leads to the same public position. Keep
 // special instances and all distinct payments and evolution targets.
 function distinctCharges(state,rows){
  if(state.phase!=='charge')return rows;
  const seen=new Set();
  return rows.filter(({a})=>{
   if(a.kind!=='charge'||a.origin==='grave')return true;
   const x=state.players[a.player].hand.find(c=>c.uid===a.uid);
   if(!x||Object.keys(x).some(k=>!['uid','cardId','tapped','entered','buff','unblocked'].includes(k)))return true;
   const id=key({...a,uid:null,instance:{...x,uid:null}});
   if(seen.has(id))return false;
   seen.add(id);return true;
  });
 }
 // Reward moving toward a specific play while preserving both halves of a
 // combo. A spare copy may fund the play. Never assume a particular next draw.
 function chargePlan(root,p){
  const own=root.players[p],n=own.mana.length;
  if(n>=6||own.hand.length<2||hero(root,p))return ()=>0;
  const colors=new Set(own.mana.flatMap(x=>api.colors(card(x))));
  const hand=own.hand.map(x=>({uid:x.uid,id:x.cardId,c:card(x)}));
  const tactic=own.tactic;
  const gateBlocked=root.players[1-p].battle.some(x=>!x.sealed&&!x.faceDown&&effective(x,root).caddy);
  const redirected=redirectsGate(root.players[1-p].shields,card);
  const lines=[];
  for(const {uid,c} of hand)for(const f of faces(c)){
   const gate=f.effect==='heavensGate',sign=f.effect==='dragonSign';
   if(redirected||!gate&&!sign)continue;
   const targets=hand.filter(y=>y.uid!==uid&&body(y.c)&&!y.c.evolution&&api.colors(y.c).includes('光')&&
    (gate?y.c.blocker:cap(y.c.cost)<=7&&/ドラゴン/.test(y.c.race)));
   if(targets.length&&n<f.cost)lines.push({uid,gate,targets:targets.filter(x=>!gateBlocked||cap(x.c.cost)<=f.cost),cost:f.cost});
  }
  const setup=tactic&&hand.filter(x=>x.id===tactic.setup);
  const opening=setup?.length===1&&n<4&&!own.battle.some(x=>!x.faceDown&&!x.sealed&&x.cardId===tactic.setup)
   ?setup[0]:null;
  const starters=tactic?hand.filter(x=>x.id===tactic.setup).flatMap(x=>faces(x.c).filter(f=>f.cost>=n+1&&f.cost<=n+2)
    .map(f=>({uid:x.uid,cost:f.cost,needs:api.colors(f).filter(k=>!colors.has(k))}))):[];
  return a=>{
   if(a.kind!=='charge')return 0;
   const supply=api.colors(card(a.cardId));
   const funds=lines.some(line=>a.uid!==line.uid&&line.targets.some(x=>x.uid!==a.uid)&&
    (colors.has('光')||supply.includes('光'))&&(line.cost>n+1||supply.length===1));
   const starts=starters.some(x=>x.uid!==a.uid&&(x.cost>n+1||supply.length===1)&&x.needs.length&&x.needs.every(k=>supply.includes(k)));
   // If charging the only partner breaks a funded pair, prefer an
   // interchangeable source of the same color. Never lock out the last color.
   const pairs=lines.filter(line=>line.targets.length);
   const breaksPair=!funds&&pairs.length&&pairs.every(line=>a.uid===line.uid||line.targets.every(x=>x.uid===a.uid))&&
    hand.some(x=>x.uid!==a.uid&&supply.every(k=>api.colors(x.c).includes(k))&&
     pairs.some(line=>x.uid!==line.uid&&line.targets.some(y=>y.uid!==x.uid)&&
      (colors.has('光')||api.colors(x.c).includes('光'))&&(line.cost>n+1||api.colors(x.c).length===1)));
   // Save a unique opening piece when a spare copy provides exactly
   // the same untapped mana. Do not obstruct the last missing color.
   const spendSetup=opening&&opening.uid===a.uid&&supply.length===1&&starters.length&&
    hand.some(x=>x.id!==tactic.setup&&api.colors(x.c).length===1&&api.colors(x.c)[0]===supply[0]&&
     hand.some(y=>y.id===x.id&&y.uid!==x.uid));
   // Preserve both distinct usable Gate targets when an interchangeable
   // untapped source still casts the spell this turn.
   const losesSecond=supply.length===1&&pairs.some(line=>line.cost===n+1&&line.targets.length===2&&
    line.gate&&
    line.targets.some(y=>y.uid===a.uid)&&hand.some(y=>y.uid!==line.uid&&
     !line.targets.some(z=>z.uid===y.uid)&&api.colors(y.c).length===1&&api.colors(y.c)[0]===supply[0]));
   // A spare of the same untapped color funds next turn without spending
   // the last early accelerator. Do not assume what the next draw will be.
   const ramp=hand.find(x=>x.uid===a.uid);
   const spare=n<2&&supply.length===1&&ramp?.c.effect==='ramp1'&&ramp.c.cost===2&&
    !hand.some(x=>x.uid!==a.uid&&x.c.effect==='ramp1')&&hand.some(x=>x.uid!==a.uid&&
     api.colors(x.c).length===1&&api.colors(x.c)[0]===supply[0]&&hand.some(y=>x.uid!==y.uid&&y.id===x.id));
   // A duplicate can pay the same mana without sacrificing our last
   // castable blocker. Require an actual legal color and a visible threat.
   const reserve=ramp&&supply.length===1&&own.shields.length<=1&&
    body(ramp.c)&&ramp.c.blocker&&!ramp.c.evolution&&ramp.c.cost<=n+1&&
    root.players[1-p].battle.some(x=>!x.faceDown&&!x.sealed&&isCreature(root,x)&&!effective(x,root).noPlayerAttack)&&
    !own.battle.some(x=>!x.tapped&&!x.sealed&&!x.faceDown&&effective(x,root).blocker)&&
    !hand.some(x=>x.uid!==a.uid&&x.c.blocker&&x.c.cost<=n+1)&&
    hand.some(x=>x.id!==ramp.id&&api.colors(x.c).length===1&&api.colors(x.c)[0]===supply[0]&&
     hand.some(y=>y.uid!==x.uid&&y.id===x.id));
   return (reserve?-18:0)+(funds?10:0)+(starts?8:0)-(breaksPair?6:0)-(spendSetup?12:0)-(losesSecond?10:0)-(spare?14:0);
  };
 }
 function analyze(s){
  let rows=rank(s,true);
  if(!s.decision&&s.phase==='charge'&&rows.some(r=>r.a.kind==='charge'&&r.a.origin==='grave')&&
     api.blockedGraveCharge?.(s,s.active)){
   const viable=rows.filter(r=>r.a.kind!=='charge'||r.a.origin!=='grave');
   if(viable.length)rows=viable;
  }
  if(rows.length===1)return {action:rows[0].a,nodes:0,fallbacks:0};
  if(!rows.length)return {action:null,nodes:0,fallbacks:0};
  const p=rows[0].a.player,baseline=rows[0].a;
  if(!s.decision&&s.phase==='attack')return {action:attackChoice(s,rows,p),nodes:0,fallbacks:0};
  if(s.decision)return {action:decisionChoice(s,rows),nodes:0,fallbacks:0};
  if(!['charge','main'].includes(s.phase)||rows.length===1)return {action:baseline,nodes:0,fallbacks:0};
  const finish=immediateFinish(s,rows,p);if(finish)return {action:finish,nodes:1,fallbacks:0};
  // Large payment/target combinations already require substantial rules work.
  // Bound planning by position size as well as node count, without wall-clock
  // cutoffs that would make seeded replays depend on the device's speed.
  if(s.players[p].mana.length>9||s.players[p].hand.length>12||s.players[p].battle.length>5||s.players.some(x=>x.battle.length>10))return {action:baseline,nodes:0,fallbacks:0};
  const root=projection(s,p),results=[];let base,nodes=0,fallbacks=0,rootActions;
  const complexity=1+s.players[p].mana.length+s.players[p].hand.length+s.players.reduce((n,x)=>n+x.battle.length*3,0);
  // Opt-in only. Spend more nodes on the same public projection. Never consult the opponent's hand.
  const expert=expertSeat(s)===p,plan=expert?expertPlan(root,p):null;
  if(expert&&s.cpuShieldDenial)plan.denyShields=true;
  const width=expert?5:4;
  const budget=expert?Math.max(9,Math.min(96,Math.floor(1580/complexity**1.4))):Math.max(4,Math.min(hero(s,p)?80:64,Math.floor((hero(s,p)?1500:900)/complexity**1.4)));
  // Projected root actions are stable. Match by the complete action key
  // once, keeping the same first match as Array.find even on ties.
  function remap(next,action){
   if(!rootActions){
    rootActions=new Map();
    for(const a of legal(next)){
     const id=key(a);
     if(!rootActions.has(id))rootActions.set(id,a);
    }
   }
   return rootActions.get(key(action));
  }
  const expand=(state,row,origin,prior)=>{
   if(nodes>=budget)return null;nodes++;
   const next=clone(state);
   try{
    // Every root candidate starts from the same unmodified projection.
    // Child rows were ranked on this exact, unchanged projected state. Reuse
    // that action; step still validates it against the cloned position. Only
    // root rows need remapping from the live state to the public projection.
    const a=state===root?remap(next,row.a):row.a;
    if(!a||!advance(next,a,expert?p:null)){fallbacks++;return null;}
    const score=api.readProjectedBoard(next,()=>{
     let bonus=0;
     if(expert&&!gameOutcome(next)){
      bonus=expertValue(next,p,plan);
      // Ending our own turn gives up all attacks that were still available.
      if(next.active!==p&&state.players[p].battle.some(x=>canHit(state,p,x)))bonus-=40;
     }
     return value(next,p)+prior+bonus;
    });
    return {state:next,action:origin||row.a,score,prior};
   }catch{fallbacks++;return null;}
  };
  const choices=candidates(s,rows),funding=s.phase==='charge'?chargePlan(root,p):null;
  for(const row of distinctCharges(s,choices)){
   // Unknown reveals cannot be evaluated faithfully; retain a small policy prior.
   let prior=s.phase==='main'?Math.max(-4,Math.min(4,(row.value-5)*.05)):hero(s,p)?Math.max(-6,Math.min(6,(row.value-50)*.15)):0;
   if(funding)prior+=funding(row.a);
   if(expert&&row.a.kind==='charge'){
    const c=card(row.a.cardId);
    const own=root.players[p],opp=root.players[1-p];
    // Do not spend a unique anti-shield answer as mana before its window.
    if(plan.denyShields&&c.deckRedirect&&own.mana.length<=c.cost&&
       own.hand.filter(x=>x.cardId===c.id).length===1&&
       // Preserve a turn-one engine if it needs the counter as its only mana.
       [...own.hand,...own.mana].some(x=>x.uid!==row.a.uid&&(own.mana.length||card(x).cost>1)&&
         api.colors(card(x)).some(k=>api.colors(c).includes(k)))&&
       !own.battle.some(x=>!x.sealed&&!x.faceDown&&effective(x,root).deckRedirect))prior-=24;
    // Keep the only payoff and its partner together. If a revealed rush
    // threatens a quick finish, an affordable blocker takes precedence.
    if(plan.keep.has(row.a.uid)&&plan.tactic&&[plan.tactic.payoff,plan.tactic.partner].includes(c.id)){
     prior-=plan.keep.get(row.a.uid)*.35;
    }
    if((plan.fast||plan.swarm)&&own.shields.length<=2&&c.blocker&&c.cost<=own.mana.length+1&&
       !own.hand.some(x=>x.uid!==row.a.uid&&card(x).blocker&&card(x).cost<=own.mana.length+1))prior-=16;
    if(c.effect==='redClock')prior+=8;
    const rush=own.hand.find(x=>card(x).speedAttacker&&card(x).opponentManaTap);
    if(rush&&own.mana.length<3){
     if(c.id===rush.cardId&&own.hand.filter(x=>x.cardId===c.id).length===1)prior-=25;
     if(!own.mana.length&&api.colors(c).length>1&&api.colors(card(rush)).every(k=>api.colors(c).includes(k)))prior+=24;
     if(c.invasion&&c.breaker>=3&&own.hand.filter(x=>card(x).invasion).length===1)prior-=12;
    }
    if(plan.discardPunish&&(c.g598UnpaidBottom||c.oniBounce))prior-=16;
    if(c.g598UnpaidBottom&&plan.grave&&plan.lightGrave&&own.mana.length<=3)prior-=16;
    // Reserve the sole entry lock when another copy can supply its color.
    if(plan.fast&&(c.stopEntryAttack||c.hyper?.stopEntryAttack))prior-=16;
    if(plan.fast&&c.opponentEntryDraw&&!own.mana.length&&own.hand.some(x=>card(x).hyper?.stopEntryAttack)&&
       own.hand.filter(x=>x.cardId===c.id).length>1)prior+=10;

    // A spare evolution can fund a defensive play or make room in a full hand.
    if(c.evolution){
     const copies=own.hand.filter(x=>x.cardId===c.id).length;
     if(copies>=3)prior+=15;
     else if(copies>1&&(opp.battle.length||own.hand.length>=6))prior+=7;
    }
   }
   const node=expand(root,row,null,prior);
   if(node)results.push(node);
   else results.push({action:row.a,state:null,prior,score:(base??=value(root,p))+(row.value>5?3:-1)});
  }
  // Compare up to three consecutive actions (five for expert); always score every root first.
  let beam=results.filter(x=>x.state).sort((a,b)=>b.score-a.score).slice(0,width);
  for(let depth=0;depth<(expert?4:2)&&beam.length&&nodes<budget;depth++){
   const nextBeam=[];
   for(const node of beam){
    if(nodes>=budget)break;
    const state=node.state;if(gameOutcome(state)||state.active!==p||state.phase!=='main')continue;
    for(const row of candidates(state).slice(0,expert?7:5)){
     if(nodes>=budget)break;
     const next=expand(state,row,node.action,node.prior);if(!next)continue;
     results.push(next);nextBeam.push(next);
    }
   }
   beam=nextBeam.sort((a,b)=>b.score-a.score||a.action.id-b.action.id).slice(0,width);
  }
  results.sort((a,b)=>b.score-a.score||a.action.id-b.action.id);
  return {action:results[0]?.action||baseline,nodes,fallbacks};
 }
 return {choose:s=>analyze(s).action,analyze};
}

// Only face-up cards are public. This affects the funding bonus, never legality.
export function redirectsGate(shields,read){
 return shields.some(x=>[x,...x.shieldStack||[]].some(y=>y.faceUp&&read(y).g26Hustle));
}
