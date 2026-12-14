import test from 'node:test';import assert from 'node:assert/strict';
import {e,setup,give,data,inst} from './target-fixture.mjs';
import {selectionProgressModel,selectionFinishHTML} from '../dist/selection-progress.js';
import {manualChoiceNeedsReview,prepareManualChoiceReview,manualChoiceReviewAction,newManualUI,manualScreenHTML,manualZoneCardView} from '../dist/manual-ui.js';
import {handInspectorHTML} from '../dist/hand-ui.js';
import {onlineChoiceNeedsReview,onlineDialogContent,onlineScreenHTML} from '../dist/online-ui.js';
import {projectRoom} from '../server/duel-core.mjs';
const art=id=>`<span class="art-card" data-art="${id}"></span>`,helpers={art,icon:()=>'',displayCard:e.card};
const small=()=>{const s=setup();give(s,0,'mana',['dm01-097','dm01-108','dm01-083','dm01-075']);give(s,1,'mana',[]);return s;};
const hyper=()=>{const s=small(),c=data.cards.find(c=>c.hyperTap===2);give(s,0,'battle',[c.id,'dm01-097','dm01-108']);e.step(s,e.getLegalActions(s).find(a=>a.kind==='hyper'));return s;};
const projected=s=>projectRoom({hostUid:'h',guestUid:'g',engineVersion:e.ENGINE_VERSION,code:'AAAAAAAAAAAAAAAA',phase:'playing',revision:8,expiresAt:Date.now()+10000,updatedAt:Date.now(),profiles:[{name:'h'},{name:'g'}],decks:[],game:s,events:[]},{uid:'h'});
test('flow2844 fixed two-card choice defers only the final target, keeps the native state untouched and rejects a changed decision',()=>{
 const s=hyper(),first=e.getLegalActions(s)[0];assert.equal(manualChoiceNeedsReview(s,first),false);e.step(s,first);const a=e.getLegalActions(s).find(a=>s.decision.choices[a.choice].value===s.players[0].battle[2].uid);assert.ok(a);assert.equal(manualChoiceNeedsReview(s,a),true);
 const before=JSON.stringify(s),ui={...newManualUI(),mobile:true,mobilePanel:'actions',choiceReview:prepareManualChoiceReview(s,a)},html=manualScreenHTML(s,ui,helpers);assert.equal(JSON.stringify(s),before);assert.match(html,/まだ実行していません/);assert.match(html,/data-action="manual-confirm-choice"/);assert.equal(manualChoiceReviewAction(s,ui).id,a.id);assert.ok(s.players[0].battle.every(x=>!x.tapped));
 const stale=structuredClone(s);stale.decision.task.selected=[];assert.equal(manualChoiceReviewAction(stale,ui),null);
 e.step(s,a);assert.equal(s.players[0].battle.filter(x=>x.tapped).length,2);assert.equal(s.players[0].battle[0].hyperActive,true);assert.equal(manualChoiceReviewAction(s,ui),null);
});
test('flow2844 optional choices still allow a legal zero-card confirmation and fixed choices show the remaining count',()=>{
 const s=small();give(s,0,'hand',['dm01-097']);s.extTasks=[{op:'g26_Select',p:0,source:'dm26rp2-DM001',selected:[]}];e.step(s,e.getLegalActions(s).find(a=>a.kind==='toAttack'));const m=selectionProgressModel(s,0),finish=selectionFinishHTML(m);assert.equal(m.count,0);assert.equal(m.optional,true);assert.match(finish,/この内容で確定/);assert.doesNotMatch(finish,/ disabled/);assert.equal(manualChoiceNeedsReview(s,e.getLegalActions(s)[0]),false);
 const fixed=selectionFinishHTML(selectionProgressModel(hyper(),0));assert.match(fixed,/あと2枚/);assert.match(fixed,/disabled/);
});
test('flow2844 twinpact use choices show execution type and actual legal mana cost without changing the hand or action IDs',()=>{
 const s=small();give(s,0,'hand',['dmex17-105']);const uid=s.players[0].hand[0].uid,actions=e.getLegalActions(s),before=JSON.stringify(s),html=handInspectorHTML(s,{hand:uid,handFace:0},helpers);assert.match(html,/クリーチャーとして召喚/);assert.match(html,/呪文として唱える/);assert.match(html,/必要 2マナ/);assert.equal(JSON.stringify(s),before);assert.deepEqual(e.getLegalActions(s),actions);
});
test('flow2844 grave card method chooser uses only that physical card legal face actions and protects opponent hidden cards',()=>{
 const s=small();give(s,0,'battle',['dm25rp1-006']);give(s,0,'grave',['dm01-097','dm01-108']);const x=s.players[0].grave[0],before=JSON.stringify(s),view=manualZoneCardView(s,0,'grave',x.uid,helpers),moves=e.getLegalActions(s).filter(a=>a.uid===x.uid&&a.origin==='grave');assert.ok(moves.length);for(const a of moves)assert.match(view.html,new RegExp(`data-index="${a.id}"`));assert.match(view.html,/クリーチャーとして召喚/);assert.match(view.actions,/一覧に戻る/);assert.equal(JSON.stringify(s),before);
 s.players[1].mana=[{...inst('dm01-097'),faceDown:true}];assert.equal(manualZoneCardView(s,1,'mana',s.players[1].mana[0].uid,helpers),null);
});
test('flow2844 online final choice review and method dialog preserve current revision, privacy and disabled submission while disconnected',()=>{
 const s=hyper();e.step(s,e.getLegalActions(s)[0]);const room=projected(s),a=room.game.actions.find(a=>a.targetUids?.includes(s.players[0].battle[2].uid)||a.uid===s.players[0].battle[2].uid);assert.ok(a);assert.equal(onlineChoiceNeedsReview(room,a),true);const pending={revision:room.revision,action:structuredClone(a)},before=JSON.stringify(room),html=onlineScreenHTML({room,connected:false,busy:false},{user:{},actionsOpen:true,pending,actionContext:'scope',art});assert.match(html,/この内容で確定/);assert.match(html,/data-action="online-confirm-move" disabled/);assert.match(html,/data-revision="8"/);assert.equal(JSON.stringify(room),before);
 const g=small();give(g,0,'battle',['dm25rp1-006']);give(g,0,'grave',['dm01-097']);const r=projected(g),uid=g.players[0].grave[0].uid,v=onlineDialogContent(r,{kind:'use',zone:'grave',player:0,cardUid:uid},{art,actionContext:'new-scope',connected:false});assert.match(v.html,/data-action="online-move" disabled/);assert.match(v.html,/data-context="new-scope"/);assert.match(v.html,/クリーチャーとして召喚/);assert.equal(onlineDialogContent(r,{kind:'use',zone:'grave',player:0,cardUid:'missing'},{art}),null);
});
