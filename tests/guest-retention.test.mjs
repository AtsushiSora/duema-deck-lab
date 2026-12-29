import test from 'node:test';
import assert from 'node:assert/strict';
import {e,setup,give} from './target-fixture.mjs';
import {createAIPlayback} from '../dist/ai-playback.js';
import {offlineDecks} from '../dist/offline-decks.js';

test('単独の攻撃役は強いブロッカーに温存。タップ時と複数で攻める機会を区別する',()=>{
 const s=setup();s.turn=6;s.phase='attack';
 give(s,0,'battle',['dm01-097']);give(s,1,'battle',['dm05-s01']);
 for(const p of [0,1])give(s,p,'shields',Array(3).fill('dm01-108'));
 assert.equal(e.chooseAI(s).kind,'endTurn');
 s.players[1].battle[0].tapped=true;
 assert.equal(e.chooseAI(s).kind,'attack');
 s.players[1].battle[0].tapped=false;
 give(s,0,'battle',['dm01-097','dm01-097']);
 assert.equal(e.chooseAI(s).kind,'attack');
});
test('行動のないステップの予告だけを短縮し、観戦とゆっくりは維持',()=>{
 for(const [speed,spectator,delay] of [['slow',false,3000],['normal',false,450],['normal',true,2000],['fastest',false,200]]){
  const s=setup();s.phase='main';s.active=1;give(s,1,'hand',[]);
  const a=e.getLegalActions(s).find(x=>x.kind==='toAttack');
  let wait;
  const ai=createAIPlayback({getState:()=>s,speed,spectator,choose:()=>a,timer:(fn,ms)=>{wait=ms;return 1},cancelTimer(){}});
  ai.start();assert.equal(wait,delay);assert.equal(s.phase,'main');ai.dispose();
 }
});
for(const d of offlineDecks.filter(x=>x.id.startsWith('lab-cs1227-')||['lab-rp4-nature','lab-rp4-water-nature'].includes(x.id))){
 test('追加デッキの対戦が最後まで進む '+d.id,()=>{
  for(const side of [0,1]){
   const s=e.createGame([d,offlineDecks.find(x=>x.id==='lab-rp4-light')],{first:side,seed:953+side});
   for(let i=0;i<900&&!e.gameFinished(s);i++)e.step(s,e.chooseAI(s));
   assert.ok(e.gameFinished(s));
  }
 });
}

import {arenaPanel,arenaResult} from '../dist/arena-ui.js';
import {publicReportDraft} from '../dist/online-insights.js';
import {createOnlineClient} from '../dist/online.js';
import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
import {activityClient} from '../dist/growth.js';
import {withActivity} from '../guide/activity.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {attributedSales} from '../guide/product-report.mjs';
import {shortageItem} from '../guide/assets/shopping.js';

