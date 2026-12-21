// macOS smoke test. Only a synthetic deck and files served from dist are used.
import assert from 'node:assert/strict';
import {existsSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {PRESETS} from '../dist/decks.js';
import {decodeDeck} from '../dist/deck-qr.js';

const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const app='https://duema-deck-lab.com',root=resolve('dist');
const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
const work=mkdtempSync(join(tmpdir(),'share-qr-'));
const deck={...structuredClone(PRESETS[0]),id:'local-source',category:'自分',name:'共有テスト＆火自然',cardArt:{'dm28-002':['dmc66-026']}};
deck.cards[0]={id:'dm28-002',count:4,note:'private-row-note'};
const errors=[];
async function open(width,source=false){
  const context=await browser.newContext({viewport:{width,height:700},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  context.setDefaultTimeout(18000);
  await context.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==app)return route.abort();
    const path=resolve(root,'.'+({'/':'/index.html','/game-cards.json':'/cards.json'}[url.pathname]||url.pathname));
    if(!path.startsWith(root+sep)||!existsSync(path))return route.fulfill({status:404,body:'Missing'});
    return route.fulfill({path});
  });
  if(source)await context.addInitScript(d=>localStorage.setItem('duema-deck-lab-v1',JSON.stringify({
    decks:[d],selected:d.id,history:[],friends:[]
  })),deck);
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  return page;
}
try{
  const sender=await open(320,true);
  await sender.goto(app+'/?view=decks');
  await sender.locator('[data-action="deck-menu"][data-id="local-source"]').tap();
  await sender.locator('[data-action="share-deck"]').tap();
  await sender.locator('#deck-qr summary').tap();
  const box=sender.locator('#deck-qr svg'),path=join(work,'screen.png');
  await box.screenshot({path});
  const url=execFileSync('swift',['-module-cache-path',work,'tools/read-test-qr.swift',path],{encoding:'utf8',timeout:60000}).trim();
  assert(url.startsWith(app+'/#deckz='));
  const old=await sender.locator('#shared-link').textContent();
  const data=await decodeDeck(new URL(url).hash);
  assert.deepEqual(data,await decodeDeck(new URL(old).hash));
  assert.equal(data.name,deck.name);
  assert.deepEqual(data.cardArt,deck.cardArt);
  assert.deepEqual(data.cards,deck.cards.map(({id,count})=>({id,count})));
  assert.deepEqual(Object.keys(data).sort(),['cardArt','cards','format','name']);
  const receiver=await open(390);
  const saved=()=>receiver.evaluate(()=>JSON.parse(localStorage.getItem('duema-deck-lab-v1')));
  let first;
  for(const link of [url,old]){
    // A fresh navigation, as when scanning the same recipe again.
    await receiver.goto('about:blank');
    await receiver.goto(link);
    await receiver.waitForFunction(()=>location.hash===''&&JSON.parse(localStorage.getItem('duema-deck-lab-v1'))?.friends?.length);
    const {friends}=await saved();
    assert.equal(friends.length,1);
    assert.equal(friends[0].name,deck.name);
    assert.deepEqual(friends[0].cards,data.cards);
    assert.deepEqual(friends[0].cardArt,data.cardArt);
    if(first)assert.deepEqual(friends[0],first);
    first=friends[0];
  }
  assert.deepEqual(errors,[]);
  console.log(browser.browserType().name(),'scanned QR and old link both open the same friend deck, preserving art');
}finally{
  await browser.close();
  rmSync(work,{recursive:true,force:true});
}
