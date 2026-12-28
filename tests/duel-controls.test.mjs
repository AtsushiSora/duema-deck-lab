import test from 'node:test';
import assert from 'node:assert/strict';
import {setup as arenaFixture} from './arena-fixture.mjs';
import {setup,give,e,PRESETS} from './target-fixture.mjs';
import {swipeKind,attackDrops,projectedArrow,rememberPractice,rewindPractice,practicePicker,modeHeadline,duelPrefs,storeDuelPref,emitDuelFeedback,unlockDuelSound,feedbackCue} from '../dist/battle-enhancements.js';
import {localReview,countMoves} from '../dist/duel-review.js';
import {recapHTML} from '../dist/duel-presentation.js';
import {createAIPlayback} from '../dist/ai-playback.js';
test('Only decisive upward swipes qualify, ambiguous and stale drops cannot attack',()=>{
 assert.equal(swipeKind(7,-8),'tap');
 for(const d of [[0,-38],[30,64],[70,-60]])assert.equal(swipeKind(...d),'cancel');
 assert.equal(swipeKind(12,-56),'use');
 const enemy={battle:[{uid:'c'}],shields:[{uid:'s'}]},a={id:2,kind:'attack',uid:'a',target:'player',shield:'s'};
 assert.equal(attackDrops([a],'a',enemy).get(0),a);
 assert.equal(attackDrops([a,a],'a',enemy).get(0),null);
 assert.equal(attackDrops([a],'b',enemy).size,0);
 assert.equal(attackDrops([{...a,shield:'old'}],'a',enemy).size,0);
 const projected={id:3,kind:'attack',uid:'a',targetUids:['a','c']};
 assert.equal(attackDrops([projected],'a',enemy).get('c'),projected);
});
test('Both online seats use public attack endpoints, including shield zero',()=>{
 const game={players:[{battle:[{uid:'a'}]},{battle:[{uid:'b'}]}]};
 const route=projectedArrow(game,1,{kind:'attack',uid:'b',targetUids:['b','a']});
 assert.equal(route.from.key,'creature:1:b');assert.equal(route.to.key,'creature:0:a');assert.ok(route.preview);
 game.attack={player:1,attacker:'b',target:'player',shieldIndex:0};
 assert.equal(projectedArrow(game,0).to.key,'shield:0:0');
 game.players[1].battle=[];assert.equal(projectedArrow(game,0),null);
});
test('Practice branch restores a deep snapshot, drops later turns and never rewinds a tournament',()=>{
 const s=setup(),b={practice:true,state:s};s.active=0;s.turn=1;
 rememberPractice(b,1,false);const before=structuredClone(s);
 s.turn=3;s.actions=8;s.players[0].mana.pop();rememberPractice(b,2,false);
 assert.match(practicePicker(b),/2ターン目/);
 b.tournamentId='t';assert.equal(rewindPractice(b,1),false);delete b.tournamentId;
 assert.ok(rewindPractice(b,1));assert.deepEqual(b.state,before);assert.doesNotMatch(practicePicker(b),/2ターン目/);
 b.state.players[0].mana.pop();assert.ok(rewindPractice(b,1));assert.deepEqual(b.state,before);
 assert.equal(modeHeadline({state:{winner:0},endurance:{wins:4}},{finished:true}),'5連勝達成！');
 assert.equal(modeHeadline(b,{final:true}),'トーナメント決勝');
 assert.equal(modeHeadline(b,{boss:true}),'ボス戦');
});
test('CPU wait and cue speed run on separate clocks before and after the announcement',()=>{
 const s=e.createGame([PRESETS[0],PRESETS[1]],{first:1,seed:15});
 let next,delay;
 const playback=createAIPlayback({getState:()=>s,speed:'slow',thinkSpeed:()=>'fastest',choose:s=>e.getLegalActions(s)[0],timer:(fn,ms)=>{next=fn;delay=ms;return 1;},cancelTimer(){}});
 playback.start();assert.equal(delay,200);next();assert.equal(delay,3000);assert.equal(s.actions,0);playback.dispose();
});
test('Review distinguishes an actual destruction from leaving and keeps the highest observed power',()=>{
 const s=setup(),b={state:s};give(s,0,'battle',['dm01-100']);localReview(b,1,false,e.power,e.effectiveCard);
 s.players[1].shields.pop();s.players[0].battle=[];s.actions+=2;
 s.log=[{player:0,type:'play',text:'クリーチャーを召喚',cardId:'dm01-100'},{player:0,type:'attack',cardId:'dm01-100'},{player:0,type:'leave'},{player:0,type:'leave',destroyed:true},{player:1,type:'attack'}];
 const r=localReview(b,2,true,e.power,e.effectiveCard);
 assert.deepEqual(r.stats,{attacks:1,summons:1,destroyed:1,peak:1000});
 assert.equal(countMoves(s.log,1).attacks,1);assert.equal(countMoves([{type:'play',player:0,text:'召喚の呪文を使用'}],0).summons,0);assert.equal(r.star.count,2);
 assert.deepEqual(r.swing,{round:1,before:5,after:4,own:false});
 assert.match(recapHTML(r,()=>'<img>',e.card),/凶戦士ブレイズ・クロー/);
});
test('Sound and vibration are separate, silent by default, and tolerate unsupported devices',()=>{
 let stored,calls=0,audio=0;
 const storage={getItem:()=>stored,setItem:(k,v)=>stored=v};
 const view={navigator:{vibrate(){calls++;}},AudioContext:class{constructor(){audio++;}}};
 assert.deepEqual(duelPrefs(storage),{think:'sync',sound:false,haptic:false});
 unlockDuelSound(storage,view);emitDuelFeedback('win',storage,view);assert.equal(calls+audio,0);
 storeDuelPref(storage,'haptic',true);emitDuelFeedback('attack',storage,view);assert.equal(calls,1);assert.equal(audio,0);
 storeDuelPref(storage,'sound',true);unlockDuelSound(storage,view);assert.equal(audio,1);
 assert.doesNotThrow(()=>emitDuelFeedback('charge',storage,{}));
 assert.equal(feedbackCue([{action:'effect',signal:'trigger'}]),'trigger');
 assert.equal(feedbackCue([{type:'break'}],'loss'),'loss');
});
test('Only participants can thank once after a completed arena match without changing its revision',async()=>{
 const {match,game,call,usage}=arenaFixture(),code=await match(),r=await game(1,code);
 await assert.rejects(call(1,'thanks',{code,send:true}));
 const result=await game(1,code,'resign',{revision:r.revision});
 await assert.rejects(call(3,'thanks',{code,send:true}));
 assert.deepEqual(await call(1,'thanks',{code,send:true}),{sent:true,received:false});
 const writes=usage.writes;await call(1,'thanks',{code,send:true});assert.equal(usage.writes,writes);
 assert.deepEqual(await call(2,'thanks',{code,send:true}),{sent:true,received:true});
 assert.deepEqual(await call(1,'thanks',{code}),{sent:true,received:true});
 assert.equal((await game(1,code)).revision,result.revision);
});
