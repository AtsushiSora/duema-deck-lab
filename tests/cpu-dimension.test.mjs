import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,cast,give} from './target-fixture.mjs';

const [light,water,fire,nature]=e.card('dm26rp4-SPR2').dimensionParts;
const loot='dm26rp4-058';
function position(p,spell){
 const s=setup();s.active=p;
 give(s,p,'mana',['dm01-083','dm01-083','dm01-090','dm01-090']);
 give(s,p,'hand',spell===water?[fire,water,water,nature]:[fire,nature,nature,water]);
 give(s,p,'grave',[light,fire]);
 cast(s,spell);return s;
}
function discard(s){
 const before=structuredClone(s),a=e.chooseAI(s);
 assert.deepEqual(s,before);
 const uid=s.decision.choices[a.choice].value;
 const id=s.players[a.player].hand.find(x=>x.uid===uid).cardId;
 e.step(s,a);return id;
}
for(const p of [0,1]){
 for(const spell of [water,loot])test('Geld AI assembles four distinct parts after '+spell+' seat '+p,()=>{
  const s=position(p,spell);
  const cards=()=>e.physicalCards(s).map(x=>x.uid).sort(),initial=cards();
  const ids=[discard(s)];
  if(spell===loot)ids.push(discard(s));
  assert.deepEqual(ids.sort(),spell===loot?[water,nature].sort():[nature]);
  assert.equal(s.decision,null);
  const action=e.chooseAI(s);assert.equal(action.alternative,'combatKing');
  e.step(s,action);assert.ok(s.players[p].battle.some(x=>x.g50KingFace));
  assert.deepEqual(cards(),initial);
 });
 test('Geld AI chooses without inspecting the opposing hand, shields or future draws seat '+p,()=>{
  const s=position(p,loot),other=structuredClone(s);
  for(const player of other.players){player.shields.reverse();player.deck.reverse();}
  give(other,1-p,'hand',[fire,nature]);
  assert.equal(discard(s),discard(other));
  assert.equal(discard(s),discard(other));
 });
}
test('duplicate charge candidates do not consume the ordinary search budget twice',()=>{
 const s=setup();s.phase='charge';
 give(s,0,'hand',Array(4).fill('dm01-101'));give(s,0,'mana',[]);
 const before=structuredClone(s),result=e.analyzeAI(s);
 assert.equal(result.action.kind,'charge');assert.equal(result.fallbacks,0);
 assert.deepEqual(s,before);
 const other=structuredClone(s);other.players[0].hand.forEach((x,i)=>x.zoneSerial=i+1);
 assert.ok(e.analyzeAI(other).nodes>result.nodes);
});
