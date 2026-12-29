// Serve only the local app. Stub external images and do not send activity or credentials.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve,sep} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const root=resolve('dist'),origin='https://duema-deck-lab.com';
const browser=await (process.argv.includes('--webkit')?webkit.launch():chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'}));
try{
 for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:width===320?570:840},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
  await ctx.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!==origin){
    if(width===320&&route.request().resourceType()==='image'&&route.request().headers().origin)return route.abort();
    if(route.request().resourceType()==='image')return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="250" height="350"><rect width="250" height="350" fill="teal"/></svg>'});
    return route.abort();
   }
   if(u.pathname.startsWith('/api/'))return route.fulfill({status:204});
   const file=resolve(root,'.'+decodeURIComponent(u.pathname==='/game-cards.json'?'/cards.json':u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
   if(!file.startsWith(root+sep)||!existsSync(file))return route.fulfill({status:404});
   return route.fulfill({path:file});
  });
  let p=await ctx.newPage();const errors=[];
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message.slice(0,180));});
  const click=s=>p.locator(s).first().click(),open=async()=>{
   await p.waitForSelector('.home-card[data-view=account], [data-action=profile-edit]');
   if(!await p.locator('[data-action=profile-edit]').count())await click('.home-card[data-view=account]');
   await click('[data-action=profile-edit]');
   await p.waitForSelector('.avatar-grid');
  };
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#dialog, .dialog-content, .lab-style, .avatar-preview, .avatar-grid, .avatar-frames')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>[x.className,x.clientWidth,x.scrollWidth])),[]);
  await p.goto(origin+'/');
  await click('.home-card[data-view=account]');
  await click('[data-action=nickname-edit]');
  await p.fill('#nickname','<test>');
  await click('#nickname-form button');
  assert.ok(await p.locator('#nickname-error').textContent());
  await p.fill('#nickname','デッキラボマスター１２３');
  await click('#nickname-form button');
  await p.waitForSelector('#dialog',{state:'hidden'});
  assert.equal(await p.locator('[data-nickname]').textContent(),'デッキラボマスター123');
  await fits();
  await open();await fits();
  assert.equal(await p.locator('.avatar-grid button').count(),12);
  await click('[data-action=profile-section][data-id=frames]');await fits();
  assert.ok(await p.locator('#dialog [data-id=rainbow]').isDisabled());
  assert.ok(await p.locator('#dialog [data-id=platinum]').isVisible());
  await click('[data-action=profile-section][data-id=icons]');
  await click('[data-action=profile-page]:enabled');
  await p.fill('#avatar-query','ぶれいず');
  await p.selectOption('#avatar-civ',{label:'火'});
  await click('.avatar-grid [data-id=dm01-100]');
  await p.waitForSelector('.avatar-preview .image-loaded');
  await p.locator('[data-avatar-range=zoom]').press('ArrowRight');
  await p.locator('[data-avatar-range=x]').press('ArrowLeft');
  await fits();await click('[data-action=profile-apply]');
  await p.waitForSelector('#dialog',{state:'hidden'});
  await click('[data-action=share-player]');
  await p.waitForSelector('#result-preview');
  assert.match(await p.locator('#result-preview').getAttribute('src'),/^data:image\/png/);
  const previewText=await p.locator('#dialog').innerText();
  assert.equal(previewText.includes('標準アイコン'),width===320,previewText);
  const targets=await p.locator('#dialog a[target="_blank"]').evaluateAll(links=>links.map(a=>decodeURIComponent(a.href)));
  assert.equal(targets.length,2);
  for(const url of targets){
   assert.match(url,/デッキラボマスター123/);assert.match(url,/#quick-cpu/);
   assert.doesNotMatch(url,/room=|userId|token|email|@/);
  }
  await fits();
  await p.close();p=await ctx.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/');await open();
  assert.equal(await p.locator('[data-avatar-range=zoom]').inputValue(),'151');
  assert.equal(await p.locator('[data-avatar-range=x]').inputValue(),'49');
  await click('[data-action=profile-reset]');await click('[data-action=profile-apply]');
  assert.equal(await p.locator('.lab-id .official-card').count(),0);
  assert.equal(await p.locator('[data-nickname]').textContent(),'デッキラボマスター123');
  await fits();
  assert.deepEqual(errors,[]);await ctx.close();console.log(width,'OK');
 }
}finally{await browser.close()}
