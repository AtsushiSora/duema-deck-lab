import {avatarField} from '../dist/avatar.js';
import {findHonor} from '../dist/honor-book.js';
import {randomUUID,createHmac} from 'node:crypto';
import {DuelError,createDuelService,deckInput,openRoom,sealRoom,projectRoom,roomCode,ROOM_LIFETIME} from './duel-core.mjs';
import {endWithoutWinner} from '../dist/game-outcome.js';
import {styles,stamps,reportTypes,ratingTitle} from '../dist/arena-options.js';
import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';

const error=(message,status=409)=>{throw new DuelError('arena/request',message,status);};
const ensure=(ok,message='操作できません。画面を更新してください。',status)=>{if(!ok)error(message,status);};
const idleTime=180000;
const dayOf=t=>Math.floor((t+9*3600000)/86400000);
const season=t=>new Date(t+9*3600000).toISOString().slice(0,7);
const ratingPath=(month,id)=>'arenaSeasons/'+month+'/scores/'+id;
const friendPath=code=>'arenaFriendCodes/'+code;
const playerPath=id=>'arenaPlayers/'+id;
const sessionPath=id=>'arenaSessions/'+id;
const roomPath=code=>'arenaRooms/'+roomCode(code);
const compatible=(a,b)=>a.format===b.format&&a.mode===b.mode&&
 (a.style===b.style||a.style==='any'||b.style==='any');
const without=(a,id)=>a.filter(x=>x!==id);
const blocked=(a,b)=>a.blocked.includes(b.id)||b.blocked.includes(a.id);
const ref=p=>({id:p.id,name:p.name,...avatarField(p.avatar)});
const emptyScore=p=>({...ref(p),rating:1500,games:0,wins:0,losses:0});
const cleanDeck=d=>{
 const deck=deckInput(d);
 ensure(['original','advance'].includes(deck.format),'デッキの形式を確認してください。');
 // Do not publish private names, identifiers, notes or selections.
 return {...deck,name:'対戦用デッキ'};
};
const statusFor=(d,now)=>d&&d.expiresAt>now&&d.phase==='playing';
const ticketTTL=90000;
const validId=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
const timedOut='募集が終了しました。一覧を更新してください。';

