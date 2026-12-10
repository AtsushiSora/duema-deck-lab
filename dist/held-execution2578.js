import {gameOutcome} from './game-outcome.js';
// CR409.1e: selected cards wait together, outside their original zone's count.
// Reuse the native holding area, card execution, zone restrictions and continuations.
export function createHeldExecution2578(api,{look,release,start}){
 const {card,faces,cost,colors,put,task,choice,opt,remove}=api;
 const waiting=(s,b)=>s.players[b.p].g34Holding||[];
 const rows=(s,p,x,origin,kind)=>faces(api.zoneCard(s,p,x,origin)).flatMap((c,face)=>{
  if(kind==='kiriko'&&c.type!=='spell'||kind==='dueland'&&(!colors(c).includes('水')||cost(c)>7)||kind==='rainbow'&&(cost(c)>9||!colors(c).length))return[];
  if(!api.canExecuteUnpaid(s,p,c)||!api.canCast(s,p,c,origin)||c.type!=='spell'&&!api.canEnter(s,p,c,{origin,execution:true}))return[];
  return[{x,c,face}];
 });
 function reserve(s,t,origin,kind,selected,milled=0){
  const own=s.players[t.p],id=String(s.g2578BatchSerial=(s.g2578BatchSerial||0)+1),refs=[];
  own.g34Holding??=[];
  for(const r of selected){const x=remove(own[origin],r.uid);if(!x)continue;x.g5Origin=origin;own.g34Holding.push(x);release(s,t.p,x.uid);refs.push({uid:x.uid,face:r.face});}
  const b={id,p:t.p,source:t.source,...(t.uid?{winCause2703:{uid:t.uid,incarnation:t.incarnation||0}}:{}),origin,kind,refs,remaining:refs.map(r=>r.uid),used:[],milled,...(kind==='rainbow'?{ids:t.ids,inspection:t.g1660PublicPeek}:{} )};
  (s.g2578Batches??=[]).push(b);
  if(kind==='kiriko'){
   api.shuffleLibrary(s,t.p);
   // Cards prohibited at declaration never become executable; restore original reveal order.
   const blocked=refs.filter(r=>{const x=waiting(s,b).find(x=>x.uid===r.uid);return !rows(s,t.p,x,origin,kind).length;});
   for(const r of [...blocked].reverse()){const x=remove(own.g34Holding,r.uid);delete x.g5Origin;own.deck.unshift(x);}
   b.remaining=b.remaining.filter(uid=>!blocked.some(r=>r.uid===uid));
   api.deckCheck(s,t.p);
  }
  if(kind==='rainbow')api.deckCheck(s,t.p);
  if(!gameOutcome(s))put(s,task('g34_HeldNext2578',t.p,t.source,{batch:id,...(kind==='rainbow'?{g1660PublicPeek:t.g1660PublicPeek}:{})}));
 }
 function end(s,b){
  const own=s.players[b.p],left=b.refs.map(r=>remove(own.g34Holding||[],r.uid)).filter(Boolean);
  for(const x of left)delete x.g5Origin;
  // Ending a pending state is not a fresh graveyard/deck arrival (409.1c).
  if(b.kind==='kiriko')own.deck.unshift(...left);else if(b.kind==='rainbow'){own.deck.push(...left);(own.g34Protected??=[]).push(...left.map(x=>x.uid));put(s,task('g34_LookRest530',b.p,b.source,{ids:b.ids,rest:'bottom',g1660PublicPeek:b.inspection}));}else own.grave.push(...left);
  s.g2578Batches=s.g2578Batches.filter(x=>x.id!==b.id);
  api.deckCheck(s,b.p);
 }
 function rainbowOptions2669(s,t){
  const own=s.players[t.p],selected=t.selected||[],used=new Set(selected.map(r=>r.uid));
  const fits=(sets,slots=['光','水','闇','火','自然'])=>!sets.length||slots.some((color,i)=>sets[0].includes(color)&&fits(sets.slice(1),slots.filter((_,j)=>i!==j)));
  return (t.ids||[]).flatMap(uid=>{const x=own.deck.find(x=>x.uid===uid);if(!x||used.has(uid))return[];
   return faces(api.zoneCard(s,t.p,x,'deck')).flatMap((c,face)=>cost(c)<=9&&colors(c).length&&!c.ritual&&!c.startCore&&fits([...selected.map(r=>r.colors),colors(c)])?
    [opt(c.name,{uid,face,serial:x.zoneSerial||0,colors:colors(c)},20+cost(c),x.cardId)]:[]);
  });
 }
 function reserveRainbow2669(s,t){const own=s.players[t.p];reserve(s,t,'deck','rainbow',t.selected.filter(r=>own.deck.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial)));}
 function run(s,t){const own=s.players[t.p];switch(t.op){
  case'g34_RainbowHeld2669':{
   const ids=look(s,{...t,n:5,public:true,g1660PublicReveal:true,g1826PublicReveal:true});
   put(s,{...t,op:'g34_RainbowSelect2669',ids,selected:[],g1660PublicPeek:own.deck.filter(x=>ids.includes(x.uid)).map(x=>({id:x.cardId,label:'公開した山札'}))});break;
  }
  case'g34_RainbowSelect2669':{
   const options=rainbowOptions2669(s,t);
   if(options.length)choice(s,t,'各文明につき1枚まで、実行する面をすべて先に選ぶ（'+t.selected.length+'枚選択済み）',[...options,opt('選択を確定して実行順を選ぶ',null,0)]);
   else reserveRainbow2669(s,t);break;
  }
  case'g34_KirikoStart2578':start(s,t,[{op:'HandBottomOrder1154',remaining:own.hand.map(x=>x.uid),ordered:[]},{op:'KirikoHeld2578'}]);break;
  case'g34_KirikoHeld2578':{
   const filter={g228Face:{type:'spell'}},ids=look(s,{...t,n:own.deck.length,public:true,g1660PublicReveal:true,g1603UntilFilter:filter,g2182UntilN:3});
   const selected=ids.flatMap(uid=>{const x=own.deck.find(x=>x.uid===uid);return faces(card(x)).some(c=>c.type==='spell')?[{uid}]:[];});
   for(const uid of ids)release(s,t.p,uid);
   reserve(s,t,'deck','kiriko',selected);break;
  }
  case'g34_DuelandHeld2578':{
   const moved=api.mill(s,t.p,7,{together:true})||[];
   if(!!gameOutcome(s))break;
   const refs=moved.filter(x=>own.grave.some(y=>y.uid===x.uid)).map(x=>({uid:x.uid,serial:x.zoneSerial||0}));
   put(s,{...t,op:'g34_DuelandSelect2578',refs,selected:[],milled:moved.length});break;
  }
  case'g34_DuelandSelect2578':{
   const options=t.refs.flatMap(r=>{const x=own.grave.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);return !x||t.selected.some(v=>v.uid===r.uid)?[]:rows(s,t.p,x,'grave','dueland').map(({c,face})=>opt(c.name,{uid:x.uid,face},20+cost(c),x.cardId));});
   if(options.length)choice(s,t,'実行する水のコスト7以下のカードを選ぶ（'+t.selected.length+'枚選択済み）',[...options,opt('この枚数で確定',null,0)]);
   else reserve(s,t,'grave','dueland',t.selected,t.milled);
   break;
  }
  case'g34_HeldNext2578':{
   const b=s.g2578Batches?.find(x=>x.id===t.batch);if(!b)break;
   delete b.awaiting;
   const options=b.remaining.flatMap(uid=>{const r=b.refs.find(r=>r.uid===uid),x=waiting(s,b).find(x=>x.uid===uid);return !x?[]:rows(s,b.p,x,b.origin,b.kind).filter(({c,face})=>(r.face===undefined||face===r.face)&&(!(c.evolution||c.neoEvolution)||!c.evolution||api.evolutionBases(s,b.p,c,{origin:b.origin,execution:true,exclude:x.uid}).length)).map(({c,face})=>opt(c.name,{uid,face},20+cost(c),x.cardId));});
   if(!options.length){end(s,b);break;}
   choice(s,t,'保留したカードを実行する順番を選ぶ',options);break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){if(t.op==='g34_RainbowSelect2669'){if(v){const row=rainbowOptions2669(s,t).find(o=>o.value.uid===v.uid&&o.value.face===v.face&&o.value.serial===v.serial);if(row)put(s,{...t,selected:[...t.selected,row.value]});}else reserveRainbow2669(s,t);return true;}if(t.op==='g34_DuelandSelect2578'){
  if(v)put(s,{...t,selected:[...t.selected,v]});else reserve(s,t,'grave','dueland',t.selected,t.milled);
  return true;
 }
 if(t.op!=='g34_HeldNext2578')return false;
 const b=s.g2578Batches?.find(x=>x.id===t.batch),x=b&&waiting(s,b).find(x=>x.uid===v?.uid);
 if(!b||!x||!b.remaining.includes(x.uid))return true;
 const selected=rows(s,b.p,x,b.origin,b.kind).find(r=>r.face===v.face);if(!selected){put(s,{...t});return true;}
 b.remaining=b.remaining.filter(uid=>uid!==x.uid);b.awaiting=x.uid;
 put(s,{...t});
 if(selected.c.evolution||selected.c.neoEvolution)put(s,task('g34_Put',b.p,b.source,{origin:'g34Holding',target:x.uid,execution:true,face:v.face}));
 else api.cast(s,b.p,x.uid,true,null,v.face,null,'g34Holding','カードの能力');
 return true;}
 function played(s,p,c,x){for(const b of s.g2578Batches||[]){
  if(b.p!==p||b.awaiting!==x.uid||b.used.includes(x.uid))continue;
  b.used.push(x.uid);
  if(b.kind==='dueland'&&b.milled===7&&b.used.length===7)api.finish(s,p,'夢の変形 デュエランド：7枚すべてを実行して勝利','win',null,b.winCause2703);
 }}
 return{run,chosen,played};
}
