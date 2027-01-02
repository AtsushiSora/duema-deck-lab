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

test('attack, multiple shields and finish are public, once per transition, without resizing the field',()=>{
 const sync=createMatchEffects(),g=start(),seen=[],hits=[],key={};
 const root={querySelector:s=>({animate:()=>hits.push(s)}),querySelectorAll:()=>[{dataset:{uid:'5'},animate:()=>hits.push('card')}],
  ownerDocument:{documentElement:{dataset:{motion:'full'}},body:{append:node=>seen.push(node.textContent)},createElement:()=>({dataset:{},setAttribute(){},remove(){}})}};
 const run=()=>sync(root,key,g,{lookup:()=>({type:'creature',cost:2})});
 g.actions=1;run();g.players[0].battle.push({uid:5});g.actions++;run();
 g.attack={attacker:5,target:'player'};g.actions++;run();g.actions++;run();
 g.players[1].shields=[];g.log.push({type:'break'});g.actions++;run();
 g.attack=null;g.actions++;run();g.attack={attacker:5,target:'player'};g.actions++;run();
 g.winner=0;g.actions++;run();g.actions++;run();sync(root,key,null);
 assert.deepEqual(seen,['シールドへ攻撃','シールドブレイク ×2','ダイレクトアタック']);
 assert.deepEqual(hits,['card','card','.opponent-field .play-shields','card','.finish-panel']);
});

test('online effects ignore hidden attackers and never infer breaks from hidden logs',()=>{
 const g=start(),observed=[],key='test-room',sync=createMatchEffects();
 const root={querySelector(){},querySelectorAll(){return []},ownerDocument:{documentElement:{dataset:{motion:'reduced'}},
  body:{append:node=>observed.push(node.textContent)},createElement:()=>({dataset:{},setAttribute(){},remove(){}})}};
 const run=revision=>sync(root,key,g,{online:true,revision,seat:1});
 g.players[0].battle=[{uid:7,hidden:true}];run(3);
 g.attack={attacker:7,target:'player'};run(4);assert.deepEqual(observed,[]);
 g.players[0].battle[0].hidden=false;run(5);run(5);
 g.players[1].shields=[];g.log.push({type:'break'});run(6);run(6);
 sync(root,key,null);assert.deepEqual(observed,['シールドへ攻撃','シールド減少 ×2']);
});

test('block and trigger highlights show once and never name hidden cards',()=>{
 const g=start(),seen=[],sync=createMatchEffects(),key={};
 const root={querySelector(){},querySelectorAll(){return []},ownerDocument:{documentElement:{dataset:{motion:'reduced'}},
  body:{append:node=>seen.push(node.textContent)},createElement:()=>({dataset:{},setAttribute(){},remove(){}})}};
 const run=()=>{g.actions++;sync(root,key,g);sync(root,key,g);};
 g.players[0].battle=[{uid:1}];g.players[1].battle=[{uid:2,hidden:true}];g.attack={attacker:1,target:'player'};run();
 g.attack.blockUid=2;run();assert.deepEqual(seen,[]);
 g.players[1].battle[0].hidden=false;run();run();
 g.attack=null;g.log.push({type:'trigger',text:'secret'});run();
 root.ownerDocument.documentElement.dataset.motion='light';g.log.push({type:'block'});run();
 sync(root,key,null);assert.deepEqual(seen,['ブロック','S・トリガー発動']);
});

test('only a contiguous online revision can flash a new public effect, once',()=>{
 const g=start(),seen=[],sync=createMatchEffects();
 const root={querySelector(){},querySelectorAll(){return []},ownerDocument:{documentElement:{dataset:{motion:'reduced'}},
  body:{append:node=>seen.push(node.textContent)},createElement:()=>({dataset:{},setAttribute(){},remove(){}})}};
 const run=(revision,event)=>sync(root,'room',g,{online:true,revision,event});
 run(3);run(4,{action:'block'});run(4,{action:'block'});run(6,{signal:'trigger'});
 run(7,{signal:'trigger'});sync(root,'room',null);
 assert.deepEqual(seen,['ブロック','S・トリガー発動']);
});

test('public departures, destruction and effects have distinct cues, once, with no hidden movement',()=>{
 const g=start(),o=observer();g.turn=3;
 const x={uid:1,cardId:'a'},y={uid:2},z={uid:3,hidden:true};
 const p=g.players[0];p.battle=[x,y,z];o.run(g);
 p.grave=[p.battle.shift()];g.log.push({type:'leave',player:0,cardId:'a',destroyed:true});
 g.actions++;o.run(g);o.run(g);
 p.mana=[p.battle.shift()];g.actions++;o.run(g);
 p.hand=[p.battle.shift()];g.actions++;o.run(g);
 g.log.push({type:'ability'});g.actions++;o.run(g);o.run(null);
 assert.deepEqual(o.seen,['destroy','move','ability']);
});
test('single targetless optional passes avoid a second panel during attacks only',()=>{
 for(const kind of ['skipDragonTap','skipFight','skipDeploy']){
  const a={kind,id:4},model=(actions,extra)=>nextActionPromptModel({human:true,decision:true,phase:'attack',actions,...extra});
  assert.equal(model([a]).passIndex,4);
  for(const m of [model([a],{tutorial:true}),model([a],{phase:'main'}),model([a,{kind:'play'}]),model([{...a,uid:'x'}])])assert.equal(m.passIndex,undefined);
 }
});
