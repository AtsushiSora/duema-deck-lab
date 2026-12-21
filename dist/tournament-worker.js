import {setCards} from './engine.js?v=0.722.105';
import {simulateTournamentMatch} from './tournament-simulation.js?v=0.722.105';
self.onmessage=({data})=>{try{setCards(data.cards);for(const job of data.jobs){const result=simulateTournamentMatch(job.decks,job);postMessage({type:'result',matchId:job.id,...result});if(result.winner===null){postMessage({type:'paused',message:'勝者が決まらなかったため、再戦待ちで停止しました。'});return;}}postMessage({type:'done'});}catch(e){postMessage({type:'error',message:e.message});}};
