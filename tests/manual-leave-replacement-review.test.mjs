import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give,act} from './target-fixture.mjs';
import {newManualUI,manualScreenHTML} from '../dist/manual-ui.js';
const ESCAPE='dmr16s-043',HAND='dm01-027';
const helpers={art:id=>`<span class="test-art" data-card="${id}"></span>`,icon:name=>`<svg data-icon="${name}"></svg>`};
const physical=s=>e.physicalCards(s).map(x=>x.uid).sort();
function play(s,p,id){s.active=p;s.phase='main';give(s,p,'hand',[id]);const x=s.players[p].hand[0];act(s,'play',a=>a.uid===x.uid);return x;}
for(const accept of [false,true])test('Escape replacement UI '+(accept?'accepts shield':'declines')+' during opponent turn',t=>{
 const s=setup(),creature=play(s,0,ESCAPE);play(s,1,HAND);
 act(s,'effect',a=>a.targets?.some(x=>x.uid===creature.uid));
 assert.equal(s.active,1);assert.equal(s.decision.type,'leaveReplace');assert.equal(s.decision.player,0);
 const before=structuredClone(s),ids=physical(s),legal=e.getLegalActions(s),shield=s.players[0].shields[0],count=s.players[0].shields.length;
 const html=manualScreenHTML(s,newManualUI(),{...helpers,practice:true,undoCount:0});
 const buttons=[...html.matchAll(/<button\b[^>]*>/g)].map(x=>x[0]).filter(x=>x.includes('data-action="battle-step"')&&!x.includes('disabled')).map(x=>Number(x.match(/data-index="(\d+)"/)?.[1]));
 for(const action of legal)assert.ok(buttons.includes(action.id),'Missing legal replacement button '+action.kind);
 assert.ok(buttons.every(id=>legal.some(a=>a.id===id)));assert.deepEqual(s,before);
 assert.deepEqual(e.getLegalActions(JSON.parse(JSON.stringify(s))),legal);
 if(accept)act(s,'replaceEscape',a=>a.shield===shield.uid);else act(s,'allowLeave');
 assert.equal(s.players[0].battle.some(x=>x.uid===creature.uid),accept);
 assert.equal(s.players[0].grave.some(x=>x.uid===creature.uid),!accept);
 assert.equal(s.players[0].hand.some(x=>x.uid===shield.uid),accept);
 assert.equal(s.players[0].shields.length,count-(accept?1:0));assert.deepEqual(physical(s),ids);
 t.diagnostic('manual-ui-coverage '+JSON.stringify({seed:accept?'escape-accept':'escape-decline',scenes:1,types:['leaveReplace']}));
});
