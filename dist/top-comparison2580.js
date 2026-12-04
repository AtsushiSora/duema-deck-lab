// Keep the revealed physical cards in their libraries. Each comparison grants
// permission only to that face and its owner; no judge bottom move is performed.
export function createTopComparison2580(api,{look,release}){
 const {card,faces,cost,put,task,choice,opt}=api;
 const found=(s,r)=>s.players[r.p].deck.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
 function eligible(s,r){const x=found(s,r),c=x&&faces(api.zoneCard(s,r.p,x,'deck'))[r.face];
  return c&&api.canExecuteUnpaid(s,r.p,c)&&api.canCast(s,r.p,c,'deck')&&
   (c.type==='spell'||api.canEnter(s,r.p,c,{origin:'deck',execution:true})&&
    (!c.evolution||c.g45MDeck||api.evolutionBases(s,r.p,c,{origin:'deck',execution:true,exclude:x.uid}).some(y=>y.uid!==x.uid)))?{x,c}:null;
 }
 function run(s,t){switch(t.op){
  case'g34_SamonionCompare2580':{
   const rows=[t.p,1-t.p].map(p=>{
    const ids=look(s,{...t,p,n:1,public:true,g1660PublicReveal:true}),x=s.players[p].deck.find(x=>x.uid===ids[0]);
    for(const uid of ids)release(s,p,uid);
    return x?{p,uid:x.uid,serial:x.zoneSerial||0,faces:faces(api.zoneCard(s,p,x,'deck')),power:api.revealedPower(x,s)}:null;
   }),permissions=[];
   if(rows.every(Boolean))for(const type of['spell','creature']){
    const pair=rows.map(r=>r.faces.findIndex(c=>c.type===type));if(pair.some(i=>i<0))continue;
    const values=rows.map((r,i)=>type==='spell'?cost(r.faces[pair[i]]):r.power);
    if(values[0]===values[1])continue;
    const winner=values[0]>values[1]?0:1,r=rows[winner];
    permissions.push({p:r.p,uid:r.uid,serial:r.serial,face:pair[winner]});
   }
   put(s,{...t,op:'g34_SamonionUse2580',permissions});break;
  }
  case'g34_SamonionUse2580':{
   const [ref,...rest]=t.permissions;if(!ref)break;const row=eligible(s,ref);
   if(!row){put(s,{...t,permissions:rest});break;}
   choice(s,{...t,permissions:rest,ref},row.c.name+'をコストを支払わずに'+(row.c.type==='spell'?'唱える？':'召喚する？'),[
    opt('使う',true,s.players[ref.p].deck.length<=1?-1000:20,row.x.cardId),opt('使わない',null,0)
   ],ref.p);break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){if(t.op!=='g34_SamonionUse2580')return false;
  put(s,{...t});const r=t.ref,row=v&&eligible(s,r);if(!row)return true;
  if((row.c.evolution||row.c.neoEvolution)&&!row.c.g45MDeck)put(s,task('g34_Put',r.p,t.source,{origin:'deck',target:r.uid,execution:true,face:r.face}));
  else api.cast(s,r.p,r.uid,true,null,r.face,null,'deck','スペル・サモニオン');
  return true;
 }
 return{run,chosen};
}
