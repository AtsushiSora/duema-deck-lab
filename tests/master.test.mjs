import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {withMaster,manage} from '../guide/master.mjs';
import {webTraffic,reports,setup,dashboard,expire} from '../guide/master-stats.mjs';
import {ensure} from '../guide/daily.mjs';
import {activityClient,measurementGate,exclusionKey} from '../dist/growth.js';
import {counter,streakGroup} from '../dist/insights.js';
import {reportHTML,createMaster,trafficHTML,cloudTrafficHTML,trafficWarnings,xLink,xStats} from '../dist/master.js';
const origin='https://duema-deck-lab.com';
const site=withMaster({fetch:()=>Response.json({site:true})},'test-only');
function makeDB(){
 const sql=new DatabaseSync(':memory:');
 sql.exec(readFileSync(new URL('../guide/activity-schema.sql',import.meta.url),'utf8'));
 return {sql,prepare(q){
  const st=(...params)=>{
   const query=()=>sql.prepare(q);
   return {bind:st,run:()=>({meta:query().run(...params)}),first:()=>query().get(...params),all:()=>({results:query().all(...params)})};
  };
  return st();
 },batch:all=>all.map(t=>t.all())};
}
const env=()=>({ACTIVITY:makeDB(),LAB_LIMIT:{limit:async()=>({success:true})}});
const call=(e,data,path='master',headers={})=>site.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify(data)}),e);
const notice=e=>site.fetch(new Request(origin+'/api/notice'),e).then(r=>r.json());
const email='fixture@example.org';
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const jwt=(uid,overrides={})=>{
 const now=Math.floor(Date.now()/1000);
 const payload={sub:uid,aud:'duema-deck-lab',iss:'https://securetoken.google.com/duema-deck-lab',email,email_verified:true,
   exp:now+3600,iat:now,auth_time:now-12,firebase:{sign_in_provider:'google.com',identities:{'google.com':['test-provider']}},...overrides};
 return {authorization:'Bearer '+encode({alg:'RS256'})+'.'+encode(payload)+'.fixture'};
};
test('管理画面の全APIでゲスト、別アカウントと外部サイトを拒否する',async()=>{
 const e=env();
 for(const body of [{action:'access'},...Object.keys(reports).map(section=>({action:'read',section,page:0})),
   {action:'save',name:'notice'},{action:'resolve'}]){
  for(const headers of [{},jwt('guest'),{origin:'https://example.com'},jwt('a',{email_verified:false}),jwt('x',{exp:1})]){
   const res=await call(e,body,'master',headers);
   assert.equal(res.status,403);assert.deepEqual(await res.json(),{ok:false});
   assert.match(res.headers.get('cache-control'),/no-store/);
  }
 }
 assert.equal((await site.fetch(new Request(origin+'/api/master'),e)).status,403);
 assert.equal(e.ACTIVITY.sql.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name LIKE 'master_%'").get().n,0);
});
test('Firebaseの本人確認、初回UIDの固定、再認証・失効・権限確認',async t=>{
 const e=env(),body={action:'access'},real=crypto.subtle.digest.bind(crypto.subtle);
 // Substitute only the test email hash. Never put the administrator address into fixtures.
 const hash=readFileSync(new URL('../guide/master.mjs',import.meta.url),'utf8').match(/ownerHash='([a-f0-9]{64})'/)[1];
 t.mock.method(crypto.subtle,'digest',(algorithm,input)=>new TextDecoder().decode(input)===email?
  Uint8Array.from(Buffer.from(hash,'hex')).buffer:real(algorithm,input));
 let uid='master',enabled=false,disabled=false;
 const check=t.mock.method(globalThis,'fetch',async(url,init)=>{
  assert.equal(new URL(url).origin,'https://identitytoolkit.googleapis.com');
  assert.equal(init.redirect,'manual');
  assert.ok(JSON.parse(init.body).idToken.endsWith('.fixture'));
  return Response.json({users:[{localId:uid,disabled,email,emailVerified:true,providerUserInfo:[{providerId:'google.com',rawId:'test-provider',email}]}]},{status:enabled?200:400});
 });
 for(const bad of [{aud:'foreign'},{iss:'foreign'},{firebase:{sign_in_provider:'password'}},{email_verified:false},{email:'other@example.org'}])
  assert.equal((await call(e,body,'master',jwt(uid,bad))).status,403);
 assert.equal(check.mock.callCount(),0);
 assert.equal((await call(e,body,'master',jwt(uid))).status,403);
 enabled=true;
 assert.equal((await call(e,body,'master',jwt(uid))).status,200);
 assert.equal((await call(e,{action:'read',section:'overview',page:0},'master',jwt(uid))).status,200);
 disabled=true;
 assert.equal((await call(e,body,'master',jwt(uid))).status,403);
 disabled=false;uid='recreated';
 assert.equal((await call(e,body,'master',jwt(uid))).status,403);
 assert.equal(check.mock.callCount(),5);
});
test('管理者レポートはD1の複合SELECTの上限（5項）を超えない',()=>{
 // Node's SQLite accepts larger compound queries than Workers D1.
 for(const [section,queries] of Object.entries(reports)){
  for(const [index,sql] of queries.entries()){
   const joins=sql.match(/\b(?:UNION|INTERSECT|EXCEPT)\b/gi)??[];
   assert.ok(joins.length<5,section+' query '+index+' exceeds the D1 compound SELECT limit');
  }
 }
});
test('利用者タブで同じ入口の全体順位と直接訪問順位を保ち、自動アクセスは別に返す',async()=>{
 const db=makeDB();await setup(db);
 db.sql.exec(`INSERT INTO master_counts VALUES
  (date('now','+9 hours'),'flow','09D1card:dm01-101',2),
  (date('now','+9 hours'),'flow','10O0card:dm01-101',3),
  (date('now','+9 hours'),'flow','11O0card:dm01-102',1),
  (date('now','+9 hours'),'botPage','Dreflection',4)`);
 const res=await manage(db,{action:'read',section:'overview',page:0});
 assert.equal(res.status,200);
 const {sets}=await res.json(),flow=sets[3];
 const entries=type=>flow.filter(r=>r.grouping===type).map(r=>[r.label,r.visits,r.direct,r.flaggedDirect]).sort();
 assert.deepEqual(entries('entry'),[['dm01-101',5,2,null],['dm01-102',1,0,null]]);
 assert.deepEqual(entries('directEntry'),[['dm01-101',5,2,2]]);
 assert.deepEqual(entries('bot'),[['reflection',4,4,null]]);
});
test('管理者の7項目は旧ブラウザ履歴と非公開の識別子を使わない',async()=>{
 const db=makeDB();await setup(db);await ensure(db);
 db.sql.exec(`INSERT INTO activity VALUES(date('now','+9 hours'),'secret-one','guest','visit','guest'),
 (date('now','+9 hours'),'secret-one','member','visit','member'),
 (date('now','+9 hours','-1 day'),'secret-one','guest','visit','guest'),
 (date('now','+9 hours'),'secret-one','member','cpu','private-id'),
 (date('now','+9 hours'),'secret-one','guest','eligible start finish','funnel');
 INSERT INTO journey VALUES(date('now','+9 hours'),'secret-one','',0,1,1),
 (date('now','+9 hours'),'secret-two','',0,1,0);
 INSERT INTO online_activity VALUES('secret-one','secret-game','queue',date('now','+9 hours'),1,'paired',25,0,0),
 ('secret-one','private-game','match',date('now','+9 hours'),1,'finish',0,1,0)`);
 for(const section of Object.keys(reports)){
  const data=await dashboard(db,section,0),html=reportHTML(section,data);
  assert.doesNotMatch(JSON.stringify(data)+html,/private-|secret-|undefined|NaN/);
  assert.doesNotMatch(html,/集計参加|参加ブラウザ|集計に参加|利用中の目安/);
  if(section==='overview')assert.deepEqual(Object.keys(data.sets[0][0]),['day']);
  if(section==='battles')assert.deepEqual(data.sets,[[]]);
  if(section==='reach'){
   assert.deepEqual(data.sets.map(a=>a.length),[0,1,0,0,0]);
   assert.match(html,/Xからの利用状況/);
  }
 }
});
test('初期状態で項目ごとの合計のみを送信し、旧停止設定とマスター除外を尊重する',()=>{
 const events=[],s=new Map(),storage={getItem:k=>s.get(k)},send=x=>events.push(x);
 const app=counter(storage,send),guide=counter(storage,send,true);
 app('battle','cpu');guide('card','c1');
 assert.equal(s.size,0);
 s.set('decklab.activity.v1',JSON.stringify({browser:'secret'}));
 guide('search','c1');guide('search','private query');app('pulse');app('pulse','browser');
 s.set('decklab.activity.v1','null');app('battle','cpu');guide('card','c2');
 s.delete('decklab.activity.v1');s.set('decklab.activity.exclude','1');guide('item','c2');
 assert.deepEqual(events,[{kind:'battle',subject:'cpu'},{kind:'card',subject:'c1'},{kind:'search',subject:'c1'}]);
 assert.deepEqual([0,3,5,10,20,50,100].map(streakGroup),['0','1-4','5-9','10-19','20-49','50-99','100']);
});
test('追加指標からURLや自由入力を除外し期限を過ぎたデータを消す',async()=>{
 const e=env(),db=e.ACTIVITY;
 for(const kind of ['search','victory','item','deck','card','loss'])assert.equal((await call(e,{kind,subject:'test-1'},'insights')).status,200);
 for(const subject of ['http://bad','user@test.org','名前'])assert.equal((await call(e,{kind:'card',subject},'insights')).status,400);
 assert.equal((await call(e,{kind:'card',subject:'test-1'},'insights',{dnt:'1'})).status,403);
 const browser=crypto.randomUUID();
 assert.equal((await call(e,{kind:'pulse',browser},'insights')).status,400);
 assert.equal((await call(e,{kind:'battle',subject:'cpu',browser},'insights')).status,400);
 assert.equal((await call(e,{kind:'battle',subject:'private'},'insights')).status,400);
 assert.equal((await call(e,{browser},'activity')).status,410);
 for(const subject of ['cpu','cpu','legend'])assert.equal((await call(e,{kind:'battle',subject},'insights')).status,200);
 assert.deepEqual((await dashboard(db,'battles',0)).sets[0].map(x=>[x.mode,x.today,x.n]),[['cpu',2,2],['legend',1,1]]);
 const [a,b]= (await dashboard(db,'popular',0)).sets;
 assert.equal(a.length,3);assert.equal(b[0].wins,1);assert.equal(b[0].games,2);
 db.sql.exec("UPDATE master_counts SET day=date('now','-70 days');UPDATE master_pulse SET stamp=0");
 await expire(db);
 assert.equal((await dashboard(db,'popular',0)).sets[0].length,0);
 assert.equal((await dashboard(db,'battles',0)).sets[0].length,0);
});
test('直接報告の受信、競合防止、XSS防止、90日保持',async()=>{
 const e=env(),db=e.ACTIVITY;
 const data={category:'カード不具合',card:'<img src=x>',detail:'<script>bad()</script>'};
 assert.equal((await call(e,{...data,email:'no'},'inbox')).status,400);
 assert.equal((await call(e,data,'inbox')).status,200);
 const result=await dashboard(db,'support',0),id=result.sets[0][0].id;
 assert.doesNotMatch(reportHTML('support',result),/<img|<script/);
 const update={action:'resolve',id,status:'調査中',previous:'未対応'};
 assert.equal((await manage(db,update)).status,200);assert.equal((await manage(db,update)).status,409);
 assert.equal(await notice(e),null);
 db.sql.exec("UPDATE master_inbox SET created=datetime('now','-91 days')");await expire(db);
 assert.equal((await dashboard(db,'support',0)).sets[0].length,0);
});
test('非公開の集計値と公開のお知らせを分離。未入力の数字をゼロにしない',async()=>{
 const e=env(),db=e.ACTIVITY;await setup(db);
 const save=(name,value,revision=0)=>manage(db,{action:'save',name,value,revision});
 const at='2026-12-30';
 assert.equal((await save('quota',{at,requests:1,reads:2,writes:3})).status,200);
 assert.equal((await save('members',{at,total:42})).status,200);
 assert.equal((await save('sales',{since:at,until:at,clicks:50,orders:1,sales:500,rewards:10})).status,200);
 assert.match(reportHTML('shop',await dashboard(db,'shop',0)),/2%/);
 assert.equal((await save('sales',{since:at,until:at,clicks:-1,orders:0,sales:0,rewards:0})).status,400);
 const value={type:'メンテナンス',title:'お知らせ',body:'本日中'};
 assert.equal(await notice(e),null);assert.equal((await save('notice',value)).status,200);
 assert.deepEqual(await notice(e),value);assert.equal((await save('notice',value)).status,409);
 assert.equal((await save('notice',{...value,type:'非掲載'},1)).status,200);
 assert.equal(await notice(e),null);
});
test('ログアウト後に遅れて届いた管理者応答でメニューを復活させない',async()=>{
 let finish;
 const result=new Promise(r=>{finish=r});
 const menu=createMaster({token:async()=>'token',fetcher:async()=>result});
 const first=menu.identity('master');
 await Promise.resolve();await menu.identity(null);
 finish(Response.json({ok:true}));await first;
 assert.doesNotThrow(()=>menu.mount());
});

test('日別の訪問と閲覧を区別し、拒否・紹介サイト・未知の参照元を扱う',async()=>{
 const e=env(),db=e.ACTIVITY,events=[];await ensure(db);
 const send=async data=>{events.push(data);assert.equal((await call(e,data,'insights')).status,200)};
 const storage={getItem:()=>null};
 let ref='https://www.google.co.jp/search?q=private';
 const app=counter(storage,send,false,()=>ref),guide=counter(storage,send,true,()=>ref);
 await app('page','app');
 for(ref of [origin+'/','https://www.bing.com/search?q=private','https://www.google.com/','','https://bing.com.evil.example/'])await guide('page','cards');
 assert.deepEqual(events.map(d=>d.source),['google','internal','bing','google','direct','other']);
 assert.doesNotMatch(JSON.stringify(events),/private|https:|browser/);
 assert.equal((await call(e,{kind:'page',subject:'app',source:'secret'},'insights')).status,400);
 assert.equal((await call(e,{kind:'page',subject:'app',source:'direct'},'insights',{'sec-gpc':'1'})).status,403);
 db.sql.exec(`INSERT INTO master_counts VALUES(date('now','+9 hours','-1 day'),'page','app',10),
  (date('now','+9 hours','-1 day'),'google','app',2),
  (date('now','+9 hours','-60 days'),'page','cards',8)`);
 const report=await dashboard(db,'overview',0),rows=report.sets[1];
 assert.equal(rows.length,2);
 assert.deepEqual(rows.map(r=>[r.visits,r.views,r.google,r.bing,r.direct]),[[null,10,2,null,null],[5,6,2,1,1]]);
 const html=reportHTML('overview',report);
 for(const label of ['昨日','今日','訪問回数','ページ閲覧数','Google検索','Bing検索','直接・参照元不明','5回','6回','未計測'])assert.ok(html.includes(label),label);
});
test('日本時間の日付と前日を比較し、年末年始、うるう日、ゼロと欠測を区別する',()=>{
 const html=trafficHTML([{day:'2026-12-31',visits:56,views:84,google:24,bing:0,direct:32}],'2027-01-01');
 assert.match(html,/昨日<time datetime="2026-12-31">12\/31/);
 assert.match(html,/今日<time datetime="2027-01-01">1\/1/);
 assert.match(html,/0回/);assert.match(html,/未計測/);
 assert.match(trafficHTML([],'2028-03-30','2028-03-01'),/前日<time datetime="2028-02-29">2\/29/);
});
test('Web Analyticsは管理者のみに日単位の合計を返し、取得失敗をゼロにしない',async t=>{
 const config={DECKLAB_ANALYTICS_ACCOUNT:'fixture',DECKLAB_ANALYTICS_TOKEN:'token-test'};
 const e={...env(),...config},now=Date.parse('2026-12-31T15:35:00Z');
 let bad=false;
 const fetchMock=t.mock.method(globalThis,'fetch',async (url,init)=>{
  assert.equal(url,'https://api.cloudflare.com/client/v4/graphql');
  assert.equal(init.headers.Authorization,'Bearer token-test');
  assert.equal(init.redirect,'manual');
  const {variables,query}=JSON.parse(init.body);
  assert.ok(query.includes('requestHost: "duema-deck-lab.com"'));
  if(bad)return Response.json({errors:[{message:'unavailable'}]});
  if(variables.start==='2026-12-31T15:00:00Z')assert.equal(variables.end,'2026-12-31T15:35:00Z');
  else assert.deepEqual([variables.start,variables.end],['2026-12-30T15:00:00Z','2026-12-31T15:00:00Z']);
  const group=(refererHost,count,visits)=>({dimensions:{refererHost},count,sum:{visits}});
  return Response.json({data:{viewer:{accounts:[{rumPageloadEventsAdaptiveGroups:[
   group('www.google.com',8,8),group('www.bing.com',2,2),group('',7,7),group('duema-deck-lab.com',1,0),group('t.co',2,2),group('mobile.twitter.com',1,1),group('x.com.example.com',1,1)
  ]}]}}});
 });
 assert.equal((await call(e,{action:'traffic',date:'2027-01-01'})).status,403);
 assert.equal(await webTraffic(config,'2027-01-02',now),null);
 assert.equal(await webTraffic(config,'2026-10-02',now),null);
 assert.equal(fetchMock.mock.callCount(),0);
 const {rows}=await webTraffic(config,'2027-01-01',now);
 assert.deepEqual(rows.map(r=>r.day),['2026-12-31','2027-01-01']);
 assert.deepEqual(rows[1],{day:'2027-01-01',visits:21,views:22,google:8,bing:2,direct:7,xVisits:3});
 assert.doesNotMatch(JSON.stringify(rows),/google\.com|fixture|token-test/);
 bad=true;
 await assert.rejects(webTraffic(config,'2027-01-01',now));
});

test('確認中とマスター利用中は同意を保持し、アプリと同じブラウザの紹介サイトで集計だけ停止する',async()=>{
 const s=new Map(),storage={getItem:k=>s.get(k),setItem:(k,v)=>s.set(k,v),removeItem:k=>s.delete(k)};
 const events=[],send=async x=>{events.push(x);return {ok:true}};
 const gate=measurementGate(storage);
 const client=activityClient(storage,send,()=> 'local',Date.now,'',null,gate.allowed);
 const guide=activityClient(storage,send);
 const app=counter(storage,send,false,()=>'',gate.allowed),shop=counter(storage,send,true,()=>'');
 client.set(true,true);client.setExtras(true);client.setGuide(true);
 const consent=s.get('decklab.activity.v1');
 async function useApp(){
  await client.mark(true);await client.mark(true,'cpu','battle');
  await client.visibility(true,'home',true);client.visibility(false,'home',true);
  await client.online('sample','random','start');await client.enroll(true);
  await client.journey('app');await client.milestone('start',true,'match');
  app('page','app');app('pulse');app('deck','env');app('victory','legend');
 }
 await useApp();
 assert.deepEqual(events,[]);
 gate.resolve(true);
 await useApp();await guide.guide();await guide.journey('guide');
 shop('page','card');shop('search','card1');shop('item','card1');
 assert.deepEqual(events,[]);
 assert.equal(s.get('decklab.activity.v1'),consent);
 assert.equal(s.get(exclusionKey),'1');
 assert.equal(client.enabled(),true);
 gate.pause();assert.equal(s.get(exclusionKey),'1');
 gate.resolve(false);
 assert.equal(s.has(exclusionKey),false);
 await useApp();await guide.guide();shop('item','card1');
 assert(events.some(x=>x.mode==='visit')&&events.some(x=>x.mode==='cpu'));
 assert(events.some(x=>x.mode==='guide-open')&&events.some(x=>x.kind==='item'));
 const n=events.length;
 measurementGate(storage).resolve(true);
 await useApp();shop('item','card1');
 assert.equal(events.length,n);
});
test('権限の応答が遅れたり通信が失敗しても除外を解除しない',async()=>{
 const decisions=[];
 let finish;
 const delayed=new Promise(r=>{finish=r});
 const menu=createMaster({token:async()=>'token',onAccess:v=>decisions.push(v),fetcher:async()=>delayed});
 const check=menu.identity('before');
 await Promise.resolve();await menu.identity(null);
 finish(Response.json({ok:false},{status:403}));await check;
 assert.deepEqual(decisions,[]);
 for(const status of [503,429,401,403]){
  const other=createMaster({token:async()=>'token',onAccess:v=>decisions.push(v),fetcher:async()=>Response.json({ok:false},{status})});
  await other.identity('other');
 }
 assert.deepEqual(decisions,[false]);
});

test('登録数は確認済みの総数からマスター1件だけを引き、利用数・未入力とは区別する',()=>{
 const preview=setting=>reportHTML('overview',{setting,sets:[[{day:'2026-12-31'}],[{day:'2026-12-31',visits:2,views:4}]]});
 const known=preview({total:14,at:'2026-12-31'});
 assert.match(known,/登録アカウント数[\s\S]*?<strong>13<small>件/);
 assert.match(known,/Firebase 総数 14件/);
 assert.match(known,/2026\/12\/31[\s\S]*手入力/);
 assert.match(known,/今日の訪問回数[\s\S]*?<strong>2<small>回/);
 assert.match(known,/name="total"[^>]*value="14"/);
 assert.match(preview({}),/登録数は未入力/);
 assert.match(preview({total:1}),/<strong>0<small>件/);
 assert.doesNotMatch(preview({total:0}),/<strong>-1/);
});
test('流入比率は選択日だけを使い、分類なし・訪問ゼロなら表示しない',()=>{
 const day='2026-12-31';
 const html=row=>trafficHTML([{day,...row}],day);
 assert.match(html({visits:10,google:2,bing:1,direct:6}),/Google <b>20%[\s\S]*その他 <b>10%/);
 assert.match(html({visits:10,google:2,bing:1,direct:3,xVisits:3}),/X <b>30%[\s\S]*その他 <b>10%/);
 assert.doesNotMatch(html({visits:0,google:0,direct:0,bing:0}),/ml-share/);
 assert.doesNotMatch(html({visits:2,google:1}),/ml-share/);
});

test('対戦アプリと紹介サイトは日別の集計フラグを共有し、日本時間の午前0時に再カウントする',async()=>{
 const events=[],store=new Map(),send=d=>events.push(d);
 const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 let time=Date.parse('2026-12-31T14:59:59.999Z');
 const create=guide=>counter(storage,send,guide,()=>'',undefined,()=>time);
 await Promise.all([create(true)('page','guide'),create(false)('page','app')]);
 assert.equal(store.get('decklab.insights.day'),'2026-12-31');
 assert.deepEqual(JSON.parse(store.get('decklab.insights.sources')),{day:'2026-12-31',seen:['direct'],entrant:true,cohort:true});
 time++;
 await create(true)('page','card');
 await create(false)('page','app');
 assert.equal(store.get('decklab.insights.day'),'2027-01-01');
 assert.deepEqual(JSON.parse(store.get('decklab.insights.sources')),{day:'2027-01-01',seen:['direct']});
 assert.deepEqual(events.map(x=>!!x.first),[true,false,true,false]);
 assert.deepEqual(events.map(x=>x.visitor),['new',undefined,'returning',undefined]);
 assert.deepEqual(events.map(x=>x.followup),['first',undefined,'d1',undefined]);
 assert.doesNotMatch(JSON.stringify(events),/browser|2026|2027|"uid"/);
});
test('除外中は日付を消費せず、通信失敗は再試行し、書き込み不能なら人数に加算しない',async()=>{
 const store=new Map(),events=[];
 const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const gate=measurementGate(storage);
 const visit=counter(storage,d=>{events.push(d);return {ok:events.length>1}},false,()=>'',gate.allowed);
 await visit('page','app');gate.resolve(true);await visit('page','app');
 assert(!store.has('decklab.insights.day'));assert.equal(events.length,0);
 gate.resolve(false);store.set('decklab.activity.v1','null');await visit('page','app');
 assert(!store.has('decklab.insights.day'));assert.equal(events.length,0);
 store.delete('decklab.activity.v1');
 await visit('page','app');assert(!store.has('decklab.insights.day'));
 await visit('page','app');await visit('page','app');
 assert.deepEqual(events.map(x=>!!x.first),[true,true,false]);
 await counter({getItem:()=>null,setItem(){throw Error()}},d=>events.push(d),true,()=>'')('page','guide');
 assert.equal(events.length,4);assert.equal(events.at(-1).first,undefined);
});
test('日別ユニークは訪問・閲覧と別に加算し、過去の人数やCloudflareの欠測を補完しない',async()=>{
 const e=env(),db=e.ACTIVITY;
 const page={kind:'page',source:'direct',subject:'app'};
 const hit=d=>call(e,d,'insights');
 for(const extra of [{first:1},{first:'uid'},{first:true,browser:'id'},{first:true,day:'2026-01-01'}]){
  assert.equal((await hit({...page,...extra})).status,400);
 }
 assert.equal((await hit({kind:'unique',subject:'site'})).status,400);
 for(const d of [{...page,first:true},page,{...page,source:'internal'},{...page,subject:'cards',first:true}]){
  assert.equal((await hit(d)).status,200);
 }
 db.sql.exec(`INSERT INTO master_counts VALUES(date('now','+9 hours','-1 day'),'page','app',7),
   (date('now','+9 hours','-60 days'),'unique','site',5)`);
 const report=await dashboard(db,'overview',0);
 const local=report.sets[1],today=report.sets[0][0].day;
 assert.deepEqual(local.map(x=>[x.uniques,x.visits,x.views]),[[null,null,7],[2,3,4]]);
 assert.match(reportHTML('overview',report),/利用者数（推定）[\s\S]*?<strong>2<small>人/);
 const html=trafficHTML(local,today,today,true);
 assert.match(html,/利用者数（推定）<\/th><td><span aria-label="未計測">—<\/span><\/td><td>2人<\/td>/);
 assert.match(html,/3回/);assert.match(html,/Cloudflare Web Analytics（参考）/);
 assert.equal(local[1].newUsers,null);assert.equal(local[1].returningUsers,null);
 assert.equal(local[1].unclassifiedUsers,2);
 assert.doesNotMatch(html,/13回|ml-warning/);
 assert.doesNotMatch(trafficHTML(local,today),/data-cloud/);
 const cloud=cloudTrafficHTML([{day:today,visits:13,views:14}],today,today,local);
 assert.match(cloud,/13回/);assert.match(cloud,/差が大きい/);
 assert.doesNotMatch(cloud,/利用者数（推定）|2人|ml-warning/);
 assert.doesNotMatch(cloudTrafficHTML([],today,today,local),/差が大きい|0回/);
 await expire(db);
 assert.equal(db.sql.prepare("SELECT count(*) AS n FROM master_counts WHERE kind='unique'").get().n,1);
});

test('管理者の概要と日別比較で4指標の名称と集計方法を統一する',()=>{
 const day='2026-12-31',rows=[{day,uniques:1,visits:2,views:6}];
 const html=reportHTML('overview',{sets:[[{day}],rows],setting:{total:14,at:day}});
 for(const label of ['利用者数（推定）','訪問回数','ページ閲覧数','登録アカウント数']){
  assert.ok(html.includes('<h4>'+label+'</h4>'));
 }
 assert.match(html,/同じブラウザ[\s\S]*再訪[\s\S]*再読み込み[\s\S]*マスター1件/);
 assert.doesNotMatch(html,/ユニーク利用者|訪問数|登録アカウント<\/h3>/);
 for(const label of ['利用者数（推定）','訪問回数','ページ閲覧数']){
  assert.ok(trafficHTML(rows,day).includes('<th scope="row">'+label+'</th>'));
 }
});

test('Xの専用リンクと参照元を分類し、初回X訪問と対戦開始を投稿別に日次集計する',async()=>{
 const e=env(),store=new Map(),events=[];
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const send=async payload=>{
  events.push(payload);
  return call(e,payload,'insights');
 };
 let time=Date.parse('2026-12-31T14:59:59Z');
 const visit=(ref='',query='',guide=false)=>counter(storage,send,guide,()=>ref,undefined,()=>time,()=>query);
 const app=visit(origin+'/guide/'),post='20261231-01',next='20261231-deck-adef0901';
 await visit('https://google.com/search?q=secret')('page','cards');
 await app('xStart');
 await visit('','?dlx='+post+'&name=secret',true)('page','guide');
 await app('page','app');
 await visit('https://mobile.twitter.com/path?name=secret','?dlx='+next)('page','app');
 await visit('https://t.co/secret')('page','cards');
 await visit('https://x.com/name')('page','app');
 await visit('https://x.com.example.org','?dlx=secret')('page','card');
 await visit('','?utm_source=X')('page','app');
 await app('xStart');await app('xStart');
 assert.deepEqual(events.filter(d=>d.kind==='xStart'),[{kind:'xStart',subject:post}]);
 assert.doesNotMatch(JSON.stringify(events)+JSON.stringify([...store]),/secret|https:|browser|"uid"/);
 const data=await dashboard(e.ACTIVITY,'reach',0),[,dates,rows,posts]=data.sets;
 const [r]=rows;
 assert.deepEqual([r.uniques,r.googleUsers,r.otherUsers,r.xUsers,r.xVisits,r.starts],[1,1,1,1,5,1]);
 assert.equal(posts.find(x=>x.subject===next).users,0);
 assert.equal(posts.find(x=>x.subject===post).starts,1);
 assert.equal(posts.find(x=>x.subject==='untagged').visits,3);
 assert.match(reportHTML('reach',data),/100%/);
 assert.match(trafficHTML(rows,dates[0].day),/X経由の利用者[\s\S]*?1人/);
 time+=1000;
 await app('xStart');
 assert.equal(events.filter(d=>d.kind==='xStart').length,1);
 await visit('https://t.co/')('page','app');await app('xStart');
 assert.equal(events.at(-1).subject,'untagged');
 assert.equal(events.filter(d=>d.firstSource&&d.source==='x').length,2);
});
test('X集計は停止・マスター・送信エラー・不正な投稿番号を扱う',async()=>{
 const e=env(),state=new Map(),events=[];
 const storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v),removeItem:k=>state.delete(k)};
 const app=counter(storage,x=>{events.push(x);return {ok:events.length%2===0}},false,()=>'https://x.com');
 for(const k of ['decklab.activity.exclude','decklab.activity.v1']){
  state.set(k,k.endsWith('v1')?'null':'1');
  await app('page','app');await app('xStart');state.delete(k);
 }
 assert.equal(events.length,0);
 await app('page','app');await app('xStart');await app('page','app');
 assert.deepEqual(events.map(x=>x.firstSource),[true,true]);
 await app('xStart');await app('xStart');await app('xStart');
 assert.equal(events.length,4);
 const hit=d=>call(e,d,'insights'),page={kind:'page',subject:'cards',source:'x',firstSource:true};
 for(const value of ['','http://example.com','20261231-00','20260230-01','20261231-deck-zzz',null,{},2]){
  assert.equal((await hit({...page,post:value})).status,400);
  assert.equal((await hit({kind:'xStart',subject:value})).status,400);
 }
 for(const bad of [{source:'internal'},{firstSource:1},{source:'google',post:'20261231-01'},{uid:'secret'}]){
  assert.equal((await hit({...page,...bad})).status,400);
 }
 assert.equal((await call(e,page,'insights',{dnt:'1'})).status,403);
 assert.equal((await call(e,{kind:'xStart',subject:'untagged'},'insights',{'sec-gpc':'1'})).status,403);
});
test('投稿用リンク、日別・7日・30日の延べ人数、欠測、年またぎを区別する',()=>{
 assert.equal(xLink('2027-01-01',3,'/#quick-cpu'),origin+'/?dlx=20270101-03#quick-cpu');
 for(const args of [['2026-02-29',1,'/'],['2027-01-01',0,'/'],['2027-01-01',1,'//example.org'],['2027-01-01',100,'/']])
  assert.equal(xLink(...args),'');
 const end='2027-01-01';
 const rows=['2026-11-30','2026-12-20','2026-12-31',end].map(day=>({day,xUsers:2,starts:1,xVisits:4,uniques:5}));
 for(const [span,n] of [[1,2],[7,4],[30,6]]){
  const html=xStats(rows,[],end,end,span);
  assert.ok(html.includes('<strong>'+n+'人</strong>'));
  assert.match(html,/40%/);assert.match(html,/50%/);
 }
 assert.match(xStats([],[],end,end,1),/<strong>—/);
 assert.match(xStats([{day:end,xUsers:0,uniques:1,xVisits:0,starts:0}],[],end,end,1),/<strong>0人/);
});

