import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,data} from './target-fixture.mjs';

test('main actions re-evaluate a discount after suppression, sealing and removal',()=>{
 const s=setup(),p=s.active;
 give(s,p,'hand',['dm01-008']); // Bolshack Dragon costs six before the discount.
 give(s,p,'mana',Array(4).fill('dm01-097'));
 const [lupia]=give(s,p,'battle',['dm06-062']);
 function check(available){
  const before=structuredClone(s);
  const actions=e.getLegalActions(s);
  assert.deepEqual(s,before);
  assert.equal(actions.some(a=>a.kind==='play'&&a.cardId==='dm01-008'),available);
  assert.deepEqual(e.getLegalActions(structuredClone(s)),actions);
 }
 check(true);
 lupia.g35Ignored=s.turn;
 check(false);
 delete lupia.g35Ignored;
 lupia.sealed=true;
 check(false);
 delete lupia.sealed;
 check(true);
 s.players[p].battle.pop();
 check(false);
});

test('a copied Piodoro stops a fresh attacker until silenced or the copy expires',()=>{
 const s=setup(),p=s.active;
 s.phase='attack';
 const [attacker]=give(s,p,'battle',['dm05-049']);
 attacker.entered=s.turn;
 const [source]=give(s,1-p,'battle',['dm01-108']);
 const canAttack=()=>e.getLegalActions(s).some(a=>a.kind==='attack'&&a.uid===attacker.uid&&a.target==='player');
 assert.equal(canAttack(),true);
 source.g1357Copies=[{definition:e.card('dmrp11-029'),appliedTurn:s.turn,evolution:false}];
 assert.equal(canAttack(),false);
 source.g35Ignored=s.turn;
 assert.equal(canAttack(),true);
 delete source.g35Ignored;
 assert.equal(canAttack(),false);
 delete source.g1357Copies;
 assert.equal(canAttack(),true);
});

test('the fresh attacker lock is never granted by a nested ability in the catalogue',()=>{
 // If this changes, playerStop567 must also inspect recipients of the grant.
 for(const {g2096FreshPlayerStop,...card} of data.cards)
  assert.equal(JSON.stringify(card).includes('"g2096FreshPlayerStop"'),false,card.id);
});
