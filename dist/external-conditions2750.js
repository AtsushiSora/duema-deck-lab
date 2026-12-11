import {gameOutcome} from './game-outcome.js';
// Confirm once, then retain the actual state until a person reports a change.
// This first condition changes blocking only; updates are limited to stable windows.
export const EXTERNAL_CONDITIONS2750={sunglasses:{label:'サングラス',source:'dmex08-146',question:'このカードを使う側の確認役は、実際にサングラスをかけていますか？',yes:'実際にかけている',no:'かけていない'}};
export function createExternalConditions2750(api){
 const actors=s=>s.externalFactActors2742||[0,0],saved=(s,p,key)=>s.externalConditions2750?.[p]?.[key];
 function sources(s,p){return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&api.isCreature(s,x)&&api.effective(x,s)?.g2750Sunglasses&&!api.ignored(s,x));}
 function needs(s){if(!!gameOutcome(s))return null;for(const p of[s.active,1-s.active])if(sources(s,p).length&&typeof saved(s,p,'sunglasses')!=='boolean')return{p,key:'sunglasses'};return null;}
 function stable(s){return !gameOutcome(s)&&!s.lossEvent&&!s.leaving&&!s.battleResolution&&!s.triggers&&!s.extTasks?.length&&!s.pendingEffects?.length&&(!s.decision||s.decision.type==='block'||s.decision.task?.op==='g16DefenseSelect');}
 function ask(s,t){const f=EXTERNAL_CONDITIONS2750[t.key];api.choice(s,t,'実際の状況を確認：'+f.question+'\n確認後は、状況が変わった時に「場外の状況」から更新してください。',[api.opt(f.yes,true,0),api.opt(f.no,false,0),...(!t.initial?[api.opt('変更せずに戻る',null,0)]:[])],actors(s)[t.p]);s.decision.externalFact2742=true;}
 function begin(s,p,key,observer,{initial=false}={}){
  if(![0,1].includes(p)||!Object.hasOwn(EXTERNAL_CONDITIONS2750,key)||actors(s)[p]!==observer)throw Error('この側の場外条件は変更できません');
  if(s.decision?.externalFact2742||!!gameOutcome(s)||!initial&&!stable(s)||typeof saved(s,p,key)!=='boolean'&&!sources(s,p).length)throw Error('効果・支払いの解決後に場外の状況を更新してください');
  ask(s,{op:'g34_ExternalStatus2750',p,key,source:EXTERNAL_CONDITIONS2750[key].source,initial:initial||typeof saved(s,p,key)!=='boolean',resumeDecision:s.decision?structuredClone(s.decision):null});
 }
 function restore(s,t,refresh=false){const d=t.resumeDecision?structuredClone(t.resumeDecision):null;if(refresh&&d?.task?.op==='g16DefenseSelect'){s.decision=null;api.put(s,d.task);}else s.decision=d;}
 function confirm(s,t,value){
  const f=EXTERNAL_CONDITIONS2750[t.key];s.externalConditions2750??=[{},{}];s.externalConditions2750[t.p][t.key]=value;
  api.log(s,t.p,'externalStatusConfirmed',f.label+'：'+(value?f.yes:f.no)+'（実際の状態を確認。変更するまで保持）',{cardId:t.source,owner:t.p,condition:t.key,value});restore(s,t,true);
 }
 function chosen(s,t,v){
  if(!['g34_ExternalStatus2750','g34_ExternalStatusReview2750'].includes(t.op))return false;
  if(t.op==='g34_ExternalStatusReview2750'){
   if(v===true)confirm(s,t,t.reported);else if(v===false)ask(s,{...t,op:'g34_ExternalStatus2750'});
   return true;
  }
  if(v===null&&!t.initial){restore(s,t);return true;}
  if(typeof v!=='boolean'){ask(s,t);return true;}
  const a=actors(s),f=EXTERNAL_CONDITIONS2750[t.key];api.log(s,a[t.p],'externalStatusReported',f.label+'の申告：'+(v?f.yes:f.no),{cardId:t.source,owner:t.p,condition:t.key,value:v});
  if(a[t.p]===a[1-t.p])confirm(s,t,v);
  else{api.choice(s,{...t,op:'g34_ExternalStatusReview2750',reported:v},'相手の実際の状況を確認：'+f.label+'「'+(v?f.yes:f.no)+'」',[api.opt('確認した',true,0),api.opt('違うので確認し直す',false,0)],a[1-t.p]);s.decision.externalFact2742=true;}
  return true;
 }
 function ensure(s){if(s.decision?.externalFact2742||s.lossEvent||s.leaving)return;const n=needs(s);if(n)begin(s,n.p,n.key,actors(s)[n.p],{initial:true});}
 function model(s,observer){const out=[];for(const p of[0,1])for(const [key,f]of Object.entries(EXTERNAL_CONDITIONS2750)){const value=saved(s,p,key);if(typeof value!=='boolean'&&!sources(s,p).length)continue;out.push({owner:p,key,label:f.label,value:typeof value==='boolean'?value:null,canUpdate:actors(s)[p]===observer&&stable(s),own:actors(s)[p]===observer});}return out;}
 return{begin,chosen,ensure,needs,model};
}
