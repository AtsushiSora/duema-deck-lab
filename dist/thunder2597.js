// The O-drive counts physical grave arrivals caused by the original effect,
// including the result of its replacements, before any waiting triggers resolve.
export function createThunder2597(api,{start}){
 const mana=(s,p)=>api.canMoveZone(s,p,'mana')?s.players[p].mana:[];
 const prefix='g34_Thunder';
 function begin(s,t,paid){
  const frame={id:t.source+':'+(t.uid||'effect')+':'+(t.incarnation||0),arrivals:[]};
  (s.g2597GraveFrames??=[]).push(frame);
  if(paid)api.put(s,{...t,op:prefix+'Mana2597',frame:frame.id,selected:[]});
  else start(s,{...t,frame:frame.id},[{op:'Target',to:'grave',toOwnerGrave:true,optional:false,filter:{creature:true}},
   {op:'ThunderAfter2597',frame:frame.id,drive:t.drive}]);
 }
 return {
  run(s,t){
   if(!t.op.startsWith(prefix))return false;
   const owner=1-t.p;
   if(t.op===prefix+'2597'){
    // QA41168: do not perform just one card of the two-card alternative.
    if(mana(s,owner).length<2){begin(s,t,false);return true;}
    api.choice(s,t,'マナ2枚を墓地に置き、クリーチャーの破壊を避ける？',[
     api.opt('マナ2枚を墓地に置く',true,5),api.opt('置かず、相手が破壊するクリーチャーを選ぶ',false,0)
    ],owner);
   }else if(t.op===prefix+'Mana2597'){
    const rows=mana(s,owner).filter(x=>!t.selected.includes(x.uid));
    if(t.selected.length<2){
     api.choice(s,t,'墓地に置く自分のマナを2枚選ぶ（'+t.selected.length+'/2）',rows.map(x=>api.opt(x.faceDown?'裏向きのカード':api.card(x).name,x.uid,x.faceDown?0:-api.cost(api.card(x)),x.faceDown?null:x.cardId)),owner);
    }else{
     const cards=t.selected.map(uid=>s.players[owner].mana.find(x=>x.uid===uid));
     if(cards.some(x=>!x)||!api.canMoveZone(s,owner,'mana'))throw Error('選んだマナ2枚を確認できません');
     for(const x of cards){api.markCarolFromMana(s,owner,x);api.remove(s.players[owner].mana,x.uid);api.clear(x,'grave');}
     for(const p of[owner,1-owner])api.addZone(s,p,'grave',...cards.filter(x=>(x.cardOwner??owner)===p));
     api.put(s,{...t,op:prefix+'After2597'});
    }
   }else if(t.op===prefix+'After2597'){
    const frames=s.g2597GraveFrames||[],frame=frames.find(x=>x.id===t.frame);
    s.g2597GraveFrames=frames.filter(x=>x!==frame);if(!s.g2597GraveFrames.length)delete s.g2597GraveFrames;
    if(t.drive&&frame?.arrivals.length)start(s,{...t,p:owner,controller:t.controller??t.p},[
     {op:'ShieldGrave588',owner:'self',n:frame.arrivals.length,required:true,toOwnerGrave:true}
    ]);
   }else return false;
   return true;
  },
  chosen(s,t,v){
   if(t.op===prefix+'2597'){begin(s,t,!!v);return true;}
   if(t.op===prefix+'Mana2597'){api.put(s,{...t,selected:[...t.selected,v]});return true;}
   return false;
  },
  graveAdded(s,p,cards){
   if(!s.g2597GraveFrames?.length||s.leaving?.rows?.every(r=>r.stateBased))return;
   for(const frame of s.g2597GraveFrames)for(const x of cards){const serial=x.zoneSerial||0;
    if(!frame.arrivals.some(r=>r.uid===x.uid&&r.serial===serial))frame.arrivals.push({p,uid:x.uid,serial});
   }
  }
 };
}
