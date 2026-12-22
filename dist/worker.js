import {setCards,runGame,runSummary,aggregate} from './engine.js?v=0.722.106';
import {simulationSlot} from './simulation-progress.js?v=0.722.106';
import {simulationBatch} from './simulation-batch.js?v=0.722.106';

function play(data,index){
 const opponent=data.opponents[Math.floor(index/data.count)];
 return runSummary(runGame([data.deck,opponent],simulationSlot(data,index)));
}
let setup;
self.onmessage=({data})=>{
 try{
  if(data.index!==undefined){
   if(data.setup){setup=data.setup;setCards(setup.cards);}
   postMessage({index:data.index,game:play(setup,data.index)});
   return;
  }
  setCards(data.cards);
  const batch=simulationBatch(data,aggregate,message=>postMessage(message));
  for(let i=batch.next();i!==undefined;i=batch.next())batch.finish(i,play(data,i));
  batch.done();
 }catch(e){postMessage({type:'error',message:e.message});}
};
