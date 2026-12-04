// Physical ports for the name-bearing central God. Existing edges stay UID pairs.
export function createNamedGod3602466(api){
 const {card}=api,face=x=>card({...x,godLinks:[]}),is360=x=>!!x&&!!face(x).g2466God360;
 const names=x=>[face(x).name,...(face(x).additionalNames||[])];
 const inverse=v=>v.map(n=>-n),sub=(a,b)=>a.map((n,i)=>n-b[i]);
 const normalNova=x=>['left','right','central'].includes(face(x).g31God)&&!face(x).g1079GodPartner&&!face(x).g1334God;
 function namedPort(center,other){
  const c=face(other),ns=names(center),rule=c.g1859GodGrid;
  if(rule){const link=rule.links.find(l=>ns.includes(l.name));return link?sub(link.position,rule.position):null;}
  if(c.g1079GodPartner)return ns.includes(card(c.g1079GodPartner).name)?[c.g31God==='left'?1:-1,0]:null;
  if(c.g1334God){
   const links=c.g1334God==='heavy'?[['dmc40-008',1],['dmc40-006',1]]:c.g1334God==='metal'?[['dmc40-008',-1],['dmc40-002',-1]]:[['dmc40-002',-1],['dmc40-006',1]];
   const l=links.find(([id])=>ns.includes(card(id).name));return l?[l[1],0]:null;
  }
  if(c.g2229GodChain){const r=c.g2229GodChain,cs=api.allCards().filter(c=>c.g2229GodChain?.family===r.family),left=cs.find(c=>c.g2229GodChain.index===(r.index+r.size-1)%r.size),right=cs.find(c=>c.g2229GodChain.index===(r.index+1)%r.size);return left&&ns.includes(left.name)?[-1,0]:right&&ns.includes(right.name)?[1,0]:null;}
  return null;
 }
 // Vector from A to B. Nova links use horizontal ports; named classic links
 // use the other card's own written partner and direction, never a copied ability.
 function vector(a,b){
  if(is360(a)||is360(b)){
   const center=is360(a)?a:b,other=center===a?b:a;
   if(is360(other)||face(other).g31God==='central')return null;
   let v=normalNova(other)?[face(other).g31God==='left'?1:-1,0]:namedPort(center,other);
   return v?(center===a?inverse(v):v):null;
  }
  const A=face(a),B=face(b);
  if(A.g1859GodGrid&&B.g1859GodGrid)return sub(B.g1859GodGrid.position,A.g1859GodGrid.position);
  if(A.g2229GodChain&&B.g2229GodChain){const r=A.g2229GodChain;return[(r.index+1)%r.size===B.g2229GodChain.index?1:-1,0];}
  const rank=c=>c.g31God==='left'?0:['central','center'].includes(c.g31God)?1:2;
  return[rank(B)>rank(A)?1:-1,0];
 }
 function fits(all,edges,a,b){
  const proposed=[...edges,[a.uid,b.uid]],component=new Set([a.uid]);
  for(let n=0;n<all.length;n++)for(const e of proposed)if(e.some(uid=>component.has(uid)))for(const uid of e)component.add(uid);
  const pos=new Map([[a.uid,[0,0]]]);
  for(let n=0;n<all.length;n++)for(const [u,v]of proposed){if(!component.has(u)||!component.has(v))continue;const A=all.find(x=>x.uid===u),B=all.find(x=>x.uid===v);if(!A||!B)return false;const delta=vector(A,B);if(!delta||Math.abs(delta[0])+Math.abs(delta[1])!==1)return false;
   if(pos.has(u)){const next=pos.get(u).map((n,i)=>n+delta[i]);if(pos.has(v)&&pos.get(v).some((n,i)=>n!==next[i]))return false;pos.set(v,next);}
   else if(pos.has(v))pos.set(u,pos.get(v).map((n,i)=>n-delta[i]));
  }
  const coords=[...pos.values()].map(v=>v.join(','));return new Set(coords).size===coords.length;
 }
 return{is360,vector,fits};
}
