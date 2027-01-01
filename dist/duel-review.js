// Review facts only. Summoning, deploying and moving to the grave are distinct.
export function countMoves(log,seat){
 const totals={attacks:0,summons:0,destroyed:0};
 for(const e of log){
  if(e.player!==seat)continue;
  if(e.type==='attack')totals.attacks++;
  if(e.type==='grSummon'||['play','gaiaSummon','trigger'].includes(e.type)&&/召喚(?:（|$)/.test(e.text||''))totals.summons++;
  if(e.destroyed===true)totals.destroyed++;
 }
 return totals;
}
export function fieldPeak(game,seat,power,effectiveCard){
 let peak=0;
 for(const x of game.players[seat].battle){
  if(x.faceDown||x.sealed||x.hidden||effectiveCard(x,game).type!=='creature')continue;
  const value=power(x,x.uid===game.attack?.attacker,game);
  if(value>peak)peak=value;
 }
 return peak===Infinity?'∞':peak;
}
export function higher(a,b){
 return a==='∞'||b==='∞'?'∞':Math.max(a||0,b||0);
}
const reviews=new WeakMap();
export function localReview(b,round,finished,power,effectiveCard){
 const s=b.state;
 if(!reviews.has(b))reviews.set(b,[]);
 const history=reviews.get(b);
 // Undo replaces the state. Keep only observations on the retained branch.
 while(history.length&&history.at(-1).at>s.actions)history.pop();
 const prior=history.at(-1);
 if(!prior||prior.at!==s.actions){
  const shields=s.players.map(p=>p.shields.length);
  let swing=prior?.swing;
  shields.forEach((after,i)=>{
   const before=prior?.shields[i];
   if(before>after&&(!swing||before-after>swing.before-swing.after))swing={own:i===0,before,after,round:prior.round};
  });
  history.push({at:s.actions,shields,round,swing,peak:higher(prior?.peak,fieldPeak(s,0,power,effectiveCard))});
 }
 if(!finished)return;
 const last=history.at(-1);
 // Reopening a result or changing the layout should not rescan a long log.
 if(last.finalState===s&&last.logLength===s.log.length)return last.result;
 const {peak,swing}=last;
 const uses=new Map();
 for(const e of s.log)if(e.player===0&&e.cardId&&['play','grSummon','gaiaSummon','trigger','attack','block'].includes(e.type))
  uses.set(e.cardId,(uses.get(e.cardId)||0)+1);
 const star=[...uses].sort((a,b)=>b[1]-a[1])[0];
 last.finalState=s;last.logLength=s.log.length;
 last.result={stats:{...countMoves(s.log,0),peak},swing,star:star?{id:star[0],count:star[1]}:null};
 return last.result;
}
