// DOMAIN_PUBLIC points at a local combined build. Never contact ad or production hosts.
import {decklabCode} from './ads.mjs';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const root=resolve(process.env.DOMAIN_PUBLIC);
const origin='https://duema-deck-lab.com';
const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--disable-back-forward-cache']});
async function check(width){
 const mobile=width<600,errors=[],out=[];
 let imageError=false,sold=false;
 const context=await browser.newContext({viewport:{width,height:mobile?740:890},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
 context.setDefaultTimeout(12000);
 context.on('page',tab=>tab.on('pageerror',e=>errors.push(e.message)));
 await context.route('**/*',route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.origin===origin){
   if(sold&&url.pathname==='/guide-prices.json'){
    return route.fulfill({json:{'dm25rp4-050':{url:products['dm25rp4-050'],soldOut:true,time:Date.now()}}});
   }
   const file=resolve(root,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':''));
   if(file.startsWith(root+sep)&&existsSync(file))return route.fulfill({path:file});
   return route.fulfill({status:404,body:''});
  }
  if(request.isNavigationRequest()){
   out.push(url.href);
   return route.fulfill({contentType:'text/html',body:'intercepted'});
  }
  if(!imageError&&url.hostname==='hbb.afl.rakuten.co.jp'&&request.resourceType()==='image')
   return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"/>'});
  return route.abort();
 });
 try{
  const p=await context.newPage();
  const hit=async selector=>mobile?p.locator(selector).first().tap():p.locator(selector).first().click();
  const requested=[];
  p.on('request',req=>requested.push(new URL(req.url()).pathname));
  const home='.home-card[data-view=decks]',list='.home-new-deck',detail='.deck-overview';
  await p.goto(origin+'/');
  await hit(home);
  for(const browserBack of [false,true]){
   await p.locator(list).waitFor();
   assert.equal(await p.locator('.card-guide-link').count(),0);
   await hit('[data-action="view-deck"]');
   await hit('.card-guide-link');
   await p.locator('#quick-product').waitFor();
   if(browserBack)await p.goBack();
   else await hit('.guide-back');
   await p.locator(detail).first().waitFor();
   assert.equal(await p.evaluate(()=>performance.getEntriesByType('navigation')[0].type),'back_forward');
   await hit('.site-back');await p.locator(list).waitFor()
  }
  await p.goBack();
  await p.locator(home).waitFor();
  console.log(width,'list and detail return without BFCache OK');
  await p.goto(origin+'/cards/dm01-101/');
  await p.locator('#quick-product').waitFor();
  const checkAd=async selector=>{
   const link=p.locator(selector);
   assert.equal(await link.textContent(),'楽天市場でこのカードを見る ↗');
   assert.equal(await link.evaluate(el=>{
    const pr=el.previousElementSibling;
    return pr.matches('.product-pr')&&!pr.hidden&&pr.textContent==='PR'&&!el.contains(pr);
   }),true);
   if(await link.isVisible())assert.ok(await link.evaluate(el=>{
    const pr=el.previousElementSibling.getBoundingClientRect(),btn=el.getBoundingClientRect();
    return pr.width>0&&pr.left>=0&&pr.right<=btn.left&&btn.left-pr.right<=10&&pr.top>=btn.top&&pr.bottom<=btn.bottom&&btn.right<=innerWidth+1;
   }));
  };
  await checkAd('#quick-product');
  await checkAd('#product');
  assert.ok(await p.locator('#quick-product').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth));
  const url=origin+'/cards/dm25rp4-050/';
  await p.goto(url);
  const quick=p.locator('#quick-product'),lower=p.locator('#product');
  for(const [i,id] of ['dm25rp4-050','dm26rp4-T010'].entries()){
   await p.selectOption('#edition',id);
   const ad=p.locator('#edition-ad .ad a');
   const href=await ad.getAttribute('href');
   assert.equal(new URL(href).searchParams.get('pc'),products[id]);
   if(process.env.CHECK_DECKLAB_ID==='1')assert.ok(new URL(href).pathname.endsWith('/'+decklabCode),id);
   assert.equal(await quick.innerText(),await lower.textContent());
   await checkAd('#quick-product');
   assert.match(await quick.evaluate(el=>getComputedStyle(el).backgroundColor),/^rgb\(1\d\d, 0, 0\)$/);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   if(i){
    await hit('#read-tabs a[href="#printing"]');
    await lower.waitFor();
    await checkAd('#product');
   }
   assert.equal(out.length,i);
   const [tab]=await Promise.all([context.waitForEvent('page'),hit(i?'#product':'#quick-product')]);
   await tab.waitForLoadState('domcontentloaded');
   assert.equal(out.length,i+1);
   assert.equal(out[i],href);
   await tab.close();
  }
  await p.selectOption('#edition','dm25ex3-057');
  for(const link of [quick,lower]){
   assert.match(decodeURIComponent(await link.getAttribute('href')),/^https:\/\/search\.rakuten\.co\.jp\/.*DM25EX3-057/);
   assert.equal(await link.textContent(),'楽天市場でこのカードを検索 ↗');
   assert.ok(await link.evaluate(el=>el.previousElementSibling.hidden));
  }
  await p.selectOption('#edition','dm25rp4-050');
  await checkAd('#quick-product');
  await checkAd('#product');
  await p.goto(url);
  await p.locator('#quick-product').waitFor();
  assert.equal(await p.locator('#product:visible').count(),0);
  if(mobile)assert.equal(await p.locator('.card-media #quick-product:visible').count(),1);
  await hit('.edition-pair');
  await p.locator('#comparison .list-photo.loaded').nth(1).waitFor();
  assert.equal(await p.locator('#comparison .list-photo.loaded').count(),2);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await p.evaluate(()=>localStorage.setItem('guide.collection.v1',JSON.stringify({'dm25rp4-050':2})));
  await p.goto(origin+'/decks/list/#dm25rp4-050:2,dm26rp4-T010:1');
  const row=p.locator('.buy-row:visible');
  await row.locator('.list-photo').first().scrollIntoViewIfNeeded();
  await row.locator('.list-photo.loaded').first().waitFor();
  assert.equal(await row.count(),1);
  assert.equal(await row.getAttribute('data-id'),'dm26rp4-T010');
  assert.match(await p.innerText('.basket h2'),/不足 1種類・1枚/);
  const listing=await row.locator('.list-photo a').getAttribute('href');
  assert.equal(new URL(listing).searchParams.get('pc'),products['dm26rp4-T010']);
  const [store]=await Promise.all([context.waitForEvent('page'),hit('.buy-row:visible .store-link')]);
  await store.waitForLoadState('domcontentloaded');
  assert.equal(out[2],listing);
  await store.close();
  await row.locator('select').selectOption('1');
  await p.locator('.basket h2').filter({hasText:'そろいました'}).waitFor();
  assert.equal(await row.count(),0);
  await p.getByLabel('不足のみ表示').uncheck();
  assert.equal(await row.count(),2);
  assert.equal(await p.locator('.buy-row .store-link:visible').count(),0);
  await p.goto(origin+'/decks/beginner/');
  await p.goto(origin+'/guide/');
  await p.locator('#deck-recent summary').waitFor();
  assert.equal(await p.locator('#deck-recent .deck-continue').getAttribute('href'),'/decks/beginner/');
  assert.equal(await p.locator('.digest>a').count(),2);
  assert.equal(await p.locator('.release-strip[href^="/cards/"]').count(),1);
  assert.equal(await p.locator('.lineup-card').count(),3);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.goto(origin+'/guides/');
  assert.equal(await p.locator('.retail .store-link').count(),2);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  sold=true;
  await p.goto(url);
  await p.locator('.edition-pair').filter({hasText:'別の収録番号'}).waitFor();
  assert.match(await quick.getAttribute('href'),/search.rakuten/);
  assert.equal(await p.inputValue('#edition'),'dm25rp4-050');
  await hit('.edition-pair');
  await p.locator('#printing .other-prints[open]').waitFor();
  await hit('.other-prints button');
  assert.equal(await p.inputValue('#edition'),'dm26rp4-T010');
  assert.equal(await lower.getAttribute('href'),products['dm26rp4-T010']);
  assert.equal(out.length,3);
  sold=false;
  imageError=true;
  await p.goto(url);
  await p.locator('#fallback:not([hidden])').waitFor({state:'attached'});
  assert.match(decodeURIComponent(await quick.getAttribute('href')),/search\.rakuten.*DM25RP4-050/);
  assert.equal(await quick.getAttribute('href'),await lower.getAttribute('href'));
  assert.equal(await p.locator('.product-pr:not([hidden])').count(),0);
  assert.equal(out.length,3);
  imageError=false;
  await p.goto(origin+'/guides/');
  const shelf=p.locator('.shelf [data-sku]').first();
  await shelf.locator('.supply-pr').waitFor();
  const signed=await shelf.locator('.ad a').getAttribute('href');
  assert.equal(new URL(signed).searchParams.get('pc'),await shelf.locator('.store-link').getAttribute('href'));
  const [shop]=await Promise.all([context.waitForEvent('page'),hit('.shelf [data-sku] .store-link')]);
  await shop.waitForLoadState('domcontentloaded');
  assert.deepEqual(out.slice(3),[signed]);
  await shop.close();
  requested.length=0;
  await p.goto(origin+'/cards/');
  await p.locator('form.quick-query').waitFor({state:'attached'});
  assert.equal(requested.some(path=>['/shopping.js','/options.js','/cards.json.gz','/cards.json'].includes(path)),false);
  if(await p.locator('meta[name="decklab-activity"]').count()){
    await p.route('**/api/highlights',r=>r.fulfill({json:{
      until:new Date(Date.now()-15*3600000).toISOString().slice(0,10),groups:{
        card:[{name:'確認用1',href:'/cards/dm01-100/'},{name:'確認用2',href:'/cards/dm01-101/'},{name:'外部',href:'//example.org/'}],
        recipe:[{name:'1件では表示しない',href:'/decks/beginner/'}]}}}));
    await p.evaluate(()=>localStorage.setItem('guide.seenEditions.v1','["previous"]'));
    await p.goto(origin+'/guide/');
    await p.locator('.lineups').first().scrollIntoViewIfNeeded();
    await p.locator('#lab-picks').waitFor();
    assert.equal(await p.locator('.rank-groups a').count(),2);
    assert.equal(await p.locator('.new-badge').count(),3);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await p.route('**/guide-prices.json',r=>r.fulfill({json:{'dm25rp4-050':{price:350,previous:420,url:products['dm25rp4-050'],soldOut:false,time:Date.now()}}}));
  await p.goto(url);
  await p.locator('.offer-status').filter({hasText:'350円'}).waitFor();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await hit('#read-tabs a[href="#printing"]');
  await hit('.other-prints summary');
  assert.equal(new URL(await p.locator('.print-choice a').first().getAttribute('href'),origin).searchParams.get('pair'),'dm25rp4-050,dm26rp4-T010');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await p.goto(origin+'/decks/collections/');
  assert.equal(await p.locator('.explore h3').count(),8);
  assert.ok(await p.locator('.explore a[href^="/decks/practice/"]').count()>1);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const winner=await p.locator('.explore a[href^="/decks/winners/"]').first().getAttribute('href');
  for(const path of [winner,'/cards/dm26rp4/']){
    await p.goto(origin+path);
    await p.locator('.share-story summary').click();
    await p.locator('[data-post-copy]').waitFor();
    const intent=new URL(await p.locator('.share-story a').first().getAttribute('href'));
    const destination=new URL(intent.searchParams.get('url'));
    assert.equal(destination.pathname,path);
    assert.match(destination.searchParams.get('dlx'),/^\d{8}-deck-[0-9a-f]{8}$/);
    const download=p.waitForEvent('download');
    await p.locator('[data-post-image]').click();
    const image=await download;
    assert.equal(readFileSync(await image.path()).readUInt32BE(16),1200);
    await image.delete();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);
  console.log(width,'guide, edition comparison, shortage list, original links, sold-out and image failure OK');
 }finally{await context.close()}
}
try{for(const w of [375,1366,320])await check(w)}finally{await browser.close()}
