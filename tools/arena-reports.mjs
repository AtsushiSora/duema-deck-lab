// Private operator CLI only. Never call this from a public route or ship in dist.
import {pathToFileURL} from 'node:url';
import {initializeApp,applicationDefault,deleteApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';

const statuses=['open','reviewing','closed'];
const idPattern=/^[a-f0-9]{32}-[a-f0-9]{32}-[0-9]{1,8}$/;
export async function manageReports(db,args,now=Date.now()){
 const [action,id,status]=args;
 const ref=db.collection('arenaReports');
 const parse=s=>{
  if(!s.exists)throw Error('Report not found');
  const item=JSON.parse(s.get('payload'));
  if(!Number.isFinite(item.expiresAt)||item.expiresAt<=now)throw Error('Expired report');
  return item;
 };
 if(action==='list'&&args.length<=2){
  let query=ref.where('expiresAt','>',new Date(now)).orderBy('expiresAt','desc');
  if(id!==undefined){
   if(!idPattern.test(id))throw Error('Invalid report ID');
   const cursor=await ref.doc(id).get();
   parse(cursor);
   query=query.startAfter(cursor);
  }
  const rows=await query.limit(50).get();
  return rows.docs.map(s=>{
   const {at,name,reason,status='open'}=parse(s);
   return {id:s.id,at:new Date(at).toISOString(),name,reason,status};
  });
 }
 if(!idPattern.test(id))throw Error('Invalid report ID');
 const doc=ref.doc(id);
 if(action==='show'&&args.length===2)return parse(await doc.get());
 if(action!=='set'||args.length!==3||!statuses.includes(status))throw Error('Use list [lastID], show ID, or set ID open|reviewing|closed');
 return db.runTransaction(async tx=>{
  const item=parse(await tx.get(doc));
  tx.update(doc,{payload:JSON.stringify({...item,status,reviewedAt:now})});
  return {id,status};
 });
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const host=process.env.FIRESTORE_EMULATOR_HOST;
 if(host&&!/^127\.0\.0\.1:[1-9]\d{0,4}$/.test(host))throw Error('Use a local emulator');
 if(!host&&process.env.ARENA_REVIEW_PROJECT!=='duema-deck-lab')throw Error('Production disabled');
 const app=initializeApp({projectId:host?'demo-decklab-arena':'duema-deck-lab',...(!host?{credential:applicationDefault()}:{})});
 try{console.log(JSON.stringify(await manageReports(getFirestore(app),process.argv.slice(2)),null,2));}
 finally{await deleteApp(app);}
}
