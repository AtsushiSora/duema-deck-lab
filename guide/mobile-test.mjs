// Use only local assets. Do not contact Rakuten or generate ad impressions.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {paths} from './layout.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
const servers=[];
const errors=[];
try{
  const urls=[];
  for(const args of [[],['--ads']]){
    const child=spawn(process.execPath,['tools/server.mjs','--guide',...args],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
    servers.push(child);
    const [data]=await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('Cannot start server')})]);
    urls.push(data.toString().trim().split(' ').at(-1));
  }
  const [origin,preview]=urls;
  for(const width of [320,375,390,1280]){
    const page=await browser.newPage({viewport:{width,height:width===320?568:800},isMobile:width<600,hasTouch:width<600});
    page.setDefaultTimeout(12000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>[origin,preview].includes(new URL(route.request().url()).origin)?route.continue():route.abort());
    const capture=async name=>{
      if(width===390&&process.argv.includes('--screenshots'))await page.screenshot({path:'tmp/launch/'+name+'.png'});
    };
    const fits=async()=>{
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      if(overflow>1)errors.push(width+' '+new URL(page.url()).pathname+' overflow '+overflow);
    };
    for(const url of ['/','/contact/','/privacy/','/about/','/decks/',paths[16],paths[17],paths[18]]){
      const res=await page.goto(origin+url);
      assert.equal(res.status(),200);
      if(url==='/')await capture('guide-home');
      if([paths[16],paths[17]].includes(url))await page.locator('.practice summary').first().click();
      await fits();
    }
    await page.locator('#budget input').last().fill('400');
    await page.locator('[data-example]').last().click();
    assert.match(await page.locator('#budget output').innerText(),/2,305円.*305円/);
    await page.goto(origin+'/cards/?q=DM26RP4-SEC001a');
    await page.locator('#results .tile').first().waitFor();
    await fits();
    await page.locator('#results .tile').first().click();
    assert.match(page.url(),/print=dm26rp4-SEC001a/);
    await page.locator('#copy-number').waitFor();
    assert.equal(await page.locator('#edition').inputValue(),'dm26rp4-SEC001a');
    assert.equal(await page.innerText('#current-print'),'DM26RP4-SEC001A');
    await capture('guide-edition');
    await page.locator('.jump-edition').click();
    await page.waitForURL(url=>url.hash==='#printing');
    assert(await page.locator('#printing').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
    await page.selectOption('#edition','dm26rp4-SPR2');
    assert.equal(await page.innerText('#number'),'DM26RP4-SPR002A');
    assert.match(await page.getAttribute('#official','href'),/SPR002a/);
    await fits();
    await page.goto(origin+'/decks/list/#dm26rp4-SPR2:2,dm26rp4-SEC001a:1');
    const rows=page.locator('#shopping .buy-row');
    await rows.first().waitFor();
    assert.equal(await rows.count(),2);
    const summary=page.locator('.basket h2');
    assert.match(await summary.innerText(),/1種類・3枚/);
    await rows.first().locator('select').selectOption('1');
    await capture('guide-list');
    await page.reload();
    assert.match(await summary.innerText(),/1種類・2枚/);
    await page.locator('[data-reset]').click();
    assert.match(await summary.innerText(),/1種類・3枚/);
    await fits();
    const paused=new Set(JSON.parse(readFileSync(new URL('paused.json',import.meta.url))));
    const rowsWithAds=JSON.parse(readFileSync(process.env.GUIDE_RAKUTEN||new URL('images.private.json',import.meta.url)));
    const id=rowsWithAds.find(row=>!/^S[0-9]+$/.test(row.id)&&row.source.includes('<img ')&&!paused.has(row.id))?.id;
    if(!id){await page.close();console.log('Completed '+width+'px, no eligible ad image');continue}
    const card=JSON.parse(readFileSync(new URL('public/cards.json',import.meta.url))).find(c=>[c.id,...c.prints].includes(id));
    await page.goto(preview+'/cards/'+card.id+'/?print='+id);
    await page.locator('#fallback').waitFor();
    assert.match(await page.getAttribute('#product','href'),/^https:\/\/search\.rakuten\.co\.jp\//);
    await fits();
    await page.close();
    console.log('Completed '+width+'px');
  }
  assert.deepEqual(errors,[]);
}finally{
  servers.forEach(child=>child.kill());
  await browser.close();
}
