import test from 'node:test';
import assert from 'node:assert/strict';
import {data,details} from './target-fixture.mjs';
import {projectRoom} from '../server/duel-core.mjs';
import {board,add,give,act,legal,N,e,restore,room} from './duelist-family-fixture.mjs';
import {handCardModel,handInspectorHTML,mugenUseLabel} from '../dist/hand-ui.js';
import {manualModel,manualScreenHTML,newManualUI,manualChoiceNeedsReview} from '../dist/manual-ui.js';
import {selectionProgressModel,selectionProgressHTML,selectionFinishHTML} from '../dist/selection-progress.js';

const helpers={art:id=>'<i>'+id+'</i>',icon:()=>'',practice:true,undoCount:1};
const abilities=new Map(details.cards.map(c=>[c.id,c.faces[0].abilityText.normalize('NFKC').replace(/\s/g,'')]));
function field(){
 const s=board();
 give(s,0,'mana',['dm01-090','dm01-083','dm01-097',N,N]);
 give(s,0,'battle',Array(5).fill(N));
 return s;
}

test('全ムゲンクライムの手札ボタン・宣言・選択数はカードの能力欄と一致する',()=>{
 const counts=new Set(),spells=[];
 for(const c of data.cards){
  const n=abilities.get(c.id)?.match(/ムゲンクライム(\d+)\(自分のクリーチャーを(\d+)体タップ/);
  if(!n&&!c.mugenCrime)continue;
  assert(n,c.id);
  assert.equal(Number(n[1]),c.mugenCrime,c.id);
  assert.equal(n[1],n[2]);
  counts.add(c.mugenCrime);
  const s=field(),x=add(s,0,'hand',c.id);
  const model=handCardModel(s,x.uid);
  const action=model.faceActions.find(a=>a.kind==='mugenStart');
  assert(action,c.id);
  const spell=c.type==='spell',verb=spell?'唱える':'召喚';
  if(spell)spells.push(c.id);
  const label='ムゲンクライム'+n[1]+'で'+verb+' · '+action.cost+'マナ';
  assert.equal(mugenUseLabel(action),label,c.id);
  assert(handInspectorHTML(s,{hand:x.uid},helpers).includes(label),c.id);
  assert(model.destinations.includes(spell?'spell':'battle'),c.id);
  if(spell)assert(!model.destinations.includes('battle'),c.id);
  e.step(s,action);
  assert.equal(manualModel(s).progress,'0 / '+n[1]+'体',c.id);
  assert.equal(selectionProgressModel(s).max,c.mugenCrime,c.id);
  assert.equal(legal(s).find(a=>a.kind==='cancelMugen').label,spell?'唱えるのをやめる':'召喚をやめる');
  act(s,'cancelMugen');
  assert(s.players[0].battle.every(x=>!x.tapped)&&s.players[0].mana.every(x=>!x.tapped));
 }
 assert.deepEqual(counts,new Set([1,2,3,4,5]));
 assert(spells.includes('dmrp16-015')&&spells.includes('dmrp16-008'));
});

test('墓地で得たムゲンクライム3は元の能力の有無にかかわらず3体。復帰後も最後の1体だけ確認する',()=>{
 for(const id of [N,'dmex13-060','dmex19-007']){
  let s=field();
  add(s,0,'battle','dmex19-007');
  add(s,0,'grave',id);
  act(s,'mugenStart',a=>a.g2328GrantedMugen);
  assert.equal(manualModel(s).title,'タップする3体を選ぼう');
  assert.equal(selectionProgressModel(s,1),null);
  for(let i=0;i<3;i++){
   if(i===1)s=restore(s);
   const model=selectionProgressModel(s);
   assert.equal(model.remaining,3-i);
   assert.equal(manualModel(s).progress,i+' / 3体');
   assert(selectionProgressHTML(model).includes('あと'+(3-i)+'体'));
   assert(selectionFinishHTML(model).includes('あと'+(3-i)+'体'));
   assert(!manualScreenHTML(s,newManualUI(),helpers).includes('undefined体'));
   const tap=legal(s).find(a=>a.kind==='mugenTap');
   assert.equal(manualChoiceNeedsReview(s,tap),i===2);
   e.step(s,tap);
  }
  assert.equal(s.players[0].battle.filter(x=>x.tapped).length,3);
 }
});

test('手札と墓地の夢罪放免は呪文として唱え、タップした2体と支払いを記録する',()=>{
 for(const origin of ['hand','grave']){
  const s=field(),x=add(s,0,origin,'dmrp16-015');
  act(s,'mugenStart');act(s,'mugenTap');act(s,'mugenTap');
  assert(s.log.some(row=>row.text==='夢罪放免をムゲンクライム2で唱える'));
  assert.equal(s.players[0].battle.filter(x=>x.tapped).length,2);
  assert.equal(s.players[0].mana.filter(x=>x.tapped).length,2);
  assert(s.players[0].deck.some(card=>card.uid===x.uid));
 }
});

test('J・O・Eで支払いを軽減しても、モモムゲンに必要なタップは5体',()=>{
 const s=field();
 give(s,0,'battle',['dm26rp3-003',N,N,N,N]);
 give(s,0,'mana',['dm01-083','dm01-090','dm01-097',N]);
 const x=add(s,0,'hand','dm26ex4-017');
 const a=legal(s).find(a=>a.kind==='mugenStart'&&a.joeDiscount2424===2);
 assert.equal(a.cost,4);
 assert(handInspectorHTML(s,{hand:x.uid},helpers).includes('ムゲンクライム5＋J・O・E 2で召喚 · 4マナ'));
 e.step(s,a);
 assert.equal(manualModel(s).progress,'0 / 5体');
});

test('友達対戦で付与されたムゲンクライムを選ぶ側だけに残りの体数を伝える',()=>{
 for(const p of [0,1]){
  const s=board(p);
  give(s,p,'battle',['dmex19-007',N,N]);
  give(s,p,'mana',Array(3).fill('dm01-090'));
  add(s,p,'grave','dmex13-060');
  act(s,'mugenStart',a=>a.g2328GrantedMugen);
  act(s,'mugenTap');
  const snapshot=room(restore(s));
  const active=projectRoom(snapshot,{uid:p?'g':'h'}).game.selectionProgress;
  assert.equal(active.max,3);
  assert.equal(active.remaining,2);
  assert(selectionProgressHTML(active).includes('あと2体'));
  assert.equal(projectRoom(snapshot,{uid:p?'h':'g'}).game.selectionProgress,undefined);
 }
});
