import assert from'node:assert/strict';
import {e,board,add,give,N,act,legal,physical,restore,has,online,room} from'./duelist-family-fixture.mjs';
import {pick} from'./target10000-fixture.mjs';
export {e,board,add,give,N,act,legal,physical,restore,has,online,room,pick};
export const SILVER='dmd34-001',JET='dmd34-003',KUSHI='dmd34-008',DOGI_SPELL='dmd34-004',HULCUS='dm01-080';
export const isRoll=s=>s.decision?.task?.op==='g34_GachaRoll2740';
export function play(s,id){const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}
export function consent(s,yes=true){assert.equal(s.decision?.task?.op,'g34_GachaConsent2740');pick(s,yes);}
export function roll(s,face){assert.ok(isRoll(s));e.setRandomSource(()=> (face-.5)/6);try{pick(s,true);}finally{e.setRandomSource(null);}}
export function done(s){for(let i=0;s.decision;i++){assert.ok(i<150);e.step(s,e.chooseAI(s));}}
export function acceptAndRoll(s,face){consent(s);roll(s,face);}