test('日をまたぐ内部表示は当日1訪問、同日の内部移動は閲覧のみ。旧版は未分類のまま残す',async()=>{
 const e=env(),page={kind:'page',subject:'app',source:'internal'};
 const send=d=>call(e,{...page,...d},'insights');
 for(const d of [{visitor:'new'},{first:true,visitor:'id'},{first:true,visitor:1},{source:'continued'}]){
  assert.equal((await send(d)).status,400);
 }
 for(const d of [{first:true,visitor:'returning'},{}])assert.equal((await send(d)).status,200);
 const read=async()=> (await dashboard(e.ACTIVITY,'overview',0)).sets[1][0];
 const one=await read();
 assert.deepEqual([one.uniques,one.newUsers,one.returningUsers,one.continued,one.visits,one.views],[1,0,1,1,1,2]);
 await send({first:true,visitor:'new',source:'direct'});
 await send({first:true,source:'google'});
 const row=await read();
 assert.deepEqual([row.uniques,row.newUsers,row.returningUsers,row.unclassifiedUsers,row.visits,row.views],[3,1,1,1,3,4]);
 assert.deepEqual(trafficWarnings(row),[]);
 const html=reportHTML('overview',{sets:[[{day:row.day}],[row]]});
 assert.match(html,/新規 <b>1人[\s\S]*リピーター <b>1人[\s\S]*未分類 <b>1人/);
 assert.match(html,/継続 <b>33[.]3%/);
});

