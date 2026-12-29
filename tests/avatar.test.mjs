import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {cleanProfile,avatarField} from '../dist/avatar.js';
import {frameProgress,availableProfile,avatarChoices,emblem,legendTarget,setAvatarCards,profileOptions} from '../dist/avatar-ui.js';
import {createCardArt} from '../dist/card-art.js';
import {CHARACTER_ERAS} from '../dist/character-roster.js';
import {legendHonorFacts} from '../dist/honor-book.js';
import {loadCareer,storeCareer} from '../dist/lab-career.js';
import {onlineReceipt,onlineRecordsHTML} from '../dist/online-insights.js';
import {finishHTML,createMatchEffects} from '../dist/duel-presentation.js';

const {cards}=JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url)));
setAvatarCards(cards,createCardArt());
const basic=frameProgress({});
test('all available creatures are selectable without a single game, spells cannot be used',()=>{
 for(const c of cards){
  const p=availableProfile({creature:c.id,frame:'platinum'},basic);
  assert.equal(p.creature,c.type==='creature'?c.id:undefined,c.id);
  assert.equal(p.frame,'silver');
 }
 assert.match(avatarChoices({},{q:'ぶれいず・くろー',civ:'火'}),/dm01-100/);
 assert.doesNotMatch(avatarChoices({},{q:'ブレイズ・クロー',civ:'水'}),/dm01-100/);
 assert.equal(avatarChoices({},{}).match(/data-kind="creature"/g).length,12);
 assert.match(profileOptions(cleanProfile(),basic),/data-id="platinum"[^>]*disabled/);
});
test('cumulative win thresholds do not double count manual ledgers or depend on streak',()=>{
 for(const [threshold,id] of [[10,'bronze'],[50,'gold'],[100,'rainbow']]){
  const data={honorStats:{wins:threshold-1}};
  assert.ok(!frameProgress(data,{wins:threshold-1}).unlocked.has(id));
  assert.ok(frameProgress({...data,onlineWins:1},{wins:threshold-1}).unlocked.has(id));
  assert.ok(frameProgress({}, {wins:threshold}).unlocked.has(id));
 }
 assert.ok(!frameProgress({}, {streak:9}).unlocked.has('flame'));
 assert.ok(frameProgress({}, {streak:10}).unlocked.has('flame'));
 assert.ok(!frameProgress({}, {wins:100}).unlocked.has('platinum'));
});
test('platinum requires every distinct legend including bosses but no extra expert wins',()=>{
 const ids=CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]);
 assert.equal(new Set(ids).size,legendTarget);
 const last=ids.pop(),heroProgress=Object.fromEntries(ids.map(id=>[id,{wins:9}]));
 assert.ok(!frameProgress({},legendHonorFacts({heroProgress})).unlocked.has('platinum'));
 heroProgress[last]={wins:1};
 const progress=frameProgress({},legendHonorFacts({heroProgress}));
 assert.ok(progress.unlocked.has('platinum'));
 let raw;
 storeCareer({setItem:(k,v)=>raw=v},{unlockedFrames:[...progress.unlocked],profile:{frame:'platinum',creature:'dm01-100',zoom:210,x:31,y:42}});
 const data=loadCareer({getItem:()=>raw});
 assert.deepEqual(availableProfile(data.profile,frameProgress(data)),{icon:'star',frame:'platinum',creature:'dm01-100',zoom:210,x:31,y:42});
});
test('invalid and remote profile fields cannot introduce markup or URLs',()=>{
 assert.deepEqual(avatarField({frame:'__proto__',creature:'"><img src=x>',photo:'remote'}),{avatar:{icon:'star',frame:'silver'}});
 assert.deepEqual(cleanProfile({creature:'dm01-100',x:-9,y:200,zoom:500}),{icon:'star',frame:'silver',creature:'dm01-100',x:0,y:100,zoom:300});
 assert.doesNotMatch(emblem({creature:'dm01-101'}),/<img/);
});
test('opening, result and signed-in history render both players in seat-relative order',()=>{
 const me={icon:'moon',frame:'gold'},peer={icon:'king',frame:'bronze'};
 const game={first:1,turn:1,players:[{},{}]},room={players:[{avatar:peer},{avatar:me}],game,seat:1};
 let layer;
 const doc={body:{append:x=>layer=x},createElement:()=>({dataset:{},setAttribute(){},remove(){}})};
 const fx=createMatchEffects();
 fx({ownerDocument:doc},'abc',game,{online:true,seat:1,revision:2,avatars:()=>[me,peer]});
 assert.match(layer.innerHTML,/frame-gold.*VS.*frame-bronze/);
 fx({},null,null);
 const receipt=onlineReceipt(room,[]);
 assert.deepEqual(receipt.avatar,me);assert.deepEqual(receipt.peerAvatar,peer);
 const done={...game,winner:1,reason:'勝利'};
 assert.match(finishHTML(done,{online:true,seat:1,avatars:[me,peer]}),/frame-gold.*VICTORY.*frame-bronze/);
 const history=[{...receipt,uid:'u',opponent:'a',result:'勝ち'}];
 assert.match(onlineRecordsHTML(history,'u'),/frame-gold.*勝ち.*frame-bronze/);
 assert.doesNotMatch(onlineRecordsHTML(history,'v'),/frame-gold/);
});
