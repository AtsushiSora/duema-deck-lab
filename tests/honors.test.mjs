import test from 'node:test';
import assert from 'node:assert/strict';
import {honorList,honorTiers,findHonor,unlockHonors,equipHonor,equippedHonor} from '../dist/honor-book.js';
import {CHARACTER_ERAS} from '../dist/character-roster.js';
import {legendHonorFacts,nextHonors} from '../dist/honor-book.js';
import {legendRewardsHTML,collectionHTML,opponentHonorHTML} from '../dist/honor-ui.js';
import {recordCareer,loadCareer,storeCareer} from '../dist/lab-career.js';
import {onlineScreenHTML} from '../dist/online-ui.js';
import {setup,deck} from './arena-fixture.mjs';

const fresh=()=>loadCareer(null);
const win={winner:0,deck:'own',opponent:'test',first:0,shields:2,ownTurns:7};
const reload=value=>loadCareer({getItem:()=>JSON.stringify(value)});

test('all 140 honor thresholds, tiers and stable IDs',()=>{
 assert.equal(honorList.length,140);
 for(const key of ['name','id'])assert.equal(new Set(honorList.map(h=>h[key])).size,140);
 assert.deepEqual(new Set(honorList.map(h=>h.tier)),new Set(Object.keys(honorTiers)));
 for(const h of honorList){
  assert.ok(h.name&&h.rule&&h.target>0);
  assert.ok(!unlockHonors(fresh(),{[h.metric]:h.target-1}).achievements.includes(h.id),h.id);
  const earned=unlockHonors(fresh(),{[h.metric]:h.target});
  assert.ok(earned.achievements.includes(h.id),h.id);
  assert.equal(unlockHonors(earned,{}),earned);
  assert.equal(equippedHonor(equipHonor(earned,h.id)),h);
 }
 assert.equal(honorList.filter(h=>h.secret).length,8);
 assert.equal(findHonor('hours-100').name,'百戦錬磨');
 assert.equal(findHonor('wins-1000').name,'千勝の覇王');
});

test('old 9 titles survive and bounded history is backfilled exactly once',()=>{
 const old=['first','five','ten','legend','boss','master','comeback','fast','strong'];
 const migrated=reload({achievements:old,games:[{...win,id:'1',first:1,ownTurns:2,shields:0}]});
 assert.deepEqual(migrated.achievements,old);
 for(const id of old)assert.ok(findHonor(id));
 assert.equal(migrated.honorStats.speed,1);
 assert.equal(migrated.honorStats.follow,1);
 assert.equal(migrated.honorStats.empty,undefined);
 assert.deepEqual(reload(migrated),migrated);
 const worn=equipHonor(migrated,'first');
 assert.equal(equipHonor(worn,'hours-100'),worn);
 assert.equal(equipHonor(worn,'<b>'),worn);
 assert.equal(equippedHonor(reload(worn)).name,'初勝利');
 assert.equal(equippedHonor(equipHonor(worn,'')),undefined);
 assert.equal(reload({...worn,equipped:'hours-100'}).equipped,'');
 let data=migrated;
 for(let i=2;i<=1000;i++)data=recordCareer(data,{...win,id:String(i)});
 assert.equal(reload(data).honorStats.wins,1000);
 assert.equal(data.games.length,200);
 assert.ok(data.achievements.includes('wins-1000'));
 let encoded;
 assert.ok(storeCareer({setItem:(key,s)=>{encoded=s}},data));
 assert.equal(loadCareer({getItem:()=>encoded}).honorStats.wins,1000);
});

