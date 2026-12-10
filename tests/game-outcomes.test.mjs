import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
import test from 'node:test';import assert from 'node:assert/strict';import {randomBytes}from'node:crypto';
import {createDuelService,openRoom,sealRoom,DuelError,ROOM_LIFETIME}from'../server/duel-core.mjs';import{createDuelHandler}from'../server/duel-handler.mjs';import{createFirestoreStore}from'../server/duel-store.mjs';import{e,PRESETS,setup as gameFixture,inst,cast,drain,data,snapshot,details}from'./target-fixture.mjs';
const key=randomBytes(32).toString('base64'),host={uid:'host-uid',name:'自分'},guest={uid:'guest-uid',name:'友達'},third={uid:'third-uid',name:'第三者'},requestId=n=>'request-'+String(n).padStart(16,'0');
function setup(){const rooms=new Map(),sessions=new Map();let version=0,time=1700000000000,codes=0,writes=0;const store={async getRoom(code,token){const r=rooms.get(code);if(r&&r.doc.phase!=='waiting'&&![r.doc.hostUid,r.doc.guestUid].includes(token))throw new DuelError('room/forbidden','参加者のみ',403);return r?structuredClone(r):null;},async getSession(uid,token){assert.equal(uid,token);return structuredClone(sessions.get(uid)||null);},async commit({doc,previous,session},token){const current=rooms.get(doc.code);if(current?(current.version!==previous):previous!==null)throw new DuelError('room/conflict','更新競合',409);if(session){const prior=sessions.get(session.uid);if(prior?prior.version!==session.previous:session.previous!==null)throw new DuelError('room/conflict','セッション更新競合',409);}assert.ok([doc.hostUid,doc.guestUid].includes(token));rooms.set(doc.code,{doc:structuredClone(doc),version:'v'+ ++version});if(session)sessions.set(session.uid,{code:session.code,version:'v'+version});writes++;}};const service=createDuelService({store,key,now:()=>time,seed:()=>42,code:()=>String(++codes).padStart(16,'A')});return{service,store,rooms,sessions,get writes(){return writes;},advance:ms=>time+=ms,raw:code=>openRoom(rooms.get(code).doc,key),async start(){const waiting=await service.create({deck:PRESETS[0],requestId:requestId('create')},host,host.uid);const joined=await service.join({code:waiting.code,deck:PRESETS[1],requestId:requestId('join')},guest,guest.uid);return {code:waiting.code,joined};}};}
const move=(h,room,id='move')=>{const raw=h.raw(room.code),a=e.chooseAI(raw.game),user=a.player?guest:host;return h.service.move({code:room.code,revision:room.revision,actionId:a.id,requestId:requestId(id)},user,user.uid);};
import {gameOutcome,endWithoutWinner,outcomeLabel} from '../dist/game-outcome.js';
import {manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {createAIPlayback} from '../dist/ai-playback.js';
import {encodeBattleData,decodeBattleData,recordBattleAction} from '../dist/battle-insights.js';
import {validateBattleResume} from '../dist/app-updates.js';
import {recordManualResult,manualResultSummary} from '../dist/opponent-progress.js';
import {createCatalogue} from '../dist/catalogue.js';
import {createLocalTournament,recordTournamentMatch,validLocalTournament} from '../dist/local-tournament.js';
import {simulateTournamentMatch} from '../dist/tournament-simulation.js';
const registry=createCatalogue(snapshot,data.cards,details),body=(r,n,more={})=>({code:r.code,revision:r.revision,requestId:requestId(n),...more});
const html=s=>manualScreenHTML(s,{...newManualUI(),mobilePanel:'actions',mobile:true},{art:()=>'',icon:()=>'',displayCard:e.card});
for(const kind of ['draw','mutual-loss','unresolved'])test('terminal '+kind+' keeps null winner, blocks moves and AI, survives encoded save',()=>{
 const s=gameFixture(),a=e.getLegalActions(s)[0];s.decision={type:'test'};endWithoutWinner(s,kind,'理由<test>');
 assert.equal(s.winner,null);assert.equal(e.gameFinished(s),true);assert.equal(e.chooseAI(s),null);assert.deepEqual(e.getLegalActions(s),[]);
 const before=JSON.stringify(s);e.step(s,a);assert.equal(JSON.stringify(s),before);assert.equal(s.decision,null);
 const battle=decodeBattleData(encodeBattleData({decks:PRESETS.slice(0,2),state:s}));validateBattleResume(battle,e.ENGINE_VERSION,e.getLegalActions);assert.equal(gameOutcome(battle.state),kind);
 assert.match(html(s),new RegExp(outcomeLabel(s)));assert.ok(!html(s).includes('相手AIが考えています'));
 let moves=0;const playback=createAIPlayback({getState:()=>s,spectator:true,execute:()=>moves++,timer:()=>1,cancelTimer(){}});playback.start();playback.next();assert.equal(moves,0);assert.equal(playback.snapshot().hasNext,false);playback.dispose();
});
test('legacy ongoing, win, room draw and forced rematch retain their meanings',()=>{
 for(const [state,kind]of [[{winner:null,phase:'main'},null],[{winner:0},'win'],[{winner:1},'win'],[{winner:null,draw:true},'draw'],[{winner:null,phase:'rematch'},'rematch']])assert.equal(gameOutcome(JSON.parse(JSON.stringify(state))),kind);
 const s=gameFixture();endWithoutWinner(s,'draw','合意');endWithoutWinner(s,'unresolved','変更');assert.equal(s.outcome.kind,'draw');assert.throws(()=>endWithoutWinner(gameFixture(),'invalid','x'));
});
for(const first of [0,1])test('simultaneous empty libraries have two losers regardless of active seat '+first,()=>{
 const s=gameFixture();s.active=first;s.players.forEach(p=>p.deck=[]);e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));assert.equal(s.winner,null);assert.deepEqual(s.outcome,{kind:'mutual-loss',cause:'deck',losers:[0,1]});assert.equal(s.log.filter(e=>e.type==='finish').length,1);
});
test('QA42372 Chushi really moves both libraries before simultaneous defeat',()=>{
 const s=gameFixture(),tops=s.players.map(p=>p.deck.slice(0,2).map(x=>x.uid));s.players.forEach(p=>p.deck=p.deck.slice(0,2));cast(s,'dm22ex1-036');drain(s);
 assert.equal(gameOutcome(s),'mutual-loss');for(const p of[0,1]){assert.equal(s.players[p].deck.length,0);assert.ok(tops[p].every(uid=>s.players[p].mana.some(x=>x.uid===uid&&x.tapped)));}
});
for(const which of[0,1])test('only player '+which+' loses when its library empties alone',()=>{const s=gameFixture();s.players[which].deck=[];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));assert.equal(s.winner,1-which);assert.equal(s.outcome,undefined);});
test('one and both loss prevention effects are respected before declaring mutual loss',()=>{
 for(const protectedSeats of[[0],[1],[0,1]]){const s=gameFixture();s.players.forEach(p=>p.deck=[]);s.g12NoLose=protectedSeats.map(p=>({p,turn:s.turn}));e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));assert.equal(s.winner,protectedSeats.length===2?null:protectedSeats[0]);assert.equal(s.outcome,undefined);}
});
for(const owners of[[0],[1],[0,1]])test('Maximum loss replacements survive mid-choice save '+owners.join(','),()=>{
 let s=gameFixture();s.players.forEach(p=>p.deck=[]);for(const p of owners)s.players[p].battle.push(inst('dmrp04s-s08'));
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));assert.ok(s.lossEvent);s=decodeBattleData(encodeBattleData({state:s})).state;
 for(let n=0;s.decision&&n<8;n++)e.step(s,e.chooseAI(s));assert.equal(s.winner,owners.length===2?null:owners[0]);assert.equal(s.outcome,undefined);assert.equal(s.concurrentLosses,undefined);
});
test('declining both optional replacements gives mutual loss only after both choices',()=>{
 const s=gameFixture();s.players.forEach(p=>{p.deck=[];p.battle.push(inst('dmrp04s-s08'));});e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));
 for(let i=0;i<2;i++){assert.equal(s.winner,null);assert.equal(s.outcome,undefined);const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice]?.value===null);assert.ok(a);e.step(s,a);}
 assert.equal(gameOutcome(s),'mutual-loss');
});
test('aggregate counts draws, both losses and unresolved separately with draw excluded from win rate',()=>{
 const base=e.runSummary(gameFixture()),games=[{...base,winner:0},{...base,winner:1},{...base,outcome:{kind:'draw'}},{...base,outcome:{kind:'mutual-loss'}},{...base,outcome:{kind:'unresolved'}},{...base}];const a=e.aggregate(games);
 assert.equal(a.wins,1);assert.equal(a.losses,2);assert.equal(a.mutualLosses,1);assert.equal(a.draws,1);assert.equal(a.unresolved,2);assert.equal(a.completed,4);assert.equal(a.rate,1/3);
});
test('manual result receipts record reasons once, include both loss as loss and preserve legacy data',()=>{
 let progress={legacy:{wins:4,losses:2}},i=0;
 for(const kind of['draw','mutual-loss','unresolved']){const state=gameFixture();endWithoutWinner(state,kind,'終了理由');const battle={manualGame:'receipt-'+i++,decks:PRESETS.slice(0,2),state};progress=recordManualResult(progress,battle,registry);assert.equal(recordManualResult(progress,decodeBattleData(encodeBattleData(battle)),registry),progress);}
 assert.deepEqual(progress.legacy,{wins:4,losses:2});const r=manualResultSummary(progress,{decks:PRESETS.slice(0,2)},registry);assert.equal(r.losses,1);assert.equal(r.draws,1);assert.equal(r.mutualLosses,1);assert.equal(r.unresolved,1);assert.equal(r.winRate,0);assert.equal(r.games,3);assert.ok(Object.values(progress).some(x=>x.results?.every(r=>r.reason==='終了理由')));
});
test('committed spectator/manual safety limits are unresolved rather than draws',()=>{
 const state=gameFixture();state.actions=2499;const battle={state};recordBattleAction(battle,e.getLegalActions(state).find(a=>a.kind==='toAttack'),{},e.step);assert.equal(gameOutcome(state),'unresolved');assert.equal(state.winner,null);
});
test('online draw requires the other account approval, publishes no private data, persists and is idempotent',async()=>{
 const h=setup(),{joined:r}=await h.start(),offered=await h.service.offerDraw(body(r,'offer'),host,host.uid);assert.equal(offered.phase,'playing');assert.equal(offered.drawOffer.seat,0);
 const b=body(offered,'accept',{offerId:offered.drawOffer.id});await assert.rejects(h.service.acceptDraw(b,host,host.uid),e=>e.code==='draw/forbidden');
 const done=await h.service.acceptDraw(b,guest,guest.uid);assert.equal(done.phase,'finished');assert.equal(done.game.winner,null);assert.equal(done.game.outcome.kind,'draw');assert.equal(done.drawOffer,undefined);
 assert.equal((await h.service.acceptDraw(b,guest,guest.uid)).revision,done.revision);
 for(const u of[host,guest]){const view=await h.service.get(r.code,u,u.uid);assert.equal(view.game.outcome.kind,'draw');assert.deepEqual(view.game.actions,[]);assert.equal(view.game.players[1-view.seat].hand.length,0);assert.match(onlineScreenHTML({room:view,connected:true},{user:u}),/引き分け/);assert.equal(await h.service.resume(u,u.uid),null);}
 await assert.rejects(h.service.move(body(done,'finished',{actionId:0}),host,host.uid),e=>e.code==='room/phase');
});
test('draw decline, cancellation, stale proposals, stale revisions and outsiders cannot end a game',async()=>{
 const h=setup(),{joined:r}=await h.start();let v=await h.service.offerDraw(body(r,'a'),host,host.uid),old=v.drawOffer.id;
 await assert.rejects(h.service.withdrawDraw(body(v,'wrong',{offerId:old}),guest,guest.uid),e=>e.code==='draw/forbidden');
 v=await h.service.declineDraw(body(v,'decline',{offerId:old}),guest,guest.uid);assert.equal(v.phase,'playing');assert.equal(v.drawOffer,undefined);
 v=await h.service.offerDraw(body(v,'new'),host,host.uid);await assert.rejects(h.service.acceptDraw(body(v,'stale',{offerId:old}),guest,guest.uid),e=>e.code==='draw/stale');
 await assert.rejects(h.service.acceptDraw({...body(v,'revision',{offerId:v.drawOffer.id}),revision:1},guest,guest.uid),e=>e.code==='room/conflict');
 await assert.rejects(h.service.acceptDraw(body(v,'outsider',{offerId:v.drawOffer.id}),third,third.uid),e=>e.code==='room/forbidden');
 v=await h.service.withdrawDraw(body(v,'withdraw',{offerId:v.drawOffer.id}),host,host.uid);assert.equal(v.phase,'playing');assert.equal(v.drawOffer,undefined);
});
test('draw proposal controls work for either seat and remain disabled when disconnected',async()=>{
 const h=setup(),{joined:r}=await h.start(),v=await h.service.offerDraw(body(r,'guest-offer'),guest,guest.uid);
 for(const u of[host,guest]){const room=await h.service.get(r.code,u,u.uid),html=onlineScreenHTML({room,connected:false},{user:u});assert.match(html,/online-draw-/);assert.match(html,/online-draw-.*?disabled/);if(room.seat===0)assert.match(html,/引き分けを承認/);else assert.match(html,/提案を取り消す/);}
 assert.equal(v.drawOffer.seat,1);
});
test('online simultaneous losses and processing-limit termination reach both seats identically',async()=>{
 for(const limit of[false,true]){const h=setup(),{joined:r}=await h.start(),raw=h.raw(r.code);raw.game=gameFixture();if(limit)raw.game.actions=2499;else raw.game.players.forEach(p=>p.deck=[]);const a=e.getLegalActions(raw.game).find(a=>a.kind==='toAttack');h.rooms.get(r.code).doc=sealRoom(raw,key);const done=await h.service.move(body(r,'terminal',{actionId:a.id}),host,host.uid);assert.equal(done.phase,'finished');
 for(const u of[host,guest]){const view=await h.service.get(r.code,u,u.uid);assert.equal(view.game.outcome.kind,limit?'unresolved':'mutual-loss');assert.equal(view.game.draw,false);const html=onlineScreenHTML({room:view,connected:true},{user:u});assert.match(html,limit?/中断・未決着/:/両者敗北/);assert.doesNotMatch(html,/相手の勝利/);}}
});
test('ordinary moves continue while a draw proposal is pending, and expiry remains read only',async()=>{
 const h=setup(),{joined:r}=await h.start();let v=await h.service.offerDraw(body(r,'pending'),host,host.uid);const a=v.game.actions[0];v=await h.service.move(body(v,'move',{actionId:a.id}),host,host.uid);assert.equal(v.phase,'playing');assert.ok(v.drawOffer);h.advance(ROOM_LIFETIME+1);await assert.rejects(h.service.acceptDraw(body(v,'expired',{offerId:v.drawOffer.id}),guest,guest.uid),e=>e.code==='room/expired');
});
test('winnerless tournament results keep entrants, record replay and never fabricate advancement',()=>{
 const base=createLocalTournament({id:'cup',participants:[0,1,2,3].map(i=>({...PRESETS[0],name:'deck'+i})),mode:'cpu',size:4,seed:5});
 for(const kind of['draw','mutual-loss','unresolved','rematch']){const m=base.rounds[0][0],next=recordTournamentMatch(base,m.id,null,'理由',{kind});assert.equal(base.rounds[0][0].replays,undefined);assert.equal(next.rounds[0][0].winner,null);assert.equal(next.rounds[0][0].replays[0].outcome.kind,kind);assert.equal(next.champion,null);assert.ok(validLocalTournament(JSON.parse(JSON.stringify(next))));}
 const result=simulateTournamentMatch([],{seed:5,first:0},()=>({winner:null,outcome:{kind:'mutual-loss'}}));assert.equal(result.winner,null);assert.equal(result.attempts,3);assert.equal(result.outcome.kind,'mutual-loss');assert.doesNotMatch(result.reason,/抽選/);
});
test('character receipts accept optional outcomes and keep earlier scores without a false victory',async()=>{
 const {recordHeroResult}=await import('../dist/hero-challenge.js');let p={shobu:{wins:3,losses:2,games:['old']}};
 for(const kind of ['draw','mutual-loss','unresolved']){const next=recordHeroResult(p,'shobu',kind,null,{kind});assert.equal(recordHeroResult(next,'shobu',kind,null,{kind}),next);p=next;}
 assert.equal(p.shobu.wins,3);assert.equal(p.shobu.losses,3);assert.equal(p.shobu.draws,1);assert.equal(p.shobu.unresolved,1);assert.equal(p.shobu.mutualLosses,1);assert.ok(p.shobu.games.includes('old'));
});
test('accepting a draw during pending manual mana selection clears the choice and conserves all cards',async()=>{
 const h=setup(),{joined:r}=await h.start(),raw=h.raw(r.code);raw.game=gameFixture();raw.game.players[0].hand=[inst('dm01-075')];e.step(raw.game,e.getLegalActions(raw.game).find(a=>a.kind==='play'),{manualMana:true});assert.equal(raw.game.decision.type,'manaPayment');const all=e.physicalCards(raw.game).map(x=>x.uid).sort();h.rooms.get(r.code).doc=sealRoom(raw,key);
 let v=await h.service.offerDraw(body(r,'during-payment'),host,host.uid);v=await h.service.acceptDraw(body(v,'accept-payment',{offerId:v.drawOffer.id}),guest,guest.uid);assert.equal(v.game.outcome.kind,'draw');assert.equal(h.raw(r.code).game.decision,null);assert.deepEqual(e.physicalCards(h.raw(r.code).game).map(x=>x.uid).sort(),all);
});
