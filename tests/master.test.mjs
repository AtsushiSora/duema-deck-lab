import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {withMaster,manage} from '../guide/master.mjs';
import {reports,setup,dashboard,expire} from '../guide/master-stats.mjs';
import {ensure} from '../guide/daily.mjs';
import {activityClient} from '../dist/growth.js';
import {counter,streakGroup} from '../dist/insights.js';
import {reportHTML,createMaster} from '../dist/master.js';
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
test('7項目の集計はブラウザを重複計上せず、非公開の識別子を返さない',async()=>{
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
  const [a,b,c]=data.sets;
  if(section==='overview')assert.deepEqual([a[0].today,a[0].week,a[0].fresh,a[0].returning_count],[2,2,1,1]);
  if(section==='battles')assert.deepEqual([b[0].n,c[0].wait,c[0].disconnected],[1,25,1]);
  if(section==='reach')assert.deepEqual([a[0].visits,a[0].starts],[2,1]);
 }
});
test('追加集計は明示同意制で、紹介サイトは両方の同意が必要。停止はすぐ反映',async()=>{
 const events=[],s=new Map(),storage={getItem:k=>s.get(k),setItem:(k,v)=>s.set(k,v),removeItem:k=>s.delete(k)};
 const client=activityClient(storage,async()=>({ok:true})),send=x=>events.push(x);
 const app=counter(storage,send),guide=counter(storage,send,true);
 client.set(true,true);app('page','app');guide('card','c1');assert.equal(events.length,0);
 client.setExtras(true);await client.mark(true);app('deck','env-1');guide('item','c1');assert.equal(events.length,1);
 client.setGuide(true);guide('search','c1');guide('search','private query');client.setExtras(false);app('pulse');
 assert.deepEqual(events,[{kind:'deck',subject:'env-1'},{kind:'search',subject:'c1'}]);
 client.set(false);assert.equal(client.extrasEnabled(),false);
 assert.deepEqual([0,3,5,10,20,50,100].map(streakGroup),['0','1-4','5-9','10-19','20-49','50-99','100']);
});
test('追加指標からURLや自由入力を除外し期限を過ぎたデータを消す',async()=>{
 const e=env(),db=e.ACTIVITY;
 for(const kind of ['search','victory','item','deck','card','loss'])assert.equal((await call(e,{kind,subject:'test-1'},'insights')).status,200);
 for(const subject of ['http://bad','user@test.org','名前'])assert.equal((await call(e,{kind:'card',subject},'insights')).status,400);
 assert.equal((await call(e,{kind:'card',subject:'test-1'},'insights',{dnt:'1'})).status,403);
 const browser=crypto.randomUUID();
 for(let i=0;i<2;i++)assert.equal((await call(e,{kind:'pulse',browser},'insights')).status,200);
 assert.equal((await dashboard(db,'battles',0)).sets[0][0].active,1);
 const [a,b]= (await dashboard(db,'popular',0)).sets;
 assert.equal(a.length,3);assert.equal(b[0].wins,1);assert.equal(b[0].games,2);
 db.sql.exec("UPDATE master_counts SET day=date('now','-70 days');UPDATE master_pulse SET stamp=0");
 await expire(db);
 assert.equal((await dashboard(db,'popular',0)).sets[0].length,0);
 assert.equal((await dashboard(db,'battles',0)).sets[0][0].active,0);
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
