// Private server collections. The existing Firestore rules deny all browser
// access to these paths. Do not pass an Admin credential to a client.
export function arenaStore(db){
 return async (work,meter=false)=>db.runTransaction(async transaction=>{
  // Counts are for the committed attempt only, not a billing ledger.
  const usage={reads:0,writes:0,deletes:0};
  const get=async ref=>{
   const snapshot=await transaction.get(ref);
   usage.reads+=Math.max(1,snapshot.docs?.length||0);
   return snapshot;
  };
  const pending=new Map(),cache=new Map();
  const read=async path=>{
   if(pending.has(path))return pending.get(path);
   if(!cache.has(path)){
    const snap=await get(db.doc(path));
    cache.set(path,snap.exists?JSON.parse(snap.get('payload')):null);
   }
   return cache.get(path);
  };
  const tx={
   read,
   write(path,data){pending.set(path,data);},
   async top(month){
    const q=db.collection('arenaSeasons/'+month+'/scores').orderBy('rating','desc').limit(100);
    const snap=await get(q);
    return snap.docs.map(row=>JSON.parse(row.get('payload')));
   },
   async finishedPrivate(code,uid){
    if(!/^[0-9A-F]{16}$/.test(code))return null;
    const r=(await get(db.doc('duelRooms/'+code))).data();
    if(r?.phase!=='finished'||![r.hostUid,r.guestUid].includes(uid))return null;
    return {...r,expiresAt:r.expiresAt.toMillis()};
   },
   async privateMatch(uid){
    const session=await get(db.doc('duelSessions/'+uid));
    const code=session.get('code');
    if(!/^[0-9A-F]{16}$/.test(code||''))return false;
    const room=(await get(db.doc('duelRooms/'+code))).data();
    return room&&[room.hostUid,room.guestUid].includes(uid)&&['waiting','playing'].includes(room.phase)&&room.expiresAt?.toMillis()>Date.now();
   }
  };
  const result=await work(tx);
  // Buffer writes until the last transaction read, including the two seats
  // that the room engine creates sequentially during pairing.
  for(const [path,value] of pending){
   const doc=db.doc(path);
   usage[value===null?'deletes':'writes']++;
   if(value===null)transaction.delete(doc);
   else transaction.set(doc,{payload:JSON.stringify(value),
    ...(path.startsWith('arenaSeasons/')?{rating:value.rating}:{}),
    ...(value.expiresAt?{expiresAt:new Date(value.expiresAt)}:{})});
  }
  return meter?{...result,usage}:result;
 });
}
