import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {activityClient,matchMode} from '../dist/growth.js';
import {withActivity} from '../guide/activity.mjs';
import {resultFields,xIntent} from '../dist/result-share.js';
import {queueStatus} from '../dist/online-ui.js';
const read=file=>readFileSync(new URL('../guide/'+file,import.meta.url),'utf8');

test('consent, JST boundaries, duplicate suppression and withdrawal',async()=>{
 const events=[];
 let time=Date.parse('2026-12-27T14:59:00Z'),value;
 const client=activityClient({getItem:()=>value,setItem:(_,v)=>value=v},async item=>{events.push(item);return {ok:true}},undefined,()=>time);
 await client.mark(false);assert.equal(events.length,0);
 client.set(true);await Promise.all([client.mark(false),client.mark(false)]);
 await client.mark(true);await client.mark(false);assert.equal(events.length,2);
 time+=60000;await client.mark(true);assert.equal(events.length,3);
 await client.mark(false,matchMode({endurance:{wins:1}}));assert.equal(events.at(-1).mode,'streak');
 client.set(false);assert.equal(value,'null');await client.mark(true);assert.equal(events.length,4);
});
test('private SQL reports count devices, guest-only, returning browsers, matches and modes',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(read('activity-schema.sql'));
 const env={ACTIVITY:{prepare:query=>({run:()=>db.prepare(query).run(),bind:(...args)=>({run:()=>db.prepare(query).run(...args)})}),batch:statements=>statements.map(s=>s.run())}};
 const site=withActivity({fetch:()=>new Response('ok')});
 const root='https://duema-deck-lab.com';
 const send=(data,origin=root)=>site.fetch(new Request(root+'/api/activity',{method:'POST',headers:{origin,'content-length':String(JSON.stringify(data).length),'content-type':'application/json'},body:JSON.stringify(data)}),env);
 const body={browser:crypto.randomUUID(),mode:'cpu',game:crypto.randomUUID(),audience:'guest'};
 const streamed=(text,length={})=>site.fetch(new Request(root+'/api/activity',{
  method:'POST',headers:{origin:root,'content-type':'application/json',...length},body:text
 }),env);
 assert.equal((await streamed(JSON.stringify(body))).status,204);
 assert.equal((await streamed(' '.repeat(241))).status,413);
 assert.equal((await streamed(' '.repeat(241),{'content-length':'2'})).status,413);
 assert.equal((await streamed('{')).status,400);
 assert.equal((await send({...body,uid:'no'})).status,400);
 assert.equal((await send(body,'https://example.org')).status,403);
 assert.equal((await site.fetch(new Request(root+'/api/activity'),env)).status,403);
 assert.equal(await (await site.fetch(new Request(root+'/'),env)).text(),'ok');
 for(const days of [1,61])db.prepare("INSERT INTO activity VALUES(date('now','+9 hours',?),?,'guest','visit','guest')").run('-'+days+' days',body.browser);
 for(const e of [body,body,{...body,mode:'visit',game:'member',audience:'member'},{...body,mode:'visit',game:'guest',browser:crypto.randomUUID()}])assert.equal((await send(e)).status,204);
 const [counts,modes]=read('activity-report.sql').trim().split(';');
 assert.deepEqual(db.prepare(counts).all().map(x=>Object.values(x)),[[1,2,1,1,1,null],[7,2,1,1,1,50],[30,2,1,1,1,50]]);
 assert.deepEqual(db.prepare(modes).all().map(x=>Object.values(x)),[['cpu',1,1]]);
 assert.equal(db.prepare('SELECT count(*) n FROM activity').get().n,4);
 db.close();
});
test('result cards omit names and X preserves a deck fragment',()=>{
 const url='https://duema-deck-lab.com/#deckz=ABC-_3';
 assert.equal(new URL(xIntent('A & B',url)).searchParams.get('url'),url);
 const f=resultFields({winner:0,turn:6,mode:'CPU対戦',name:'private',opponent:'secret'});
 assert.deepEqual(Object.values(f),['CPU対戦','勝利','6ターンで決着']);
 assert.equal(resultFields({streak:11}).score,'11連勝');
});
test('waiting status includes only compatible random entries and no fabricated count',()=>{
 const queue={checkedAt:Date.now(),data:{counts:[{mode:'ranked',format:'original'},{mode:'random',format:'advance'},{mode:'random',format:'original'}]}};
 assert.match(queueStatus(queue,{}),/待ち 1人.*オリジナル.*時点/);
 assert.match(queueStatus(queue,{format:'advance'}),/待ち 1人.*アドバンス/);
 assert.match(queueStatus({...queue,data:{counts:[]}},{}),/待ち 0人/);
 assert.doesNotMatch(queueStatus({...queue,data:{}},{}),/待ち [0-9]+人/);
 assert.match(queueStatus(null,{}),/確認中/);
 assert.doesNotMatch(queueStatus({...queue,error:'x'},{}),/1人/);
});

