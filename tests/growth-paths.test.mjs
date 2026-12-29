import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createCatalogue} from '../dist/catalogue.js';
import {trialBuilder} from '../dist/card-trial.js';
import {lineIntent,simulationFields} from '../dist/result-share.js';
import {guideRecipe} from '../dist/guide-link.js';
import {data,snapshot,e} from './target-fixture.mjs';
import {weeklyMatches} from '../guide/weekly-match.mjs';
import {records} from '../guide/events.mjs';
import {practicePages} from '../guide/practice-pages.mjs';
const reg=createCatalogue(snapshot,data.cards);
const file=name=>readFileSync(new URL('../guide/'+name,import.meta.url),'utf8');
test('every offered trial is an original legal 40 containing the displayed card',()=>{
 const build=trialBuilder(reg);
 let offered=0,adopted=0;
 for(const c of data.cards){
  const row=build(c.id);
  if(!row)continue;
  offered++;if(!row.base)adopted++;
  assert.deepEqual(e.validateDeck(row.deck),[],c.id);
  assert.equal(row.deck.cards.reduce((n,r)=>n+r.count,0),40);
  assert.equal(row.deck.cards.find(r=>r.id===c.id)?.count,row.copies);
  assert.ok(row.copies>0&&row.deck.cards.every(r=>reg.get(r.id)?.supported));
 }
 assert.ok(offered>11000&&adopted>400);
 for(const id of ['dm23bd4-010','dm14-069','promoy15-0101','not-a-card'])assert.equal(build(id),null);
 console.log({offered,adopted});
});
test('weekly opponents and the five search pages expose usable actions',()=>{
 const html=weeklyMatches(records,reg,new Map());
 const buttons=[...html.matchAll(/#(play|versus)=([^"]+)"/g)];
 assert.equal((html.match(/<section hidden>/g)||[]).length,4);
 for(const [,kind,raw] of buttons)assert.deepEqual(e.validateDeck(guideRecipe('#try='+raw,reg)),[],kind);
 assert.ok(buttons.length>40);
 const pages=new Set();
 practicePages((path,title,desc,body)=>{
  pages.add(path);assert.match(body,/#(?:quick-cpu|start=manual|start=auto)"/);assert.ok(desc.length>20&&title.length>8);
 });
 assert.equal(pages.size,5);
});
test('sharing preserves encoded links and exposes only settled simulation counts',()=>{
 const link='https://duema-deck-lab.com/#deckz=Q_-2';
 const url=new URL(lineIntent('デッキ&テスト',link));
 assert.equal(url.origin,'https://line.me');assert.equal(url.searchParams.get('text'),'デッキ&テスト\n'+link);
 assert.equal(simulationFields({wins:0,losses:0,unresolved:3}),null);
 const f=simulationFields({wins:3,losses:1,draws:1,unresolved:1,room:'private'});
 assert.equal(f.score,'75.0%');assert.ok(!JSON.stringify(f).includes('private'));
});
test('daily goal deduplicates visitors, ignores partial days, excludes hide and keeps missing days unknown',()=>{
 const db=new DatabaseSync(':memory:');db.exec(file('activity-schema.sql'));
 const report=db.prepare(file('growth-goal.sql'));
 assert.equal(report.all().length,7);assert.equal(report.get().active,null);
 const row=db.prepare("INSERT INTO activity VALUES(date('now','+9 hours',?),?,?,?,?)");
 row.run('0 days','today','guest','visit','guest');
 row.run('-1 day','hidden','guest','last-home','last');
 for(let i=1;i<=8;i++)row.run('-'+i+' days','user','guest','visit','guest');
 row.run('-1 day','user','member','visit','member');
 row.run('-1 day','new','guest','cpu','game1');
 db.exec("INSERT INTO online_activity VALUES('user','q','queue',date('now','+9 hours','-1 day'),12,'paired',4,0,0)");
 const a=report.get();
 assert.equal(a.active,2);assert.equal(a.remaining,98);assert.equal(a.first_seen,1);assert.equal(a.returning_count,1);
 assert.equal(a.first_day_play_pct,100);assert.equal(a.paired_pct,100);assert.equal(a.change_vs_last_week,1);assert.equal(a.avg_7d,1.1);
 assert.equal(report.all()[2].avg_7d,null);
 for(let i=0;i<100;i++)row.run('-1 day','new'+i,'guest','visit','guest');
 assert.equal(report.get().remaining,0);db.close();
});
