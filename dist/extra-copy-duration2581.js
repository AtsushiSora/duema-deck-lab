// Zone notifications also cover a card that leaves and returns during one
// action. A resolving spell's original extra-zone provenance remains intact.
const layers=x=>[x,...['under','godLinks','psychicLinks','shieldStack'].flatMap(k=>(x[k]||[]).flatMap(layers))];
export function expireExtraCopies2581(s,p,zone,cards){
 if(!s.g2581ReferenceUids?.length)return;
 const changed=cards.flatMap(layers).filter(x=>s.g2581ReferenceUids.includes(x.uid));
 if(!changed.length)return;
 const sources=s.players.flatMap(own=>own.battle.flatMap(layers));
 for(const x of sources)if(x.g1357Copies){
  x.g1357Copies=x.g1357Copies.filter(copy=>{
   const r=copy.g2581ExtraRef,y=r&&changed.find(y=>y.uid===r.uid);if(!y)return true;
   return zone==='extra'&&(y.cardOwner??p)===r.owner&&(y.zoneSerial||0)===r.serial;
  });
  if(!x.g1357Copies.length)delete x.g1357Copies;
 }
 const active=new Set(sources.flatMap(x=>(x.g1357Copies||[]).flatMap(c=>c.g2581ExtraRef?[c.g2581ExtraRef.uid]:[])));
 s.g2581ReferenceUids=s.g2581ReferenceUids.filter(uid=>active.has(uid));
}
