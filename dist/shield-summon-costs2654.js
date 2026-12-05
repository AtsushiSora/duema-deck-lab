// Summon declarations reserve shield groups; their move is a separate delayed entry effect.
export function createShieldSummonCosts2654(api){
 const {put,task,choice,opt,cast}=api;
 // Declaring shields neither moves nor pays them. A stay effect only applies
 // later, when the independent entry effect actually tries to move the group.
 const pool=(s,p)=>s.players[p].shields.filter(x=>api.shieldCards(x).some(y=>!y.g37ShieldHeld));
 const group=(s,p,r)=>pool(s,p).find(x=>api.shieldGroup(x)===r.group&&api.shieldCards(x).some(y=>r.cards.some(c=>c.uid===y.uid&&c.serial===(y.zoneSerial||0))));
 const ref=x=>({group:api.shieldGroup(x),cards:api.shieldCards(x).map(y=>({uid:y.uid,serial:y.zoneSerial||0}))});
 function discount(s,p,c){return c.g2654ShieldCost&&!c.g2654Handled?Math.min(2,pool(s,p).length):0;}
 function begin(s,p,c,args){
  if(!c.g2654ShieldCost||args[1]||args[4]?.fixedPayment||args[4]?.g2654Handled)return false;
  const x=s.players[p][args[5]]?.find(x=>x.uid===args[0]);if(!x)return false;
  put(s,task('g34_ShieldSummonCost2654',p,c.id,{c,args,serial:x.zoneSerial||0,selected:[]}));return true;
 }
 function valid(s,t){const x=s.players[t.p][t.args[5]]?.find(x=>x.uid===t.args[0]&&(x.zoneSerial||0)===t.serial);return x&&t.selected.every(r=>group(s,t.p,r));}
 function quote(t){const old=t.args[4];return {...t.c,...(typeof old==='object'?old:old!==null?{cost:old}:{}),g2654Handled:true,g2654Groups:t.selected,g39Reduction:(old?.g39Reduction||0)+t.selected.length};}
 function run(s,t){
  if(t.op==='g34_ShieldSummonEntry2654'){
   const ids=t.groups.flatMap(r=>{const x=group(s,t.p,r);return x?[x.uid]:[];});
   if(ids.length)api.moveShields(s,t.p,ids,'hand',{noST:true,allowPrintedST:false});return true;
  }
  if(t.op!=='g34_ShieldSummonCost2654')return false;
  if(!valid(s,t))return true;
  const rows=t.selected.length<2?pool(s,t.p).filter(x=>!t.selected.some(r=>r.group===api.shieldGroup(x))):[];
  choice(s,t,'召喚コストを少なくするシールドを2つまで選ぶ（'+t.selected.length+'/2・出た時に手札へ、S・トリガー不可）',[
   ...rows.map(x=>opt('シールド'+(s.players[t.p].shields.indexOf(x)+1),ref(x),5)),
   ...(api.canPay(s,t.p,quote(t))?[opt(t.selected.length+'つで確定（'+api.summonCost(s,t.p,quote(t))+'マナ）','finish',5)]:[]),opt('召喚をやめる',null,-1000)
  ]);return true;
 }
 function chosen(s,t,v){if(t.op!=='g34_ShieldSummonCost2654')return false;if(!valid(s,t))return true;
  if(v==='finish'){if(api.canPay(s,t.p,quote(t))){const args=[...t.args];args[4]=quote(t);cast(s,t.p,...args);}}
  else if(v&&t.selected.length<2&&!t.selected.some(r=>r.group===v.group)&&group(s,t.p,v))put(s,{...t,selected:[...t.selected,v]});
  return true;
 }
 return {discount,begin,run,chosen};
}
