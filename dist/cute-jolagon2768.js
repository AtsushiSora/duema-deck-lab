// Subjective cute selections are actual human reports; numerical cuteness follows QA49038.
export function createCuteJolagon2768(api){
 const actors=s=>s.externalFactActors2742||[0,0],host=(s,t)=>s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0));
 const joker=c=>c.type==='creature'&&String(c.race||'').split('/').includes('ジョーカーズ');
 function ask(s,t){const x=t.mode?.startsWith('evolution')?s.players[t.p].battle.find(x=>x.uid===t.baseUid):s.players[t.p].hand.find(x=>x.uid===t.target&&(x.zoneSerial||0)===t.serial);if(!x){if(t.mode?.startsWith('evolution'))api.continueCute2768(s,{...t,confirmed:false});return;}api.choice(s,{...t,op:'g34_CuteReport2768',subjectCardId:x.cardId},api.card(x).name+'を、あなた自身がカワイイと思いますか？\n'+(t.mode?.startsWith('evolution')?'思う場合はこの上へNEO進化し、思わない場合は支払い前の選択に戻ります。':'思う場合は相手に見せてこのクリーチャーの下に置きます。'),[api.opt('自分がカワイイと思う',true,0,x.cardId),api.opt('思わない・使わない',false,0)],actors(s)[t.p]);s.decision.externalFact2742=true;}
 function apply(s,t,value){api.log(s,t.p,'externalFactConfirmed','カワイイと思うジョーカーズの申告を確認：'+(value?'思う':'使わない'),{cardId:t.source});if(t.mode?.startsWith('evolution')){api.continueCute2768(s,{...t,confirmed:value});return;}const x=s.players[t.p].hand.find(x=>x.uid===t.target&&(x.zoneSerial||0)===t.serial),h=host(s,t);if(value&&x&&h&&!h.sealed&&!h.faceDown&&api.isCreature(s,h)&&joker(api.zoneCard(s,t.p,x,'hand'))&&api.canMoveZone(s,t.p,'hand')){api.log(s,t.p,'reveal',api.card(x).name+'を見せ、このクリーチャーの下に置く',{cardId:x.cardId,uid:x.uid});api.remove(s.players[t.p].hand,x.uid);api.clear(x,'under');(h.under??=[]).push(x);}}
 function run(s,t){
  if(t.op==='g34_CuteReport2768'){ask(s,t);return true;}
  if(t.op==='g34_CuteAttack2768'){const h=host(s,t),rows=api.canMoveZone(s,t.p,'hand')?s.players[t.p].hand.filter(x=>!x.faceDown&&joker(api.zoneCard(s,t.p,x,'hand'))):[];if(h&&!h.sealed&&!h.faceDown&&api.isCreature(s,h)&&rows.length){api.choice(s,t,'自分がカワイイと思うジョーカーズ・クリーチャーを選ぶ（任意・本人が確認）',[...rows.map(x=>api.opt(api.card(x).name,x.uid,0,x.cardId)),api.opt('使わない',null,0)],actors(s)[t.p]);s.decision.externalFact2742=true;}return true;}
  if(t.op==='g34_CuteBorrow2768'){if(t.entries?.length)api.choice(s,t,'ジョラゴン・ポップ：置いたジョーカーズの「このクリーチャーが出た時」の能力を1つ使う？',[...t.entries.map((e,i)=>api.opt(e.label||'出た時の能力 '+(i+1),i,0,t.borrowed)),api.opt('使わない',null,0)]);return true;}
  return false;
 }
 function chosen(s,t,v){
  if(t.op==='g34_CuteAttack2768'){const x=s.players[t.p].hand.find(x=>x.uid===v);if(x)ask(s,{...t,mode:'attack',target:x.uid,serial:x.zoneSerial||0});return true;}
  if(t.op==='g34_CuteReport2768'){if(typeof v!=='boolean')return true;const a=actors(s);if(a[t.p]===a[1-t.p])apply(s,t,v);else{if(v&&t.mode==='attack')api.log(s,t.p,'reveal',api.card(t.subjectCardId).name+'を相手に見せて申告',{cardId:t.subjectCardId,uid:t.target});api.choice(s,{...t,op:'g34_CuteReview2768',reported:v,...(v?{g585Peek:[{id:t.subjectCardId,label:'カワイイと思うと申告したジョーカーズ'}]}:{})},(v?api.card(t.subjectCardId).name+'：':'')+'相手が選んだジョーカーズについて「自分がカワイイと思う」と申告したことを確認してください。好みの評価を相手へ置き換えるものではありません。',[api.opt('申告を確認した',true,0),api.opt('申告を確認し直す',false,0)],a[1-t.p]);s.decision.externalFact2742=true;}return true;}
  if(t.op==='g34_CuteReview2768'){if(v===true)apply(s,t,t.reported);else ask(s,{...t,op:'g34_CuteReport2768'});return true;}
  if(t.op==='g34_CuteBorrow2768'){if(Number.isInteger(v)&&t.entries?.[v])api.enqueue(s,t.p,t.entries[v]);return true;}
  return false;
 }
 return{run,chosen};
}
// Apply after native target legality, protection, chooser replacement and count checks.
// Card IDs and action IDs are never rewritten; optional declines and non-creature options survive.
export function filterCuteActions2768(s,actions,api){
 const d=s.decision;if(!d||!['effect','extended'].includes(d.type)||d.externalFact2742)return actions;
 if(!s.players.some(o=>o.battle.some(x=>api.card(x).g2768Cute||x.g1357Copies?.at(-1)?.definition?.g2768Cute)))return actions;
 const maxima=new Map();for(const owner of[0,1]){const rows=s.players[owner].battle.filter(x=>!x.sealed&&!x.faceDown&&api.isCreature(s,x));if(rows.some(x=>api.effective(x,s).g2768Cute))maxima.set(owner,Math.max(0,...rows.map(x=>api.cuteness(x,s))));}
 if(!maxima.size)return actions;
 const refs=a=>{if(a.kind==='effect')return a.targets||[];if(a.kind!=='extended')return[];const t=d.task||{};if(api.implicit(t))return[];const v=d.choices?.[a.choice]?.value,uid=typeof v==='string'?v:v?.uid;if(!uid||v?.origin&&v.origin!=='battle')return[];const owner=s.players.findIndex(o=>o.battle.some(x=>x.uid===uid));return owner<0?[]:[{player:owner,uid}];};
 const scores=actions.map(a=>{const r=refs(a).filter(r=>{const x=s.players[r.player]?.battle.find(x=>x.uid===r.uid);return x&&api.isCreature(s,x)&&r.player!==api.chooser(s,a.player,x)&&maxima.has(r.player);});return{a,rows:r,n:r.filter(r=>{const x=s.players[r.player].battle.find(x=>x.uid===r.uid);return api.cuteness(x,s)===maxima.get(r.player);}).length,key:r.length};});
 const best=new Map();for(const r of scores)best.set(r.key,Math.max(best.get(r.key)||0,r.n));return scores.filter(r=>!r.rows.length||r.n===best.get(r.key)).map(r=>r.a);
}
