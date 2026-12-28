// Load only local deployment assets. No external messages, analytics or real rooms.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const root=resolve(process.env.DOMAIN_PUBLIC);
const origin='https://duema-deck-lab.com';
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
try{
 for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:width<600?760:920},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
  const events=[],errors=[];
  await context.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==origin)return route.abort();
   if(u.pathname==='/api/activity'){
    events.push(req.postDataJSON());return route.fulfill({status:204});
   }
   const file=resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
   if(!file.startsWith(root+sep)||!existsSync(file))return route.fulfill({status:404,body:''});
   // The compact board hides both names. Expose just the deck labels in this isolated fixture.
   if(u.pathname==='/app.js')return route.fulfill({contentType:'application/javascript',body:readFileSync(file,'utf8')+'\nglobalThis.fixtureDecks=()=>battle?.decks.map(d=>d.name);'});
   return route.fulfill({path:file});
  });
  const p=await context.newPage();
  p.setDefaultTimeout(13000);
  p.on('pageerror',e=>errors.push(e.message));
  const click=selector=>p.locator(selector).first().click();
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+new URL(p.url()).pathname);
  const battle=async()=>{
   await p.locator('.manual-topbar').first().waitFor({state:'attached'});
   await fits();
  };
  try{
   await p.goto(origin+'/');
   const quick='[data-action=quick-play]';
   await p.locator(quick).waitFor();
   await fits();assert.equal(events.length,0);
   if(width===390){
    await click('[data-action=activity-info]');await click('[data-action=activity-toggle]');
    await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
    assert.equal(events[0].mode,'visit');
    await click('[data-action=activity-info]');await click('[data-action=activity-toggle]');
   }
   const picture=await p.evaluate(async()=>{
    const {resultImage,resultFields}=await import('/result-share.js');
    const img=new Image();
    img.src=resultImage(resultFields({streak:12}));
    await img.decode();
    return [img.naturalWidth,img.naturalHeight];
   });
   assert.deepEqual(picture,[1200,630]);
   await click(quick);await battle();
   await p.goto(origin+'/guide/');
   const fast=p.locator('a[href="/#quick-cpu"]').first();
   assert.equal(await fast.count(),1);
   await p.goto(new URL(await fast.getAttribute('href'),origin).href);await battle();
   assert.equal(new URL(p.url()).hash,'');
   for(const path of ['/cards/dm26rp4/','/decks/meta/jokers/','/decks/beginner/','/decks/budget/']){
    await p.goto(origin+path);await fits();
    const launch=p.locator('a[href*="#play="]').first();
    const archive=launch.locator('xpath=ancestor::details[1]');
    if(await archive.count())await archive.locator('summary').first().click();
    await launch.click();await battle();
    if(path.includes('/meta/'))assert.deepEqual(await p.evaluate(()=>globalThis.fixtureDecks()),['赤零ジョーカーズ','創世竜系']);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'px, direct CPU plus four guide paths passed');
  }catch(err){
   console.error(width,new URL(p.url()).pathname,errors,(await p.locator('body').innerText()).slice(0,200),(await p.locator('#toast').textContent().catch(()=>''))?.slice(0,100));throw err;
  }finally{await context.close()}
 }
}finally{await browser.close()}
