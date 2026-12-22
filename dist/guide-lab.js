const colors=c=>[...new Set(String(c?.civ||'').match(/自然|[光水闇火]/g)||[])];
const tribes=c=>String(c?.race||'').split(/[\s/／]+/).filter(x=>x&&x!=='-');
export function fit(deck,c,get){
 const shared=(a,b)=>a.filter(x=>b.includes(x));
 const pool=deck.cards.map(row=>({...row,c:get(row.id)})).filter(x=>x.c);
 const mana=colors(c).map(color=>[color,pool.reduce((n,x)=>n+(colors(x.c).includes(color)?x.count:0),0)]);
 const swaps=pool.filter(x=>x.id!==c.id).map(x=>{
  const race=shared(tribes(c),tribes(x.c)),same=shared(colors(c),colors(x.c)).length>0;
  const cost=Number.isInteger(c.cost)&&Number.isInteger(x.c.cost)&&x.c.cost===c.cost;
  const kind=c.faces?.[0]?.typeText||c.type;
  const role=kind&&kind!=='unknown'&&kind===(x.c.faces?.[0]?.typeText||x.c.type);
  return {...x,race,score:4*Number(cost)+3*Number(same)+2*Number(!!role)+Number(!!race.length),
    reason:[cost&&'同コスト',same&&'共通文明',role&&'同種別',race[0]].filter(Boolean).join('・')};
 }).sort((a,b)=>b.score-a.score||b.count-a.count);
 return {mana,swaps,allies:swaps.filter(x=>x.race.length)};
}
export function changedRows(rows,id,out){
 const copy=rows.map(r=>({...r}));
 if(out){
  const old=copy.find(r=>r.id===out);
  if(!old||old.count<1||out===id)throw Error('入れ替えるカードを選んでください');
  old.count--;
 }
 const row=copy.find(r=>r.id===id);
 if(row)row.count++;else copy.push({id,count:1});
 return copy.filter(r=>r.count>0);
}
export function describeStats(s){
 const played=s.wins+s.losses;
 return (played?Math.round(100*s.wins/played)+'%':'勝敗なし')+'（'+s.wins+'勝'+s.losses+'敗'+(s.draws?' '+s.draws+'分':'')+(s.unresolved?' 未決着'+s.unresolved:'')+'）';
}
// Both lineups use identical seed schedules and alternate who starts.
export function pairedRuns({decks,opponents,cards,seed,count=10,progress,signal}){
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./worker.js?v=0.722.109',import.meta.url),{type:'module'});
  const runs=[];
  const stop=()=>{worker.terminate();signal.removeEventListener('abort',cancel)};
  const cancel=()=>{stop();reject(new DOMException('中止','AbortError'))};
  if(signal.aborted)return cancel();
  signal.addEventListener('abort',cancel);
  const next=()=>{try{worker.postMessage({deck:decks[runs.length],opponents,count,seed,cards,first:'random'})}catch(e){stop();reject(e)}};
  worker.onerror=()=>{stop();reject(Error('CPUを起動できません'))};
  worker.onmessage=({data})=>{
   if(data.type==='progress')progress(runs.length*data.total+data.completed,decks.length*data.total,data.current);
   if(data.type==='error'){stop();reject(Error(data.message))}
   if(data.type!=='done')return;
   runs.push(data.results.map(x=>x.stats));
   if(runs.length<decks.length)return next();
   stop();resolve(runs);
  };
  next();
 });
}
