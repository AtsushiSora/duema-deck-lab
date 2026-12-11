// Actual events are reported by people at the next safe window. No random substitute.
export function createExternalEvents2753(api,hooks){
 function resolve(s,t,value){
  if(!value){s.decision=t.resumeDecision?structuredClone(t.resumeDecision):null;return;}
  if(t.key==='handNoise'){
   for(const r of t.subjects||[]){const x=s.players[t.p].battle.find(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation);if(x)hooks.grant(s,{p:t.p,source:t.source,grant:{g2752Stay:true},g1106ExternalUntilEnd:true,g565External:true},x);}
   s.decision=t.resumeDecision?structuredClone(t.resumeDecision):null;
  }else if(t.key==='nearLoss'){
   s.decision=null;api.put(s,{...t,op:'g34_NearLossLook2753'});
  }
 }
 function run(s,t){
  if(t.op==='g34_NearLossLook2753'){
   const ids=hooks.look(s,{...t,n:3}),peek=s.players[t.p].deck.filter(x=>ids.includes(x.uid)).map(x=>({id:x.cardId,label:'自分の山札の上（順序は変更しない）'}));
   api.choice(s,{...t,op:'g34_NearLossFinish2753',ids,...(api.lookPublic(s,t.p)?{g1660PublicPeek:peek}:{g585Peek:peek})},'山札を確認しました。この能力で自分はゲームに負けます。',[api.opt('確認して敗北の処理へ進む',true,0)],(s.externalFactActors2742||[0,0])[t.p]);s.decision.externalFact2742=true;return true;
  }
  if(t.op==='g34_AgeageReturn2753'){
   hooks.start(s,t,[{op:'ExternalFact2742',fact:'djWin',yes:[{op:'AgeageOffer2753',serial:t.serial}]}]);return true;
  }
  if(t.op==='g34_AgeageOffer2753'){
   const x=s.players[t.p].hand.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);if(x)hooks.start(s,t,[{op:'Offer',title:'じゃんけんに勝ったので、戻った同じカードを手札から出しますか？',defs:[{op:'Put',origin:'hand',target:x.uid,g2002Serial:t.serial}]}]);return true;
  }
  return false;
 }
 function chosen(s,t,v){
  if(t.op!=='g34_NearLossFinish2753')return false;
  for(const uid of t.ids||[])hooks.release(s,t.p,uid);
  s.decision=t.resumeDecision?structuredClone(t.resumeDecision):null;
  api.finish(s,1-t.p,'爆笑必至 じーさん：実際の申告後、山札を確認したので自分はゲームに負ける','loss');return true;
 }
 return{resolve,run,chosen};
}
