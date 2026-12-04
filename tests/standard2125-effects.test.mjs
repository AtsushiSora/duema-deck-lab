import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom,createDuelService}from'../server/duel-core.mjs';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const B='dm20-025';verifyBatch(2125);e.setRandomSource(null);
const legal=s=>e.getLegalActions(s),phys=s=>e.physicalCards(s).map(x=>x.uid).sort(),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value);
function board(p=0){const s=field();s.format='advance';s.active=p;for(const q of s.players)q.gr=[];for(const q of[0,1])give(s,q,'deck',Array(70).fill(N)),give(s,q,'mana',[L,W,'dm01-090',F,N].flatMap(id=>Array(3).fill(id)));return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),z=openRoom(sealRoom(room(s),k),k).game;assert.deepEqual(legal(s),legal(z));assert.deepEqual(phys(s),phys(z));return z;}
function finish(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<200,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id,face=0){s.phase='main';const x=add(s,s.active,'hand',id,{cardOwner:s.active});act(s,'play',a=>a.uid===x.uid&&(a.face||0)===face&&!a.alternative);return x;}
function attack(s,x,target='player'){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target===target);}
function run(s,p,defs,source='dm01-027'){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
const accept=s=>e.step(s,legal(s).find(a=>s.decision?.choices?.[a.choice]?.value!==null));
function die4(s,p,n=4){for(let j=0;j<n;j++)add(s,p,'battle',N);run(s,p,[{op:'Sweep',both:true,to:'grave',filter:{exactCost:2,race:'ビーストフォーク'}}]);finish(s);}
function end(s){s.phase='attack';act(s,'endTurn');}
function pickFace(s,uid,face){const a=legal(s).find(a=>{const v=s.decision?.choices?.[a.choice]?.value;return v?.uid===uid&&(v.face||0)===face;});assert.ok(a,JSON.stringify(s.decision));e.step(s,a);}
const targets=s=>new Set([...vals(s),...legal(s).flatMap(a=>(a.targets||[]).map(r=>r.uid))]);
function hyper(s,x,y){s.phase='main';act(s,'hyper',a=>a.uid===x.uid);pick(s,y.uid);}








function block(s,p,b,a){attack(s,a);act(s,'block',x=>x.uid===b.uid);}
for(const p of[0,1])for(const id of[N,'dm01-036','dm05-s04'])test('BOLTIS realBLOCK winTIEandLOSS preservesONLYopponentbattleLOSER notself physicalUID AES '+[p,id],()=>{let s=board(1-p),b=add(s,p,'battle',B),a=add(s,1-p,'battle',id),before=phys(s);attack(s,a);s=restore(s);act(s,'block',x=>x.uid===b.uid);finish(s);assert.ok(has(s,1-p,'battle',a));assert.equal(has(s,p,'grave',b),id!==N);assert.equal(s.players[p].shields.length,5);assert.deepEqual(phys(s),before);});
for(const p of[0,1])test('BOLTIS paid3freshBLOCKER permanentNOATTACK bothPLAYERandCREATURE evenafterownSTART '+p,()=>{const s=board(p),b=cast(s,B);finish(s);assert.equal(e.power(b,false,s),5000);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,3);add(s,1-p,'battle',N,{tapped:true});s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===b.uid));act(s,'endTurn');finish(s);s.phase='attack';act(s,'endTurn');finish(s);s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===b.uid));});
for(const p of[0,1])for(const sameOwner of[false,true])test('BOLTIS effectFIGHT sameOWNERorOPPONENT stillprotectsfoeLOSS onlyBattle notspellDESTRUCTION '+[p,sameOwner],()=>{const s=board(p),b=add(s,p,'battle',B),a=add(s,sameOwner?p:1-p,'battle',N);run(s,p,[{op:'FightPair586',who:sameOwner?undefined:'both'}]);pick(s,b.uid);pick(s,a.uid);finish(s);assert.ok(has(s,sameOwner?p:1-p,'battle',a)&&has(s,p,'battle',b));run(s,p,[{op:'Target',to:'grave',owner:sameOwner?'self':undefined,filter:{exactId:N}}]);pick(s,a.uid);finish(s);assert.ok(has(s,sameOwner?p:1-p,'grave',a));});
for(const p of[0,1])test('BOLTIS actualGENMU ignoresallcost3abilities protectionandBLOCKER; actualSLAYER remainsindependent '+p,()=>{const s=board(p),b=add(s,p,'battle',B),a=add(s,1-p,'battle',N);add(s,1-p,'battle','dmrp15-km1');run(s,p,[{op:'FightPair586',who:'both'}]);pick(s,b.uid);pick(s,a.uid);finish(s);assert.ok(has(s,1-p,'grave',a));const z=board(p),q=add(z,p,'battle',B),sl=add(z,1-p,'battle','dm11-044');run(z,p,[{op:'FightPair586',who:'both'}]);pick(z,q.uid);pick(z,sl.uid);finish(z);assert.ok(has(z,1-p,'battle',sl)&&has(z,p,'grave',q));});
for(const p of[0,1])test('EncryptedSERVICE BOLTIS realBLOCK battleTIE onlyBOLTISdies nativephysicalUIDconservation '+p,async()=>{const s=board(1-p),b=add(s,p,'battle',B),a=add(s,1-p,'battle','dm01-036');attack(s,a);const before=phys(s),key=randomBytes(32).toString('base64');let n=0,stored={doc:sealRoom(room(s),key),version:'v0'};const service=createDuelService({key,store:{getRoom:async()=>structuredClone(stored),commit:async({doc,previous})=>{assert.equal(previous,stored.version);stored={doc,version:'v'+(++n)};}}});while(openRoom(stored.doc,key).game.decision){assert.ok(n<30);const r=openRoom(stored.doc,key),g=r.game,action=legal(g).find(a=>a.kind==='block'&&a.uid===b.uid)||e.chooseAI(g),u={uid:action.player?'g':'h'};assert.ok(projectRoom(r,u).game.actions.some(y=>y.id===action.id));await service.move({code:r.code,revision:r.revision,actionId:action.id,requestId:'phase2125-'+String(n).padStart(20,'0')},u,u.uid);}const z=openRoom(stored.doc,key).game;assert.ok(has(z,p,'grave',b)&&has(z,1-p,'battle',a));assert.deepEqual(phys(z),before);});

for(const p of[0,1])test('QA35454 realKAKANNABU winWATCH onlyBOLTISwins protectedopponentstillLOST '+p,()=>{const s=board(1-p),b=add(s,p,'battle',B),a=add(s,1-p,'battle',N),ownWatch=add(s,p,'battle','dmrp05-092'),enemyWatch=add(s,1-p,'battle','dmrp05-092');block(s,p,b,a);finish(s);assert.ok(has(s,1-p,'battle',a)&&has(s,p,'battle',b));assert.equal(e.power(ownWatch,false,s),5000);assert.equal(e.power(enemyWatch,false,s),1000);});