function roomStore(tx){
 return {
  async getRoom(code){
   const doc=await tx.read(roomPath(code));
   return doc?{doc,version:String(doc.revision)}:null;
  },
  async getSession(id){return tx.read(sessionPath(id));},
  async commit({doc,previous,session}){
   const existing=await this.getRoom(doc.code);
   ensure((existing?.version??null)===previous,'対戦の状態が変わりました。再接続してください。');
   tx.write(roomPath(doc.code),doc);
   if(session)tx.write(sessionPath(session.uid),{code:doc.code,version:doc.code,expiresAt:doc.expiresAt});
  }
 };
}
async function active(tx,id,now){
 const session=await tx.read(sessionPath(id));
 if(!session||session.expiresAt<=now)return null;
 const doc=await tx.read(roomPath(session.code));
 return statusFor(doc,now)&&[doc.hostUid,doc.guestUid].includes(id)?session.code:null;
}
function clearEntry(player){delete player.deck;delete player.honorId;}
async function pair(tx,engine,first,second,offer,now){
 const {mode}=offer;
 ensure(first.id!==second.id&&!blocked(first,second),'対戦相手を確認してください。');
 for(const p of [first,second]){
  ensure(!await active(tx,p.id,now),'進行中の対戦があります。');
  ensure(p.deck&&p.rules===ONLINE_COMPATIBILITY.rulesHash,'使用するデッキを選び直してください。');
 }
 const who=p=>({uid:p.id,name:p.name});
 const host=await engine.create({deck:first.deck,...avatarField(first.avatar),honorId:first.honorId,requestId:randomUUID()},who(first));
 const joined=await engine.join({code:host.code,deck:second.deck,...avatarField(second.avatar),honorId:second.honorId,requestId:randomUUID()},who(second));
 tx.write('arenaMatches/'+host.code,{mode,friendMatch:mode==='invite'||!!offer.friendMatch,progressAt:now,revision:joined.revision,seen:[now,now],month:season(now),ids:[first.id,second.id],stamps:[null,null],
  expiresAt:now+ROOM_LIFETIME,settled:false});
 for(const p of [first,second]){
  clearEntry(p);
  p.last=host.code;p.playUntil=now+ROOM_LIFETIME;
  tx.write(playerPath(p.id),p);
 }
 return host.code;
}
async function recordScore(tx,meta,room,now){
 if(meta.settled||room.phase!=='finished')return;
 meta.settled=true;
 const players=await Promise.all(meta.ids.map(id=>tx.read(playerPath(id))));
 for(const [seat,p] of players.entries()){
  const peer=players[1-seat];
  if(p.last===room.code)delete p.playUntil;
  const entry={code:room.code,peer:peer.id,name:peer.name,...avatarField(peer.avatar),at:now,expiresAt:meta.expiresAt,
   result:room.game.winner===seat?'勝ち':room.game.winner===1-seat?'負け':room.game.draw?'引き分け':'未決着'};
  p.history=[entry,...(p.history||[]).filter(x=>x.expiresAt>now)].slice(0,10);
  tx.write(playerPath(p.id),p);
 }
 const winner=room.game.winner;
 if(meta.mode!=='ranked'||![0,1].includes(winner))return;
 // Bound repeat farming without keeping unlimited per-opponent logs.
 const daily=players.map(p=>p.rated?.day===dayOf(now)?p.rated:{day:dayOf(now),opponents:{}});
 if(daily.some((d,i)=>(d.opponents[meta.ids[1-i]]||0)>=3)){
  meta.excluded='同じ相手との集計は1日3戦までです。';
  return;
 }
 if(daily.some(d=>Object.keys(d.opponents).length>=180)){
  meta.excluded='本日の集計上限に達しました。';
  return;
 }
 for(const [i,p] of players.entries()){
  p.rated=daily[i];
  const peer=meta.ids[1-i];
  p.rated.opponents[peer]=(p.rated.opponents[peer]||0)+1;
  tx.write(playerPath(p.id),p);
 }
 const scores=[];
 for(const id of meta.ids){
  const p=await tx.read(playerPath(id));
  const row=await tx.read(ratingPath(meta.month,id))||emptyScore(p);
  scores.push({...row,name:p.name});
 }
 const expectation=1/(1+10**((scores[1].rating-scores[0].rating)/400));
 const delta=Math.round(32*((winner===0?1:0)-expectation));
 meta.changes=scores.map((row,i)=>{
  const diff=i===0?delta:-delta;
  row.rating+=diff;
  row.games++;
  row[i===winner?'wins':'losses']++;
  tx.write(ratingPath(meta.month,row.id),row);
  return {rating:row.rating,diff,title:ratingTitle(row)};
 });
}
const actions=new Set(['move','resign','externalCondition2750','offerDraw','acceptDraw','declineDraw','withdrawDraw']);
// Only the waiting seat may leave a stalled match. Never infer a winner.
async function endIdle(tx,room,meta,who,b,now,key){
 const actor=room.game?.actor;
 ensure(room.phase==='playing'&&actor===1-room.seat&&room.revision===b.revision&&
  now-(meta.progressAt??room.updatedAt)>=idleTime,'盤面が変わったか、まだ中断できません。');
 const doc=await tx.read(roomPath(room.code));
 const s=openRoom(doc,key);
 endWithoutWinner(s.game,'unresolved','相手の操作がないため中断しました。','arena-idle');
 s.phase='finished';s.updatedAt=now;s.revision++;delete s.drawOffer;
 tx.write(roomPath(room.code),sealRoom(s,key));
 const absent=await tx.read(playerPath(meta.ids[actor]));
 // Apply only after the server has confirmed an idle interruption.
 // Do not count disconnects, stale requests or voluntary draws.
 absent.idleStrikes=now-(absent.lastIdleAt??-Infinity)<3600000?Math.min(3,(absent.idleStrikes||0)+1):1;
 absent.lastIdleAt=now;
 absent.pauseUntil=now+[0,1,3,5][absent.idleStrikes]*60000;
 tx.write(playerPath(absent.id),absent);
 return projectRoom(s,who,now);
}
async function game(tx,engine,who,b,now,key){
 const code=roomCode(b.code),path='arenaMatches/'+code,meta=await tx.read(path);
 const seat=meta?.ids.indexOf(who.uid)??-1;
 ensure(seat>=0,'対戦の参加者だけが操作できます。',403);
 const other=meta.ids[1-seat];
 // A poll with a known board only needs the small membership document.
 // Compare the stamp too, so its expiry erases it on the client.
 meta.seen??=[0,0];
 const heartbeat=now-meta.seen[seat]>=60000;
 const peerQuiet=now-meta.seen[1-seat]>=90000;
 const latest=meta.stamps[1-seat];
 const stampTime=latest&&latest.at+12000>now?latest.at:0;
 if(b.op==='get'&&peerQuiet===!!b.peerQuiet&&!heartbeat&&meta.expiresAt>now&&!meta.settled&&
    Number.isSafeInteger(b.known)&&b.known===meta.revision&&b.stampTime===stampTime&&
    (now-(meta.progressAt??0)<idleTime||b.idleChecked===true))return {unchanged:true};
 const me=await tx.read(playerPath(who.uid));
 if(heartbeat)meta.seen[seat]=now;
 if(!meta.settled&&now-me.seen>=60000){
  me.seen=now;tx.write(playerPath(me.id),me);
 }
 if(b.op==='stamp'){
  ensure(Number.isInteger(b.index)&&stamps[b.index]&&meta.expiresAt>now,'スタンプを選んでください。');
  ensure(!blocked(me,await tx.read(playerPath(other)))&&!meta.settled,'送信できません。');
  ensure(!meta.stamps[seat]||now-meta.stamps[seat].at>=5000,'次のスタンプは5秒後に送れます。');
  meta.stamps[seat]={at:now,index:b.index};
  tx.write(path,meta);
 }
 ensure(b.op==='get'||b.op==='endIdle'||b.op==='stamp'||actions.has(b.op),'操作を確認してください。',400);
 let room=actions.has(b.op)?await engine[b.op](b,who):await engine.get(code,who);
 if(b.op==='endIdle')room=await endIdle(tx,room,meta,who,b,now,key);
 if(room.revision!==meta.revision&&['move','externalCondition2750'].includes(b.op)){meta.progressAt=now;meta.seen[seat]=now;}
 if(heartbeat&&!meta.settled||meta.revision!==room.revision||room.phase==='finished'&&!meta.settled){
  meta.revision=room.revision;
  if(room.phase==='finished')await recordScore(tx,meta,room,now);
  tx.write(path,meta);
 }
 const stamp=me.blocked.includes(other)?null:meta.stamps[1-seat];
 return {room:{...room,arena:{mode:meta.mode,month:meta.month,peer:other,
  canChangeDeck:true,friendMatch:!!meta.friendMatch,peerQuiet:room.phase==='playing'&&peerQuiet,stampCount:stamps.length,
  idleChecked:now-(meta.progressAt??room.updatedAt)>=idleTime,
  canEndIdle:room.phase==='playing'&&room.game.actor===1-seat&&now-(meta.progressAt??room.updatedAt)>=idleTime,
  excluded:meta.excluded||null,stamp:stamp&&stamp.at+12000>now?stamp:null,change:meta.changes?.[seat]||null}}};
}

