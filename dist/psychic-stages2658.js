// Three printed Psychic faces share one physical card and one battlefield visit.
export const psychicStage2658=x=>Number.isInteger(x.g2658Stage)&&x.g2658Stage>=0&&x.g2658Stage<=2?x.g2658Stage:x.g1085Awakened?1:0;
export function psychicDefinition2658(base,x){
 const stage=psychicStage2658(x),keys=new Set(base.g2658Faces.flatMap(f=>Object.keys(f)));
 return {...base,...Object.fromEntries([...keys].map(k=>[k,undefined])),...base.g2658Faces[stage],g2658Faces:base.g2658Faces,g1085Back:base.g1085Back};
}
export function psychicVariants2658(x){return [0,1,2].map(g2658Stage=>({...x,g2658Stage,g1085Awakened:g2658Stage>0}));}
export function createPsychicStages2658(api,h){
 const {card,effective,creatures,put,task,opt,choice}=api;
 const live=(s,t)=>s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0)&&!x.sealed&&!x.faceDown);
 const already=(s,p)=>!!s.g2658FinalDoron?.[p];
 const use=(s,p)=>(s.g2658FinalDoron??=[false,false])[p]=true;
 function endCondition(s,p,kind){
  return kind==='shieldAdds'?s.g2658ShieldAdds?.turn===s.turn&&s.g2658ShieldAdds.counts[p]>=2:
   kind==='shieldGroups'?s.players[p].shields.length>=7:false;
 }
 return {
  shieldAdded(s,p,n,cards){
   if(s.g2658ShieldAdds?.turn!==s.turn)s.g2658ShieldAdds={turn:s.turn,counts:[0,0]};
   s.g2658ShieldAdds.counts[p]+=cards.length?new Set(cards.flatMap(api.shieldCards).map(x=>x.uid)).size:n;
  },
  end(s){return [s.active,1-s.active].flatMap(p=>creatures(s,p).flatMap(x=>{
   const kind=effective(x,s).g2658EndAwaken;
   return !x.sealed&&!x.faceDown&&kind&&endCondition(s,p,kind)?[{player:p,uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_StageAwaken2658',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,condition:kind})}]:[];
  }));},
  run(s,t){
   if(t.op==='g34_StageAwaken2658'){
    const x=live(s,t);if(x&&endCondition(s,t.p,t.condition))api.awakenPsychic(s,t.p,x);return true;
   }
   if(t.op==='g34_FinalDoron2658'){
    if(already(s,t.p))return true;
    choice(s,t,'ファイナル・ドロン：3枚まで引き、手札を3枚までシールド化しますか？',[
     ...[0,1,2,3].map(n=>opt(n?n+'枚引いてシールド化へ':'引かずにシールド化へ',n,s.players[t.p].deck.length>n?n*5:-1000)),opt('使わない',null,0)
    ]);return true;
   }
   if(t.op!=='g34_LightDoronShields2658')return false;
   const selected=t.selected||[],rows=selected.length<3?s.players[t.p].hand.filter(x=>!selected.some(r=>r.uid===x.uid)):[];
   choice(s,t,'シールド化する手札を3枚まで選ぶ（'+selected.length+'/3）',[
    ...rows.map(x=>opt(card(x).name,{uid:x.uid,serial:x.zoneSerial||0},10,x.cardId)),opt('この枚数でシールド化する',null,0)
   ]);return true;
  },
  chosen(s,t,v){
   if(t.op==='g34_FinalDoron2658'){
    if(v!==null&&!already(s,t.p)&&Number.isInteger(v)&&v>=0&&v<=3){
     if(v)use(s,t.p);
     h.start(s,t,[...(v?[{op:'Draw',n:v}]:[]),{op:'LightDoronShields2658',selected:[]}]);
    }return true;
   }
   if(t.op!=='g34_LightDoronShields2658')return false;
   if(v&&t.selected.length<3&&!t.selected.some(r=>r.uid===v.uid)&&s.players[t.p].hand.some(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial))put(s,{...t,selected:[...t.selected,v]});
   else if(v===null){
    if(t.selected.length)use(s,t.p);
    for(const r of t.selected){const x=s.players[t.p].hand.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);if(x)h.zoneMove(s,t.p,'hand',x.uid,'shields',t);}
   }return true;
  }
 };
}
