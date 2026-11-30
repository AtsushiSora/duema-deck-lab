import fs from'node:fs';import{createHash}from'node:crypto';import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom}from'../server/duel-core.mjs';import{shieldCards}from'../dist/shield-state.js';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const SW='dmrp14-011',ST='dmx12b-014',SH='dm36-008';verifyBatch(2204);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value),phys=s=>e.physicalCards(s).map(x=>x.uid).sort();
function board(p=0){const s=field();s.active=p;s.format='advance';for(const q of[0,1]){give(s,q,'deck',Array(35).fill(N));give(s,q,'mana',Array(15).fill(W));for(let i=0;i<15;i++){add(s,q,'mana',L);add(s,q,'mana','dm01-s06');add(s,q,'mana',N);add(s,q,'mana',F);}}return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),r=openRoom(sealRoom(room(s),k),k);assert.deepEqual(legal(s),legal(r.game));assert.deepEqual(phys(s),phys(r.game));return r.game;}
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<150,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','skipTrigger','noBlock'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}





function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');}
function native(s,p,source,defs){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
function end(s){s.phase='attack';act(s,'endTurn');done(s);}





function order(s,id){const q=s.pendingEffects.find(x=>x.source===id);assert.ok(q,JSON.stringify(s.pendingEffects));act(s,'orderEffect',a=>a.effectId===q.effectId);}







for(const p of[0,1])for(const redirect of[false,true])test('Sweet paid6 CIP ramps and destroys ALL enemy exact cost only, source/allies/lower preserved, redirect still uses snapshot '+[p,redirect],()=>{let s=board(p);if(redirect)add(s,1-p,'battle','dm22ex1-086');give(s,p,'deck',[N,N,N]);const top=s.players[p].deck[0],a=add(s,p,'battle',N),b=add(s,1-p,'battle',N),c=add(s,1-p,'battle',W),low=add(s,1-p,'battle','dm01-084'),big=add(s,1-p,'battle','dm01-008');cast(s,SW);done(s);assert.ok(has(s,p,redirect?'grave':'mana',top));assert.ok(has(s,p,'battle',a)&&has(s,1-p,'battle',low)&&has(s,1-p,'battle',big));assert.ok(has(s,1-p,'grave',b)&&has(s,1-p,'grave',c));assert.equal(s.players[p].mana.filter(y=>y.tapped).length,6);});
for(const p of[0,1])for(const face of[0,1])test('Sweet QA33611 ONLY one chosen twin cost sweep and AES restore '+[p,face],()=>{let s=board(p);const id='dm24bd4-007',c=e.card(id),costs=[c.cost,c.spellFace.cost];assert.notEqual(...costs);give(s,p,'deck',[id,N,N]);const actual=costs.map(n=>add(s,1-p,'battle',N));actual.forEach((x,i)=>{const ids=JSON.parse(fs.readFileSync('dist/cards.json')).cards; x.cardId=ids.find(c=>c.type==='creature'&&!c.spellFace&&c.cost===costs[i]&&!c.evolution&&!c.seedCreature&&!c.g400Wave).id;});cast(s,SW);assert.equal(s.decision.task.op,'g34_RampCost411');s=restore(s);pick(s,costs[face]);done(s);assert.ok(has(s,1-p,'grave',actual[face]));assert.ok(has(s,1-p,'battle',actual[1-face]));});
for(const p of[0,1])test('Sweet attack trigger performs ramp and exact destruction independently of CIP '+p,()=>{const s=board(p),a=add(s,p,'battle',SW),b=add(s,1-p,'battle',N);give(s,p,'deck',[N,N,N]);attack(s,a);done(s);assert.ok(has(s,1-p,'grave',b));assert.equal(s.players[p].mana.length,76);});
const BIRD='dm36-063';
for(const p of[0,1])for(const birds of[0,1,2])test('Storm mandatory mill2 only those two Fire Birds grant SA this turn; paid6 '+[p,birds],()=>{const s=board(p);give(s,p,'deck',[...Array(birds).fill(BIRD),...Array(4-birds).fill(N)]);const top=s.players[p].deck.slice(0,2),x=cast(s,ST);done(s);assert.ok(top.every(y=>has(s,p,'grave',y)));assert.equal(!!e.effectiveCard(x,s).speedAttacker,birds>0);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,6);end(s);assert.ok(!e.effectiveCard(s.players[p].battle.find(y=>y.uid===x.uid),s).speedAttacker);});
for(const p of[0,1])for(const n of[4,5,6])test('Storm live grave Fire Bird threshold gives ONLY power-attacker6000 and T3, not permanent power '+[p,n],()=>{const s=board(p),x=add(s,p,'battle',ST);give(s,p,'grave',Array(n).fill(BIRD));assert.match(e.card(BIRD).race,/ファイアー・バード/);assert.equal(e.power(x,false,s),6000);assert.equal(e.power(x,true,s),n>=5?12000:6000);assert.equal(e.effectiveCard(x,s).breaker,n>=5?3:2);s.players[p].grave=[];assert.equal(e.power(x,true,s),6000);assert.equal(e.effectiveCard(x,s).breaker,2);});
for(const p of[0,1])for(const owner of['same','opposing','allied'])test('Shiva optional two creatures either owner battle WITHOUT tapping QA36066, encrypted continuation '+[p,owner],()=>{let s=board(p);const source=add(s,p,'battle',SH),a=add(s,owner==='allied'?p:1-p,'battle','dm01-s01'),b=add(s,owner==='opposing'?p:owner==='allied'?p:1-p,'battle',N);attack(s,source);assert.equal(s.decision.task.op,'g34_FightPair586');pick(s,a.uid);s=restore(s);assert.ok(!vals(s).includes(a.uid));pick(s,b.uid);assert.ok(has(s,owner==='opposing'?p:owner==='allied'?p:1-p,'grave',b));assert.ok(s.players.flatMap(p=>p.battle).find(y=>y.uid===a.uid).tapped===false);done(s);});
for(const p of[0,1])for(const take of[false,true])test('Shiva enemy target choice triggers XX creature only whole deck search, optional, shuffled after hand reveal even if source leaves '+[p,take],()=>{let s=board(p);const source=add(s,1-p,'battle',SH);give(s,1-p,'deck',[ST,N,'dm01-015',N]);const x=s.players[1-p].deck[0],old=s.players[1-p].deck[1];cast(s,'dm01-027');pick(s,source.uid);if(s.pendingEffects?.length){s.phase='main';act(s,'toAttack');}if(s.decision?.type==='effectOrder')order(s,SH);assert.equal(s.decision.task.op,'g34_LookPick');assert.ok(vals(s).includes(x.uid)&&!vals(s).includes(old.uid));s=restore(s);pick(s,take?x.uid:null);done(s);assert.equal(has(s,1-p,'hand',x),take);assert.ok(has(s,1-p,'grave',source));});
for(const p of[0,1])test('Sweet literal Kirifudash AFTER actual break pays3 FireNature and performs full CIP '+p,()=>{let s=board(p);give(s,p,'hand',[SW]);give(s,p,'deck',[N,N,N]);const x=s.players[p].hand[0],a=add(s,p,'battle',N),enemy=add(s,1-p,'battle',N);attack(s,a);if(s.decision?.type==='block')act(s,'noBlock');if(s.decision?.type==='breakChoice')act(s,'breakShields');assert.equal(s.decision.task.op,'g14_DashDeclare');pick(s,true);assert.equal(s.decision.task.op,'g14_DashResolve');s=restore(s);const q=s.decision.choices.find(x=>x.value!==null);pick(s,q.value);done(s);assert.ok(has(s,p,'battle',x)&&has(s,1-p,'grave',enemy));assert.equal(s.players[p].mana.filter(x=>x.tapped).length,3);});
