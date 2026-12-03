// Read-only grants from cards physically underneath a creature. Never grant the prefix.
export function inheritSoul404(c,inst,card,layers){
 if(c.type!=='creature')return c;
 const under=[inst,...(inst.godLinks||[])].flatMap(x=>x.under||[]);if(!under.length)return c;
 const soulIcons=c=>String(c?.text||'').includes('超魂X')?Array.from(String(c.text).split('超魂X').slice(1).join('超魂X').matchAll(/【([^】]+)・ソウル】/g),m=>m[1]):[];
 const sources=under.flatMap(layers).filter(x=>!x.faceDown&&(card(x)?.g404Soul||soulIcons(card(x)).length));
 if(!sources.length)return c;
 const out={...c,g404Inherited:sources.map(x=>({uid:x.uid,source:x.cardId,grants:card(x).g404Soul||{g558Souls:soulIcons(card(x))}}))};
 let slayers=c.g208SlayerCount||Number(!!c.slayer);
 for(const {grants:g}of out.g404Inherited){
  if(g.g205Aura)out.g205Aura=[...(out.g205Aura?(Array.isArray(out.g205Aura)?out.g205Aura:[out.g205Aura]):[]),...(Array.isArray(g.g205Aura)?g.g205Aura:[g.g205Aura])];
  if(g.g208Auras)out.g208Auras=[...(out.g208Auras||[]),...g.g208Auras];
  if(g.g1863AttackFreedomAura)out.g1863AttackFreedomAura=true;
  if(g.g558Souls)out.g558Souls=[...new Set([...(out.g558Souls||[]),...g.g558Souls])];
  if(g.power&&out.power!=='∞')out.power=Number(out.power||0)+g.power;
  if(g.poweredBreaker){out.poweredBreaker=true;out.g1116PoweredChoice=true;}
  if(g.attackBonus)out.attackBonus=(out.attackBonus||0)+g.attackBonus;
  for(const k of['blocker','unblockable','spellUntargetable','attackNoGS','cannotBeAttacked','g1772SelfTapStay','g1772SelfTappedMana','g1772CostChoiceProtection','g1773AllUnderGrave','g1949EvoShieldTrigger'])if(g[k])out[k]=true;
  if(g.slayer){out.slayer=true;slayers++;}
  for(const k of['g38BattleBonus','g38EnemyTurnBonus','g607StackPower'])if(g[k])out[k]=(out[k]||0)+g[k];
 }
 if(slayers>1)out.g208SlayerCount=slayers;
 return out;
}