test('待機中のデッキは同じ受付だけ。フレンド再戦は申請を省き、公開構成は決着時だけ',()=>{
 const state={data:{me:{},waiting:{key:'k',mode:'random',format:'original'}},entryDeck:{key:'k',deck:{}}};
 assert.match(arenaPanel(state,'original',true),/arena-wait-list/);
 state.data.waiting.key='next';
 assert.doesNotMatch(arenaPanel(state,'original',true),/arena-wait-list/);
 const room={arena:{peer:'player',friendMatch:true},players:[{},{name:'<name>'}],seat:0};
 assert.doesNotMatch(arenaResult(room),/arena-peer-deck/);
 const html=arenaResult({...room,phase:'finished'});
 assert.match(html,/arena-peer-deck/);assert.match(html,/&lt;name&gt;さんが承諾/);
 assert.doesNotMatch(html,/arena-request|<name>/);
});
test('通報には公開された盾の変化だけを自分側の順に記録',()=>{
 const room={seat:1,events:[{hand:'secret',shields:[5,4]},{action:'effect',cardId:'secret',shields:[3,4]}]};
 const d=publicReportDraft(room,1,()=>assert.fail());
 assert.match(d.problem,/相手 5→3枚/);assert.doesNotMatch(d.problem,/secret/);
});
test('対戦中に読み込みだけが途切れた場合、最初だけ早めに取り直す',async()=>{
 let calls=0;
 const client=createOnlineClient({getToken:async()=>'token',timer:()=>1,cancel(){},fetcher:async()=>{
  if(++calls>1)throw TypeError('Failed to fetch');
  return Response.json({room:{schemaVersion:1,code:'AAAAAAAAAAAAAAAA',seat:0,revision:0,phase:'playing'}},{headers:{'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}});
 }});
 client.setIdentity('test');client.setActive(true);await new Promise(r=>setImmediate(r));
 await client.refresh();assert.equal(client.getState().retry.delay,2000);
 await client.refresh();assert.ok(client.getState().retry.delay>2000);client.dispose();
});
test('不足枚数と他の絵柄の差額、番号指定時は案内を抑制',()=>{
 const row={card:{name:'<test>',id:'a'},missing:3,id:'a'},offers=[{saving:120,print:'b'}];
 const html=shortageItem(row,offers,false);
 assert.match(html,/あと3枚/);assert.match(html,/120円安い/);assert.doesNotMatch(html,/<test>/);
 assert.doesNotMatch(shortageItem(row,offers,true),/安い/);
});
test('注文の月次集計は未計測・ゼロ分母を購入率に換算しない',()=>{
 const row={measurement:'decklab',productUrl:'p',orders:2,yen:180},products=[{id:'test',productUrl:'p'}];
 const rate=rows=>attributedSales(rows,products).cards[0].ordersPer100Clicks;
 assert.equal(rate([{...row,clicks:50}]),4);
 assert.equal(rate([{...row,clicks:50},row]),null);
 assert.equal(rate([{...row,clicks:0}]),null);
 assert.throws(()=>rate([{...row,clicks:-1}]));
});
const sql=name=>readFileSync(new URL('../guide/'+name+'.sql',import.meta.url),'utf8');
test('初日だけ・既存同意は対象外。初戦と別の決着の混同やルーム情報の送信がない',async()=>{
 let value,time=Date.now();
 const events=[],client=activityClient({getItem:()=>value,setItem:(_,s)=>value=s},async body=>{events.push(body);return {ok:true}},undefined,()=>time);
 client.set(true);await client.milestone('start',false,'secret');
 assert.equal(events.length,0);
 await Promise.all([client.mark(false),client.enroll(false)]);
 await client.milestone('start',true,'secret',true);
 await client.milestone('start',true,'other',true);
 await client.milestone('finish',true,'other',true);
 assert.equal(events.length,3);
 await client.milestone('finish',true,'secret',true);
 await client.milestone('finish',true,'secret',true);
 assert.doesNotMatch(value+JSON.stringify(events),/secret|other/);
 time+=86400000;await client.milestone('save',true);
 assert.deepEqual(events.map(x=>x.mode),['visit','eligible','start','finish']);
 client.set(false);await client.milestone('save',false);
 assert.equal(events.length,4);
 const db=new DatabaseSync(':memory:');db.exec(sql('activity-schema'));
 const env={ACTIVITY:{prepare:s=>({run:()=>db.prepare(s).run(),bind:(...args)=>({run:()=>db.prepare(s).run(...args)})}),batch:rows=>rows.map(s=>s.run())}};
 const worker=withActivity({}),origin='https://duema-deck-lab.com';
 const send=data=>worker.fetch(new Request(origin+'/api/activity',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)}),env);
 for(const m of [...events.reverse(),events[1]])assert.equal((await send(m)).status,204);
 assert.equal((await send({...events[0],mode:'bad'})).status,400);
 assert.equal(db.prepare('select count(*) n from activity').get().n,2);
 db.exec("UPDATE activity SET day=date(day,'-1 day')");
 const report=()=>Object.fromEntries(db.prepare(sql('retention-goal')).all().map(r=>[r.label,r.actual]));
 assert.equal(report()['初戦完了率'],100);assert.equal(report()['翌日再訪率'],null);assert.equal(report()['初日デッキ保存率'],0);
 assert.equal(db.prepare(sql('growth-goal')).get().players,0);
 assert.equal(db.prepare(sql('acquisition')).all().filter(r=>r.kind==='mode').length,0);
 db.exec(sql('reach-report'));db.exec(sql('activity-report'));
 db.exec("INSERT INTO activity SELECT date(day,'-7 days'),browser,audience,mode,game FROM activity WHERE mode='visit'");
 assert.equal(report()['7日後再訪率'],100);assert.equal(report()['初戦完了率'],null);
 db.close();
});

import {manualModel} from '../dist/manual-ui.js';
import {act} from './target-fixture.mjs';
import {encodeBattleData,decodeBattleData} from '../dist/battle-insights.js';
test('シャコガイル3体の解決順を復元し、通常ドロー前の勝利で待機中の効果を止める',()=>{
 let s=setup();s.active=0;s.phase='attack';
 give(s,0,'battle',Array(3).fill('dmrp03-s03'));give(s,0,'deck',Array(10).fill('dm01-108'));
 const before=s.players[1].deck.length;
 act(s,'endTurn');
 assert.match(manualModel(s).help,/3件/);
 for(let n=0;n<18&&!e.gameFinished(s);n++){
  s=decodeBattleData(encodeBattleData(s));
  const choices=e.getLegalActions(s);
  assert.equal(choices[0]?.player,0);
  e.step(s,choices.at(-1));
 }
 assert.equal(s.winner,0);assert.match(s.reason,/シャコガイル/);
 assert.equal(s.players[1].deck.length,before);assert.equal(s.players[0].grave.length,3);
 assert.equal(e.chooseAI(s),null);
});
