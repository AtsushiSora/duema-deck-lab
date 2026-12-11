// An actual observation, entered by a person and confirmed by the other seat.
export function createExternalNumber2749(api){
 const {choice,opt,put}=api,actors=s=>s.externalFactActors2742||[0,0];
 const title='コロコロチャンネルの実際に確認したチャンネル登録者数を数字で入力してください';
 const valid=text=>/^\d{1,16}$/.test(text)&&Number.isSafeInteger(Number(text))&&Number(text)<=Number.MAX_SAFE_INTEGER-12250;
 function ask(s,t){const digits=t.digits||'',options=[];for(let i=0;i<=9;i++){const next=digits==='0'?String(i):digits+String(i);if(valid(next))options.push(opt(String(i),String(i),0));}if(digits)options.push(opt('1桁戻す','back',0));if(valid(digits))options.push(opt(Number(digits).toLocaleString('ja-JP')+'人と確認した','confirm',0));choice(s,t,title+'\n入力：'+(digits||'未入力')+'（省略表示から推測した数は入力しない）',options,actors(s)[t.p]);s.decision.externalFact2742=true;}
 function apply(s,t){for(const ref of t.subjects||[{p:t.p,uid:t.uid,incarnation:t.incarnation}]){const x=s.players[ref.p].battle.find(x=>api.allLayers(x).some(y=>y.uid===ref.uid&&(y.incarnation||0)===(ref.incarnation||0)));if(x)(x.powerModifiers??=[]).push({amount:Number(t.digits),g1237BattleToken:t.battleToken,g2749Subscribers:true});}api.log(s,actors(s)[t.p],'externalNumberConfirmed','実際に確認したコロコロチャンネル登録者数：'+Number(t.digits).toLocaleString('ja-JP')+'人',{cardId:t.source,value:Number(t.digits)});}
 function run(s,t){if(t.op!=='g34_NoelSubscribers2749')return false;ask(s,t);return true;}
 function chosen(s,t,v){
  if(t.op==='g34_NoelSubscribersReview2749'){if(v===true&&valid(t.digits))apply(s,t);else if(v===false)put(s,{...t,op:'g34_NoelSubscribers2749',digits:''});return true;}
  if(t.op!=='g34_NoelSubscribers2749')return false;
  if(v==='back')put(s,{...t,digits:(t.digits||'').slice(0,-1)});
  else if(v==='confirm'&&valid(t.digits)){
   api.log(s,actors(s)[t.p],'externalNumberReported','実際に確認したコロコロチャンネル登録者数の申告：'+Number(t.digits).toLocaleString('ja-JP')+'人',{cardId:t.source,value:Number(t.digits)});const a=actors(s);if(a[t.p]===a[1-t.p])apply(s,t);
   else{choice(s,{...t,op:'g34_NoelSubscribersReview2749'},'相手の実際の確認結果：コロコロチャンネル登録者数 '+Number(t.digits).toLocaleString('ja-JP')+'人',[opt('実際の数を確認した',true,0),opt('確認し直す',false,0)],a[1-t.p]);s.decision.externalFact2742=true;}
  }else if(typeof v==='string'&&/^\d$/.test(v)){const next=t.digits==='0'?v:(t.digits||'')+v;if(valid(next))put(s,{...t,digits:next});}
  return true;
 }
 return{run,chosen};
}
