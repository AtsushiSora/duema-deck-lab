import test from 'node:test';import assert from 'node:assert/strict';
import {nextActionPromptModel,observeNextActionPrompt,matchesNextActionPrompt,consumeNextActionPrompt,nextActionPromptHTML} from '../dist/battle-next-action.js';
const model=(phase='main',extra={})=>nextActionPromptModel({human:true,phase,...extra});
const observe=(prev,extra={})=>observeNextActionPrompt(prev,{owner:'battle-a',checkpoint:'1',group:'main',model:model(),...extra});
test('next2848 prompts name the next choice and never invent a game action',()=>{
 for(const phase of ['charge','main','attack']){const m=model(phase),p=observe(null,{model:m});assert.ok(m.label);const html=nextActionPromptHTML(p,{prefix:'manual',context:'current'});assert.match(html,/盤面に戻る/);assert.match(html,/data-action="manual-next-open"/);assert.doesNotMatch(html,/battle-step|manual-primary|data-index/);}
 for(const flags of [{human:false},{finished:true},{spectator:true},{payment:true},{complete:true}])assert.equal(model('main',flags),null);
});
test('next2848 dismiss and reopen invalidate old taps without changing the observed game checkpoint',()=>{
 const a=observe(null),b=consumeNextActionPrompt(a);assert.equal(b.checkpoint,a.checkpoint);assert.equal(b.open,false);assert.notEqual(b.token,a.token);assert.equal(matchesNextActionPrompt(b,{owner:'battle-a',checkpoint:'1',token:a.token}),false);assert.equal(nextActionPromptHTML(b,{prefix:'manual'}),'');assert.equal(observe(b).token,b.token);assert.equal(observe(b).open,false);
 const next=observe(b,{checkpoint:'2'});assert.equal(next.open,true);assert.equal(matchesNextActionPrompt(next,{owner:'battle-a',checkpoint:'1',token:b.token}),false);
});
test('next2848 consecutive picks inside one required decision do not show another full prompt, but a new decision does',()=>{
 const m=model('main',{decision:true,decisionTitle:'対象を2枚選ぶ'}),first=observe(null,{model:m,group:'select'});assert.equal(first.open,true);const second=observe(first,{model:m,group:'select',checkpoint:'2'});assert.equal(second.open,false);const required=observe(second,{model:m,group:'discard',checkpoint:'3'});assert.equal(required.open,true);const waiting=observe(required,{model:null,checkpoint:'4'});assert.equal(waiting.model,null);assert.equal(observe(waiting,{model:model(),checkpoint:'5'}).open,true);
});
test('next2848 ownership, opaque tokens and escaped captions prevent stale account or room prompts',()=>{
 const p=observe(null,{model:model('attack',{decision:true,decisionTitle:'<img src=x>'})});assert.equal(matchesNextActionPrompt(p,{owner:'other',checkpoint:'1',token:p.token}),false);const html=nextActionPromptHTML(p,{prefix:'online',context:'x" unsafe',revision:7,disabled:true});assert.match(html,/&lt;img src=x&gt;/);assert.match(html,/data-revision="7"/);assert.match(html,/data-action="online-next-open"[^>]* disabled/);assert.doesNotMatch(html,/owner|battle-a|<img/);assert.equal(nextActionPromptHTML(p,{prefix:'manual',hidden:true}),'');
});

test('toggle2856 independent device preference defaults on, round-trips and survives denied storage',async()=>{
 const {NEXT_ACTION_VISIBILITY_KEY:key,readNextActionVisibility:read,saveNextActionVisibility:save}=await import('../dist/battle-next-action.js');
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 assert.equal(read(storage),true);assert.equal(save(false,storage),true);assert.equal(read(storage),false);assert.deepEqual([...values],[[key,'off']]);assert.equal(save(true,storage),true);assert.equal(read(storage),true);
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('quota');}};assert.equal(read(denied),true);assert.equal(save(false,denied),false);
});


test('collapse2860 header collapses or reopens only visible guidance with current tokens instead of a move index',async()=>{
 const {nextActionCollapseHTML:html}=await import('../dist/battle-next-action.js');const p=observe(null),before=structuredClone(p);
 for(const prefix of ['manual','online']){const h=html(p,{prefix,context:'c"x',revision:9});assert.match(h,new RegExp('data-action="'+prefix+'-next-board"'));assert.match(h,/操作を閉じる/);assert.match(h,/data-revision="9"/);assert.match(h,/data-context="c&amp;quot;x"|data-context="c&quot;x"/);assert.doesNotMatch(h,/data-index|manual-primary|online-primary|battle-step/);}
 assert.deepEqual(p,before);assert.equal(html(p,{hidden:true}),'');assert.match(html({...p,open:false},{prefix:'online',disabled:true}),/data-action="online-next-restore"[^>]* disabled/);assert.equal(html(null),'');
});

test('guides2869 restored header uses the same escaped operation caption and has no move index',async()=>{
 const {nextActionCollapseHTML}=await import('../dist/battle-next-action.js'),p=observe(null,{model:{label:'<img onerror="bad()">'}}),html=nextActionCollapseHTML({...p,open:false},{prefix:'manual'});assert.match(html,/manual-next-restore/);assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img|data-index/);
});

