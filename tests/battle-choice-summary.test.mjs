import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
import {manaPaymentHTML,manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {handInspectorHTML} from '../dist/hand-ui.js';
import {centralCommentaryHTML} from '../dist/battle-commentary.js';
import {nextActionPromptHTML} from '../dist/battle-next-action.js';
const h={art:id=>`<span data-art="${id}"></span>`,icon:()=>''};
const footer=html=>html.slice(html.indexOf('<div class="mana-payment-footer">'));

test('choice2875 a changed payment selection is reviewed beside confirm without paying, and full method details stay accessible',()=>{
 const s=setup();give(s,0,'hand',['dm01-108']);give(s,0,'mana',['dm01-108','dm01-108']);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'),{manualMana:true});assert.equal(s.decision?.type,'manaPayment');
 const before=structuredClone(s),empty=footer(manaPaymentHTML(s,e.getLegalActions(s),h));
 assert.match(empty,/炎のたてがみ/);assert.match(empty,/0 \/ 2/);assert.match(empty,/未選択/);assert.deepEqual(s,before);
 e.step(s,e.getLegalActions(s).find(a=>a.kind==='selectMana'));const selected=structuredClone(s),html=manaPaymentHTML(s,e.getLegalActions(s),h);
 assert.match(footer(html),/1 \/ 2 · 1枚/);assert.match(footer(html),/<li>炎のたてがみ<\/li>/);assert.match(footer(html),/mana-payment-confirm[^>]*disabled/);
 assert.match(html,/<details class="battle-explanation"><summary>実行内容の詳細/);assert.deepEqual(s,selected);
});
test('choice2875 friend payment footer uses only projected selected names at either seat and leaves the room untouched',()=>{
 for(const seat of [0,1]){
  const p={hand:[],battle:[],mana:[],grave:[],handCount:0,shieldCount:0,deckCount:20};
  const payment={source:'呪文側の名前',confirmLabel:'このマナで唱える',amount:2,cost:2,colors:[],cards:[{uid:'one',name:'選んだマナ',colors:[],value:2,selected:true},{uid:'two',name:'未選択のマナ',colors:[],value:1,selected:false}]};
  const state={connected:true,room:{seat,phase:'playing',revision:7,game:{actor:seat,turn:2,phase:'main',waitingForChoice:true,decision:'支払うマナ',players:[structuredClone(p),structuredClone(p)],manaPayment:payment,actions:[{id:1,kind:'confirmMana'}]}}};
  const before=structuredClone(state),html=footer(onlineScreenHTML(state,{user:{},actionsOpen:true}));
  assert.match(html,/呪文側の名前/);assert.match(html,/このマナで唱える/);assert.match(html,/2 \/ 2 · 1枚/);assert.match(html,/<li>選んだマナ<\/li>/);assert.doesNotMatch(html,/未選択のマナ/);assert.deepEqual(state,before);
 }
});
test('choice2875 long abilities fold by default while current hand choices remain present and do not mutate the game',()=>{
 const s=setup();give(s,0,'hand',['dm01-108']);const before=structuredClone(s),text='長い能力文。'.repeat(40),html=handInspectorHTML(s,{...newManualUI(),hand:s.players[0].hand[0].uid},{...h,displayCard:()=>({faces:[{abilityText:text}]})});
 assert.match(html,/<details class="hand-inspector-ability battle-explanation"><summary>能力を読む/);assert.ok(html.includes(text));assert.match(html,/battle-flow-footer[\s\S]*炎のたてがみ[\s\S]*data-action="battle-step"/);assert.deepEqual(s,before);
});
test('choice2875 results and waiting actions have separate passive labels, including private-choice fallback',()=>{
 assert.match(centralCommentaryHTML({enabled:true,message:'1枚引きました'}),/is-result">結果/);
 assert.match(centralCommentaryHTML({enabled:true,kind:'opponent',message:'相手の選択待ち'}),/is-opponent">相手の操作中/);
 const prompt={open:true,token:'safe',model:{label:'次の処理を選ぶ',required:true,description:'選択が必要です'}};
 const html=nextActionPromptHTML(prompt,{prefix:'manual'});assert.match(html,/is-waiting">選択待ち/);assert.match(html,/選択を保って盤面を見る/);
 const s=setup();give(s,0,'battle',['dm01-108']);s.phase='attack';const a=e.getLegalActions(s).find(a=>a.kind==='attack'),before=structuredClone(s);
 const review=manualScreenHTML(s,{...newManualUI(),attacker:a.uid,attackChoice:a},h);
 assert.match(review,/manual-confirm-attack/);const summary=review.slice(review.indexOf('class="battle-confirm-summary"'));assert.match(summary,/炎のたてがみ/);assert.match(summary,/相手/);assert.deepEqual(s,before);
});
