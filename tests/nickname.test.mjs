import test from 'node:test';
import assert from 'node:assert/strict';
import {nicknameCache,normalizeNickname,protectRoomNames} from '../dist/nickname.js';
import {finishHTML} from '../dist/duel-presentation.js';

test('public nicknames follow the lobby character rules',()=>{
 assert.equal(normalizeNickname(' 水竜・ＭＫ_２ '),'水竜・MK_2');
 for(const invalid of [null,123,{},'炎','a b','<b>','a@b','1234567890123','a\u202eb'])assert.equal(normalizeNickname(invalid),'');
});
test('guest and each account keep separate nicknames across reloads',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const cache=nicknameCache(storage);
 assert.ok(cache.set(null,'ゲスト名'));
 assert.ok(cache.set('guest','ユーザー１'));
 assert.equal(cache.get('other'),'');
 assert.equal(cache.set('guest','<img>'),false);
 const after=nicknameCache(storage);
 assert.equal(after.get(),'ゲスト名');
 assert.equal(after.get('guest'),'ユーザー1');
 assert.equal(nicknameCache(null).set(null,'ゲスト名'),false);
});
test('legacy room state protects both seats, preserves cards and leaves public rooms alone',()=>{
 const players=[{name:'Private One'},{name:'Private Two',hand:[{name:'カード'}]}];
 const room={players,seat:1,game:{players:structuredClone(players),reason:'Private Oneが投了しました'}};
 protectRoomNames(room,'水竜');
 assert.doesNotMatch(JSON.stringify(room),/Private/);
 assert.deepEqual(room.game.players.map(p=>p.name),['相手','水竜']);
 assert.equal(room.game.players[1].hand[0].name,'カード');
 room.publicNames=true;room.players[0].name='ほのお';
 protectRoomNames(room,'水竜');assert.equal(room.players[0].name,'ほのお');
});
test('offline result shows the nickname only for manual play',()=>{
 const game={turn:1,winner:0,reason:'勝利',players:[{},{}]};
 assert.match(finishHTML(game,{nickname:'水竜'}),/水竜 vs CPU/);
 assert.doesNotMatch(finishHTML(game,{nickname:'水竜',spectator:true}),/水竜/);
});