test('direct turn end requires a sole legal move and never skips a pending decision',()=>{
 const end={kind:'endTurn',id:0};
 const actions=[end];
 const html=(args,prefix='manual')=>nextActionPromptHTML(observe(null,{model:model('attack',{actions,...args})}),{prefix,revision:3,context:'scope'});
 assert.match(html({}),/data-action="manual-next-end" data-index="0"[^>]*>ターンを終了する</);
 assert.match(html({},'online'),/data-action="online-next-end"[^>]*data-revision="3"/);
 for(const args of [{decision:true},{attacks:1},{actions:[]},{actions:[end,{kind:'attack',id:1}]},{actions:[{kind:'endTurn'}]},{actions:[end,{kind:'use',id:1}]},{payment:true},{human:false},{spectator:true},{finished:true},{complete:true}])
  assert.doesNotMatch(html(args),/-next-end/);
});

test('quick128 shortcuts never choose a method, evolution base, split face or attack target',async()=>{
 const {quickHandMove,singleAttack,solePhaseMove}=await import('../dist/battle-next-action.js');
 const a={uid:'u',kind:'play',id:0},c={type:'creature'},quick=(actions,card=c)=>quickHandMove('main',actions,'u',card);
 assert.equal(quick([a]).id,0);
 for(const attr of ['baseUid','alternative','freeSummon','requiresMethod','g26Reducers','face'])assert.equal(quick([{...a,[attr]:1}]),null);
 for(const attr of ['spellFace','evolution','neoEvolution'])assert.equal(quick([a],{...c,[attr]:true}),null);
 assert.equal(quick([a,{...a,id:1}]),null);assert.equal(quick([{...a,origin:'grave'}]),null);
 assert.equal(singleAttack([{...a,kind:'attack'},{...a,kind:'attack',id:1}],'u'),null);
 assert.equal(solePhaseMove('charge',[{kind:'skipCharge',id:0},{kind:'charge',origin:'grave',id:1}]),null);
});
test('quick130 only the sole defense pass bypasses the choice sheet',()=>{
 const pass={kind:'noBlock',id:0},html=(actions,phase='attack')=>nextActionPromptHTML(observe(null,{model:model(phase,{decision:true,actions})}),{prefix:'manual'});
 assert.match(html([pass]),/manual-next-pass/);
 for(const actions of [[pass,{kind:'block'}],[{...pass,targetUids:['a']}],[{...pass,id:-1}],[{...pass,uid:'a'}]])assert.match(html(actions),/manual-next-open/);
 assert.match(html([pass],'main'),/manual-next-open/);
 const ordered=html([{kind:'orderEffect'},{kind:'orderEffect'}]);
 assert.match(ordered,/効果の順番を選ぶ/);assert.match(ordered,/data-effect-choice/);assert.match(ordered,/manual-next-open/);
});
test('quick131 charge skip stays explicit and excludes tutorials and grave choices',()=>{
 const a=[{kind:'charge',id:0,uid:'c'},{kind:'skipCharge',id:1}];
 const html=(actions,tutorial=false)=>nextActionPromptHTML(observe(null,{model:model('charge',{actions,tutorial})}),{prefix:'manual',overviewControl:'盤面全体を見る'});
 assert.match(html(a),/manual-next-phase" data-index="1".*置かずに進む/);
 assert.match(html(a),/manual-next-open/);
 for(const x of [html(a,true),html([...a,a[1]]),html([...a,{kind:'charge',origin:'grave'}]),html([a[0]])])assert.doesNotMatch(x,/manual-next-phase/);
});

test('DDD and trigger prompts only bypass a single target-free forced pass',()=>{
 const skip={kind:'skipDDDSummon',id:0};
 for(const prefix of ['manual','online']){
  const html=actions=>nextActionPromptHTML(observe(null,{model:model('attack',{decision:true,actions})}),{prefix,revision:4});
  assert.ok(html([skip]).includes(prefix+'-next-pass'));
  assert.match(html([skip]),/召喚せずに進む/);
  assert.match(html([skip,{kind:'summonDDD',id:1}]),/D・D・Dの召喚を選ぶ/);
  for(const moves of [[skip,{kind:'summonDDD',id:1}],[{...skip,target:'a'}],[{kind:'skipTrigger',id:0}]]){
   assert.ok(html(moves).includes(prefix+'-next-open'));
  }
  assert.match(html([{kind:'orderTrigger'},{kind:'orderGS'}]),/効果の順番を選ぶ/);
  assert.match(html([{kind:'useTrigger'},{kind:'skipTrigger'}]),/S・トリガーを選ぶ/);
 }
});

test('main phase shortcut only advances on an explicit, unique pass alongside ordinary plays',()=>{
 const actions=[{kind:'play',player:0,id:3},{kind:'toAttack',player:0,id:0}];
 for(const prefix of ['manual','online']){
  const html=nextActionPromptHTML(observe(null,{model:model('main',{actions})}),{prefix,overviewControl:'view'});
  assert.ok(html.includes(prefix+'-next-phase" data-index="0"'));
  assert.match(html,/次の行動を選ぶ.*攻撃ステップへ/);
 }
 for(const extra of [{tutorial:true},{decision:true},{actions:[...actions,actions[1]]},{actions:[...actions,{kind:'effect'}]},{actions:[actions[0],{...actions[1],player:1}]}])
  assert.equal(model('main',{actions,...extra}).skipIndex,undefined);
});
