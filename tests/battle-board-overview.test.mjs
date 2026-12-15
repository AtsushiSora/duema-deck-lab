import test from 'node:test';import assert from 'node:assert/strict';
import {observeBoardOverview,toggleBoardOverview,boardOverviewButtonHTML} from '../dist/battle-board-overview.js';
import {nextActionPromptHTML} from '../dist/battle-next-action.js';
import {centralCommentaryHTML} from '../dist/battle-commentary.js';

test('overview2861 temporary view preserves its battle scope and rejects old, detached and cross-account tokens',()=>{
 const owner={state:{actions:5}},initial=observeBoardOverview(null,owner),before=structuredClone(owner);assert.equal(initial.active,false);assert.equal(observeBoardOverview(initial,owner),initial);const active=toggleBoardOverview(initial,owner,initial.token);assert.equal(active.active,true);assert.notEqual(active.token,initial.token);assert.deepEqual(owner,before);assert.equal(toggleBoardOverview(active,owner,initial.token),active);assert.equal(toggleBoardOverview(active,{},active.token),active);assert.equal(observeBoardOverview(active,'another-user:room').active,false);assert.equal(observeBoardOverview(active,null).active,false);assert.equal(boardOverviewButtonHTML(observeBoardOverview(active,null)),'');
});
test('overview2861 one entry control can accompany either central overlay, and restore carries no move or persisted data',()=>{
 const state=observeBoardOverview(null,'room:user'),control=boardOverviewButtonHTML(state),prompt={open:true,token:'p',model:{description:'案内',label:'選ぶ'}};assert.match(control,/盤面全体を見る/);assert.doesNotMatch(control,/data-index|data-revision|room:user/);for(const open of[true,false])assert.equal((nextActionPromptHTML({...prompt,open},{prefix:'manual',overviewControl:control}).match(/data-action="battle-board-view"/g)||[]).length,open?1:0);assert.match(centralCommentaryHTML({enabled:true,message:'行動の結果',overviewControl:control}),/battle-board-view/);assert.match(boardOverviewButtonHTML(toggleBoardOverview(state,state.owner,state.token)),/中央表示に戻す/);
});