test('cohorts show only completed JST windows, no browser identifiers or phantom zero retention',()=>{
 const db=new DatabaseSync(':memory:');db.exec(read('activity-schema.sql'));
 const insert=db.prepare("INSERT INTO activity VALUES(date('now','+9 hours',?),?,'guest',?,?)");
 for(const [id,days] of [['a',[8,7,1]],['b',[8]],['c',[1]],['d',[0]]])
  for(const n of days)insert.run('-'+n+' days',id,'visit','guest');
 insert.run('-8 days','a','cpu','game');
 const rows=db.prepare(read('activity-report.sql').split(';')[2]).all();
 assert.deepEqual(rows.map(x=>Object.values(x).slice(1)),[[1,0,1,null,null],[2,1,1,50,50]]);
 db.close();
});

test('hidden screen needs explicit consent, suppresses a duplicate pagehide and ignores arbitrary views',async()=>{
 const sent=[];
 let value=JSON.stringify({browser:crypto.randomUUID()});
 const client=activityClient({getItem:()=>value,setItem:(_,v)=>value=v},async event=>{sent.push(event);return {ok:true}});
 await client.mark(false);
 await client.visibility(true,'home',false);
 assert.equal(sent.length,1);
 assert.equal(client.screensEnabled(),false);
 client.set(true);
 await client.visibility(true,'room/private-code',false);
 await client.visibility(true,'online-match',true);
 await client.visibility(true,'online-match',true);
 await client.visibility(false,'home',false);
 await client.visibility(true,'editor',true);
 client.set(false);
 await client.visibility(true,'deck',true);
 assert.deepEqual(sent.map(e=>e.mode),['visit','last-online-match','last-editor']);
 assert.equal(sent[1].game,'last');
});

test('daily and weekly first-seen windows and last screen do not inflate match, audience or cohort counts',async()=>{
 const db=new DatabaseSync(':memory:');db.exec(read('activity-schema.sql'));
 const env={ACTIVITY:{prepare:query=>({run:()=>db.prepare(query).run(),bind:(...args)=>({run:()=>db.prepare(query).run(...args)})}),batch:xs=>xs.forEach(s=>s.run())}};
 const site=withActivity({}),origin='https://duema-deck-lab.com',browser=crypto.randomUUID();
 const send=(mode,game='last')=>site.fetch(new Request(origin+'/api/activity',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({browser,mode,game,audience:'guest'})}),env);
 assert.equal((await send('last-editor')).status,204);
 assert.equal((await send('last-manual')).status,204);
 assert.equal((await send('last-editor',crypto.randomUUID())).status,400);
 assert.equal((await send('last-user-defined')).status,400);
 assert.equal((await send('random')).status,400);
 assert.deepEqual(db.prepare('SELECT mode FROM activity').all().map(r=>r.mode),['last-manual']);
 const sql=read('activity-report.sql').split(';');
 const rows=i=>db.prepare(sql[i]).all().map(row=>Object.values(row));
 assert.deepEqual(rows(0),[]);
 db.exec("UPDATE activity SET day=date('now','+9 hours','-1 day')");
 for(const [id,offset] of [[browser,9],[browser,2],[browser,1],['b',1],['b',0]])
  db.prepare("INSERT INTO activity VALUES(date('now','+9 hours',?),?,'guest','visit','guest')").run('-'+offset+' days',id);
 const usage=rows(3);
 assert.equal(usage.length,8);
 assert.deepEqual(usage[0].slice(3),[2,1,1,50]);
 assert.deepEqual(usage[2].slice(3),[0,0,0,null]);
 assert.deepEqual(usage[7].slice(3),[2,1,1,50]);
 assert.deepEqual(rows(4),[['manual',1,1,100]]);
 assert.deepEqual(rows(1),[]);
 assert.ok(rows(2).every(r=>r[2]===0));
 assert.ok(rows(0).every(r=>r[4]===0));
 db.close();
});

