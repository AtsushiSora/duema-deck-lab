import assert from 'node:assert/strict';
import {availableTop,departure} from './duel-resolution-observations.mjs';

const ids=xs=>xs.map(x=>x.uid);
const live=x=>!x.faceDown&&!x.sealed;

// Check the chosen physical cards, even when a replacement or a second
// selection prevents the usual immediate move. Defer all other variants.
export function multistepExpectation(s,a,e){
 const d=s.decision,t=d?.task;
 if(!t||a.kind!=='extended')return;
 const {op,p,source}=t,q=1-p,v=d.choices[a.choice]?.value;
 const zone=(z,i=p)=>s.players[i][z]??[];
 const at=(z,id,i=p)=>zone(z,i).find(x=>x.uid===id);
 const log=s.log.length;
 const event=(kind,i=p)=>s.log.slice(log).some(x=>x.type===kind&&x.player===i);
 const follow=(name,i=p)=>{
  const n=s.decision?.task;
  assert.equal(n?.op,name);
  assert.equal(n.p,i);
  assert.equal(n.source,source);
  return n;
 };
 const unchanged=(z,i=p)=>{
  const before=ids(zone(z,i));
  return ()=>assert.deepEqual(ids(zone(z,i)),before);
 };
 const move=(from,to,id,i=p)=>{
  const original=at(from,id,i)?.cardId;
  assert.ok(original,'missing '+from+' card');
  return ()=>{
   assert.ok(!at(from,id,i));
   assert.equal(at(to,id,i)?.cardId,original);
  };
 };
 if(op==='g34_ExtremeMetalMana2642'&&v?.player===q){
  const mana=at('mana',v.uid,q);
  assert.equal(mana?.zoneSerial??0,v.serial);
  const ref={...v},same=unchanged('mana',q);
  if(!zone('battle',q).some(x=>live(x)&&!e.isCreature(s,x)))return;
  return ()=>{
   same();
   assert.deepEqual(follow('g34_ExtremeMetalBattle2642').mana,ref);
  };
 }
 if(op==='g34_ExtremeMetalBattle2642'&&t.mana?.player===q&&v?.player===q&&at('battle',v.uid,q)){
  const mana=move('mana','grave',t.mana.uid,q),field=move('battle','grave',v.uid,q);
  assert.equal(at('mana',t.mana.uid,q).zoneSerial??0,t.mana.serial);
  return ()=>{
   if(s.leaving)return false;
   mana();field();
  };
 }
 if(op==='g17_Mekraid'&&v?.uid&&t.uids?.includes(v.uid)&&at('deck',v.uid)){
  const {uid,face}=v,deck=unchanged('deck');
  return ()=>{
   if(s.decision?.task?.op!=='g17_MekUse')return false;
   const n=follow('g17_MekUse');
   assert.equal(n.uid,uid);
   assert.equal(n.face,face);
   deck();
  };
 }
 if(op==='g7Held'&&typeof v==='string'&&at('g7Holding',t.uid)&&at('battle',v)){
  const held=move('g7Holding','g31Holding',t.uid),cardId=at('g7Holding',t.uid).cardId;
  return ()=>{
   const n=s.decision?.task;
   if(n?.op!=='g31_Bases')return false;
   held();
   assert.equal(n.source,cardId);
   assert.equal(n.uid,t.uid);
   assert.equal(n.p,p);
   assert.equal(n.options.origin,'deck');
   assert.deepEqual(n.selected,[v]);
   assert.ok(at('battle',v));
  };
 }
 if(op==='g41_Charge'&&source==='dm26rp2-010'){
  if(v===null){
   const checks=[unchanged('deck'),unchanged('hand'),unchanged('hand',q),unchanged('shields')];
   return ()=>{
    for(const check of checks)check();
    assert.ok(!event('draw')&&!event('shieldAdd')&&!event('discard',q));
   };
  }
  if(Array.isArray(v)&&v.includes('光')&&v.every(x=>['光','闇'].includes(x))&&zone('deck').length){
   const dark=v.includes('闇')&&zone('hand',q).length;
   const add=move('deck','shields',availableTop(s.players[p],1)[0]);
   return ()=>{
    add();assert.ok(event('shieldAdd'));
    if(dark){
     const n=follow('discard',q);
     assert.equal(n.causedBy,p);assert.equal(n.n,1);
    }
   };
  }
 }
 if(op==='g35_Custom'&&t.name==='alternative'&&v===null&&t.role==='fuji'&&at('hand',t.uid)?.cardId===source){
  assert.deepEqual(t.rows.map(x=>x.uid),t.selected);
  assert.ok(t.rows.reduce((n,r)=>n+r.cost,0)>=7);
  const returns=t.selected.map(id=>departure(s,p,id,'hand'));
  const own=s.players[p],entered=own.enteredThisTurn||0;
  const capped=(own.entryLimitThisTurn&&entered>=1)||entered>=2&&zone('battle',q).some(x=>live(x)&&e.isCreature(s,x)&&(e.effectiveCard(x,s).g39Clinn||e.effectiveCard(x,s).g616EntryLimit==='eachTurn'));
  const entry=move('hand','battle',t.uid),mana=move('hand','mana',t.uid);
  return ()=>{
   if(s.leaving)return false;
   for(const check of returns)check();
   if(capped)assert.equal(at('hand',t.uid)?.cardId,source);
   else if(event('entryReplace')&&at('mana',t.uid))mana();
   else entry();
  };
 }
 if(op==='g26_Ever'&&typeof v==='string'&&at('battle',v,q)){
  const check=departure(s,q,v,'shields');
  return ()=>{
   if(s.decision?.task?.op!=='g26_TopShield')return false;
   const n=follow('g26_TopShield');
   assert.equal(n.owner,q);assert.equal(n.target,v);
   assert.ok(!at('shields',v,q)&&at('battle',v,q));
   check();
  };
 }
 if(op==='g44_SchoolSelect'&&t.selected?.length===1&&t.n===2&&
    at('battle',t.selected[0])?.cardId==='dm23rp4-S02'&&at('battle',v)){
  const key=t.selected[0],x=at('battle',key);
  if((x.under?.length||0)>=8||x.sealed||x.faceDown)return;
  const layers=ids(x.under||[]),generation=x.incarnation,other=move('battle','grave',v);
  return ()=>{
   const kept=at('battle',key);
   assert.equal(kept?.incarnation,generation);
   assert.deepEqual(ids(kept.under||[]),layers);
   other();
  };
 }
 if(op==='g34_Target'&&v?.uid&&v.p===q&&t.to==='grave'){
  const x=at('battle',v.uid,q);
  if(x&&e.card(x).death==='hand')return move('battle','hand',v.uid,q);
  if(x?.g19Protected){
   const gen=x.incarnation,under=ids(x.under||[]);
   return ()=>{
    const stay=at('battle',v.uid,q);
    assert.ok(stay&&stay.incarnation===gen);
    assert.deepEqual(ids(stay.under||[]),under);
    assert.ok(!at('grave',v.uid,q));
   };
  }
 }
 if(!['modes','s6Modes','g9FireModes'].includes(op)||t.remaining!==1||t.selected.some(n=>n!==v))return;
 if(t.family==='serpent'&&v===0&&zone('deck').length===1){
  const last=move('deck','hand',zone('deck')[0].uid);
  return ()=>{
   if(s.winner!==q)return false;
   last();assert.ok(event('draw'));assert.match(s.reason,/山札/);
  };
 }
 const enemy=zone('battle',q).filter(x=>live(x)&&e.isCreature(s,x));
 const noTarget=enemy.every(x=>x.justDiverActive||e.effectiveCard(x,s).untargetable);
 const costs={ater:4,darkness:4,icicle:2};
 const origin=t.family==='icicle'||op==='g9FireModes'?'hand':'grave';
 const deploy=t.family==='ater'&&v===2||t.family==='darkness'&&v===1||op==='g9FireModes'&&v===0||t.family==='icicle'&&v===2;
 if(deploy){
  const max=costs[t.family]??3;
  const pool=zone(origin).filter(x=>{
   const c=e.card(x);
   return (c.type==='creature'||t.family==='icicle'&&c.type!=='spell')&&Number(c.cost)<=max;
  });
  const lock=s.extLimits?.find(l=>l.kind==='entryPower'&&l.active!==false&&l.player===p);
  if(pool.length&&(!lock||pool.some(x=>e.card(x).type!=='creature'||!(Number(e.card(x).power)<=lock.max))))return;
  const battle=unchanged('battle'),keys=ids(pool);
  return ()=>{
   battle();
   for(const id of keys)assert.ok(at(origin,id));
   assert.ok(!s.decision?.task||s.decision.task.source!==source);
   assert.ok(!event('play')&&!event('gaiaSummon'));
  };
 }
 if(noTarget&&(t.family==='ater'&&v===0||t.family==='fumi'&&v===1||t.family==='icicle'&&v===0||t.family==='darkness'&&v===2)){
  const before=structuredClone(zone('battle',q)),limits=structuredClone(s.extLimits);
  return ()=>{
   assert.deepEqual(zone('battle',q),before);
   assert.deepEqual(s.extLimits,limits);
   assert.notEqual(s.decision?.task?.source,source);
  };
 }
 if(t.family==='darkness'&&v===0&&!zone('hand',q).length){
  const grave=unchanged('grave',q);
  return ()=>{
   grave();assert.equal(zone('hand',q).length,0);assert.ok(!event('discard',q));
   assert.notEqual(s.decision?.task?.source,source);
  };
 }
}