test('通信失敗時に前回の日付を復元し、再送でリピーターを新規にしない',async()=>{
 const key='decklab.insights.day',store=new Map([[key,'2026-12-31']]),events=[];
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const page=counter(storage,d=>{events.push(d);return {ok:events.length>1}},true,()=>origin,undefined,()=>Date.parse('2027-01-01T01:00:00Z'));
 await page('page','guide');assert.equal(store.get(key),'2026-12-31');
 await page('page','guide');await page('page','guide');
 assert.deepEqual(events.map(d=>d.visitor),['returning','returning',undefined]);
 store.set(key,'2026-02-30');await page('page','guide');
 assert.equal(events.at(-1).visitor,undefined);
 assert.doesNotMatch(JSON.stringify(events),/2026|2027/);
});

test('人数・訪問・閲覧や内訳の異常は日付とともに示し、欠測や正常なゼロは警告しない',()=>{
 const day='2027-01-01',prev='2026-12-31';
 const bad={day,uniques:16,visits:3,views:4};
 assert.match(trafficHTML([bad],day),/ml-warning[\s\S]*01\/01[^<]*利用者数が訪問回数[\s\S]*16人[\s\S]*3回[\s\S]*4回/);
 assert.match(trafficHTML([{...bad,day:prev}],day),/12\/31[^<]*利用者数が訪問回数/);
 assert.doesNotMatch(trafficHTML([bad],day,prev),/ml-warning/);
 for(const row of [{views:7,visits:null,classified:null},{views:0,visits:0,uniques:0},{views:7,visits:3,uniques:2}]){
  assert.deepEqual(trafficWarnings(row),[]);
 }
 for(const row of [{views:4,visits:5},{uniques:4,views:2},{views:5,classified:3},{xUsers:2,xVisits:0},
  {uniques:3,newUsers:1,returningUsers:1,unclassifiedUsers:0},{visits:1,google:1,bing:1}]){
  assert.equal(trafficWarnings(row).length,1);
 }
});

