// 601.1e/f: choose reductions first; fix and pay mana before moving whole shield groups.
// References and continuations contain no physical cards outside tracked game zones.
export function createGammaShieldCosts2739(api){
 const {put,task,choice,opt}=api;
 const ref=x=>({group:api.shieldGroup(x),cards:api.shieldCards(x).map(y=>({uid:y.uid,serial:y.zoneSerial||0}))});
 const pool=(s,p,c)=>s.players[p].shields.filter(x=>api.shieldCards(x).every(y=>!y.g37ShieldHeld&&!(c.summonOrigin==='shields'&&y.uid===c.executionUid))&&!(c.g2707Refs||[]).some(r=>r.origin==='shields'&&api.shieldCards(x).some(y=>r.uid===y.uid)));
 const live=(s,p,r)=>s.players[p].shields.find(x=>api.shieldGroup(x)===r.group&&r.cards.every(q=>api.shieldCards(x).some(y=>y.uid===q.uid&&(y.zoneSerial||0)===q.serial)));
 const reusable=(s,p)=>!!api.shieldStaySource1352(s,p);
 const available=(s,p,c,refs)=>pool(s,p,c).filter(x=>reusable(s,p)||!refs.some(r=>r.group===api.shieldGroup(x)));
 function capacity(s,p,c){const rows=pool(s,p,c);return rows.length?(reusable(s,p)?Infinity:Math.max(0,rows.length-(c.g2416ShieldCost?1:0))):0;}
 function valid(s,p,c,refs){return refs.length<=capacity(s,p,c)&&new Set(refs.map(r=>r.source)).size===refs.length&&refs.every(r=>live(s,p,r)&&pool(s,p,c).includes(live(s,p,r)))&&(reusable(s,p)||new Set(refs.map(r=>r.group)).size===refs.length);}
 // Automatic legal-action quotes must not spend the last shield twice. These
 // native optional reductions each quote one shield card for a one-mana saving.
 function overlap(s,p,c,n){return n&&!reusable(s,p)&&n>=pool(s,p,c).length&&((c.g2707FourCost&&!c.g2707Handled)||(c.g2711OffboardCost&&!c.g2711Handled))?1:0;}
 function choose(s,t){put(s,{...t,op:'g34_GammaPick2739'});}
 function pay(s,p,c,after){if(!c.g2739Costs?.length){put(s,after);return;}put(s,task('g34_GammaPay2739',p,c.id,{refs:c.g2739Costs,after}));}
 function run(s,t){switch(t.op){
 case'g34_GammaPick2739':{
  const c={...t.c,g464Reducers:t.selected},refs=t.g2739Costs||[];
  choice(s,t,'ガンマ＝ガンマ：軽減のコストにするシールドを選ぶ',[
   ...available(s,t.p,c,refs).map(x=>opt('シールド'+(s.players[t.p].shields.indexOf(x)+1),ref(x),10)),opt('この軽減を選ばず戻る',null,0)]);break;
 }
 case'g34_GammaPay2739':{
  if(!t.refs.length){put(s,t.after);break;}
  const [r,...rest]=t.refs,x=live(s,t.p,r),follow={...t,refs:rest};
  // Declaration was validated before mana payment. Native replacements may retain the paid shield.
  if(x){api.moveShield(s,t.p,x.uid,'grave',{handEffects:false,toOwnerGrave:true,g2739Retain:rest.flatMap(r=>r.cards.map(q=>q.uid))});if(!api.deferShieldMove1352(s,follow))put(s,follow);}
  else put(s,follow);break;
 }
 case'g34_GammaResume2739':{
  const x=api.remove(s.players[t.p].g34Holding||[],t.uid);if(x)api.finishPaidCosts2739(s,t.p,x,t.c,t.execution);break;
 }
 default:return false;
 }return true;}
 function chosen(s,t,v){if(t.op!=='g34_GammaPick2739')return false;const parent={...t,op:'g34_PayOnce464'};delete parent.provider;
  if(v&&available(s,t.p,t.c,t.g2739Costs||[]).some(x=>api.shieldGroup(x)===v.group))put(s,{...parent,selected:[...t.selected,t.provider],g2739Costs:[...(t.g2739Costs||[]),{...v,source:t.provider}]});
  else put(s,parent);return true;
 }
 return {pool,capacity,available,valid,overlap,choose,pay,run,chosen};
}
