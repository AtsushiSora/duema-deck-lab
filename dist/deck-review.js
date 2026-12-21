import {playFaces,manaCivilizations,manaValue} from './engine.js';
import {opponentProgressKey} from './opponent-progress.js';
import {EXTRA_DECK_ZONES,requiredMainDeckSize} from './deck-format.js';

const percent=ratio=>(100*ratio).toFixed(1)+'%';
const colors=c=>new Set(String(c||'').match(/自然|[光水闇火]/g)||[]);
function profile(card){
 // The guide also has combined and alternate forms. Only the playable faces
 // of this physical card contribute mana, whether or not details have loaded.
 const faces=playFaces(card);
 const civ=colors(manaCivilizations(card));
 const plays=faces.filter(f=>Number.isFinite(f.cost)&&f.cost>=1&&f.cost<=2)
   .map(f=>({cost:f.cost,civ:[...colors(f.civilizations??f.civ)]}));
 return {civ,plays,value:manaValue(card),untap:!!card.redCircleMana};
}
const tappedOnCharge=c=>c.civ.size>1&&!c.untap;
const paysAlone=(a,play)=>a.value>=play.cost&&play.civ.length<=1&&(!play.civ.length||a.civ.has(play.civ[0]));
function canPayFirst(hand){
 // Exclude the draw at the start of the second turn.
 for(let i=0;i<hand.length-1;i++)for(const play of hand[i].plays)
  for(let a=0;a<hand.length-1;a++)
   if(a!==i&&!tappedOnCharge(hand[a])&&paysAlone(hand[a],play))return true;
 return false;
}
// Each attempt reserves the card being played. Charge A before the last draw;
// charge B is unavailable if it enters tapped and does not untap itself.
function paymentOutcome(hand){
 let result='short';
 for(let i=0;i<hand.length;i++)for(const play of hand[i].plays){
  for(let a=0;a<hand.length-1;a++){
   if(a===i)continue;
   if(paysAlone(hand[a],play))return 'paid';
   for(let b=0;b<hand.length;b++){
    if(b===a||b===i||hand[a].value+hand[b].value<play.cost)continue;
    if(result==='short')result='color';
    const [x,y]=play.civ;
    if(play.civ.length>2)continue;
    if(!x||hand[a].civ.has(x)&&(!y||hand[b].civ.has(y))||hand[b].civ.has(x)&&(!y||hand[a].civ.has(y))){
     if(!tappedOnCharge(hand[b]))return 'paid';
     result='tapped';
    }
   }
  }
 }
 return result;
}
export const canPayEarly=hand=>paymentOutcome(hand)==='paid';
export function risk(deck,get,draws=3000,second=false){
 const seen=second?7:6,size=requiredMainDeckSize(deck,get);
 const pile=[];
 for(const {id,count} of deck.cards.toSorted((a,b)=>a.id.localeCompare(b.id))){
  const c=get(id);if(!c||!Number.isInteger(count)||count<1||count>size)return null;
  pile.push(...Array(count).fill(profile(c)));
 }
 if(pile.length!==size)return null;
 const early=pile.filter(c=>c.plays.length).length;
 let empty=1;
 for(let i=0;i<5;i++)empty*=Math.max(0,size-early-i)/(size-i);
 let seed=4312,candidates=0,first=0;
 const outcomes={paid:0,tapped:0,color:0,short:0};
 for(let i=0;i<draws;i++){
  const sample=pile.slice();
  for(let j=0;j<seen;j++){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const k=j+Math.floor(seed/4294967296*(size-j));
   [sample[j],sample[k]]=[sample[k],sample[j]];
  }
  const hand=sample.slice(0,seen);
  if(!hand.some(c=>c.plays.length))continue;
  candidates++;
  if(canPayFirst(hand))first++;
  outcomes[paymentOutcome(hand)]++;
 }
 return {size,early,empty,candidates,blocked:candidates-outcomes.paid,draws,first,...outcomes};
}
export function riskHTML(deck,get){
 const r=risk(deck,get);
 if(!r)return '<p>メインデッキを'+requiredMainDeckSize(deck,get)+'枚に整えてから診断してください。</p>';
 const back=risk(deck,get,3000,true);
 const row=(name,t)=>`<tr><th scope="row">${name}</th><td>${percent(1-t.candidates/t.draws)}</td><td>${percent(t.blocked/t.draws)}</td><td><b>${percent(t.paid/t.draws)}</b></td></tr>`;
 const breakdown=(name,t)=>`<tr><th scope="row">${name}</th><td>${t.tapped}回</td><td>${t.color}回</td><td>${t.short}回</td></tr>`;
 const change=r.empty>.3?'初動を重視するなら、重いカードを1枚だけ軽いカードと入れ替えて比べましょう。':
 r.candidates&&r.blocked/r.candidates>.1?
  r.tapped>Math.max(r.color,r.short)?'先攻の支払いを妨げている主な原因はタップインです。2枚目のマナを置いた直後に使えるカードを増やして比べましょう。':
  r.short>r.color?'マナ数が足りない試行が多くあります。マナ数が0のカードと、初動に必要な文明を確認しましょう。':
  '初動と同じ文明の単色カードを増やして、2ターン目の支払いを比べましょう。':
 '次は序盤に引いたカードが実際に使えたか、リプレイで確認しましょう。';
 return `<h3>初手とマナの診断</h3><p>メイン${r.size}枚のうち、1〜2コストの面があるカード　${r.early}枚</p>
 <p>初手5枚に1枚もない確率　<b>${percent(r.empty)}</b></p>
 <table class="opening-odds"><caption>2ターン目までの初動（各3,000回）</caption><thead><tr><th>手番</th><th>候補なし</th><th>支払不可</th><th>支払可能</th></tr></thead>
 <tbody>${row('先攻',r)}${row('後攻',back)}</tbody></table>
 <small>先攻は6枚、後攻は7枚。軽減や進化条件などは含みません。</small>
 <p class="mt16">${change}</p>
 <details class="odds-info"><summary>1ターン目と支払えなかった理由</summary>
 <p>1ターン目に支払える割合　先攻（5枚）${percent(r.first/r.draws)}、後攻（6枚）${percent(back.first/back.draws)}</p>
 <table class="opening-odds"><caption>2ターン目までに候補を引いても支払えなかった回数</caption><thead><tr><th scope="col">手番</th><th scope="col">タップイン</th><th scope="col">文明不足</th><th scope="col">マナ数不足</th></tr></thead>
 <tbody>${breakdown('先攻',r)}${breakdown('後攻',back)}</tbody></table>
 <small>タップインは2枚目をすぐ使えれば支払える場合、文明不足はマナ数が足りても必要な文明をそろえられない場合です。各試行を1回だけ数えます。</small>
 <p>候補を引いた回のうち支払えなかった割合　先攻 ${r.candidates?percent(r.blocked/r.candidates):'対象なし'}（${r.blocked} / ${r.candidates}回）、後攻 ${back.candidates?percent(back.blocked/back.candidates):'対象なし'}（${back.blocked} / ${back.candidates}回）</p>
 <small>初手の確率は組み合わせから計算。試算は手札から毎ターン1枚ずつマナに置き、多色はタップイン。置いた時に自身をアンタップする効果を含めます。追加ドローや特殊な初期配置は考慮しません。</small></details>`;
}
export function pairStats(deck,history,registry){
 const target=opponentProgressKey(deck,registry),pairs=new Map();
 if(!target)return [];
 for(const run of history){
  if(opponentProgressKey(run.deck,registry)!==target)continue;
  for(const {opponent,stats} of run.results||[]){
   const key=opponentProgressKey(opponent,registry);
   if(!key||!stats)continue;
   const entry=pairs.get(key)||{name:opponent.name,wins:0,losses:0,draws:0,other:0};
   for(const field of ['wins','losses','draws'])entry[field]+=stats[field]||0;
   entry.other+=stats.unresolved||0;
   pairs.set(key,entry);
  }
 }
 return [...pairs.values()].map(r=>({...r,rate:r.wins+r.losses?r.wins/(r.wins+r.losses):null}))
   .sort((a,b)=>(a.rate??2)-(b.rate??2));
}
export function pairHTML(deck,saved,registry,esc){
 const pairs=pairStats(deck,saved.history,registry);
 const rows=pairs.map(({name,wins,losses,draws,other,rate})=>{
  const label=wins+losses<20?'参考記録':rate<.45?'重点練習':rate>.55?'優勢':'互角';
  return `<p><b>${esc(name)}　${rate===null?'—':percent(rate)}</b>　${label}<br><small>${wins}勝 ${losses}敗 ${draws}分 未決着${other}戦</small></p>`;
 });
 return '<h3 class="mt24">相手別の勝率</h3><small>同じ構築の自動対戦を合算。先後・AIの版を含む条件は混在します。勝敗がついた20戦以上で45％未満を重点練習、55％超を優勢とします。</small>'+
 (rows.join('')||'<p>自動対戦をすると相手ごとの記録が表示されます。</p>');
}
export function nextPractice(state){
 const events=state.log?.filter(e=>e.player===0)||[];
 if(!events.length)return '最初の手札でどのカードを残すか、同じ相手でもう一度試しましょう。';
 const first=events.find(e=>e.type==='attack');
 if(!first)return '自分の攻撃記録がありません。場に出した次のターンまで残せるクリーチャーや、軽い防御札を確認しましょう。';
 if(state.winner===0)return '最初に攻撃した場面を見直して、手札に残したカードが次の攻撃につながったか確認しましょう。';
 return '最初の攻撃の前後を見直しましょう。相手の反撃に備えて、ブロッカーを1体残す展開も試せます。';
}
export function replayTarget(events,current,step,turn){
 const source=turn(events[current]);
 for(let i=current+step;i>=0&&i<events.length;i+=step)if(turn(events[i])!==source){
  while(i>0&&turn(events[i-1])===turn(events[i]))i--;
  return i;
 }
 return step<0?0:events.length-1;
}
export function shareImage(deck,get){
 const rows=[];
 for(const [key,label] of [['cards','メインデッキ'],...Object.entries(EXTRA_DECK_ZONES).map(([k,v])=>[k,v.label])]){
  if(!deck[key]?.length)continue;
  rows.push({title:label+'　'+deck[key].reduce((s,r)=>s+r.count,0)+'枚'});
  for(const row of deck[key])rows.push({name:get(row.id)?.name||row.id,count:row.count});
 }
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=270+rows.length*78;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#092738';ctx.fillRect(0,0,1200,canvas.height);
 ctx.fillStyle='#8fefcc';ctx.font='bold 30px sans-serif';ctx.fillText('デュエマデッキラボ　 /　 DECK LIST',60,65);
 ctx.fillStyle='#fff';ctx.font='bold 52px sans-serif';ctx.fillText(deck.name,60,145,1080);
 rows.forEach((r,i)=>{
  const y=188+78*i;
  ctx.fillStyle=r.title?'#126450':i%2?'#123346':'#173d51';ctx.fillRect(48,y,1104,76);
  ctx.fillStyle='#fff';ctx.font='bold 34px sans-serif';ctx.fillText(r.title||r.name,72,y+51,945);
  if(!r.title){ctx.fillStyle='#ffdd87';ctx.fillText('×'+r.count,1050,y+51,90)}
 });
 ctx.font='28px sans-serif';ctx.fillStyle='#b9d3de';ctx.fillText('duema-deck-lab.com',60,canvas.height-28);
 return canvas.toDataURL('image/png');
}

