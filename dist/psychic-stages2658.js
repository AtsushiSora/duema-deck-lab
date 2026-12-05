// Printed Psychic faces share one physical card and one battlefield visit.
export const psychicStage2658=(x,base)=>Number.isInteger(x.g2658Stage)&&x.g2658Stage>=0&&x.g2658Stage<(base?.g2658Faces?.length??3)?x.g2658Stage:x.g1085Awakened?1:0;
export function psychicDefinition2658(base,x){
 const stage=psychicStage2658(x,base),keys=new Set(base.g2658Faces.flatMap(f=>Object.keys(f)));
 return {...base,...Object.fromEntries([...keys].map(k=>[k,undefined])),...base.g2658Faces[stage],g2658Faces:base.g2658Faces,g1085Back:base.g1085Back};
}
export function psychicVariants2658(x,base){return Array.from({length:base?.g2658Faces?.length??3},(_,i)=>i).map(g2658Stage=>({...x,g2658Stage,g1085Awakened:g2658Stage>0}));}
export function createPsychicStages2658(api,h){
 const {card,effective,creatures,put,task,opt,choice}=api;
 const live=(s,t)=>s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0)&&!x.sealed&&!x.faceDown);
 const already=(s,p)=>!!s.g2658FinalDoron?.[p];
 const use=(s,p)=>(s.g2658FinalDoron??=[false,false])[p]=true;
 function endCondition(s,p,kind){
  return kind==='shieldAdds'?s.g2658ShieldAdds?.turn===s.turn&&s.g2658ShieldAdds.counts[p]>=2:
   kind==='shieldGroups'?s.players[p].shields.length>=7:
   kind==='creatures3'?creatures(s,p).filter(x=>!x.sealed&&!x.faceDown).length>=3:
   kind==='enemyHandEmpty'?s.active===p&&s.players[1-p].hand.length===0:
   kind==='largeNonPsychicSummon'?s.active===p&&s.g2661LargeSummon?.turn===s.turn&&s.g2661LargeSummon.players[p]:
   kind==='creatureCosts30'?s.active===p&&creatures(s,p).filter(x=>!x.sealed&&!x.faceDown).reduce((n,x)=>n+api.cost(effective(x,s)),0)>=30:
   kind==='hand8'?s.active===p&&s.players[p].hand.length>=8:false;
 }
 const queueAwaken=(s,p,x,condition)=>api.enqueue(s,p,{uid:x.uid,source:x.cardId,effect:'extended',task:task(condition?'g34_StageAwaken2658':'g34_Awaken1095',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,...(condition?{condition}:{g1102DirectAwaken:true})})});
 return {
  drawn(s,p,n,before){if(before<4&&before+n>=4)for(const x of creatures(s,p))if(!x.sealed&&!x.faceDown&&effective(x,s).g2662FourthDrawAwaken)queueAwaken(s,p,x);},
  discard(s,p,n){
   if(n===2)for(const x of creatures(s,1-p))if(!x.sealed&&!x.faceDown&&effective(x,s).g2660SecondDiscardAwaken)queueAwaken(s,1-p,x);
  },
  execution(s,p,c){
   if(!['creature','spell'].includes(c?.type))return;
   if(c.type==='creature'&&!c.psychic&&api.cost(c)>=6){if(s.g2661LargeSummon?.turn!==s.turn)s.g2661LargeSummon={turn:s.turn,players:[false,false]};s.g2661LargeSummon.players[p]=true;}
   if(s.g2660Executions?.turn!==s.turn)s.g2660Executions={turn:s.turn,counts:[0,0]};
   if(++s.g2660Executions.counts[p]!==1)return;
   for(const x of creatures(s,1-p))if(!x.sealed&&!x.faceDown&&effective(x,s).g2660FirstEnemyExecute)api.enqueue(s,1-p,{uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_Sequence',1-p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,defs:[{op:'Discard',n:1}]})});
  },
  entry(s,p,y,options){
   if(options.ignoreEntry||y.sealed||y.faceDown||!api.isCreature(s,y))return;
   for(const x of creatures(s,p))if(x.uid!==y.uid&&!x.sealed&&!x.faceDown&&effective(x,s).g2659EntryAwaken)queueAwaken(s,p,x,'creatures3');
  },
  attack(s,p,y){
   const prev=s.g23Attacks?.[p],n=prev?.turn===s.turn?prev.count+1:1;
   if(n===3)for(const x of creatures(s,p))if(!x.sealed&&!x.faceDown&&effective(x,s).g2659ThirdAttackAwaken)queueAwaken(s,p,x);
  },
  shieldAdded(s,p,n,cards){
   if(s.g2658ShieldAdds?.turn!==s.turn)s.g2658ShieldAdds={turn:s.turn,counts:[0,0]};
   s.g2658ShieldAdds.counts[p]+=cards.length?new Set(cards.flatMap(api.shieldCards).map(x=>x.uid)).size:n;
  },
  end(s){return [s.active,1-s.active].flatMap(p=>creatures(s,p).flatMap(x=>{
   const kind=effective(x,s).g2658EndAwaken;
   return !x.sealed&&!x.faceDown&&kind&&(!['enemyHandEmpty','largeNonPsychicSummon','creatureCosts30','hand8'].includes(kind)||s.active===p)?[{player:p,uid:x.uid,source:x.cardId,effect:'extended',task:task('g34_StageAwaken2658',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0,condition:kind})}]:[];
  }));},
  run(s,t){
   if(t.op==='g34_RobinBounce2662'){
    if(t.costs?.length)h.start(s,t,[{op:'Target',to:'hand',toOwnerHand:true,filter:{creature:true,any:t.costs.map(exactCost=>({exactCost}))}}]);return true;
   }
   if(t.op==='g34_WaterDoronSearch2662'){
    h.start(s,t,[{op:'Look',g201Search:true,g841DeckPeek:true,n:'all',rest:'shuffle',stages:[{n:5,to:'hand',filter:{},optional:false}]}]);return true;
   }
   if(t.op==='g34_StageAwaken2658'){
    const x=live(s,t);if(x&&endCondition(s,t.p,t.condition))api.awakenPsychic(s,t.p,x);return true;
   }
   if(t.op==='g34_PIGAttack2660'){if(!s.players[1-t.p].hand.length)h.start(s,t,[{op:'OwnShieldGraves697',opponentOnly:true}]);return true;}
   if(t.op==='g34_FinalDoron2658'){
    if(already(s,t.p))return true;
    if(t.kind==='water'){choice(s,t,'ファイナル・ドロン：手札と墓地をすべて山札の下に置き、好きな5枚を手札に加えますか？',[opt('使う',true,40),opt('使わない',null,0)]);return true;}
    if(t.kind==='nature'){choice(s,t,'ファイナル・ドロン：相手のエレメントをすべて持ち主のマナゾーンに置きますか？',[opt('置く',true,40),opt('使わない',null,0)]);return true;}
    if(t.kind==='dark'){choice(s,t,'ファイナル・ドロン：墓地のカードをすべて手札に戻しますか？',[opt('戻す',true,s.players[t.p].grave.length*8),opt('使わない',null,0)]);return true;}
    if(t.kind==='fire'){choice(s,t,'ファイナル・ドロン：自分のクリーチャーをすべてアンタップし、このターン、スピードアタッカーを与えますか？',[opt('使う',true,40),opt('使わない',null,0)]);return true;}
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
    if(t.kind==='water'){
     if(v===true&&!already(s,t.p)){
      const refs=['hand','grave'].flatMap(origin=>s.players[t.p][origin].map(x=>({p:t.p,origin,uid:x.uid,serial:x.zoneSerial||0})));
      if(refs.length||!api.deckLocked(s,t.p)&&s.players[t.p].deck.length)use(s,t.p);
      put(s,{...t,op:'g34_WaterDoronSearch2662'});
      if(refs.length)api.physicalBottom2593(s,t.p,t.source,refs);
     }return true;
    }
    if(t.kind==='nature'){if(v===true&&!already(s,t.p)){if(s.players[1-t.p].battle.some(x=>!x.sealed&&!x.faceDown&&h.element(effective(x,s))))use(s,t.p);h.start(s,t,[{op:'Sweep',filter:{element:true},to:'mana',toOwnerMana:true}]);}return true;}
    if(t.kind==='dark'){if(v===true&&!already(s,t.p)){if(s.players[t.p].grave.length)use(s,t.p);h.start(s,t,[{op:'RecoverAll326',origin:'grave'}]);}return true;}
    if(t.kind==='fire'){if(v===true&&!already(s,t.p)){use(s,t.p);const xs=creatures(s,t.p).filter(x=>!x.sealed&&!x.faceDown);for(const x of xs)api.untap(s,t.p,x);for(const x of xs)h.grant(s,{...t,grant:{speedAttacker:true}},x);}return true;}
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
