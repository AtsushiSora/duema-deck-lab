import test from 'node:test';import assert from 'node:assert/strict';
import {CENTRAL_COMMENTARY_KEY,readCentralCommentary,saveCentralCommentary,centralCommentaryToggleHTML,centralCommentaryHTML,onlineCommentaryMessage,centralCommentaryPosition,bindCentralCommentary} from '../dist/battle-commentary.js';
import {tabletopStatusHTML} from '../dist/tabletop-view.js';

test('commentary2857 default stays in header and the independent local setting round-trips despite denied storage',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};assert.equal(readCentralCommentary(storage),false);assert.equal(saveCentralCommentary(true,storage),true);assert.equal(readCentralCommentary(storage),true);assert.deepEqual([...values],[[CENTRAL_COMMENTARY_KEY,'on']]);assert.equal(saveCentralCommentary(false,storage),true);assert.equal(readCentralCommentary(storage),false);
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('quota');}};assert.equal(readCentralCommentary(denied),false);assert.equal(saveCentralCommentary(true,denied),false);
});
test('commentary2857 left narration and menu share one local toggle; central text is escaped, passive and suppressed during choices',()=>{
 for(const enabled of[false,true]){const html=tabletopStatusHTML({title:'T1',message:'実況',detailAction:'battle-commentary-toggle',detailLabel:enabled?'実況縮小':'実況を中央に表示',detailPressed:enabled,detailCompactLabel:enabled?'実況縮小':''});assert.match(html,/class="tabletop-status-copy(?: is-commentary-collapse)?"[^>]*data-action="battle-commentary-toggle"/);assert.match(html,new RegExp('aria-pressed="'+enabled+'"'));if(enabled){assert.match(html,/class="commentary-collapse-label">実況縮小/);assert.doesNotMatch(html,/<strong>T1<|role="status"/);}assert.match(centralCommentaryToggleHTML(enabled),new RegExp('中央実況 '+(enabled?'ON':'OFF')));}
 const html=centralCommentaryHTML({enabled:true,title:'<turn>',message:'<img onerror="bad()">'});assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img|data-action/);assert.match(html,/aria-live="polite"/);assert.equal(centralCommentaryHTML({message:'test'}),'');assert.equal(centralCommentaryHTML({enabled:true,hidden:true,message:'test'}),'');assert.equal(centralCommentaryHTML({enabled:true}), '');
});
test('commentary2857 online narration reads only projected selected feedback/events and never private game state',()=>{
 const state={feedback:{items:[{text:'公開結果1'},{text:'公開結果2'}],index:1},room:{events:[{text:'直前の公開行動'}],game:{players:[{hand:[{name:'秘密の手札'}]}],log:[{text:'秘密のログ'}]}}};const before=structuredClone(state);assert.equal(onlineCommentaryMessage(state,'待機'), '公開結果2');assert.deepEqual(state,before);state.feedback=null;assert.equal(onlineCommentaryMessage(state),'直前の公開行動');state.room.events=[];assert.equal(onlineCommentaryMessage(state,'選択待ち'),'選択待ち');
});
test('commentary2857 center placement avoids full/compact prompts, keeps visible viewport bounds and hides if no space remains',()=>{
 const field={left:0,right:390,top:50,bottom:650},panel={width:300,height:70},viewport={left:0,right:390,top:0,bottom:780};assert.deepEqual(centralCommentaryPosition({field,panel,viewport}),{x:45,y:315});
 for(const prompt of[{left:12,right:378,top:290,bottom:410},{left:135,right:255,top:322,bottom:378}]){const p=centralCommentaryPosition({field,panel,prompt,viewport});assert.ok(p.y+70<=prompt.top-8||p.y>=prompt.bottom+8);assert.equal(p.x,45);}
 assert.equal(centralCommentaryPosition({field:{...field,bottom:140},panel,viewport,prompt:{left:0,right:390,top:60,bottom:130}}),null);
 assert.equal(centralCommentaryPosition({field,panel:{width:400,height:70},viewport}),null);const p=centralCommentaryPosition({field,panel,viewport:{...viewport,top:300,bottom:550}});assert.ok(p.y>=308&&p.y+70<=542);
});
test('commentary2857 local layout binds, responds to prompt movement and removes all observers/listeners',()=>{
 const listeners={},vp={},observers=[],mutations=[],style={},box={left:0,top:50,right:390,bottom:650,width:390,height:600},prompt={box:{left:12,right:378,top:290,bottom:410},getBoundingClientRect(){return this.box;}},field={getBoundingClientRect:()=>box},parent={offsetWidth:390,offsetHeight:600,getBoundingClientRect:()=>box,querySelector:s=>s.includes('board')?field:prompt},panel={parentElement:parent,style,getBoundingClientRect:()=>({width:300,height:70})};
 const view={innerWidth:390,innerHeight:780,visualViewport:{addEventListener:(k,f)=>vp[k]=f,removeEventListener:k=>delete vp[k]},addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k],ResizeObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}disconnect(){this.stopped=true;}},MutationObserver:class{constructor(f){this.f=f;mutations.push(this);}observe(){}disconnect(){this.stopped=true;}}};
 const stop=bindCentralCommentary({querySelector:()=>panel},view);assert.equal(style.top,'162px');prompt.box={left:0,right:390,top:100,bottom:200};mutations[0].f();assert.equal(style.top,'265px');stop();assert.deepEqual(Object.keys(listeners),[]);assert.deepEqual(Object.keys(vp),[]);assert.ok([...observers,...mutations].every(o=>o.stopped));assert.doesNotThrow(()=>bindCentralCommentary({},view)());
});
test('placement2864 commentary can use free space beside a tall prompt without overlap',()=>{
 const field={left:0,right:900,top:0,bottom:250},panel={width:200,height:70},prompt={left:350,right:550,top:8,bottom:242},viewport=field;
 const result=centralCommentaryPosition({field,panel,prompt,viewport});assert.ok(result.x+200<=prompt.left-8||result.x>=prompt.right+8);assert.ok(result.y>=8&&result.y+70<=242);
});
test('placement2864 short viewports retain compact commentary and restore full text when space returns',()=>{
 const classes=new Set(),box={left:0,top:50,right:390,bottom:250,width:390,height:200},field={getBoundingClientRect:()=>box},prompt={getBoundingClientRect:()=>({left:12,right:378,top:100,bottom:200})},parent={offsetWidth:390,offsetHeight:200,getBoundingClientRect:()=>box,querySelector:s=>s.includes('board')?field:prompt};
 const panel={parentElement:parent,style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},getBoundingClientRect:()=>({width:300,height:classes.has('is-compact')?30:70})},observers=[];
 const view={innerWidth:390,innerHeight:780,ResizeObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}disconnect(){}}};
 const stop=bindCentralCommentary({querySelector:()=>panel},view);assert.equal(classes.has('is-compact'),true);assert.equal(panel.style.visibility,'');assert.equal(panel.style.top,'12px');
 box.bottom=650;box.height=600;parent.offsetHeight=600;observers[0].f();assert.equal(classes.has('is-compact'),false);assert.equal(panel.style.visibility,'');stop();
});
test('quick130 highlights only a public effect result without altering the message',()=>{
 const show=(message,kind)=>centralCommentaryHTML({enabled:true,message,kind});
 assert.match(show('能力を発動'),/data-effect-result="true".*能力を発動/);
 assert.doesNotMatch(show('能力を発動','waiting'),/data-effect-result/);
 assert.doesNotMatch(show('攻撃を終了'),/data-effect-result/);
});
