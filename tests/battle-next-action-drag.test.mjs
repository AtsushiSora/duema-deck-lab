import test from 'node:test';
import assert from 'node:assert/strict';
import {createNextActionDrag,nextActionPromptHTML,observeNextActionPrompt,nextActionPromptModel} from '../dist/battle-next-action.js';

function fixture(){
 const listeners={},viewEvents={},viewportEvents={},observers=[];
 const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
 const parent={box:rect(0,70,390,540),offsetWidth:390,offsetHeight:540,getBoundingClientRect(){return this.box;}};
 let current;
 const root={addEventListener:(n,f)=>listeners[n]=f,removeEventListener:n=>delete listeners[n],querySelector:()=>current};
 const view={innerWidth:390,innerHeight:780,addEventListener:(n,f)=>viewEvents[n]=f,removeEventListener:n=>delete viewEvents[n],visualViewport:{width:390,height:780,offsetLeft:0,offsetTop:0,addEventListener:(n,f)=>viewportEvents[n]=f,removeEventListener:n=>delete viewportEvents[n]},ResizeObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}};
 function panel(width=366,height=150){
  const values={},p={parentElement:parent,offsetWidth:width,offsetHeight:height,width,height,classList:{add(){},remove(){}},style:{removeProperty:k=>delete values[k]},contains:el=>el?.panel===p};
  for(const k of ['left','top','transform'])Object.defineProperty(p.style,k,{get:()=>values[k],set:v=>values[k]=v});
  p.getBoundingClientRect=()=>rect(values.left?parent.box.left+parseFloat(values.left):parent.box.left+(parent.box.width-p.width)/2,values.top?parent.box.top+parseFloat(values.top):parent.box.top+(parent.box.height-p.height)/2,p.width,p.height);
  p.handle={panel:p,closest:s=>s==='[data-next-drag]'?p.handle:null,setPointerCapture:id=>p.captured=id,releasePointerCapture:()=>p.captured=null};
  p.reset={panel:p,closest:s=>s==='[data-next-center]'?p.reset:null};
  p.description={hidden:false};p.explain={panel:p,attrs:{},setAttribute(k,v){this.attrs[k]=v;},closest:s=>s==='[data-next-description]'?p.explain:null};
  p.querySelector=s=>s==='[data-next-description-text]'?p.description:s==='[data-next-description]'?p.explain:null;
  current=p;return p;
 }
 const controller=createNextActionDrag(root,view),p=panel();controller.sync('battle-a');
 function event(type,{target=current.handle,...extra}={}){let prevented=false;listeners[type]?.({target,button:0,isPrimary:true,pointerId:1,clientX:30,clientY:300,preventDefault:()=>prevented=true,...extra});return prevented;}
 const drag=(x,y)=>{event('pointerdown');event('pointermove',{clientX:x+30,clientY:y+300});event('pointerup');};
 return {root,view,viewEvents,viewportEvents,parent,p,panel,event,drag,controller,observers,listeners,rect,current:()=>current};
}
test('drag2850 touch or mouse handle moves the presentation, clamps to the board and never consumes prompt actions',()=>{
 const h=fixture(),before=h.p.getBoundingClientRect();assert.equal(h.event('pointerdown'),true);assert.equal(h.p.captured,1);h.event('pointermove',{clientX:900,clientY:900});h.event('pointerup');const r=h.p.getBoundingClientRect();assert.ok(r.right<=384);assert.ok(r.bottom<=604);assert.ok(r.top>before.top);assert.equal(h.p.captured,null);
 const old=h.p.getBoundingClientRect();h.drag(-900,-900);const left=h.p.getBoundingClientRect();assert.equal(left.left,6);assert.equal(left.top,76);assert.notDeepEqual(left,old);
 const prompt=observeNextActionPrompt(null,{owner:'a',checkpoint:1,group:'main',model:nextActionPromptModel({human:true,phase:'main'})});const snapshot=structuredClone(prompt);assert.match(nextActionPromptHTML(prompt,{prefix:'online'}),/data-next-drag/);assert.deepEqual(prompt,snapshot);
});
test('drag2850 buttons keep normal taps, secondary pointers cannot take over and cancelled drags restore their start',()=>{
 const h=fixture(),start=h.p.getBoundingClientRect(),button={panel:h.p,closest:()=>null};assert.equal(h.event('pointerdown',{target:button}),false);h.event('pointermove',{clientY:500});assert.deepEqual(h.p.getBoundingClientRect(),start);
 assert.equal(h.event('pointerdown',{button:2}),false);assert.equal(h.event('pointerdown',{isPrimary:false}),false);
 h.event('pointerdown');h.event('pointermove',{pointerId:2,clientY:500});assert.deepEqual(h.p.getBoundingClientRect(),start);h.event('pointermove',{clientY:500});assert.notDeepEqual(h.p.getBoundingClientRect(),start);h.event('pointercancel');assert.deepEqual(h.p.getBoundingClientRect(),start);
 h.event('pointerdown');h.event('pointermove',{clientY:500});h.event('lostpointercapture');assert.deepEqual(h.p.getBoundingClientRect(),start);
});
test('drag2850 position survives current battle rerenders and compact reopen but resets for a different battle or account',()=>{
 const h=fixture();h.drag(0,100);const moved=h.p.getBoundingClientRect();const full=h.panel();h.controller.sync('battle-a');assert.equal(full.getBoundingClientRect().top,moved.top);
 const small=h.panel(210,80);h.controller.sync('battle-a');assert.equal(small.getBoundingClientRect().top+40,moved.top+75);
 const next=h.panel();h.controller.sync('battle-b');assert.equal(next.getBoundingClientRect().top,265);h.drag(0,80);h.controller.sync(null);h.panel();h.controller.sync('battle-b');assert.equal(h.current().getBoundingClientRect().top,265);
});
test('drag2850 reset and keyboard movement work without game actions, and resize keeps the panel in the visible viewport',()=>{
 const h=fixture();h.event('keydown',{key:'ArrowDown'});assert.equal(h.p.getBoundingClientRect().top,281);h.event('keydown',{key:'ArrowUp',shiftKey:true});assert.equal(h.p.getBoundingClientRect().top,233);
 h.event('keydown',{key:'Home'});assert.equal(h.p.getBoundingClientRect().top,265);h.drag(0,180);h.event('click',{target:h.p.reset});assert.equal(h.p.getBoundingClientRect().top,265);
 h.drag(0,180);h.view.visualViewport.height=420;h.viewportEvents.resize();assert.ok(h.p.getBoundingClientRect().bottom<=414);
 h.parent.box=h.rect(0,40,390,330);h.parent.offsetHeight=330;h.viewEvents.resize();assert.ok(h.p.getBoundingClientRect().bottom<=364);h.controller.dispose();assert.equal(Object.keys(h.listeners).length,0);assert.equal(Object.keys(h.viewEvents).length,0);assert.ok(h.observers.every(o=>o.disconnected));
});
test('drag2850 detached panels cannot move the replacement and background rerenders cancel unfinished gestures',()=>{
 const h=fixture();h.event('pointerdown');h.event('pointermove',{clientY:400});const old=h.p;h.panel();h.controller.sync('battle-a');const start=h.current().getBoundingClientRect();h.event('pointermove',{target:old.handle,clientY:550});h.event('pointerup',{target:old.handle});assert.deepEqual(h.current().getBoundingClientRect(),start);assert.equal(h.event('pointerdown',{target:old.handle}),false);
});
test('drag2850 browser-released pointer capture does not interrupt cancellation or future navigation',()=>{
 const h=fixture();h.event('pointerdown');h.event('pointermove',{clientY:400});h.p.handle.releasePointerCapture=()=>{throw new Error('pointer already expired');};assert.doesNotThrow(()=>h.event('pointercancel'));assert.equal(h.p.getBoundingClientRect().top,265);
 h.event('pointerdown');h.p.handle.hasPointerCapture=()=>false;assert.doesNotThrow(()=>h.controller.sync('battle-b'));h.event('click',{target:h.p.reset});assert.equal(h.p.getBoundingClientRect().top,265);
});
test('usability2851 explanation starts folded, expands locally and stays open through current-battle updates',()=>{
 const h=fixture();assert.equal(h.p.description.hidden,true);assert.equal(h.p.explain.attrs['aria-expanded'],'false');
 h.event('click',{target:h.p.explain});assert.equal(h.p.description.hidden,false);assert.equal(h.p.explain.attrs['aria-expanded'],'true');
 const next=h.panel();h.controller.sync('battle-a');assert.equal(next.description.hidden,false);h.controller.sync('battle-b');assert.equal(next.description.hidden,true);
 const prompt=observeNextActionPrompt(null,{owner:'a',checkpoint:1,group:'main',model:nextActionPromptModel({human:true,phase:'main'})});const html=nextActionPromptHTML(prompt,{prefix:'manual'});assert.match(html,/data-next-description-text hidden/);assert.match(html,/data-next-description aria-expanded="false"/);assert.match(html,/data-action="manual-next-open"/);assert.match(html,/盤面に戻る/);
});
