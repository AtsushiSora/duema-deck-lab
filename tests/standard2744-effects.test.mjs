import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {verifyBatch,pick} from './target10000-fixture.mjs';import {e,board,add,give,N,act,legal,restore,physical,has,online,room} from './duelist-family-fixture.mjs';import {GEN} from './target-fixture.mjs';
import {manualModel,manualScreenHTML,newManualUI} from '../dist/manual-ui.js';import {onlineScreenHTML} from '../dist/online-ui.js';import {projectRoom} from '../server/duel-core.mjs';
verifyBatch(2744);const NERF='dmex08-138',HAPPY='dmx26-001',D2='dm23ex2-071';
function settle(s){for(let n=0;s.decision&&!s.decision.externalFact2742;n++){assert.ok(n<80);e.step(s,legal(s).find(a=>a.kind==='noBlock')||e.chooseAI(s));}}
function play(s,id,props={}){s.phase='main';const x=add(s,s.active,'hand',id,props);act(s,'play',a=>a.uid===x.uid);settle(s);return x;}
function answer(s,value){assert.ok(s.decision.externalFact2742);pick(s,value);}
function shot(s,hits=[]){assert.equal(s.decision.task.op,'g34_NerfShot2744');for(const x of hits)pick(s,x.uid);pick(s,null);}
function end(s){s.phase='attack';act(s,'endTurn');settle(s);}
for(const p of [0,1]){
 test('nested before-event actual observation keeps report and review authority in both accounts '+p,async()=>{
  const s=board(p),q=1-p;s.externalFactActors2742=[0,1];give(s,q,'shields',[N]);const spell=add(s,p,'grave','dmex08-085');s.players[p].grave=[];spell.faceDown=true;add(s,q,'battle','dm25-001');add(s,p,'battle','dmex08-005',{under:[spell],powerModifiers:[{fixedPower:4000}]});play(s,NERF);const io=await online(s,2744),choose=async label=>{const a=legal(io.get()).find(x=>x.label===label);assert.ok(a,label);await io.move(a);};
  await choose('実際の結果を1回ずつ入力する');await choose('確認した');const hit=io.get().players[q].shields[0];await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value?.uid===hit.uid));await choose('当たったシールドを確定');await choose('確認した');
  for(let n=0;!io.get().decision?.externalFact2742;n++){assert.ok(n<40);await io.move(e.chooseAI(io.get()));}
  assert.equal(io.get().decision.externalFactContext2744.fact,'god');assert.equal(io.get().decision.player,p);assert.equal(projectRoom(room(io.get()),{uid:q?'g':'h'}).game.actions.length,0);assert.equal(e.chooseAI(io.get()),null);
  await choose('いない');assert.equal(io.get().decision.player,q);assert.ok(io.get().decision.externalFact2742);assert.equal(projectRoom(room(io.get()),{uid:p?'g':'h'}).game.actions.length,0);await choose('確認した');
  assert.equal(io.get().decision.task.op,'g34_NerfShot2744');assert.equal(io.get().decision.task.index,1);assert.equal(io.get().players[p].hand.length,2);assert.ok(has(io.get(),q,'grave',hit));
 });
 for(const present of [false,true])test('last-shield immediate Zax S-trigger can ask a nested actual fact and then resume the same confirmed shot '+[p,present],()=>{
  let s=board(p),q=1-p;give(s,q,'shields',[N]);const spell=add(s,p,'grave','dmex08-085');s.players[p].grave=[];spell.faceDown=true;add(s,q,'battle','dm25-001');add(s,p,'battle','dmex08-005',{under:[spell],powerModifiers:[{fixedPower:4000}]});play(s,NERF);const ids=physical(s),hit=s.players[q].shields[0];answer(s,true);shot(s,[hit]);settle(s);assert.equal(s.decision.externalFactContext2744.fact,'god');assert.equal(e.chooseAI(s),null);assert.equal(e.chooseHeuristicAI(s),null);s=restore(s);act(s,'deckMove1365',a=>a.label===(present?'いる':'いない'));settle(s);assert.equal(s.decision.task.op,'g34_NerfShot2744');assert.equal(s.decision.task.index,1);assert.ok(has(s,q,'grave',hit));for(let i=0;i<4;i++)shot(s);assert.deepEqual(physical(s),ids);assert.equal(s.log.filter(x=>x.type==='externalFactReported'&&x.text.startsWith('実際の射撃結果 1/5')).length,1);
 });
 test('five actual misses cost thirteen and finish without any fabricated hit, RNG or S-trigger '+p,()=>{
  let s=board(p),rng=s.rng,x=play(s,NERF),ids=physical(s);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,13);assert.equal(s.decision.task.fact,'nerfDistance');answer(s,true);for(let i=0;i<5;i++){assert.equal(s.decision.task.index,i);assert.equal(e.chooseAI(s),null);assert.equal(e.chooseHeuristicAI(s),null);s=restore(s);shot(s);}
  assert.equal(s.decision,null);assert.equal(s.rng,rng);assert.ok(has(s,p,'grave',x));assert.equal(s.players[0].shields.length,5);assert.equal(s.players[1].shields.length,5);assert.deepEqual(physical(s),ids);
 });
 test('actual enemy and own hits, stacked groups and original card owner follow official33229 '+p,()=>{
  let s=board(p);give(s,1-p,'shields',['dm05-024',N,N]);const enemy=s.players[1-p].shields[0],own=s.players[p].shields[0],stack=add(s,p,'grave',N);s.players[p].grave=[];own.shieldStack=[stack];enemy.cardOwner=p;
  const x=play(s,NERF),ids=physical(s);answer(s,true);shot(s,[enemy]);assert.ok(has(s,p,'grave',enemy));assert.equal(s.players[1-p].battle.length,0);s=restore(s);shot(s,[own]);assert.ok(has(s,p,'grave',own)&&has(s,p,'grave',stack));for(let i=0;i<3;i++)shot(s);assert.ok(has(s,p,'grave',x));assert.equal(s.players[p].shields.length,4);assert.deepEqual(physical(s),ids);assert.ok(!s.log.some(x=>x.type==='trigger'));
 });
 test('multiple actual contacts and reset selection do not move a shield before confirmation '+p,()=>{
  const s=board(p);play(s,NERF);answer(s,true);const a=s.players[p].shields[0],b=s.players[1-p].shields[0];pick(s,a.uid);assert.ok(has(s,p,'shields',a));pick(s,'reset');assert.equal(s.decision.task.selected.length,0);shot(s,[b,a]);assert.ok(has(s,p,'grave',a)&&has(s,1-p,'grave',b));assert.equal(s.decision.task.index,1);for(let i=0;i<4;i++)shot(s);
 });
 test('unavailable real shooting does not synthesize shots or consume random outcomes '+p,()=>{
  const s=board(p),rng=s.rng;play(s,NERF);answer(s,false);assert.equal(s.decision,null);assert.equal(s.rng,rng);assert.equal(s.log.filter(x=>x.text?.startsWith('実際の射撃結果')).length,0);
 });
 test('Nerf encrypted two-account reports and disputes stay non-destructive until opposite-seat review '+p,async()=>{
  const s=board(p);s.externalFactActors2742=[0,1];play(s,NERF);const io=await online(s,2744),ids=physical(io.get()),choose=async value=>{const a=legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===value);assert.ok(a);await io.move(a);};
  await choose(true);await choose(true);
  for(let i=0;i<5;i++){
   const owner=i%2,hit=io.get().players[owner].shields[0],n=io.get().players[owner].shields.length;assert.equal(io.get().decision.player,p);assert.equal(e.chooseAI(io.get()),null);
   await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value?.uid===hit.uid));await choose(null);assert.equal(io.get().decision.player,1-p);assert.equal(io.get().decision.task.op,'g34_NerfReview2744');assert.equal(io.get().players[owner].shields.length,n);
   if(i===0){await choose(false);assert.equal(io.get().decision.task.index,0);assert.equal(io.get().players[owner].shields.length,n);await io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value?.uid===hit.uid));await choose(null);}
   const v=projectRoom(room(io.get()),{uid:p?'g':'h'});assert.equal(v.game.actions.length,0);assert.ok(!v.game.revealedHand);assert.equal(v.game.players[1-p].hand.length,0);await choose(true);assert.equal(io.get().players[owner].shields.length,n-1);
  }
  assert.equal(io.get().decision,null);assert.deepEqual(physical(io.get()),ids);assert.equal(io.get().log.filter(x=>x.type==='externalFactDisputed').length,1);
 });
 for(const outcome of ['stay','grave'])test('shield-stay native replacement finishes before next shot and survives encrypted save '+[p,outcome],()=>{
  let s=board(p),q=1-p,host=add(s,q,'battle','dmrp09-m01'),aura=add(s,q,'battle','dmrp11-s06',{auraTo1352:{uid:host.uid,incarnation:0}});s.players[q].hasAuras1352=true;const hit=s.players[q].shields[0];hit.faceUp=true;hit.cardId='dmr10-013';play(s,NERF);answer(s,true);shot(s,[hit]);assert.equal(s.decision.type,'shieldStay1352');s=restore(s);act(s,'chooseShieldStay1352',a=>a.choice===outcome);settle(s);assert.equal(s.decision.task.op,'g34_NerfShot2744');assert.equal(s.decision.task.index,1);assert.equal(has(s,q,'shields',hit),outcome==='stay');for(let i=0;i<4;i++)shot(s);assert.equal(e.physicalCards(s).filter(x=>x.uid===aura.uid).length,1);
 });
 for(const flip of [false,true])for(const reply of [false,true])test('happiness actual flip/proposal and reply preserve game result, once-use and native turn end '+[p,flip,reply],()=>{
  let s=board(p),x=play(s,HAPPY),ids=physical(s);assert.ok(has(s,p,'battle',x));assert.equal(s.players[p].mana.filter(x=>x.tapped).length,5);assert.equal(s.decision,null);end(s);assert.equal(s.decision.task.fact,'happyFlip');s=restore(s);answer(s,flip);if(flip){assert.equal(s.players[p].battle.find(y=>y.uid===x.uid).g1175DSwitched,true);assert.equal(s.decision.task.fact,'happyReply');s=restore(s);answer(s,reply);}settle(s);assert.equal(s.winner,null);assert.equal(s.outcome,undefined);assert.equal(s.log.filter(x=>x.type==='lifeWinner').length,flip&&reply?2:0);assert.equal(s.active,1-p);assert.deepEqual(physical(s),ids);
  if(flip){s.active=p;end(s);assert.equal(s.decision,null,'already used object does not propose again');}else{s.active=p;end(s);assert.equal(s.decision.task.fact,'happyFlip');answer(s,false);}
 });
 test('happiness field coexists with earlier and later D2 fields, and its proposal is not a D2 switch '+p,()=>{
  const s=board(p),d=play(s,D2),h=play(s,HAPPY);assert.ok(has(s,p,'battle',h)&&has(s,p,'battle',d));const second=play(s,D2);assert.ok(has(s,p,'battle',h)&&has(s,p,'battle',second));assert.ok(has(s,p,'grave',d));assert.ok(!e.card(HAPPY).d2Field);end(s);answer(s,false);
 });
 test('opponent turn never triggers own happiness switch, and a departed field cannot be physically flipped '+p,()=>{
  const s=board(1-p);add(s,p,'battle',HAPPY);end(s);assert.equal(s.decision,null);
  const t=board(p),x=play(t,HAPPY);t.players[p].battle=[];t.players[p].grave.push(x);t.extTasks=[{op:'g34_HappyEnd2744',p,source:HAPPY,uid:x.uid,incarnation:x.incarnation}];act(t,'toAttack');assert.equal(t.decision,null);
 });
 test('native zone change resets happiness switch on its new incarnation '+p,()=>{
  const s=board(p),x=play(s,HAPPY);end(s);answer(s,true);answer(s,false);s.active=p;s.phase='main';s.extTasks=[{op:'g34_ExactMove',p,source:'dm01-110',owner:p,target:x.uid,targetIncarnation:x.incarnation,to:'hand'}];act(s,'toAttack');settle(s);assert.ok(has(s,p,'hand',x));s.phase='main';act(s,'play',a=>a.uid===x.uid);settle(s);assert.ok(!s.players[p].battle.find(y=>y.uid===x.uid).g1175DSwitched);end(s);answer(s,false);
 });
 test('actual used happiness artwork and label are visible in manual and both online views '+p,()=>{
  const s=board(p),x=play(s,HAPPY,{artId:'dmex08-290'});end(s);answer(s,true);answer(s,false);const ui={...newManualUI()},art=()=>'<img src="fixture">',icon=()=>'';let html=manualScreenHTML(s,ui,{art,icon});assert.match(html,/happiness-flipped/);assert.match(html,/幸せスイッチ使用済み/);
  for(const q of [0,1]){const v=projectRoom(room(s),{uid:q?'g':'h'});assert.equal(v.game.players[p].battle.find(y=>y.uid===x.uid).happinessSwitched,true);html=onlineScreenHTML({room:v,connected:true,busy:false},{user:{},art,icon});assert.match(html,/happiness-flipped/);assert.match(html,/幸せスイッチ使用済み/);}
 });
 test('actual proposal and opposite-seat confirmation survive each persisted stage '+p,async()=>{
  const s=board(p);s.externalFactActors2742=[0,1];const x=play(s,HAPPY);end(s);const io=await online(s,2744),choose=async value=>io.move(legal(io.get()).find(a=>io.get().decision.choices[a.choice].value===value));
  await choose(true);assert.ok(!io.get().players[p].battle.find(y=>y.uid===x.uid).g1175DSwitched);await choose(true);assert.equal(io.get().decision.task.fact,'happyReply');await choose(true);assert.equal(io.get().winner,null);assert.equal(io.get().log.filter(x=>x.type==='lifeWinner').length,0);await choose(true);assert.equal(io.get().log.filter(x=>x.type==='lifeWinner').length,2);assert.equal(io.get().winner,null);assert.equal(io.get().outcome,undefined);
 });
}
test('styles turn the happiness art alone and all real-result choices remain human controls',()=>{
 assert.match(fs.readFileSync('dist/styles.css','utf8'),/\.creature-picture\.happiness-flipped,\.online-happiness-art\.happiness-flipped\{transform:rotate\(180deg\)\}/);
 const s=board();play(s,NERF);answer(s,true);const ui={...newManualUI(),spectator:true},m=manualModel(s,ui),html=manualScreenHTML(s,ui,{art:()=>'',icon:()=>''});assert.equal(m.human,true);assert.match(m.title,/射撃結果 1\/5/);assert.match(html,/当たらなかった/);assert.ok(!html.includes('相手AIが考えています'));
});