test('初日のみ紹介サイトからの対戦開始を1件計上し、7日集計は今日と欠測を除く',async()=>{
 const e=env(),store=new Map(),sent=[];
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 let time=Date.parse('2027-01-01T14:00Z'),fail=true;
 const create=guide=>counter(storage,async d=>{
  sent.push(d);
  if(d.kind==='debut'&&fail){fail=false;return {ok:false}}
  return call(e,d,'insights');
 },guide,()=>'',undefined,()=>time);
 const app=create(false),guide=create(true);
 await app('debut');await guide('page','guide');await guide('debut');await app('page','app');
 await app('debut');await app('debut');await app('debut');
 const row=(await dashboard(e.ACTIVITY,'overview',0)).sets[1][0];
 assert.deepEqual([row.newUsers,row.entrants,row.firstPlays],[1,1,1]);
 time+=86400000;await app('page','app');await app('debut');
 assert.equal(sent.filter(d=>d.kind==='debut').length,2);
 assert.equal((await call(e,{kind:'debut',subject:'start',uid:'x'},'insights')).status,400);
 assert.equal((await call(e,{kind:'page',subject:'app',source:'direct',first:true,visitor:'returning',funnel:true},'insights')).status,400);
 const {weekReport}=await import('../dist/master.js');
 const sample={day:'2027-01-01',uniques:100,screenedUsers:100,views:150,screenedViews:150,newUsers:60,returningUsers:40,entrants:50,firstPlays:25};
 const html=weekReport([sample,{day:'2027-01-02',uniques:800},{day:'2026-12-25',uniques:1000}],'2027-01-02',[{mode:'cpu',n:9}]);
 for(const word of ['60%','40%','50%','100人','1 / 7日','CPU戦','9戦'])assert.ok(html.includes(word));
 assert.doesNotMatch(weekReport([],'2027-01-02'),/0%|NaN/);
 assert.match(weekReport([{...sample,firstPlays:51}],'2027-01-02'),/要確認/);
});

