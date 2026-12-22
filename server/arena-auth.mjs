import {cert,getApps,initializeApp} from 'firebase-admin/app';
import {createArena} from './arena.mjs';
import {arenaStore} from './arena-store.mjs';
import {arenaMaintenance} from './arena-maintenance.mjs';

const project='duema-deck-lab';
const principal='decklab-arena@duema-deck-lab.iam.gserviceaccount.com';
const principalId='110772706090933543763';

// Require the dedicated identity, including its immutable ID. Never fall back
// to the default Firebase agent or ambient application credentials.
export function arenaCredential(secret){
 try{
  const s=JSON.parse(secret);
  if(s.type==='service_account'&&s.project_id===project&&s.client_email===principal&&
     s.client_id===principalId&&typeof s.private_key==='string'){
   return cert({projectId:project,clientEmail:principal,privateKey:s.private_key});
  }
 }catch{}
 throw new Error('Arena server credential is invalid');
}

async function connect(secret){
 const credential=arenaCredential(secret);
 const {getFirestore}=await import('firebase-admin/firestore');
 const name='duel-arena';
 const app=getApps().find(x=>x.name===name)??initializeApp({projectId:project,credential},name);
 return getFirestore(app);
}

export function arenaHandler(key,secret,openDatabase=connect){
 if(!secret)return undefined;
 let ready;
 async function prepare(){
  const db=await openDatabase(secret);
  return {service:createArena({key,transaction:arenaStore(db)}),cleanup:arenaMaintenance(db)};
 }
 return async (body,user)=>{
  // The HTTP handler checks the Google identity and game version first.
  ready??=prepare().catch(err=>{ready=undefined;throw err;});
  const {service,cleanup}=await ready;
  const result=await service(body,user);
  if(body.task==='status'&&result.lobby&&!result.lobby.current&&!result.lobby.waiting)await cleanup();
  return result;
 };
}
