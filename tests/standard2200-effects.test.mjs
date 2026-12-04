import fs from'node:fs';import{createHash}from'node:crypto';import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom}from'../server/duel-core.mjs';import{shieldCards}from'../dist/shield-state.js';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const S='dmr04-029',G='dmbd03-001',Z='dmpcd01-r14',D='dm10-039',H='dmr08-006';verifyBatch(2200);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value),phys=s=>e.physicalCards(s).map(x=>x.uid).sort();
function board(p=0){const s=field();s.active=p;s.format='advance';for(const q of[0,1]){give(s,q,'deck',Array(35).fill(N));give(s,q,'mana',Array(15).fill(W));for(let i=0;i<15;i++){add(s,q,'mana',L);add(s,q,'mana','dm01-s06');add(s,q,'mana',N);add(s,q,'mana',F);}}return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),r=openRoom(sealRoom(room(s),k),k);assert.deepEqual(legal(s),legal(r.game));assert.deepEqual(phys(s),phys(r.game));return r.game;}
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<150,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','skipTrigger','noBlock'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}





function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');}
function native(s,p,source,defs){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
function end(s){s.phase='attack';act(s,'endTurn');done(s);}





function order(s,id){const q=s.pendingEffects.find(x=>x.source===id);assert.ok(q,JSON.stringify(s.pendingEffects));act(s,'orderEffect',a=>a.effectId===q.effectId);}




for(const p of[0,1])for(const kind of['none','ownCreature','ownSeed','opponent'])test('SkySword paid4 both only CURRENT own multicolor CARD includes seed not just creature '+[p,kind],()=>{let s=board(p),target=add(s,p,'battle',N);if(kind==='ownCreature')add(s,p,'battle','dmc45-015');if(kind==='ownSeed')add(s,p,'battle','dm24rp4-007');if(kind==='opponent')add(s,1-p,'battle','dmc45-015');cast(s,S);assert.equal(vals(s).length,kind==='ownCreature'||kind==='ownSeed'?3:2);s=restore(s);pick(s,kind==='ownCreature'||kind==='ownSeed'?2:0);pick(s,target.uid);done(s);assert.equal(s.players[p].shields.length,kind==='ownCreature'||kind==='ownSeed'?6:5);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,4);s.phase='attack';attack(s,target);done(s);assert.equal(s.players[1-p].shields.length,3);});
for(const p of[0,1])for(const joe of[false,true])test('Gekishin paid9 or nativeJOE7, counts current own Jokers inclself mandatory simultaneous ability break, own end bottom DRAW only if actually moved '+[p,joe],()=>{const s=board(p);add(s,p,'battle','dmrp04s-079');add(s,1-p,'battle','dmrp04s-079');s.phase='main';const x=add(s,p,'hand',G),before=s.players[p].deck.length;act(s,'play',a=>a.uid===x.uid&&(joe?a.alternative==='joe':!a.alternative));done(s);assert.equal(s.players[1-p].shields.length,3);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,joe?7:9);assert.ok(e.effectiveCard(x,s).speedAttacker);end(s);assert.equal(has(s,p,'battle',x),!joe);if(joe){assert.equal(s.players[p].deck.at(-1).uid,x.uid);assert.equal(s.players[p].deck.length,before);} });
for(const p of[0,1])test('Zolveer paid5 blocker mills first then mandatory Dragon recovery can take newly milled, no optional decline '+p,()=>{let s=board(p);give(s,p,'deck',['dm01-008',N,N]);const top=s.players[p].deck[0],wrong=add(s,p,'grave',N),x=cast(s,Z);assert.ok(vals(s).includes(top.uid)&&!vals(s).includes(wrong.uid)&&!vals(s).includes(null));s=restore(s);pick(s,top.uid);done(s);assert.ok(has(s,p,'hand',top));assert.ok(e.effectiveCard(x,s).blocker);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,5);});
for(const p of[0,1])for(const target of['player','creature'])test('Zolveer own after PLAYER attack destroys source, creature attack exempt, encrypted native after-attack delay '+[p,target],()=>{let s=board(p),x=add(s,p,'battle',Z),foe=add(s,1-p,'battle',W,{tapped:true});s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target===(target==='player'?'player':foe.uid));s=restore(s);done(s);assert.equal(has(s,p,'grave',x),target==='player');assert.equal(has(s,p,'battle',x),target!=='player');});
for(const p of[0,1])test('LiteralQA36789 LOVEHATE paid9 deploys ACTUAL Zenith from grave first and only then offers mandatory enemy shuffle '+p,()=>{let s=board(p),zen=add(s,p,'grave','dmr08-v02'),base=add(s,p,'battle',N),foe=add(s,1-p,'battle',N);cast(s,H);s=restore(s);pick(s,zen.uid);while(s.decision?.task?.op==='g34_Put')pick(s,base.uid);assert.ok(has(s,p,'battle',zen));assert.ok(vals(s).includes(foe.uid));pick(s,foe.uid);done(s);assert.ok(has(s,1-p,'deck',foe));assert.equal(s.players[p].mana.filter(y=>y.tapped).length,9);});
for(const p of[0,1])test('LOVEHATE mandatory creature (may Evo with legal base) but no Zenith no enemy target, exact Shangrila attack chance free '+p,()=>{let s=board(p),x=add(s,p,'grave',N),foe=add(s,1-p,'battle',N);cast(s,H);pick(s,x.uid);done(s);assert.ok(has(s,p,'battle',x)&&has(s,1-p,'battle',foe));const t=board(p),zen=add(t,p,'battle','dmr08-v01'),spell=add(t,p,'hand',H),rev=add(t,p,'grave',N);attack(t,zen);if(t.decision?.type==='effectOrder')order(t,H);assert.equal(t.decision?.task?.op,'g34_Chance417');pick(t,true);pick(t,rev.uid);done(t);assert.ok(has(t,p,'grave',spell)&&has(t,p,'battle',rev));assert.equal(t.players[p].mana.filter(y=>y.tapped).length,0);});
