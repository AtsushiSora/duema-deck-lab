import {playFaces,manaCivilizations,validateDeck} from './engine.js';
import {strongestCardRoles} from './strongest-card-roles.js';
import {changedRows} from './guide-lab.js';
import {drawChance} from './deck-review.js';
import {cardSelectionError} from './card-selection-policy.js';
import {extraDeckKeys,extraDeckZone} from './deck-format.js';
import {deckCopyLimit} from './historical-regulations.js';
import {pruneDeckArt} from './card-printings.js';

// Only recommend additions with a reviewed use case. A trigger that draws or
// accelerates mana, for instance, is not automatically a defensive answer.
const packages={
 early:[
  ['dm06-110','2マナで山札の上から1枚をマナに置き、次のターンの選択肢を広げます。'],
  ['dmrp18-083','相手のターン中、相手が召喚以外で出すクリーチャーを場に出る前に墓地に送ります。'],
  ['dmrp01-041','相手ターンに召喚以外で出たクリーチャーを手札に戻せます。'],
  ['dm26-021','2マナで守りを置き、他のブロッカーのパワーを3000上げます。'],
  ['dmr01-056','登場時に自身を破壊すると、相手の手札を1枚減らせます。'],
  ['dmrp17-025','1マナで出せて、相手が手札以外から出すカードをマナに送れます。'],
  ['dm01-100','1ターン目から展開できます。攻撃できるときは攻撃するので、速攻向きです。',p=>p.low>=12],
  ['dm10-076','1マナで展開し、次のターンの攻撃に備えます。'],
  ['dm01-089','2マナのブロッカーで序盤の攻撃を防ぎます。バトル後は墓地に置かれます。'],
  ['dmsd01-012','ジョーカーズの召喚コストを1軽くできます。',p=>p.jokers>=12],
  ['dmsd01-011','山札の上4枚からジョーカーズ・クリーチャーを探せます。',p=>p.jokers>=12]
 ],
 guard:[
  ['dmr09-021','シールドから出せば残りのターンをとばし、後続の攻撃も止められます。'],
  ['dm01-015','相手のクリーチャーをすべてタップし、連続攻撃に備えます。'],
  ['dm01-027','相手のクリーチャーを1体破壊し、次の攻撃を減らせます。'],
  ['dmr17-023','合計パワー6000以下の相手クリーチャーをまとめて破壊できます。'],
  ['dm01-039','相手のクリーチャーを1体マナに送れます。相手のマナも増える点に注意。'],
  ['dm01-086','相手のクリーチャーを手札に戻せます。手札からも2マナで使えます。'],
  ['dmrp01-011','場とマナにジョーカーズが計3枚以上あれば、相手1体を山札の下に送れます。',p=>p.jokers>=12]
 ],
 support:[
  ['dm06-062','ドラゴンの召喚コストを最大2軽くし、大型を早く出せます。',p=>p.dragons>=12],
  ['dmx11-012','山札の上2枚のドラゴンをマナに置けます。ドラゴンが多い構成向きです。',p=>p.dragons>=20],
  ['dmrp07-043','自分のターン終了時に山札の上から1枚を墓地に置けます。魔導具を墓地に集めたい時に役立ちます。',p=>p.tools>=12],
  ['dmsd01-012','ジョーカーズを続けて召喚しやすくします。',p=>p.jokers>=12],
  ['dmr19-046','手札1枚を捨てて2枚引くか、パワー2000以下の相手1体を破壊できます。'],
  ['dm01-052','山札から最大3枚引いて、次に使えるカードを増やします。'],
  ['dm02-039','山札から呪文を1枚探し、必要な場面で使いやすくします。',p=>p.spells>=8],
  ['dm01-094','相手の手札を見ずに1枚捨てさせ、次の動きを制限します。'],
  ['dm01-106','クリーチャーを場に残しながらマナを1枚増やせます。'],
  ['dmrp01-012','相手ターン中、相手が召喚以外でクリーチャーを出すのを防ぎます。',p=>p.zero>=12]
 ]
};
const count=(rows,predicate)=>rows.reduce((n,x)=>n+(predicate(x)?x.count:0),0);
const intersects=(a,b)=>a.some(x=>b.includes(x));
function describe(c,n){
 const faces=playFaces(c),cost=Math.min(...faces.map(f=>Number.isFinite(f.cost)?f.cost:Infinity));
 const tribes=String(c.race||'').split(/[\s/／]+/).filter(t=>t&&t!=='-');
 return {id:c.id,c,count:n,cost,tribes,colors:manaCivilizations(c).filter(x=>['光','水','闇','火','自然'].includes(x)),
  early:faces.some(f=>f.cost>=1&&f.cost<=2),trigger:faces.some(f=>f.trigger||f.superTrigger||f.triggerPlus),
  low:faces.some(f=>f.type==='creature'&&f.cost<=3),creature:faces.some(f=>f.type==='creature'),spell:faces.some(f=>f.type==='spell')};
}
function profile(rows){
 const size=count(rows,()=>true),early=count(rows,x=>x.early);
 return {size,early,empty:1-drawChance(size,early,5),triggers:count(rows,x=>x.trigger),
  low:count(rows,x=>x.low),spells:count(rows,x=>x.spell),zero:count(rows,x=>!x.colors.length),
  dragons:count(rows,x=>x.tribes.some(t=>t.includes('ドラゴン'))),
  jokers:count(rows,x=>x.creature&&x.tribes.includes('ジョーカーズ')),
  tools:count(rows,x=>x.tribes.includes('魔導具')||x.c.name.startsWith('堕魔 '))};
}
const percent=n=>(100*n).toFixed(1)+'%';
const eligible=c=>c?.supported&&!c.deckSelectionError&&!cardSelectionError(c)&&!extraDeckZone(c)&&!c.startCard&&!c.ritual&&!c.forbiddenCore&&!c.g2765Opening;
function valid(deck,registry){
 return !registry.validate(deck).length&&!validateDeck(deck).length;
}
// Always start with the recorded list. Editing a tournament list must not
// transfer a historical restriction exception to the new deck.
function requiredCuts(rows,deck){
 return rows.map(x=>({...x,amount:x.count-deckCopyLimit(x.c,{format:deck.format})})).filter(x=>x.amount>0);
}
export function swapDeck(deck,add,remove,registry){
 const a=registry.get(add),b=registry.get(remove);
 if(!eligible(a)||!eligible(b)||a.id!==add||b.id!==remove||add===remove)return null;
 const rows=describeDeck(deck,registry),cuts=requiredCuts(rows,deck);
 if(cuts.length?cuts[0].id!==remove:!rows.some(x=>x.id===remove&&x.count>1))return null;
 const next={format:deck.format||'original',cards:registry.resolveRows(deck.cards)};
 for(const x of cuts.length?cuts:[{id:remove,amount:1}]){
  if(x.id===add)return null;
  for(let n=0;n<x.amount;n++)next.cards=changedRows(next.cards,add,x.id);
 }
 for(const zone of extraDeckKeys)if(deck[zone])next[zone]=structuredClone(deck[zone]);
 if(deck.cardArt)next.cardArt=structuredClone(deck.cardArt);
 return valid(next,registry)?pruneDeckArt(next):null;
}
const describeDeck=(deck,registry)=>registry.resolveRows(deck.cards).map(x=>describe(registry.get(x.id),x.count));
// Two virtual wins and losses dampen very small samples. Show raw counts in
// the UI, never the estimate. Ignore draws and unfinished matches.
export function matchupRisks(results=[]){
 return results.flatMap(row=>{
  const {wins=0,losses=0}=row.stats||{};
  if(!Number.isSafeInteger(wins)||!Number.isSafeInteger(losses)||wins<0||losses<0||losses<=wins)return [];
  return [{row,wins,losses,risk:(losses+2)/(wins+losses+4)}];
 }).sort((a,b)=>b.risk-a.risk||b.losses-a.losses);
}
export const reviewOpponent=results=>matchupRisks(results)[0]?.row||
 [...results].sort((a,b)=>(b.stats?.losses||0)-(a.stats?.losses||0))[0];

