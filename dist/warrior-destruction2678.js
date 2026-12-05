// Count destroyed creatures by the named card effect, not ordinary battle or rule deaths.
export function createWarrior2678(api){
 const {effective,creatures}=api;
 function snapshot(s){return s.players.flatMap((own,p)=>api.selfStopped(s,p)?[]:creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&effective(x,s).g2678Yamato).map(x=>({p,uid:x.uid,incarnation:x.incarnation||0,cardId:x.cardId})));}
 function left(s,p,x,snapshot,to,destroy){
  if(to!=='grave'||!destroy||!snapshot?.death303?.some(r=>r.p===p&&r.uid===x.uid&&r.incarnation===(x.incarnation||0)&&r.creature))return;
  const cause=s.leaving?.rows.find(r=>r.player===p&&(r.uid===x.uid||r.godPart===x.uid))?.g2678Cause;
  if(!cause||cause.player!==1-p||!cause.names.some(n=>n.includes('武者')))return;
  for(const w of snapshot.g2678Warriors||[])if(w.p===1-p)api.enqueue(s,w.p,{uid:w.uid,incarnation:w.incarnation,source:w.cardId,creatureOrigin:w.p,effect:'extended',task:api.task('g34_Target',w.p,w.cardId,{uid:w.uid,incarnation:w.incarnation,creatureOrigin:w.p,to:'grave',filter:{creature:true,maxPower:12000},title:'開眼：武者の効果による破壊で、パワー12000以下の相手1体を破壊する'})});
 }
 return{snapshot,left};
}
