// Keep Spark cleanup bounded across instances. Only server-created, temporary
// documents have an expiry. Never accept paths, timestamps or limits from HTTP.
const paths=['arenaRooms','arenaMatches','arenaSessions','arenaReports'];
const interval=10*60*1000;
const limit=8;
const clockPath='arenaMaintenance/expiry';

export function arenaMaintenance(db,{now=Date.now,onError=()=>console.warn('Arena expiry cleanup deferred')}={}){
 let nextProbe=0;
 return async function sweep(){
  const time=now();
  if(time<nextProbe)return 0;
  nextProbe=time+interval;
  try{
   return await db.runTransaction(async tx=>{
    const marker=db.doc(clockPath);
    const last=await tx.get(marker);
    if(last.exists&&last.get('nextAt')?.toMillis()>time)return 0;
    const due=[];
    // Query inside the transaction so renewed sessions cannot be removed
    // based on an earlier snapshot. Project only the indexed timestamp.
    for(const path of paths){
     const q=db.collection(path).where('expiresAt','>',new Date(0)).where('expiresAt','<=',new Date(time)).limit(limit).select('expiresAt');
     const snap=await tx.get(q);
     for(const doc of snap.docs){
      const expiry=doc.get('expiresAt')?.toMillis?.();
      if(Number.isFinite(expiry)&&expiry>0&&expiry<=time)due.push(doc);
     }
    }
    for(const doc of due)tx.delete(doc.ref,{lastUpdateTime:doc.updateTime});
    tx.set(marker,{nextAt:new Date(time+interval)});
    return due.length;
   },{maxAttempts:2});
  }catch{
   // A maintenance failure must not invalidate a successful lobby response.
   onError();
   return 0;
  }
 };
}
