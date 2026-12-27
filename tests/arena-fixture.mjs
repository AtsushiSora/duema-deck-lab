import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {createArena} from '../server/arena.mjs';
import {arenaStore} from '../server/arena-store.mjs';
import {PRESETS} from '../dist/decks.js';
export const deck={...PRESETS[0],name:'secret-name',privateNote:'secret-note'};
export const player=n=>({uid:'secret-uid-'+n,name:'secret-google-name'});
export function setup(){
 let now=Date.parse('2026-01-31T14:57:00Z'),docs=new Map(),queue=Promise.resolve();
 // Emulate serializable transactions with rollback, including a Firestore
 // rejection if application code attempts to read after flushing writes.
 const usage={reads:0,writes:0,deletes:0,requests:0};
 const database={
  doc:path=>path,
  collection:path=>({orderBy:()=>({limit:n=>({path,n})})}),
  runTransaction(fn){
   const f=queue.then(async()=>{
    usage.requests++;
    const pending=new Map();
    const result=await fn({
     get:async path=>{
      assert.equal(pending.size,0);
      if(typeof path!=='string'){
       const rows=[...docs].filter(([k])=>k.startsWith(path.path+'/')).map(([,v])=>v).sort((a,b)=>b.rating-a.rating).slice(0,path.n);
       usage.reads+=Math.max(1,rows.length);
       return {docs:rows.map(v=>({get:k=>v[k]}))};
      }
      usage.reads++;
      const data=docs.get(path);
      return {exists:!!data,get:k=>data?.[k],data:()=>data};
     },
     set:(key,data)=>pending.set(key,data),delete:key=>pending.set(key,null)
    });
    for(const [key,v] of pending){
     if(v){usage.writes++;docs.set(key,v);}
     else{usage.deletes++;docs.delete(key);}
    }
    return result;
   });
   queue=f.catch(()=>{});return f;
  }
 };
 const key=randomBytes(32).toString('base64');
 const arena=createArena({transaction:arenaStore(database),key,now:()=>now});
 const call=(n,task='status',args={})=>arena({task,...args},player(n));
 const lobby=async(n,tab)=> (await call(n,'status',{tab})).lobby;
 const game=async(n,code,op='get',args={})=>(await call(n,'game',{command:{code,op,requestId:randomUUID(),...args}})).room;
 const match=async(mode='random')=>{
  await call(1,mode,{style:'any',deck});
  return (await call(2,mode,{style:'any',deck:PRESETS[1]})).lobby.current;
 };
 return {key,usage,arena,call,lobby,game,match,docs,advance:ms=>now+=ms};
}
