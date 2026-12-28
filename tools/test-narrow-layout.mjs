// Run only against the loopback server with a fresh profile and no external requests.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {DISPLAY_PREFERENCES_KEY} from '../dist/display-preferences.js';

const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await (process.argv.includes('--webkit')?webkit.launch():chromium.launch({channel:'chrome'}));
const site=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
try{
 const [line]=await once(site.stdout,'data'),origin=line.toString().trim().split(' ').at(-1);
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(10000);
 await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({textSize:'largest'})),DISPLAY_PREFERENCES_KEY);
 await page.goto(origin);
 const click=selector=>page.locator(selector+':visible').first().click();
 async function check(selector){
  await page.locator(selector).first().waitFor();
  const failures=await page.evaluate(async()=>{
   await document.fonts.ready;
   const issues=[];
   if(document.documentElement.dataset.textSize!=='largest')issues.push('expected largest text');
   if(document.documentElement.scrollWidth>320)issues.push('document exceeds 320px');
   const selectors=['.home-card-copy','.home-card-copy small','.home-card-copy strong','.quick-duel button',
    '.home-deck-heading','.deck-content-options','.deck-content-options .tabs','.editor-layout .stepper',
    '.summary-count-row','.deck-edit-heading'];
   for(const el of document.querySelectorAll(selectors.join(','))){
    if(!el.offsetWidth)continue;
    const box=el.getBoundingClientRect();
    if(box.left<0||box.right>320||el.scrollWidth>el.clientWidth+1)issues.push(el.className||el.tagName);
   }
   return issues;
  });
  assert.deepEqual(failures,[],selector);
 }
 await check('.dashboard-grid');
 await click('.dashboard-grid [data-view="duel"]');
 await check('.quick-duel [data-action="quick-play"]');
 await click('.site-header [data-view="home"]');
 await click('.dashboard-grid [data-view="decks"]');
 await check('.home-deck-heading');
 await click('.home-deck-actions [data-action="view-deck"]');
 await check('.deck-content-options');
 await click('[data-action="deck-display"][data-display="list"]');
 await check('.deck-content-cards.is-list');
 await click('.site-back');
 await click('.home-deck-actions [data-action="edit"]');
 await check('.editor-layout');
 await click('[data-action="deck-display"][data-display="grid"]');
 await check('.is-grid .deck-content-edit');
 for(const tab of ['cards','support','photo']){
  await click('.editor-method-tabs [data-tab="'+tab+'"]');
  await check('.editor-method-tabs .active[data-tab="'+tab+'"]');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS 320px largest text: home, duel, decks, list/grid and editor tabs');
}finally{site.kill();await browser.close()}
