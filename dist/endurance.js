// A run keeps its own deck snapshots. Edits, imports and other matches cannot
// change the player or reroll the next opponent. No remote writes.
export const enduranceKey='duema-endurance-v1';
export function opponentOrder(size,previous=-1,random=Math.random){
 if(!Number.isInteger(size)||size<2)throw Error('異なる構成の相手が2人以上必要です。');
 const order=Array.from({length:size},(_,i)=>i);
 for(let i=size-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 if(order[0]===previous)[order[0],order[1]]=[order[1],order[0]];
 return order;
}
export function startRun(book,deck,opponents,id,random=Math.random){
 if(book.run)throw Error('進行中の連勝チャレンジがあります。');
 return {...book,run:{id,deck:structuredClone(deck),pool:structuredClone(opponents),
  order:opponentOrder(opponents.length,-1,random),index:0,wins:0,attempt:1}};
}
export const nextOpponent=run=>run.pool[run.order[run.index]];
export function finishRun(book,retired=false){
 const {run}=book;
 if(!run)return book;
 return {...book,run:null,last:{wins:run.wins,name:run.deck.name,opponent:nextOpponent(run).name,retired}};
}
export function updateRun(book,battle,outcome,encode,random=Math.random){
 const {run}=book, tag=battle.endurance;
 if(!run||run.id!==tag?.id||run.attempt!==tag.attempt)return book;
 if(!outcome){
  if(run.game&&run.game!==battle.manualGame)return book;
  if(run.game&&battle.state.actions<=run.actions)return book;
  return {...book,run:{...run,game:battle.manualGame,actions:battle.state.actions,checkpoint:encode(battle)}};
 }
 if(run.game&&run.game!==battle.manualGame)return book;
 if(battle.state.winner===1||outcome==='mutual-loss')return finishRun(book);
 const next={...run,attempt:run.attempt+1};
 delete next.game;delete next.actions;delete next.checkpoint;
 if(battle.state.winner===0){
  next.wins++;
  next.index++;
  if(next.index===run.order.length){
   next.order=opponentOrder(run.pool.length,run.order[run.index],random);
   next.index=0;
  }
 }
 const best=next.wins>(book.best?.wins||0)?{wins:next.wins,name:run.deck.name}:book.best;
 return {...book,run:next,best};
}
export function readBook(storage){
 const raw=storage?.getItem(enduranceKey);
 if(!raw)return {};
 const book=JSON.parse(raw),run=book.run;
 const validWins=x=>Number.isSafeInteger(x?.wins)&&x.wins>=0;
 const invalid=run&&(!run.id||!run.deck?.cards?.length||!Array.isArray(run.pool)||run.pool.length<2||
    !Array.isArray(run.order)||run.order.length!==run.pool.length||new Set(run.order).size!==run.pool.length||
    !run.order.every(i=>Number.isInteger(i)&&run.pool[i]?.cards?.length)||
    !Number.isInteger(run.index)||!nextOpponent(run)||!validWins(run)||
    !Number.isSafeInteger(run.attempt)||run.attempt<=run.wins||!!run.game!==!!run.checkpoint);
 if(invalid||book.best&&!validWins(book.best)||book.last&&!validWins(book.last))
  throw Error('連勝チャレンジの保存記録を読み込めません。');
 return book;
}
export function saveBook(storage,book,next){
 if(book===next)return book;
 if(!storage)throw Error('端末の保存機能を有効にしてください。');
 if(JSON.parse(storage.getItem(enduranceKey)||'{}').revision!==book.revision)
  throw Error('別の画面で連勝チャレンジが進みました。再読み込みしてください。');
 const updated={...next,revision:crypto.randomUUID()};
 try{storage.setItem(enduranceKey,JSON.stringify(updated));}
 catch{throw Error('連勝チャレンジを保存できません。端末の空き容量を確認してください。');}
 return updated;
}
