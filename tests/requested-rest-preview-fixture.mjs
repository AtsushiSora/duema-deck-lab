export{verifyBatch,pick,finish,nextTurn}from'./target10000-fixture.mjs';
export{e,board,add,give,act,legal,restore,physical,has,online}from'./duelist-family-fixture.mjs';
import{board,give,act}from'./duelist-family-fixture.mjs';
export const N='dm01-108',L='dm01-076',W='dm01-083',D='dm01-054',F='dm01-097';
export function ready(p=0){const s=board(p);for(const q of[0,1]){give(s,q,'battle',[]);give(s,q,'grave',[]);give(s,q,'mana',[N,L,W,D,F]);}return s;}
export function task(s,p,defs){s.phase='main';(s.extTasks??=[]).push(...defs.map(d=>({...d,op:'g34_'+d.op,p,source:N})));act(s,'toAttack');}
export function start(s,p){s.active=1-p;s.phase='attack';act(s,'endTurn');}
export const vals=s=>(s.decision?.choices||[]).map(c=>c.value?.uid??c.value);
