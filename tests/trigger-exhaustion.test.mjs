import test from 'node:test';
import assert from 'node:assert/strict';
import {e,data,setup,give,act,attack,drain} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';

const basic='dm01-108', shako='dmrp03-s03', aura='dmsd09-013', gr='dmrp09-m01';
function trigger(id,n,p=1,board=[],reserve=[],opposing=[]){
 const s=setup();
 s.active=1-p;s.turn=4;s.format='advance';
 give(s,1-p,'battle',[basic,basic,basic,...opposing]);
 give(s,p,'battle',board);
 give(s,p,'shields',[id]);
 give(s,p,'deck',Array(n).fill(basic));
 give(s,p,'gr',reserve);
 attack(s);act(s,'noBlock');
 assert.equal(s.decision?.type,'trigger',id);
 return s;
}
const auras=data.cards.filter(c=>c.trigger&&c.type==='aura');
assert.ok(auras.length>=16);
for(const p of [0,1]){
 test('seat '+p+': no GR host or GR pile leaves the declared aura in hand (QA31918)',()=>{
  for(const {id} of auras){
   const s=trigger(id,3,p,[basic]);
   const {uid}=s.decision;
   act(s,'useTrigger');
   assert.ok(s.players[p].hand.some(x=>x.uid===uid),id);
   assert.equal(s.triggers,null,id);
   assert.equal(s.decision,null,id);
  }
 });
 test('seat '+p+': choice of existing or newly summoned GR host survives restore',()=>{
  for(const existing of [true,false]){
   const s=JSON.parse(JSON.stringify(trigger(aura,3,p,existing?[gr]:[],existing?[]:[gr])));
   act(s,'useTrigger');
   act(s,existing?'attachAura1352':'grAura1352');
   drain(s);
   const field=s.players[p].battle;
   assert.equal(field.find(x=>x.cardId===aura)?.auraTo1352.uid,field.find(x=>x.cardId===gr)?.uid);
   assert.ok(field.some(x=>x.cardId===aura));
  }
 });
 test('seat '+p+': taking the last card is not drawing (QA31607)',()=>{
  for(const [id,n,winner] of [['dm06-110',1,1-p],['dmr03-009',1,1-p],['dmex14-069',2,p]]){
   const s=trigger(id,n,p,[shako]);
   act(s,'useTrigger');drain(s);
   assert.equal(s.winner,winner,id);
  }
 });
 for(const choose of [e.chooseAI,chooseBeginnerCPU]){
  test(choose.name+' seat '+p+': decline lethal mandatory effects, retain safe ones',()=>{
   for(const [id,n] of [['dm06-110',1],['dm23rp4-017',2],['dmr03-009',1],['dmrp17-029',3],['dmex14-069',2],['dm24rp4-002',1],['dmrp19-028',1],['dmc58-002',4],['dm09-026',1],['dmr11-018',2],['dm36-022',3],
     ['dm25bd2-012',1],['dm26rp2-019',2],['dmrp20-043',1],['dmrp19-019',1],
     ['dmex14-058',1],['dm24rp3-013',1],['dm23ex3-023',2]]){
    for(const left of [n,n+1]){
     const s=trigger(id,left,p);
     const expected=left===n?'skipTrigger':'useTrigger';
     const a=choose(s,p);
     assert.equal(a.kind,expected,id+' '+left);
     e.step(s,a);drain(s);
     assert.equal(s.winner,null,id);
    }
   }
  });
  test(choose.name+' seat '+p+': decline optional deck moves after seeing the revealed card',()=>{
   for(const id of ['dmr21-034','dm36-070','dmr09-039','dm39-026','dmsd20-008']){
    const s=trigger(id,1,p);
    act(s,'useTrigger');
    for(let n=0;s.decision&&!e.gameFinished(s);n++){
     assert.ok(n<20,id);
     e.step(s,choose(s,s.decision.player));
    }
    assert.equal(s.winner,null,id);
    assert.equal(s.players[p].deck.length,1,id);
   }
  });
  test(choose.name+' seat '+p+': Valhalla blocks the Shako win (QA46951)',()=>{
   const s=trigger('dmex14-069',1,p,[shako],[],['dm25ex1-054']);
   assert.equal(choose(s,p).kind,'skipTrigger');
   act(s,'useTrigger');drain(s);
   assert.equal(s.winner,1-p);
  });
  test(choose.name+' seat '+p+': preserve winning draws and harmless defense',()=>{
   for(const [id,want] of [['dmr03-009','skipTrigger'],['dm06-110','skipTrigger'],['dmex14-069','useTrigger'],['dm01-027','useTrigger']]){
    const s=trigger(id,1,p,[shako]),before=structuredClone(s);
    assert.equal(choose(s,p).kind,want,id);
    assert.deepEqual(s,before);
    s.players[p].deck[0].cardId='dm06-110';
    assert.equal(choose(s,p).kind,want,id);
   }
  });
 }
}
