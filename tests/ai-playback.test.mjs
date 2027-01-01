import test from 'node:test';import assert from 'node:assert/strict';
import {e,PRESETS,inst,setup,give} from './target-fixture.mjs';
import {createAIPlayback,aiPublicSnapshot,aiActionCue,aiResultCues,aiPlaybackHTML,AI_SPEEDS} from '../dist/ai-playback.js';
function harness(s){let nextId=0,active=true,blocked=false;const tasks=new Map(),renders=[];const p=createAIPlayback({getState:()=>s,isActive:()=>active,isBlocked:()=>blocked,timer:(fn,delay)=>{tasks.set(++nextId,{fn,delay});return nextId},cancelTimer:id=>tasks.delete(id),onChange:x=>renders.push(x)});return {p,tasks,renders,setActive:x=>active=x,setBlocked:x=>blocked=x,fire(){const entry=tasks.entries().next().value;if(!entry)return;const [id,{fn}]=entry;tasks.delete(id);fn()},flush(){for(let n=0;n<100&&tasks.size;n++)this.fire()}};}
test('AI announces first, waits two seconds and executes exactly one validated move; effects wait before the next action',()=>{const s=e.createGame([PRESETS[0],PRESETS[0]],{seed:42,first:1}),h=harness(s),before=structuredClone(s);h.p.start();assert.deepEqual(s,before);assert.equal(h.p.snapshot().cue.stage,'before');assert.equal([...h.tasks.values()][0].delay,2000);h.fire();assert.equal(s.actions,1);assert.equal(h.p.snapshot().cue.stage,'result');assert.ok(h.p.snapshot().cue.text.includes('マナ'));h.fire();assert.equal(s.actions,1);assert.equal(h.p.snapshot().cue.stage,'before');h.fire();assert.equal(s.actions,2);h.p.dispose();});
test('pause cancels queued timers, next advances one presentation stage and stays paused; stale callbacks cannot execute twice',()=>{const s=e.createGame([PRESETS[0],PRESETS[0]],{first:1}),h=harness(s);h.p.start();const stale=[...h.tasks.values()][0].fn;h.p.togglePause();assert.equal(h.tasks.size,0);stale();assert.equal(s.actions,0);h.p.next();assert.equal(s.actions,1);assert.equal(h.p.snapshot().paused,true);assert.equal(h.tasks.size,0);stale();assert.equal(s.actions,1);h.p.next();assert.equal(s.actions,1);h.p.next();assert.equal(s.actions,2);h.p.dispose();});
test('speed changes affect only timing, background/dialog suspension never moves and resume schedules one timer',()=>{const s=e.createGame([PRESETS[0],PRESETS[0]],{first:1}),h=harness(s);h.p.start();for(const speed of ['slow','fast','fastest','normal']){h.p.setSpeed(speed);assert.equal(h.tasks.size,1);assert.equal([...h.tasks.values()][0].delay,AI_SPEEDS[speed].delay);assert.equal(s.actions,0)}h.setBlocked(true);h.fire();assert.equal(s.actions,0);assert.equal(h.tasks.size,0);h.p.start();assert.equal(h.tasks.size,0);h.setBlocked(false);h.p.start();assert.equal(h.tasks.size,1);h.setActive(false);h.fire();assert.equal(s.actions,0);h.setActive(true);h.p.start();h.fire();assert.equal(s.actions,1);h.p.dispose();});
test('changed states invalidate announced actions instead of playing a stale id, and disposal permanently stops callbacks',()=>{const s=e.createGame([PRESETS[0],PRESETS[0]],{first:1}),h=harness(s);h.p.start();e.step(s,e.getLegalActions(s).find(a=>a.kind==='skipCharge'));h.fire();assert.equal(s.actions,1);assert.equal(h.p.snapshot().cue,null);h.p.start();const stale=[...h.tasks.values()][0]?.fn;h.p.dispose();stale?.();h.p.start();assert.equal(h.tasks.size,0);assert.equal(s.actions,1);});
test('snapshots and announcements contain no opponent private identities, and result cues redact hidden card names and artwork',()=>{const s=e.createGame([PRESETS[0],PRESETS[0]],{first:1}),hidden=s.players[1].hand[0],before=aiPublicSnapshot(s),name=e.card(hidden).name;const json=JSON.stringify(before);assert.ok(!json.includes(hidden.uid));assert.ok(!JSON.stringify(aiActionCue(s,e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===hidden.uid))).includes(name));s.log.push({turn:1,player:1,type:'peek',text:`見たカード：${name}`,cardId:hidden.cardId});const cues=aiResultCues(before,s);assert.ok(!JSON.stringify(cues).includes(name));assert.equal(cues[0].cardId,null);assert.match(cues[0].text,/非公開/);const old=aiPublicSnapshot(s);s.log.push({turn:1,player:1,type:'draw',text:'カードを2枚引いた'});const draw=aiResultCues(old,s)[0];assert.equal(draw.cardId,null);assert.deepEqual(draw.zones,['1:deck','1:hand']);});
test('public attacks identify both endpoints; resolving a summon and draw is explained in log order without another move',()=>{const s=setup();s.active=1;give(s,1,'battle',['dm01-108']);s.phase='attack';const a=e.getLegalActions(s).find(a=>a.kind==='attack'),cue=aiActionCue(s,a);assert.ok(cue.keys.includes('creature:1:'+a.uid));assert.ok(cue.keys.some(k=>k.startsWith('shield:0:')||k==='player:0'));const before=aiPublicSnapshot(s);s.log.push({turn:1,player:1,type:'play',cardId:'dm01-108',text:'クリーチャーを召喚'},{turn:1,player:1,type:'draw',text:'カードを2枚引いた'});const cues=aiResultCues(before,s);assert.deepEqual(cues.map(c=>c.text),['クリーチャーを召喚','カードを2枚引いた']);});
test('paused playback has reachable controls, exposes the full explanation action and escapes text',()=>{const html=aiPlaybackHTML({cue:{label:'能力',text:'<script>hello</script>'},speed:'slow',paused:true,hasNext:true,position:2,total:3});assert.match(html,/一時停止中/);assert.match(html,/2\/3/);for(const action of ['manual-ai-detail','manual-ai-pause','manual-speed','manual-log'])assert.ok(html.includes(`data-action="${action}"`));assert.match(html,/&lt;script&gt;/);assert.ok(!html.includes('<script>'));assert.doesNotMatch(html,/data-action="manual-ai-next"/);const ended=aiPlaybackHTML({cue:{label:'結果',text:'処理済み'},hasNext:false,thinking:true});assert.doesNotMatch(ended,/data-action="manual-ai-next"/);assert.match(ended,/<button type="button" data-action="manual-log" aria-label="対戦ログを開く">ログ<\/button>/);});

