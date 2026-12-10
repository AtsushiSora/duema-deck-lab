import {queueExtraTurn} from './extra-turns.js?v=0.722.33-tabletop-20261130';
import {afterEntry} from './entry-followup.js?v=0.722.3';
import {hasCopiedRole393,copiedRoles393} from './requested393-joker-rules.js?v=0.722.38';
import {policyRemove,policyLook} from './champion-zone-policy.js';
// Fifteen screenshot decks. Continuations store physical UIDs, never copies of game cards.
export function createFifteenPhotoRules(api){
 const {card,faces,cost,colors,effective,creatures,put,task,choice,opt,skip,remove,clear,move,enter,cast,targetOptions,start,canPut,key:baseKey,live}=api;
 const key=x=>baseKey(x)+(x.g393JAbilityInstance===undefined?'':':ability:'+x.g393JAbilityInstance),roles=c=>copiedRoles393(c,'g35Role'),hasRole=(c,r)=>hasCopiedRole393(c,'g35Role',r);
 const E=(op,x={})=>({op,...x}),C=(name,x={})=>E('g35_Custom',{...x,name}),S=(origin,to,n,filter={},x={})=>E('Select',{origin,to,n,filter,...x});
 const race=(c,q)=>String(c.race).includes(q),j=c=>race(c,'ジョーカーズ'),angel=c=>race(c,'エンジェル・コマンド'),demon=c=>race(c,'デーモン・コマンド');
 const active=(s,p,r)=>s.players[p].battle.flatMap(x=>{
  const cardRoles=roles(card(x));
  if(!cardRoles.includes(r)||api.ignored(s,x))return [];
  return cardRoles.flatMap((role,i)=>role===r?[x.g393JCopies?.length?{...x,g393JAbilityInstance:i}:x]:[]);
 });
 const countingJokers1982=new WeakMap();
 function jokerCount(s,p){
  const counting=countingJokers1982.get(s)||new Set(),nested=counting.has(p);if(!nested){counting.add(p);countingJokers1982.set(s,counting);}
  try{return s.players[p].battle.filter(x=>!x.sealed&&!x.faceDown&&j(nested?api.zoneCard(s,p,x,'battle'):effective(x,s))).length+s.players[p].mana.filter(x=>!x.faceDown&&faces(api.zoneCard(s,p,x,'mana')).some(j)).length;}
  finally{if(!nested){counting.delete(p);if(!counting.size)countingJokers1982.delete(s);}}
 }
 const on=(s,p,x,name,more={})=>api.send(s,p,x,'Sequence',{defs:[C(name,more)]});
 const give=(s,t,defs)=>start(s,t,defs),data=(s,t)=>s.players[t.p],unit=(s,t)=>s.players[t.p].battle.find(x=>(x.uid===t.uid||t.name==='universeBurn')&&(t.name==='universeBurn'?api.allLayers(x):[x]).some(y=>y.uid===t.uid&&(t.incarnation===undefined||(y.incarnation||0)===t.incarnation)));
 const mark=(s,k,x)=>{(s[k]??={})[key(x)]=s.turn;},used=(s,k,x)=>s[k]?.[key(x)]===s.turn;
 const soul=(s,x,role)=>api.ignored(s,x)?0:api.allLayers(x).filter(y=>card(y).g35Role===role).length;
 const peek=(s,p)=>api.deckLocked(s,p)?null:s.players[p].deck.find(x=>!Object.entries(s.players[p]).some(([k,v])=>/Protected$|Reveals$/.test(k)&&Array.isArray(v)&&v.includes(x.uid)));
 const pending=(s,t,name=t.name,more={})=>put(s,{...t,op:'g35_Custom',name,...more});
 function stackSixfall1352(s,t,host,y,ordered=[]){
  if(!host||!y||host===y||!api.canLeave(s,t.owner,y))return;
  const auras=api.attachedAuras1352(s,t.owner,y);
  const group=[y,...auras];
  if(ordered.length<group.length-1){
   choice(s,{...t,name:'sixfallOrder1352',victim:y.uid,ordered},'下に置く順番を選ぶ（上から）',group
    .filter(x=>!ordered.includes(x.uid)).map(x=>opt(card(x).name,x.uid,1,x.cardId)),t.owner);
   return;
  }
  commitStack1352(s,t.owner,host,y,group,ordered);
 }
 function commitStack1352(s,owner,host,y,group,ordered,flattenGod2527=false){
  const board=s.players[owner].battle;
  api.evolutionBase?.(s,owner,y,host);
  for(const z of group)if(flattenGod2527||z!==y)clear(z,'under');
  const orderedGroup=[...ordered.map(uid=>group.find(x=>x.uid===uid)).filter(Boolean),...group.filter(x=>!ordered.includes(x.uid))];
  for(const z of orderedGroup){remove(board,z.uid);(host.under??=[]).push(z);}
 }
 function stackEach1805(s,t){
  const index=t.ownerIndex??0,pairs=t.pairs||[],orders=t.orders||[];
  if(index<2){
   const owner=index===0?t.p:1-t.p,rows=creatures(s,owner).filter(x=>!x.sealed&&!x.faceDown);
   if(rows.length<2){pending(s,t,'stackEach1805',{ownerIndex:index+1,host:null});return;}
   target(s,{...t,owner,stackStage:'select'},t.host?'その下に置くクリーチャーを選ぶ':'下に重ねる先のクリーチャーを選ぶ',rows.filter(x=>x.uid!==t.host?.uid),true);
   return;
  }
  const plans=pairs.flatMap((r,i)=>{
   const board=s.players[r.owner].battle,host=board.find(x=>x.uid===r.host.uid&&(x.incarnation||0)===r.host.incarnation),y=board.find(x=>x.uid===r.victim.uid&&(x.incarnation||0)===r.victim.incarnation);
   return host&&y&&!host.sealed&&!y.sealed&&api.isCreature(s,host)&&api.isCreature(s,y)&&api.canLeave(s,r.owner,y)?[{...r,i,host,y,flattenGod2527:!!y.godLinks?.length,group:y.godLinks?.length?[...new Map([y,...api.attachedAuras1352(s,r.owner,y)].flatMap(api.allLayers).map(z=>[z.uid,z])).values()]:[y,...api.attachedAuras1352(s,r.owner,y)]}]:[];
  });
  for(const r of plans){
   const parts=[r.host,...(r.host.godLinks||[])],selected=t.g2420HostParts?.[r.i];
   if(parts.length>1&&!selected){
    choice(s,{...t,stackStage:'godHost',pairIndex:r.i},'束を下に置くゴッドの構成カードを選ぶ',parts.map(x=>opt(card(x).name,{uid:x.uid,incarnation:x.incarnation||0},0,x.cardId)),r.owner);return;
   }
   const ordered=orders[r.i]||[];
   if(ordered.length<r.group.length-1){
    choice(s,{...t,stackStage:'order',pairIndex:r.i},'下に置く順番を選ぶ（上から）',r.group.filter(x=>!ordered.includes(x.uid)).map(x=>opt(card(x).name,x.uid,0,x.cardId)),r.y.cardOwner??r.owner);
    return;
   }
  }
  // Reserve every pair and Aura ordering before the first same-zone mutation.
  for(const r of plans){const selected=t.g2420HostParts?.[r.i],host=selected?[r.host,...(r.host.godLinks||[])].find(x=>x.uid===selected.uid&&(x.incarnation||0)===selected.incarnation):r.host;if(host)commitStack1352(s,r.owner,host,r.y,r.group,orders[r.i]||[],r.flattenGod2527);}
 }
 const offer=(s,t,title,more={})=>choice(s,{...t,...more},title,[opt('使う',true,more.score??10),skip()]);
 const target=(s,t,title,list,optional=false)=>choice(s,t,title,[...targetOptions(s,t.p,list),...(optional?[skip()]:[])]);
 const queue=(s,p,x,defs)=>api.send(s,p,x,'Sequence',{defs});
 function zoneMove(s,p,origin,uid,to,t={}){if(!api.canMoveZone(s,p,origin))return;if(to==='shields'&&!api.canAddShield(s,p)){if(origin==='deck')s.players[p].g35Protected=(s.players[p].g35Protected||[]).filter(x=>x!==uid);return;}if(origin==='battle'){move(s,[{player:p,uid,to,destroy:to==='grave',controller:t.controller??t.p}]);return;}const own=s.players[p],x=remove(own[origin],uid);if(!x)return;own.g35Protected=(own.g35Protected||[]).filter(id=>id!==uid);const fallback=origin==='deck'&&['mana','shields'].includes(to)&&api.deckRedirect(s,p)||to==='mana'&&api.manaRedirect(s,p)?'grave':to,dest=origin==='deck'?api.deckDestination1365(s,p,to,fallback):fallback;clear(x,dest);if(t.tapped&&dest==='mana')x.tapped=true;if(dest==='under'){const u=unit(s,t);if(u)(u.under??=[]).push(x);else api.addZone(s,p,'grave',x);}else api.addZone(s,p,dest,x);if(dest==='shields')api.notifyShieldAdded(s,p,x);}
 function reveal(s,t,n,p=t.p){if(api.deckLocked(s,p))return[];const own=s.players[p],reserved=new Set(Object.entries(own).filter(([k,v])=>/Protected$|Reveals$/.test(k)&&Array.isArray(v)).flatMap(([,v])=>v)),ids=policyLook(s,p,n,own.deck.filter(x=>!reserved.has(x.uid)),api).map(x=>x.uid);(own.g35Protected??=[]).push(...ids);api.log(s,t.p,'reveal',card(t.source).name+'：'+ids.map(id=>card(own.deck.find(x=>x.uid===id)).name).join('・'),{cardId:t.source});return ids;}
 function order(s,t,ids,p=t.p,top=false){const next=task('g35_Order',p,t.source,{ids,ordered:[],top}),x=ids.length===1&&s.players[p].deck.find(x=>x.uid===ids[0]),mark=x?.g2301PowerJudge;if(!top&&mark){delete x.g2301PowerJudge;if(mark.serial===(x.zoneSerial||0)&&api.judgeEntry2301(s,p,x.uid,mark.won,[next]))return;}put(s,next);}
 function powerJudge(s,t){
  const first=reveal(s,t,1),second=reveal(s,t,1,1-t.p);
  const a=data(s,t).deck.find(x=>x.uid===first[0]),b=s.players[1-t.p].deck.find(x=>x.uid===second[0]);
  // A revealed card beats an unavailable reveal, and the ability's user wins ties (QA43489, QA47365).
  const power=x=>x?api.revealedPower(x,s):-Infinity;
  const won=power(a)>=power(b);
  for(const [p,ids,win]of[[t.p,first,won],[1-t.p,second,!won]]){
   const x=s.players[p].deck.find(x=>x.uid===ids[0]);if(!x)continue;
   api.judgeRevealed2301(s,p,x);
   if(card(x).g2301JudgeEntry)x.g2301PowerJudge={won:win,serial:x.zoneSerial||0};
  }
  return {first,second,a,won};
 }
 function deploy(s,t,origin,uid,more={}){give(s,t,[E('Put',{origin,target:uid,...more})]);}
 function execute(s,t,origin,uid,face=0,more={}){give(s,t,[C('executeCard',{origin,target:uid,face,...more})]);}
 function pickExecute(s,t,{origin='hand',ids,max=Infinity,colorsAny,filter={},optional=true,deployOnly=false,reason='カードの能力'}={}){const rows=data(s,t)[origin].filter(x=>!ids||ids.includes(x.uid));choice(s,{...t,exec:{origin,deployOnly,reason}},'実行するカードを選ぶ',[...rows.flatMap(x=>faces(card(x)).flatMap((c,face)=>(!deployOnly||face===0)&&cost(c)<=max&&(!colorsAny||colors(c).some(v=>colorsAny.includes(v)))&&api.matches(s,t.p,x,filter)&&api.canCast(s,t.p,c,origin)&&(c.type!=='creature'||api.canEnter(s,t.p,c,{origin,execution:!deployOnly}))&&(!deployOnly||canPut(s,t.p,x,origin,false))?[opt(c.name,{uid:x.uid,face},15+cost(c),x.cardId)]:[])),...(optional?[skip()]:[])]);}
 function run(s,t){if(t.op==='g35_BottomGroups1689'){
  const own=data(s,t),groups=t.groups.map(ids=>own.deck.filter(x=>ids.includes(x.uid)).map(x=>x.uid)).filter(ids=>ids.length);
  if(groups.length>1)choice(s,{...t,groups},'山札の下に置くまとまりの順番を選ぶ（上から）',groups.map((ids,i)=>opt(ids.length+'枚のまとまり（'+card(own.deck.find(x=>x.uid===ids[0])).name+'ほか）',i,0)));
  else{const ids=[...(t.ordered||[]),...groups.flat()],rows=ids.map(uid=>remove(own.deck,uid)).filter(Boolean);own.deck.push(...rows);api.deckCheck(s,t.p);}
  return true;
 }
 if(t.op==='g35_Order'){const own=data(s,t),ids=t.ids.filter(uid=>own.deck.some(x=>x.uid===uid));if(ids.length>1){choice(s,{...t,ids},t.top?'山札の上に置く順序を選ぶ':'山札の下に置く順序を選ぶ',ids.map(uid=>{const x=own.deck.find(x=>x.uid===uid);return opt(card(x).name,uid,0,x.cardId);}));}else{const rows=[...(t.ordered||[]),...ids].map(uid=>remove(own.deck,uid)).filter(Boolean);own.g35Protected=(own.g35Protected||[]).filter(uid=>!rows.some(x=>x.uid===uid));if(t.top)own.deck.unshift(...rows);else own.deck.push(...rows);api.deckCheck(s,t.p);}return true;}
 if(t.op==='g35_Fight'){const x=unit(s,t);if(x)target(s,t,'バトルする相手を選ぶ',creatures(s,1-t.p),t.optional);return true;}
 if(t.op!=='g35_Custom')return false;const own=data(s,t),opp=s.players[1-t.p],x=unit(s,t);switch(t.name){
 case'tapLock':{const selected=t.selected||[],rows=creatures(s,1-t.p).filter(x=>!selected.includes(x.uid));if(selected.length>=t.n||!rows.length)break;target(s,{...t,selected},'タップして次のターンのアンタップを止める相手を選ぶ',rows);break;}
 case'shieldForce':if(x&&own.shields.length)choice(s,t,'シールド・フォースのシールドを選ぶ',[...own.shields.map((y,i)=>opt('シールド'+(i+1),y.uid,10)),skip()]);break;
 case'galaxyAttack':give(s,t,[E('Draw',{n:1,optional:true}),C('galaxyShield')]);break;
 case'galaxyShield':choice(s,t,'手札に加えるシールドを選ぶ（S・トリガーなし）',[...own.shields.map((y,i)=>opt('シールド'+(i+1),y.uid,1)),skip()]);break;
 case'galaxyHand':choice(s,t,'手札からシールドに置くカードを選ぶ',[...own.hand.map(y=>opt(card(y).name,y.uid,5-cost(card(y)),y.cardId)),skip()]);break;
 case'galaxyFace':choice(s,t,'表向き・裏向きを選ぶ',[opt('裏向き',false,10),opt('表向き',true,5)]);break;
 case'punisher':pickExecute(s,t,{max:6,colorsAny:['光','水'],filter:{spell:true}});break;
 case'deadSword':if(jokerCount(s,t.p)>=4)give(s,t,[C('deadBottom',{owner:1-t.p,origin:'battle'}),C('deadBottom',{owner:1-t.p,origin:'mana'}),C('deadBottom',{owner:1-t.p,origin:'hand'}),E('Draw',{n:3})]);break;
 case'deadBottom':{const p=t.owner,rows=s.players[p][t.origin];if(rows.length)choice(s,{...t,p},'山札の下に置く自分の'+({battle:'場',mana:'マナ',hand:'手札'}[t.origin])+'を選ぶ',rows.map(y=>opt(card(y).name,y.uid,-cost(card(y)),y.cardId)));break;}
 case'mouja':give(s,t,[C('chooseShield',{owner:1-t.p,to:'grave'}),E('Target',{to:'grave'}),E('Discard',{n:1,random:true})]);break;
 case'chooseShield':{const p=t.owner??t.p;choice(s,t,'シールドを1つ選ぶ',s.players[p].shields.map((y,i)=>opt('シールド'+(i+1),y.uid,0)));break;}
 case'moujaLoot':api.draw(s,t.p,1);pending(s,t,'moujaDiscard');break;
 case'moujaDiscard':choice(s,t,'捨てる手札を1枚選ぶ',own.hand.map(y=>opt(card(y).name,y.uid,colors(card(y)).length>1?25:0,y.cardId)));break;
 case'brandDiscard':{const selected=t.selected||[];choice(s,{...t,selected},'捨てる手札を選ぶ（'+selected.length+'枚）',[...own.hand.filter(y=>!selected.includes(y.uid)).map(y=>opt(card(y).name,y.uid,creatures(s,1-t.p).filter(y=>api.power(y,false,s)<=6000).length>selected.length?5:-5,y.cardId)),opt('ここまでで確定',null,0)]);break;}
 case'joragonLoot':give(s,t,[E('Draw',{n:1}),E('Discard',{owner:'self',n:1})]);break;
 case'copyEntry':{const c=card(t.copy),entries=api.entryAbilities(s,t.p,t.copy,{source:t.source,uid:t.uid,incarnation:t.incarnation||0,jBig:t.jBig});if(entries.length&&c.g35Role!=='galaxy')choice(s,{...t,entries},c.name+'の登場時能力を1つ'+(t.g2267Required?'使う':'使う？'),[...entries.map((e,i)=>opt(e.label,i,15,t.copy)),...(t.g2267Required?[]:[skip()])]);break;}
 case'melaventureDelay':break;
 case'melaSweep':if(jokerCount(s,t.p)>=7)give(s,t,[E('Sweep',{filter:{creature:true,blocker:true}})]);break;
 case'slotPromo1702':{
  const ids=reveal(s,t,3);
  if(ids.length===3&&ids.every(uid=>j(card(own.deck.find(y=>y.uid===uid)))))pending(s,t,'slotPromoPick1702',{ids});
  else order(s,t,ids);
  break;
 }
 case'slotPromoPick1702':{
  const rows=own.deck.filter(y=>t.ids.includes(y.uid)&&card(y).type==='creature'&&canPut(s,t.p,y,'deck'));
  if(rows.length)choice(s,t,'公開したジョーカーズからクリーチャーを1体出す（任意）',[...rows.map(y=>opt(card(y).name,y.uid,20+cost(card(y)),y.cardId)),skip()]);
  else order(s,t,t.ids);
  break;
 }
 case'slotPromoRecover1702':{
  const deployed=own.battle.find(y=>y.uid===t.deployed),n=deployed?cost(effective(deployed,s)):t.deployedCost;
  const matches=own.deck.filter(y=>t.ids.includes(y.uid)&&faces(card(y)).some(c=>cost(c)===n)).map(y=>y.uid);
  if(matches.length)offer(s,t,'出したクリーチャーと同じコストのカードをすべて手札に加える？',{matches});
  else order(s,t,t.ids);
  break;
 }
 case'slot':{const ids=reveal(s,t,3);if(ids.length===3&&ids.every(uid=>j(card(own.deck.find(x=>x.uid===uid))))){pending(s,t,'slotPick',{ids});}else order(s,t,ids);break;}
 case'slotPick':{const rows=own.deck.filter(y=>t.ids.includes(y.uid)&&canPut(s,t.p,y,'deck'));choice(s,t,'公開したジョーカーズからクリーチャーを1体出す',rows.map(y=>opt(card(y).name,y.uid,20+cost(card(y)),y.cardId)));if(!rows.length)order(s,t,t.ids);break;}
 case'seven':{const ids=reveal(s,t,3,1-t.p);choice(s,{...t,ids},'公開したカードのコストを選ぶ',s.players[1-t.p].deck.filter(y=>ids.includes(y.uid)).map(y=>opt(card(y).name,y.uid,creatures(s,1-t.p).filter(x=>cost(card(x))===cost(card(y))).length*10,y.cardId)));break;}
 case'roadLock':if(jokerCount(s,t.p)>=5)choice(s,t,'唱えられなくする文明を選ぶ',['光','水','闇','火','自然'].map(v=>opt(v,v,opp.mana.filter(y=>colors(card(y)).includes(v)).length)));break;
 case'finalRemove':{if(jokerCount(s,t.p)<5)break;const colorsLeft=t.colorsLeft||['光','水','闇','火','自然'];if(!colorsLeft.length){if(t.chosen?.length){pending(s,{...t,p:1-t.p},'bottomBatch',{ids:opp.battle.filter(y=>t.chosen.includes(y.uid)).flatMap(y=>api.allLayers(y).map(y=>y.uid))});move(s,t.chosen.map(uid=>({player:1-t.p,uid,to:'deck',destroy:false})));}break;}const color=colorsLeft[0],chosen=t.chosen||[],rows=opp.battle.filter(y=>!chosen.includes(y.uid)&&colors(effective(y,s)).includes(color));if(rows.length)choice(s,{...t,colorsLeft,chosen},color+'の相手カードを山札の下へ',targetOptions(s,t.p,rows));else pending(s,t,'finalRemove',{colorsLeft:colorsLeft.slice(1),chosen});break;}
 case'maximum':target(s,t,'追加ブレイクを与える自分のクリーチャーを選ぶ',creatures(s,t.p));break;
 case'freedom':choice(s,t,'決断：あと'+t.left+'回選ぶ',[opt('コスト3以下のカードを山札の下へ',0,10),opt('自分の1体にプレイヤーへの攻撃を許可',1,5),opt('相手の1体の能力を無視',2,10)]);break;
 case'freedomBottom':choice(s,t,'山札の下に置くカードを選ぶ',[0,1].flatMap(p=>s.players[p].battle.flatMap(top=>api.allLayers(top).filter(y=>cost(card(y))<=3).map(y=>opt(card(y).name,{p,uid:y.uid},p===t.p?-10:10,y.cardId)))));break;
 case'freedomSpeed':target(s,t,'プレイヤーを攻撃できる自分の1体を選ぶ',creatures(s,t.p));break;
 case'freedomIgnore':target(s,t,'能力を無視する相手の1体を選ぶ',creatures(s,1-t.p));break;
 case'timeStop':if(s.extSpells?.some(f=>f.inst.uid===t.uid&&f.spell.superTriggerActive))for(const p of[0,1])for(const y of creatures(s,p))(y.g35NoAttack??=[]).push({turn:s.turn,controller:t.controller??t.p});break;
 case'gaigingReveal':offer(s,t,'山札の上を公開する？');break;
 case'gaigingTop':{const y=peek(s,t.p);if(!y)break;api.log(s,t.p,'reveal',card(y).name,{cardId:y.cardId});if(cost(card(y))<=4&&['creature','seed','gear','field','duelist','artifact'].includes(card(y).type)&&canPut(s,t.p,y,'deck'))choice(s,{...t,target:y.uid},'公開したエレメントを出す？',[opt('出す',true,15,y.cardId),opt('手札に加える',false,0)]);else zoneMove(s,t.p,'deck',y.uid,'hand',t);api.deckCheck(s,t.p);break;}
 case'graveAllMana':for(const y of [...own.grave])zoneMove(s,t.p,'grave',y.uid,'mana',{...t,tapped:true});break;
 case'souryu':choice(s,t,'マナから非進化を1体出す',own.mana.filter(y=>card(y).type==='creature'&&!card(y).evolution&&cost(card(y))<own.mana.length&&canPut(s,t.p,y,'mana')).map(y=>opt(card(y).name,y.uid,15+cost(card(y)),y.cardId)));break;
 case'souryuFight':{const y=own.battle.find(y=>y.uid===t.target);if(y&&colors(card(y)).some(v=>['火','自然'].includes(v)))put(s,task('g35_Fight',t.p,t.source,{uid:y.uid,optional:true}));break;}
 case'endWorld':{const selected=t.selected||[],view=policyLook(s,t.p,own.deck.length,own.deck,api);if(selected.length>=Math.min(3,view.length)){
  const incoming=own.deck.filter(y=>!selected.includes(y.uid));
  for(const y of incoming){
   remove(own.deck,y.uid);clear(y,'grave');
   own.g35Protected=(own.g35Protected||[]).filter(uid=>uid!==y.uid);
  }
  api.addZone(s,t.p,'grave',...incoming);
  if(!incoming.some(y=>own.deck.includes(y)))order(s,t,selected,t.p,true);
  break;
 }choice(s,{...t,selected},'山札に残す3枚を選ぶ（'+selected.length+'/3）',view.filter(y=>!selected.includes(y.uid)).map(y=>opt(card(y).name,y.uid,cost(card(y)),y.cardId)));break;}
 case'topShield':{if(!api.canAddShield(s,t.p))break;const y=api.takeTop(s,t.p);if(y){clear(y,'shields');api.addZone(s,t.p,'shields',y);api.notifyShieldAdded(s,t.p,y);}api.deckCheck(s,t.p);break;}
 case'containerRevive':{const y=own.grave.find(y=>y.uid===t.target);if(y)offer(s,t,'DARK MEMORY CONTAINERを墓地から出す？');break;}
 case'ulfeusCast':pickExecute(s,t,{colorsAny:['光','火'],filter:{spell:true}});break;
 case'mobiusWin':offer(s,t,'バトル勝利：シールドを1つブレイクする？');break;
 case'mobiusChosen':offer(s,t,'選ばれた時：相手のシールドを3つブレイクする？');break;
 case'barugaBurn':case'universeBurn':if(x&&x.under?.length)choice(s,t,'メテオバーンする下のカードを選ぶ',[...api.allLayers(x).slice(1).map(y=>opt(card(y).name,y.uid,10,y.cardId)),skip()]);break;
 case'charisma':{if(!x)break;const rows=creatures(s,1-t.p).filter(y=>api.power(y,false,s)<api.power(x,false,s));if(rows.length){const groups=[[],[]];for(const y of rows)for(const z of api.allLayers(y))groups[z.cardOwner??1-t.p].push(z.uid);move(s,rows.map(y=>({player:1-t.p,uid:y.uid,to:'deck',destroy:false,toOwnerDeck:true})));pending(s,t,'charismaBottom1898',{groups});}break;}
 case'charismaBottom1898':{
  // Shuffle the entire departing set, including every evolution base (Q&A 49077).
  for(const p of[0,1]){const ids=new Set(t.groups[p]),own=s.players[p],moved=own.deck.filter(y=>ids.has(y.uid));if(!moved.length)continue;own.deck=own.deck.filter(y=>!ids.has(y.uid));own.deck.push(...api.shuffled(moved,Math.floor(api.random(s)*4294967296)));}
  break;
 }
 case'vv':{const ids=reveal(s,t,5);pending(s,t,'vvPick',{ids,selected:[]});break;}
 case'vvPick':{const left=t.ids.filter(uid=>own.deck.some(y=>y.uid===uid));if(t.selected.length>=Math.min(2,t.ids.length)){for(const uid of t.selected)zoneMove(s,t.p,'deck',uid,'hand',t);const rest=left.filter(uid=>!t.selected.includes(uid));own.g35Protected=(own.g35Protected||[]).filter(uid=>!t.ids.includes(uid));if(x&&!api.handOnly1275(s,t.p))for(const uid of rest){const y=remove(own.deck,uid);if(!y)continue;if(api.deckShuffleActive1365(s)){api.addDeckZone1365(s,t.p,'seals',y);continue;}clear(y,'seals');y.faceDown=true;y.sealOf=x.uid;(own.seals??=[]).push(y);x.sealed=true;}api.deckCheck(s,t.p);break;}choice(s,t,'公開した5枚から手札に加える2枚を選ぶ',own.deck.filter(y=>t.ids.includes(y.uid)&&!t.selected.includes(y.uid)).map(y=>opt(card(y).name,y.uid,cost(card(y)),y.cardId)));break;}
 case'redmad':{const y=api.takeTop(s,t.p);if(y){const max=cost(card(y)),to=api.deckDestination1365(s,t.p,'mana',api.deckRedirect(s,t.p)?'grave':'mana');clear(y,to);api.addZone(s,t.p,to,y);if(to!=='deckBottom2430'&&!api.deckWasShuffled1365(s,y))give(s,t,[E('Target',{element:true,filter:{belowCost:max},to:'grave',optional:true})]);}api.deckCheck(s,t.p);break;}
 case'limone':choice(s,t,'破壊するクリーチャーを選ぶ',[opt('進化をすべて破壊',true,5),opt('非進化をすべて破壊',false,5)]);break;
 case'sinberosRecover':if(own.grave.some(y=>y.uid===t.target))offer(s,t,'シンベロスを墓地から手札へ戻す？');break;
 case'moonUnder':choice(s,t,'このタマシードを自分の進化・NEOの下に置く？',[...creatures(s,t.p).filter(y=>y.uid!==t.uid&&(card(y).neoEvolution||api.isEvolution(y))).map(y=>opt(card(y).name,y.uid,10,y.cardId)),skip()]);break;
 case'sealSelf':if(x)api.seal(s,t.p,[x.uid],t.n);break;
 case'skullUnseal':{const seal=own.seals.find(y=>y.sealOf===t.uid);if(seal)api.moveSeal(s,t.p,seal.uid,'grave');break;}
 case'skullOpen':if(x){give(s,t,[E('ExactMove',{owner:t.p,target:x.uid,to:'grave'}),S('grave',null,1,{creature:true,color:'闇'},{deploy:true})]);}break;
 case'alphaAttack':give(s,t,[E('Draw',{n:x?api.allLayers(x).length:0,optional:true}),S('hand',null,1,{race:'エンジェル・コマンド'},{deploy:true,optional:true})]);break;
 case'stellaUse':give(s,t,[E('Draw',{n:1,optional:true})]);for(const y of creatures(s,1-t.p))(y.g35NoAttack??=[]).push({turn:s.turn,controller:t.controller??t.p});(s.g35AttackStops??=[]).push({p:1-t.p,turn:s.turn,controller:t.controller??t.p});break;
 case'ppEnd':if(!opp.battle.some(y=>api.isCreature(s,y)&&y.tapped))offer(s,t,'山札から2枚マナに置き、マナ1枚を手札に戻す？');break;
 case'kira':if(t.left>0){const ids=reveal(s,t,1),other=reveal(s,t,1,1-t.p),y=own.deck.find(y=>ids.includes(y.uid)),z=opp.deck.find(y=>other.includes(y.uid));if(y&&z){const won=cost(card(y))>=cost(card(z));order(s,t,other,1-t.p);pending(s,t,'kiraAfter',{target:y.uid,won,left:t.left-1});}else{order(s,t,ids);order(s,t,other,1-t.p);}}break;
 case'kiraAfter':{const y=own.deck.find(y=>y.uid===t.target);if(y&&t.won&&api.canCast(s,t.p,card(y),'deck')){pending(s,t,'kira',{left:t.left});if(card(y).type==='creature')deploy(s,t,'deck',y.uid);else execute(s,t,'deck',y.uid);}else{if(y)order(s,t,[y.uid]);pending(s,t,'kira',{left:t.left});}break;}
 case'hulcusEntry':{const y=own.battle.find(y=>y.uid===t.target);if(!y||creatures(s,t.p).some(z=>z.uid!==y.uid&&cost(card(z))===cost(card(y))))break;give(s,t,[C('hulcusLock'),E('Draw',{n:1})]);break;}
 case'hulcusLock':target(s,t,'次の自分のターンまで攻撃・ブロックを止める相手を選ぶ',creatures(s,1-t.p));break;
 case'shuramaru':offer(s,t,'パワー・ガチンコ・ジャッジする？');break;
 case'shuraJudge':{const {first,second,a,won}=powerJudge(s,t);order(s,t,second,1-t.p);if(won&&a&&card(a).type==='creature')choice(s,{...t,target:a.uid},'勝ったクリーチャーを無料で召喚する？',[opt('召喚する',true,20,a.cardId),skip()]);else order(s,t,first);break;}
 case'yukime2108':{
  const {first,second,won}=powerJudge(s,t);
  if(!won)give(s,t,[E('ExactMove',{owner:t.p,target:t.uid,targetIncarnation:t.incarnation||0,to:'grave'})]);
  order(s,t,second,1-t.p);order(s,t,first);break;
 }
 case'startPowerJudge':offer(s,t,'パワー・ガチンコ・ジャッジする？');break;
 case'repeatPowerJudge':{
  const {first,second,won}=powerJudge(s,t);
  if(won)pending(s,t,'continuePowerJudge',{wins:t.wins+1});
  else pending(s,t,'powerJudgeReward');
  order(s,t,second,1-t.p);
  order(s,t,first);
  break;
 }
 case'continuePowerJudge':offer(s,t,'パワー・ガチンコ・ジャッジを続ける？（'+t.wins+'勝）',
  {score:creatures(s,1-t.p).filter(y=>!y.sealed).length+opp.shields.length>t.wins?10:-5});break;
 case'powerJudgeReward':give(s,t,Array.from({length:t.wins},()=>E('OpponentBury921',{to:'mana'})));break;
 case'majin':{const ids=reveal(s,t,3);choice(s,{...t,ids},'山札の上3枚から手札またはマナへ',own.deck.filter(y=>ids.includes(y.uid)).flatMap(y=>['hand','mana'].map(to=>opt(card(y).name+'を'+(to==='hand'?'手札':'マナ')+'へ',{uid:y.uid,to},to==='mana'?10:cost(card(y)),y.cardId))));break;}
 case'quasar':{const ids=reveal(s,t,5);pending(s,t,'quasarPick',{ids,step:0});break;}
 case'quasarPick':{const to=['shields','hand','mana','grave','under'][t.step],ys=own.deck.filter(y=>t.ids.includes(y.uid));if(to&&ys.length)choice(s,t,({shields:'シールド',hand:'手札',mana:'マナ',grave:'墓地',under:'このクリーチャーの下'}[to])+'に置く1枚を選ぶ',ys.map(y=>opt(card(y).name,y.uid,to==='hand'?cost(card(y)):5,y.cardId)));break;}
 case'quasarLeave':pending(s,t,'quasarGrave',{selected:[]});break;
 case'quasarGrave':choice(s,t,'山札に戻す墓地のカードを選ぶ',[...own.grave.filter(y=>!t.selected.includes(y.uid)).map(y=>opt(card(y).name,y.uid,3,y.cardId)),opt('確定してシャッフル',null,0)]);break;
 case'isekai':target(s,t,'破壊するクリーチャーを選ぶ',[...creatures(s,0),...creatures(s,1)]);break;
 case'isekaiReveal':{const p=t.owner,other=s.players[p],ids=[];for(const y of other.deck){ids.push(y.uid);if(card(y).type==='creature'&&cost(card(y))<t.max){pending(s,{...t,p},'isekaiFinish',{target:y.uid});deploy(s,{...t,p},'deck',y.uid);return true;}}api.shuffleLibrary(s,p);break;}
 case'isekaiFinish':api.shuffleLibrary(s,t.p);break;
 case'rebirth':target(s,t,'破壊する自分のクリーチャーを選ぶ',creatures(s,t.p),true);break;
 case'rebirthPut':if(!own.grave.some(y=>y.uid===t.sacrifice))break;give(s,t,[S('hand',null,1,{creature:true,max:own.mana.length},{deploy:true})]);break;
 case'worldEntry':{
  const bases=x?api.allLayers(x).length-1:0;
  if(bases>=3)give(s,t,[E('Discard',{n:opp.hand.length})]);
  if(bases>=5)(s.g35ZeroMana??=[]).push({p:1-t.p,who:t.p,turns:own.turns,
   refs:opp.mana.map(y=>({uid:y.uid,serial:y.zoneSerial||0}))});
  break;
 }
 case'worldAttack':choice(s,t,'破壊するエレメントの文明を選ぶ',['光','水','闇','火','自然'].map(v=>opt(v,v,opp.battle.filter(y=>colors(effective(y,s)).includes(v)).length*10)));break;
 case'graveName':{if(!opp.hand.length)break;const y=opp.hand[Math.floor(api.random(s)*opp.hand.length)];api.discardSelected(s,1-t.p,[y.uid],t.source,t.p);give(s,t,[E('Mill',{n:cost(card(y)),optional:true})]);break;}
 case'graveNameRevive':give(s,t,[S('grave',null,1,{creature:true,max:(x?cost(effective(x,s)):t.max)-1},{deploy:true,optional:true,grant:{entryPlayerAttack:true},delayed:'deck'})]);break;
 case'iwashin':give(s,t,[E('Offer',{defs:[E('Draw',{n:1}),E('Discard',{owner:'self',n:1})]})]);break;
 case'deferredReturn':{
  const player=t.targetPlayer??t.p;
  const y=s.players[player].extra.find(y=>y.uid===t.target&&(t.serial===undefined||(y.zoneSerial||0)===t.serial));
  if(t.targetPlayer===undefined)s.g35Deferred=(s.g35Deferred||[]).filter(r=>r.uid!==t.target);
  if(y)deploy(s,{...t,p:player},'extra',y.uid);
  break;
 }
 case'untapMana':{const selected=t.selected||[],ys=own.mana.filter(y=>!selected.includes(y.uid)&&api.canUntapMana(s,y));if(selected.length>=t.n||!ys.length)break;choice(s,{...t,selected},'アンタップするマナを選ぶ（'+selected.length+'/'+t.n+'）',ys.map(y=>opt(card(y).name,y.uid,y.tapped?10:0,y.cardId)));break;}
 case'scorpionAttack':give(s,t,[E('Ramp',{n:1}),S('mana',null,1,{max:own.mana.length+1,creatureOrSeed:true},{deploy:true,optional:true})]);break;
 case'stackEach1805':stackEach1805(s,t);break;
 case'fumi2389':{const owner=1-t.p,rows=creatures(s,owner).filter(y=>!y.sealed&&!y.faceDown);if(rows.length<2)break;const options=targetOptions(s,t.p,rows.filter(y=>y.uid!==t.host));if(options.length)choice(s,{...t,owner},t.host?'下に置く相手のクリーチャーを選ぶ':'重ねる先の相手のクリーチャーを選ぶ',options);break;}
 case'sixfall':{const rows=creatures(s,t.owner);if(rows.length<2)break;target(s,{...t,p:t.owner,controller:t.p,stage:t.stage||0},t.stage?'その下に置くクリーチャーを選ぶ':'下にカードを重ねるクリーチャーを選ぶ',rows.filter(y=>y.uid!==t.host),true);break;}
 case'alternative':alternative(s,t);break;
 case'fujiEnd':alternative(s,{...t,role:'fuji',selected:[]});break;
 case'gerachoSwap':choice(s,t,'Jクライム8：墓地のジョーカーズと入れ替える？',[...own.grave.filter(y=>j(card(y))&&card(y).type==='creature'&&cost(card(y))<=8&&canPut(s,t.p,y,'grave')).map(y=>opt(card(y).name,y.uid,10+cost(card(y)),y.cardId)),skip()]);break;
 case'noop':break;
 case'executeCard':{const y=own[t.origin]?.find(y=>y.uid===t.target),c=y&&faces(card(y))[t.face||0];if(!c||!api.canCast(s,t.p,c,t.origin))break;if(c.type==='spell'){own.g35Protected=(own.g35Protected||[]).filter(uid=>uid!==y.uid);cast(s,t.p,y.uid,true,null,t.face||0,null,t.origin);}else give(s,t,[E('Put',{origin:t.origin,target:y.uid,face:t.face||0,execution:true})]);break;}
 case'finishAlt':{const y=own.hand.find(y=>y.uid===t.target);if(y){if(t.role==='fuji')deploy(s,t,'hand',y.uid);else if(api.canPay(s,t.p,{...card(y),cost:t.payment,printedCost:card(y).cost}))cast(s,t.p,y.uid,false,null,0,{cost:t.payment,printedCost:card(y).cost},'hand');}break;}
 case'gerachoFinish':{if(!own.grave.some(y=>y.uid===t.oldUid))break;const y=policyRemove(s,t.p,'grave',t.target,api);if(y){enter(s,t.p,y,null,{origin:'grave',execution:false});if(t.attack)afterEntry(s,t.p,y,task('g35_Custom',t.p,t.source,{name:'gerachoResume432',uid:y.uid,incarnation:y.incarnation||0,attack:t.attack}),put);}break;}
 case'gerachoResume432':{const y=unit(s,t);if(y)s.attack={...t.attack,attacker:y.uid};break;}
 case'nefer':{const y=peek(s,t.p);if(y){api.log(s,t.p,'reveal',card(y).name,{cardId:y.cardId});if(j(card(y)))choice(s,{...t,target:y.uid},'ジョーカーズを手札に加える？',[opt('加える',true,10,y.cardId),skip()]);}break;}
 case'hyperBolshackTop':{const y=peek(s,t.p);if(!y)break;const c=card(y),publicLook=api.lookPublic(s,t.p),allowed=c.type==='creature'&&cost(c)<=5&&canPut(s,t.p,y,'deck');(own.g34Protected??=[]).push(y.uid);api.log(s,t.p,publicLook?'reveal':'look',card(t.source).name+'：山札の一番上を確認'+(publicLook?'：'+c.name:''),{cardId:t.source});choice(s,{...t,name:'hyperBolshackPut',top:y.uid},'山札の一番上を確認：コスト5以下のクリーチャーを出す？',[...(allowed?[opt(c.name+'を出す',true,25+cost(c),c.id)]:[]),opt(allowed?'出さずに山札の上に戻す':c.name+'：出せないため山札の上に戻す',false,0,c.id)]);break;}
 case'hyperBolshackUntap':if(creatures(s,t.p).filter(y=>y.tapped).length>=5){const xs=creatures(s,t.p).filter(y=>y.tapped&&api.canUntap(y));const changed=xs.filter(y=>api.untap(s,t.p,y,{notify:false}));for(const y of changed)api.notifyUntapped(s,t.p,y);api.log(s,t.p,'untap',card(t.source).name+'：自分のクリーチャーをすべてアンタップ',{cardId:t.source});}break;
 case'terminal':if(!s.g7TerminalUsed?.[t.p])offer(s,t,'ファイナル・エンド（終極宣言）を使う？',{score:creatures(s,t.p).filter(y=>effective(y,s).blocker).length>=12||own.hand.some(y=>api.matches(s,t.p,y,{creature:true,blocker:true})&&canPut(s,t.p,y,'hand'))?30:-5});break;
 case'terminalCount':{const n=creatures(s,t.p).filter(y=>effective(y,s).blocker).length;api.log(s,t.p,'ability',card(t.source).name+'：ブロッカー'+n+'体'+(n>=12?'。追加ターンの条件を達成':'（追加ターンには12体必要）'),{cardId:t.source});if(n>=12)pending(s,t,'extraTurn');break;}
 case'extraTurn':if(api.canAddTurn(s,t.p))queueExtraTurn(s,t.p,{source:t.source});break;
 case'infinity':if(x){api.shuffleLibrary(s,t.p);const ids=reveal(s,t,own.battle.filter(y=>['creature','seed','gear','field','duelist','artifact'].includes(effective(y,s).type)).length);pending(s,t,'infinityPick',{ids});}break;
 case'infinityPick':pickExecute(s,t,{origin:'deck',ids:t.ids,optional:true});break;
 case'untapOther':target(s,t,'アンタップする自分の他のクリーチャーを選ぶ',creatures(s,t.p).filter(y=>y.uid!==t.uid),false);break;
 case'miraFinal':for(const y of creatures(s,1-t.p))api.tap(s,1-t.p,y);give(s,t,[E('Draw',{n:creatures(s,1-t.p).filter(y=>y.tapped).length,optional:true})]);break;
 case'bottomBatch':{
  const ids=t.ids.filter(uid=>own.deck.some(y=>y.uid===uid));
  if(t.g1689PaymentGroups?.length)put(s,task('g35_BottomGroups1689',t.p,t.source,{groups:[ids,...t.g1689PaymentGroups],ordered:[]}));
  order(s,t,ids);break;
 }
 case'masterBreak':{const ids=t.uids.filter(uid=>s.players[t.defender].shields.some(y=>y.uid===uid));if(!ids.length){s.breakContext=null;break;}give(s,t,[E('Target',{to:'grave'}),C('masterCommit',{...t,uids:ids})]);break;}
 case'masterCommit':{s.breakContext={...t.context,g35Prepared:true};api.interruptBreak(s,t.defender,[t.uids[0]],task('g35_Custom',t.p,t.source,{...t,name:'masterBreak',uids:t.uids.slice(1)}));break;}
 case'chief':choice(s,t,'ジョット・首魁・ジョラゴンの効果を選ぶ',[opt('コスト5以下のジョーカーズを手札から出す',0,20),...(!card(t.source).copyOf?[opt('Jビッグ1：他のジョーカーズの登場時能力を使う',1,10)]:[])]);break;
 case'big1':target(s,t,'登場時能力を使う他のジョーカーズを選ぶ',own.battle.filter(y=>y.uid!==t.uid&&!y.sealed&&!y.faceDown&&!api.ignored(s,y)&&j(effective(y,s))));break;
 case'chiefBase':choice(s,t,'ジョーカーズまたはレクスターズに重ねて召喚する',api.evolutionBases(s,t.p,card(t.source)).map(y=>opt(card(y).name,y.uid,10,y.cardId)));break;
 case'jazzy':choice(s,t,'墓地から手札に戻すクリーチャーを選ぶ',own.grave.filter(y=>card(y).type==='creature').map(y=>opt(card(y).name,y.uid,cost(card(y)),y.cardId)));break;
 default:throw Error('未実装の15画像効果：'+t.name);
 }return true;}
 function chosen(s,t,v){if(t.op==='g35_BottomGroups1689'){
  const ids=t.groups[v],group=data(s,t).deck.filter(x=>ids.includes(x.uid)).map(x=>x.uid);
  put(s,{...t,groups:t.groups.filter((_,i)=>i!==v),ordered:[...(t.ordered||[]),...group]});return true;
 }
 if(t.op==='g35_Order'){pendingOrder(s,t,v);return true;}if(t.op==='g35_Fight'){const x=unit(s,t),y=s.players[1-t.p].battle.find(y=>y.uid===v);if(x&&y)api.battle(s,t.p,x,1-t.p,y);return true;}if(t.op!=='g35_Custom')return false;const own=data(s,t),opp=s.players[1-t.p],x=unit(s,t);switch(t.name){
 case'tapLock':{const y=opp.battle.find(y=>y.uid===v);if(y){api.tap(s,1-t.p,y);(y.tapLocks??=[]).push({who:1-t.p,afterTurns:opp.turns+1});}pending(s,t,'tapLock',{selected:[...t.selected,v]});break;}
 case'shieldForce':if(x&&v)x.g35ShieldForce=v;break;
 case'galaxyShield':if(v)api.moveShield(s,t.p,v,'hand',{noST:true});pending(s,t,'galaxyHand');break;
 case'galaxyHand':if(v)pending(s,t,'galaxyFace',{target:v});break;
 case'galaxyFace':{if(!api.canAddShield(s,t.p))break;const y=remove(own.hand,t.target);if(y){clear(y,'shields');y.faceUp=v;api.addZone(s,t.p,'shields',y);api.notifyShieldAdded(s,t.p,y);}break;}
 case'punisher':case'ulfeusCast':if(v)execute(s,t,t.exec.origin,v.uid,v.face);else if(t.name==='punisher')api.draw(s,t.p,1);break;
 case'deadBottom':zoneMove(s,t.p,t.origin,v,'deck',t);break;
 case'chooseShield':api.moveShield(s,t.owner??t.p,v,t.to||'grave');break;
 case'moujaDiscard':{const y=own.hand.find(y=>y.uid===v),multi=y&&colors(card(y)).length>1;api.discardSelected(s,t.p,[v],t.source,t.p);if(multi&&x)api.untap(s,t.p,x);break;}
 case'brandDiscard':if(v)pending(s,t,'brandDiscard',{selected:[...t.selected,v]});else{api.discardSelected(s,t.p,t.selected,t.source,t.p);give(s,t,t.selected.map(()=>E('Target',{filter:{maxPower:6000},to:'grave'})));}break;
 case'copyEntry':if(v!==null&&v!==undefined&&t.entries[v])api.resolveEntry(s,t.entries[v]);break;
 case'slotPromoPick1702':{
  const y=v&&own.deck.find(y=>y.uid===v&&t.ids.includes(y.uid));
  if(y){
   own.g35Protected=(own.g35Protected||[]).filter(uid=>uid!==v);
   pending(s,t,'slotPromoRecover1702',{ids:t.ids.filter(uid=>uid!==v),deployed:v,deployedCost:cost(card(y))});
   deploy(s,t,'deck',v);
  }else order(s,t,t.ids);
  break;
 }
 case'slotPromoRecover1702':
  if(v)for(const uid of t.matches)zoneMove(s,t.p,'deck',uid,'hand',t);
  order(s,t,t.ids);
  break;
 case'slotPick':if(v){order(s,t,t.ids.filter(uid=>uid!==v));deploy(s,t,'deck',v,{grant:{entryPlayerAttack:true}});}break;
 case'seven':{const y=opp.deck.find(y=>y.uid===v);if(y){const n=cost(card(y)),xs=creatures(s,1-t.p).filter(y=>cost(card(y))===n),ids=[...t.ids,...xs.flatMap(y=>api.allLayers(y).map(y=>y.uid))];move(s,xs.map(y=>({player:1-t.p,uid:y.uid,to:'deck',destroy:false})),{kind:'g1689SevenBottom',player:1-t.p,source:t.source,ids});}break;}
 case'roadLock':(s.g35SpellLocks??=[]).push({p:1-t.p,turn:s.turn,color:v});break;
 case'finalRemove':pending(s,t,'finalRemove',{colorsLeft:t.colorsLeft.slice(1),chosen:[...t.chosen,v]});break;
 case'maximum':{const y=own.battle.find(y=>y.uid===v);if(y){(y.g35Maximum??=[]).push({turn:s.turn,n:creatures(s,t.p).length});}break;}
 case'freedom':if(t.left>1)pending(s,t,'freedom',{left:t.left-1});give(s,t,[C(['freedomBottom','freedomSpeed','freedomIgnore'][v])]);break;
 case'freedomBottom':if(v)api.moveBattleCard(s,v.p,v.uid,'deck');break;
 case'freedomSpeed':{const y=own.battle.find(y=>y.uid===v);if(y)(y.g34Grants??=[]).push({turn:s.turn,entryPlayerAttack:true});break;}
 case'freedomIgnore':{const y=opp.battle.find(y=>y.uid===v);if(y)y.g35Ignored=s.turn;break;}
 case'gaigingReveal':if(v)pending(s,t,'gaigingTop');break;
 case'gaigingTop':if(v)deploy(s,t,'deck',t.target);else zoneMove(s,t.p,'deck',t.target,'hand',t);break;
 case'souryu':if(v){pending(s,t,'souryuFight',{target:v});deploy(s,t,'mana',v);}break;
 case'endWorld':pending(s,t,'endWorld',{selected:[...t.selected,v]});break;
 case'containerRevive':if(v)deploy(s,t,'grave',t.target);break;
 case'mobiusWin':if(v&&opp.shields.length)api.breakShields(s,1-t.p,opp.shields.slice(0,1).map(y=>y.uid));break;
 case'mobiusChosen':if(v&&opp.shields.length)api.breakShields(s,1-t.p,opp.shields.slice(0,3).map(y=>y.uid));break;
 case'barugaBurn':case'universeBurn':if(v&&x){const y=api.allLayers(x).slice(1).find(y=>y.uid===v),last=api.allLayers(x).length===2;api.moveBattleCard(s,t.p,v,'grave');if(t.name==='universeBurn'&&last&&y&&own.grave.some(z=>z.uid===y.uid)&&race(api.zoneCard(s,t.p,y,'grave'),'フェニックス'))api.finish(s,t.p,'究極銀河ユニバースの最後のフェニックスをメテオバーン');else if(t.name==='barugaBurn')give(s,t,[S('mana',null,1,{creature:true,max:own.mana.length-1},{deploy:true})]);}break;
 case'vvPick':pending(s,t,'vvPick',{selected:[...t.selected,v]});break;
 case'limone':move(s,[0,1].flatMap(p=>creatures(s,p).filter(y=>api.isEvolution(y)===v).map(y=>({player:p,uid:y.uid,to:'grave'}))));break;
 case'sinberosRecover':if(v)zoneMove(s,t.p,'grave',t.target,'hand',t);break;
 case'moonUnder':if(v){const y=own.battle.find(y=>y.uid===v),seed=own.battle.find(y=>y.uid===t.uid);if(y&&seed){remove(own.battle,seed.uid);(y.under??=[]).push(seed);}}break;
 case'ppEnd':if(v)give(s,t,[E('Ramp',{n:2}),S('mana','hand',1)]);break;
 case'hulcusLock':if(v){(s.extLimits??=[]).push({kind:'attack',uid:v,player:1-t.p,who:t.p,expires:'start'},{kind:'block',uid:v,player:1-t.p,who:t.p,expires:'start'});}break;
 case'shuramaru':if(v)pending(s,t,'shuraJudge');break;
 case'continuePowerJudge':pending(s,t,v?'repeatPowerJudge':'powerJudgeReward');break;
 case'startPowerJudge':if(v){
  const {first,second,won}=powerJudge(s,t);
  if(won)give(s,t,t.defs);
  order(s,t,second,1-t.p);
  order(s,t,first);
 }break;
 case'shuraJudge':if(v){give(s,t,[E('Put',{origin:'deck',target:t.target,execution:true}),E('ExactMove',{owner:t.p,target:t.uid,to:'hand'})]);}else order(s,t,[t.target]);break;
 case'majin':if(v){zoneMove(s,t.p,'deck',v.uid,v.to,t);order(s,t,t.ids.filter(uid=>uid!==v.uid));}break;
 case'quasarPick':{const to=['shields','hand','mana','grave','under'][t.step];zoneMove(s,t.p,'deck',v,to,t);pending(s,t,'quasarPick',{ids:t.ids.filter(id=>id!==v),step:t.step+1});break;}
 case'quasarGrave':if(v)pending(s,t,'quasarGrave',{selected:[...t.selected,v]});else{const xs=t.selected.map(uid=>policyRemove(s,t.p,'grave',uid,api)).filter(Boolean);for(const y of xs)clear(y,'deck');api.shuffleLibrary(s,t.p,xs);}break;
 case'isekai':if(v){const p=s.players.findIndex(own=>own.battle.some(y=>y.uid===v)),y=s.players[p].battle.find(y=>y.uid===v);if(y){pending(s,t,'isekaiReveal',{owner:p,max:cost(card(y))});move(s,[{player:p,uid:v,to:'grave'}]);}}break;
 case'rebirth':if(v){pending(s,t,'rebirthPut',{sacrifice:v});move(s,[{player:t.p,uid:v,to:'grave'}]);}break;
 case'worldAttack':move(s,opp.battle.filter(y=>colors(effective(y,s)).includes(v)).map(y=>({player:1-t.p,uid:y.uid,to:'grave'})));break;
 case'untapMana':{const y=own.mana.find(y=>y.uid===v);if(y&&api.canUntapMana(s,y))y.tapped=false;pending(s,t,'untapMana',{selected:[...t.selected,v]});break;}
 case'stackEach1805':{
  if(t.stackStage==='godHost'){pending(s,t,'stackEach1805',{g2420HostParts:{...t.g2420HostParts,[t.pairIndex]:v}});}
  else if(t.stackStage==='order'){
   const orders=[...(t.orders||[])];orders[t.pairIndex]=[...(orders[t.pairIndex]||[]),v];pending(s,t,'stackEach1805',{orders});
  }else if(!v)pending(s,t,'stackEach1805',{ownerIndex:(t.ownerIndex??0)+1,host:null});
  else{
   const y=s.players[t.owner].battle.find(x=>x.uid===v),ref=y&&{uid:y.uid,incarnation:y.incarnation||0};
   if(!ref)break;
   if(!t.host)pending(s,t,'stackEach1805',{host:ref});
   else pending(s,t,'stackEach1805',{pairs:[...(t.pairs||[]),{owner:t.owner,host:t.host,victim:ref}],host:null,ownerIndex:(t.ownerIndex??0)+1});
  }
  break;
 }
 case'fumi2389':if(v){if(!t.host)pending(s,t,'fumi2389',{host:v,stage:1});else{const board=s.players[t.owner].battle;stackSixfall1352(s,t,board.find(y=>y.uid===t.host),board.find(y=>y.uid===v));}}break;
 case'sixfall':if(v){if(!t.host)pending(s,t,'sixfall',{host:v,stage:1});else{const board=s.players[t.owner].battle;stackSixfall1352(s,t,board.find(y=>y.uid===t.host),board.find(y=>y.uid===v));}}break;
 case'sixfallOrder1352':{
  const board=s.players[t.owner].battle;
  stackSixfall1352(s,t,board.find(y=>y.uid===t.host),board.find(y=>y.uid===t.victim),[...t.ordered,v]);
  break;
 }
 case'alternative':case'fujiEnd':alternativeChosen(s,t,v);break;
 case'gerachoSwap':if(v&&x){const attack=s.attack?structuredClone(s.attack):null,oldUid=x.uid,y=own.grave.find(y=>y.uid===v);if(y&&api.canLeave(s,t.p,x)){pending(s,t,'gerachoFinish',{target:v,oldUid,attack});move(s,[{player:t.p,uid:x.uid,to:'grave',destroy:false}]);}}break;
 case'nefer':if(v)zoneMove(s,t.p,'deck',t.target,'hand',t);break;
 case'hyperBolshackPut':give(s,t,[...(v?[E('Put',{origin:'deck',target:t.top,delayed:'grave'})]:[]),E('Order',{ids:[t.top],rest:'top',ordered:[]})]);break;
 case'terminal':if(v&&!s.g7TerminalUsed?.[t.p]){(s.g7TerminalUsed??=[false,false])[t.p]=true;api.log(s,t.p,'ability',card(t.source).name+'：ファイナル・エンド（終極宣言）を使用',{cardId:t.source});give(s,t,[S('hand',null,'all',{creature:true,blocker:true},{deploy:true,optional:true,title:'ファイナル・エンド：手札から出すブロッカーを好きな数選ぶ',after:[C('terminalCount')]})]);}break;
 case'infinityPick':order(s,t,t.ids.filter(uid=>uid!==v?.uid));if(v)execute(s,t,'deck',v.uid,v.face);break;
 case'untapOther':{const y=own.battle.find(y=>y.uid===v);if(y)api.untap(s,t.p,y);break;}
 case'chief':if(v===0)give(s,t,[S('hand',null,1,{race:'ジョーカーズ',max:5},{deploy:true})]);else pending(s,t,'big1');break;
 case'big1':{const y=own.battle.find(y=>y.uid===v);if(y&&!y.sealed&&!api.ignored(s,y))pending(s,t,'copyEntry',{copy:y.cardId,jBig:true});break;}
 case'chiefBase':cast(s,t.p,t.uid,false,v);break;
 case'jazzy':{const y=own.grave.find(y=>y.uid===v);if(y){const n=cost(card(y));zoneMove(s,t.p,'grave',v,'hand',t);give(s,t,[E('Target',{filter:{max:n},to:'grave'})]);}break;}
 default:throw Error('未実装の15画像選択：'+t.name);
 }return true;}
 function pendingOrder(s,t,v){put(s,{...t,ids:t.ids.filter(uid=>uid!==v),ordered:[...(t.ordered||[]),v]});}
 function altPayable(s,p,c,r,ids=null){const own=s.players[p],rows=r==='joragon'?creatures(s,p).filter(y=>j(card(y))&&api.canLeave(s,p,y)&&(!ids||ids.includes(y.uid))):['hand','mana'].flatMap(z=>own[z].filter(y=>y.cardId!==c.id&&(!ids||ids.includes(y.uid))));const virtual=r==='joragon'?{...s,players:s.players.map((a,i)=>i===p?{...a,battle:a.battle.filter(y=>!rows.includes(y))}:a)}:s;return api.canPay(virtual,p,{...c,cost:Math.max(1,cost(c)-rows.length),printedCost:c.cost});}
 function alternative(s,t){const own=data(s,t),c=card(t.source),selected=t.selected||[];if(t.role==='chief'){pending(s,t,'chiefBase');return;}if(t.role==='alpha'){give(s,t,[E('Put',{origin:'hand',target:t.uid,execution:true,payment:{cost:5,civilizations:['光','水','自然'],fixedPayment:true}})]);return;}const rows=t.role==='tree'?['hand','mana'].flatMap(origin=>own[origin].filter(y=>y.uid!==t.uid&&!selected.includes(y.uid)).map(y=>({y,origin}))):creatures(s,t.p).filter(y=>j(effective(y,s))&&api.canLeave(s,t.p,y)&&!selected.includes(y.uid)).map(y=>({y,origin:'battle'}));choice(s,{...t,name:'alternative',selected,rows:t.rows||[]},t.role==='tree'?'召喚後に墓地へ置く手札・マナを選ぶ':t.role==='fuji'?'合計コスト7以上のジョーカーズを手札へ戻す':'戻してコストを減らすジョーカーズを選ぶ',[...rows.map(({y,origin})=>opt(card(y).name,{uid:y.uid,origin},t.role==='fuji'?3:1,y.cardId)),...((t.role==='fuji'?(t.rows||[]).reduce((n,r)=>n+r.cost,0)>=7:altPayable(s,t.p,c,t.role,selected))?[opt('確定する',null,0)]:[]),opt('やめる','cancel',-50)]);}
 function alternativeChosen(s,t,v){if(v==='cancel')return;if(v){pending(s,t,'alternative',{selected:[...t.selected,v.uid],rows:[...t.rows,{...v,cost:cost(card(data(s,t)[v.origin].find(y=>y.uid===v.uid)))}]});return;}const own=data(s,t),x=own.hand.find(y=>y.uid===t.uid);if(!x)return;if(t.role==='fuji'){if(t.rows.reduce((n,r)=>n+r.cost,0)<7)return;give(s,t,[C('finishAlt',{role:'fuji',target:t.uid})]);move(s,t.rows.map(r=>({player:t.p,uid:r.uid,to:'hand',destroy:false})));}else if(t.role==='joragon'){give(s,t,[C('finishAlt',{role:t.role,target:t.uid,payment:Math.max(1,cost(card(x))-t.rows.length)})]);move(s,t.rows.map(r=>({player:t.p,uid:r.uid,to:'hand',destroy:false})));}else{const n=Math.max(1,cost(card(x))-t.rows.length);x.g35TreeSelected=t.rows;cast(s,t.p,x.uid,false,null,0,{cost:n,printedCost:card(x).cost},'hand');}}
 const event=(p,x,name,more={})=>({player:p,uid:x.uid,source:x.cardId,effect:'extended',task:task('g35_Custom',p,x.cardId,{name,uid:x.uid,incarnation:x.incarnation||0,...more})});
 const lockAttack=(s,p,y,who)=>{(y.g35NoAttack??=[]).push({who,turns:s.players[who].turns,controller:who});};
 const hooks={
 inherit(s,base,x){for(const k of['g35Ignored','g35NoAttack','g35Maximum','g35DrawOnBottom'])if(base[k]!==undefined)x[k]=structuredClone(base[k]);},
 decorate(s,p,x,c){if(!s||p<0||c.type!=='creature')return c;const d={},own=s.players[p],r=c.g35Role;let bonus=0;if(active(s,p,'ruru').length)d.blocker=true;if(active(s,p,'jazzy').some(y=>api.isEvolution(y)))Object.assign(d,{speedAttacker:true,unblockable:true});if(active(s,p,'kira').length)d.speedAttacker=true;if(cost(c)<=5&&active(s,p,'hyperBolshack').length)d.speedAttacker=true;if(race(c,'ファイアー・バード')&&active(s,p,'valkyrie').length)d.speedAttacker=true;if(race(c,'ドラゴン')&&active(s,p,'valkyrie').length)d.blocker=true;if(j(c)&&active(s,p,'roadJohnny').some(y=>y.uid!==x.uid))bonus+=4000*active(s,p,'roadJohnny').filter(y=>y.uid!==x.uid).length;if(own.hand.length<=1){const brands=active(s,p,'brand').filter(y=>y.uid!==x.uid);if(brands.length){bonus+=4000*brands.length;d.poweredBreaker=true;}}if(soul(s,x,'heel')){d.poweredBreaker=true;if(used(s,'g35GraveLeft',x))bonus+=3000;}if(active(s,p,'dogiHyper').some(y=>y.hyperActive))d.speedAttacker=true;if(hasRole(c,'hyperJohnny')&&jokerCount(s,p)>=5)d.unblockable=true;const max=(x.g35Maximum||[]).filter(g=>g.turn===s.turn);if(max.length)d.extraBreak=(c.extraBreak||0)+max.reduce((n,g)=>n+g.n,0);if(bonus)d.power=Number(c.power)+bonus;return Object.keys(d).length?{...c,...d}:c;},
 discount(s,p,c){let n=0;if(c.type==='creature'){if(active(s,1-p,'alphaLion').length)n-=5*active(s,1-p,'alphaLion').length;if(c.g35Role==='chief'&&c.g27BaseUid)n+=2;if(c.g35Role==='ruru')n+=2*creatures(s,p).filter(y=>angel(effective(y,s))).length;if(c.g35Role==='roadJohnny')n+=jokerCount(s,p);if(c.g35Role==='finalJohnny')n+=2*new Set(s.players[1-p].mana.flatMap(y=>api.manaColors(card(y),s,1-p))).size;if(c.g35Role==='flameDance'&&jokerCount(s,p)>=4)n+=3;if(cost(c)>=6)n+=active(s,p,'girl').length;if(j(c))n+=active(s,p,'man').length;}return n;},
 allowedCast(s,p,c){if(c.type!=='spell')return true;if(active(s,1-p,'alphaLion').length||active(s,1-p,'alpha').length&&!colors(c).includes('光'))return false;if((s.g35SpellLocks||[]).some(l=>l.p===p&&l.turn===s.turn&&colors(c).includes(l.color)))return false;const a=s.attack&&s.players[1-p].battle.find(x=>x.uid===s.attack.attacker);return !(a&&(a.g35Maximum||[]).some(g=>g.turn===s.turn));},
 canLeave(s,p,x){if(card(x.cardId).g35Role==='skull'&&(s.players[p].seals||[]).some(y=>y.sealOf===x.uid))return false;return !active(s,p,'galaxy').some(y=>s.players[p].shields.some(root=>api.shieldCards(root).some(z=>z.uid===y.g35ShieldForce)));},
 canAttack(s,p,x){return !(s.g35AttackStops||[]).some(l=>l.p===p&&l.turn===s.turn&&!api.ignoresOpponentAttack2701?.(s,p,x,l.controller??1-p))&&!(x.g35NoAttack||[]).some(l=>!api.ignoresOpponentAttack2701?.(s,p,x,l.controller??l.g566Controller??l.who??p)&&(l.g566SpellCost===undefined||!api.spellIgnored(s,{type:'spell',cost:l.g566SpellCost})&&!(l.g566Controller!==p&&creatures(s,p).some(y=>effective(y,s).ignoreAttackLocks)))&&(l.turn===s.turn||l.who!==undefined&&s.players[l.who].turns<=l.turns));},
 canAttackTarget(s,a,b){return !(soul(s,b,'sixfall')&&cost(effective(a,s))<cost(effective(b,s)));},
 targetable(s,p,owner,x){if(p===owner||!soul(s,x,'sixfall'))return true;const id=s.g35ChoosingSource||s.resolvingSpell?.source||s.extSpells?.at(-1)?.spell?.id,spell=s.extSpells?.findLast(f=>f.spell.id===id)?.spell,source=spell||(id&&card(id));return !source||cost(source)>=cost(effective(x,s));},
 noLose(s,p){return (s.g35BakuNoLose||[]).some(r=>r.p===p&&r.turn===s.turn)||s.players[p].deck.length<=5&&active(s,p,'rose').length>0&&!(s.attack?.player===1-p&&s.attack.target==='player'&&!s.players[p].shields.length);},
 shieldTrigger(s,p,x,c){return c.g35Role==='bakus'&&creatures(s,1-p).length>=3||c.g35Role==='intrusion'&&s.players[p].grave.filter(y=>colors(card(y)).includes('闇')&&['creature','seed'].includes(card(y).type)).length>=2;},
 entry(s,p,y,o){const c=card(y),r=c.g35Role,stopped=o.selfMuted||api.selfStopped(s,p);if(y.g35TreeSelected){for(const row of y.g35TreeSelected)zoneMove(s,p,row.origin,row.uid,'grave',{p});delete y.g35TreeSelected;}if(api.isCreature(s,y)){for(const w of active(s,1-p,'mira'))lockAttack(s,p,y,1-p);if(!o.allEntryMuted&&!api.selfStopped(s,p)){for(const w of active(s,p,'girl'))if(cost(c)>=6&&(w.uid!==y.uid||!o.selfMuted))queue(s,p,w,[E('Target',{element:true,filter:{max:3},to:'deck'})]);for(const w of active(s,p,'hulcus'))if(w.uid!==y.uid||!o.selfMuted)on(s,p,w,'hulcusEntry',{target:y.uid});}if(demon(c))for(const z of s.players[p].grave.filter(z=>card(z).g35Role==='sinberos'))on(s,p,z,'sinberosRecover',{target:z.uid});}if(r==='mira'&&o.revolution&&!stopped&&!s.finalUsed?.[p]){(s.finalUsed??=[false,false])[p]=true;(s.finalHistory??=[false,false])[p]=true;on(s,p,y,'miraFinal');}},
 attack(s,p,x){if(api.selfStopped(s,p)||api.ignored(s,x))return;const abilityRoles=roles(effective(x,s));for(const r of abilityRoles){const defs={hyperBolshack:[C('hyperBolshackTop')],galaxy:[C('galaxyAttack')],joragon:[C('joragonLoot')],melaventure:[C('melaSweep')],finalJohnny:[E('Offer',{defs:[C('finalRemove')]})],gaiging:[C('gaigingReveal')],venom:[E('Mill',{owner:1-p,n:1})],baruga:[C('barugaBurn')],universe:[C('universeBurn')],alpha:[C('alphaAttack')],world:[C('worldAttack')],scorpion:[C('scorpionAttack')],geracho:[C('gerachoSwap')],chief:[C('chief')],bakus:[E('Offer',{defs:[C('untapOther')]})]}[r];if(defs)queue(s,p,x,defs);}for(let i=0;i<soul(s,x,'graveName');i++)queue(s,p,x,[C('graveNameRevive',{max:cost(effective(x,s))})]);if(colors(effective(x,s)).length>1)for(const w of active(s,p,'dogiHyper').filter(w=>w.hyperActive))queue(s,p,w,[S('mana',null,1,{creature:true,max:cost(effective(x,s))-1},{deploy:true,optional:true})]);for(const r of abilityRoles)if(r==='mobius'&&x.hyperActive)queue(s,p,x,[C('untapOther')]);},
 attackEnd(s,a,x){for(const w of active(s,a.player,'hyperBolshack').filter(y=>y.hyperActive))on(s,a.player,w,'hyperBolshackUntap');if(!x)return;for(const r of roles(effective(x,s))){if(r==='mouja')on(s,a.player,x,'moujaLoot');if(r==='katsu')queue(s,a.player,x,[E('Look',{n:3,stages:[{to:'hand',n:1,filter:{creature:true},optional:true}]})]);if(r==='hyperJohnny'&&jokerCount(s,a.player)>=5&&!creatures(s,1-a.player).length&&!s.players[1-a.player].shields.length)api.finish(s,a.player,'ジョーカーズの勝利','win',null,{uid:x.uid,incarnation:x.incarnation||0});}},
 untapped(s,p,x){for(const w of active(s,1-p,'mira'))lockAttack(s,p,x,1-p);},
 spellCast(s,p,c){for(const w of active(s,p,'leo'))queue(s,p,w,[E('Draw',{n:1,optional:true})]);execution(s,p);},
 played(s,p,c,x,origin,permit){if(c.type!=='spell')execution(s,p);if(permit?.startsWith('g35:'))(s.g35Permits??={})[permit]=s.turn;},
 discarded(s,t,x,actual){if(actual&&j(card(x)))for(const w of active(s,t.p,'joragon'))on(s,t.p,w,'copyEntry',{copy:x.cardId});},
 graveAdded(s,p,all){for(const x of all)if(card(x).g35Role==='iwashin')on(s,p,x,'iwashin');for(const w of active(s,1-p,'venom'))if(!used(s,'g35FirstGrave',w)){mark(s,'g35FirstGrave',w);queue(s,1-p,w,[E('Draw',{n:1,optional:true})]);}},
 graveDeparted(s,before,after){for(const p of[0,1])if(before[p].some(uid=>!after[p].includes(uid)))for(const x of s.players[p].battle)if(soul(s,x,'heel')&&!used(s,'g35GraveLeft',x)){mark(s,'g35GraveLeft',x);queue(s,p,x,[E('Draw',{n:1,optional:true})]);}},
 shieldAdded(s,p){for(const x of s.players[p].grave.filter(x=>card(x).g35Role==='container'))on(s,p,x,'containerRevive',{target:x.uid});},
 block(s,p,x){if(hasRole(effective(x,s),'galaxy'))on(s,p,x,'galaxyAttack');},
 unsealed(s,p,uid){const x=s.players[p].battle.find(x=>x.uid===uid);if(!x||(s.players[p].seals||[]).some(y=>y.sealOf===uid))return;if(card(x).g35Role==='vv')queue(s,p,x,[C('extraTurn')]);if(card(x.cardId).g35Role==='skull')on(s,p,x,'skullOpen');},
 battleWins(s,p,w){const x=s.players[p].battle.find(x=>x.uid===w.uid);return x&&hasRole(effective(x,s),'mobius')?[event(p,x,'mobiusWin')]:[];},
 snapshot(s){return{fuji:[0,1].map(p=>active(s,p,'fuji').map(x=>({...x}))),limone:[0,1].map(p=>active(s,p,'limone').map(x=>({...x}))),roles:[0,1].map(p=>s.players[p].battle.map(x=>({uid:x.uid,c:effective(x,s)})))};},
 leaving(s,p,x,snapshot,to,destroy){const c=snapshot?.roles?.[p]?.find(y=>y.uid===x.uid)?.c||effective(x,s),r=c.g35Role;if(j(c))for(const w of snapshot?.fuji?.[p]||active(s,p,'fuji'))if(w.uid!==x.uid&&!used(s,'g35Fuji',w)){mark(s,'g35Fuji',w);on(s,p,w,'copyEntry',{copy:x.cardId});}for(const r of roles(c)){if(r==='bakus'&&to==='mana')(s.g35BakuNoLose??=[]).push({p,turn:s.turn});if(r==='quasar')on(s,p,x,'quasarLeave');if(r==='venom'&&to==='grave'&&destroy)queue(s,p,x,[E('Offer',{defs:[E('Put',{origin:'grave',target:x.uid,tapped:true})]})]);}if(to==='deck'&&x.g35DrawOnBottom)queue(s,x.g35DrawOnBottom?.g1704Controller??p,x,[E('Draw',{n:1})]);if(to==='grave'&&destroy)for(const w of snapshot?.limone?.[1-p]||active(s,1-p,'limone'))if(!used(s,'g35Limone',w)){mark(s,'g35Limone',w);queue(s,1-p,w,[E('Discard',{n:2})]);}},
 turnStart(s,p){const out=[];for(const x of active(s,p,'lastJudge'))if(!s.g7TerminalUsed?.[p])out.push(event(p,x,'terminal'));for(const x of active(s,p,'shuramaru'))out.push(event(p,x,'shuramaru'));for(const x of s.players[p].battle.filter(x=>card(x.cardId).g35Role==='skull'))out.push(event(p,x,'skullUnseal'));if(s.g35Deferred?.length){
  const due=s.g35Deferred.filter(r=>r.p===p);
  s.g35Deferred=s.g35Deferred.filter(r=>r.p!==p);
  // The controller of the delayed ability orders it; the affected player puts the card into battle (QA 48915).
  for(const r of due){
   const y=s.players[p].extra.find(x=>x.uid===r.uid&&(r.serial===undefined||(x.zoneSerial||0)===r.serial));
   if(y)out.push({...event(r.controller??1-p,{uid:r.uid,cardId:r.source??r.cardId},'deferredReturn',{
    target:r.uid,targetPlayer:p,serial:r.serial
   }),label:card(r.cardId).name+'を超次元ゾーンから出す'});
  }
 }return out;},
 end(s){const out=[];for(const p of[0,1]){if(s.active===p){for(const r of['punisher','infinity'])for(const x of active(s,p,r))out.push(event(p,x,r==='infinity'?'infinity':'punisher'));for(const x of s.players[p].hand.filter(x=>card(x).g35Role==='fuji'))out.push(event(p,x,'fujiEnd'));if(active(s,p,'ruru').length)for(const x of creatures(s,p))out.push({...event(p,x,'noop'),task:task('g34_Untap',p,x.cardId,{uid:x.uid,incarnation:x.incarnation||0})});}else for(const x of s.players[p].battle)if(soul(s,x,'pp'))out.push(event(p,x,'ppEnd'));}return out;},
 expire(s,when,p){if(when==='start')s.g35ZeroMana=(s.g35ZeroMana||[]).filter(l=>l.who!==p||s.players[p].turns<l.turns);},
 lossOptions(s,p){return active(s,p,'bakus').filter(x=>api.canLeave(s,p,x,{destroy:false})).map(x=>opt(card(x).name+'をかわりにマナへ置く',{kind:'g35Baku',uid:x.uid},50,x.cardId));},
 zonePermits396(s,p,x,c,origin){return zonePermits396(s,p,x,origin).filter(r=>r.role==='moon'||c.type==='creature').map(r=>r.permit||'g35:'+r.role+':'+key(r.w));},
 mainActions(s,p){const own=s.players[p],out=[];for(const x of own.hand){const c=card(x),r=c.g35Role;if(!api.canCast(s,p,c,'hand')||c.type==='creature'&&!api.canEnter(s,p,c,{origin:'hand',execution:true}))continue;if(r==='chief'&&api.evolutionBases(s,p,c).length&&api.canPay(s,p,{...c,g27BaseUid:api.evolutionBases(s,p,c)[0].uid}))out.push({kind:'play',alternative:'fifteenPhoto',uid:x.uid,cardId:c.id,role:r,label:c.name+'をNEO進化として召喚する（2軽減）'});const z=r==='alphaLion'&&creatures(s,p).filter(y=>angel(effective(y,s))).length>=5||r==='maximum'&&jokerCount(s,p)>=11||r==='freedom'&&jokerCount(s,p)>=7||r==='nyary'&&creatures(s,p).some(y=>colors(effective(y,s)).length===0)||r==='crossfire'&&own.grave.filter(y=>card(y).type==='creature').length>=6&&!own.battle.some(y=>card(y).name===c.name);if(z&&(!c.evolution||api.evolutionBases(s,p,c).length))out.push({kind:'play',uid:x.uid,cardId:c.id,cost:0,freeSummon:'G・ゼロ',label:c.name+'をG・ゼロで使う'});if(['joragon','tree'].includes(r)&&altPayable(s,p,c,r)&&!creatures(s,1-p).some(y=>effective(y,s).noCostReduction)||r==='alpha'&&own.mana.filter(y=>angel(card(y))).length>=3&&api.canPay(s,p,{cost:5,civilizations:['光','水','自然'],fixedPayment:true}))out.push({kind:'play',alternative:'fifteenPhoto',uid:x.uid,cardId:c.id,role:r,label:c.name+'の代替コストを選ぶ'});}
 for(const origin of['mana','grave'])for(const x of own[origin]){
  for(const row of zonePermits396(s,p,x,origin))for(const [face,c] of faces(card(x)).entries()){
   const payment={...c,summonOrigin:origin,executionUid:x.uid};
   if((row.role!=='moon'&&c.type!=='creature')||!api.canCast(s,p,c,origin))continue;
   if(c.type==='creature'&&(!api.canEnter(s,p,c,{origin,execution:true})||c.evolution&&!api.evolutionBases(s,p,c).length))continue;
   if(!row.free&&!api.canPay(s,p,payment))continue;
   out.push({kind:'play',uid:x.uid,cardId:x.cardId,face,origin,manaPermit:row.permit||'g35:'+row.role+':'+key(row.w),...(row.free?{freeSummon:'ディスタス召喚'}:{}),cost:row.free?0:api.summonCost(s,p,payment),label:card(x).name+'を'+(origin==='mana'?'マナ':'墓地')+'から使う'});
  }
 }
 return out;},
 replacementOptions(s,p,c,origin,manaCount=s.players[p].mana.length){const rows=[];if(c.type!=='creature'&&!race(c,'ドラゴン'))return rows;for(const x of s.players[1-p].battle){if(api.ignored(s,x))continue;for(const r of roles(effective(x,s))){const to=r==='solemnis'&&race(c,'ドラゴン')?'grave':c.type!=='creature'?null:['king1985','kingPs1985'].includes(r)&&!x.sealed&&!x.faceDown&&colors(c).length<=1&&(r==='king1985'||s.g1985KingPs?.[p]!==s.turn)?'grave':r==='van'&&/コマンド|ドラゴン/.test(c.race)?'grave':r==='pp'&&cost(c)>manaCount?'mana':r==='zoro'&&s.active===p&&origin!=='extra'?'extra':r==='baby'&&s.active===p&&jokerCount(s,1-p)>=3&&cost(c)>manaCount?'deck':null;if(to)rows.push({source:x.cardId,owner:1-p,to,g35Role:r,g35Uid:x.uid,...(['solemnis','king1985','kingPs1985'].includes(r)?{toOwnerGrave:true}:{})});}}return rows;},
 replaced(s,e,r){if(r.g35Role==='kingPs1985'&&(e.options.origin||'hand')!=='grave'&&s.players.some(p=>p.grave.some(x=>x.uid===e.inst.uid)))(s.g1985KingPs??={})[e.p]=s.turn;if(r.g35Role==='zoro')(s.g35Deferred??=[]).push({
  p:e.p,uid:e.inst.uid,cardId:e.inst.cardId,serial:e.inst.zoneSerial||0,controller:r.owner,source:r.source
 });if(r.g35Role==='baby')move(s,[{player:r.owner,uid:r.g35Uid,to:'deck',destroy:false}]);},
 selected(s,p,a,d){const value=a.kind==='extended'?d?.choices?.[a.choice]?.value:null,ids=new Set([...(a.targets||[]).map(t=>t.uid),...(['effect','fight','dragonTap'].includes(a.kind)?[a.target||a.uid]:[]),...(typeof value==='string'?[value]:value?.uid?[value.uid]:[])]);for(const x of s.players[1-p].battle)if(ids.has(x.uid)){const r=effective(x,s).g35Role;if(r==='gaiging')on(s,1-p,x,'extraTurn');if(r==='mobius'&&x.hyperActive)on(s,1-p,x,'mobiusChosen');}},
 beforeBreak(s,defender,uids){const ctx=s.breakContext,x=ctx&&s.players[ctx.player].battle.find(x=>x.uid===ctx.sourceUid);if(!ctx||ctx.g35Prepared||!x||!(hasRole(effective(x,s),'hyperJohnny')||effective(x,s).g1983MasterBreaker)||x.entered!==s.turn||defender===ctx.player)return false;ctx.g35Prepared=true;put(s,task('g35_Custom',ctx.player,x.cardId,{name:'masterBreak',uid:x.uid,incarnation:x.incarnation||0,defender,uids:[...uids],context:structuredClone(ctx)}));return true;},
 };
 function zonePermits396(s,p,x,origin){const own=s.players[p],permits=[];if(origin==='mana'){for(const w of s.active===p?own.battle:[])for(const permit of graveSoulPermits(s,w,'akane'))permits.push({w,role:'akane',permit});for(const w of active(s,p,'ben'))if(!usedPermit(s,w,'ben'))permits.push({w,role:'ben',free:!effective(w,s).g2735PaidManaSummon&&race(card(x),'ディスタス')});for(const w of own.battle)if(soul(s,w,'moon')&&demon(card(x)))permits.push({w,role:'moon'});}else for(const w of own.battle)for(const permit of graveSoulPermits(s,w))permits.push({w,role:'tebulk',permit});return permits;}
 // Each inherited soul is a separate ability. Bind usage to both host and physical layer.
 function graveSoulPermits(s,x,role='tebulk'){
  if(role==='akane'&&(x.sealed||x.faceDown||!api.isCreature(s,x)))return[];
  if(api.ignored(s,x))return[];
  const base='g35:'+role+':'+key(x),layers=api.allLayers(x).filter(y=>card(y).g35Role===role),legacy=role==='tebulk'&&card(x).g35Role!=='tebulk'&&s.g35Permits?.[base]===s.turn;
  // Pre-fix saves recorded only one shared use: retain it for the first inherited ability.
  return layers.flatMap((y,i)=>{const permit=y.uid===x.uid?base:base+':soul:'+key(y);return s.g35Permits?.[permit]===s.turn||legacy&&i===0?[]:[permit];});
 }
 function graveSummonSources(s,p){return s.players[p].battle.flatMap(x=>{const layers=api.allLayers(x).filter(y=>card(y.cardId).g35Role==='tebulk');return layers.length?[{uid:x.uid,cardId:x.cardId,total:layers.length,inherited:layers.filter(y=>y.uid!==x.uid).length,remaining:graveSoulPermits(s,x).length,ignored:api.ignored(s,x)}]:[];});}
 function usedPermit(s,x,r){return s.g35Permits?.['g35:'+r+':'+key(x)]===s.turn;}
 function execution(s,p){for(const x of active(s,1-p,'stella'))on(s,1-p,x,'stellaUse');}
 return{...hooks,run,chosen,graveSummonSources,alternative:(s,p,a)=>pending(s,{p,source:a.cardId,uid:a.uid,role:a.role,selected:[],rows:[]},'alternative')};
}
