import {copyExtraDeck} from './deck-format.js';
import {historicalMetadata} from './historical-regulations.js';

// Limit the number of copies of the card catalogue and keep the UI responsive.
export function simulationLanes(remaining,device){
 const cores=device?.hardwareConcurrency||1,ram=device?.deviceMemory;
 if(remaining<4||cores<4||ram<4)return 1;
 // Each worker needs its own catalogue. Limit sustained parallel work on phones.
 const mobile=device?.userAgentData?.mobile??(device?.maxTouchPoints>0);
 if(mobile)return cores<=4?1:2;
 return remaining>=6&&cores>=8&&ram>=8?3:2;
}

// Slots follow the original opponent and seed order, even when the workers finish out of order.
export function simulationBatch({count,opponents,played=[]},aggregate,emit){
 const total=count*opponents.length,ordered=new Array(total);
 let completed=0,wins=0,losses=0;
 function record(index,game){
  if(!Number.isInteger(index)||index<0||index>=total||ordered[index])throw Error('対戦番号が重複しているか範囲外です');
  ordered[index]=game;
  const latest=aggregate([game]);
  wins+=latest.wins;losses+=latest.losses;
  completed++;
 }
 for(const [offset,{simulationIndex=offset,...game}] of played.entries())record(simulationIndex,game);
 const pending=[];
 for(let i=total-1;i>=0;i--)if(!ordered[i])pending.push(i);
 return {
  remaining:()=>pending.length,
  next:()=>pending.pop(),
  finish(index,game){
   record(index,game);
   emit({type:'progress',game:{...game,simulationIndex:index},completed,total,
    current:opponents[Math.floor(index/count)].name,stats:{wins,losses,rate:wins+losses?wins/(wins+losses):0}});
  },
  done(){
   if(completed!==total)return false;
   const results=opponents.map((opponent,i)=>{
    const games=ordered.slice(i*count,(i+1)*count);
    return {opponent:{id:opponent.id,name:opponent.name,cards:opponent.cards,format:opponent.format||'original',
     ...copyExtraDeck(opponent,rows=>rows),...historicalMetadata(opponent)},games,stats:aggregate(games)};
   });
   emit({type:'done',results});
   return true;
  }
 };
}

export function simulationPool(makeWorker,lanes,aggregate,hidden=()=>globalThis.document?.hidden){
 if(lanes===1)return makeWorker();
 const workers=new Set();
 let stopped=false;
 function clear(){for(const w of workers)w.terminate();workers.clear();}
 const pool={
  terminate(){stopped=true;clear();},
  postMessage(data){
   const played=[...data.played];
   const batch=simulationBatch(data,aggregate,message=>{
    if(message.type==='progress')played.push(message.game);
    if(message.type==='done'){played.length=0;clear();}
    pool.onmessage({data:message});
   });
   // A browser can reject an extra worker under memory pressure. Preserve all
   // completed slots and let the original single worker process the rest.
   function fallback(){
    clear();
    if(stopped)return;
    try{
     const single=makeWorker();
     workers.add(single);
     single.onmessage=event=>{
      if(stopped||!workers.has(single))return;
      if(event.data?.type==='done'||event.data?.type==='error')clear();
      pool.onmessage(event);
     };
     single.onerror=event=>{if(!stopped)pool.onerror(event);};
     single.postMessage({...data,played});
    }catch(e){pool.onerror(e);}
   }
   // Let in-flight games finish and checkpoint. Keep a single worker in
   // the background and restore parallelism at the next completed game.
   function fill(){
    const limit=hidden()?1:lanes;
    while(!stopped&&workers.size<limit&&batch.remaining())start();
   }
   function start(){
    const w=makeWorker();
    workers.add(w);
    let index=batch.next();
    w.onerror=event=>{
     event.preventDefault?.();
     if(workers.has(w))fallback();
    };
    w.onmessage=({data:reply})=>{
     if(!workers.has(w))return;
     if(reply.type==='error'){clear();pool.onmessage({data:reply});return;}
     if(reply.index!==index||!reply.game){fallback();return;}
     batch.finish(index,reply.game);
     if(stopped||batch.done())return;
     if(!batch.remaining()||(hidden()&&workers.size>1)){
      workers.delete(w);w.terminate();return;
     }
     index=batch.next();
     try{w.postMessage({index});fill();}catch{fallback();}
    };
    w.postMessage({index,setup:{deck:data.deck,opponents:data.opponents,cards:data.cards,count:data.count,seed:data.seed,first:data.first}});
   }
   try{if(!batch.done())fill();}catch{fallback();}
  }
 };
 return pool;
}
