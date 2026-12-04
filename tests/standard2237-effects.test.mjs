import fs from'node:fs';import{createHash}from'node:crypto';import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom}from'../server/duel-core.mjs';import{shieldCards}from'../dist/shield-state.js';import{createCatalogue,nameKey}from'../dist/catalogue.js';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
verifyBatch(2237);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>[...(s.decision?.choices||[]).map(x=>x.value?.uid??x.value),...legal(s).flatMap(a=>(a.targets||[]).map(x=>x.uid))],phys=s=>e.physicalCards(s).map(x=>x.uid).sort();
function board(p=0){const s=field();s.active=p;s.format='advance';for(const q of s.players)q.drawsThisTurn=0;for(const q of[0,1]){give(s,q,'deck',Array(35).fill(N));give(s,q,'mana',Array(6).fill(W));for(let i=0;i<6;i++){add(s,q,'mana',L);add(s,q,'mana','dm01-s06');add(s,q,'mana',N);add(s,q,'mana',F);}}return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),r=openRoom(sealRoom(room(s),k),k);assert.deepEqual(legal(s),legal(r.game));assert.deepEqual(phys(s),phys(r.game));return r.game;}
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<60,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','skipTrigger','noBlock'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';for(const x of s.players[s.active].mana)x.tapped=false;const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}





function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');}
function native(s,p,source,defs){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
function end(s){s.phase='attack';act(s,'endTurn');done(s);}





function order(s,id){const q=s.pendingEffects.find(x=>x.source===id);assert.ok(q,JSON.stringify(s.pendingEffects));act(s,'orderEffect',a=>a.effectId===q.effectId);}








const ICE='dmex14-060',NEW='dmx26-004',MULTI='dmrp13-050';
function summon(s,id=N,reduce=true){const x=add(s,s.active,'hand',id);s.phase='main';act(s,'play',a=>a.uid===x.uid&&(reduce?a.g456Reduction===undefined:a.g456Reduction===0));done(s);return x;}
for(const p of[0,1])for(const reduce of[false,true])for(const rainbow of[false,true])test('Ice optional reduction floors at one, grants Mach Fighter independently and rainbow adds three thousand '+[p,reduce,rainbow],()=>{let s=board(p);if(rainbow)add(s,p,'battle',MULTI);cast(s,ICE);done(s);const x=summon(s,N,reduce);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,reduce?2:3);assert.ok(e.effectiveCard(x,s).machFighter);assert.equal(e.power(x,false,s),2000+(rainbow?3000:0));const enemy=add(s,1-p,'battle',N);s.phase='attack';assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===x.uid&&a.target===enemy.uid));s=restore(s);end(s);const live=s.players[p].battle.find(y=>y.uid===x.uid);assert.ok(!e.effectiveCard(live,s).machFighter);assert.equal(e.power(live,false,s),2000);});
for(const p of[0,1])test('Ice floor one, two casts stack the rainbow bonus and expire unspent at turn end '+p,()=>{const s=board(p);add(s,p,'battle',MULTI);cast(s,ICE);done(s);cast(s,ICE);done(s);const x=summon(s,L);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,2);assert.equal(e.power(x,false,s),e.card(L).power+6000);const next=cast(s,N);done(s);assert.equal(e.power(next,false,s),2000);assert.ok(!e.effectiveCard(next,s).machFighter);});
for(const p of[0,1])for(const mode of['leaves','arrives-late','enemy-multi','sealed-multi','seed-only'])test('Ice rainbow condition checks own actual multicolored creature at resolution '+[p,mode],()=>{const s=board(p);let multi;if(['leaves','enemy-multi','sealed-multi'].includes(mode))multi=add(s,mode==='enemy-multi'?1-p:p,'battle',MULTI);if(mode==='sealed-multi'){multi.sealed=true;(s.players[p].seals??=[]).push({...inst(N),sealOf:multi.uid});}if(mode==='seed-only')add(s,p,'battle','dm22sd1-001');cast(s,ICE);done(s);if(mode==='leaves'){native(s,p,'dm01-086',[{op:'Target',owner:p,to:'hand'}]);pick(s,multi.uid);done(s);}if(mode==='arrives-late')add(s,p,'battle',MULTI);const x=summon(s);assert.equal(e.power(x,false,s),mode==='leaves'?5000:2000);});
for(const p of[0,1])test('Ice does not consume either grant on effect entry or a spell, but does on the next GR summon '+p,()=>{const s=board(p);add(s,p,'battle',MULTI);cast(s,ICE);done(s);const x=add(s,p,'hand',N);native(s,p,N,[{op:'Put',origin:'hand',target:x.uid}]);done(s);assert.ok(!e.effectiveCard(x,s).machFighter);assert.equal(e.power(x,false,s),2000);cast(s,'dm01-102');done(s);give(s,p,'gr',['dmsd11-014']);native(s,p,N,[{op:'AuraGr1353'}]);done(s);const gr=s.players[p].battle.find(x=>x.cardId==='dmsd11-014');assert.ok(gr&&e.effectiveCard(gr,s).machFighter);assert.equal(e.power(gr,false,s),e.card('dmsd11-014').power+3000);});
for(const p of[0,1])test('Ice unused grants expire and the next-turn creature receives neither keyword nor power '+p,()=>{const s=board(p);add(s,p,'battle',MULTI);cast(s,ICE);done(s);end(s);end(s);const x=summon(s);assert.ok(!e.effectiveCard(x,s).machFighter);assert.equal(e.power(x,false,s),2000);});
for(const p of[0,1])for(const a of[false,true])for(const b of[false,true])test('Literal37930 New Generation only requests handshake, each player independently chooses zero or exactly three cards '+[p,a,b],()=>{let s=board(p);const hands=s.players.map(q=>q.hand.length),decks=s.players.map(q=>q.deck.map(x=>x.uid));cast(s,NEW);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,4);assert.equal(s.decision.player,p);assert.equal(s.decision.task.op,'g34_Offer');assert.deepEqual(vals(s).sort(),[null,true].sort());s=restore(s);pick(s,a?true:null);assert.equal(s.decision.player,1-p);assert.equal(s.decision.task.op,'g34_Offer');s=restore(s);pick(s,b?true:null);done(s);for(const q of[p,1-p]){const n=(q===p?a:b)?3:0;assert.equal(s.players[q].hand.length,hands[q]+n);assert.deepEqual(s.players[q].deck.map(x=>x.uid),decks[q].slice(n));}assert.ok(s.log.some(r=>JSON.stringify(r).includes('握手を求めた')));});
for(const p of[0,1])test('New Generation true S trigger spends no mana and active opponent chooses first '+p,()=>{let s=board(1-p),attacker=add(s,1-p,'battle',N);give(s,p,'shields',[NEW]);give(s,p,'mana',[]);attack(s,attacker);act(s,'noBlock');act(s,'useTrigger');assert.equal(s.decision.task.op,'g34_Offer');assert.equal(s.decision.player,1-p);s=restore(s);pick(s,null);assert.equal(s.decision.player,p);pick(s,true);done(s);assert.equal(s.players[p].hand.length,3);assert.ok(s.players[p].grave.some(x=>x.cardId===NEW));});
