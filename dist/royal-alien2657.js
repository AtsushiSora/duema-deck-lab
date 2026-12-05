// Extra-zone triggers and hand selections retain the exact physical card visit.
export function createRoyalAlien2657(api,h){
 const {card,faces,effective,task,put,choice,opt,enqueue}=api;
 const ref=x=>({uid:x.uid,serial:x.zoneSerial||0});
 const same=(x,r)=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial;
 const alien=c=>String(c.race||'').includes('エイリアン');
 const source=(s,t)=>s.players[t.p].extra.find(x=>same(x,t)&&card(x).g2657Royal);
 const usable=(s,t)=>{const x=source(s,t);return x&&api.canMoveZone(s,t.p,'extra')&&api.canEnter(s,t.p,card(x),{origin:'extra',execution:false})&&api.evolutionBases(s,t.p,card(x)).length?x:null;};
 const hand=(s,t)=>s.players[t.p].hand.filter(x=>!x.faceDown&&faces(card(x)).some(alien)&&!(t.selected||[]).some(r=>same(x,r)));
 function finish(s,t){
  let n=0;
  for(const r of t.selected||[]){
   const x=hand(s,{...t,selected:[]}).find(x=>same(x,r));
   if(x){h.zoneMove(s,t.p,'hand',x.uid,'extra',t);if(s.players[t.p].extra.some(y=>y.uid===r.uid&&(y.zoneSerial||0)===r.serial+1))n++;}
  }
  if(n)h.start(s,t,[{op:'Draw',n},{op:'Break497',n,g747CreatureBreak:true,g913DepartedBreaker:true}]);
 }
 return {
  entry(s,p,x,options){
   if(x.sealed||x.faceDown||options.ignoreEntry||!alien(effective(x,s)))return;
   for(const y of s.players[p].extra)if(card(y).g2657Royal&&!y.faceDown&&!api.ignored(s,y))
    enqueue(s,p,{uid:y.uid,source:y.cardId,effect:'extended',task:task('g34_RoyalEntry2657',p,y.cardId,ref(y))});
  },
  run(s,t){
   if(t.op==='g34_RoyalEntry2657'){
    const x=usable(s,t);if(x)choice(s,t,'超次元ゾーンからエイリアン2体に重ねて出す？',[opt('出す',true,40,x.cardId),opt('出さない',null,-1)]);return true;
   }
   if(t.op!=='g34_RoyalAttack2657')return false;
   const rows=hand(s,t);choice(s,t,'超次元ゾーンへ置く手札のエイリアンを選ぶ（'+(t.selected||[]).length+'枚）',[
    ...rows.map(x=>opt(card(x).name,ref(x),10,x.cardId)),opt('選んだカードを置く','finish',5)
   ]);return true;
  },
  chosen(s,t,v){
   if(t.op==='g34_RoyalEntry2657'){
    const x=v&&usable(s,t);if(x)put(s,task('g34_Put',t.p,t.source,{origin:'extra',target:x.uid,g2002Serial:t.serial}));return true;
   }
   if(t.op!=='g34_RoyalAttack2657')return false;
   if(v==='finish')finish(s,t);
   else if(v&&hand(s,t).some(x=>same(x,v)))put(s,{...t,selected:[...(t.selected||[]),v]});
   return true;
  }
 };
}
