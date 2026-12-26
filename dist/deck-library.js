import {mediaDecks} from './media-decks.js?v=0.722.113';
import {offlineDecks} from './offline-decks.js?v=0.722.113';
import {opponents,period} from './weekly-practice.js?v=0.722.104';
import {environmentYear} from './environment.js';
import {shortEvent} from './tournament-deck-names.js';
import {manualResultSummary,isOpponentDefeated} from './opponent-progress.js';

export const libraryCategories=[
 ['all','すべて'],['favorite','お気に入り'],['mine','マイデッキ'],['environment','環境デッキ'],
 ['new','新弾デッキ'],['media','動画・記事の紹介デッキ'],['champion','歴代優勝デッキ'],['starter','25の王道デッキ'],
 ['character','レジェンドデッキ'],['beginner','初心者向け'],['friends','登録した相手']
];
// Compare resolved cards, not deck names. A ranking belongs to one particular list.
export function librarySources({environment,champions,starter,characters,beginner,saved,signature}){
 const events=offlineDecks.filter(d=>d.source).concat(environment);
 const byRecipe=new Map(events.map(d=>[signature(d),d]));
 for(const row of opponents){
  const key=signature(row),existing=byRecipe.get(key);
  const deck=existing||{id:'weekly-'+row.slug,format:'original',cards:row.cards,name:row.name,event:'週間集計 '+period,source:'オリジナルCS入賞数順'};
  byRecipe.set(key,{...deck,weekly:row.slug,weeklyAdvice:row.counter,weeklyStyle:row.style,weeklyRank:row.rank,weeklyPeriod:period});
 }
 return {environment:[...byRecipe.values()],new:offlineDecks.filter(d=>!d.source),media:mediaDecks,
  champion:champions.map(r=>({...r.deck,year:r.year})),starter,character:characters,
  beginner,mine:saved.decks,friends:saved.friends};
}

export function libraryIndex(groups,signature,stars=[]){
 const index=new Map();
 for(const [group,decks] of Object.entries(groups))for(const deck of decks){
  const collection=group==='mine'?'decks':group==='friends'?'friends':null;
  // Named user copies remain independently editable, even with identical cards.
  const id=collection?group+':'+deck.id:deck.id;
  const key=collection?id:signature(deck);
  if(!index.has(key))index.set(key,{id,deck,collection,signature:key,groups:[],aliases:[],years:[],events:[],sources:[],favorite:false});
  const entry=index.get(key);
  if(!entry.groups.includes(group))entry.groups.push(group);
  entry.aliases.push(deck.id);
  entry.favorite ||= collection?deck.favorite===true:stars.includes(deck.id);
  if(collection)continue;
  if(deck.hero)entry.challengeId=deck.hero.id;
  if(deck.historicalId&&!entry.deck.historicalId)entry.deck={...entry.deck,...deck};
  const t=deck.tournament, event=t?shortEvent(t.event):deck.event;
  const year=deck.year||environmentYear(deck)||(['new','starter'].includes(group)?2026:null);
  if(year&&!entry.years.includes(year))entry.years.push(year);
  if(event&&!entry.events.includes(event))entry.events.push(event);
  const label=t?[event,t.result,t.player+'選手'].join(' ・ '):deck.source||deck.product?.officialName||
   (group==='new'?'DM26-RP4 ・ デッキラボ独自構築':deck.hero?.name);
  const url=t?.source||deck.url||deck.product?.source;
  if(group==='media'){
   entry.mediaType=deck.mediaType;
   const credit=deck.source+' ・ '+(deck.released?deck.released+' 製品発売':deck.published?deck.published+' 公開':deck.updated+' 更新');
   if(deck.videoURL)entry.sources.push({label:credit,url:deck.videoURL,link:'動画を見る'});
   entry.sources.push({label:deck.videoURL?deck.productCode+' ・ 製品の標準構成':credit,url,link:deck.videoURL?'収録枚数を見る':'紹介ページを見る'});
  }else if(label&&!entry.sources.some(s=>s.label===label&&s.url===url))entry.sources.push({label,url});
 }
 return [...index.values()];
}

