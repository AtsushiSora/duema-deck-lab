// Visible-board finish routes only. A blocker may be spent once; no hidden
// shields, future draws, attack triggers or hypothetical revolution cards.
export function visibleFinishRoutes(attackers,blockers,shields,{protectedPlayer=false,maxNodes=1800}={}){
 const winning=new Set(),memo=new Map();let nodes=0;
 if(protectedPlayer||shields>10)return {winning,nodes};
 // A restriction can make a visible blocker irrelevant to every attack.
 // Keep the same search budget while evaluating only eligible defenders.
 if(shields>0&&blockers.length>5&&attackers.length<=12){
  const eligible=new Set(attackers.flatMap(a=>a.blockers));
  blockers=blockers.filter(uid=>eligible.has(uid));
 }
 // Even on a crowded board, an unblockable direct hit needs no search.
 if(attackers.length>12||blockers.length>5){
  if(shields===0)for(const a of attackers)if(!blockers.some(b=>a.blockers.includes(b)))winning.add(a.uid);
  return {winning,nodes};
 }
 // A player hit must remain after the last shield. When even the best
 // unblocked order falls short, no branch below this position can win.
 const masks=attackers.map(a=>blockers.reduce((bits,b,j)=>a.blockers.includes(b)?bits|(1<<j):bits,0));
 const visit=(am,bm,n)=>{
  if(!am)return false;
  const key=am+':'+bm+':'+n;if(memo.has(key))return memo.get(key);
  if(nodes++>=maxNodes)return false;
  if(n>0){
   let sum=0,least=Infinity;
   for(let i=0;i<attackers.length;i++)if(am&(1<<i)){
    const d=attackers[i].damage;sum+=d;least=Math.min(least,d);
   }
   if(sum-least<n){memo.set(key,false);return false;}
  }
  // Identical damage and remaining blockers give equivalent branches.
  // At the root every uid is still evaluated as a candidate first attack.
  const seen=new Set();
  for(let i=0;i<attackers.length;i++)if(am&(1<<i)){
   const route=attackers[i].damage+':'+(masks[i]&bm);
   if(seen.has(route))continue;
   seen.add(route);
   if(take(i,am,bm,n)){memo.set(key,true);return true;}
  }
  memo.set(key,false);return false;
 };
 const take=(i,am,bm,n)=>{
  const a=attackers[i],rest=am&~(1<<i);
  if(n>0&&!visit(rest,bm,Math.max(0,n-a.damage)))return false;
  // The defending player chooses whether and with what to block.
  for(let b=masks[i]&bm;b;b&=b-1)if(!visit(rest,bm&~(b&-b),n))return false;
  return true;
 };
 const am=(1<<attackers.length)-1,bm=(1<<blockers.length)-1;
 for(let i=0;i<attackers.length;i++)if(take(i,am,bm,shields))winning.add(attackers[i].uid);
 return {winning,nodes:Math.min(nodes,maxNodes)};
}
