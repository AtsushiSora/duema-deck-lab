import test from 'node:test';
import assert from 'node:assert/strict';
import{verifyBatch,pick}from'./target10000-fixture.mjs';
import{e,board,add,give,N,act,legal,restore,physical,has,online}from'./duelist-family-fixture.mjs';
verifyBatch(2431);e.setRandomSource(null);
const U='dmex08-286';
function done(s){for(let n=0;s.decision&&s.winner===null;n++){assert.ok(n<70);e.step(s,e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}
for(const p of[0,1]){
 test('QA33234 Umur Nol paid summon is Water2/1000, no race but has printed ability '+p,()=>{const s=board(p);add(s,p,'battle','dmr07-042');const before=s.players[p].deck.length,u=cast(s,U);assert.ok(has(s,p,'battle',u));assert.equal(s.players[p].hand.length,0);assert.equal(s.players[p].deck.length,before);assert.equal(s.decision,null);assert.equal(e.card(u).race,'');assert.ok(e.card(u).text.includes('WIXOSS'));assert.equal(e.card(u).supportKind,'effect');assert.equal(e.power(u,false,s),1000);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,2);s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===u.uid));u.entered=0;assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===u.uid));});
 test('QA33234 Teacher control actually triggers for vanilla but not Umur '+p,()=>{const s=board(p);add(s,p,'battle','dmr07-042');cast(s,U);assert.equal(s.decision,null);cast(s,N);assert.equal(s.decision?.task?.op,'g34_Draw');done(s);assert.equal(s.players[p].hand.length,1);});
 test('Umur has no Lrig race and cannot gain Petrova declared race bonus '+p,()=>{const s=board(p),u=add(s,p,'battle',U);cast(s,'dm09-s01');assert.ok(s.decision);const choices=s.decision.choices;assert.ok(!choices.some(c=>String(c.value).includes('ルリグ')));e.step(s,e.chooseAI(s));done(s);assert.equal(e.power(u,false,s),1000);});
 test('Umur charged as normal one-mana Water card and no cross-game action '+p,()=>{const s=board(p),u=add(s,p,'hand',U),before=s.players[p].mana.length;s.phase='charge';act(s,'charge',a=>a.uid===u.uid);assert.ok(has(s,p,'mana',u));assert.equal(s.players[p].mana.length,before+1);assert.equal(e.card(u).manaValue,1);assert.equal(u.tapped,false);assert.ok(!legal(s).some(a=>/wixoss/i.test(JSON.stringify(a))));});
 test('Umur ordinary one-shield attack and saved physical state '+p,()=>{let s=board(p),u=add(s,p,'battle',U,{entered:0}),all=physical(s);s=restore(s);s.phase='attack';act(s,'attack',a=>a.uid===u.uid&&a.target==='player');done(s);assert.equal(s.players[1-p].shields.length,4);assert.deepEqual(physical(s),all);});
 test('Umur account paid summon retains rules metadata and exact physical UIDs '+p,async()=>{const s=board(p),u=add(s,p,'hand',U),all=physical(s);s.phase='main';const io=await online(s,2431);await io.move(legal(io.get()).find(a=>a.kind==='play'&&a.uid===u.uid&&!a.alternative));await io.drain();assert.ok(has(io.get(),p,'battle',u));assert.deepEqual(physical(io.get()),all);assert.equal(io.get().players[p].mana.filter(x=>x.tapped).length,2);assert.equal(e.card(u).race,'');});
}
