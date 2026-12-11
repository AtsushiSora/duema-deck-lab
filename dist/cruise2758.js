// A person reports actual physical contact. This is not a game choice of targets.
export function createCruise2758(api){
 const actors=s=>s.externalFactActors2742||[0,0];
 function ask(s,t,title,options,p=actors(s)[t.p]){api.choice(s,t,title,options,p);s.decision.externalFact2742=true;}
 function pick(s,t){const selected=new Set(t.selected||[]);ask(s,{...t,op:'g34_CruiseContact2758'},'実際に着地した実物カードが触れていた、相手の場のカードをすべて申告してください。クリーチャー以外・下のカード・封印も含みます。触れていないカードは申告しないでください。',t.rows.map(r=>api.opt((selected.has(r.uid)?'✓ ':'')+r.label,r.uid,0)).concat(api.opt('実際の接触結果を確認した（'+selected.size+'枚）','done',0)));}
 function apply(s,t){const refs=t.rows.filter(r=>t.selected.includes(r.uid));api.log(s,t.p,'externalContactConfirmed','Treasure cruise：実物カードの接触'+refs.length+'枚を確認',{cardId:t.source,uids:refs.map(r=>r.uid)});api.cruiseMove2758(s,t.p,refs);}
 function run(s,t){
  if(t.op==='g34_Cruise2758'){ask(s,t,'実際にこのカードを頭に乗せて掛け声を言い、頭から場へ振り落としましたか？',[api.opt('実際に行った。接触結果を申告する',true,0),api.opt('行わず、普通に場に出す',false,0)]);return true;}
  return false;
 }
 function chosen(s,t,v){
  if(t.op==='g34_Cruise2758'){if(v===true)pick(s,{...t,rows:api.cruiseRows2758(s,1-t.p),selected:[]});return true;}
  if(t.op==='g34_CruiseContact2758'){
   if(v!=='done'){if(t.rows.some(r=>r.uid===v))pick(s,{...t,selected:t.selected.includes(v)?t.selected.filter(uid=>uid!==v):[...t.selected,v]});return true;}
   const a=actors(s);api.log(s,a[t.p],'externalContactReported','Treasure cruise：実物カードが接触したと申告したカードは'+t.selected.length+'枚',{cardId:t.source,uids:t.selected});
   if(a[t.p]===a[1-t.p])apply(s,t);else ask(s,{...t,op:'g34_CruiseReview2758'},'相手の実際の動作と接触結果を確認してください。\n'+t.rows.filter(r=>t.selected.includes(r.uid)).map(r=>r.label).join('\n')+'\n計'+t.selected.length+'枚',[api.opt('実際の動作と接触結果を確認した',true,0),api.opt('違うので確認し直す',false,0)],a[1-t.p]);return true;
  }
  if(t.op==='g34_CruiseReview2758'){if(v===true)apply(s,t);else pick(s,{...t,selected:[]});return true;}
  return false;
 }
 return{run,chosen};
}
