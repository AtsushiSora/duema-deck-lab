// Optional destruction is declared before mana; payment and departures finish before entry triggers.
export function createDestroyCosts2533(api){
 const {put,task,opt,choice,cast}=api;
 const ops=new Set(['g34_DestroyCost2533','g34_DestroyCostFinish2533']);
 const rows=(s,p)=>api.creatures(s,p).filter(x=>!x.sealed&&!x.faceDown);
 const discount=(s,p,c)=>c.g2533DestroyCost&&!c.g2533Handled?rows(s,p).length*c.g2533DestroyCost.amount:0;
 const minimum=(s,p,c)=>c.g2533DestroyCost&&(c.g2533Handled?c.g2533Refs?.length:rows(s,p).length)?c.g2533DestroyCost.minimum:0;
 function begin(s,p,c,args){if(!c.g2533DestroyCost||args[1]||args[4]?.fixedPayment||args[4]?.g2533Handled||!rows(s,p).length)return false;const x=s.players[p][args[5]||'hand'].find(x=>x.uid===args[0]);if(!x)return false;put(s,task('g34_DestroyCost2533',p,c.id,{c,args,serial:x.zoneSerial||0,selected:[]}));return true;}
 function quote(t){const old=t.args[4];return {...t.c,...(typeof old==='object'?old:old!==null?{cost:old}:{}),g2533Handled:true,g2533Refs:t.selected,g39Reduction:(old?.g39Reduction||0)+t.selected.length*t.c.g2533DestroyCost.amount};}
 function validRefs(s,p,refs){return refs.every(r=>rows(s,p).some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation));}
 function valid(s,t){const x=s.players[t.p][t.args[5]||'hand'].find(x=>x.uid===t.args[0]);return x&&(x.zoneSerial||0)===t.serial&&api.canCast(s,t.p,t.c,t.c.summonOrigin)&&validRefs(s,t.p,t.selected);}
 function run(s,t){if(!ops.has(t.op))return false;
  if(t.op==='g34_DestroyCostFinish2533'){
   const x=api.remove(s.players[t.p].g34Holding||[],t.uid);if(!x)return true;
   const execution={...t.execution,alternativeCost:{...t.execution.alternativeCost,g2533Actual:s.g2533CostDeaths?.died.length||0}};delete s.g2533CostDeaths;
   api.resumeBads2016(s,t.p,x,t.c,execution);return true;
  }
  if(!valid(s,t))return true;
  choice(s,t,'召喚コストを軽減するため破壊する自分のクリーチャーを選ぶ（'+t.selected.length+'体）',[
   ...rows(s,t.p).filter(x=>!t.selected.some(r=>r.uid===x.uid)).map(x=>opt(api.card(x).name,{uid:x.uid,incarnation:x.incarnation||0},-api.cost(api.card(x)),x.cardId)),
   ...(api.canPay(s,t.p,quote(t))?[opt(t.selected.length?'選んだクリーチャーを破壊して召喚する':'破壊せずに召喚する','finish',5)]:[]),opt('召喚をやめる',null,-1000)
  ]);return true;
 }
 function chosen(s,t,v){if(t.op!=='g34_DestroyCost2533')return false;if(!valid(s,t))return true;
  if(v==='finish'){if(api.canPay(s,t.p,quote(t))){const args=[...t.args];args[4]=quote(t);cast(s,t.p,...args);}}
  else if(v&&validRefs(s,t.p,[v])&&!t.selected.some(r=>r.uid===v.uid))put(s,{...t,selected:[...t.selected,v]});return true;
 }
 function pay(s,p,x,c,execution){const refs=execution.alternativeCost?.g2533Refs;if(execution.free||!refs?.length)return false;
  (s.players[p].g34Holding??=[]).push(x);
  s.g2533CostDeaths={groups:s.players.flatMap((own,q)=>api.creatures(s,q).map(y=>({key:q+':'+y.uid+':'+(y.incarnation||0),refs:api.allLayers(y).map(z=>({uid:z.uid,incarnation:z.incarnation||0}))}))),died:[]};
  put(s,task('g34_DestroyCostFinish2533',p,c.id,{uid:x.uid,c,execution}));
  api.move(s,refs.map(r=>({player:p,uid:r.uid,to:'grave',toOwnerGrave:true,destroy:true,controller:p})));return true;
 }
 function death(s,x,to,destroy){const frame=s.g2533CostDeaths;if(!frame||to!=='grave'||!destroy||!api.isCreature(s,x))return;const group=frame.groups.find(g=>g.refs.some(r=>r.uid===x.uid&&r.incarnation===(x.incarnation||0)));if(group&&!frame.died.includes(group.key))frame.died.push(group.key);}
 return{discount,minimum,begin,run,chosen,validRefs,pay,death};
}
