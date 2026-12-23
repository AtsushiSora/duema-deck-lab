import {opponentHonorHTML} from './honor-ui.js';
import {styles,stamps,reportTypes,ratingTitle} from './arena-options.js';
import {formatLabel} from './deck-format.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes={host:'公開ルーム',random:'ランダム',ranked:'ランク戦',invite:'招待',rematch:'再戦'};
const ranks=['挑戦者','ブロンズ','シルバー','ゴールド','マスター'];
const badge=title=>'<span class="ar-medal ar-tier-'+Math.max(0,ranks.indexOf(title))+'"><span aria-hidden="true">◆</span> '+esc(title)+'</span>';
const tabs={rooms:'募集',random:'ランダム',cpu:'CPU戦',friends:'フレンド',rank:'ランク'};
const button=(op,label,{arg='',tone='',disabled=false,pressed}={})=>
 '<button type="button" class="ar-btn '+tone+'" data-action="arena-'+op+'" data-arg="'+esc(arg)+'"'+
 (disabled?' disabled':'')+(pressed!==undefined?' aria-pressed="'+pressed+'"':'')+'>'+esc(label)+'</button>';
const text=s=>'<p class="ar-note">'+esc(s)+'</p>';
const row=(name,detail,buttons)=>'<div class="ar-row"><div><strong>'+esc(name)+'</strong><small>'+esc(detail)+'</small></div><div class="ar-actions">'+buttons+'</div></div>';
const list=(data,render,empty)=>data?.length?data.map(render).join(''):text(empty);
export function arenaPanel(state,format,hasDeck,link=path=>path){
 const {data:d,busy,tab,style,error}=state;
 const btn=(op,label,opts={})=>button(op,label,{...opts,disabled:busy||opts.disabled});
 const top='<div class="ar-head"><div><small>ONLINE</small><h2>対戦広場</h2></div>'+btn('status','更新')+btn('close','コード対戦',{disabled:!!(d?.waiting||d?.current)})+'</div>';
 const render=body=>'<section class="panel arena" aria-label="対戦広場">'+top+
  (error?'<div class="ar-error" role="alert">'+esc(error)+'</div>':'')+body+'</section>';
 if(!d)return render(busy?text('募集を確認しています…'):text('「更新」で接続を確認できます。'));
 const wait=d.waiting,occupied=!!(wait||d.current);
 const choose=(op,label,opts={})=>btn(op,label,{tone:'ar-main',...opts,disabled:!hasDeck||occupied||opts.disabled});
 const join=x=>row(x.name,(x.mode==='host'?styles[x.style]:modes[x.mode])+' ・ '+formatLabel(x.format),
  choose('join',x.format===format?'参加する':'形式違い',{arg:x.key,disabled:x.format!==format})+
  (x.mode!=='host'?btn('decline','辞退',{arg:x.key}):'')+btn('person','…',{arg:x.id}));
 const counter=mode=>d.counts.filter(x=>x.mode===mode&&x.format===format&&
  (mode==='ranked'||x.style==='any'||style==='any'||style===x.style)).length;
 const filters='<div class="ar-segment" role="group" aria-label="対戦条件">'+
  Object.entries(styles).map(([key,name])=>btn('style',name,{arg:key,pressed:style===key,disabled:occupied})).join('')+'</div>';
 const profile='<div class="ar-id"><span>公開名　<b>'+esc(d.me.name)+'</b></span>'+btn('rename','変更')+'</div>';
 const stats='<div class="ar-stats" aria-label="広場の状況"><span><i></i>オンライン <b>'+Number(d.online??1)+(d.online>=500?'+':'')+'</b>人</span>'+
  '<span>対戦待ち <b>'+Number(d.publicWaiting??d.rooms.length)+'</b>人</span></div>'+
  '<details class="ar-help"><summary>人数の見方</summary>'+text('オンラインは自分を含め直近90秒に広場にいた人数です。対戦待ちは自分と指名招待を除き、全形式の募集・ランダム・ランク戦を合計しています。')+'</details>';
 const practice=!occupied&&!d.invitations.length?
  '<div class="ar-practice">'+text('待ち時間にデッキを試してみませんか？')+
   btn('cpu','CPUと練習',{disabled:!hasDeck})+btn('tab','公開デッキを見る',{arg:'cpu'})+'</div>':'';
 const active=d.current?'<div class="ar-wait ar-ready" role="status"><small>MATCH READY</small><strong>対戦相手が決まりました</strong>'+btn('enter','対戦を開く',{tone:'ar-main'})+'</div>':
  wait?'<div class="ar-wait ar-search" role="status"><small>'+(error?'再接続中':'受付済み　›　マッチング　›　対戦')+'</small><strong><i></i>'+
   (error?'待機状況を確認中':wait.mode==='rematch'?'再戦の返事を待っています':modes[wait.mode]+'で待機中')+'</strong>'+
   text([formatLabel(wait.format),styles[wait.style]].filter(Boolean).join(' ・ ')+' ／ 受付時のデッキを使用します。')+
   '<div class="ar-actions">'+btn('cpu','CPU戦で待つ',{tone:'ar-main',disabled:!hasDeck})+btn('cancel','待機をやめる',{arg:wait.key})+'</div>'+text('画面を開いている間にお知らせします。通信が途切れると約90秒で待機を解除します。')+'</div>':'';
 const invitations=d.invitations.length?'<h3>届いた招待</h3>'+d.invitations.map(join).join(''):'';
 const nav='<div class="ar-tabs" role="group" aria-label="広場メニュー">'+Object.entries(tabs).map(([key,title])=>btn('tab',title+(key==='friends'&&d.requests?' ●':''),{arg:key,pressed:tab===key})).join('')+'</div>';
 let body='';
 switch(tab){
  case 'rooms':
   body=filters+choose('host','この条件で募集する')+'<h3>募集中のルーム <em>'+d.rooms.length+'</em></h3>'+
    list(d.rooms,join,'今は募集がありません。募集すると、CPU戦をしながら待てます。')+
    (!d.rooms.some(x=>x.format===format)?practice:'');
   break;
  case 'random':
   body=filters+'<div class="ar-count"><b>'+counter('random')+'</b> 人が待機中</div>'+text(formatLabel(format)+' ・ 「誰でも」は他の条件のプレイヤーとも対戦します。')+
    choose('random','対戦相手を探す')+text('条件が合う人が見つかると対戦が始まります。レートは変動しません。')+(!counter('random')?practice:'');
   break;
  case 'cpu':
   body='<h3>待ち時間に練習</h3>'+btn('cpu','通常のCPUと対戦',{disabled:!hasDeck})+
    '<h3>みんなの公開デッキ</h3>'+list(d.decks,x=>row(x.name,formatLabel(x.format),btn('practice','CPUと対戦',{arg:x.id,disabled:!hasDeck||format!==x.format})+btn('person','…',{arg:x.id})),'公開中のデッキはまだありません。')+
    '<h3>自分のデッキ</h3>'+text('公開した構成は他のプレイヤーがCPU対戦で使えます。デッキ名は公開されません。')+
    (d.shared?btn('unpublish','公開を取り消す'):btn('publish','選択中のデッキを公開',{disabled:!hasDeck}));
   break;
  case 'friends':
   body='<h3>フレンド申請</h3>'+list(d.incoming,x=>row(x.name,'申請が届きました',btn('accept','承認',{arg:x.id,tone:'ar-main'})+btn('reject','辞退',{arg:x.id})+btn('person','…',{arg:x.id})),'新しい申請はありません。')+
    '<h3>フレンド</h3>'+list(d.friends,x=>row(x.name,x.online?'● オンライン':'オフライン',choose('invite','招待',{arg:x.id})+btn('person','…',{arg:x.id})),'広場の対戦が終わったら、相手にフレンド申請できます。')+
    '<h3>広場の対戦履歴</h3>'+text('対戦開始から6時間以内の直近10戦から申請できます。')+
    list(d.history,x=>row(x.name,x.result+' ・ '+new Date(x.at).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}),
      x.friend?'フレンド':btn('history-request','フレンド申請',{arg:x.code})),'申請できる対戦履歴はありません。')+
    (d.blocked?.length?'<details><summary>ブロック中</summary>'+d.blocked.map(x=>row(x.name,'',btn('unblock','解除',{arg:x.id}))).join('')+'</details>':'');
   break;
  case 'rank':
   if(!d.score){body=text('集計中…');break;}
   body='<div class="ar-rank"><small>'+esc(d.month)+'　月間シーズン</small><strong>'+d.score.rating+' '+badge(ratingTitle(d.score))+'</strong><span>'+d.score.wins+'勝　'+d.score.losses+'敗　・　同じ形式で'+counter('ranked')+'人待機中</span></div>'+
    choose('ranked','ランクマッチを探す')+text('現行ルールのデッキで参加。勝敗・投了でレートが変わります。同じ相手は1日3戦まで集計します。毎月1日（日本時間）に1500からスタート。')+
    '<h3>月間ランキング</h3>'+text('約2分ごとに更新。最新の順位は「更新」で確認できます。')+list(d.top,x=>row(x.position+'位　'+x.name,x.wins+'勝 / '+x.games+'戦',badge(ratingTitle(x))+'<strong>'+x.rating+'</strong>'),'今月の対戦結果はまだありません。')+
    text('ランク戦の公開名・戦績・レートは他のプレイヤーにも表示されます。')+(!counter('ranked')?practice:'');
   break;
 }
 const last=d.finished?btn('result','前回の結果・再戦・フレンド申請') : '';
 return render(active+stats+profile+invitations+nav+body+last+
  text('募集には公開名、フレンドには接続状況が表示されます。')+
  (link('/terms/')?'<div class="ar-policy"><a href="'+esc(link('/terms/'))+'" target="_blank" rel="noopener">利用規約</a><a href="'+esc(link('/privacy/'))+'" target="_blank" rel="noopener">プライバシー</a></div>':''));
}
export const arenaEntry=()=>'<section class="panel arena ar-entry"><div><small>ONLINE</small><h2>対戦広場</h2><p>募集・ランダム・ランク戦</p></div>'+button('open','広場へ ›',{tone:'ar-main'})+'</section>';
export function homeWaiting(state={},now=Date.now()){
 const {data:d,busy,error,checkedAt}=state;
 const count=d?.publicWaiting;
 const stamp=Number.isFinite(checkedAt)?new Date(checkedAt).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}):'';
 const valid=stamp&&Number.isSafeInteger(count)&&count>=0;
 const label=error?'接続を再確認してください':d?.current?'進行中の対戦あり':d?.waiting?'対戦相手を待っています':
  valid?`対戦待ち ${count}人 ・ ${stamp} 時点`:'対戦待ち人数を確認';
 const op=d?.current?'enter':d?.waiting?'open':'peek';
 const recent=op==='peek'&&valid&&now-checkedAt<30000&&!error;
 return '<strong>'+esc(label)+'</strong>'+button(recent?'open':op,busy?'確認中…':recent||op==='open'?'広場へ':op==='enter'?'対戦に戻る':valid?'更新':'人数を見る',{disabled:!!busy});
}
export function arenaBanner(d,failed){
 if(!d)return '';
 const ready=d.current,invites=d.invitations?.length;
 if(!ready&&!d.waiting&&!invites)return '';
 return '<div class="ar-banner'+(ready?' ar-ready':'')+'" role="status" aria-live="polite">'+button(ready?'enter':'open',ready?'対戦相手が決まりました　対戦へ ›':failed?'通信を再確認中　広場へ ›':invites?'対戦の招待が届きました ›':'● 対戦待ち　広場へ ›',{tone:ready?'ar-main':''})+'</div>';
}
export function arenaResult(room){
 const delta=room.arena?.change;
 return '<div class="ar-finish">'+(room.arena?.excluded?text(room.arena.excluded):'')+(delta?'<strong>レート '+delta.rating+'（'+(delta.diff>0?'+':'')+delta.diff+'） '+badge(delta.title)+'</strong>':'')+
  opponentHonorHTML(room.players?.[1-room.seat]?.honorId)+text('同じデッキで再戦します。相手の承諾後に開始します。')+
  button('rematch','再戦を申し込む',{tone:'ar-main',arg:room.code})+button('request','フレンド申請',{arg:room.code})+
  button('person','ブロック・通報',{arg:room.code})+'</div>';
}
export function arenaTools(room){
 return '<div class="arena"><h3>'+modes[room.arena.mode]+'</h3>'+
  '<div class="journey-profile"><small>対戦相手</small><strong>'+esc(room.players?.[1-room.seat]?.name||'相手')+'</strong>'+opponentHonorHTML(room.players?.[1-room.seat]?.honorId)+'</div>'+
  (room.arena.canEndIdle?text('放置による中断は未決着になり、勝率やレートには影響しません。'):'')+'<div class="ar-actions">'+
  (room.arena.canEndIdle?button('idle','相手の長時間放置で中断する'):'')+
  (room.phase==='playing'?stamps.map((label,i)=>button('stamp',label,{arg:i})).join(''):'')+button('person','ブロック・通報',{arg:room.code})+'</div></div>';
}
export function arenaStamp(room){
 const stamp=room.arena?.stamp;
 if(room.arena?.canEndIdle)return '<span class="ar-stamp" role="status">メニューから未決着で中断できます</span>';
 return stamp?'<span class="ar-stamp" role="status">'+esc(stamps[stamp.index])+'</span>':'';
}
export function arenaPerson(arg,isFriend){
 return '<div class="ar-actions">'+button('block','ブロック',{arg})+button('report','通報',{arg})+(isFriend?button('remove','フレンド解除',{arg}):'')+'</div>';
}
export function arenaReport(arg){
 return '<div class="ar-actions">'+reportTypes.map((title,index)=>button('send-report',title,{arg:arg+':'+index})).join('')+'</div>';
}