export function createArena({transaction,key,now=Date.now}){
 const identify=uid=>createHmac('sha256',Buffer.from(key,'base64')).update('decklab-player:'+uid).digest('hex').slice(0,32);
 return async function arena(b,user){
  const id=identify(user.uid),time=now(),month=season(time);
  return transaction(async tx=>{
   const engine=createDuelService({store:roomStore(tx),key,now:()=>time});
   if(b.task==='thanks'){
    // One fixed message per seat. No text, account id or deck data in the receipt.
    const code=roomCode(b.code),privateRoom=b.privateRoom===true;
    const doc=privateRoom?await tx.finishedPrivate(code,user.uid):await tx.read(roomPath(code));
    ensure(doc?.phase==='finished'&&doc.code===code&&doc.expiresAt>time,'終了した対戦を確認してください。',403);
    const ids=[doc.hostUid,doc.guestUid].map(uid=>privateRoom?identify(uid):uid);
    const seat=ids.indexOf(id);
    ensure(seat>=0&&ids[1-seat]&&ids[1-seat]!==id,'対戦の参加者だけが利用できます。',403);
    const path='arenaMatches/thanks-'+(privateRoom?'p':'a')+code;
    const record=await tx.read(path)||{sent:[false,false],expiresAt:doc.expiresAt};
    if(b.send===true||record.sent[1-seat]){
     const me=await tx.read(playerPath(id)),peer=await tx.read(playerPath(ids[1-seat]));
     ensure(!blocked(me||{id,blocked:[]},peer||{id:ids[1-seat],blocked:[]}),'挨拶を利用できません。');
    }
    if(b.send===true&&!record.sent[seat]){record.sent[seat]=true;tx.write(path,record);}
    return {sent:record.sent[seat],received:record.sent[1-seat]};
   }
   if(b.task==='game')return game(tx,engine,{uid:id},b.command||{},time,key);
   const path='arenaLists/queue';
   const directory=await tx.read(path);
   if(b.task==='inbox'){
    const incoming=(directory?.entries||[]).filter(x=>x.target===id&&x.rules===ONLINE_COMPATIBILITY.rulesHash&&x.until>time&&!x.hidden.includes(id));
    const blocked=incoming.length?(await tx.read(playerPath(id)))?.blocked||[]:[];
    return {invited:incoming.some(x=>!blocked.includes(x.id))};
   }
   if(b.task==='status'&&typeof b.waitKey==='string'&&directory?.entries.some(x=>
    x.id===id&&x.key===b.waitKey&&x.until>time+45000&&x.rules===ONLINE_COMPATIBILITY.rulesHash)){
    return {unchanged:true};
   }
   const existing=await tx.read(playerPath(id));
   const me=existing||{id,name:'プレイヤー'+id.slice(-5).toUpperCase(),friends:[],incoming:[],blocked:[],seen:0};
   const nextAvatar=avatarField(b.avatar).avatar;
   const avatarChanged=nextAvatar&&JSON.stringify(nextAvatar)!==JSON.stringify(avatarField(me.avatar).avatar);
   if(avatarChanged)me.avatar=nextAvatar;
   if(b.task!=='status'&&b.requestId!==undefined){
    ensure(typeof b.requestId==='string'&&/^[a-zA-Z0-9-]{16,80}$/.test(b.requestId),'操作IDを確認してください。',400);
    ensure(!me.recent?.includes(b.requestId),'処理済みの操作です。広場を更新してください。');
    me.recent=[...(me.recent||[]),b.requestId].slice(-16);
   }
   const list=directory?.entries||[];
   let entries=list.filter(x=>x.until>time&&x.rules===ONLINE_COMPATIBILITY.rulesHash);
   let dirty=entries.length!==list.length;
   const ticket=entries.find(x=>x.id===id);
   const forget=player=>{entries=entries.filter(x=>x.id!==player);dirty=true;};
   // Pairing writes both players' last match in the same transaction.
   // A passive check need not fetch a separate session for an empty lobby.
   const passive=b.task==='status';
   const last=passive&&me.last?await tx.read(roomPath(me.last)):null;
   if(me.history?.some(x=>x.expiresAt<=time)){
    me.history=me.history.filter(x=>x.expiresAt>time);tx.write(playerPath(id),me);
   }
   if(passive&&me.last&&(!last||last.expiresAt<=time)){
    delete me.last;delete me.playUntil;tx.write(playerPath(id),me);
   }
   if(me.invites?.some(x=>time-x.at>=60000)||me.sentTo?.some(x=>time-x.at>=60000)){
    me.invites=(me.invites||[]).filter(x=>time-x.at<60000);
    me.sentTo=(me.sentTo||[]).filter(x=>time-x.at<60000);
    tx.write(playerPath(id),me);
   }
   let current=passive?(statusFor(last,time)?me.last:null):await active(tx,id,time);
   const readPeer=async tag=>{
    ensure(validId(tag)&&tag!==id,'プレイヤーを確認してください。',400);
    const peer=await tx.read(playerPath(tag));
    ensure(peer,'相手が見つかりません。');
    return peer;
   };
   const saveDeck=()=>{
    me.deck=cleanDeck(b.deck);
    me.rules=ONLINE_COMPATIBILITY.rulesHash;
   };
   const lastOpponent=async code=>{
    const data=await tx.read('arenaMatches/'+roomCode(code));
    ensure(data?.expiresAt>time&&data.ids.includes(id),'対戦した相手を確認してください。',403);
    return readPeer(data.ids.find(x=>x!==id));
   };
   const visible=x=>x.id!==id&&!me.blocked.includes(x.id)&&!x.hidden.includes(id)&&(!x.target||x.target===id);
   const addTicket=(mode,target=null)=>{
    ensure(!ticket&&!current,'待機を取り消すか、進行中の対戦を終えてください。');
    ensure(entries.length<180,'現在募集が混み合っています。少し待ってください。');
    const style=mode==='ranked'?'serious':b.style??'any';
    ensure(typeof style==='string'&&Object.hasOwn(styles,style),'対戦条件を確認してください。',400);
    const item={...ref(me),key:randomUUID(),mode,style,target,format:me.deck.format,hidden:me.blocked,
     rules:me.rules,until:time+ticketTTL,created:time};
    entries.push(item);dirty=true;
    return item;
   };
   const enter=async found=>{
    ensure(found&&visible(found),timedOut);
    ensure(!current&&!ticket,'すでに対戦中または待機中です。');
    const peer=await readPeer(found.id);
    ensure(!blocked(me,peer),timedOut);
    ensure(found.format===me.deck.format,'同じフォーマットのデッキを選んでください。');
    current=await pair(tx,engine,peer,me,found,time);
    forget(found.id);
   };
   if(['host','join','random','ranked','invite','rematch'].includes(b.task)){
    me.honorId=findHonor(b.honorId)?.id||null;
    ensure(!(me.pauseUntil>time),'放置で対戦が中断されました。'+Math.ceil((me.pauseUntil-time)/60000)+'分後にもう一度お試しください。');
    ensure(!await tx.privateMatch(user.uid),'コード対戦を終了してから参加してください。');
    ensure(!current&&!ticket,'すでに対戦中または待機中です。');
   }
   let recipe=null;
   switch(b.task){
    case 'status':break;
    case 'friend-code':{
     if(!me.friendCode||b.rotate===true){
      if(me.friendCode){
       ensure(time-(me.codeAt||0)>=60000,'再発行は1分後にできます。');
       tx.write(friendPath(me.friendCode),null);
      }
      const code=randomUUID().slice(0,13).replace('-','').toUpperCase();
      ensure(!await tx.read(friendPath(code)),'もう一度お試しください。');
      tx.write(friendPath(code),{id});me.friendCode=code;me.codeAt=time;
     }
     break;
    }
    case 'favorite':{
     ensure(me.friends.includes(b.peer)&&typeof b.on==='boolean','フレンドを選んでください。');
     me.favorites=without(me.favorites||[],b.peer);
     if(b.on)me.favorites.push(b.peer);
     break;
    }
    case 'presence':{
     ensure(typeof b.visible==='boolean','公開設定を確認してください。',400);
     me.hidePresence=!b.visible;
     break;
    }
    case 'rename':{
     const name=typeof b.name==='string'?b.name.trim().normalize('NFKC'):'';
     ensure(/^[\p{L}\p{N}ー・_]{2,12}$/u.test(name),'名前は文字・数字・「ー・_」で2〜12文字にしてください。',400);
     me.name=name;
     if(ticket){ticket.name=name;dirty=true;}
     break;
    }
    case 'host':saveDeck();addTicket('host');break;
    case 'join':{
     const target=entries.find(x=>x.key===b.ticket&&['host','invite','rematch'].includes(x.mode));
     if(target?.rematchCode){
      ensure(target.target===id&&target.mode==='rematch',timedOut);
      const doc=target.privateRoom?await tx.finishedPrivate(target.rematchCode,user.uid):await tx.read(roomPath(target.rematchCode));
      const seatId=target.privateRoom?user.uid:id;
      ensure(doc?.phase==='finished'&&doc.expiresAt>time&&[doc.hostUid,doc.guestUid].includes(seatId),timedOut);
      const old=openRoom(doc,key);
      if(b.changeDeck===true)saveDeck();else me.deck=cleanDeck(old.decks[old.hostUid===seatId?0:1]);
      me.rules=ONLINE_COMPATIBILITY.rulesHash;
     }else saveDeck();
     await enter(target);
     break;
    }
    case 'cancel':
     ensure(ticket&&ticket.key===b.ticket,timedOut);
     forget(id);clearEntry(me);break;
    case 'random':case 'ranked':{
     saveDeck();
     ensure(b.task!=='ranked'||!me.deck.historicalId,'ランク戦には現行ルールのデッキを使ってください。');
     const choice={mode:b.task,style:b.task==='ranked'?'serious':b.style,format:me.deck.format};
     ensure(typeof choice.style==='string'&&Object.hasOwn(styles,choice.style),'対戦条件を選んでください。',400);
     const matches=entries.filter(x=>visible(x)&&compatible(x,choice));
     if(matches.length){
      const match=matches[Math.floor(Math.random()*matches.length)];
      await enter(match);
     }else addTicket(b.task);
     break;
    }
    case 'rematch':case 'invite':{
     let peer,rematchCode,friendMatch=false;
     if(b.task==='rematch'&&b.privateRoom===true){
      rematchCode=roomCode(b.code);friendMatch=true;
      const doc=await tx.finishedPrivate(rematchCode,user.uid);
      ensure(doc?.code===rematchCode&&doc.expiresAt>time,'この対戦では再戦できません。',403);
      // Trust only the authenticated room, never a player/deck in the request.
      const prior=openRoom(doc,key),seat=prior.hostUid===user.uid?0:1;
      const other=seat===0?prior.guestUid:prior.hostUid;
      ensure(other&&other!==user.uid&&prior.game&&prior.phase==='finished','対戦相手を確認してください。');
      const tag=identify(other);
      peer=await tx.read(playerPath(tag))||{id:tag,blocked:[]};
      me.deck=cleanDeck(prior.decks[seat]);me.rules=ONLINE_COMPATIBILITY.rulesHash;
     }else if(b.task==='rematch'){
      rematchCode=roomCode(b.code);
      peer=await lastOpponent(rematchCode);
      const meta=await tx.read('arenaMatches/'+rematchCode);
      friendMatch=meta.mode==='invite'||!!meta.friendMatch;
      const doc=await tx.read(roomPath(rematchCode));
      ensure(doc?.phase==='finished'&&doc.expiresAt>time,'対戦終了後に再戦を申し込めます。');
      me.deck=openRoom(doc,key).decks[doc.hostUid===id?0:1];me.rules=ONLINE_COMPATIBILITY.rulesHash;
     }else{
      peer=await readPeer(b.peer);
      ensure(me.friends.includes(peer.id),'フレンドを選んでください。');
      saveDeck();
     }
     if(b.task==='rematch'&&b.changeDeck===true)saveDeck();
     ensure(!blocked(me,peer)&&!await active(tx,peer.id,time),'現在招待できません。');
     const reciprocal=entries.find(x=>x.id===peer.id&&x.target===id);
     if(reciprocal){
      ensure(rematchCode===reciprocal.rematchCode&&!!reciprocal.privateRoom===(b.privateRoom===true),'別の招待が届いています。フレンド画面で確認してください。');
      await enter(reciprocal);
     }
     else{
      const recent=(me.invites||[]).filter(x=>time-x.at<60000);
      ensure(recent.length<5&&!recent.some(x=>x.peer===peer.id&&time-x.at<30000),
       '同じ相手への招待は30秒に1回、合計で1分に5回までです。');
      me.invites=[...recent,{peer:peer.id,at:time}];
      const offer=addTicket(b.task,peer.id);
      if(rematchCode)Object.assign(offer,{rematchCode,privateRoom:b.privateRoom===true,friendMatch,changed:b.changeDeck===true});
     }
     break;
    }
    case 'decline':{
     const invite=entries.find(x=>x.key===b.ticket&&x.target===id);
     ensure(invite,timedOut);
     forget(invite.id);
     const sender=await readPeer(invite.id);clearEntry(sender);tx.write(playerPath(sender.id),sender);break;
    }
    case 'publish':case 'unpublish':{
     const items=(await tx.read('arenaLists/decks'))?.items||[];
     const left=items.filter(x=>x.id!==id);
     if(b.task==='publish'){
      ensure(left.length<180,'公開枠が満員です。');
      const deck=cleanDeck(b.deck);
      left.unshift({id,format:deck.format,hidden:me.blocked,name:me.name});
      tx.write('arenaDecks/'+id,deck);
     }else tx.write('arenaDecks/'+id,null);
     tx.write('arenaLists/decks',{items:left});
     break;
    }
    case 'practice':{
     const item=(await tx.read('arenaLists/decks'))?.items.find(x=>x.id===b.peer&&visible(x));
     ensure(item,'公開デッキが見つかりません。');
     recipe=cleanDeck(await tx.read('arenaDecks/'+item.id));
     recipe.name=item.name+'の公開デッキ';break;
    }
    case 'request':case 'accept':case 'reject':case 'remove':case 'block':case 'unblock':case 'report':{
     const byCode=b.task==='request'&&typeof b.friendCode==='string';
     const byPrivate=b.task==='request'&&b.privateRoom===true;
     let peer;
     if(byPrivate){
      ensure(!byCode&&!b.peer,'対戦相手を確認してください。',400);
      const code=roomCode(b.code),doc=await tx.finishedPrivate(code,user.uid);
      ensure(doc?.code===code&&doc.expiresAt>time,'対戦履歴を確認してください。',403);
      const prior=openRoom(doc,key);
      const other=prior.hostUid===user.uid?prior.guestUid:prior.guestUid===user.uid?prior.hostUid:null;
      ensure(other&&other!==user.uid&&prior.game&&prior.phase==='finished','対戦終了後に申請できます。',403);
      const tag=identify(other);
      peer=await tx.read(playerPath(tag))||{id:tag,name:'プレイヤー'+tag.slice(-5).toUpperCase(),friends:[],incoming:[],blocked:[],seen:0};
     }else if(byCode){
      const code=b.friendCode.replace(/[ -]/g,'').toUpperCase();
      ensure(!b.code&&/^[0-9A-F]{12}$/.test(code),'フレンドコードは12文字です。',400);
      const record=await tx.read(friendPath(code));
      ensure(record&&record.id!==id,'フレンドコードを確認してください。');
      peer=await readPeer(record.id);
      ensure(peer.friendCode===code,'フレンドコードを確認してください。');
     }else peer=b.code?await lastOpponent(b.code):await readPeer(b.peer);
     const other=peer.id;
     const known=byCode||me.friends.includes(other)||me.incoming.includes(other)||me.blocked.includes(other)||
      entries.some(x=>x.id===other&&visible(x)&&['host','invite','rematch'].includes(x.mode))||
      (await tx.read('arenaLists/decks'))?.items.some(x=>x.id===other&&visible(x));
     ensure(b.code||known,'対戦した相手かフレンドを選んでください。',403);
     if(b.task==='report'){
      ensure(Number.isInteger(b.index)&&reportTypes[b.index],'通報の理由を選んでください。',400);
      const doc='arenaReports/'+id+'-'+other+'-'+dayOf(time);
      ensure(!await tx.read(doc),'本日すでに通報を受け付けました。');
      tx.write(doc,{status:'open',by:id,against:other,name:peer.name,reason:reportTypes[b.index],code:b.code?roomCode(b.code):null,at:time,expiresAt:time+90*86400000});
     }else if(b.task==='block'||b.task==='remove'){
      if(b.task==='block'){
       ensure(me.blocked.length<100,'ブロックの上限に達しました。');
       if(!me.blocked.includes(other))me.blocked.push(other);
      }else ensure(me.friends.includes(other),'フレンドを確認してください。');
      for(const [p,q] of [[me,peer],[peer,me]]){
       p.favorites=without(p.favorites||[],q.id);p.friends=without(p.friends,q.id);p.incoming=without(p.incoming,q.id);
       if(entries.some(x=>x.id===p.id&&x.target===q.id)){forget(p.id);clearEntry(p);}
      }
     }else if(b.task==='unblock')me.blocked=without(me.blocked,other);
     else{
      ensure(!blocked(me,peer),'申請を送れません。');
      if(b.task==='request'){
       ensure(!me.sentTo?.some(x=>x.id===other&&time-x.at<60000),'同じ相手への再申請は1分後にできます。');
       ensure((me.sentTo||[]).filter(x=>time-x.at<60000).length<10,'申請は1分間に10件までです。');
       me.sentTo=[...(me.sentTo||[]).filter(x=>time-x.at<60000),{id:other,at:time}].slice(-30);
       ensure(byPrivate||byCode||b.code&&(await tx.read(roomPath(b.code)))?.phase==='finished','対戦終了後に申請できます。');
       ensure(!me.friends.includes(other)&&!peer.incoming.includes(id),'登録または申請済みです。');
       ensure(peer.incoming.length<30,'相手の申請がいっぱいです。');
       peer.incoming.push(id);
      }else{
       ensure(me.incoming.includes(other),'申請を確認してください。');
       me.incoming=without(me.incoming,other);
       if(b.task==='accept'){
        ensure(me.friends.length<60&&peer.friends.length<60,'フレンドの上限に達しました。');
        me.friends.push(other);peer.friends.push(id);peer.incoming=without(peer.incoming,id);
       }
      }
     }
     if(b.task!=='report')tx.write(playerPath(other),peer);
     break;
    }
    default:error('操作を確認してください。',400);
   }
   if(['block','unblock','rename'].includes(b.task)){
    const directory=await tx.read('arenaLists/decks');
    const shared=directory?.items.find(x=>x.id===id);
    if(shared){
     Object.assign(shared,{name:me.name,hidden:me.blocked});
     tx.write('arenaLists/decks',directory);
    }
    if(ticket)dirty=true;
    if(b.task==='rename'){
     const score=await tx.read(ratingPath(month,id));
     if(score)tx.write(ratingPath(month,id),{...score,name:me.name});
    }
   }
   if(ticket&&entries.includes(ticket)&&(ticket.until-time<=45000||dirty)){
    ticket.until=time+ticketTTL;ticket.hidden=me.blocked;dirty=true;
   }
   // One bounded anonymous count for the lobby. Never return presence IDs.
   const present=Object.entries(directory?.seen||{}).filter(([,at])=>at>time-ticketTTL);
   const seen=Object.fromEntries(present);
   if(!current&&(!seen[id]||time-seen[id]>=45000)){
    delete seen[id];
    seen[id]=time;
    dirty=true;
   }
   if(current&&seen[id]){delete seen[id];dirty=true;}
   if(dirty)tx.write(path,{entries,seen:Object.fromEntries(Object.entries(seen).slice(-500))});
   if(me.deck&&!entries.some(x=>x.id===id)){clearEntry(me);tx.write(playerPath(id),me);}
   if(!existing||avatarChanged||time-me.seen>=45000||b.task!=='status'){
    me.seen=time;
    tx.write(playerPath(id),me);
   }
   const own=entries.find(x=>x.id===id);
   const others=entries.filter(visible);
   const summary=x=>({key:x.key,...ref(x),style:x.style,mode:x.mode,format:x.format,...(x.rematchCode?{reuseDeck:true,changed:!!x.changed}:{})});
   const lobby={me:{...ref(me),presence:!me.hidePresence,friendCode:me.friendCode||'',canChangeDeck:true,checkInbox:!!(me.friends.length||me.history?.length)},month,current,
    online:Math.min(500,Object.keys(seen).length),
    publicWaiting:others.filter(x=>!x.target).length,
    waiting:own?{...summary(own),elapsed:Math.max(0,time-own.created)}:null,
    rooms:others.filter(x=>x.mode==='host').map(summary),
    invitations:others.filter(x=>x.target===id).map(summary),
    counts:others.filter(x=>x.mode==='random'||x.mode==='ranked').map(({format,mode,style})=>({format,mode,style})),
    requests:me.incoming.length};
   if(!current&&!own&&me.last){
    const doc=await tx.read(roomPath(me.last));
    if(doc?.phase==='finished'&&doc.expiresAt>time)lobby.finished=me.last;
   }
   if(b.tab==='friends'){
    const people=async ids=>Promise.all(ids.map(async id=>{
     const p=await readPeer(id);
     if(!me.friends.includes(id))return {...ref(p),online:false};
     const online=p.hidePresence?null:time-p.seen<90000;
     const status=online===null?'hidden':!online?'offline':p.playUntil>time?'playing':
      entries.some(x=>x.id===id)?'waiting':'online';
     return {...ref(p),online,status,favorite:!!me.favorites?.includes(id)};
    }));
    lobby.history=(me.history||[]).filter(x=>x.expiresAt>time&&!me.blocked.includes(x.peer))
     .map(x=>({...x,friend:me.friends.includes(x.peer)}));
    lobby.friends=await people(me.friends);
    lobby.incoming=await people(me.incoming);
    lobby.blocked=await people(me.blocked);
   }
   if(b.tab==='cpu'){
    const items=(await tx.read('arenaLists/decks'))?.items||[];
    lobby.shared=items.some(x=>x.id===id);
    lobby.decks=items.filter(visible).map(({id,name,format})=>({id,name,format}));
   }
   if(b.tab==='rank'){
    lobby.score=await tx.read(ratingPath(month,id))||emptyScore(me);
    lobby.top=(await tx.top(month)).map((x,i)=>({...x,position:i+1}))
     .filter(x=>!me.blocked.includes(x.id)).slice(0,30)
     .map(({position,name,rating,games,wins})=>({position,name,rating,games,wins}));
   }
   return {lobby,recipe};
  },b.meter===true);
 };
}
