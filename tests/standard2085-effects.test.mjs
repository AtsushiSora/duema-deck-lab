import{shieldCards}from'../dist/shield-state.js';
import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom,createDuelService}from'../server/duel-core.mjs';import{e,field,add,give,pick,verifyBatch,N,L as LM,F as FM,W as WM}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const K='dmrp19-006',R='promoy5-036',TR='dmx11-080',KA='dm22ex1-086',AP='dmrp22-042',JEN='dm16-044',SPELL='dm01-027';verifyBatch(2085);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),phys=s=>e.physicalCards(s).map(x=>x.uid).sort(),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value);
function board(p=0){const s=field();s.format='advance';for(const q of s.players)q.gr=[];s.active=p;for(const q of[0,1])give(s,q,'deck',Array(60).fill(N));return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),z=openRoom(sealRoom(room(s),k),k).game;assert.deepEqual(legal(s),legal(z));assert.deepEqual(phys(s),phys(z));return z;}
function finish(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<200,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id,{cardOwner:s.active});act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}
function run(s,p,defs,source='dm01-027'){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
const attack=(s,x,target='player')=>{s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target===target);};
function encrypted(s){const key=randomBytes(32).toString('base64');let n=0,stored={doc:sealRoom(room(s),key),version:'v0'};const service=createDuelService({key,store:{getRoom:async()=>structuredClone(stored),commit:async({doc,previous})=>{assert.equal(previous,stored.version);stored={doc,version:'v'+(++n)};}}}),game=()=>openRoom(stored.doc,key).game;async function move(a){assert.ok(a,JSON.stringify(game().decision));const r=openRoom(stored.doc,key),u={uid:a.player?'g':'h'};assert.ok(projectRoom(r,u).game.actions.some(x=>x.id===a.id));await service.move({code:r.code,revision:r.revision,actionId:a.id,requestId:'2036-'+String(n).padStart(24,'0')},u,u.uid);}async function pick(value){const g=game(),a=legal(g).find(a=>{const v=g.decision?.choices?.[a.choice]?.value;return v===value||v?.uid===value||a.targets?.some(t=>t.uid===value);});await move(a);}async function finish(){for(let j=0;game().decision;j++){assert.ok(j<160,JSON.stringify(game().decision));const g=game(),i=g.decision.choices?.findIndex(x=>x.value===null);await move(i>=0?legal(g).find(a=>a.choice===i):legal(g).find(a=>['allowLeave','noBlock','skipTrigger'].includes(a.kind))||e.chooseAI(g));}}async function until(predicate){for(let j=0;!predicate(game());j++){assert.ok(j<160,JSON.stringify({phase:game().phase,decision:game().decision}));const g=game();if(g.decision)await move(e.chooseAI(g));else await move(legal(g).find(a=>a.kind==='skipCharge')||legal(g).find(a=>a.kind==='toAttack')||legal(g).find(a=>a.kind==='endTurn'));}}return{game,move,pick,finish,until,schema:()=>openRoom(stored.doc,key).schemaVersion};}

