import {physicalPrintId2481} from './physical-print-metadata2481.js';
// Approved actual printed-fact input. Unknown readings, credits and H.C. are never sampled by AI.
export function createPrintedFacts2769(api){
 const actors=s=>s.externalFactActors2742||[0,0],factKey=x=>physicalPrintId2481(x)?.toLowerCase();
 const visible=(s,p)=>s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&api.isCreature(s,x));
 function ref(s,p,x,zone='battle'){const c=zone==='battle'?api.effective(x,s):api.zoneCard(s,p,x,zone);return{p,uid:x.uid,zone,serial:x.zoneSerial||0,incarnation:x.incarnation||0,id:c.id||x.cardId,artId:c.id===x.cardId?x.artId:undefined,print:factKey(x),name:c.name,names:JSON.stringify([c.name,c.additionalNames||[]])};}
 function live(s,r){const x=s.players[r.p][r.zone]?.find(x=>x.uid===r.uid);if(!x||(r.zone==='battle'?(x.incarnation||0)!==r.incarnation:(x.zoneSerial||0)!==r.serial)||factKey(x)!==r.print)return null;const c=r.zone==='battle'?api.effective(x,s):api.zoneCard(s,r.p,x,r.zone);return JSON.stringify([c.name,c.additionalNames||[]])===r.names?x:null;}
 const peek=rows=>rows.map(r=>({id:r.id,artId:r.artId,label:r.name+'（実際の版・現在の名前を確認）'}));
 function choose(s,t,title,options,who=actors(s)[t.p]){api.choice(s,t,title,options,who);if(s.decision)s.decision.externalFact2742=true;}
 function showSet(s,t){const selected=t.selected||[];choose(s,{...t,selected,g585Peek:peek(t.rows)},(t.mode==='shiritori'?'名前の最後が「ん」の音の相手クリーチャーを、ルビ・現在の名前も含めてすべて確認してください。':'宣言した1名のイラストレーターがクリーチャー面を描いた自分のクリーチャーをすべて確認してください。同じカードでも実際の版を確認し、呪文面だけの作者は含めません。')+'\n該当するものをすべて選び、漏れがないことを確認して確定します。',t.rows.map((r,i)=>api.opt((selected.includes(i)?'✓ ':'□ ')+r.name,i,0,r.id)).concat(api.opt('選んだすべて・該当なしを確認して確定','confirm',0)));}
 function review(s,t){const a=actors(s),rows=t.mode==='hero'?[t.subject]:t.mode==='monjiro'?[t.subject,t.base]:t.rows;const label=t.mode==='hero'?'この実際の版はH.C.を持つクリーチャーの軽減対象：'+(t.reported?'はい':'いいえ'):t.mode==='monjiro'?'マナの「'+t.subject.name+'」は、場の「'+t.base.name+'」と同じ文字列・ルビを名前に含む':(t.mode==='pen'?'相手に伝えた1名の作者について、':'最後の音が「ん」のクリーチャーについて、')+'該当するのは '+t.selected.map(i=>t.rows[i].name).join('、')+(t.selected.length?'（これらすべて）':'なし');
  api.log(s,a[t.p],'printedFactReported',label,{cardId:t.source});if(a[t.p]===a[1-t.p]){apply(s,t);return;}choose(s,{...t,op:'g34_PrintedReview2769',g585Peek:peek(rows)},'相手の確認結果：'+label+'\n実物・画像の該当箇所を確認してください。',[api.opt('確認した',true,0),api.opt('確認し直す',false,0)],a[1-t.p]);}
 function apply(s,t){
  api.log(s,t.p,'printedFactConfirmed','実際の版・名前・読み・表示の確認結果を適用',{cardId:t.source,mode:t.mode});
  if(t.mode==='hero'){const x=live(s,t.subject);if(!x)return;((s.printedFacts2769??={}).hero??={})[t.subject.print]=t.reported;api.resumeHero2769(s,t);return;}
  if(t.mode==='monjiro'){const x=live(s,t.subject),b=live(s,t.base);if(x&&b&&manaRows(s,t.p).some(y=>y.uid===x.uid))api.start(s,t,[{op:'Put',origin:'mana',target:x.uid}]);else api.put(s,{...t,op:'g34_PrintedMonjiro2769'});return;}
  if(t.rows.some(r=>!live(s,r))){api.put(s,{...t,op:t.mode==='pen'?'g34_PrintedPen2769':'g34_PrintedShiritori2769',selected:[]});return;}
  if(t.mode==='shiritori'){const rows=t.selected.map(i=>t.rows[i]).filter(r=>{const x=live(s,r);return x&&!x.sealed&&!x.faceDown&&api.isCreature(s,x);});if(rows.length)api.move(s,rows.map(r=>({player:r.p,uid:r.uid,to:'grave',destroy:true,controller:t.p})));}
  else api.put(s,{...t,op:'g34_PrintedPenDraw2769',n:t.selected.length});
 }
 function manaRows(s,p){return api.canMoveZone(s,p,'mana')?s.players[p].mana.filter(x=>!x.faceDown&&api.manaColors(api.zoneCard(s,p,x,'mana'),s,p).includes('自然')&&api.canPut(s,p,x,'mana')):[];}
 function boardRows(s){return s.players.flatMap((o,p)=>o.battle.filter(x=>!x.sealed&&!x.faceDown&&(api.isCreature(s,x)||api.effective(x,s).type==='seed')).map(x=>ref(s,p,x)));}
 function monjiro(s,t){const rows=manaRows(s,t.p),bases=boardRows(s);choose(s,{...t,op:'g34_PrintedMonjiro2769',g585Peek:peek(rows.map(x=>ref(s,t.p,x,'mana')))},'モンジロー：出す自然のマナのカードを選び、場のカードと名前・ルビを照合するか、出さずにマナを増やすか選んでください。',[...(bases.length?rows.map(x=>api.opt(api.card(x).name,x.uid,0,x.cardId)):[]),api.opt('マナからは出さない（任意のマナ追加へ）',null,0)]);}
 function monjiroBase(s,t){const rows=boardRows(s);choose(s,{...t,op:'g34_PrintedMonjiroBase2769',rows,g585Peek:peek([t.subject,...rows])},'マナの「'+t.subject.name+'」の名前に、名前全体の文字列とルビが含まれる場のカードを選んで確認してください。',[...rows.map((r,i)=>api.opt(r.name,i,0,r.id)),api.opt('マナを選び直す',null,0)]);}
 function beginHero(s,p,c,args){if(args[1]||c.type!=='creature'||c.fixedPayment||args[4]?.fixedPayment||args[4]?.g2739Prepaid||!s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&api.isCreature(s,x)&&api.effective(x,s).g2769Hero))return false;const x=s.players[p][args[5]||'hand']?.find(x=>x.uid===args[0]);if(!x||typeof s.printedFacts2769?.hero?.[factKey(x)]==='boolean')return false;const t={op:'g34_PrintedHero2769',p,source:'dmx12b-019',mode:'hero',subject:ref(s,p,x,args[5]||'hand'),c,args};askHero(s,t);return true;}
 function askHero(s,t){choose(s,{...t,op:'g34_PrintedHero2769',g585Peek:peek([t.subject])},'この召喚に使う実際の版を確認：'+t.subject.name+'\nクリーチャー面が「H.C.を持つクリーチャー」の対象になりますか？ 同名の通常版や、漫画の人物がいるだけの版を自動で対象にはしません。H.G.C.等も実際に対象になることを確認して入力します。',[api.opt('実際の版が対象になる',true,0,t.subject.id),api.opt('対象にならない',false,0,t.subject.id)]);}
 function run(s,t){switch(t.op){
  case'g34_PrintedMonjiro2769':monjiro(s,t);return true;
  case'g34_PrintedPen2769':choose(s,{...t,mode:'pen'},'イラストレーターの名前を1つ、相手に実際に伝えて宣言してください。その同じ名義で描かれた自分のクリーチャーを続けて確認します。',[api.opt('作者名を1つ伝えて宣言した',true,0)]);return true;
  case'g34_PrintedShiritori2769':{const rows=visible(s,1-t.p).map(x=>ref(s,1-t.p,x));if(rows.length)showSet(s,{...t,mode:'shiritori',rows,selected:[],op:'g34_PrintedSet2769'});return true;}
  case'g34_PrintedSet2769':showSet(s,t);return true;
  case'g34_PrintedHero2769':askHero(s,t);return true;
  case'g34_PrintedPenDraw2769':api.choice(s,t,'確認した'+t.n+'体について、引く枚数を選ぶ（1体につき2枚・任意）',Array.from({length:t.n+1},(_,k)=>api.opt((2*k)+'枚引く',2*k,2*k<s.players[t.p].deck.length?k*5:-100)));return true;
 }return false;}
 function chosen(s,t,v){switch(t.op){
  case'g34_PrintedPen2769':if(v===true){const rows=visible(s,t.p).map(x=>ref(s,t.p,x));if(rows.length)showSet(s,{...t,rows,selected:[],op:'g34_PrintedSet2769'});}return true;
  case'g34_PrintedSet2769':if(v==='confirm')review(s,t);else if(Number.isInteger(v)&&t.rows[v])showSet(s,{...t,selected:t.selected.includes(v)?t.selected.filter(i=>i!==v):[...t.selected,v]});return true;
  case'g34_PrintedMonjiro2769':{if(v===null){api.start(s,t,[{op:'Ramp',n:1,optional:true}]);return true;}const x=manaRows(s,t.p).find(x=>x.uid===v);if(x)monjiroBase(s,{...t,mode:'monjiro',subject:ref(s,t.p,x,'mana')});return true;}
  case'g34_PrintedMonjiroBase2769':if(v===null)monjiro(s,t);else if(Number.isInteger(v)&&t.rows[v])review(s,{...t,base:t.rows[v]});return true;
  case'g34_PrintedHero2769':if(typeof v==='boolean')review(s,{...t,reported:v});return true;
  case'g34_PrintedReview2769':if(v===true)apply(s,t);else if(t.mode==='hero')askHero(s,t);else if(t.mode==='monjiro')monjiroBase(s,t);else showSet(s,{...t,op:'g34_PrintedSet2769'});return true;
  case'g34_PrintedPenDraw2769':if(Number.isInteger(v)&&v>=0&&v<=2*t.n&&v%2===0)api.draw(s,t.p,v);return true;
 }return false;}
 return{run,chosen,beginHero};
}
