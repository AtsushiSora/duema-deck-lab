// Three equal-cost front faces awaken directly to the single reverse face.
export function createPsychicQuad2676(api,{look,start}){
 const{card,effective,creatures,colors,put,task}=api;
 return{run(s,t){switch(t.op){
  case'g34_QuadAwaken2676':{
   const x=s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0)&&!x.sealed&&!x.faceDown);
   if(!x||!card(x).g174Start?.some(d=>d.op==='QuadAwaken2676'))break;
   const available=creatures(s,t.p).filter(y=>!y.sealed&&!y.faceDown&&effective(y,s).psychic).flatMap(y=>colors(effective(y,s)));
   if(t.requiredColors.every(c=>available.includes(c)))api.awakenPsychic(s,t.p,x);
   break;
  }
  case'g34_QuadVolcano2676':{
   const owner=1-t.p,ids=look(s,{...t,n:3,public:true,g1826PublicReveal:true},owner),rows=s.players[owner].deck.filter(x=>ids.includes(x.uid));
   const max=Math.max(-1,...rows.flatMap(x=>api.faces(card(x)).map(api.cost))),peek=rows.map(x=>({id:x.cardId,label:'公開した相手の山札'}));
   // The caster selects destruction; the opponent orders their remaining library cards.
   put(s,task('g34_LookRest530',owner,t.source,{ids,rest:'bottom',g1660PublicPeek:peek}));
   if(max>=0)start(s,{...t,g1660PublicPeek:peek},[{op:'Target',to:'grave',g1660PublicPeek:peek,filter:{creature:true,...(max===Infinity?{}:{max})}}]);
   break;
  }
  default:return false;
 }return true;}};
}