test('紹介サイトの公開レシピ・サプライの閲覧と移動率を注文と分ける',async()=>{
 const e=env(),db=e.ACTIVITY;
 const topics={'meta-jokers':'赤零ジョーカーズ','guides-storage':'収納の選び方'};
 const worker=withMaster({fetch:()=>Response.json({})},'test',topics);
 const send=data=>worker.fetch(new Request(origin+'/api/insights',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)}),e);
 const view={kind:'page',source:'direct',subject:'decks',guide:true,topic:'meta-jokers'};
 assert.equal((await send(view)).status,200);
 assert.equal((await send({...view,subject:'products',topic:'guides-storage'})).status,200);
 for(const bad of [{topic:'private-id'},{subject:'products'},{subject:'app'},{guide:false},{topic:34}]){
  assert.equal((await send({...view,...bad})).status,400);
 }
 for(const subject of ['shop','app'])assert.equal((await send({kind:'guideExit',subject})).status,200);
 assert.equal((await send({kind:'guideExit',subject:'private'})).status,400);
 assert.equal((await send({kind:'page',source:'internal',subject:'app'})).status,200);
 const result=await (await manage(db,{action:'read',section:'popular',page:0},{},topics)).json();
 const panel=reportHTML('popular',result);
 assert.match(panel,/赤零ジョーカーズ/);
 assert.match(panel,/収納の選び方/);
 const shop=await dashboard(db,'shop',0);
 assert.deepEqual({...shop.sets[2][0]},{views:2,shop:1,app:1});
 assert.match(reportHTML('shop',shop),/楽天クリック率.*50%.*対戦アプリへの移動率.*50%/);
});

test('公開ランキングは前日まで、複数日・5回以上の公開項目に限定し、日付切替後は隠す',async()=>{
 const e=env(),db=e.ACTIVITY;
 await setup(db);
 const insert=db.sql.prepare("INSERT INTO master_counts VALUES(date('now','+9 hours',?),?,?,?)");
 for(const [kind,key,n] of [['card','dm01-001',4],['card','dm01-002',3],['item','alt-a',4],['item','S01',4],['card','unknown',40],['recipe','private',100],['recipe','meta-a',5],['recipe','meta-b',2]]){
  for(const shift of ['-7 days','-1 day'])insert.run(shift,kind,key,n);
  insert.run('-14 days',kind,key,2);
 }
 insert.run('-1 day','card','dm01-003',20);
 insert.run('0 days','card','dm01-003',70);
 e.ASSETS={fetch:async url=>{
  assert.equal(url,origin+'/cards.json');
  return Response.json([1,2,3].map(n=>({id:'dm01-00'+n,name:'公開'+n,prints:n===1?['alt-a']:[]})));
 }};
 const worker=withMaster({},'fixture',{},{
  'meta-a':{name:'公開デッキ',href:'/decks/meta/a/'},'meta-b':{name:'少数',href:'/decks/meta/b/'},
  S01:{name:'黒スリーブ',href:'/guides/sleeves/'}
 });
 const read=()=>worker.fetch(new Request(origin+'/api/highlights'),e).then(r=>r.json());
 const promises=[];
 assert.equal(await read(),null);
 await worker.scheduled({cron:'10 15 * * *'},e,{waitUntil:p=>promises.push(p)});
 await Promise.all(promises);
 const report=await read();
 assert.deepEqual(report.groups.card.map(x=>x.name),['公開1','公開2']);
 assert.deepEqual(report.groups.rising,report.groups.card);
 assert.equal(report.groups.recipe,undefined);
 assert.equal(report.groups.item.length,2);
 assert.deepEqual(Object.keys(report.groups.card[0]),['name','href']);
 assert.doesNotMatch(JSON.stringify(report),/private|unknown|公開3|少数|prior|recent/);
 db.sql.exec("UPDATE master_settings SET value=json_set(value,'$.until','2020-01-01') WHERE name='publicPicks'");
 assert.equal(await read(),null);
});

