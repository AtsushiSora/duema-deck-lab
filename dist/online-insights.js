import {avatarField} from './avatar.js';
import {smallAvatar} from './avatar-ui.js';
// Only independent, random sample IDs leave this browser. Session storage
// prevents duplicate starts when the player reloads or reconnects.
export function onlineObserver(getClient,now=Date.now,uuid=()=>crypto.randomUUID()){
 let queue,match,user;
 function store(value){
  try{if(value)sessionStorage.setItem('decklab.online.sample',JSON.stringify(value));
   else sessionStorage.removeItem('decklab.online.sample');}catch{}
 }
 function scope(uid){
  const client=getClient();
  if(!uid||!client?.onlineEnabled?.()){if(user)clear();return null;}
  if(user!==uid){
   user=uid;queue=match=null;
   try{
    const saved=JSON.parse(sessionStorage.getItem('decklab.online.sample'));
    if(saved?.user===uid&&now()-saved.at<86400000){queue=saved.queue;match=saved.match;}
   }catch{}
  }
  return client;
 }
 function clear(){queue=match=user=null;store(null);}
 const persist=()=>store({user,queue,match,at:now()});
 function lobby(uid,data,started){
  const client=scope(uid);
  if(!client||!data)return;
  if(!queue&&(data.waiting?.mode==='random'||started!=null&&data.current)){
   queue={id:uuid(),at:started??now()-Math.max(0,data.waiting.elapsed||0)};
   client.online(queue.id,'queue','start');
   persist();
  }
  if(queue&&data.waiting?.mode!=='random'){
   client.online(queue.id,'queue',data.current?'paired':'cancel',Math.max(0,Math.min(86400,Math.round((now()-queue.at)/1000))));
   queue=null;persist();
  }
 }
 function game(uid,{room:r,connected,retry}){
  const client=scope(uid);
  if(!client||!r?.game||![0,1].includes(r.seat))return;
  if(match?.code!==r.code){
   if(!connected||r.phase!=='playing')return;
   match={id:uuid(),code:r.code,rematch:r.arena?.mode==='rematch'};
   client.online(match.id,'match','start',0,match.rematch);persist();
  }
  if(match.done)return;
  if(!connected&&retry?.automatic&&!match.interrupted){match.interrupted=true;persist();}
  if(!connected)return;
  // A disconnected client cannot reliably send. Flush once on recovery.
  if(match.interrupted&&!match.sent){
   client.online(match.id,'match','disconnect',0,match.rematch);match.sent=true;persist();
  }
  if(['finished','expired'].includes(r.phase)){
   const complete=r.phase==='finished'&&([0,1].includes(r.game.winner)||r.game.draw||['draw','mutual-loss'].includes(r.game.outcome?.kind));
   client.online(match.id,'match',complete?'finish':'abort',0,match.rematch);
   match.done=true;persist();
  }
 }
 // Metrics must not interfere with matchmaking even in restricted browsers.
 return {clear,lobby(...args){try{lobby(...args);}catch{}},game(...args){try{game(...args);}catch{}}};
}

