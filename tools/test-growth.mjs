// Load only local deployment assets. No external messages, analytics or real rooms.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,sep} from 'node:path';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const root=resolve(process.env.DOMAIN_PUBLIC);
const origin='https://duema-deck-lab.com';
const browser=await (process.argv.includes("--webkit")?webkit.launch():chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'}));
try{
 for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:width<600?760:920},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
  const events=[],errors=[];
  await context.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==origin)return route.abort();
   if(['/api/activity','/api/insights'].includes(u.pathname)){
    events.push(req.postDataJSON());return route.fulfill({status:204});
   }
   const file=resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
   if(!file.startsWith(root+sep)||!existsSync(file))return route.fulfill({status:404,body:''});
   // Simulate confirmed sign-out and registration without calling Firebase.
   if(u.pathname==='/account.js'&&u.search!=='?local-original')return route.fulfill({
    contentType:'application/javascript',body:`import {createAccountClient as realClient} from './account.js?local-original';
     export * from './account.js?local-original';
     export const createAccountClient=options=>realClient({...options,
      fetchConfig:async()=>({schemaVersion:1,firebase:{projectId:'duema-example',authDomain:'duema-example.firebaseapp.com',apiKey:'AIza'+'x'.repeat(35),appId:'1:123:web:abc123'}}),
      createAdapter:async()=>({
       watch(cb){window.testAuth=cb;queueMicrotask(()=>cb(null));return ()=>{}},
       read:async()=>null
      })});`
   });
   // The compact board hides both names. Expose just the deck labels in this isolated fixture.
   if(u.pathname==='/app.js')return route.fulfill({contentType:'application/javascript',body:readFileSync(file,'utf8')+'\nglobalThis.fixtureDecks=()=>battle?.decks.map(d=>d.name);globalThis.fixtureCards=()=>battle?.decks[0].cards;globalThis.openShare=(direct=false)=>shareDeck(BEGINNER_DECKS[0],direct);globalThis.legendFixture=clear=>{view="challenge";legendStages=true;if(clear)saved.heroProgress=Object.fromEntries(CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]).map(id=>[id,{wins:1}]));render()};globalThis.finishTrial=()=>{battle.state.winner=0;render()};'});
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
   await fits();
   assert.equal(await p.locator('[data-action=activity-info]').count(),0);
   if(width===390){
    await click('[data-view=account]:visible');
    assert.equal(await p.locator('[data-action=activity-info]').count(),0);
    await p.goto(origin+'/guide/?dlx=20261231-01',{waitUntil:'networkidle'});
    assert.equal(events.filter(x=>x.source==='x'&&x.firstSource&&x.post==='20261231-01').length,1);
    await p.reload({waitUntil:'networkidle'});
    assert.equal(events.filter(x=>x.source==='x').length,1);
    await p.locator('nav a[href="/"]').first().evaluate(a=>a.click());
    await p.locator(quick).waitFor();
    await p.waitForLoadState('networkidle');
    assert(events.some(x=>x.kind==='page'&&x.subject==='app'));
    assert(events.some(x=>x.kind==='page'&&x.subject==='guide'));
    assert(events.every(x=>Object.keys(x).every(k=>['kind','subject','source','first','firstSource','post'].includes(k))));
    assert.equal(events.filter(x=>x.first).length,1);
    assert.equal(await p.evaluate(()=>localStorage.getItem('decklab.activity.v1')),null);
    assert.match(await p.evaluate(()=>localStorage.getItem('decklab.insights.day')),/^\d{4}-\d{2}-\d{2}$/);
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
   if(width===390){
    await p.waitForLoadState('networkidle');
    assert.deepEqual(events.filter(x=>x.kind==='xStart'),[{kind:'xStart',subject:'20261231-01'}]);
   }
   await p.goto(origin+'/guide/');
   const fast=p.locator('a[href="/#quick-cpu"]').first();
   assert.equal(await fast.count(),1);
   await p.goto(new URL(await fast.getAttribute('href'),origin).href);await battle();
   assert.equal(new URL(p.url()).hash,'');
   await p.waitForLoadState('networkidle');
   assert.equal(events.filter(x=>x.kind==='xStart').length,width===390?1:0);
   for(const path of ['/cards/dm26rp4/','/decks/meta/jokers/','/decks/beginner/','/decks/budget/']){
    await p.goto(origin+path);await fits();
    const launch=p.locator('a[href*="#play="]').first();
    const archive=launch.locator('xpath=ancestor::details[1]');
    if(await archive.count())await archive.locator('summary').first().click();
    await launch.click();await battle();
    if(path.includes('/meta/'))assert.deepEqual(await p.evaluate(()=>globalThis.fixtureDecks()),['赤零ジョーカーズ','創世竜系']);
   }
   await p.goto(origin+'/cards/dm01-101/');await fits();
   await click('.trial-cta a');await battle();
   assert.ok(await p.evaluate(()=>fixtureCards().some(c=>c.id==='dm01-101')));
   if(width===320){
    // Force only the terminal state to exercise the real post-game controls.
    await p.evaluate(()=>finishTrial());
    if(!await p.locator('.finish-review summary:visible').count())await p.getByText('対戦結果',{exact:true}).first().click();
    await click('.finish-review summary:visible');await click('[data-action=share-result]:visible');
    await p.locator('#result-preview').waitFor();
    assert.equal(await p.locator('dialog .dialog-content').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    const message=await p.locator('dialog a[href^="https://line.me"]').getAttribute('href');
    assert.equal(new URL(message).searchParams.get('text').split('\n').at(-1),origin+'/#quick-cpu');
    await click('dialog [data-action=close-dialog]');
    await click('[data-action=trial-edit]:visible');await p.locator('.editor-layout').waitFor({state:'attached'});
    await fits();
   }
   await p.goto(origin+'/decks/');
   await p.locator('.weekly-pick .week-game:visible').waitFor();await fits();
   const challenge=p.locator('#champions ~ * a[href*="#versus="],.archive a[href*="#versus="]').first();
   const expected=await challenge.evaluate(a=>JSON.parse(decodeURIComponent(a.hash.slice(8))).name);
   await p.goto(await challenge.getAttribute('href'));await battle();
   assert.equal((await p.evaluate(()=>fixtureDecks()))[1],expected);
   for(const page of ['diagnosis','cpu']){
    await p.goto(origin+'/decks/'+page+'/');await fits();await click('.learn-intro .btn');
    await p.locator('.match-prep').waitFor();await fits();
   }
   await p.goto(origin+'/guide/');await p.goto(origin+'/');
   await p.waitForFunction(()=>!!globalThis.openShare&&document.querySelector('.dashboard-grid'));
   await p.evaluate(()=>{
    Object.defineProperty(navigator,'canShare',{value:({files})=>files[0].type==='image/png'});
    Object.defineProperty(navigator,'share',{value:async({files,text})=>{window.sentImage=[files[0].name,text]}});
    openShare();
   });
   const line=p.locator('#deck-social a[href^="https://line.me"]');
   const link=new URL(await line.getAttribute('href')).searchParams.get('text').split('\n').at(-1);
   assert.ok(link.startsWith(origin+'/#deck'));await fits();
   assert.equal(await p.locator('#deck-social img').count(),0);
   await click('#deck-social summary');
   await p.locator('#deck-social img').waitFor();
   const xLink=new URL(new URL(await p.locator('#deck-social a[href^="https://twitter.com"]').getAttribute('href')).searchParams.get('url'));
   assert.match(xLink.search,/^\?dlx=\d{8}-deck-[a-f0-9]{8}$/);
   xLink.searchParams.delete('dlx');
   assert.equal(xLink.href,link);
   assert.equal(await p.locator('#deck-social a[download]').getAttribute('href'),await p.locator('#deck-social img').getAttribute('src'));
   await click('#deck-social button');
   assert.deepEqual(await p.evaluate(()=>[sentImage[0],sentImage[1].split('\n').at(-1)]),['decklab-deck.png',link]);
   await click('#deck-qr summary');
   await p.locator('a[download="decklab-qr.svg"]').waitFor();await fits();
   await p.goto(origin+'/decks/');await p.goto(link);
   await p.locator('#copy-incoming').waitFor();
   assert.ok(await p.locator('dialog .dialog-content').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await click('#copy-incoming');
   if(width===320)await p.getByText('保管中の下書きがあります',{exact:true}).first().waitFor();
   else await p.locator('.editor-layout').waitFor({state:'attached'});
   await fits();
   await p.goto(origin+'/decks/');await p.goto(link);
   await click('#fight-incoming');await battle();
   assert.equal((await p.evaluate(()=>fixtureDecks()))[1],'火の練習デッキ');
   await p.goto(origin+'/decks/');await p.goto(link);
   await click('#play-incoming');await battle();
   assert.equal((await p.evaluate(()=>fixtureDecks()))[0],'火の練習デッキ');
   await p.goto(origin+'/decks/');await p.goto(origin+'/');
   await p.waitForFunction(()=>!!globalThis.openShare&&document.querySelector('.dashboard-grid'));
   await p.evaluate(()=>openShare(true));
   await p.locator('#deck-social img').waitFor();await fits();
   await click('dialog [data-action=close-dialog]');
   await p.evaluate(()=>legendFixture(false));
   assert.equal(await p.locator('[data-action=share-legend]').count(),0);
   await p.evaluate(()=>legendFixture(true));
   await click('[data-action=share-legend]');
   await p.locator('#result-preview').waitFor();await fits();
   assert.match(await p.locator('#result-preview').getAttribute('alt'),/全シリーズ・全員撃破/);
   assert.equal(new URL(await p.locator('dialog a[href^="https://line.me"]').getAttribute('href')).searchParams.get('text').split('\n').at(-1),origin+'/#start=legend');
   // Reset only this isolated test context so a previous game cannot hide onboarding.
   await p.goto(origin+'/decks/');
   await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
   await p.goto(origin+'/');
   await p.locator(quick).waitFor();
   await p.evaluate(()=>testAuth({uid:'fixture',name:'テスト'}));
   assert.equal(await p.locator('.quick-duel').count(),0);
   await p.evaluate(()=>testAuth(null));
   await p.reload();
   await p.waitForFunction(()=>window.testAuth&&document.querySelector('.dashboard-grid'));
   assert.equal(await p.locator('.quick-duel').count(),0);
   await click('[data-view=duel]:visible');
   assert.equal(await p.locator('.quick-duel').count(),0);
   await p.getByText('CPUと対戦',{exact:true}).first().waitFor();
   assert.deepEqual(errors,[]);
   console.log(width+'px, quick, guide, weekly, trial, challenge, search and sharing passed');
  }catch(err){
   console.error(width,new URL(p.url()).pathname,errors,(await p.locator('body').innerText()).slice(0,200),(await p.locator('#toast').textContent().catch(()=>''))?.slice(0,100));throw err;
  }finally{await context.close()}
 }
}finally{await browser.close()}