export function practiceSummary(mine,opponents,progress,registry){
 const mineKey=opponentProgressKey(mine,registry);
 return opponents.map(opponent=>{
  const key=opponentProgressKey(opponent,registry);
  const stats=mineKey&&key&&progress?.[key]?.decks?.[mineKey];
  const count=k=>Number.isSafeInteger(stats?.[k])&&stats[k]>0?stats[k]:0;
  const wins=count('wins'),losses=count('losses'),draws=count('draws'),pending=count('unresolved');
  const played=wins+losses+draws+pending;
  const score=played?[`${wins}勝 ${losses}敗`,draws&&draws+'分',pending&&'未決着'+pending+'戦'].filter(Boolean).join('　'):'未対戦';
  return {opponent,score,played,behind:losses>wins};
 });
}

// Use the same public events as the replay, including spectator mode.
export function replayMoments(events){
 const first=events.findIndex(e=>e.type==='attack');
 const shield=events.findIndex(e=>e.type==='break');
 const last=events.findLastIndex(e=>e.type==='break');
 const end=events.findLastIndex(e=>e.type==='finish');
 return [[first,'最初の攻撃'],[shield,'最初のブレイク'],[last,'最後のブレイク'],[end,'決着']]
  .filter(([i],j,list)=>i>=0&&list.findIndex(([n])=>n===i)===j).sort(([a],[b])=>a-b);
}
export function replayReview(events,player,turn){
 const moments=replayMoments(events);
 if(!moments.length)return '';
 const opening=events.find(e=>e.type==='attack');
 const note=opening&&[0,1].includes(player)&&[0,1].includes(opening.player)?
   (opening.player===player?'先に攻撃できました。攻撃後の相手の動きも確認しましょう。':'相手が先に攻撃しました。直前のターンに防御を用意できたか確認しましょう。'):'';
 return `<section class="replay-moments"><strong>勝負の流れ</strong><div class="row wrap gap8">${moments.map(([i,label])=>`<button class="btn sm" data-action="replay-jump" data-index="${i}">T${turn(events[i])}　${label}</button>`).join('')}</div>${note?'<p class="small">'+note+'</p>':''}</section>`;
}
