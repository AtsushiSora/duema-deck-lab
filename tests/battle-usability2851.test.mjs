import test from 'node:test';import assert from 'node:assert/strict';
import {operationBadge} from '../dist/battle-interaction-ui.js';
import {handShelfHTML} from '../dist/hand-ui.js';
import {manualBoardHTML,newManualUI} from '../dist/manual-ui.js';
import {onlineTransportStatus,onlineScreenHTML} from '../dist/online-ui.js';
import {createOnlineClient} from '../dist/online.js';
import {ONLINE_COMPATIBILITY} from '../dist/online-compatibility.js';
import {e,setup,give} from './target-fixture.mjs';
import fs from 'node:fs';import {APP_VERSION} from '../dist/app-updates.js';import {RELEASE_NOTES} from '../dist/release-notes.js';
const h={art:id=>`<i data-id="${id}"></i>`,icon:()=>''};
const tick=()=>new Promise(r=>setImmediate(r));
const reply=(room,status=200)=>Response.json(status===200?{room}:{error:'room/conflict',message:'確認してください'},{status,headers:{'X-Duema-Rules':ONLINE_COMPATIBILITY.rulesHash}});
test('usability2851 selected and available marks use different symbols and literal labels, without creating moves',()=>{
 assert.equal(operationBadge(), '');assert.match(operationBadge({selected:true,available:false}),/✓ 選択中/);assert.match(operationBadge({available:true,kind:'attack'}),/↑ 攻撃可/);assert.match(operationBadge({available:true,kind:'target'}),/◇ 選択可/);assert.doesNotMatch(operationBadge({available:true,kind:'<script>'}),/script|data-action/);
 const s=setup();give(s,0,'hand',['dm01-108']);const before=structuredClone(s),html=handShelfHTML(s,newManualUI(),h);assert.match(html,/＋ 召喚可/);assert.deepEqual(s,before);
 give(s,0,'mana',[]);assert.doesNotMatch(handShelfHTML(s,newManualUI(),h),/＋ 召喚可|▶ 使用可/);assert.match(handShelfHTML(s,{...newManualUI(),hand:s.players[0].hand[0].uid},h),/✓ 選択中/);
});
test('usability2851 actual attack actions alone get ready marks, and choosing an attacker is distinct from an available target',()=>{
 const s=setup();give(s,0,'battle',['dm01-108']);s.phase='attack';s.players[0].battle[0].entered=-1;const actions=e.getLegalActions(s);assert.ok(actions.some(a=>a.kind==='attack'));const before=structuredClone(s),ui=newManualUI();assert.match(manualBoardHTML(s,ui,h),/↑ 攻撃可/);ui.attacker=s.players[0].battle[0].uid;assert.match(manualBoardHTML(s,ui,h),/✓ 選択中/);assert.deepEqual(s,before);
 s.players[0].battle[0].tapped=true;assert.doesNotMatch(manualBoardHTML(s,newManualUI(),h),/↑ 攻撃可/);
});
function room(seat=0){const card=uid=>({uid,id:'dm01-108',name:uid,type:'creature',cost:1,power:1000});const p=own=>({name:'player',handCount:own?1:5,deckCount:30,hand:own?[card('hand')]:[],battle:[card('battle')],mana:[],grave:[],shieldCount:0,faceUpShields:[]});return {schemaVersion:1,code:'AAAAAAAAAAAAAAAA',revision:1,seat,phase:'playing',game:{turn:1,phase:'attack',actor:seat,players:[p(seat===0),p(seat===1)],actions:[{id:7,kind:'attack',uid:'battle',label:'攻撃'}]}};}
test('usability2851 both online seats show server-derived attack marks and communication state without revealing hidden hands',()=>{
 for(const seat of [0,1]){const state={room:room(seat),connected:true,busy:false,transport:{phase:'sent'}},before=structuredClone(state);let html=onlineScreenHTML(state,{user:{}});assert.match(html,/↑ 攻撃可/);assert.match(html,/✓ サーバー反映済み/);assert.match(html,/相手の端末での受信完了は未確認/);assert.equal((html.match(/class="hand-shelf-card /g)||[]).length,1);assert.deepEqual(state,before);state.connected=false;html=onlineScreenHTML(state,{user:{}});assert.doesNotMatch(html,/↑ 攻撃可/);assert.match(html,/再接続中/);}
});
test('usability2851 client distinguishes a pending POST, server confirmation and failed uncertain writes without retrying a move',async()=>{
 let resolve,fail=false,posts=0,time=100;const states=[],tasks=new Map();let serial=0;const c=createOnlineClient({getToken:async()=> 'test-token',now:()=>time,timer:f=>{tasks.set(++serial,f);return serial;},cancel:id=>tasks.delete(id),onChange:s=>states.push(s),fetcher:async(_,o)=>{if(o.method==='POST'){posts++;await new Promise(r=>resolve=r);return reply({...room(),revision:2},fail?409:200);}return reply({...room(),revision:posts?2:1});}});
 c.setIdentity('test-user');await c.refresh();const move=c.move(7);await tick();assert.equal(c.getState().transport.phase,'sending');assert.match(onlineTransportStatus(c.getState()).label,/送信中/);time=145;resolve();await move;assert.equal(posts,1);assert.equal(c.getState().transport.phase,'sent');assert.equal(c.getState().transport.durationMs,45);assert.match(onlineTransportStatus(c.getState()).detail,/相手.*未確認/);
 const n=states.length;await c.refresh();assert.equal(states.length,n);assert.equal(c.getState().transport.phase,'sent');
 fail=true;const uncertain=c.move(7);await tick();resolve();await uncertain;assert.equal(c.getState().connected,false);assert.equal(c.getState().transport.phase,'reconnecting');await c.refresh();assert.equal(posts,2);assert.equal(c.getState().transport.phase,'restored');assert.match(onlineTransportStatus(c.getState()).label,/再接続済み/);c.setIdentity('another');assert.equal(c.getState().transport,null);c.dispose();
});
test('usability2851 a live revision hint indicates receipt in progress until its GET completes, with no idle-poll repaint',async()=>{
 let hint,release,reads=0;const tasks=new Map();let serial=0;const c=createOnlineClient({getToken:async()=> 'test-token',timer:f=>{tasks.set(++serial,f);return serial;},cancel:id=>tasks.delete(id),watchRoom:(_,update)=>{hint=update;return()=>{};},fetcher:async()=>{if(++reads===2){await new Promise(r=>release=r);return reply({...room(),revision:2});}return reply(room());}});
 c.setIdentity('test-user');c.setActive(true);await tick();hint({revision:2});await tick();assert.equal(c.getState().transport.phase,'receiving');assert.match(onlineTransportStatus(c.getState()).label,/受信中/);assert.equal(c.getState().room.revision,1);release();await tick();assert.equal(c.getState().room.revision,2);assert.equal(c.getState().transport.phase,'received');c.dispose();
});
test('usability2851 changed module import edges use one current cache version and release metadata agrees',()=>{
 const read=n=>fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'),html=read('dist/index.html'),imports=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
 const affected=new Set(['app.js','app-updates.js','release-notes.js','battle-next-action.js','battle-interaction-ui.js','hand-ui.js','manual-ui.js','online-ui.js','online-feedback.js','online.js','battle-layout-modes.js','card-finder.js','battle-result-cues.js','battle-commentary.js','tabletop-view.js','battle-board-overview.js']);
 for(const name of fs.readdirSync(new URL('../dist/',import.meta.url)).filter(n=>n.endsWith('.js')))for(const m of read('dist/'+name).matchAll(/(?:from\s*|import\s*\()['"](\.\/[^'"]+\.js(?:\?[^'"]*)?)['"]/g)){if(affected.has(m[1].slice(2).split('?')[0]))assert.equal(new URL(imports[m[1]]||m[1],'https://example.test/').searchParams.get('v'),APP_VERSION,name+' → '+m[1]);}
 assert.match(html,new RegExp('app.js\\?v='+APP_VERSION+'"'));assert.ok(html.includes('mana-payment-confirmation.css?v='+APP_VERSION+'"'));assert.ok(html.includes('card-finder.css?v='+APP_VERSION+'"'));assert.equal(RELEASE_NOTES.version,APP_VERSION);assert.equal(JSON.parse(read('package.json')).version,APP_VERSION);assert.equal(JSON.parse(read('package-lock.json')).packages[''].version,APP_VERSION);assert.equal(JSON.parse(read('dist/release.json')).version,APP_VERSION);
});
