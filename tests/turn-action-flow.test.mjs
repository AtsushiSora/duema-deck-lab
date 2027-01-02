import test from 'node:test';import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
import {turnActionGuideHTML,legalAttackerCount} from '../dist/battle-interaction-ui.js';
import {manualScreenHTML,newManualUI} from '../dist/manual-ui.js';
import {handInspectorHTML} from '../dist/hand-ui.js';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {projectRoom} from '../server/duel-core.mjs';
const helpers={art:id=>`<span class="art-card" data-art="${id}"></span>`,icon:()=>'',displayCard:e.card};
const room=(s,uid='h')=>projectRoom({hostUid:'h',guestUid:'g',engineVersion:e.ENGINE_VERSION,code:'AAAAAAAAAAAAAAAA',phase:'playing',revision:8,expiresAt:Date.now()+10000,updatedAt:Date.now(),profiles:[{name:'h'},{name:'g'}],decks:[],game:s,events:[]},{uid});
const render=(s,extra={})=>manualScreenHTML(s,{...newManualUI(),mobile:true,mobilePanel:'actions',...extra},helpers);
const footer=html=>html.split('class="battle-flow-footer"').at(-1);
test('flow2845 four-step instructions identify the current stage and escape names without creating controls',()=>{
 for(const stage of ['charge','main','attack','end']){const html=turnActionGuideHTML(stage,{name:'<img onerror="bad">',attackCount:2});assert.equal((html.match(/aria-current="step"/g)||[]).length,1);assert.match(html,/ターン終了/);assert.doesNotMatch(html,/<button|<img|data-action/);if(['charge','main'].includes(stage))assert.match(html,/&lt;img/);}
 assert.match(turnActionGuideHTML('end',{attackCount:2}),/2体残っています/);assert.equal(turnActionGuideHTML('unknown'),'');assert.equal(legalAttackerCount([{kind:'attack',uid:'a'},{kind:'attack',uid:'a'},{kind:'attack',uid:'b'},{kind:'endTurn'}]),2);
});
test('flow2845 charge chooser keeps a disabled bottom confirmation until a real hand card is selected',()=>{
 const s=setup();s.phase='charge';give(s,0,'hand',['dm01-097']);const before=JSON.stringify(s),html=render(s);assert.match(footer(html),/data-action="battle-step"[^>]*disabled/);assert.match(html,/手札から1枚選び/);const uid=s.players[0].hand[0].uid,a=e.getLegalActions(s).find(a=>a.kind==='charge'&&a.uid===uid),selected=render(s,{hand:uid});assert.match(footer(selected),new RegExp(`data-index="${a.id}"`));assert.match(selected,/このカードをマナに置く/);assert.equal(JSON.stringify(s),before);
});
test('flow2845 hand charge and summon have one native action in a footer outside the scrolling ability text',()=>{
 const s=setup();give(s,0,'hand',['dm01-097']);for(const phase of ['charge','main']){s.phase=phase;const uid=s.players[0].hand[0].uid,before=JSON.stringify(s),html=handInspectorHTML(s,{hand:uid},helpers),a=e.getLegalActions(s).find(a=>a.uid===uid&&a.kind===(phase==='charge'?'charge':'play'));assert.ok(a);assert.match(html,/hand-use-flow/);assert.match(footer(html),new RegExp(`data-index="${a.id}"`));assert.equal((html.match(new RegExp(`data-index="${a.id}"`,'g'))||[]).length,1);assert.match(footer(html),/選び直す/);assert.ok(html.indexOf('hand-inspector-ability')<html.indexOf('battle-flow-footer'));assert.equal(JSON.stringify(s),before);}
});
test('flow2845 attack footer counts physical attackers and end review is scoped, while mandatory attacks cannot end',()=>{
 const s=setup();give(s,0,'battle',['dm01-108','dm01-108']);s.phase='attack';const actions=e.getLegalActions(s),html=render(s),end=actions.find(a=>a.kind==='endTurn');assert.match(footer(html),/攻撃できるクリーチャー：2体/);assert.match(footer(html),/ターンを終了する/);assert.match(render(s,{confirm:end.id}),/data-action="manual-confirm-end" data-review="[^"]*" data-context="[^"]+"/);give(s,0,'battle',['dm01-100']);const mandatory=render(s);assert.doesNotMatch(mandatory,/data-action="manual-confirm-end"/);assert.match(footer(mandatory),/攻撃が必要/);
});
test('flow2845 online charge, summon and end use the same fixed native footer and remain disabled offline',()=>{
 const s=setup();give(s,0,'hand',['dm01-097']);for(const phase of ['charge','main','attack']){s.phase=phase;const r=room(s),selected=phase==='attack'?null:s.players[0].hand[0].uid,before=JSON.stringify(r),html=onlineScreenHTML({room:r,connected:false,busy:false},{user:{},selected,actionsOpen:true,actionContext:'current',art:helpers.art});assert.match(html,/online-phase-flow/);assert.match(footer(html),/data-action="online-move" disabled/);assert.match(footer(html),/data-revision="8" data-context="current"/);assert.equal(JSON.stringify(r),before);}
});

