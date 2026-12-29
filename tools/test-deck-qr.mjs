// macOS browser test. Only synthetic decks and local files are used.
import assert from 'node:assert/strict';
import {writeFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {cardPrintings} from '../dist/card-printings.js';
import {PRESETS} from '../dist/decks.js';
import {decodeDeck} from '../dist/deck-qr.js';

const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const app='https://duema-deck-lab.com',root=resolve('dist');
const browser=process.argv.includes('--webkit')?await webkit.launch():await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
const work=mkdtempSync(join(tmpdir(),'share-qr-'));
const deck={...structuredClone(PRESETS[0]),id:'local-source',category:'自分',name:'共有テスト＆火自然',cardArt:{'dm28-002':['dmc66-026',null,'dmbd18-se06','dmc66-026']}};
deck.cards[0]={id:'dm28-002',count:4,note:'private-row-note'};
// Distinct alternate printings produce a dense QR. Keep the name at the editor limit.
const ids=`dm01-024 dm13-025 dm20-002 dm22ex1-048 dm22rp2-014 dm23bd1-005 dm23rp1-010 dm23rp2-031
dm23rp4-016 dm24-001 dm24ex4-023 dm24rp1-042 dm24rp3-003 dm24rp4-S06 dm25rp1-002 dm25rp2-OR1
dm25rp4-015 dm26-s04 dm26ex5-S003 dm26rp4-DM1 dm29-013 dm32-030 dm35-012 dm38-053
dmbd18-004 dmd31-004 dmex12-018 dmex18-013 dmr04-012 dmr09-018 dmr14-021 dmr18-l01
dmrp01-002 dmrp04s-s07 dmrp11-043 dmrp18-020 dmrp22-5A dmx07-s01 dmx18-007 promoy14-055`.split(/\s+/);
const dense={...deck,name:'全４０種の絵柄を指定｜火＆水＋光・自然／闇〈検証用〉\u{1f409} #1 % + ? = &'.padEnd(50,'！'),
  cards:ids.map(id=>({id,count:1})),
  cardArt:Object.fromEntries(ids.map(id=>[id,[cardPrintings(id).at(-1).id]]))};
assert.equal(Object.keys(dense.cardArt).length,40);
assert.equal(dense.name.length,50);
// Four copies of 13番目の計画 allow a 60-card main deck, plus all three extra zones.
const larger=[...ids,...`dm13-032 dm20-034 dm22ex2-001 dm22rp2-026 dm23ex1-026
dm23rp1-048 dm23rp2-057 dm23rp4-040 dm24bd6-007 dm24rp1-002 dm24rp2-021 dm24rp4-012
dm25ex1-006 dm25rp2-016 dm25rp3-S04 dm25sp2-015 dm26ex3-070 dm26rp4-021 dm32-042 dm35-s02`.split(/\s+/)];
const single=id=>({id,count:1});
const advance={...dense,format:'advance',cards:larger.map(single),
  extraCards:[{id:'dmex18-019',count:4,note:'private-note'},...['dmex08-260','dmx07-v01','dmx07-010','dmx07-009'].map(single)],
  grCards:'dmrp11-m03 dmrp10-m01 promoy18-024 dmex08-251 dmex08-246 dmsd08-003 dmrp09-s01 dmex08-227 dmsd11-001 dmsd08-016 dmrp12-m01 dmrp09-m01'.split(' ').map(single),
  startCards:[single('dmr23-ffl01')],
  cardArt:Object.fromEntries(larger.map(id=>[id,[cardPrintings(id).at(-1).id]]))};
Object.assign(advance.cardArt,{'dmex18-019':[null,'dm25ex4-T03',null,'dm25ex4-T03'],'dmrp11-m03':['dmex19-m34'],'dmr23-ffl01':['dmr23-ffl01SEC']});
const errors=[];
async function open(width,source=false,scale=2){
  const context=await browser.newContext({viewport:{width,height:700},deviceScaleFactor:scale,isMobile:width<800,hasTouch:width<800,serviceWorkers:'block'});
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
  })),source);
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  return page;
}
async function verify(deck,width,scale){
  const sender=await open(width,deck,scale);
  await sender.goto(app+'/?view=decks');
  await sender.locator('[data-action="deck-menu"][data-id="local-source"]').click();
  await sender.locator('[data-action="share-deck"]').click();
  await sender.locator('#deck-qr summary').click();
  const box=sender.locator('#deck-qr svg'),path=join(work,'screen.png');
  await box.screenshot({path});
  const metrics=await box.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    return {side:rect.width,pitch:rect.width*devicePixelRatio/(el.viewBox.baseVal.width/4),
      visible:rect.left>=0&&rect.right<=innerWidth&&rect.height<=el.closest('dialog').clientHeight};
  });
  assert(metrics.visible);
  assert(Math.abs(metrics.pitch-Math.round(metrics.pitch))<0.01&&metrics.pitch>=2.99,JSON.stringify(metrics));
  const url=execFileSync('swift',['-module-cache-path',work,'tools/read-test-qr.swift',path],{encoding:'utf8',timeout:60000}).trim();
  assert(url.startsWith(app+'/#deckz='));
  await sender.locator('#deck-social summary').click();
  const png=await sender.locator('#deck-social img').getAttribute('src');
  const imgPath=join(work,'deck.png');
  writeFileSync(imgPath,Buffer.from(png.split(',')[1],'base64'));
  const decoded=execFileSync('swift',['-module-cache-path',work,'tools/read-test-qr.swift',imgPath],{encoding:'utf8',timeout:60000}).trim();
  assert.equal(decoded,url);
  const old=await sender.locator('#shared-link').textContent();
  const data=await decodeDeck(new URL(url).hash);
  assert.deepEqual(data,await decodeDeck(new URL(old).hash));
  const zones=['cards','extraCards','grCards','startCards'].filter(key=>deck[key]);
  const rows=Object.fromEntries(zones.map(key=>[key,deck[key].map(({id,count})=>({id,count}))]));
  assert.deepEqual(data,{name:deck.name,format:deck.format,cardArt:deck.cardArt,...rows});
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
    assert.equal(friends[0].format,deck.format);
    for(const key of zones)assert.deepEqual(friends[0][key],rows[key]);
    assert.deepEqual(friends[0].cardArt,data.cardArt);
    if(first)assert.deepEqual(friends[0],first);
    first=friends[0];
  }
  assert.deepEqual(errors,[]);
  await receiver.context().close();
  await sender.context().close();
  console.log(browser.browserType().name(),width+'px @'+scale+'x',deck.format,deck.cards.length+' types',metrics.side+'px QR and link restored the same deck');
}
try{
  await verify(advance,1280,1);
  await verify(advance,320,2);
  await verify(dense,390,3);
  await verify(dense,1280,1);
  await verify(deck,320,2);
}finally{
  await browser.close();
  rmSync(work,{recursive:true,force:true});
}
