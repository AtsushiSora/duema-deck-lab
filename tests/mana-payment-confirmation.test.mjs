import test from 'node:test';import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
import {manaPaymentHTML,newManualUI,manualScreenHTML,manualPrimaryAction} from '../dist/manual-ui.js';
import {manaConfirmationLabel} from '../dist/battle-interaction-ui.js';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {createBeginnerBattle,beginnerModel} from '../dist/beginner-practice.js';
const art=id=>`<span class="art-card" data-art="${id}"></span>`,h={art,icon:()=>'',displayCard:e.card};
const begin=(s,id,predicate=()=>true)=>{give(s,0,'hand',[id]);e.step(s,e.getLegalActions(s).find(a=>a.kind==='play'&&a.cardId===id&&predicate(a)),{manualMana:true});};
const confirmButton=html=>html.match(/<button class="btn primary mana-payment-confirm"[^>]*>[^<]+<\/button>/)?.[0];
test('confirmation names follow the actual execution, including twin spell sides and non-summon alternatives',()=>{
 for(const [type,kind,label] of [['creature','play','このマナで召喚する'],['spell','play','このマナで唱える'],['gear','play','このマナでジェネレートする'],['gear','crossGear','このマナでクロスする'],['creature','galaxyShield','このマナでシールドに置く'],['creature','pandora','このマナでシフトする'],[null,'extended','このマナで使う']])assert.equal(manaConfirmationLabel(type,kind),label);
 const s=setup();begin(s,'dmex17-105',a=>a.face===1);assert.match(confirmButton(manaPaymentHTML(s,e.getLegalActions(s),h,{mobile:true})),/disabled>このマナで唱える/);
});
test('the payment sheet retains a single footer confirmation with live selection and legal action identity',()=>{
 const s=setup();give(s,0,'mana',['dm14-108','dm14-108']);begin(s,'dm14-108');const ui={...newManualUI(),mobile:true,mobilePanel:'actions',tabletop:true,guide:true};
 let before=structuredClone(s),html=manualScreenHTML(s,ui,h);assert.deepEqual(s,before);assert.match(html,/mana-payment-scroll/);assert.match(html,/選択 0 \/ 必要 1マナ/);assert.match(html,/aria-label="選択済みのカード"><p role="status" aria-atomic="true"><strong>0枚選択/);assert.match(html,/あと1マナ分/);assert.match(confirmButton(html),/disabled/);assert.doesNotMatch(html,/data-action="manual-primary"/);
 const uid=s.decision.pool[1].uid;e.step(s,e.getLegalActions(s).find(a=>a.kind==='selectMana'&&a.uid===uid));const action=e.getLegalActions(s).find(a=>a.kind==='confirmMana');
 before=structuredClone(s);html=manualScreenHTML(s,ui,h);assert.deepEqual(s,before);assert.match(html,/選択 1 \/ 必要 1マナ/);assert.match(html,/aria-label="選択済みのカード"><p role="status" aria-atomic="true"><strong>1枚選択/);assert.match(html,/✓ この組み合わせで支払えます/);assert.equal((html.match(/mana-payment-confirm/g)||[]).length,1);assert.match(confirmButton(html),new RegExp(`data-index="${action.id}"`));assert.doesNotMatch(confirmButton(html),/disabled/);assert.equal(manualPrimaryAction(s,ui).label,'このマナで召喚する');
 e.step(s,action);assert.equal(s.actions,1);assert.equal(s.players[0].battle.length,1);assert.deepEqual(s.players[0].mana.filter(x=>x.tapped).map(x=>x.uid),[uid]);
});
test('the tutorial points learners to the payment sheet confirmation',()=>{
 const x=createBeginnerBattle('beginner-summon'),b={state:x.state,practiceScenario:x.scenario};e.step(b.state,e.getLegalActions(b.state).find(a=>a.kind==='play'),{manualMana:true});assert.match(beginnerModel(b).instruction,/画面下の確定ボタン/);
});
for(const seat of [0,1])test('online payment footer keeps server context, disabled states and old-server fallback at seat '+seat,()=>{
 const p={hand:[],battle:[],mana:[],grave:[],deckCount:30,shieldCount:5,handCount:0},state={connected:true,busy:false,room:{seat,revision:17,phase:'playing',game:{turn:3,first:0,actor:seat,phase:'main',players:[{...p,name:'host'},{...p,name:'guest'}],manaPayment:{amount:0,cost:2,colors:[{name:'水',paid:false}],source:'呪文',confirmLabel:'このマナで唱える',cards:[{uid:'m1',name:'水のマナ',colors:['水'],value:1,selected:false}]},actions:[{id:5,kind:'selectMana',uid:'m1',label:'選ぶ'},{id:6,kind:'cancelMana',label:'戻る'}]}}};
 const render=()=>onlineScreenHTML(state,{user:{},actionsOpen:true,actionContext:'opaque-scope',art});let html=render();assert.match(confirmButton(html),/disabled/);assert.match(html,/あと2マナ分/);assert.doesNotMatch(html,/data-action="online-primary"/);
 const g=state.room.game;g.manaPayment.amount=2;g.manaPayment.colors[0].paid=true;g.manaPayment.cards[0].selected=true;g.actions.push({id:9,kind:'confirmMana',label:'確定'});let before=structuredClone(state);html=render();assert.deepEqual(state,before);assert.match(confirmButton(html),/data-index="9"/);assert.match(confirmButton(html),/data-revision="17"/);assert.match(confirmButton(html),/data-context="opaque-scope"/);assert.match(confirmButton(html),/>このマナで唱える/);assert.doesNotMatch(confirmButton(html),/disabled/);
 state.busy=true;assert.match(confirmButton(render()),/disabled/);state.busy=false;state.connected=false;assert.match(confirmButton(render()),/disabled/);state.connected=true;delete g.manaPayment.confirmLabel;assert.match(confirmButton(render()),/>このマナで使う/);
});
