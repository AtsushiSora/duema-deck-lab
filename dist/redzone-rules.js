import {gameOutcome} from './game-outcome.js';
// No.23: invasion declarations, sealed cards and the public extra-dimensional zone.
export function createRedzoneRules(api){
 const {card,cost,colors,effective,power,creatures,put,task,choice,opt,skip,remove,clear,move,draw,enqueue,log,targetOptions}=api;
 const on=(s,p,x,op,more={})=>enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task(op,p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,...more})});
 const live=(s,t)=>s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0)&&!x.sealed);
 const matches=(s,a,c)=>api.isCreature(s,a)&&(!c.invasion.multicolor||colors(effective(a,s)).length>1)&&(c.invasion.minPower===undefined||power(a,true,s)>=c.invasion.minPower)&&(!c.invasion.nameIncludes||[effective(a,s).name,...(effective(a,s).additionalNames||[])].some(name=>name.includes(c.invasion.nameIncludes)))&&(!c.invasion.evolution||api.isEvolution(a))&&(c.invasion.anyCreature||(c.invasion.categories||['コマンド']).some(q=>String(effective(a,s).race).includes(q)))&&cost(effective(a,s))>=(c.invasion.min||0)&&(c.invasion.exactCost===undefined||cost(effective(a,s))===c.invasion.exactCost)&&(c.invasion.anyColor||colors(effective(a,s)).some(v=>c.invasion.colors.includes(v)));
 function psychicAttacker2498(s,attacker,rule){return !!rule&&!attacker.psychic&&String(attacker.race).includes('コマンド')&&colors(attacker).includes(rule.color||'光')&&cost(attacker)>=(rule.min||0);}
 function psychicInvasion1349(s,t){
  const own=s.players[t.p];
  const x=own.extra.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
  const attacker=own.battle.find(x=>x.uid===s.attack?.attacker&&!x.sealed);
  if(!x||!attacker||!api.allLayers(attacker).some(y=>y.uid===t.attacker&&
   (y.incarnation||0)===t.attackerIncarnation&&(y.zoneSerial||0)===t.attackerSerial))return null;
  const c=card(x.cardId);
  if(!c.g1349PsychicInvasion||!api.canEnter(s,t.p,c,{origin:'extra',execution:false})||
   !api.evolutionBases(s,t.p,c).includes(attacker))return null;
  return {x,attacker};
 }
 const handRows=(s,p,flag,kind)=>s.players[p].hand.filter(x=>card(x)[flag]).map(x=>({uid:x.uid,source:x.cardId,origin:'hand',serial:x.zoneSerial||0,kind}));
 const declarationTasks={bal:'g23_BalWait',invade:'g23_Invade',ct:'g23_CT',psychic2331:'g23_PsychicChance2331',anyaku2335:'g23_Anyaku2335'};
 const anyaku2335=(s,t)=>{const x=s.players[t.p].hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);return x&&!api.handAbilityIgnored(s,x)&&api.canMoveZone(s,t.p,'hand')&&['闇','火'].every(c=>s.players[t.p].mana.some(y=>api.manaColors(card(y),s,t.p).includes(c)))?x:null;};
 const pandoraPayment2331=(c,origin)=>({cost:c.pandora?.cost??2,civilizations:c.pandora?.civilizations??['水','火'],fixedPayment:true,summonOrigin:origin});
 function declaredCT(s,t){
  if((s.players[t.p].drawsThisTurn||0)<7||s.g790CTEntered?.[t.p]===s.turn)return null;
  return s.players[t.p].hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial&&api.canEnter(s,t.p,card(x),{origin:'hand',execution:false}));
 }
 function inherit(s,a,b){for(const k of['tapped','entered','buff','unblocked','tapLocks','buffSources','unblockSpellCost','powerModifiers','skipUntap','gospelSpeed','g19Protected','g19Blocker','justDiverActive'])if(a[k]!==undefined)b[k]=structuredClone(a[k]);api.inherit(s,a,b);}
 function invade(s,t){const own=s.players[t.p],x=own[t.origin].find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial),a=own.battle.find(x=>x.uid===s.attack?.attacker&&!x.sealed);if(!x||!a||x===a||!matches(s,a,card(x))||!api.evolutionBases(s,t.p,card(x)).some(x=>x.uid===a.uid))return;if(t.origin==='battle'){
  const index=own.battle.indexOf(x),[base,...rest]=x.under||[];if(base){api.underCardsLeft(s,t.p,x,1);if(rest.length)(base.under??=[]).push(...rest);inherit(s,x,base);own.battle[index]=base;}else own.battle.splice(index,1);delete x.under;remove(own.battle,a.uid);x.under=[a];inherit(s,a,x);own.battle.push(x);s.attack.attacker=x.uid;api.gearCleanup(s);api.evolutionPlaced849(s,t.p,x);
 }else if(api.canEnter(s,t.p,card(x),{origin:t.origin,execution:false})){remove(own[t.origin],x.uid);api.enter(s,t.p,x,a.uid,{origin:t.origin,execution:false});}log(s,t.p,'invasion',card(x).name+'を侵略で重ねる',{cardId:x.cardId});}
 function run(s,t){if(!t.op.startsWith('g23_'))return false;const own=s.players[t.p];switch(t.op){
 case'g23_PsychicInvasion1349':
  if(psychicInvasion1349(s,t))choice(s,t,'P侵略で攻撃中のクリーチャーに重ねる？',[opt('重ねる',true,45,t.source),skip()]);
  break;
 case'g23_Declare':{
  const row=t.remaining[0];
  if(!row){
   for(const r of t.declared)enqueue(s,t.p,{uid:r.uid,source:r.source,effect:'extended',task:task(declarationTasks[r.kind],t.p,r.source,r)});
   break;
  }
  const x=own[row.origin].find(x=>x.uid===row.uid&&(x.zoneSerial||0)===row.serial&&!x.sealed);
  if(!x){put(s,{...t,remaining:t.remaining.slice(1)});break;}
  let score=row.kind==='invade'?45:35;
  if(row.kind==='ct'&&((own.drawsThisTurn||0)<4||s.g790CTEntered?.[t.p]===s.turn))score=-1;
  const zone={hand:'手札',grave:'墓地',battle:'場',extra:'超次元'}[row.origin];
  choice(s,t,card(row.source).name+'（'+zone+'）を使用宣言しますか？',[opt('宣言する',true,score,row.source),skip()]);
  break;
 }
 case'g23_PsychicChance2331':{
  const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
  if(x&&!api.handAbilityIgnored(s,x)&&api.canMoveZone(s,t.p,'hand'))choice(s,t,'宣言したサイキック・チャンスで超次元ゾーンに置く？',[opt('超次元ゾーンに置く',true,12,t.source),skip()]);
  break;
 }
 case'g23_Anyaku2335':if(anyaku2335(s,t))choice(s,t,'宣言したアンヤク夜叉を公開し、山札の下に置きますか？',[opt('公開して山札の下に置く',true,creatures(s,1-t.p).some(x=>api.power(x,false,s)<=3000)?12:-1,t.source),skip()]);break;
 case'g23_Invade':{const x=own[t.origin].find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial&&!x.sealed),a=own.battle.find(x=>x.uid===s.attack?.attacker&&!x.sealed);if(x&&a&&x!==a&&matches(s,a,card(x))&&api.evolutionBases(s,t.p,card(x)).some(x=>x.uid===a.uid)&&(t.origin==='battle'||api.canEnter(s,t.p,card(x),{origin:t.origin,execution:false})))choice(s,t,'宣言した侵略を実行しますか？',[opt('攻撃中のクリーチャーに重ねる',true,45,t.source),skip()]);break;}
 case'g23_Black':{const list=creatures(s,1-t.p);if(list.length){const min=Math.min(...list.map(x=>power(x,x.uid===s.attack?.attacker,s)));api.seal(s,1-t.p,list.filter(x=>power(x,x.uid===s.attack?.attacker,s)===min).map(x=>x.uid));}break;}
 case'g23_Max':{const list=creatures(s,1-t.p);if(list.length){const max=Math.max(...list.map(x=>power(x,x.uid===s.attack?.attacker,s)));move(s,list.filter(x=>power(x,x.uid===s.attack?.attacker,s)===max).map(x=>({player:1-t.p,uid:x.uid,to:'grave'})));}break;}
 case'g23_Unseal':{const list=(own.seals||[]).filter(y=>api.mayMoveSeal(s,t.p,y)&&own.battle.some(x=>x.uid===y.sealOf&&colors(card(x.cardId)).some(c=>t.colors.includes(c))));choice(s,t,'コマンド登場：外す封印を1つ選ぶ',list.map(y=>{const x=own.battle.find(x=>x.uid===y.sealOf),c=card(x.cardId);return opt(c.name+'の封印を外す',y.uid,20+cost(c),c.id);}));break;}
 case'g23_FEnd':{const x=live(s,t);if(x){api.untap(s,t.p,x);move(s,[{player:t.p,uid:x.uid,to:'grave',destroy:true,cardOnly:true}]);}break;}
 case'g23_Purin':{const x=live(s,t);if(x&&api.canLeave(s,t.p,x))choice(s,t,'プリンを超次元ゾーンに置き、別のエイリアンを出しますか？',[opt('超次元ゾーンへ置く',true,(own.extra||[]).some(y=>String(card(y).race).includes('エイリアン')&&!card(y).redPurin)?30:-10),skip()]);break;}
 case'g23_PurinAfter':if((own.extra||[]).some(x=>x.uid===t.uid&&(x.zoneSerial||0)===(t.serial||0)+1))put(s,task('g23_Alien',t.p,t.source));break;
 case'g23_Alien':{
  const list=(own.extra||[]).flatMap(x=>card(x).g1085Back?.g464OnceSummon?.execution?[x,{...x,g1085Awakened:true}]:[x]);
  const eligible=list.filter(x=>{
   const c=card(x);
   return c.type==='creature'&&String(c.race).includes('エイリアン')&&!c.redPurin&&
    api.canEnter(s,t.p,c,{origin:'extra',execution:false})&&(!c.evolution||api.evolutionBases(s,t.p,c).length);
  });
  choice(s,t,'超次元から出すエイリアンを選ぶ',eligible.map(x=>{
   const c=card(x);
   return opt(c.name,x.g1085Awakened?{uid:x.uid,g1104Back:true}:x.uid,20+cost(c),x.cardId);
  }));
  break;
 }
 case'g23_Circle':put(s,task('discard',t.p,t.source,{n:1,causedBy:t.p}),task('g23_DrawUpTo',t.p,t.source),task('discard',t.p,t.source,{n:1,causedBy:t.p}));break;
 case'g23_DrawUpTo':choice(s,t,'引く枚数を選ぶ（3枚まで）',[0,1,2,3].map(n=>opt(n+'枚引く',n,own.deck.length>n?n*10:-100)));break;
 case'g23_Royal':put(s,task('draw',t.p,t.source,{n:2}),task('discard',t.p,t.source,{n:1,causedBy:t.p}));break;
 case'g23_CircleMana':{const x=own.mana.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);if(x&&!api.cannotUntapSpellMana(s,x))x.tapped=false;break;}
 case'g23_Gareck':if(t.n>0)choice(s,t,'ガレック：効果を選ぶ（残り'+t.n+'回）',[opt('相手1体のパワーを−3000','minus',creatures(s,1-t.p).length?20:-10),opt('上3枚を墓地へ','mill',own.deck.length>6?10:-100),opt('墓地からコスト3以下を出す','revive',own.grave.some(x=>card(x).type==='creature'&&cost(card(x))<=3)?30:-10)]);break;
 case'g23_Minus':choice(s,t,'パワーを−3000する相手を選ぶ',targetOptions(s,t.p,creatures(s,1-t.p)));break;
 case'g23_CT':{const x=declaredCT(s,t);if(x)choice(s,t,'宣言した爆裂英雄 C・T・７を手札から出しますか？',[opt('手札から出す',true,40,x.cardId),skip()]);break;}
 case'g23_BalWait':if(own.hand.some(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial))(s.g23After??=[]).push(t);break;
 case'g23_BalPut':{const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);if(x&&s.g23BalEntered?.[t.p]!==s.turn&&api.canEnter(s,t.p,card(x),{origin:'hand',execution:false}))choice(s,t,'攻撃の後：宣言したバルチュリスを出しますか？',[opt('手札から出す',true,40,x.cardId),skip()]);break;}
 default:throw Error('未実装のレッドゾーン効果：'+t.op);
 }return true;}
 function chosen(s,t,v){if(!t.op.startsWith('g23_'))return false;const own=s.players[t.p];switch(t.op){
 case'g23_PsychicInvasion1349':{
  const pending=v&&psychicInvasion1349(s,t);
  if(!pending)break;
  const {x,attacker}=pending;
  remove(own.extra,x.uid);delete x.g1085Awakened;
  api.enter(s,t.p,x,attacker.uid,{origin:'extra',execution:false});
  break;
 }
 case'g23_Declare':{const row=t.remaining[0];if(v)log(s,t.p,'redDeclare',card(row.source).name+'を使用宣言',{cardId:row.source});put(s,{...t,remaining:t.remaining.slice(1),declared:v?[...t.declared,row]:t.declared});break;}
 case'g23_PsychicChance2331':if(v){
  const x=own.hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
  if(!x||api.handAbilityIgnored(s,x)||!api.canMoveZone(s,t.p,'hand'))break;
  remove(own.hand,x.uid);clear(x,'extra');api.addZone(s,t.p,'extra',x);
  const attacker=own.battle.find(x=>!x.sealed&&api.isCreature(s,x)&&api.allLayers(x).some(y=>y.uid===t.attacker.uid&&(y.incarnation||0)===t.attacker.incarnation));
  if(attacker)(attacker.powerModifiers??=[]).push({amount:4000,expires:'end',who:s.active});
  log(s,t.p,'psychicChance',card(x).name+'を超次元ゾーンへ置いた'+(attacker?'：攻撃クリーチャーのパワー+4000':''),{cardId:x.cardId});
 }break;
 case'g23_Invade':if(v)invade(s,t);break;
 case'g23_Anyaku2335':if(v){
  const x=anyaku2335(s,t);if(!x)break;
  remove(own.hand,x.uid);clear(x,'deck');api.addZone(s,t.p,'deck',x);
  log(s,t.p,'reveal',card(x).name+'を手札から公開して山札の下へ置いた',{cardId:x.cardId});
  put(s,task('g34_Target',t.p,t.source,{to:'grave',filter:{creature:true,maxPower:3000,g199Power:true}}));
 }break;
 case'g23_Unseal':api.moveSeal(s,t.p,v,'grave');break;
 case'g23_Purin':if(v){const x=live(s,t),serial=x.zoneSerial||0;put(s,task('g23_PurinAfter',t.p,t.source,{uid:x.uid,serial}));move(s,[{player:t.p,uid:x.uid,to:'extra',destroy:false}]);}break;
 case'g23_Alien':
  if(v.g1104Back)put(s,task('g34_Put',t.p,t.source,{origin:'extra',target:v.uid,g1104Back:true}));
  else put(s,task('putCreature',t.p,t.source,{origin:'extra',uid:v}));
  break;
 case'g23_DrawUpTo':draw(s,t.p,v);break;
 case'g23_Gareck':put(s,...(v==='minus'?[task('g23_Minus',t.p,t.source)]:v==='mill'?[task('mill',t.p,t.source,{n:3})]:[task('revive',t.p,t.source,{max:3,optional:false})]),{...t,n:t.n-1});break;
 case'g23_Minus':{const x=s.players[1-t.p].battle.find(x=>x.uid===v);if(x)(x.powerModifiers??=[]).push({amount:-3000,expires:'end',who:s.active});break;}
 case'g23_BalPut':if(v)put(s,task('putCreature',t.p,t.source,{origin:'hand',uid:t.uid}));break;
 case'g23_CT':if(v&&declaredCT(s,t))put(s,task('putCreature',t.p,t.source,{origin:'hand',uid:t.uid}));break;
 default:throw Error('未実装のレッドゾーン選択：'+t.op);
 }return true;}
 return {run,chosen,
 effect(s,p,c,uid,entry){const op={redBlack:'g23_Black',redMax:'g23_Max',redRoyal:'g23_Royal',redCircle:'g23_Circle',redGareck:'g23_Gareck'}[c.effect];if(c.effect==='redClock'){api.skipTurn(s,p,c.id);return true;}if(!op)return false;put(s,task(op,p,c.id,{uid,...(op==='g23_Gareck'?{n:3}:{})}));return true;},
 manaTap(s,p){return s.leaving?.snapshot?.redzone?.manaTap?.[p]??creatures(s,1-p).some(x=>effective(x,s).opponentManaTap);},
 snapshot(s){return {manaTap:[0,1].map(p=>creatures(s,1-p).some(x=>effective(x,s).opponentManaTap)),royals:[0,1].flatMap(p=>creatures(s,p).filter(x=>effective(x,s).pandora).map(x=>x.uid))};},
 extraAdded(s,p,all){for(const x of all){
  const defs=card(x).g2331ExtraTasks;
  if(defs)enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Sequence',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,defs})});
  else if(s.leaving?s.leaving.snapshot?.redzone?.royals.includes(x.uid):card(x).pandora)on(s,p,x,'g23_Royal');
 }},
 command(s,p,x){if(x.sealed||x.faceDown||!(api.isCreature(s,x)||['gear','seed','field','aura','duelist'].includes(card(x).type))||!String(effective(x,s).race).includes('コマンド'))return;const cs=colors(effective(x,s));if((s.players[p].seals||[]).some(y=>api.mayMoveSeal(s,p,y)&&s.players[p].battle.some(z=>z.uid===y.sealOf&&colors(card(z.cardId)).some(c=>cs.includes(c)))))put(s,task('g23_Unseal',p,x.cardId,{colors:cs}));},
 handMana(s,p,x){if(card(x).redCircleMana)on(s,p,x,'g23_CircleMana',{serial:x.zoneSerial||0});},
 start(s,p){return creatures(s,p).filter(x=>effective(x,s).redPurin).map(x=>({uid:x.uid,source:x.cardId,effect:'extended',task:task('g23_Purin',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0})}));},
 psychicInvasions1349(s,p,a){
  const attacker=effective(a,s);
  for(const x of s.players[p].extra)if(psychicAttacker2498(s,attacker,card(x.cardId).g1349PsychicInvasion))enqueue(s,p,{
   uid:x.uid,source:x.cardId,effect:'extended',label:'P侵略',task:task('g23_PsychicInvasion1349',p,x.cardId,{
    uid:x.uid,attacker:a.uid,attackerIncarnation:a.incarnation||0,attackerSerial:a.zoneSerial||0,serial:x.zoneSerial||0
   })
  });
 },
 attackStart(s,p,a){const old=s.g23Attacks?.[p],count=old?.turn===s.turn?old.count+1:1;(s.g23Attacks??=[null,null])[p]={turn:s.turn,count};const rows=['hand','grave','battle','extra','mana'].flatMap(origin=>s.players[p][origin].filter(x=>x.uid!==a.uid&&!x.sealed&&card(x).invasion?.origins.includes(origin)&&matches(s,a,card(x))).map(x=>({uid:x.uid,source:x.cardId,origin,serial:x.zoneSerial||0,kind:'invade'})));if(count===2&&s.g23BalEntered?.[p]!==s.turn)rows.push(...handRows(s,p,'balchuris','bal'));rows.push(...handRows(s,p,'g790AttackDeclare','ct'));if(colors(effective(a,s)).includes('自然'))rows.push(...handRows(s,p,'g2331PsychicChance','psychic2331').filter(r=>!api.handAbilityIgnored(s,s.players[p].hand.find(x=>x.uid===r.uid))).map(r=>({...r,attacker:{uid:a.uid,incarnation:a.incarnation||0}})));rows.push(...handRows(s,p,'g2335Anyaku','anyaku2335').filter(r=>!api.handAbilityIgnored(s,s.players[p].hand.find(x=>x.uid===r.uid))));const other=handRows(s,1-p,'g2335Anyaku','anyaku2335').filter(r=>!api.handAbilityIgnored(s,s.players[1-p].hand.find(x=>x.uid===r.uid)));put(s,...(rows.length?[task('g23_Declare',p,a.cardId,{remaining:rows,declared:[]})]:[]),...(other.length?[task('g23_Declare',1-p,a.cardId,{remaining:other,declared:[]})]:[]));},
 attackEnd(s,a,x){if(x&&a.number===1&&effective(x,s).redF)on(s,a.player,x,'g23_FEnd');},
 advanceAfter(s){if(!s.g23After?.length||s.attackLifecycle||s.attack||s.decision||s.pendingEffects?.length||s.extTasks?.length||s.triggers||s.judge||s.leaving||s.battleResolution||s.g19BreakSequence||s.g19Interrupt||s.breakContext||!!gameOutcome(s))return;const rows=s.g23After;delete s.g23After;for(const r of rows)enqueue(s,r.p,{uid:r.uid,source:r.source,effect:'extended',task:{...r,op:'g23_BalPut'}});},
 mainActions(s,p){
  const own=s.players[p],out=[];
  for(const origin of['hand','extra','mana','deck'])for(const x of own[origin]||[]){
   const c=card(x);if(!c.pandora&&!c.extraSummon)continue;
   const permits=origin==='mana'?api.manaPermits(s,p,x):origin==='deck'&&own.deck[0]!==x||origin==='deck'&&api.deckLocked(s,p)||origin==='deck'&&!creatures(s,p).some(x=>effective(x,s).orochiTop)?[]:[null];
   const payment=pandoraPayment2331(c,origin);
   if(c.pandora)for(const permit of permits)if(api.canPay(s,p,payment))out.push({kind:'pandora',uid:x.uid,cardId:x.cardId,origin,permit,cost:payment.cost,label:({hand:'手札',extra:'超次元',mana:'マナ',deck:'山札の上'}[origin])+'の'+c.name+'をパンドラ・シフトで超次元へ（'+payment.cost+'マナ）'});
   if(origin==='extra'&&c.extraSummon&&api.canCast(s,p,c,'extra')&&api.canEnter(s,p,c,{origin:'extra',execution:true})&&api.canPay(s,p,{...c,summonOrigin:'extra'}))out.push({kind:'play',uid:x.uid,cardId:x.cardId,origin:'extra',cost:api.summonCost(s,p,{...c,summonOrigin:'extra'}),label:'超次元ゾーンの'+c.name+'を召喚'});
  }return out;
 },
 pandora(s,p,a){const own=s.players[p],x=own[a.origin].find(x=>x.uid===a.uid);api.pay(s,p,pandoraPayment2331(card(x),a.origin));if(a.origin==='extra'){log(s,p,'pandora',card(x).name+'のパンドラ・シフトを使用（同じゾーンのため移動しない）',{cardId:x.cardId});return;}remove(own[a.origin],x.uid);api.useOrigin(s,p,card(x),x,a.origin,a.permit);clear(x,'extra');api.addZone(s,p,'extra',x);if(a.origin==='deck')api.deckCheck(s,p);log(s,p,'pandora',card(x).name+'をパンドラ・シフトで超次元ゾーンへ',{cardId:x.cardId});},
 };
}
