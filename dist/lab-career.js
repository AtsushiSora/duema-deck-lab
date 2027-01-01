import {cleanProfile,frames} from './avatar.js';
// Device-only records. Online requests share appearance, never progress or unlock history.
import {honorList,honorDates,findHonor,restoreHonorStats,countHonorGame,unlockHonors} from './honor-book.js';
const key='duema-local-play-v1';
const strings=x=>Array.isArray(x)?[...new Set(x.filter(id=>typeof id==='string'&&id))]:[];
export function loadCareer(storage){
 let v;
 try{v=JSON.parse(storage?.getItem(key)||'{}')}catch{}
 const games=Array.isArray(v?.games)?v.games.filter(x=>x&&typeof x.id==='string'&&typeof x.deck==='string'&&typeof x.opponent==='string'&&[0,1,null].includes(x.winner)).slice(0,200):[],achievements=strings(v?.achievements);
 const equipped=findHonor(v?.equipped)&&achievements.includes(v.equipped)?v.equipped:'';
 return {recent:strings(v?.recent).slice(0,3),order:strings(v?.order),
  folders:Object.fromEntries(Object.entries(v?.folders||{}).filter(([,x])=>typeof x==='string'&&x.trim()).map(([k,x])=>[k,x.trim().slice(0,24)])),
  points:Number.isSafeInteger(v?.points)&&v.points>=0?v.points:0,
  onlineWins:Number.isSafeInteger(v?.onlineWins)&&v.onlineWins>0?v.onlineWins:0,
  unlockedFrames:strings(v?.unlockedFrames).filter(id=>Object.hasOwn(frames,id)),
  profile:cleanProfile(v?.profile),honorsInitialized:!!v?.honorsInitialized,achievements,equipped,earnedAt:honorDates(achievements,v?.earnedAt),games,honorStats:restoreHonorStats(v?.honorStats,games)};
}
export function storeCareer(storage,data){
 try{if(!storage)return false;storage.setItem(key,JSON.stringify(data));return true}catch{return false}
}
export function rememberDeck(data,id){
 return {...data,recent:[id,...data.recent.filter(x=>x!==id)].slice(0,3)};
}
export function arrangeDecks(list,order){
 const index=new Map(order.map((id,i)=>[id,i]));
 return [...list].sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||(index.get(a.id)??Infinity)-(index.get(b.id)??Infinity));
}
export function moveDeck(data,decks,id,to){
 const list=arrangeDecks(decks,data.order),start=list.findIndex(x=>x.id===id),end=list.findIndex(x=>x.id===to);
 if(start<0||end<0||start===end||!!list[start].favorite!==!!list[end].favorite)return data;
 list.splice(end,0,...list.splice(start,1));
 return {...data,order:list.map(x=>x.id)};
}
// Count each recipe once and only propose partners for cards in the user's deck.
export function commonPairs(deck,sources){
 const own=new Set(deck.cards.map(c=>c.id)),seen=new Set(),pairs=new Map();
 for(const d of sources){
  const ids=[...new Set(d.cards.map(c=>c.id))].sort(),recipe=ids.join(',');
  if(seen.has(recipe))continue;
  seen.add(recipe);
  for(const id of ids)if(own.has(id))for(const other of ids)if(!own.has(other)){
   const k=id+'|'+other;
   if(!pairs.has(k))pairs.set(k,{id,other,n:0});
   pairs.get(k).n++;
  }
 }
 const offered=new Set();
 return [...pairs.values()].filter(x=>x.n>=2).sort((a,b)=>b.n-a.n).filter(x=>!offered.has(x.other)&&offered.add(x.other)).slice(0,3);
}
export function winLine(rows){
 const wins=rows.filter(x=>x.winner===0).length,losses=rows.filter(x=>x.winner===1).length;
 return wins+losses?Math.round(100*wins/(wins+losses))+'%（'+wins+'勝'+losses+'敗）':'勝敗の記録なし';
}

const levels=['ブロンズ','シルバー','ゴールド','プラチナ','マスター'];
export function cpuRank(points){
 const i=Math.min(levels.length-1,Math.floor(points/100));
 return {i,name:levels[i],next:levels[i+1],remaining:100-points%100};
}
export function rankedOpponent(groups,points,valid,random=Math.random){
 const pools=[['beginner','starter'],['starter','new'],['new','environment'],['environment','champion'],['environment']];
 const pool=pools[cpuRank(points).i].flatMap(k=>groups[k]||[]).filter(valid);
 return pool[Math.floor(random()*pool.length)];
}
export const labHonors=honorList.map(h=>[h.id,h.name,h.rule]);
export function recordCareer(data,row,{streak=0,boss=false}={}){
 if(!row.id||data.games.some(x=>x.id===row.id))return data;
 const win=row.winner===0,delta=!row.ranked?0:win?25:row.winner===1?-15:0;
 const points=Math.max(0,data.points+delta),game={...row,boss,delta:points-data.points};
 return unlockHonors({...data,points,honorStats:countHonorGame(data.honorStats,game),
  games:[game,...data.games].slice(0,200)},{streak});
}

