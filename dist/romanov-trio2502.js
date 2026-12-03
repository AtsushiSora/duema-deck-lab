// Existing M-deck evolution keeps its original card definition and saved ID.
export const romanovIndex2502=c=>c.g2502Romanov??(c.g45MDeck&&!c.g831SingleDeckEvolution?0:null);
export function romanovOrder2502(parts,card){
 const indices=parts.map(x=>romanovIndex2502(card(x.cardId)));
 if(indices.some(i=>i===null)||new Set(indices).size!==indices.length)return null;
 return parts.slice().sort((a,b)=>romanovIndex2502(card(a.cardId))-romanovIndex2502(card(b.cardId))).map(x=>x.uid);
}
