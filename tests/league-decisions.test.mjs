import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,act,GG,inst} from './target-fixture.mjs';
import {chooseBeginnerCPU} from '../dist/beginner-cpu.js';
const nature='dm01-108',dark='dm01-090',light='dm01-075',gate='dm16-007',wellkius='dmrp09-s03';
const nacht='dmrp04s-s10',vogen='dm22ex2-016',borg='dm01-097',candy='dm01-081',blocker='dm01-084';
function board(p,n,hand,mana,battle=[]){
 const s=setup();s.turn=6;s.active=p;
 give(s,p,'deck',Array(n).fill(nature));
 give(s,p,'hand',hand);give(s,p,'mana',mana);give(s,p,'battle',battle);
 return s;
}
for(const p of [0,1])for(const [mode,policy] of [['normal',e.chooseAI],['easy',chooseBeginnerCPU]]){
 const prefix=mode+' seat '+p;
 const choose=s=>{
  const before=structuredClone(s),a=policy(s,p);
  assert.deepEqual(s,before);
  assert.ok(e.getLegalActions(s).some(x=>JSON.stringify(x)===JSON.stringify(a)));
  return a;
 };
 test(prefix+' Dragon’s Sign accounts for EX Life before granting blocker',()=>{
  const sign='dmr13-016',ex='dm23ex2-016',safe='dmr23-060';
  for(const left of [1,2]){
   const s=board(p,left,[sign,ex,safe],Array(5).fill(light));
   const cast=e.getLegalActions(s).find(a=>a.kind==='play'&&a.cardId===sign);
   e.step(s,cast);
   assert.equal(s.decision.task.op,'g2_Sign');
   const pick=choose(s);
   assert.equal(pick.cardId,left===1?safe:ex);
   e.step(s,pick);
   assert.equal(s.winner,null);
   assert.equal(s.players[p].deck.length,1);
   assert.equal(s.players[p].battle.find(x=>x.cardId===pick.cardId).g2Blocker[0].who,p);
  }
 });
 for(const [id,existing,needed] of [[vogen,0,13],[vogen,1,26],[nacht,0,2],[nacht,2,6]]){
  test(prefix+' keeps the last card against '+id+' with '+existing+' in play',()=>{
   for(const left of [needed,needed+1]){
    const s=board(p,left,[id],id===vogen?Array(4).fill(dark):Array(11).fill(nature),Array(existing).fill(id));
    assert.ok(e.getLegalActions(s).some(a=>a.kind==='play'&&a.cardId===id));
    const selected=choose(s);
    assert.equal(selected.kind,left===needed?'toAttack':'play');
    s.players[p].deck[0].cardId=gate;
    s.players[1-p].hand.forEach(x=>x.cardId=candy);
    assert.deepEqual(choose(s),selected);
   }
  });
 }
 test(prefix+' counts other Nacht bodies even if the entering source is muted',()=>{
  const s=board(p,2,[nacht],Array(11).fill(nature));
  const [enemy]=give(s,1-p,'battle',[GG]);
  assert.equal(e.risksBoardDepletion(s,p,e.card(nacht)),true);
  enemy.under=[inst(nature)];
  assert.equal(e.risksBoardDepletion(s,p,e.card(nacht)),false);
  give(s,p,'battle',[nacht]);
  assert.equal(e.risksBoardDepletion(s,p,e.card(nacht)),true);
  assert.equal(choose(s).kind,'toAttack');
 });
 test(prefix+' keeps both Gate pieces and uses the sixth mana',()=>{
  const s=board(p,20,[gate,wellkius,light],Array(5).fill(light));s.phase='charge';
  const charge=choose(s);
  assert.equal(charge.cardId,light);
  e.step(s,charge);
  const cast=choose(s);
  assert.equal(cast.cardId,gate);
  e.step(s,cast);
  assert.equal(choose(s).cardId,wellkius);
 });
 test(prefix+' preserves a pair when no spare card is available',()=>{
  const s=board(p,20,[gate,wellkius],Array(5).fill(light));s.phase='charge';
  assert.equal(choose(s).kind,'skipCharge');
 });
 test(prefix+' attacks immediately with an unblockable creature',()=>{
  const s=board(p,20,[borg],Array(3).fill(borg),[borg,candy]);
  give(s,1-p,'battle',[blocker]);give(s,1-p,'shields',[]);
  const next=choose(s);
  assert.equal(next.kind,'toAttack');e.step(s,next);
  const hit=choose(s);
  assert.equal(hit.uid,s.players[p].battle[1].uid);
  assert.equal(hit.target,'player');e.step(s,hit);
  if(s.decision?.type==='block')act(s,'noBlock');
  assert.equal(s.winner,p);
 });
 test(prefix+' does not lose its last line of defense to a harmless trade',()=>{
  const s=board(p,20,[],[],['dm05-s01']);s.phase='attack';
  give(s,p,'shields',[]);
  const [,small]=give(s,1-p,'battle',[borg,'dm01-076']);small.tapped=true;
  assert.equal(choose(s).kind,'endTurn');
 });
 test(prefix+' avoids a forced draw from the last card through Gate',()=>{
  const s=board(p,1,[gate,wellkius],Array(6).fill(light));
  act(s,'play',a=>a.cardId===gate);
  assert.equal(s.decision.task.op,'g20Select');
  const pass=choose(s);
  assert.equal(s.decision.choices[pass.choice].value,null);
  e.step(s,pass);
  assert.equal(s.winner,null);
  assert.equal(s.players[p].deck.length,1);
 });
 test(prefix+' leaves the only valid guard for the following attack',()=>{
  const s=board(1-p,20,[],[],['dm01-103','dm01-009']);
  give(s,p,'shields',[]);
  const [,small]=give(s,p,'battle',['dm05-s01','dm01-076']);
  s.phase='attack';
  act(s,'attack',a=>a.uid===s.players[1-p].battle[0].uid&&a.target==='player');
  assert.equal(choose(s).uid,small.uid);
 });
}

