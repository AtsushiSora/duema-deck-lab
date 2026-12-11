import {gameOutcome} from './game-outcome.js';
// Confirm once, then retain the actual state until a person reports a change.
// Power and protection changes are accepted only between resolutions; blocking-only updates may preserve defense choices.
export const EXTERNAL_CONDITIONS2750={
 age2757:{label:'実際の年齢の10の位',source:'dmx22b-018',flag:'g2757Age',numericDigit:true,custom2757:true},
 palm2757:{label:'エゴイストの手・カードの出来事',source:'dmx22b-018',flag:'g2757Palm',custom2757:true,event:true,duringDefense:true,actionLabel:'実際の出来事を申告する'},
 opponentGrandchild:{label:'相手が自分の孫か',source:'promoy20-039',flag:'g2756Grandchild',question:'いま対戦している相手本人は、このカードを使う人の実際の孫に当たりますか？（CPUやアバターの設定ではなく、実際の関係を確認）',yes:'相手本人は実際に自分の孫',no:'相手は自分の孫ではない'},
 music:{label:'音楽',source:'dmex08-045',flag:'g2755MusicCondition',safeFutureCondition:true,question:'いま、実際に音楽が鳴っていますか？',yes:'実際に音楽が鳴っている',no:'鳴っていない'},
 rainToday:{label:'今日この街の雨',source:'dmex08-045',flag:'g2755RainToday',safeFutureCondition:true,question:'今日、いま遊んでいるこの街で、実際に雨が降りましたか？',yes:'実際に雨が降った',no:'今日は雨が降っていない'},
 sunglasses:{label:'サングラス',source:'dmex08-146',flag:'g2750Sunglasses',question:'このカードを使う側の確認役は、実際にサングラスをかけていますか？',yes:'実際にかけている',no:'かけていない',displayYes:'着用中',displayNo:'未着用',duringDefense:true},
 windWarning:{label:'風の警報・注意報',source:'dmx22b-109',flag:'g2752Wind',question:'いま遊んでいる市区町村で、名前に「風」の文字を含む警報または注意報が発令されていますか？（強風・暴風など。実際の発令情報を確認）',yes:'実際に発令されている',no:'発令されていない'},
 children18:{label:'会場の小学生',source:'dmex08-305',flag:'g2752Children',question:'いま、この会場に実際に小学生が18人以上いますか？',yes:'実際に18人以上いる',no:'18人未満'},
 handNoise:{label:'シャカパチの申告',source:'dmex08-181',flag:'g2753Bachi',event:true,duringDefense:true,actionLabel:'音が鳴ったことを申告',question:'この場のバチお先生がいる間に、いま相手が実際に手札のカードとカードで音を鳴らしましたか？ 次の操作へ進む前に申告してください。',yes:'実際に音が鳴った',no:'申告を取り消す'},
 nearLoss:{label:'負けそうな時の能力',source:'dmx22b-045',flag:'g2753NearLoss',event:true,duringDefense:true,actionLabel:'負けそうな時の能力を使う',question:'実際に自分がゲームに負けそうだと判断し、「うーむ、負けそうじゃ」と言って山札の上3枚を見る能力を使いますか？ 使うと、その後自分はゲームに負けます。',yes:'実際に言って能力を使う',no:'使わずに戻る'},
 djShow:{label:'デュエルジャッカー・ショー',source:'promoy7-059',flag:'g2752DjShow',question:'いま、この会場に実際にデュエルジャッカー・ショーがいますか？',yes:'実際にいる',no:'いない'}
};
export function createExternalConditions2750(api){
 const actors=s=>s.externalFactActors2742||[0,0],saved=(s,p,key)=>s.externalConditions2750?.[p]?.[key];
 const conditions=Object.entries(EXTERNAL_CONDITIONS2750),known=(key,v)=>EXTERNAL_CONDITIONS2750[key].numericDigit?Number.isInteger(v)&&v>=0&&v<=9:typeof v==='boolean';
 function sourceRows(s,p){const out=[];for(const x of s.players[p].battle){if(x.sealed||x.faceDown||!api.isCreature(s,x))continue;const c=api.effective(x,s);if(conditions.some(([,f])=>c?.[f.flag])&&!api.ignored(s,x))out.push({x,c});}return out;}
 function sources(s,p,key,rows=sourceRows(s,p)){const flag=EXTERNAL_CONDITIONS2750[key].flag;return rows.filter(r=>r.c?.[flag]).map(r=>r.x);}
 function needs(s){if(!!gameOutcome(s))return null;for(const p of[s.active,1-s.active]){const unknown=conditions.filter(([key,f])=>!f.event&&!known(key,saved(s,p,key)));if(!unknown.length)continue;const rows=sourceRows(s,p);for(const[key]of unknown)if(sources(s,p,key,rows).length)return{p,key};}return null;}
 function stable(s,key){if(EXTERNAL_CONDITIONS2750[key]?.safeFutureCondition)return !gameOutcome(s)&&!s.lossEvent&&!s.leaving&&!s.battleResolution&&!s.decision?.externalFact2742;return !gameOutcome(s)&&!s.lossEvent&&!s.leaving&&!s.battleResolution&&!s.triggers&&!s.extTasks?.length&&!s.pendingEffects?.length&&(!s.decision||EXTERNAL_CONDITIONS2750[key]?.duringDefense&&(s.decision.type==='block'||s.decision.task?.op==='g16DefenseSelect'));}
 function ask(s,t){const f=EXTERNAL_CONDITIONS2750[t.key];if(f.custom2757){api.beginEgoist2757(s,t);return;}api.choice(s,t,'実際の状況を確認：'+f.question+'\n確認後は、状況が変わった時に「場外の状況」から更新してください。',[api.opt(f.yes,true,0),api.opt(f.no,false,0),...(!t.initial?[api.opt('変更せずに戻る',null,0)]:[])],actors(s)[t.p]);s.decision.externalFact2742=true;}
 function begin(s,p,key,observer,{initial=false}={}){
  if(![0,1].includes(p)||!Object.hasOwn(EXTERNAL_CONDITIONS2750,key)||actors(s)[p]!==observer)throw Error('この側の場外条件は変更できません');
  if(key==='nearLoss'&&api.deckLocked(s,p))throw Error('山札を見ることが禁止されています');
  if(s.decision?.externalFact2742||!!gameOutcome(s)||!initial&&!stable(s,key)||!known(key,saved(s,p,key))&&!sources(s,p,key).length)throw Error('効果・支払いの解決後に場外の状況を更新してください');
  ask(s,{op:'g34_ExternalStatus2750',p,key,source:EXTERNAL_CONDITIONS2750[key].source,initial:initial||!known(key,saved(s,p,key)),resumeDecision:s.decision?structuredClone(s.decision):null,...(EXTERNAL_CONDITIONS2750[key].event?{subjects:sources(s,p,key).map(x=>({uid:x.uid,incarnation:x.incarnation||0}))}:{})});
 }
 function restore(s,t,refresh=false){const d=t.resumeDecision?structuredClone(t.resumeDecision):null;if(refresh&&d?.task?.op==='g16DefenseSelect'){s.decision=null;api.put(s,d.task);}else s.decision=d;}
 function confirm(s,t,value){
  const f=EXTERNAL_CONDITIONS2750[t.key];if(f.event){api.log(s,t.p,'externalEventConfirmed',f.label+'：'+(value?f.yes:f.no),{cardId:t.source,owner:t.p,event:t.key,value});api.resolveExternalEvent2753(s,t,value);return;}s.externalConditions2750??=[{},{}];s.externalConditions2750[t.p][t.key]=value;
  api.log(s,t.p,'externalStatusConfirmed',f.label+'：'+(value?f.yes:f.no)+'（実際の状態を確認。変更するまで保持）',{...(t.key==='music'?{}:{cardId:t.source}),owner:t.p,condition:t.key,value});restore(s,t,true);
 }
 function chosen(s,t,v){
  if(!['g34_ExternalStatus2750','g34_ExternalStatusReview2750'].includes(t.op))return false;
  if(t.op==='g34_ExternalStatusReview2750'){
   if(v===true)confirm(s,t,t.reported);else if(v===false)ask(s,{...t,op:'g34_ExternalStatus2750'});
   return true;
  }
  if(v===null&&!t.initial){restore(s,t);return true;}
  if(typeof v!=='boolean'){ask(s,t);return true;}
  const a=actors(s),f=EXTERNAL_CONDITIONS2750[t.key];api.log(s,a[t.p],'externalStatusReported',f.label+'の申告：'+(v?f.yes:f.no),{...(t.key==='music'?{}:{cardId:t.source}),owner:t.p,condition:t.key,value:v});
  if(a[t.p]===a[1-t.p])confirm(s,t,v);
  else{api.choice(s,{...t,op:'g34_ExternalStatusReview2750',reported:v},'相手の実際の状況を確認：'+f.label+'「'+(v?f.yes:f.no)+'」',[api.opt('確認した',true,0),api.opt('違うので確認し直す',false,0)],a[1-t.p]);s.decision.externalFact2742=true;}
  return true;
 }
 function ensure(s){if(s.decision?.externalFact2742||s.lossEvent||s.leaving)return;const n=needs(s);if(n)begin(s,n.p,n.key,actors(s)[n.p],{initial:true});}
 function model(s,observer){const out=[];for(const p of[0,1]){const rows=sourceRows(s,p);for(const [key,f]of conditions){const value=saved(s,p,key);if(!known(key,value)&&!sources(s,p,key,rows).length)continue;out.push({owner:p,key,label:f.label,...(f.actionLabel?{actionLabel:f.actionLabel}:{}),yes:f.displayYes||f.yes,no:f.displayNo||f.no,value:known(key,value)?value:null,...(f.numericDigit&&known(key,value)?{valueLabel:String(value)+'枚ブレイク（10の位）'}:{}),canUpdate:actors(s)[p]===observer&&stable(s,key)&&!(key==='nearLoss'&&api.deckLocked(s,p)),own:actors(s)[p]===observer});}}return out;}

 return{begin,chosen,ensure,needs,model};
}
