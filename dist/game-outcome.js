// Optional terminal outcomes extend legacy 0/1/null winners without rewriting saves.
const kinds=new Set(['draw','mutual-loss','unresolved']);
export function gameOutcome(s){
 if(!s)return null;
 if(s.winner===0||s.winner===1)return 'win';
 if(kinds.has(s.outcome?.kind))return s.outcome.kind;
 if(s.phase==='rematch')return 'rematch';
 if(s.draw===true)return 'draw';
 return null;
}
export const outcomeLabel=s=>({draw:'引き分け','mutual-loss':'両者敗北',unresolved:'中断・未決着',rematch:'再試合'}[gameOutcome(s)]||'');
export function endWithoutWinner(s,kind,reason,cause=kind){
 if(!kinds.has(kind))throw Error('対戦結果を確認してください');
 if(gameOutcome(s))return s;
 s.winner=null;s.reason=String(reason);s.outcome={kind,cause,...(kind==='mutual-loss'?{losers:[0,1]}:{})};
 s.decision=null;s.after=[];
 for(const key of ['lossEvent','concurrentLosses','triggers','pendingEffects','extTasks','leaving','judge','attack','battleResolution'])delete s[key];
 if(Array.isArray(s.log))s.log.push({index:s.log.length,turn:s.turn,round:s.round,player:null,type:'finish',text:s.reason,outcome:kind});
 return s;
}
