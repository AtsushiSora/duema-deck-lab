// Exercise the actual session restore and replay UI. All external requests are blocked.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {PRESETS} from '../dist/decks.js';
import {setCards,runGame,ENGINE_VERSION} from '../dist/engine.js';
import {saveUpdateResume,UPDATE_RESUME_KEY} from '../dist/app-updates.js';
import {displayTurn} from '../dist/turn-count.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
setCards(JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url))).cards);
const decks=PRESETS.slice(0,2);
const state=runGame(decks,{seed:1313,first:0});
const logs=state.log,last=logs.length-1;
assert(last>12&&logs.some(e=>e.type==='break'));
const service=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
try{
 const [data]=await once(service.stdout,'data');
 const origin=data.toString().trim().split(' ').at(-1);
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
  try{
   for(const [width,mode] of [[375,'manual'],[320,'spectator'],[1280,'auto']]){
    const page=await browser.newPage({viewport:{width,height:width<600?667:880},isMobile:width<600,hasTouch:width<600});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
    const auto=mode==='auto',spectator=mode==='spectator',saved={};
    // The spectator replay must not show private draw messages.
    const observed=spectator?structuredClone(state):state;
    if(spectator)observed.log.find(e=>e.type==='draw').text='非公開テスト用の名前を1枚引いた';
    saveUpdateResume({setItem:(k,v)=>saved[k]=v,getItem:k=>saved[k]},{
     engineVersion:ENGINE_VERSION,mode,view:auto?'replay':'manual',
     battle:auto?null:{decks,state:observed,spectator,recorded:true},
     replayData:auto?{state,title:'テスト対戦',fromRun:'test'}:null
    });
    await page.addInitScript(({key,value})=>sessionStorage.setItem(key,value),{key:UPDATE_RESUME_KEY,value:saved[UPDATE_RESUME_KEY]});
    await page.goto(origin+'/');
    if(!auto)await page.locator('[data-action="manual-replay"]').first().click();
    const range=page.locator('#replay-range');
    await range.waitFor();
    const play=page.locator('[data-action="replay-play"]');
    const step=page.locator('[data-action="replay-step"][data-delta="1"]');
    const position=async n=>{
     assert.equal(await range.inputValue(),String(n));
     assert.equal(await page.locator('.replay-event.highlight').getAttribute('data-index'),String(n));
     assert.equal(await page.locator('#replay-focus .badge').innerText(),'T'+displayTurn(logs[n]));
     assert.equal(await page.locator('#replay-focus .small').innerText(),(n+1)+' / '+logs.length);
    };
    const back=page.locator('.page-head [data-action="nav"]');
    for(const control of [page.locator('.site-back'),back])assert.equal(await control.getAttribute('data-view'),auto?'analysis':'manual');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await position(0);
    if(spectator)assert(!(await page.locator('#replay-list').innerText()).includes('非公開テスト用の名前'));
    await range.scrollIntoViewIfNeeded();
    const {x,y,width:w,height:h}=await range.boundingBox();
    const move=f=>page.mouse.move(x+w*f,y+h/2,{steps:10});
    await page.mouse.move(x+8,y+h/2);
    await page.mouse.down();
    await move(.8);
    assert(Number(await range.inputValue())>last*.65);
    await move(.3);
    assert(Number(await range.inputValue())<last*.45);
    await page.mouse.up();
    await range.focus();
    await page.keyboard.press('Home');
    const initial=await range.elementHandle();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await position(2);
    assert(await initial.evaluate(el=>el===document.activeElement));
    const next=logs.findIndex(e=>displayTurn(e)!==displayTurn(logs[0]));
    await page.locator('[data-turn="1"]').click();
    await position(next);
    await page.locator('[data-turn="-1"]').click();
    await position(0);
    await page.locator('[data-action="replay-highlight"]').click();
    await position(logs.findIndex(e=>e.type==='break'));
    await page.locator('.replay-event').first().click();
    await play.click();
    await page.waitForFunction(()=>document.getElementById('replay-range').valueAsNumber>0);
    await step.click();
    assert.equal(await play.getAttribute('aria-label'),'再生');
    const paused=await range.inputValue();
    await page.waitForTimeout(780);
    await position(Number(paused));
    await play.click();
    await range.focus();
    await page.keyboard.press('End');
    await position(last);
    assert.equal(await play.getAttribute('aria-label'),'再生');
    assert(await step.isDisabled());
    assert(await page.locator('[data-turn="1"]').isDisabled());
    assert(await page.locator('[data-action="replay-highlight"]').isDisabled());
    assert(await initial.evaluate(el=>el.isConnected));
    await page.keyboard.press('ArrowLeft');
    await play.click();
    await page.waitForFunction(()=>document.getElementById('replay-range').value===document.getElementById('replay-range').max);
    assert.equal(await play.getAttribute('aria-label'),'再生');
    await play.click();
    await position(0);
    if(!auto){
     await (spectator?page.locator('.site-back'):back).click();
     await page.locator('[data-action="manual-replay"]').first().waitFor();
     await page.locator('[data-action="manual-replay"]').first().click();
     await position(0);
     assert.equal(await play.getAttribute('aria-label'),'再生');
    }else await play.click();
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(engine.name(),width,mode,logs.length,'events');
   }
  }finally{await browser.close()}
 }
}finally{service.kill()}
