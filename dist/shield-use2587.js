import {shieldCards,shieldGroup,findShield} from './shield-state.js';
// Keep the physical spell in its owner's shield group while the caster resolves it.
// A following sentence's actual break is a new event (CR101.5a), not a replacement break.
export function createShieldUse2587(api,{start}){
 const {card,faces,cost,effective,put,task,choice,opt}=api;
 const group=(s,t,g)=>{const r=findShield(s.players[t.defender],g.id);return r&&(r.shieldGroup===g.id||g.refs.some(v=>v.uid===r.uid&&v.serial===(r.zoneSerial||0)))?r:null;};
 const present=(s,t,g)=>shieldCards(group(s,t,g));
 const rows=(s,t,g)=>present(s,t,g).filter(x=>!x.g37ShieldHeld&&g.refs.some(r=>r.uid===x.uid&&r.serial===(x.zoneSerial||0))&&!t.used.includes(x.uid)).flatMap(x=>faces(card(x)).flatMap((c,face)=>c.type==='spell'&&api.canExecuteUnpaid(s,t.p,c)&&api.canCast(s,t.p,c,'shields',t.defender)?[{x,c,face}]:[]));
 function beforeBreak(s,defender,uids){
  const c=s.breakContext;if(!c||c.g2587Prepared||c.g842Hand||c.replacementBreak||c.player===defender||api.gaiaPriority1685(s,defender))return false;
  const x=s.players[c.player].battle.find(x=>x.uid===c.sourceUid&&(c.incarnation===undefined||(x.incarnation||0)===c.incarnation));
  const d=x&&!x.sealed&&!x.faceDown&&!api.ignored(s,x)&&effective(x,s),kind=d?.g2587ShieldUse;if(!kind)return false;
  c.g2587Prepared=true;
  const t=task('g34_ShieldStart2587',c.player,x.cardId,{kind,defender,context:structuredClone(c),groups:uids.flatMap(uid=>{const root=findShield(s.players[defender],uid);return root?[{id:shieldGroup(root),refs:shieldCards(root).map(x=>({uid:x.uid,serial:x.zoneSerial||0}))}]:[]}),remaining:[],used:[]});
  // Other replacements belonging to the same player remain a choice.
  if(c.burn||c.reverse||c.qqBreak||c.g1577BottomBurn||d.g37Role==='adamski'||api.danlimosSources2422(s,defender).length||d.g2342Ajari||d.g1968NextBreaker||d.g1344Melkis||d.g1239ReplaceBreakWithShield)
   choice(s,{...t,op:'g34_ShieldReplace2587'},'適用するブレイクの置き換えを選ぶ',[opt(card(x).name+'の能力を使う',true,20,x.cardId),opt('他の置き換えを使う',false,0)]);
  else put(s,t);
  return true;
 }
 function resume(s,t){const uids=t.groups.filter(g=>group(s,t,g)).map(g=>g.id);
  if(t.kind==='miracle'){s.breakContext=null;if(uids.length)api.interruptBreak(s,t.defender,uids,task('g34_ShieldEnd2587',t.p,t.source),{...t.context,g842Hand:true,controller:t.p});}
  else put(s,task('g19BeforeCommit',t.p,t.source,{defender:t.defender,uids,context:t.context}));
 }
 function next(s,t){put(s,{...t,op:'g34_ShieldGroup2587',current:null});}
 function beginGroup(s,t,id){const g=t.groups.find(g=>g.id===id);t={...t,current:id,remaining:t.remaining.filter(v=>v!==id)};
  if(t.kind==='baby'){
   const n=Math.max(0,...present(s,t,g).flatMap(x=>faces(card(x)).map(cost)));
   put(s,{...t,op:'g34_ShieldGroup2587',current:null});
   if(n)start(s,t,[{op:'Select',origin:'hand',n:1,optional:true,deploy:true,filter:{creature:true,nonEvolution:true,belowCost:n===Infinity?'∞':n},title:'公開したカードよりコストが小さい進化ではないクリーチャーを出す'}]);
  }else put(s,{...t,op:'g34_ShieldSpell2587'});
 }
 function run(s,t){switch(t.op){
  case'g34_ShieldStart2587':{
   const all=t.groups.flatMap(g=>present(s,t,g));
   if(t.kind==='miracle')for(const x of all)x.faceUp=true;
   for(const x of all)api.log(s,t.p,'reveal',card(t.source).name+'でシールドを'+(t.kind==='miracle'?'表向きにする':'公開')+'：'+card(x).name,{cardId:x.cardId});
   put(s,{...t,op:'g34_ShieldGroup2587',remaining:t.groups.map(g=>g.id)});break;
  }
  case'g34_ShieldGroup2587':{
   const ids=t.remaining.filter(id=>present(s,t,t.groups.find(g=>g.id===id)).length);
   if(!ids.length){resume(s,t);break;}
   if(ids.length===1)beginGroup(s,t,ids[0]);
   else choice(s,{...t,remaining:ids},'能力を処理するシールドを選ぶ',ids.map(id=>{const g=t.groups.find(g=>g.id===id),x=present(s,t,g)[0];return opt('シールド'+(t.groups.indexOf(g)+1)+'：'+present(s,t,g).map(x=>card(x).name).join('・'),id,10,x?.cardId);}));
   break;
  }
  case'g34_ShieldSpell2587':{
   const options=rows(s,t,t.groups.find(g=>g.id===t.current)).map(({x,c,face})=>opt(c.name,{uid:x.uid,face},20+cost(c),x.cardId));
   if(!options.length){next(s,t);break;}
   choice(s,t,t.kind==='miracle'?'このシールドから唱える呪文を1枚選ぶ':'すべて唱える呪文の順番を選ぶ',t.kind==='miracle'?[...options,opt('唱えずに進む',null,0)]:options);break;
  }
  case'g34_ShieldEnd2587':break;
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_ShieldReplace2587':if(v)put(s,{...t,op:'g34_ShieldStart2587'});else put(s,task('g19BeforeCommit',t.p,t.source,{defender:t.defender,uids:t.groups.map(g=>g.id),context:t.context}));break;
  case'g34_ShieldGroup2587':if(t.remaining.includes(v))beginGroup(s,t,v);break;
  case'g34_ShieldSpell2587':{
   if(!v&&t.kind==='miracle'){next(s,t);break;}
   const r=rows(s,t,t.groups.find(g=>g.id===t.current)).find(r=>r.x.uid===v?.uid&&r.face===v.face);if(!r)break;
   const after={...t,used:[...t.used,r.x.uid]};if(t.kind==='miracle')next(s,after);else put(s,after);
   api.castBattleSpell(s,t.p,r.x.uid,r.face,r.x.cardId,{shield:true,owner2587:t.defender,label:card(t.source).name});break;
  }
  default:return false;
 }return true;}
 return{beforeBreak,run,chosen};
}
