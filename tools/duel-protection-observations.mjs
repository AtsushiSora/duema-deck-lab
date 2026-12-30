import assert from 'node:assert/strict';
import {departure,protectedFromLeaving} from './duel-resolution-observations.mjs';

const ids=xs=>xs.map(x=>x.uid);
const layers=x=>[x.uid,x.cardId,x.incarnation,x.zoneSerial,(x.under??[]).map(layers),(x.godLinks??[]).map(layers)];
const destinations={
 s6Bounce:'hand',elementBounce:'hand',bounceAny:'hand',g10_Bounce:'hand',g41_Water:'hand',
 g17_LakeBounce:'hand',g4_Airvo:'hand',s6OniBounce:'hand',g48_MercuryBounce:'hand',
 shieldCreature:'shields',g10_Shield:'shields',g1_Sky:'mana',
 destroyPower:'grave',destroyCost:'grave',g33_Destroy:'grave',g40_SonkunTarget:'grave',
 g80_Genji:'grave',g5DestroyElement:'grave',g37EnemyDestroy:'grave',g24_EnemySacrifice:'grave',g44_SchoolOpponent:'grave'
};

// Derive protection from the position before the choice. A target still on
// the field after the move is not, by itself, evidence that it was protected.
function stays(s,i,x,actor,e){
 if(x.sealed||x.faceDown)return false;
 const c=e.effectiveCard(x,s),own=s.players[i];
 const minimum=c.g619Stay?.g2613FaceUpShieldCards;
 return protectedFromLeaving(s,i,x,e)||x.g19Protected||
  actor===1-i&&s.g26Extreme?.[i]&&e.isCreature(s,x)||
  c.g34Role==='perfect'&&e.power(x,false,s)>0||
  c.g32Complex&&(x.under?.length??0)<8&&!x.under?.some(y=>y.under?.length)||
  minimum>0&&own.shields.flatMap(y=>[y,...(y.shieldStack??[])]).filter(y=>y.faceUp).length>=minimum;
}
export function protectionExpectation(s,a,e){
 const d=s.decision,t=d?.task,op=t?.op,p=a.player,v=d?.choices?.[a.choice]?.value,start=s.log.length;
 const logged=(type,player,cardId)=>s.log.slice(start).some(x=>x.type===type&&x.player===player&&x.cardId===cardId);
 if(d?.type==='everShields'&&a.kind==='everShield'&&d.chosen.length===1){
  const pair=[...d.chosen,a.shield],own=s.players[p],top=own.battle.find(x=>x.uid===d.uid);
  if(!top||!pair.every(id=>own.shields.some(x=>x.uid===id&&!x.shieldStack?.length)))return;
  if(s.leaving?.rows.some(x=>x.uid===d.uid&&x.exchange))return;
  const original=layers(top);
  assert.notEqual(pair[0],pair[1]);
  return ()=>{
   if(!logged('everSaver',p,top.cardId))return false;
   const current=s.players[p].battle.find(x=>x.uid===d.uid);
   if(current)assert.deepEqual(layers(current),original);
   else{
    assert.ok(logged('leave',p,top.cardId));
    assert.ok(s.players[p].grave.some(x=>x.uid===d.uid));
   }
   for(const id of pair){
    assert.ok(!s.players[p].shields.some(x=>x.uid===id));
    assert.ok(s.players[p].hand.some(x=>x.uid===id));
    const queue=s.triggers;
    const eligible=Array.isArray(queue)?queue:[...(queue?.declared??[]),...(queue?.undeclared??[])];
    assert.ok(!eligible.some(x=>(x.uid??x)===id)&&!queue?.eligibleFaces?.[id]);
   }
  };
 }
 if(op==='s6Charon'&&a.kind==='extended'&&[0,1].includes(v)){
  const hand=ids(s.players[v].hand),shields=ids(s.players[v].shields);
  if(!hand.length&&!shields.length)return;
  const list=hand.length?hand:shields;
  return ()=>{
   assert.ok(logged('charonTarget',p,t.source));
   const next=s.decision?.task;
   assert.equal(next?.op,hand.length?'s6HandOrder':'s6ShieldOrder');
   assert.equal(next.p,v);
   assert.equal(next.source,t.source);
   assert.equal(next.count,list.length);
   assert.deepEqual(next.uids,list);
   assert.deepEqual(ids(s.players[v].hand),hand);
   assert.deepEqual(ids(s.players[v].shields),shields);
  };
 }
 // Entry watchers resolve after a successful exchange/evolution. Verify both
 // moves in order instead of inferring a failed exchange from the final field.
 if(op==='revResolve'||op==='g15_Deploy'||op==='g50_JoEvolve'||op==='g23_Invade'){
  const q=1-p,own=s.players[p],rev=op==='revResolve';
  const base=op==='g50_JoEvolve'?t.uid:op==='g23_Invade'?s.attack?.attacker:v;
  const uid=op==='g50_JoEvolve'?v:t.uid;
  const x=own.battle.find(y=>y.uid===base),y=own.hand.find(z=>z.uid===uid);
  if(!x||!y||rev&&s.attack?.attacker!==base||op==='g23_Invade'&&v!==true)return;
  const c=e.card(y),watchers=s.players[q].battle.filter(z=>!z.sealed&&!z.faceDown).map(z=>e.effectiveCard(z,s));
  const bounce=watchers.some(z=>z.g1112UnpaidBounce==='mandatoryEitherTurn');
  const destroy=rev&&watchers.some(z=>z.g403Bloom&&(s.active===p||z.g403Bloom==='eitherTurn'));
  const bottom=c.cost>own.mana.length&&watchers.some(z=>z.recommendRole==='mixel');
  if([bounce,destroy,bottom].filter(Boolean).length!==1||!rev&&!c.starEvolution)return;
  const dest=bounce?'hand':destroy?'grave':'deck',baseId=x.cardId;
  return ()=>{
   const after=s.players[p],events=s.log.slice(start).filter(z=>z.player===p);
   const first=events.findIndex(z=>z.type===(rev?'leave':'evolve')&&z.cardId===(rev?baseId:y.cardId));
   if(first<0||!events.slice(first+1).some(z=>z.type===(rev?'leave':'reconstruct')&&z.cardId===y.cardId))return false;
   assert.equal(after[rev?'hand':'battle'].find(z=>z.uid===base)?.cardId,baseId);
   assert.equal(after[dest].find(z=>z.uid===uid)?.cardId,y.cardId);
   if(bottom)assert.equal(after.deck.at(-1)?.uid,uid);
   assert.ok(!after.battle.some(z=>z.uid===uid));
   if(rev)assert.ok(!s.attack);
  };
 }
 let id=v?.uid??v,to=destinations[op],i=v?.p??v?.player;
 if(a.kind==='effect'&&a.targets?.length===1){
  const target=a.targets[0];
  if(target.topUid&&target.topUid!==target.uid)return;
  id=target.uid;i=target.player;
  to=({destroyBattleCard3:'grave',destroy:'grave',manaRemoval:'mana',bounce:'hand'})[d.effect];
 }else if(a.kind==='extended'&&t){
  if(op==='g34_Target'||op==='g34_Select'&&t.origin==='battle'&&!t.selected?.length)to=t.to;
  if(op==='s6OniBounce'&&v===true){id=t.uid;i=t.owner;}
  if(op==='g48_MercuryBounce'&&t.selected?.length!==1)return;
 }else return;
 if(!['hand','grave','mana','shields','deck'].includes(to)||typeof id!=='string')return;
 i??=s.players.findIndex(y=>y.battle.some(x=>x.uid===id));
 const find=()=>s.players[i]?.battle.find(x=>x.uid===id);
 const x=find();
 if(!x||x.faceDown||x.sealed)return;
 const actor=t?.controller??p;
 const stay=stays(s,i,x,actor,e),original=layers(x);
 const other=op==='g48_MercuryBounce'?departure(s,i,t.selected[0],'hand'):null;
 if(op==='g48_MercuryBounce'&&!other)return;
 if(stay&&!(op==='g34_Select'&&t.n!==1))return ()=>{
  assert.ok(find(),'protected target left');
  assert.deepEqual(layers(find()),original);
  assert.ok(!s.players[i][to].some(y=>y.uid===id));
  assert.ok(!s.leaving?.rows.some(y=>y.uid===id));
  assert.ok(s.decision!==d);
  other?.();
 };
 if(op==='shieldCreature'&&e.effectiveCard(x,s).g34Omega&&!x.under?.length&&(x.cardOwner??i)===i){
  return ()=>{
   if(!logged('leave',i,x.cardId))return false;
   assert.ok(!find());
   assert.equal(s.players[i].hand.find(z=>z.uid===id)?.cardId,x.cardId);
  };
 }
 const replacement=x.exLifeShieldUid?'exLifeReplace':e.effectiveCard(x,s).gNeo&&x.under?.length?'gNeoReplace':null;
 if(!replacement)return;
 const check=departure(s,i,id,to);
 return ()=>{
  if(!logged(replacement,i,x.cardId))return false;
  assert.ok(find());
  check();
  other?.();
 };
}
