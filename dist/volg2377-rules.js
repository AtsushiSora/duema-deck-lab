import {gameOutcome} from './game-outcome.js';
// Mill one physical card at a time, resuming safely after loss/replacement choices.
export function createVolg2377(api){const ops=new Set(['g34_VolgPlayer2377','g34_VolgStep2377','g34_VolgAfter2377']);return{run(s,t){if(!ops.has(t.op))return false;const owner=t.owner;
 if(t.op==='g34_VolgPlayer2377')api.choice(s,t,'クリーチャーが2体出るまで墓地に置くプレイヤーを選ぶ',[api.opt('自分',t.p,0),api.opt('相手',1-t.p,10)]);
 else if(t.op==='g34_VolgStep2377'){
  const own=s.players[owner],held=new Set(Object.entries(own).filter(([k,v])=>Array.isArray(v)&&/Protected$|Reveals$/.test(k)).flatMap(([,v])=>v)),top=own.deck.find(x=>!held.has(x.uid));
  if(!top||api.deckLocked(s,owner)){api.deckCheck(s,owner);return true;}
  api.put(s,{...t,op:'g34_VolgAfter2377',uid2377:top.uid,serial2377:top.zoneSerial||0,creature2377:api.faces(api.card(top)).some(c=>c.type==='creature')});
  api.mill(s,owner,1,{together:true});
 }else if(!gameOutcome(s)&&!s.players[owner].deck.some(x=>x.uid===t.uid2377&&(x.zoneSerial||0)===t.serial2377)){
  const found=(t.found||0)+Number(t.creature2377);if(found<2)api.put(s,{...t,op:'g34_VolgStep2377',found});
 }
 return true;
 },chosen(s,t,v){if(t.op!=='g34_VolgPlayer2377')return false;if(v===0||v===1)api.put(s,{...t,op:'g34_VolgStep2377',owner:v,found:0});return true;}};}