test('initial human turns retain the log toolbar without a cue or a pending AI action',()=>{
 const s=e.createGame([PRESETS[0],PRESETS[0]],{first:0}),h=harness(s),before=structuredClone(s);
 for(const paused of[false,true]){const html=aiPlaybackHTML({...h.p.snapshot(),paused});assert.doesNotMatch(html,/data-action="manual-ai-next"/);assert.match(html,/data-action="manual-log"/);assert.match(html,/対戦ログ/);assert.ok(!html.includes('一時停止中 ·'));}
 assert.deepEqual(s,before);assert.equal(h.tasks.size,0);assert.equal(aiPlaybackHTML(null),'');h.p.dispose();
});

test('a human block decision stops AI execution until the human responds',()=>{const s=setup();s.active=1;s.phase='attack';give(s,1,'battle',['dm01-108']);give(s,0,'battle',['dm01-075']);const h=harness(s);h.p.start();h.fire();assert.equal(s.decision?.player,0);const actions=s.actions;h.flush();h.p.start();h.p.next();assert.equal(s.actions,actions);assert.equal(s.decision?.type,'block');h.p.dispose();});

test('presentation timing preserves the exact seeded engine outcome across complete games',()=>{for(const seed of [7,42,91]){const decks=[PRESETS[0],PRESETS[1]],s=e.createGame(decks,{seed,first:seed%2}),expected=e.runGame(decks,{seed,first:seed%2}),h=harness(s);for(let n=0;n<15000&&s.winner===null&&s.actions<2500;n++){if(e.getLegalActions(s)[0]?.player===0){const before=h.p.capture();h.p.reset();e.step(s,e.chooseAI(s));h.p.recordHuman(before);}h.p.start();h.fire();}assert.notEqual(s.winner,null,'the clock must not stall');assert.deepEqual(s,expected,'presentation must not change a rule, draw or strategy');h.p.dispose();}});

