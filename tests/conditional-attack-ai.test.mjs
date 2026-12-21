import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,inst,data,act,drain} from './target-fixture.mjs';
import {projectRoom} from '../server/duel-core.mjs';

// Explicit printed thresholds, independent of the rules on the runtime cards.
// Each case changes one prerequisite, keeping the attacker ready in both states.
const simple='dm01-108',fire='dmx22b-006',water='dmr05-079',dark='dm22-044';
const profiles=[{uid:'a',name:'A'},{uid:'b',name:'B'}];
const cases={
 'dmrp22-068':f=>{if(f.ok)f.ally('dm25rp4-013');},
 'dm05-045 dm05-012':f=>give(f.s,1-f.p,'shields',f.ok?[simple]:[]),
 'dmr16g-025':f=>give(f.s,f.p,'grave',[simple,simple,simple,simple,f.ok?water:'dm01-040']),
 'promoy23-spd1102 dmrp04s-048':f=>{
  f.ally(simple);if(f.id==='promoy23-spd1102')f.ally(simple);f.ally(simple).tapped=f.ok;
 },
 'dmex14-096':f=>{f.own.mana[0].tapped=!f.ok;},
 'dm24rp4-061':f=>f.ally(f.ok?fire:'dmx22b-005'),
 'dm25rp4-046':f=>{const gg=f.ally('dm25rp3-S09');if(f.ok)gg.under=[inst(fire)];},
 'dm23ex3-068':f=>{f.own.mana[0].faceDown=true;f.own.mana[1].faceDown=f.ok;},
 'dmrp06-050 dmrp14-041':f=>{if(!f.ok)f.own.hand.push(inst(simple));},
 'dmrp20-045':f=>f.ally(f.ok?'dm23ex2-016':fire),
 'dmrp16-084':f=>f.ally(f.ok?fire:water),
 'dmrp02-066 dmrp08-039':f=>{if(f.ok)f.x.under=[inst(f.id==='dmrp02-066'?water:dark)];},
 'dmrp14-s04 dmsd03-007 dmrp14-089 dm26rp2-069 dmrp08-023 dmrp21-067 dm20-050':f=>{
  const event=(x,color)=>({p:f.p,refs:[x.uid+'@0'],g1699Colors:[color]});
  const a=event(f.ally(fire),'火'),b=event(f.ally(water),'水');
  let events=[f.ok?a:event(f.x,'火')];
  if(f.id==='dmrp08-023')events=[a,f.ok?b:a];
  if(f.id==='dmrp21-067')events=[f.ok?a:b];
  if(f.id==='dm20-050')events=[f.ok?{...event(f.ally('dm20-028'),'闇'),tyrannoDrake925:true}:a];
  f.s.g481Attackers={turn:f.s.turn,events};
 },
 'dm24rp3-070':f=>{f.ally(fire);f.ally(f.ok?'dmx22b-005':fire);},
 'dmrp11-095':f=>{f.own.enteredThisTurn=f.ok?2:1;},
 'dmrp01-054':f=>f.ally(f.ok?'dmx22b-012':'dmx22b-011'),
 'dm13-045':f=>{f.enemy().tapped=f.ok;},
 'dmrp08-069 dm24rp4-023 dmsd11-008':f=>{f.s.g37Spells=[null,null];f.s.g37Spells[f.p]={turn:f.turn,n:1};},
 'dm26rp2-060':f=>{f.own.drawsThisTurn=f.ok?2:1;},
 'dm26rp2-056':f=>{f.s.g448NoncreatureUses=[null,null];f.s.g448NoncreatureUses[f.p]={turn:f.turn,n:1};},
 'dm24-040':f=>{if(f.ok)f.enemy();},
 'dm30-033':f=>{const players=[false,false];players[f.p]=true;f.s.g587BattleWins={turn:f.turn,players};},
 'dm13-055':f=>give(f.s,f.p,'shields',f.ok?[]:[simple]),
 'dm24rp2-041 dm26ex5-006':f=>give(f.s,f.p,'grave',Array((f.id==='dm26ex5-006'?16:5)-(f.ok?0:1)).fill(simple)),
 'dmrp09-044':f=>{f.s.g612CreatureDeathTurn=f.turn;},
 'dm25rp2-074':f=>{f.x.under=f.ok?[inst(fire),inst(simple)]:[inst(simple)];},
 'promoy21-051':f=>{f.ally('dm23sp1-008');f.ally(f.ok?'dm24rp3-020':dark);},
 'dmd06-002':f=>{f.ally('dm01-076');f.ally(f.ok?'dm01-076':water);},
 'dmx13-032':f=>f.ally(f.ok?'dmx13-026':simple),
 'dm26rp4-050':f=>{
  const cards=[[],[]];cards[1-f.p].push({uid:'destroyed',serial:1});
  f.s.g2563DestroyedElements={turn:f.turn,cards};
 }
};
const matrix=Object.entries(cases).flatMap(([names,set])=>names.split(' ').map(id=>[id,set]));
test('all conditional attack definitions have a paired legal and illegal position',()=>{
 assert.deepEqual(matrix.map(([id])=>id).sort(),data.cards.filter(c=>c.g225AttackRequires).map(c=>c.id).sort());
});
function position(id,p,ok,set){
 const s=setup();s.active=p;s.turn=6;s.phase='attack';
 const own=s.players[p],[x]=give(s,p,'battle',[id]);
 give(s,p,'hand',['dm01-004']);give(s,p,'mana',Array(12).fill('dm01-083'));
 give(s,1-p,'shields',[]);
 const ally=cardId=>{const a=inst(cardId);a.tapped=true;own.battle.push(a);return a;};
 const enemy=()=>give(s,1-p,'battle',[simple])[0];
 set({id,p,ok,turn:ok?s.turn:s.turn-1,s,own,x,ally,enemy});
 return {s,x};
}
for(const [id,set] of matrix)test('conditional attack in CPU and restored room: '+id,()=>{
 for(const p of [0,1])for(const ok of [false,true]){
  const {s,x}=position(id,p,ok,set),msg='seat '+p+' enabled '+ok;
  const targets=e.getLegalActions(s).filter(a=>a.kind==='attack'&&a.uid===x.uid);
  assert.equal(targets.some(a=>a.target==='player'),ok,msg);
  if(!ok)assert.equal(targets.length,0,msg);
  const room={game:JSON.parse(JSON.stringify(s)),hostUid:'a',guestUid:'b',profiles,phase:'playing',expiresAt:100,events:[]};
  const visible=projectRoom(room,profiles[p],0).game.actions.filter(a=>a.kind==='attack'&&a.uid===x.uid);
  assert.deepEqual(visible.map(a=>a.id),targets.map(a=>a.id),msg);
  assert.deepEqual(projectRoom(room,profiles[1-p],0).game.actions,[]);
  if(id==='dm05-045'||id==='dm05-012')continue; // shield needed, no direct attack
  s.phase='main';
  const before=structuredClone(s),choice=e.chooseAI(s);
  assert.deepEqual(s,before);
  if(ok){
   assert.equal(choice.kind,'toAttack',msg);
   e.step(s,choice);const a=e.chooseAI(s);assert.equal(a.uid,x.uid);assert.equal(a.target,'player');
  }else if(['dm30-033','dm26rp2-060','dm26rp2-056','dm26rp4-050','dmrp09-044'].includes(id)){
   assert.equal(choice.kind,'play',msg);
  }
 }
});

