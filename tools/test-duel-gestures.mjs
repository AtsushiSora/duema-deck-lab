// Run against a loopback server only. Inject deterministic board states in this test tab.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await (process.argv.includes('--webkit')?webkit.launch():chromium.launch({channel:'chrome'}));
const site=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
try{
 const [line]=await once(site.stdout,'data'),origin=line.toString().trim().split(' ').at(-1);
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const errors=[];
 for(const [width,height] of [[375,667],[1280,800]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  page.setDefaultTimeout(9000);
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());if(url.origin!==origin)return route.abort();
   if(url.pathname!=='/app.js')return route.continue();
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
    window.testDuel=mode=>{
     if(mode==='start'){beginManualBattle(clone(BEGINNER_DECKS[0]),clone(BEGINNER_DECKS[1]),{firstPlayer:0,practice:true});return;}
     if(mode==='report'){
      beginManualBattle(clone(BEGINNER_DECKS[0]),clone(BEGINNER_DECKS[1]),{firstPlayer:0});
      return humanAction(getLegalActions(battle.state).find(a=>a.kind==='charge').id).then(()=>showBattleReport());
     }
     const s=battle.state;
     if(mode==='attack'){
      s.phase='attack';s.turn=5;s.round=3;s.actions+=5;
      const x=s.players[0].hand.pop();Object.assign(x,{cardId:'dm01-100',entered:1,tapped:false});s.players[0].battle=[x];
     }
     if(mode==='result'){s.winner=0;s.reason='テスト';s.actions++;}
     if(mode==='read')return {actions:s.actions,hand:s.players[0].hand.length,phase:s.phase,preview:!!manualUI.attackChoice};
     render();
    };
   `});
  });
  await page.goto(origin);
  // The guest shortcut depends on account state. Only the board modules need to be ready.
  await page.waitForFunction(()=>window.testDuel&&document.querySelector('.dashboard-grid'),null,{timeout:30000});
  const run=mode=>page.evaluate(m=>window.testDuel(m),mode);
  await run('start');
  const tile=page.locator('.duel-swipe:visible').first();
  await tile.waitFor();
  const box=await tile.boundingBox();
  console.log(width,'hand',box.width,box.height);
  const [minWidth,minHeight]=width===375?[70,98]:[90,155];
  assert.ok(box.width>=minWidth&&box.height>=minHeight,'hand size at '+width+'px');
  const mouse=page.mouse;
  const before=await run('read');
  await mouse.move(box.x+19,box.y+20);await mouse.down();await mouse.move(box.x+58,box.y+10,{steps:5});await mouse.up();
  assert.deepEqual(await run('read'),before);
  await mouse.move(box.x+19,box.y+20);await mouse.down();await mouse.move(box.x+18,box.y-48,{steps:5});await mouse.up();
  await page.waitForFunction(()=>window.testDuel('read').phase==='main');
  assert.equal((await run('read')).hand,before.hand-1);
  await run('attack');
  await page.locator('.can-drag-attack:visible').first().hover({position:{x:17,y:22}});
  const originBox=await page.locator('.can-drag-attack:visible').first().boundingBox();
  if(process.env.DUEL_SCREEN)await page.screenshot({path:'tmp/launch/duel142/attack-'+width+'.png'});
  await mouse.move(originBox.x+12,originBox.y+12);await mouse.down();await mouse.move(originBox.x+12,originBox.y-36,{steps:6});
  const end=await page.locator('.duel-drop:visible').first().boundingBox();
  await mouse.move(end.x+end.width/2,end.y+end.height/2,{steps:8});await mouse.up();
  assert.equal((await run('read')).preview,true);
  await page.locator('[data-action="manual-cancel-attack"]:visible').first().click();
  await page.locator('[data-action="manual-options"]:visible').first().click();
  await page.locator('select#duel-turn').selectOption({index:1});
  await page.locator('[data-action="duel-rewind"]').click();
  assert.deepEqual(await run('read'),before);
  await run('result');await page.locator('.duel-recap:visible').first().waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await run('report');
  const review=page.locator('dialog [data-action="save-duel-review"]');
  await review.locator('xpath=../summary').click();
  const [download]=await Promise.all([page.waitForEvent('download'),review.click()]);
  const record=JSON.parse(await readFile(await download.path(),'utf8'));
  assert.equal(record.verdict,'pending');assert.equal(record.action,'charge');
  assert.equal(record.before[0].hand-record.after[0].hand,1);
  assert.doesNotMatch(JSON.stringify(record),/uid|cardId|seed|roomCode|label/);
  await page.close();console.log('PASS attack preview, rewind, review');
 }
 assert.deepEqual(errors,[]);
}finally{site.kill();await browser.close();}
