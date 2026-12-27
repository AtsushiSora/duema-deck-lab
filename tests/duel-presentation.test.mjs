import test from 'node:test';
import assert from 'node:assert/strict';
import {finishHTML, winningCard, createMatchEffects} from '../dist/duel-presentation.js';
import {nextActionPromptModel,observeNextActionPrompt,consumeNextActionPrompt} from '../dist/battle-next-action.js';

const start=()=>({players:[{battle:[],shields:[1,2]},{battle:[],shields:[3,4]}],log:[],turn:1,first:0,active:0,winner:null,actions:0});
const direct=()=>({...start(),round:6,winner:0,reason:'ダイレクトアタックが成立',attack:{attacker:5,target:'player'},
 log:[{player:0,type:'finish',cardId:'a'}]});
test('result art needs a confirmed direct attack, not simply the latest played card',()=>{
 const game=direct(),render=()=>finishHTML(game,{lookup:()=>({name:'<ace>'}),art:id=>'image-'+id});
 assert.match(render(),/image-a.*VICTORY.*6ターン目.*&lt;ace&gt;/);
 game.log[0].player=1;assert.equal(winningCard(game),null);
 game.log[0].player=0;game.reason='山札切れ';
 assert.doesNotMatch(render(),/image-/);
 assert.match(finishHTML(game,{seat:1}),/DEFEAT/);
 assert.match(finishHTML(game,{spectator:true}),/RESULT/);
});
test('online finisher ignores log identities and requires a revealed, matching attacker',()=>{
 const g=direct();
 const c={uid:5,id:'public',name:'visible'};
 g.players[0].battle.push(c);
 assert.equal(winningCard(g,true).id,'public');
 for(const key of ['hidden','faceDown','sealed']){
  c[key]=true;assert.equal(winningCard(g,true),null);delete c[key];
 }
 g.attack.attacker=4;assert.equal(winningCard(g,true),null);
});
function observer(motion='full'){
 const seen=[],key={},sync=createMatchEffects();
 const root={querySelector(){},querySelectorAll(){return []},ownerDocument:{documentElement:{dataset:{motion}},
  body:{append(node){seen.push(node.dataset.event)}},createElement(){return {dataset:{},setAttribute(){},remove(){}}}}};
 return {seen,run:(g,opts={})=>sync(root,key,g,{lookup:()=>({type:'creature',cost:7}),...opts})};
}
test('presentation observes public changes once without modifying play or rerunning on navigation',()=>{
 const g=start(),o=observer(),copy=structuredClone(g);
 o.run(g);o.run(null);o.run(g);assert.deepEqual(g,copy);
 g.actions++;g.players[1].shields.pop();g.log.push({type:'break'});o.run(g);o.run(g);
 g.actions++;g.players[1].battle.push({uid:10,cardId:'b'});o.run(g);
 g.actions++;g.winner=0;o.run(g,{streak:true});o.run(g,{streak:true});
 o.run(null);assert.deepEqual(o.seen,['opening','shield','summon','record']);
});
test('light mode, tutorial, and hidden online entrants never trigger a cue',()=>{
 const o=observer('light'),g=start();o.run(g);assert.deepEqual(o.seen,[]);
 const remote=observer();remote.run(g,{online:true,revision:1,skip:true});
 g.players[0].battle.push({uid:1,hidden:true,type:'creature',cost:10});
 remote.run(g,{online:true,revision:2});assert.deepEqual(remote.seen,[]);
});
test('dismissed optional actions stay out of the way but never suppress a mandatory choice or sole phase transition',()=>{
 const owner={},model=extra=>nextActionPromptModel({human:true,phase:'main',actions:[{kind:'play',id:0},{kind:'toAttack',id:1}],...extra});
 const step=(prev,n,extra,group='main')=>observeNextActionPrompt(prev,{owner,group,checkpoint:n,model:model(extra)});
 const initial=step(null,0);assert.equal(initial.open,true);
 const closed=consumeNextActionPrompt(initial);assert.equal(step(closed,1).open,false);
 assert.equal(step(closed,1,{decision:true},'decision').open,true);
 assert.equal(step(closed,1,{actions:[{kind:'toAttack',id:0}]}).open,true);
 assert.equal(step(closed,1,{},'next-turn').open,true);
});
