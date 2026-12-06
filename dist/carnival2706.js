// Native Period alternative costs and ordered non-summon Dolsuzaku entry.
export function createCarnival2706(api,h){
 const{card,faces,effective,put,task,choice,opt,remove,clear,cast}=api;
 const mado=c=>String(c.race||'').split('/').includes('魔導具'),dols=c=>c.type==='creature'&&String(c.race||'').includes('ドルスザク');
 const ref=(x,origin)=>({uid:x.uid,origin,serial:x.zoneSerial||0,incarnation:x.incarnation||0});
 const present=(s,p,r)=>s.players[p][r.origin]?.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial&&(r.origin!=='battle'||(x.incarnation||0)===r.incarnation));
 const costRows=(s,p,origin)=>api.canMoveZone(s,p,origin)?s.players[p][origin].filter(x=>!x.sealed&&!x.faceDown&&(origin==='battle'?mado(effective(x,s))&&api.canLeave(s,p,x,{to:'deck',destroy:false,replacement:true}):faces(api.zoneCard(s,p,x,origin)).some(mado))):[];
 function plan(s,p,x,origin,{effectOrigins=[]}={}){
  const c=x&&api.zoneCard(s,p,x,origin);if(!c?.g2706Period||x.faceDown||api.handAbilityIgnored(s,x)||!api.canMoveZone(s,p,origin)||!api.canCast(s,p,c,origin)||!api.canExecuteUnpaid(s,p,c))return null;
  const permits=effectOrigins.includes(origin)?[null]:api.costAltPermits568(s,p,x,c,origin);if(!permits.length||costRows(s,p,'battle').length<2||costRows(s,p,'grave').filter(y=>y.uid!==x.uid).length<2)return null;return{c,permits};
 }
 function actions(s,p,scope={}){return['hand','mana','grave'].flatMap(origin=>s.players[p][origin].flatMap(x=>{
  if(!card(x).g2706Period)return[];const q=plan(s,p,x,origin,scope);return q?q.permits.map(permit=>({kind:'play',alternative:'sixPhoto',role:'carnival2706',uid:x.uid,cardId:x.cardId,origin,manaPermit:permit,cost:0,label:'無月の門・終：場と墓地の魔導具を2つずつ山札の下へ'})):[];
 }));}
 function startCost(s,p,x,origin,permit,effectPermission=false){put(s,task('g34_PeriodCost2706',p,x.cardId,{actor:ref(x,origin),permit,effectPermission,selected:[],stage:'battle'}));}
 function alternative(s,p,a,scope={}){const x=s.players[p][a.origin]?.find(x=>x.uid===a.uid),q=plan(s,p,x,a.origin,scope);if(q&&q.permits.includes(a.manaPermit??null))startCost(s,p,x,a.origin,a.manaPermit??null,scope.effectOrigins?.includes(a.origin));}
 function begin(s,p,c,args){if(!c.g2706Period||args[1]||args[4]?.g2706Handled||args[4]?.fixedPayment)return false;const x=s.players[p][args[5]]?.find(x=>x.uid===args[0]),effectPermission=args[6]!=='S・トリガー',q=plan(s,p,x,args[5],{effectOrigins:effectPermission?[args[5]]:[]});if(!q)return false;
  choice(s,task('g34_PeriodOffer2706',p,c.id,{args,effectPermission}), '卍夜の降凰祭の唱え方を選ぶ',[opt('通常のマナコストを支払う',false,0),opt('無月の門・終で唱える',true,10)]);return true;
 }
 const pool=(s,t)=>['hand','grave',...(t.lookedDeck?['deck']:[])].flatMap(origin=>api.canMoveZone(s,t.p,origin)?s.players[t.p][origin].filter(x=>!x.faceDown&&(origin!=='deck'||t.ids.includes(x.uid))).map(x=>({x,r:ref(x,origin)})):[]);
 const label=(r,x)=>({deck:'山札',hand:'手札',grave:'墓地'}[r.origin])+': '+card(x).name;
 function finish(s,t){
  const target=t.target&&present(s,t.p,t.target),materials=t.materials||[];
  if(target&&materials.every(r=>present(s,t.p,r)))put(s,task('g34_Put',t.p,t.source,{origin:t.target.origin,target:target.uid,execution:false,g2706Materials:materials}));
  put(s,{...t,op:'g34_CarnivalFinish2706'});
 }
 function run(s,t){switch(t.op){
  case'g34_PeriodCost2706':{
   const x=present(s,t.p,t.actor),q=x&&plan(s,t.p,x,t.actor.origin,{effectOrigins:t.effectPermission?[t.actor.origin]:[]});if(!q||!q.permits.includes(t.permit)||!t.selected.every(r=>present(s,t.p,r)))break;
   const rows=costRows(s,t.p,t.stage).filter(x=>!t.selected.some(r=>r.uid===x.uid));choice(s,t,(t.stage==='battle'?'場':'墓地')+'から山札の下へ置く魔導具を2つ選ぶ（'+t.selected.filter(r=>r.origin===t.stage).length+'/2）',[...rows.map(x=>opt(card(x).name,ref(x,t.stage),0,x.cardId)),opt('唱えるのをやめる',null,-1000)]);break;
  }
  case'g34_PeriodMove2706':{
   const rows=t.selected.map(r=>present(s,t.p,r));if(rows.some(x=>!x)||!present(s,t.p,t.actor))break;
   const labels=rows.flatMap(x=>api.allLayers(x).map(x=>({uid:x.uid,cardId:x.cardId}))),watchers=api.mugenWatchers2706(s,t.p);
   put(s,{...t,op:'g34_PeriodGrave2706',labels,watchers});
   api.move(s,t.selected.filter(r=>r.origin==='battle').map(r=>({player:t.p,uid:r.uid,to:'deck',destroy:false,replacement:true,toOwnerDeck:true,controller:t.p})));break;
  }
  case'g34_PeriodGrave2706':{
   for(const r of t.selected.filter(r=>r.origin==='grave')){const x=present(s,t.p,r);if(!x)continue;remove(s.players[t.p].grave,x.uid);clear(x,'deck');api.addZone(s,x.cardOwner??t.p,'deck',x);}
   put(s,{...t,op:'g34_PeriodOrder2706',owners:[s.active,1-s.active],index:0,ordered:[]});break;
  }
  case'g34_PeriodOrder2706':{
   const owner=t.owners[t.index];if(owner===undefined){const x=present(s,t.p,t.actor),q=x&&planAfterCost(s,t.p,x,t.actor.origin,t.permit,t.effectPermission);if(q){cast(s,t.p,x.uid,true,null,0,null,t.actor.origin,'無月の門・終',t.effectPermission&&t.actor.origin==='grave',t.permit);api.mugenUsed2706(s,t.p,t.watchers);}break;}
   const deck=s.players[owner].deck,rows=t.labels.filter(r=>deck.some(x=>x.uid===r.uid)&&!t.ordered.includes(r.uid));
   if(rows.length<=1){const ids=[...t.ordered,...rows.map(r=>r.uid)],cards=ids.map(uid=>remove(deck,uid)).filter(Boolean);deck.push(...cards);put(s,{...t,index:t.index+1,ordered:[]});}
   else choice(s,t,'山札の下に置く順番（先に選んだカードが上）',rows.map(r=>opt(card(r.cardId).name,r.uid,0,r.cardId)),owner);break;
  }
  case'g34_Carnival2706':put(s,{...t,op:'g34_CarnivalSearch2706',lookedDeck:false,ids:[],materials:[]});break;
  case'g34_CarnivalSearch2706':{
   const rows=pool(s,t).filter(({x})=>faces(card(x)).some(dols));choice(s,t,'出すドルスザクを1体選ぶ（魔導具は次に0～4枚選ぶ）',[...rows.map(({x,r})=>opt(label(r,x),r,20+api.cost(card(x)),x.cardId)),...(!t.lookedDeck&&!api.deckLocked(s,t.p)&&api.canMoveZone(s,t.p,'deck')?[opt('山札も見て探す','look',5)]:[]),opt('出さずに終える',null,0)]);break;
  }
  case'g34_CarnivalMaterials2706':{
   const rows=pool(s,t).filter(({x})=>x.uid!==t.target.uid&&!t.materials.some(r=>r.uid===x.uid)&&faces(card(x)).some(mado));
   choice(s,t,'下に置く魔導具を選ぶ（'+t.materials.length+'/4・選んだ順に下から重ねる）',[...(t.materials.length<4?rows.map(({x,r})=>opt(label(r,x),r,5,x.cardId)):[]),...(!t.lookedDeck&&!api.deckLocked(s,t.p)&&api.canMoveZone(s,t.p,'deck')?[opt('山札も見て探す','look',2)]:[]),opt('この枚数で出す','finish',10)]);break;
  }
  case'g34_CarnivalFinish2706':for(const uid of t.ids||[])h.release(s,t.p,uid);if(t.lookedDeck)api.shuffleLibrary(s,t.p,[],t.source);api.deckCheck(s,t.p);break;
  default:return false;
 }return true;}
 function planAfterCost(s,p,x,origin,permit,effectPermission){const c=api.zoneCard(s,p,x,origin);return api.canMoveZone(s,p,origin)&&api.canCast(s,p,c,origin)&&api.canExecuteUnpaid(s,p,c)&&(effectPermission||api.costAltPermits568(s,p,x,c,origin).includes(permit));}
 function chosen(s,t,v){switch(t.op){
  case'g34_PeriodOffer2706':{
   const args=[...t.args],x=s.players[t.p][args[5]]?.find(x=>x.uid===args[0]);if(v){const q=x&&plan(s,t.p,x,args[5],{effectOrigins:t.effectPermission?[args[5]]:[]});if(q&&q.permits.includes(args[8]??null))startCost(s,t.p,x,args[5],args[8]??null,t.effectPermission);}else{args[4]={...(args[4]||{}),g2706Handled:true};cast(s,t.p,...args);}break;
  }
  case'g34_PeriodCost2706':if(v&&present(s,t.p,v)&&!t.selected.some(r=>r.uid===v.uid)){
   const selected=[...t.selected,v],n=selected.filter(r=>r.origin===t.stage).length;put(s,{...t,selected,...(n===2?t.stage==='battle'?{stage:'grave'}:{op:'g34_PeriodMove2706'}:{})});
  }break;
  case'g34_PeriodOrder2706':put(s,{...t,ordered:[...t.ordered,v]});break;
  case'g34_CarnivalSearch2706':case'g34_CarnivalMaterials2706':
   if(v==='look'){const ids=h.look(s,{...t,n:s.players[t.p].deck.length,g201Search:true});put(s,{...t,lookedDeck:true,ids});}
   else if(t.op==='g34_CarnivalSearch2706'){if(v)put(s,{...t,op:'g34_CarnivalMaterials2706',target:v});else put(s,{...t,op:'g34_CarnivalFinish2706'});}
   else if(v==='finish')finish(s,t);else if(v&&present(s,t.p,v)&&t.materials.length<4&&!t.materials.some(r=>r.uid===v.uid))put(s,{...t,materials:[...t.materials,v]});break;
  default:return false;
 }return true;}
 return{actions,alternative,begin,run,chosen};
}