function matchup(run,registry){
 // Use the opponent's deck composition, never an inferred cause of defeat.
 const worst=reviewOpponent(run.results);
 const rows=describeDeck(worst.opponent,registry);
 const attacks=(worst.samples||[]).filter(g=>g.winner===1&&g.moments?.some(e=>
  e.player===1&&e.type==='attack'&&e.round<=4));
 return {name:worst.opponent.name,earlyPressure:attacks.length,low:count(rows,x=>x.low),creatures:count(rows,x=>x.creature)};
}
function optionsFor(kind,rows,p,registry,run){
 const candidates=[],cuts=requiredCuts(rows,run.deck);
 // Do not dismantle an established opening or a finishing line to solve a
 // different problem. Only public, recorded plays can contribute here.
 const finishers=new Set();
 for(const result of run.results)for(const game of result.samples||[]){
  if(game.winner!==0)continue;
  for(const event of game.moments||[])if(event.player===0&&event.type==='finish')finishers.add(event.id);
 }
 const choices=[...packages[kind]];
 // In addition to general-purpose cards, consider cards that actually saw
 // early play. This also covers unusual strategies without guessing their text.
 if(kind==='support')for(const x of rows){
  const games=run.stats.cards?.[x.id]?.count;
  if(!Number.isSafeInteger(games)||games<2||games>run.stats.total||x.count>=x.c.limit||
     choices.some(([id])=>id===x.id))continue;
  const roles=strongestCardRoles(x.c);
  const purpose=roles.ramp?'マナ加速':roles.draw?'手札補充':roles.removal?'相手の場への対処':'序盤の動き';
  choices.push([x.id,'3ターン目までに'+games+'戦で使ったカードです。'+purpose+'を支える候補です。',()=>true]);
 }
 const amount=cuts.reduce((n,x)=>n+x.amount,0)||1;
 for(const [id,reason,requires] of choices){
  const c=registry.get(id);
  if(!eligible(c)||requires&&!requires(p))continue;
  const add=describe(c,rows.find(x=>x.id===id)?.count||0);
  if(add.count+amount>c.limit||!add.colors.every(color=>count(rows,x=>x.colors.includes(color))>=6))continue;
  if(cuts.length){
   if((kind==='early'&&cuts.every(x=>x.early))||(kind==='guard'&&cuts.every(x=>x.trigger)))continue;
   candidates.push({kind,add,out:cuts[0],cuts,amount,score:(requires?8:0)+(add.count?4:0)+(intersects(add.colors,cuts[0].colors)?2:0),reason});
   continue;
  }
  for(const out of rows){
   if(finishers.has(out.id)&&out.count<=2)continue;
   if(out.id===id||out.count<2||!eligible(out.c)||!Number.isFinite(out.cost)||out.c.evolution||out.c.rev)continue;
   if(kind==='early'&&out.early||kind==='guard'&&out.trigger)continue;
   if(out.early&&!add.early||out.trigger&&!add.trigger)continue;
   if(out.c.name.length>=3&&run.deck.name?.includes(out.c.name))continue;
   if(out.colors.some(color=>!add.colors.includes(color)&&count(rows,x=>x.colors.includes(color))<=6))continue;
   const shared=intersects(add.tribes,out.tribes);
   const core=out.tribes.some(t=>count(rows,x=>x.tribes.includes(t))>=12&&!add.tribes.includes(t));
   if(core&&out.count<=2)continue;
   // Preserve frequently played openers, tribal support and scarce finishers.
   const usage=run.stats.cards?.[out.id]?.count;
   const used=Number.isInteger(usage)&&usage>0?usage:0;
   const score=(requires?9:0)-(finishers.has(out.id)?9:0)+(add.count?6:0)+(shared?5:0)+(intersects(add.colors,out.colors)?3:0)
     +(out.c.type===add.c.type?2:0)+(out.count-2)*2-(core?7:0)-Math.min(6,used)
     -(out.cost>=6&&count(rows,x=>x.creature&&x.cost>=6)<=4&&out.creature?6:0)
     +(kind==='early'?Math.min(6,out.cost): -Math.abs(out.cost-add.cost));
   candidates.push({kind,add,out,cuts:[{...out,amount:1}],amount:1,score,reason});
  }
 }
 return candidates.sort((a,b)=>b.score-a.score);
}
function explain({kind,add,out,cuts,amount,reason},p,foe,s,restricted){
 const extra=add.count?'採用中のカードを増やし、引きやすくします。':'';
 const opening=kind==='early',guard=kind==='guard';
 const title=opening?'初手を安定させる':guard?'シールドから守る':'次の動きをつくる';
 const nextEarly=p.early+amount-cuts.reduce((n,x)=>n+(x.early?x.amount:0),0);
 const nextTriggers=p.triggers+amount-cuts.reduce((n,x)=>n+(x.trigger?x.amount:0),0);
 const context=opening?
  (Number.isInteger(s.earlyCreatures)?'自分の3ターン目までにクリーチャーが場に出たのは'+s.total+'戦中'+s.earlyCreatures+'戦。':'')+'初手5枚に1〜2コストがない確率は'+percent(p.empty)+' → '+percent(1-drawChance(p.size,nextEarly,5))+'（計算値）。':
  guard?'《'+foe.name+'》にはクリーチャーとして使えるカードが'+foe.creatures+'枚あり、うち'+foe.low+'枚が3コスト以下。自分のS・トリガーは'+p.triggers+'枚から'+nextTriggers+'枚になります。':
  '《'+add.c.name+'》を最初の5枚で引く確率は'+percent(drawChance(p.size,add.count,5))+' → '+percent(drawChance(p.size,add.count+amount,5))+'（計算値）。';
 const keep=intersects(out.tribes,add.tribes)?'共通の種族を残せます。':
  out.colors.length&&out.colors.every(color=>add.colors.includes(color))?'同じ文明のマナを確保できます。':
  out.c.type===add.c.type?'同じカード種別の枚数を保てます。':'';
 const usage=s.cards?.[out.id]?.count;
 const observed=Number.isInteger(usage)&&usage>0&&usage<=s.total?'3ターン目までに使ったのは'+usage+'戦。':'';
 const cut=restricted?'大会当時の構成を変更すると、現行の殿堂制限が適用されます。上限を超える計'+amount+'枚を入れ替えます。' :observed+(opening?out.cost+'コストの枠を軽くして、':guard?'S・トリガーのないカードを1枚減らし、':'現在'+out.count+'枚ある枠を1枚減らし、')+(out.count-1)+'枚を残します。'+keep;
 const loss=out.colors.filter(color=>!add.colors.includes(color));
 const trade=restricted?'当時の構成より、元のキーカードを引ける機会が減ります。':loss.length?loss.join('・')+'のマナ源が1枚減ります。':add.cost>out.cost?'手札から使うには'+(add.cost-out.cost)+'マナ重くなります。':
  out.creature&&!add.creature?'クリーチャーの枚数が1枚減ります。':
  '初手に《'+out.c.name+'》がある確率は'+percent(drawChance(p.size,out.count,5))+'から'+percent(drawChance(p.size,out.count-1,5))+'に下がります。';
 return {title,context,reason:reason+extra,cut,trade};
}
export function deckAdvice(run,registry){
 if(!run?.results?.length||!run.stats?.total||!valid(run.deck,registry)||run.results.some(x=>!x.stats||registry.validate(x.opponent).length))return [];
 const rows=describeDeck(run.deck,registry),p=profile(rows),foe=matchup(run,registry);
 const restricted=requiredCuts(rows,run.deck).length>0;
 const order=foe.earlyPressure||foe.low>=10&&(p.triggers<6||run.stats.losses>run.stats.wins)?['guard','early','support']:['early','guard','support'];
 if(p.empty<.15&&run.stats.earlyCreatures>=run.stats.total*.7){
  order.splice(order.indexOf('early'),1);
  order.push('early');
 }
 const list=[];
 for(const kind of order){
  if(kind==='guard'&&!foe.creatures)continue;
  const candidates=optionsFor(kind,rows,p,registry,run).filter(x=>!list.some(y=>y.add.id===x.add.id));
  candidates.sort((a,b)=>Number(list.some(y=>y.out.id===a.out.id))-Number(list.some(y=>y.out.id===b.out.id)));
  if(kind==='guard'&&foe.earlyPressure){
   // Favor stopping the whole attack step or a group, subject to the same
   // color, legality and copy checks used for every other candidate.
   const wide=x=>['dmr09-021','dm01-015','dmr17-023'].includes(x.add.id);
   candidates.sort((a,b)=>Number(wide(b))-Number(wide(a)));
  }
  const best=candidates.find(x=>swapDeck(run.deck,x.add.id,x.out.id,registry));
  if(best){
   const idea={...best,...explain(best,p,foe,run.stats,restricted)};
   if(kind==='guard'&&foe.earlyPressure)idea.reason='敗戦例で相手が4ターン目までに攻撃しています。早い攻めへの備えです。'+idea.reason;
   list.push(idea);
  }
 }
 return list;
}
export function comparisonRows(before,after,registry){
 const opening=r=>profile(describeDeck(r.deck,registry)).empty;
 const win=s=>s.wins+s.losses?percent(s.wins/(s.wins+s.losses)):'—';
 const early=s=>s.total&&Number.isInteger(s.earlyCreatures)?percent(s.earlyCreatures/s.total):'—';
 return [['勝率',win(before.stats),win(after.stats)],['3ターン目までに展開',early(before.stats),early(after.stats)],
  ['初手に1〜2コストなし',percent(opening(before)),percent(opening(after))]];
}
