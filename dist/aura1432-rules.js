// Optional Aura cost reductions commit one ordinary end-of-turn sacrifice.
export function sinReduction1432(s,p,c,{card,faces}){return c.g2175AuraCountSin?s.players[p].grave.filter(x=>!x.faceDown&&faces(card(x)).some(f=>f.type==='aura')).length:c.g1432Sin;}
export function sinActions1432(s,p,{card,faces,freeSpell,canCast,canEnter,canPay,summonCost,effective}){
 if(s.decision||s.phase!=='main')return [];
 const locked=s.players[1-p].battle.some(x=>!x.sealed&&effective(x,s).noCostReduction);
 return s.players[p].hand.flatMap(x=>faces(card(x)).flatMap((c,face)=>{
  if(c.type!=='aura'&&!(c.type==='spell'&&c.g1500SinSpell)||!c.g1432Sin||freeSpell(s,p,c)||!canCast(s,p,c,'hand')||c.type!=='spell'&&!canEnter(s,p,c,{origin:'hand',execution:true}))return [];
  const amount=sinReduction1432(s,p,c,{card,faces});if(!amount&&!c.g2696SinZero||locked&&!(c.g2696SinZero&&!amount))return [];
  const payment={...c,g39Reduction:amount,summonOrigin:'hand',executionUid:x.uid};
  return canPay(s,p,payment)?[{kind:'play',uid:x.uid,cardId:x.cardId,face,origin:'hand',alternative:'sin1432',cost:summonCost(s,p,payment),label:c.name+'を無月の大罪'+amount+'で使う（終了時に自分のクリーチャーを1体破壊）'}]:[];
 }));
}
