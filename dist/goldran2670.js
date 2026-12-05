// Goldran: revealed creatures wait together; remaining shield cards move only after all entries.
export function createGoldran2670(api,{start}){
 const{card,put,task,choice,opt}=api;
 const shieldCards=(s,p)=>s.players[p].shields.flatMap(api.shieldCards);
 const find=(s,t,r)=>shieldCards(s,t.p).find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
 function reveal(s,t){
  const roots=s.players[t.p].shields.filter(x=>t.selected.includes(x.uid));
  const cards=roots.flatMap(api.shieldCards).filter(x=>!x.g1968Fortified),refs=cards.map(x=>({uid:x.uid,serial:x.zoneSerial||0}));
  for(const x of cards)x.faceUp=true;
  api.log(s,t.p,'reveal',card(t.source).name+'：選んだシールドを同時に公開：'+cards.map(x=>card(x).name).join('・'),{cardId:t.source});
  const creatures=cards.filter(x=>card(x).type==='creature');
  for(const x of creatures)x.g37ShieldHeld=true;
  put(s,{...t,op:'g34_GoldranNext2670',refs,remaining:creatures.map(x=>x.uid)});
 }
 function run(s,t){const own=s.players[t.p];switch(t.op){
  case'g34_GoldranAttack2670':start(s,t,[{op:'Offer',title:'山札の上から1枚シールド化する？',defs:[{op:'ShieldTop',n:1}]},{op:'GoldranSelect2670',selected:[]}]);break;
  case'g34_GoldranSelect2670':{
   if(own.shields.filter(root=>api.shieldCards(root).some(x=>!x.g37ShieldHeld)).length<10)break;
   const roots=own.shields.filter(x=>!t.selected.includes(x.uid)&&!api.shieldCards(x).some(y=>y.g37ShieldHeld));
   if(roots.length)choice(s,t,'表向きにして使うシールドを好きな数選ぶ（'+t.selected.length+'選択済み）',[
    ...roots.map(x=>opt('シールド '+(own.shields.indexOf(x)+1),x.uid,10)),opt('選んだシールドを同時に表向きにする',null,0)]);
   else reveal(s,t);break;
  }
  case'g34_GoldranNext2670':{
   const refs=t.refs.filter(r=>t.remaining.includes(r.uid)&&find(s,t,r));
   if(refs.length)choice(s,t,'保留したクリーチャーを出す順番を選ぶ',refs.map(r=>{const x=find(s,t,r);return opt(card(x).name,x.uid,10+api.cost(card(x)),x.cardId);}));
   else{
    // Failed creature entries are also among the cards remaining in the shield zone.
    const remaining=t.refs.filter(r=>find(s,t,r)).map(r=>r.uid);
    if(remaining.length)api.moveShields(s,t.p,remaining,'hand',{cardOnly:true,noST:true,allowHeld2670:true});
    for(const r of t.refs){const x=find(s,t,r);if(x)delete x.g37ShieldHeld;}
   }
   break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_GoldranSelect2670':if(v!==null){if(s.players[t.p].shields.some(x=>x.uid===v)&&!t.selected.includes(v))put(s,{...t,selected:[...t.selected,v]});}else reveal(s,t);return true;
  case'g34_GoldranNext2670':{
   const r=t.refs.find(r=>r.uid===v),x=r&&find(s,t,r);if(!x||!t.remaining.includes(v)){put(s,{...t});return true;}
   put(s,task('g34_Put',t.p,t.source,{origin:'shields',target:v,g1294FaceUpShield:true,g2670Held:true,g2014PrivateShield:true,execution:false}),{...t,remaining:t.remaining.filter(uid=>uid!==v)});return true;
  }
 }return false;}
 return{run,chosen};
}
