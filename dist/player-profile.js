import {equippedHonor} from './honor-book.js';
import {honorBadge} from './honor-ui.js';
const icons={star:['星','★'],king:['王冠','♛'],rook:['城','♜'],sun:['太陽','☀'],moon:['月','☾'],diamond:['宝石','◆']};
const frames={gold:['金','#ffd98a'],jade:['翡翠','#65edc8'],sky:['空','#87d1ff'],violet:['藤','#c5afff'],flame:['炎','#ff9c86']};
const pick=(set,key,def)=>Object.hasOwn(set,key)?key:def;
export const cleanProfile=p=>({icon:pick(icons,p?.icon,'star'),frame:pick(frames,p?.frame,'gold')});
export function playerStats(data,facts){
 const games=Math.max(facts.games||0,data.honorStats.games||0),wins=Math.max(facts.wins||0,data.honorStats.wins||0);
 const xp=games*10+wins*20;
 const decks=new Map(),colors=new Map();
 for(const row of data.games){
  decks.set(row.deck,(decks.get(row.deck)||0)+1);
  if(!Array.isArray(row.colors))continue;
  for(const c of new Set(row.colors)){
   if(!['光','水','闇','火','自然','無色'].includes(c))continue;
   const value=colors.get(c)||{games:0,wins:0};
   value.games++;value.wins+=Number(row.winner===0);
   colors.set(c,value);
  }
 }
 const best=[...colors].filter(([,v])=>v.wins>0).sort(([,a],[,b])=>b.wins-a.wins||a.games-b.games)[0];
 return {games,wins,xp,level:1+Math.floor(xp/200),best,top:[...decks].sort((a,b)=>b[1]-a[1]).slice(0,3)};
}
function emblem(p){
 const {icon,frame}=cleanProfile(p);
 return '<span class="lab-emblem" aria-label="'+frames[frame][0]+'の枠・'+icons[icon][0]+'" style="--frame:'+frames[frame][1]+'">'+icons[icon][1]+'</span>';
}
export function profileOptions(p){
 const buttons=(items,type)=>Object.entries(items).map(([id,[label,symbol]])=>{
  const selected=cleanProfile(p)[type]===id;
  return '<button class="btn" type="button" data-action="profile-style" data-kind="'+type+'" data-id="'+id+'" aria-pressed="'+selected+'">'+(type==='icon'?symbol:'<i style="background:'+symbol+'"></i>')+' '+label+'</button>';
 }).join('');
 return '<div class="lab-style">'+emblem(p)+'<h3>アイコン</h3><div>'+buttons(icons,'icon')+'</div><h3>フレーム</h3><div>'+buttons(frames,'frame')+'</div><p class="small">アイコンとフレームはこの端末に保存します。</p></div>';
}
export function playerProfileHTML(data,facts,deckName,esc,time){
 const {xp,level,games,wins,top,best}=playerStats(data,facts),worn=equippedHonor(data);
 const stat=(key,value)=>'<div><dt>'+key+'</dt><dd>'+value+'</dd></div>';
 return '<section class="lab-player"><div class="lab-id">'+emblem(data.profile)+'<div><small>PLAYER LEVEL</small><strong>Lv. '+level+'</strong></div><button class="btn sm" data-action="profile-edit">見た目を変更</button></div>'+
  '<div data-player-honor>'+(worn?honorBadge(worn):'')+'</div>'+
  '<div class="lab-xp"><span>累計 '+xp.toLocaleString('ja-JP')+' XP</span><span>次のレベルまで '+(200-xp%200)+' XP</span></div><progress value="'+xp%200+'" max="200" aria-label="レベル進捗"></progress>'+
  '<dl>'+stat('手動CPU戦',games+'戦 '+wins+'勝')+stat('最高連勝',facts.streak+'連勝')+stat('得意な文明',best?best[0]+'（'+best[1].wins+'勝）':'集計中')+stat('プレイ時間','<span data-playtime-value>'+time+'</span>')+'</dl>'+
  '<div class="lab-special"><span>最強CPU・超高難易度 <b>'+Math.max(facts.expert||0,data.honorStats.expert||0)+'勝</b></span><span>レジェンド撃破 <b>'+(facts.heroes||0)+'人</b></span></div>'+
  '<details><summary>よく使うデッキ・集計方法</summary>'+
  (top.length?'<ol>'+top.map(([id,n])=>'<li>'+esc(deckName(id)||'過去のデッキ')+'　'+n+'戦</li>').join('')+'</ol>':'<p>CPUとの対戦を終えると表示されます。</p>')+
  '<p>手動CPU戦を終えると10 XP、勝利でさらに20 XP。200 XPごとにレベルが上がります。最高連勝は連勝チャレンジの記録です。</p>'+
  '<p>この端末の直近200戦から使用回数の上位3デッキと、文明の記録がある試合で最も勝った文明を表示します。多色は各文明に1勝ずつ加算します。</p></details></section>';
}