const water='dm01-083',heart='dm25ex1-057';
for(const p of [0,1]){
 for(const [id,n] of [['dm23rp2-059',1],['dm25rp3-015',1],[heart,2],['dmrp07-071',2],['dmrp08-072',1],['dmbd08-b-004',1]]){
  test('mandatory library move '+id+' seat '+p,()=>{
   for(const left of [n,n+1]){
    const s=board(p,left,[id],Array(12).fill(water));
    const move=e.rankHeuristicActions(s).find(r=>r.a.kind==='play'&&r.a.cardId===id);
    assert.ok(move);
    assert.equal(move.value<=-1000,left===n);
    if(left===n){
     for(const policy of [chooseBeginnerCPU,e.chooseAI])assert.equal(policy(s,p).kind,'toAttack');
    }
   }
  });
 }
 for(const policy of [chooseBeginnerCPU,e.chooseAI])test('Ninja draw avoids exhaustion '+policy.name+' seat '+p,()=>{
  for(const left of [2,3]){
   const s=board(p,left,[heart],Array(3).fill(water));
   const [attacker]=give(s,1-p,'battle',[borg]);
   s.active=1-p;s.phase='attack';
   act(s,'attack',a=>a.uid===attacker.uid&&a.target==='player');
   assert.equal(s.decision.task.op,'ninjaDeclare');
   act(s,'extended',a=>s.decision.choices[a.choice].value===true);
   assert.equal(s.decision.task.op,'ninjaResolve');
   const selected=policy(s,p);
   assert.equal(s.decision.choices[selected.choice].value,left===2?null:'strike');
   e.step(s,selected);
   assert.equal(s.winner,null);
  }
 });
}

const zombie='dmex08-174',teacher='dmr07-042',dokkoi='dm26rp1-009';
for(const p of [0,1])for(const policy of [chooseBeginnerCPU,e.chooseAI]){
 for(const [count,watcher,destination] of [[22,false,'mana'],[22,true,'hand'],[1,true,'mana']]){
  test('Dokkoi non-progress guard '+[p,policy.name,count,watcher],()=>{
   const s=board(p,count,[zombie],[nature],watcher?[teacher,dokkoi]:[dokkoi]);
   const [body]=s.players[p].hand;
   act(s,'play',a=>a.uid===body.uid);
   assert.equal(s.decision.type,'leaveReplace');
   assert.deepEqual(e.getLegalActions(s).filter(a=>a.kind==='g47Replace').map(a=>a.choice.to).sort(),['hand','mana']);
   const a=policy(s,p);
   assert.equal(a.choice.to,destination);
   e.step(s,a);
   assert.ok(s.players[p][destination].includes(body));
   if(watcher)assert.equal(s.decision.task.op,'g34_Draw');
   else assert.equal(policy(s,p).kind,'toAttack');
  });
 }
}

for(const p of [0,1])for(const policy of [chooseBeginnerCPU,e.chooseAI]){
 for(const skip of [false,true])test('Teacher finite loop with optional draw '+[p,policy.name,skip],()=>{
  const s=board(p,5,[zombie],[nature],[teacher,dokkoi]);
  const [body]=s.players[p].hand;
  for(let i=0;i<6&&s.players[p].hand.includes(body);i++){
   act(s,'play',a=>a.uid===body.uid);
   const destination=policy(s,p);
   assert.equal(destination.choice.to,skip?i<2?'hand':'mana':i<4?'hand':'mana');
   e.step(s,destination);
   assert.equal(s.decision.task.op,'g34_Draw');
   if(skip)act(s,'extended',a=>s.decision.choices[a.choice]?.value===0);
   else e.step(s,policy(s,p));
   assert.equal(s.winner,null);
  }
  assert.equal(s.players[p].deck.length,skip?5:1);
  assert.ok(s.players[p].mana.includes(body));
  assert.equal(s.decision,null);
 });
}

test('avoid casting Sign if every eligible target would spend the last card',()=>{
 for(const p of [0,1])for(const n of [1,2]){
  const s=board(p,n,['dmr13-016','dm23ex2-016',nature],Array(5).fill(light));
  assert.equal(e.chooseAI(s).kind,n===1?'toAttack':'play');
 }
});
for(const p of [0,1])test('Acashic 3 stops recycling twin spells and still recovers useful creatures '+p,()=>{
 const twin='dm22ex1-081',s=board(p,10,[twin],[],['dm23ex2-009']);
 give(s,p,'grave',[twin]);
 assert.equal(e.chooseAI(s).cost,0);
 for(let n=0;n<3;n++)e.step(s,e.chooseAI(s));
 assert.equal(e.chooseAI(s).kind,'toAttack');
 give(s,p,'grave',['dm23ex2-016']);
 assert.equal(e.chooseAI(s).kind,'play');
});
