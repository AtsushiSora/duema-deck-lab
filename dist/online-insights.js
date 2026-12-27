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
export function onlineReceipt(room,decks,signature){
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
 return {...(room.arena?.friendMatch?{friendMatch:true}:{}),...(Object.hasOwn(labels,mode)?{mode}:{}),...(deckName?{deckName:String(deckName).slice(0,120)}:{}),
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
function splitStats(rows,key){
 const groups=new Map();
 for(const r of rows){
  const title=key(r);
  if(!title)continue;
  if(!groups.has(title))groups.set(title,[]);
  groups.get(title).push(r);
 }
 return [...groups].sort((a,b)=>b[1].length-a[1].length).map(([label,list])=>{
  const s=onlineTotals(list);
  return `<div class="ol-stat"><span>${esc(label)}</span><b>${s.wins}勝 ${s.losses}敗 · ${s.rate}</b></div>`;
 }).join('');
}
export function onlineRecordsHTML(history,uid){
 if(!uid)return '';
 const rows=(history||[]).filter(h=>h.uid===uid).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,100);
 if(!rows.length)return '<section class="panel"><h2>オンライン戦績</h2><p class="small">対戦が終わると、ここに結果が残ります。</p></section>';
 const s=onlineTotals(rows);
 const friends=splitStats(rows.filter(r=>r.friendMatch||['invite','private'].includes(r.mode)),r=>r.opponent);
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
 ${rows.slice(0,10).map(r=>`<details><summary>${esc(r.result)}　${esc(r.opponent)} · ${esc(r.round??r.turn)}ターン</summary>
 <p class="small">${[new Date(r.date).toLocaleDateString('ja-JP'),r.deckName,r.first===true?'先攻':r.first===false?'後攻':'',r.reason].filter(Boolean).map(esc).join(' · ')}</p>
 ${Array.isArray(r.board)?r.board.slice(0,2).map((row,i)=>'<p class="small">'+(i?'相手':'自分')+'　'+['盾','場','マナ','山札'].map((x,j)=>x+' '+(Number.isSafeInteger(row?.[j])?row[j]:'—')).join(' / ')+'</p>').join(''):''}</details>`).join('')}</details></section>`;
}
