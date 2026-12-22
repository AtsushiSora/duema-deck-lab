import {getApps,initializeApp,cert} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {createDuelService} from '../../server/duel-core.mjs';
import {createFirestoreStore} from '../../server/duel-store.mjs';
import {createDuelHandler} from '../../server/duel-handler.mjs';
import {createArena} from '../../server/arena.mjs';
import {arenaStore} from '../../server/arena-store.mjs';

// Private rooms still use the player's token. Public matchmaking must be
// atomic across both accounts, with a credential held only by the server.
function arenaHandler(key){
 const secret=Netlify.env.get('DUEL_ARENA_SERVICE_ACCOUNT');
 if(!secret)return undefined;
 let service;
 return async (body,user)=>{
  if(!service){
   const account=JSON.parse(secret);
   if(account.project_id!=='duema-deck-lab')throw Error('Unexpected arena project');
   const {getFirestore}=await import('firebase-admin/firestore');
   const app=getApps().find(x=>x.name==='duel-arena')||initializeApp({projectId:account.project_id,credential:cert(account)},'duel-arena');
   service=createArena({key,transaction:arenaStore(getFirestore(app))});
  }
  return service(body,user);
 };
}
let handler;
export default async request=>{
 if(!handler){const key=Netlify.env.get('DUEL_STATE_KEY');if(!key)return Response.json({error:'room/setup',message:'オンライン対戦の準備中です。しばらくしてからお試しください。'},{status:503,headers:{'Cache-Control':'no-store'}});const app=getApps().find(x=>x.name==='duel-auth')||initializeApp({projectId:'duema-deck-lab'},'duel-auth');handler=createDuelHandler({arena:arenaHandler(key),service:createDuelService({store:createFirestoreStore(),key}),verifyToken:token=>getAuth(app).verifyIdToken(token)});}
 return handler(request);
};
export const config={path:'/api/duel',rateLimit:{action:'rate_limit',aggregateBy:'ip',windowSize:60,windowLimit:180}};
