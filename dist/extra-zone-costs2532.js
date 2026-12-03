// Optional zone-to-extra reductions are selected before mana and retain exact visits.
export function createExtraZoneCosts2532(api){
 const {put,task,choice,opt,cast,zoneMove}=api;
 function pool(s,p,c){const z=c.g2532ExtraCost?.zone;if(!z||!api.canMoveZone(s,p,z))return [];return s.players[p][z].filter(x=>x.uid!==c.executionUid&&!x.faceDown);}
 function count(s,p,c){return Math.min(c.g2532ExtraCost?.maximum??Infinity,pool(s,p,c).length);}
 function discount(s,p,c){return c.type==='spell'&&!c.g2532Handled?count(s,p,c)*(c.g2532ExtraCost?.amount||0):0;}
 function minimum(s,p,c){return c.g2532ExtraCost?.minimum&&((c.g2532Handled?c.g2532Moved:count(s,p,c))>0)?c.g2532ExtraCost.minimum:0;}
 function begin(s,p,c,args){
  if(!c.g2532ExtraCost||args[1]||args[4]?.fixedPayment||args[4]?.g2532Handled||!count(s,p,c))return false;
  const x=s.players[p][args[5]||'hand']?.find(x=>x.uid===args[0]);
  if(!x)return false;
  put(s,task('g34_ExtraZoneCost2532',p,c.id,{c,args,sourceSerial:x.zoneSerial||0,selected:[]}));return true;
 }
 function quote(t,n){const old=t.args[4];return {...t.c,...(typeof old==='object'?old:old!==null?{cost:old}:{}),g2532Handled:true,g2532Moved:n,g39Reduction:(old?.g39Reduction||0)+n*t.c.g2532ExtraCost.amount};}
 function valid(s,t){const x=s.players[t.p][t.args[5]||'hand']?.find(x=>x.uid===t.args[0]);return x&&(x.zoneSerial||0)===t.sourceSerial&&api.canCast(s,t.p,t.c,t.c.summonOrigin)&&t.selected.every(r=>pool(s,t.p,t.c).some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial));}
 function run(s,t){
  if(t.op!=='g34_ExtraZoneCost2532')return false;
  if(!valid(s,t))return true;
  const available=t.selected.length<(t.c.g2532ExtraCost.maximum??Infinity)?pool(s,t.p,t.c).filter(x=>!t.selected.some(r=>r.uid===x.uid)):[];
  choice(s,t,'コスト軽減のため超次元ゾーンに置くカードを選ぶ（'+t.selected.length+'枚）',[
   ...available.map(x=>opt(api.card(x).name,{uid:x.uid,serial:x.zoneSerial||0},10,x.cardId)),
   ...(api.canPay(s,t.p,quote(t,t.selected.length))?[opt(t.selected.length?'選んだカードを置いて唱える':'置かずに唱える','finish',5)]:[]),opt('唱えるのをやめる',null,-1000)
  ]);return true;
 }
 function chosen(s,t,v){
  if(t.op!=='g34_ExtraZoneCost2532')return false;
  if(!valid(s,t))return true;
  if(v==='finish'){
   if(!api.canPay(s,t.p,quote(t,t.selected.length)))return true;
   let n=0;for(const r of t.selected)if(zoneMove(s,t.p,t.c.g2532ExtraCost.zone,r.uid,'extra',t))n++;
   const args=[...t.args];args[4]=quote(t,n);cast(s,t.p,...args);
  }else if(v&&t.selected.length<(t.c.g2532ExtraCost.maximum??Infinity)&&pool(s,t.p,t.c).some(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial)&&!t.selected.some(r=>r.uid===v.uid))put(s,{...t,selected:[...t.selected,v]});
  return true;
 }
 return {discount,minimum,begin,run,chosen};
}
