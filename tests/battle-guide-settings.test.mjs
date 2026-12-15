import test from 'node:test';
import assert from 'node:assert/strict';
import {battleGuideSettingsHTML} from '../dist/battle-guide-settings.js';
test('guides2867 information and operation choices expose their independent states and existing fallback controls',()=>{
 for(const information of [false,true])for(const operation of [false,true]){
  const html=battleGuideSettingsHTML({information,operation});assert.equal((html.match(/data-action="battle-guide-set"/g)||[]).length,4);
  for(const [label,enabled] of [['情報ガイド',information],['操作ガイド',operation]]){
   assert.match(html,new RegExp('aria-label="'+label+'あり" aria-pressed="'+enabled+'"'));
   assert.match(html,new RegExp('aria-label="'+label+'なし" aria-pressed="'+!enabled+'"'));
  }
  assert.match(html,/左上/);assert.match(html,/右上の操作ボタン/);assert.doesNotMatch(html,/data-index|data-revision/);
 }
 const spectator=battleGuideSettingsHTML({operationAvailable:false});assert.equal((spectator.match(/ disabled/g)||[]).length,2);assert.match(spectator,/観戦中は操作ガイドを表示しません/);
});
