import test from 'node:test';import assert from 'node:assert/strict';
import {beginnerArrowPlacement,bindBeginnerArrows} from '../dist/beginner-arrows.js';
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
test('the header payment confirmation remains a pointer target above the tutorial coach',()=>{
 const f=fixture(),baseQuery=f.root.querySelectorAll;f.root.querySelectorAll=q=>q==='.beginner-highlight'?baseQuery(q):[{getBoundingClientRect:()=>rect(0,50,390,150)}];f.target.parentElement=f.root;f.target.box=rect(310,8,75,36);const stop=bindBeginnerArrows(f.root,f.view),arrow=f.root.children[0].children[0];assert.equal(arrow.hidden,false);assert.equal(arrow.dataset.direction,'up');assert.ok(parseFloat(arrow.style.left)<356);stop();
});
