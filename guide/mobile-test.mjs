// Use only local assets. Do not contact Rakuten or generate ad impressions.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {editionLinks} from './assets/shared.js';
import {paths} from './layout.mjs';
import {rankedTemplate} from './sales.mjs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const useWebKit=process.argv.includes('--webkit');
const browser=useWebKit?await webkit.launch():await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
console.log(browser.browserType().name(),browser.version());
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
  const catalogOnly=process.argv.includes('--catalog-only');
  const widths=catalogOnly?[320,390,760,761,960,961,1079,1080,1280]:process.argv.includes('--mascots-only')?[320,375,390,768,901,1280]:[320,375,390,1280];
  for(const width of widths){
    async function openPage(){
      const page=await browser.newPage({viewport:{width,height:width===320?568:800},isMobile:width<600,hasTouch:width<600});
      page.setDefaultTimeout(30000);
      page.on('pageerror',e=>errors.push(width+' '+new URL(page.url()).pathname+' '+e.message));
      await page.route('**/*',route=>[origin,preview].includes(new URL(route.request().url()).origin)?route.continue():route.abort());
      const capture=async name=>{
        if((width===390||name==='guide-home'||name.startsWith('guide-new-set'))&&process.argv.includes('--screenshots'))await page.screenshot({path:'tmp/launch/'+name+(width===390?'':'-'+width)+(useWebKit?'-webkit':'')+'.png'});
      };
      const fits=async()=>{
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        if(overflow>1)errors.push(width+' '+new URL(page.url()).pathname+' overflow '+overflow);
      };
      return {page,capture,fits};
    }
    if(width===390&&(!process.argv.some(s=>s.endsWith('-only'))||process.argv.includes('--tactics-only'))){
      // Intercept both modules before the first navigation so WebKit cannot
      // reuse a successful response from another test in this page.
      const {page,fits}=await openPage();
      const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
      const paused=new Set(JSON.parse(readFileSync(new URL('paused.json',import.meta.url))));
      // A photo failure intentionally switches to search. Isolate the two
      // script failures here and let this mock image load without a request.
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>route.fulfill({
        contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="171" height="240"/>'
      }));
      const failed=new Set();
      for(const module of ['compare.js','collection.js']){
        await page.route(preview+'/'+module,route=>{
          failed.add(module);
          return route.fulfill({status:503,contentType:'text/javascript',body:''});
        });
      }
      await page.goto(preview+'/cards/dm01-100/?print=dm01-100#printing');
      for(const reload of [false,true]){
        if(reload)await page.reload();
        await page.getByText('比較機能を読み込めませんでした。',{exact:false}).waitFor();
        await page.getByText('所持枚数を読み込めませんでした。',{exact:false}).waitFor();
        assert.equal(failed.size,2);
        await page.selectOption('#edition','dm24sd1-012');
        assert(!await page.isVisible('#compare-add'));
        if(products['dm24sd1-012']&&!paused.has('dm24sd1-012'))
          assert.equal(await page.getAttribute('#product','href'),products['dm24sd1-012']);
        await fits();
      }
      await page.close();
      console.log('Optional tools outage and reload OK');
    }
    if(process.argv.includes('--tactics-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,fits}=await openPage();
      for(const [base,id,tag,count] of [
        [origin,'dm26rp4-021','S・トリガー・プラス',40],
        [preview,'dm24bd2-013','スーパー・S・トリガー',53],
        [origin,'dm23ex1-066','S・トリガーX',7]
      ]){
        await page.goto(base+'/cards/'+id+'/');
        await fits();
        await page.locator('.face-traits').getByText(tag,{exact:true}).first().click();
        await page.locator('#count').filter({hasText:new RegExp('^'+count+' 件$')}).waitFor({timeout:8000});
        assert.equal(await page.locator('#filters [name=ability]').inputValue(),tag);
        await fits();
      }
      for(const [base,id,phrase,other] of [
        [origin,'dm26rp4-021','2つ以上ブレイク','dm03-035'],
        [preview,'dmrp03-023','次の自分のターン終了時に敗北','dm03-035'],
        [origin,'dm23ex1-066','クロスは必須','dm10-076'],
        [origin,'dmrp12-045','闇文明を含むマナ5枚以上','dmrp11-082'],
        [preview,'dmrp10-096','場を離れた時','dmrp12-057'],
        [origin,'dmrp10-029','3000から6000','dmsd08-020'],
        [origin,'dmrp03-s03','相手のターン開始時','dm01-052'],
        [origin,'dmrp16-s05','ウマキン☆プロジェクト','dm06-062'],
        [preview,'dm22rp1-2A','シビルカウント5達成中の攻撃時','dm16-007'],
        [origin,'dm24bd3-015','登場時の効果を使い、進化元を残す','dm01-022'],
        [preview,'dm23ex1-007','召喚で出た時・攻撃時','dmr05-110'],
        [preview,'dmr19-004','登場時・攻撃時','dm23rp1-013'],
        [origin,'dmrp21-1B','進化元は不要','dm36-070'],
        [preview,'dm13-011','ほかのウェーブストライカー','dm24rp2-063'],
        [origin,'dm23bd7-003','相手が5体で自分が1体なら4体差','dm01-080'],
        [preview,'dm23ex2-005','各ターン合計3回まで','dm24rp1-012'],
        [origin,'dm23rp3-013','山札やシールドに移された時は使えない','dm23rp1-013']
      ]){
        await page.goto(base+'/cards/'+id+'/');
        await page.locator('#read-tabs a[href="#usage"]').click();
        const details=page.locator('.tips .strategy');
        await details.locator('summary').click();
        await details.locator('.playbook').waitFor();
        assert((await details.innerText()).includes(phrase),id);
        const link=details.locator('.strategy-face a[href="/cards/'+other+'/"]').first();
        await link.waitFor();
        await fits();
        await link.click();
        await page.waitForURL(base+'/cards/'+other+'/');
        assert(await page.locator('h1').innerText());
      }
      for(const [base,id,peer,example] of [
        [origin,'dm23rp3-014','dmr05-086','先に3枚引いて2枚戻すと残り3枚'],
        [preview,'dm26rp4-044','dmrp05-028','手札に加えるのを見送り']
      ]){
        await page.goto(base+'/cards/'+id+'/');
        await page.evaluate(()=>localStorage.setItem('guide.compare.v1','["dm01-100"]'));
        await page.locator('#read-tabs a[href="#usage"]').click();
        const detail=page.locator('.tips .strategy');
        await detail.locator('summary').click();
        assert((await detail.innerText()).includes(example),id);
        const link=detail.getByRole('link',{name:'この2枚を並べて見る'});
        await link.waitFor();
        assert((await link.boundingBox()).height>=44,id);
        await fits();
        await link.click();
        await page.locator('#comparison table').waitFor();
        assert.deepEqual(await page.locator('#comparison [data-remove]').evaluateAll(nodes=>nodes.map(el=>el.dataset.remove)),[id,peer]);
        assert.equal(await page.evaluate(()=>localStorage.getItem('guide.compare.v1')),'["dm01-100"]');
        await page.evaluate(()=>localStorage.removeItem('guide.compare.v1'));
        await fits();
      }
      await page.close();
      console.log('Card tactics and comparison links OK',width);
      if(process.argv.includes('--tactics-only'))continue;
    }
    if(process.argv.includes('--browse-only')||(!process.argv.some(s=>s.endsWith('-only'))&&width===390)){
      const {page,fits}=await openPage();
      const requests=[];
      page.on('request',r=>{
        const path=new URL(r.url()).pathname;
        if(['/cards.json','/cards.json.gz','/photo-links.json'].includes(path))requests.push(path);
      });
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>route.abort());
      await page.goto(preview+'/cards/');
      await page.locator('#results.image-grid').waitFor();
      await page.locator('[data-view=grid][aria-pressed=true]').waitFor();
      const tiles=page.locator('#results .tile');
      assert.equal(await tiles.count(),36);
      const last=await tiles.last().getAttribute('href');
      await tiles.last().scrollIntoViewIfNeeded();
      assert.deepEqual(requests,[]);
      await tiles.last().click();
      const nav=page.locator('#neighbor');
      await nav.waitFor();
      const storage=await page.evaluate(()=>sessionStorage.getItem('guide.reading.v1'));
      assert.equal(JSON.parse(storage).catalog,true);
      assert(storage.length<100);
      assert.equal(new URL(page.url()).pathname,new URL(last,preview).pathname);
      const next=nav.locator('button').last(),previous=nav.locator('button').first();
      const destination=await nav.getAttribute('data-next');
      await next.click();
      await page.waitForURL(preview+destination);
      await nav.waitFor();
      assert.equal(await nav.locator('a').getAttribute('href'),'/cards/?page=2');
      await fits();
      await previous.click();
      await page.waitForURL(preview+last);
      await nav.waitFor();
      assert.equal(await nav.locator('a').getAttribute('href'),'/cards/?page=1');
      await next.click();
      await page.waitForURL(preview+destination);
      await nav.locator('a').click();
      await page.locator('#results[data-order] .tile').first().waitFor();
      assert.equal(await tiles.first().getAttribute('href'),destination);
      assert(requests.includes('/cards.json.gz'));
      // Pagination can reuse a sorted result. Changing a number, filter or
      // sort direction must invalidate the old result and reset the page.
      const order=page.locator('#filters [name=order]');
      const links=()=>tiles.evaluateAll(rows=>rows.map(row=>row.getAttribute('href')));
      await order.selectOption('number');
      await page.waitForURL(preview+'/cards/?order=number');
      const firstPage=await links();
      await page.locator('#next').click();
      await page.waitForURL(preview+'/cards/?order=number&page=2');
      const secondPage=await links();
      assert.equal(new Set([...firstPage,...secondPage]).size,72);
      await page.locator('#prev').click();
      await page.waitForURL(preview+'/cards/?order=number');
      assert.deepEqual(await links(),firstPage);
      await order.selectOption('number-desc');
      await page.waitForURL(preview+'/cards/?order=number-desc');
      assert.notDeepEqual(await links(),firstPage);
      const query=page.locator('#filters [name=q]');
      await query.fill('インフェル ＤＭ２３ＲＰ１－ＴＲ９');
      await page.locator('[data-query="DM23RP1-TR9"]').click();
      await page.waitForFunction(()=>document.querySelector('#count').textContent==='1 件');
      assert.deepEqual(await links(),['/cards/dmrp21-007/?print=dm23rp1-TR9']);
      assert(!new URL(page.url()).searchParams.has('page'));
      assert.deepEqual(requests,['/cards.json.gz']);
      await fits();
      // An alternate printing must survive the lightweight detail history.
      await tiles.first().click();
      await page.waitForURL(preview+'/cards/dmrp21-007/?print=dm23rp1-TR9');
      await page.locator('#read-tabs:not([hidden])').waitFor({state:'attached'});
      assert.equal(await page.inputValue('#edition'),'dm23rp1-TR9');
      await page.goto(preview+'/cards/dm01-100/');
      await page.locator('#read-tabs:not([hidden])').waitFor({state:'attached'});
      const recent=page.locator('#detail-recent');
      await page.locator('.detail-links').scrollIntoViewIfNeeded();
      const reprint=recent.locator('.tile[href="/cards/dmrp21-007/?print=dm23rp1-TR9"]');
      await reprint.waitFor();
      assert.deepEqual(requests,['/cards.json.gz']);
      const key='guide.recentSummaries.v1';
      const cache=await page.evaluate(k=>JSON.parse(sessionStorage.getItem(k)),key);
      assert(cache.items.length>1&&cache.items.length<=10);
      assert(!JSON.stringify(cache).includes('https:'));
      // Returning to the guide home should reuse the exact printing and its
      // photo page. Don't request the full catalogue to show a handful of rows.
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>route.fulfill({
        contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="60" height="84"></svg>'
      }));
      await page.goto(preview+'/');
      const lastSeen=page.locator('#recent .tile[href="/cards/dmrp21-007/?print=dm23rp1-TR9"]');
      await lastSeen.waitFor();
      const lastPhoto=page.locator('#recent [data-photo="dm23rp1-TR9"]');
      await lastSeen.scrollIntoViewIfNeeded();
      await lastPhoto.locator('a').waitFor();
      assert.match(await lastPhoto.getAttribute('data-photo-page'),/^\d+$/);
      assert.deepEqual(requests,['/cards.json.gz']);
      await fits();
      // Never show stale text after replacing the catalogue, even if a cached
      // card ID still exists. Keep the original history as the source of truth.
      await page.evaluate(k=>{
        const data=JSON.parse(sessionStorage.getItem(k));
        data.stamp='old';
        for(const row of data.items)row.name='期限切れ';
        sessionStorage.setItem(k,JSON.stringify(data));
      },key);
      await page.reload();
      await lastSeen.waitFor();
      assert(!(await lastSeen.innerText()).includes('期限切れ'));
      assert.deepEqual(requests,['/cards.json.gz','/cards.json.gz']);
      await page.reload();
      await lastSeen.waitFor();
      assert.equal(requests.length,2);
      await page.goto(preview+'/cards/dm01-100/');
      await page.locator('#read-tabs:not([hidden])').waitFor({state:'attached'});
      // Old history and a broken cache use the original verified catalogue.
      await page.evaluate(k=>sessionStorage.setItem(k,'{'),key);
      await page.reload();
      await page.locator('#read-tabs:not([hidden])').waitFor({state:'attached'});
      await page.locator('.detail-links').scrollIntoViewIfNeeded();
      await reprint.waitFor();
      assert.deepEqual(requests,['/cards.json.gz','/cards.json.gz','/cards.json.gz']);
      page.once('dialog',dialog=>dialog.accept());
      await recent.locator('.clear-recent').click();
      await recent.waitFor({state:'hidden'});
      assert(await page.evaluate(k=>!sessionStorage.getItem(k)&&!localStorage.getItem('guide.recentCards.v1'),key));
      await page.close();
      console.log('Default browse '+width+'px');
      if(process.argv.includes('--browse-only'))continue;
    }
    if(process.argv.includes('--gallery-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,fits}=await openPage();
      const [id,alt]=['dm26rp3-004','dm26rp3-SEC013'];
      const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
      const priceURL=preview+'/guide-prices.json';
      let snapshot={},requests=0,rejectImage=false;
      const scopes=[];
      await page.route(priceURL,r=>{
        scopes.push(r.request().headers()['x-guide-editions']);
        return r.fulfill({json:snapshot});
      });
      await page.route('https://hbb.afl.rakuten.co.jp/**',r=>{
        requests++;
        if(rejectImage)return r.abort();
        return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="171" height="240"/>'});
      });
      await page.goto(preview+'/cards/'+id+'/?print='+id+'#printing');
      const ad=page.locator('#edition-ad a'),badge=page.locator('#print-options [aria-pressed=true] span');
      const sold=key=>({url:products[key],soldOut:true,time:Date.now()-5000});
      const refresh=async(data,text)=>{
        snapshot=data;
        await page.evaluate(()=>dispatchEvent(new Event('online')));
        await page.locator('.quote b').filter({hasText:text}).waitFor();
      };
      // Two matching photos are optional when an offer is paused or ads are unavailable.
      const photos=await page.locator('template[data-image]').evaluateAll(els=>els.map(el=>el.dataset.image));
      if(photos.length===2&&photos.includes(id)&&photos.includes(alt)){
        await page.locator('#edition-ad img').waitFor();
        await page.locator('.enlarge').click();
        await refresh({[id]:sold(id)},'売り切れ');
        assert.equal(await ad.count(),0);
        assert.equal(await page.inputValue('#edition'),id);
        assert.equal(new URL(page.url()).searchParams.get('print'),id);
        assert.match(await badge.innerText(),/売り切れ/);
        assert(!await page.isVisible('.enlarge'));
        assert.match(decodeURIComponent(await page.getAttribute('#product','href')),/search\.rakuten.*DM26RP3-004/);
        await page.click('#photo-show');
        assert.equal(await page.inputValue('#edition'),alt);
        assert.equal(await page.getAttribute('#product','href'),products[alt]);
        assert(!await page.isVisible('#photo-prev'));
        assert(!await page.isVisible('#photo-next'));
        await refresh({[id]:sold(id),[alt]:sold(alt)},'売り切れ');
        assert.equal(await ad.count(),0);
        assert(!await page.isVisible('#photo-show'));
        await fits();
        const stock=price=>({...sold(alt),price,soldOut:false});
        await refresh({[id]:sold(id),[alt]:stock(120)},'120円');
        await page.locator('.enlarge').waitFor();
        assert.equal(await page.getAttribute('#product','href'),products[alt]);
        assert.equal(await badge.innerText(),'画像あり');
        assert.equal(new URL(await ad.getAttribute('href')).searchParams.get('pc'),products[alt]);
        await ad.scrollIntoViewIfNeeded();
        await page.waitForFunction(()=>document.querySelector('#edition-ad img')?.naturalWidth>1);
        const original=await ad.elementHandle(),before=requests;
        await refresh({[id]:sold(alt),[alt]:stock(130)},'130円');
        assert(await page.isVisible('#photo-prev'));
        await refresh({[id]:{...sold(id),time:Date.now()-43200001},[alt]:stock(140)},'140円');
        assert(await page.isVisible('#photo-prev'));
        assert(await original.evaluate(el=>el.isConnected));
        assert.equal(requests,before);
        await page.click('#photo-prev');
        assert.equal(await page.inputValue('#edition'),id);
        await fits();
        rejectImage=true;
        await page.reload();
        await page.locator('#fallback').waitFor();
        await page.selectOption('#edition',id);
        assert.match(await page.getAttribute('#product','href'),/search\.rakuten/);
        await refresh({[id]:sold(id)},'売り切れ');
        assert(!await page.isVisible('#fallback'));
        rejectImage=false;
        await refresh({[id]:{...sold(id),soldOut:false,price:160}},'160円');
        await page.locator('#edition-ad img').waitFor();
        assert.equal(await page.getAttribute('#product','href'),products[id]);
        const scope=await page.evaluate(()=>[...new Set([
          ...Object.keys(JSON.parse(document.getElementById('products').textContent)),
          ...[...document.querySelectorAll('[data-product-photos] [data-photo]')].map(el=>el.dataset.photo)
        ])].join(','));
        assert(scope.split(',').includes(id)&&scope.split(',').includes(alt));
        assert(scopes.length>1&&scopes.every(value=>value===scope));
        console.log('Gallery stock '+width+'px');
      }else console.log('Skipped gallery stock test (requires both approved photos)');
      const art='dmart07-001';
      snapshot={};
      await page.goto(preview+'/cards/sets/dmart07/');
      const firstPrint=page.locator('[data-set-print="'+art+'"]');
      const pane=page.locator('[data-stock-id="'+art+'"]');
      await firstPrint.scrollIntoViewIfNeeded();
      assert.equal(await page.locator('.set-item').count(),5);
      if(await pane.locator('[data-photo]').count()){
        const photo=pane.locator('.list-photo a');
        assert.equal(new URL(await photo.getAttribute('href')).searchParams.get('pc'),products[art]);
        snapshot={[art]:sold(art)};
        await page.evaluate(()=>dispatchEvent(new Event('online')));
        await photo.waitFor({state:'detached',timeout:4000});
        assert(await firstPrint.isVisible());
        await fits();
        snapshot={};
        await firstPrint.click();
        await page.locator('#edition-ad img').waitFor();
        assert.equal(await page.inputValue('#edition'),art);
        assert.equal(new URL(await ad.getAttribute('href')).searchParams.get('pc'),products[art]);
        await page.selectOption('#edition','dmex08-046');
        assert.equal(await ad.count(),0);
        await fits();
        console.log('Archive printing and sold listing '+width+'px');
      }
      await page.close();
      if(process.argv.includes('--gallery-only'))continue;
    }
    if(catalogOnly||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,fits}=await openPage();
      await page.route('https://hbb.afl.rakuten.co.jp/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"/>'}));
      const requested=new Set();
      page.on('request',req=>requested.add(new URL(req.url()).pathname));
      await page.goto(preview+'/cards/');
      const results=page.locator('#results');
      // The default first page is rendered at build time, before catalogData resolves.
      await page.locator('form.quick-query').waitFor({state:'attached'});
      assert.equal(await results.locator('.result-row').count(),36);
      const total=await page.locator('#count').textContent();
      if(width>=761)assert((await results.boundingBox()).y<660,'Results below the first screen at '+width);
      await fits();
      if(await page.locator('#refine').isVisible())await page.locator('#refine').click();
      await page.locator('.advanced summary').click();
      assert(await page.locator('.advanced').evaluate(el=>el.offsetWidth>=el.parentElement.offsetWidth*.98));
      await fits();
      await page.locator('[name=minPower]').fill('3000');
      await page.locator('[name=minPower]').blur();
      await page.waitForFunction(n=>document.querySelector('#count').textContent!==n,total);
      await page.locator('#filters [type=reset]').click();
      await page.waitForFunction(n=>document.querySelector('#count').textContent===n&&!document.querySelector('.advanced').open,total);
      const photo=results.locator('.list-photo').first();
      if(await photo.count()){
        await photo.scrollIntoViewIfNeeded();
        await results.locator('.list-photo.loaded').first().waitFor({state:'attached'});
      }
      assert(!requested.has('/photo-links.json'),'Unexpected full-catalogue photo request');
      await page.goto(preview+'/guides/');
      await fits();
      assert(await page.locator('.shelf .ad a:has(img)').evaluateAll(nodes=>nodes.every(el=>getComputedStyle(el).display==='grid'&&el.offsetWidth<=el.parentElement.offsetWidth)));
      await page.close();
      if(catalogOnly){console.log('Checked catalogue layout '+width+'px');continue}
    }
    // Cards in the deck previews and the supply shelf load independently.
    const spotImages=page=>page.locator('template[data-spot]').evaluateAll(ts=>
      ts.map(t=>t.content.querySelector('img')?.getAttribute('src')).filter(Boolean).map(src=>new URL(src,location.href).href));
    if(process.argv.includes('--spots-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,fits}=await openPage();
      const now=Date.parse('2026-12-20T21:00:00+09:00');
      await page.clock.setFixedTime(new Date(now));
      await page.route('https://hbb.afl.rakuten.co.jp/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="330"/>'}));
      await page.goto(preview+'/');
      const picks=()=>page.locator('.spot .bookmark').evaluateAll(nodes=>nodes.map(n=>n.dataset.card));
      const first=await picks();
      assert.equal(new Set(first).size,4);
      const row=page.locator('.spot').first();
      const bad=await row.locator('img').getAttribute('src');
      const card={id:first[0],name:await row.locator('.spot-detail b').innerText(),civ:'水',type:'クリーチャー'};
      const edition=new URL(await row.locator('.spot-detail').getAttribute('href'),preview).searchParams.get('print');
      const image=await row.locator('.spot-product a').evaluate(a=>a.outerHTML);
      await page.route(bad,route=>route.abort(),{times:1});
      await page.reload();
      await page.locator('.spot .bookmark[data-card="'+first[0]+'"]').waitFor({state:'detached'});
      const fallback=await picks();
      assert.equal(new Set(fallback).size,4);
      assert.deepEqual(fallback.slice(1),first.slice(1));
      const rank=rankedTemplate({day:'2026-12-20',checkedAt:now-10000,pick:{url:'mock',edition,rank:35}},{mock:{card,edition,image}},now);
      const markup=readFileSync(new URL('preview/index.html',import.meta.url),'utf8');
      await page.route(preview+'/',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:markup.replace('<!-- daily-ranking -->',()=>rank)}));
      await page.reload();
      assert.equal(await page.locator('.spot-source time').count(),1);
      const url=new URL(await page.locator('.spot[data-group="sales"] .spot-product a').getAttribute('href')).searchParams.get('pc');
      const sold={url,time:now-1000,soldOut:true};
      const priceURL=preview+'/guide-prices.json';
      let quotes={};
      await page.route(priceURL,route=>route.fulfill({json:quotes}));
      const stock=async values=>{
        quotes=values;
        const response=page.waitForResponse(priceURL,{timeout:4000});
        await page.evaluate(()=>dispatchEvent(new Event('online')));
        const result=await response;
        assert.equal(result.request().headers()['x-guide-editions'],'@sold');
        await result.finished();
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      };
      const current=await picks();
      const unchanged=await page.locator('.spot:not([data-group="sales"])').first().elementHandle();
      for(const old of [{url:url+'other/'},{time:now-11000},{time:now+1}]){
        await stock({[edition]:{...sold,...old}});
        assert.deepEqual(await picks(),current);
        assert.equal(await page.locator('.spot-source').count(),1);
      }
      await stock({[edition]:sold});
      assert.equal(await page.locator('.spot-source').count(),0);
      assert(!(await picks()).includes(card.id));
      assert.equal(new Set(await picks()).size,4);
      assert(await unchanged.evaluate(node=>node.isConnected));
      await stock({[edition]:{...sold,time:now,soldOut:false,price:250}});
      assert.equal(await page.locator('.spot-source').count(),0,'restock does not restore a withdrawn rank');
      assert.equal(new Set(await picks()).size,4);
      const ordinary=page.locator('.spot').first();
      const detail=new URL(await ordinary.locator('.spot-detail').getAttribute('href'),preview);
      const shop=new URL(await ordinary.locator('.spot-product a').getAttribute('href')).searchParams.get('pc');
      const hidden=(await picks())[0];
      await stock({[detail.searchParams.get('print')]:{...sold,url:shop}});
      assert(!(await picks()).includes(hidden));
      assert.equal(new Set(await picks()).size,4);
      quotes={};
      await page.reload();
      assert.equal(await page.locator('.spot-source time').count(),1);
      await page.clock.setFixedTime(new Date('2026-12-21T00:00:00+09:00'));
      await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      assert.equal(await page.locator('.spot-source').count(),0);
      assert.equal(new Set(await picks()).size,4);
      await page.reload();
      assert.equal(await page.locator('.spot-source').count(),0);
      assert.equal(new Set(await picks()).size,4);
      await fits();
      const urls=new Set(await spotImages(page));
      let blocked=0;
      await page.route('https://hbb.afl.rakuten.co.jp/**',r=>{
        if(urls.has(r.request().url()))blocked++;
        return r.abort();
      });
      await page.reload();
      await page.locator('.spot').first().waitFor({state:'detached',timeout:5000});
      // The same printing can also be lazy-loaded outside the spotlight.
      await page.waitForLoadState('networkidle');
      const failed=blocked;
      assert(failed>0);
      await stock({});
      await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      await page.waitForLoadState('networkidle');
      assert.equal(blocked,failed);
      assert.equal(await page.locator('.spot').count(),0);
      await page.close();
      console.log('Spotlights '+width+'px');
      if(process.argv.includes('--spots-only'))continue;
    }
    if(process.argv.includes('--lab-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/contact/');
      await page.waitForSelector('#report-fields');
      assert.match(await page.textContent('[data-news-link]'),/新弾あり/);
      await page.click('.known-issues');
      await page.waitForSelector('.issue-row');
      await fits();await capture('lab-news');
      assert.doesNotMatch(await page.textContent('[data-news-link]'),/新弾あり/);
      await page.goto(origin+'/cards/dm06-110/');
      await page.evaluate(()=>localStorage.setItem('guide.compare.v1','["dm01-100"]'));
      await page.click('#read-tabs a[href="#adoptions"]');
      await page.locator('a.pair-review:visible').first().click();
      await page.waitForSelector('#comparison table');
      assert.equal(await page.locator('[data-remove]').count(),2);
      await page.locator('[data-remove]').first().click();
      assert.equal(await page.evaluate(()=>localStorage.getItem('guide.compare.v1')),'["dm01-100"]');
      await fits();
      await page.goto(origin+'/decks/#deck-fit');
      await page.waitForSelector('.deck-fit');
      const deckSearch=page.locator('[data-fit-search]');
      assert.equal(await page.innerText('[data-fit-count]'),'6 / 39件を表示');
      await page.click('[data-fit-more]');
      assert.equal(await page.locator('.deck-fit').count(),12);
      await page.selectOption('[data-fit-group]','dm26sd1');
      assert.equal(await page.innerText('[data-fit-count]'),'6 / 25件を表示');
      await deckSearch.fill('ヨビニオン ＤＭ２６ＳＤ１－Ａ００１');
      assert.equal(await page.locator('.deck-fit').count(),1);
      await page.click('.fit-needs summary');
      assert.equal(await page.locator('.fit-needs a').count(),16);
      assert.match(await page.locator('.fit-needs a').first().getAttribute('href'),/print=dm26sd1-a001$/);
      await fits();
      await page.click('.deck-fit > a:first-child');
      await page.locator('[data-for-section="dm26sd1-a"]:visible').waitFor();
      assert.equal(await page.inputValue('[data-section]'),'dm26sd1-a');
      await page.click('.set-status button');
      assert.equal(await page.inputValue('[data-section]'),'');
      await page.goto(origin+'/decks/#deck-fit');
      await page.waitForSelector('.deck-fit');
      await page.check('[data-swap-ready]');
      assert.match(await page.innerText('[data-matches]'),/入れ替え案はありません/);
      await page.uncheck('[data-swap-ready]');
      await page.check('[data-ready]');
      assert.equal(await page.locator('.deck-fit').count(),0);
      assert.equal(await page.locator('.play-owned').count(),0);
      await page.evaluate(()=>localStorage.setItem('guide.collection.v1',JSON.stringify(JSON.parse(document.querySelector('#deck-fit script').textContent)[0].cards)));
      await page.reload();
      await page.waitForSelector('.deck-fit');
      await page.check('[data-ready]');
      assert.match(await page.innerText('[data-matches]'),/40枚そろいました/);
      assert.doesNotMatch(await page.innerText('[data-matches]'),/あと\d+枚/);
      assert.match(await page.locator('.play-owned').first().getAttribute('href'),/^\/#try=/);
      await fits();await capture('lab-owned');
      await page.uncheck('[data-ready]');
      const stock=await page.evaluate(()=>{
        const d=JSON.parse(document.querySelector('#deck-fit script').textContent).find(d=>d.key==='dm26sd1-m');
        d.cards['dm26sd1-m013']--;
        d.cards['dm06-110']=1;
        return JSON.stringify(d.cards);
      });
      await page.evaluate(data=>localStorage.setItem('guide.collection.v1',data),stock);
      await page.reload();
      await page.waitForSelector('.fit-swap');
      await page.check('[data-swap-ready]');
      assert.equal(await page.locator('.deck-fit:not(:has(.fit-swap))').count(),0);
      await deckSearch.fill('dm26sd1-m013');
      assert.equal(await page.innerText('[data-swap-count]'),'1件');
      await page.check('[data-ready]');
      assert.equal(await page.locator('.deck-fit').count(),1);
      await page.uncheck('[data-ready]');
      await page.click('.fit-swap summary');
      await page.click('.fit-needs summary');
      assert.match(await page.innerText('.fit-needs'),/あと1枚/);
      assert.match(await page.innerText('.fit-swap'),/フェアリー・ライフ/);
      assert.equal(await page.innerText('[data-ready-count]'),'0件');
      await page.click('.fit-options summary');
      await page.fill('[data-unit]','100');
      assert(await page.locator('.fit-swap .play-owned').isVisible());
      await page.fill('[data-budget]','0');
      assert.match(await page.innerText('[data-fit-status]'),/元の構築で予算内 0件/);
      assert.match(await page.innerText('.fit-swap summary'),/追加購入なし/);
      await page.locator('.fit-swap').evaluate(el=>el.scrollIntoView({block:'center'}));
      await fits();await capture('lab-swap');
      await page.check('[data-exact]');
      assert(await page.locator('[data-swap-ready]').isDisabled());
      assert(!(await page.isChecked('[data-swap-ready]')));
      assert(await page.locator('[data-swap-note]').isVisible());
      assert.equal(await page.locator('.play-owned').count(),0);
      await page.uncheck('[data-exact]');
      await page.check('[data-swap-ready]');
      assert.equal(await page.locator('.fit-swap').count(),1);
      assert.equal(await page.evaluate(()=>localStorage.getItem('guide.collection.v1')),stock);
      await page.close();
      console.log('lab OK',width);
      if(process.argv.includes('--lab-only'))continue;
    }
    if(process.argv.includes('--report-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/cards/dm01-100/');
      await page.selectOption('#edition','dm24sd1-012');
      await page.click('#report-this-card');
      await page.waitForSelector('#report-fields');
      assert.match(await page.inputValue('[name=card]'),/ブレイズ/);
      assert.equal(await page.inputValue('[name=number]'),'DM24SD1-012');
      await fits();
      assert.equal(await page.innerText('#report-summary'),'DM24SD1-012');
      assert(await page.isHidden('[name=scene]'));
      if(width>=360){
        const actions=await page.locator('.report-actions button').evaluateAll(buttons=>buttons.map(b=>b.offsetTop));
        assert.equal(actions[0],actions[1]);
      }
      await capture('card-report');
      await page.click('.report-options summary');
      await page.selectOption('[name=scene]','CPU対戦');
      await page.fill('[name=expected]','再現手順の確認');
      await fits();
      await page.click('.report-options summary');
      assert.match(await page.innerText('#report-summary'),/CPU対戦/);
      await page.fill('[name=problem]','   ');
      await page.click('#copy-report');
      assert.equal(await page.innerText('#report-status'),'');
      // Exercise the manual copy path without touching the clipboard or opening mail.
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
      await page.fill('[name=problem]','1行目 & ? #\n2行目');
      await page.click('#copy-report');
      const text=await page.inputValue('#report-text');
      assert(text.includes('CPU対戦')&&text.includes('再現手順の確認'));
      assert(text.includes('DM24SD1-012')&&text.includes('1行目 & ? #\n2行目'));
      await page.fill('[name=problem]','変更');
      assert(await page.isHidden('#report-text'));
      await page.close();
      if(process.argv.includes('--report-only'))continue;
    }
    if(process.argv.includes('--mascots-only')){
      const {page,capture,fits}=await openPage();
      page.setDefaultTimeout(9000);
      const pages={archive:'/cards/sets/',booster:'/cards/dm26rp4/',search:'/cards/?q=zznotacardzz',favorite:'/cards/?saved=1',trophy:'/decks/#champions'};
      for(const [name,path] of Object.entries(pages)){
        await page.goto(origin+path);
        const icon=page.locator('.lab-dragon');
        await icon.waitFor();
        await icon.scrollIntoViewIfNeeded();
        await icon.evaluate(el=>el.decode());
        assert.equal(await icon.count(),1);
        assert.equal(await icon.getAttribute('src'),'/dragon-'+name+'.png');
        assert.ok(await icon.evaluate(img=>{
          const box=img.getBoundingClientRect();
          const parent=img.parentNode.getBoundingClientRect();
          if(box.left<parent.left-1||box.right>parent.right+1||box.top<parent.top-1||box.bottom>parent.bottom+1)return false;
          return box.width>0&&Math.abs(box.width-box.height)<1&&Array.from(img.parentNode.querySelectorAll('h1,h2,a,strong,p,.set-date,.set-subtitle')).every(el=>{
            const r=el.getBoundingClientRect();
            return r.right<=box.left+1||r.left>=box.right-1||r.bottom<=box.top+1||r.top>=box.bottom-1;
          });
        }),width+' '+name+' mascot sizing, containment or overlap');
        await fits();
        if(await page.locator('.lab-empty').count()){
          await page.locator('.lab-empty').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        }
        await capture('guide-new-set-'+name);
      }
      await page.goto(origin+'/cards/');
      await page.locator('#results a').first().waitFor();
      assert.equal(await page.locator('.lab-dragon').count(),0);
      await page.close();
      console.log(width+' mascots OK');
      continue;
    }
    if(process.argv.includes('--updates-only')){
      const {page,capture,fits}=await openPage();
      page.setDefaultTimeout(7500);
      await page.goto(origin+'/cards/sets/');
      await page.click('.yearbook summary');
      await page.click('[data-jump="2002"]');
      assert.equal(await page.locator('#archive-filters select').inputValue(),'2002');
      await fits();
      await page.goto(origin+'/cards/dm16-007/');
      await page.click('.lab-tip summary');
      const favorite=page.locator('.name-row .bookmark');
      await favorite.click();
      assert.equal(await favorite.getAttribute('aria-pressed'),'true');
      await page.reload();
      await page.locator('.name-row .bookmark[aria-pressed=true]').waitFor();
      await fits();
      await page.click('.edition-timeline summary');
      const link=page.locator('.edition-timeline a').first();
      const number=new URL(await link.getAttribute('href'),origin).searchParams.get('number');
      await link.click();
      await page.click('[data-stock-start]');
      assert.equal(await page.locator('#set-tools input').inputValue(),number);
      const step=page.locator('.set-item:visible .stock-step').first();
      await step.locator('button').last().click();
      assert.equal(await step.locator('output').innerText(),'1枚');
      await page.reload();
      await page.click('[data-stock-start]');
      await step.waitFor();
      assert.equal(await step.locator('output').innerText(),'1枚');
      await fits();
      await capture('guide-updates');
      await page.goto(origin+'/decks/');
      await page.locator('.weekly-pick div:visible').first().waitFor();
      const deck=page.locator('#champions .archive:has(.try-deck)').first();
      await page.goto(origin+'/decks/#collection');
      await page.locator('#collection .own-row').waitFor();
      assert.equal(await page.locator('#collection .own-row b').innerText(),'1枚');
      assert.equal(await page.locator('#collection [data-matches]').count(),0);
      await page.click('#deck-fit summary');
      await page.locator('#deck-fit .deck-fit').first().waitFor();
      await fits();
      await page.goto(origin+'/decks/#'+await deck.getAttribute('id'));
      await deck.locator('.deck-actions').waitFor();
      await deck.locator('.deck-actions a[href^="/decks/list/"]').click();
      await page.locator('#shopping [data-bulk]').waitFor();
      assert(page.url().includes('collection=1#'));
      await fits();
      await page.close();
      console.log('updates OK',width);
      continue;
    }
    if(process.argv.includes('--archive-only')){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/cards/');
      await page.click('.archive-entry');
      await page.locator('#archive-filters').waitFor();
      const rows=page.locator('.set-link:visible');
      assert.equal(await rows.count(),12);
      await fits();
      await capture('guide-archive');
      await page.click('.set-more');
      assert.equal(await rows.count(),24);
      await page.click('[data-filter=pack]');
      await page.selectOption('#archive-filters select','2002');
      await page.fill('#archive-filters input','ＤＭ－０１');
      assert.equal(await rows.count(),1);
      await rows.first().click();
      await page.locator('#set-tools').waitFor();
      assert.equal(await page.locator('.set-item').count(),120);
      await fits();
      await capture('guide-dm01');
      await page.goBack();
      await page.locator('#archive-filters').waitFor();
      assert.equal(await rows.count(),1);
      await page.click('.set-status button');
      assert.equal(await rows.count(),12);
      await page.goto(origin+'/cards/sets/?kind=deck');
      await page.locator('[data-filter=deck][aria-pressed=true]').waitFor();
      await page.fill('#archive-filters input','25の王道');
      await page.click('[data-slug=dm26sd1]');
      await page.locator('#set-tools').waitFor();
      await fits();
      await page.selectOption('[data-section]','dm26sd1-a');
      const matches=page.locator('.set-item:visible [data-set-print]');
      assert(await matches.count()>0);
      assert(await matches.evaluateAll(els=>els.every(a=>a.dataset.setPrint.startsWith('dm26sd1-a'))));
      await page.click('.set-status button');
      assert.equal(await page.inputValue('[data-section]'),'');
      await page.goto(origin+'/cards/sets/dm24sd2/');
      await page.locator('#set-tools').waitFor();
      await fits();
      await page.click('[data-set-print="dm24sd2-006"]');
      await page.locator('#compare-add').waitFor();
      assert.equal(await page.inputValue('#edition'),'dm24sd2-006');
      await page.close();
      await checkNewSet();
      console.log('Historical and latest sets '+width+'px');
      continue;
    }
    if(width===390){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/cards/?q=ドラゴン');
      // Wait for the filtered rows to replace the static all-cards page.
      await page.locator('#results[data-order="debut-desc"] .tile').first().waitFor();
      const results=page.locator('#results .tile');
      await results.nth(1).waitFor();
      const first=await results.first().getAttribute('href'),second=await results.nth(1).getAttribute('href');
      await page.click('#menu summary');
      await page.selectOption('#theme-choice','dark');
      await page.click('#menu summary');
      await results.first().scrollIntoViewIfNeeded();
      await capture('guide-dark-results');
      await results.first().click();
      await page.locator('#neighbor').waitFor();
      assert.equal(await page.getAttribute('html','data-theme'),'dark');
      for(const id of ['usage','adoptions','printing','basic']){
        await page.locator('#read-tabs a[href="#'+id+'"]').click();
        await page.locator('#'+id).waitFor();
        await fits();
        if(id==='usage')await capture('guide-dark-usage');
      }
      // The swipe handler deliberately ignores an active text selection.
      await page.evaluate(()=>getSelection()?.removeAllRanges());
      await Promise.all([
        page.waitForURL(u=>u.pathname===new URL(second,origin).pathname,{waitUntil:'domcontentloaded'}),
        page.locator('#basic').evaluate(el=>{
          for(const [type,x] of [['touchstart',270],['touchend',65]]){
            const event=new Event(type,{bubbles:true});
            const point={clientX:x,clientY:240};
            Object.assign(event,{touches:type==='touchstart'?[point]:[],changedTouches:[point]});
            el.dispatchEvent(event);
          }
        })
      ]);
      // A fragment navigation restores the active tab on the next animation frame.
      // Let that scroll finish before the browser scrolls the previous button into view.
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      const previous=page.locator('#neighbor button').first();
      await previous.evaluate(button=>button.scrollIntoView({block:'center',behavior:'instant'}));
      await Promise.all([
        page.waitForURL(u=>u.pathname===new URL(first,origin).pathname,{waitUntil:'domcontentloaded'}),
        previous.tap()
      ]);
      await page.locator('#neighbor button:disabled').first().waitFor();
      assert(await page.locator('#neighbor button').first().isDisabled());
      await page.close();
      console.log('Dark mode, tabs and search navigation OK');
    }
    {
      const {page,fits}=await openPage();
      await page.goto(origin+'/cards/dm23ex1-003/');
      if(width===390){
        await page.click('#menu summary');
        await page.selectOption('#theme-choice','dark');
        await page.click('#menu summary');
      }
      await page.locator('#read-tabs a[href="#usage"]').click();
      const plan=page.locator('.tips .playbook');
      assert(!await plan.isVisible());
      await page.locator('.tips .strategy summary').click();
      await plan.waitFor();
      assert.equal(await plan.locator('li:visible').count(),3);
      assert((await plan.innerText()).includes('場に合計5体なら3マナ'));
      await fits();
      await page.goto(origin+'/cards/dmrp17-079/');
      await page.locator('#read-tabs a[href="#usage"]').click();
      await page.locator('.tips .strategy summary').click();
      await plan.locator('.play-example').waitFor();
      assert.match(await plan.locator('.play-example').innerText(),/アンタップ中の1体だけ/);
      await fits();
      await page.close();
    }
    if(process.argv.includes('--reading-only'))continue;
    async function checkPersonalList(){
      const {page,capture,fits}=await openPage();
      const rows=page.locator('#shopping .buy-row'),summary=page.locator('.basket h2');
      // Revisit two printings of one card, then buy them separately.
      const base='dmrp21-007',alt='dm23rp1-TR9';
      await page.goto(origin+'/cards/'+base+'/');
      await page.locator('.name-row .bookmark').click();
      await page.selectOption('#edition',alt);
      await page.goto(origin+'/');
      const history=page.locator('#recent');
      const latest=history.locator('.tile').first();
      await latest.waitFor();
      assert.equal(await latest.getAttribute('href'),'/cards/'+base+'/?print='+alt);
      assert.equal(await history.locator('[data-card="'+base+'"]').count(),1);
      assert(await history.locator('.tile').count()<=10);
      await history.scrollIntoViewIfNeeded();
      await capture('guide-recent');
      await fits();
      await latest.click();
      await page.locator('#copy-number').waitFor();
      assert.equal(await page.inputValue('#edition'),alt);
      await page.goto(origin+'/cards/?saved=1');
      const favorite=page.locator('.favorite-item[data-id="'+base+'"]');
      await favorite.waitFor();
      assert(await page.locator('#filters').isHidden());
      assert.equal(await page.locator('#toggle-filters').getAttribute('aria-expanded'),'false');
      // Looking at another printing keeps the originally bookmarked one.
      assert.equal(await favorite.locator('select').inputValue(),base);
      await favorite.locator('select').selectOption(alt);
      await page.reload();
      assert.equal(await favorite.locator('select').inputValue(),alt);
      const add=favorite.locator('[data-step="1"]');
      await add.click();
      await add.click();
      assert.equal(await favorite.locator('strong').innerText(),'2枚');
      await favorite.locator('select').selectOption(base);
      assert.equal(await favorite.locator('.tile').getAttribute('href'),'/cards/'+base+'/');
      await add.click();
      assert.match(await page.locator('#my-list').innerText(),/3枚/);
      assert.equal(await page.isVisible('#feedback'),false);
      await fits();
      await capture('guide-favorites');
      await page.locator('#my-list').click();
      assert.equal(new URL(page.url()).hash,'');
      await summary.waitFor();
      assert.equal(await rows.count(),2);
      assert.match(await summary.innerText(),/全3枚中、不足 1種類・3枚/);
      assert.equal(await rows.first().locator('.tile').getAttribute('href'),'/cards/'+base+'/?print='+alt);
      await rows.first().locator('select').selectOption('1');
      await rows.first().locator('[data-step="1"]').click();
      await page.reload();
      await summary.waitFor();
      assert.match(await summary.innerText(),/全4枚中、不足 1種類・3枚/);
      await fits();
      await capture('guide-personal-list');
      await page.goto(origin+'/decks/list/#dm16-007:2');
      await summary.waitFor();
      assert.equal(await rows.count(),1);
      assert.equal(await rows.locator('[data-step]').count(),0);
      await page.locator('.list-origin a').click();
      await summary.waitFor();
      assert.equal(await rows.count(),2);
      await rows.last().locator('[data-step="-1"]').click();
      assert.match(await summary.innerText(),/全3枚中、不足 1種類・2枚/);
      await page.goto(origin+'/');
      page.once('dialog',dialog=>dialog.accept());
      await history.locator('button.clear-recent').click();
      await history.waitFor({state:'hidden'});
      await page.reload();
      assert.equal(await history.isVisible(),false);
      await page.goto(origin+'/cards/?saved=1');
      await favorite.waitFor();
      assert.match(await page.locator('#my-list').innerText(),/3枚/);
      await favorite.locator('.bookmark').click();
      await page.locator('#my-list').click();
      await summary.waitFor();
      assert.equal(await rows.count(),1);
      for(let i=0;i<3;i++)await rows.first().locator('[data-step="-1"]').click();
      await page.getByText('まだカードはありません。',{exact:false}).waitFor();
      await page.close();
    }
    async function checkPhotoList(){
      const base='dm01-100',alt='dm24sd1-012';
      const cards=JSON.parse(readFileSync(new URL('preview/cards.json',import.meta.url)));
      const card=cards.find(c=>c.id===base);
      if(!card.photos?.includes(alt))return;
      const {page,capture,fits}=await openPage();
      let requests=0;
      const photoRequests=[];
      let prices={};
      const scopes=[];
      await page.route(preview+'/guide-prices.json',r=>{
        scopes.push(r.request().headers()['x-guide-editions']);
        return r.fulfill({json:prices});
      });
      const stock=async(data)=>{
        prices=data;
        const done=page.waitForResponse(preview+'/guide-prices.json');
        await page.evaluate(()=>dispatchEvent(new Event('online')));
        await (await done).finished();
      };
      const sold={url:card.products[alt],soldOut:true,time:Date.now()-1000};
      page.on('request',req=>{
        const path=new URL(req.url()).pathname;
        if(path.startsWith('/photo-links'))photoRequests.push(path);
      });
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>{
        requests++;
        return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="171" height="240"><rect width="100%" height="100%" fill="#15547d"/></svg>'});
      });
      const row=page.locator('#results .result-row').first();
      await page.goto(preview+'/cards/?q='+base);
      await page.getByText('1 件',{exact:true}).waitFor();
      assert.equal(await row.locator('.list-photo').count(),0);
      if(await page.locator('#refine').isVisible())await page.click('#refine');
      await capture('guide-filter-layout');
      assert.equal(await page.locator('#filters [name=photos],#filters [name=guide]').count(),0);
      await fits();
      assert.equal(requests,0);
      assert.deepEqual(photoRequests,[]);
      await page.fill('#filters input[type=search]',alt);
      await row.scrollIntoViewIfNeeded();
      await row.locator('.list-photo img').waitFor();
      assert.equal(await row.locator('.tile').getAttribute('href'),'/cards/'+base+'/?print='+alt);
      assert.deepEqual(photoRequests,['/photo-links-'+card.photoPage+'.json']);
      const link=await row.locator('.list-photo a').getAttribute('href');
      assert.equal(new URL(link).searchParams.get('pc'),card.products[alt]);
      // Late failures must not shift the pager under a finger on WebKit.
      for(const view of ['album','list','grid']){
        await page.locator('[data-view='+view+']').click();
        await row.scrollIntoViewIfNeeded();
        await row.locator('.list-photo.loaded').waitFor();
        const height=async()=>(await row.boundingBox()).height;
        const before=await height();
        await stock({[alt]:sold});
        await row.locator('.photo-missing').waitFor({timeout:3500});
        assert.equal(await row.locator('.list-photo').count(),0);
        assert.equal(await row.locator('a').count(),1);
        assert.equal(await row.locator('.tile').getAttribute('href'),'/cards/'+base+'/?print='+alt);
        const after=await height();
        assert(Math.abs(before-after)<1,view+' '+width+': '+before+' → '+after);
        await stock({[alt]:{...sold,url:sold.url+'other/'}});
        assert.equal(await row.locator('.list-photo a').getAttribute('href'),link);
        assert.equal(await row.locator('.photo-missing').count(),0);
      }
      await fits();
      assert(scopes.length>0&&scopes.every(scope=>scope==='@sold'));
      await row.locator('.bookmark').click();
      await row.locator('.tile').click();
      await page.locator('#copy-number').waitFor();
      await page.goto(preview+'/');
      const recent=page.locator('#recent .recent-strip .list-photo');
      await recent.scrollIntoViewIfNeeded();
      assert.equal(await recent.locator('a').getAttribute('href'),link);
      await page.goto(preview+'/cards/?saved=1');
      await row.locator('.list-photo img').waitFor();
      await fits();
      assert(await row.locator('.list-photo span').evaluate(label=>label.offsetWidth<=label.parentElement.clientWidth));
      await capture('guide-photo-favorites');
      const choice=page.locator('.favorite-item select');
      await stock({[alt]:sold});
      await page.locator('.favorite-price').getByText('この店舗では売り切れ').waitFor();
      assert.equal(scopes.at(-1),undefined);
      assert.equal(await row.locator('.list-photo').count(),0);
      assert.equal(await choice.inputValue(),alt);
      await choice.selectOption(base);
      await choice.selectOption(alt);
      await row.scrollIntoViewIfNeeded();
      await row.locator('[data-photo]').waitFor({state:'hidden'});
      assert.equal(await row.locator('.list-photo a').count(),0);
      await stock({[alt]:{...sold,soldOut:false,price:300}});
      assert.equal(await row.locator('.list-photo a').getAttribute('href'),link);
      await choice.selectOption(base);
      assert.equal(await row.locator('.list-photo').count(),0);
      await page.locator('[data-step="1"]').click();
      await choice.selectOption(alt);
      // The printing selector may scroll its lazily loaded picture out of view.
      await row.locator('.list-photo').scrollIntoViewIfNeeded();
      assert.equal(await row.locator('.list-photo a').getAttribute('href'),link);
      await page.locator('[data-step="1"]').click();
      await page.click('#my-list');
      const buy=page.locator('.buy-row .store-link');
      assert.match(decodeURIComponent(await buy.first().getAttribute('href')),/DM01-100/);
      assert.equal(await buy.last().getAttribute('href'),card.products[alt]);
      await fits();
      await page.goto(preview+'/cards/?photos=1');
      await page.waitForURL(/order=photos/);
      await page.getByText(cards.length.toLocaleString('ja-JP')+' 件',{exact:true}).waitFor();
      await row.scrollIntoViewIfNeeded();
      await row.locator('img').waitFor();
      assert.equal(await page.locator('#results .list-photo').count(),36);
      assert(await page.locator('#results img').count()<36);
      // Leave the lazy-loaded search before counting the default page.
      // The outgoing document can still mount rows until navigation commits.
      await page.goto('about:blank');
      assert(!photoRequests.includes('/photo-links.json'));
      photoRequests.length=0;
      await page.goto(preview+'/cards/');
      await row.scrollIntoViewIfNeeded();
      await row.locator('img').waitFor();
      await page.locator('#results .list-photo').last().scrollIntoViewIfNeeded();
      await page.locator('#results .list-photo').last().locator('img').waitFor();
      assert.deepEqual(photoRequests,['/photo-links-0.json']);
      await fits();
      photoRequests.length=0;
      await page.selectOption('[name="order"]','tournament');
      const matches=page.locator('#results[data-order="tournament"] .list-photo');
      await matches.first().scrollIntoViewIfNeeded();
      await matches.first().locator('img').waitFor();
      await matches.last().scrollIntoViewIfNeeded();
      await matches.last().locator('img').waitFor();
      assert.deepEqual(photoRequests,['/photo-links-tournament-0.json']);
      await fits();
      // A shop-only reprint must never donate its picture to the base card.
      const reprints=JSON.parse(readFileSync(new URL('product-printings.json',import.meta.url)));
      const example=cards.find(c=>c.photos?.some(p=>reprints[p]===c.id)&&!c.photos.includes(c.id));
      if(example){
        const id=example.photos.find(p=>reprints[p]===example.id);
        await page.goto(preview+'/cards/'+example.id+'/?print='+encodeURIComponent(id));
        const image=page.locator('#edition-ad img');
        await image.waitFor();
        assert.equal(await page.inputValue('#edition'),id);
        const url=await page.locator('#edition-ad a').getAttribute('href');
        assert.equal(new URL(url).searchParams.get('pc'),example.products[id]);
        await page.selectOption('#edition',example.id);
        assert.equal(await image.count(),0);
        await page.click('#photo-show');
        await image.waitFor();
        assert.equal(await page.inputValue('#edition'),example.photos[0]);
        await fits();
      }
      // A missing thumbnail must not hide the card or redirect to another printing.
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>route.abort());
      await page.goto(preview+'/cards/?q='+alt);
      await page.getByText('1 件',{exact:true}).waitFor();
      await row.scrollIntoViewIfNeeded();
      await row.locator('.photo-missing').waitFor();
      assert.equal(await row.locator('.tile').getAttribute('href'),'/cards/'+base+'/?print='+alt);
      const box=await row.locator('.photo-missing').boundingBox();
      await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
      await page.waitForURL(preview+'/cards/'+base+'/?print='+alt);
      await page.close();
    }
    async function checkDiscovery(){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/cards/dm26rp4-018/');
      await page.click('#read-tabs a[href="#usage"]');
      const tips=page.locator('.tips .play-advice');
      assert.equal(await tips.count(),2);
      assert.match(await tips.first().innerText(),/ステイ・バースト/);
      assert.match(await tips.last().innerText(),/バトルさせ/);
      await page.locator('.tips .strategy summary').click();
      assert.equal(await page.locator('.tips .strategy-face:visible').count(),2);
      assert(await page.locator('.tips .strategy-note').isVisible());
      await page.locator('.tips').evaluate(el=>el.scrollIntoView({block:'center'}));
      await fits();
      await capture('guide-play-advice');
      await page.locator('.jump-edition').click();
      await page.waitForURL(/#printing$/);
      const field=page.locator('#filters input[type=search]');
      await page.goto(origin+'/cards/');
      const all=page.locator('#all-cards');
      const order=page.locator('#filters [name=order]');
      assert.equal(await order.inputValue(),'debut-desc');
      assert.equal(await all.getAttribute('aria-current'),'page');
      assert.equal(await page.locator('.catalog-tools a').evaluateAll(items=>new Set(items.map(el=>el.offsetTop)).size),1);
      const debutFirst=await page.locator('#results .tile').first().getAttribute('href');
      await order.selectOption('tournament');
      await page.waitForURL(/order=tournament/);
      assert.equal(await all.getAttribute('aria-current'),'false');
      assert.notEqual(await page.locator('#results .tile').first().getAttribute('href'),debutFirst);
      await field.fill('へぶんずげーと');
      await page.locator('[data-query="ヘブンズ・ゲート"]').click();
      await page.getByText('1 件',{exact:true}).waitFor();
      await order.selectOption('number-desc');
      await page.waitForURL(/order=number-desc/);
      await fits();
      if(await page.locator('#refine').isVisible())await page.click('#refine');
      await page.click('#save-filter');
      await page.locator('#saved-filters summary').click();
      assert.match(await page.locator('#saved-filters a').innerText(),/収録番号 降順/);
      await field.fill('');
      await page.locator('[data-query="ヘブンズ・ゲート"]').waitFor();
      await page.click('[data-clear]');
      await page.locator('#saved-filters a').click();
      await page.getByText('1 件',{exact:true}).waitFor();
      assert.equal(await field.inputValue(),'ヘブンズ・ゲート');
      assert.equal(await order.inputValue(),'number-desc');
      await page.locator('#saved-filters summary').click();
      await page.click('[data-remove]');
      assert(await page.locator('#saved-filters').isHidden());
      await all.click();
      await page.waitForURL(origin+'/cards/');
      assert.equal(await field.inputValue(),'');
      assert.equal(await order.inputValue(),'debut-desc');
      assert.equal(await page.locator('#results .tile').first().getAttribute('href'),debutFirst);
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="171" height="240"><rect width="171" height="240" fill="#3364a5"/></svg>'}));
      await page.goto(preview+'/cards/?photos=1&page=2');
      await page.locator('#page').filter({hasText:'2 /'}).waitFor();
      assert.equal(await order.locator('option').count(),15);
      assert.equal(await order.inputValue(),'photos');
      assert(!new URL(page.url()).searchParams.has('photos'));
      await order.selectOption('debut-desc');
      await page.waitForURL(preview+'/cards/');
      assert.equal(new URL(page.url()).searchParams.has('page'),false);
      await page.locator('#results .tile').first().filter({hasText:'初登場 2026年12月19日'}).waitFor();
      await fits();
      await order.selectOption('power-desc');
      await page.waitForURL(/order=power-desc/);
      assert.equal(new URL(page.url()).searchParams.has('page'),false);
      assert.match(await page.locator('#results .tile').first().innerText(),/パワー/);
      await fits();
      await order.selectOption('photos');
      await page.waitForURL(/order=photos/);
      const nextPage=page.locator('#next');
      await nextPage.scrollIntoViewIfNeeded();
      await nextPage.click();
      await page.locator('#page').filter({hasText:'2 /'}).waitFor();
      assert.equal(await order.inputValue(),'photos');
      const activeView=page.locator('[data-view][aria-pressed=true]');
      const viewTools=page.getByRole('group',{name:'表示形式'});
      for(const name of ['ショップ','リスト','アルバム']){
        const button=viewTools.getByRole('button',{name,exact:true});
        assert(await button.locator('svg[aria-hidden=true]').isVisible());
        assert.equal((await button.innerText()).trim(),'');
        const bounds=await button.boundingBox();
        assert(bounds.width>=44&&bounds.height>=44);
      }
      const columns=()=>page.locator('#results').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
      const resultLinks=()=>page.locator('#results .tile').evaluateAll(links=>links.map(a=>a.href));
      const before=await resultLinks();
      assert.equal(await activeView.getAttribute('data-view'),'grid');
      assert.equal(await columns(),width<600?2:5);
      await viewTools.getByRole('button',{name:'リスト'}).click();
      assert.equal(await activeView.getAttribute('data-view'),'list');
      assert.equal(await columns(),width<600?1:3);
      await fits();
      await page.click('[data-view=album]');
      assert.equal(await columns(),width<600?3:8);
      await fits();
      await page.reload();
      await page.locator('#page').filter({hasText:'2 /'}).waitFor();
      assert.equal(await activeView.getAttribute('data-view'),'album');
      assert.deepEqual(await resultLinks(),before);
      assert.equal(await order.inputValue(),'photos');
      await page.click('[data-view=grid]');
      assert.deepEqual(await resultLinks(),before);
      await page.locator('#results').evaluate(el=>el.scrollIntoView());
      await page.waitForFunction(()=>{
        const rows=[...document.querySelectorAll('#results .result-row')].filter(row=>row.getBoundingClientRect().top<innerHeight-80);
        return rows.length>1&&rows.every(row=>row.querySelector('img')?.naturalWidth>1);
      });
      const first=page.locator('#results .result-row').first();
      const image=await first.locator('img').boundingBox();
      const ad=await first.locator('.list-photo').boundingBox();
      assert(image.width>=90&&ad.y+ad.height<=(await first.locator('.bookmark').boundingBox()).y+1);
      assert(await first.locator('.catalog-number').isVisible());
      assert(await first.locator('.catalog-mana').isVisible());
      await fits();
      await capture('guide-grid');
      const tile=page.locator('#results .tile').nth(20);
      await tile.evaluate(el=>el.scrollIntoView({block:'center'}));
      const y=(await tile.boundingBox()).y;
      await tile.click();
      await page.locator('#copy-number').waitFor();
      await page.goBack();
      await page.locator('#page').filter({hasText:'2 /'}).waitFor();
      await page.waitForFunction(y=>Math.abs(document.querySelectorAll('#results .tile')[20]?.getBoundingClientRect().top-y)<12,y);
      assert.equal(await page.getAttribute('[data-view=grid]','aria-pressed'),'true');
      await page.goto(preview+'/cards/dmrp21-007/');
      await page.locator('.name-row .bookmark').click();
      await page.selectOption('#edition','dm23rp1-TR9');
      await page.click('#save-print');
      await page.goto(preview+'/cards/?saved=1');
      const favorite=page.locator('.favorite-item select');
      assert.equal(await favorite.inputValue(),'dm23rp1-TR9');
      await page.click('#toggle-filters');
      await order.selectOption('debut');
      await page.waitForURL(/order=debut/);
      await page.locator('.favorite-item .tile').filter({hasText:'初登場 2022年4月23日'}).waitFor();
      assert.equal(await favorite.inputValue(),'dm23rp1-TR9');
      await fits();
      await order.selectOption('number');
      await page.waitForURL(/order=number/);
      await favorite.selectOption('dmrp21-007');
      await page.locator('.favorite-item .tile').filter({hasText:'DMRP21-007'}).waitFor();
      await favorite.selectOption('dm23rp1-TR9');
      await page.locator('.favorite-item .tile').filter({hasText:'DM23RP1-TR9'}).waitFor();
      await page.click('#toggle-filters');
      await page.locator('.favorite-item [data-step="1"]').click();
      await fits();
      await capture('guide-grid-favorites');
      await page.click('[data-view=album]');
      assert.equal(await favorite.inputValue(),'dm23rp1-TR9');
      await fits();
      await page.click('[data-view=list]');
      await page.goto(origin+'/decks/list/#dmrp21-007:2,dm23rp1-TR9:1,dm24sd1-012:1,dm01-100:1');
      await page.locator('.buy-row select').first().selectOption('1');
      await page.check('[data-group]');
      const labels=page.locator('.shop-title');
      assert.equal(await labels.count(),3);
      assert.match(await labels.first().innerText(),/card-museum/);
      assert.match(await labels.last().innerText(),/未指定/);
      await page.click('[data-bulk]');
      assert.match(await page.innerText('.basket [role=status]'),/4枚を追加/);
      await page.click('[data-bulk]');
      assert.match(await page.innerText('.basket [role=status]'),/すでに/);
      await fits();
      const controls=await page.locator('.basket-inventory > *').evaluateAll(nodes=>nodes.map(node=>{
        const {top,height}=node.getBoundingClientRect();
        return {top,height};
      }));
      const [filter,apply,reset]=controls;
      assert(filter.height<=46,'不足のみ表示 must fit on one line at '+width);
      assert.equal(apply.top,reset.top);
      if(width<=540)assert(filter.top+filter.height<=apply.top);
      await capture('guide-by-shop');
      await page.click('.basket [role=status] a');
      await page.locator('.basket h2').waitFor();
      assert.match(await page.innerText('.basket h2'),/全4枚/);
      await page.close();
    }
    async function checkNewSet(){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/cards/dm26rp4/');
      await page.locator('#set-tools').waitFor();
      await fits();
      await capture('guide-new-set');
      const items=page.locator('.set-item:visible'),field=page.locator('.set-fields input');
      assert.equal(await items.count(),12);
      await page.click('.set-counts a');
      assert((await field.boundingBox()).width>=195);
      await page.click('.set-more');
      assert.equal(await items.count(),24);
      await page.click('[data-kind=reprint]');
      assert.equal(await items.count(),12);
      await page.locator('.set-status').filter({hasText:'12 / 41件'}).waitFor();
      await page.click('[data-kind=variant]');
      await page.locator('.set-status').filter({hasText:'12 / 25件'}).waitFor();
      await field.fill('該当なし');
      assert.equal(await items.count(),0);
      await page.click('.set-status button');
      await field.fill('ＤＭ２６ＲＰ４－ＳＰＲ００２ａ');
      await page.selectOption('.set-fields select','火');
      assert.equal(await items.count(),0);
      await page.selectOption('.set-fields select','光');
      assert.equal(await items.count(),1);
      await page.click('[data-set-print="dm26rp4-SPR002a"]');
      await page.locator('#compare-add').waitFor();
      assert.equal(await page.inputValue('#edition'),'dm26rp4-SPR2');
      await page.goBack();
      await page.locator('#set-tools').waitFor();
      assert.equal(await items.count(),1);
      await page.route('https://hbb.afl.rakuten.co.jp/**',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="171" height="240"><rect width="171" height="240" fill="#3364a5"/></svg>'}));
      const paused=JSON.parse(readFileSync(new URL('paused.json',import.meta.url)));
      const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
      for(const path of ['/','/cards/dm26rp4/']){
        await page.goto(preview+path);
        await page.locator('.assembly-grid').evaluate(el=>el.scrollIntoView({block:'center'}));
        const pieces=page.locator('.assembly-grid .show-piece');
        assert.equal(await pieces.count(),4);
        const seen=new Set();
        for(const piece of await pieces.all()){
          const href=await piece.locator('.show-detail').getAttribute('href');
          const edition=href.split('/')[2];
          seen.add(edition);
          if(paused.includes(edition)){
            assert.equal(await piece.locator('[data-photo]').count(),0);
            continue;
          }
          const photo=piece.locator('.list-photo');
          await photo.locator('img').waitFor();
          assert.equal(await photo.getAttribute('data-photo'),edition);
          const target=new URL(await photo.locator('a').getAttribute('href'));
          assert.equal(target.searchParams.get('pc'),products[edition]);
        }
        assert.deepEqual([...seen].sort(),[2,3,4,5].map(n=>'dm26rp4-SPR'+n));
        await fits();
      }
      await capture('guide-new-set-ads');
      await page.click('.set-counts a');
      await page.locator('.set-item .list-photo img').first().waitFor();
      await fits();
      await capture('guide-new-set-list');
      await page.unroute('https://hbb.afl.rakuten.co.jp/**');
      await page.goto(preview+'/cards/dm26rp4/');
      await page.locator('.assembly-grid').evaluate(el=>el.scrollIntoView({block:'center'}));
      await page.locator('.assembly-grid .list-photo').first().waitFor({state:'detached'});
      assert.equal(await page.locator('.new-set svg, .assembly-grid img').count(),0);
      assert.equal(await page.locator('.assembly-grid .show-detail:visible').count(),4);
      await fits();
      await page.close();
    }
    if(process.argv.includes('--stores-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,fits}=await openPage();
      const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
      const main='dmrp21-007',alt='dm23rp1-TR9',other='dm24sd1-012';
      let sold=false,offline=false;
      await page.clock.install();
      await page.route(origin+'/guide-prices.json',route=>offline?route.abort():route.fulfill({json:{
        [alt]:{url:products[alt],soldOut:sold,price:90,time:Date.now()-3000},
        [main]:{url:products[main],soldOut:false,price:180,time:Date.now()-3000}
      }}));
      await page.goto(origin+'/decks/list/#'+alt+':3,'+main+':2,'+other+':1');
      const row=id=>page.locator('.buy-row[data-id="'+id+'"]');
      const price=row(alt).locator('[data-price]');
      const headings=page.locator('.shop-title:visible');
      const fees=page.locator('.basket .freight').filter({hasText:'ショップごとに送料を加える'});
      const shopFee=shop=>fees.locator('input[data-shop="'+shop+'"]');
      await row(alt).getByText('在庫あり', {exact:false}).first().waitFor();
      await page.check('[data-group]');
      await row(alt).locator('select').selectOption('1');
      await price.fill('80');
      await row(other).locator('input[type=checkbox]').check();
      await page.check('.basket-inventory input');
      await fees.locator('summary').click();
      await shopFee('card-museum').fill('120');
      await shopFee('toretsubo').fill('250');
      assert.match(await fees.innerText(),/送料込み 890円/);
      const refresh=async()=>{await page.clock.fastForward(601000)};
      sold=true;
      await price.focus();
      await refresh();
      await row(alt).locator('.quote b').filter({hasText:'売り切れ'}).waitFor();
      assert.match(await headings.last().innerText(),/未指定.*不足 2枚/s);
      assert.match(await headings.first().innerText(),/card-museum.*不足 2枚/s);
      assert.equal(await page.locator('.shop-title').filter({hasText:'toretsubo'}).count(),0);
      assert.match(await row(alt).locator('.store-link').getAttribute('href'),/search\.rakuten.*DM23RP1-TR9/);
      assert.equal(await price.inputValue(),'80');
      assert(await price.evaluate(input=>input===document.activeElement));
      assert.equal(await row(alt).locator('select').inputValue(),'1');
      assert.match(await fees.innerText(),/確認分 640円/);
      assert.equal(await shopFee('toretsubo').count(),0);
      await shopFee('').fill('70');
      assert.match(await fees.innerText(),/送料込み 710円/);
      await fits();
      offline=true;
      const failure=page.waitForEvent('requestfailed',req=>req.url()===origin+'/guide-prices.json');
      await refresh();
      await failure;
      assert.match(await headings.last().innerText(),/未指定/);
      assert(await shopFee('').evaluate(input=>input===document.activeElement));
      await row(alt).locator('select').selectOption('2');
      assert.equal(await shopFee('').inputValue(),'');
      assert.match(await headings.last().innerText(),/未指定.*不足 1枚/s);
      assert.match(await fees.innerText(),/確認分 560円/);
      await row(alt).locator('select').selectOption('1');
      offline=false;sold=false;
      await refresh();
      await row(alt).locator('.quote b').filter({hasText:'在庫あり'}).waitFor();
      assert.match(await headings.last().innerText(),/toretsubo.*不足 2枚/s);
      assert.equal(await row(alt).locator('.store-link').getAttribute('href'),products[alt]);
      assert.equal(await shopFee('').count(),0);
      assert.equal(await shopFee('toretsubo').inputValue(),'250');
      assert.match(await fees.innerText(),/送料込み 890円/);
      await page.uncheck('[data-group]');
      assert.equal(await page.locator('.shop-title').count(),0);
      assert.equal(await page.locator('.buy-row').first().getAttribute('data-id'),alt);
      assert.equal(await price.inputValue(),'80');
      assert(await row(other).isHidden());
      await fits();
      await page.close();
      if(process.argv.includes('--stores-only')){console.log('Store grouping '+width+'px');continue}
    }
    async function checkFeatures(){
      const {page,capture,fits}=await openPage();
      const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
      const id='dmrp21-007',alt='dm23rp1-TR9';
      let restocked=false;
      await page.route(origin+'/guide-prices.json',route=>route.fulfill({json:{
        [id]:{url:products[id],price:180,previous:240,soldOut:false,time:Date.now()-5000},
        [alt]:{url:products[alt],soldOut:!restocked,price:120,time:Date.now()-5000}
      }}));
      await page.goto(origin+'/cards/ranking/');
      await fits();
      await capture('guide-rank');
      assert.equal(await page.locator('.leader').count(),3);
      const ranks=page.locator('.rank-list li');
      const count=await ranks.count();
      let shown=await page.locator('.rank-list li:visible').count();
      while(shown<count){
        assert.notEqual(await ranks.nth(shown-1).locator('b').textContent(),await ranks.nth(shown).locator('b').textContent());
        await page.click('#more-ranks');
        const next=await page.locator('.rank-list li:visible').count();
        assert(next>shown);
        shown=next;
      }
      assert(!await page.isVisible('#more-ranks'));
      await page.goto(origin+'/decks/pairs/');
      await page.locator('.pair summary').first().click();
      assert.equal(await page.locator('.pair .tile:visible').count(),2);
      await fits();
      await page.clock.install();
      await page.goto(origin+'/cards/'+id+'/');
      await page.click('#read-tabs [href="#printing"]');
      await page.locator('.quote b').filter({hasText:'60円 値下がり'}).waitFor();
      await page.click('.name-row .bookmark');
      await page.click('#compare-add');
      await page.selectOption('#edition',alt);
      await page.locator('.quote b').filter({hasText:'売り切れ'}).waitFor();
      assert.match(await page.getAttribute('#product','href'),/search.rakuten/);
      restocked=true;
      await page.clock.fastForward(601000);
      await page.locator('.quote b').filter({hasText:'120円'}).waitFor();
      assert.equal(await page.getAttribute('#product','href'),products[alt]);
      restocked=false;
      await page.click('#compare-add');
      await page.click('.compare-tools a');
      await page.locator('#comparison table').waitFor();
      await page.fill('#compare input','dm01-100');
      await page.click('[data-add="dm01-100"]');
      assert.equal(await page.locator('#comparison select').count(),3);
      await page.locator('#comparison .quote').first().waitFor();
      await fits();
      await capture('guide-comparison');
      await page.reload();
      await page.locator('#comparison table').waitFor();
      assert.equal(await page.locator('#comparison select').count(),3);
      await page.click('.compare-bar button');
      assert.equal(await page.locator('#comparison select').count(),0);
      await page.goto(origin+'/cards/?saved=1');
      await page.locator('.favorite-price b').filter({hasText:'値下がり'}).waitFor();
      await page.click('#favorite-drops summary');
      assert.equal(await page.locator('#favorite-drops .quote').count(),1);
      await page.selectOption('.favorite-item select',alt);
      assert(await page.locator('#favorite-drops').isHidden());
      await page.goto(origin+'/decks/list/#'+id+':2,'+alt+':1');
      await page.locator('[data-estimate]').filter({hasText:'小計 360円'}).waitFor();
      const last=page.locator('.buy-row').last();
      assert.match(await last.locator('.store-link').getAttribute('href'),/search.rakuten/);
      await last.locator('[data-price]').fill('50');
      assert.match(await page.innerText('[data-estimate]'),/合計 410円/);
      await page.locator('.buy-row select').first().selectOption('1');
      assert.match(await page.innerText('[data-estimate]'),/合計 230円/);
      await page.check('[data-group]');
      assert.match(await page.innerText('[data-estimate]'),/合計 230円/);
      await fits();
      await capture('guide-price');
      await page.goto(origin+'/cards/compare/');
      await page.fill('#compare input',alt);
      await page.click('[data-add="'+alt+'"]');
      await page.locator('#comparison td').filter({hasText:'入力単価 50円'}).waitFor();
      await page.goto(origin+paths[18]);
      await page.click('[data-cap="10000"]');
      assert.match(await page.innerText('#budget output'),/3,555円.*6,445円/);
      await fits();
      await page.close();
    }
    if(process.argv.includes('--meta-only')||!process.argv.some(s=>s.endsWith('-only'))){
      const {page,capture,fits}=await openPage();
      await page.goto(origin+'/decks/');
      await page.locator('#champions > details > summary').first().click();
      await page.locator('#champions details[open] .archive summary').first().click();
      assert(await page.locator('#champions .meta-list a:visible').count()>0);
      await fits();
      for(const id of [17,18]){
        await page.goto(origin+paths[id]);
        const recipes=page.locator('.archive:has(.try-deck)');
        assert(await recipes.count()>=3);
        for(const recipe of await recipes.all()){
          await recipe.locator('summary').click();
          assert(await recipe.locator('.try-deck').isVisible());
          assert(await recipe.locator('a[href^="/decks/list/#"]').isVisible());
          await fits();
        }
      }
      await page.goto(origin+paths[16]);
      await fits();
      await capture('guide-meta');
      const items=page.locator('.meta-deck');
      assert(await items.count()>=10);
      const sources=page.locator('.meta-sources');
      assert(!await sources.locator('ul').isVisible());
      await sources.locator('summary').click();
      assert.equal(await sources.locator('li a:visible').count(),await items.count());
      await fits();
      await sources.locator('summary').click();
      for(const item of await items.all()){
        await item.locator(':scope > summary').click();
        await fits();
        await item.locator(':scope > summary').click();
      }
      const one=items.first();
      await one.locator(':scope > summary').click();
      await one.locator(':scope > summary').evaluate(e=>e.scrollIntoView({block:'start'}));
      await capture('guide-meta-detail');
      const cost=one.locator('.meta-cost');
      await cost.locator('summary').waitFor();
      assert(!await cost.locator('input').isVisible());
      await cost.locator('summary').click();
      await fits();
      await one.locator('.meta-cost input').fill('２００');
      assert.match(await one.locator('output').innerText(),/8,000円/);
      const {print,count}=await one.locator('.meta-list li').first().evaluate(li=>({...li.dataset}));
      await page.evaluate(id=>sessionStorage.setItem('guide.unitPrices.v1',JSON.stringify({[id]:100})),print);
      await one.locator('.meta-cost input').fill('300');
      assert((await one.locator('output').innerText()).includes((12000-200*count).toLocaleString('ja-JP')+'円'));
      await cost.locator('summary').click();
      assert(!await cost.locator('input').isVisible());
      assert(await one.locator('.try-deck').isVisible());
      await one.locator('.btn:not(.try-deck)').click();
      await page.locator('.basket h2').filter({hasText:'全40枚'}).waitFor();
      await fits();
      await page.goto(preview+paths[16]);
      const altRow=page.locator('.meta-deck .meta-list li:has(.recipe-print)').first();
      if(await altRow.count()){
        const panel=page.locator('.meta-deck:has(.recipe-print)').first();
        await panel.locator(':scope > summary').click();
        await fits();
        const primary=await altRow.locator('a').first().getAttribute('href');
        const printing=await altRow.getAttribute('data-print');
        assert(!primary.includes('?'));
        await altRow.locator('.recipe-print').click();
        await page.locator('#copy-number').waitFor();
        assert.equal(new URL(page.url()).pathname,primary);
        assert.equal(await page.inputValue('#edition'),printing);
        await fits();
      }
      await page.close();
      if(process.argv.includes('--meta-only')){console.log('Meta '+width+'px');continue}
    }
    if(!process.argv.includes('--photos-only')&&!process.argv.includes('--discovery-only'))await checkNewSet();
    if(process.argv.includes('--set-only')){console.log('New set '+width+'px');continue}
    if(!process.argv.includes('--photos-only')&&!process.argv.includes('--discovery-only'))await checkFeatures();
    if(process.argv.includes('--features-only')){console.log('Features '+width+'px');continue}
    if(!process.argv.includes('--photos-only'))await checkDiscovery();
    if(process.argv.includes('--discovery-only')){console.log('Checked discovery '+width+'px');continue}
    await checkPhotoList();
    if(process.argv.includes('--photos-only')){console.log('Checked photo list '+width+'px');continue}
    await checkPersonalList();
    const {page,capture,fits}=await openPage();
    for(const url of ['/','/contact/','/privacy/','/about/','/decks/','/guides/',paths[2],paths[3],paths[4],paths[19],paths[14],paths[16],paths[17],paths[18]]){
      const res=await page.goto(origin+url);
      assert.equal(res.status(),200);
      if(url==='/'){
        assert.deepEqual(await page.locator('.tabs a').allTextContents(),['おすすめ','カード','デッキ','サプライ']);
        assert.deepEqual(await page.locator('.supplies a').allTextContents(),['スリーブ','デッキケース','ストレージ','プレイマット']);
        assert(await page.locator('.supplies a').evaluateAll(links=>links.every(a=>{
          const range=document.createRange();
          range.selectNodeContents(a.lastChild);
          return range.getClientRects().length===1;
        })),width+'px supply labels should fit on one line');
        await capture('guide-home');
        const dots=page.locator('.indicators button');
        await dots.last().click();
        await page.locator('.indicators button:last-child[aria-current="true"]').waitFor();
        await page.locator('#menu summary').click();
        assert(await page.isVisible('#menu nav'));
        await page.keyboard.press('Escape');
        assert(!await page.isVisible('#menu nav'));
        assert.equal(await page.locator('.spotlight').count(),0);
        const picture='https://hbb.afl.rakuten.co.jp/**';
        const markup=readFileSync(new URL('preview/index.html',import.meta.url),'utf8');
        const total=Math.min(4,markup.split('class="spot"').length-1);
        await page.goto(preview+'/');
        assert.equal(await page.locator('.spotlight:visible').count(),0);
        assert.equal(await page.locator('.spot').count(),0);
        const mock=route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"/>'});
        const spotURLs=new Set(await spotImages(page));
        if(total>=2){
          await page.route(url=>spotURLs.has(url.href),mock,{times:1});
          await page.reload();
          assert.equal(await page.locator('.spot').count(),1);
        }
        let requested=0;
        await page.route(picture,route=>{
          if(spotURLs.has(route.request().url()))requested++;
          return mock(route);
        });
        if(total){
          await page.reload();
          assert.equal(await page.locator('.spot').count(),total);
          assert.equal(requested,total);
          const picks=()=>page.locator('.spot .bookmark').evaluateAll(buttons=>buttons.map(b=>b.dataset.card));
          const today=await picks();
          assert.equal(new Set(today).size,total);
          if(['winner','frequent','recent'].every(group=>markup.split('data-spot="'+group+'"').length>2)){
            assert.deepEqual(await page.locator('.spot').evaluateAll(rows=>rows.map(r=>r.dataset.group)),['winner','frequent','recent','winner']);
            assert.equal(await page.locator('.spot-source time').count(),0);
            const note=await page.locator('.spotlight > small').boundingBox();
            const last=await page.locator('.spot').last().boundingBox();
            assert(note.y>=last.y+last.height);
            await page.clock.setFixedTime(new Date('2026-12-19T23:59:59+09:00'));
            await page.reload();
            const before=await picks();
            await page.clock.setFixedTime(new Date('2026-12-20T00:00:00+09:00'));
            await page.reload();
            const after=await picks();
            assert.equal(after.length,4);
            assert.equal(before[0],after[0]);
            assert(before.slice(1).every((id,i)=>id!==after[i+1]));
            assert.match(await page.locator('.spot .spot-reason').first().textContent(),/今週の1枚/);
            assert.equal(requested,3*total);
            // Inject a mock ranking for a card that already occupies the winner slot.
            const row=page.locator('.spot').first();
            const edition=new URL(await row.locator('.spot-detail').getAttribute('href'),preview).searchParams.get('print');
            const image=await row.locator('.spot-product a').evaluate(a=>a.outerHTML);
            const card={id:after[0],name:await row.locator('.spot-detail b').innerText(),civ:'水',type:'クリーチャー'};
            const checkedAt=Date.parse('2026-12-20T00:00:00+09:00');
            const ranked=rankedTemplate({day:'2026-12-20',checkedAt,pick:{url:'mock',edition,rank:35}},
              {mock:{card,edition,image}},checkedAt);
            await page.route(preview+'/',route=>route.fulfill({contentType:'text/html; charset=utf-8',
              body:markup.replace('<!-- daily-ranking -->',()=>ranked)}),{times:2});
            await page.reload();
            const ids=await picks();
            assert.equal(new Set(ids).size,4);
            assert.equal(ids[3],card.id);
            assert.equal(requested,4*total);
            assert.equal(await page.locator('.spot[data-group=sales] time').getAttribute('datetime'),'2026-12-20');
            assert.equal(await page.locator('.spot[data-group=sales] .spot-reason').innerText(),'売れ筋・楽天デイリー 35位');
            assert.equal(await page.locator('.spot[data-group=sales] .spot-source').getAttribute('href'),'https://ranking.rakuten.co.jp/daily/207659/');
            await fits();
            const failed=await page.locator('.spot[data-group=sales] img').getAttribute('src');
            const failImage=route=>route.abort();
            await page.route(failed,failImage,{times:1});
            await page.reload();
            await page.locator('.spot[data-group=sales]').waitFor({state:'detached'});
            const backup=await picks();
            assert.equal(new Set(backup).size,4);
            assert(!backup.includes(card.id));
            assert.equal(await page.locator('.spot-source').count(),0);
            assert.equal(await page.locator('.spot .bookmark:visible').count(),4);
          }
          await fits();
          const grid=page.locator('.assembly-grid .show-piece');
          const positions=await grid.evaluateAll(rows=>rows.map(row=>row.getBoundingClientRect().top));
          assert.equal(positions.length,4);
          assert.equal(new Set(positions).size,width>800?1:2);
          assert.equal(await page.locator('.duo-grid .duo').count(),3);
          const shopLinks=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
          for(const slot of await page.locator('.showcase .list-photo').all()){
            await slot.scrollIntoViewIfNeeded();
            const edition=await slot.getAttribute('data-photo');
            const product=new URL(await slot.locator('a').getAttribute('href')).searchParams.get('pc');
            const target=new URL(await slot.locator('xpath=../..').locator('.show-detail').getAttribute('href'),preview);
            assert.equal(target.searchParams.get('print')||target.pathname.split('/')[2],edition);
            assert.equal(product,shopLinks[edition]);
          }
          await fits();
          const detail=page.locator('.spot-detail').first();
          const print=new URL(await detail.getAttribute('href'),preview).searchParams.get('print');
          await detail.click();
          await page.locator('#edition-ad img').waitFor();
          assert.equal(await page.inputValue('#edition'),print);
          await page.goto(preview+'/');
        }else await page.goto(preview+'/cards/');
        const scope=total?'.spot':'#results';
        const btn=page.locator(scope+' .bookmark').first();
        await btn.click();
        assert.equal(await btn.getAttribute('aria-pressed'),'true');
        await page.reload();
        await page.locator(scope+' .bookmark[aria-pressed="true"]').waitFor();
        await page.unroute(picture);
        if(width<720)await page.locator('.dock a').last().click();
        else {
          await page.locator('#menu summary').click();
          await page.locator('#menu a').first().click();
        }
        await page.getByRole('heading',{name:'お気に入り',exact:true}).waitFor();
        assert.equal(await page.locator('#results .tile').count(),1);
        await fits();
        await page.locator('#results .tile').click();
        const selected=page.locator('.name-row .bookmark');
        await selected.waitFor();
        assert.equal(await selected.getAttribute('aria-pressed'),'true');
        await selected.click();
        await page.goto(preview+'/cards/?saved=1');
        await page.getByText('お気に入りはまだありません。',{exact:false}).waitFor();
        assert(await page.locator('#filters').isHidden());
        await page.locator('#toggle-filters').click();
        await page.locator('.filter-actions button[type=reset]').click();
        await page.locator('#results .bookmark').first().click();
        assert.equal(await page.locator('#results .bookmark[aria-pressed="true"]').count(),1);
        await page.locator('#results .bookmark[aria-pressed="true"]').click();
        await page.goto(origin+'/');
        await page.locator('header input[type=search]').fill('へぶんずげーと');
        await page.locator('header .search button').click();
        await page.getByText('1 件',{exact:true}).waitFor();
        assert.equal(await page.locator('#results .tile').count(),1);
        assert.equal(await page.locator('#results .tile').getAttribute('href'),'/cards/dm16-007/');
        await fits();
      }
      if(url===paths[17])await page.locator('.practice summary').first().click();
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
    // These guide-only reprints must not send readers to the base card's store page.
    const products=JSON.parse(readFileSync(new URL('products.json',import.meta.url)));
    for(const [base,edition] of [['dm01-100','dm24sd1-012'],['dm22rp1-1B','dm25sd1-002']]){
      await page.goto(origin+'/cards/'+base+'/?print='+edition);
      assert.equal(await page.inputValue('#edition'),edition);
      assert.equal(await page.getAttribute('#product','href'),paused.has(edition)?editionLinks(await page.innerText('#card-name'),edition).product:products[edition]);
      assert.equal(await page.innerText('#product'),paused.has(edition)?'楽天市場でこのカードを検索 ↗':'楽天市場でこのカードを見る ↗');
      await page.selectOption('#edition',base);
      if(base==='dm01-100'){
        assert.equal(await page.innerText('#product'),'楽天市場でこのカードを検索 ↗');
        assert.match(decodeURIComponent(await page.getAttribute('#product','href')),/DM01-100/);
        assert.ok(!decodeURIComponent(await page.getAttribute('#all','href')).includes('DM01-100'));
      }
      assert.notEqual(await page.getAttribute('#product','href'),products[edition]);
      await fits();
    }
    await page.goto(origin+paths[14]);
    await page.getByRole('link',{name:'「攻めの王道」の40枚を確認する →'}).click();
    await page.locator('#shopping .buy-row').first().waitFor();
    assert.equal(await rows.count(),12);
    assert.match(await summary.innerText(),/12種類・40枚/);
    await fits();
    await page.locator('#shopping .tile[href*="dm24sd1-003"]').click();
    await page.locator('#copy-number').waitFor();
    assert.equal(await page.inputValue('#edition'),'dm24sd1-003');
    assert.match(await page.locator('#edition option:checked').textContent(),/攻めの王道　3\/12/);
    await fits();
    await page.goto(origin+'/decks/list/');
    await page.getByRole('link',{name:'「守りの王道」の構築例で不足分を調べる →'}).click();
    await page.locator('[data-fill]').click();
    assert.match(await summary.innerText(),/1種類・1枚/);
    await page.getByLabel('不足のみ表示').check();
    const one=page.locator('#shopping .buy-row:visible');
    assert.equal(await one.count(),1);
    assert.equal(await one.locator('.tile').getAttribute('href'),'/cards/dmex16-021/?print=dm24sd2-002');
    await one.locator('.tile').click();
    assert.equal(new URL(page.url()).searchParams.get('print'),'dm24sd2-002');
    await page.locator('#copy-number').waitFor();
    assert.equal(await page.inputValue('#edition'),'dm24sd2-002');
    if(!paused.has('dm24sd2-002'))assert.equal(await page.getAttribute('#product','href'),products['dm24sd2-002']);
    assert.match(await page.locator('#edition option:checked').textContent(),/守りの王道　2\/11/);
    await fits();
    const rowsWithAds=JSON.parse(readFileSync(process.env.GUIDE_RAKUTEN||new URL('images.private.json',import.meta.url)));
    const checkDisclosure=async()=>{
      assert.equal(await page.locator('.notice').count(),0);
      const ads=page.locator('.ad');
      assert(await ads.count()>0);
      for(const ad of await ads.all()){
        const note=ad.locator('.ad-note');
        assert.equal(await note.count(),1);
        assert(await note.isVisible());
        assert((await note.innerText()).includes('報酬'));
        assert(await ad.evaluate(el=>{
        const label=el.querySelector('b'),link=el.querySelector('a'),note=el.querySelector('.ad-note');
        return getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'&&
          label.textContent==='広告'&&label.getBoundingClientRect().bottom<=link.getBoundingClientRect().top&&
          link.getBoundingClientRect().bottom<=note.getBoundingClientRect().top;
        }));
      }
    };
    const supplyImage='https://hbb.afl.rakuten.co.jp/**';
    await page.route(supplyImage,r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"/>'}));
    await page.goto(preview+'/guides/');
    assert.equal(await page.locator('.shelf section').count(),4);
    if(await page.locator('.shelf .ad').count())await checkDisclosure();
    await fits();
    for(const [key,article] of [['S01',2],['S02',3],['S03',4],['S07',19]]){
      if(paused.has(key)||!rowsWithAds.some(r=>r.id===key))continue;
      await page.goto(preview+paths[article]);
      await checkDisclosure();
      await fits();
    }
    const red=async selector=>{
      // Anchor navigation can leave the pointer over the link on desktop.
      const [color,hover]=await page.locator(selector).first().evaluate(el=>[getComputedStyle(el).backgroundColor,el.matches(':hover')]);
      assert.equal(color,hover?'rgb(152, 0, 0)':'rgb(191, 0, 0)');
    };
    await page.goto(preview+paths[14]);
    await red('.store-link');
    await page.goto(preview+paths[2]);
    await red('.store-link');
    await page.goto(preview+'/cards/dm01-100/');
    await page.locator('#current-print').waitFor();
    const quickProduct=async()=>{
      const quick=page.locator('.edition-actions #quick-product');
      assert(await quick.isVisible());
      assert.equal(await quick.getAttribute('href'),await page.getAttribute('#product','href'));
      assert.equal(await quick.textContent(),await page.textContent('#product'));
      assert(await quick.evaluate(el=>el.getBoundingClientRect().height>=44));
      await red('#quick-product');
    };
    await quickProduct();
    await fits();
    assert.equal(await page.locator('.notice').count(),0);
    await capture('guide-blaze');
    await page.click('#read-tabs a[href="#printing"]');
    await red('#product');
    if(!paused.has('dm24sd1-012')&&rowsWithAds.some(r=>r.id==='dm24sd1-012')){
      assert.equal(await page.locator('#edition-ad img').count(),0);
      await page.locator('#photo-show').click();
      await checkDisclosure();
      assert.equal(await page.inputValue('#edition'),'dm24sd1-012');
      assert.equal(await page.getAttribute('#product','href'),products['dm24sd1-012']);
      await page.locator('#print-options button').first().click();
      assert.equal(await page.inputValue('#edition'),'dm01-100');
      assert.equal(await page.locator('#edition-ad img').count(),0);
      assert.equal(await page.locator('#print-options [aria-pressed=true]').innerText(),'DM01-100');
    }
    await page.unroute(supplyImage);
    // Simulate a successful image response locally. No hits or clicks go to Rakuten.
    const prints=['dm26rp3-004','dm26rp3-SEC013'];
    if(prints.every(id=>rowsWithAds.some(r=>r.id===id)&&!paused.has(id))){
      const picture='https://hbb.afl.rakuten.co.jp/**';
      const requests=[];
      await page.route(picture,route=>{
        requests.push(route.request().url());
        return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="171" height="240"><rect width="171" height="240" rx="8" fill="#dae6fc"/><text x="85" y="125" text-anchor="middle" font-size="14" fill="#354e85">テスト用画像</text></svg>'});
      });
      await page.goto(preview+'/cards/'+prints[0]+'/?print=dm26rp3-SEC999');
      await page.getByText('指定された収録番号が見つかりません。',{exact:false}).waitFor();
      assert.equal(await page.inputValue('#edition'),'');
      for(const selector of ['#quick-product','#product','#copy-number','#official','#edition-ad img'])
        assert.equal(await page.isVisible(selector),false);
      assert.equal(requests.length,0);
      await fits();
      for(const [i,print] of prints.entries()){
        await page.selectOption('#edition',print);
        assert.equal(new URL(page.url()).searchParams.get('print'),print);
        await page.locator('#edition-ad img').waitFor();
        await page.click('#read-tabs a[href="#printing"]');
        assert(await page.isVisible('#product'));
        assert.equal(await page.getAttribute('#product','href'),products[print]);
        await red('#product');
        await quickProduct();
        const ad=page.locator('#edition-ad a');
        assert.equal(await ad.count(),1);
        await checkDisclosure();
        assert.equal(new URL(await ad.getAttribute('href')).searchParams.get('pc'),products[print]);
        assert.equal(requests.length,i+1);
        assert.equal(requests[i],await ad.locator('img').getAttribute('src'));
        const w=async()=> (await ad.locator('img').boundingBox()).width;
        const initial=await w();
        await page.click('#gallery .enlarge');
        assert(await w()>initial,'Zoom at '+width+'px');
        await fits();
        await page.click('#gallery .enlarge');
        await fits();
      }
      assert.notEqual(requests[0],requests[1]);
      await page.goto(preview+'/cards/'+prints[0]+'/?print='+prints[1].toUpperCase());
      await page.locator('#edition-ad img').waitFor();
      assert.equal(await page.inputValue('#edition'),prints[1]);
      assert.deepEqual(requests,[requests[0],requests[1],requests[1]]);
      assert(!(await page.innerText('.crumb')).includes(prints[0].toUpperCase()));
      await capture('guide-photo');
      const track=page.locator('#edition-ad');
      assert(await track.evaluate(el=>el.scrollLeft>=el.clientWidth-1));
      await track.evaluate(el=>el.scrollLeft=0);
      await page.waitForFunction(id=>document.querySelector('#edition').value===id,prints[0]);
      assert.equal(await page.innerText('#current-print'),prints[0].toUpperCase());
      assert.equal(await page.getAttribute('#product','href'),products[prints[0]]);
      assert.equal(new URL(await page.getAttribute('#official','href')).searchParams.get('id'),prints[0]);
      assert.equal(new URL(page.url()).searchParams.get('print'),prints[0]);
      assert.equal(await page.locator('#edition-ad img').count(),1);
      await page.locator('#photo-next').click();
      assert.equal(await page.inputValue('#edition'),prints[1]);
      assert.equal(await page.getAttribute('#product','href'),products[prints[1]]);
      await page.locator('#photo-prev').click();
      await page.locator('#print-options button').last().click();
      assert.equal(await page.innerText('#number'),prints[1].toUpperCase());
      assert.equal(await page.locator('#print-options [aria-pressed=true]').count(),1);
      const last='dmart23-005';
      if(!paused.has(last)&&rowsWithAds.some(r=>r.id===last)){
        await page.goto(preview+'/cards/dmrp21-007/?print='+last);
        await page.locator('#edition-ad img').waitFor();
        assert.equal(await page.getAttribute('#product','href'),products[last]);
        assert(await track.evaluate(el=>Math.abs(el.scrollLeft+el.clientWidth-el.scrollWidth)<2));
        const current=page.locator('#print-options [aria-pressed=true]');
        assert((await current.innerText()).includes(last.toUpperCase()));
        assert(await current.evaluate(b=>b.getBoundingClientRect().right<=innerWidth));
        await page.selectOption('#edition','dm23bd4-018');
        assert.equal(await page.locator('#edition-ad img').count(),0);
        assert.match(decodeURIComponent(await page.getAttribute('#product','href')),/DM23BD4-018/);
        await fits();
      }
      await page.unroute(picture);
    }
    const id=rowsWithAds.find(row=>!/^S[0-9]+$/.test(row.id)&&row.source.includes('<img ')&&!paused.has(row.id))?.id;
    if(!id){await page.close();console.log('Completed '+width+'px, no eligible ad image');continue}
    const card=JSON.parse(readFileSync(new URL('public/cards.json',import.meta.url))).find(c=>[c.id,...c.prints].includes(id));
    await page.goto(preview+'/cards/'+card.id+'/?print='+id);
    await page.click('#read-tabs a[href="#printing"]');
    await page.locator('#fallback').waitFor();
    await red('#product');
    assert.equal(await page.isVisible('#edition-ad .ad-note'),false);
    await quickProduct();
    assert.equal(await page.innerText('#product'),'楽天市場でこのカードを検索 ↗');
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
