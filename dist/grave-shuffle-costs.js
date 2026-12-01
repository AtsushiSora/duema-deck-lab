// Optional pre-payment grave recycling is kept serializable through manual mana choices.
export function createGraveShuffleCosts2304(api){
 const {faces,card,put,task,choice,opt,remove,clear,cast}=api;
 function pool(s,p){return api.canMoveZone(s,p,'grave')?s.players[p].grave.filter(x=>!x.faceDown&&faces(api.zoneCard(s,p,x,'grave')).some(c=>c.type==='spell')):[];}
 function discount(s,p,c){return c.type==='creature'&&c.g2304ShuffleSpells&&!c.g2304Handled?pool(s,p).length:0;}
 function begin(s,p,c,args){
  if(args[1]||args[4]?.fixedPayment||args[4]?.g2304Handled||!c.g2304ShuffleSpells||!pool(s,p).length)return false;
  put(s,task('g34_GraveShuffleCost2304',p,c.id,{c,args,selected:[]}));return true;
 }
 function quote(t,n){const old=t.args[4];return {...t.c,...(typeof old==='object'?old:old!==null?{cost:old}:{}),g2304Handled:true,g39Reduction:(old?.g39Reduction||0)+n};}
 function run(s,t){
  if(t.op!=='g34_GraveShuffleCost2304')return false;
  const rows=pool(s,t.p),selected=t.selected||[];
  if(selected.some(r=>!rows.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial)))return true;
  const available=rows.filter(x=>!selected.some(r=>r.uid===x.uid)),canFinish=api.canPay(s,t.p,quote(t,selected.length));
  choice(s,t,'召喚コストを軽減するため山札に戻す墓地の呪文を選ぶ（'+selected.length+'枚）',[
   ...available.map(x=>opt(card(x).name,{uid:x.uid,serial:x.zoneSerial||0},10,x.cardId)),
   ...(canFinish?[opt(selected.length?'選んだ呪文を戻して召喚する':'戻さずに召喚する','finish',5)]:[]),
   opt('召喚をやめる',null,-1000)
  ]);return true;
 }
 function chosen(s,t,v){
  if(t.op!=='g34_GraveShuffleCost2304')return false;
  if(v==='finish'){
   const rows=pool(s,t.p),selected=t.selected||[];
   if(selected.some(r=>!rows.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial))||!api.canPay(s,t.p,quote(t,selected.length)))return true;
   const moved=selected.map(r=>remove(s.players[t.p].grave,r.uid));
   for(const x of moved)clear(x,'deck');
   if(moved.length)api.shuffleLibrary(s,t.p,moved,t.source);
   const args=[...t.args];args[4]={...quote(t,moved.length)};
   cast(s,t.p,...args);
  }else if(v&&pool(s,t.p).some(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial)&&!t.selected.some(r=>r.uid===v.uid))put(s,{...t,selected:[...t.selected,v]});
  return true;
 }
 return {discount,begin,run,chosen};
}
