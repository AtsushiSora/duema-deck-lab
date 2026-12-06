import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {verifyBatch,pick} from './target10000-fixture.mjs';
import {e,board,add,give,act,legal,restore,physical,has,online} from './duelist-family-fixture.mjs';
import {inst,GEN} from './target-fixture.mjs';
import {textContent} from '../tools/detail-parser.mjs';
const m=verifyBatch(2716),P='dmx22b-021',N='dm01-108',BLOCK='dm01-076',AT='dmrp04m-s01',EM='dmex12-s04',COPY='dmex18-022';
const sha=b=>createHash('sha256').update(b).digest('hex');
function done(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<100);e.step(s,legal(s).find(a=>a.kind==='noBlock'||a.kind==='skipTrigger')||e.chooseAI(s));}}
function attack(s,x,target='player'){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target===target);}
function traits(s,x,on=true){const c=e.effectiveCard(x,s);assert.equal(!!c.unblockable,on);assert.equal(!!c.cannotBeAttacked,on);}
function canAttack(s,x,y){s.phase='attack';return legal(s).some(a=>a.kind==='attack'&&a.uid===x.uid&&a.target===y.uid);}
test('phase2716 QA37816 and all official clue intersections yield the two substituted intrinsic abilities',()=>{
 const q=m.rulingVerification[0],p=JSON.parse(fs.readFileSync(m.puzzleDecoding.source));
 assert.equal(sha(fs.readFileSync(q.file)),q.sha256);assert.ok(textContent(fs.readFileSync(q.file,'utf8')).includes(q.ruling));
 assert.equal(sha(fs.readFileSync(m.puzzleDecoding.source)),m.puzzleDecoding.sourceSha256);
 assert.deepEqual(Object.values(p.solutions).map(x=>x.readAs),['ブロック','アタック']);
 execFileSync(process.execPath,['tools/audit-puzzle-primary2716.mjs']);
 assert.equal(e.card(P).text,m.cards[0].faces[0].abilityText);assert.deepEqual(m.cards[0].spec,{unblockable:true,cannotBeAttacked:true});
});
test('phase2716 append one definition preserves all existing IDs and definition fields',()=>{
 const before=JSON.parse(execFileSync('git',['show',m.baseline+':dist/cards.json'],{maxBuffer:64*1024*1024})),after=JSON.parse(fs.readFileSync('dist/cards.json'));
 assert.deepEqual(after.cards.slice(0,before.cards.length),before.cards);assert.equal(after.cards.length,before.cards.length+1);
 assert.deepEqual(m.cards[0].reprintVerification.allExactPrints,[P]);assert.equal(m.cards[0].reprintVerification.allSearchIds.length,19);
});
for(const p of [0,1]){
 test('phase2716 paid native summon costs three water mana and retains ordinary summoning sickness '+p,()=>{
  const s=board(p),x=add(s,p,'hand',P),ids=physical(s);s.phase='main';act(s,'play',a=>a.uid===x.uid&&!a.alternative);done(s);
  const live=s.players[p].battle.find(y=>y.uid===x.uid);assert.ok(live);traits(s,live);assert.equal(s.players[p].mana.filter(y=>y.tapped).length,3);assert.equal(e.power(live,false,s),3000);
  s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===x.uid));assert.deepEqual(physical(s),ids);
 });
 test('phase2716 intrinsic abilities prevent blocking shield and direct attacks '+p,()=>{
  for(const direct of [false,true]){const s=board(p),x=add(s,p,'battle',P),block=add(s,1-p,'battle',BLOCK);if(direct)give(s,1-p,'shields',[]);
   attack(s,x);assert.ok(!legal(s).some(a=>a.kind==='block'&&a.uid===block.uid));done(s);if(direct)assert.equal(s.winner,p);else assert.equal(s.players[1-p].shields.length,4);assert.ok(has(s,1-p,'battle',block));}
 });
 test('phase2716 tapped Parlock cannot be selected for a native creature attack but ordinary neighbor can '+p,()=>{
  const s=board(p),a=add(s,p,'battle',N),x=add(s,1-p,'battle',P,{tapped:true}),ordinary=add(s,1-p,'battle',N,{tapped:true});
  assert.equal(canAttack(s,a,x),false);assert.equal(canAttack(s,a,ordinary),true);
 });
 for(const mode of ['genmu','emotional','atari','temporary'])test('phase2716 intrinsic decoded abilities respect real ability suppression and return when source leaves '+[p,mode],()=>{
  const s=board(p),x=add(s,1-p,'battle',P,{tapped:true}),attacker=add(s,p,'battle',N);let mute;
  if(mode==='temporary')x.g35Ignored=s.turn;else if(mode==='genmu')mute=add(s,p,'battle',GEN,{under:[inst(N)]});else mute=add(s,p,'battle',mode==='emotional'?EM:AT,{g34ChosenName:e.card(P).name});
  assert.ok(e.abilitiesIgnored(s,x));traits(s,x,false);assert.equal(canAttack(s,attacker,x),true);
  if(mute)s.players[p].hand.push(s.players[p].battle.splice(s.players[p].battle.indexOf(mute),1)[0]);else delete x.g35Ignored;
  traits(s,x);assert.equal(canAttack(s,attacker,x),false);
 });
 test('phase2716 ignored Parlock may be blocked by an ordinary live blocker '+p,()=>{
  const s=board(p),x=add(s,p,'battle',P),b=add(s,1-p,'battle',BLOCK);x.g35Ignored=s.turn;
  attack(s,x);assert.equal(s.decision?.type,'block');assert.ok(legal(s).some(a=>a.kind==='block'&&a.uid===b.uid));act(s,'block',a=>a.uid===b.uid);done(s);assert.equal(s.players[1-p].shields.length,5);
 });
 test('phase2716 decoded protection does not grant untargetability against ordinary bounce '+p,()=>{
  const s=board(p),x=add(s,1-p,'battle',P,{tapped:true}),spell=add(s,p,'hand','dm01-086'),ids=physical(s);s.phase='main';act(s,'play',a=>a.uid===spell.uid);pick(s,x.uid);done(s);assert.ok(has(s,1-p,'hand',x));assert.deepEqual(physical(s),ids);
 });
 test('phase2716 native creature copy receives both decoded characteristics and keeps physical card identity '+p,()=>{
  const s=board(p),x=add(s,1-p,'battle',P),copy=add(s,p,'hand',COPY),ids=physical(s);s.phase='main';act(s,'play',a=>a.uid===copy.uid);assert.equal(s.decision?.task?.g1357Become,true);pick(s,x.uid);done(s);
  const live=s.players[p].battle.find(y=>y.uid===copy.uid);assert.equal(live.cardId,COPY);assert.equal(e.effectiveCard(live,s).name,e.card(P).name);traits(s,live);assert.deepEqual(physical(s),ids);traits(restore(s),live);
 });
 test('phase2716 native offboard bounce and second summon need no puzzle-state fields '+p,()=>{
  let s=board(p),x=add(s,1-p,'battle',P),spell=add(s,p,'hand','dm01-086'),ids=physical(s);s.phase='main';act(s,'play',a=>a.uid===spell.uid);pick(s,x.uid);done(s);s=restore(s);s.active=1-p;s.phase='main';act(s,'play',a=>a.uid===x.uid);done(s);
  const live=s.players[1-p].battle.find(y=>y.uid===x.uid);traits(s,live);assert.deepEqual(physical(s),ids);assert.ok(!Object.keys(live).some(k=>/2716|puzzle/i.test(k)));
 });
 test('phase2716 encrypted account authority executes unblockable attack without disclosing hidden cards '+p,async()=>{
  const s=board(p),x=add(s,p,'battle',P),b=add(s,1-p,'battle',BLOCK),ids=physical(s);s.phase='attack';const io=await online(restore(s),2716);await io.move(legal(io.get()).find(a=>a.kind==='attack'&&a.uid===x.uid&&a.target==='player'));await io.drain();assert.equal(io.get().players[1-p].shields.length,4);assert.ok(has(io.get(),1-p,'battle',b));assert.deepEqual(physical(io.get()),ids);traits(io.get(),io.get().players[p].battle.find(y=>y.uid===x.uid));
 });
 test('phase2716 encrypted restored enemy board excludes forbidden creature attack targets '+p,async()=>{
  const s=board(p),a=add(s,p,'battle',N),x=add(s,1-p,'battle',P,{tapped:true}),other=add(s,1-p,'battle',N,{tapped:true});s.phase='attack';const io=await online(restore(s),2716);assert.equal(canAttack(io.get(),a,x),false);await io.move(legal(io.get()).find(a=>a.kind==='attack'&&a.target===other.uid));await io.drain();assert.ok(has(io.get(),1-p,'battle',x));
 });
}
