// Rush/Gaia: public reveal, physical hand movement, and a two-card StarEvolution.
export function createWorldWeapons2675(api,{look,release,zoneMove,start}){
 const{card,faces,colors,put,choice,opt}=api;
 const refs=(own,ids)=>own.deck.filter(x=>ids.includes(x.uid)).map(x=>({uid:x.uid,serial:x.zoneSerial||0}));
 const revealed=(s,t)=>s.players[t.p].deck.filter(x=>t.refs.some(r=>r.uid===x.uid&&r.serial===(x.zoneSerial||0))&&api.deckChoiceValid1365(s,x.uid));
 function run(s,t){switch(t.op){
  case'g34_WorldReveal2675':{
   const ids=look(s,{...t,n:5,public:true,g1826PublicReveal:true});
   if(ids.length)put(s,{...t,op:'g34_WorldTake2675',ids,refs:refs(s.players[t.p],ids),g1660PublicPeek:s.players[t.p].deck.filter(x=>ids.includes(x.uid)).map(x=>({id:x.cardId,label:'公開した山札'}))});
   break;
  }
  case'g34_WorldTake2675':{
   const rows=revealed(s,t);
   if(rows.length)choice(s,t,'公開したカードから1枚を手札に加える',rows.map(x=>opt(card(x).name,x.uid,10+api.cost(card(x)),x.cardId)));
   else start(s,t,[{op:'LookRest530',ids:t.ids,rest:'bottom'}]);
   break;
  }
  case'g34_WorldBounce2675':
   if(t.fire&&s.players[t.p].mana.some(x=>api.manaColors(api.zoneCard(s,t.p,x,'mana'),s,t.p).includes('水')))
    start(s,t,[{op:'Target',element:true,to:'hand',toOwnerHand:true,filter:{}}]);
   break;
  case'g34_WorldLink2675':{
   const rows=api.worldCandidates2675(s,t.p,t,t.attacker);
   if(rows.length===1)api.worldLink2675(s,t.p,t,rows[0],t.attacker);
   else if(rows.length>1)choice(s,t,'合体龍解するガイア・オウバーンを1つ選ぶ',rows.map(x=>opt(card(x).name,{uid:x.uid,incarnation:x.incarnation||0},20,x.cardId)));
   break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_WorldTake2675':{
   const own=s.players[t.p],x=revealed(s,t).find(x=>x.uid===v);
   if(!x){put(s,t);break;}
   const fire=faces(card(x)).some(c=>colors(c).includes('火'));
   release(s,t.p,x.uid);zoneMove(s,t.p,'deck',x.uid,'hand',t);
   // An attempted transfer is insufficient if a replacement kept it out of the hand.
   start(s,t,[{op:'LookRest530',ids:t.ids,rest:'bottom'},{op:'WorldBounce2675',fire:fire&&own.hand.some(y=>y.uid===x.uid)}]);
   break;
  }
  case'g34_WorldLink2675':api.worldLink2675(s,t.p,t,v,t.attacker);break;
  default:return false;
 }return true;}
 return{run,chosen};
}
