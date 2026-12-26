// Test only local files in an isolated browser profile. No user data or real image requests.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {PRESETS} from '../dist/decks.js';
import {cardPrinting} from '../dist/card-printings.js';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
// Requests for both origins are fulfilled locally by context.route below.
const hosted=process.argv.includes('--hosted');
const combined=process.env.DOMAIN_PUBLIC;
const app=combined?'https://duema-deck-lab.com':hosted?'https://atsushisora.github.io':'http://127.0.0.1:4173',guide=combined||hosted?'https://duema-deck-lab.com':'http://127.0.0.1:4174';
const errors=[];
const id='dm28-002',prints=['dmbd18-se06','dmc66-026',id,id];
const deck={...structuredClone(PRESETS[0]),id:'local-editor',name:'非公開テスト',category:'自分',cardArt:{[id]:[prints[0]]}};
deck.cards[0]={id,count:4};
const context=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true,serviceWorkers:'block'});
context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
context.setDefaultTimeout(15000);
await context.route('**/*',route=>{
  const url=new URL(route.request().url());
  const base=url.origin===app?(combined||'dist'):url.origin===guide?'guide/public':'';
  if(!base){
    // Only enable the desired new printing. The first alternate has no working image.
    if(url.hostname==='dm.takaratomy.co.jp'&&url.pathname.endsWith('/dmc66-026.jpg'))
      return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="250" height="350"/>'});
    if(combined&&url.hostname==='hbb.afl.rakuten.co.jp'&&route.request().resourceType()==='image'&&route.request().frame().url().startsWith(guide+'/')&&new URL(route.request().frame().url()).pathname!=='/')return route.abort();
    if(url.hostname.includes('rakuten.co.jp'))errors.push('Unexpected shopping request');
    return route.abort();
  }
  const dir=resolve(base),file=resolve(dir,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':''));
  if(!file.startsWith(dir+sep)||!existsSync(file))return route.fulfill({status:404,body:'Missing'});
  return route.fulfill({path:file});
});
await context.addInitScript(({app,deck})=>{
  const key='duema-deck-lab-v1';
  if(location.origin===app&&location.pathname==='/'&&!sessionStorage.getItem('initialized')){
    sessionStorage.setItem('initialized','yes');
    localStorage.setItem(key,JSON.stringify({decks:[deck],history:[],selected:deck.id,friends:[]}));
  }
},{app,deck});
const page=await context.newPage();
const tap=action=>page.locator('[data-action="'+action+'"]:visible').first().tap();
// WebKit can stall closing a newly opened tab. Return to the app and
// let browser.close() release all tabs at the end of the test.
const returnToApp=tab=>browser.browserType().name()==='webkit'?page.bringToFront():tab.close();
async function openGuide(link){
  const href=new URL(await link.getAttribute('href'),page.url()).href;
  assert.equal(new URL(href).origin,guide);
  assert(!decodeURIComponent(href).includes(deck.name));
  assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
  const [tab]=await Promise.all([context.waitForEvent('page'),link.tap()]);
  await tab.waitForURL(href);
  return tab;
}
async function checkReport(link,printing){
  const tab=await openGuide(link);
  const url=new URL(tab.url());
  assert.equal(url.pathname,'/contact/');
  assert.equal(url.search,'');
  assert(url.hash.startsWith('#card-report?'));
  const params=new URLSearchParams(url.hash.split('?')[1]);
  assert.deepEqual([...params.keys()].sort(),printing?['card','number','version']:['version']);
  await tab.locator('#report-fields').waitFor();
  const release=JSON.parse(readFileSync(resolve(combined,'release.json'),'utf8'));
  assert.equal(params.get('version'),release.version);
  assert.equal(await tab.innerText('#report-version'),'対戦アプリのバージョン　v'+release.version);
  if(printing){
    assert.match(await tab.inputValue('[name=card]'),/パーフェクト・ギャラクシー/);
    assert.equal(await tab.inputValue('[name=number]'),printing.toUpperCase());
  }else{
    assert.equal(await tab.inputValue('[name=card]'),'');
    assert.equal(await tab.inputValue('[name=number]'),'');
    await tab.fill('[name=card]','確認用のカード');
  }
  // Keep the real clipboard and external mail handlers untouched.
  await tab.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await tab.fill('[name=problem]','マナの支払い後に止まった');
  await tab.locator('#copy-report').tap();
  const text=await tab.inputValue('#report-text');
  assert(text.includes('マナの支払い後に止まった')&&text.includes('対戦アプリ：v'+params.get('version')));
  if(printing)assert(text.includes('収録番号：'+printing.toUpperCase()));
  assert(!text.includes(deck.name)&&!text.includes(deck.id));
  assert.equal(tab.url(),url.href);
  await returnToApp(tab);
}
async function verify(mode){
  const row=page.locator('[data-card-id="'+id+'"]');
  await row.waitFor();
  await page.locator('#deck-card-search').fill('パーフェクト・ギャラクシー');
  assert.equal(await page.locator('.deck-content-card').count(),1);
  const copies=row.locator('.deck-art-copies button');
  await copies.first().waitFor();
  assert.equal(await copies.count(),4);
  for(const i of [1,2,0]){
    console.log(mode,'copy',i+1);
    const button=copies.nth(i);
    assert.equal(await button.getAttribute('data-art-id'),prints[i]);
    await button.tap();
    const dialog=page.locator('dialog[open]');
    const link=dialog.getByRole('link',{name:/詳細・購入先/});
    await link.waitFor();
    const print=prints[i]===id?null:prints[i];
    assert.equal(await dialog.locator('.card-info-head [data-card-art]').getAttribute('data-card-print'),print);
    assert.equal(new URL(await link.getAttribute('href')).searchParams.get('print'),print);
    if(i===0)await dialog.locator('.card-info-head .image-unavailable').waitFor();
    if(i===1)await dialog.locator('.card-info-head .image-loaded').waitFor();
    if(combined&&mode==='saved deck'&&i!==0)await checkReport(dialog.locator('.card-report-link'),prints[i]);
    const sameTab=combined&&mode==='saved deck';
    if(sameTab){
      assert.equal(await link.getAttribute('target'),null);
      assert.equal(new URL(await link.getAttribute('href')).origin,guide);
      await link.tap();
    }
    const tab=sameTab?page:await openGuide(link);
    await tab.locator('#copy-number').waitFor();
    assert.equal(await tab.inputValue('#edition'),prints[i]);
    assert.equal(await tab.innerText('#current-print'),prints[i].toUpperCase());
    if(sameTab){
      await page.goBack();
      await row.waitFor();
      if(!await dialog.isVisible())continue;
    }else await returnToApp(tab);
    await tap('close-dialog');
  }
  const basket=await openGuide(page.getByRole('link',{name:/不足カード・購入リスト/}));
  assert.match(await basket.innerText('.basket h2'),/全40枚中、不足 10種類・40枚/);
  assert.equal(await basket.locator('.buy-row').count(),12);
  for(const [p,n] of [[prints[0],1],[prints[1],1],[id,2]]){
    const select=basket.locator('select[aria-label*=" '+p+' "]');
    await select.waitFor();
    assert.equal(await select.locator('option').count(),n+1);
    await select.selectOption(String(n));
  }
  assert.match(await basket.innerText('.basket h2'),/9種類・36枚/);
  await returnToApp(basket);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  console.log(browser.browserType().name(),mode,'40 cards, 10 types, 12 printings OK');
}
async function verifyOwned(){
  await page.goto(guide+'/decks/#deck-fit');
  const select=page.locator('#deck-fit');
  await select.locator('.deck-fit').first().waitFor();
  assert.equal(await select.locator('.play-owned').count(),0);
  const recipes=await select.locator('script').evaluate(el=>JSON.parse(el.textContent));
  const cards=JSON.parse(readFileSync(resolve(combined,'cards.json')));
  const choices=new Map(cards.flatMap(c=>c.prints.map(p=>[p,cardPrinting(c.id,p)?.id])));
  const recipe=recipes.find(r=>Object.keys(r.cards).some(print=>choices.get(print)));
  const alternate=Object.keys(recipe.cards).map(print=>choices.get(print)).find(Boolean);
  await page.evaluate(items=>localStorage.setItem('guide.collection.v1',JSON.stringify(items)),recipe.cards);
  await page.reload();
  const editLink=page.getByRole('link',{name:recipe.name+'を手持ちの40枚で編集'});
  await editLink.tap();
  await page.locator('#deck-name').waitFor();
  assert.equal(await page.inputValue('#deck-name'),recipe.name);
  assert.equal(new URL(page.url()).hash,'');
  const stored=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.equal((await stored('duema-deck-lab-v1')).decks.length,1);
  await tap('save-deck');
  await page.locator('.deck-view-entry').first().waitFor();
  const decks=(await stored('duema-deck-lab-v1')).decks;
  const made=decks.find(d=>d.name===recipe.name);
  assert.equal(made.cards.reduce((n,r)=>n+r.count,0),40);
  assert(Object.values(made.cardArt).flat().includes(alternate));
  assert.deepEqual(await stored('guide.collection.v1'),recipe.cards);
  const variant=recipes.find(r=>r.key==='dm26sd1-m');
  const inventory={...variant.cards,'dm06-110':1};
  inventory['dm26sd1-m013']--;
  await page.evaluate(items=>localStorage.setItem('guide.collection.v1',JSON.stringify(items)),inventory);
  await page.goto(guide+'/decks/#deck-fit');
  await select.locator('.deck-fit').first().waitFor();
  await page.check('[data-swap-ready]');
  await page.fill('[data-fit-search]','DM26SD1-M013');
  assert.equal(await select.locator('.deck-fit').count(),1);
  assert.equal(await select.locator('[data-swap-count]').innerText(),'1件');
  await page.locator('.fit-swap summary').tap();
  await page.locator('.fit-swap .play-owned').tap();
  await page.locator('#deck-name').waitFor();
  assert.equal(await page.inputValue('#deck-name'),variant.name+'（入れ替え案）');
  const draft=(await stored('duema.editorDraft.v1')).deck;
  assert.equal(draft.cards.reduce((s,r)=>s+r.count,0),40);
  assert.equal(draft.cards.find(r=>r.id==='dm06-110').count,1);
  assert.equal(draft.cards.find(r=>r.id==='dmsd17-014').count,3);
  assert.deepEqual((await stored('duema-deck-lab-v1')).decks,decks);
  assert.deepEqual(await stored('guide.collection.v1'),inventory);
  // Save in the isolated profile before the independent "new deck" scenario.
  // Otherwise the app correctly resumes the unsaved replacement draft.
  await tap('save-deck');
  await page.locator('.deck-view-entry').first().waitFor();
  const afterSwap=(await stored('duema-deck-lab-v1')).decks;
  assert.equal(afterSwap.length,decks.length+1);
  assert.deepEqual(afterSwap.find(d=>d.name===draft.name).cards,draft.cards);
  for(const prev of decks)assert.deepEqual(afterSwap.find(d=>d.id===prev.id),prev);
  assert.deepEqual(await stored('guide.collection.v1'),inventory);
  await page.evaluate(items=>localStorage.setItem('guide.collection.v1',JSON.stringify(items)),recipe.cards);
  await page.goto(guide+'/cards/'+id+'/');
  await page.selectOption('#edition',prints[1]);
  const add=page.getByRole('link',{name:'デッキに追加'});
  assert.equal(await add.getAttribute('href'),'/#add='+id+'&print='+prints[1]);
  await add.tap();
  await page.locator('[data-action="lab-target"]:not([data-deck])').tap();
  const apply=page.locator('[data-action="lab-apply"]');
  assert.equal(await apply.getAttribute('data-print'),prints[1]);
  await apply.tap();
  const extra=await context.newPage();
  await extra.goto(guide+'/cards/'+id+'/?print='+prints[0]);
  await extra.getByRole('link',{name:'デッキに追加'}).tap();
  await apply.waitFor();
  assert.equal(await apply.getAttribute('data-print'),prints[0]);
  await returnToApp(extra);
  await apply.tap();
  assert.deepEqual((await stored('duema.editorDraft.v1')).deck.cardArt[id],[prints[1],prints[0]]);
  assert.deepEqual((await stored('duema-deck-lab-v1')).decks,afterSwap);
  assert.deepEqual(await stored('guide.collection.v1'),recipe.cards);
  const missing=cards.find(c=>c.id===id).prints.find(p=>!choices.get(p));
  if(missing){
    await page.goto(guide+'/cards/'+id+'/?print='+encodeURIComponent(missing));
    await add.tap();
    await apply.waitFor();
    assert.match(await page.locator('dialog[open]').innerText(),/標準の絵柄で追加/);
    await apply.tap();
    const current=(await stored('duema.editorDraft.v1')).deck;
    assert.deepEqual(current.cardArt[id],[prints[1],prints[0]]);
    assert.equal(current.cards.find(c=>c.id===id).count,3);
  }
  console.log('Owned deck, URL and cross-tab printing choices OK');
}
async function verifyReportDraft(){
  assert(combined);
  await page.goto(app+'/');
  await page.locator('.dashboard-grid [data-view="duel"]').tap();
  await page.locator('[data-view="beginner"]:visible').first().tap();
  await tap('beginner-start');
  await tap('close-dialog');
  await tap('manual-log');
  await tap('manual-bug-report');
  const card='テスト & カード',effect='処理が進まない <確認>',memo='手順1\n手順2';
  await page.fill('#issue-card',card);
  await page.fill('#issue-effect',effect);
  await page.fill('#issue-memo',memo);
  await tap('issue-report-preview');
  const contextLine=await page.innerText('.screenshot-report-context');
  const [tab]=await Promise.all([context.waitForEvent('page'),tap('issue-open-form')]);
  await tab.locator('#report-status').filter({hasText:'引き継ぎました'}).waitFor();
  assert.equal(await tab.evaluate(()=>window.opener===null),true);
  assert.match(tab.url(),/^https:\/\/duema-deck-lab\.com\/contact\/#card-report\?version=[\d.]+$/);
  assert.equal(await tab.inputValue('[name=card]'),card);
  assert.equal(await tab.inputValue('[name=scene]'),'CPU対戦');
  assert.equal(await tab.inputValue('[name=problem]'),effect+'\n'+memo);
  assert((await tab.innerText('#report-version')).includes('チュートリアル · '+contextLine.replace('TURN','ターン')));
  assert(!await tab.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)].some(s=>s.includes('手順1'))));
  await tab.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await tab.locator('[name=problem]').fill('編集後の状況');
  await tab.locator('#copy-report').tap();
  const text=await tab.inputValue('#report-text');
  assert(text.includes('編集後の状況')&&text.includes('対戦状況：')&&text.includes(card));
  assert(!text.includes(effect)&&!text.includes('直近のログ')&&!text.includes(deck.name));
  await tab.reload();
  await tab.locator('#report-fields').waitFor();
  assert.equal(await tab.inputValue('[name=problem]'),'');
  await returnToApp(tab);
  await tap('issue-report-edit');
  assert.equal(await page.inputValue('#issue-memo'),memo);
  await tap('issue-report-log');
  await tap('close-dialog');
  assert.equal(await page.locator('#dialog[open]').count(),0);
  await tap('manual-options');
  await tap('battle-report');
  const note=page.locator('#battle-report-note');
  await note.fill('試'.repeat(1201));
  await tap('issue-open-form');
  assert.match(await page.innerText('#report-transfer-status'),/1,200文字/);
  assert.equal((await note.inputValue()).length,1201);
  await note.fill('対戦メモのみ');
  const [draft]=await Promise.all([context.waitForEvent('page'),tap('issue-open-form')]);
  await draft.locator('#report-status').filter({hasText:'引き継ぎました'}).waitFor();
  assert.equal(await draft.inputValue('[name=card]'),'');
  assert.equal(await draft.inputValue('[name=number]'),'');
  assert.equal(await draft.inputValue('[name=problem]'),'対戦メモのみ');
  await returnToApp(draft);
  assert.equal(await note.inputValue(),'対戦メモのみ');
  await tap('close-dialog');
  // A slow app must not replace a user's first edit, even if they clear it again.
  const late=await context.newPage();
  await late.addInitScript(()=>{
    window.BroadcastChannel=class {
      constructor(){window.testChannel=this}
      postMessage(data){this.ready=data}
      close(){this.closed=true}
    };
  });
  const transfer=app+'/contact/#card-report?version=1.0.0&transfer=11111111-1111-1111-1111-111111111111';
  await late.goto(transfer);
  await late.locator('#report-fields').waitFor();
  assert.equal(await late.evaluate(()=>testChannel.ready),'ready');
  await late.fill('[name=problem]','入力中');
  await late.fill('[name=problem]','');
  assert(await late.evaluate(()=>testChannel.closed&&!testChannel.onmessage));
  await late.goto('about:blank');
  await late.goto(transfer);
  await late.locator('#report-fields').waitFor();
  await late.evaluate(()=>testChannel.onmessage({data:{card:'引き継がない',number:'',scene:'CPU対戦',problem:'長'.repeat(1201),context:'ターン 1'}}));
  assert.equal(await late.inputValue('[name=card]'),'');
  assert.match(await late.innerText('#report-status'),/受け取れませんでした/);
  // Use the versions actually bundled together, without signing into a live room.
  const {version,friendVersion}=JSON.parse(readFileSync(resolve(combined,'release.json'),'utf8'));
  // The menu opens a new document, not a hash-only navigation in the previous form.
  await late.goto('about:blank');
  await late.goto(guide+'/contact/#card-report?version='+version+'&scene=friend'+(friendVersion?'&rules='+friendVersion:''));
  await late.locator('#report-fields').waitFor();
  assert.equal(await late.inputValue('[name=scene]'),'友達対戦');
  assert.equal(await late.inputValue('[name=card]'),'');
  await late.fill('[name=card]','確認用');
  await late.fill('[name=problem]','状況の確認');
  await late.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await late.locator('#copy-report').tap();
  const friendText=await late.inputValue('#report-text');
  assert(friendText.includes('発生した場面：友達対戦')&&friendText.includes('対戦アプリ：v'+version));
  if(friendVersion)assert(friendText.includes('友達対戦のカード処理　v'+friendVersion));
  await late.locator('.report-options summary').tap();
  await late.selectOption('[name=scene]','CPU対戦');
  await late.locator('#copy-report').tap();
  assert(!(await late.inputValue('#report-text')).includes('友達対戦'));
  assert(!(await late.innerText('#report-version')).includes('友達対戦'));
  await returnToApp(late);
  console.log('Battle report draft, manual edit protection, invalid packet and return to board OK');
}
async function verifyDeckFlow(){
  if(combined){
    await page.goto(app+'/');
    await page.locator('.dashboard-grid').waitFor();
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),app+'/');
    assert.equal(await page.locator('[href*="afl.rakuten.co.jp"]').count(),0);
    const link=page.locator('.home-supplies-link');
    assert.equal(await link.locator('span').innerText(),'カード・デッキ・サプライを探す');
    assert.equal(await link.getAttribute('href'),'/guide/');
    assert.equal(await link.getAttribute('target'),null);
    for(const width of [320,390,1280,375]){
      await page.setViewportSize({width,height:667});
      const rect=await link.boundingBox();
      const grid=await page.locator('.dashboard-grid').boundingBox();
      if(width===390&&process.argv.includes('--screenshots')){
        await page.screenshot({path:'tmp/launch/supplies-'+browser.browserType().name()+'.png',fullPage:true});
      }
      assert(rect&&rect.height>=44&&rect.x>=0&&rect.x+rect.width<=width);
      assert(rect.y+rect.height<=grid.y,'The guide should appear above the four home actions');
      await link.scrollIntoViewIfNeeded();
      await link.tap({trial:true});
      assert.equal(await page.locator('.dashboard-grid .home-card').count(),4);
    }
    const tab=page;
    await link.tap();
    await tab.waitForURL(guide+'/guide/');
    assert.equal(await tab.locator('link[rel=canonical]').getAttribute('href'),guide+'/guide/');
    assert.equal(await tab.locator('header .brand').getAttribute('href'),'/guide/');
    await tab.locator("#menu summary").tap();
    assert.equal(await tab.locator('a[href="/"]').first().innerText(),'対戦アプリを開く');
    await page.goBack();
    await page.locator('.dashboard-grid').waitFor();
    const help=page.locator('.home-help');
    const paths=await help.locator('a').evaluateAll(links=>links.map(a=>new URL(a.href).pathname));
    assert.deepEqual(paths,['/contact/','/faq/','/contact/','/about/','/terms/','/privacy/']);
    for(const path of new Set(paths))assert(existsSync(resolve(combined,'.'+path+'index.html')),path);
    await checkReport(help.locator('.card-report-link'));
    await tap('app-menu');
    assert.equal(await page.locator('.app-menu-tools a').getAttribute('href'),'/guide/');
  }
  await page.goto(app+'/?view=decks');
  await tap('edit');
  await page.locator('[data-action="editor-tab"][data-tab="cards"]').first().tap();
  await page.locator('#card-search').fill('パーフェクト・ギャラクシー');
  const entry=page.locator('.catalog-card').filter({has:page.locator('[data-id="'+id+'"]')}).locator('.card-guide-link');
  await entry.waitFor();
  const detail=await openGuide(entry);
  await detail.locator('#copy-number').waitFor();
  assert.equal(await detail.inputValue('#edition'),prints[0]);
  await returnToApp(detail);
  await page.locator('[data-action="editor-tab"][data-tab="deck"]').tap();
  await page.locator('[data-action="edit-card-art"][data-id="'+id+'"]').tap();
  await page.locator('[data-action="art-copy"][data-index="1"]').tap();
  await page.locator('[data-action="choose-art"][data-print="'+prints[1]+'"]').tap();
  await tap('close-dialog');
  await verify('editor');
  await tap('save-deck');
  await page.locator('.deck-view-entry').first().waitFor();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('duema-deck-lab-v1')).decks[0].cardArt),{[id]:prints.slice(0,2)});
  await page.reload();
  await tap('view-deck');
  await verify('saved deck');
  if(combined){
    await page.goto(guide+'/decks/meta/');
    const row=page.locator('.meta-deck').first();
    await row.locator(':scope > summary').tap();
    const target=await row.locator('.try-deck').getAttribute('href');
    const recipe=JSON.parse(decodeURIComponent(new URL(target).hash.slice(5)));
    await row.locator('.try-deck').tap();
    await page.locator('#deck-name').waitFor();
    assert.equal(await page.inputValue('#deck-name'),recipe.name);
    assert.equal(new URL(page.url()).hash,'');
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('duema-deck-lab-v1')));
    assert.equal((await saved()).decks.length,1);
    assert.equal((await saved()).friends.length,0);
    await tap('save-deck');
    await page.locator('.deck-view-entry').first().waitFor();
    const after=await saved();
    assert.equal(after.decks.length,2);
    assert.deepEqual(after.decks.find(d=>d.id===deck.id).cardArt,{[id]:prints.slice(0,2)});
    const counts=d=>Object.fromEntries(d.cards.map(r=>[r.id,r.count]));
    assert.deepEqual(counts(after.decks.find(d=>d.name===recipe.name)),counts(recipe));
    await page.goto(guide+'/decks/meta/');
    await page.evaluate(deck=>localStorage.setItem('duema.editorDraft.v1',JSON.stringify({
      version:1,deck,role:'mine',returnView:'decks',tab:'deck',savedAt:new Date().toISOString()
    })),deck);
    await page.goto(target);
    await page.locator('[data-action="resume-editor-draft"]').first().waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('duema.editorDraft.v1')).deck.id),deck.id);
    console.log('Recipe editor, save and draft protection OK');
    await page.goto(guide+'/cards/dm23ex1-003/');
    await page.getByRole('link',{name:'デッキに追加'}).tap();
    await page.locator('#lab-out').waitFor();
    const outgoing=await page.locator('#lab-out option').nth(1).getAttribute('value');
    await page.selectOption('#lab-out',outgoing);
    await tap('lab-apply');
    const draft=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('duema.editorDraft.v1')).deck);
    const changed=counts(await draft());
    assert.equal(changed['dm23ex1-003'],(counts(deck)['dm23ex1-003']||0)+1);
    assert.equal(changed[outgoing]||0,counts(deck)[outgoing]-1);
    assert.equal(Object.values(changed).reduce((a,b)=>a+b,0),40);
    assert.deepEqual(counts((await saved()).decks.find(x=>x.id===deck.id)),counts(deck));
    const more=await context.newPage();
    await more.goto(guide+'/cards/dm01-100/');
    await more.getByRole('link',{name:'デッキに追加'}).tap();
    await page.locator('dialog[open]').filter({hasText:'凶戦士ブレイズ・クロー'}).waitFor();
    await returnToApp(more);
    await tap('close-dialog');
    assert.deepEqual(counts(await draft()),changed);
    console.log('Guide handoff, explicit swap and saved deck protection OK');
    await tap('lab-run');
    await page.locator('#lab-count').selectOption('2');
    assert.match(await page.innerText('#lab-go'),/合計4戦/);
    await page.locator('#lab-go').tap();
    await page.locator('#lab-result').filter({hasText:/勝|未決着|完了できませんでした/}).waitFor({timeout:120000});
    assert.match(await page.innerText('#lab-result'),/勝|未決着/);
    assert.match(await page.innerText('#lab-result'),/→/);
    console.log('Paired CPU games OK',await page.innerText('#lab-result'));
  }
}
try{
  if(process.argv.includes('--report-only'))await verifyReportDraft();
  else if(process.argv.includes('--owned-only')){
    assert(combined);
    await verifyOwned();
  }else await verifyDeckFlow();
  assert.deepEqual(errors,[]);
}catch(error){
  console.log((await page.locator('body').innerText()).slice(0,360),errors.slice(0,5));
  throw error;
}finally{await browser.close()}
