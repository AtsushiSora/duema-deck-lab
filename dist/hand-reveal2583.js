// Optional hand reveals are declarations, not payments or hand movements.
// Keep printed cost and physical cards intact and resume native mana payment.
export function createHandReveal2583(api,{matches,look,release,canPut}){
 const {card,faces,cost,put,task,choice,opt}=api;
 function eligible(s,p,c){
  const r=c.g2583RevealDiscount;if(!r)return[];
  const source=c.executionUid??((c.summonOrigin||'hand')==='hand'?s.players[p].hand.find(x=>x.cardId===c.id)?.uid:null);
  const x=source&&api.physicalCards(s).find(x=>x.uid===source);
  if(x&&api.handAbilityIgnored(s,x))return[];
  return s.players[p].hand.filter(x=>x.uid!==source&&matches(s,p,x,r.filter));
 }
 function discount(s,p,c){const rows=eligible(s,p,c),selected=c.g2583Selected;
  return (c.g2583RevealDiscount?.amount||0)*(Array.isArray(selected)?rows.filter(x=>selected.includes(x.uid)).length:rows.length);
 }
 const payment=(t,selected)=>({...t.c,...(typeof t.args[4]==='object'?t.args[4]:t.args[4]!=null?{cost:t.args[4]}:{}),g2583Handled:true,g2583Selected:selected});
 function begin(s,p,c,args){
  if(args[1]||args[4]?.fixedPayment||args[4]?.g2583Handled||!c.g2583RevealDiscount||!eligible(s,p,c).length)return false;
  put(s,task('g34_RevealHand2583',p,c.id,{c,args,selected:[]}));return true;
 }
 function topOptions(s,t){
  const x=s.players[t.p].deck.find(x=>x.uid===t.target&&(x.zoneSerial||0)===t.serial);if(!x)return[];
  return faces(api.zoneCard(s,t.p,x,'deck')).flatMap((c,face)=>{
   if(c.type==='spell')return api.canExecuteUnpaid(s,t.p,c)&&api.canCast(s,t.p,c,'deck')?[opt(c.name+'を唱える',{mode:'spell',face},20,x.cardId)]:[];
   return matches(s,t.p,x,{element:true})&&canPut(s,t.p,x,'deck')?[opt(c.name+'を出す',{mode:'element',face},20+Math.min(30,cost(c)),x.cardId)]:[];
  });
 }
 function run(s,t){switch(t.op){
  case'g34_RevealHand2583':{
   const all=eligible(s,t.p,t.c),selected=t.selected.filter(uid=>all.some(x=>x.uid===uid)),c=payment(t,selected),n=api.summonCost(s,t.p,c);
   choice(s,{...t,selected},'召喚コストを少なくするため公開する手札（'+selected.length+'枚選択）',[
    ...all.filter(x=>!selected.includes(x.uid)).map(x=>{const next=api.summonCost(s,t.p,payment(t,[...selected,x.uid]));return opt(card(x).name,x.uid,next<n?30+10*(n-next):0,x.cardId);}),
    ...(api.canPay(s,t.p,c)?[opt('この枚数を公開して召喚する（'+n+'マナ）',null,10)]:[]),
    ...(selected.length?[opt('選択をやり直す','reset',-100)]:[]),opt('召喚をやめる',false,-1000)
   ]);break;
  }
  case'g34_TopElementSpell2583':{
   const ids=look(s,{...t,n:1,public:true,g1660PublicReveal:true}),x=s.players[t.p].deck.find(x=>x.uid===ids[0]);
   for(const uid of ids)release(s,t.p,uid);
   if(!x)break;
   const ref={...t,target:x.uid,serial:x.zoneSerial||0},rows=topOptions(s,ref);
   if(rows.length)choice(s,ref,'公開したカードを使う？',[...rows,opt('使わない',null,0)]);
   break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_RevealHand2583':{
   if(v===false)break;
   if(v==='reset'){put(s,{...t,selected:[]});break;}
   if(v!==null){if(eligible(s,t.p,t.c).some(x=>x.uid===v)&&!t.selected.includes(v))put(s,{...t,selected:[...t.selected,v]});break;}
   const c=payment(t,t.selected);if(!api.canPay(s,t.p,c)||t.selected.some(uid=>!eligible(s,t.p,t.c).some(x=>x.uid===uid)))break;
   if(t.selected.length)api.log(s,t.p,'reveal',card(t.source).name+'の召喚のため手札を公開：'+t.selected.map(uid=>card(s.players[t.p].hand.find(x=>x.uid===uid)).name).join('・'),{cardId:t.source});
   const args=[...t.args];args[4]={...(typeof args[4]==='object'?args[4]:args[4]!=null?{cost:args[4]}:{}),g2583Handled:true,g2583Selected:t.selected};
   api.cast(s,t.p,...args);break;
  }
  case'g34_TopElementSpell2583':
   if(v&&topOptions(s,t).some(r=>r.value.mode===v.mode&&r.value.face===v.face)){
    if(v.mode==='element')put(s,task('g34_Put',t.p,t.source,{origin:'deck',target:t.target,face:v.face}));
    else api.cast(s,t.p,t.target,true,null,v.face,null,'deck','トワイライトMk.1 Type ホーガン');
   }break;
  default:return false;
 }return true;}
 return{run,chosen,discount,begin};
}
