import test from 'node:test';import assert from 'node:assert/strict';
import {resultSnapshot,createResultCues,resultCueLabels,bindResultCues} from '../dist/battle-result-cues.js';
const players=()=>[0,1].map(()=>({hand:[],mana:[],grave:[],shields:[],battle:[]}));
test('result2852 cues use observed counts and public tap state without inspecting private names, card IDs or draw causes',()=>{
 let time=100;const tracker=createResultCues({now:()=>time}),p=players();const secret={uid:'public-uid',tapped:false,get id(){throw Error('private');},get cardId(){throw Error('private');},get name(){throw Error('private');}};p[1].hand=[secret];p[1].mana=[secret];tracker.observe('a',resultSnapshot(p,1));p[1].hand.push(secret);p[1].mana[0]={uid:'public-uid',tapped:true};const cues=tracker.observe('a',resultSnapshot(p,2)),labels=resultCueLabels(cues,{now:time});assert.ok(labels.some(x=>x.text==='手札 +1'));assert.ok(labels.some(x=>x.text==='1枚タップ'));assert.doesNotMatch(JSON.stringify(cues),/cardId|private|引いた|name/);
});
test('result2852 stable rerenders do not restart expired cues and another room, battle or undo clears prior results',()=>{
 let time=0;const tracker=createResultCues({now:()=>time}),p=players();tracker.observe('a',resultSnapshot(p,1));p[0].mana.push({uid:'m'});const cue=tracker.observe('a',resultSnapshot(p,2));assert.equal(cue.at,0);time=6000;assert.equal(tracker.observe('a',resultSnapshot(p,2)).at,0);assert.deepEqual(resultCueLabels(cue,{now:time}),[]);assert.equal(tracker.observe('b',resultSnapshot(p,2)),null);p[0].grave.push({});assert.ok(tracker.observe('b',resultSnapshot(p,3)));assert.equal(tracker.observe('b',resultSnapshot(p,1)),null);
});
test('result2852 visible arrivals have their own card cue and do not duplicate a net positive field count',()=>{
 const t=createResultCues({now:()=>10}),p=players();t.observe('a',resultSnapshot(p,1));p[0].battle.push({uid:'arrived',tapped:false});const result=t.observe('a',resultSnapshot(p,2)),labels=resultCueLabels(result,{now:10});assert.ok(labels.some(x=>x.uid==='arrived'&&x.text==='登場'));assert.ok(!labels.some(x=>x.text==='場 +1'));const projected=players().map(x=>({...x,handCount:5,shieldCount:5}));assert.equal(resultSnapshot(projected).players[0].hand,5);
});
test('result2852 overlays stay in the viewport, ignore hidden anchors and release observers/listeners without changing controls',()=>{
 const listeners={},vListeners={},nodes=[],rect={left:295,top:580,right:325,bottom:610,width:30,height:30};let removed=false,disconnected=false;
 const target={dataset:{playbackZone:'0:hand'},getBoundingClientRect:()=>rect},doc={createElement:()=>({className:'',setAttribute(){},style:{setProperty(){}},offsetWidth:90,offsetHeight:20,appendChild:n=>nodes.push(n),remove:()=>removed=true})};
 let shelf=null;const root={ownerDocument:doc,appendChild(){},querySelector:()=>null,querySelectorAll:s=>s==='.hand-shelf'&&shelf?[shelf]:s.includes('data-playback-zone')?[target]:[],addEventListener:(n,f)=>listeners[n]=f,removeEventListener:n=>delete listeners[n]};
 const view={innerWidth:320,innerHeight:600,addEventListener:(n,f)=>vListeners[n]=f,removeEventListener:n=>delete vListeners[n],ResizeObserver:class{observe(){}disconnect(){disconnected=true;}}};
 const stop=bindResultCues(root,{at:Date.now(),items:[{player:0,zone:'hand',delta:2}]},{view});assert.equal(nodes.length,1);assert.equal(nodes[0].textContent,'手札 +2');assert.equal(nodes[0].style.left,'226px');assert.equal(nodes[0].style.top,'576px');rect.top=700;rect.bottom=730;listeners.scroll();assert.equal(nodes[0].hidden,true);stop();assert.equal(removed,true);assert.equal(disconnected,true);assert.deepEqual(listeners,{});assert.deepEqual(vListeners,{});assert.doesNotThrow(()=>bindResultCues({},null)());
 shelf={getBoundingClientRect:()=>({left:0,top:520,right:320,bottom:600,width:320,height:80})};const stop2=bindResultCues(root,{at:Date.now(),items:[{player:0,zone:'hand',delta:-1}]},{view});assert.equal(nodes[1].style.top,'524px');assert.equal(nodes[1].style.left,'4px');stop2();
});
test('a same-size swap shows both directions without guessing destruction or revealing identities',()=>{
 const p=players(),t=createResultCues({now:()=>1});
 p[0].battle=[{uid:'a'},{uid:'b'}];t.observe('a',resultSnapshot(p,1));
 p[0].battle=[{uid:'c'},{uid:'b',tapped:true}];
 const items=resultCueLabels(t.observe('a',resultSnapshot(p,2)),{now:10});
 assert.deepEqual(items.map(x=>x.text),['登場','1枚が場を離れた','1枚タップ']);
 assert.equal(items[0].uid,'c');assert.equal(items[1].event,'leave');
});
test('overlapping zone anchors stack labels and recover their widths after scrolling',()=>{
 const nodes=[],listeners={};
 const rect={left:255,right:315,top:200,bottom:300,width:60,height:100};
 const targets=['battle','mana'].map(zone=>({dataset:{playbackZone:'0:'+zone},getBoundingClientRect:()=>rect}));
 const doc={createElement:()=>({style:{setProperty(){}},setAttribute(){},get offsetWidth(){return this.hidden?0:130;},
  offsetHeight:22,appendChild:n=>nodes.push(n),remove(){}})};
 const root={ownerDocument:doc,querySelector:()=>null,querySelectorAll:s=>s.includes('data-playback-zone')?targets:[],
  appendChild(){},addEventListener:(k,f)=>listeners[k]=f,removeEventListener(){}};
 const view={innerWidth:320,innerHeight:568,addEventListener(){},removeEventListener(){}};
 const stop=bindResultCues(root,{at:Date.now(),items:['battle','mana'].map(zone=>({player:0,zone,delta:-1}))},{view});
 assert.deepEqual(nodes.map(x=>x.style.top),['204px','228px']);
 rect.left=350;listeners.scroll();assert.ok(nodes.every(x=>x.hidden));
 rect.left=255;listeners.scroll();assert.ok(nodes.every(x=>!x.hidden&&x.style.left==='186px'));
 stop();
});
