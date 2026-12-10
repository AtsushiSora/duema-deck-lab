// Actual dart results are reported per shot. Neither AI nor RNG creates a hit.
export function createExternalPhysical2744(api){
 const {put,choice,opt}=api,actors=s=>s.externalFactActors2742||[0,0];
 const rows=s=>s.players.flatMap((own,p)=>own.shields.map((x,i)=>({p,uid:x.uid,label:own.name+'のシールド'+(i+1)})));
 const valid=(s,hit)=>rows(s).some(x=>x.p===hit.p&&x.uid===hit.uid);
 const pending=s=>{if(s.decision)s.decision.externalFact2742=true;};
 const ask=(s,t)=>{
  const selected=t.selected||[],available=rows(s).filter(x=>!selected.some(y=>y.uid===x.uid&&y.p===x.p));
  choice(s,{...t,selected},'実際の射撃結果 '+(t.index+1)+'/5：この1回のダーツが当たったシールドを当たった順にすべて選び、確定してください（自分のシールドも含む）',[
   ...available.map(x=>opt(x.label,{p:x.p,uid:x.uid},0)),
   opt(selected.length?'当たったシールドを確定':'どのシールドにも当たらなかった',null,0),
   ...(selected.length?[opt('この1回の結果を選び直す','reset',0)]:[])
  ],actors(s)[t.p]);pending(s);
 };
 function run(s,t){
  if(t.op==='g34_NerfShot2744'){ask(s,t);return true;}
  if(t.op!=='g34_NerfMove2744')return false;
  const [hit,...rest]=t.remaining||[];
  if(!hit){if(t.index<4)put(s,{...t,op:'g34_NerfShot2744',index:t.index+1,selected:[],remaining:undefined});return true;}
  if(valid(s,hit)){
   const moved=api.moveShield(s,hit.p,hit.uid,'grave',{toOwnerGrave:true});
   if(moved.length)api.log(s,hit.p,'shieldGrave','実際のダーツが当たったシールドを墓地に置いた',{cardId:t.source});
   if(api.deferShieldMove1352(s,{...t,remaining:rest}))return true;
  }
  put(s,{...t,remaining:rest});return true;
 }
 function apply(s,t){
  api.log(s,t.p,'externalFactConfirmed','射撃結果 '+(t.index+1)+'/5 を実際に確認：'+(t.selected.length?t.selected.map(x=>x.label).join('、'):'当たらなかった'),{cardId:t.source});
  put(s,{...t,op:'g34_NerfMove2744',remaining:t.selected});
 }
 function chosen(s,t,v){
  if(t.op==='g34_NerfReview2744'){
   if(v===true)apply(s,t);else if(v===false){api.log(s,actors(s)[1-t.p],'externalFactDisputed','射撃結果を確認し直す',{cardId:t.source});put(s,{...t,op:'g34_NerfShot2744',selected:[]});}return true;
  }
  if(t.op!=='g34_NerfShot2744')return false;
  if(v==='reset'){put(s,{...t,selected:[]});return true;}
  if(v!==null){const hit=rows(s).find(x=>x.uid===v?.uid&&x.p===v.p);if(hit&&!t.selected.some(x=>x.uid===hit.uid&&x.p===hit.p))put(s,{...t,selected:[...t.selected,hit]});return true;}
  const report=t.selected.map(x=>x.label).join('、')||'当たらなかった';
  api.log(s,actors(s)[t.p],'externalFactReported','実際の射撃結果 '+(t.index+1)+'/5：'+report,{cardId:t.source});
  if(actors(s)[t.p]===actors(s)[1-t.p])apply(s,t);
  else{choice(s,{...t,op:'g34_NerfReview2744'},'相手の実際の射撃結果を確認 '+(t.index+1)+'/5：'+report,[opt('確認した',true,0),opt('違うので確認し直す',false,0)],actors(s)[1-t.p]);pending(s);}
  return true;
 }
 return{run,chosen};
}
