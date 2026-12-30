import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {postLink} from '../tools/x-link.mjs';
import {activityClient,postCode,onlineOpening} from '../dist/growth.js';
import {withActivity} from '../guide/activity.mjs';
import {dailyCron,validPost} from '../guide/daily.mjs';
import {challengePages,practicePages} from '../guide/practice-pages.mjs';

const origin='https://duema-deck-lab.com',post='20261230-01';
const browser='00000000-0000-4000-8000-000000000001';
const read=name=>readFileSync(new URL('../guide/'+name,import.meta.url),'utf8');
function storage(){
 const map=new Map();
 return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
test('投稿番号は有効な日付と連番だけ。リンクは開始先を維持する',()=>{
 assert.equal(postLink(post,'streak'),origin+'/?dlx='+post+'#start=endurance');
 assert.equal(postLink(post,'online'),origin+'/decks/online/?dlx='+post);
 for(const code of ['20260229-01','20260301-00','20261301-01',post+'#name','abc','20260431-98']){
  assert.equal(postCode(code),'');assert.equal(validPost(code),false);assert.throws(()=>postLink(code));
 }
 assert.throws(()=>postLink(post,'constructor'));
});
test('専用リンクの引き継ぎは両方に同意した同一タブの当日だけ',async()=>{
 const local=storage(),tab=storage(),events=[];
 let now=Date.parse('2026-12-30T14:59:59Z');
 const client=(code='',session=tab)=>activityClient(local,async x=>{events.push(x);return {ok:true}},()=>browser,()=>now,code,session);
 const guide=client(post);
 await guide.journey('app');
 guide.set(true);await guide.journey('start');
 guide.set(true,true);guide.rememberPost();await guide.journey('guide');
 assert.equal(events.length,0);
 guide.setGuide(true);guide.rememberPost();await guide.journey('guide');
 const app=client();app.arriveFromGuide();
 await Promise.all([app.journey('app'),app.journey('app')]);
 await app.mark(false);await app.journey('start');
 const other=client('',storage());other.arriveFromGuide();await other.journey('app');
 now+=1000;await app.journey('app');
 app.set(false);await app.journey('start');await guide.journey('guide');
 assert.deepEqual(events.filter(e=>e.stage),['guide','app','start','app','app'].map((stage,i)=>({browser,stage,post:i<3?post:''})));
});
test('失敗後の再送は可能で、アプリの利用を止めない',async()=>{
 let attempts=0;
 const c=activityClient(storage(),async()=>{if(!attempts++)throw Error('offline');return {ok:true}},()=>browser);
 c.set(true,true);for(let i=0;i<3;i++)await c.journey('app');
 assert.equal(attempts,2);
});
function fixture(){
 const db=new DatabaseSync(':memory:');
 db.exec(read('activity-schema.sql'));
 const env={ACTIVITY:{
  prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this}}},
  batch:async rows=>rows.map(({sql,args})=>db.prepare(sql).run(...args))
 }};
 const worker=withActivity({scheduled:e=>e.cron});
 const send=async(data,headers={})=>(await worker.fetch(new Request(origin+'/api/activity',{
  method:'POST',headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify(data)
 }),env)).status;
 return {db,send,run:(cron=dailyCron)=>worker.scheduled({cron},env,{})};
}
test('個人情報付き、形式違い、GPCは受信しない',async()=>{
 const {send,db}=fixture(),msg={stage:'app',browser,post};
 for(const extra of [{name:'name'},{post:'20260229-01'},{post:null},{stage:'click'},{browser:'name'}])
  assert.equal(await send({...msg,...extra}),400);
 assert.equal(await send(msg,{'Sec-GPC':'1'}),403);
 assert.equal(await send(msg,{'DNT':'1'}),403);
 assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE name='journey'").get().n,0);
});
test('日別の重複排除、再訪、投稿別の開始率、保存期間、既存cronとの共存',async()=>{
 const {db,send,run}=fixture();
 const sendStage=async(stage,id=browser,code=post)=>assert.equal(await send({stage,browser:id,post:code}),204);
 const b=browser.slice(0,-1)+'2',c=browser.slice(0,-1)+'3';
 for(const stage of ['start','guide','start','app'])await sendStage(stage);
 await sendStage('app',browser,'20261230-02');
 await sendStage('guide',b);await sendStage('app',c,'');
 db.exec(`UPDATE journey SET day=date('now','+9 hours','-1 day');
 INSERT INTO activity VALUES
 (date('now','+9 hours','-2 days'),'${browser}','guest','visit','guest'),
 (date('now','+9 hours','-1 day'),'${browser}','member','visit','member'),
 (date('now','+9 hours','-1 day'),'${c}','guest','visit','guest'),
 (date('now','+9 hours','-1 day'),'${b}','guide','guide-open','guide'),
 (date('now','+9 hours','-60 days'),'expired','guest','visit','guest');`);
 await sendStage('start',b);
 assert.equal(await run('0 3 * * *'),'0 3 * * *');
 await run();await run();
 const record=db.prepare('SELECT * FROM growth_daily').get();
 assert.deepEqual(Object.values(record).slice(1),[2,1,1,3,1,33.3,98]);
 assert.deepEqual(db.prepare('SELECT * FROM growth_x ORDER BY post').all().map(r=>Object.values(r).slice(1)),
  [[post,2,1,1,50],['20261230-02',1,1,0,0]]);
 assert.equal(db.prepare("SELECT count(*) n FROM activity WHERE browser='expired'").get().n,0);
 assert.equal(db.prepare('SELECT count(*) n FROM growth_daily').get().n,1);
 db.exec(read('daily-report.sql'));
});
test('未観測の率は欠測として扱う',async()=>{
 const {db,run}=fixture();await run();
 assert.deepEqual(Object.values(db.prepare('SELECT start_pct,remaining FROM growth_daily').get()),[null,null]);
});
test('検索用の3ページは既存ガイドから案内され、対戦設定に直結する',()=>{
 const pages=new Map(),collect=(url,title,description,html)=>pages.set(url,{title,description,html});
 challengePages(collect);
 assert.equal(new Set([...pages.values()].map(p=>p.title)).size,3);
 const links=[];practicePages((url,t,d,html)=>links.push(html));
 for(const [slug,route] of [['online','online'],['streak','endurance'],['legend','legend']]){
  const path='/decks/'+slug+'/',page=pages.get(path);
  assert.ok(page.description.length>25);
  assert.ok(page.html.includes(origin+'/#start='+route));
  assert.ok(links.some(html=>html.includes(path)));
 }
});

test('オンラインは両席とも初ターンで計測し、観戦や途中再開を除く',()=>{
 const room={phase:'playing',code:'example',seat:0,game:{turn:1,actions:[]}};
 assert.ok(onlineOpening(room,{...room,phase:'waiting'}));
 assert.ok(onlineOpening({...room,seat:1,game:{turn:1,actions:[{}]}}));
 assert.ok(!onlineOpening(room,room));
 assert.ok(!onlineOpening({...room,seat:-1}));
 assert.ok(!onlineOpening({...room,game:{turn:3}}));
});
