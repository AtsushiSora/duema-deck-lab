import assert from 'node:assert/strict';
import test from 'node:test';
import {setup,e,give,inst} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
const castle='dm26rp1-047',source='dm25ex2-081',small='dm01-108';
for(const p of [0,1])for(const mode of ['faceUp','hidden','stack','two']){
 test('shield return reports actual destinations after resume '+p+' '+mode,()=>{
  let s=setup();s.active=p;
  const [tower,other]=give(s,p,'shields',[castle,small]);
  if(mode!=='hidden')tower.faceUp=true;
  if(mode==='stack')tower.shieldStack=[inst(small)];
  s.extTasks=[{op:'g55_ShieldHand',p,source,g238ShieldHand:true,...(mode==='two'?{g535Count:2}:{})}];
  const act=fn=>{const a=e.getLegalActions(s).find(fn);assert.ok(a);e.step(s,a);};
  act(x=>x.kind==='toAttack');
  const pick=id=>act(x=>x.kind==='extended'&&s.decision.choices[x.choice].value===id);
  s=decodeBattleData(encodeBattleData(s));
  pick(tower.uid);
  if(mode==='two'&&s.decision?.task?.op==='g55_ShieldHand')pick(other.uid);
  const log=s.log.findLast(x=>x.type==='shieldHand'&&x.cardId===source).text;
  assert.ok(!log.includes('ハッスル'));
  assert.ok(s.players[p][mode==='hidden'?'hand':'grave'].some(x=>x.uid===tower.uid));
  if(mode==='hidden')assert.match(log,/手札へ加えた/);
  else{
   assert.match(log,/墓地へ1枚/);
   if(mode==='faceUp')assert.doesNotMatch(log,/手札/);
   else assert.match(log,/手札へ1枚/);
  }
 });
}
