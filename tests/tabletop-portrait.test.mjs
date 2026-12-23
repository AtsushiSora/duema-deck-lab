import test from 'node:test';
import assert from 'node:assert/strict';
import {e,target} from './target-fixture.mjs';
import {handCardModel,handShelfHTML} from '../dist/hand-ui.js';
import {tabletopUtilityHTML} from '../dist/tabletop-view.js';

test('tabletop keeps every hand card identifiable without repeating the opponent turn on each card',()=>{
 const game=e.createGame([target,target],{seed:2020});
 game.active=1;
 const player=game.players[0];
 player.hand.push(...player.deck.splice(0,7));
 const shelf=ui=>handShelfHTML(game,ui,{art:()=>''});
 const html=shelf({tabletop:true});
 assert.equal(player.hand.length,12);
 assert.equal((html.match(/data-action="hand-card"/g)||[]).length,12);
 for(const {uid} of player.hand){
  const model=handCardModel(game,uid);
  assert.match(model.status,/相手の操作中/);
  assert.ok(html.includes('data-uid="'+uid+'"'));
  assert.ok(html.includes('<strong>'+model.card.name+'</strong>'));
 }
 assert.doesNotMatch(html,/相手の操作中/);
 assert.match(shelf({tabletop:false}),/相手の操作中/);
 assert.match(shelf({tabletop:true,guide:true}),/相手の操作中/);
});

test('compact grave keeps a readable count and distinguishes a pile without artwork from an empty pile',()=>{
 const pile=graveCount=>tabletopUtilityHTML({own:true,deckCount:30,graveCount});
 assert.match(pile(0),/tabletop-grave-card is-empty".*自分の墓地0枚を見る/);
 assert.doesNotMatch(pile(1),/tabletop-grave-card is-empty/);
 assert.match(pile(1),/墓地を見る/);
});