test('楽天の移動元はページの種類だけを受け付け、前日比も欠測と区別する',async()=>{
 const e=env(),db=e.ACTIVITY;
 const send=data=>call(e,data,'insights');
 assert.equal((await send({kind:'page',subject:'card',guide:true,source:'direct',first:true})).status,200);
 assert.equal((await send({kind:'guideExit',subject:'shop',area:'card'})).status,200);
 for(const area of ['app','https://example.com/','private',''])assert.equal((await send({kind:'guideExit',subject:'shop',area})).status,400);
 const report=await dashboard(db,'shop',0);
 assert.equal(report.sets[2][0].shop,1);
 assert.match(reportHTML('shop',report),/カード詳細.*1回 \/ 1回 ・ 100%/);
 db.sql.exec("INSERT INTO master_counts VALUES(date('now','+9 hours','-1 day'),'unique','returning',4),(date('now','+9 hours','-1 day'),'screened','first',4),(date('now','+9 hours','-1 day'),'page','app',4)");
 assert.match(reportHTML('overview',await dashboard(db,'overview',0)),/前日比 <b>-3人<\/b>[\s\S]*前週同曜日比 <b>—<\/b>/);
});

test('初日登録、同じ初戦の完了と7日後の再訪は一度だけ。非公開の試合キーは送らない',async()=>{
 const sent=[],values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 let now=Date.parse('2027-01-01T02:00Z');
 const track=counter(storage,d=>sent.push(d),false,()=>'',()=>true,()=>now);
 await track('page','app');
 await track('debut','private-room');
 await track('milestone','finish','other-room');
 await track('debut','other-room');
 for(let i=0;i<2;i++){
  await track('milestone','finish','private-room');
  await track('milestone','registration');
 }
 now+=7*86400000;
 await track('page','app');await track('page','app');
 assert.deepEqual(sent.map(d=>d.followup||d.subject),['first','start','finish','registration','d7','app']);
 assert.doesNotMatch(JSON.stringify(sent),/room|2027-01-01/);
 assert.doesNotMatch(JSON.stringify([...values.values()]),/room/);
});
test('検索からの流入と楽天移動をページ別に集計し、未登録の記事や個人情報を拒否',async()=>{
 const e=env();
 for(const d of [{kind:'page',subject:'card',card:'dm01-101',source:'google',guide:true},
  {kind:'guideExit',subject:'shop',area:'card',context:'dm01-101'}]){
  assert.equal((await call(e,d,'insights')).status,200);
 }
 for(const d of [{kind:'milestone',subject:'registration',email:'test@example.org'},
  {kind:'guideExit',subject:'shop',area:'decks',context:'my-deck'},
  {kind:'page',subject:'card',guide:true,source:'direct',card:'a@b.test'},
  {kind:'page',subject:'app',source:'internal',followup:'d7'}]){
  assert.equal((await call(e,d,'insights')).status,400);
 }
 const shop=await dashboard(e.ACTIVITY,'shop',0);
 assert.equal(shop.sets[4][0].views,1);assert.equal(shop.sets[4][0].clicks,1);
 assert.equal((await dashboard(e.ACTIVITY,'reach',0)).sets[4][0].subject,'dm01-101');
 assert.match(reportHTML('shop',shop),/100%/);
});
test('再訪率の分母に同じ日の新規を使わず、当日途中の数は除外',async()=>{
 const {returnReport}=await import('../dist/master.js');
 const out=returnReport([{day:'2027-01-01',cohort:8},{day:'2027-01-07',cohort:4},
  {day:'2027-01-08',views:20,dayOne:1,daySeven:3,cohort:2,entrants:2,firstPlays:1,finishes:1},
  {day:'2027-01-09',views:333,dayOne:333}],'2027-01-09');
 assert.match(out,/25%/);assert.match(out,/37.5%/);assert.doesNotMatch(out,/要確認/);
});

test('訪問の時間帯・入口・自動操作の目安は内部閲覧を分離し、詳細は管理者のみ',async()=>{
 const e=env(),db=e.ACTIVITY;
 const mark=(subject,source,extra={},agent='Browser')=>call(e,{kind:'page',subject,source,automated:false,...extra},'insights',{'user-agent':agent});
 assert.equal((await mark('app','internal',{first:true,visitor:'returning'})).status,200);
 assert.equal((await mark('card','direct',{card:'dm01-101',guide:true,automated:true})).status,200);
 assert.equal((await mark('card','direct',{card:'dm01-101',guide:true})).status,200);
 assert.equal((await mark('card','internal',{card:'other-card',guide:true,automated:true})).status,200);
 assert.equal((await mark('cards','google',{},'Googlebot/2.1')).status,200);
 assert.equal((await mark('app','direct',{automated:1})).status,400);
 assert.equal((await mark('app','direct',{hour:23})).status,400);
 assert.equal((await call(e,{kind:'flow',subject:'01D0app:'},'insights')).status,400);
 assert.equal((await call(e,{action:'read',section:'overview',page:0})).status,403);
 const report=await dashboard(db,'overview',0),[,[row],,flow]=report.sets;
 const sum=k=>flow.filter(r=>r.grouping==='hour').reduce((s,r)=>s+r[k],0);
 assert.deepEqual([sum('views'),sum('visits'),sum('direct'),sum('flagged'),sum('flaggedDirect')],[2,2,1,0,0]);
 assert.deepEqual([row.views,row.visits,row.direct],[2,2,1]);
 assert.deepEqual([row.excludedVisits,row.botViews],[2,3]);
 assert.deepEqual(flow.filter(r=>r.grouping==='bot').map(r=>[r.label,r.views,r.visits,r.direct]).sort(),[['browser',2,1,1],['search',1,1,0]]);
 assert.ok(flow.filter(r=>r.grouping==='hour').every(r=>/^([01]\d|2[0-3])$/.test(r.label)));
 assert.deepEqual(flow.filter(r=>r.grouping==='entry').map(r=>[r.label,r.visits]),[['dm01-101',1]]);
 const html=reportHTML('overview',report,()=>'<カード>');
 assert.match(html,/&lt;カード&gt;/);
 assert.match(html,/対戦開始<\/dt><dd>0人/);
 assert.match(html,/新規登録<\/dt><dd>0件/);
 assert.doesNotMatch(JSON.stringify(report),/Googlebot|Browser|other-card/);
});

test('対戦開始はリピーターも日本時間で1日1回。登録は認証の前後どちらでも一般アカウントのみ',async()=>{
 const {registrationGate}=await import('../dist/insights.js');
 const e=env(),store=new Map(),sent=[];
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 let time=Date.parse('2027-01-01T14:59:59Z'),fail=true;
 const app=counter(storage,d=>{
  if(d.kind==='player'&&fail){fail=false;return {ok:false}}
  sent.push(d);return call(e,d,'insights');
 },false,()=>'',undefined,()=>time);
 await app('page','app');await app('player','start');await app('player','start');await app('player','start');
 time+=1000;await app('page','app');await app('player','start');await app('player','start');
 assert.equal(sent.filter(d=>d.kind==='player').length,2);
 const gate=registrationGate(()=>app);
 gate.created('master');gate.access('master',true);
 gate.created('other');gate.access('somebody',false);
 gate.reset();gate.created('discard');gate.reset();gate.access('discard',false);
 assert.equal(sent.filter(d=>d.kind==='signup').length,0);
 gate.created('first-user');gate.access('first-user',false);gate.access('first-user',false);
 gate.reset();gate.access('second-user',false);gate.created('second-user');
 assert.deepEqual(sent.filter(d=>d.kind==='signup'),Array(2).fill({kind:'signup',subject:'google'}));
 assert.doesNotMatch(JSON.stringify(sent),/first-user|second-user|discard|somebody|master/);
 assert.equal((await call(e,{kind:'player',subject:'spectator'},'insights')).status,400);
 assert.equal((await call(e,{kind:'signup',subject:'google',uid:'private'},'insights')).status,400);
 assert.equal((await call(e,{kind:'signup',subject:'google'},'insights',{dnt:'1'})).status,403);
});

