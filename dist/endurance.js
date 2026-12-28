// A run keeps its own deck snapshots. Edits, imports and other matches cannot
// change the player or reroll the next opponent. No remote writes.
export const enduranceKey='duema-endurance-v1';
// Draw independently with replacement. Persist the chosen slot before the game starts.
function drawOpponent(pool,random){
 if(!pool.length)throw Error('対戦できる相手がいません。');
 return Math.floor(random()*pool.length);
}
export function startRun(book,deck,opponents,id,random=Math.random){
 if(book.run)throw Error('進行中の連勝チャレンジがあります。');
 return {...book,run:{id,deck:structuredClone(deck),pool:structuredClone(opponents),
  slot:drawOpponent(opponents,random),wins:0,attempt:1}};
}
export const nextOpponent=run=>run.pool[run.slot??run.order[run.index]];
function key(deck){
 return JSON.stringify([deck.format||'original',deck.cards.map(c=>[c.id,c.count]).sort(([a],[b])=>a.localeCompare(b))]);
}
export function deckBest(book,deck){
 if(!deck?.cards)return 0;
 const k=key(deck);
 return Math.max(book.deckBests?.[k]?.wins||0,book.run&&key(book.run.deck)===k?book.run.wins:0);
}
function remember(book,run){
 const k=key(run.deck);
 if(!run.wins||book.deckBests?.[k]?.wins>=run.wins)return book;
 return {...book,deckBests:{...book.deckBests,[k]:{name:run.deck.name,wins:run.wins}}};
}
export function finishRun(book,retired=false,reason=''){
 const {run}=book;
 if(!run)return book;
 const last={wins:run.wins,name:run.deck.name,opponent:nextOpponent(run).name,...(reason?{reason}:{}),retired,ended:Date.now()};
 const previous=book.records||(book.last?[book.last]:[]);
 const records=[last,...previous].sort((a,b)=>b.wins-a.wins).slice(0,10);
 return {...remember(book,run),run:null,last,records};
}
export function updateRun(book,battle,outcome,encode,random=Math.random){
 const {run}=book, tag=battle.endurance;
 if(!run||run.id!==tag?.id||run.attempt!==tag.attempt)return book;
 if(!outcome){
  if(run.game&&run.game!==battle.manualGame)return book;
  if(run.game&&battle.state.actions<=run.actions)return book;
  return {...book,run:{...run,game:battle.manualGame,savedAt:Date.now(),actions:battle.state.actions,checkpoint:encode(battle)}};
 }
 if(run.game&&run.game!==battle.manualGame)return book;
 const result=outcome==='draw'?'引き分け':battle.state.winner===0?'勝利':'敗北';
 const entry={opponent:nextOpponent(run).name,name:run.deck.name,attempt:run.attempt,result};
 if(Number.isSafeInteger(battle.state.turn)&&battle.state.turn>0)entry.turn=battle.state.turn;
 if([0,1].includes(battle.state.first))entry.first=battle.state.first;
 entry.personalBest=result==='勝利'&&run.wins+1>(book.best?.wins||0);
 const history=Array.isArray(book.history)?book.history:[];
 book={...book,history:[entry,...history].slice(0,30)};
 if(battle.state.winner===1||outcome==='mutual-loss')return finishRun(book,false,battle.state.reason||(outcome==='mutual-loss'?'両者敗北':'相手の勝利'));
 const next={...run,attempt:run.attempt+1};
 delete next.savedAt;delete next.game;delete next.actions;delete next.checkpoint;
 if(battle.state.winner===0)next.wins++;
 if(battle.state.winner===0||outcome==='draw'){
  next.slot=drawOpponent(run.pool,random);
  delete next.order;delete next.index;
 }
 const best=next.wins>(book.best?.wins||0)?{wins:next.wins,name:run.deck.name}:book.best;
 return {...remember(book,next),run:next,best};
}
export function readBook(storage){
 const raw=storage?.getItem(enduranceKey);
 if(!raw)return {};
 const book=JSON.parse(raw),run=book.run;
 const validWins=x=>Number.isSafeInteger(x?.wins)&&x.wins>=0;
 const invalid=run&&(!run.id||!run.deck?.cards?.length||!Array.isArray(run.pool)||!run.pool.length||!run.pool.every(d=>d?.cards?.length)||
    (run.slot!==undefined?(!Number.isInteger(run.slot)||!run.pool[run.slot]):(
    !Array.isArray(run.order)||run.order.length!==run.pool.length||new Set(run.order).size!==run.pool.length||
    !run.order.every(i=>Number.isInteger(i)&&run.pool[i]?.cards?.length)||
    !Number.isInteger(run.index)||!nextOpponent(run)))||!validWins(run)||
    !Number.isSafeInteger(run.attempt)||run.attempt<=run.wins||!!run.game!==!!run.checkpoint);
 const invalidRecords=book.records!==undefined&&(!Array.isArray(book.records)||book.records.length>10||
  book.records.some(x=>!validWins(x)||typeof x.name!=='string'||typeof x.opponent!=='string'));
 if(invalidRecords||invalid||book.best&&!validWins(book.best)||book.last&&!validWins(book.last))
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

// Derived only from the saved local log. An abandoned run is not a loss.
export function streakReport(history){
 const matches=(Array.isArray(history)?history:[]).slice(0,30).filter(r=>['勝利','敗北','引き分け'].includes(r?.result));
 const wins=matches.filter(r=>r.result==='勝利').length,losses=matches.filter(r=>r.result==='敗北');
 const byOpponent=new Map();
 for(const {opponent} of losses)if(typeof opponent==='string'&&opponent)byOpponent.set(opponent,(byOpponent.get(opponent)||0)+1);
 const [opponent,count]=[...byOpponent].sort((a,b)=>b[1]-a[1])[0]||[];
 return {wins,losses:losses.length,draws:matches.length-wins-losses.length,
  rate:wins+losses.length?Math.round(100*wins/(wins+losses.length)):null,opponent:count>=2?opponent:null,count:count||0};
}
