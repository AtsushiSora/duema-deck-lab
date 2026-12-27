import test from 'node:test';import assert from 'node:assert/strict';import {e,setup,give} from './target-fixture.mjs';import {manualLogHTML} from '../dist/manual-ui.js';
const log=(s,type,text,player=0,more={})=>s.log.push({type,text,player,turn:1,...more});
test('filters match full-match event types, support older entries and do not change engine state',()=>{const s=setup();for(let i=0;i<30;i++){log(s,'attack','攻撃'+i);log(s,'charge','マナ'+i);}const before=JSON.stringify(s),html=manualLogHTML(s,{filter:'attack'});assert.match(html,/30件中 20件/);assert.ok(!html.includes('>攻撃0<'));assert.ok(!html.includes('マナ29'));assert.match(html,/manual-log-more/);const older=manualLogHTML(s,{filter:'attack',limit:40});assert.match(older,/>攻撃0</);assert.ok(!older.includes('manual-log-more'));assert.equal(JSON.stringify(s),before);});
test('category controls include summon, ability, mana, shield and draw; empty and invalid filters stay readable',()=>{const s=setup();for(const [type,text] of[['play','召喚文'],['effect','効果文'],['charge','マナ文'],['break','ブレイク文'],['draw','ドロー文']])log(s,type,text);for(const [filter,text] of[['summon','召喚文'],['ability','効果文'],['mana','マナ文'],['shield','ブレイク文'],['draw','ドロー文']])assert.match(manualLogHTML(s,{filter}),new RegExp(text));assert.match(manualLogHTML(setup(),{filter:'attack'}),/この種類のログはまだありません/);assert.match(manualLogHTML(s,{filter:'unknown'}),/value="all" selected/);});
test('filtered logs escape text and keep enemy and spectator private draw and peek identities hidden',()=>{const s=setup();give(s,1,'hand',['dm01-108']);give(s,0,'hand',['dm01-083']);const enemy=e.card('dm01-108').name,own=e.card('dm01-083').name;log(s,'peek','秘密 '+enemy,1,{cardId:'dm01-108'});log(s,'draw',enemy+'を1枚引いた',1,{cardId:'dm01-108'});log(s,'peek','秘密 '+own,0,{cardId:'dm01-083'});log(s,'attack','<script>攻撃</script>');const normal=manualLogHTML(s,{filter:'draw'});assert.ok(!normal.includes(enemy));const spectator=manualLogHTML(s,{spectator:true,filter:'draw'});assert.ok(!spectator.includes(enemy));assert.ok(!spectator.includes(own));assert.match(spectator,/CPU 1/);assert.match(spectator,/CPU 2/);const escaped=manualLogHTML(s,{filter:'attack'});assert.match(escaped,/&lt;script&gt;/);assert.ok(!escaped.includes('<script>'));});

test('a replaced invasion does not announce a successful evolution in playback or history',()=>{
 const s=setup(),cardId='dmex17-013',index=s.log.length;
 log(s,'entryReplace','バトルゾーンのかわりにマナへ',0,{index,cardId});
 log(s,'invasion','侵略で重ねる',0,{index:index+1,cardId});
 const html=manualLogHTML(s);
 assert.match(html,/侵略するカードは重なりませんでした/);
 assert.doesNotMatch(html,/侵略で重ねる/);
 assert.equal(s.log.at(-1).text,'侵略で重ねる');
 s.log[index].cardId='dm01-108';
 assert.match(manualLogHTML(s),/侵略で重ねる/);
});
