// Run against a loopback server only. Inject deterministic board states in this test tab.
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
 for(const [width,height] of [[320,568],[375,667],[390,844],[1280,800]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  page.setDefaultTimeout(9000);
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());if(url.origin!==origin)return route.abort();
   if(url.pathname!=='/app.js')return route.continue();
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
    window.observeTest=mode=>{
     if(mode==='cpu'||mode==='rival'){
      closeDialog();
      displayPreferences.textSize='largest';
      centralCommentary=true;
      beginManualBattle(clone(BEGINNER_DECKS[0]),clone(BEGINNER_DECKS[1]),{firstPlayer:mode==='cpu'?0:1});
      aiPlayback?.dispose();
      return;
     }
     if(mode==='start'){
      saved.playbackSpeed='slow';
      beginManualBattle(clone(BEGINNER_DECKS[0]),clone(BEGINNER_DECKS[1]),{firstPlayer:0,spectator:true});
      aiPlayback?.dispose();
      aiPlaybackBattle=battle;
      const s=battle.state;
      aiPlayback=createAIPlayback({getState:()=>s,spectator:true,speed:'slow',
       choose:state=>getLegalActions(state).find(x=>x.kind===(state.phase==='charge'?'charge':'attack')),
       timer:()=>1,cancelTimer:()=>{},onChange:()=>render()});
      aiPlayback.start();
     }
     if(mode==='next')aiPlayback.next();
     if(mode==='other'){
      aiPlayback.reset();
      const s=battle.state;s.active=1;s.phase='charge';s.actions++;
      aiPlayback.next();
     }
     if(mode==='attack'){
      aiPlayback.reset();
      const s=battle.state;
      s.phase='attack';s.active=0;s.turn=5;s.round=3;s.actions+=5;
      s.players[1].shields=s.players[1].shields.slice(0,1);
      const x=s.players[0].hand.pop();
      Object.assign(x,{cardId:'dm01-108',entered:1,tapped:false});
      s.players[0].battle=[x];aiPlayback.next();
     }
     return aiPlayback.snapshot();
    };
   `});
  });
  await page.addInitScript(()=>localStorage.setItem('duema-battle-guide-intro-v1','dismissed'));
  await page.goto(origin);
  await page.waitForFunction(()=>window.observeTest&&document.querySelector('[data-action="quick-play"]'));
  const run=mode=>page.evaluate(m=>window.observeTest(m),mode);
  const start=await run('start');
  assert.equal(start.speed,'slow');
  assert.equal(start.cue.stage,'before');
  const header=page.locator('.tabletop-status.is-unified:visible');
  const commentary=header.locator('[data-action="battle-commentary-toggle"]');
  const checkRow=async count=>{
   const buttons=await header.locator('button:visible').evaluateAll(nodes=>nodes.map(b=>{
    const r=b.getBoundingClientRect();
    return {action:b.dataset.action,left:r.left,right:r.right,center:r.y+r.height/2,overflow:b.scrollWidth-b.clientWidth};
   }));
   assert.equal(buttons.length,count);
   for(const [i,b] of buttons.entries()){
    assert.ok(Math.abs(b.center-buttons[0].center)<2,`${width}px: ${b.action} on another row`);
    assert.ok(b.left>=(buttons[i-1]?.right??0)&&b.right<=width,`${width}px: ${b.action} out of bounds`);
    assert.ok(b.overflow<=1,`${width}px: ${b.action} clipped`);
   }
  };
  for(let i=0;i<3;i++){
   await checkRow(7);
   await commentary.click();
   await header.locator('.is-commentary-collapse').waitFor();
   await checkRow(7);
   await commentary.click();
   await header.locator('[data-action="battle-view-toggle"]').click();
  }
  const cards=page.locator('.spectator-hands:visible .hand-shelf-card');
  const pick=page.locator('.watch-hand-pick:visible');
  await pick.first().waitFor();
  assert.equal(await pick.count(),1);
  assert.equal((await pick.boundingBox()).width,(await cards.first().boundingBox()).width);
  const res=await run('next');
  assert.match(res.cue.route,/手札→マナ/);
  await page.locator('.watch-to.ai-highlight:visible').first().waitFor();
  assert.ok(await page.locator('.watch-from.ai-highlight:visible').count(),'visible source zone');
  const dim=await cards.first().boundingBox();
  assert.ok(dim.width>0&&dim.height>0);
  await run('other');
  assert.equal(await page.locator('.spectator-hands:visible').first().getAttribute('aria-label'),'CPU 2の手札');
  await page.locator('[data-action="spectator-hand"][data-player="0"]:visible').first().click();
  assert.equal(await page.locator('.spectator-hands:visible').first().getAttribute('aria-label'),'CPU 1の手札');
  const attack=await run('attack');
  assert.equal(attack.cue.moment,'最後の盾');
  await page.locator('.attack-overlay.is-preview:visible .attack-arrow-line').first().waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('[data-action="manual-options"]:visible').first().click();
  const dialog=page.locator('#dialog');
  const slow=dialog.locator('[data-action="manual-ai-speed"][data-speed="slow"]');
  assert.equal(await slow.innerText(),'ゆっくり');
  assert.equal(await slow.getAttribute('aria-pressed'),'true');
  assert.equal(await dialog.locator('[data-duel-pref="think"] option[value="slow"]').count(),1);
  await dialog.locator('[data-action="manual-ai-speed"][data-speed="normal"]').click();
  assert.equal((await run('read')).speed,'normal');
  await page.locator('[data-action="manual-speed"]:visible').first().click();
  assert.equal((await run('read')).speed,'slow');
  await page.locator('[data-action="manual-options"]:visible').first().click();
  await slow.click();
  assert.equal((await run('read')).speed,'slow');
  await page.locator('[data-action="manual-options"]:visible').first().click();
  await dialog.locator('[data-action="manual-ai-detail"]').click();
  assert.match(await dialog.innerText(),/残り1つ/);
  for(const mode of ['cpu','rival']){
   await run(mode);
   if(width<=390){
    const hand=page.locator('.hand-shelf-card:visible').first();
    const [w,h]=await hand.evaluate(el=>[el.offsetWidth,el.offsetHeight]);
    assert.ok(w>=70&&h>=98,'mobile hand size in 拡大');
   }
   for(let i=0;i<3;i++){
    const speed=header.locator('[data-action="manual-speed"]:visible');
    assert.equal(await speed.count(),1);
    assert.equal(await header.locator('[data-action="manual-ai-pause"]:visible').count(),mode==='cpu'?0:1);
    await checkRow(mode==='cpu'?7:8);
    if(mode==='cpu'){
     for(const [key,label] of [['fast','速い'],['fastest','最速'],['normal','標準'],['slow','ゆっくり']]){
      await speed.click();
      assert.equal((await run('read')).speed,key);
      assert.equal(await speed.innerText(),label);
      await checkRow(7);
     }
    }
    await header.locator('[data-action="battle-view-toggle"]').click();
   }
  }
  console.log('spectator',width,height,'OK');
  await page.close();
 }
 assert.deepEqual(errors,[]);
}finally{site.kill();await browser.close();}
