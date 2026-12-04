// Reveal the entire chosen hand group first; each card supplies one independent cost reference.
export function createJet2375(api){
 const ops=new Set(['g34_JetReveal2375','g34_JetCosts2375','g34_JetTargets2375']),encode=n=>n===Infinity?'∞':Number.isNaN(n)?0:n,number=n=>n==='∞'?Infinity:n;
 const hand=(s,t,r)=>s.players[t.p].hand.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
 function next(s,t,more){api.put(s,{...t,...more});}
 return{run(s,t){if(!ops.has(t.op))return false;
  if(t.op==='g34_JetReveal2375'){
   const selected=(t.selected||[]).filter(r=>hand(s,t,r)),rows=s.players[t.p].hand.filter(x=>!selected.some(r=>r.uid===x.uid));
   if(!rows.length){reveal(s,{...t,selected});return true;}
   api.choice(s,{...t,selected},'相手に見せる手札を好きな枚数選ぶ',[...rows.map(x=>api.opt(api.card(x).name,{uid:x.uid,serial:x.zoneSerial||0},1,x.cardId)),api.skip()]);
  }else if(t.op==='g34_JetCosts2375'){
   const refs=t.refs.slice(),costs=(t.costs||[]).slice();let i=t.index||0;
   for(;i<refs.length;i++){
    const row=refs[i];if(row.costs.length>1){api.choice(s,{...t,index:i,costs},api.card(row.cardId).name+'のどのコストを参照する？',row.costs.map(n=>api.opt('コスト'+n,n,Math.min(100,number(n)),row.cardId)));return true;}
    costs.push(row.costs[0]);
   }
   next(s,t,{op:'g34_JetTargets2375',index:0,costs,targets:[]});
  }else{
   let i=t.index||0;const targets=t.targets||[];
   for(;i<t.costs.length;i++){
    const max=number(t.costs[i]),rows=api.creatures(s,1-t.p).filter(x=>!x.sealed&&!x.faceDown&&api.cost(api.effective(x,s))<=max);
    const options=api.targetOptions(s,t.p,rows).map(o=>{const x=rows.find(x=>x.uid===o.value);return{...o,value:{uid:x.uid,incarnation:x.incarnation||0}};});
    if(options.length){api.choice(s,{...t,index:i,targets},'公開した手札のコスト'+t.costs[i]+'以下の相手のクリーチャーを1体選ぶ',options);return true;}
   }
   const unique=[...new Map(targets.map(r=>[r.uid,r])).values()].filter(r=>s.players[1-t.p].battle.some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation));
   if(unique.length)api.move(s,unique.map(r=>({player:1-t.p,uid:r.uid,to:'hand',toOwnerHand:true,destroy:false,controller:t.controller??t.p})));
  }
  return true;
 },chosen(s,t,v){if(!ops.has(t.op))return false;
  if(t.op==='g34_JetReveal2375'){if(v&&hand(s,t,v)&&!t.selected.some(r=>r.uid===v.uid))next(s,t,{selected:[...t.selected,v]});else reveal(s,t);}
  else if(t.op==='g34_JetCosts2375')next(s,t,{index:t.index+1,costs:[...t.costs,v]});
  else if(v)next(s,t,{index:t.index+1,targets:[...t.targets,v]});
  return true;
 }};
 function reveal(s,t){const rows=(t.selected||[]).map(r=>hand(s,t,r)).filter(Boolean);if(!rows.length)return;for(const x of rows)api.log(s,t.p,'reveal',api.card(t.source).name+'で手札公開：'+api.card(x).name,{cardId:x.cardId,source:t.source});next(s,t,{op:'g34_JetCosts2375',refs:rows.map(x=>({uid:x.uid,cardId:x.cardId,costs:[...new Set(api.faces(api.card(x)).map(c=>encode(api.cost(c))))]})),index:0,costs:[],g585Peek:rows.map(x=>({id:x.cardId,label:'公開した手札'})),g1660PublicPeek:rows.map(x=>({id:x.cardId,label:'公開した手札'}))});}
}