test('draw narration never reveals an identity even when an identical card is already public',()=>{const s=setup();give(s,1,'battle',['dm01-108']);give(s,1,'hand',['dm01-108']);const before=aiPublicSnapshot(s);s.log.push({turn:1,player:1,type:'draw',cardId:'dm01-108',text:e.card('dm01-108').name+'を1枚引いた'});const cue=aiResultCues(before,s)[0];assert.equal(cue.cardId,null);assert.equal(cue.text,'カードを1枚引いた');});

test('an empty worker reply pauses once and permits retry without executing another move',async()=>{
 const s=setup();s.active=1;
 let replies=0,n=0;
 const clock=createAIPlayback({getState:()=>s,choose:async()=>++replies===1?null:e.getLegalActions(s)[0],timer:()=>++n,cancelTimer:()=>{}});
 clock.start();await Promise.resolve();
 assert.ok(clock.snapshot().paused);
 assert.equal(clock.snapshot().cue.stage,'error');
 assert.equal(n,0);
 clock.next();await Promise.resolve();
 assert.equal(replies,2);
 assert.equal(clock.snapshot().pending,1);
 clock.dispose();
});
test('a repeated CPU action pauses at the boundary and never invents an outcome',()=>{
 const s=setup();s.active=1;
 const a=e.getLegalActions(s)[0];
 let calls=0;
 const clock=createAIPlayback({getState:()=>s,choose:()=>a,legal:()=>[a],execute(){calls++;s.actions++;}});
 for(let i=0;i<26;i++)clock.next();
 assert.equal(calls,12);
 assert.equal(clock.snapshot().cue.stage,'error');
 assert.equal(s.winner,null);
 clock.next();clock.next();
 assert.equal(calls,13);clock.dispose();
});
test('restoring an identical position invalidates the old announced move',()=>{
 let s=setup();s.active=1;let calls=0;
 const c=createAIPlayback({getState:()=>s,choose:x=>e.getLegalActions(x)[0],execute:()=>calls++});
 c.next();s=structuredClone(s);c.next();assert.equal(calls,0);
 c.next();c.next();assert.equal(calls,1);c.dispose();
});
for(const rejected of [false,true])test('replaced position reschedules CPU after stale '+(rejected?'error':'reply'),async()=>{
 let s=setup();s.active=1;let fire,calls=0;
 const c=createAIPlayback({getState:()=>s,timer:fn=>{fire=fn;return 1;},cancelTimer(){},choose:async x=>{
  if(++calls===1&&rejected)throw Error('stale');return e.getLegalActions(x)[0];
 }});
 c.start();s=structuredClone(s);await new Promise(r=>setImmediate(r));
 assert.equal(c.snapshot().paused,false);assert.equal(c.snapshot().pending,0);
 fire();await new Promise(r=>setImmediate(r));assert.equal(calls,2);assert.equal(c.snapshot().pending,1);c.dispose();
});
test('an invalid synchronous CPU reply pauses instead of repeating forever',()=>{
 const s=setup();s.active=1;
 const c=createAIPlayback({getState:()=>s,choose:()=>({...e.getLegalActions(s)[0],id:-1})});
 c.start();assert.ok(c.snapshot().paused);assert.equal(c.snapshot().cue.stage,'error');
 assert.equal(s.actions,0);c.dispose();
});
test('alternating decisions pause before another cycle and a reset clears the history',()=>{
 const s=setup();s.active=1;
 const a=e.getLegalActions(s)[0],choices=[a,{...a,id:123}];
 const clock=createAIPlayback({getState:()=>s,choose:()=>choices[s.actions%2],legal:()=>choices,execute(){s.actions++;}});
 for(let i=0;i<26;i++)clock.next();
 assert.equal(s.actions,12);assert.equal(clock.snapshot().cue.stage,'error');assert.equal(e.gameFinished(s),false);
 clock.reset();clock.next();clock.next();assert.equal(s.actions,13);clock.dispose();
});
test('long alternating effects with a changing remaining count keep resolving',()=>{
 const s=setup();s.active=1;
 const a=e.getLegalActions(s)[0];s.decision={type:'extended',player:1,remaining:30};
 const clock=createAIPlayback({getState:()=>s,choose:()=>a,legal:()=>[a],execute(){s.actions++;s.decision.remaining--;}});
 for(let i=0;i<36;i++)clock.next();
 assert.equal(s.actions,18);clock.dispose();
});
for(const period of [8,12,16])test(period+'-step loop pauses before starting its seventh cycle',()=>{
 const s=setup();s.active=1;
 const a=e.getLegalActions(s)[0],choices=Array.from({length:period},(_,id)=>({...a,id}));
 const clock=createAIPlayback({getState:()=>s,choose:()=>choices[s.actions%period],legal:()=>choices,execute(){s.actions++;}});
 for(let i=0;i<period*12+2;i++)clock.next();
 assert.equal(s.actions,period*6);assert.equal(clock.snapshot().cue.stage,'error');clock.dispose();
});
test('an identical choice on a shrinking queue is progress',()=>{
 const s=setup();s.active=1;
 const a=e.getLegalActions(s)[0];s.pendingEffects=Array(25).fill({player:1});
 const clock=createAIPlayback({getState:()=>s,choose:()=>a,legal:()=>[a],execute(){s.actions++;s.pendingEffects.pop();}});
 for(let i=0;i<40;i++)clock.next();
 assert.equal(s.actions,20);clock.dispose();
});

