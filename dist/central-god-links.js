import {createNamedGod3602466} from './named-god3602466.js';
import {GOD_CREATURE_NAMES2466,correctedGodName2716} from './god-creature-names2466.js';
import {correctedPrintedName2716} from './card-name-aliases.js';
import {romanovIndex2502} from './romanov-trio2502.js';
// A link is an edge between physical cards, never another copy of those cards.
// Existing saves without edges are read from their original grid/chain layouts.
export const godParts2285=x=>[x,...(x.godLinks||[])];
export function godEdges2285(x,card){
 const parts=godParts2285(x),ids=new Set(parts.map(y=>y.uid));
 if(x.g2285GodEdges)return x.g2285GodEdges.filter(e=>e.every(uid=>ids.has(uid)));
 if(x.g2229GodOrder)return x.g2229GodOrder.slice(1).map((uid,i)=>[x.g2229GodOrder[i],uid]);
 if(parts.every(y=>card(y.cardId).g1859GodGrid))return parts.flatMap((a,i)=>parts.slice(i+1).filter(b=>{const A=card(a.cardId).g1859GodGrid.position,B=card(b.cardId).g1859GodGrid.position;return Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1])===1;}).map(b=>[a.uid,b.uid]));
 const center=parts.find(y=>card(y.cardId).g31God==='central'||card(y.cardId).id==='dmc40-008'||card(y.cardId).g2506TriMiddle);
 return center?parts.filter(y=>y!==center).map(y=>[center.uid,y.uid]):parts.slice(1).map((y,i)=>[parts[i].uid,y.uid]);
}
export function godComponents2285(parts,edges){
 const remaining=new Set(parts),groups=[];
 for(const first of parts){if(!remaining.delete(first))continue;const group=[first];
  for(let i=0;i<group.length;i++)for(const next of [...remaining])if(edges.some(e=>e.includes(group[i].uid)&&e.includes(next.uid))){remaining.delete(next);group.push(next);}
  groups.push(group);
 }
 return groups;
}
export function createCentralGodLinks2285(api){
 const {card,creatures,put,task,choice,opt,skip,remove,enter}=api;
 const named=createNamedGod3602466(api);
 const parts=godParts2285,edges=x=>godEdges2285(x,card),components=godComponents2285;
 const isGod=x=>/ゴッド/.test(String(card(x).race))&&card(x).type!=='spell';
 const role=x=>card({...x,godLinks:[]}).g31God;
 const nova=x=>['left','right','central'].includes(role(x))&&!card(x.cardId).g1079GodPartner&&!card(x.cardId).g1334God;
 const units=(s,p)=>creatures(s,p).filter(x=>!x.sealed&&isGod(x));
 const fieldParts=(s,p)=>units(s,p).flatMap(parts);
 const held=(s,t)=>s.players[t.p].g31Holding?.find(x=>x.uid===t.uid);
 const vertices=(s,t)=>[...fieldParts(s,t.p),held(s,t)].filter(Boolean);
 const groupOf=(groups,uid)=>groups.find(g=>g.some(x=>x.uid===uid));
 function projected(s,t){return components(vertices(s,t),t.edges);}
 // A resolving central ability keeps its permission if its source becomes ignored
 // after unlinking (QA41639). Other targets use their projected characteristics.
 function stopped(s,t,uid){
  const group=groupOf(projected(s,t),uid);if(!group)return true;
  const root={...group[0],godLinks:group.slice(1)},state={...s,players:s.players.map((q,p)=>p===t.p?{...q,battle:[...q.battle.filter(x=>!parts(x).some(y=>group.some(z=>z.uid===y.uid))),root]}:q)};
  return api.ignored(state,root);
 }
 function pairs(s,t,source){
  const all=vertices(s,t),a=all.find(x=>x.uid===source);if(!a||!nova(a))return [];
  const rs=role(a),groups=projected(s,t),ownGroup=groupOf(groups,a.uid);
  const port=(x,y)=>{const i=romanovIndex2502(card(x.cardId)),j=romanovIndex2502(card(y.cardId));if(i!==null&&(j!==null||card(y.cardId).g2642OmgLeft))return (j??0)<i?'left':'right';return ['central','center'].includes(role(x))?role(y):role(x)==='left'?'right':'left';};
  const free=(x,y)=>!t.edges.some(e=>e.includes(x.uid)&&port(x,all.find(z=>z.uid===e.find(uid=>uid!==x.uid)))===port(x,y));
  if(named.is360(a))return all.filter(b=>b!==a&&!t.edges.some(e=>e.includes(a.uid)&&e.includes(b.uid))&&named.vector(a,b)&&
   (b.uid===t.uid||!stopped(s,t,b.uid))&&named.fits(all,t.edges,a,b)).map(b=>({a:a.uid,b:b.uid}));
  const omgNamed=b=>{const c=card(a.cardId);if(!c.g2642OmgLeft||!c.g2288GaldPartners?.includes(card(b.cardId).id))return true;const group=groupOf(groups,b.uid),order=['dmc58-004','dmc58-001'];return group.every(x=>order.includes(card(x.cardId).id))&&group.every(x=>order.indexOf(card(b.cardId).id)<=order.indexOf(card(x.cardId).id));};
  return all.filter(b=>b!==a&&!ownGroup.includes(b)&&free(a,b)&&
   (nova(b)?(rs==='central'?['left','right'].includes(role(b)):role(b)==='central'||role(b)!==rs)&&free(b,a):
    (card(a.cardId).g2287NamedPartner===card(b.cardId).id&&groupOf(groups,b.uid)?.length===1||card(a.cardId).g2288GaldPartners?.includes(card(b.cardId).id)&&free(b,a)))&&
   omgNamed(b)&&(b.uid===t.uid||!stopped(s,t,b.uid))&&(![...ownGroup,...groupOf(groups,b.uid)].some(named.is360)||named.fits(all,t.edges,a,b))).map(b=>({a:a.uid,b:b.uid}));
 }
 function virtual(s,t){
  const pool=vertices(s,t),groups=projected(s,t).filter(g=>!g.some(x=>x.uid===t.uid));
  const roots=groups.map(g=>{const x={...g[0],godLinks:g.slice(1),g2285GodEdges:t.edges.filter(e=>e.every(uid=>g.some(x=>x.uid===uid)))};
   const order=units(s,t.p).find(y=>y.g2229GodOrder&&parts(y).some(z=>g.includes(z)))?.g2229GodOrder;
   if(order)x.g2229GodOrder=order.filter(uid=>g.some(y=>y.uid===uid));return x;});
  return {...s,players:s.players.map((q,p)=>p===t.p?{...q,battle:[...q.battle.filter(x=>!pool.some(y=>y.uid===x.uid)),...roots]}:q)};
 }
 function requiredMet(s,t){if(!t.required?.length)return true;const group=groupOf(projected(s,t),t.uid);return group?.some(x=>t.required.includes(x.uid));}
 function legacyChoices(s,t){const x=held(s,t);return x&&card(x).g31God&&!nova(x)?api.legacyLinkOptions(virtual(s,t),t.p,card(x)):[];}
 function begin(s,p,x,base,options){
  if(options.g2285Handled)return false;
  if(role(x)!=='central'&&!s.players[p].battle.some(y=>parts(y).some(z=>role(z)==='central')))return false;
  if(!isGod(x))return false;
  const sources=units(s,p).filter(y=>!api.ignored(s,y)).flatMap(parts).filter(y=>role(y)==='central').map(y=>y.uid);
  if(role(x)==='central')sources.push(x.uid);
  if(!sources.length)return false;
  const field=units(s,p),graph=field.flatMap(edges),partner=options.g31Partner;
  const required=partner?(partner.roots||[partner].flat()).flatMap(uid=>field.filter(y=>y.uid===uid).flatMap(parts).map(y=>y.uid)):[];
  (s.players[p].g31Holding??=[]).push(x);
  put(s,task('g31_CentralUnlink2285',p,x.cardId,{uid:x.uid,base,options,sources,sourceIndex:0,groupIndex:0,groups:null,edges:graph,originalEdges:graph,addedEdges:[],initiators:[...new Set([...(required.length?[x.uid]:[]),...sources,...(['left','right'].includes(role(x))?[x.uid]:[])])],linkIndex:0,required,orders:field.filter(x=>x.g2229GodOrder).map(x=>x.g2229GodOrder)}));
  return true;
 }
 function next(s,t){put(s,{...t,groupIndex:t.groupIndex+1});}
 function run(s,t){
  if(['g31_CentralLegacy2285','g31_CentralRestart2285'].includes(t.op))return true;
  if(t.op==='g31_CentralAttack2285'){
   if(!s.attack||s.attack.attacker!==t.provisional)return true;
   const roots=s.players[t.p].battle.filter(x=>parts(x).some(y=>t.refs.includes(y.uid)));
   if(roots.length>1)choice(s,t,'リンク後、攻撃を続けるゴッドを選ぶ',roots.map(x=>opt(card(x).name,x.uid,30,x.cardId)));
   return true;
  }
  if(t.op==='g31_CentralUnlink2285'){
   if(!held(s,t))return true;
   if(t.sourceIndex>=t.sources.length){put(s,{...t,op:'g31_CentralLink2285'});return true;}
   const source=vertices(s,t).find(x=>x.uid===t.sources[t.sourceIndex]);
   if(named.is360(source)&&!t.named360?.includes(source.uid)){
    const useful=new Map(),blocked=new Set(s.players[1-t.p].battle.filter(x=>!x.sealed&&!api.ignored(s,x)).map(x=>correctedPrintedName2716(x.g34ChosenName)).filter(Boolean));
    for(const x of vertices(s,t).filter(x=>x!==source)){const c=card(x.cardId),names=c.g1859GodGrid?.links.map(l=>l.name)||[];if(c.g1079GodPartner)names.push(card(c.g1079GodPartner).name);for(const name of names)useful.set(name,(useful.get(name)||0)+20);}
    choice(s,{...t,op:'g31_CentralName2466'},'中央G・リンク360：クリーチャーの名前を選ぶ',GOD_CREATURE_NAMES2466.map(name=>opt(name,name,blocked.has(name)?-100:(useful.get(name)||0)+(correctedGodName2716(source.g2466ChosenName)===name?1:0))));return true;
   }
   if(named.is360(source)){
    if(stopped(s,t,source.uid)){put(s,{...t,sourceIndex:t.sourceIndex+1,groupIndex:0,groups:null});return true;}
    const all=vertices(s,t),available=all.filter(x=>t.edges.some(e=>e.includes(x.uid)));
    if(!available.length){put(s,{...t,sourceIndex:t.sourceIndex+1,groupIndex:0,groups:null});return true;}
    choice(s,{...t,op:'g31_CentralUnlink3602466'},'中央G・リンク360：ゴッド1体から外すカードを1枚選ぶ',available.map(x=>opt(card(x.cardId).name,x.uid,0,x.cardId)));return true;
   }

   const groups=t.groups||projected(s,t).filter(g=>g.length>1).map(g=>g.map(x=>x.uid));
   if(t.groupIndex>=groups.length){put(s,{...t,sourceIndex:t.sourceIndex+1,groupIndex:0,groups:null});return true;}
   const group=groups[t.groupIndex],available=vertices(s,t).filter(x=>group.includes(x.uid)&&t.edges.some(e=>e.includes(x.uid)));
   if(!available.length){next(s,{...t,groups});return true;}
   choice(s,{...t,groups},'中央G・リンク：このゴッドから外すカードを1枚まで選ぶ',[
    ...available.map(x=>opt(card(x.cardId).name,x.uid,t.required?.length?20:-10,x.cardId)),skip()]);
   return true;
  }
  if(t.op==='g31_CentralLink2285'){
   if(!held(s,t))return true;
   if(t.linkIndex>=t.initiators.length){
    if(!t.legacyDone&&legacyChoices(s,t).length){choice(s,{...t,op:'g31_CentralLegacy2285'},'出すゴッドのG・リンク先を選ぶ',[
     ...legacyChoices(s,t),...(!t.required?.length?[skip()]:[])]);return true;}
    if(!requiredMet(s,t)){choice(s,{...t,op:'g31_CentralRestart2285'},'指定のゴッドとリンクする必要があります。リンクの選択をやり直す', [opt('リンク解除から選び直す',true,100)]);return true;}
    const x=remove(s.players[t.p].g31Holding,t.uid);enter(s,t.p,x,t.base,{...t.options,g31Linked:true,g2285Handled:true,g2285Plan:{edges:t.edges,originalEdges:t.originalEdges,addedEdges:t.addedEdges,orders:t.orders}});return true;
   }
   const source=t.initiators[t.linkIndex],sourceCard=vertices(s,t).find(x=>x.uid===source),options=named.is360(sourceCard)&&stopped(s,t,source)?[]:pairs(s,t,source);
   if(!options.length){put(s,{...t,linkIndex:t.linkIndex+1});return true;}
   choice(s,t,'G・リンク先を選ぶ（すべての選択後に同時リンク）',[
    ...options.map(v=>{const b=vertices(s,t).find(x=>x.uid===v.b);return opt(card(b.cardId).name+'とリンク',v,t.required?.includes(b.uid)?80:40,b.cardId);}),skip()]);
   return true;
  }
  return false;
 }
 function chosen(s,t,v){
  if(t.op==='g31_CentralName2466'){
   v=correctedGodName2716(v);
   if(!GOD_CREATURE_NAMES2466.includes(v))throw Error('クリーチャーの名前を選んでください');
   const source=vertices(s,t).find(x=>x.uid===t.sources[t.sourceIndex]);if(!source)return true;
   source.g2466ChosenName=v;
   const all=vertices(s,t),graph=t.edges.filter(e=>!e.includes(source.uid)||named.vector(all.find(x=>x.uid===e[0]),all.find(x=>x.uid===e[1])));
   api.log(s,t.p,'godName2466',card(source.cardId).name+'は'+v+'の名前を得た',{cardId:source.cardId});
   put(s,{...t,op:'g31_CentralUnlink2285',edges:graph,named360:[...(t.named360||[]),source.uid]});return true;
  }
  if(t.op==='g31_CentralUnlink3602466'){
   if(!t.edges.some(e=>e.includes(v)))throw Error('外せるリンクがありません');
   put(s,{...t,op:'g31_CentralUnlink2285',edges:t.edges.filter(e=>!e.includes(v)),sourceIndex:t.sourceIndex+1,groupIndex:0,groups:null});return true;
  }

  if(t.op==='g31_CentralRestart2285'){put(s,{...t,op:'g31_CentralUnlink2285',sourceIndex:0,groupIndex:0,groups:null,edges:t.originalEdges,addedEdges:[],linkIndex:0,legacyDone:false});return true;}
  if(t.op==='g31_CentralLegacy2285'){
   if(v===null){put(s,{...t,op:'g31_CentralLink2285',legacyDone:true});return true;}
   const option=legacyChoices(s,t).find(o=>JSON.stringify(o.value)===JSON.stringify(v));if(!option)throw Error('そのリンク先は選べません');
   const ids=v.roots||[v].flat(),groups=projected(s,t),all=vertices(s,t),incoming=held(s,t),joined=[incoming,...groups.filter(g=>g.some(x=>ids.includes(x.uid))).flat()],joinedIds=joined.map(x=>x.uid);
   const order=v.order?.map(uid=>uid??incoming.uid),fake={...incoming,godLinks:joined.filter(x=>x!==incoming),...(order?{g2229GodOrder:order}:{})};
   const graph=godEdges2285(fake,card),outside=t.edges.filter(e=>!e.every(uid=>joinedIds.includes(uid)));
   put(s,{...t,op:'g31_CentralLink2285',legacyDone:true,edges:[...outside,...graph],addedEdges:[...t.addedEdges,...graph],orders:order?[...t.orders,order]:t.orders});return true;
  }
  if(t.op==='g31_CentralAttack2285'){if(s.attack&&s.attack.attacker===t.provisional){s.attack.attacker=v;const root=s.players[t.p].battle.find(x=>x.uid===v);if(s.attackLifecycle&&root){s.attackLifecycle.uid=v;s.attackLifecycle.incarnation=root.incarnation||0;}}return true;}
  if(t.op==='g31_CentralUnlink2285'){
   if(v!==null&&!t.groups[t.groupIndex].includes(v))throw Error('リンク解除するカードがありません');
   next(s,{...t,edges:v===null?t.edges:t.edges.filter(e=>!e.includes(v))});return true;
  }
  if(t.op==='g31_CentralLink2285'){
   if(v===null)put(s,{...t,linkIndex:t.linkIndex+1});
   else {if(!pairs(s,t,t.initiators[t.linkIndex]).some(o=>o.a===v.a&&o.b===v.b))throw Error('そのG・リンク先は選べません');const edge=[v.a,v.b];put(s,{...t,edges:[...t.edges,edge],addedEdges:[...t.addedEdges,edge]});}
   return true;
  }
  return false;
 }
 function apply(s,p,entrant,plan){
  const own=s.players[p],old=units(s,p),all=old.flatMap(parts),before=old.map(x=>({root:x,parts:parts(x),edges:edges(x)}));
  const valid=new Set(all.map(x=>x.uid)),graph=plan.edges.filter(e=>e.every(uid=>valid.has(uid))),groups=components(all,graph);
  const oldAttack=s.attack&&before.find(g=>g.root.uid===s.attack.attacker),attackRefs=oldAttack?.parts.map(x=>x.uid);
  const shared=['tapped','buff','unblocked','powerModifiers','tapLocks','buffSources','unblockSpellCost','skipUntap','gospelSpeed','g19Protected','g19Blocker','justDiverActive','g34Grants'];
  // Snapshot lasting effects before any physical root is repurposed.
  const snapshots=before.map(g=>({...g,inherit:structuredClone(g.root),state:Object.fromEntries(shared.filter(k=>g.root[k]!==undefined).map(k=>[k,structuredClone(g.root[k])]))}));
  const roots=[],linked=[];
  for(const group of groups){
   const previous=snapshots.filter(g=>g.parts.some(x=>group.includes(x))),unchanged=previous.length===1&&previous[0].parts.length===group.length&&previous[0].parts.every(x=>group.includes(x))&&!plan.addedEdges.some(e=>group.some(x=>e.includes(x.uid)));
   if(unchanged){roots.push(previous[0].root);continue;}
   const root=group.find(x=>previous.some(g=>g.root===x))||group[0];
   for(const x of group){delete x.godLinks;delete x.g2285GodEdges;delete x.g2229GodOrder;}
   if(group.length>1){root.godLinks=group.filter(x=>x!==root);if(group.some(x=>role(x)==='central'))root.g2285GodEdges=graph.filter(e=>e.every(uid=>group.some(x=>x.uid===uid)));
    if(group.every(x=>card(x.cardId).g2229GodChain)){const order=plan.orders?.findLast(order=>group.every(x=>order.includes(x.uid)));if(order)root.g2229GodOrder=order.filter(uid=>group.some(x=>x.uid===uid));}}

   for(const key of shared){
    const values=previous.filter(g=>g.state[key]!==undefined).map(g=>g.state[key]);
    if(!values.length)delete root[key];
    else if(key==='buff')root[key]=values.reduce((n,v)=>n+v,0);
    else if(Array.isArray(values[0]))root[key]=structuredClone(values.flat());
    else root[key]=values.some(Boolean)?values.find(Boolean):values[0];
   }
   for(const g of previous)if(g.root!==root)api.inherit(s,g.inherit,root,true);
   roots.push(root);
   if(plan.addedEdges.some(e=>e.every(uid=>group.some(x=>x.uid===uid))))linked.push(root);
  }
  own.battle=own.battle.filter(x=>!old.includes(x));own.battle.push(...roots);for(const root of linked)api.linked(s,p,root);
  // Redirect attached auras, attackers, defenders and source-relative effects.
  for(const g of before){const next=roots.find(x=>parts(x).some(y=>g.parts.includes(y)));if(!next)continue;
   for(const aura of own.battle)if(aura.auraTo1352?.uid===g.root.uid)aura.auraTo1352={uid:next.uid,incarnation:next.incarnation||0};
   if(s.attack)for(const key of ['attacker','target','blockUid'])if(s.attack[key]===g.root.uid)s.attack[key]=next.uid;
  }
  if(attackRefs&&s.attack){const choices=roots.filter(x=>parts(x).some(y=>attackRefs.includes(y.uid)));if(choices.length>1)put(s,task('g31_CentralAttack2285',p,entrant.cardId,{refs:attackRefs,provisional:s.attack.attacker}));}
  api.log(s,p,'godLink','中央G・リンクの解除とリンクを解決',{cardId:entrant.cardId});
  return roots.find(x=>parts(x).includes(entrant))||entrant;
 }
 function options(s,p,c){
  if(!c.g31God)return [];
  const namedCenters=units(s,p).filter(x=>!api.ignored(s,x)&&parts(x).some(named.is360));
  if(!['left','right','central'].includes(c.g31God)||c.g1334God||c.g1079GodPartner)return namedCenters.map(x=>opt(card(x).name+'と中央G・リンク360を組み直す',{roots:[x.uid],g2285:true},50,x.cardId));
  return units(s,p).filter(x=>!api.ignored(s,x)&&(c.g31God==='central'?parts(x).some(y=>nova(y)&&['left','right'].includes(role(y))):parts(x).some(y=>role(y)==='central'))).map(x=>opt(card(x).name+'と中央G・リンクを組み直す',{roots:[x.uid],g2285:true},50,x.cardId));
 }
 return {begin,run,chosen,apply,options};
}