test('wins only award relevant conditions, missing fields never stand in for zero',()=>{
 const goal={...win,first:1,ownTurns:3,shields:0,handLeft:0,deckLeft:2,fieldSize:5,manaLeft:10,colors:['火','火'],strongest:true,ranked:true,legend:true};
 let data=fresh();
 for(const winner of [1,null])data=recordCareer(data,{...goal,id:String(winner),winner},{boss:true});
 assert.deepEqual(data.honorStats,{games:2});
 data=recordCareer(data,{...goal,id:'win'},{boss:true,streak:5});
 for(const key of ['speed','bare','empty','edge','army','mana','sprint','fire','strongest','bosses','legends','follow','ranked'])assert.equal(data.honorStats[key],1,key);
 assert.ok(data.achievements.includes('five'));
 assert.equal(recordCareer(data,{...win,id:'win'}),data);
 const next=recordCareer(data,{...win,id:'rainbow',colors:['火','水','闇','光','自然'],ownTurns:10,shields:5});
 assert.equal(next.honorStats.fire,1);
 assert.equal(next.honorStats.colors5,1);
 assert.equal(next.honorStats.marathon,1);
 assert.equal(next.honorStats.fort,1);
});

test('hidden descriptions stay private until earned, and a full album can be browsed eight at a time',()=>{
 const empty=collectionHTML(fresh(),{},{filter:'hidden'});
 assert.match(empty,/獲得率 0%/);
 for(const h of honorList.filter(x=>x.secret)){
  assert.ok(!empty.includes(h.name)&&!empty.includes(h.rule));
  const html=collectionHTML(unlockHonors(fresh(),{[h.metric]:1}),{},{filter:'hidden'});
  assert.ok(html.includes(h.name)&&html.includes(h.rule));
 }
 const full={...fresh(),achievements:honorList.map(h=>h.id)};
 const html=Array.from({length:Math.ceil(honorList.length/8)},(_,page)=>collectionHTML(full,{},{page})).join('');
 assert.match(html,/獲得率 100%/);
 assert.equal((html.match(/data-action="honor-equip"/g)||[]).length,140);
 assert.equal(opponentHonorHTML('<img onerror>'),'');
});

test('arena only projects a valid cosmetic title to participants without extra database operations',async()=>{
 async function pair(first,second){
  const {usage,call,game,lobby}=setup();
  await call(1,'host',{style:'any',deck,honorId:first});
  const list=await lobby(2);
  assert.doesNotMatch(JSON.stringify(list),/honorId|hours-100/);
  await call(2,'join',{ticket:list.rooms[0].key,deck,honorId:second});
  const code=(await lobby(1)).current;
  return {a:await game(1,code),b:await game(2,code),usage};
 }
 const {a,b,usage}=await pair('hours-100','first');
 assert.equal(a.players[1].honorId,'first');
 assert.equal(b.players[0].honorId,'hours-100');
 for(const [room,title] of [[a,'初勝利'],[b,'百戦錬磨']]){
  const html=onlineScreenHTML({room,connected:true},{user:{}});
  assert.ok(html.includes(title));
  assert.doesNotMatch(JSON.stringify(room),/honorStats|achievements|secret-uid/);
 }
 const unknown=await pair(undefined,'<script>');
 assert.deepEqual(unknown.usage,usage);
 assert.ok(unknown.a.players.every(p=>!Object.hasOwn(p,'honorId')));
});

test('expert wins unlock the three new titles alongside existing honors, independent of ordinary or lost matches',()=>{
 let data=recordCareer(fresh(),{...win,id:'normal',strongest:true});
 data=recordCareer(data,{...win,id:'loss',strongest:true,expert:true,winner:1});
 data=recordCareer(data,{...win,id:'other',expert:true});
 assert.equal(data.honorStats.expert,undefined);
 for(let i=1;i<=10;i++){
  const row={...win,id:'boss-'+i,strongest:true,expert:true};
  data=reload(recordCareer(data,row));
  assert.equal(recordCareer(data,row),data);
  for(const n of [1,5,10])assert.equal(data.achievements.includes('expert-'+n),i>=n);
 }
 assert.equal(data.honorStats.strongest,11);
 assert.equal(data.honorStats.expert,10);
 assert.equal(reload(equipHonor(data,'expert-10')).equipped,'expert-10');
});

