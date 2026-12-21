import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,inst} from './target-fixture.mjs';

const ACE='dm22rp2-S8',N='dm01-108',F='dm01-097',W='dm01-083',L='dm01-075';
for(const p of [0,1]){
 test('ACE reads the current board, with an exact count beyond four, seat '+p,()=>{
  const s=setup(),own=s.players[p];
  give(s,1-p,'battle',[N,N,N,N]);
  give(s,p,'battle',[ACE,N,ACE,N,N,N]);
  const [a,b,c,d,x,y]=own.battle;
  const check=(count)=>{
   assert.equal(e.natureElements(s,p),count);
   for(const ace of [a,c])assert.equal(e.isCreature(s,ace),count>=4);
  };
  check(6);
  x.faceDown=true;y.sealed=true;check(4);
  d.cardId=W;check(3);
  s.extLimits=[{kind:'g805BattleColor',turn:s.turn,uid:d.uid,incarnation:0,color:'自然'}];check(4);
  s.turn++;check(3);
  b.cardId='dmr20-s07';check(4);
  b.g35Ignored=s.turn;check(3);
  delete b.g35Ignored;b.cardId='dm24-059';d.cardId=F;check(4);
  d.cardId=W;check(3);
  s.g1363JoePlayed=true;
  s.players[1-p].battle.push(inst('dmex12-022'));check(0);
  s.players[1-p].battle.pop();check(3);
 });
 test('effective card reads cannot retain a definition after a zone or face change, seat '+p,()=>{
  const s=setup();give(s,p,'battle',[ACE,N,N,N]);
  const [ace,x]=s.players[p].battle;
  const before=structuredClone(s);
  assert.equal(e.effectiveCard(x,s).id,N);
  assert.deepEqual(s,before);
  x.cardId=L;
  assert.equal(e.effectiveCard(x,s).id,L);
  assert.equal(e.isCreature(s,ace),false);
  x.g1357Copies=[{definition:e.card(N)}];
  assert.equal(e.effectiveCard(x,s).id,N);
  assert.equal(e.isCreature(s,ace),true);
  delete x.g1357Copies;
  assert.equal(e.effectiveCard(x,s).id,L);
  assert.equal(e.isCreature(s,ace),false);
  x.faceDown=true;
  assert.equal(e.effectiveCard(x,s).id,'face-down-mana');
  delete x.faceDown;
  s.players[p].battle.splice(1,1);s.players[p].grave.push(x);
  assert.equal(e.effectiveCard(x,s).id,L);
 });
}

test('a single effective read does not keep looking up an unchanged battle card',()=>{
 const s=setup();
 give(s,0,'battle',[ACE,...Array(6).fill(N)]);
 const x=s.players[0].battle.at(-1);
 let reads=0;
 Object.defineProperty(x,'cardId',{get(){reads++;return N;}});
 assert.equal(e.effectiveCard(s.players[0].battle[0],s).id,ACE);
 assert.ok(reads>0&&reads<10,'catalogue ID reads: '+reads);
});
