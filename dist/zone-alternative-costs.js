// These alternatives pay with physical cards while retaining native summon permissions.
export function createZoneAlternativeCosts2305(api){
 const {card,faces,colors,effective,creatures,put,task,choice,opt,skip,cast,remove,clear,move}=api;
 const ref=x=>({uid:x.uid,serial:x.zoneSerial||0});
 const source=(s,t)=>s.players[t.p][t.origin]?.find(x=>x.uid===t.uid&&(x.zoneSerial||0)===t.serial);
 function donors(s,p){return creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&api.canLeave(s,p,x,{to:'deck',destroy:false,replacement:true}));}
 function shields(s,p){return s.players[p].shields.filter(x=>!api.shieldCards(x).some(y=>y.g37ShieldHeld));}
 function grave(s,p,kind='jaou'){return api.canMoveZone(s,p,'grave')?s.players[p].grave.filter(x=>!x.faceDown&&faces(api.zoneCard(s,p,x,'grave')).some(c=>kind==='senritsu'?c.type==='spell':colors(c).some(q=>q==='闇'||q==='火'))):[];}
 function plan(s,p,x,origin){
  const c=api.zoneCard(s,p,x,origin),kind=c.g2305Bussher?'bussher':c.g2305Jaou?'jaou':c.g2718SpellBottom?'senritsu':null;
  if(!kind||x.faceDown||api.handAbilityIgnored(s,x)||!api.canMoveZone(s,p,origin)||!api.canCast(s,p,c,origin)||!api.canEnter(s,p,c,{origin,execution:true})||!api.canExecuteUnpaid(s,p,c))return null;
  const permits=api.costAltPermits568(s,p,x,c,origin);
  if(!permits.length)return null;
  if(kind!=='bussher'?grave(s,p,kind).filter(y=>origin!=='grave'||y.uid!==x.uid).length<(kind==='senritsu'?6:8):!donors(s,p).length||!shields(s,p).length||!s.players[p].hand.some(y=>origin!=='hand'||y.uid!==x.uid))return null;
  return {c,kind,permits};
 }
 function actions(s,p){const out=[];for(const origin of['hand','mana','grave'])for(const x of s.players[p][origin]){
  if(!card(x).g2305Bussher&&!card(x).g2305Jaou&&!card(x).g2718SpellBottom)continue;
  const a=plan(s,p,x,origin);if(!a)continue;
  for(const permit of a.permits)out.push({kind:'play',alternative:'sixPhoto',role:'zoneCost2305',uid:x.uid,cardId:x.cardId,origin,manaPermit:permit,cost:0,label:a.c.name+'を'+(a.kind==='senritsu'?'墓地の呪文6枚を好きな順序で山札の下へ':a.kind==='jaou'?'墓地8枚をシャッフルして山札の下へ':'クリーチャー・シールド・手札を山札の下へ')+'置いて召喚'});
 }return out;}
 function alternative(s,p,a){const x=s.players[p][a.origin]?.find(x=>x.uid===a.uid),q=x&&plan(s,p,x,a.origin);if(!q||!q.permits.includes(a.manaPermit??null))return;
  put(s,task(q.kind!=='bussher'?'g34_JaouCost2305':'g34_BussherCost2305',p,a.cardId,{uid:a.uid,serial:x.zoneSerial||0,origin:a.origin,permit:a.manaPermit??null,selected:[],stage:'creature',...(q.kind==='senritsu'?{g2718Senritsu:true}:{})}));
 }
 function finish(s,t){const x=source(s,t),c=x&&api.zoneCard(s,t.p,x,t.origin);if(c&&api.costAltPermits568(s,t.p,x,c,t.origin).includes(t.permit)&&api.canCast(s,t.p,c,t.origin)&&api.canEnter(s,t.p,c,{origin:t.origin,execution:true})&&api.canExecuteUnpaid(s,t.p,c))cast(s,t.p,t.uid,true,null,0,null,t.origin,'カードを山札の下に置く代替コスト',false,t.permit);}
 function run(s,t){const own=s.players[t.p];
  if(t.op==='g34_JaouCost2305'){
   const x=source(s,t),q=x&&plan(s,t.p,x,t.origin);if(!q||!q.permits.includes(t.permit))return true;
   const pool=grave(s,t.p,q.kind).filter(y=>t.origin!=='grave'||y.uid!==t.uid),selected=t.selected,n=t.g2718Senritsu?6:8;
   if(selected.some(r=>!pool.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial)))return true;
   if(selected.length===n){const rows=selected.map(r=>remove(own.grave,r.uid));for(const x of rows)clear(x,'deck');api.addZone(s,t.p,'deck',...(t.g2718Senritsu?rows:api.shuffled(rows,Math.floor(api.random(s)*4294967296))));finish(s,t);return true;}
   choice(s,t,(t.g2718Senritsu?'山札の下に置く呪文（先に選んだカードが上）':'山札の下に戻す闇または火の墓地カード')+'（'+selected.length+'/'+n+'）',[
    ...pool.filter(x=>!selected.some(r=>r.uid===x.uid)).map(x=>opt(card(x).name,ref(x),10,x.cardId)),skip()]);return true;
  }
  if(t.op==='g34_BussherCost2305'){
   const x=source(s,t),q=x&&plan(s,t.p,x,t.origin);if(!q||!q.permits.includes(t.permit))return true;
   const battle=donors(s,t.p),shield=shields(s,t.p),hand=own.hand.filter(x=>t.origin!=='hand'||x.uid!==t.uid);
   if(t.creature&&!battle.some(x=>x.uid===t.creature.uid&&(x.incarnation||0)===t.creature.incarnation)||t.shield&&!shield.some(x=>x.uid===t.shield)||t.hand&&!hand.some(x=>x.uid===t.hand.uid&&(x.zoneSerial||0)===t.hand.serial))return true;
   if(t.stage==='creature')choice(s,t,'山札の下に置く自分のクリーチャー',[
    ...battle.map(x=>opt(card(x).name,{uid:x.uid,incarnation:x.incarnation||0},-Number(card(x).cost||0),x.cardId)),skip()]);
   else if(t.stage==='shield')choice(s,t,'山札の下に置く自分のシールド',[
    ...shield.map((x,i)=>opt('シールド '+(i+1),x.uid,0)),skip()]);
   else if(t.stage==='hand')choice(s,t,'山札の下に置く手札（召喚するカード以外）',[
    ...hand.map(x=>opt(card(x).name,ref(x),-Number(card(x).cost||0),x.cardId)),skip()]);
   else{
    const creature=battle.find(x=>x.uid===t.creature.uid),group=shield.find(x=>x.uid===t.shield),h=hand.find(x=>x.uid===t.hand.uid);
    const cards=[...api.allLayers(creature),...api.shieldCards(group),h],labels=cards.map(x=>({uid:x.uid,label:api.shieldCards(group).includes(x)&&!x.faceUp?'シールドのカード':card(x).name,hidden:api.shieldCards(group).includes(x)&&!x.faceUp,cardId:x.cardId}));
    put(s,{...t,op:'g34_BussherOtherCost2305',labels});
    move(s,[{player:t.p,uid:creature.uid,to:'deck',destroy:false,replacement:true,toOwnerDeck:true,controller:t.p}]);
   }
   return true;
  }
  if(t.op==='g34_BussherOtherCost2305'){
   if(!source(s,t))return true;
   const h=own.hand.find(x=>x.uid===t.hand.uid&&(x.zoneSerial||0)===t.hand.serial),group=own.shields.find(x=>x.uid===t.shield);if(!h||!group)return true;
   api.moveShield(s,t.p,t.shield,'deck',{replacement:true,noST:true,handEffects:false,toOwnerDeck:true});
   remove(own.hand,h.uid);clear(h,'deck');api.addZone(s,h.cardOwner??t.p,'deck',h);
   const ids=t.labels.filter(r=>own.deck.some(x=>x.uid===r.uid)).map(r=>r.uid);
   put(s,{...t,op:'g34_BussherOrder2305',ids,ordered:[]});return true;
  }
  if(t.op==='g34_BussherOrder2305'){
   if(t.ids.some(uid=>!own.deck.some(x=>x.uid===uid)))return true;
   const remaining=t.ids.filter(uid=>!t.ordered.includes(uid));
   if(remaining.length<=1){const ids=[...t.ordered,...remaining],cards=ids.map(uid=>own.deck.find(x=>x.uid===uid)),kept=own.deck.filter(x=>!ids.includes(x.uid));own.deck.splice(0,own.deck.length,...kept,...cards);finish(s,t);return true;}
   choice(s,t,'山札の下に置く順番（先に選んだカードが上）',remaining.map(uid=>{const r=t.labels.find(x=>x.uid===uid);return opt(r.label,uid,0,r.hidden?undefined:r.cardId);}));return true;
  }
  return false;
 }
 function chosen(s,t,v){
  if(t.op==='g34_JaouCost2305'){if(v&&!t.selected.some(r=>r.uid===v.uid))put(s,{...t,selected:[...t.selected,v]});return true;}
  if(t.op==='g34_BussherCost2305'){if(v)put(s,{...t,...(t.stage==='creature'?{creature:v,stage:'shield'}:t.stage==='shield'?{shield:v,stage:'hand'}:{hand:v,stage:'pay'})});return true;}
  if(t.op==='g34_BussherOrder2305'){if(v&&t.ids.includes(v)&&!t.ordered.includes(v))put(s,{...t,ordered:[...t.ordered,v]});return true;}
  return false;
 }
 return {actions,alternative,run,chosen};
}
