import {exclusionKey} from '../dist/growth.js';
import {dailyCron} from './daily.mjs';
import {endpoints} from './master.mjs';
// Assemble the app, guide and same-origin battle API for Cloudflare. Never deploy or copy the private ad files.
import {copyFileSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {checkFiles} from './output.mjs';
import {bulletin} from './updates.mjs';
import {origin,brandName,paths} from './layout.mjs';
import {stageRanking} from './ranking-config.mjs';
import {battlePaths} from './battle-api.mjs';

const activityId=process.env.DECKLAB_ACTIVITY_ID;
if(activityId&&!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(activityId))throw Error('利用状況専用のD1 IDを確認してください');
// Web Analytics inserts a module at the end of the HTML. Set a document-only
// script policy before it is parsed on a previously verified operator browser.
// Keep the app, inline import maps and Firebase/Google sign-in scripts available.
const privacyHead=activityId?`<meta name="decklab-activity" content="1"><script>
try {
 if(localStorage.getItem('${exclusionKey}')==='1'){
  const policy=document.createElement('meta');
  policy.httpEquiv='Content-Security-Policy';
  policy.content="script-src-elem 'self' 'unsafe-inline' https://www.gstatic.com https://apis.google.com https://accounts.google.com";
  document.head.append(policy);
 }
} catch {}
</script>`:'';
const root=fileURLToPath(new URL('../',import.meta.url));
const guide=resolve(root,process.argv[2]||'tmp/launch/guide-affiliate/public');
const text=file=>readFileSync(file,'utf8');
const cards=JSON.parse(text(join(guide,'cards.json')));
const {version}=JSON.parse(text(join(root,'dist/release.json')));
const updates=JSON.parse(text(join(root,'guide/updates.json')));
const expectedBulletin=bulletin(updates,paths[21],version);
const friendVersion=process.env.GUIDE_FRIEND_VERSION||null;
const friendTag=friendVersion?await (await import('./friend-edition.mjs')).buildFriendEdition(JSON.parse(text(join(root,'dist/cards.json'))),friendVersion):'';
assert(text(join(guide,'updates/index.html')).includes(expectedBulletin),
  '対戦アプリと不具合の修正状況が異なります。GUIDE_APP_VERSION='+version+' で紹介サイトを再生成してください。');
const {pages,files}=checkFiles(guide,cards);
const pagePath=new Map(pages.map(p=>[decodeURIComponent(p.slice(1))+'index.html',p]));
// Local smoke tests can avoid writing a second copy of 12,000 pages into a synced workspace.
const launch=process.env.GUIDE_LOCAL_VERIFY==='1'?tmpdir():join(root,'tmp/launch');
const directory=mkdtempSync(join(launch,'domain-release-'));
const target=file=>{
  const dest=join(directory,'public',file);
  assert(!existsSync(dest),'Conflicting public asset '+file);
  mkdirSync(dirname(dest),{recursive:true});
  return dest;
};
// Only IDs for public guides enter aggregate counters. Titles stay in the worker.
const topics={},publications={};
function topicTag(path,html){
 const match=path.match(/^\/(decks|guides)\/(?:(meta|winners|practice)\/)?([a-z0-9_-]+)\/$/i);
 if(!match)return '';
 const [,area,series,slug]=match;
 if(!series&&!(area==='guides'?['sleeves','deck-cases','storage','playmats']:['beginner','budget','starter','dm24-sd2','collections']).includes(slug))return '';
 const key=[series||area,slug].join('-');
 const title=html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1].replace(/<[^>]*>/g,'').trim().replaceAll('&amp;','&');
 assert(title&&key.length<=64&&!Object.hasOwn(topics,key),key);
 topics[key]=title;
 if(area==='decks')publications[key]={name:title,href:path};
 else for(const [,sku] of html.matchAll(/data-sku="(S[0-9]+)"/g)){
   const name=html.split('data-sku="'+sku+'">')[1]?.match(/^<h3>([^<]+)<[/]h3>/)?.[1];
   if(name)publications[sku]={name,href:path};
 }
 return '<meta name="guide-topic" content="'+key+'">';
}
const home=origin+'/guide/';
const guideIndex=text(join(guide,'index.html'));
const verify=guideIndex.match(/<meta name="google-site-verification" content="[\w-]+">/)?.[0]||'';
for(const file of files){
  const src=join(guide,file);
  const dest=target(file==='index.html'?'guide/index.html':file);
  if(file.endsWith('.html')){
    // Change only exact homepage links, including canonical, Open Graph and JSON-LD.
    const source=text(src);
    const html=source
      .replace('</head>',activityId?privacyHead+topicTag(pagePath.get(file),source)+'<script type="module" src="/guide-activity.js?v=reach14"></script></head>':'</head>')
      .replaceAll('href="/"','href="/guide/"')
      .replaceAll('"'+origin+'/"','"'+home+'"')
      .replace('"@type":"WebSite"','"@type":"CollectionPage"')
      .replace('<nav aria-label="メニュー">','<nav aria-label="メニュー"><a href="/">対戦アプリを開く</a><a href="/#quick-cpu">すぐにCPU対戦（火のデッキ）</a>');
    assert(html.includes('class="brand" href="/guide/"')&&html.includes('href="/">対戦アプリを開く'),file);
    assert(html.includes('rel="canonical" href="'+(file==='index.html'?home:origin+pagePath.get(file))+'"'),file);
    writeFileSync(dest,friendVersion&&file==='updates/index.html'?html.replace(expectedBulletin,()=>bulletin(updates,paths[21],version,friendVersion)):html);
  }else if(file==='sitemap.xml'){
    const map=text(src);
    const entry='<url><loc>'+origin+'/</loc></url>';
    assert(map.includes(entry));
    writeFileSync(dest,map.replace(entry,entry+'\n<url><loc>'+home+'</loc></url>'));
  }else copyFileSync(src,dest);
}
// Keep /cards.json for existing guide clients. Only the game uses /game-cards.json.
const appFiles=execFileSync('git',['ls-files','-z','--','dist'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
for(const file of appFiles){
  if(file==='dist/firestore.rules')continue;
  const src=join(root,file);
  assert(lstatSync(src).isFile()&&!file.includes('.private.'),file);
  const dest=target(file==='dist/cards.json'?'game-cards.json':file.slice(5));
  if(file==='dist/index.html'){
    const app=text(src);
    const title=app.match(/<title>([^<]+)<\/title>/)[1];
    const description=app.match(/<meta name="description" content="([^"]+)">/)[1];
    const schema={'@context':'https://schema.org','@type':'WebSite',name:brandName,alternateName:'デュエマ・デッキラボ',url:origin+'/',inLanguage:'ja'};
    const tags=`<link rel="canonical" href="${origin}/">${verify}
<meta property="og:site_name" content="${brandName}"><meta property="og:type" content="website">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:url" content="${origin}/"><meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${origin}/share.jpg"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema)}</script>`;
    const links=`<nav aria-label="カードとデッキを探す"><a href="/cards/">カード検索</a><a href="${paths[16]}">環境デッキ</a><a href="${paths[17]}">初心者向けデッキ</a><a href="/guide/">カード・デッキ・サプライ</a></nav>`;
    const preload=['game-cards.json','catalogue.json'].map(file=>`<link rel="preload" href="${file}?v=${version}" as="fetch" crossorigin>`).join('');
    const html=app.replace('</head>',()=>preload+tags+(activityId?privacyHead+'<link rel="stylesheet" href="/master.css?v=10">':'')+friendTag+'</head>').replace('</section><noscript>',links+'</section><noscript>');
    assert(title.startsWith(brandName)&&description.includes(brandName)&&html.includes(links));
    assert(html.includes('src="app.js?')&&!html.includes('afl.rakuten.co.jp'));
    writeFileSync(dest,html);
  }else if(friendVersion&&file==='dist/release.json'){
    writeFileSync(dest,JSON.stringify({...JSON.parse(text(src)),friendVersion})+'\n');
  }else copyFileSync(src,dest);
}
assert(text(join(directory,'public/app.js')).includes("'game-cards.json'"));
assert(JSON.parse(text(join(directory,'public/game-cards.json'))).cards.length>=cards.length);
copyFileSync(join(root,'guide/battle-api.mjs'),join(directory,'battle-api.mjs'));
writeFileSync(join(directory,'worker.mjs'),"export {default} from './battle-api.mjs';\n");
const config={name:'duema-deck-lab-guide',main:'./worker.mjs',compatibility_date:'2026-05-15',workers_dev:false,preview_urls:false,
  assets:{directory:'./public',binding:'ASSETS',run_worker_first:battlePaths,html_handling:'auto-trailing-slash',not_found_handling:'none'},
  routes:[{pattern:new URL(origin).hostname,custom_domain:true}]};
const namespace=process.env.GUIDE_RANKING_KV_ID;
const deployConfig=namespace?stageRanking(directory,config,cards,namespace,process.env.GUIDE_PRICE_SYNC==='1'):config;
if(activityId){
  deployConfig.triggers={...deployConfig.triggers,crons:[...new Set([...(deployConfig.triggers?.crons??[]),dailyCron])]};
  copyFileSync(join(root,'guide/daily.mjs'),join(directory,'daily.mjs'));
  deployConfig.d1_databases=[{binding:'ACTIVITY',database_name:'decklab-activity',database_id:activityId}];
  deployConfig.assets.run_worker_first=[...deployConfig.assets.run_worker_first,'/api/activity',...endpoints];
  copyFileSync(join(root,'guide/activity.mjs'),join(directory,'activity.mjs'));
  copyFileSync(join(directory,'worker.mjs'),join(directory,'site.mjs'));
  const {firebase}=JSON.parse(text(join(root,'dist/account-config.json')));
  assert(firebase?.projectId==='duema-deck-lab'&&/^AIza[\w-]+$/.test(firebase.apiKey),'Firebaseの公開設定を確認してください');
  for(const f of ['master.mjs','master-stats.mjs'])copyFileSync(join(root,'guide',f),join(directory,f));
  deployConfig.ratelimits=[{name:'LAB_LIMIT',namespace_id:'16801',simple:{limit:60,period:60}}];
  writeFileSync(join(directory,'worker.mjs'),`import site from './site.mjs';import {withActivity} from './activity.mjs';import {withMaster} from './master.mjs';export default withMaster(withActivity(site),${JSON.stringify(firebase.apiKey)},${JSON.stringify(topics)},${JSON.stringify(publications)});`);
}
writeFileSync(join(directory,'wrangler.json'),JSON.stringify(deployConfig,null,2)+'\n');
console.log(directory);
