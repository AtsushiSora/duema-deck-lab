import test from 'node:test';
import assert from 'node:assert/strict';
import {PROMPT_PLACEMENT_KEY,readPromptPlacement,savePromptPlacement,promptPlacementSlot} from '../dist/battle-prompt-placement.js';
test('placement2864 preferences accept only normalized device placements and survive corrupt/blocked storage',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},prefs={version:1,expanded:true,positions:{'guide:portrait:compact':{x:.3,y:.8},'expanded:landscape:full':{x:.7,y:.4}}};
 assert.equal(savePromptPlacement(storage,prefs),true);assert.deepEqual(readPromptPlacement(storage),prefs);assert.equal([...values.keys()][0],PROMPT_PLACEMENT_KEY);
 values.set(PROMPT_PLACEMENT_KEY,JSON.stringify({version:1,expanded:'yes',positions:{'guide:portrait:compact':{x:2,y:.5},'expanded:landscape:full':{x:.5,y:-1},unexpected:{x:.5,y:.5},'tabletop:portrait:full':{x:.5,y:.4,cardId:'not retained'}}}));
 assert.deepEqual(readPromptPlacement(storage),{version:1,expanded:false,positions:{'tabletop:portrait:full':{x:.5,y:.4}}});
 values.set(PROMPT_PLACEMENT_KEY,'bad json');assert.deepEqual(readPromptPlacement(storage),{version:1,positions:{},expanded:false});
 const denied={getItem(){throw Error('denied');},setItem(){throw Error('full');}};assert.doesNotThrow(()=>readPromptPlacement(denied));assert.equal(savePromptPlacement(denied,prefs),false);
});
test('placement2864 layout and orientation slots distinguish all three views and compact/full modes',()=>{
 for(const layout of ['guide','tabletop','expanded'])for(const landscape of [true,false])for(const mode of ['full','compact']){
  const root={ownerDocument:{body:{classList:{contains:x=>x===layout+'-playing'}}}},view={matchMedia:q=>{assert.equal(q,'(orientation: landscape)');return {matches:landscape};}};
  assert.equal(promptPlacementSlot(root,view,mode),layout+':'+(landscape?'landscape':'portrait')+':'+mode);
 }
});
