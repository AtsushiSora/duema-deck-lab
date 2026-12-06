// Stay Burst is a main-step ability, not a tap-icon attack substitute.
// The exact hand card is chosen before either cost is paid. Native discard
// replacements/triggers and the existing physical battle-card spell frame are reused.
export function createStayBurst2721(api){
 const {card,faces,effective,task,put,choice,opt,skip}=api;
 const live=(s,p,t)=>s.players[p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0));
 function ready(s,p,x){
  if(s.active!==p||s.phase!=='main'||!x||x.tapped||x.sealed||x.faceDown||!api.isCreature(s,x)||api.ignored(s,x))return false;
  const c=effective(x,s),spell=faces(c)[1];
  return !!(c.g2721StayBurst&&spell?.type==='spell'&&s.players[p].hand.length&&!api.handProtected(s,{p,source:c.id,causedBy:p,selfDiscard:true})&&api.canCast(s,p,spell,'battle')&&api.canExecuteUnpaid(s,p,spell));
 }
 function begin(s,p,x){if(ready(s,p,x))put(s,task('g34_StayCost2721',p,effective(x,s).referenceId??x.cardId,{uid:x.uid,incarnation:x.incarnation||0}));}
 function run(s,t){
  if(t.op==='g34_StayCost2721'){
   const x=live(s,t.p,t);if(!ready(s,t.p,x))return true;
   choice(s,t,'ステイ・バースト：本体をタップして捨てる手札を1枚選ぶ',[
    ...s.players[t.p].hand.map(y=>opt(card(y).name,{uid:y.uid,serial:y.zoneSerial||0},30-Math.min(20,api.cost(card(y))),y.cardId)),skip()]);return true;
  }
  if(t.op==='g34_StayCast2721'){
   // A paid activation survives ability suppression, but the same physical
   // card must still be in the battle zone, as the printed ability requires.
   const x=live(s,t.p,t);if(x)api.castBattleSpell(s,t.p,x.uid,t.incarnation,t.source,'ステイ・バースト');return true;
  }
  return false;
 }
 function chosen(s,t,v){
  if(t.op!=='g34_StayCost2721')return false;
  const x=live(s,t.p,t),y=v&&s.players[t.p].hand.find(y=>y.uid===v.uid&&(y.zoneSerial||0)===v.serial);
  if(y&&ready(s,t.p,x)){
   api.tap(s,t.p,x);
   api.discardSelected(s,t.p,[y.uid],t.source,t.p,null,{op:'g34_StayCast2721',p:t.p,source:t.source,uid:t.uid,incarnation:t.incarnation});
  }
  return true;
 }
 return{ready,begin,run,chosen,actions:(s,p)=>s.players[p].battle.filter(x=>ready(s,p,x)).map(x=>({kind:'tapAbility',uid:x.uid,cardId:x.cardId,g2721StayBurst:true,label:card(x).name+'のステイ・バーストを使う（タップ＋手札1枚）'}))};
}
