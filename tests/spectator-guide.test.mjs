import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
import {aiActionCue,createAIPlayback,aiPlaybackHTML,AI_SPEEDS} from '../dist/ai-playback.js';
import {attackRoute} from '../dist/battle-visuals.js';
import {spectatorHandHTML} from '../dist/manual-ui.js';
import {duelSettings} from '../dist/battle-enhancements.js';

function observe(s,options={}){
 const delays=[];
 const p=createAIPlayback({spectator:true,getState:()=>s,choose:state=>e.getLegalActions(state)[0],
  timer:(_,delay)=>delays.push(delay),cancelTimer:()=>{},...options});
 p.start();
 return {p,delays};
}
for(const player of [0,1]){
 test('watch selects the actual hand copy without storing private data, CPU '+player,()=>{
  const s=setup();s.phase='charge';s.active=player;
  give(s,player,'hand',['dm01-108','dm01-108']);
  const {p}=observe(s,{choose:state=>e.getLegalActions(state).find(a=>a.uid===state.players[player].hand[1].uid)});
  const cue=p.snapshot().cue;
  assert.equal(cue.handIndex,1);
  assert.equal(cue.actor,player);
  assert.match(cue.reason,/マナは現在/);
  assert.doesNotMatch(JSON.stringify(cue),/dm01-108|炎のたてがみ|complete-/);
  const hand=seat=>spectatorHandHTML(s,{aiPlayback:p.snapshot(),spectatorHand:seat},{art:()=>''});
  assert.equal(hand(player).match(/watch-hand-pick/g).length,1);
  assert.doesNotMatch(hand(1-player),/watch-hand-pick/);
  p.next();
  assert.deepEqual(p.snapshot().cue.moves,[{from:player+':hand',to:player+':mana',count:1}]);
  assert.match(p.snapshot().cue.route,/手札→マナ/);
  assert.doesNotMatch(hand(player),/watch-hand-pick/);
  p.dispose();
 });
 test('spectator arrow precedes a legal attack and expires with the state, CPU '+player,()=>{
  const s=setup();s.phase='attack';s.active=player;
  const [unit]=give(s,player,'battle',['dm01-108','dm01-108']);
  s.players[1-player].shields.length=1;
  const {p,delays}=observe(s,{speed:'fastest'});
  const ui={spectator:true,aiPlayback:p.snapshot()},cue=ui.aiPlayback.cue;
  assert.equal(cue.moment,'最後の盾');
  assert.match(cue.reason,/残り1つ/);
  assert.equal(delays.at(-1),AI_SPEEDS.fastest.delay);
  assert.equal(attackRoute(s,ui).from.key,'creature:'+player+':'+unit.uid);
  assert.equal(attackRoute(s,ui).to.key,'shield:'+(1-player)+':'+s.players[1-player].shields[0].uid);
  assert.equal(cue.keys.filter(k=>k.startsWith('creature:')).length,1);
  assert.equal(attackRoute(s,{...ui,spectator:false}),null);
  assert.equal(attackRoute({...s,actions:s.actions+1},ui),null);
  assert.equal(aiActionCue(s,e.getLegalActions(s)[0]).watchAttack,undefined);
  p.dispose();
 });
}
test('a single action unfolds in log order without executing twice or exposing a draw',()=>{
 const s=setup();s.phase='main';s.active=0;
 give(s,0,'hand',['dm01-108']);give(s,0,'deck',['dm01-100']);
 let played=0;
 const {p}=observe(s,{execute(state,a){
  played++;e.step(state,a);
  const row=state.players[0];row.hand.push(row.deck.pop());
  state.log.push({type:'draw',player:0,cardId:'dm01-100',text:'非公開テストのカードを1枚引いた',turn:state.turn});
 }});
 assert.match(p.snapshot().cue.reason,/コストは2/);
 p.next();
 const first=p.snapshot();
 assert.equal(first.total,2);
 assert.match(aiPlaybackHTML(first),/処理 1\/2/);
 assert.match(first.cue.route,/手札→場/);
 assert.deepEqual(first.cue.zones,['0:hand','0:battle']);
 assert.doesNotMatch(JSON.stringify(first.cue.steps),/非公開テスト|dm01-100/);
 p.next();
 assert.equal(played,1);
 assert.match(aiPlaybackHTML(p.snapshot()),/処理 2\/2/);
 assert.match(p.snapshot().cue.route,/山札→手札/);
 assert.deepEqual(p.snapshot().cue.zones,['0:deck','0:hand']);
 assert.equal(p.snapshot().cue.cardId,null);
 p.dispose();
});
test('spectator restores the three-second speed and can switch back without executing a move',()=>{
 const s=setup();s.active=0;
 const {p,delays}=observe(s,{speed:'slow'});
 const actions=s.actions;
 assert.equal(p.snapshot().speed,'slow');
 assert.equal(delays.at(-1),3000);
 p.setSpeed('fast');
 assert.equal(delays.at(-1),700);
 p.setSpeed('slow');
 assert.equal(delays.at(-1),3000);
 assert.equal(s.actions,actions);
 assert.match(duelSettings(null,{spectator:true}),/value="slow"/);
 assert.match(duelSettings(null,{spectator:false}),/value="slow"/);
 p.dispose();
});
test('separate draw effects receive only their own movement counts',()=>{
 const s=setup();s.phase='charge';s.active=0;
 give(s,0,'hand',['dm01-108']);give(s,0,'deck',['dm01-100','dm01-100','dm01-100']);
 const {p}=observe(s,{execute(state,a){
  e.step(state,a);
  for(const n of [1,2]){
   const row=state.players[0];row.hand.push(...row.deck.splice(0,n));
   state.log.push({type:'draw',player:0,text:'カードを'+n+'枚引いた',turn:state.turn});
  }
 }});
 p.next();p.next();
 assert.equal(p.snapshot().cue.moves[0].count,1);
 p.next();
 assert.equal(p.snapshot().cue.moves[0].count,2);
 p.dispose();
});
