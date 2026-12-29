// Exercise the local app and encrypted duel service in two isolated mobile contexts.
// Only the account adapter, document storage and revision notifications are synthetic.
import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {withBattleApi} from '../guide/battle-api.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
// Optionally run the real handler and engine from the deployed commit in
// isolation. The two browsers still load the current staged client.
const serviceRoot=process.env.FRIEND_SERVICE_ROOT;
const serviceFile=file=>serviceRoot?pathToFileURL(resolve(serviceRoot,file)):new URL('../'+file,import.meta.url);
const {createDuelService,DuelError}=await import(serviceFile('server/duel-core.mjs'));
const {setRandomSource}=await import(serviceFile('dist/engine.js'));
const {createDuelHandler}=await import(serviceFile('server/duel-handler.mjs'));

const {chromium,webkit}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const useWebKit=process.argv.includes('--webkit');
// In recovery mode the phone loses a committed move's response and the
// desktop misses the next few changes. No real network failure is needed.
const useArena=process.argv.includes('--arena');
const recovery=process.argv.includes('--recovery');
const domainPublic=process.env.DOMAIN_PUBLIC;
const edition=domainPublic&&JSON.parse(readFileSync(resolve(domainPublic,'release.json'))).friendVersion;
if(edition)assert.equal(JSON.parse(readFileSync(serviceFile('dist/release.json'))).version,edition);
const browser=useWebKit?await webkit.launch():await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
console.log(browser.browserType().name(),browser.version());
const site=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
const rooms=new Map(),sessions=new Map(),clients=[],errors=[],ops=[];
let version=0;
// In this test process only, fix the opening hand for a first-turn summon.
setRandomSource(null);
const arenaFixture=(await import('../tests/arena-fixture.mjs')).setup();
const service=createDuelService({
  key:arenaFixture.key,seed:()=>10,code:()=>'1122334455667788',
  store:{
    getRoom:async code=>structuredClone(rooms.get(code)||null),
    getSession:async uid=>structuredClone(sessions.get(uid)||null),
    commit:async({doc,previous,session})=>{
      if((rooms.get(doc.code)?.version??null)!==previous||
        (session&&(sessions.get(session.uid)?.version??null)!==session.previous))throw new DuelError('room/conflict','競合',409);
      rooms.set(doc.code,{doc:structuredClone(doc),version:String(++version)});
      if(doc.phase==='finished')arenaFixture.docs.set('duelRooms/'+doc.code,{...doc,expiresAt:{toMillis:()=>doc.expiresAt}});
      if(session)sessions.set(session.uid,{code:session.code,version:String(version)});
      for(const {page,offline} of clients){
        if(offline)continue;
        await page.evaluate(detail=>window.dispatchEvent(new CustomEvent('test-revision',{detail})),{code:doc.code,revision:doc.revision});
      }
    }
  }
});
function adapter(uid){
  return `import {createAccountClient as realClient} from './account.js?local-original';
    export * from './account.js?local-original';
    export const createAccountClient=options=>realClient({...options,
      fetchConfig:async()=>({schemaVersion:1,firebase:{projectId:'duema-example',authDomain:'duema-example.firebaseapp.com',apiKey:'AIza'+'x'.repeat(35),appId:'1:123:web:abc123'}}),
      createAdapter:async()=>({
        watch(cb){queueMicrotask(()=>cb({uid:'${uid}',name:'${uid}'}));return ()=>{}},
        getIdToken:async()=>'${uid}',read:async()=>null,
        watchRoom(code,next){
          const notify=({detail})=>{if(detail.code===code)next({revision:detail.revision,fromCache:false})};
          window.addEventListener('test-revision',notify);
          return ()=>window.removeEventListener('test-revision',notify);
        }
      })
    });`;
}
try{
  const [line]=await Promise.race([once(site.stdout,'data'),once(site,'exit').then(()=>{throw Error('No local server')})]);
  const local=line.toString().trim().split(' ').at(-1);
  const origin=domainPublic?'https://duema-deck-lab.com':local;
  assert.match(local,/^http:\/\/127\.0\.0\.1:\d+$/);
  const {arena}=arenaFixture;
  const handler=createDuelHandler({service,arena,origin:domainPublic?undefined:origin,verifyToken:async uid=>{
    assert(['host','guest'].includes(uid));
    return {uid,name:uid,firebase:{sign_in_provider:'google.com'}};
  }});
  const worker=withBattleApi({},request=>{
    assert.equal(new URL(request.url).origin,'https://duema-deck-lab.netlify.app');
    return handler(request);
  });
  for(const [uid,width,height] of [['host',375,667],recovery?['guest',1280,800]:['guest',390,844]]){
    const mobile=width<600;
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
    if(process.argv.includes('--avatars'))await page.addInitScript(who=>{
      localStorage.setItem('duema-local-play-v1',JSON.stringify({honorStats:{wins:who==='host'?100:50},
        profile:{creature:who==='host'?'dm01-100':'dm01-001',frame:who==='host'?'rainbow':'gold'}}));
    },uid);
    const client={uid,page,room:null,offline:false,dropReply:false,missed:[],writes:[],reads:0};
    clients.push(client);
    page.setDefaultTimeout(15000);
    page.on('pageerror',err=>errors.push(err.message));
    await page.route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(url.origin!==origin){
        if(url.hostname.includes('rakuten.co.jp'))errors.push('Unexpected shopping request');
        return route.abort();
      }
      if(url.pathname==='/account.js'&&url.search!=='?local-original')return route.fulfill({contentType:'text/javascript',body:adapter(uid)});
      if(url.pathname!=='/api/duel'){
        if(!domainPublic)return route.continue();
        const file=resolve(domainPublic,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
        assert(file.startsWith(resolve(domainPublic)+sep));
        return route.fulfill({path:file}).catch(()=>route.abort());
      }
      const greeting=request.method()==='POST'&&request.postDataJSON().task==='thanks';
      const statusRead=request.method()==='POST'&&request.postDataJSON().op==='arena'&&request.postDataJSON().task==='status';
      if(statusRead)client.statusReads=(client.statusReads||0)+1;
      else if(greeting)client.greetings=(client.greetings||0)+1;
      else if(request.method()==='POST')client.writes.push(request.postDataJSON().op);
      else client.reads++;
      if(client.offline){
        client.missed.push(request.method());
        return route.abort('internetdisconnected');
      }
      const incoming=new Request(url,{method:request.method(),headers:request.headers(),body:request.postData()});
      const response=await (domainPublic?worker.fetch(incoming):handler(incoming));
      const body=await response.text();
      if(!response.ok)errors.push(uid+' '+response.status+' '+JSON.parse(body).error);
      else{
        if(request.method()==='POST'&&!statusRead&&!greeting){
          ops.push(request.postDataJSON().op);
          if(client.dropReply){
            client.dropReply=false;
            client.missed.push('reply');
            return route.abort('connectionclosed');
          }
        }
        const reply=JSON.parse(body);
        if(!reply.unchanged && !statusRead)client.room=reply.room;
      }
      return route.fulfill({body,status:response.status,headers:Object.fromEntries(response.headers)});
    });
  }
  const [host,guest]=clients;
  const nicknames=['炎のデュエリスト１２','海のデュエリスト３４'].map(s=>s.normalize('NFKC'));
  if(process.argv.includes('--nicknames'))await Promise.all(clients.map(async({page},i)=>{
    await page.goto(origin+'/?view=account');
    await page.locator('[data-nickname]').filter({hasText:/プレイヤー.+/}).waitFor();
    await page.locator('[data-action=nickname-edit]').click();
    await page.fill('#nickname',nicknames[i]);
    await page.locator('#nickname-form button').click();
    await page.locator('#dialog').waitFor({state:'hidden'});
    assert.equal(await page.locator('[data-nickname]').innerText(),nicknames[i]);
    await page.waitForFunction(()=>!history.state?.labOverlay);
    const client=clients[i];
    await page.evaluate(uid=>localStorage.removeItem('duema-nickname-v1:account:'+uid),client.uid);
    assert.deepEqual(client.writes,['arena']);
    client.writes.length=0;client.statusReads=0;
  }));
  if(process.argv.includes('--nicknames')){
    assert.deepEqual(ops,['arena','arena']);
    ops.length=0;
  }
  await Promise.all(clients.map(c=>c.page.goto(origin+'/?view=online')));
  if(process.argv.includes('--nicknames'))for(const [i,c] of clients.entries()){
    await c.page.locator('[data-online-name]').filter({hasText:nicknames[i]}).waitFor();
    assert.ok(await c.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  const button=(c,action)=>c.page.locator('[data-action="online-'+action+'"]:visible').first();
  if(edition)for(const {page} of clients){
    const notice=page.locator('.online-deck-setup a[href="/updates/#issues"]');
    await notice.waitFor();
    assert.match(await notice.locator('..').innerText(),/ナイトラッシュ.*ジャデンカ/);
  }
  if(process.argv.includes('--friend-code')){
    const pick=(c,action)=>c.page.locator('[data-action="arena-'+action+'"]:visible').first();
    await host.page.locator('#online-friend summary').tap();
    await pick(host,'open').tap();
    await pick(host,'friend-show').tap();
    await host.page.locator('#friend-qr svg').waitFor();
    const code=(await host.page.locator('#dialog .online-room-code').innerText()).replaceAll('-','');
    assert.match(code,/^[0-9A-F]{12}$/);
    await guest.page.goto(origin+'/?view=online#friend='+code);
    await guest.page.locator('#friend-code').waitFor();
    assert.equal(await guest.page.locator('#friend-code').inputValue(),code);
    await pick(guest,'send-code').tap();
    await guest.page.locator('#friend-code').waitFor({state:'hidden'});
    await host.page.locator('#dialog [data-action="close-dialog"]').first().tap();
    await pick(host,'status').tap();
    await pick(host,'accept').tap();
    await pick(host,'favorite').tap();
    await host.page.locator('[data-action="arena-favorite"][aria-pressed="true"]').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS QR, request, approval and favorite');
  }else if(useArena){
    const count=(c,n)=>button(c,'random').getByText('待ち '+n+'人',{exact:true}).waitFor();
    for(const c of clients){
      await count(c,0);
      assert.equal(c.statusReads,1);
      assert.deepEqual(c.writes,[]);
      assert.equal(await button(c,'resume').count(),0);
    }
    await button(guest,'random').tap();
    await guest.page.locator('.ar-search').waitFor();
    const cpu=process.argv.includes('--cpu-wait');
    const multitask=process.argv.includes('--wait-records');
    if(multitask){
      await guest.page.locator('[data-action="arena-sound"]').tap();
      await guest.page.getByText('成立音 オン',{exact:true}).waitFor();
      await guest.page.locator('[data-action="arena-wait-records"]').tap();
      await guest.page.locator('.panel h2').filter({hasText:'オンライン戦績'}).waitFor();
    }else if(cpu){
      await guest.page.locator('[data-action="arena-cpu"]').tap();
      await guest.page.locator('#arena-banner [data-action="arena-open"]').waitFor();
    }
    await host.page.reload();
    await count(host,1);
    for(const width of [320,375,430,768,1024,1280]){
      await host.page.setViewportSize({width,height:720});
      assert(await button(host,'random').evaluate(b=>{
        const rect=b.getBoundingClientRect(),badge=b.querySelector('.online-wait-count').getBoundingClientRect();
        return document.documentElement.scrollWidth<=innerWidth+1&&b.scrollWidth<=b.clientWidth+1&&
          badge.right<=rect.right-18&&badge.bottom<b.querySelector('small').getBoundingClientRect().top+2;
      }),'queue layout '+width);
      if(process.env.LOBBY_PREVIEW)await host.page.screenshot({path:resolve(process.env.LOBBY_PREVIEW,'queue-'+width+'.png')});
    }
    assert.equal(host.statusReads,2);
    await host.page.setViewportSize({width:375,height:667});
    await button(host,'random').tap();
    if(cpu||multitask){
      await guest.page.locator('#arena-banner [data-action="arena-enter"]').waitFor();
      assert.match(await guest.page.title(),/【対戦成立】/);
      assert.equal(await guest.page.locator('.online-match').count(),0);
    }
    await guest.page.locator('[data-action="arena-enter"]').tap();
    await guest.page.locator('.online-match').waitFor();
    await host.page.locator('.online-match').waitFor();
    if(cpu)assert.doesNotMatch(await guest.page.title(),/【対戦成立】/);
    assert.equal(host.room.code,guest.room.code);
    assert.deepEqual(errors,[]);
    console.log('PASS local queue count, mobile and desktop layout, random match and two players');
  }else{
  await host.page.locator('#online-friend summary').tap();
  await button(host,'create').tap();
  const code=await host.page.locator('.online-room-code').innerText();
  assert.equal(code.replace(/\s/g,''),host.room.code);
  if(!edition){
    // Capture the explicit LINE click without opening a real destination.
    await host.page.evaluate(()=>{window.open=url=>{window.testLine=url;return null;};});
    await button(host,'line').tap();
    const invite=new URL(await host.page.evaluate(()=>window.testLine));
    assert.equal(invite.origin,'https://line.me');
    const destination=new URL(invite.searchParams.get('text').split('\n').at(-1));
    assert.equal(destination.origin,origin);
    assert.equal(destination.search,'?view=online&room='+host.room.code);
    assert.equal(destination.hash,'');
    await button(host,'qr').tap();
    const qr=host.page.locator('[data-room-qr] svg');
    await qr.waitFor();
    assert(await qr.evaluate(el=>el.getBoundingClientRect().width>100&&el.getBoundingClientRect().right<=innerWidth));
  }
  if(domainPublic){
    await guest.page.goto(origin+'/?view=online&room='+host.room.code);
    await guest.page.locator('#online-code').waitFor();
    assert.equal((await guest.page.locator('#online-code').inputValue()).replace(/\s/g,''),host.room.code);
  }else {await guest.page.locator('#online-friend summary').click();await guest.page.locator('#online-code').fill(code);}
  const guestAction=async locator=>recovery?locator.click():locator.tap();
  await guestAction(button(guest,'join'));
  await host.page.locator('[data-room-qr]').waitFor({state:'detached'});
  for(const c of clients)await c.page.locator('.online-match').waitFor();
  for(const c of clients){
    const size=await c.page.locator('.hand-shelf-card').first().evaluate(el=>[innerWidth,el.offsetWidth,el.offsetHeight]);
    console.log('hand-size',size);
    if(recovery)assert(size[1]>=59&&size[2]>=82,'hand must retain the pre-gesture dimensions');
  }
  const mana=(c,player)=>c.page.locator('[data-action="online-zone"][data-zone="mana"][data-player="'+player+'"]:visible').first();
  const checkViews=async()=>{
    assert.equal(host.room.revision,guest.room.revision);
    for(const [i,c] of clients.entries()){
      const {seat,game}=c.room;
      assert.equal(seat,i);
      assert.equal(game.players[i].hand.length,game.players[i].handCount);
      assert.deepEqual(game.players[1-i].hand,[]);
      assert.equal(game.players[1-i].handCount,clients[1-i].room.game.players[1-i].hand.length);
      for(const player of game.players){
        assert.equal(player.deck,undefined);
        assert.equal(player.shields,undefined);
        assert.deepEqual(player.faceUpShields,[]);
      }
      assert.equal(await c.page.locator('.hand-shelf-card:visible').count(),game.players[i].handCount);
      assert(await c.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
  };
  await checkViews();
  const first=host.room.game.players[0].hand[0],before=host.room.revision;
  const reconnect=c=>c.page.locator('.online-match [role="alert"] [data-action="online-refresh"]');
  const checkNotice=async(c,pattern)=>{
    await reconnect(c).waitFor();
    const alert=c.page.locator('.online-match [role="alert"]');
    assert.match(await alert.innerText(),pattern);
    assert(await alert.evaluate(el=>{
      const btn=el.querySelector('button'),r=btn.getBoundingClientRect();
      return !btn.disabled&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight
        &&btn.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    }),'reconnect is on screen and unobstructed');
  };
  const connectionBack=c=>c.page.evaluate(()=>window.dispatchEvent(new Event('online')));
  if(process.argv.includes('--gestures')){
    const tile=host.page.locator('.duel-swipe').first(),box=await tile.boundingBox();
    const mouse=host.page.mouse,press=async()=>{await mouse.move(box.x+20,box.y+20);await mouse.down();};
    await press();await host.page.locator('dialog[open]').waitFor({timeout:4500});await mouse.up();
    assert.equal(host.room.revision,before);
    await host.page.locator('dialog[open] [data-action="close-dialog"]').first().click();
    await press();await mouse.move(box.x+21,box.y-48,{steps:6});await mouse.up();
    await host.page.waitForTimeout(180);assert.equal(host.room.revision,before+1);
  }else{
    await button(host,'card').tap();
    host.dropReply=recovery;
    await button(host,'move').tap();
  }
  if(recovery){
    await checkNotice(host,/操作の反映.*再送せず/);
    assert.deepEqual(host.missed,['reply']);
    assert.equal(host.room.revision,before);
    assert.equal(version,3);
    // Do not tap the move again. Wait for the client's automatic GET.
    await reconnect(host).waitFor({state:'detached'});
    assert.deepEqual(host.writes,['create','move']);
  }
  for(const c of clients)await mana(c,0).getByText(/1\s*\/\s*1/).waitFor();
  await checkViews();
  assert.equal(guest.room.revision,before+1);
  assert.equal(guest.room.game.players[0].mana[0].id,first.id);
  await guestAction(mana(guest,0));
  await guest.page.locator('dialog[open]').getByText(first.name,{exact:false}).first().waitFor();
  await guest.page.reload();
  await guest.page.locator('.online-match').waitFor();
  await checkViews();
  assert.equal(guest.room.revision,before+1);
  assert.equal(guest.room.game.players[0].mana[0].id,first.id);
  assert.deepEqual(ops,['create','join','move']);
  if(recovery){
    guest.offline=true;
    await connectionBack(guest);
    await checkNotice(guest,/最新の盤面.*最後に受信/);
  }
  await host.page.locator('.hand-shelf-card').filter({hasText:'凶戦士ブレイズ・クロー'}).tap();
  await button(host,'move').tap();
  await host.page.locator('.online-payment-track [data-action="online-pay-mana"]').tap();
  await host.page.locator('.mana-payment-confirm').tap();
  const summoned=c=>c.page.locator('[data-tabletop-scroll="battle:0"] .play-creature');
  await summoned(host).waitFor();
  if(recovery){
    assert.equal(await summoned(guest).count(),0);
    assert.equal(guest.room.revision,before+1);
    assert(guest.missed.length>0&&guest.missed.every(method=>method==='GET'));
    const reads=guest.reads;
    guest.offline=false;
    await connectionBack(guest);
    await reconnect(guest).waitFor({state:'detached'});
    await summoned(guest).waitFor();
    assert.equal(guest.reads,reads+1);
    assert.equal(guest.room.revision,before+4);
    assert.deepEqual(guest.writes,['join']);
    assert.deepEqual(host.writes,['create','move','move','move','move']);
  }else await summoned(guest).waitFor();
  await checkViews();
  for(const c of clients){
    const p=c.room.game.players[0];
    assert.equal(p.battle.length,1);
    assert.equal(p.battle[0].id,'dm01-100');
    assert.equal(p.mana[0].tapped,true);
  }
  await button(host,'menu').tap();
  await button(host,'draw-offer').tap();
  await guestAction(button(guest,'draw-accept'));
  for(const c of clients)await c.page.waitForFunction(()=>document.body.innerText.includes('引き分け')&&!document.querySelector('.online-draw-offer'));
  assert.deepEqual(ops,['create','join','move','move','move','move','offerDraw','acceptDraw']);
  assert.equal(version,ops.length);
  for(const c of clients){
    assert.equal(c.room.revision,before+6);
    assert.equal(new URL(c.page.url()).origin,origin);
    assert.equal(c.room.phase,'finished');
    assert.equal(c.room.game.draw,true);
    if(process.argv.includes('--nicknames')){
      assert.deepEqual(c.room.players.map(p=>p.name),nicknames);
      await c.page.locator('.finish-matchup').filter({hasText:nicknames[0]}).first().waitFor();
    }
    if(process.argv.includes('--avatars')){
      assert.deepEqual(c.room.players.map(x=>x.avatar.frame),['rainbow','gold']);
      const pair=c.page.locator('.finish-panel .avatar-pair').first();
      await pair.waitFor();
      assert.equal(await pair.locator('.lab-emblem').count(),2);
      assert.ok(await pair.evaluate(x=>x.scrollWidth<=x.clientWidth+1),'both avatars fit');
    }
  }
  if(!serviceRoot&&!edition){
    const doc=rooms.get(host.room.code).doc;
    arenaFixture.docs.set('duelRooms/'+doc.code,{...doc,expiresAt:{toMillis:()=>doc.expiresAt}});
    if(process.argv.includes('--friend-after')){
      await host.page.locator('[data-action="arena-private-friend"]').tap();
      await host.page.getByText('申請を送りました',{exact:true}).waitFor();
      console.log('PASS private friend request after verified result');
    }
    if(process.argv.includes('--gestures')){
      for(const c of clients)await c.page.locator('[data-thank]').click();
      for(const c of clients)await c.page.getByText('相手から「対戦ありがとう！」').waitFor({timeout:12000});
    }
    if(process.argv.includes('--change-deck')){
      await host.page.locator('[data-action="arena-change"]').tap();
      await host.page.locator('#rematch-deck').waitFor();
      await host.page.locator('[data-action="arena-changed"]').tap();
    }else await button(host,'rematch').tap();
    await host.page.locator('.ar-search').waitFor();
    await guestAction(button(guest,'rematch'));
    await host.page.locator('[data-action="arena-enter"]').tap();
    for(const c of clients){
      await c.page.locator('.online-match').waitFor();
      assert.equal(c.room.arena.mode,'rematch');
      assert.notEqual(c.room.code,doc.code);
    }
    assert.equal(host.room.code,guest.room.code);
    console.log('PASS private rematch in a fresh room with no second link');
  }
  assert.deepEqual(errors,[]);
  console.log(recovery?'Passed 375×667 and 1280×800 including lost response and missed changes.':'Passed 375×667 and 390×844.','Join, hidden zones, charge, inspect, reload, payment, summon, draw. Writes:',version);
  }
}catch(error){
  for(const c of clients)console.log(c.uid,(await c.page.locator('body').innerText()).slice(0,275));
  console.log(errors.slice(0,4),ops);
  throw error;
}finally{
  site.kill();
  await browser.close();
}
