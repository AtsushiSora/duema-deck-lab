import{shieldCards}from'../dist/shield-state.js';
import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom,createDuelService}from'../server/duel-core.mjs';import{e,field,add,give,pick,verifyBatch,N,L as LM,F as FM,W as WM}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const K='dm32-018',R='dmr04-001',TR='dmx11-080',KA='dm22ex1-086',AP='dmrp22-042',JEN='dm16-044',SPELL='dm01-027';verifyBatch(2084);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),phys=s=>e.physicalCards(s).map(x=>x.uid).sort(),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value);
function board(p=0){const s=field();s.format='advance';for(const q of s.players)q.gr=[];s.active=p;for(const q of[0,1])give(s,q,'deck',Array(60).fill(N));return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),z=openRoom(sealRoom(room(s),k),k).game;assert.deepEqual(legal(s),legal(z));assert.deepEqual(phys(s),phys(z));return z;}
function finish(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<200,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id,{cardOwner:s.active});act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}
function run(s,p,defs,source='dm01-027'){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
const attack=(s,x,target='player')=>{s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target===target);};
function encrypted(s){const key=randomBytes(32).toString('base64');let n=0,stored={doc:sealRoom(room(s),key),version:'v0'};const service=createDuelService({key,store:{getRoom:async()=>structuredClone(stored),commit:async({doc,previous})=>{assert.equal(previous,stored.version);stored={doc,version:'v'+(++n)};}}}),game=()=>openRoom(stored.doc,key).game;async function move(a){assert.ok(a,JSON.stringify(game().decision));const r=openRoom(stored.doc,key),u={uid:a.player?'g':'h'};assert.ok(projectRoom(r,u).game.actions.some(x=>x.id===a.id));await service.move({code:r.code,revision:r.revision,actionId:a.id,requestId:'2036-'+String(n).padStart(24,'0')},u,u.uid);}async function pick(value){const g=game(),a=legal(g).find(a=>{const v=g.decision?.choices?.[a.choice]?.value;return v===value||v?.uid===value||a.targets?.some(t=>t.uid===value);});await move(a);}async function finish(){for(let j=0;game().decision;j++){assert.ok(j<160,JSON.stringify(game().decision));const g=game(),i=g.decision.choices?.findIndex(x=>x.value===null);await move(i>=0?legal(g).find(a=>a.choice===i):legal(g).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(g));}}async function until(predicate){for(let j=0;!predicate(game());j++){assert.ok(j<160,JSON.stringify({phase:game().phase,decision:game().decision}));const g=game();if(g.decision)await move(e.chooseAI(g));else await move(legal(g).find(a=>a.kind==='skipCharge')||legal(g).find(a=>a.kind==='toAttack')||legal(g).find(a=>a.kind==='endTurn'));}}return{game,move,pick,finish,until,schema:()=>openRoom(stored.doc,key).schemaVersion};}

