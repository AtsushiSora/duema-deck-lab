import {copyExtraDeck} from './deck-format.js';
import {historicalMetadata} from './historical-regulations.js';
import {setCards,runGame,runSummary,aggregate} from './engine.js?v=0.722.105';
import {simulationSlot} from './simulation-progress.js?v=0.722.105-resume';
self.onmessage=async({data})=>{
 try{setCards(data.cards);const results=[],played=data.played||[];let wins=0,losses=0;
 for(let oi=0;oi<data.opponents.length;oi++){
  const opponent=data.opponents[oi],games=[];
  for(let i=0;i<data.count;i++){
   const index=oi*data.count+i,slot=simulationSlot(data,index);
   const game=index<played.length?played[index]:runSummary(runGame([data.deck,opponent],slot));
   games.push(game);
   const latest=aggregate([game]);
   wins+=latest.wins;losses+=latest.losses;
   if(index>=played.length)postMessage({type:'progress',game,completed:index+1,total:data.opponents.length*data.count,current:opponent.name,stats:{wins,losses,rate:wins+losses?wins/(wins+losses):0}});
  }
  results.push({opponent:{id:opponent.id,name:opponent.name,cards:opponent.cards,format:opponent.format||'original',...copyExtraDeck(opponent,rows=>rows),...historicalMetadata(opponent)},games,stats:aggregate(games)});
 }
 postMessage({type:'done',results});
 }catch(e){postMessage({type:'error',message:e.message});}
};
