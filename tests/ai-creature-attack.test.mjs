import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,inst,drain,GG} from './target-fixture.mjs';
import {readFileSync} from 'node:fs';

const guts='dm10-031',pulse='dm24-104',endbringer='dm20-028',fire='dmx22b-006',water='dmr05-079';
function field(id,target,p=0){
 const s=setup();s.active=p;s.turn=6;s.phase='attack';
 const [x]=give(s,p,'battle',[id]),[y]=give(s,1-p,'battle',[target]);
 y.tapped=id!==guts;
 return {s,p,x,y};
}
const score=({s,x,y})=>e.rankHeuristicActions(s).find(({a})=>a.kind==='attack'&&a.uid===x.uid&&a.target===y.uid)?.value;
function capture(f,bonus=0){
 const {s,p,x,y}=f,before=structuredClone(s);
 const a=e.chooseAI(s);
 assert.equal(a.kind,'attack');assert.equal(a.uid,x.uid);assert.equal(a.target,y.uid);
 assert(score(f)>0);assert.deepEqual(s,before);
 assert(e.getLegalActions(s).some(action=>action.id===a.id&&action.target===y.uid));
 const restored=JSON.parse(JSON.stringify(s));
 assert.deepEqual(e.chooseAI(restored),a);
 for(const game of [s,restored]){
  e.step(game,a);drain(game);
  const survivor=game.players[p].battle.find(c=>c.uid===x.uid);
  assert(survivor);assert(game.players[1-p].grave.some(c=>c.uid===y.uid));
  assert.equal(e.power(survivor,false,game),e.card(x.cardId).power+bonus);
 }
 assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(restored)));
}
for(const p of [0,1])for(const [id,target,bonus] of [
 [guts,fire,9000],['dm28-063','dmx12b-004',4000],['dm11-052','dmrp10-091',3000],
 [pulse,water,3000],[pulse,'dmd09-007',3000],[pulse,'dmr05-088',3000],
 [endbringer,'dmx22b-009',0],[endbringer,'dm22-044',0],['dm06-060',endbringer,0],
 ['dm01-108','dm30-017',0]
])test('CPU selects a winning creature attack, resolves it once and restores the same outcome: '+id+' vs '+target+' seat '+p,()=>{
 capture(field(id,target,p),bonus);
});
test('Guts uses modified power on the original target and never double counts a prior selection',()=>{
 const f=field(guts,'dmrp03-059');
 f.y.powerModifiers=[{amount:499,expires:'end',who:0}];
 assert(score(f)<0);assert.equal(e.chooseAI(f.s).target,'player');
 f.y.powerModifiers[0].amount=500;capture(f,9000);
});
test('Guts can pick the weaker printed defender when its current power enables the boost',()=>{
 const f=field(guts,'dmrp03-059');
 const stronger=inst('dmx22b-011');f.s.players[1].battle.unshift(stronger);
 f.y.powerModifiers=[{amount:500,expires:'end',who:0}];
 capture(f,9000);
});
test('the ability only applies against Water or Darkness, and not to a player attack',()=>{
 const f=field(pulse,fire);assert(score(f)<0);
 const a=e.chooseAI(f.s);assert.equal(a.target,'player');e.step(f.s,a);drain(f.s);
 assert.equal(e.power(f.x,false,f.s),4000);
});
test('evolved GG stops both power and destruction triggers, unevolved GG does not',()=>{
 for(const id of [guts,endbringer]){
  const f=field(id,fire),gg=inst(GG);gg.tapped=true;f.s.players[1].battle.push(gg);
  assert(score(f)>0);gg.under=[inst(fire)];assert(score(f)<0);
  assert.equal(e.chooseAI(f.s).target,'player');
  const a=e.getLegalActions(f.s).find(a=>a.target===f.y.uid);
  e.step(f.s,a);drain(f.s);assert(f.s.players[0].grave.some(z=>z.uid===f.x.uid));
  assert(f.s.players[1].battle.some(z=>z.uid===f.y.uid));
 }
});
test('indestructible defenders and protected stacks are not scored as free removals',()=>{
 for(const id of [guts,endbringer]){
  const f=field(id,'dmd03-002');assert(score(f)<0);assert.equal(e.chooseAI(f.s).target,'player');
 }
 const f=field(endbringer,'dmx22b-009');f.y.under=[inst(fire)];assert(score(f)<0);
});
test('a power boost does not make Slayer safe, but destruction before a battle avoids it',()=>{
 const f=field(guts,'dm22-044');assert.equal(e.chooseAI(f.s).target,'player');
 const alt=inst(fire);f.s.players[1].battle.push(alt);assert.equal(e.chooseAI(f.s).target,alt.uid);
});
test('a visible direct finish still beats a favorable creature attack',()=>{
 for(const id of [guts,pulse,endbringer]){
  const f=field(id,water);give(f.s,1,'shields',[]);const a=e.chooseAI(f.s);
  assert.equal(a.target,'player');e.step(f.s,a);drain(f.s);assert.equal(f.s.winner,0);
 }
});
test('creature and player attack restrictions survive CPU ranking, even without shields',()=>{
 for(const id of ['dm06-060','dmc36-021','dmr14-048']){
  const f=field(id,'dmx12b-004');give(f.s,1,'shields',[]);f.x.entered=f.s.turn;
  const targets=e.getLegalActions(f.s).filter(a=>a.kind==='attack').map(a=>a.target);
  const target=id==='dmr14-048'?'player':f.y.uid;
  assert.deepEqual(targets,[target]);assert.equal(e.chooseAI(f.s).target,target);
  f.y.tapped=false;
  if(id!=='dmr14-048')assert.equal(e.chooseAI(f.s).kind,'endTurn');
 }
});
test('hidden card identities, draw order and RNG do not enter the forecast',()=>{
 const f=field(guts,water);give(f.s,1,'hand',[GG]);
 const first=e.analyzeAI(f.s);assert.equal(first.action.target,f.y.uid);
 f.s.players[1].hand[0].cardId=guts;f.s.players[1].deck.reverse();
 for(const x of f.s.players[1].shields)x.cardId=endbringer;
 f.s.seed=997;f.s.rng=21;assert.deepEqual(e.analyzeAI(f.s),first);
});
test('release identifies the AI without changing the online engine',()=>{
 const release=JSON.parse(readFileSync(new URL('../dist/release.json',import.meta.url)));
 assert.equal(release.aiVersion,e.AI_VERSION);assert.equal(release.engineVersion,e.ENGINE_VERSION);
});