const EVO='dmr18-067',BASE='dm30-043';
function evolve(s,id,base){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);assert.equal(s.decision?.type,'evolution');act(s,'evolve',a=>a.baseUid===base.uid);return x;}
function next(s){s.phase='attack';act(s,'endTurn');finish(s);}
function shinka(s,p,{tapped=true,ignored=false}={}){const base=add(s,p,'battle',K,{...(ignored?{g35Ignored:s.turn}:{})}),enemy=add(s,1-p,'battle',N),other=add(s,p,'battle',N,{tapped:true}),x=evolve(s,EVO,base);finish(s);x.tapped=tapped;return{base,enemy,other,x};}
for(const p of[0,1])for(const take of[false,true])test('Stardom realPAID4 exactRAMP optionalREXreturn noOTHERmana '+[p,take],()=>{
 let s=board(p);give(s,p,'deck',[K,N,N,N]);const top=s.players[p].deck[0],old=add(s,p,'mana',K),all=phys(s),x=cast(s,K);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,4);assert.equal(s.decision?.task?.op,'g34_Select');assert.deepEqual(new Set(vals(s)),new Set([top.uid,null]));s=restore(s);pick(s,take?top.uid:null);finish(s);assert.equal(has(s,p,'hand',top),take);assert.equal(has(s,p,'mana',top),!take);assert.ok(has(s,p,'mana',old));const y=s.players[p].battle.find(y=>y.uid===x.uid);assert.equal(e.power(y,false,s),5000);assert.equal(phys(s).length,all.length+1);
 const enemy=add(s,1-p,'battle',N);attack(s,y,enemy.uid);finish(s);assert.ok(has(s,1-p,'grave',enemy));
});
for(const p of[0,1])test('Stardom nonREX staysMANA noOPTIONALreturn andNOTonATTACK '+p,()=>{
 const s=board(p);give(s,p,'deck',[N,N,N,N]);const top=s.players[p].deck[0],x=cast(s,K);finish(s);assert.ok(has(s,p,'mana',top));assert.equal(s.players[p].hand.length,0);const n=s.players[p].deck.length;attack(s,x,add(s,1-p,'battle',N).uid);finish(s);assert.equal(s.players[p].deck.length,n);
});
for(const p of[0,1])test('Stardom actualKARAKO redirect followsEXACTphysicalREXcard '+p,()=>{
 const s=board(p);add(s,p,'battle',KA);give(s,p,'deck',[K,N,N]);const top=s.players[p].deck[0];cast(s,K);assert.ok(has(s,p,'grave',top));assert.deepEqual(new Set(vals(s)),new Set([top.uid,null]));pick(s,top.uid);finish(s);assert.ok(has(s,p,'hand',top));
});
for(const p of[0,1])test('QA40269 snapshotONLY existingENEMY realSHINKA host noLATERarrivals '+p,()=>{
 let s=board(p),{x,enemy,other}=shinka(s,p);assert.ok(s.extLimits.some(l=>l.kind==='g2085StardomLure'));next(s);assert.equal(s.active,1-p);s.phase='attack';assert.deepEqual(new Set(legal(s).filter(a=>a.kind==='attack'&&a.uid===enemy.uid).map(a=>a.target)),new Set([x.uid]));
 const fresh=add(s,1-p,'battle','dm05-049',{entered:s.turn});assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===fresh.uid&&a.target==='player'));assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===fresh.uid&&a.target===other.uid));s=restore(s);assert.ok(legal(s).some(a=>a.kind==='endTurn'));
});
for(const p of[0,1])test('QA40270 SHINKA requiresTARGET but permitsNOattack andEXPIRESnextownSTART '+p,()=>{
 const s=board(p),{x,enemy,other}=shinka(s,p);next(s);s.phase='attack';assert.ok(legal(s).some(a=>a.kind==='endTurn'));next(s);assert.equal(s.active,p);assert.ok(!s.extLimits.some(l=>l.kind==='g2085StardomLure'));next(s);s.phase='attack';assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===enemy.uid&&a.target==='player'));assert.ok(has(s,p,'battle',x)&&has(s,p,'battle',other));
});
for(const p of[0,1])for(const reason of['untapped','ignored','returned'])test('Stardom SHINKA cannotGRANTillegalATTACKpermission orUSEignoredBASE '+[p,reason],()=>{
 const s=board(p),{x,enemy}=shinka(s,p,{tapped:reason!=='untapped',ignored:reason==='ignored'});if(reason==='returned'){run(s,p,[{op:'ExactMove',owner:p,target:x.uid,to:'hand'}]);finish(s);}next(s);s.phase='attack';assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===enemy.uid&&a.target==='player'));
});
for(const p of[0,1])test('Stardom sourceIGNOREafterRESOLUTION doesNOTcanceldelayedEFFECT '+p,()=>{
 const s=board(p),{x,enemy}=shinka(s,p);next(s);s.phase='attack';x.g35Ignored=s.turn;assert.deepEqual(new Set(legal(s).filter(a=>a.kind==='attack'&&a.uid===enemy.uid).map(a=>a.target)),new Set([x.uid]));
});
function pal(s,p){const base=add(s,p,'battle',BASE),x=evolve(s,R,base);finish(s);return{x,base};}
function untilReplacement(s){for(let i=0;s.decision?.type!=='leaveReplace'&&s.decision;i++){assert.ok(i<30);e.step(s,legal(s).find(a=>a.kind==='noBlock')||e.chooseAI(s));}}
for(const p of[0,1])test('Paladeen actualPAID1 GreatMechaOEVOLUTION4000 immediateATTACK '+p,()=>{
 const s=board(p),{x,base}=pal(s,p);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,1);assert.equal(e.power(x,false,s),4000);assert.deepEqual(x.under.map(y=>y.uid),[base.uid]);attack(s,x);finish(s);assert.equal(s.players[1-p].shields.length,4);
});
for(const p of[0,1])for(const choose of[false,true])test('Paladeen CONTROLLERchooses ownTURN battleLOSS replacement optionalHAND '+[p,choose],()=>{
 let s=board(p),{x}=pal(s,p),victim=add(s,1-p,'battle',N,{tapped:true});attack(s,x,victim.uid);untilReplacement(s);assert.equal(s.decision?.player,p);assert.equal(s.decision?.owner,1-p);assert.ok(legal(s).some(a=>a.kind==='replaceBattleHand2085'));s=restore(s);act(s,choose?'replaceBattleHand2085':'g47Decline');finish(s);assert.equal(has(s,1-p,'hand',victim),choose);assert.equal(has(s,1-p,'grave',victim),!choose);
});
for(const p of[0,1])for(const choose of[false,true])test('Paladeen CONTROLLERchooses opponentTURN whenATTACKED '+[p,choose],()=>{
 const s=board(p),{x}=pal(s,p);x.tapped=true;const victim=add(s,1-p,'battle',N);next(s);s.phase='attack';attack(s,victim,x.uid);untilReplacement(s);assert.equal(s.decision?.player,p);act(s,choose?'replaceBattleHand2085':'g47Decline');finish(s);assert.equal(has(s,1-p,'hand',victim),choose);assert.equal(has(s,1-p,'grave',victim),!choose);
});
for(const p of[0,1])test('Paladeen equalPOWER bothLOSE sourceDYING stillOPTIONALreplacement '+p,()=>{
 const s=board(p),{x}=pal(s,p),victim=add(s,1-p,'battle','dm01-008',{tapped:true,g34Grants:[{turn:s.turn,power:4000}]});attack(s,x,victim.uid);untilReplacement(s);assert.equal(s.decision?.player,p);act(s,'replaceBattleHand2085');finish(s);assert.ok(has(s,1-p,'hand',victim));assert.ok(has(s,p,'grave',x));
});
for(const p of[0,1])for(const effect of['lost','ignored','spellDestroy'])test('Paladeen replacement ONLYbattleLOSER vsTHISsource '+[p,effect],()=>{
 const s=board(p),{x}=pal(s,p),victim=add(s,1-p,'battle',effect==='lost'?'dm01-008':N,{tapped:true});if(effect==='ignored')x.g35Ignored=s.turn;
 if(effect==='spellDestroy')run(s,p,[{op:'ExactMove',owner:1-p,target:victim.uid,to:'grave'}]);else attack(s,x,victim.uid);finish(s);assert.ok(!has(s,1-p,'hand',victim));assert.equal(has(s,p,'grave',x),effect==='lost');assert.equal(has(s,1-p,'grave',victim),effect!=='lost');
});
for(const p of[0,1])test('Paladeen competingOMEGA activePLAYERpriority versusFOREIGNoptional '+p,()=>{
 const s=board(p),{x}=pal(s,p),victim=add(s,1-p,'battle',N,{tapped:true,g34Grants:[{turn:s.turn,g34Omega:true}]});attack(s,x,victim.uid);untilReplacement(s);assert.equal(s.decision?.player,p);act(s,'g47Decline');finish(s);assert.ok(has(s,1-p,'hand',victim));
});
for(const p of[0,1])test('Paladeen encryptedSERVICE foreignCHOICE ownerDIFFERENT schema1 UIDpreserved '+p,async()=>{
 const s=board(p),{x}=pal(s,p),victim=add(s,1-p,'battle',N,{tapped:true});attack(s,x,victim.uid);untilReplacement(s);const all=phys(s),svc=encrypted(s);await svc.move(legal(svc.game()).find(a=>a.kind==='replaceBattleHand2085'));await svc.finish();assert.ok(has(svc.game(),1-p,'hand',victim));assert.deepEqual(phys(svc.game()),all);assert.equal(svc.schema(),1);
});
