import {gameOutcome} from './game-outcome.js';
import {romanovIndex2502,romanovOrder2502} from './romanov-trio2502.js';
import {createCentralGodLinks2285,godEdges2285,godComponents2285} from './central-god-links.js';
import {forceAttackTargets} from './forced-attack-targets.js?v=0.722.38';
import {policyRemove,policyLook} from './champion-zone-policy.js';
// Physical multi-base evolution and Phoenix effects. All choices survive JSON round-trips.
export function createPhoenixRules(api){
 const {card,faces,cost,colors,effective,creatures,put,task,choice,opt,skip,remove,clear,move,enter,cast,targetOptions}=api;
 const heavyId='dmc40-002',metalId='dmc40-006',deathId='dmc40-008';
 const godParts=x=>[x,...(x.godLinks||[])];
 const hasGod=(x,id)=>godParts(x).some(y=>card(y).id===id);
 const central=createCentralGodLinks2285({...api,linked:linked2285,legacyLinkOptions:(s,p,c)=>linkOptions(s,p,c,true)});
 function linked2285(s,p,base){if(api.selfStopped(s,p)||api.ignored(s,base))return;if(completeHdm(base))on(s,p,godParts(base).find(y=>card(y.cardId).id===deathId),'DeathLink');for(const part of godParts(base)){const defs=(card(part.cardId).g1859LinkTasks||card(part.cardId).g1874GodLink)?.filter(d=>(!d.g1965QuadLink||godParts(base).length===4)&&(!d.g2336TripleLink||godParts(base).length===3));if(defs?.length)api.enqueue(s,p,{uid:base.uid,source:part.cardId,effect:'extended',task:task('g34_Sequence',p,part.cardId,{uid:base.uid,incarnation:base.incarnation||0,defs})});}}
 const completeHdm=x=>[heavyId,deathId,metalId].every(id=>hasGod(x,id));
 const phoenix=c=>String(c.race).includes('フェニックス');
 const live=(s,t)=>s.players[t.p].battle.find(x=>api.layers(x).some(y=>y.uid===t.uid&&(y.incarnation||0)===(t.incarnation||0)));
 const on=(s,p,x,op,more={})=>api.enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g31_'+op,p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,...more})});
 const poppo=(s,p)=>creatures(s,p).some(x=>effective(x,s).g31Poppo);
 const complex=(s,p,c,options={})=>!!c.g31Evolution||!!c.evolution&&phoenix(c)&&options.execution!==false&&poppo(s,p);
 const definition=c=>c.g31Evolution||{zone:'battle',conditions:[c.evolution]};
 const baseCost2498=(s,rows)=>rows.reduce((n,{x})=>n+cost(effective(x,s)),0);
 const baseCardCount=rows=>rows.reduce((n,{x,zone})=>n+(zone==='battle'?api.layers(x).length:1),0);
 function cardCountPool(s,p,c,options){
  return candidates(s,p,c,options).filter(r=>r.x.uid!==options.exclude&&(!definition(c).minTotalCost||card(r.x).psychic));
 }
 const colorUnion2176=(s,c,rows)=>!definition(c).g2176Colors||definition(c).g2176Colors.every(color=>rows.some(r=>colors(effective(r.x,s)).includes(color)));
 function validCardCountBases(s,p,c,selected,options){
  if(!selected.length||new Set(selected).size!==selected.length)return false;
  const rows=cardCountPool(s,p,c,options).filter(r=>selected.includes(r.x.uid));
  return rows.length===selected.length&&(definition(c).minTotalCost?baseCost2498(s,rows)>=definition(c).minTotalCost:baseCardCount(rows)>=definition(c).minCards)&&colorUnion2176(s,c,rows);
 }
 // Shinkalize permits a matching seed as an evolution base, including V/GV (QA41075).
 function candidates(s,p,c,options={}){
  const d=definition(c);
  if(d.zone==='shields'&&d.g2713ShieldGroup)return !api.canMoveZone(s,p,'shields')?[]:s.players[p].shields.filter(root=>api.canTakeShieldGroup2713(s,p,root.uid)).map((x,i)=>({x,zone:'shields',label:'シールド'+(i+1)}));
  if(d.zone==='shields')return !api.canMoveZone(s,p,'shields')?[]:s.players[p].shields.flatMap((root,i)=>api.shieldCards(root).map((x,j)=>({x,zone:'shields',label:'シールド'+(i+1)+'のカード'+(j+1)}))).filter(r=>!r.x.g37ShieldHeld&&r.x.uid!==options.exclude);
  const zones=d.zones??(d.zone==='mana'?['mana']:d.zone==='grave'?['grave']:d.zone==='deck'?[]:
   options.execution!==false&&phoenix(c)&&poppo(s,p)?['battle','grave']:['battle']);
  return zones.filter(zone=>api.canMoveZone(s,p,zone)).flatMap(zone=>s.players[p][zone].filter(x=>
   !(zone==='mana'&&((s.players[p].g34ManaHeld||[]).includes(x.uid)||(s.players[p].g20Holding||[]).includes(x)))&&
   !(zone==='battle'&&effective(x,s).g2275NoAbove)&&
   (zone==='battle'?(d.minCards?!x.sealed&&(api.isCreature(s,x)||effective(x,s).shinkalize):
    (!d.zones||!x.sealed&&!x.faceDown)&&(api.isCreature(s,x)||!x.sealed&&!x.faceDown&&effective(x,s).shinkalize)):
    (zone==='grave'&&!d.zones||!x.faceDown)&&(d.g2211SpellBases?faces(card(x)).some(f=>f.type==='spell'):card(x).type==='creature'))).map(x=>({x,zone})));
 }
 const matches=(s,x,condition,c)=>condition.g2211Spell?faces(card(x)).some(f=>f.type==='spell'):condition.creature||api.matchesEvolution(x,condition,s,c);
 const baseZoneLabel={battle:'場',grave:'墓地',mana:'マナ'};
 function completions(s,p,c,selected=[],options={}){const d=definition(c);if(d.zone==='shields'){const rows=candidates(s,p,c,options);return rows.length>=d.count&&selected.length<=d.count&&new Set(selected).size===selected.length&&selected.every(uid=>rows.some(r=>r.x.uid===uid));}if(d.zone==='gr'){const gr=s.players[p].gr||[];return gr.length>0&&selected.every((uid,i)=>gr[i]?.uid===uid);}if(d.g2586OptionalNeo&&!selected.length&&!options.g2577RequiredBase)return true;if(d.zone==='deck')return s.players[p].deck.length>0;const pool=candidates(s,p,c,options).filter(r=>r.x.uid!==options.exclude).sort((a,b)=>Number(selected.includes(b.x.uid))-Number(selected.includes(a.x.uid)));if(d.zones&&!d.g1739VariableZones){
  const rows=pool.filter(({x})=>selected.includes(x.uid));
  return rows.length===selected.length&&new Set(rows.map(({zone})=>zone)).size===rows.length&&
   d.zones.every(zone=>pool.some(row=>row.zone===zone));
 }
 if(d.g2590BaseLimit)return selected.length<=d.g2590BaseLimit&&new Set(selected).size===selected.length&&selected.every(uid=>pool.some(r=>r.x.uid===uid&&colors(api.zoneCard(s,p,r.x,'mana')).includes('自然')));if(d.minCards||d.minTotalCost)return validCardCountBases(s,p,c,selected,options);if(d.variable)return selected.length>0&&new Set(selected).size===selected.length&&selected.every(uid=>pool.some(r=>r.x.uid===uid&&matches(s,r.x,d.conditions[0],c)));if(selected.length>d.conditions.length||new Set(selected).size!==selected.length||selected.some(uid=>!pool.some(r=>r.x.uid===uid)))return false;function visit(i,used){if(i===d.conditions.length)return selected.every(uid=>used.includes(uid));return pool.some(r=>!used.includes(r.x.uid)&&matches(s,r.x,d.conditions[i],c)&&visit(i+1,[...used,r.x.uid]));}return visit(0,[]);}
 function bases(s,p,c,options={}){if(definition(c).zone==='shields')return completions(s,p,c,[],options)?candidates(s,p,c,options).map(r=>r.x):[];if(definition(c).zone==='gr')return (s.players[p].gr||[]).slice();const min=definition(c).minCards,total=definition(c).minTotalCost;if(min||total){const rows=cardCountPool(s,p,c,options);return (total?baseCost2498(s,rows)>=total:baseCardCount(rows)>=min)&&colorUnion2176(s,c,rows)?rows.map(r=>r.x):[];}if(!definition(c).variable&&!completions(s,p,c,[],options))return[];if(definition(c).zone==='deck')return s.players[p].deck.slice(0,3);return candidates(s,p,c,options).filter(r=>completions(s,p,c,[r.x.uid],options)).map(r=>r.x);}
 function beginCast(s,p,args){const x=s.players[p][args[5]].find(x=>x.uid===args[0]);put(s,task('g31_Bases',p,x.cardId,{uid:x.uid,mode:'cast',args,selected:[]}));}
 function beginPut(s,p,x,base,options){const c=card(x);if((c.g31Evolution?.zone==='shields'||c.g31Evolution?.minCards||c.g31Evolution?.minTotalCost||c.g31Evolution?.zones)&&!bases(s,p,c,{...options,exclude:x.uid}).length){
  const origin=options.origin||'hand';clear(x,origin);api.addZone(s,s.players[p],origin,x);return;
 }(s.players[p].g31Holding??=[]).push(x);const selected=(c.g31Evolution?.variable||options.g2577RequiredBase)&&typeof base==='string'&&s.players[p].battle.some(y=>y.uid===base)?[base]:[];put(s,task('g31_Bases',p,x.cardId,{uid:x.uid,mode:'put',options,selected}));}
 function finishBases(s,t){const own=s.players[t.p];if(t.mode==='cast'){const a=[...t.args];a[2]=t.selected;cast(s,t.p,...a);}else if(t.mode==='sasage'){put(s,{...t.payment,base:t.selected});}else{const x=remove(own.g31Holding,t.uid);if(x)enter(s,t.p,x,t.selected,t.options);}}
 function attach(s,p,x,ids,options={}){const c=card(x),d=definition(c),own=s.players[p];if(d.g2586OptionalNeo&&Array.isArray(ids)&&!ids.length&&!options.g2577RequiredBase)return;if(options.g31Force){const b=own.battle.find(y=>y.uid===ids);if(!b)throw Error('強制進化元がありません');ids=[ids];}
  if(d.zone==='shields'&&!options.g31Force){
   if(!Array.isArray(ids)||ids.length!==d.count||!completions(s,p,c,ids,{...options,exclude:x.uid}))throw Error('シールド進化元が正しくありません');
   x.under=d.g2713ShieldGroup?api.takeShieldGroup2713(s,p,ids[0]):api.takeShieldEvolution2693(s,p,ids);for(const y of x.under){const hidden=!y.faceUp;clear(y,'battle');if(hidden)y.faceDown=true;else y.faceUp=true;}
   api.log(s,p,'evolve',d.g2713ShieldGroup?'シールド1つを進化元にした（裏向きの内容は非公開）':'シールドゾーンのカード'+ids.length+'枚を進化元にした（裏向きの内容は非公開）',{cardId:c.id});return;
  }
 if(d.zone==='gr'&&!options.g31Force){
  const gr=own.gr||[];if(!Array.isArray(ids)||!ids.length||ids.length>gr.length||ids.some((uid,i)=>gr[i]?.uid!==uid))throw Error('超GRの上から1枚以上の進化元が必要です');
  x.under=gr.splice(0,ids.length);for(const y of x.under){clear(y,'battle');y.faceDown=true;}
  api.log(s,p,'evolve','超GRの上から'+x.under.length+'枚を裏向きの進化元にした',{cardId:c.id});return;
 }
 if(d.zone==='deck'&&!options.g31Force){if(d.shuffle)api.shuffleLibrary(s,p);x.under=[];for(let i=0;i<d.count;i++){const y=api.takeTop(s,p);if(!y)break;y.faceDown=true;x.under.push(y);}api.deckCheck(s,p);return;}
 const rows=ids.map(uid=>{for(const zone of d.zones??(d.zone==='mana'?['mana']:['battle','grave'])){const y=own[zone].find(y=>y.uid===uid);if(y)return{x:y,zone};}return null;});if(!options.g31Force&&(!completions(s,p,c,ids,{...options,exclude:x.uid})||!d.variable&&ids.length!==(d.g1803BaseCount??(d.zones??d.conditions).length))||rows.some(r=>!r)||new Set(ids).size!==ids.length)throw Error('進化元が正しくありません');x.under=rows.map(r=>r.x);
 const field=rows.filter(r=>r.zone==='battle').map(r=>r.x);for(const b of field){if(!options.ignoreEntry)api.evolutionBase(s,p,b);api.inherit(s,b,x);if(s.attack?.attacker===b.uid)s.attack.attacker=x.uid;if(s.attack?.target===b.uid)s.attack.target=x.uid;}
 x.tapped=x.tapped||field.some(b=>b.tapped);x.buff=field.reduce((n,b)=>n+(b.buff||0),0);x.powerModifiers=field.flatMap(b=>structuredClone(b.powerModifiers||[]));x.tapLocks=field.flatMap(b=>b.tapLocks||[]);x.unblocked=field.some(b=>b.unblocked);x.buffSources=field.flatMap(b=>structuredClone(b.buffSources||[]));for(const key of ['justDiverActive','skipUntap','g19Protected'])if(field.some(b=>b[key]))x[key]=true;if(field.some(b=>b.gospelSpeed===s.turn))x.gospelSpeed=s.turn;for(const b of field)if(b.g19Blocker!==undefined)x.g19Blocker=b.g19Blocker;for(const r of rows){remove(own[r.zone],r.x.uid);if(r.zone!=='battle'){clear(r.x,'battle');if(r.zone==='grave')r.x.g1236GraveArrival=s.turn;}}api.log(s,p,'evolve',rows.length+'体から'+c.name+'へ進化',{cardId:c.id});
 }
 function detach(s,p,x,uid){const parent=api.layers(x).find(y=>y.under?.some(z=>z.uid===uid));if(!parent)return false;const y=parent.under.find(z=>z.uid===uid);api.rememberEvolutionGraveSources?.(s,p,x,[y]);remove(parent.under,uid);parent.under.push(...(y.under||[]));clear(y,'grave');api.addZone(s,s.players[p],'grave',y);return true;}
 function finishMeteor825(s,t,x,uid,to){
  if(!x)return;
  const base=api.layers(x).flatMap(y=>y.under||[]).find(y=>y.uid===uid);
  if(!base)return;
  if(t.follow825==='castLightFire'){
   if(x.sealed)return;
   api.moveBattleCard(s,t.p,uid,to,{controller:t.p,destinationOwner:base.cardOwner??t.p});
   put(s,task('g34_Execute',t.p,t.source,{origin:'hand',spellOnly:true,spellColorsAny:['光','火'],optional:true}));
   return;
  }
  if(t.follow825==='discardOpponentHand'){
   if(x.sealed)return;
   api.moveBattleCard(s,t.p,uid,to,{controller:t.p,destinationOwner:base.cardOwner??t.p});
   put(s,task('g34_Discard',t.p,t.source,{g756All:true}));
   return;
  }
  if(t.follow825==='fight'){
   if(x.sealed)return;
   // Moving the selected card through a replacement still pays for this effect (QA42937).
   api.moveBattleCard(s,t.p,uid,to,{controller:t.p,destinationOwner:base.cardOwner??t.p});
   put(s,task('g34_FightEnemy240',t.p,t.source,{fighter:{uid:x.uid,incarnation:x.incarnation||0},g745FollowFighter:true}));
   return;
  }
  api.moveBattleCard(s,t.p,uid,to,{controller:t.p});
  if(t.follow825==='untap')api.untap(s,t.p,x);
  else if(t.follow825==='ramp')put(s,task('g34_Ramp',t.p,t.source,{n:1}));
  else if(t.follow825==='shield2_2693')put(s,task('g34_ShieldTop',t.p,t.source,{n:2,g779Simultaneous:true}));
  else if(t.follow825==='gr2681')put(s,task('grSummon',t.p,t.source));
  else if(t.follow825==='destroy5000')put(s,task('g34_Sweep',t.p,t.source,{to:'grave',
   filter:{creature:true,maxPower:5000,g199Power:true}}));
  else if(t.follow825==='shuffleEnemy1739')put(s,task('g34_Target',t.p,t.source,{to:'deck',g1739Shuffle:true}));
  else if(t.follow825==='destroyBlocker')put(s,task('g34_Target',t.p,t.source,{to:'grave',filter:{blocker:true}}));
  else if(t.follow825==='destroy')put(s,task('g34_Target',t.p,t.source,{to:'grave'}));
  else if(t.follow825==='mana2140')put(s,task('g34_Target',t.p,t.source,{to:'mana'}));
  else put(s,task('g34_Target',t.p,t.source,{anyOwner:true,to:'hand'}));
 }
 function marsCount(s,p){const fits=c=>/ファイアー・バード|フェニックス/.test(String(c.race));return s.players[p].mana.filter(x=>!x.faceDown&&faces(api.zoneCard(s,p,x,'mana')).some(fits)).length+s.players[p].battle.filter(x=>!x.sealed&&['creature','seed','gear','field','aura','artifact'].includes(card(x).type)&&fits(effective(x,s))).length;}
 function marsActions(s,p){return marsCount(s,p)>=5?s.players[p].hand.filter(x=>card(x).g213Mars&&bases(s,p,card(x)).length&&api.canCast(s,p,card(x),'hand')&&api.canEnter(s,p,card(x),{origin:'hand',execution:true})&&api.canPay(s,p,{...card(x),cost:3,printedCost:5,civilizations:['火']})).map(x=>({kind:'play',uid:x.uid,cardId:x.cardId,cost:api.summonCost(s,p,{...card(x),cost:3,printedCost:5,civilizations:['火']}),alternative:'phoenixMars',label:card(x).name+'を代替コスト（火を含む3マナ・軽減可）で召喚'})):[];}
 function zeroCanRise(s,p,x){
  const own=s.players[p],c=card(x),options={origin:'grave',execution:false,exclude:x.uid};
  const field=creatures(s,p).filter(y=>!y.sealed);
  return own.mana.length>=5&&['闇','火'].every(color=>field.some(y=>colors(effective(y,s)).includes(color)))&&
   api.canEnter(s,p,c,options)&&bases(s,p,c,options).length>0;
 }
 function run(s,t){if(central.run(s,t))return true;if(!t.op.startsWith('g31_'))return false;const own=s.players[t.p],opp=s.players[1-t.p];switch(t.op){
 case'g31_GodGate2241':{
  const viewed=api.deckLocked(s,t.p)?[]:policyLook(s,t.p,5,own.deck,api),refs=viewed.map(x=>({uid:x.uid,serial:x.zoneSerial||0}));
  const options=refs.flatMap(r=>{const x=own.deck.find(x=>x.uid===r.uid),c=x&&api.zoneCard(s,t.p,x,'deck');
   const projected={...s,players:s.players.map((q,p)=>p===t.p?{...q,deck:q.deck.filter(y=>y.uid!==x.uid)}:q)};
   return c?.type==='creature'&&String(c.race).includes('ゴッド')&&cost(c)<=9&&api.canEnter(s,t.p,c,{origin:'deck',execution:false})&&(!c.evolution||api.evolutionBases(projected,t.p,c,{execution:false}).length)?[opt(c.name,r,20+cost(c),x.cardId)]:[];
  });
  api.log(s,t.p,'look','山札の上から5枚を確認（内容は非公開）',{cardId:t.source});
  if(viewed.length)choice(s,{...t,refs},'コスト9以下のゴッドを1体出す？',[...options,skip()]);
  break;
 }
 case'g31_GateBottom2241':{
  const left=t.refs.filter(r=>!t.ordered.includes(r.uid)&&own.deck.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial));
  if(left.length)choice(s,t,'確認した残りを山札の下に置く順番を選ぶ',left.map(r=>{const x=own.deck.find(x=>x.uid===r.uid);return opt(card(x).name,r.uid,0,x.cardId);}));
  else{
   const moved=t.ordered.map(uid=>policyRemove(s,t.p,'deck',uid,api)).filter(Boolean);
   for(const x of moved)clear(x,'deck');if(moved.length)api.addZone(s,t.p,'deck',...moved);
   api.deckCheck(s,t.p);
   if(t.first&&!gameOutcome(s))put(s,{...t,op:'g31_GateHand2241'});
  }
  break;
 }
 case'g31_GateHand2241':{
  const root=own.battle.find(x=>!x.sealed&&godParts(x).some(y=>y.uid===t.first.uid&&(y.incarnation||0)===t.first.incarnation));
  if(!root||!api.isCreature(s,root))break;
  const options=own.hand.flatMap(x=>{const c=card(x);if(c.type!=='creature'||!c.g31God||!String(c.race).includes('ゴッド')||!api.canCast(s,t.p,c,'hand')||!api.canExecuteUnpaid(s,t.p,c)||!api.canEnter(s,t.p,c,{origin:'hand',execution:true}))return [];
   return linkOptions(s,t.p,c).filter(o=>(o.value?.roots||[o.value].flat()).includes(root.uid)).map(o=>opt(c.name+'：'+o.label,{uid:x.uid,serial:x.zoneSerial||0,partner:o.value},o.score,c.id));
  });
  if(options.length)choice(s,t,'最初に出したゴッドとリンクするゴッドを手札から召喚する？',[...options,skip()]);
  break;
 }
 case'g31_Zephis2239':{
  const viewed=api.deckLocked(s,t.p)?[]:policyLook(s,t.p,own.deck.length,own.deck,api);
  const options=viewed.flatMap(x=>{
   const c=card(x);if(!c.g31God||!String(c.race).includes('ゴッド')||!api.canEnter(s,t.p,c,{origin:'deck',execution:false}))return [];
   return linkOptions(s,t.p,c).map(o=>opt(c.name+'：'+o.label,{uid:x.uid,serial:x.zoneSerial||0,partner:o.value},o.score,c.id));
  });
  api.log(s,t.p,'look','山札から、場のゴッドとすぐにリンクできるゴッドを探す（内容は非公開）',{cardId:t.source});
  if(options.length)choice(s,t,'すぐにリンクできるゴッドを山札から出す？',[...options,skip()]);
  else put(s,task('g34_Shuffle405',t.p,t.source));
  break;
 }
 case'g31_YomiPlan2528':api.mill(s,t.p,4,{together:true});put(s,{...t,op:'g31_YomiFirst2528'});break;
 case'g31_YomiFirst2528':{
  if(!api.canMoveZone(s,t.p,'grave'))break;
  const rows=own.grave.filter(x=>card(x).type==='creature'&&api.canEnter(s,t.p,card(x),{origin:'grave',execution:false})&&(!card(x).evolution||api.evolutionBases(s,t.p,card(x),{execution:false,exclude:x.uid}).length));
  if(rows.length)choice(s,t,'墓地からクリーチャーを1体出す？',[...rows.map(x=>opt(card(x).name,{uid:x.uid,serial:x.zoneSerial||0},20+cost(card(x)),x.cardId)),skip()]);break;
 }
 case'g31_YomiLinks2528':{
  if(!api.canMoveZone(s,t.p,'grave'))break;
  const refs=t.refs||[],roots=own.battle.filter(x=>!x.sealed&&api.isCreature(s,x)&&godParts(x).some(y=>refs.some(r=>r.uid===y.uid&&(y.incarnation||0)===r.incarnation)));
  const lineage=[...new Map([...refs,...roots.flatMap(godParts).map(y=>({uid:y.uid,incarnation:y.incarnation||0}))].map(r=>[r.uid+':'+r.incarnation,r])).values()];
  const options=own.grave.flatMap(x=>{const c=card(x);if(!c.g31God||!String(c.race).includes('ゴッド')||!api.canEnter(s,t.p,c,{origin:'grave',execution:false})||c.evolution&&!api.evolutionBases(s,t.p,c,{execution:false,exclude:x.uid}).length)return[];
   return linkOptions(s,t.p,c).filter(o=>(o.value?.roots||[o.value].flat()).some(uid=>roots.some(r=>r.uid===uid))).map(o=>opt(c.name+'：'+o.label,{uid:x.uid,serial:x.zoneSerial||0,partner:o.value},o.score,c.id));
  });
  if(options.length)choice(s,{...t,refs:lineage},'最初に出したクリーチャーとリンクして、墓地からゴッドを出す？',[...options,skip()]);break;
 }
 case'g31_ProjectGod2231':{
  const ids=new Set(own.deck.slice(0,5).map(x=>x.uid));
  api.mill(s,t.p,5,{together:true});
  const refs=own.grave.filter(x=>ids.has(x.uid)).map(x=>({uid:x.uid,serial:x.zoneSerial||0}));
  put(s,{...t,op:'g31_ProjectPick2231',refs});break;
 }
 case'g31_ProjectPick2231':{
  if(!api.canMoveZone(s,t.p,'grave'))break;
  const options=t.refs.flatMap(ref=>{
   const x=own.grave.find(y=>y.uid===ref.uid&&(y.zoneSerial||0)===ref.serial),c=x&&card(x);
   if(!c?.g31God||!String(c.race).includes('ゴッド')||!api.canEnter(s,t.p,c,{origin:'grave',execution:false}))return [];
   return linkOptions(s,t.p,c).map(o=>opt(c.name+'：'+o.label,{...ref,partner:o.value},o.score,c.id));
  });
  if(options.length)choice(s,t,'墓地に置いたゴッドをリンクして出す？（任意）',[...options,skip()]);break;
 }
 case'g31_ArkingLife':{
  const x=live(s,t);
  const rows=x&&!x.sealed?api.layers(x).slice(1):[];
  if(rows.length)choice(s,t,'アルキング：墓地に置く下のカードを1枚選ぶ',rows.map((y,i)=>
   opt(y.faceDown?'裏向きの進化元 '+(i+1):card(y).name,y.uid,y.faceDown?0:30-cost(card(y)),y.faceDown?null:y.cardId)));
  break;
 }
 case'g31_ArkingRevive':{
  const x=own.grave.find(y=>y.uid===t.target&&(y.zoneSerial||0)===t.serial);
  if(x&&card(x).type==='creature'&&!api.isEvolution(x))
   put(s,task('g34_Put',t.p,t.source,{origin:'grave',owner:t.p,target:x.uid,execution:false}));
  break;
 }
 case'g31_MarsOffer':{const x=live(s,t);if(x&&api.layers(x).length>1)choice(s,t,'メテオバーン：相手に進化元を1枚選ばせて墓地に置く？',[opt('使う（火のクリーチャーなら墓地から出す）',true,20),skip()]);break;}
 case'g31_MarsPick':{const x=live(s,{...t,p:t.owner}),rows=x?api.layers(x).slice(1):[];if(rows.length)choice(s,t,'相手の進化元を1枚選ぶ（裏向きの内容は非公開）',rows.map((y,i)=>opt(y.faceDown?'裏向きの進化元 '+(i+1):card(y).name,y.uid,y.faceDown?0:card(y).type==='creature'&&colors(card(y)).includes('火')?-10:10,y.faceDown?null:y.cardId)));break;}
 case'g31_MarsRevive':{const x=own.grave.find(x=>x.uid===t.target&&(x.zoneSerial||0)===t.serial);if(x&&card(x).type==='creature'&&colors(card(x)).includes('火'))put(s,task('g34_Put',t.p,t.source,{origin:'grave',owner:t.p,target:x.uid,execution:false,controller:t.p}));break;}
 case'g31_Reduce':{const x=own[t.args[5]].find(x=>x.uid===t.args[0]);if(x){const c=card(x),max=(s.g31Discounts||[]).filter(d=>d.p===t.p&&d.turn===s.turn).length*4;choice(s,t,'鬼寄せの術：召喚コストをいくつ少なくする？',Array.from({length:max+1},(_,n)=>n).filter(n=>api.canPay(s,t.p,{...c,g31Reduction:n})).map(n=>opt(n+'少なくする',n,n)));}break;}
 case'g31_ZeroRise':{
  const x=own.grave.find(y=>y.uid===t.uid&&(y.zoneSerial||0)===t.serial);
  if(x&&zeroCanRise(s,t.p,x))choice(s,t,card(x).name+'を墓地から出す？',[opt('進化元を選んで出す',true,35,x.cardId),skip()]);
  break;
 }
 case'g31_Bases':{
  if(definition(card(t.source)).zone==='gr'){
   const n=(own.gr||[]).length;if(n)choice(s,{...t,op:'g31_GRCount2681'},'超GRの上から進化元にする枚数を選ぶ（内容は非公開）',[
    ...Array.from({length:n},(_,i)=>opt((i+1)+'枚',i+1,Math.min(i+1,3)*10)),
    ...(t.mode==='cast'&&!t.args[1]?[opt('召喚をやめる','cancel',-100)]:[])
   ]);break;
  }
  if(t.g1369ChosenCount&&t.selected.length>=t.g1369ChosenCount){finishBases(s,t);break;}
  const c=card(t.source),d=definition(c),options={...(t.options||{}),exclude:t.uid},n=d.g1803BaseCount??(d.zones??d.conditions)?.length;
  if(d.zone==='shields'){
   if(t.selected.length===d.count){finishBases(s,t);break;}
   const rows=candidates(s,t.p,c,options).filter(r=>!t.selected.includes(r.x.uid));
   if(!completions(s,t.p,c,t.selected,options))throw Error('シールド進化元が不足しています');
   choice(s,t,d.g2713ShieldGroup?'シールド進化：進化元にするシールドを1つ選ぶ':'シールド進化GV：カードを'+d.count+'枚選ぶ（'+t.selected.length+'/'+d.count+'）',[
    ...rows.map(r=>opt(r.label+(r.x.faceUp?'：'+card(r.x).name:''),r.x.uid,30,r.x.faceUp?r.x.cardId:null)),
    ...(t.selected.length?[opt('進化元を選び直す','reset',-100)]:[]),
    ...(t.mode==='cast'&&!t.args[1]?[opt('召喚をやめる','cancel',-100)]:[])
   ]);break;
  }
 if(d.minCards||d.minTotalCost){
  const rows=cardCountPool(s,t.p,c,options),selected=rows.filter(r=>t.selected.includes(r.x.uid)),total=d.minTotalCost?baseCost2498(s,selected):baseCardCount(selected);
  const available=rows.filter(r=>!t.selected.includes(r.x.uid)),valid=selected.length===t.selected.length&&total>=(d.minTotalCost??d.minCards)&&colorUnion2176(s,c,selected);
  choice(s,t,d.minTotalCost?'超無限進化：合計コスト '+total+'（'+d.minTotalCost+'以上）':'超無限進化：進化元のカード '+total+'枚（'+d.minCards+'枚以上）',[
   ...available.map(({x,zone})=>opt(card(x).name+(zone==='grave'?'（墓地）':'（場）'),x.uid,30-cost(card(x)),x.cardId)),
   ...(valid?[opt('この進化元で出す',null,90)]:[]),
   ...(t.selected.length?[opt('進化元を選び直す','reset',-100)]:[]),
   ...(t.mode==='cast'&&!t.args[1]?[opt('召喚をやめる','cancel',-100)]:[])
  ]);
  break;
 }
 if(c.g1362SoulShift&&d.variable&&t.mode==='cast'&&!t.args[1]){
  const rows=bases(s,t.p,c,options),available=rows.filter(x=>!t.selected.includes(x.uid));
  const canPay=ids=>api.canPay(s,t.p,{...c,summonOrigin:t.args[5],executionUid:t.uid,g27BaseUid:ids});
  const choices=available.map(x=>opt(card(x).name,x.uid,30+cost(effective(x,s)),x.cardId));
  if(t.selected.length&&canPay(t.selected))
   choices.push(opt('この進化元で召喚（'+api.summonCost(s,t.p,{...c,g27BaseUid:t.selected})+'マナ）',null,60));
  if(t.selected.length)choices.push(opt('進化元を選び直す','reset',-100));
  choices.push(opt('召喚をやめる','cancel',-100));
  choice(s,t,'超無限進化：進化元を1体以上選ぶ',choices);
  break;
 }
 if(d.g2590BaseLimit){const list=candidates(s,t.p,c,options).filter(r=>r.x.uid!==t.uid&&!t.selected.includes(r.x.uid)&&completions(s,t.p,c,[...t.selected,r.x.uid],options));choice(s,t,'マナ進化GV：自然のクリーチャーを0〜3体選ぶ（'+t.selected.length+'/3）',[...list.map(r=>opt(card(r.x).name,r.x.uid,30-cost(card(r.x)),r.x.cardId)),opt('この進化元で出す',null,0),...(t.selected.length?[opt('選び直す','reset',-100)]:[]),...(t.mode==='cast'&&!t.args[1]?[opt('召喚をやめる','cancel',-100)]:[])]);break;}
 if(d.g2586OptionalNeo){const list=candidates(s,t.p,c,options).filter(r=>!t.selected.includes(r.x.uid)&&completions(s,t.p,c,[...t.selected,r.x.uid],options)),valid=completions(s,t.p,c,t.selected,options)&&(!t.options?.g2577RequiredBase||t.selected.includes(t.options.g2577RequiredBase));choice(s,t,'超無限G-NEO進化：進化元を選ぶ（'+t.selected.length+'体）',[...list.map(r=>opt(card(r.x).name,r.x.uid,30-cost(card(r.x)),r.x.cardId)),...(valid?[opt(t.selected.length?'この進化元で出す':'進化させずに出す',null,0)]:[]),...(t.selected.length?[opt('進化元を選び直す','reset',-100)]:[]),...(t.mode==='cast'&&!t.args[1]?[opt('召喚をやめる','cancel',-100)]:[])]);break;}
 if(d.zone==='deck'||!d.variable&&t.selected.length===n){finishBases(s,t);break;}const list=candidates(s,t.p,c,options).filter(r=>!t.selected.includes(r.x.uid)&&completions(s,t.p,c,[...t.selected,r.x.uid],options));if(!list.length&&d.variable&&t.selected.length){finishBases(s,t);break;}if(!list.length){if(t.mode==='put'){const x=remove(own.g31Holding,t.uid);if(x){clear(x,'grave');api.addZone(s,own,'grave',x);}}break;}choice(s,t,'進化元を順に選ぶ（'+t.selected.length+'/'+(d.variable?'好きな数':n)+'）',[...list.map(r=>opt(card(r.x).name+'（'+baseZoneLabel[r.zone]+'）',r.x.uid,30-cost(card(r.x)),r.x.cardId)),...(d.variable&&t.selected.length?[opt('確定する',null,0)]:[]),...(d.zones&&(t.mode==='sasage'||t.mode==='cast'&&!t.args[1])?[opt('召喚をやめる','cancel',-100)]:[])]);break;}
 case'g31_ZeroLeave':put(s,task('discard',1-t.p,t.source,{n:2,causedBy:t.p}),task('g31_ManaTrash',t.p,t.source,{max:2,optional:true}));break;
 case'g31_Fel':put(s,task('g31_Sacrifice',t.p,t.source,{n:2,selected:[],after:[task('discard',1-t.p,t.source,{n:2,causedBy:t.p})]}));break;
 case'g31_Sacrifice':{const list=creatures(s,t.p).filter(x=>!t.selected.includes(x.uid));if(t.selected.length<t.n&&list.length)choice(s,t,'破壊する自分のクリーチャーを選ぶ（'+t.selected.length+'/'+t.n+'）',list.map(x=>opt(card(x).name,x.uid,-cost(card(x))+(effective(x,s).exLife?20:0),x.cardId)));else{put(s,...(t.after||[]));if(t.selected.length)move(s,t.selected.map(uid=>({player:t.p,uid,to:'grave'})));}break;}
 case'g31_Gate':{const list=api.deckLocked(s,t.p)?[]:policyLook(s,t.p,3,own.deck,api),n=list.filter(x=>phoenix(api.zoneCard(s,t.p,x,'deck'))).length;api.log(s,t.p,'reveal',list.map(x=>card(x).name).join(' / '),{cardId:t.source});put(s,...Array.from({length:n},()=>task('g5ExtraTurn',t.p,t.source)));break;}
 case'g31_Reverse':choice(s,t,'山札の上3枚を墓地に置く？',[opt('3枚置き、相手1体を破壊する',true,own.deck.length>3?30:-100),skip()]);break;
 case'g31_Abu':put(s,task('mill',t.p,t.source,{n:2}),task('g31_DestroySmall',t.p,t.source));break;
 case'g31_DestroySmall':choice(s,t,'墓地の枚数よりコストが小さい相手を破壊する',targetOptions(s,t.p,creatures(s,1-t.p).filter(x=>cost(card(x))<own.grave.length)));break;
 case'g31_Recover':put(s,task('mill',t.p,t.source,{n:1}),task('g31_RecoverPick',t.p,t.source));break;
 case'g31_RecoverPick':choice(s,t,'墓地のフェニックス・カードを1枚戻す？',[...own.grave.filter(x=>faces(api.zoneCard(s,t.p,x,'grave')).some(phoenix)).map(x=>opt(card(x).name,x.uid,20+cost(card(x)),x.cardId)),skip()]);break;
 case'g31_Loot':put(s,task('discard',t.p,t.source,{n:1,causedBy:t.p}),task('draw',t.p,t.source,{n:2}));break;
 case'g31_Reload':choice(s,t,'手札を1枚捨てて1枚引く？',[...own.hand.map(x=>opt(card(x).name,x.uid,10-cost(card(x))*.1,x.cardId)),skip()]);break;
 case'g31_Mill':choice(s,t,'山札の上3枚を墓地に置く？',[opt('3枚置く',true,own.deck.length>3?20:-100),skip()]);break;
 case'g31_Heavy':choice(s,t,'自分の1体を破壊して1枚引き、相手にも1体破壊させる？',[...creatures(s,t.p).map(x=>opt(card(x).name,x.uid,creatures(s,1-t.p).length?30-cost(card(x)):-20,x.cardId)),skip()]);break;
 case'g31_OriginalMetal':{
  const gears=opp.battle.filter(x=>effective(x,s).type==='gear'&&api.targetable(s,t.p,1-t.p,x));
  const mana=api.canMoveZone(s,1-t.p,'mana')?opp.mana:[];
  if(gears.length||mana.length)choice(s,t,'相手のクロスギアかマナを1枚、持ち主の墓地に置く？',[
   ...gears.map(x=>opt(card(x).name+'（クロスギア）',{uid:x.uid,zone:'battle'},20,x.cardId)),
   ...mana.map(x=>opt(x.faceDown?'裏向きのマナ':card(x).name+'（マナ）',{uid:x.uid,zone:'mana'},15,x.faceDown?null:x.cardId)),
   skip()]);
  break;
 }
 case'g31_DeathLink':move(s,creatures(s,1-t.p).filter(x=>!String(effective(x,s).race).includes('ゴッド'))
  .map(x=>({player:1-t.p,uid:x.uid,to:'grave',controller:t.p})));break;
 case'g31_RelinkHdm':{
  const [base,other]=t.partners.map(uid=>own.battle.find(x=>x.uid===uid&&!x.sealed&&!x.godLinks?.length));
  if(base&&other&&!api.ignored(s,base)&&!api.ignored(s,other))
   choice(s,t,'龍神ヘヴィと龍神メタルを再びリンクする？',[opt('G・リンクする',true,40,metalId),skip()]);
  else if(s.attack&&t.partners.includes(s.attack.attacker))s.attack=null;
  break;
 }
 case'g31_Metal':choice(s,t,'相手のマナ1枚と、クリーチャーでない場のカード1枚を破壊する？',[opt('使う',true,opp.mana.length||opp.battle.some(x=>!api.isCreature(s,x))?30:0),skip()]);break;
 case'g31_ManaTrash':{const selected=t.selected||[];if(selected.length===t.max||!opp.mana.some(x=>!selected.includes(x.uid))){for(const uid of selected){const x=policyRemove(s,1-t.p,'mana',uid,api);if(x){clear(x,'grave');api.addZone(s,opp,'grave',x);}}break;}choice(s,{...t,selected},'墓地に置く相手のマナを選ぶ',[...opp.mana.filter(x=>!selected.includes(x.uid)).map(x=>opt(card(x).name,x.uid,20,x.cardId)),...(t.optional?[opt('この内容で確定',null,0)]:[])]);break;}
 case'g31_NonCreature':put(s,{...t,op:'g34_PhysicalPick2033',n:1,to:'grave',nonCreature:true,optional:false});break;
 case'g31_Oni':choice(s,t,'手札に戻す自分のシールドを選ぶ',own.shields.map((x,i)=>opt('シールド'+(i+1),x.uid,10)));if(!own.shields.length)put(s,task('g31_OniDiscount',t.p,t.source));break;
 case'g31_OniDiscount':(s.g31Discounts??=[]).push({p:t.p,turn:s.turn,source:t.source});break;
 case'g31_Meteor':{const x=live(s,t),list=x&&!((t.follow825==='destroy'||t.follow825==='castLightFire'||t.follow825==='discardOpponentHand'||t.follow825==='fight'||t.follow825==='shuffleEnemy1739'||t.follow825==='mana2140')&&x.sealed)&&api.layers(x).slice(1);if(list?.length)choice(s,t,'メテオバーン：下のカードを'+(t.kind==='apollo'?'好きな枚数':'1枚')+'墓地に置く？',[...list.map(y=>opt(y.faceDown?'裏向きの進化元':card(y).name,y.uid,t.kind==='apollo'?(t.count?5:30):30,y.faceDown?null:y.cardId)),opt('この内容で進む',null,t.count?20:0)]);else if(t.kind==='apollo'&&t.count)apolloMinus(s,t);break;}
 case'g31_GodRevive':choice(s,t,'龍神ヘヴィか龍神メタルを墓地から出す',own.grave.filter(x=>['龍神ヘヴィ','龍神メタル'].includes(card(x).name)&&api.canEnter(s,t.p,card(x),{origin:'grave',execution:false})).map(x=>opt(card(x).name,x.uid,30,x.cardId)));break;
 case'g31_ApolloShields':{const selected=t.selected||[],n=Math.min(2,opp.shields.length);if(selected.length===n){for(const uid of selected)api.moveShield(s,1-t.p,uid,'grave',{replacement:true});break;}choice(s,{...t,selected},'墓地に置く相手のシールドを2つ選ぶ',opp.shields.filter(x=>!selected.includes(x.uid)).map((x,i)=>opt('シールド'+(opp.shields.indexOf(x)+1),x.uid,20)));break;}
 case'g31_Xeno':{const x=live(s,t);if(x)choice(s,t,'進化フェニックスをこのクリーチャーの上に置く？',[...own.hand.filter(y=>card(y).evolution&&phoenix(card(y))&&cost(card(y))<=7&&api.canEnter(s,t.p,card(y),{origin:'hand',execution:false})).map(y=>opt(card(y).name,y.uid,30+cost(card(y)),y.cardId)),skip()]);break;}
 case'g31_XenoReturn':{const x=own.grave.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);if(x&&own.grave.filter(y=>faces(api.zoneCard(s,t.p,y,'grave')).some(phoenix)).length>=2)choice(s,t,'ゼノバース・ラピアを墓地から手札へ戻す？',[opt('戻す',true,30,x.cardId),skip()]);break;}
 case'g31_XenoEnd':{const x=live(s,t);if(x)move(s,[{player:t.p,uid:x.uid,to:'grave'}]);break;}
 case'g31_Link':{
  const x=own.g31Holding.find(x=>x.uid===t.uid);
  if(x)choice(s,t,'ゴッドをG・リンクして出す？',[...linkOptions(s,t.p,card(x)),skip()]);
  break;
 }
 default:throw Error('未実装のフェニックス効果：'+t.op);
 }return true;}
 function apolloMinus(s,t){for(const x of creatures(s,1-t.p))(x.powerModifiers??=[]).push({amount:-4000*t.count,expires:'end',who:s.active});}
 function chosen(s,t,v){if(central.chosen(s,t,v))return true;if(!t.op.startsWith('g31_'))return false;const own=s.players[t.p];switch(t.op){
 case'g31_ArkingLife':{
  const x=live(s,t),under=x&&!x.sealed&&api.layers(x).slice(1).find(y=>y.uid===v);
  if(under){
   const serial=(under.zoneSerial||0)+1;
   api.moveBattleCard(s,t.p,under.uid,'grave',{controller:t.p});
   put(s,task('g31_ArkingRevive',t.p,t.source,{target:under.uid,serial}));
  }
  break;
 }
 case'g31_MarsOffer':if(v)put(s,task('g31_MarsPick',1-t.p,t.source,{owner:t.p,uid:t.uid,incarnation:t.incarnation,controller:t.p}));break;
 case'g31_MarsPick':{const x=live(s,{...t,p:t.owner}),under=x&&api.layers(x).slice(1).find(y=>y.uid===v);if(under){const serial=(under.zoneSerial||0)+1;api.moveBattleCard(s,t.owner,under.uid,'grave',{controller:t.owner});put(s,task('g31_MarsRevive',t.owner,t.source,{target:under.uid,serial,controller:t.owner}));}break;}

 case'g31_Reduce':{const a=[...t.args];a[4]={...(a[4]||{}),g31Reduction:v};cast(s,t.p,...a);break;}
 case'g31_GRCount2681':if(v!=='cancel'){
  const gr=own.gr||[];if(!Number.isInteger(v)||v<1||v>gr.length)throw Error('超GRの進化元枚数が正しくありません');
  finishBases(s,{...t,selected:gr.slice(0,v).map(x=>x.uid)});
 }break;
 case'g31_Bases':
  if(v==='reset')put(s,{...t,selected:t.options?.g2577RequiredBase?[t.options.g2577RequiredBase]:[]});
  else if(v&&v!=='cancel')put(s,{...t,selected:[...t.selected,v]});
  else if(v!=='cancel')finishBases(s,t);
  break;
 case'g31_ZeroRise':if(v){
  const x=own.grave.find(y=>y.uid===t.uid&&(y.zoneSerial||0)===t.serial);
  if(x&&zeroCanRise(s,t.p,x)){
   remove(own.grave,x.uid);clear(x,'battle');
   enter(s,t.p,x,null,{origin:'grave',execution:false});
  }
 }break;
 case'g31_Sacrifice':put(s,{...t,selected:[...t.selected,v]});break;
 case'g31_Reverse':if(v)put(s,task('mill',t.p,t.source,{n:3}),task('g31_DestroySmall',t.p,t.source));break;
 case'g31_DestroySmall':case'g31_NonCreature':if(v)move(s,[{player:1-t.p,uid:v,to:'grave'}]);break;
 case'g31_RecoverPick':if(v){const x=policyRemove(s,t.p,'grave',v,api);if(x){clear(x,'hand');api.addZone(s,t.p,'hand',x);}}break;
 case'g31_Reload':if(v)put(s,task('discardChosen',t.p,t.source,{n:1,causedBy:t.p,uid:v}),task('draw',t.p,t.source,{n:1}));break;
 case'g31_Mill':if(v)put(s,task('mill',t.p,t.source,{n:3}));break;
 case'g31_Heavy':if(v){
  if(t.source===heavyId)move(s,[{player:t.p,uid:v,to:'grave',controller:t.p}],
   {kind:'g1334HeavySacrifice',player:t.p,source:t.source});
  else{
   put(s,task('draw',t.p,t.source,{n:1}),task('g24_EnemySacrifice',1-t.p,t.source));
   move(s,[{player:t.p,uid:v,to:'grave'}]);
  }
 }break;
 case'g31_OriginalMetal':if(v){
  const x=s.players[1-t.p][v.zone].find(y=>y.uid===v.uid);
  if(!x)break;
  if(v.zone==='battle')move(s,[{player:1-t.p,uid:x.uid,to:'grave',destroy:false,controller:t.p,toOwnerGrave:true}]);
  else{
   const selected=policyRemove(s,1-t.p,'mana',x.uid,api);
   if(selected){api.markCarolFromMana(s,1-t.p,selected);clear(selected,'grave');api.addZone(s,s.players[selected.cardOwner??1-t.p],'grave',selected);}
  }
 }break;
 case'g31_RelinkHdm':{
  const partners=t.partners.map(uid=>own.battle.find(x=>x.uid===uid));
  if(v&&partners.every(Boolean))mergeGods(s,t.p,partners[0],partners.slice(1));
  else if(s.attack&&t.partners.includes(s.attack.attacker))s.attack=null;
  break;
 }
 case'g31_Metal':if(v)put(s,{...t,op:'g34_ExtremeMetalMana2642'});break;
 case'g31_ManaTrash':if(v)put(s,{...t,selected:[...t.selected,v]});else{for(const uid of t.selected){const x=policyRemove(s,1-t.p,'mana',uid,api);if(x){clear(x,'grave');api.addZone(s,s.players[1-t.p],'grave',x);}}}break;
 case'g31_Oni':put(s,task('g31_OniDiscount',t.p,t.source));api.moveShield(s,t.p,v,'hand',{replacement:true,noST:true});break;
 case'g31_Meteor':{
  const x=live(s,t);
  if(!x)break;
  if(t.follow825){
   if(!v)break;
   const replacements=api.stratoReplacements(s,t.p);
   if(replacements.length){
    const options=replacements.map(r=>opt(card(r.cardId).name+'を使う',r.uid,10,r.cardId));
    choice(s,{...t,op:'g31_Meteor825Dest',selected:v},'進化元をかわりにマナに置く？',[...options,skip()],1-t.p);
   }else finishMeteor825(s,t,x,v,'grave');
   break;
  }
  if(v&&detach(s,t.p,x,v)){
   if(t.kind==='apollo')put(s,{...t,count:(t.count||0)+1});
   else if(t.kind==='pluto')put(s,task('mill',t.p,t.source,{n:3}),task('destroyPower',t.p,t.source,{max:'∞'}));
   else put(s,task('g31_GodRevive',t.p,t.source));
  }else if(t.kind==='apollo'&&t.count)apolloMinus(s,t);
  break;
 }
 case'g31_Meteor825Dest':finishMeteor825(s,t,live(s,t),t.selected,v?'mana':'grave');break;
 case'g31_GodRevive':{const x=policyRemove(s,t.p,'grave',v,api);if(x)enter(s,t.p,x,null,{origin:'grave',execution:false});break;}
 case'g31_ApolloShields':put(s,{...t,selected:[...t.selected,v]});break;
 case'g31_Xeno':if(v){const base=live(s,t),x=remove(own.hand,v);if(x&&base){enter(s,t.p,x,base.uid,{origin:'hand',execution:false,g31Force:true});const top=own.battle.find(y=>api.layers(y).some(z=>z.uid===x.uid));if(top)(top.g31EndDeath??=[]).push({turn:s.turn,uid:x.uid,incarnation:x.incarnation||0});}}break;
 case'g31_XenoReturn':if(v){const x=policyRemove(s,t.p,'grave',t.uid,api);if(x){clear(x,'hand');api.addZone(s,t.p,'hand',x);}}break;
 case'g31_GodGate2241':{
  const x=v&&t.refs.some(r=>r.uid===v.uid&&r.serial===v.serial)&&own.deck.find(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial);
  const first=x?{uid:x.uid,incarnation:(x.incarnation||0)+1}:null;
  const follow={...t,op:'g31_GateBottom2241',refs:t.refs.filter(r=>r.uid!==x?.uid),ordered:[],first};
  if(x)put(s,{...t,op:'g34_Put',origin:'deck',target:x.uid},follow);
  else put(s,follow);
  break;
 }
 case'g31_GateBottom2241':if(v)put(s,{...t,ordered:[...t.ordered,v]});break;
 case'g31_GateHand2241':{
  if(!v)break;const x=own.hand.find(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial),root=own.battle.find(x=>!x.sealed&&godParts(x).some(y=>y.uid===t.first.uid&&(y.incarnation||0)===t.first.incarnation));
  if(!x||!root||!linkOptions(s,t.p,card(x)).some(o=>JSON.stringify(o.value)===JSON.stringify(v.partner)&&(o.value?.roots||[o.value].flat()).includes(root.uid)))break;
  cast(s,t.p,x.uid,true,null,0,{g2241Partner:v.partner},'hand',card(t.source).name+'の能力');
  break;
 }
 case'g31_Zephis2239':{
  put(s,task('g34_Shuffle405',t.p,t.source));
  const x=v&&own.deck.find(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial);
  if(!x||!linkOptions(s,t.p,card(x)).some(o=>JSON.stringify(o.value)===JSON.stringify(v.partner))||!api.canEnter(s,t.p,card(x),{origin:'deck',execution:false}))break;
  const moved=policyRemove(s,t.p,'deck',x.uid,api);
  if(moved)enter(s,t.p,moved,null,{origin:'deck',execution:false,g31Linked:true,g31Partner:v.partner});
  break;
 }
 case'g31_YomiFirst2528':{
  const x=v&&own.grave.find(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial);if(!x)break;
  put(s,{...t,op:'g31_YomiLinks2528',refs:[{uid:x.uid,incarnation:(x.incarnation||0)+1}]});
  const moved=policyRemove(s,t.p,'grave',x.uid,api);if(moved)enter(s,t.p,moved,null,{origin:'grave',execution:false});break;
 }
 case'g31_YomiLinks2528':{
  if(!v)break;const x=own.grave.find(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial);if(!x)break;
  const roots=own.battle.filter(x=>!x.sealed&&godParts(x).some(y=>(t.refs||[]).some(r=>r.uid===y.uid&&(y.incarnation||0)===r.incarnation)));
  if(!linkOptions(s,t.p,card(x)).some(o=>JSON.stringify(o.value)===JSON.stringify(v.partner)&&(o.value?.roots||[o.value].flat()).some(uid=>roots.some(r=>r.uid===uid))))break;
  put(s,t);const moved=policyRemove(s,t.p,'grave',x.uid,api);if(moved)enter(s,t.p,moved,null,{origin:'grave',execution:false,g31Linked:true,g31Partner:v.partner});break;
 }
 case'g31_ProjectPick2231':{
  if(!v)break;
  const x=own.grave.find(y=>y.uid===v.uid&&(y.zoneSerial||0)===v.serial);
  if(!x||!linkOptions(s,t.p,card(x)).some(o=>JSON.stringify(o.value)===JSON.stringify(v.partner))||!api.canEnter(s,t.p,card(x),{origin:'grave',execution:false}))break;
  put(s,{...t,refs:t.refs.filter(r=>r.uid!==v.uid)});
  const moved=policyRemove(s,t.p,'grave',x.uid,api);
  if(moved)enter(s,t.p,moved,null,{origin:'grave',execution:false,g31Linked:true,g31Partner:v.partner});break;
 }
 case'g31_Link':{const x=remove(own.g31Holding,t.uid);if(x)enter(s,t.p,x,t.base,{...t.options,g31Linked:true,g31Partner:v});break;}
 default:throw Error('未実装のフェニックス選択：'+t.op);
 }return true;}
 function godCombat(s,p,x,kind){
  if(kind==='linkedAttack'&&!x.godLinks?.length)return false;
  const part=[x,...(x.godLinks||[])].find(y=>card(y.cardId).g1081GodCombat?.[kind]);
  if(!part||api.ignored(s,x))return false;
  const source=part.cardId,defs=card(source).g1081GodCombat[kind];
  api.enqueue(s,p,{uid:x.uid,incarnation:x.incarnation||0,source,effect:'extended',
   task:task('g34_Sequence',p,source,{uid:x.uid,incarnation:x.incarnation||0,defs})});
  return true;
 }
 function linkCandidates(s,p,c){
  const side=c.g31God==='left'?'right':'left';
  return creatures(s,p).filter(x=>{
   const partner=card(x);
   return !x.godLinks?.length&&!api.ignored(s,x)&&
    (!partner.g1334God||c.g2288GaldPartners||['dmex17-033','dmex17-059'].includes(c.id))&&
    (partner.g31God===side||c.g2287NamedPartner===partner.id||c.g2288GaldPartners?.includes(partner.id)||partner.id===deathId&&['dmex17-033','dmex17-059'].includes(c.id))&&
    (!c.g1079GodPartner||c.g1079GodPartner===partner.id)&&
    (!partner.g1079GodPartner||partner.g1079GodPartner===c.id);
  });
 }
 function quadUntap1860(s,p,x){
  if(godParts(x).length!==4||!effective(x,s).g1860QuadUntap||api.ignored(s,x))return;
  const source=(godParts(x).find(y=>card(y.cardId).g1860QuadUntap)||x).cardId;
  api.enqueue(s,p,{uid:x.uid,source,effect:'extended',task:task('g34_Sequence',p,source,{uid:x.uid,incarnation:x.incarnation||0,defs:[{op:'Offer',title:'4神帝をアンタップする？',defs:[{op:'Untap',g191First:true}]}]})});
 }
 function gridOptions1859(s,p,c){
  const rule=c.g1859GodGrid,pool=creatures(s,p).filter(x=>!x.sealed&&!api.ignored(s,x)&&godParts(x).every(y=>card(y).g1859GodGrid)&&godParts(x).some(y=>rule.links.some(l=>l.name===card(y.cardId).name)));
  const valid=rows=>{const slots=[rule.position,...rows.flatMap(x=>godParts(x).map(y=>card(y).g1859GodGrid.position))].map(x=>x.join(','));return new Set(slots).size===slots.length;},out=[];
  function visit(i,chosen){if(i===pool.length){if(chosen.length&&valid(chosen))out.push(opt(chosen.map(x=>card(x).name).join('と')+'とリンク',chosen.length===1?chosen[0].uid:chosen.map(x=>x.uid),40+chosen.length,chosen[0].cardId));return;}visit(i+1,chosen);if(valid([...chosen,pool[i]]))visit(i+1,[...chosen,pool[i]]);}
  visit(0,[]);return out;
 }
 function orderedChain2229(x){const parts=godParts(x),order=x.g2229GodOrder;return order?.length===parts.length&&order.every(uid=>parts.some(y=>y.uid===uid))?order.map(uid=>parts.find(y=>y.uid===uid)):parts;}
 function chainOptions2229(s,p,c){
  const rule=c.g2229GodChain,at=y=>card(y.cardId).g2229GodChain.index;
  const pool=creatures(s,p).filter(x=>!x.sealed&&!api.ignored(s,x)&&godParts(x).every(y=>card(y.cardId).g2229GodChain?.family===rule.family)&&!godParts(x).some(y=>at(y)===rule.index));
  const valid=rows=>{const slots=[rule.index,...rows.flatMap(x=>godParts(x).map(at))];return new Set(slots).size===slots.length;};
  const left=pool.filter(x=>(at(orderedChain2229(x).at(-1))+1)%rule.size===rule.index),right=pool.filter(x=>(rule.index+1)%rule.size===at(orderedChain2229(x)[0]));
  const out=[];
  for(const x of left)out.push(opt(card(x).name+'の右側にリンク',{roots:[x.uid],order:[...orderedChain2229(x).map(y=>y.uid),null]},40,x.cardId));
  for(const x of right)out.push(opt(card(x).name+'の左側にリンク',{roots:[x.uid],order:[null,...orderedChain2229(x).map(y=>y.uid)]},40,x.cardId));
  for(const a of left)for(const b of right)if(a!==b&&valid([a,b]))out.push(opt(card(a).name+'と'+card(b).name+'の間にリンク',{roots:[a.uid,b.uid],order:[...orderedChain2229(a).map(y=>y.uid),null,...orderedChain2229(b).map(y=>y.uid)]},60,a.cardId));
  return out;
 }
 function romanovOptions2502(s,p,c){
  const index=romanovIndex2502(c),pool=creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&!api.ignored(s,x)&&godParts(x).every(y=>romanovIndex2502(card(y.cardId))!==null)&&!godParts(x).some(y=>romanovIndex2502(card(y.cardId))===index)),out=[];
  function visit(i,chosen){
   if(i<pool.length){visit(i+1,chosen);if(chosen.length<2)visit(i+1,[...chosen,pool[i]]);return;}
   if(!chosen.length)return;
   const groups=chosen.map(x=>godParts(x).map(y=>romanovIndex2502(card(y.cardId)))),left=groups.filter(xs=>xs.every(i=>i<index)),right=groups.filter(xs=>xs.every(i=>i>index));
   if(chosen.length>1&&(left.length!==1||right.length!==1))return;
   const parts=[...chosen.flatMap(godParts),{uid:null,cardId:c.id}],order=romanovOrder2502(parts,card);
   if(order)out.push(opt(chosen.map(x=>card(x).name).join('と')+'とG・リンク',{roots:chosen.map(x=>x.uid),order},40+chosen.length,chosen[0].cardId));
  }
  visit(0,[]);return out;
 }
 function linkOptions(s,p,c,legacy=false){
  if(!legacy){const normal=linkOptions(s,p,c,true),extra=central.options(s,p,c);return [...normal,...extra.filter(o=>!normal.some(n=>JSON.stringify(n.value)===JSON.stringify(o.value)))];}
  if(c.g2502Romanov!==undefined)return romanovOptions2502(s,p,c);
  if(c.g2229GodChain)return chainOptions2229(s,p,c);
  if(c.g1859GodGrid)return gridOptions1859(s,p,c);
  const offer=x=>opt(card(x).name+'とリンク',x.uid,40,x.cardId);
  const pool=creatures(s,p).filter(x=>!api.ignored(s,x)&&!x.sealed);
  const single=x=>!x.godLinks?.length;
  const slot=(x,side)=>godParts(x).some(y=>card(y).g31God===side);
  const openDeathSlot=side=>pool.filter(x=>(hasGod(x,deathId)||[heavyId,metalId].includes(c.id)&&godParts(x).some(y=>card(y.cardId).g2506TriMiddle))&&!slot(x,side));
  const extreme=c.g2288GaldPartners||['dmex17-033','dmex17-059'].includes(c.id);
  if(!c.g1334God){
   const normal=linkCandidates(s,p,c);
   if(c.g2642OmgLeft){const named=pool.filter(x=>x.godLinks?.length&&godParts(x).every(part=>c.g2288GaldPartners.includes(card(part.cardId).id)));return [...normal.map(offer),...named.map(x=>opt(card(x).name+'の左側にリンク',{roots:[x.uid],order:[null,...orderedChain2229(x).map(y=>y.uid)]},40,x.cardId))];}
   const linked=extreme?openDeathSlot(c.g31God).filter(x=>!single(x)):[];
   return [...normal,...linked].map(offer);
  }
  const wings=c.g2506TriMiddle?{left:[heavyId],right:[metalId]}:{left:[heavyId,'dmex17-033'],right:[metalId,'dmex17-059']};
  const isWing=(x,side)=>single(x)&&wings[side].includes(card(x).id);
  if(c.id!==deathId&&!c.g2506TriMiddle){
   const side=c.g31God,opposite=side==='left'?'right':'left';
   return [...pool.filter(x=>isWing(x,opposite)),...openDeathSlot(side)].map(offer);
  }
  const heavies=pool.filter(x=>isWing(x,'left')),metals=pool.filter(x=>isWing(x,'right'));
  const between=pool.filter(x=>godParts(x).length===2&&
   Object.values(wings).every(ids=>ids.some(id=>hasGod(x,id))));
  return [...heavies.map(offer),...metals.map(offer),...between.map(offer),
   ...heavies.flatMap(h=>metals.map(m=>opt(card(h).name+'と'+card(m).name+'の間にリンク',[h.uid,m.uid],60,deathId)))];
 }
 function mergeGods(s,p,base,others,entrant=null){
  const own=s.players[p];
  for(const x of others){
   base.tapped||=x.tapped;
   remove(own.battle,x.uid);
   if(entrant&&x!==entrant)api.inherit(s,x,base);
   if(s.attack)for(const key of ['attacker','target','blockUid'])if(s.attack[key]===x.uid)s.attack[key]=base.uid;
   (base.godLinks??=[]).push(...godParts(x));
   delete x.godLinks;
  }
  return base;
 }
 return{run,chosen,complex,bases,beginCast,beginPut,attach,godCombat,quadUntap1860,
  unlinkSelected2506(s,p,uid,source){
   const roots=creatures(s,p),root=roots.find(x=>x.uid===uid&&!x.sealed&&x.godLinks?.length);
   if(!root)return false;
   const selected=new Set(godParts(root).map(x=>x.uid));
   const edges=roots.flatMap(x=>godEdges2285(x,card)).filter(e=>!e.some(uid=>selected.has(uid)));
   central.apply(s,p,{cardId:source},{edges,addedEdges:[],orders:roots.filter(x=>x.g2229GodOrder).map(x=>x.g2229GodOrder)});return true;
  },
  unlinkAll2485(s,p,source){if(creatures(s,p).some(x=>!x.sealed&&!x.faceDown&&x.godLinks?.length))central.apply(s,p,{cardId:source},{edges:[],addedEdges:[],orders:[]});},
  beginSasage(s,p,payment){put(s,task('g31_Bases',p,payment.targetCard,{uid:payment.target,mode:'sasage',payment,selected:[]}));},
  hasChosenBases(s,p,c,ids,options){return Array.isArray(ids)&&completions(s,p,c,ids,options);},
  exLifeLeft(s,p){
   for(const x of creatures(s,p))if(card(x).g1336ArkingLife&&!x.sealed&&!x.faceDown&&
    !s.g20LeavingUids?.includes(x.uid)&&effective(x,s).g1336ArkingLife)on(s,p,x,'ArkingLife');
  },
 splitDeath(s,p,out,remaining){
  if(card(out).g1859GodGrid&&remaining.length===2&&remaining.every(y=>card(y).g1859GodGrid)){const[a,b]=remaining.map(y=>card(y).g1859GodGrid.position);if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1)return false;if(s.attack&&[out,...remaining].some(y=>s.attack.attacker===y.uid))s.attack=null;return true;}
  if(card(out).id!==deathId||remaining.length!==2)return false;
  const metal=remaining.find(x=>card(x).id===metalId);
  if(metal&&remaining.some(x=>card(x).id===heavyId))on(s,p,metal,'RelinkHdm',{partners:remaining.map(x=>x.uid)});
  else if(s.attack&&[out,...remaining].some(x=>s.attack.attacker===x.uid))s.attack=null;
  return true;
 },
 beginPayment(s,p,args){const x=s.players[p][args[5]].find(x=>x.uid===args[0]),c=x&&faces(card(x))[args[3]];if(args[1]||args[4]!==null||c?.type!=='creature'||!colors(c).some(x=>['闇','火'].includes(x))||!(s.g31Discounts||[]).some(x=>x.p===p&&x.turn===s.turn)||creatures(s,1-p).some(x=>effective(x,s).noCostReduction))return false;put(s,task('g31_Reduce',p,c.id,{args}));return true;},
 beginLink(s,p,x,base,options){if(central.begin(s,p,x,base,options))return true;if(!card(x).g31God||options.g31Linked||!linkOptions(s,p,card(x)).length)return false;(s.players[p].g31Holding??=[]).push(x);put(s,task('g31_Link',p,x.cardId,{uid:x.uid,base,options}));return true;},
 link(s,p,x,options){
  if(options.g2285Plan)return central.apply(s,p,x,options.g2285Plan);
  if(!options.g31Partner)return x;
  const own=s.players[p],chain=options.g31Partner?.roots?options.g31Partner:null,ids=chain?chain.roots:[options.g31Partner].flat();
  const [base,...others]=ids.map(uid=>own.battle.find(y=>y.uid===uid));
  if(!base||others.some(y=>!y))return x;
  const originalLink=!!chain||card(x).g1334God||hasGod(base,deathId)||card(base).g1334God||card(x).g1859GodGrid;
  if(base.godLinks?.length&&!originalLink)return x;
  if(originalLink){
   const names=[base,...others,x].map(y=>card(y).name);
   mergeGods(s,p,base,[...others,x],x);
   if(godParts(base).some(part=>card(part.cardId).g2506TriMiddle))base.g2285GodEdges=godEdges2285({...base,g2285GodEdges:undefined},card);
   if(chain){for(const part of godParts(base))delete part.g2229GodOrder;base.g2229GodOrder=chain.order.map(uid=>uid??x.uid);}
   api.log(s,p,'godLink',names.join('と')+'をG・リンク',{cardId:x.cardId});
   if(completeHdm(base)&&!api.ignored(s,base))on(s,p,godParts(base).find(y=>card(y).id===deathId),'DeathLink');
  }else{
   remove(own.battle,x.uid);
   base.godLinks=[x];
   api.log(s,p,'godLink',card(base.cardId).name+'と'+card(x).name+'をG・リンク',{cardId:x.cardId});
  }
  if((card(x).g1859GodGrid||godParts(base).some(part=>card(part).g1874GodLink))&&!api.selfStopped(s,p)&&!api.ignored(s,base))for(const part of godParts(base)){const defs=(card(part).g1859LinkTasks||card(part).g1874GodLink)?.filter(d=>(!d.g1965QuadLink||godParts(base).length===4)&&(!d.g2336TripleLink||godParts(base).length===3));if(defs?.length)api.enqueue(s,p,{uid:base.uid,source:part.cardId,effect:'extended',task:task('g34_Sequence',p,part.cardId,{uid:base.uid,incarnation:base.incarnation||0,defs})});}
  return base;
 },
 effect(s,p,c,uid,entry){if(!c.effect?.startsWith('phoenix'))return false;put(s,task('g31_'+c.effect.slice(7),p,c.id,{uid,incarnation:entry?.incarnation||0}));return true;},
 attack(s,p,x){if(api.selfStopped(s,p))return;godCombat(s,p,x,'linkedAttack');quadUntap1860(s,p,x);const c=effective(x,s);if(c.g213Mars)on(s,p,x,'MarsOffer');if(c.g31Apollo)on(s,p,x,'Meteor',{kind:'apollo',count:0});if(c.g31Pluto)on(s,p,x,'Meteor',{kind:'pluto'});if(c.g31Destroy)on(s,p,x,'Meteor',{kind:'destroy'});if(c.g825Meteor)for(const follow825 of c.g2140MeteorModes||[c.g825Meteor])on(s,p,x,'Meteor',{follow825});},
 snapshot(s,rows){return rows.map(r=>{const x=s.players[r.player].battle.find(x=>x.uid===r.uid);return{p:r.player,uid:r.uid,c:x&&effective(x,s)};});},
 leaving(s,p,x,snapshot,to,destroy){const c=snapshot?.find(r=>r.p===p&&r.uid===x.uid)?.c||effective(x,s);if(c.g31King)api.enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('discard',1-p,x.cardId,{n:1,all:true,causedBy:p})});if(c.g31Zero)api.enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g31_ZeroLeave',p,x.cardId)});if(c.g31Fel&&to==='grave'&&destroy&&!s.g31ExtraTurn)api.enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g5ExtraTurn',p,x.cardId)});},
 start(s,p){return s.players[p].grave.filter(x=>card(x).g31Xeno||card(x).g31ZeroRise).map(x=>({uid:x.uid,source:x.cardId,effect:'extended',task:task(card(x).g31ZeroRise?'g31_ZeroRise':'g31_XenoReturn',p,x.cardId,{uid:x.uid,serial:x.zoneSerial||0})}));},
 end(s){return s.players.flatMap((own,p)=>own.battle.flatMap(x=>(x.g31EndDeath||[]).filter(e=>e.turn===s.turn).map(e=>({player:p,uid:x.uid,source:x.cardId,effect:'extended',task:task('g31_XenoEnd',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,turn:e.turn})}))));},
 selected(s,p,a,d){const value=a.kind==='extended'?d?.choices?.[a.choice]?.value:null,ids=new Set([...(a.targets||[]).map(t=>t.uid),...(['effect','fight','dragonTap'].includes(a.kind)?[a.target||a.uid]:[]),...(typeof value==='string'?[value]:value?.uid?[value.uid]:[])]);for(const x of s.players[1-p].battle)if(ids.has(x.uid)&&effective(x,s).g31Apollo)on(s,1-p,x,'ApolloShields');},
 discount(s,p,c){return c.type==='creature'&&colors(c).some(x=>['闇','火'].includes(x))?(c.g31Reduction??(s.g31Discounts||[]).filter(x=>x.p===p&&x.turn===s.turn).length*4):0;},
 summoned(s,p,x){if(colors(card(x)).some(c=>['闇','火'].includes(c)))s.g31Discounts=(s.g31Discounts||[]).filter(d=>d.p!==p||d.turn!==s.turn);},
 forceActions(s,p,out){const linked=creatures(s,1-p).filter(x=>x.godLinks?.length&&effective(x,s).g31GodHeavy);const forced=new Set(out.filter(a=>a.kind==='attack'&&linked.some(x=>a.target===x.uid)).map(a=>a.uid));return forced.size?forceAttackTargets(s,p,out,api).filter(a=>a.kind!=='endTurn'):out;},
 mainActions(s,p){const own=s.players[p],n=[...own.mana,...own.battle].filter(x=>/シノビ|フェニックス/.test(String(api.zoneCard(s,p,x).race))).length;const mars=marsActions(s,p);if(n<5)return mars;return [...mars,...own.hand.filter(x=>card(x).g31Pluto&&bases(s,p,card(x)).length&&api.canCast(s,p,card(x))&&api.canEnter(s,p,card(x))&&api.canPay(s,p,{...card(x),cost:2,fixedPayment:true,civilizations:['闇','闇'],printedCost:4})).map(x=>({kind:'play',uid:x.uid,cardId:x.cardId,cost:2,alternative:'phoenixPluto',label:card(x).name+'を闇2マナで召喚'}))];},
 alternative(s,p,a){if(a.alternative==='phoenixMars'){cast(s,p,a.uid,false,null,0,{cost:3,printedCost:5,civilizations:['火']},'hand','代替コスト');return;}cast(s,p,a.uid,false,null,0,{cost:2,civilizations:['闇','闇'],fixedPayment:true},'hand','代替コスト');},
 };
}
