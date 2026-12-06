import {beginElementEntryBatch,endElementEntryBatch} from './element-entry-batch.js';
// One shared resolution selects both mana spells before moving either (CR409.1e).
export function createMinogami2705(api,h){
 const{card,faces,cost,put,task,choice,opt,remove,cast}=api;
 const refs=(s,t,owner)=>s.players[owner].mana.flatMap((x,index)=>{
  const all=faces(api.zoneCard(s,owner,x,'mana'));
  return !x.faceDown&&all.length>1?all.flatMap((c,face)=>c.type==='spell'&&cost(c)<=t.limits[owner]&&api.canMoveZone(s,owner,'mana')&&api.canExecuteUnpaid(s,t.p,c)&&api.canCast(s,t.p,c,'mana',owner)?[{uid:x.uid,serial:x.zoneSerial||0,originOwner:owner,owner:x.cardOwner??owner,index,face,c}]:[]):[];
 });
 function reserve(s,t){
  const own=s.players[t.p],id=String(s.g2705Serial=(s.g2705Serial||0)+1),selected=[];own.g34Holding??=[];
  for(const r of t.selected){const x=s.players[r.originOwner].mana.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);if(!x)continue;
   api.noteZone1653(s,r.originOwner,'mana',x);remove(s.players[r.originOwner].mana,x.uid);x.cardOwner??=r.originOwner;x.g5Origin='mana';own.g34Holding.push(x);selected.push({...r,executed:false});
  }
  (s.g2705Batches??=[]).push({id,p:t.p,source:t.source,refs:selected,remaining:selected.map(r=>r.uid)});
  put(s,task('g34_MinoNext2705',t.p,t.source,{batch:id}));
 }
 const batch=(s,t)=>s.g2705Batches?.find(b=>b.id===t.batch);
 function restorePending(s,b){
  // Unexecuted cards return from the pending state without fresh mana arrivals.
  for(const r of [...b.refs].sort((a,b)=>a.index-b.index)){const x=remove(s.players[b.p].g34Holding||[],r.uid);if(x){delete x.g5Origin;s.players[r.originOwner].mana.splice(Math.min(r.index,s.players[r.originOwner].mana.length),0,x);}}
 }
 function end(s,b){restorePending(s,b);if(b.ownsEntryBatch)endElementEntryBatch(s,'g34DeployBatch');s.g2705Batches=s.g2705Batches.filter(x=>x.id!==b.id);}
 function next(s,t,b){
  const rows=b.remaining.flatMap(uid=>{const r=b.refs.find(r=>r.uid===uid),x=s.players[b.p].g34Holding?.find(x=>x.uid===uid),c=x&&faces(api.zoneCard(s,r.originOwner,x,'mana'))[r.face];return c&&api.canExecuteUnpaid(s,b.p,c)&&api.canCast(s,b.p,c,'mana',r.originOwner)?[{r,x,c}]:[];});
  if(!rows.length){restorePending(s,b);b.deployRefs=[...b.refs].sort((a,b)=>(a.owner===s.active?0:1)-(b.owner===s.active?0:1));b.ownsEntryBatch=!s.g34DeployBatch;if(b.ownsEntryBatch)beginElementEntryBatch(s,'g34DeployBatch');put(s,{...t,op:'g34_MinoDeploy2705',index:0});return;}
  choice(s,t,'選んだツインパクト呪文を唱える順番を選ぶ',rows.map(({r,x,c})=>opt((r.originOwner===b.p?'自分':'相手')+'のマナ：'+c.name,r.uid,20+cost(c),x.cardId)));
 }
 function run(s,t){switch(t.op){
  case'g34_Minogami2705':put(s,{...t,op:'g34_MinoSelect2705',limits:s.players.map(o=>o.mana.length),owners:[t.p,1-t.p],index:0,selected:[]});break;
  case'g34_MinoSelect2705':{
   const owner=t.owners[t.index];if(owner===undefined){reserve(s,t);break;}
   const rows=refs(s,t,owner);choice(s,t,(owner===t.p?'自分':'相手')+'のマナからコスト'+t.limits[owner]+'以下のツインパクト呪文を1枚まで選ぶ',[...rows.map(r=>opt(r.c.name,r,15+cost(r.c),s.players[owner].mana.find(x=>x.uid===r.uid).cardId)),opt('選ばない',null,0)]);break;
  }
  case'g34_MinoNext2705':{const b=batch(s,t);if(b)next(s,t,b);break;}
  case'g34_MinoAfterCast2705':{
   const b=batch(s,t),r=b?.refs.find(r=>r.uid===t.target);if(!r)break;
   const x=s.players[r.owner].grave.find(x=>x.uid===r.uid);if(r.executed&&x)r.graveSerial=x.zoneSerial||0;
   put(s,{...t,op:'g34_MinoNext2705'});break;
  }
  case'g34_MinoDeploy2705':{
   const b=batch(s,t);if(!b)break;const r=b.deployRefs[t.index];if(!r){end(s,b);break;}
   put(s,{...t,index:t.index+1});
   const x=s.players[r.owner].grave.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.graveSerial);
   if(!r.executed||r.graveSerial===undefined||!x||!api.canMoveZone(s,r.owner,'grave'))break;
   const element=faces(card(x)).findIndex(c=>c.type!=='spell');
   if(element>=0)put(s,task('g34_Put',r.owner,b.source,{origin:'grave',target:r.uid,face:element,controller:b.p,execution:false}));break;
  }
  case'g34_T2D2705':{
   const ids=h.look(s,{...t,n:2,public:true,g1660PublicReveal:true,g1826PublicReveal:true});
   put(s,{...t,op:'g34_T2DPick2705',ids,twins:ids.filter(uid=>card(s.players[t.p].deck.find(x=>x.uid===uid)).spellFace),index:0,g1660PublicPeek:s.players[t.p].deck.filter(x=>ids.includes(x.uid)).map(x=>({id:x.cardId,label:'公開した山札'}))});break;
  }
  case'g34_T2DPick2705':{
   const x=s.players[t.p].deck.find(x=>x.uid===t.twins[t.index]);if(!x){if(t.index<t.twins.length)put(s,{...t,index:t.index+1});else{put(s,{...t,op:'g34_LookRest530',rest:'bottom'});api.deckCheck(s,t.p);}break;}
   choice(s,t,'公開したツインパクト：'+card(x).name+'の移動先を選ぶ',[opt('手札に加える','hand',10,x.cardId),opt('マナゾーンに置く','mana',s.players[t.p].mana.length<7?15:5,x.cardId)]);break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_MinoSelect2705':{
   const row=v&&refs(s,t,t.owners[t.index]).find(r=>r.uid===v.uid&&r.serial===v.serial&&r.face===v.face);put(s,{...t,index:t.index+1,selected:[...t.selected,...(row?[row]:[])]});break;
  }
  case'g34_MinoNext2705':{
   const b=batch(s,t),r=b?.refs.find(r=>r.uid===v),x=r&&s.players[b.p].g34Holding?.find(x=>x.uid===v);if(!x||!b.remaining.includes(v))break;
   b.remaining=b.remaining.filter(uid=>uid!==v);b.awaiting=v;
   put(s,{...t,op:'g34_MinoAfterCast2705',target:v});cast(s,b.p,v,true,null,r.face,null,'g34Holding','ミノガミ＆オウ禍武斗');break;
  }
  case'g34_T2DPick2705':{
   const uid=t.twins[t.index];if(['hand','mana'].includes(v))h.zoneMove(s,t.p,'deck',uid,v,t);
   put(s,{...t,index:t.index+1});break;
  }
  default:return false;
 }return true;}
 function played(s,p,c,x){if(c.type!=='spell')return;for(const b of s.g2705Batches||[])if(b.p===p&&b.awaiting===x.uid){const r=b.refs.find(r=>r.uid===x.uid);if(r)r.executed=true;}}
 return{run,chosen,played};
}
