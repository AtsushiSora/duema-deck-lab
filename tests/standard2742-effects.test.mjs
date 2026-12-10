import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyBatch,pick} from './target10000-fixture.mjs';
import {e,board,add,give,N,act,legal,restore,physical,has,online,room} from './duelist-family-fixture.mjs';
import {PRESETS,GEN,data} from './target-fixture.mjs';
import {manualModel,manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {createAIPlayback} from '../dist/ai-playback.js';
import {projectRoom,sealRoom,openRoom,createDuelService} from '../server/duel-core.mjs';
import {randomBytes} from 'node:crypto';
import {CARD_PRINTINGS} from '../dist/card-printings-data.js';
verifyBatch(2742);
const GOD='dmex08-085',RAP='dmex08-087',CAT='dmex08-133',GR='dmsd11-018',BAIKEN='dm29-s02';
function untilFact(s){for(let i=0;s.decision&&!s.decision.externalFact2742;i++){assert.ok(i<80);e.step(s,legal(s).find(a=>a.kind==='noBlock')||e.chooseAI(s));}}
function play(s,id,origin='hand'){s.phase='main';const x=add(s,s.active,origin,id);act(s,'play',a=>a.uid===x.uid&&(origin!=='grave'||a.role==='recycle416'));untilFact(s);return x;}
function answer(s,value){assert.equal(s.decision?.externalFact2742,true);pick(s,value);untilFact(s);}
function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');untilFact(s);}
for(const p of [0,1])for(const value of [false,true]){
 test('God draws two before actual observation and only a confirmed presence draws the third '+[p,value],()=>{
  let s=board(p);const x=play(s,GOD),ids=physical(s);assert.equal(s.players[p].hand.length,2);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,4);assert.equal(s.decision.task.fact,'god');assert.equal(s.decision.player,0);assert.ok(!has(s,p,'grave',x));s=restore(s);answer(s,value);assert.equal(s.players[p].hand.length,value?3:2);assert.ok(has(s,p,'grave',x));assert.equal(s.decision,null);assert.deepEqual(physical(s),ids);
 });
 for(const origin of ['hand','grave'])test('Rap blind discard, actual score and recital finish resolve in printed order '+[p,value,origin],()=>{
  let s=board(p);give(s,1-p,'hand',[N,'dm01-075','dm01-083']);const x=play(s,RAP,origin),ids=physical(s),rng=s.rng;assert.equal(s.players[1-p].hand.length,2);assert.equal(s.players[1-p].grave.length,1);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,origin==='grave'?5:3);assert.equal(s.decision.task.fact,'karaoke');assert.ok(!has(s,p,'grave',x)&&!has(s,p,'deck',x));s=restore(s);answer(s,value);assert.equal(s.players[1-p].hand.length,value?1:2);assert.equal(s.players[1-p].grave.length,value?2:1);if(!value)assert.equal(s.rng,rng);assert.ok(has(s,p,origin==='grave'?'deck':'grave',x));if(origin==='grave')assert.equal(s.players[p].deck.at(-1).uid,x.uid);assert.deepEqual(physical(s),ids);
 });
 test('Ichimatsu native GR summon, attack end actual cat and GR-bottom return '+[p,value],()=>{
  let s=board(p);give(s,p,'gr',[CAT,N]);const x=s.players[p].gr[0];play(s,GR);assert.ok(has(s,p,'battle',x));assert.equal(s.decision,null);s.turn++;const ids=physical(s);attack(s,x);assert.equal(s.players[1-p].shields.length,4);assert.equal(s.decision.task.fact,'cat');s=restore(s);answer(s,value);assert.equal(has(s,p,'battle',x),value);assert.equal(has(s,p,'gr',x),!value);if(!value)assert.equal(s.players[p].gr.at(-1).uid,x.uid);assert.deepEqual(physical(s),ids);
 });
 for(const id of [GOD,RAP,CAT])test('two accounts report then independently confirm; disagreement never applies a branch '+[p,value,id],async()=>{
  const s=board(p);s.externalFactActors2742=[0,1];if(id===CAT){const x=add(s,p,'battle',CAT);attack(s,x);}else {give(s,1-p,'hand',[N,N,N]);play(s,id);}
  const io=await online(s,2742),ids=physical(io.get()),beforeHands=io.get().players.map(x=>x.hand.length),key=randomBytes(32).toString('base64');
  const view=seat=>projectRoom(room(io.get()),{uid:seat?'g':'h'});
  assert.equal(io.get().decision.player,p);assert.equal(view(1-p).game.actions.length,0);assert.match(view(p).game.decision,/実際/);
  for(const q of [0,1])assert.equal(view(q).game.players[1-q].hand.length,0);
  let a=legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===value);await io.move(a);
  assert.equal(io.get().decision.player,1-p);assert.equal(io.get().decision.task.op,'g34_ExternalFactReview2742');assert.deepEqual(io.get().players.map(x=>x.hand.length),beforeHands);assert.equal(view(p).game.actions.length,0);assert.match(view(1-p).game.decision,/申告/);
  // Encryption round trips must preserve the reporter and the exact reported outcome.
  assert.deepEqual(openRoom(sealRoom(room(io.get()),key),key).game,io.get());
  await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===false));assert.equal(io.get().decision.task.op,'g34_ExternalFact2742');assert.equal(io.get().decision.player,p);assert.deepEqual(io.get().players.map(x=>x.hand.length),beforeHands);
  await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===value));
  await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===true));
  assert.equal(io.get().decision,null);assert.deepEqual(physical(io.get()),ids);assert.equal(io.get().log.filter(x=>x.type==='externalFactConfirmed').length,1);assert.equal(io.get().log.filter(x=>x.type==='externalFactDisputed').length,1);
  if(id===GOD)assert.equal(io.get().players[p].hand.length,value?3:2);if(id===RAP)assert.equal(io.get().players[1-p].hand.length,value?1:2);if(id===CAT)assert.equal(io.get().players[p].battle.some(x=>x.cardId===CAT),value);
 });
}
for(const p of [0,1]){
 test('manual mana is fully selected before any physical score is requested '+p,()=>{
  let s=board(p),x=add(s,p,'grave',RAP),mana=s.players[p].mana.filter(y=>y.cardId==='dm01-090').slice(0,5),rng=s.rng;
  e.step(s,legal(s).find(a=>a.uid===x.uid&&a.role==='recycle416'),{manualMana:true});assert.equal(s.decision.type,'manaPayment');for(const y of mana)act(s,'selectMana',a=>a.uid===y.uid);s=restore(s);act(s,'confirmMana');untilFact(s);assert.equal(s.decision.task.fact,'karaoke');assert.equal(s.rng,rng);assert.deepEqual(s.players[p].mana.filter(y=>y.tapped).map(y=>y.uid),mana.map(y=>y.uid));answer(s,false);
 });
 test('Rap finishes Baiken replacement and bounce before asking for the actual song score '+p,()=>{
  const s=board(p),x=add(s,1-p,'hand',BAIKEN);s.phase='main';const rap=add(s,p,'hand',RAP);act(s,'play',a=>a.uid===rap.uid);assert.ok(!s.decision.externalFact2742);pick(s,true);assert.ok(has(s,1-p,'battle',x));pick(s,x.uid);untilFact(s);assert.ok(has(s,1-p,'hand',x));assert.equal(s.decision.task.fact,'karaoke');answer(s,false);assert.ok(has(s,1-p,'hand',x));
 });
 test('God last-shield trigger resolves for zero mana with actual input before spell finish '+p,()=>{
  const s=board(1-p);give(s,p,'mana',[]);give(s,p,'shields',[GOD]);const x=add(s,1-p,'battle',N);s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');untilFact(s);assert.equal(s.decision.task.fact,'god');assert.equal(s.players[p].shields.length,0);assert.equal(s.players[p].hand.length,2);answer(s,true);assert.equal(s.players[p].hand.length,3);assert.equal(s.players[p].mana.length,0);assert.equal(s.winner,null);
 });
 test('ignored spells and ignored Ichimatsu never ask for a physical observation '+p,()=>{
  for(const id of [GOD,RAP]){const s=board(p);add(s,1-p,'battle',GEN);play(s,id);assert.equal(s.decision,null);assert.ok(!s.log.some(x=>x.type==='externalFactReported'));}
  const s=board(p),x=add(s,p,'battle',CAT,{g35Ignored:s.turn});attack(s,x);assert.equal(s.decision,null);assert.ok(has(s,p,'battle',x));
 });
 test('a cat creature on the table does not substitute for an actual cat '+p,()=>{
  const s=board(p),x=add(s,p,'battle',CAT);add(s,p,'battle','dmr19-058');attack(s,x);assert.equal(s.decision.task.fact,'cat');answer(s,false);assert.ok(!has(s,p,'battle',x));
 });
 test('Ichimatsu destroyed during a blocked battle has no surviving attack-end ability '+p,()=>{
  const s=board(p),x=add(s,p,'battle',CAT),b=add(s,1-p,'battle','dm01-048');s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');act(s,'block',a=>a.uid===b.uid);untilFact(s);assert.ok(!has(s,p,'battle',x));assert.equal(s.decision,null);
 });
 test('own grave recital needs five mana, a dark civilization and an accessible grave '+p,()=>{
  const s=board(p),x=add(s,p,'grave',RAP);give(s,p,'mana',['dm01-090',N,N,N]);assert.ok(!legal(s).some(a=>a.uid===x.uid));add(s,p,'mana',N);assert.equal(legal(s).find(a=>a.uid===x.uid).cost,5);give(s,p,'mana',Array(6).fill(N));assert.ok(!legal(s).some(a=>a.uid===x.uid));add(s,p,'mana','dm01-090');add(s,1-p,'battle','dmrp22-042');assert.ok(!legal(s).some(a=>a.uid===x.uid));
 });
 test('free grave execution does not acquire recital payment or its bottom replacement '+p,()=>{
  const s=board(p),x=add(s,p,'grave',RAP);give(s,1-p,'hand',[N,N]);s.extTasks=[{op:'g34_Execute',p,source:'dmr09-016',origin:'grave',spellOnly:true,max:3}];act(s,'toAttack');pick(s,x.uid);untilFact(s);answer(s,false);assert.ok(has(s,p,'grave',x));assert.ok(!has(s,p,'deck',x));assert.equal(s.players[p].mana.filter(y=>y.tapped).length,0);
 });
 test('God deck exhaustion stops before a later question or draws beyond available cards '+p,()=>{
  const s=board(p);give(s,p,'deck',[N,N]);play(s,GOD);assert.equal(s.winner,1-p);assert.equal(s.decision,null);assert.ok(!s.log.some(x=>x.type==='externalFactReported'));
 });
 test('alternate Ichimatsu artwork retains its canonical ability and actual-cat rule '+p,()=>{
  const s=board(p),x=add(s,p,'battle',CAT,{artId:'dmex08-134'});assert.ok(CARD_PRINTINGS.some(x=>x[0]===CAT&&x[1]==='dmex08-134'));attack(s,x);answer(s,true);assert.ok(has(s,p,'battle',x));assert.equal(x.artId,'dmex08-134');assert.equal(x.cardId,CAT);
 });
 for(const id of [GOD,RAP,CAT])test('local human owns physical input for either CPU; AI never guesses and spectator UI offers both choices '+[p,id],()=>{
  const s=board(p);if(id===CAT)attack(s,add(s,p,'battle',CAT));else play(s,id);const before=JSON.stringify(s);assert.equal(e.chooseAI(s),null);assert.equal(e.chooseHeuristicAI(s),null);assert.deepEqual(e.rankHeuristicActions(s),[]);assert.equal(e.analyzeAI(s).action,null);assert.equal(JSON.stringify(s),before);assert.equal(s.decision.player,0);
  for(const spectator of [false,true]){const ui={...newManualUI(),spectator},model=manualModel(s,ui);assert.equal(model.human,true);assert.equal(model.title,s.decision.title);assert.match(model.help,/実際/);const html=manualScreenHTML(s,ui,{art:()=>'',icon:()=>''});for(const c of s.decision.choices)assert.ok(html.includes(c.label));assert.ok(html.includes('data-action="manual-primary"'));let called=0,timers=0;const clock=createAIPlayback({getState:()=>s,spectator,choose:()=>{called++;return legal(s)[0];},timer:()=>++timers,cancelTimer:()=>{}});clock.start();clock.next();assert.equal(called,0);assert.equal(timers,0);clock.dispose();}
  assert.equal(JSON.stringify(s),before);
 });
}
test('ordinary spectator stays read-only and createGame defaults preserve old save shape',()=>{
 const s=board();assert.equal(manualModel(s,{spectator:true}).human,false);assert.ok(!Object.hasOwn(s,'externalFactActors2742'));
 for(const invalid of [[],[0],[0,2],['0',1],{}])assert.throws(()=>e.createGame([PRESETS[0],PRESETS[1]],{externalFactActors2742:invalid}));
 const map=[0,1],g=e.createGame([PRESETS[0],PRESETS[1]],{externalFactActors2742:map});map[0]=1;assert.deepEqual(g.externalFactActors2742,[0,1]);
});
test('a complete unattended simulation requiring actual input ends unresolved, never guesses or reports a draw',()=>{
 const basics=data.cards.filter(c=>c.type==='creature'&&c.cost<=2&&!c.text&&c.limit===4).slice(0,8);assert.equal(basics.length,8);const deck={name:'実結果待ち',cards:[GOD,RAP,...basics.map(x=>x.id)].map(id=>({id,count:4}))};assert.deepEqual(e.validateDeck(deck),[]);
 const s=e.runGame([deck,deck],{seed:2742});assert.equal(s.winner,null);assert.equal(s.outcome.kind,'unresolved');assert.equal(s.outcome.cause,'external-input-required');assert.ok(!s.log.some(x=>x.type==='externalFactReported'));assert.equal(e.runSummary(s).outcome.kind,'unresolved');
});
for(const p of [0,1])test('server rejects another account reporting or confirming and replaying confirmation cannot draw twice '+p,async()=>{
 const s=board(p);s.externalFactActors2742=[0,1];play(s,GOD);const key=randomBytes(32).toString('base64');let n=0,stored={doc:sealRoom(room(s),key),version:'v0'};
 const service=createDuelService({key,store:{getRoom:async()=>structuredClone(stored),commit:async({doc,previous})=>{assert.equal(previous,stored.version);stored={doc,version:'v'+ ++n};}}}),get=()=>openRoom(stored.doc,key),user=q=>({uid:q?'g':'h'}),body=()=>({code:get().code,revision:get().revision,actionId:legal(get().game).find(a=>get().game.decision.choices[a.choice].value===true).id,requestId:'authority2742-'+String(n).padStart(20,'0')});
 let b=body();await assert.rejects(()=>service.move(b,user(1-p),user(1-p).uid),e=>e.code==='move/illegal');await service.move(b,user(p),user(p).uid);b=body();await assert.rejects(()=>service.move(b,user(p),user(p).uid),e=>e.code==='move/illegal');await service.move(b,user(1-p),user(1-p).uid);const result=JSON.stringify(get().game);await service.move(b,user(1-p),user(1-p).uid);assert.equal(JSON.stringify(get().game),result);assert.equal(get().game.players[p].hand.length,3);assert.equal(get().game.log.filter(x=>x.type==='externalFactConfirmed').length,1);
});
test('newly created friend room assigns independent actual observers to the two authenticated seats',async()=>{
 const key=randomBytes(32).toString('base64'),rooms=new Map(),sessions=new Map();let n=0;
 const service=createDuelService({key,seed:()=>42,store:{getRoom:async code=>rooms.get(code)||null,getSession:async uid=>sessions.get(uid)||null,commit:async({doc,session})=>{rooms.set(doc.code,{doc,version:'v'+ ++n});if(session)sessions.set(session.uid,{code:doc.code,version:'v'+n});}}});
 const h={uid:'h'},g={uid:'g'},w=await service.create({deck:PRESETS[0],requestId:'external2742-create-0001'},h,h.uid);await service.join({code:w.code,deck:PRESETS[1],requestId:'external2742-join-000001'},g,g.uid);assert.deepEqual(openRoom(rooms.get(w.code).doc,key).game.externalFactActors2742,[0,1]);
});
