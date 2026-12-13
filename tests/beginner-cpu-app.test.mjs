import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
import {e,data} from './target-fixture.mjs';import {createBeginnerBattle,isBeginnerLesson} from '../dist/beginner-practice.js';import {beginnerCPUOptions,chooseBeginnerCPU} from '../dist/beginner-cpu.js';
const source=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
const fn=name=>{const start=source.indexOf('function '+name+'(');assert.ok(start>=0);const end=source.indexOf('\nfunction ',start+1);return source.slice(start,end<0?undefined:end);};
test('actual app confirmation retains selected deck and CPU before native practice creation',()=>{
 const original={state:{winner:null},decks:[]},calls=[],c={battle:original,isBeginnerLesson,gameFinished:e.gameFinished,pendingPracticeStart:null,showDialog:(...a)=>calls.push(a),startPracticeScenario:(...a)=>calls.push(a)};vm.createContext(c);vm.runInContext(fn('requestBeginnerStart'),c);
 vm.runInContext("requestBeginnerStart('beginner-free','light','normal')",c);assert.equal(c.battle,original);assert.equal(c.pendingPracticeStart.deck,'light');assert.equal(c.pendingPracticeStart.cpu,'normal');assert.equal(c.pendingPracticeStart.battle,original);assert.match(calls[0][2],/beginner-confirm-start/);
 calls.length=0;vm.runInContext("requestBeginnerStart('beginner-free','light','bad')",c);assert.equal(calls.length,0);
 Object.assign(c,{createBeginnerBattle,randomSeed:()=>2836,closeDialog(){},beginManualBattle:(...args)=>calls.push(args),showPracticeGoal(){}});vm.runInContext(fn('startPracticeScenario'),c);vm.runInContext('startPracticeScenario(pendingPracticeStart.id,pendingPracticeStart.deck,pendingPracticeStart.cpu)',c);assert.equal(calls[0][2].preparedPractice.scenario.cpu,'normal');assert.equal(calls[0][2].preparedPractice.scenario.deck,'light');assert.equal(calls[0][2].practice,true);
});
test('actual app playback wiring selects easy only for a new easy tutorial, disposing the previous clock',()=>{
 const calls=[];let disposed=0;const c={battle:null,aiPlayback:null,aiPlaybackBattle:null,beginnerCPUOptions,createAIPlayback:opts=>{calls.push(opts);return{dispose(){disposed++;}};},battleCards:data.cards,saved:{},manualUI:{},AI_SPEEDS:{},document:{hidden:false},dialog:{open:false},view:'manual',setTimeout,clearTimeout};vm.createContext(c);vm.runInContext(fn('ensureAIPlayback'),c);
 const x=createBeginnerBattle('beginner-free');c.battle={state:x.state,practiceScenario:x.scenario};vm.runInContext('ensureAIPlayback()',c);assert.equal(calls[0].choose,chooseBeginnerCPU);assert.equal(calls[0].getState(),c.battle.state);assert.equal(calls[0].isActive(),true);vm.runInContext('ensureAIPlayback()',c);assert.equal(calls.length,1);
 c.battle={state:x.state};vm.runInContext('ensureAIPlayback()',c);assert.equal(disposed,1);assert.equal(calls[1].choose,undefined);assert.equal(calls[0].isActive(),false);
});
test('actual app rematch preserves easy or normal and keeps legacy free practice on normal',()=>{
 const calls=[],c={battle:null,gameFinished:e.gameFinished,startPracticeScenario:(...a)=>calls.push(a)};vm.createContext(c);vm.runInContext(fn('rematchManualBattle'),c);
 for(const cpu of['easy','normal',undefined]){const x=createBeginnerBattle('beginner-free',{deck:'light'});x.state.winner=0;x.state.phase='ended';x.scenario.cpu=cpu;c.battle={state:x.state,practiceScenario:x.scenario};vm.runInContext('rematchManualBattle()',c);assert.deepEqual(Array.from(calls.at(-1)),['beginner-free','light',cpu||'normal']);}
});
