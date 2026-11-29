import{shieldCards}from'../dist/shield-state.js';
import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom,createDuelService}from'../server/duel-core.mjs';import{e,field,add,give,pick,verifyBatch,N,L as LM,F as FM,W as WM}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const K='dm25rp4-S02',R='dm23rp3-S03',TR='dmx11-080',KA='dm22ex1-086',AP='dmrp22-042',JEN='dm16-044',SPELL='dm01-027';verifyBatch(2086);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),phys=s=>e.physicalCards(s).map(x=>x.uid).sort(),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value);
function board(p=0){const s=field();s.format='advance';for(const q of s.players)q.gr=[];s.active=p;for(const q of[0,1])give(s,q,'deck',Array(60).fill(N));return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),z=openRoom(sealRoom(room(s),k),k).game;assert.deepEqual(legal(s),legal(z));assert.deepEqual(phys(s),phys(z));return z;}
function finish(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<200,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id,{cardOwner:s.active});act(s,'play',a=>a.uid===x.uid&&!a.alternative);if(id===K&&s.decision?.type==='evolution')act(s,'evolve',a=>!a.baseUid);return x;}
function run(s,p,defs,source='dm01-027'){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
const attack=(s,x,target='player')=>{s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target===target);};
function encrypted(s){const key=randomBytes(32).toString('base64');let n=0,stored={doc:sealRoom(room(s),key),version:'v0'};const service=createDuelService({key,store:{getRoom:async()=>structuredClone(stored),commit:async({doc,previous})=>{assert.equal(previous,stored.version);stored={doc,version:'v'+(++n)};}}}),game=()=>openRoom(stored.doc,key).game;async function move(a){assert.ok(a,JSON.stringify(game().decision));const r=openRoom(stored.doc,key),u={uid:a.player?'g':'h'};assert.ok(projectRoom(r,u).game.actions.some(x=>x.id===a.id));await service.move({code:r.code,revision:r.revision,actionId:a.id,requestId:'2036-'+String(n).padStart(24,'0')},u,u.uid);}async function pick(value){const g=game(),a=legal(g).find(a=>{const v=g.decision?.choices?.[a.choice]?.value;return v===value||v?.uid===value||a.targets?.some(t=>t.uid===value);});await move(a);}async function finish(){for(let j=0;game().decision;j++){assert.ok(j<160,JSON.stringify(game().decision));const g=game(),i=g.decision.choices?.findIndex(x=>x.value===null);await move(i>=0?legal(g).find(a=>a.choice===i):legal(g).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(g));}}async function until(predicate){for(let j=0;!predicate(game());j++){assert.ok(j<160,JSON.stringify({phase:game().phase,decision:game().decision}));const g=game();if(g.decision)await move(e.chooseAI(g));else await move(legal(g).find(a=>a.kind==='skipCharge')||legal(g).find(a=>a.kind==='toAttack')||legal(g).find(a=>a.kind==='endTurn'));}}return{game,move,pick,finish,until,schema:()=>openRoom(stored.doc,key).schemaVersion};}

