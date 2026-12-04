// One mana summon per physical face-up castle per turn. Re-entry is a new source.
export function createManaCastle2596(api,{start}){
 const key=x=>'g2596:'+x.uid+'@'+(x.zoneSerial||0);
 const sources=(s,p)=>api.shieldAbilitiesMuted(s,p)?[]:s.players[p].shields.flatMap(api.shieldCards)
  .filter(x=>x.faceUp&&api.card(x).g2596RedProminence);
 function permits(s,p,x,c){
  if(c.type!=='creature'||x.faceDown||!s.players[p].mana.includes(x)||!api.canMoveZone(s,p,'mana'))return[];
  return sources(s,p).filter(y=>s.g2596ManaUses?.[p]?.[key(y)]!==s.turn).map(key);
 }
 return {permits,
  gaiaRows(s,p,capture=false){
   if(s.active===p||!capture&&(!s.noManaUse?.[s.active]||s.players[p].battle.some(x=>api.card(x).gaia)))return[];
   return s.players[p].mana.flatMap(x=>{
    const c=api.card(x),allowed=permits(s,p,x,c);
    return c.gaia&&allowed.length&&!api.handAbilityIgnored(s,x)&&api.canCast(s,p,c,'mana')&&api.canEnter(s,p,c,{origin:'mana',execution:true})&&api.canExecuteUnpaid(s,p,c)
     ?[{uid:x.uid,serial:x.zoneSerial||0,permits:allowed}]:[];
   });
  },
  played(s,p,c,x,origin,permit){
   if(c.type!=='creature'||origin!=='mana'||typeof permit!=='string'||!permit.startsWith('g2596:'))return;
   const source=sources(s,p).find(y=>key(y)===permit);
   if(!source||s.g2596ManaUses?.[p]?.[permit]===s.turn)throw Error('G城のマナ召喚を使えません');
   ((s.g2596ManaUses??=[{},{}])[p]??={})[permit]=s.turn;
   // QA48501: finish this continuous effect before resolving any entry triggers.
   start(s,{p,source:source.cardId,uid:source.uid},[{op:'Ramp',n:1,tapped:true,optional:true}]);
  },
  entry(s,p,x,options){
   if(options.origin!=='mana'||options.ignoreEntry||options.allEntryMuted||x.sealed||x.faceDown||!api.isCreature(s,x))return;
   for(const source of sources(s,p))api.enqueue(s,p,{uid:source.uid,source:source.cardId,effect:'extended',
    task:api.task('g34_FightEnemy240',p,source.cardId,{fighter:{uid:x.uid,incarnation:x.incarnation||0},optional:true})});
  },
  label(s,p,permit){const x=sources(s,p).find(x=>key(x)===permit);return x?'（'+api.card(x).name+'の能力）':'';}
 };
}