test('first-day completion by screen uses mature cohorts and ignores hidden-only returns',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(read('activity-schema.sql'));
 const add=db.prepare("INSERT INTO activity VALUES(date('now','+9 hours',?),?,'guest',?,?)");
 for(const id of ['one','two','three'])add.run('-8 days',id,'visit','guest');
 add.run('-7 days','early','visit','guest');
 add.run('-8 days','one','last-home','last');
 add.run('-8 days','two','last-home','last');
 add.run('-7 days','one','last-online','last');
 add.run('-1 day','two','visit','guest');
 add.run('-8 days','three','cpu','match');
 add.run('-7 days','three','visit','guest');
 const rows=db.prepare(read('activity-report.sql').split(';').at(-2)).all();
 assert.deepEqual(rows.map(r=>Object.values(r)),[[0,'home',2,0,50],[1,'unknown',1,100,0]]);
 db.close();
});

test('guide consent is separate, removable and limited to one source-free aggregate per day',async()=>{
 const {fromGuide}=await import('../dist/growth.js');
 const root='https://duema-deck-lab.com';
 assert.ok(fromGuide(root+'/cards/dm01-001/?q=foo',root));
 for(const url of ['',root+'/',root+'.invalid/cards/','https://example.org/guide/'])assert.ok(!fromGuide(url,root));
 let storage;
 const messages=[],client=activityClient({getItem:()=>storage,setItem:(_,v)=>storage=v},async data=>{messages.push(data);return {ok:true}});
 assert.equal(client.setGuide(true),false);
 client.set(true);await client.guide();assert.equal(messages.length,0);
 client.setGuide(true);await Promise.all([client.guide(),client.guide()]);
 await client.mark(false);await client.guide();await client.guide(true);await client.guide(true);
 assert.deepEqual(messages.map(x=>x.mode),['guide-open','visit','guide-arrival']);
 client.setGuide(false);await client.guide();assert.equal(messages.length,3);
 client.set(false);assert.equal(client.guideEnabled(),false);
 const db=new DatabaseSync(':memory:');db.exec(read('activity-schema.sql'));
 const site=withActivity({}),env={ACTIVITY:{prepare:query=>({run:()=>db.prepare(query).run(),bind:(...args)=>({run:()=>db.prepare(query).run(...args)})}),batch:list=>list.map(x=>x.run())}};
 const send=data=>site.fetch(new Request(root+'/api/activity',{method:'POST',headers:{origin:root,'content-type':'application/json'},body:JSON.stringify(data)}),env);
 for(const msg of [...messages,messages[0],{...messages[0],browser:crypto.randomUUID()}])assert.equal((await send(msg)).status,204);
 for(const msg of [{...messages[0],url:'private'},{...messages[0],mode:'guide-path'},{...messages[0],audience:'member'}])assert.equal((await send(msg)).status,400);
 const reports=read('reach-report.sql').split(';').filter(s=>s.trim());
 assert.equal(db.prepare(reports[0]).get().guide_to_app_pct,null);
 db.exec("UPDATE activity SET day=date('now','+9 hours','-1 day')");
 assert.deepEqual(Object.values(db.prepare(reports[0]).get()),[2,1,50]);
 assert.deepEqual(Object.values(db.prepare(reports[1]).get()),[1,1,0,0,0,0,0]);
 assert.equal(db.prepare(reports[2]).all().length,0);
 assert.equal(db.prepare(read('growth-goal.sql')).get().active,1);
 assert.equal(db.prepare(read('activity-report.sql').split(';')[0]).get().matches,0);
 db.close();
});

test('result text invites the same mode and excludes names, cards and room data',async()=>{
 const {resultPostText}=await import('../dist/result-share.js');
 const text=resultPostText({label:'オンライン対戦',score:'勝利',caption:'6ターンで決着',name:'secret',code:'hidden',hand:['private']},'#start=online');
 assert.match(text,/オンライン対戦.*勝利.*6ターン.*\n友達.*#デュエマ/);
 assert.doesNotMatch(text,/secret|hidden|private/);
});
