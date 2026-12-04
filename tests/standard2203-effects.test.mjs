import fs from'node:fs';import{createHash}from'node:crypto';import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom}from'../server/duel-core.mjs';import{shieldCards}from'../dist/shield-state.js';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const K='dmr06-030',FATE='dm25-029',C='dm30-010';verifyBatch(2203);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value),phys=s=>e.physicalCards(s).map(x=>x.uid).sort();
function board(p=0){const s=field();s.active=p;s.format='advance';for(const q of[0,1]){give(s,q,'deck',Array(35).fill(N));give(s,q,'mana',Array(15).fill(W));for(let i=0;i<15;i++){add(s,q,'mana',L);add(s,q,'mana','dm01-s06');add(s,q,'mana',N);add(s,q,'mana',F);}}return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),r=openRoom(sealRoom(room(s),k),k);assert.deepEqual(legal(s),legal(r.game));assert.deepEqual(phys(s),phys(r.game));return r.game;}
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<150,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','skipTrigger','noBlock'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}





function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');}
function native(s,p,source,defs){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
function end(s){s.phase='attack';act(s,'endTurn');done(s);}





function order(s,id){const q=s.pendingEffects.find(x=>x.source===id);assert.ok(q,JSON.stringify(s.pendingEffects));act(s,'orderEffect',a=>a.effectId===q.effectId);}







for(const p of[0,1])for(const victory of[false,true])for(const take of[false,true])test('KaiserFlame paid7 destroys ALL enemy blockers only; optional self top finish requires actual Victory RCD, ordinary RCD insufficient '+[p,victory,take],()=>{let s=board(p);add(s,p,'battle',victory?'dmr06-v01':'dmx01-009');const b=add(s,1-p,'battle','dm01-084'),plain=add(s,1-p,'battle',N),x=cast(s,K);if(victory){assert.equal(s.decision.task.op,'g34_Offer');s=restore(s);pick(s,take?true:null);}done(s);assert.ok(has(s,1-p,'grave',b)&&has(s,1-p,'battle',plain));assert.equal(s.players[p].deck[0].uid===x.uid,victory&&take);assert.equal(has(s,p,'grave',x),!victory||!take);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,7);});
for(const p of[0,1])for(const id of[N,F,L,'dm24-040','dm27-055'])test('Fate mandatory ONE hand reveal keeps that physical card, independent color branches in printed order, mandatory light target chosen at END '+[p,id],()=>{let s=board(p);give(s,p,'hand',[id]);const revealed=s.players[p].hand[0],old=add(s,p,'battle',N,{tapped:true});give(s,p,'deck',[N,N,N,N,N,N]);const top=s.players[p].deck[0],colors=e.civilizations(e.card(id));cast(s,FATE);assert.ok(!vals(s).includes(null));s=restore(s);pick(s,revealed.uid);if(colors.includes('自然')){assert.equal(s.decision.task.op,'g34_Select');pick(s,top.uid);}if(colors.includes('火'))pick(s,colors.includes('自然')?top.uid:old.uid);done(s);assert.ok(has(s,p,'hand',revealed));assert.equal(has(s,p,'battle',top),colors.includes('自然'));if(colors.includes('火'))assert.ok(e.effectiveCard(s.players[p].battle.find(y=>y.uid===(colors.includes('自然')?top.uid:old.uid)),s).speedAttacker);assert.ok(old.tapped);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,4);s.phase='attack';act(s,'endTurn');if(colors.includes('光')){assert.equal(s.decision.task.op,'g34_Target');pick(s,old.uid);}done(s);assert.equal(s.players[p].battle.find(x=>x.uid===old.uid).tapped,!colors.includes('光'));});
for(const p of[0,1])for(const take of[false,true])for(const picked of['old','new','part'])test('Chernko paid2 optional shield plus then mandatory ONE physical card from EXACT chosen bundle to deck TOP, private and no ST '+[p,take,picked],()=>{let s=board(p),root=s.players[p].shields[0],other=s.players[p].shields[1],part=inst('dm01-086');root.shieldStack=[part];const top=s.players[p].deck[0],before=phys(s);cast(s,C);assert.equal(s.decision.task.op,'g71_Plus');pick(s,take?root.uid:null);if(take){assert.equal(s.decision.task.op,'g34_CherPeek2203');assert.ok(!vals(s).includes(other.uid)&&!vals(s).includes(null));const privateView=projectRoom(room(s),{uid:p?'h':'g'});assert.ok(!privateView.game.inspectedCards?.length);s=restore(s);const chosen=picked==='old'?root:picked==='new'?top:part;pick(s,chosen.uid);done(s);assert.equal(s.players[p].deck[0].uid,chosen.uid);assert.equal(s.players[p].shields.length,5);assert.ok(!legal(s).some(a=>a.kind==='useTrigger'));assert.ok(s.players[p].shields.flatMap(shieldCards).some(x=>x.uid===other.uid));}else done(s);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,2);});

for(const p of[0,1])test('KaiserFlame native AttackChance RedCommandDragon from hand pays0, ordinary spell cast stays grave without Victory '+p,()=>{const s=board(p),source=add(s,p,'battle','dmx01-009'),x=add(s,p,'hand',K),b=add(s,1-p,'battle','dm01-084');attack(s,source);assert.equal(s.decision.task.op,'g34_Chance417');pick(s,true);done(s);assert.ok(has(s,p,'grave',x)&&has(s,1-p,'grave',b));assert.equal(s.players[p].mana.filter(y=>y.tapped).length,0);});

for(const p of[0,1])test('KaiserFlame ACTUAL LuckyDarts held shield execution can choose own deckTOP finish without losing or duplicating physical card '+p,()=>{let s=board(p);give(s,p,'shields',[K]);const shield=s.players[p].shields[0];add(s,p,'battle','dmr06-v01');cast(s,'dm12-007');pick(s,shield.uid);pick(s,shield.uid);assert.equal(s.decision.task.op,'g34_Offer');s=restore(s);pick(s,true);done(s);assert.equal(s.players[p].deck[0].uid,shield.uid);assert.ok(!s.players[p].shields.flatMap(shieldCards).some(x=>x.uid===shield.uid));assert.equal(s.players[p].mana.filter(y=>y.tapped).length,1);});
