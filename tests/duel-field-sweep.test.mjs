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