test('旧版は入口を推定下限だけに留め、日付を変えても未計測をゼロにしない',async()=>{
 const db=makeDB();await setup(db);
 db.sql.exec(`INSERT INTO master_counts VALUES
  (date('now','+9 hours','-1 day'),'page','card',34),
  (date('now','+9 hours','-1 day'),'page','app',27),
  (date('now','+9 hours','-1 day'),'source','direct',55),
  (date('now','+9 hours','-1 day'),'source','google',3),
  (date('now','+9 hours','-1 day'),'source','internal',3),
  (date('now','+9 hours','-1 day'),'battle','cpu',7),
  (date('now','+9 hours'),'flow','03D0app:',6),
  (date('now','+9 hours'),'player','start',4),
  (date('now','+9 hours'),'signup','google',2)`);
 const [a,rows,,data]=(await dashboard(db,'overview',0)).sets;
 const date=a[0].day,html=trafficHTML(rows,date,rows[0].day,true,data);
 assert.match(html,/少なくとも31回/);
 assert.match(html,/直接・参照元不明は少なくとも28回/);
 assert.match(html,/終了試合<\/dt><dd>7戦/);
 assert.match(html,/対戦開始<\/dt><dd>未計測/);
 assert.match(html,/新規登録<\/dt><dd>未計測/);
 assert.doesNotMatch(html,/03時台/);
 const today=trafficHTML(rows,date,date,true,data);
 assert.match(today,/03時台/);assert.match(today,/対戦開始<\/dt><dd>4人/);
 assert.match(today,/新規登録<\/dt><dd>2件/);
 assert.doesNotMatch(today,/少なくとも31回/);
});

test('日別の概要は選択日の値だけを表示し、100人超でもメーターは一周まで',()=>{
 const day='2027-01-02',past='2027-01-01',rows=[{day,uniques:123,screenedUsers:123,screenedViews:210,visits:150,views:210},{day:past,uniques:0,screenedUsers:0,visits:0,views:0}];
 const flow=[{day,grouping:'player',views:18},{day,grouping:'signup',views:4},{day:past,grouping:'area',area:'app'}];
 const selected=date=>trafficHTML(rows,day,date,false,flow).split('class="ml-breakdown"')[0];
 const today=selected(day);
 assert.match(today,/--progress:100%/);
 assert.match(today,/123%/);
 assert.match(today,/18<small>人[\s\S]*4<small>件/);
 assert.match(selected(past),/--progress:0%/);
 assert.doesNotMatch(selected(past),/123%|18<small>人|4<small>件/);
 assert.doesNotMatch(selected('2026-12-31'),/ml-ring|--progress:0%/);
});
test('人気の上位5件はそのまま表示し、6位以降も開いて確認できる',()=>{
 const a=Array.from({length:8},(_,i)=>({kind:'card',subject:'Card'+(i+1),n:20-i}));
 const html=reportHTML('popular',{sets:[a,[]]});
 assert.match(html,/Card5[\s\S]*<summary>6位以降を見る<\/summary>[\s\S]*Card6[\s\S]*Card8/);
 assert.doesNotMatch(reportHTML('popular',{sets:[a.slice(0,5),[]]}),/6位以降/);
});

test('直接・不明は全体の上位に隠れた入口と自動の可能性も日別に表示する',async()=>{
 const db=makeDB();await setup(db);
 for(let i=0;i<6;i++)db.sql.exec(`INSERT INTO master_counts VALUES(date('now','+9 hours'),'flow','12O0card:top${i}',12)`);
 db.sql.exec(`INSERT INTO master_counts VALUES
  (date('now','+9 hours'),'flow','03D1card:rare',3),
  (date('now','+9 hours'),'flow','04D0card:rare',2),
  (date('now','+9 hours'),'flow','04I0card:',42)`);
 const [[{day}],,,flow]=(await dashboard(db,'overview',0)).sets;
 assert.equal(flow.filter(r=>r.grouping==='entry').length,5);
 assert.deepEqual(flow.filter(r=>r.grouping==='directEntry').map(r=>[r.label,r.direct,r.flaggedDirect]),[['rare',5,3]]);
 assert.match(trafficHTML([],day,day,false,flow,()=>'<rare>'),/直接・参照元不明の入口.*&lt;rare&gt;.*<td>5<\/td><td>3<\/td>/s);
});
test('初訪問日を選ぶと、その日の新規を分母に再訪率を出し、未到来・未計測とゼロを分ける',()=>{
 const day='2026-12-30',today='2027-01-06';
 const first={day,cohort:10,entrants:10,views:24,firstPlays:5,finishes:3,registrations:2};
 const rows=[first,{day:'2026-12-31',views:12,dayOne:4,cohort:20},{day:today,views:6,daySeven:1}];
 const report=(data,date=today)=>trafficHTML(data,date,day);
 const html=report(rows);
 for(const part of ['50%（5 / 10）','60%（3 / 5）','20%（2 / 10）','40%（4 / 10）','10%（1 / 10） 途中'])assert.ok(html.includes(part),part);
 assert.match(report([first],day),/翌日再訪率<\/dt><dd>集計待ち/);
 assert.match(report([first]),/翌日再訪率<\/dt><dd>—/);
 assert.match(report([first,{day:'2026-12-31',views:1}]),/翌日再訪率<\/dt><dd>0%/);
 assert.match(report([first,{day:'2026-12-31',views:12,dayOne:11}]),/翌日再訪率<\/dt><dd>要確認/);
});

test('楽天の計測ID別レポートはマスター限定で、更新が競合したら上書きしない',async()=>{
 const e=env(),db=e.ACTIVITY;await setup(db);
 const value={since:'2026-12-01',until:'2026-12-20',clicks:40,orders:3,sales:1500,rewards:50};
 const save=(name,revision=0)=>manage(db,{action:'save',name,value,revision});
 for(const key of ['sales:','sales:decklab','sales:<bad>','sales:settings:x'])assert.equal((await save(key)).status,400);
 assert.equal((await save('sales:deck-1')).status,200);
 assert.equal((await save('sales:deck-1')).status,409);
 assert.equal((await save('sales:deck-1',1)).status,200);
 const send=(kind,subject)=>call(e,{kind,subject},'insights');
 assert.equal((await send('buyClick','user-id')).status,400);
 for(const k of ['buyView','buyClick','buyView'])assert.equal((await send(k,'list')).status,200);
 const rows=await dashboard(db,'shop',0);
 assert.equal(rows.setting.revision,0);assert.equal(rows.sets[6][0].revision,2);
 const html=reportHTML('shop',rows);
 assert.match(html,/購入ボタン別クリック率.*50%/s);assert.match(html,/楽天レポート · deck-1/);
});

test('同じ位置の表示とクリックは1回まで、非表示のタブや画像リンクは集計しない',async()=>{
 const {observeBuyButtons}=await import('../dist/insights.js');
 const events=[],doc={visibilityState:'visible',querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){}};
 const previous=globalThis.IntersectionObserver;
 let scan;
 try{
  globalThis.IntersectionObserver=class{constructor(f){scan=f}disconnect(){}unobserve(){}};
  const click=observeBuyButtons(doc,(...args)=>events.push(args));
  const target={id:'quick-product',href:'product'},hit={target,isIntersecting:true,intersectionRatio:1};
  doc.visibilityState='hidden';scan([hit]);doc.visibilityState='visible';scan([{...hit,intersectionRatio:.1}]);click({});
  assert.equal(events.length,0);
  scan([hit,hit]);click(target);click(target);click({id:'product'});
  assert.deepEqual(events,[['buyView','top'],['buyClick','top'],['buyView','detail'],['buyClick','detail']]);
 }finally{if(previous)globalThis.IntersectionObserver=previous;else delete globalThis.IntersectionObserver}
});

