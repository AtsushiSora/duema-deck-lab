import test from 'node:test';
import assert from 'node:assert/strict';
import {compareCards} from '../dist/card-info.js';

test('card numbers use natural product and serial order rather than lexical digit order',()=>{
 const cards=[{id:'dm26rp4-10',name:'ア'},{id:'dm26rp4-2',name:'イ'},{id:'dm26rp10-1',name:'ウ'},{id:'dm26rp4-1',name:'エ'}];
 const expected=['dm26rp4-1','dm26rp4-2','dm26rp4-10','dm26rp10-1'];assert.deepEqual([...cards].sort((a,b)=>compareCards(a,b,'number-asc')).map(c=>c.id),expected);assert.deepEqual([...cards].sort((a,b)=>compareCards(a,b,'number-desc')).map(c=>c.id),expected.toReversed());
});
test('names handle full-width digits and resolve identical names deterministically in either direction',()=>{
 const cards=[{id:'dm01-10',name:'ア２'},{id:'dm01-2',name:'ア2'},{id:'dm01-1',name:'ア10'},{id:'dm01-3',name:'イ'}];
 const expected=['dm01-2','dm01-10','dm01-1','dm01-3'];assert.deepEqual([...cards].sort((a,b)=>compareCards(a,b,'name-asc')).map(c=>c.id),expected);assert.deepEqual([...cards].sort((a,b)=>compareCards(a,b,'name-desc')).map(c=>c.id),expected.toReversed());
});
