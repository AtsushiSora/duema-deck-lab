// Competing battle replacements use turn-player priority and never chain (QA 40676).
export function createRequested393SuperguardRules(api){
 const{card,effective,creatures,put,task,choice,opt,skip}=api;
 const ref=(p,x)=>({p,uid:x.uid,incarnation:x.incarnation||0});
 const live=(s,r)=>s.players[r.p].battle.find(x=>x.uid===r.uid&&(x.incarnation||0)===(r.incarnation||0)&&!x.sealed&&api.isCreature(s,x));
 const canMove=(s,p,x,controller)=>!x.faceDown&&api.canLeave(s,p,x,{destroy:false})&&
  !api.manaMoveForbidden(s,p,x)&&(p===controller||!api.extremeProtected(s,p));
 function candidates(s,t,p){
  const participants=t.rows.map(r=>live(s,r));
  if(participants.some(x=>!x))return [];
  const out=[];
  for(let row=0;row<t.rows.length;row++){
   const r=t.rows[row],original=participants[row];if(r.p!==p)continue;
   const opposing=t.rows[1-row].p!==p,originalCard=effective(original,s);
   const giant=opposing&&String(originalCard.race||'').includes('ジャイアント');
   const fire=opposing&&(originalCard.civilizations||String(originalCard.civ||'').split('/')).includes('火');
   if(opposing&&originalCard.g1949JankenBattle)
    out.push({row,kind:'janken1949',mandatory:true,...ref(p,original),cardId:original.cardId});
   if(opposing&&originalCard.g2738BattleAbyss)out.push({row,kind:'abyssOther2738',mandatory:true,...ref(p,original),cardId:original.cardId});
   if(opposing&&originalCard.g2378BattleDestroy)out.push({row,kind:'destroyOther2378',mandatory:true,...ref(p,original),cardId:original.cardId});
   if(opposing&&originalCard.g2617BattleReturn)out.push({row,kind:'returnOther2617',mandatory:true,...ref(p,original),cardId:original.cardId});
   const replace=originalCard.g1195BattleMove;
   if(replace?.to==='mana'&&(!replace.neo||api.isEvolution(original))&&
    (!replace.condition||api.ownCondition(s,p,replace.condition))&&
    participants.every((x,i)=>canMove(s,t.rows[i].p,x,p)))
    out.push({row,kind:'moveBoth',mandatory:!replace.optional,...ref(p,original),cardId:original.cardId});
   for(const x of creatures(s,p)){
    if(replace?.to==='hand'&&!x.sealed&&canMove(s,p,x,p))
     out.push({row,kind:'returnOwn',mandatory:true,...ref(p,x),cardId:x.cardId});
    if(x.sealed||t.rows.some(r=>r.p===p&&r.uid===x.uid))continue;
    const c=effective(x,s),kinds=[...(c.superGuardman&&!x.tapped?['super']:[]),...(giant&&c.galacticBattle?['galactic']:[]),...(fire&&c.g588FireBattleReplace?['fire']:[])];
    if(opposing&&!x.faceDown&&c.g2341BattleSubstitute){
     if(c.g2341BattleSubstitute==='mandatory')out.push({row,kind:'mandatory2341',mandatory:true,...ref(p,x),cardId:x.cardId});
     if(c.g2341BattleSubstitute==='tap'&&!x.tapped)kinds.push('tap2341');
     if(c.g2341BattleSubstitute==='guardman'&&originalCard.guardman)kinds.push('guardman2341');
    }
    if(opposing&&c.g1195BattleProxy&&!x.faceDown&&(!c.g1839ProxyRace||String(originalCard.race||'').includes(c.g1839ProxyRace)))kinds.push('proxy');
    if(c.g1071BattleProxy)kinds.push('kenji');
    if(originalCard.g762BattleProxyRace&&String(c.race||'').includes(originalCard.g762BattleProxyRace))kinds.push('raceProxy');
    for(const kind of kinds)out.push({row,kind,...ref(p,x),cardId:x.cardId});
   }
  }
  return out;
 }
 function finish(s,t,replacement=null){
  const rows=t.rows.map((r,i)=>replacement?.row===i?ref(replacement.p,replacement):r),[a,b]=rows.map(r=>live(s,r));
  if(a&&b)api.battle(s,rows[0].p,a,rows[1].p,b,t.attacking,true,t.blockUntap,t.attackBattle);
 }
 function run(s,t){if(t.op!=='g393SG_Battle')return false;
  if(!t.owners.length){finish(s,t);return true;}
  const p=t.owners[0],rows=candidates(s,t,p);
  if(!rows.length){put(s,{...t,p:t.rows[0].p,owners:t.owners.slice(1)});return true;}
  const mandatory=rows.some(r=>r.mandatory);
  const move=rows.some(r=>r.kind==='moveBoth'||r.kind==='returnOwn');
  const title=mandatory?'バトルのかわりに行う処理を選ぶ':
   move?'バトルのかわりに行う処理を選ぶ（任意）':'かわりにバトルするクリーチャーを選ぶ（任意）';
  choice(s,{...t,p},title,[
   ...rows.map(r=>{
    const x=live(s,r),other=live(s,t.rows[1-r.row]);
    if(r.kind==='abyssOther2738')return opt(card(x).name+'でバトルのかわりに相手を深淵送りにする',r,40,r.cardId);
    if(r.kind==='destroyOther2378')return opt(card(x).name+'でバトルのかわりに相手を破壊',r,20,r.cardId);
    if(r.kind==='returnOther2617')return opt(card(x).name+'で相手を手札に戻し、自身をアンタップ',r,20,r.cardId);
    if(r.kind==='janken1949')return opt(card(x).name+'でバトルのかわりにジャンケンする',r,15,r.cardId);
    if(r.kind==='moveBoth')return opt(card(x).name+'でバトルする2体をマナに置く',r,10,r.cardId);
    if(r.kind==='returnOwn')return opt(card(x).name+'を手札に戻す',r,10-api.cost(card(x)),x.cardId);
    const strong=other&&api.power(x,false,s)>api.power(other,false,s);
    return opt(card(x).name+(r.kind==='super'?'をタップしてスーパーガードマン':r.kind==='tap2341'?'をタップしてバトルを肩代わり':'でバトルを肩代わり'),r,strong?20:-5,r.cardId);
   }),
   ...(mandatory?[]:[skip()])
  ]);return true;
 }
 function chosen(s,t,v){if(t.op!=='g393SG_Battle')return false;
  const selected=v&&candidates(s,t,t.p).find(r=>r.row===v.row&&r.uid===v.uid&&r.incarnation===v.incarnation&&r.kind===v.kind);
  if(!selected){put(s,{...t,p:t.rows[0].p,owners:t.owners.slice(1)});return true;}
  const x=live(s,selected);
  if(selected.kind==='abyssOther2738'){const other=t.rows[1-selected.row];api.withEffect(s,t.p,()=>api.withAbilitySource(s,x.cardId,()=>api.move(s,[{player:other.p,uid:other.uid,to:'abyss',replacement:true,controller:t.p}]),t.p,t.p,{uid:x.uid,incarnation:x.incarnation||0}));return true;}
  if(selected.kind==='destroyOther2378'){const other=t.rows[1-selected.row];api.withEffect(s,t.p,()=>api.withAbilitySource(s,x.cardId,()=>api.move(s,[{player:other.p,uid:other.uid,to:'grave',destroy:true,controller:t.p}]),t.p,t.p,{uid:x.uid,incarnation:x.incarnation||0}));return true;}
  if(selected.kind==='returnOther2617'){
   const other=t.rows[1-selected.row];
   put(s,task('g34_AttackUntap408',t.p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,
    g399Attacker:{uid:x.uid,incarnation:x.incarnation||0},g562Creature:true}));
   api.withEffect(s,t.p,()=>api.withAbilitySource(s,x.cardId,()=>api.move(s,[{
    player:other.p,uid:other.uid,to:'hand',toOwnerHand:true,destroy:false,replacement:true,controller:t.p
   }]),t.p,t.p,{uid:x.uid,incarnation:x.incarnation||0}));
   return true;
  }
  if(selected.kind==='janken1949'){
   const other=t.rows[1-selected.row];
   const destroy=r=>({op:'ExactMove',owner:r.p,target:r.uid,targetIncarnation:r.incarnation||0,to:'grave',g1088OwnerMoves:true});
   put(s,task('g34_Rps1934',t.p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,
    winDefs:[destroy(other)],loseDefs:[destroy(selected)]}));
   return true;
  }
  if(selected.kind==='returnOwn'||selected.kind==='moveBoth'){
   const hand=selected.kind==='returnOwn',to=hand?'hand':'mana';
   const source=live(s,t.rows[selected.row]).cardId;
   api.log(s,t.p,'battleReplace',card(source).name+'でバトルをカードの移動に置き換える',{cardId:source});
   api.move(s,(hand?[selected]:t.rows).map(r=>({player:r.p,uid:r.uid,to,controller:t.p,
    replacement:true,...(hand?{toOwnerHand:true}:{toOwnerMana:true})
   })));
   return true;
  }
  if(selected.kind==='super'||selected.kind==='tap2341')api.tap(s,t.p,x);
  // Tapping is part of the replacement; abilities triggered by the tap wait
  // until the replacement battle has completed instead of interrupting it.
  api.log(s,t.p,'battleReplace',card(x).name+'がかわりにバトルする',{cardId:x.cardId});
  finish(s,t,selected);return true;
 }
 return{run,chosen,
  replaceBattle(s,pa,a,pb,b,attacking=null,blockUntap,attackBattle){
   const rows=[ref(pa,a),ref(pb,b)],owners=[s.active,1-s.active],t=task('g393SG_Battle',pa,a.cardId,{rows,owners,attacking,...(blockUntap?{blockUntap}:{}),...(attackBattle?{attackBattle:true}:{})});
   // Retain the existing Galactic handler when no competing replacement is present.
   if(!owners.some(p=>candidates(s,t,p).some(r=>r.kind!=='galactic')))return false;
   put(s,t);return true;
  }
 };
}