test('管理画面の日別表示は前日との差を示し、欠測日をゼロ扱いしない',()=>{
 const day='2027-01-01',prev='2026-12-31';
 const rows=[{day,uniques:0,screenedUsers:0,visits:0,views:0},{day:prev,uniques:1,screenedUsers:1,screenedViews:5,visits:2,views:5}];
 const flow=[{day,grouping:'player',views:4},{day:prev,grouping:'player',views:1}];
 const html=trafficHTML(rows,day,day,false,flow);
 assert.match(html,/data-trend="down">前日比 <b>-2回/);
 assert.match(html,/data-trend="up">前日比 <b>\+3人/);
 assert.match(html,/新規登録[\s\S]*?data-trend="flat">前日比 <b>—/);
 const first=trafficHTML(rows,day,prev,false,flow);
 assert.doesNotMatch(first,/data-trend="(up|down)"/);
 assert.match(first,/前週同曜日比 <b>—/);
});

test('直近14日を新しい順に並べ、年またぎでも選択先と0・未計測を区別する',()=>{
 const day='2027-01-02',rows=[{day,uniques:0,views:0},{day:'2026-12-31',uniques:123,views:221}];
 const html=reportHTML('overview',{sets:[[{day}],rows]});
 const dates=[...html.matchAll(/data-day="([\d-]+)"/g)].map(m=>m[1]);
 assert.equal(dates.length,14);
 assert.deepEqual(dates.slice(0,3),[day,'2027-01-01','2026-12-31']);
 assert.equal(dates.at(-1),'2026-12-20');
 assert.match(html,/2027-01-02　利用者数（推定）0人　ページ閲覧数0回/);
 assert.match(html,/2027-01-01　利用者数（推定）未計測　ページ閲覧数未計測/);
 assert.doesNotMatch(html,/--fill:NaN|--fill:Infinity/);
});

test('Reflectionbot の閲覧だけを別集計に入れ、人気・購入・目標には含めない',async()=>{
 const e=env(),db=e.ACTIVITY;
 const ua='Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Reflectionbot/1.0; +https://example.org)';
 const send=data=>call(e,data,'insights',{'user-agent':ua});
 const entry={kind:'page',subject:'card',card:'dm01-101',guide:true,source:'direct',first:true,firstSource:true,visitor:'new',funnel:true,followup:'first',automated:false,interactive:true};
 for(const data of [entry,{kind:'page',subject:'app',source:'internal'},
  {kind:'card',subject:'dm01-101'},{kind:'guideExit',subject:'shop',area:'card',context:'dm01-101'},
  {kind:'buyView',subject:'top'},{kind:'buyClick',subject:'detail'},{kind:'interaction',subject:'active'},
  {kind:'player',subject:'start'},{kind:'signup',subject:'google'}])assert.equal((await send(data)).status,200);
 assert.deepEqual(db.sql.prepare('SELECT DISTINCT kind FROM master_counts').all().map(r=>r.kind),['botPage']);
 const report=await dashboard(db,'overview',0);
 const [,[r],,flow]=report.sets;
 assert.deepEqual([r.uniques,r.screenedUsers,r.views,r.visits,r.excludedVisits,r.botViews],[0,0,0,0,1,2]);
 const b=flow.find(r=>r.grouping==='bot');
 assert.deepEqual([b.label,b.direct,b.visits,b.views],['reflection',1,1,2]);
 assert.match(reportHTML('overview',report),/Reflectionbot<\/th><td>1<\/td><td>1<\/td><td>2/);
 assert.doesNotMatch(JSON.stringify(report),/example.org|dm01-101|Mozilla/);
 assert.equal((await site.fetch(new Request(origin+'/cards/',{headers:{'user-agent':ua}}),e)).status,200);
});

test('検索・AI・リンクプレビューを判別し、参照元なしの一般ブラウザは残す',async()=>{
 const {automationType}=await import('../guide/master.mjs');
 const req=ua=>new Request(origin,{headers:{'user-agent':ua}});
 for(const [ua,group] of [['ReflectionBot/1','reflection'],['GPTBot','ai'],['ClaudeBot','ai'],['OAI-SearchBot','ai'],
  ['PerplexityBot','ai'],['Googlebot-Mobile/2.1','search'],['bingbot','search'],['Twitterbot','preview'],
  ['HeadlessChrome/135','browser'],['ExampleCrawler/2','other'],['ExampleBot/1.0','other'],
  ['Mozilla/5.0 (Linux; Android 10; CUBOT X30 Build/QP1A) AppleWebKit/537.36',null],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_3) Mobile/15E148 Safari/604.1',null]]){
  assert.equal(automationType(req(ua)),group,ua);
 }
 assert.equal(automationType({headers:new Headers(),cf:{botManagement:{verifiedBot:true}}}),'other');
 const e=env(),send=(data,agent)=>call(e,data,'insights',{'user-agent':agent});
 const visit={kind:'page',subject:'cards',first:true,firstSource:true,visitor:'new',source:'direct',interactive:true,automated:false};
 await send(visit,'Googlebot');await send(visit,'Mozilla/5.0');await send({...visit,automated:true},'Mozilla/5.0');
 assert.equal((await send({...visit,interactive:'yes'},'Mozilla/5.0')).status,400);
 for(const data of [{kind:'botPage',subject:'Dreflection'},{kind:'screened',subject:'first'},{kind:'interaction',subject:'active',key:'a'}]){
  assert.equal((await send(data,'Browser')).status,400);
 }
 const [r]=(await dashboard(e.ACTIVITY,'overview',0)).sets[1];
 assert.deepEqual([r.screenedUsers,r.uniques,r.directUsers,r.visits,r.direct,r.newUsers,r.excludedVisits,r.activeUsers],[1,1,1,1,1,1,2,0]);
});

test('操作は表示中の信頼できる入力だけ。紹介とアプリで共有し、送信失敗後の再試行・日付変更・除外を扱う',async()=>{
 const {observeInteraction}=await import('../dist/insights.js');
 const store=new Map(),sent=[],e=env();
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 let time=Date.parse('2027-01-02T14:59Z'),fail=true,enabled=true;
 const make=guide=>counter(storage,async data=>{
  if(data.kind==='interaction'){
   sent.push(data);if(fail){fail=false;return {ok:false}}
  }
  return call(e,data,'insights');
 },guide,()=>'',()=>enabled,()=>time);
 const app=make(false),guide=make(true),handlers={};
 const doc={visibilityState:'visible',addEventListener:(k,fn)=>{handlers[k]=fn}};
 observeInteraction(doc,guide);
 const click=()=>handlers.click({type:'click',isTrusted:true});
 await click();await guide('page','guide');
 await handlers.click({type:'click',isTrusted:false});
 await handlers.keydown({type:'keydown',key:'Shift',isTrusted:true});
 doc.visibilityState='hidden';await click();doc.visibilityState='visible';
 enabled=false;await click();enabled=true;assert.equal(sent.length,0);
 await click();await handlers.keydown({type:'keydown',key:'秘',isTrusted:true});await click();
 await app('page','app');await app('interaction','active');
 assert.deepEqual(sent,[{kind:'interaction',subject:'active'},{kind:'interaction',subject:'active'}]);
 const [r]=(await dashboard(e.ACTIVITY,'overview',0)).sets[1];
 assert.deepEqual([r.activeUsers,r.screenedUsers],[1,1]);
 time+=60000;await app('page','app');await app('interaction','active');assert.equal(sent.length,3);
});

test('切替日と旧集計の人数を目標に加算せず、除外後の100人だけで判定する',async()=>{
 const {weekReport}=await import('../dist/master.js');
 const day='2027-01-02',legacy={day,uniques:120,views:144,visits:134};
 const mixed={...legacy,screenedUsers:2,screenedViews:3,excludedVisits:5,activeUsers:1,interactiveViews:3};
 const clean={...mixed,day:'2027-01-03',screenedUsers:100,screenedViews:144,uniques:100};
 const html=r=>trafficHTML([r],r.day);
 assert.doesNotMatch(html(legacy),/目標達成|--progress:/);
 assert.match(html(legacy),/旧集計/);
 assert.match(html(mixed),/あと98人/);
 assert.match(html(clean),/1日100人の目標達成/);
 assert.match(weekReport([{...legacy,day:'2027-01-01'},mixed,clean],'2027-01-04'),/1 \/ 7日[\s\S]*100人達成<\/dt><dd>1日/);
});
