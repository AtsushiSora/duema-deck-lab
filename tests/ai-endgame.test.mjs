import test from'node:test';import assert from'node:assert/strict';import{e,setup,give,act}from'./target-fixture.mjs';import{visibleFinishRoutes}from'../dist/attack-plan.js';
const F='dm01-097',N='dm01-108',GUARD='dm05-s01';
function position(p=0){const s=setup();s.active=p;s.phase='attack';for(const q of[0,1]){give(s,q,'hand',[]);give(s,q,'battle',[]);}return s;}
function resolve(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<100);const as=e.getLegalActions(s);e.step(s,as.find(x=>x.kind==='noBlock'||x.kind==='skipTrigger')||e.chooseAI(s));}}
for(const p of[0,1])for(const shields of[0,1,2])test('ordinary CPU keeps its sole essential blocker at '+shields+' shields seat'+p,()=>{const s=position(p);give(s,p,'battle',[GUARD]);give(s,1-p,'battle',Array(shields+1).fill(F));give(s,p,'shields',Array(shields).fill(N));give(s,1-p,'shields',Array(5).fill(N));const saved=structuredClone(s);assert.equal(e.chooseAI(s).kind,'endTurn');assert.deepEqual(s,saved);});
for(const p of[0,1])test('CPU uses a spare blocker but retains one against the visible direct counterattack seat'+p,()=>{const s=position(p);give(s,p,'battle',[GUARD,GUARD]);give(s,1-p,'battle',[F]);give(s,p,'shields',[]);const a=e.chooseAI(s);assert.equal(a.kind,'attack');e.step(s,a);resolve(s);assert.equal(e.chooseAI(s).kind,'endTurn');});
for(const p of[0,1])test('a visible immediate win overrides saving the last blocker seat'+p,()=>{const s=position(p);give(s,p,'battle',[GUARD]);give(s,1-p,'battle',[F]);give(s,p,'shields',[]);give(s,1-p,'shields',[]);const a=e.chooseAI(s);assert.equal(a.kind,'attack');assert.equal(a.target,'player');e.step(s,a);resolve(s);assert.equal(s.winner,p);});
for(const p of[0,1])test('nine-body finish is taken instead of trading away the only spare hit seat'+p,()=>{const s=position(p);give(s,p,'battle',Array(9).fill(F));give(s,1-p,'battle',['dm01-100','dm01-s01']);s.players[1-p].battle[0].tapped=true;give(s,p,'shields',[]);give(s,1-p,'shields',Array(8).fill(N));const ids=e.physicalCards(s).map(x=>x.uid).sort();for(let i=0;s.winner===null&&i<9;i++){const a=e.chooseAI(s);assert.equal(a.kind,'attack');assert.equal(a.target,'player');e.step(s,a);resolve(s);}assert.equal(s.winner,p);assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);});
test('finish search supports twelve attackers but remains conservative beyond its fixed node and size caps',()=>{const twelve=Array.from({length:12},(_,i)=>({uid:''+i,damage:1,blockers:[]}));const r=visibleFinishRoutes(twelve,[],10);assert.equal(r.winning.size,12);assert.ok(r.nodes<=1800);assert.equal(visibleFinishRoutes([...twelve,{uid:'13',damage:1,blockers:[]}],[],1).winning.size,0);const exhausted=visibleFinishRoutes(twelve.map(x=>({...x,blockers:['b','c']})),['b','c'],10,{maxNodes:2});assert.equal(exhausted.winning.size,0);assert.ok(exhausted.nodes<=2);});
test('endgame decisions do not inspect private identities, deck order, seed or live RNG',()=>{const s=position();give(s,0,'battle',[GUARD]);give(s,1,'battle',[F]);give(s,0,'shields',[]);give(s,1,'hand',[N,F]);const a=e.chooseAI(s),t=structuredClone(s);t.seed=0;t.rng=9;t.players[1].hand.forEach(x=>x.cardId=GUARD);for(const x of t.players){x.deck.reverse();x.deck.forEach(y=>y.cardId=GUARD);x.shields.forEach(y=>y.cardId=GUARD);}const before=structuredClone(t);let calls=0;e.setRandomSource(()=>{calls++;return .2;});try{assert.deepEqual(e.chooseAI(t),a);assert.equal(calls,0);assert.deepEqual(t,before);}finally{e.setRandomSource(null);}});

test('keeping the blocker actually survives the following native direct attack',()=>{const s=position();give(s,0,'battle',[GUARD]);give(s,1,'battle',[F]);give(s,0,'shields',[]);const guard=s.players[0].battle[0],enemy=s.players[1].battle[0],ids=e.physicalCards(s).map(x=>x.uid).sort();e.step(s,e.chooseAI(s));resolve(s);if(s.phase==='charge')act(s,'skipCharge');if(s.phase==='main')act(s,'toAttack');act(s,'attack',a=>a.uid===enemy.uid&&a.target==='player');assert.ok(e.getLegalActions(s).some(a=>a.kind==='block'&&a.uid===guard.uid));act(s,'block',a=>a.uid===guard.uid);resolve(s);assert.equal(s.winner,null);assert.ok(s.players[0].battle.some(x=>x.uid===guard.uid));assert.ok(s.players[1].grave.some(x=>x.uid===enemy.uid));assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),ids);});

import {redirectsGate} from '../dist/strategic-ai.js';
test('direct attacks beyond the search cap respect blockers and protection',()=>{
 const rows=Array.from({length:14},(_,i)=>({uid:i,damage:1,blockers:i===13?[]:['b']}));
 assert.deepEqual([...visibleFinishRoutes(rows,['b'],0).winning],[13]);
 assert.equal(visibleFinishRoutes(rows,['b'],0,{protectedPlayer:true}).winning.size,0);
 assert.equal(visibleFinishRoutes(rows,['b'],1).winning.size,0);
});
test('Gate funding sees only public cards even inside a shield stack',()=>{
 const read=x=>{assert.ok(x.faceUp);return e.card(x.cardId);};
 const castle={cardId:'dm26rp1-047'};
 assert.equal(redirectsGate([castle],read),false);
 assert.equal(redirectsGate([{shieldStack:[castle]}],read),false);
 assert.equal(redirectsGate([{shieldStack:[{...castle,faceUp:true}]}],read),true);
 assert.equal(redirectsGate([{faceUp:true,cardId:F}],read),false);
});
