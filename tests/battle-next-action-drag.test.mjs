import test from 'node:test';
import assert from 'node:assert/strict';
import {createNextActionDrag,nextActionPromptHTML,observeNextActionPrompt,nextActionPromptModel} from '../dist/battle-next-action.js';

function fixture({storage,layout='expanded'}={}){
 let now=0,timerId=0;const timers=new Map(),docEvents={};
 const listeners={},captureListeners={},viewEvents={},viewportEvents={},observers=[];
 const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
 const parent={box:rect(0,70,390,540),offsetWidth:390,offsetHeight:540,getBoundingClientRect(){return this.box;}};
 let current;
 const root={addEventListener:(n,f,capture=false)=>(capture?captureListeners:listeners)[n]=f,removeEventListener:(n,f,capture=false)=>delete (capture?captureListeners:listeners)[n],querySelector:()=>current};
 root.ownerDocument={body:{classList:{contains:k=>k===layout+'-playing'}},addEventListener:(k,f)=>docEvents[k]=f,removeEventListener:k=>delete docEvents[k]};
 const view={localStorage:storage,setTimeout:(f,ms)=>{const id=++timerId;timers.set(id,{f,at:now+ms});return id;},clearTimeout:id=>timers.delete(id),innerWidth:390,innerHeight:780,addEventListener:(n,f)=>viewEvents[n]=f,removeEventListener:n=>delete viewEvents[n],visualViewport:{width:390,height:780,offsetLeft:0,offsetTop:0,addEventListener:(n,f)=>viewportEvents[n]=f,removeEventListener:n=>delete viewportEvents[n]},ResizeObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}};
 function panel(width=366,height=150,mode='full'){
  const values={},p={parentElement:parent,offsetWidth:width,offsetHeight:height,width,height,classList:{add(){},remove(){}},style:{removeProperty:k=>delete values[k]},dataset:{nextState:mode},contains:el=>el===p||el?.panel===p};
  for(const k of ['left','top','transform'])Object.defineProperty(p.style,k,{get:()=>values[k],set:v=>values[k]=v});
  p.getBoundingClientRect=()=>rect(values.left?parent.box.left+parseFloat(values.left):parent.box.left+(parent.box.width-p.width)/2,values.top?parent.box.top+parseFloat(values.top):parent.box.top+(parent.box.height-p.height)/2,p.width,p.height);
  p.panel=p;p.closest=()=>null;p.handle=p;p.setPointerCapture=id=>p.captured=id;p.releasePointerCapture=()=>p.captured=null;
  p.compact={panel:p,hasAttribute:s=>s==='data-next-compact-button',closest:s=>s.includes('button')?p.compact:null};
  p.description={hidden:false};p.explain={panel:p,attrs:{},setAttribute(k,v){this.attrs[k]=v;},closest:s=>s==='[data-next-description]'?p.explain:null};
  p.movement={hidden:true};p.movementToggle={panel:p,attrs:{},setAttribute(k,v){this.attrs[k]=v;},closest:s=>s==='[data-next-movement-toggle]'?p.movementToggle:null};
  p.querySelector=s=>s==='[data-next-description-text]'?p.description:s==='[data-next-description]'?p.explain:s==='[data-next-movement]'?p.movement:s==='[data-next-movement-toggle]'?p.movementToggle:null;
  current=p;return p;
 }
 const controller=createNextActionDrag(root,view),p=panel();controller.sync('battle-a');
 function event(type,{target=current,...extra}={}){let prevented=false,stopped=false;const e={target,button:0,isPrimary:true,pointerId:1,clientX:30,clientY:300,detail:1,preventDefault:()=>prevented=true,stopImmediatePropagation:()=>stopped=true,stopPropagation:()=>stopped=true,...extra};captureListeners[type]?.(e);if(!stopped)listeners[type]?.(e);return prevented;}
 const drag=(x,y)=>{event('pointerdown');event('pointermove',{clientX:x+30,clientY:y+300});event('pointerup');};
 const advance=ms=>{const until=now+ms;for(let n=0;n<1000;n++){const next=[...timers].filter(([,t])=>t.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;const [id,t]=next;now=t.at;timers.delete(id);t.f();}now=until;};
 return {root,view,viewEvents,viewportEvents,parent,p,panel,event,drag,controller,observers,listeners,captureListeners,rect,timers,advance,docEvents,setLayout:v=>layout=v,current:()=>current};
}
test('drag2854 touch or mouse whitespace moves the presentation, clamps to the board and never consumes prompt actions',()=>{
 const h=fixture(),before=h.p.getBoundingClientRect();assert.equal(h.event('pointerdown'),true);assert.equal(h.p.captured,undefined);h.event('pointermove',{clientX:900,clientY:900});h.event('pointerup');const r=h.p.getBoundingClientRect();assert.ok(r.right<=384);assert.ok(r.bottom<=604);assert.ok(r.top>before.top);assert.equal(h.p.captured,null);
 const old=h.p.getBoundingClientRect();h.drag(-900,-900);const left=h.p.getBoundingClientRect();assert.equal(left.left,6);assert.equal(left.top,76);assert.notDeepEqual(left,old);
 const prompt=observeNextActionPrompt(null,{owner:'a',checkpoint:1,group:'main',model:nextActionPromptModel({human:true,phase:'main'})});const snapshot=structuredClone(prompt);assert.doesNotMatch(nextActionPromptHTML(prompt,{prefix:'online'}),/data-next-drag|data-next-center/);assert.deepEqual(prompt,snapshot);
});
test('drag2850 buttons keep normal taps, secondary pointers cannot take over and cancelled drags restore their start',()=>{
 const h=fixture(),start=h.p.getBoundingClientRect(),button={panel:h.p,closest:()=>button,hasAttribute:()=>false};assert.equal(h.event('pointerdown',{target:button}),false);h.event('pointermove',{clientY:500});assert.deepEqual(h.p.getBoundingClientRect(),start);
 assert.equal(h.event('pointerdown',{button:2}),false);assert.equal(h.event('pointerdown',{isPrimary:false}),false);
 h.event('pointerdown');h.event('pointermove',{pointerId:2,clientY:500});assert.deepEqual(h.p.getBoundingClientRect(),start);h.event('pointermove',{clientY:500});assert.notDeepEqual(h.p.getBoundingClientRect(),start);h.event('pointercancel');assert.deepEqual(h.p.getBoundingClientRect(),start);
 h.event('pointerdown');h.event('pointermove',{clientY:500});h.event('lostpointercapture');assert.deepEqual(h.p.getBoundingClientRect(),start);
});
test('drag2854 folding recentres the compact prompt while later compact rerenders preserve its moved position',()=>{
 const h=fixture();h.drag(0,100);const moved=h.p.getBoundingClientRect();const full=h.panel();h.controller.sync('battle-a');assert.equal(full.getBoundingClientRect().top,moved.top);
 const small=h.panel(150,54,'compact');h.controller.sync('battle-a');assert.equal(small.getBoundingClientRect().top,313);h.drag(0,100);const compactMoved=small.getBoundingClientRect();const again=h.panel(150,54,'compact');h.controller.sync('battle-a');assert.equal(again.getBoundingClientRect().top,compactMoved.top);
 const next=h.panel();h.controller.sync('battle-b');assert.equal(next.getBoundingClientRect().top,265);h.drag(0,80);h.controller.sync(null);h.panel();h.controller.sync('battle-b');assert.equal(h.current().getBoundingClientRect().top,265);
});
test('drag2850 reset and keyboard movement work without game actions, and resize keeps the panel in the visible viewport',()=>{
 const h=fixture();h.event('keydown',{key:'ArrowDown'});assert.equal(h.p.getBoundingClientRect().top,281);h.event('keydown',{key:'ArrowUp',shiftKey:true});assert.equal(h.p.getBoundingClientRect().top,233);
 h.event('keydown',{key:'Home'});assert.equal(h.p.getBoundingClientRect().top,265);h.drag(0,180);h.event('keydown',{key:'Home'});assert.equal(h.p.getBoundingClientRect().top,265);
 h.drag(0,180);h.view.visualViewport.height=420;h.viewportEvents.resize();assert.ok(h.p.getBoundingClientRect().bottom<=414);
 h.parent.box=h.rect(0,40,390,330);h.parent.offsetHeight=330;h.viewEvents.resize();assert.ok(h.p.getBoundingClientRect().bottom<=364);h.controller.dispose();assert.equal(Object.keys(h.listeners).length,0);assert.equal(Object.keys(h.captureListeners).length,0);assert.equal(Object.keys(h.viewEvents).length,0);assert.ok(h.observers.every(o=>o.disconnected));
});
test('drag2850 detached panels cannot move the replacement and background rerenders cancel unfinished gestures',()=>{
 const h=fixture();h.event('pointerdown');h.event('pointermove',{clientY:400});const old=h.p;h.panel();h.controller.sync('battle-a');const start=h.current().getBoundingClientRect();h.event('pointermove',{target:old.handle,clientY:550});h.event('pointerup',{target:old.handle});assert.deepEqual(h.current().getBoundingClientRect(),start);assert.equal(h.event('pointerdown',{target:old.handle}),false);
});
test('drag2850 browser-released pointer capture does not interrupt cancellation or future navigation',()=>{
 const h=fixture();h.event('pointerdown');h.event('pointermove',{clientY:400});h.p.handle.releasePointerCapture=()=>{throw new Error('pointer already expired');};assert.doesNotThrow(()=>h.event('pointercancel'));assert.equal(h.p.getBoundingClientRect().top,265);
 h.event('pointerdown');h.p.handle.hasPointerCapture=()=>false;assert.doesNotThrow(()=>h.controller.sync('battle-b'));h.event('keydown',{key:'Home'});assert.equal(h.p.getBoundingClientRect().top,265);
});
test('usability2851 explanation starts folded, expands locally and stays open through current-battle updates',()=>{
 const h=fixture();assert.equal(h.p.description.hidden,true);assert.equal(h.p.explain.attrs['aria-expanded'],'false');
 h.event('click',{target:h.p.explain});assert.equal(h.p.description.hidden,false);assert.equal(h.p.explain.attrs['aria-expanded'],'true');
 const next=h.panel();h.controller.sync('battle-a');assert.equal(next.description.hidden,false);h.controller.sync('battle-b');assert.equal(next.description.hidden,true);
 const prompt=observeNextActionPrompt(null,{owner:'a',checkpoint:1,group:'main',model:nextActionPromptModel({human:true,phase:'main'})});const html=nextActionPromptHTML(prompt,{prefix:'manual'});assert.match(html,/data-next-description-text hidden/);assert.match(html,/data-next-description aria-expanded="false"/);assert.match(html,/data-action="manual-next-open"/);assert.match(html,/盤面に戻る/);
});
test('drag2863 compact prompt keeps one reopen action plus four movement buttons and dragging cannot open or submit an action',()=>{
 const prompt=observeNextActionPrompt(null,{owner:'a',checkpoint:1,group:'main',model:nextActionPromptModel({human:true,phase:'main'})});prompt.open=false;
 const html=nextActionPromptHTML(prompt,{prefix:'manual'});assert.equal((html.match(/data-action=/g)||[]).length,1);assert.equal((html.match(/data-next-move=/g)||[]).length,4);assert.match(html,/>次の操作を開く<\/button>/);assert.doesNotMatch(html,/中央へ|data-next-description|data-next-drag/);
 const h=fixture(),p=h.panel(150,54,'compact');h.controller.sync('battle-a');const start=p.getBoundingClientRect();assert.equal(h.event('pointerdown',{target:p.compact}),false);h.event('pointermove',{target:p.compact,clientY:302});h.event('pointerup',{target:p.compact});assert.deepEqual(p.getBoundingClientRect(),start);assert.equal(h.event('click',{target:p.compact}),false);
 h.event('pointerdown',{target:p.compact});h.event('pointermove',{target:p.compact,clientY:400});h.event('pointerup',{target:p.compact});assert.notDeepEqual(p.getBoundingClientRect(),start);assert.equal(h.event('click',{target:p.compact}),true);
 h.event('pointerdown',{target:p.compact});h.event('pointerup',{target:p.compact});assert.equal(h.event('click',{target:p.compact}),false);
});
test('drag2854 online prompts centre within the field rather than the field plus hand, and keyboard button presses are not dragged',()=>{
 const h=fixture();h.parent.querySelector=s=>s==='.online-board'?{getBoundingClientRect:()=>h.rect(0,70,390,400)}:null;const p=h.panel(150,54,'compact');h.controller.sync('online-a');assert.equal(p.getBoundingClientRect().top,243);h.event('keydown',{target:p.compact,key:'ArrowDown'});assert.equal(p.getBoundingClientRect().top,243);h.event('keydown',{key:'ArrowDown'});assert.equal(p.getBoundingClientRect().top,259);
});
function movementButton(panel,direction){const button={panel,dataset:{nextMove:direction},hasAttribute:()=>false};button.closest=s=>s==='[data-next-move]'||s.includes('button')?button:null;return button;}
for(const mode of ['full','compact'])test('move2863 arrow clicks nudge the actual prompt in all four directions without starting a drag or opening choices '+mode,()=>{
 const h=fixture(),p=h.panel(210,110,mode);h.controller.sync('battle-a');const start=p.getBoundingClientRect();
 const right=movementButton(p,'right');assert.equal(h.event('pointerdown',{target:right}),false);h.event('pointerup',{target:right});assert.equal(h.event('click',{target:right}),true);assert.equal(p.getBoundingClientRect().left,start.left+32);
 h.event('click',{target:movementButton(p,'down')});assert.equal(p.getBoundingClientRect().top,start.top+32);
 h.event('click',{target:movementButton(p,'left')});h.event('click',{target:movementButton(p,'up')});assert.deepEqual(p.getBoundingClientRect(),start);
 assert.equal(p.captured,undefined);assert.equal(p.dataset.nextState,mode);assert.equal(h.event('click',{target:p.compact}),false);
 const prompt=observeNextActionPrompt(null,{owner:'a',checkpoint:1,group:'main',model:nextActionPromptModel({human:true,phase:'main'})});prompt.open=mode==='full';
 const snapshot=structuredClone(prompt);for(const prefix of ['manual','online']){const html=nextActionPromptHTML(prompt,{prefix});assert.equal((html.match(/data-next-move=/g)||[]).length,4);assert.match(html,/aria-label="操作案内を上へ移動"/);}assert.deepEqual(prompt,snapshot);
});
test('move2863 buttons stay within field bounds, survive same-owner redraws, and stale detached controls cannot move a replacement',()=>{
 const h=fixture(),p=h.panel(210,110,'compact');h.controller.sync('battle-a');
 for(let n=0;n<30;n++){h.event('click',{target:movementButton(p,'left')});h.event('click',{target:movementButton(p,'down')});}
 const moved=p.getBoundingClientRect();assert.equal(moved.left,6);assert.equal(moved.bottom,604);
 const next=h.panel(210,110,'compact');h.controller.sync('battle-a');assert.deepEqual(next.getBoundingClientRect(),moved);
 assert.equal(h.event('click',{target:movementButton(p,'up')}),false);assert.deepEqual(next.getBoundingClientRect(),moved);
 for(const direction of ['unknown','constructor'])assert.equal(h.event('click',{target:movementButton(next,direction)}),false);
 h.view.visualViewport.height=420;h.viewportEvents.resize();assert.ok(next.getBoundingClientRect().bottom<=414);
 h.controller.sync('battle-b');assert.equal(next.getBoundingClientRect().left,90);h.controller.dispose();assert.equal(Object.keys(h.listeners).length,0);
});
const nearRect=(a,b)=>{for(const key of ['left','top','width','height'])assert.ok(Math.abs(a[key]-b[key])<1e-6,key);};
const placementStorage=()=>{const values=new Map();return {values,getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};};
test('placement2864 restores positions across battles/reload while separating layout, orientation and compact/full',()=>{
 const storage=placementStorage(),h=fixture({storage});h.panel(210,110,'compact');h.controller.sync('battle-a');const p=h.current();
 h.event('click',{target:movementButton(p,'right')});h.event('click',{target:movementButton(p,'down')});const moved=p.getBoundingClientRect();
 h.panel(210,110,'compact');h.controller.sync('battle-b');nearRect(h.current().getBoundingClientRect(),moved);
 h.setLayout('guide');h.panel(210,110,'compact');h.controller.sync('battle-b');assert.equal(h.current().getBoundingClientRect().left,90);
 h.event('click',{target:movementButton(h.current(),'left')});const guide=h.current().getBoundingClientRect();
 h.setLayout('expanded');h.panel(210,110,'compact');h.controller.sync('battle-b');nearRect(h.current().getBoundingClientRect(),moved);
 h.view.innerWidth=900;h.view.innerHeight=600;h.viewEvents.resize();assert.equal(h.current().getBoundingClientRect().left,90);
 h.view.innerWidth=390;h.view.innerHeight=780;h.viewEvents.resize();nearRect(h.current().getBoundingClientRect(),moved);h.controller.dispose();
 const again=fixture({storage});again.panel(210,110,'compact');again.controller.sync('battle-c');nearRect(again.current().getBoundingClientRect(),moved);
 again.setLayout('guide');again.panel(210,110,'compact');again.controller.sync('battle-c');nearRect(again.current().getBoundingClientRect(),guide);
 again.panel(210,110,'full');again.controller.sync('battle-c');assert.equal(again.current().getBoundingClientRect().left,90);again.controller.dispose();
});
test('placement2864 movement arrows fold locally, remember the setting and do not alter prompt state',()=>{
 const storage=placementStorage(),h=fixture({storage});assert.equal(h.p.movement.hidden,true);assert.equal(h.p.movementToggle.attrs['aria-expanded'],'false');
 h.event('click',{target:h.p.movementToggle});assert.equal(h.p.movement.hidden,false);assert.equal(h.p.movementToggle.attrs['aria-expanded'],'true');
 const next=h.panel();h.controller.sync('battle-b');assert.equal(next.movement.hidden,false);h.event('click',{target:next.movementToggle});assert.equal(next.movement.hidden,true);assert.equal(next.dataset.nextState,'full');h.controller.dispose();
 const again=fixture({storage});assert.equal(again.p.movement.hidden,true);again.controller.dispose();
});
test('placement2864 long press repeats after delay, stops on release and suppresses its release click',()=>{
 const h=fixture();h.panel(210,110,'compact');h.controller.sync('battle-a');const p=h.current();h.event('click',{target:p.movementToggle});
 const arrow=movementButton(p,'down');let released=0;arrow.setPointerCapture=()=>{};arrow.releasePointerCapture=()=>released++;const start=p.getBoundingClientRect().top;
 h.event('pointerdown',{target:arrow});h.advance(399);assert.equal(p.getBoundingClientRect().top,start);h.advance(201);assert.equal(p.getBoundingClientRect().top,start+48);
 h.event('pointerup',{target:arrow});assert.equal(released,1);assert.equal(h.timers.size,0);h.event('click',{target:arrow});assert.equal(p.getBoundingClientRect().top,start+48);h.advance(1000);assert.equal(p.getBoundingClientRect().top,start+48);
 h.event('pointerdown',{target:arrow});h.event('pointerup',{target:arrow});h.event('click',{target:arrow});assert.equal(p.getBoundingClientRect().top,start+80);h.controller.dispose();
});
for(const finish of ['pointercancel','lostpointercapture','blur','visibility','escape','redraw','dispose'])test('placement2864 held movement stops on '+finish,()=>{
 const h=fixture();h.panel(210,110,'compact');h.controller.sync('battle-a');const p=h.current();h.event('click',{target:p.movementToggle});const arrow=movementButton(p,'down');
 h.event('pointerdown',{target:arrow});h.advance(400);
 if(finish==='blur')h.viewEvents.blur();else if(finish==='visibility')h.docEvents.visibilitychange();else if(finish==='escape')h.event('keydown',{target:arrow,key:'Escape'});else if(finish==='redraw'){h.panel(210,110,'compact');h.controller.sync('battle-b');}else if(finish==='dispose')h.controller.dispose();else h.event(finish,{target:arrow});
 const top=h.current().getBoundingClientRect().top;h.advance(3000);assert.equal(h.current().getBoundingClientRect().top,top);assert.equal(h.timers.size,0);h.controller.dispose();
});