for(const [id,spell] of [
 ['dm30-033','dm30-011'],['dm26rp2-060','dm06-085'],['dm26rp2-056','dm06-110'],
 ['dm26rp4-050','dm01-027'],['dmrp09-044','dm01-027']
])test('direct win after resolving a real spell, saving and reloading '+id,()=>{
 for(const p of [0,1]){
  const s=setup();s.turn=6;s.active=p;
  const [x]=give(s,p,'battle',[id]);give(s,p,'hand',['dm01-004',spell]);give(s,1-p,'shields',[]);
  if(spell==='dm30-011'||spell==='dm01-027')give(s,1-p,'battle',[simple]);
  if(spell==='dm30-011')s.players[p].battle.push(inst('dmx22b-009'));
  act(s,'play',a=>a.cardId===spell);
  if(spell==='dm30-011')for(const target of ['dmx22b-009',simple])act(s,'extended',a=>a.cardId===target);
  drain(s);assert.equal(s.phase,'main');
  const restored=JSON.parse(JSON.stringify(s)),advance=e.chooseAI(restored);
  assert.equal(advance.kind,'toAttack');e.step(restored,advance);
  const hit=e.chooseAI(restored);assert.equal(hit.uid,x.uid);assert.equal(hit.target,'player');
  e.step(restored,hit);drain(restored);assert.equal(restored.winner,p);
  assert(restored.players[p].hand.some(c=>c.cardId==='dm01-004'));
 }
});
