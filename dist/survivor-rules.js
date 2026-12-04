// Only the marked ability is shared. Re-read physical sources, never forwarded grants.
export function decorateSurvivor406(s,p,inst,c,{card,ignored,isCreature}){
 if(c.type!=='creature')return c;
 if(c.g406OwnPower&&!inst.sealed&&c.power!=='∞')c={...c,power:Number(c.power)+c.g406OwnPower};
 if(!String(c.race).split('/').includes('サバイバー'))return c;
 const sources=s.players[p].battle.filter(x=>x.uid!==inst.uid&&!x.sealed&&card(x)?.g406Survivor&&isCreature(s,x)&&!ignored(s,x));
 if(!sources.length)return c;
 const out={...c,g406Inherited:sources.map(x=>({uid:x.uid,source:x.cardId,grants:card(x).g406Survivor}))};
 let slayers=c.g208SlayerCount||Number(!!c.slayer);
 for(const {grants:g}of out.g406Inherited){
  for(const k of['speedAttacker','blocker','unblockable','machFighter','justDiver'])if(g[k])out[k]=true;
  if(g.slayer){out.slayer=true;slayers++;}
  if(g.power&&out.power!=='∞')out.power=Number(out.power)+g.power;
  if(g.attackBonus)out.attackBonus=(out.attackBonus||0)+g.attackBonus;
  if(g.breaker)out.breaker=out.breaker==='∞'?'∞':Math.max(Number(out.breaker)||1,g.breaker);
 }
 if(slayers>1)out.g208SlayerCount=slayers;
 return out;
}

// Super-survivor shares only the marked ability, from an active battlefield source.
// It does not share the sharing ability or forward an ordinary Survivor grant.
export function decorateSuperSurvivor2625(s,p,inst,c,{card,ignored,isCreature}){
 if(inst.faceDown||inst.sealed||!String(c.race).split('/').includes('サバイバー'))return c;
 const grants=s.players[p].battle.filter(x=>x.uid!==inst.uid&&!x.sealed&&!x.faceDown&&
  card(x).g2625SuperSurvivor&&!s.g20LeavingUids?.includes(x.uid)&&isCreature(s,x)&&!ignored(s,x))
  .map(x=>({uid:x.uid,incarnation:x.incarnation||0,...card(x).g2625SuperSurvivor}));
 if(!grants.length)return c;
 const galaxy=grants.filter(g=>g.galaxyShield).map(g=>({uid:g.uid,incarnation:g.incarnation,...g.galaxyShield}));
 return {...c,...(grants.some(g=>g.trigger)?{trigger:true,g2625Trigger:true}:{}),
  ...(galaxy.length?{g2625GalaxyShields:galaxy}:{})};
}
