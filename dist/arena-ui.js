import {smallAvatar} from './avatar-ui.js';
import {styles,stamps,reportTypes} from './arena-options.js';
import {formatLabel} from './deck-format.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes={host:'公開ルーム',random:'ランダム',ranked:'対戦',invite:'招待',rematch:'再戦'};
export function clockLabel(since,now=Date.now()){
 const t=Math.max(0,Math.floor((now-since)/1000));
 return Math.floor(t/60)+'分'+String(t%60).padStart(2,'0')+'秒';
}
export function bindOnlineClocks(root){
 const clocks=Array.from(root.querySelectorAll?.('[data-wait-since]')||[]);
 if(!clocks.length)return ()=>{};
 function tick(){
  for(const node of clocks)node.textContent=clockLabel(Number(node.dataset.waitSince));
 }
 tick();
 const id=setInterval(tick,1000);
 return ()=>clearInterval(id);
}
const tabs={friends:'フレンド',cpu:'デッキの公開設定'};
const button=(op,label,{arg='',tone='',disabled=false,pressed}={})=>
 '<button type="button" class="ar-btn '+tone+'" data-action="arena-'+op+'" data-arg="'+esc(arg)+'"'+
 (op==='favorite'?' aria-label="お気に入り"':'')+(disabled?' disabled':'')+(pressed!==undefined?' aria-pressed="'+pressed+'"':'')+'>'+esc(label)+'</button>';
