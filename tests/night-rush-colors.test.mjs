import test from 'node:test';
import assert from 'node:assert/strict';
import {e,board,add,give,legal,restore,has} from './duelist-family-fixture.mjs';

// Match the mana symbols in the official DM26-RP4 text, not the base card frame.
const symbols={'039':'df03',S004:'dd04','005':'df03',DM1:'dd04','057':'wd02',
 '055':'ld02','068':'dn02','035':'dd04','060':'dd03','066':'df02','051':'dn03',S008:'wd04'};
const source={d:'dm01-090',f:'dm01-097',w:'dm01-083',l:'dm01-075',n:'dm01-108'};
const permitted=(s,x)=>legal(s).filter(a=>a.uid===x.uid&&a.manaPermit==='g2725:night');
for(const [key,code] of Object.entries(symbols))test('printed Night Rush and missing civilizations '+key,()=>{
 const s=board(),id='dm26rp4-'+key,x=add(s,0,'grave',id);
 const n=Number(code.slice(-2)),colors=[...new Set(code.slice(0,2))];
 const off=Object.keys(source).find(k=>!colors.includes(k));
 const ids=colors.map(c=>source[c]);
 while(ids.length<n)ids.push(source[off]);
 for(const required of colors){
  give(s,0,'mana',ids.map(id=>id===source[required]?source[off]:id));
  assert.equal(permitted(s,x).length,0,'missing '+required);
 }
 give(s,0,'mana',ids);
 const actions=permitted(s,x);
 assert.equal(actions.length,1);
 assert.equal(actions[0].cost,n);
 e.step(s,actions[0],{manualMana:true});
 assert.deepEqual(s.decision?.colors,colors.map(k=>e.card(source[k]).civ));
});

for(const reduced of [false,true])test('printed and granted cost 4 stay distinct through manual payment and restore, discount '+reduced,()=>{
 for(const grant of [false,true]){
  let s=board();add(s,0,'battle','dm26rp4-014');
  if(reduced)add(s,0,'battle','dm26rp4-062');
  const x=add(s,0,'grave','dm26rp4-S008');
  const options=()=>permitted(s,x).filter(a=>!!a.g2731Night===reduced);
  give(s,0,'mana',[source.l,source.l,source.l,source.l]);
  assert.equal(options().length,0);
  give(s,0,'mana',[source.d,source.l,source.l,source.l]);
  assert.deepEqual(options().map(a=>a.g2818NightAlt),[true]);
  give(s,0,'mana',[source.d,source.w,source.l,source.l]);
  assert.equal(options().length,2);
  const choice=options().find(a=>!!a.g2818NightAlt===grant);
  e.step(s,choice,{manualMana:true});
  assert.deepEqual(s.decision?.colors,grant?['闇']:['水','闇']);
  s=restore(s);
  for(let i=0;s.decision?.type==='manaPayment';i++){
   assert.ok(i<8);e.step(s,e.chooseAI(s),{manualMana:true});
  }
  assert.equal(s.players[0].mana.filter(m=>m.tapped).length,reduced?2:4);
  assert.ok(has(s,0,'battle',x));
 }
});
