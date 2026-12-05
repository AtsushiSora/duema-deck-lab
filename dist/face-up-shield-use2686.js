// Select one group and its physical cards before resolving any use (official31813).
export function createFaceUpShieldUse2686(api,{canPut}){
 const{card,faces,cost,put,task,choice,opt}=api;
 const live=(s,t,r)=>s.players[t.p].shields.flatMap(api.shieldCards).find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial&&x.faceUp&&!x.g37ShieldHeld);
 const ref=x=>({uid:x.uid,serial:x.zoneSerial||0});
 function options(s,t,r,ready=false){const x=live(s,t,r);if(!x||!api.canMoveZone(s,t.p,'shields'))return[];
  return faces(card(x)).flatMap((c,face)=>api.canExecuteUnpaid(s,t.p,c)&&api.canCast(s,t.p,c,'shields')&&(c.type==='spell'||c.type==='castle'&&api.canAddShield(s,t.p)|| (ready?canPut(s,t.p,card(x).g393JWDFaces?{...x,g393JWDBack:face===1}:x,'shields',true):api.canEnter(s,t.p,c,{origin:'shields',execution:true})))?[{x,c,face}]:[]);
 }
 function run(s,t){const own=s.players[t.p];switch(t.op){
  case'g34_OvGroup2686':{
   const groups=own.shields.flatMap(root=>{const refs=api.shieldCards(root).filter(x=>x.faceUp&&!x.g37ShieldHeld).map(ref);return refs.some(r=>options(s,t,r).length)?[{id:api.shieldGroup(root),refs}]:[];});
   if(groups.length)choice(s,t,'表向きのカードを使うシールドを1つ選ぶ',[...groups.map((g,i)=>opt('シールド '+(i+1),g,10)),opt('使わない',null,0)]);break;
  }
  case'g34_OvSelect2686':{
   const left=t.refs.filter(r=>!t.selected.some(v=>v.uid===r.uid)&&options(s,t,r).length);
   choice(s,t,'使うカードを先にすべて選ぶ（'+t.selected.length+'枚）',[...left.map(r=>opt(card(live(s,t,r)).name,r,10+Math.max(...options(s,t,r).map(x=>cost(x.c))),live(s,t,r).cardId)),opt('選んだカードを使う',null,t.selected.length?30:0)]);break;
  }
  case'g34_OvNext2686':{
   const rows=t.remaining.flatMap(r=>options(s,t,r,true).map(({x,c,face})=>opt(c.name,{...r,face},10+cost(c),x.cardId)));
   if(rows.length)choice(s,t,'選んだカードを使う順番・面を選ぶ',rows);break;
  }
  case'g34_OvContinue2686':api.continueShieldPermanent2686(s,t);break;
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_OvGroup2686':if(v)put(s,{...t,op:'g34_OvSelect2686',group:v.id,refs:v.refs,selected:[]});break;
  case'g34_OvSelect2686':if(v&&t.refs.some(r=>r.uid===v.uid)&&!t.selected.some(r=>r.uid===v.uid)&&live(s,t,v))put(s,{...t,selected:[...t.selected,v]});else if(v===null&&t.selected.length)put(s,{...t,op:'g34_OvNext2686',remaining:t.selected});break;
  case'g34_OvNext2686':{
   const r=t.remaining.find(r=>r.uid===v?.uid),entry=r&&options(s,t,r,true).find(x=>x.face===v.face);if(!entry)break;
   put(s,{...t,remaining:t.remaining.filter(r=>r.uid!==v.uid)});
   if(entry.c.type==='spell')api.castBattleSpell(s,t.p,entry.x.uid,v.face,t.source,{shield:true,label:card(t.source).name});
   else if(entry.c.type==='castle')api.useShieldPermanent2686(s,t.p,entry.x.uid,v.face,null,t.source);
   else put(s,task('g34_Put',t.p,t.source,{origin:'shields',target:entry.x.uid,face:v.face,g1294FaceUpShield:true,g2686ShieldUse:true,execution:true}));
   break;
  }
  default:return false;
 }return true;}
 return{run,chosen};
}