const text=s=>'<p class="ar-note">'+esc(s)+'</p>';
const row=(person,detail,buttons)=>'<div class="ar-row"><div><strong>'+smallAvatar(person.avatar)+esc(person.name)+'</strong><small>'+esc(detail)+'</small></div><div class="ar-actions">'+buttons+'</div></div>';
const statuses={playing:'対戦中',waiting:'対戦待ち',hidden:'接続状況は非公開',online:'● オンライン',offline:'オフライン'};
function friendRow(x,choose,btn){
 const status=statuses[x.status]??(x.online===null?statuses.hidden:x.online?statuses.online:statuses.offline);
 const star=x.status?btn('favorite',x.favorite?'★':'☆',{arg:x.id,pressed:x.favorite,tone:'ar-star'}):'';
 return row(x,status,star+choose('invite','招待',{arg:x.id,disabled:x.status==='playing'||x.status==='waiting'})+btn('person','…',{arg:x.id}));
}
const list=(data,render,empty)=>data?.length?data.map(render).join(''):text(empty);
export function arenaPanel(state,format,hasDeck,link=path=>path){
 const {data:d,busy,tab,error}=state;
 const settings=tab==='friends'||tab==='cpu';
 const title=d?.waiting||d?.current?'対戦状況':settings?'フレンド・公開設定':'ランダム対戦';
 const btn=(op,label,opts={})=>button(op,label,{...opts,disabled:busy||opts.disabled});
 const top='<div class="ar-head"><div><h2>'+title+'</h2></div>'+btn('status','更新')+(d?.waiting||d?.current?'':btn('close','戻る'))+'</div>';
 const render=body=>'<section class="panel arena" aria-label="'+title+'" >'+top+
  (error?'<div class="ar-error" role="alert">'+esc(error)+'</div>':'')+body+'</section>';
 if(!d)return render(busy?text('対戦状況を確認しています…'):text('「更新」で接続を確認できます。'));
 const wait=d.waiting,occupied=!!(wait||d.current);
 const choose=(op,label,opts={})=>btn(op,label,{tone:'ar-main',...opts,disabled:!hasDeck||occupied||opts.disabled});
 const join=x=>row(x,(x.mode==='host'?styles[x.style]:x.changed?'再戦（デッキ変更）':modes[x.mode])+' ・ '+formatLabel(x.format),
  (x.reuseDeck?btn('join','前のデッキで再戦',{tone:'ar-main',arg:x.key,disabled:occupied})+
   btn('join-change','デッキを選ぶ',{arg:x.key,disabled:occupied}):choose('join',x.format===format?'参加する':'形式違い',{arg:x.key,disabled:x.format!==format}))+
  (x.mode!=='host'?btn('decline','辞退',{arg:x.key}):'')+btn('person','…',{arg:x.id}));
 const profile='<div class="ar-id"><span>ニックネーム　<b>'+smallAvatar(d.me.avatar)+esc(d.me.name)+'</b></span>'+btn('rename','変更')+'</div>';
 const active=d.current?'<div class="ar-wait ar-ready" role="alert"><small>MATCH READY</small><strong>対戦相手が決まりました</strong>'+btn('enter','対戦を開く',{tone:'ar-main'})+'</div>':
  wait?'<div class="ar-wait ar-search" role="status"><small>'+(error?'再接続中':'マッチング中')+'</small><strong><i></i>'+
   (error?'待機状況を確認中':wait.mode==='rematch'?'再戦の返事を待っています':wait.mode==='random'?'対戦相手を探しています':modes[wait.mode]+'で待機中')+'</strong>'+
   (Number.isFinite(state.waitSince)?'<div class="ar-note">'+formatLabel(wait.format)+' · 待ち時間 <time aria-live="off" data-wait-since="'+state.waitSince+'">'+clockLabel(state.waitSince)+'</time></div>':text(formatLabel(wait.format)))+
   (!error&&wait.mode==='random'&&Array.isArray(d.counts)&&state.checkedAt?
    text('同じ形式で待っている他の人 '+d.counts.filter(x=>x.mode==='random'&&x.format===wait.format).length+'人（'+new Date(state.checkedAt).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'})+' 時点）'):'')+
   (wait.mode==='random'&&!error?text('CPU戦を遊びながら待てます。相手が決まると「対戦を開く」が表示されます。'):'')+
   '<div class="ar-actions">'+btn('cpu','CPU戦で待つ',{tone:'ar-main',disabled:!hasDeck||!!error})+
    (wait.mode==='random'&&!error?btn('recruit','Xで相手を募集',{arg:wait.key}):'')+btn('cancel','待機をやめる',{arg:wait.key})+'</div>'+text('対戦には待機開始時のデッキを使います。通信が約90秒途切れると待機が解除されます。')+
   '<details class="ar-wait-tools" data-fold="arena-wait-tools"><summary>待機中のデッキ・戦績・通知音</summary><div class="ar-actions ar-secondary">'+(state.entryDeck?.key===wait.key&&state.entryDeck?.deck?btn('wait-list','使用デッキ',{arg:wait.key}):'')+btn('wait-decks','デッキ編集')+btn('wait-records','戦績・分析')+btn('sound','成立音 '+(state.sound?'オン':'オフ'))+'</div></details></div>':'';
 if(active)return render(active);
 const last=d.finished?btn('result','前回の対戦結果を見る'):'';
 if(!settings)return render(text('現在、待機中の対戦はありません。')+last);
 const invitations=d.invitations.length?'<h3>届いた招待</h3>'+d.invitations.map(join).join(''):'';
 const nav='<div class="ar-tabs" role="group" aria-label="オンライン設定">'+Object.entries(tabs).map(([key,title])=>btn('tab',title+(key==='friends'&&d.requests?' ●':''),{arg:key,pressed:tab===key})).join('')+'</div>';
 let body='';
 switch(tab){
  case 'cpu':
   body='<h3>自分のデッキ</h3>'+text('公開した構成は他のプレイヤーがCPU対戦で使えます。デッキ名は公開されません。')+
    (d.shared?btn('unpublish','公開を取り消す'):btn('publish','選択中のデッキを公開',{disabled:!hasDeck}));
   break;
  case 'friends':
   body=(d.incoming?.length?'<h3>フレンド申請</h3>'+list(d.incoming,x=>row(x,'申請が届きました',btn('accept','承認',{arg:x.id,tone:'ar-main'})+btn('reject','辞退',{arg:x.id})+btn('person','…',{arg:x.id})),'新しい申請はありません。'):'')+
    (typeof d.me.friendCode==='string'?'<div class="ar-actions">'+btn('friend-add','コードで追加')+btn('friend-show','自分のコード・QR')+'</div>':'')+
    '<h3>フレンド</h3>'+list(d.friends?.slice().sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||Number(!!b.online)-Number(!!a.online)),x=>friendRow(x,choose,btn),'対戦が終わったら、相手にフレンド申請できます。')+
    '<details><summary>最近の対戦相手にフレンド申請</summary>'+text('対戦開始から6時間以内の直近10戦から申請できます。')+
    list(d.history,x=>row(x,x.result+' ・ '+new Date(x.at).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}),
      x.friend?'フレンド':btn('history-request','フレンド申請',{arg:x.code})),'申請できる対戦履歴はありません。')+'</details>'+
    (d.blocked?.length?'<details><summary>ブロック中</summary>'+d.blocked.map(x=>row(x,'',btn('unblock','解除',{arg:x.id}))).join('')+'</details>':'');
   break;
 }
 return render(profile+invitations+nav+body+last+
  (typeof d.me.presence==='boolean'?'<details><summary>接続状況の公開設定</summary>'+
   text('直近90秒以内の接続をフレンドに表示します。非公開にしても招待は届きます。')+
   btn('presence',d.me.presence?'公開中 · 非公開にする':'非公開 · フレンドに公開する',{arg:d.me.presence?'off':'on',pressed:d.me.presence})+'</details>':text('フレンドには接続状況が表示されます。'))+
  (link('/terms/')?'<div class="ar-policy"><a href="'+esc(link('/terms/'))+'" target="_blank" rel="noopener">利用規約</a><a href="'+esc(link('/privacy/'))+'" target="_blank" rel="noopener">プライバシー</a></div>':''));
}
export function arenaBanner(d,failed,invited=false){
 const ready=d?.current,invites=invited||d?.invitations?.length;
 if(!ready&&!d?.waiting&&!invites)return '';
 return '<div class="ar-banner'+(ready?' ar-ready':'')+'" role="status" aria-atomic="true" aria-live="'+(ready?'assertive':'polite')+'">'+button(ready?'enter':'open',ready?'対戦相手が決まりました　対戦へ ›':failed?'通信を再確認中　対戦へ ›':invites?'対戦の招待が届きました ›':'● 対戦待ち　対戦へ ›',{tone:ready?'ar-main':''})+'</div>';
}
export function arenaResult(room){
 return '<div class="ar-finish">'+
  (room.arena?.mode==='random'?button('next','次の相手を探す',{tone:'ar-main',arg:room.code}):'')+
  text(room.arena?.friendMatch?(room.players?.[1-room.seat]?.name||'フレンド')+'さんが承諾すると再戦が始まります。':'再戦は相手の承諾後に始まります。')+
  button('rematch','同じデッキで再戦',{tone:'ar-main',arg:room.code})+
  (room.arena?.canChangeDeck?button('change','デッキを変更して再戦',{arg:room.code}):'')+(room.arena?.friendMatch?'':button('request','フレンド申請',{arg:room.code}))+
  (room.phase==='finished'&&room.arena?.peer?button('peer-deck','相手の公開デッキを確認',{arg:room.code}):'')+
  button('person','ブロック・通報',{arg:room.code})+'</div>';
}
export function arenaTools(room){
 return '<div class="arena"><h3>'+modes[room.arena.mode]+'</h3>'+
  '<div class="journey-profile"><small>対戦相手</small><strong>'+smallAvatar(room.players?.[1-room.seat]?.avatar)+esc(room.players?.[1-room.seat]?.name||'相手')+'</strong>'+'</div>'+
  (room.arena.canEndIdle?text('相手の操作が3分間ありません。中断しても勝敗はつきません。'):'')+'<div class="ar-actions">'+
  (room.arena.canEndIdle?button('idle','未決着で中断する'):'')+
  (room.phase==='playing'?stamps.slice(0,room.arena.stampCount??5).map((label,i)=>button('stamp',label,{arg:i})).join(''):'')+button('person','ブロック・通報',{arg:room.code})+'</div></div>';
}
export function arenaStamp(room){
 const stamp=room.arena?.stamp;
 if(room.arena?.canEndIdle??room.canEndIdle)return '<span class="ar-stamp" role="status">メニューから未決着で中断できます</span>';
 if(!stamp&&room.arena?.peerQuiet&&room.game.actor!==room.seat)return '<span class="ar-stamp">相手の通信を確認中 · 3分間操作がないと中断できます</span>';
 return stamp?'<span class="ar-stamp" role="status">'+esc(stamps[stamp.index])+'</span>':'';
}
export function arenaPerson(arg,isFriend){
 return '<div class="ar-actions">'+button('block','ブロック',{arg})+button('report','通報',{arg})+(isFriend?button('remove','フレンド解除',{arg}):'')+'</div>';
}
export function arenaReport(arg){
 return '<div class="ar-actions">'+reportTypes.map((title,index)=>button('send-report',title,{arg:arg+':'+index})).join('')+'</div>';
}