const patterns={
 'コントロール':['手札を補充しながら相手の攻め手を減らし、盤面を整えます。','小型を一度に並べられると除去が追いつきません。複数体に対処できる札を大切にしましょう。'],
 'コンボ':['必要なパーツを集め、効果を使う順番と残りマナを確認してから動きます。','手札を減らされたり、起点となるカードを除去されたりすると動きが止まりやすい構成です。'],
 '墓地利用':['墓地を増やし、墓地にあるカードを次の展開につなげます。','墓地を山札に戻されると準備が崩れます。墓地を使えるタイミングを逃さないようにしましょう。'],
 '速攻':['軽いクリーチャーから順に展開し、早めにシールドを狙います。','複数体をまとめて除去されると息切れしやすいので、次の攻め手を手札に残しましょう。'],
 '守備':['ブロッカーを並べ、相手の攻撃を止めてから反撃します。','ブロックされない攻撃や、守りを崩す除去に注意しましょう。'],
 '大型展開':['必要な文明を先にマナに置き、大型のカードを使えるターンを目指します。','大型を出すまでの速攻が課題です。序盤に使える札を残しましょう。'],
 '呪文中心':['呪文で手札や盤面を整え、勝ちにつながるカードを確保します。','呪文を制限される前に、呪文以外の動きも確保しましょう。'],
 'バランス':['序盤の手札に合わせて、展開と守りを切り替えます。','手札を使い切ると立て直しにくいので、相手の除去を意識しましょう。']
};
export const libraryStyles=Object.keys(patterns);
// Known win conditions take precedence over the curve, e.g. cheap draw creatures in control.
function strategy(deck){
 const name=deck.name||'',plan=deck.plan||'';
 if(/コントロール|ハンデス/.test(name))return 'コントロール';
 if(/ループ|フィオナアカシック|クゥオーン・ゲルド/.test(name))return 'コンボ';
 if(/墓地ソース/.test(name)||/墓地の/.test(plan))return '墓地利用';
 if(/天門|ヘブンズ・ゲート|シールド防衛|ブロッカー/.test(name)||/シールドを増やして守る/.test(plan))return '守備';
 if(/速攻|赤単我我我|火自然侵略/.test(name)||/速攻/.test(plan))return '速攻';
 return null;
}
export function libraryProfile(deck,lookup){
 const colors=new Set();
 let low=0,big=0,fast=0,blocks=0,spells=0;
 for(const {id,count} of deck.cards){
  const card=lookup(id);
  if(!card)continue;
  const civ=String(card.civ||'');
  for(const color of ['光','水','闇','火','自然','無色'])if(civ.includes(color))colors.add(color);
  if(card.cost!=null&&card.cost<=3){low+=count;if(card.type==='creature')fast+=count;}
  if(card.cost>=6)big+=count;
  if(card.type==='spell')spells+=count;
  if(card.blocker||/■\s*ブロッカー/.test(card.text||''))blocks+=count;
 }
 const style=strategy(deck)||(blocks>=10?'守備':fast>=16?'速攻':spells>=18?'呪文中心':big>=14?'大型展開':'バランス');
 const level=String(deck.id).startsWith('practice-')?'初級':style==='コンボ'||colors.size>=4||low<10?'上級':colors.size<=2&&low>=18?'初級':'中級';
 const [plan,risk]=patterns[style];
 return {colors:[...colors],style,level,low,big,
  plan:deck.plan||deck.weeklyStyle||deck.hero?.description||(deck.product||String(deck.id).startsWith('practice-')?deck.description:null)||plan,risk};
}
export function libraryScore(entry,mine,results,registry){
 let wins=0,losses=0,draws=0,games=0;
 const deck=entry.deck;
 for(const challengeId of [null,...(entry.challengeId?[entry.challengeId]:[])]){
  const score=manualResultSummary(results,{decks:[mine,deck],challengeId},registry);
  wins+=score.deckWins;losses+=score.deckLosses;draws+=score.deckDraws||0;games+=score.deckGames;
 }
 return {wins,losses,draws,games,rate:wins+losses?Math.round(100*wins/(wins+losses)):null};
}
export function libraryMatches(row,filters){
 const {profile,score}=row,{color,year,level,style,record}=filters;
 if(filters.media&&filters.media!==row.mediaType)return false;
 if(color&&!profile.colors.includes(color)||year&&!row.years.includes(Number(year))||
  level&&level!==profile.level||style&&style!==profile.style)return false;
 if(record==='behind')return score.losses>score.wins;
 if(record==='played')return score.games>0;
 if(record==='unwon')return !score.wins;
 if(record==='unplayed')return !score.games;
 return true;
}

const recentKey='duema-library-recent-v1';
export function recentOpponents(storage){
 try{
  const keys=JSON.parse(storage?.getItem(recentKey)||'[]');
  return Array.isArray(keys)?keys.filter(x=>typeof x==='string').slice(0,3):[];
 }catch{return [];}
}
export function rememberOpponent(storage,key){
 try{storage?.setItem(recentKey,JSON.stringify([key,...recentOpponents(storage).filter(k=>k!==key)].slice(0,3)));}catch{}
}
function eventPlace(row){
 const result=row.deck.tournament?.result||row.deck.source||'';
 if(row.groups.includes('champion'))return 1;
 if(!row.groups.includes('environment'))return Infinity;
 const match=result.normalize("NFKC").match(/([0-9]+)位|(?:ベスト|TOP)\s*([0-9]+)/i);
 return result.includes('準優勝')?2:result.includes('優勝')?1:match?Number(match[1]||match[2]):Infinity;
}
export function sortLibrary(list,order){
 const value=row=>{
  if(order==='wins')return -(row.score.rate??-1);
  if(order==='place')return eventPlace(row);
  if(order==='new')return -(row.deck.added||0);
  return row.recent<0?Infinity:row.recent;
 };
 return list.sort((a,b)=>value(a)-value(b)||(order==='wins'?b.score.games-a.score.games:0));
}

// Progress spans all of the player's decks, while the win rate is per matchup.
export function conquestStatus(row,saved,registry){
 if(isOpponentDefeated(row.deck,saved.defeatedDecks,registry,saved.heroProgress))return '勝利済み';
 let played=false;
 for(const challengeId of [null,...(row.challengeId?[row.challengeId]:[])]){
  const result=manualResultSummary(saved.manualResults,{decks:[null,row.deck],challengeId},registry,saved.heroProgress);
  if(result.wins)return '勝利済み';
  if(result.games)played=true;
 }
 return played?'挑戦中':'未対戦';
}
export function conquestProgress(rows,complete=false){
 const groups=new Map();
 for(const row of rows){
  if(row.collection)continue;
  for(const group of ['all',...row.groups]){
   if(!groups.has(group))groups.set(group,{total:0,wins:0});
   const value=groups.get(group);
   value.total++;
   if(row.status==='勝利済み')value.wins++;
  }
 }
 const all=groups.get('all');
 return {groups,title:complete&&all&&all.total===all.wins?'全デッキ制覇者':''};
}
