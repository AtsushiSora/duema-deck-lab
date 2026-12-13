import test from 'node:test';import assert from 'node:assert/strict';
import {beginnerArrowPlacement,beginnerCaptionPlacement,bindBeginnerArrows} from '../dist/beginner-arrows.js';
const rect=(left,top,width=70,height=90)=>({left,top,right:left+width,bottom:top+height,width,height});
test('tutorial arrows point at the target edge and stay inside the visible viewport',()=>{
 const bounds={left:0,top:100,right:390,bottom:780};
 for(const r of[rect(10,300),rect(350,300),rect(-30,300),rect(10,110),rect(10,730)]){const p=beginnerArrowPlacement(r,bounds);assert.ok(p);assert.ok(p.x>=bounds.left&&p.x+34<=bounds.right);assert.ok(p.y>=bounds.top&&p.y+34<=bounds.bottom);if(p.direction==='down')assert.equal(p.y+34,Math.max(r.top,bounds.top)+3);}
 assert.equal(beginnerArrowPlacement(rect(400,300),bounds),null);assert.equal(beginnerArrowPlacement(rect(10,800),bounds),null);assert.equal(beginnerArrowPlacement(rect(5,50,8,100),bounds),null);
});
function fixture(){
 const listeners=new Map(),frames=new Map(),observed=[];let id=0;const element=()=>({style:{},dataset:{},children:[],hidden:false,setAttribute(k,v){this[k]=v;},append(el){this.children.push(el);el.parentElement=this;},remove(){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);}});
 const root=element(),clip={parentElement:root,css:{overflowX:'auto'},getBoundingClientRect:()=>rect(0,600,390,150)},target={parentElement:clip,css:{visibility:'visible'},box:rect(20,610),getBoundingClientRect(){return this.box;}};
 root.ownerDocument={createElement:element};root.querySelectorAll=q=>q==='.beginner-highlight'?[target]:[];root.addEventListener=(n,f)=>listeners.set('root:'+n,f);root.removeEventListener=n=>listeners.delete('root:'+n);
 const view={innerWidth:390,innerHeight:780,getComputedStyle:el=>el.css||{},requestAnimationFrame:f=>{frames.set(++id,f);return id;},cancelAnimationFrame:i=>frames.delete(i),addEventListener:(n,f)=>listeners.set('view:'+n,f),removeEventListener:n=>listeners.delete('view:'+n),ResizeObserver:class{observe(el){observed.push(el);}disconnect(){observed.length=0;}}};
 return{root,target,view,listeners,frames,observed,flush(){const fs=[...frames.values()];frames.clear();fs.forEach(f=>f());}};
}
test('arrows track scrolled cards without intercepting input, altering target controls or accumulating listeners',()=>{
 const f=fixture(),original={...f.target},stop=bindBeginnerArrows(f.root,f.view),layer=f.root.children[0],arrow=layer.children[0];assert.equal(layer['aria-hidden'],'true');assert.equal(arrow.hidden,false);assert.equal(arrow.dataset.direction,'down');const old=arrow.style.left;
 f.target.box=rect(100,610);f.listeners.get('root:scroll')();f.listeners.get('view:resize')();assert.equal(f.frames.size,1);f.flush();assert.notEqual(arrow.style.left,old);assert.equal(f.target.css,original.css);assert.equal(f.target.parentElement,original.parentElement);
 f.target.box=rect(420,610);f.listeners.get('root:scroll')();f.flush();assert.equal(arrow.hidden,true);
 f.target.box=rect(20,610);f.listeners.get('root:scroll')();const stale=[...f.frames.values()][0];stop();stale();assert.equal(f.root.children.length,0);assert.equal(f.listeners.size,0);assert.equal(f.frames.size,0);assert.equal(f.observed.length,0);
});
test('arrows remain absent for hidden choices and after leaving a tutorial hint',()=>{
 const f=fixture();f.target.css.visibility='hidden';const stop=bindBeginnerArrows(f.root,f.view);assert.equal(f.root.children[0].children[0].hidden,true);stop();f.root.querySelectorAll=()=>[];const none=bindBeginnerArrows(f.root,f.view);assert.equal(f.root.children.length,0);none();assert.equal(f.listeners.size,0);
});
test('a card behind the inspector or another overlay is never marked as an available tap target',()=>{
 const f=fixture(),overlay={};f.root.ownerDocument.elementFromPoint=()=>overlay;const stop=bindBeginnerArrows(f.root,f.view);assert.equal(f.root.children[0].children[0].hidden,true);
 f.root.ownerDocument.elementFromPoint=()=>f.target;f.listeners.get('view:resize')();f.flush();assert.equal(f.root.children[0].children[0].hidden,false);stop();
});
test('desktop hand pointers pass through display contents wrappers but respect real clipping boxes',()=>{
 const f=fixture(),clip=f.target.parentElement,wrapper={parentElement:f.root,css:{display:'contents',overflowX:'hidden',overflowY:'hidden'},getBoundingClientRect:()=>rect(0,0,0,0)};
 clip.parentElement=wrapper;f.root.ownerDocument.elementFromPoint=()=>f.target;
 const stop=bindBeginnerArrows(f.root,f.view),layer=f.root.children[0];assert.equal(layer.children[0].hidden,false);assert.equal(layer.children[1].hidden,false);
 wrapper.css.display='block';f.listeners.get('view:resize')();f.flush();assert.equal(layer.children[0].hidden,true);assert.equal(layer.children[1].hidden,true);stop();
});
test('the header payment confirmation remains a pointer target above the tutorial coach',()=>{
 const f=fixture(),baseQuery=f.root.querySelectorAll;f.root.querySelectorAll=q=>q==='.beginner-highlight'?baseQuery(q):[{getBoundingClientRect:()=>rect(0,50,390,150)}];f.target.parentElement=f.root;f.target.box=rect(310,8,75,36);const stop=bindBeginnerArrows(f.root,f.view),arrow=f.root.children[0].children[0];assert.equal(arrow.hidden,false);assert.equal(arrow.dataset.direction,'up');assert.ok(parseFloat(arrow.style.left)<356);stop();
});
test('explanations remain in the viewport and avoid the target and instruction panel when room is available',()=>{
 const bounds={left:0,top:0,right:390,bottom:780},target=rect(20,650),coach=rect(0,50,390,100),pos=beginnerCaptionPlacement({x:38,y:619,direction:'down'},bounds,{width:172,height:50},[target,coach]);assert.ok(pos.x>=0&&pos.x+172<=390&&pos.y>=0&&pos.y+50<=780);assert.ok(pos.y+50<=target.top||pos.x>=target.right||pos.x+172<=target.left);assert.ok(pos.y>=coach.bottom||pos.y+50<=coach.top);
 const header=beginnerCaptionPlacement({x:330,y:38,direction:'up'},bounds,{width:172,height:50},[rect(0,0,390,50),coach]);assert.ok(header.y>=coach.bottom);
 const mana=[rect(7,607,45,63),rect(57,607,45,63)],hand=rect(9,712,45,63),near=beginnerCaptionPlacement({x:14.5,y:681,direction:'down'},bounds,{width:172,height:52},[...mana,hand,rect(14.5,681,34,34)]);
 for(const r of [...mana,hand])assert.ok(near.x+172<=r.left||near.x>=r.right||near.y+52<=r.top||near.y>=r.bottom,'other cards stay visible');
 const compact=beginnerCaptionPlacement({x:29,y:640,direction:'down'},bounds,{width:142,height:53},[rect(10,560,78,104),rect(96,567,66,90),rect(165,567,66,90),rect(9,674,74,102),rect(29,640,34,34)]);assert.ok(compact.y>620,'normal-layout caption stays beside the hand pointer instead of above the mana lane');
});
test('nearby explanations use literal text, follow the arrow and disappear with their target',()=>{
 const f=fixture();f.target.dataset={beginnerCaption:'<img onerror=bad>\nこの手札をタップ'};const stop=bindBeginnerArrows(f.root,f.view),caption=f.root.children[0].children[1];assert.equal(caption.textContent,f.target.dataset.beginnerCaption);assert.equal(caption.hidden,false);assert.equal(caption.innerHTML,undefined);assert.ok(caption.style.left.endsWith('px'));
 f.target.box=rect(420,610);f.listeners.get('root:scroll')();f.flush();assert.equal(caption.hidden,true);stop();
});
test('closing the initial lesson dialog reveals pointers without a hint click or resizing the screen',()=>{
 const f=fixture(),dialog={};let modalChanged,detached=false;f.root.ownerDocument.querySelectorAll=()=>[dialog];f.root.ownerDocument.elementFromPoint=()=>dialog;
 f.view.MutationObserver=class{constructor(fn){modalChanged=fn;}observe(el,options){assert.equal(el,dialog);assert.deepEqual(options.attributeFilter,['open']);}disconnect(){detached=true;}};
 const stop=bindBeginnerArrows(f.root,f.view),layer=f.root.children[0];f.flush();assert.equal(layer.children[0].hidden,true);f.root.ownerDocument.elementFromPoint=()=>f.target;modalChanged();f.flush();assert.equal(layer.children[0].hidden,false);assert.equal(layer.children[1].hidden,false);stop();assert.equal(detached,true);
});