const labels={private:'コード・リンク',invite:'フレンド招待',random:'ランダム',rematch:'再戦',host:'公開ルーム'};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const positive=n=>Number.isSafeInteger(n)&&n>0&&n<=99999;
const operations={charge:'マナチャージ',play:'カード使用',confirmMana:'マナ支払い',attack:'攻撃',block:'ブロック',endTurn:'ターン終了',skipCharge:'チャージをスキップ',toAttack:'攻撃ステップへ',effect:'効果の処理'};
function knownCard(id,lookup){
 if(typeof id!=='string'||!id)return;
 try{const c=lookup?.(id);if(c?.id===id&&typeof c.name==='string')return c;}catch{}
}
// Reconstruct from public fields. No raw log messages, action IDs, names of players,
// room identifiers, choices, cards in hand or deck contents go into the form.
export function publicReportDraft(room,index,lookup){
 const event=room?.events?.[index],seat=room?.seat;
 if(!event||![0,1].includes(seat)||!Number.isInteger(index))return null;
 const round=positive(event.round)?event.round:positive(event.turn)?Math.ceil(event.turn/2):null;
 const side=event.player===seat?'自分':event.player===1-seat?'相手':'共通';
 const op=Object.hasOwn(operations,event.action)?operations[event.action]:'公開イベント';
 const c=['charge','play','confirmMana','attack','block'].includes(event.action)?knownCard(event.cardId,lookup):null;
 const counts=event.shields;
 const shields=Array.isArray(counts)&&counts.length===2&&counts.every(n=>n===0||positive(n))?
  '処理後のシールド　自分 '+counts[seat]+'枚 / 相手 '+counts[1-seat]+'枚':'';
 const context='オンライン対戦 · '+(round?'ターン '+round+' · ':'')+side+' · '+op;
 const prev=room.events[index-1]?.shields;
 const delta=shields&&Array.isArray(prev)&&prev.length===2&&prev.every(n=>n===0||positive(n))?
  [seat,1-seat].map(i=>counts[i]===prev[i]?'':(i===seat?'自分':'相手')+' '+prev[i]+'→'+counts[i]+'枚').filter(Boolean).join(' / '):'';
 return {scene:'友達対戦',context,card:c?.name||'',number:c?.id||'',problem:[context,shields,delta&&'シールドの変化　'+delta].filter(Boolean).join('\n')};
}
function reviewLines(r,lookup){
 if(!r)return [];
 const lines=[],s=r.swing,star=knownCard(r.star?.id,lookup);
 if(positive(s?.round)&&positive(s.before)&&Number.isInteger(s.after)&&s.after>=0&&s.after<s.before)
  lines.push('転機の候補　'+s.round+'ターン目に'+(s.own?'自分':'相手')+'のシールドが'+s.before+'枚から'+s.after+'枚に減少。');
 if(star&&positive(r.star.count))lines.push('活躍したカード　'+star.name+'（使用・攻撃・ブロックを計'+r.star.count+'回確認）');
 if(positive(r.samples)){
  const count=k=>positive(r[k])?r[k]:0;
  lines.push('序盤のメイン開始時（最大4ターン目まで、'+r.samples+'回確認）　手札なし '+count('empty')+'回、使用候補がなく手札の全コストがマナ枚数を超えた場面 '+count('expensive')+'回、その他の使用候補なし '+count('other')+'回。');
  lines.push('調整案　'+(count('expensive')?'初手で動ける低コストのカードを増やし、同じ相手に試してみよう。':count('empty')?'手札を補充できるカードを試してみよう。':count('other')?'文明の配分や進化元などの使用条件を確認しよう。':s?.own?'シールドが減る前のターンに使える防御札を確認しよう。':'序盤の配分は維持し、同じ構成で数戦比べてみよう。'));
 }
 return lines;
}
export function onlineReceipt(room,decks,signature,lookup,own){
 const review=reviewLines(room.review,lookup);
 const mode=room.arena?.mode??'private';
 let deckName;
 // The arena strips names. Resolve only an exact, unambiguous local build.
 try{
  if(room.ownBuild){
   const key=signature(room.ownBuild);
   const matches=decks.filter(d=>signature(d)===key);
   if(matches.length===1)deckName=matches[0].name;
  }
 }catch{}
 if(!room.arena&&room.ownDeckName)deckName=room.ownDeckName;
 const peer=avatarField(room.players?.[1-room.seat]?.avatar).avatar;
 return {...avatarField(room.players?.[room.seat]?.avatar||own),...(peer?{peerAvatar:peer}:{}),...(review.length?{review}:{}),...(room.arena?.friendMatch?{friendMatch:true}:{}),...(Object.hasOwn(labels,mode)?{mode}:{}),...(deckName?{deckName:String(deckName).slice(0,120)}:{}),
  ...([0,1].includes(room.game.first)?{first:room.game.first===room.seat}:{})};
}
export function onlineTotals(rows){
 let wins=0,losses=0,draws=0,streak=0,best=0;
 for(const r of rows){
  if(r.result==='勝ち'){wins++;best=Math.max(best,++streak);}
  else if(['負け','両者敗北'].includes(r.result)){losses++;streak=0;}
  else if(r.result==='引き分け'){draws++;streak=0;}
 }
 const decided=wins+losses;
 return {wins,losses,draws,best,other:rows.length-decided-draws,rate:decided?(100*wins/decided).toFixed(1)+'%':'—'};
}
function splitStats(rows,key,history=false){
 const groups=new Map();
 for(const r of rows){
  const title=key(r);
  if(!title)continue;
  if(!groups.has(title))groups.set(title,[]);
  groups.get(title).push(r);
 }
 return [...groups].sort((a,b)=>b[1].length-a[1].length).map(([label,list])=>{
  const s=onlineTotals(list);
  const result=`<span>${esc(label)}</span><b>${s.wins}勝 ${s.losses}敗 · ${s.rate}</b>`;
  return history?`<details><summary class="ol-stat">${result}</summary>${list.map(x=>'<p class="small">'+[new Date(x.date).toLocaleDateString('ja-JP'),x.result,x.deckName].filter(Boolean).map(esc).join(' · ')+'</p>').join('')}</details>`:'<div class="ol-stat">'+result+'</div>';
 }).join('');
}
export function onlineRecordsHTML(history,uid,usage){
 if(!uid)return '';
 const meter=usage?.reads?`<details class="simple-fold"><summary>今日の通信量の目安</summary><p class="small">このブラウザの対戦広場　読み取り ${esc(usage.reads)}件 · 書き込み ${esc(usage.writes)}件 · 削除 ${esc(usage.deletes)}件</p><p class="small">端末の日付で集計。成功した広場の処理のみ。コード対戦、再試行、期限整理などは含みません。プロジェクト全体の使用量は管理画面で確認してください。</p></details>`:'';
 const rows=(history||[]).filter(h=>h.uid===uid).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,100);
 if(!rows.length)return '<section class="panel"><h2>オンライン戦績</h2><p class="small">対戦が終わると、ここに結果が残ります。</p>'+meter+'</section>';
 const s=onlineTotals(rows),recent=onlineTotals(rows.slice(0,10));
 const friends=splitStats(rows.filter(r=>r.friendMatch||['invite','private'].includes(r.mode)),r=>r.opponent,true);
 const decks=splitStats(rows,r=>r.deckName);
 return `<section class="panel ol-records"><h2>オンライン戦績</h2>
 <div class="ol-stat"><strong>${s.wins}勝 ${s.losses}敗</strong><b>勝率 ${s.rate}</b></div>
 <div class="small">最高 ${s.best}連勝 · 引き分け ${s.draws}戦 · 未決着など ${s.other}戦</div>
 <details class="simple-fold" data-fold="online-stats"><summary>先攻・後攻とデッキ別の成績</summary>
 ${splitStats(rows,r=>r.first===true?'先攻':r.first===false?'後攻':null)}
 ${splitStats(rows,r=>Object.hasOwn(labels,r.mode)&&labels[r.mode])}
 ${decks?'<h3>デッキ名別</h3>'+decks:''}
 ${friends?'<h3>友達との対戦（表示名別）</h3>'+friends:''}
 <p class="small">この端末に残る直近${rows.length}戦。勝率は勝敗がついた試合で計算します。記録のない項目は集計から除き、同名の相手やデッキはまとめています。</p></details>
 <details class="simple-fold" data-fold="online-recent"><summary>最近のオンライン対戦</summary>
 ${rows.length>10?`<p class="small">直近10戦　${recent.wins}勝 ${recent.losses}敗 ・ 引き分け ${recent.draws}戦 ・ 未決着など ${recent.other}戦 ・ 勝率 ${recent.rate}</p>`:''}
 ${rows.slice(0,10).map(r=>`<details><summary>${smallAvatar(r.avatar)}${esc(r.result)}　${smallAvatar(r.peerAvatar)}${esc(r.opponent)} · ${esc(r.round??r.turn)}ターン</summary>
 <p class="small">${[new Date(r.date).toLocaleDateString('ja-JP'),r.deckName,r.first===true?'先攻':r.first===false?'後攻':'',r.reason].filter(Boolean).map(esc).join(' · ')}</p>
 ${Array.isArray(r.review)?r.review.slice(0,4).map(x=>'<p class="small">'+esc(x)+'</p>').join(''):''}
 ${Array.isArray(r.board)?r.board.slice(0,2).map((row,i)=>'<p class="small">'+(i?'相手':'自分')+'　'+['盾','場','マナ','山札'].map((x,j)=>x+' '+(Number.isSafeInteger(row?.[j])?row[j]:'—')).join(' / ')+'</p>').join(''):''}</details>`).join('')}</details>${meter}</section>`;
}

// A local daily subtotal for this browser. It intentionally contains no identity,
// room, invite or gameplay information, and sends no extra requests.
export function arenaUsage(storage,delta,day=new Date().toDateString()){
 const key='decklab.arena.usage';
 const fields=['reads','writes','deletes'];
 const valid=row=>fields.every(k=>Number.isSafeInteger(row?.[k])&&row[k]>=0);
 try{
  let row=JSON.parse(storage.getItem(key));
  if(!valid(row)||row.day!==day)row={day,reads:0,writes:0,deletes:0};
  if(valid(delta)){
   for(const k of fields)row[k]+=delta[k];
   storage.setItem(key,JSON.stringify(row));
  }
  return row;
 }catch{return null;}
}
