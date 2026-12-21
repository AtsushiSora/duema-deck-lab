// Minimal DOM for the in-place replay controls used in the app VM tests.
export function replayControls(){
 const badge={},summary={},position={},handlers={};
 const range={addEventListener(type,fn){handlers[type]=fn;},setAttribute(name,value){this[name]=value;}};
 const row=()=>({
  classList:{add(){},remove(){}},setAttribute(name,value){this[name]=value;},removeAttribute(name){delete this[name];},
  getBoundingClientRect:()=>({top:0,bottom:20})
 });
 const buttons=new Map();
 const controls={
  querySelector(key){
   if(!buttons.has(key))buttons.set(key,{dataset:{},setAttribute(){}});
   return buttons.get(key);
  },
  querySelectorAll:()=>[],addEventListener(type,fn){handlers[type]=fn;}
 };
 const fields={
  '#replay-controls':controls,
  '#replay-list':{children:[row(),row()],getBoundingClientRect:()=>({top:0,bottom:100})},
  '#replay-range':range,
  '#replay-focus':{querySelector:key=>({'.badge':badge,strong:summary,'.small':position})[key]}
 };
 return {fields,range,summary,seek(index){range.valueAsNumber=index;handlers.input();}};
}
