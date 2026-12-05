// Moving an attached Aura within battle is not an entry (QA32920).
// A host's actual departure can bring the Aura back from its new zone (QA32921).
export function createAuraMigration2677(api){
 const {card,effective,task,choice,opt}=api;
 const ref=x=>({uid:x.uid,incarnation:x.incarnation||0});
 const same=(x,r)=>x&&r&&x.uid===r.uid&&(x.incarnation||0)===r.incarnation;
 const host=(s,p,r)=>s.players[p].battle.find(x=>same(x,r)&&!x.sealed&&!x.faceDown&&api.isCreature(s,x));
 const live=(s,p,r)=>s.players[p].battle.find(x=>same(x,r)&&x.auraTo1352&&host(s,p,x.auraTo1352));
 function queue(s,p,a,more){api.enqueue(s,p,{uid:a.uid,incarnation:a.incarnation||0,source:a.cardId,effect:'extended',task:task('g34_AuraMigration2677',p,a.cardId,{...ref(a),...more})});}
 function attached(s,p,a,h){
  for(const x of s.players[p].battle){
   if(x.uid===a.uid||!card(x).g2677Migration||api.ignored(s,x)||!x.auraTo1352||!host(s,p,x.auraTo1352))continue;
   queue(s,p,x,{mode:'attach',target:ref(h)});
  }
 }
 function snapshot(s){return s.players.flatMap((own,p)=>own.battle.filter(a=>card(a).g2677Migration&&a.auraTo1352&&!api.ignored(s,a)&&host(s,p,a.auraTo1352)).map(a=>({p,...ref(a),cardId:a.cardId,serial:(a.zoneSerial||0)+1,host:{...a.auraTo1352}})));}
 function left(s,p,x,snapshot,to){
  for(const a of snapshot||[]){if(a.p!==p||!same(x,a.host))continue;
   queue(s,p,a,{mode:'leave',serial:a.serial,origin:['deckTop','deckFourth'].includes(to)?'deck':to,oldHost:a.host});
  }
 }
 function source(s,t){
  if(t.mode==='attach'){const a=live(s,t.p,t);return a?{a,owner:t.p,origin:'battle'}:null;}
  // The delayed trigger only follows the first zone change, never a later visit.
  for(const [owner,own]of s.players.entries()){
   const rows=t.origin==='shields'?own.shields.flatMap(api.shieldCards):own[t.origin]||[];
   const a=rows.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
   if(a&&!a.g37ShieldHeld&&api.canMoveZone(s,owner,t.origin)&&api.canEnter(s,t.p,card(a),{origin:t.origin,execution:false}))return{a,owner,origin:t.origin};
  }
  return null;
 }
 function targets(s,t){if(t.mode==='attach'){const x=s.players[t.p].battle.find(x=>!x.sealed&&!x.faceDown&&api.isCreature(s,x)&&api.allLayers(x).some(y=>same(y,t.target)));return x&&!effective(x,s).g2275NoAbove?[x]:[];}
  return api.auraTargets1352(s,t.p).filter(x=>!same(x,t.oldHost));
 }
 function run(s,t){if(t.op!=='g34_AuraMigration2677')return false;
  const src=source(s,t),rows=src?targets(s,t):[];
  if(rows.length)choice(s,t,t.mode==='attach'?'ミラダゲンムを、オーラを付けたクリーチャーに付け替える？':'離れたミラダゲンムを別のGRクリーチャーに付ける？',[
   ...rows.map(x=>opt(card(x).name+'に付ける',ref(x),20,x.cardId)),opt('付け替えない',null,0)]);
  return true;
 }
 function chosen(s,t,v){if(t.op!=='g34_AuraMigration2677')return false;if(!v)return true;
  const src=source(s,t),h=targets(s,t).find(x=>same(x,v));if(!src||!h)return true;
  if(t.mode==='attach'){
   // Reattaching onto the very same host cannot change its zone or create entry events.
   if(!same(h,src.a.auraTo1352))api.attachAura1352(s,t.p,src.a,h,'battle');
  }else{
   if(src.origin==='shields'){if(!api.removeShieldCard(s,src.owner,src.a.uid))return true;}
   else api.remove(s.players[src.owner][src.origin],src.a.uid);
   api.clear(src.a,'battle');
   api.enter(s,t.p,src.a,null,{origin:src.origin,originOwner:src.owner,execution:false,g1811AuraHost:ref(h)});
  }
  return true;
 }
 return{attached,snapshot,left,run,chosen};
}
