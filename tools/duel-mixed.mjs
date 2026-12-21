// Independent opening, mana, combat and end-state expectations for this fixed pool.
// Run one half with --reverse to give each difficulty both starting orders.
import assert from 'node:assert/strict';
import {createCatalogue} from '../dist/catalogue.js';
import {resolveEnvironmentDecks} from '../dist/environment.js';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
import {e,data,snapshot,details} from '../tests/target-fixture.mjs';

const pool=resolveEnvironmentDecks(createCatalogue(snapshot,data.cards,details));
assert.equal(pool.length,24);
const printed=new Map(details.cards.map(c=>[c.id,c.faces]));
const first=Number(process.argv.includes('--reverse'));
const totals={first,games:0,charges:0,multicolor:0,attacks:0,blocks:0,breaks:0,triggers:0,direct:0};
for(let i=0;i<12;i++){
 const pair=[pool[i],pool[i+12]],seed=959000+i;
 const s=e.createGame(pair,{seed,first});
 try{
  for(const player of s.players){
   assert.equal(player.deck.length,30);
   assert.equal(player.shields.length,5);
   assert.equal(player.hand.length,5);
  }
  const charged=new Set();
  for(let n=0;!e.gameFinished(s);n++){
   assert.ok(n<2500&&s.turn<160);
   const legal=e.getLegalActions(s),p=legal[0].player;
   const a=p===0?e.chooseAI(s):chooseBeginnerCPU(s,1);
   const me=s.players[p],other=s.players[1-p];
   assert.ok(a&&legal.some(x=>JSON.stringify(x)===JSON.stringify(a)));
   if(a.kind==='charge'){
    assert.equal(s.active,p);
    assert.equal(s.phase,'charge');
    assert.ok(!charged.has(s.turn));
    charged.add(s.turn);
    assert.ok(me[a.origin||'hand'].some(x=>x.uid===a.uid));
   }
   if(a.kind==='attack'){
    assert.equal(s.active,p);
    const attacker=me.battle.find(x=>x.uid===a.uid);
    assert.ok(attacker&&!attacker.tapped);
    assert.ok(a.target==='player'||other.battle.some(x=>x.uid===a.target));
    totals.attacks++;
   }
   if(a.kind==='block'){
    assert.notEqual(s.active,p);
    assert.ok(me.battle.some(x=>x.uid===a.uid&&!x.tapped));
    totals.blocks++;
   }
   if(a.kind==='breakShields'){
    assert.equal(new Set(a.shields).size,s.decision.count);
    assert.ok(a.shields.every(uid=>other.shields.some(x=>x.uid===uid)));
    totals.breaks++;
   }
   if(a.kind==='useTrigger'){
    assert.ok(me.hand.some(x=>x.uid===a.uid));
    totals.triggers++;
   }
   e.step(s,a);
   if(a.kind==='charge'&&a.origin!=='grave'){
    const mana=me.mana.find(x=>x.uid===a.uid);
    assert.ok(mana&&!me.hand.some(x=>x.uid===a.uid));
    const colors=printed.get(mana.cardId).flatMap(f=>f.civilizations).filter(c=>c&&c!=='無色');
    const multi=new Set(colors).size>1;
    assert.equal(mana.tapped,multi,mana.cardId);
    if(multi)totals.multicolor++;
    totals.charges++;
   }
   if(s.reason==='ダイレクトアタックが成立'){
    assert.equal(s.winner,s.active);
    assert.equal(s.players[1-s.active].shields.length,0);
    totals.direct++;
   }
  }
  assert.ok(s.winner===0||s.winner===1);
  totals.games++;
 }catch(error){
  console.error(JSON.stringify({seed,first,turn:s.turn,actions:s.actions,decision:s.decision?.type,message:error.message.slice(0,240),trace:error.stack.split('\n').find(l=>l.includes('duel-mixed'))}));
  process.exitCode=1;
 }
}
console.log(JSON.stringify(totals));