test('flow2845 no-creature main action says turn end but retains the native phase move and all later effects',async()=>{
 const {manualPrimaryAction}=await import('../dist/manual-ui.js');const {onlinePrimaryAction}=await import('../dist/online-ui.js');
 const s=setup();give(s,0,'battle',[]);give(s,0,'hand',[]);const before=JSON.stringify(s),primary=manualPrimaryAction(s,newManualUI());assert.equal(primary.label,'ターン終了へ');assert.equal(primary.move.kind,'toAttack');assert.equal(JSON.stringify(s),before);assert.match(render(s),/ターン終了へ →/);assert.doesNotMatch(render(s),/>攻撃へ進む/);
 for(const seat of [0,1]){const r=room(s);r.seat=seat;r.game.actor=seat;r.game.players[seat].battle=[];const p=onlinePrimaryAction(r);assert.equal(p.label,'ターン終了へ');assert.equal(p.move.kind,'toAttack');const html=onlineScreenHTML({room:r,connected:true},{user:{},actionsOpen:true});assert.doesNotMatch(html,/>攻撃へ進む/);assert.match(html,/場にクリーチャーはいません/);}
 give(s,0,'battle',['dm01-108']);assert.equal(manualPrimaryAction(s,newManualUI()).label,'攻撃へ進む');s.players[0].battle[0].sealed=true;assert.equal(manualPrimaryAction(s,newManualUI()).label,'ターン終了へ');give(s,0,'battle',['dmsd20-008']);assert.equal(manualPrimaryAction(s,newManualUI()).label,'ターン終了へ');
 e.step(s,primary.move);assert.equal(s.phase,'attack');assert.equal(s.active,0);assert.ok(e.getLegalActions(s).some(a=>a.kind==='endTurn'));
});

test('attack step guides both players to end when the field is empty, tapped or summoning sick',()=>{
 for(const field of ['empty','tapped','new']){
  const s=setup();
  if(field!=='empty'){
   give(s,0,'battle',['dm01-108']);
   const creature=s.players[0].battle[0];
   if(field==='tapped')creature.tapped=true;
   else creature.entered=s.turn;
  }
  e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));
  const r=room(s),before=JSON.stringify(s);
  assert.equal(s.phase,'attack');
  assert.equal(legalAttackerCount(r.game.actions),0,field);
  assert.ok(r.game.actions.some(a=>a.kind==='endTurn'));
  const online=onlineScreenHTML({room:r,connected:true},{user:{},actionsOpen:true});
  const manual=render(s),menu=render(s,{nextActionMenu:true});
  for(const html of [online,manual,menu]){
   assert.equal(/攻撃するクリーチャーを選ぼう|攻撃できるカード →|「攻撃可」のカードをタップ|攻撃するカードを選んでください/.test(html),false,field);
   assert.ok(html.includes('ターンを終了しよう'));
   assert.ok(html.includes('ターンを終了する'));
  }
  for(const html of [online,manual])assert.ok(html.includes('aria-current="step"><b>4</b>ターン終了'));
  assert.equal(JSON.stringify(s),before);
 }
});

test('guest turn end guide uses the guest actions even with an opposing creature',()=>{
 const s=setup();s.active=1;s.phase='attack';give(s,0,'battle',['dm01-108']);
 const r=room(s,'g');assert.equal(r.seat,1);
 const html=onlineScreenHTML({room:r,connected:true},{user:{},actionsOpen:true});
 assert.ok(html.includes('ターンを終了しよう'));
 assert.ok(html.includes('aria-current="step"><b>4</b>ターン終了'));
 assert.ok(!html.includes('攻撃するクリーチャーを選ぼう'));
});

test('an available attacker keeps the attack instructions even when ending is optional',()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);s.phase='attack';
 for(const html of [render(s),onlineScreenHTML({room:room(s),connected:true},{user:{},actionsOpen:true})]){
  assert.ok(html.includes('攻撃するクリーチャーを選ぼう'));
  assert.ok(html.includes('aria-current="step"><b>3</b>攻撃'));
  assert.ok(html.includes('攻撃できるカード →'));
 }
});
