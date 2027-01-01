import assert from 'node:assert/strict';
import {availableTop,departure} from './duel-resolution-observations.mjs';

const ids=xs=>xs.map(x=>x.uid);
const stacked=(x,uid)=>x.uid===uid||x.under?.some(y=>stacked(y,uid));
const fingerprint=x=>[x.uid,x.cardId,x.incarnation,x.zoneSerial,(x.under||[]).map(fingerprint)];

// Follow the selected physical object through replacement effects and
// interrupted actions. Unsupported transitions still go to the normal checks.
export function fieldExpectation(s,a,e){
 const d=s.decision,t=d?.task??{},op=t.op,p=a.player,q=1-p,v=d?.choices?.[a.choice]?.value;
 const zone=(z,i=p)=>s.players[i][z],find=(z,id,i=p)=>zone(z,i).find(x=>x.uid===id);
 const start=s.log.length,live=(i,pred)=>zone('battle',i).some(x=>!x.faceDown&&!x.sealed&&pred(e.effectiveCard(x,s),x));
 const event=(kind,id)=>s.log.slice(start).some(x=>x.type===kind&&(!id||x.cardId===id));
 const next=()=>s.decision?.task??{};
 const unchanged=(id,i=p)=>{
  const old=fingerprint(find('battle',id,i));
  return ()=>assert.deepEqual(fingerprint(find('battle',id,i)),old);
 };
 const move=(from,to,id,i=p)=>{
  const card=find(from,id,i)?.cardId;assert.ok(card);
  return ()=>{assert.ok(!find(from,id,i));assert.equal(find(to,id,i)?.cardId,card);};
 };
 if(a.kind==='breakShields'&&a.shields?.length&&s.breakContext?.source==='dm24rp2-S02'&&d?.defender===q){
  const original=ids(zone('shields',q)),selected=a.shields.slice();
  return ()=>{
   if(next().op!=='g19Shield')return false;
   const pending=s.extTasks.find(x=>x.op==='g19BeforeCommit');
   assert.equal(pending.defender,q);assert.equal(pending.p,p);
   assert.deepEqual(pending.uids,selected);assert.deepEqual(s.breakContext.g2457PendingUids,selected);
   assert.deepEqual(ids(zone('shields',q)),original);assert.ok(selected.every(id=>original.includes(id)));
  };
 }
 if(a.kind==='play'&&a.cardId==='dm27-s03'&&find('hand',a.uid)){
  const before=ids(zone('battle')),mana=ids(zone('mana').filter(x=>x.tapped));
  return ()=>{
   if(next().op!=='g31_Bases')return false;
   assert.equal(next().uid,a.uid);assert.equal(next().source,a.cardId);
   assert.deepEqual(next().selected,[]);assert.ok(find('hand',a.uid));
   assert.deepEqual(ids(zone('battle')),before);assert.deepEqual(ids(zone('mana').filter(x=>x.tapped)),mana);
  };
 }
 if(!op)return;
 if(op==='g31_Bases'&&t.source==='dm27-s03'&&t.mode==='cast'&&find('battle',v)&&find('hand',t.uid)){
  const expected=[...t.selected,v],cost=e.card(t.source).cost;
  const ready=()=>zone('mana').filter(x=>!x.tapped).length,old=ready();
  return ()=>{
   assert.equal(new Set(expected).size,expected.length);
   if(expected.length===1){
    assert.equal(next().op,op);assert.equal(next().uid,t.uid);assert.deepEqual(next().selected,expected);
    assert.ok(find('battle',v)&&find('hand',t.uid));assert.equal(ready(),old);
   }else{
    if(!event('evolve'))return false;
    assert.equal(expected.length,2);assert.ok(!find('hand',t.uid));
    assert.deepEqual(ids(find('battle',t.uid).under),expected);
    assert.ok(expected.every(id=>!find('battle',id)));assert.equal(old-ready(),cost);
   }
  };
 }
 if(op==='g31_Reduce'&&t.source==='dm23rp2-OR02'&&t.args[8]==='abyssRush'&&v===4){
  const id=t.args[0],arrives=move('grave','battle',id),mana=()=>zone('mana').filter(x=>x.tapped).length,before=mana();
  return ()=>{
   if(next().op!=='g13_Sis')return false;
   arrives();assert.ok(event('play',t.source));assert.equal(next().uid,id);assert.equal(mana()-before,1);
  };
 }
 if(op==='g49_InterviewTargets'&&v===null&&t.selected.length){
  const moves=t.selected.map(id=>departure(s,q,id,'grave'));
  return ()=>{
   if(next().op!=='g49_Deploy')return false;
   assert.equal(next().source,t.source);assert.deepEqual(next().selected,t.selected);
   for(const verify of moves)verify();
  };
 }
 if(op==='g49_HumptyCost'&&t.owner===p&&t.actor===q&&t.discardedCosts.includes(v)&&
    !zone('battle').some(x=>e.isCreature(s,x)&&e.effectiveCard(x,s).cost===v)){
  const board=zone('battle').map(fingerprint);
  return ()=>{assert.notEqual(next().op,'g49_HumptyDestroy');assert.deepEqual(zone('battle').map(fingerprint),board);};
 }
 if(op==='g34_Target'&&t.g2185Funky&&v?.uid){
  const target=find('battle',v.uid,v.p),owner=target?.cardOwner??v.p;
  if(!target||owner!==v.p||zone('deck',owner).length<2)return;
  const limit=e.effectiveCard(target,s).cost,leaves=departure(s,owner,v.uid,'deck');
  const draw=move('deck','hand',availableTop(s.players[owner],1)[0],owner);
  return ()=>{
   if(next().op!=='g34_Select'||!next().deploy)return false;
   leaves();draw();assert.equal(next().p,owner);assert.equal(next().origin,'hand');
   assert.equal(next().filter.max,limit);assert.equal(next().n,1);
   if(!find('battle',v.uid,owner))assert.equal(zone('deck',owner).at(-1).uid,v.uid);
  };
 }
 if(op==='g35_Custom'&&t.name==='copyEntry'&&v===0&&find('battle',t.uid)){
  const same=unchanged(t.uid);
  if(t.copy==='dmrp04s-s01')return ()=>{
   assert.equal(next().op,'g34_Target');assert.ok(next().g2185Funky);
   assert.equal(next().source,'ability-copy:'+t.copy+':'+t.source);assert.equal(next().uid,t.uid);same();
  };
  if(e.card(t.copy)?.effect==='fightOptional'&&!zone('battle',q).length)return ()=>{
   same();assert.ok(!event('battle'));assert.notEqual(next().op,'fight');
  };
 }
 if(op==='g15_PeaceElement'&&s.active===p&&find('battle',v)&&live(q,c=>c.g39Fuujin)){
  const same=unchanged(v),shields=ids(zone('shields'));
  return ()=>{same();assert.deepEqual(ids(zone('shields')),shields);};
 }
 if(op==='g5Courage'&&v===1&&live(q,c=>c.g40Fiona)){
  const small=zone('battle',q).filter(x=>e.isCreature(s,x)&&e.power(x,false,s)<=2000);
  if(small.length&&small.every(x=>String(e.card(x).race).includes('ドリームメイト')&&!e.card(x).g40Fiona)){
   const keep=small.map(x=>unchanged(x.uid,q));
   return ()=>{assert.notEqual(next().op,'destroyPower');keep.forEach(fn=>fn());};
  }
 }
 if(op==='g23_Gareck'&&v==='revive'&&s.players[p].enteredThisTurn>=2&&live(q,c=>c.g39Clinn)){
  const grave=ids(zone('grave')),board=ids(zone('battle'));
  return ()=>{
   assert.deepEqual(ids(zone('battle')),board);assert.ok(grave.every(id=>find('grave',id)));
   if(t.n>1){assert.equal(next().op,op);assert.equal(next().n,t.n-1);assert.equal(next().uid,t.uid);}
   else assert.ok(![op,'revive'].includes(next().op));
  };
 }
 if(op==='g9Bounce'&&t.selected?.length&&find('battle',v,q)){
  const x=find('battle',v,q);
  if(e.card(x).g32Complex&&(x.under?.length??0)<8){
   const same=unchanged(v,q),moves=t.selected.map(id=>departure(s,q,id,'hand'));
   return ()=>{if(next().op===op)return false;same();moves.forEach(fn=>fn());};
  }
 }
 if(op==='g26_End'&&v&&live(q,c=>c.deckRedirect)&&zone('deck').length>2){
  const moves=availableTop(s.players[p],2).map(id=>move('deck','grave',id));
  return ()=>{moves.forEach(fn=>fn());};
 }
 if(op==='g15_Song'&&v===p&&live(q,c=>c.g44Apul)&&zone('deck').length>2){
  const grave=ids(zone('grave')),draws=availableTop(s.players[p],2).map(id=>move('deck','hand',id));
  return ()=>{assert.ok(grave.every(id=>find('grave',id)));draws.forEach(fn=>fn());};
 }
 if(op==='optionalDrawOne'&&v===null&&zone('deck').length===1&&s.pendingEffects.some(x=>x.source==='dm26rp4-058')){
  const draws=move('deck','hand',zone('deck')[0].uid);
  return ()=>{
   if(next().op!=='g12Loss')return false;
   draws();assert.equal(s.lossEvent.loser,p);assert.equal(s.lossEvent.condition,'deck');
   assert.equal(zone('deck').length,0);assert.equal(s.extTasks[0].op,'g34_Discard');
  };
 }
 if(op==='g4_Declare'&&v&&t.remaining?.length===1&&t.follow?.[0]?.source==='dmbd08-b-004'&&zone('deck').length>1){
  const {origin,uid,serial}=t.remaining[0],draw=move('deck','hand',availableTop(s.players[p],1)[0]);
  if(find(origin,uid)?.zoneSerial===serial)return ()=>{
   if(!event('draw'))return false;
   const spell=t.follow[0].uid;
   assert.ok(event('mugenDeclare',t.source));draw();
   if(next().op==='g4_Store'){
    // The owner can still put the resolved spell under a field. At
    // this point both the spell and the declared gate must be pending.
    assert.equal(next().uid,spell);
    assert.ok(s.extSpells.some(f=>f.inst.uid===spell&&f.owner===p));
    assert.ok(s.pendingEffects.some(x=>x.task?.op==='g4_Gate'&&x.uid===uid&&x.task.serial===serial));
   }else{
    assert.ok(find('grave',spell));
    if(next().op==='g4_Gate')assert.equal(next().uid,uid);
   }
  };
 }
 if(op==='g5Dolsuzaku'&&v?.origin==='grave'&&t.selected?.length===1&&t.selected[0].origin==='hand'&&live(q,c=>c.id==='dmrp17-025')){
  const first=move('hand','battle',t.selected[0].uid),second=move('grave','mana',v.uid);
  return ()=>{
   if(!event('entryReplace'))return false;
   first();second();assert.ok(event('extraTurn'));assert.equal(s.log.slice(start).filter(x=>x.type==='gaiaSummon').length,2);
  };
 }
 if(['g3_Fight','g10_Fight','g50_Battle'].includes(op)&&find('battle',v,q)){
  const target=find('battle',v,q),same=unchanged(v,q);
  if(e.card(target).g49Balpia||zone('shields',q).length>=7&&live(q,(c,x)=>c.engelsProtect&&x.hyperActive)){
   return ()=>{assert.ok(event('battle'));same();};
  }
  const top=zone('battle').find(x=>stacked(x,t.uid));
  if(op==='g50_Battle'&&top&&top.uid!==t.uid&&e.power(top,false,s)>e.power(target,false,s)){
   const dies=departure(s,q,v,'grave');
   return ()=>{
    if(event('reconstruct'))return false;
    assert.ok(event('battle'));dies();assert.ok(find('battle',top.uid));
   };
  }
 }
}
