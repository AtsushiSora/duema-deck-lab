// Resolve printed hand/shield costs using actual grave arrivals and native replay.
export function createOffboardSummonCost2711(api){
 const {card,effective,put,task,choice,opt,cast}=api;
 const source=(s,p,c)=>s.players[p][c.summonOrigin||'hand']?.find(x=>c.executionUid?x.uid===c.executionUid:x.cardId===c.id);
 const enabled=(s,p,c)=>c.g2711OffboardCost&&c.type==='creature'&&!c.crossing&&!api.creatures(s,1-p).some(x=>effective(x,s).noCostReduction)&&(!source(s,p,c)||!api.handAbilityIgnored(s,source(s,p,c)));
 function rows(s,p,c,zone){if(!api.canMoveZone(s,p,zone))return[];const own=s.players[p],items=zone==='shields'?own.shields.flatMap((root,i)=>api.shieldCards(root).map((x,j)=>({x,label:'シールド'+(i+1)+'のカード'+(j+1)}))):own.hand.map(x=>({x,label:card(x).name}));const actor=source(s,p,c)?.uid;return items.filter(({x})=>x.uid!==actor&&!x.g37ShieldHeld);}
 function discount(s,p,c){return enabled(s,p,c)&&!c.g2711Handled?['hand','shields'].reduce((n,z)=>n+Number(!!rows(s,p,c,z).length),0):0;}
 function quote(t,n){const old=t.args[4];return {...t.c,...(old&&typeof old==='object'?old:old!==null?{cost:old}:{}),g2711Handled:true,g39Reduction:(old?.g39Reduction||0)+n};}
 function begin(s,p,c,args){if(!enabled(s,p,c)||args[1]||args[4]?.fixedPayment||args[4]?.g2711Handled)return false;const x=source(s,p,c);if(!x)return false;put(s,task('g34_OffboardCost2711',p,c.id,{c,args,serial:x.zoneSerial||0,selected:[]}));return true;}
 const valid=(s,t)=>{const x=source(s,t.p,t.c);return x&&(x.zoneSerial||0)===t.serial&&enabled(s,t.p,t.c);};
 function run(s,t){switch(t.op){
 case'g34_OffboardCost2711':{
  if(!valid(s,t))break;
  const available=['hand','shields'].filter(z=>!t.selected.some(r=>r.zone===z)).flatMap(zone=>rows(s,t.p,t.c,zone).map(r=>({...r,zone})));
  choice(s,t,'手札とシールドのカードを各1枚まで選ぶ（実際に墓地へ置いた枚数で軽減）',[
   ...available.map(({x,label,zone})=>opt((zone==='hand'?'手札：':'')+label,{uid:x.uid,zone,serial:x.zoneSerial||0},5,zone==='hand'?x.cardId:undefined)),
   ...(api.canPay(s,t.p,quote(t,t.selected.length))?[opt('この選択で召喚する','finish',t.g2711LastUnpayable?-1000:10)]:[]),opt('召喚をやめる',null,t.g2711LastUnpayable?0:-1000)]);break;
 }
 case'g34_OffboardHand2711':{
  const r=t.selected.find(r=>r.zone==='hand'),x=r&&s.players[t.p].hand.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial),follow={...t,op:'g34_OffboardShield2711'};
  if(x)api.discardSelected(s,t.p,[x.uid],t.source,t.p,null,follow);else put(s,follow);break;
 }
 case'g34_OffboardShield2711':{
  const r=t.selected.find(r=>r.zone==='shields'),x=r&&s.players[t.p].shields.flatMap(api.shieldCards).find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial),follow={...t,op:'g34_OffboardPay2711'};
  if(x){api.moveShields(s,t.p,[x.uid],'grave',{cardOnly:true,handEffects:false,toOwnerGrave:true});if(!api.deferShieldMove1352(s,follow))put(s,follow);}else put(s,follow);break;
 }
 case'g34_OffboardPay2711':{
  const event=s.g2015ShieldGraveEvents?.find(r=>r.id===t.event),n=event?.groups.filter(r=>r.done).length||0;
  s.g2015ShieldGraveEvents=(s.g2015ShieldGraveEvents||[]).filter(r=>r.id!==t.event);if(!s.g2015ShieldGraveEvents.length)delete s.g2015ShieldGraveEvents;
  const x=source(s,t.p,t.c);if(!x||(x.zoneSerial||0)!==t.serial){api.rejectOffboardCost2711();break;}
  const payment=quote(t,n);if(!api.canPay(s,t.p,payment)){api.rejectOffboardCost2711();break;}
  const args=[...t.args];args[4]=payment;cast(s,t.p,...args);break;
 }
 default:return false;
 }return true;}
 function chosen(s,t,v){if(t.op!=='g34_OffboardCost2711')return false;if(!valid(s,t))return true;
  if(v==='finish'){
   if(!api.canPay(s,t.p,quote(t,t.selected.length)))return true;
   const event=s.g2015ShieldEventSerial=(s.g2015ShieldEventSerial||0)+1;
   (s.g2015ShieldGraveEvents??=[]).push({id:event,offboard2711:true,groups:t.selected.map(r=>({done:false,refs:[{uid:r.uid,serial:r.serial+1}]}))});
   put(s,{...t,op:'g34_OffboardHand2711',event});
  }else if(v&&!t.selected.some(r=>r.zone===v.zone)&&rows(s,t.p,t.c,v.zone).some(r=>r.x.uid===v.uid&&(r.x.zoneSerial||0)===v.serial))put(s,{...t,selected:[...t.selected,v]});return true;
 }
 return{begin,discount,run,chosen};
}
