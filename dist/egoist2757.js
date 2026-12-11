// The palm is an actual non-card evolution base. Never insert a synthetic card in physical zones.
export function createEgoist2757(api){
 const actors=s=>s.externalFactActors2742||[0,0],clone=x=>x?structuredClone(x):null;
 const titles=['何も起きていない','進化元の実際の手が台を離れた','この実物カードが台に直接触れた','手が離れ、その後カードも台に直接触れた'];
 function choose(s,t,title,choices,p=actors(s)[t.p]){api.choice(s,t,title,choices,p);s.decision.externalFact2742=true;}
 function resume(s,t){const d=clone(t.resumeDecision);if(d?.task?.op==='g16DefenseSelect'){s.decision=null;api.put(s,d.task);}else s.decision=d;}
 function age(s,t){choose(s,{...t,op:'g34_EgoAge2757'},'実際の年齢の「10の位」だけを選んでください（例：38歳なら3、8歳なら0、105歳なら0）。確認した数字は変更するまで保持します。',Array.from({length:10},(_,n)=>api.opt(String(n)+'枚ブレイク（10の位が'+n+'）',n,0)));}
 function applyAge(s,t,n){s.externalConditions2750??=[{},{}];s.externalConditions2750[t.p].age2757=n;api.log(s,t.p,'externalStatusConfirmed','実際の年齢の10の位：'+n,{cardId:t.source,owner:t.p,condition:'age2757',value:n});resume(s,t);}
 function events(s,t){const i=t.index||0,r=t.subjects[i];if(!r){reviewEvents(s,t);return;}const x=s.players[t.p].battle.find(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation);if(!x){events(s,{...t,index:i+1,values:[...(t.values||[]),0]});return;}const valid=x.g2757PalmBase?[0,1,2,3]:[0,2];choose(s,{...t,op:'g34_EgoEvents2757',index:i},'今起きた実際の出来事を確認：'+api.card(x).name+'（場の'+(i+1)+'体目）\n能力が有効だった時点の出来事だけを申告してください。',valid.map(v=>api.opt(titles[v],v,0)));}
 function reviewEvents(s,t){const a=actors(s),lines=t.subjects.map((r,i)=>(i+1)+'体目：'+titles[t.values[i]||0]).join('\n');api.log(s,a[t.p],'externalEventReported','エゴイストの実際の出来事\n'+lines,{cardId:t.source,values:t.values});if(a[t.p]===a[1-t.p])applyEvents(s,t);else choose(s,{...t,op:'g34_EgoEventsReview2757'},'相手の実際の出来事を確認してください\n'+lines,[api.opt('確認した',true,0),api.opt('違うので申告し直す',false,0)],a[1-t.p]);}
 function applyEvents(s,t){const tasks=[];for(const[r,i]of t.subjects.map((r,i)=>[r,i])){const n=t.values[i]===3?2:t.values[i]?1:0;for(let j=0;j<n;j++)tasks.push({op:'g34_EgoReturn2757',p:t.p,source:t.source,uid:r.uid,incarnation:r.incarnation});}api.log(s,t.p,'externalEventConfirmed','エゴイストの実際の出来事を確認',{cardId:t.source,values:t.values,triggerCount:tasks.length});s.decision=null;api.put(s,...tasks,{op:'g34_EgoResume2757',p:t.p,source:t.source,resumeDecision:t.resumeDecision});}
 function begin(s,t){if(t.key==='age2757')age(s,t);else events(s,{...t,index:0,values:[]});}
 function chosen(s,t,v){
  if(t.op==='g34_EgoAge2757'){if(!Number.isInteger(v)||v<0||v>9)throw Error('実際の10の位を確認してください');const a=actors(s);api.log(s,a[t.p],'externalStatusReported','実際の年齢の10の位：'+v,{cardId:t.source,owner:t.p,value:v});if(a[t.p]===a[1-t.p])applyAge(s,t,v);else choose(s,{...t,op:'g34_EgoAgeReview2757',value:v},'相手が確認した実際の年齢の10の位：'+v,[api.opt('確認した',true,0),api.opt('確認し直す',false,0)],a[1-t.p]);return true;}
  if(t.op==='g34_EgoAgeReview2757'){if(v===true)applyAge(s,t,t.value);else age(s,t);return true;}
  if(t.op==='g34_EgoEvents2757'){events(s,{...t,index:t.index+1,values:[...t.values,v]});return true;}
  if(t.op==='g34_EgoEventsReview2757'){if(v===true)applyEvents(s,t);else events(s,{...t,index:0,values:[]});return true;}
  return false;
 }
 function run(s,t){if(t.op==='g34_EgoReturn2757'){const x=s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===t.incarnation);if(x)api.move(s,[{player:t.p,uid:x.uid,to:'hand',toOwnerHand:true,destroy:false,controller:t.p}]);return true;}if(t.op==='g34_EgoResume2757'){resume(s,t);return true;}return false;}
 return{begin,chosen,run};
}