test('all chapters track different opponents, including old manual wins and separate mastered flags',()=>{
 for(const era of CHARACTER_ERAS){
  const ids=[...era.normal,...era.bosses],boss=ids.at(-1);
  const saved={heroProgress:{},manualResults:{},legendMastered:{unknown:true}};
  for(const id of ids.slice(0,-1)){
   saved.heroProgress[id]={wins:2};
   saved.manualResults['character:'+id]={wins:4};
  }
  const key='era-'+era.id+'-1',extra='mastered-'+era.id;
  let facts=legendHonorFacts(saved);
  assert.equal(facts.heroes,ids.length-1);
  assert.equal(facts.legends,(ids.length-1)*4);
  assert.equal(facts.legendBosses,era.bosses.length-1);
  assert.equal(facts.mastered,0);
  const partial=unlockHonors(fresh(),facts);
  assert.ok(!partial.achievements.includes(key));
  assert.match(legendRewardsHTML(era,facts,partial),/あと1人/);
  saved.manualResults['character:'+boss]={wins:7};
  facts=legendHonorFacts(saved);
  const normal=unlockHonors(partial,facts);
  assert.ok(normal.achievements.includes(key));
  assert.equal(facts.bosses,4*(era.bosses.length-1)+7);
  assert.equal(facts.legendBosses,era.bosses.length);
  assert.ok(!normal.achievements.includes(extra));
  for(const id of ids)saved.legendMastered[id]=id!==boss;
  assert.ok(!unlockHonors(normal,legendHonorFacts(saved)).achievements.includes(extra));
  saved.legendMastered[boss]=true;
  facts=legendHonorFacts(saved);
  const complete=unlockHonors(normal,facts);
  assert.ok(complete.achievements.includes(extra));
  assert.equal(facts.mastered,ids.length);
  assert.equal((legendRewardsHTML(era,facts,complete).match(/獲得済み/g)||[]).length,2);
  assert.equal(unlockHonors(complete,facts),complete);
 }
});

test('retroactive milestones keep old rewards and separate regular and expert collection pages',()=>{
 const ids=CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]);
 const old=reload({achievements:['heroes-46','era-shobu-1'],equipped:'era-shobu-1',earnedAt:{'era-shobu-1':123}});
 assert.equal(equippedHonor(old).name,'熱血の継承者');
 const factsAt=n=>legendHonorFacts({heroProgress:Object.fromEntries(ids.slice(0,n).map(id=>[id,{wins:100}]))});
 for(const n of [60,75,90,100]){
  const almost=unlockHonors(old,factsAt(n-1));
  assert.ok(!almost.achievements.includes('heroes-'+n));
  assert.ok(unlockHonors(old,factsAt(n)).achievements.includes('heroes-'+n));
 }
 const facts=factsAt(50),next=nextHonors(unlockHonors(old,facts),facts);
 assert.ok(next.some(h=>h.id==='heroes-60'&&h.unit==='人'&&h.left===10));
 const all=legendHonorFacts({legendMastered:Object.fromEntries(ids.map(id=>[id,true]))});
 const full=reload(unlockHonors(old,all));
 assert.equal(full.equipped,old.equipped);
 assert.equal(full.earnedAt[old.equipped],123);
 assert.equal(full.achievements.filter(id=>id==='heroes-46').length,1);
 assert.equal(all.legendBosses,18);
 assert.equal(all.mastered,100);
 const pages=filter=>[0,1,2,3,4].map(page=>collectionHTML(full,all,{filter,page})).join('');
 assert.match(pages('legend'),/伝説の覇者/);
 assert.doesNotMatch(pages('legend'),/data-action="honor-equip" data-id="mastered-/);
 assert.match(pages('mastered'),/裏レジェンド　21 \/ 21種 獲得/);
 assert.doesNotMatch(pages('mastered'),/data-action="honor-equip" data-id="era-/);
});
