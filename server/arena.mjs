import {randomUUID,createHmac} from 'node:crypto';
import {DuelError,createDuelService,deckInput,openRoom,roomCode,ROOM_LIFETIME} from './duel-core.mjs';
import {styles,stamps,reportTypes,ratingTitle} from '../dist/arena-options.js';
import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';

const error=(message,status=409)=>{throw new DuelError('arena/request',message,status);};
const ensure=(ok,message='操作できません。画面を更新してください。',status)=>{if(!ok)error(message,status);};
const season=t=>new Date(t+9*3600000).toISOString().slice(0,7);
const ratingPath=(month,id)=>'arenaSeasons/'+month+'/scores/'+id;
const playerPath=id=>'arenaPlayers/'+id;
const sessionPath=id=>'arenaSessions/'+id;
const roomPath=code=>'arenaRooms/'+roomCode(code);
const compatible=(a,b)=>a.format===b.format&&a.mode===b.mode&&
 (a.style===b.style||a.style==='any'||b.style==='any');
const without=(a,id)=>a.filter(x=>x!==id);
const blocked=(a,b)=>a.blocked.includes(b.id)||b.blocked.includes(a.id);
const ref=p=>({id:p.id,name:p.name});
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
async function pair(tx,engine,first,second,mode,now){
 ensure(first.id!==second.id&&!blocked(first,second),'対戦相手を確認してください。');
 for(const p of [first,second]){
  ensure(!await active(tx,p.id,now),'進行中の対戦があります。');
  ensure(p.deck&&p.rules===ONLINE_COMPATIBILITY.rulesHash,'使用するデッキを選び直してください。');
 }
 const who=p=>({uid:p.id,name:p.name});
 const host=await engine.create({deck:first.deck,requestId:randomUUID()},who(first));
 await engine.join({code:host.code,deck:second.deck,requestId:randomUUID()},who(second));
 tx.write('arenaMatches/'+host.code,{mode,month:season(now),ids:[first.id,second.id],stamps:[null,null],
  expiresAt:now+ROOM_LIFETIME,settled:false});
 for(const p of [first,second]){
  delete p.deck;
  p.last=host.code;
  tx.write(playerPath(p.id),p);
 }
 return host.code;
}
async function recordScore(tx,meta,room){
 if(meta.settled||room.phase!=='finished')return;
 meta.settled=true;
 const winner=room.game.winner;
 if(meta.mode!=='ranked'||![0,1].includes(winner))return;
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
async function game(tx,engine,who,b,now){
 const code=roomCode(b.code),path='arenaMatches/'+code,meta=await tx.read(path);
 const seat=meta?.ids.indexOf(who.uid)??-1;
 ensure(seat>=0,'対戦の参加者だけが操作できます。',403);
 const other=meta.ids[1-seat];
 const me=await tx.read(playerPath(who.uid));
 if(now-me.seen>=30000){me.seen=now;tx.write(playerPath(me.id),me);}
 if(b.op==='stamp'){
  ensure(Number.isInteger(b.index)&&stamps[b.index]&&meta.expiresAt>now,'スタンプを選んでください。');
  ensure(!blocked(me,await tx.read(playerPath(other)))&&!meta.settled,'送信できません。');
  ensure(!meta.stamps[seat]||now-meta.stamps[seat].at>=5000,'次のスタンプは5秒後に送れます。');
  meta.stamps[seat]={at:now,index:b.index};
  tx.write(path,meta);
 }
 ensure(b.op==='get'||b.op==='stamp'||actions.has(b.op),'操作を確認してください。',400);
 const room=actions.has(b.op)?await engine[b.op](b,who):await engine.get(code,who);
 if(room.phase==='finished'&&!meta.settled){await recordScore(tx,meta,room);tx.write(path,meta);}
 const stamp=me.blocked.includes(other)?null:meta.stamps[1-seat];
 return {room:{...room,arena:{mode:meta.mode,month:meta.month,peer:other,
  stamp:stamp&&stamp.at+12000>now?stamp:null,change:meta.changes?.[seat]||null}}};
}

export function createArena({transaction,key,now=Date.now}){
 const identify=uid=>createHmac('sha256',Buffer.from(key,'base64')).update('decklab-player:'+uid).digest('hex').slice(0,32);
 return async function arena(b,user){
  const id=identify(user.uid),time=now(),month=season(time);
  return transaction(async tx=>{
   const engine=createDuelService({store:roomStore(tx),key,now:()=>time});
   if(b.task==='game')return game(tx,engine,{uid:id},b.command||{},time);
   const existing=await tx.read(playerPath(id));
   const me=existing||{id,name:'プレイヤー'+id.slice(-5).toUpperCase(),friends:[],incoming:[],blocked:[],seen:0};
   const path='arenaLists/queue';
   const list=(await tx.read(path))?.entries||[];
   let entries=list.filter(x=>x.until>time&&x.rules===ONLINE_COMPATIBILITY.rulesHash);
   let dirty=entries.length!==list.length;
   const ticket=entries.find(x=>x.id===id);
   const forget=player=>{entries=entries.filter(x=>x.id!==player);dirty=true;};
   let current=await active(tx,id,time);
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
    ensure(data?.ids.includes(id),'対戦した相手を確認してください。',403);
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
    current=await pair(tx,engine,peer,me,found.mode,time);
    forget(found.id);
   };
   if(['host','join','random','ranked','invite','rematch'].includes(b.task)){
    ensure(!await tx.privateMatch(user.uid),'コード対戦を終了してから参加してください。');
    ensure(!current&&!ticket,'すでに対戦中または待機中です。');
   }
   let recipe=null;
   switch(b.task){
    case 'status':break;
    case 'rename':{
     const name=typeof b.name==='string'?b.name.trim().normalize('NFKC'):'';
     ensure(/^[\p{L}\p{N}ー・_]{2,12}$/u.test(name),'名前は文字・数字・「ー・_」で2〜12文字にしてください。',400);
     me.name=name;
     if(ticket){ticket.name=name;dirty=true;}
     break;
    }
    case 'host':saveDeck();addTicket('host');break;
    case 'join':{
     saveDeck();
     await enter(entries.find(x=>x.key===b.ticket&&['host','invite','rematch'].includes(x.mode)));
     break;
    }
    case 'cancel':
     ensure(ticket&&ticket.key===b.ticket,timedOut);
     forget(id);delete me.deck;break;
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
     let peer;
     if(b.task==='rematch'){
      peer=await lastOpponent(b.code);
      const doc=await tx.read(roomPath(b.code));
      ensure(doc?.phase==='finished'&&doc.expiresAt>time,'対戦終了後に再戦を申し込めます。');
      me.deck=openRoom(doc,key).decks[doc.hostUid===id?0:1];me.rules=ONLINE_COMPATIBILITY.rulesHash;
     }else{
      peer=await readPeer(b.peer);
      ensure(me.friends.includes(peer.id),'フレンドを選んでください。');
      saveDeck();
     }
     ensure(!blocked(me,peer)&&!await active(tx,peer.id,time),'現在招待できません。');
     const reciprocal=entries.find(x=>x.id===peer.id&&x.target===id);
     if(reciprocal)await enter(reciprocal);
     else addTicket(b.task,peer.id);
     break;
    }
    case 'decline':{
     const invite=entries.find(x=>x.key===b.ticket&&x.target===id);
     ensure(invite,timedOut);
     forget(invite.id);
     const sender=await readPeer(invite.id);delete sender.deck;tx.write(playerPath(sender.id),sender);break;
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
     const peer=b.code?await lastOpponent(b.code):await readPeer(b.peer);
     const other=peer.id;
     const known=me.friends.includes(other)||me.incoming.includes(other)||me.blocked.includes(other)||
      entries.some(x=>x.id===other&&visible(x)&&['host','invite','rematch'].includes(x.mode))||
      (await tx.read('arenaLists/decks'))?.items.some(x=>x.id===other&&visible(x));
     ensure(b.code||known,'対戦した相手かフレンドを選んでください。',403);
     if(b.task==='report'){
      ensure(Number.isInteger(b.index)&&reportTypes[b.index],'通報の理由を選んでください。',400);
      const doc='arenaReports/'+id+'-'+other+'-'+Math.floor(time/86400000);
      ensure(!await tx.read(doc),'本日すでに通報を受け付けました。');
      tx.write(doc,{by:id,against:other,name:peer.name,reason:reportTypes[b.index],code:b.code||null,at:time,expiresAt:time+90*86400000});
     }else if(b.task==='block'||b.task==='remove'){
      if(b.task==='block'){
       ensure(me.blocked.length<100,'ブロックの上限に達しました。');
       if(!me.blocked.includes(other))me.blocked.push(other);
      }else ensure(me.friends.includes(other),'フレンドを確認してください。');
      for(const [p,q] of [[me,peer],[peer,me]]){
       p.friends=without(p.friends,q.id);p.incoming=without(p.incoming,q.id);
       if(entries.some(x=>x.id===p.id&&x.target===q.id)){forget(p.id);delete p.deck;}
      }
     }else if(b.task==='unblock')me.blocked=without(me.blocked,other);
     else{
      ensure(!blocked(me,peer),'申請を送れません。');
      if(b.task==='request'){
       ensure(b.code&&(await tx.read(roomPath(b.code)))?.phase==='finished','対戦終了後に申請できます。');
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
   if(ticket&&entries.includes(ticket)&&(ticket.until-time<60000||dirty)){
    ticket.until=time+ticketTTL;ticket.hidden=me.blocked;dirty=true;
   }
   if(dirty)tx.write(path,{entries});
   if(me.deck&&!entries.some(x=>x.id===id)){delete me.deck;tx.write(playerPath(id),me);}
   if(!existing||time-me.seen>=30000||b.task!=='status'){
    me.seen=time;
    tx.write(playerPath(id),me);
   }
   const own=entries.find(x=>x.id===id);
   const others=entries.filter(visible);
   const summary=x=>({key:x.key,id:x.id,name:x.name,style:x.style,mode:x.mode,format:x.format});
   const lobby={me:ref(me),month,current,waiting:own?summary(own):null,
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
     return {...ref(p),online:me.friends.includes(id)&&time-p.seen<90000};
    }));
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
  });
 };
}
