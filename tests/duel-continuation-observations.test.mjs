import test from 'node:test';
import assert from 'node:assert/strict';
import {continuationExpectation} from '../tools/duel-continuation-observations.mjs';
import {setup,give,e} from './target-fixture.mjs';

function check(s,task,value){
 s.decision={task:{p:0,...task},choices:[{value}]};
 const verify=continuationExpectation(s,{choice:0},e);
 assert.equal(typeof verify,'function');
 s.decision=null;
 return verify;
}
test('an entry replacement must move both physical cards even with identical names',()=>{
 const s=setup();give(s,1,'battle',['dmrp17-025']);give(s,0,'mana',[]);
 const cardId='dmex04-027';
 s.decision={task:{p:0,op:'g7Next'},choices:['a','b'].map(value=>({cardId,value}))};
 const verify=continuationExpectation(s,{choice:1},e);
 s.players[0].mana.push({uid:'b',cardId},{uid:'wrong',cardId});
 s.log.push({type:'entryReplace',player:0,cardId},{type:'entryReplace',player:0,cardId});
 assert.throws(verify);s.players[0].mana[1].uid='a';assert.notEqual(verify(),false);
});
test('deck exhaustion after ordering and drawing checks both hand order and the winner',()=>{
 const s=setup(),[a,b]=give(s,0,'deck',['dm01-075','dm01-083']);
 s.pendingEffects=[{source:'dm26rp4-022'}];
 const verify=check(s,{op:'g34_Order',rest:'bottom',ids:[a.uid,b.uid],ordered:[]},b.uid);
 s.players[0].deck=[];s.players[0].hand=[a,b];s.winner=1;s.log.push({type:'finish'},{type:'draw'});
 assert.throws(verify);s.players[0].hand.reverse();assert.notEqual(verify(),false);
 s.winner=0;assert.throws(verify);
});
test('declining a free redeploy cannot consume the bounced source',()=>{
 const s=setup(),[x]=give(s,0,'hand',['dmex12-015']);
 const verify=check(s,{op:'g34_Select',optional:true,g195HandDeploy:true,uid:x.uid,selected:[]},null);
 assert.notEqual(verify(),false);s.players[0].hand=[];assert.throws(verify);
});
test('a copied entry checks the identity and order of the revealed cards',()=>{
 const s=setup(),source='ability-copy:dmrp06-s01:dm26rp3-013',uid='a';
 const verify=check(s,{op:'g159C_JBig',uid,entries:[{borrowedFrom:'dmrp06-s01',source}]},0);
 assert.equal(verify(),false);
 s.log.push({type:'reveal',cardId:source});
 s.decision={task:{uid,source,name:'slotPick',ids:s.players[0].deck.slice(0,3).map(x=>x.uid)}};
 assert.notEqual(verify(),false);s.decision.task.ids.reverse();assert.throws(verify);
});

test('a castle leaving the shields cannot be mistaken for an ordinary break',()=>{
 const s=setup(),[x]=give(s,1,'shields',['dm26rp1-047']);
 x.faceUp=true;
 const verify=check(s,{op:'g34_Break278',source:'dmd15-007'},x.uid);
 s.players[1].shields=[];s.players[1].hand.push(x);assert.throws(verify);
 s.players[1].grave.push(s.players[1].hand.pop());assert.notEqual(verify(),false);
});
test('mass return under a protected Complex distinguishes eligible physical copies',()=>{
 const s=setup(),[top]=give(s,1,'battle',['dm23rp4-S02']);
 const [cheap,heavy]=give(s,1,'hand',['dm01-100','dm23ex1-003']);
 top.under=s.players[1].hand.splice(0);
 const [spell]=give(s,0,'grave',['dmr23-024']);
 const verify=check(s,{op:'g34_Choose',source:spell.cardId,uid:spell.uid},0);
 s.players[1].hand=[heavy];top.under=[cheap];assert.throws(verify);
 s.players[1].hand=[cheap];top.under=[heavy];assert.notEqual(verify(),false);
});

test('declared swap fails under replacement only if both original cards stay put',()=>{
 const s=setup(),[field]=give(s,0,'battle',['dm26rp1-S011']),[incoming]=give(s,0,'hand',['dm23rp2-OR01']);
 s.attack={attacker:'other'};
 const verify=check(s,{op:'ninjaResolve',source:incoming.cardId,uid:incoming.uid},field.uid);
 s.decision={type:'block'};s.log.push({type:'swapFailed',player:0,cardId:incoming.cardId});
 assert.notEqual(verify(),false);
 s.players[0].hand.pop();assert.throws(verify);
});
test('discard does not hand priority to the discarding seat when the active player has entries',()=>{
 const s=setup(),[card]=give(s,0,'hand',['dm25rp4-004']);
 s.active=1;s.triggers={entries:[{player:0},{player:1},{player:1}]};
 const verify=check(s,{op:'discard',n:1},card.uid);
 s.players[0].grave.push(s.players[0].hand.pop());s.log.push({type:'discard',cardId:card.cardId,player:0});
 s.decision={type:'entryOrder',player:0};assert.throws(verify);
 s.decision.player=1;assert.notEqual(verify(),false);
});
test('NEO base selection keeps the revealed cards in place with exactly the remaining order task',()=>{
 const s=setup(),cards=give(s,0,'deck',['dm25rp3-S06','dm01-075','dm01-083']),ids=cards.map(x=>x.uid);
 const source='dm25rp2-011',verify=check(s,{op:'g29_LandPick',source,ids},ids[0]);
 s.decision={task:{op:'g29_Deploy',p:0,land:true,origin:'deck',uid:ids[0],source}};
 s.extTasks=[{op:'g29_Order',source,ids:ids.slice(1)}];
 assert.notEqual(verify(),false);
 s.extTasks[0].ids.reverse();assert.throws(verify);
});
