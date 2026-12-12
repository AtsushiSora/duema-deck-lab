import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyBatch,pick} from './target10000-fixture.mjs';
import {e,board,add,give,act,legal,restore,physical,has,online} from './duelist-family-fixture.mjs';
const m=verifyBatch(2806),A=m.cards[0].id,N='dm01-108',T='dm11-015';
const stay=(s,x)=>legal(s).find(a=>a.g2721StayBurst&&a.uid===x.uid);
function setup(p=0,id=A){const s=board(p);give(s,p,'mana',[]);give(s,p,'battle',[]);const x=add(s,p,'battle',id,{entered:s.turn}),pay=add(s,p,'hand',N);return {s,x,pay};}
function use(s,x,pay){e.step(s,stay(s,x));assert.equal(s.decision.task.op,'g34_StayCost2721');pick(s,pay.uid);assert.equal(s.decision,null);}
for(const p of [0,1]){
 test('Azuki Stay Burst after entry keeps physical source, discards selected hand and ramps top tapped without mana '+p,()=>{
  let {s,x,pay}=setup(p);const other=add(s,p,'hand','dm01-097'),top=s.players[p].deck[0],before=physical(s);s=restore(s);x=s.players[p].battle.find(y=>y.uid===x.uid);pay=s.players[p].hand.find(y=>y.uid===pay.uid);use(s,x,pay);
  assert.ok(has(s,p,'battle',x)&&has(s,p,'grave',pay)&&has(s,p,'hand',other)&&has(s,p,'mana',top));assert.ok(x.tapped&&s.players[p].mana[0].tapped);assert.equal(s.players[p].deck.length,29);assert.equal(s.metrics[p].played[A],1);assert.deepEqual(physical(s),before);assert.ok(!stay(s,x));
 });
 for(const face of [0,1])test('Azuki printed face '+[p,face]+' pays Nature2 and uses the correct destination and tapped ramp',()=>{
  const s=board(p);give(s,p,'mana',[N,N]);const x=add(s,p,'hand',A),top=s.players[p].deck[0],before=physical(s);act(s,'play',a=>a.uid===x.uid&&(a.face||0)===face&&!a.alternative);assert.equal(s.decision,null);assert.ok(has(s,p,face?'grave':'battle',x));assert.equal(s.players[p].mana.filter(x=>x.tapped).length,face?3:2);assert.equal(has(s,p,'mana',top),face===1);assert.deepEqual(physical(s),before);
 });
 test('Azuki cost cancellation spends neither tap nor discard '+p,()=>{const {s,x,pay}=setup(p);e.step(s,stay(s,x));pick(s,null);assert.equal(x.tapped,false);assert.ok(has(s,p,'hand',pay));assert.equal(s.players[p].mana.length,0);});
 test('Azuki can activate again after untapping during the same main step '+p,()=>{const {s,x,pay}=setup(p);const next=add(s,p,'hand',N);use(s,x,pay);x.tapped=false;use(s,x,next);assert.equal(s.players[p].mana.length,2);assert.ok(x.tapped);assert.equal(s.metrics[p].played[A],2);});
 test('Azuki authority projects only the acting account choices and resumes exact discard/ramp state '+p,async()=>{
  const {s,x,pay}=setup(p),top=s.players[p].deck[0],before=physical(s),link=await online(s,2806);await link.move(stay(link.get(),x));assert.equal(link.get().decision.player,p);const a=legal(link.get()).find(a=>link.get().decision.choices[a.choice]?.value?.uid===pay.uid);await link.move(a);const z=restore(link.get());assert.ok(has(z,p,'grave',pay)&&has(z,p,'battle',x)&&has(z,p,'mana',top));assert.equal(z.players[p].battle[0].tapped,true);assert.deepEqual(physical(z),before);
 });
 for(const mode of ['attack','charge','otherTurn','tapped','emptyHand','ignored','sealed'])test('Azuki never offers unpaid Stay Burst under '+[p,mode],()=>{const {s,x}=setup(p);if(['attack','charge'].includes(mode))s.phase=mode;if(mode==='otherTurn')s.active=1-p;if(mode==='tapped')x.tapped=true;if(mode==='emptyHand')give(s,p,'hand',[]);if(mode==='ignored')x.g35Ignored=s.turn;if(mode==='sealed')x.sealed=true;assert.ok(!stay(s,x));});
 for(const id of [A,'dm26rp4-012','dm26rp4-013','dm26rp4-017','dm26rp4-018','dm26rp4-019'])test('Talisman tap-icon lock does not remove a fresh main-step Stay Burst '+[p,id],()=>{const {s,x}=setup(p,id);add(s,1-p,'battle',T);assert.ok(stay(s,x));s.phase='attack';assert.ok(!stay(s,x));});
 test('G-strike attack prohibition does not prevent main-step Stay Burst '+p,()=>{const {s,x,pay}=setup(p);(s.extLimits??=[]).push({kind:'attack',reason:'gStrike',player:p,uid:x.uid,incarnation:x.incarnation||0,expires:'end',who:s.active});assert.equal(e.attackLocked(s,p,x),true);assert.ok(stay(s,x));use(s,x,pay);assert.equal(s.players[p].mana.length,1);});
 test('Talisman still rejects genuine tap-icon ability while allowing Stay Burst main ability '+p,()=>{const {s,x}=setup(p);add(s,p,'battle',T);const tap=add(s,p,'battle','dm06-003',{entered:0});assert.ok(stay(s,x));s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='tapAbility'&&a.uid===tap.uid));});
}
