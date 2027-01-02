// Only complete games are durable. The same index always selects the same seat and seed.
export function simulationSlot({count,first,seed},index){
 const i=index%count,opponent=Math.floor(index/count);
 return {
  first:first==='random'?i%2:first==='second'?1:0,
  seed:(seed+Math.imul(i+1,2654435761)+Math.imul(opponent,2246822519))>>>0
 };
}

export const SIMULATION_KEY='duema-simulation-v1';
export function createSimulationStore(storage,versions){
 let previous=null;
 function write(value){
  try{
   if(!storage)return 'unavailable';
   if(storage.getItem(SIMULATION_KEY)!==previous)return 'changed';
   if(value===null)storage.removeItem(SIMULATION_KEY);
   else storage.setItem(SIMULATION_KEY,value);
   previous=value;
   return 'saved';
  }catch{return 'unavailable';}
 }
 function save({id,deck,opponents,count,seed,first,baseline,games}){
  try{
   return write(JSON.stringify({...versions,id,deck,opponents,count,seed,first,baseline,games}));
  }catch{return 'unavailable';}
 }
 function restore(history,validate){
  try{previous=storage?.getItem(SIMULATION_KEY)??null;}catch{return {error:'自動保存を利用できません。'};}
  if(previous===null)return {};
  try{
   const data=JSON.parse(previous);
   const {id,deck,opponents,count,seed,first,baseline,games}=data;
   if(history.some(h=>h.id===id)){write(null);return {};}
   // Only the tactics changed. Offer the exact same schedule, without
   // blending statistics from two CPU versions or rewriting it on load.
   const compatible=['2.3.452','2.3.453','2.3.454','2.3.455','2.3.456','2.3.457','2.3.458','2.3.459','2.3.460','2.3.461','2.3.462','2.3.463','2.3.464','2.3.465','2.3.466','2.3.467'];
   const previousIndex=compatible.indexOf(data.ai);
   const restart=previousIndex>=0&&previousIndex<compatible.indexOf(versions.ai);
   if(Object.keys(versions).some(k=>!(restart&&k==='ai')&&versions[k]!==data[k]))throw Error();
   if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||typeof id!=='string'||(baseline!=null&&typeof baseline!=='string')||
      !Number.isInteger(seed)||seed<0||seed>0xffffffff||!['first','second','random'].includes(first)||
      !Number.isInteger(count)||count<1||count>50||!Array.isArray(opponents)||!opponents.length||
      !Array.isArray(games)||games.length>count*opponents.length||validate(deck,opponents))throw Error();
   const seen=new Set();
   for(const [offset,game] of games.entries()){
    const index=game.simulationIndex===undefined?offset:game.simulationIndex;
    if(!Number.isInteger(index)||index<0||index>=count*opponents.length||seen.has(index))throw Error();
    seen.add(index);
    const slot=simulationSlot(data,index);
    if(game.seed!==slot.seed||game.first!==slot.first||game.version!==versions.engine||game.aiVersion!==data.ai||
       ![0,1,null].includes(game.winner)||!Number.isSafeInteger(game.actions)||!Number.isSafeInteger(game.turns)||
       !Array.isArray(game.metrics)||game.metrics.length!==2||
       game.metrics.some(m=>!m||Object.keys(m.earlyPlayed||{}).some(key=>key in Object.prototype)))throw Error();
   }
   if(restart)return {run:{id,deck,opponents,count,seed,first,baseline:null,games:[],previousGames:games.length}};
   return {run:{id,deck,opponents,count,seed,first,baseline,games}};
  }catch{
   write(null);
   return {error:'中断データが破損しているか、現在の対戦ルールと異なるため再開できません。'};
  }
 }
 return {save,restore,clear:()=>write(null)};
}