// Track observable symptoms, never infer a cause from a lost match.
export function sampleHand(battle,action){
 const s=battle.state;
 if(battle.spectator||battle.practiceScenario||s.active!==0||action.player!==0||s.decision||s.phase!=='charge')return;
 const samples=(battle.handSamples||[]).filter(x=>x.at<s.actions&&x.turn!==s.turn);
 samples.push({at:s.actions,turn:s.turn,hand:s.players[0].hand.length,skipped:action.kind!=='charge',opening:s.players[0].turns<=3});
 battle.handSamples=samples;
}
export function careerMatch(battle,{recipe,opponent,kind,turn}){
 const s=battle.state,p=s.players[0],a=battle.handSamples||[];
 const highlights=(s.log||[]).filter(x=>['trigger','break','destroy','finish'].includes(x.type)&&x.text).slice(-4)
  .map(x=>({turn:x.round||Math.ceil(x.turn/2),text:String(x.text).slice(0,100)}));
 return {id:battle.manualGame,deck:battle.decks[0].id,recipe,opponent,ranked:!!battle.ranked,legend:!!battle.challengeId,
  handLeft:p.hand?.length,manaLeft:p.mana?.length,deckLeft:p.deck?.length,fieldSize:p.battle?.length,
  strongest:!!battle.strongestCPU,expert:battle.strongestCPU?.expert===true,first:s.first,turn,ownTurns:p.turns,shields:p.shields.length,winner:kind==='mutual-loss'?1:s.winner,
  early:a.some(x=>x.opening)?a.some(x=>x.opening&&x.skipped):null,low:a.length?a.some(x=>x.hand<=1):null,highlights};
}
// Match only decided games with the same saved recipe. Do not mix
// editions of an opponent when a list changed under an existing name.
export function matchups(rows){
 const groups=new Map();
 for(const g of rows){
  if(g.winner!==0&&g.winner!==1)continue;
  const key=g.rivalRecipe||g.opponent;
  if(!groups.has(key))groups.set(key,{name:g.opponent,recipe:g.rivalRecipe,wins:0,losses:0});
  groups.get(key)[g.winner===0?'wins':'losses']++;
 }
 return [...groups.values()].map(x=>({...x,total:x.wins+x.losses,rate:Math.round(100*x.wins/(x.wins+x.losses))}))
  .sort((a,b)=>(a.wins+2)/(a.total+4)-(b.wins+2)/(b.total+4)||b.total-a.total);
}
export function careerSummary(rows){
 const decided=rows.filter(x=>x.winner!==null),turns=rows.map(x=>x.turn).filter(x=>Number.isInteger(x)&&x>0);
 const byName=new Map();
 for(const row of decided){
  if(!byName.has(row.opponent))byName.set(row.opponent,[]);
  byName.get(row.opponent).push(row);
 }
 const rivals=[...byName].map(([name,games])=>({name,n:games.length,losses:games.filter(x=>x.winner===1).length,score:winLine(games)}))
  .filter(x=>x.losses).sort((a,b)=>b.losses/b.n-a.losses/a.n||b.n-a.n).slice(0,5);
 const count=field=>rows.filter(x=>x[field]===true).length+' / '+rows.filter(x=>typeof x[field]==='boolean').length+'戦';
 return {first:winLine(decided.filter(x=>x.first===0)),second:winLine(decided.filter(x=>x.first===1)),
  average:turns.length?(turns.reduce((n,x)=>n+x,0)/turns.length).toFixed(1):'—',early:count('early'),low:count('low'),rivals};
}

// Form transfers are opt-in. Never serialize players, names, logs, IDs or hidden cards.
export function boardCounts(battle){
 return (battle.state.players||[]).map((p,i)=>{
  const who=battle.spectator?'CPU'+(i+1):i?'相手':'自分';
  return who+' '+['battle','mana','shields','hand','grave','deck'].map((key,j)=>['場','マナ','盾','手札','墓地','山札'][j]+(p[key]?.length??0)).join(' ');
 }).join(' ／ ');
}

// Newest first. A draw ends a winning run, but is excluded from win rates.
export function personalBest(rows){
 let streak=0,best=0,fastest=null;
 for(const row of rows){
  if(row.winner!==0){streak=0;continue;}
  best=Math.max(best,++streak);
  if(Number.isSafeInteger(row.turn)&&row.turn>0&&(!fastest||row.turn<fastest.turn))fastest=row;
 }
 return {best,fastest};
}
export function recipeComparison(rows,id,previous,current){
 const decided=recipe=>rows.filter(r=>r.deck===id&&r.recipe===recipe&&[0,1].includes(r.winner));
 const before=decided(previous),after=decided(current);
 const rate=list=>list.filter(g=>g.winner===0).length/list.length;
 const delta=before.length&&after.length&&previous!==current?Math.round(100*(rate(after)-rate(before))):null;
 return {before:winLine(before),after:winLine(after),delta};
}
