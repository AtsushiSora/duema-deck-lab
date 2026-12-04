import fs from'node:fs';import{createHash}from'node:crypto';import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom}from'../server/duel-core.mjs';import{shieldCards}from'../dist/shield-state.js';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const WI='dmd32-002',DR='dm25rp4-023',CH='dmr14-s02';verifyBatch(2205);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value),phys=s=>e.physicalCards(s).map(x=>x.uid).sort();
function board(p=0){const s=field();s.active=p;s.format='advance';for(const q of[0,1]){give(s,q,'deck',Array(35).fill(N));give(s,q,'mana',Array(15).fill(W));for(let i=0;i<15;i++){add(s,q,'mana',L);add(s,q,'mana','dm01-s06');add(s,q,'mana',N);add(s,q,'mana',F);}}return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),r=openRoom(sealRoom(room(s),k),k);assert.deepEqual(legal(s),legal(r.game));assert.deepEqual(phys(s),phys(r.game));return r.game;}
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<150,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','skipTrigger','noBlock'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}





function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');}
function native(s,p,source,defs){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
function end(s){s.phase='attack';act(s,'endTurn');done(s);}





function order(s,id){const q=s.pendingEffects.find(x=>x.source===id);assert.ok(q,JSON.stringify(s.pendingEffects));act(s,'orderEffect',a=>a.effectId===q.effectId);}







function chooseEntry(s,part){assert.equal(s.decision?.type,'effectOrder');const a=legal(s).find(x=>x.label.includes(part));assert.ok(a,JSON.stringify(legal(s)));e.step(s,a);}
for(const p of[0,1])for(const sparkFirst of[false,true])test('Wisdom TWO independent CIP abilities can resolve either order, optional spell reveal+bottom order and Spark hand cast '+[p,sparkFirst],()=>{let s=board(p);give(s,p,'deck',['dm01-015',N,W,F,L,N]);const top=s.players[p].deck[0],old=add(s,p,'hand','dm01-015'),enemy=add(s,1-p,'battle',N),x=cast(s,WI);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,7);assert.ok(e.effectiveCard(x,s).blocker);if(sparkFirst){chooseEntry(s,'スパーク');assert.equal(s.decision.task.op,'g34_Execute');pick(s,old.uid);assert.ok(enemy.tapped);}else chooseEntry(s,'5枚');if(sparkFirst&&s.decision?.type==='effectOrder')chooseEntry(s,'5枚');assert.equal(s.decision.task.op,'g34_LookPick');s=restore(s);pick(s,top.uid);while(['g34_LookOrder','g34_Order'].includes(s.decision?.task?.op))pick(s,vals(s)[0]);if(!sparkFirst){if(s.decision?.type==='effectOrder')chooseEntry(s,'スパーク');assert.equal(s.decision.task.op,'g34_Execute');pick(s,top.uid);}done(s);assert.ok(has(s,p,'grave',sparkFirst?old:top));assert.ok(s.players[1-p].battle.find(y=>y.uid===enemy.uid).tapped);assert.equal(s.players[p].deck.length,5);});
for(const p of[0,1])for(const mode of['normal','ddd'])test('Drive paid4 or DDD Nature7 reveals top2 and ALL optional creatures/seeds, remainder tapped mana, only DDD permits below mana count deploy '+[p,mode],()=>{let s=board(p);give(s,p,'deck',[N,'dm01-015',N,N]);give(s,p,'mana',Array(10).fill(N));const top=s.players[p].deck[0],spell=s.players[p].deck[1],old=s.players[p].mana[0];let x;if(mode==='normal')x=cast(s,DR);else{const attacker=add(s,p,'battle',N);x=add(s,p,'hand',DR);attack(s,attacker);act(s,'declareDDD');if(s.decision.type==='effectOrder')act(s,'orderEffect');act(s,'summonDDD',a=>a.uid===x.uid);}assert.equal(s.decision.task.op,'g34_LookPick');assert.ok(vals(s).includes(top.uid)&&!vals(s).includes(spell.uid));s=restore(s);pick(s,top.uid);if(s.decision?.task?.op==='g34_LookPick')pick(s,null);if(mode==='ddd'){assert.equal(s.decision.task.op,'g34_Select');assert.ok(vals(s).includes(old.uid));pick(s,old.uid);}done(s);assert.ok(has(s,p,'hand',top));assert.ok(s.players[p].mana.find(x=>x.uid===spell.uid)?.tapped);assert.equal(has(s,p,'battle',old),mode==='ddd');assert.ok(has(s,p,'grave',x));assert.equal(s.players[p].mana.filter(y=>y.tapped).length,mode==='ddd'?7:5);});
for(const p of[0,1])for(const n of[6,7])test('Churen only Water7 recasts same hand-origin spell copy once from grave; no free recursive loop, AES '+[p,n],()=>{let s=board(p);give(s,p,'mana',[...Array(n).fill(W),...Array(4).fill(N)]);add(s,p,'battle',CH);const before=s.players[p].hand.length,x=cast(s,'dm06-085');if(n>=7){assert.equal(s.decision.task.op,'g34_RecastHandSpell1245');s=restore(s);pick(s,true);}done(s);assert.equal(s.players[p].hand.length,before+(n>=7?4:2));assert.ok(has(s,p,'grave',x));});
for(const p of[0,1])for(const player of[false,true])test('Churen QA37128 optional ST spell ONLY on enemy PLAYER attack, never creature attack '+[p,player],()=>{let s=board(p);give(s,1-p,'mana',Array(6).fill(W));add(s,1-p,'battle',CH);const a=add(s,p,'battle',N),target=add(s,1-p,'battle',N,{tapped:true}),spell=add(s,1-p,'hand','dm01-015'),nonST=add(s,1-p,'hand','dm06-085');s.phase='attack';act(s,'attack',x=>x.uid===a.uid&&x.target===(player?'player':target.uid));if(player){assert.equal(s.decision.task.op,'g34_Execute');assert.ok(vals(s).includes(spell.uid)&&!vals(s).includes(nonST.uid));s=restore(s);pick(s,spell.uid);assert.ok(has(s,1-p,'grave',spell));}else assert.notEqual(s.decision?.task?.op,'g34_Execute');done(s);});
for(const p of[0,1])test('Drive may decline ALL top creatures into tapped mana and DDD uses newly increased mana bound, seed included '+p,()=>{let s=board(p);give(s,p,'mana',Array(7).fill(N));const seed=add(s,p,'mana','dm25rp4-013');give(s,p,'deck',[N,N,N,N]);const tops=s.players[p].deck.slice(0,2);const source=add(s,p,'battle',N),x=add(s,p,'hand',DR);attack(s,source);act(s,'declareDDD');if(s.decision.type==='effectOrder')act(s,'orderEffect');act(s,'summonDDD',a=>a.uid===x.uid);pick(s,null);assert.equal(s.decision.task.op,'g34_Select');assert.ok(vals(s).includes(seed.uid));s=restore(s);pick(s,seed.uid);done(s);assert.ok(has(s,p,'battle',seed));assert.ok(tops.every(t=>s.players[p].mana.find(y=>y.uid===t.uid)?.tapped));});
