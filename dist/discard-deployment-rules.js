import {beginElementEntryBatch,endElementEntryBatch} from './element-entry-batch.js';
// Gladian replaces the whole eligible subset of one simultaneous discard.
// Choose disjoint, pre-existing evolution bases before moving any hand card.
export function createDiscardDeployment2638(api){
 const {card,cost,effective,creatures,put,task,choice,opt}=api;
 const ref=x=>({uid:x.uid,serial:x.zoneSerial||0,incarnation:x.incarnation||0});
 const same=(x,r)=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial&&(x.incarnation||0)===r.incarnation;
 const sources=(s,p)=>creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&effective(x,s).g2638Gladian&&!(x.g2638Used?.turn===s.turn&&x.g2638Used.incarnation===(x.incarnation||0)));
 const selected=(s,p,refs)=>refs.map(r=>s.players[p].hand.find(x=>same(x,r)));
 function bases(s,p,x){const c=card(x),mandatory=!!(c.evolution||c.g31Evolution);
  return [...(!mandatory?[null]:[]),...api.evolutionBases(s,p,c).map(ref)];
 }
 function assignable(s,p,xs,chosen=[]){
  const used=new Set(chosen.filter(Boolean).map(r=>r.uid));
  const lists=xs.slice(chosen.length).map(x=>bases(s,p,x).filter(r=>!r||!used.has(r.uid))).sort((a,b)=>a.length-b.length);
  function visit(i){if(i===lists.length)return true;for(const r of lists[i]){if(r&&used.has(r.uid))continue;if(r)used.add(r.uid);if(visit(i+1))return true;if(r)used.delete(r.uid);}return false;}
  return visit(0);
 }
 function possible(s,p,xs,chosen=[]){
  if(!xs.length||xs.some(x=>!x))return false;
  // All native entry prohibitions/caps see the same pre-entry battlefield, but
  // reserve enough slots for every member (including Parthenon's limit of3).
  for(let i=0;i<xs.length;i++){
   const probe={...s,players:s.players.map((q,j)=>j===p?{...q,enteredThisTurn:(q.enteredThisTurn||0)+i}:q)};
   if(!api.canEnter(probe,p,card(xs[i]),{origin:'hand',execution:false}))return false;
  }
  return assignable(s,p,xs,chosen);
 }
 function eligible(s,p,b){return b.uids.map(uid=>s.players[p].hand.find(x=>x.uid===uid)).filter(x=>x&&!x.faceDown&&card(x).type==='creature'&&cost(card(x))<=3);}
 function offer(s,t,b){
  if(t.replacement||!b.uids.length||b.g2638Checked)return false;
  b.g2638Checked=true;
  const xs=eligible(s,t.p,b),signature=xs.map(x=>x.uid).join('|'),ss=sources(s,t.p);
  if(!ss.length||b.g2638Passed===signature||!possible(s,t.p,xs))return false;
  choice(s,task('g2638Offer',t.p,t.source,{original:t,refs:xs.map(ref),signature}),
   'グラディアン：捨てるコスト3以下のクリーチャーをすべて出す？',
   [...ss.map(x=>opt(card(x).name+'で'+xs.length+'体すべて出す',ref(x),30+xs.length*10,x.cardId)),opt('この置換効果を使わない',null,0)]);
  return true;
 }
 function run(s,t){if(!t.op.startsWith('g2638'))return false;
  const b=s.extDiscardBatches?.[t.original.batchId],xs=selected(s,t.p,t.refs);
  if(!b)return true;
  if(t.op==='g2638Bases'){
   const chosen=t.bases||[];
   if(!possible(s,t.p,xs,chosen))throw Error('同時に出すクリーチャー全体の進化元を確認できません');
   if(chosen.length<xs.length){const x=xs[chosen.length],options=bases(s,t.p,x).filter(r=>!r||!chosen.some(v=>v?.uid===r.uid)).filter(r=>assignable(s,t.p,xs,[...chosen,r]));
    if(options.length===1&&options[0]===null)put(s,{...t,bases:[...chosen,null]});
    else choice(s,t,'グラディアン：'+card(x).name+'の進化元を選ぶ',options.map(r=>opt(r?card(s.players[t.p].battle.concat(s.players[t.p].mana,s.players[t.p].grave).find(x=>x.uid===r.uid)).name+'の上に出す':'進化させずに出す',r,r?10:0)));
    return true;
   }
   const source=sources(s,t.p).find(x=>same(x,t.carrier));if(!source)throw Error('グラディアンの置換元を確認できません');
   source.g2638Used={turn:s.turn,incarnation:source.incarnation||0};
   const ids=new Set(xs.map(x=>x.uid));b.uids=b.uids.filter(uid=>!ids.has(uid));
   // No per-card discard replacement or discard trigger may run for these cards.
   for(const x of xs)api.remove(s.players[t.p].hand,x.uid);
   beginElementEntryBatch(s,'g2638EntryBatch');
   try{api.withEffect(s,t.p,()=>api.withAbilitySource(s,source.cardId,()=>{for(let i=0;i<xs.length;i++){
    const x=xs[i],c=card(x),r=chosen[i];
    (x.g34Grants??=[]).push({turn:s.turn,speedAttacker:true});
    api.enter(s,t.p,x,c.g31Evolution?(r?[r.uid]:[]):r?.uid??null,{origin:'hand',execution:false,replacement:true});
   }},t.p,t.p,{uid:source.uid,incarnation:source.incarnation||0}));}finally{endElementEntryBatch(s,'g2638EntryBatch');}
   api.log(s,t.p,'discardReplace',card(source).name+'で'+xs.length+'体すべてを出し、スピードアタッカーを与えた',{cardId:source.cardId});
   put(s,t.original);
  }else throw Error('未対応のグラディアン処理：'+t.op);
  return true;
 }
 function chosen(s,t,value){if(!t.op.startsWith('g2638'))return false;
  const b=s.extDiscardBatches?.[t.original.batchId];if(!b)return true;
  if(t.op==='g2638Offer'){
   if(value===null){b.g2638Passed=t.signature;put(s,t.original);}
   else put(s,{...t,op:'g2638Bases',carrier:value,bases:[]});
  }else if(t.op==='g2638Bases')put(s,{...t,bases:[...t.bases,value]});
  else throw Error('未対応のグラディアン選択：'+t.op);
  return true;
 }
 function drawOptions(s,p,x){if(!x||card(x).type!=='creature'||cost(card(x))>3||!possible(s,p,[x]))return[];return sources(s,p).flatMap(y=>bases(s,p,x).map(base=>({label:card(y).name+'で出す'+(base?'（進化元を使用）':''),value:{g2638Draw:{carrier:ref(y),base}},cardId:y.cardId})));}
 function drawReplace(s,p,x,selected){const {carrier,base}=selected.g2638Draw,source=sources(s,p).find(y=>same(y,carrier));if(!source||!drawOptions(s,p,x).some(o=>JSON.stringify(o.value)===JSON.stringify(selected)))throw Error('グラディアンの手札置換を確認できません');source.g2638Used={turn:s.turn,incarnation:source.incarnation||0};api.remove(s.players[p].hand,x.uid);(x.g34Grants??=[]).push({turn:s.turn,speedAttacker:true});api.withEffect(s,p,()=>api.withAbilitySource(s,source.cardId,()=>api.enter(s,p,x,card(x).g31Evolution?(base?[base.uid]:[]):base?.uid??null,{origin:'hand',execution:false,replacement:true}),p,p,{uid:source.uid,incarnation:source.incarnation||0}));}
 return {sources,offer,run,chosen,drawOptions,drawReplace};
}
