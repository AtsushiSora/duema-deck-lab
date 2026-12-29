import test from 'node:test';
import assert from 'node:assert/strict';
import {field,fixtures,fieldProgress} from '../tools/duel-field-sweep.mjs';
test('19 unique rivals for each of 266 validated decks, swapping first player',()=>{
 const decks=field(),rivals=new Map(decks.map(d=>[d.id,new Set()]));
 const rows=[...fixtures(decks)].map(({left,right,round,seed,first})=>{
  rivals.get(left.id).add(right.id);rivals.get(right.id).add(left.id);
  return {deck:left.id,rival:right.id,round,seed,first,outcome:'win',winner:0,moves:1,resumed:true};
 });
 assert.equal(decks.length,266);assert.equal(rows.length,5054);
 for(const [id,others] of rivals){assert.equal(others.size,19);assert.ok(!others.has(id));}
 const {summary}=fieldProgress(decks,rows);
 assert.equal(summary.bothStarts,266);assert.equal(summary.remaining,0);
 assert.equal(fieldProgress(decks,[{...rows[0],error:'stop'}]).summary.remaining,5054);
 assert.throws(()=>fieldProgress(decks,[rows[0],rows[0]]));
 assert.throws(()=>fieldProgress(decks,[{...rows[0],rival:rows[0].deck}]));
});

test('unaudited matches, unsupported steps and failed checks stay separate',()=>{
 const decks=[{id:'left'},{id:'right'}];
 const pair=[...fixtures(decks,1)].map(({left,right,first,round,seed})=>({deck:left.id,rival:right.id,first,round,seed,outcome:'win',winner:1,moves:4,resumed:true}));
 const checks={covered:2,missing:{custom:1},differences:[{n:3,op:'test'}]};
 const tally=c=>fieldProgress(decks,[pair[0],{...pair[1],checks:c}],1).summary;
 assert.deepEqual(tally(checks).audit,{matches:1,moves:4,covered:2,missing:1,differences:1});
 assert.equal(tally(checks).moves,8);
 assert.throws(()=>tally({...checks,covered:3}));
 assert.throws(()=>tally({...checks,covered:1,differences:[{n:2},{n:2}]}));
 assert.throws(()=>tally({...checks,missing:{custom:-1}}));
});
