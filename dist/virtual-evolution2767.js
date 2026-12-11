export function createVirtualEvolution2767(api){
 function run(s,t){
  if(t.op==='g34_VirtualEvolution2767'){
   if(!api.consented(s)){api.askConsent(s,{...t,resumeTask:t});return true;}
   api.put(s,{...t,op:'g34_VirtualPack2761',mode:'packevolution'});return true;
  }
  if(t.op==='g34_VirtualEvolutionContinue2767'){api.continuePacketEvolution2767(s,t);return true;}
  if(t.op==='g34_VirtualPacketBreak2767'){api.capturePacketBreak2767(s,t);return true;}
  if(t.op==='g34_VirtualPacketPick2767'){
   const rows=(s.players[t.p].g34Holding||[]).filter(x=>t.uids.includes(x.uid));if(!rows.length)return true;
   api.choice(s,{...t,g585Peek:rows.map(x=>({id:x.cardId,label:'パックEで開封したカード'}))},'パックE：手札に加える1枚を選ぶ。残りはコレクションへ（対戦外）',rows.map(x=>api.opt(api.card(x).name,x.uid,api.cost(api.card(x)),x.cardId)));return true;
  }
  return false;
 }
 function chosen(s,t,v){if(t.op!=='g34_VirtualPacketPick2767')return false;const own=s.players[t.p],x=own.g34Holding?.find(x=>t.uids.includes(x.uid)&&x.uid===v);if(!x)throw Error('開封したパックのカードを確認してください');for(const uid of t.uids)api.remove(own.g34Holding,uid);api.addZone(s,x.cardOwner??t.p,'hand',x);api.log(s,t.p,'virtualPackHand','パックEで1枚を手札へ。残りをコレクションへ（対戦外）',{cardId:t.source});return true;}
 return{run,chosen};
}