const BRAIN='dm01-052',SLASH='dm22ex2-024',TWIN='dmbd16-009';
function leave(s,p,n,cardOnly=false){run(s,p,[{op:'ShieldGrave',...(cardOnly?{cardOnly:true}:{})},...Array.from({length:n-1},()=>({op:'ShieldGrave'}))]);finish(s);}
function end(s){s.phase='attack';act(s,'endTurn');}
function choose(s,uid,face=0){const a=legal(s).find(a=>{const v=s.decision?.choices?.[a.choice]?.value;return v?.uid===uid&&v.face===face;});assert.ok(a,JSON.stringify(s.decision));e.step(s,a);}
function execute(s,uid){if(s.decision?.task?.op==='g34_DaijagenOrder2086')pick(s,uid);assert.equal(s.decision?.task?.op,'g34_Execute');pick(s,uid);}
function ready(s,p,n=3){leave(s,p,n);const x=add(s,p,'battle',K);return x;}
for(const p of[0,1])test('Daijagen realPAID8 17000 optionalNEO blocker UNBLOCKABLE T3 '+p,()=>{
 const s=board(p),x=cast(s,K);finish(s);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,8);assert.equal(e.power(x,false,s),17000);assert.ok(!e.isEvolution(x));assert.ok(e.effectiveCard(x,s).blocker);s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===x.uid));x.entered=s.turn-1;add(s,1-p,'battle',TR);attack(s,x);assert.ok(!legal(s).some(a=>a.kind==='block'));finish(s);assert.equal(s.players[1-p].shields.length,2);
});
for(const p of[0,1])for(const id of[LM,WM,'dmrp13-090'])test('Daijagen allTHREEgneocolors actualUNDERreplacement '+[p,id],()=>{
 const s=board(p),b=add(s,p,'battle',id),x=add(s,p,'hand',K);s.phase='main';act(s,'play',a=>a.uid===x.uid);act(s,'evolve',a=>a.baseUid===b.uid);finish(s);assert.ok(e.isEvolution(x));run(s,p,[{op:'ExactMove',owner:p,target:x.uid,to:'hand'}]);finish(s);assert.ok(has(s,p,'battle',x)&&has(s,p,'hand',b));assert.ok(!e.isEvolution(x));
});
for(const p of[0,1])for(const n of[0,1,2,3])test('Daijagen actualGLOBALdepartures beforeENTRY threshold mandatoryDRAW optionalUPTO3 '+[p,n],()=>{
 const s=board(p);if(n)leave(s,1-p,n);const x=add(s,p,'battle',K),h=s.players[p].hand.length,d=s.players[p].deck.length;end(s);
 if(n>=3){assert.equal(s.decision?.task?.op,'g34_DaijagenChoose2086');assert.equal(s.players[p].hand.length,h+1);pick(s,null);}finish(s);assert.equal(s.players[p].deck.length,d-(n?1:0));assert.ok(has(s,p,'battle',x));assert.equal(s.g2086ShieldDepartures?.n||0,n);
});
for(const p of[0,1])test('Daijagen anyTURN ownANDopponentshield departures aggregated actualCARDgroups '+p,()=>{
 const s=board(p);leave(s,p,1);leave(s,1-p,2);add(s,p,'battle',K);s.active=1-p;end(s);assert.equal(s.decision?.player,p);assert.equal(s.decision?.task?.op,'g34_DaijagenChoose2086');assert.equal(s.g2086ShieldDepartures.n,3);pick(s,null);finish(s);
});
for(const p of[0,1])for(const partial of[false,true])test('Daijagen shieldBUNDLE physical3cards countsONEgroup partialCARDcountsZERO '+[p,partial],()=>{
 const s=board(p),root=s.players[p].shields[0];root.shieldStack=[inst(N),inst(N)];const count=shieldCards(root).length;assert.equal(count,3);leave(s,p,1,partial);assert.equal(s.g2086ShieldDepartures?.n||0,partial?0:1);assert.equal(s.players[p].shields.length,partial?5:4);
});
for(const p of[0,1])test('QA47930 allTHREEactualATERsummoned BEFOREanyCIP modeRESOLVES '+p,()=>{
 let s=board(p);ready(s,p);give(s,p,'hand',[R,R,R]);const xs=s.players[p].hand.slice(),mana=s.players[p].mana.filter(x=>x.tapped).length;end(s);for(const x of xs)choose(s,x.uid);assert.equal(s.decision?.task?.op,'g34_DaijagenOrder2086');assert.equal(s.players[p].g34Holding.length,3);assert.ok(xs.every(x=>!has(s,p,'hand',x)));s=restore(s);
 for(const x of xs){execute(s,x.uid);assert.ok(has(s,p,'battle',x));if(x!==xs.at(-1)){assert.equal(s.decision?.task?.op,x===xs[1]?'g34_Execute':'g34_DaijagenOrder2086');assert.ok(!s.decision?.choices?.some(c=>c.label.includes('4000')));}}
 assert.equal(s.players[p].battle.filter(x=>x.cardId===R).length,3);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,mana);assert.ok(s.pendingEffects?.length||s.decision);finish(s);assert.ok(!(s.players[p].g34Holding||[]).length);
});
for(const p of[0,1])test('QA47931 preselectFIRST cannotADD newlyDRAWNcards afterCYBERBRAIN '+p,()=>{
 const s=board(p);ready(s,p);give(s,p,'hand',[BRAIN]);give(s,p,'deck',[N,R,R,R,N,N,N,N,N,N]);end(s);const brain=s.players[p].hand.find(x=>x.cardId===BRAIN);choose(s,brain.uid);pick(s,null);execute(s,brain.uid);finish(s);assert.equal(s.players[p].battle.filter(x=>x.cardId===R).length,0);assert.equal(s.players[p].hand.filter(x=>x.cardId===R).length,3);assert.ok(has(s,p,'grave',brain));
});
for(const p of[0,1])for(const face of[0,1])test('QA47932 initialDRAWmaySELECT sameTWIN upfrontFACEfixed '+[p,face],()=>{
 const s=board(p);ready(s,p);give(s,p,'hand',[]);give(s,p,'deck',[TWIN,N,N,N,N,N]);const x=s.players[p].deck[0];end(s);assert.ok(has(s,p,'hand',x));choose(s,x.uid,face);if(s.decision?.task?.op==='g34_DaijagenChoose2086')pick(s,null);assert.equal(s.decision?.task?.op,'g34_Execute');assert.deepEqual(s.decision.choices.map(x=>x.value.face),[face]);execute(s,x.uid);finish(s);assert.equal(has(s,p,face?'grave':'battle',x),true);
});
for(const p of[0,1])test('QA47929 actualTWOBrainSlash BOTHheld cannotDISCARDsecond beforeCAST '+p,()=>{
 let s=board(p);ready(s,p);give(s,p,'hand',[SLASH,SLASH]);const xs=s.players[p].hand.slice();end(s);choose(s,xs[0].uid);choose(s,xs[1].uid);pick(s,null);assert.ok(xs.every(x=>s.players[p].g34Holding.some(y=>y.uid===x.uid)));execute(s,xs[0].uid);
 // Select the actual spell's draw-three/discard-one mode and stop at its discard prompt.
 for(let i=0;s.decision&&s.decision.task?.op!=='discard';i++){assert.ok(i<30,JSON.stringify(s.decision));const a=legal(s).find(a=>/3枚.*引/.test(a.label))||e.chooseAI(s);e.step(s,a);}
 assert.equal(s.decision?.task?.op,'discard');assert.ok(!vals(s).includes(xs[1].uid));assert.ok(!legal(s).some(a=>a.uid===xs[1].uid||a.targets?.some(t=>t.uid===xs[1].uid)));assert.ok(s.players[p].g34Holding.some(y=>y.uid===xs[1].uid));s=restore(s);e.step(s,e.chooseAI(s));execute(s,xs[1].uid);finish(s);assert.ok(xs.every(x=>has(s,p,'grave',x)));assert.ok(!(s.players[p].g34Holding||[]).length);
});
for(const p of[0,1])test('Daijagen printedCOST7plus excluded onePHYSICALcard maxTHREE noRESELECT '+p,()=>{
 const s=board(p);ready(s,p);give(s,p,'hand',[K,N,N,N,N]);const high=s.players[p].hand[0],xs=s.players[p].hand.slice(1,4);end(s);assert.ok(!vals(s).includes(high.uid));for(const x of xs){choose(s,x.uid);if(s.decision?.task?.op==='g34_DaijagenChoose2086')assert.ok(!vals(s).includes(x.uid));}assert.equal(s.decision?.task?.op,'g34_DaijagenOrder2086');for(const x of xs)execute(s,x.uid);finish(s);assert.ok(has(s,p,'hand',high));assert.equal(s.players[p].battle.filter(x=>x.cardId===N).length,3);
});
for(const p of[0,1])test('Daijagen sealedORignored noENDtrigger previousTURNcount expires '+p,()=>{
 for(const type of['sealed','ignored','old']){const s=board(p);ready(s,p);const x=s.players[p].battle.find(x=>x.cardId===K);if(type==='sealed')x.sealed=true;else if(type==='ignored')x.g35Ignored=s.turn;else s.g2086ShieldDepartures.turn--;const d=s.players[p].deck.length;end(s);finish(s);assert.equal(s.players[p].deck.length,d);}
});
for(const p of[0,1])test('Daijagen encryptedSERVICE preselectedHELDcards exactFACES UIDschema1 '+p,async()=>{
 const s=board(p);ready(s,p);give(s,p,'hand',[N,N]);const xs=s.players[p].hand.slice();end(s);choose(s,xs[0].uid);choose(s,xs[1].uid);pick(s,null);const all=phys(s),svc=encrypted(s);await svc.pick(xs[1].uid);await svc.pick(xs[1].uid);await svc.pick(xs[0].uid);await svc.finish();assert.ok(xs.every(x=>has(svc.game(),p,'battle',x)));assert.deepEqual(phys(svc.game()),all);assert.equal(svc.schema(),1);assert.equal(e.observation(svc.game(),p).g2086ShieldDepartures.n,3);
});
for(const p of[0,1])test('Daijagen TWINwithoneHIGHface onlyLOWspellcanDECLARE '+p,()=>{
 const s=board(p);ready(s,p);give(s,p,'hand',['dm22ex1-030']);const x=s.players[p].hand[0];end(s);const options=s.decision.choices.filter(c=>c.value?.uid===x.uid);assert.deepEqual(options.map(c=>c.value.face),[1]);choose(s,x.uid,1);if(s.decision?.task?.op==='g34_DaijagenChoose2086')pick(s,null);execute(s,x.uid);finish(s);assert.ok(!has(s,p,'battle',x));assert.ok(has(s,p,'mana',x));
});
for(const p of[0,1])test('Daijagen predeclaredEVOLUTION mayUSEfirstdeclaredCREATUREasBASE '+p,()=>{
 const s=board(p);ready(s,p);give(s,p,'hand',[N,'dmr18-067']);const [base,evo]=s.players[p].hand.slice();end(s);choose(s,evo.uid);choose(s,base.uid);pick(s,null);execute(s,base.uid);execute(s,evo.uid);assert.equal(s.decision?.task?.op,'g34_Put');pick(s,base.uid);finish(s);const x=s.players[p].battle.find(x=>x.uid===evo.uid);assert.ok(x&&e.isEvolution(x));assert.deepEqual(x.under.map(x=>x.uid),[base.uid]);
});
for(const p of[0,1])test('Daijagen actualBLOCKER canBLOCKenemyPLAYERattack freshCREATURE '+p,()=>{
 const s=board(p),x=cast(s,K);finish(s);s.active=1-p;s.phase='attack';const a=add(s,1-p,'battle',N);attack(s,a);assert.ok(legal(s).some(a=>a.kind==='block'&&a.uid===x.uid));act(s,'block',a=>a.uid===x.uid);finish(s);assert.ok(has(s,1-p,'grave',a)&&has(s,p,'battle',x));assert.ok(x.tapped);
});