test('growing a stack beneath the same creature is progress, not a cycle',()=>{
 const s=setup();s.active=1;give(s,1,'battle',['dm01-108']);
 const a=e.getLegalActions(s)[0],stack=s.players[1].battle[0].under=[];
 const clock=createAIPlayback({getState:()=>s,choose:()=>a,legal:()=>[a],execute(){s.actions++;stack.push(inst('dm01-108'));}});
 for(let i=0;i<40;i++)clock.next();
 assert.equal(stack.length,20);clock.dispose();
});

test('only a forced pass gets shorter when there is a block decision',()=>{
 for(const [mode,watch,optional,expected] of [['normal',false,false,450],['normal',true,false,2000],['slow',false,false,3000],['normal',false,true,2000],['fastest',false,false,200]]){
  const s=setup();s.decision={type:'block',player:1};
  const a={kind:'noBlock',player:1},moves=optional?[a,{kind:'block',player:1}]:[a];
  let delay=0;
  const p=createAIPlayback({getState:()=>s,spectator:watch,choose:()=>a,legal:()=>moves,speed:mode,timer:(_,ms)=>{delay=ms;return 1},cancelTimer:()=>{}});
  p.start();assert.equal(delay,expected);p.dispose();
 }
});

test('only an uneventful CPU phase result shortens the second wait',()=>{
 for(const [speed,watch,effect,expected] of [['normal',false,false,450],['slow',false,false,3000],['normal',true,false,2000],['normal',false,true,2000],['fastest',false,false,200]]){
  const s=setup();s.active=1;s.phase='main';const a={kind:'toAttack',player:1};
  let cb,delay;
  const p=createAIPlayback({getState:()=>s,spectator:watch,speed,choose:()=>a,legal:()=>[a],
   execute:()=>{s.actions++;s.phase='attack';s.log.push({type:effect?'trigger':'phase',text:'phase',player:1});},
   timer:(fn,ms)=>{cb=fn;delay=ms;return 1;},cancelTimer(){}});
  p.start();cb();assert.equal(delay,expected);p.dispose();
 }
});
