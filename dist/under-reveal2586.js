// Count physical cards beneath the current unit; retain last known information
// in the already pending task when that unit leaves before its attack resolves.
export function createUnderReveal2586(api,{sourceHost,look,start}){
 const count=x=>(x.under||[]).flatMap(api.allLayers).length;
 const relevant=t=>t?.op==='g34_UnderReveal2586'||t?.defs?.some(d=>d.op==='UnderReveal2586');
 function capture(x,t){if(relevant(t))t.lastKnownCount=count(x);}
 function leaving(s,x){
  const refs=api.allLayers(x),tasks=[...(s.pendingEffects||[]).map(e=>e.task),...(s.extTasks||[]),s.decision?.task];
  for(const t of tasks)if(relevant(t)&&refs.some(y=>y.uid===t.uid&&(y.incarnation||0)===(t.incarnation||0)))t.lastKnownCount=count(x);
 }
 function run(s,t){
  if(t.op!=='g34_UnderReveal2586')return false;
  const host=sourceHost(s,t)?.x,n=host&&!host.sealed?count(host):t.lastKnownCount??0;
  if(n){const ids=look(s,{...t,n,public:true,g1660PublicReveal:true});
   start(s,t,[{op:'Select',origin:'deck',g530Ids:ids,n:'all',optional:true,deploy:true,g1991FutureEvolution:true,
    filter:{creature:true,race:'デーモン・コマンド',max:8},title:'公開したコスト8以下のデーモン・コマンドを出す順に選ぶ',
    after:[{op:'LookRest530',ids,rest:'grave'}]}]);
  }
  return true;
 }
 return{capture,leaving,run};
}
