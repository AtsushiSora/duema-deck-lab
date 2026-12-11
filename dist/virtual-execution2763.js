export function createVirtualExecution2763(api){
 const pending=(s,t)=>(s.players[t.p].g34Holding||[]).filter(x=>t.uids?.includes(x.uid));
 function cleanup(s,t){api.put(s,{...t,op:'g34_VirtualCleanup2761'});}
 function choices(s,t){return pending(s,t).flatMap(x=>api.virtualExecutionFaces2763(s,t.p,x).filter(r=>t.mode!=='dragon'||r.c.type==='creature'&&String(r.c.race||'').includes('ドラゴン')).map(({c,face})=>api.opt(c.name,{uid:x.uid,face},10+api.cost(c),x.cardId)));}
 function run(s,t){
  if(t.op==='g34_VirtualHoly2763'){
   if(!api.consented(s)){api.askConsent(s,{...t,resumeTask:t});return true;}
   (s.extLimits??=[]).push({kind:'g2763ElementProtection',player:t.p,turn:s.turn,expires:'end',who:s.active});
   api.put(s,...[s.active,1-s.active].map(p=>({...t,p,op:'g34_VirtualPack2761',mode:'holy',productChooser:t.p})));return true;
  }
  if(t.op!=='g34_VirtualExecute2763')return false;
  const rows=choices(s,t);if(!rows.length){cleanup(s,t);return true;}
  api.choice(s,t,t.mode==='decky'?'コストを支払わずに実行するカードを選ぶ（好きな枚数）':t.mode==='dragon'?'コストを支払わずに召喚するドラゴンを1体選ぶ':'コストを支払わずに実行するカードを1枚選ぶ',rows.concat(t.mode!=='holy'?[api.opt('残りをコレクションへ',null,0)]:[]));return true;
 }
 function chosen(s,t,v){if(t.op!=='g34_VirtualExecute2763')return false;if(v===null){cleanup(s,t);return true;}const found=choices(s,t).find(r=>r.value.uid===v.uid&&r.value.face===v.face);if(!found)throw Error('仮想パックの実行できるカードを確認してください');const x=pending(s,t).find(x=>x.uid===v.uid);api.put(s,{...t,op:'g34_Put',origin:'g34Holding',target:x.uid,g2505Held:true,g1651Serial:x.zoneSerial||0,execution:true,face:v.face,reason:'仮想パックのカードの能力'}, {...t,op:t.mode==='decky'?'g34_VirtualExecute2763':'g34_VirtualCleanup2761'});return true;}
 return{run,chosen};
}
