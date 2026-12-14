import test from 'node:test';
import assert from 'node:assert/strict';
import {e} from './target-fixture.mjs';
import {createBeginnerBattle,beginnerModel,beginnerHintState,beginnerCoachHTML,highlightBeginnerTargets} from '../dist/beginner-practice.js';
const prepare=id=>{const x=createBeginnerBattle(id);return {state:x.state,practiceScenario:x.scenario};};
test('hint stages add detail while automatic arrows stay visible without changing native state or legality',()=>{
 const b=prepare('beginner-mana'),before=structuredClone(b),legal=e.getLegalActions(b.state),m=beginnerModel(b);let h=beginnerHintState(m);
 for(let level=0;level<4;level++){
  assert.equal(h.level,level);const html=beginnerCoachHTML(m,'',h.level);
  assert.equal(html.includes('考え方：'),level>0);assert.equal(html.includes('矢印の先'),level>=2);assert.equal(html.includes('class="beginner-hint-steps"'),level===3);
  const el={dataset:{uid:m.handUid},classList:{add(){this.lit=true}}};highlightBeginnerTargets({querySelectorAll:()=>[el]},m,h.level);assert.equal(!!el.classList.lit,true);assert.match(el.dataset.beginnerCaption,/マナ/);
  assert.deepEqual(b,before);assert.deepEqual(e.getLegalActions(b.state),legal);h=beginnerHintState(m,h,true);
 }
 assert.equal(h.level,0);assert.equal(beginnerHintState(null,h).level,0);
});
test('manual payment retains revealed hints as mana is selected and resets them at completion or lesson change',()=>{
 const b=prepare('beginner-summon'),initial=beginnerModel(b);let h={context:initial.hintContext,level:3};
 e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='play'),{manualMana:true});const pay=beginnerModel(b);h=beginnerHintState(pay,h);assert.equal(h.level,0);assert.match(pay.steps.join(' '),/2マナ分/);assert.match(pay.reason,/使用済み/);assert.equal(pay.handUid,null);assert.equal(pay.confirmPayment,false);
 h={context:pay.hintContext,level:2};e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='selectMana'));h=beginnerHintState(beginnerModel(b),h);assert.equal(h.level,2);
 e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='selectMana'&&!b.state.decision.selected.includes(a.uid)));const ready=beginnerModel(b);assert.equal(ready.confirmPayment,true);const primary={dataset:{action:'manual-primary'},classList:{add(){this.lit=true}}};highlightBeginnerTargets({querySelectorAll:()=>[primary]},ready,2);assert.equal(primary.classList.lit,true);e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='confirmMana'));
 assert.equal(beginnerModel(b).complete,true);assert.equal(beginnerHintState(beginnerModel(b),h).level,0);assert.equal(beginnerHintState(initial,h).level,0);
});
test('fixed block and trigger reasoning explains the actual win condition and tap timing',()=>{
 const block=prepare('beginner-block');e.step(block.state,e.chooseAI(block.state));assert.match(beginnerModel(block).reason,/シールドが0枚/);assert.match(beginnerModel(block).steps.join(' '),/ディア・ノークでブロック/);
 const trigger=prepare('beginner-trigger');e.step(trigger.state,e.chooseAI(trigger.state));assert.match(beginnerModel(trigger).reason,/ブロッカーがいません/);e.step(trigger.state,e.getLegalActions(trigger.state).find(a=>a.kind==='noBlock'));
 const m=beginnerModel(trigger);assert.match(m.reason,/残りのボーグ/);assert.match(m.reason,/宣言された攻撃/);assert.match(m.steps[0],/ホーリー・スパークを使う/);
});
test('shield break guidance changes to a direct attack without carrying over stale hints',()=>{
 const b=prepare('beginner-attack'),first=beginnerModel(b);assert.match(first.reason,/すべて割るだけでは勝利になりません/);
 e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='attack'&&a.target==='player'));
 for(let n=0;b.state.decision;n++){assert.ok(n<10);e.step(b.state,e.chooseAI(b.state));}
 const after=beginnerModel(b);assert.equal(b.state.players[1].shields.length,0);assert.match(after.reason,/ダイレクトアタック/);assert.match(after.steps.join(' '),/ダイレクトアタック/);assert.equal(beginnerHintState(after,{context:first.hintContext,level:3}).level,0);
});
test('free practice explains unavailable actions instead of promising a summon or attack',()=>{
 const b=prepare('beginner-free');e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='skipCharge'));assert.match(beginnerModel(b).reason,/今は使えるカードがありません/);assert.match(beginnerModel(b).steps[0],/攻撃へ進む/);
 e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='toAttack'));assert.match(beginnerModel(b).reason,/攻撃できるクリーチャーがいません/);assert.match(beginnerModel(b).steps[0],/ターンを終える/);
});
test('opponent hidden identities and live RNG do not affect learner guidance',()=>{
 const b=prepare('beginner-free');e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='skipCharge'));e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='toAttack'));e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='endTurn'));
 const before=structuredClone(b),m=beginnerModel(b),changed=structuredClone(b);changed.state.players[1].hand.forEach(x=>x.cardId='dm01-097');changed.state.players[1].deck.reverse();changed.state.rng=999;
 const alternate=beginnerModel(changed);assert.equal(m.reason,alternate.reason);assert.deepEqual(m.steps,alternate.steps);assert.equal(m.hintContext,alternate.hintContext);assert.deepEqual(b,before);assert.ok(!beginnerCoachHTML(m,'',2).includes('矢印の先'));
});
test('all hint text is escaped and completed free practice has a working review action',()=>{
 const m=beginnerModel(prepare('beginner-mana'));assert.ok(!beginnerCoachHTML({...m,reason:'<img>',steps:['<script>']},'',3).includes('<script>'));assert.match(beginnerCoachHTML({...m,reason:'<img>',steps:['<script>']},'',3),/&lt;img&gt;/);
 const b=prepare('beginner-free');b.state.winner=1;b.state.phase='ended';const done=beginnerModel(b);assert.equal(done.complete,true);assert.match(beginnerCoachHTML(done,'',3),/data-action="practice-goal"/);assert.ok(!beginnerCoachHTML(done).includes('data-action="beginner-hint"'));assert.equal(beginnerHintState(done,{context:done.hintContext,level:3}).level,0);
});
test('automatic captions change from hand selection to mana selection and payment confirmation without opening hints',()=>{
 const b=prepare('beginner-summon'),el=dataset=>({dataset,classList:{add(){this.marked=true}}}),hand=el({uid:b.practiceScenario.subject,action:'manual-hand'});
 highlightBeginnerTargets({querySelectorAll:()=>[hand]},beginnerModel(b));assert.match(hand.dataset.beginnerCaption,/手札をタップ/);
 e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='play'),{manualMana:true});const mana=e.getLegalActions(b.state).find(a=>a.kind==='selectMana'),choice=el({index:String(mana.id),action:'manual-mana'});highlightBeginnerTargets({querySelectorAll:()=>[choice]},beginnerModel(b));assert.match(choice.dataset.beginnerCaption,/支払うマナ/);
 for(let n=0;n<2;n++)e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='selectMana'&&!b.state.decision.selected.includes(a.uid)));
 const primary=el({action:'manual-primary'}),before=structuredClone(b);highlightBeginnerTargets({querySelectorAll:()=>[primary]},beginnerModel(b));assert.match(primary.dataset.beginnerCaption,/支払いを確定/);assert.deepEqual(b,before);
 e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='confirmMana'));const done=el({action:'manual-primary'});highlightBeginnerTargets({querySelectorAll:()=>[done]},beginnerModel(b));assert.equal(done.classList.marked,undefined);assert.equal(done.disabled,true);
});

test('flow2844 tutorial marks the local target confirmation and disables it after the lesson completes',()=>{
 const b=prepare('beginner-block');e.step(b.state,e.chooseAI(b.state));const m=beginnerModel(b),a=e.getLegalActions(b.state).find(a=>a.kind==='block');assert.ok(a);const el={dataset:{action:'manual-confirm-choice',index:String(a.id)},classList:{add(){this.marked=true}}};highlightBeginnerTargets({querySelectorAll:()=>[el]},m);assert.equal(el.classList.marked,true);assert.equal(el.dataset.beginnerCaption,'ここで選択を確定する');highlightBeginnerTargets({querySelectorAll:()=>[el]},{...m,complete:true});assert.equal(el.disabled,true);
});
