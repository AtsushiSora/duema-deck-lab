import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {publicPost,xIntent} from '../dist/result-share.js';
import {postCode} from '../dist/growth.js';
import {inviteRoom} from '../dist/online-ui.js';
import {arenaPanel} from '../dist/arena-ui.js';
import {dailyReport,validPost} from '../guide/daily.mjs';
import {weeklyGrowth} from '../guide/weekly-growth.mjs';
import {compareSearch} from '../guide/search-week.mjs';

const origin='https://duema-deck-lab.com';
test('Xの下書きだけに投稿別コードを付けてデッキ・対戦先を維持する',()=>{
 for(const hash of ['#deckz=abc-123_DEF','#deck=abc%3D','#quick-cpu','#start=legend','#start=endurance','#start=online']){
  const url=origin+'/'+hash;
  const link=publicPost(url,'deck',Date.parse('2026-12-31T15:00:00Z'));
  const code=new URL(link).searchParams.get('dlx');
  assert.match(code,/^20270101-deck-[a-f0-9]{8}$/);
  assert.equal(postCode(code),code);assert.equal(validPost(code),true);
  assert.equal(new URL(link).hash,hash);
  assert.equal(new URL(xIntent('投稿',link)).searchParams.get('url'),link);
 }
 for(const url of [origin+'/?room=secret',origin+'/#friend=secret',origin+'/?secret#quick-cpu','https://example.com/#quick-cpu'])
  assert.equal(publicPost(url,'online'),url);
});
test('ルームの招待リンクを安全に貼り付け、他サイトや複数コードは拒否',()=>{
 const code='ABCDEF0123456789',url=origin+'/?view=online&room='+code;
 assert.equal(inviteRoom(url,origin,'/'),code);
 assert.equal(inviteRoom('abcdef01-23456789',origin,'/'),code);
 for(const value of [url+'&room='+code,url.replace(origin,'https://example.org'),url.replace('/?','/x?'),'1234',''])assert.equal(inviteRoom(value,origin,'/'),'');
});
test('Xの募集はランダム対戦を待機中だけ表示',()=>{
 const panel=(mode,error='')=>arenaPanel({data:{me:{},waiting:{key:'k',mode,format:'original'}},error},'original',true);
 assert.match(panel('random'),/arena-recruit/);
 for(const mode of ['invite','rematch','host'])assert.doesNotMatch(panel(mode),/arena-recruit/);
 assert.doesNotMatch(panel('random','再接続'),/arena-recruit/);
});
test('4検索語の確定値から前週差を計算し、欠測と0を区別する',()=>{
 const week=(from,to,clicks)=>({from,to,final:true,rows:['一人回し','無料対戦','デッキ診断','CPU対戦'].map(k=>({target:'デュエマ '+k,clicks,impressions:20,position:5}))});
 const result=compareSearch({previous:week('2026-12-01','2026-12-07',0),current:week('2026-12-08','2026-12-14',1)});
 assert.ok(result.includes('デュエマ CPU対戦'));assert.ok(result.includes('0.00% → 5.00%'));assert.ok(result.includes('未確認'));
});
test('週次の重複・初回・再訪・対戦開始・X流入・楽天の欠測を検証',async()=>{
 const read=f=>readFileSync(new URL('../guide/'+f,import.meta.url),'utf8');
 const db=new DatabaseSync(':memory:');db.exec(read('activity-schema.sql'));
 await dailyReport({prepare:sql=>db.prepare(sql),batch:rows=>rows.map(x=>x.run())});
 const insert=db.prepare("INSERT INTO journey VALUES(date('now','+9 hours',?),?,?,0,1,?)");
 for(const [days,user,post,start] of [[-9,'a','',0],[-7,'a','',0],[-1,'a','tag',1],[-1,'a','tag2',0],[-2,'b','',0],[0,'c','',1]])
  insert.run(days+' days',user,post,start);
 const rows=db.prepare(read('weekly-growth.sql')).all();
 assert.equal(rows[0].active,2);assert.equal(rows[0].returning_count,1);assert.equal(rows[0].new_browsers,1);
 assert.equal(rows[0].start_pct,50);assert.equal(rows[0].x_browsers,1);assert.equal(rows[1].active,1);
 const {since,until}=rows[0],click={since,until,measurement:'decklab',clicks:0};
 assert.match(weeklyGrowth(rows),/楽天クリック 未計測/);
 assert.match(weeklyGrowth([{results:rows}],[click]),/楽天クリック 0/);
 assert.throws(()=>weeklyGrowth(rows,[click,click]));
 assert.throws(()=>weeklyGrowth(rows,[{...click,name:'extra'}]));
 assert.throws(()=>weeklyGrowth(rows,[{...click,measurement:'other'}]));
});
