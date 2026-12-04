// MAX Jokers borrows one ability without creating a battlefield-entry event.
export function createLookEntry2589(api,{look,release,zoneMove,start}){
 const {card,faces,put,choice,opt,skip}=api;
 function run(s,t){const own=s.players[t.p];switch(t.op){
  case'g34_MaxLook2589':{
   const ids=look(s,{...t,n:2});
   const rows=own.deck.filter(x=>ids.includes(x.uid));
   if(rows.length)choice(s,{...t,ids,g585Peek:rows.map(x=>({id:x.cardId,label:'自分の山札の上2枚'}))},'シールド化するカードを1枚選ぶ',rows.map(x=>opt(card(x).name,x.uid,5,x.cardId)));
   break;
  }
  case'g34_MaxMana2589':{
   const y=own.deck.find(x=>x.uid===t.target);if(!y)break;
   const c=api.zoneCard(s,t.p,y,'deck'),races=String(c.race||'').split('/');
   const reference={source:c.id,uid:y.uid,incarnation:y.incarnation||0,lastKnownPower:c.power==='∞'?Infinity:Number(c.power)||0};
   const entries=races.some(r=>['ジョーカーズ','レクスターズ'].includes(r))?api.entryAbilities(s,t.p,c.id,reference).filter(e=>e.effect!=='justDiver'):[];
   // QA41162 offers the ability even when its cast-time condition was false.
   if(c.prisonZero){
    const i=entries.findIndex(e=>e.task?.op==='g14_RevZero');
    const entry={player:t.p,source:c.id,uid:y.uid,effect:'extended',label:'革命0の登場時能力',task:{op:'g34_MaxPrison2589',p:t.p,source:c.id,g2589ZeroAtCast:!!t.g2589ZeroAtCast}};
    if(i>=0)entries[i]=entry;else entries.push(entry);
   }
   zoneMove(s,t.p,'deck',y.uid,'mana',t);
   if(entries.length)choice(s,{...t,op:'g34_MaxBorrow2589',g585Peek:undefined,entries},card(y).name+'の登場時能力を1つ使う？',[...entries.map((e,i)=>opt(e.label,i,15,c.id)),skip()]);
   break;
  }
  case'g34_MaxPrison2589':
   if(t.g2589ZeroAtCast)start(s,t,[{op:'Select',origin:'hand',n:1,deploy:true,optional:true,filter:{creature:true,race:'ジョーカーズ',max:7}}]);break;
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_MaxLook2589':{
   if(!t.ids.includes(v))break;
   const {g585Peek,...next}=t,other=t.ids.find(uid=>uid!==v);
   // Shield and mana are separate sentences, so preserve their printed order.
   if(other)put(s,{...next,op:'g34_MaxMana2589',target:other});
   for(const uid of t.ids)release(s,t.p,uid);
   zoneMove(s,t.p,'deck',v,'shields',t);
   api.deckCheck(s,t.p);break;
  }
  case'g34_MaxBorrow2589':if(v!==null&&Number.isInteger(v)&&t.entries[v])api.resolveEntry(s,t.entries[v]);break;
  default:return false;
 }return true;}
 return{run,chosen};
}
