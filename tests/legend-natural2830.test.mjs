import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import{e,PRESETS}from './target-fixture.mjs';import{legends}from './legend-route-fixture2830.mjs';
const output=process.env.LEGEND_REVIEW_OUTPUT||'tmp/duema-legend2830/natural';
for(const id of ['lucifer','tenchi','izumo','zero','cap'])test('legend natural sixty-move '+id,()=>{
 const h=legends.find(h=>h.id===id),deck={id:'character-'+id,name:h.name,cards:h.cards,format:'original'};assert.deepEqual(e.validateDeck(deck),[]);
 const s=e.createGame([PRESETS[0],deck],{seed:283000+legends.indexOf(h),first:1,challenge:{heroId:id,seat:1,signature:h.signature}}),uids=e.physicalCards(s).map(x=>x.uid).sort(),directory=output+'/'+id;fs.mkdirSync(directory,{recursive:true});
 let moves=0,maxMs=0,lastSnapshot=null;
 for(;moves<60&&!e.gameFinished(s);moves++){
  const before=JSON.stringify(s),start=performance.now(),a=e.chooseAI(s);maxMs=Math.max(maxMs,performance.now()-start);assert.equal(JSON.stringify(s),before);assert.ok(e.getLegalActions(s).some(x=>JSON.stringify(x)===JSON.stringify(a)));
  e.step(s,a);assert.deepEqual(e.physicalCards(s).map(x=>x.uid).sort(),uids);assert.equal(uids.length,80);assert.equal(new Set(uids).size,80);
  if((moves+1)%10===0){fs.writeFileSync(directory+'/progress.json',JSON.stringify({id,moves:moves+1,turn:s.turn,phase:s.phase}));if(!e.gameFinished(s)){lastSnapshot=structuredClone(s);fs.writeFileSync(directory+'/position.json',JSON.stringify(s));}}
 }
 const t=JSON.parse(JSON.stringify(s));assert.deepEqual(e.getLegalActions(t),e.getLegalActions(s));assert.deepEqual(e.chooseAI(t),e.chooseAI(s));
 fs.writeFileSync(directory+'/result.json',JSON.stringify({id,status:'passed',moves,turn:s.turn,winner:s.winner??null,gameFinished:e.gameFinished(s),physicalCards:80,maxThinkMs:Math.round(maxMs*100)/100,checkpoint:!!lastSnapshot,scope:'Actual seeded forty-card decks; sixty legal moves or terminal outcome. Not a complete-match or win-rate claim.'},null,2));
});
