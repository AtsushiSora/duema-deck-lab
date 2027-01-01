import test from 'node:test';import assert from 'node:assert/strict';
import {availabilityHTML} from '../dist/battle-interaction-ui.js';
import {e,give,setup} from './target-fixture.mjs';
import {manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {onlineScreenHTML,onlineCardReason} from '../dist/online-ui.js';
const art=id=>`<span data-art="${id}"></span>`,icon=()=>'';
test('unavailable battlefield cards expose exact status without changing legality or state',()=>{const s=setup();s.phase='attack';give(s,0,'battle',['dm01-097']);s.players[0].battle[0].tapped=true;const before=structuredClone(s),html=manualScreenHTML(s,{...newManualUI(),mobile:true},{art,icon});assert.match(html,/battle-availability-badge[^>]*title="タップ中"/);assert.deepEqual(s,before);});
test('availability escapes public text and is a readable status',()=>{assert.match(availabilityHTML('<制限>'),/role="status"/);assert.match(availabilityHTML('<制限>'),/&lt;制限&gt;/);});
test('an available effect target is not mislabeled as an unavailable attacker online',()=>{const x={uid:'x',status:{rows:[['攻撃','タップ中']]}},game={actor:0,waitingForChoice:true,players:[{hand:[]},{}],actions:[{uid:'x'}]};assert.equal(onlineCardReason(game,0,x),'このカードで選べる操作があります');});
const {onlineBoardAttack}=await import('../dist/online-ui.js');
function onlineFixture(seat=0){const p=()=>({name:'p',deckCount:30,handCount:0,shieldCount:0,hand:[],battle:[],mana:[],grave:[],faceUpShields:[]}),g={turn:5,actor:seat,active:seat,phase:'attack',players:[p(),p()],actions:[]};g.players[seat].battle=[{uid:'attacker',id:'dm01-097',name:'attacker',type:'creature',under:[],status:{rows:[['攻撃','攻撃可能']],effects:[]}}];g.players[1-seat].battle=[{uid:'target',id:'dm01-097',name:'target',type:'creature',tapped:true,under:[]}];g.actions=[{id:4,uid:'attacker',kind:'attack',targetUids:['attacker','target'],label:'targetに攻撃'}];return {connected:true,room:{code:'AAAAAAAAAAAAAAAA',revision:8,seat,phase:'playing',game:g}};}
for(const seat of[0,1])test('online attack target taps use only server moves and retain explicit confirmation at seat '+seat,()=>{const state=onlineFixture(seat),r=state.room,g=r.game;assert.equal(onlineBoardAttack(r,'attacker','target').id,4);assert.equal(onlineBoardAttack(r,'target','attacker'),null);const html=onlineScreenHTML(state,{user:{},selected:'attacker',art});assert.match(html,/aria-label="攻撃先を選ぶ"/);assert.match(html,/is-target/);assert.match(html,/data-index="4" data-revision="8"/);g.waitingForChoice=true;assert.equal(onlineBoardAttack(r,'attacker','target'),null);});
test('CPU and online payment panels use the same action bar and retain cancellation',()=>{const s=setup();give(s,0,'hand',['dm01-097']);const a=e.getLegalActions(s).find(a=>a.kind==='play');e.step(s,a,{manualMana:true});const html=manualScreenHTML(s,{...newManualUI(),mobile:true},{art,icon});assert.match(html,/mana-payment-footer/);assert.match(html,/data-action="manual-cancel-payment"/);assert.match(html,/data-tabletop-scroll="payment"/);const state=onlineFixture(),g=state.room.game;g.phase='main';g.decision='支払うマナ';g.manaPayment={amount:0,cost:2,colors:[],cards:[]};g.actions=[{id:2,kind:'cancelMana',label:'キャンセル'}];const online=onlineScreenHTML(state,{user:{},actionsOpen:true});assert.match(online,/mana-payment-footer/);assert.match(online,/online-payment-track/);assert.match(online,/キャンセル/);});

import {targetChoiceNeedsReview as needsReview136} from '../dist/battle-interaction-ui.js';
import {selectionProgressHTML as progress136} from '../dist/selection-progress.js';
test('one forced group of targets needs only one tap, choices and payments keep review controls',()=>{
 const a={kind:'effect',targetUids:['a','b']},ctx={decision:true,target:true,onlyAction:true};
 assert.equal(needsReview136(a,null,ctx),false);
 assert.equal(needsReview136(a,null,{...ctx,onlyAction:false}),true);
 assert.equal(needsReview136(a,{autoCommit:true,remaining:1,max:2},ctx),true);
 const html=progress136({count:1,remaining:1,selected:[{label:'<長い名前>',removeAction:5}]});
 assert.match(html,/aria-atomic="true"/);assert.match(html,/selection-tick/);assert.match(html,/&lt;長い名前&gt;/);
 assert.match(html,/data-index="5"/);
});

test('one mandatory extended target keeps the tap but skips extra review',()=>{
 const ctx={decision:true,target:true,onlyAction:true};
 for(const a of [{kind:'extended',targetUids:['a']},{kind:'extended',targets:[{uid:'a'}]}]){
  assert.equal(needsReview136(a,null,ctx),false);
  assert.equal(needsReview136(a,null,{...ctx,onlyAction:false}),true);
  assert.equal(needsReview136(a,{autoCommit:true,max:2,remaining:1},ctx),true);
 }
 assert.equal(needsReview136({kind:'extended',targetUids:['a','b']},null,ctx),true);
 assert.equal(needsReview136({kind:'attack',targetUids:['a']},null,ctx),true);
});

test('a forced scalar card target needs one tap, never skip other reviews',()=>{
 const ctx={decision:true,target:true,onlyAction:true};
 const a={kind:'extended',target:'1-4'};
 assert.equal(needsReview136(a,null,ctx),false);
 assert.equal(needsReview136({...a,kind:'attack'},null,ctx),true);
 assert.equal(needsReview136({...a,target:'player'},null,ctx),true);
 assert.equal(needsReview136(a,null,{...ctx,onlyAction:false}),true);
 assert.equal(needsReview136(a,{autoCommit:true,remaining:1,max:2},ctx),true);
});
