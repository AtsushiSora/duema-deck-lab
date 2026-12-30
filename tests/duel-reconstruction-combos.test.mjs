import test from 'node:test';
import assert from 'node:assert/strict';
import {e,board,add,N,act,legal,restore,physical,has} from './duelist-family-fixture.mjs';
import {pick,finish} from './target10000-fixture.mjs';

const STAR='dmrp17-058',FORTE='promoy3-028',SOUL='dm12-005',WONDER='dmex18-051';
const light='dm01-075',strong='dm01-001',seed='dmsd20-005',field='dmr21-019';
const unit=(s,p,x)=>s.players[p].battle.find(y=>y.uid===x.uid);
function buried(s,p,id,props={}){
 const x=add(s,p,'battle',id,{entered:1,...props});
 s.players[p].battle.pop();
 return x;
}
for(const p of [0,1]){
 const q=1-p;
 for(const [id,loseAttacker,loseBase] of [[light,false,true],[strong,true,false],[seed,false,false]]){
  test('Forte destroys the blocking Star, then only a surviving creature battles '+[p,id],()=>{
   let s=board(q);
   const base=add(s,q,'battle',id,{entered:1}),top=add(s,q,'hand',STAR);
   const attacker=add(s,p,'battle',FORTE,{entered:1}),shields=s.players[q].shields.length,ids=physical(s);
   act(s,'play',a=>a.uid===top.uid);
   act(s,'evolve',a=>a.baseUid===base.uid);
   s.active=p;s.turn++;
   act(s,'toAttack');
   act(s,'attack',a=>a.uid===attacker.uid&&a.target==='player');
   s=restore(s);
   act(s,'block',a=>a.uid===top.uid);
   finish(s);
   assert.equal(s.attack,null);
   assert.ok(has(s,q,'grave',top));
   assert.equal(has(s,p,'grave',attacker),loseAttacker);
   assert.equal(has(s,q,'grave',base),loseBase);
   if(!loseBase)assert.equal(unit(s,q,base)?.tapped,true);
   assert.equal(s.players[q].hand.length,0);
   assert.equal(s.players[q].shields.length,shields);
   assert.deepEqual(physical(s),ids);
  });
 }
 for(const id of [WONDER,'dm11-032'])for(const replace of [false,true]){
  test('return the only Baiken, then discard it with optional replacement '+[p,id,replace],()=>{
   let s=board(p);s.appConsent2770=[true,true];
   const dragon=add(s,q,'battle','dm29-s02'),target=add(s,p,'battle',N),spell=add(s,p,'hand',id);
   const ids=physical(s);
   act(s,'play',a=>a.uid===spell.uid&&!a.face);
   if(id===WONDER)pick(s,true);
   pick(s,dragon.uid);
   assert.equal(s.decision.task.op,'discardChosen');
   assert.equal(s.decision.player,q);
   s=restore(s);
   pick(s,replace);
   if(replace)pick(s,target.uid);
   finish(s);
   assert.equal(has(s,q,replace?'battle':'grave',dragon),true);
   assert.equal(has(s,p,replace?'hand':'battle',target),true);
   assert.equal(s.players[p].spellsThisTurn,id===WONDER?2:1);
   assert.ok(has(s,p,'grave',spell));
   assert.deepEqual(physical(s),ids);
  });
 }
 for(const tapped of [false,true])test('Soul keeps creature and seed orientation but restores a buried field to upright '+[p,tapped],()=>{
  const s=board(p);s.appConsent2770=[true,true];
  const bird=add(s,p,'battle','dm12-050',{entered:1}),dragon=add(s,p,'battle','dmr09-103',{entered:2});
  const top=add(s,p,'hand',SOUL);
  act(s,'play',a=>a.uid===top.uid);pick(s,bird.uid);pick(s,dragon.uid);finish(s);
  const mat=buried(s,p,field,{tapped:true,g1175DSwitched:true}),egg=buried(s,p,seed,{tapped:!tapped});
  top.under.push(mat,egg);top.tapped=tapped;top.buff=1000;
  const ids=physical(s);
  s.phase='main';s.active=q;
  s.extTasks=[{op:'g34_Sequence',p:q,source:SOUL,defs:[{op:'ExactMove',owner:p,target:top.uid,to:'hand'}]}];
  act(s,'toAttack');finish(s);
  assert.ok(has(s,p,'hand',top));
  for(const x of [bird,dragon,egg])assert.equal(unit(s,p,x).tapped,tapped);
  assert.equal(unit(s,p,bird).buff,1000);
  assert.equal(unit(s,p,dragon).entered,2);
  assert.equal(unit(s,p,mat).tapped,false);
  assert.ok(!unit(s,p,mat).g1175DSwitched);
  assert.equal(s.players[p].hand.length,1);
  assert.deepEqual(physical(s),ids);
 });
 for(const invalid of [false,true])test('Oni payment removes the top only, reconstructs one pile under the first legal card '+[p,invalid],()=>{
  let s=board(p);
  const spell=invalid?buried(s,p,'dm11-032'):null;
  const base=buried(s,p,light),last=buried(s,p,N);
  const top=add(s,p,'battle',STAR,{under:[spell,base,last].filter(Boolean),tapped:true});
  const oni=add(s,p,'battle','dmrp22-2B'),a=add(s,p,'battle',N),b=add(s,p,'battle',N),ids=physical(s);
  s.extTasks=[{op:'g34_ExactMove',p:q,source:FORTE,owner:p,target:oni.uid,targetIncarnation:oni.incarnation||0,to:'mana'}];
  act(s,'toAttack');act(s,'replaceOni');
  for(const x of [top,a,b])pick(s,x.uid);
  finish(s);s=restore(s);
  assert.ok(has(s,p,'battle',oni)&&has(s,p,'grave',top));
  if(spell)assert.ok(has(s,p,'grave',spell));
  assert.equal(unit(s,p,base).tapped,true);
  assert.deepEqual(unit(s,p,base).under?.map(x=>x.uid),[last.uid]);
  assert.equal(has(s,p,'battle',last),false);
  assert.deepEqual(physical(s),ids);
 });
}