function neuron(s){const base=add(s,s.active,'hand',WM),x=cast(s,K);assert.equal(s.decision?.type,'extended');assert.ok(vals(s).includes(base.uid));pick(s,base.uid);return{x,base};}
const pairPick=s=>{while(s.decision?.task?.op==='g34_Select')pick(s,vals(s).find(x=>x!==null));finish(s);};
for(const p of[0,1])test('QA35814 Neuron realPAID5 waterHAND evolution stopsFIRST nonadjacentPAIR '+p,()=>{
 let s=board(p);give(s,p,'deck',[N,SPELL,N,WM,WM,N,N]);const top=s.players[p].deck.slice(),all=phys(s),n=s.players[p].hand.length,{x,base}=neuron(s);
 assert.equal(s.players[p].mana.filter(y=>y.tapped).length,5);assert.deepEqual(new Set(vals(s)),new Set([top[0].uid,top[2].uid]));
 assert.ok(s.log.some(r=>r.type==='reveal'&&r.text.includes('上3枚')));s=restore(s);pairPick(s);
 assert.ok(has(s,p,'hand',top[0])&&has(s,p,'hand',top[2]));assert.ok(has(s,p,'deck',top[1])&&has(s,p,'deck',top[3])&&has(s,p,'deck',top[4]));
 const y=s.players[p].battle.find(y=>y.uid===x.uid);assert.ok(e.isEvolution(y));assert.deepEqual(y.under.map(z=>z.uid),[base.uid]);assert.equal(e.power(y,false,s),4000);
 assert.equal(s.players[p].hand.length,n+2);assert.equal(s.players[p].deck.length,5);assert.equal(s.winner,null);assert.ok(!(s.players[p].g34Protected||[]).length);
 // The newly introduced two hand cards are the only physical additions to the fixture.
 assert.equal(phys(s).length,all.length+2);attack(s,y);finish(s);assert.equal(s.players[1-p].shields.length,4);
});
for(const p of[0,1])for(const ids of[[N,WM,SPELL],[N],[N,WM,SPELL,JEN]])test('QA35815 Neuron noPAIR publicALL thenSHUFFLE noHAND noDECKloss '+[p,ids.length],()=>{
 const s=board(p);give(s,p,'deck',ids);const before=s.players[p].deck.map(x=>x.uid).sort();neuron(s);finish(s);
 assert.equal(s.players[p].hand.length,0);assert.deepEqual(s.players[p].deck.map(x=>x.uid).sort(),before);assert.equal(s.winner,null);
 assert.ok(s.log.some(r=>r.type==='reveal'&&r.text.includes('上'+ids.length+'枚')));assert.ok(!(s.players[p].g34Protected||[]).length);
});
for(const p of[0,1])test('Neuron sameNAME distinct physicalcards onlyMATCHINGpair '+p,()=>{
 const s=board(p);give(s,p,'deck',[SPELL,N,SPELL,N,WM]);const top=s.players[p].deck.slice();neuron(s);assert.deepEqual(new Set(vals(s)),new Set([top[0].uid,top[2].uid]));pairPick(s);assert.ok(has(s,p,'hand',top[0])&&has(s,p,'hand',top[2]));assert.ok(has(s,p,'deck',top[1])&&has(s,p,'deck',top[3]));
});
for(const p of[0,1])test('Neuron handEVOLUTION cannotUSE nonWATER orSPELL orBATTLEbase '+p,()=>{
 const s=board(p);give(s,p,'hand',[K,N,SPELL]);add(s,p,'battle',WM);assert.ok(!legal(s).some(a=>a.kind==='play'&&a.uid===s.players[p].hand[0].uid));
});
for(const p of[0,1])test('Neuron encryptedSERVICE exactPAIR choices schema1 UIDconservation '+p,async()=>{
 const s=board(p);give(s,p,'deck',[N,SPELL,N,WM]);const top=s.players[p].deck.slice();neuron(s);const all=phys(s),svc=encrypted(s);
 await svc.pick(top[0].uid);await svc.finish();assert.ok(has(svc.game(),p,'hand',top[0])&&has(svc.game(),p,'hand',top[2]));assert.deepEqual(phys(svc.game()),all);assert.equal(svc.schema(),1);
});
function rinne(s){const x=add(s,s.active,'battle',R),a=add(s,s.active,'battle',TR);attack(s,x);return{x,a};}
for(const p of[0,1])test('Rinne realPAID6 6000 ordinaryCREATURE summoningSICK W2 '+p,()=>{
 const s=board(p),x=cast(s,R);finish(s);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,6);assert.equal(e.power(x,false,s),6000);s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===x.uid));
});
for(const p of[0,1])for(const yes of[false,true])test('Rinne attack optionalOTHERownALIEN costCAP mayRETURNsameCARD '+[p,yes],()=>{
 let s=board(p);give(s,p,'mana',[TR,R,N]);const mana=s.players[p].mana.slice(),enemy=add(s,1-p,'battle',TR),other=add(s,p,'battle',N),{x,a}=rinne(s);assert.deepEqual(new Set(vals(s)),new Set([a.uid,null]));s=restore(s);pick(s,yes?a.uid:null);
 if(yes){assert.equal(s.decision?.task?.op,'g34_Select');assert.deepEqual(new Set(vals(s)),new Set([mana[0].uid,a.uid]));assert.ok(!vals(s).includes(mana[1].uid));pick(s,a.uid);}finish(s);
 assert.ok(has(s,p,'battle',a)&&has(s,p,'battle',x)&&has(s,p,'battle',other)&&has(s,1-p,'battle',enemy));assert.equal(s.players[1-p].shields.length,3);assert.equal(s.players[p].mana.length,3);
});
for(const p of[0,1])test('Rinne mandatoryDEPLOY afterOPTIONALpayment canCHOOSEoldMANA andACTUALcostinclusive '+p,()=>{
 const s=board(p);give(s,p,'mana',[TR,N]);const old=s.players[p].mana[0],{a}=rinne(s);pick(s,a.uid);assert.ok(!vals(s).includes(null));pick(s,old.uid);finish(s);assert.ok(has(s,p,'mana',a)&&has(s,p,'battle',old));
});
for(const p of[0,1])test('Rinne noOTHERalien noPAYMENT andOTHERattacks noTRIGGER '+p,()=>{
 for(const ownAttack of[false,true]){const s=board(p),x=add(s,p,'battle',R),n=add(s,p,'battle',N),mana=s.players[p].mana.length;attack(s,ownAttack?x:n);finish(s);assert.equal(s.players[p].mana.length,mana);assert.ok(has(s,p,'battle',x)&&has(s,p,'battle',n));}
});
for(const p of[0,1])test('Rinne ignoredSOURCE noTRIGGER andACTUALentryPROHIBITION noILLEGALdeploy '+p,()=>{
 for(const ignore of[false,true]){const s=board(p);if(!ignore)add(s,1-p,'battle',AP);const x=add(s,p,'battle',R,{...(ignore?{g35Ignored:s.turn}:{})}),a=add(s,p,'battle',TR);attack(s,x);if(!ignore){pick(s,a.uid);finish(s);assert.ok(has(s,p,'mana',a));}else{finish(s);assert.ok(has(s,p,'battle',a));}}
});
for(const p of[0,1])test('Rinne AESrestored encryptedSERVICE paymentANDdeployment decisions '+p,async()=>{
 const s=board(p);give(s,p,'mana',[TR,N]);const old=s.players[p].mana[0],{a}=rinne(s),all=phys(s),svc=encrypted(s);await svc.pick(a.uid);await svc.pick(old.uid);await svc.finish();assert.ok(has(svc.game(),p,'mana',a)&&has(svc.game(),p,'battle',old));assert.deepEqual(phys(svc.game()),all);assert.equal(svc.schema(),1);
});
for(const p of[0,1])test('Rinne actualALIENevolution fromMANA mandatoryPUT choosesVALIDbase '+p,()=>{
 const s=board(p);give(s,p,'mana',['dmx05-s02',TR]);const evo=s.players[p].mana[0],x=add(s,p,'battle',R),paid=add(s,p,'battle',R),base=add(s,p,'battle',TR);attack(s,x);pick(s,paid.uid);assert.ok(vals(s).includes(evo.uid));pick(s,evo.uid);assert.equal(s.decision?.task?.op,'g34_Put');pick(s,base.uid);finish(s);assert.ok(has(s,p,'mana',paid));const y=s.players[p].battle.find(y=>y.uid===evo.uid);assert.ok(y&&e.isEvolution(y));assert.deepEqual(y.under.map(z=>z.uid),[base.uid]);
});
for(const p of[0,1])test('Rinne cannotLEAVE replacement meansNOactualmanaPAYMENT noDEPLOY '+p,()=>{
 const s=board(p);give(s,p,'mana',[TR]);const old=s.players[p].mana[0],x=add(s,p,'battle',R),a=add(s,p,'battle',TR,{summonedTurn:s.turn,g34Grants:[{turn:s.turn,g2080SummonedStay:true}]});attack(s,x);pick(s,a.uid);finish(s);assert.ok(has(s,p,'battle',a)&&has(s,p,'mana',old));assert.ok(!has(s,p,'battle',old));
});
for(const p of[0,1])test('Neuron actualLASTtwo movedHAND emptiesDECK normalLOSS '+p,()=>{
 const s=board(p);give(s,p,'deck',[N,N]);neuron(s);pairPick(s);assert.equal(s.players[p].deck.length,0);assert.equal(s.players[p].hand.length,2);assert.equal(s.winner,1-p);
});
