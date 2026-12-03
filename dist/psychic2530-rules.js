// All choices precede the single move batch. Pending tasks contain physical visit references.
export function createPsychic2530(api,h){
 const ops=new Set(['g34_DiabloAwaken2530','g34_DiabloColors2530']),colors=['光','水','闇','火','自然'];
 function paymentRows(s,t){return [...h.cardRows(s,{...t,owner:'self',zones:['battle','mana']}).values()]
  .filter(r=>!(t.selected||[]).some(x=>x.uid===r.x.uid));}
 function finishPayment(s,t){
  const selected=t.selected||[];if(selected.length!==3)return;
  const rows=h.cardRows(s,{...t,owner:'self',zones:['battle','mana']});
  if(!selected.every(r=>{const row=rows.get(r.uid);return row&&row.origin===r.origin&&(row.x.zoneSerial||0)===r.serial;}))return;
  const mana=selected.filter(r=>r.origin==='mana').map(r=>{const x=rows.get(r.uid).x;return{player:t.p,uid:r.uid,serial:r.serial,owner:x.cardOwner??t.p};});
  h.start(s,t,[...(t.to==='deck'?[{op:'Shuffle405'}]:[]),{op:'Awaken1095',g1102DirectAwaken:true}]);
  api.moveBattleCardSweep(s,selected.filter(r=>r.origin==='battle').map(r=>({player:t.p,uid:r.uid})),t.p,
   {g1805NotDestroyed:true,g2033PhysicalMove:true,g2033To:t.to,...(t.to==='grave'?{manaGraves1805:mana}:{manaDeck2530:mana})});
 }
 function run(s,t){if(!ops.has(t.op))return false;
  if(t.op==='g34_DiabloAwaken2530'){
   const selected=t.selected||[],rows=paymentRows(s,t);
   if(selected.length===3){finishPayment(s,t);return true;}
   if(selected.length+rows.length<3)return true;
   api.choice(s,t,'覚醒のために場・マナのカードを合計3枚選ぶ（'+selected.length+'枚選択済み）',[
    ...rows.map(r=>api.opt(r.label,{uid:r.x.uid,origin:r.origin,serial:r.x.zoneSerial||0},r.origin==='mana'?8:-api.cost(api.card(r.x)),r.x.faceDown?null:r.x.cardId)),api.skip()]);
  }else{
   let i=t.index||0;const selected=t.selected||[];
   for(;i<colors.length;i++){
    const rows=h.creatures(s,1-t.p).filter(x=>!x.sealed&&!x.faceDown&&!selected.some(r=>r.uid===x.uid)&&api.colors(api.effective(x,s)).includes(colors[i]));
    const options=h.targetOptions(s,t.p,rows);
    if(options.length){api.choice(s,{...t,index:i},colors[i]+'の相手クリーチャーを1体選ぶ',options);return true;}
   }
   const targets=selected.flatMap(r=>s.players[1-t.p].battle.some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation)?[{player:1-t.p,uid:r.uid,to:'grave',destroy:true,controller:t.p}]:[]);
   if(targets.length)h.move(s,targets);
  }
  return true;
 }
 return{run,chosen(s,t,v){if(!ops.has(t.op))return false;if(t.op==='g34_DiabloAwaken2530'){if(v)h.put(s,{...t,selected:[...(t.selected||[]),v]});}
  else if(v){const uid=v.uid??v,x=s.players[1-t.p].battle.find(x=>x.uid===uid);if(x)h.put(s,{...t,index:t.index+1,selected:[...(t.selected||[]),{uid:x.uid,incarnation:x.incarnation||0}]});}
  return true;
 }};
}
