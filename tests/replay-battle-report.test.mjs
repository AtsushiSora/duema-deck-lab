import test from 'node:test';
import assert from 'node:assert/strict';
import {e,PRESETS,setup,give} from './target-fixture.mjs';
import {createBattleReport,recordBattleAction,encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
import {replayLastAction} from '../tools/replay-battle-report.mjs';
function report(){
 const state=e.createGame([PRESETS[0],PRESETS[1]],{seed:732,first:0}),battle={state};
 recordBattleAction(battle,e.getLegalActions(state).find(a=>a.kind==='charge'),{manualMana:true},e.step);
 return decodeBattleData(encodeBattleData(createBattleReport(battle,{engineVersion:e.ENGINE_VERSION,note:'非公開メモ'})));
}
test('replay one reported action locally without leaking or mutating the report',()=>{
 const r=report(),original=structuredClone(r);
 assert.deepEqual(replayLastAction(r),{status:'matched',checked:true,outcome:null});
 assert.deepEqual(r,original);
 const forged=structuredClone(r);forged.recentActions.at(-1).action.uid='different';
 assert.equal(replayLastAction(forged).status,'illegal-action');
 r.state.turn++;assert.deepEqual(replayLastAction(r),{status:'state-mismatch'});
 r.engineVersion='old';assert.equal(replayLastAction(r).status,'version-mismatch');
 r.recentActions=[];assert.equal(replayLastAction(r).status,'invalid');
});
test('a saved exception that no longer occurs is not reported as a match',()=>{
 const r=report();r.recentActions.at(-1).error='private text';
 assert.deepEqual(replayLastAction(r),{status:'error-not-reproduced'});
});

for(const shako of [false,true])test('report reproduces the last draw with Shako '+shako,()=>{
 const state=setup(),battle={state};state.active=0;
 give(state,0,'deck',['dm01-108']);
 give(state,0,'hand',['dm29-050']);
 if(shako)give(state,0,'battle',['dmrp03-s03']);
 const play=e.getLegalActions(state).find(a=>a.kind==='play'&&a.cardId==='dm29-050');
 assert.ok(play);recordBattleAction(battle,play,{manualMana:false},e.step);
 assert.equal(state.winner,shako?0:1);
 const report=decodeBattleData(encodeBattleData(createBattleReport(battle,{engineVersion:e.ENGINE_VERSION})));
 const replay=replayLastAction(report);
 assert.equal(replay.status,'matched');assert.equal(replay.outcome,'win');
 report.state.winner=1-state.winner;
 assert.equal(replayLastAction(report).status,'state-mismatch');
});

import {triage,loadReports} from '../tools/duel-report-triage.mjs';
test('local triage distinguishes repeats, failures and summaries without publishing report fields',()=>{
 const original=report(),bad=structuredClone(original);
 bad.state.turn++;
 const summary={format:'duema-summary',formatVersion:1,diagnostic:'repeated-choice',
  counts:{charge:1,play:0,attack:0,defend:0,effect:0,other:0}};
 const result=triage([original,{...original,note:'秘密'},bad,summary,null,{...summary,diagnostic:'秘密'}]);
 assert.deepEqual(result.statuses,{matched:1,'state-mismatch':1,'summary-only':2,invalid:1});
 assert.equal(result.checked,1);
 assert.equal(result.duplicates,1);
 assert.deepEqual(result.diagnostics,{'repeated-choice':1});
 assert.deepEqual(result.review.map(r=>r.index),[3,4,5,6]);
 assert.doesNotMatch(JSON.stringify(result),/非公開|秘密|seed|accuracy|cardId/);
});

import {readdirSync} from 'node:fs';
import {join} from 'node:path';
// Opt-in local regression corpus. Never include notes, deck names or paths in test output.
const corpus=process.env.DECKLAB_REPORT_DIR;
test('operator supplied battle reports still replay against their recorded state',{skip:!corpus},()=>{
 const files=readdirSync(corpus,{withFileTypes:true}).filter(f=>f.isFile()&&f.name.endsWith('.json')).sort((a,b)=>a.name.localeCompare(b.name));
 assert.ok(files.length,'No local battle reports');
 const result=triage(loadReports(files.map(f=>join(corpus,f.name))));
 assert.deepEqual(result.review,[]);
 assert.equal(result.checked+result.duplicates,files.length);
});
