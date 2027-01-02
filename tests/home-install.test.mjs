import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHomeInstall,installPlatform} from '../dist/home-install.js';

function browser(navigator={},storage=new Map()) {
  const win=new EventTarget(),display=new EventTarget(),banner={};
  Object.assign(win,{
    navigator,matchMedia:()=>display,document:{querySelector:s=>s==='.home-install'?banner:null},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
  });
  const install=createHomeInstall(win);
  function offer(outcome) {
    const event=new Event('beforeinstallprompt',{cancelable:true});
    event.prompt=async()=>({outcome});
    win.dispatchEvent(event);
    assert.ok(event.defaultPrevented);
  }
  return {install,win,display,banner,offer};
}

test('iPhone and desktop-mode iPad give visual Safari steps, Android and PC have separate instructions',async()=>{
  const {install}=browser({userAgent:'iPhone Safari',install:()=>assert.fail('iPhone must use manual instructions')});
  assert.equal(await install.start(),'guide');
  assert.match(install.guide(),/共有.*ホーム画面に追加.*ウェブアプリとして開く/s);
  assert.equal((install.guide().match(/<svg/g)||[]).length,3);
  assert.equal(installPlatform({userAgent:'Macintosh Safari',maxTouchPoints:5}),'ios');
  assert.match(browser({userAgent:'Macintosh Safari'}).install.guide(),/Dockに追加/);
  assert.match(browser({userAgent:'Android Chrome'}).install.guide(),/Android/);
  assert.match(browser().install.guide(),/パソコン/);
});

test('hiding persists locally, leaves menu instructions accessible and can be reversed',()=>{
  const storage=new Map(),a=browser({},storage);
  assert.ok(a.install.setHidden(true));
  assert.equal(a.banner.hidden,true);
  const b=browser({},storage);
  assert.match(b.install.banner(),/class="home-install" hidden/);
  assert.match(b.install.guide(),/トップの案内を再表示/);
  b.install.setHidden(false);
  assert.doesNotMatch(browser({},storage).install.banner(),/class="home-install" hidden/);
  b.win.localStorage.setItem=()=>{throw Error('storage blocked')};
  assert.equal(b.install.setHidden(true),false);
  assert.equal(b.banner.hidden,true);
});

test('standalone launch hides promotion and changes to display mode update without a reload',()=>{
  assert.match(browser({standalone:true}).install.banner(),/class="home-install" hidden/);
  const {display,banner}=browser();
  for(const value of [true,false]){
    display.matches=value;
    display.dispatchEvent(new Event('change'));
    assert.equal(banner.hidden,value);
  }
});

test('an install prompt is consumed once and dismissing it never counts as an install',async()=>{
  const {install,offer,banner}=browser();
  offer('dismissed');
  const first=install.start();
  assert.equal(await install.start(),'busy');
  assert.equal(await first,'dismissed');
  assert.equal(banner.hidden,false);
  assert.equal(await install.start(),'guide');
  offer('accepted');
  assert.equal(await install.start(),'accepted');
  assert.equal(banner.hidden,true);
});

test('browser install event, native method and rejected method have distinct outcomes',async()=>{
  const a=browser();
  a.win.dispatchEvent(new Event('appinstalled'));
  assert.equal(a.banner.hidden,true);
  const b=browser({install:async()=>({})});
  assert.equal(await b.install.start(),'accepted');
  assert.equal(b.banner.hidden,true);
  assert.equal(await browser({install:async()=>{throw Error('unsupported')}}).install.start(),'guide');
});

test('standalone manifest opens home, and Apple and Android icons have the declared dimensions',async()=>{
  const file=name=>readFile(new URL('../dist/'+name,import.meta.url));
  const manifest=JSON.parse(await file('manifest.webmanifest'));
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.start_url,'./');
  assert.equal(manifest.short_name,'デッキラボ');
  const html=String(await file('index.html'));
  assert.match(html,/rel="apple-touch-icon" sizes="180x180" href="assets\/decklab-180.png"/);
  assert.deepEqual(manifest.icons.filter(i=>!i.purpose).map(i=>i.sizes),['192x192','512x512']);
  assert.ok(manifest.icons.some(i=>i.purpose==='maskable'));
  for(const {src,sizes} of [...manifest.icons,{src:'assets/decklab-180.png',sizes:'180x180'}]){
    const n=parseInt(sizes,10);
    const png=await file(src);
    assert.equal(png.readUInt32BE(16),n);
    assert.equal(png.readUInt32BE(20),n);
  }
});
