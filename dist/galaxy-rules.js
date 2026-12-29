import {policyRemove,policyTake} from './champion-zone-policy.js';
// No.22: serializable continuations and permissions for the Galaxy list.
// A replacement's prompt and its completion log must agree.
const entryDestination=to=>({
 deck:'山札の下へ',deckBottom2430:'山札の下へ',deckShuffle1365:'山札に戻してシャッフル',
 deckStay2421:'山札にとどめる',mana:'マナへ',hand:'手札へ',extra:'超次元ゾーンへ',
 untap1619:'アンタップして出す',grave:'墓地へ'
})[to]??'移動先を変更';

export function createGalaxyRules(api){
 const {card,faces,cost,colors,effective,power,creatures,put,task,choice,opt,skip,remove,clear,move,cast,draw,log,targetOptions}=api;
 const key=x=>x.uid+'@'+(x.incarnation||0),snow=c=>String(c.race).includes('スノーフェアリー');
 const blocked=(s,p)=>creatures(s,1-p).some(x=>effective(x,s).noCostReduction);
 const reducers=(s,p,c)=>snow(c)&&!blocked(s,p)?creatures(s,p).filter(x=>effective(x,s).snowDiscount&&(s.g22UsedDiscount||{})[key(x)]!==s.turn):[];
 const chosenReducers=(s,p,c)=>reducers(s,p,c).filter(x=>!c.snowReducers||c.snowReducers.includes(key(x)));
 const manaAuthorities=(s,p)=>creatures(s,p).filter(x=>effective(x,s).manaOnce&&(s.g22UsedMana||{})[key(x)]!==s.turn);
 const effect=(s,p,source,op,more={})=>api.enqueue(s,p,{source,effect:'extended',task:task(op,p,source,more)});
 const discardSequence=(s,t,n,follow,optional=false)=>{const id=String(s.g22Serial=(s.g22Serial||0)+1);(s.g22Discards??={})[id]=[];put(s,task('discard',t.p,t.source,{causedBy:t.p,n,optional,galaxyKey:id}),task(follow,t.p,t.source,{key:id}));};
 function shuffleGrave(s,t,owner){
  const eligible=t.creaturesThenDraw?s.players[owner].grave.filter(x=>faces(api.zoneCard(s,owner,x,'grave')).some(c=>c.type==='creature')):null;
  if(eligible&&!eligible.length)return;
  const all=eligible?eligible.map(x=>policyRemove(s,owner,'grave',x.uid,api)).filter(Boolean):policyTake(s,owner,'grave',api);
  for(const x of all)clear(x,'deck');
  if(t.creaturesThenDraw&&all.length)put(s,task('draw',owner,t.source,{n:all.length}));
  api.shuffleLibrary(s,owner,all,t.source);
  log(s,t.p,'shuffleGrave',(t.owner==='self'?'自分':'選んだプレイヤー')+
   (eligible?'の墓地のクリーチャーを':'の墓地を')+'山札に戻してシャッフルする',{cardId:t.source});
 }
 function run(s,t){if(!t.op.startsWith('g22'))return false;const own=s.players[t.p],opp=s.players[1-t.p];switch(t.op){
  case'g22Blaze':put(s,task('discard',t.p,t.source,{causedBy:t.p,n:1}),task('draw',t.p,t.source,{n:1}));break;
  case'g22Master':put(s,{...t,op:'g22MasterDiscard'});if(own.mana.some(x=>api.manaColors(card(x),s,t.p).includes('火')))draw(s,t.p,1);break;
  case'g22MasterDiscard':discardSequence(s,t,own.hand.length,'g22AfterMaster',true);break;
  case'g22AfterMaster':{const n=s.g22Discards[t.key].length;delete s.g22Discards[t.key];put(s,...Array.from({length:n},()=>task('destroyPower',t.p,t.source,{max:6000})));break;}
  case'g22UntapMana':{const list=own.mana.filter(x=>x.tapped&&api.canUntapMana(s,x)&&!t.selected.includes(x.uid));if(t.selected.length===2||!list.length){for(const uid of t.selected){const x=own.mana.find(x=>x.uid===uid);if(x&&api.canUntapMana(s,x))x.tapped=false;}break;}choice(s,t,'アンタップするマナを2枚まで選ぶ',[...list.map(x=>opt(card(x).name,x.uid,10,card(x).id)),opt('ここまでで確定',null,0)]);break;}
  case'g22FairySpell':discardSequence(s,t,1,'g22AfterFairy');break;
  case'g22AfterFairy':{const ids=s.g22Discards[t.key];delete s.g22Discards[t.key];put(s,task('destroyPower',t.p,t.source,{max:6000}),...(ids.some(id=>faces(card(id)).some(snow))?[task('destroyPower',t.p,t.source,{max:6000})]:[]));break;}
  case'g22Shuffle':if(t.owner==='self'){shuffleGrave(s,t,t.p);break;}choice(s,t,'山札に戻してシャッフルする墓地を選ぶ',[opt('自分の墓地',t.p,own.deck.length<8?30:5),opt('相手の墓地',1-t.p,opp.grave.length),...(t.optional?[opt('選ばない',null,0)]:[])]);break;
  case'g22ManaPermit':choice(s,t,'このターン、マナから召喚できるクリーチャーを選ぶ',own.mana.filter(x=>card(x).type==='creature').map(x=>opt(card(x).name,x.uid,cost(card(x)),card(x).id)));break;
  case'g22Speed':if(own.mana.some(x=>api.manaColors(card(x),s,t.p).includes('火')))choice(s,t,'スピードアタッカーを与える他のクリーチャーを選ぶ',creatures(s,t.p).filter(x=>x.uid!==t.uid).map(x=>opt(card(x).name,x.uid,x.entered===s.turn?20:0,x.cardId)));break;
  case'g22BounceEnd':{const x=own.battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===t.incarnation);if(x)move(s,[{player:t.p,uid:x.uid,to:'hand'}]);break;}
  case'g22ManaSwap2603':api.beginManaExchange753(s,{...t.exchange,g2603SwapDeclined:t.g2603SwapDeclined},t.baseUid);break;
  case'g22Swap2603':choice(s,t,'入れ替えを登場の置換で失敗させる？',[...t.choices.map((x,i)=>opt(card(x.source).name+'の置換を適用する',i,15,x.source)),opt('適用しない',null,0)]);break;
  case'g22Replace':{const e=t.entryUid?s.g22Entries?.find(e=>e.inst.uid===t.entryUid):s.g22Entry;if(!e)break;choice(s,t,'バトルゾーンに出ることを置き換える効果を選ぶ',[...e.choices.map((x,i)=>opt(card(x.source).name+'：'+entryDestination(x.to),i,x.to==='grave'?5:10,x.source)),...(e.choices.every(x=>x.g2603Key)?[opt('適用しない',null,0)]:[])]);break;}
  default:throw Error('未実装のギャラクシー効果：'+t.op);
 }return true;}
 function chosen(s,t,value){if(!t.op.startsWith('g22'))return false;const own=s.players[t.p];switch(t.op){
  case'g22UntapMana':if(value)put(s,{...t,selected:[...t.selected,value]});else for(const uid of t.selected){const x=own.mana.find(x=>x.uid===uid);if(x&&api.canUntapMana(s,x))x.tapped=false;}break;
  case'g22Shuffle':if(value!==null)shuffleGrave(s,t,value);break;
  case'g22ManaPermit':{const x=own.mana.find(x=>x.uid===value);if(x)x.g22ManaAllowed=s.turn;break;}
  case'g22Speed':{const x=own.battle.find(x=>x.uid===value);if(x)x.gospelSpeed=s.turn;break;}
  case'g22Replace':if(value===null)declineEntry2603(s,t.entryUid);else applyReplacement(s,value,t.entryUid);break;
  case'g22Swap2603':if(value===null)put(s,{...t.resume,g2603SwapDeclined:[...(t.resume.g2603SwapDeclined||[]),...t.choices.map(x=>x.g2603Key)]});else log(s,t.entryPlayer,'swapFailed',card(t.choices[value].source).name+'の登場置換を選んだため入れ替えは実行されない',{cardId:t.source});break;
  default:throw Error('未実装のギャラクシー選択：'+t.op);
 }return true;}
 // QA45461: a conditional consequence of alternative payment does not start with an entry trigger.
 function gaiaEntryText(c){
  // Separate O-drive entries include innate effects (Fall Crawler); Zetsu has none until paid (QA49404).
  if(c.g2312SeparateODrive)return !!c.g34Tasks?.length;
  // QA46861: the printed reminder for Super Soul Raid starts with a creature entry.
  if(c.g27Raid)return true;
  const trigger=/このクリーチャー(?:が|を)(?:バトルゾーンに)?出(?:た|した)(?:時|とき)/;
  const text=c.text||'';
  return c.g568Alt?.entry?text.split('\n').some(line=>trigger.exec(line)?.index===0):trigger.test(text);
 }
 function replacementOptions(s,p,c,origin,execution=true,manaCount=s.players[p].mana.length,paidMana=false,libraryOwner=p){const list=[...api.fifteen.replacementOptions(s,p,c,origin,manaCount)];if(origin!=='hand'&&['creature','seed','field','weapon','fortress','gear','aura','artifact','duelist'].includes(c.type))for(const owner of[0,1])for(const x of creatures(s,owner))if(!x.sealed&&!x.faceDown&&effective(x,s).g2353Alice)list.push({source:x.cardId,owner,to:'hand',toOwnerHand:true});if(api.wouldEnterCreature(s,p,c)&&!String(c.race).includes('ドラゴン'))for(const owner of[0,1])for(const x of creatures(s,owner))if(effective(x,s).dragonOnlyEntry)list.push({source:x.cardId,owner,to:'grave'});if(origin==='deck')list.push(...api.deckStaySources2690(s,libraryOwner));if(origin==='deck')for(const owner of[0,1])for(const x of s.players[owner].battle)if(effective(x,s).deckRedirect)list.push({source:x.cardId,owner,to:'grave'});else if(effective(x,s).g1365DeckShuffle)list.push({source:x.cardId,owner,to:'deckShuffle1365'});else if(effective(x,s).g2430DeckBottom&&(!effective(x,s).g2430DeckBottom.opponentsOnly||owner!==p)&&(!effective(x,s).g2430DeckBottom.zones||effective(x,s).g2430DeckBottom.zones.includes('battle')))list.push({source:x.cardId,owner,to:'deckBottom2430'});for(const x of creatures(s,1-p)){const d=effective(x,s);if(d.g2353Glassa&&s.active===p&&execution===false&&api.wouldEnterCreature(s,p,c))list.push({source:x.cardId,owner:1-p,to:'extra',toOwnerExtra:true});if(d.g2227NoManaEntry&&s.active===p&&!paidMana&&api.wouldEnterCreature(s,p,c))list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.g40Brella&&origin!=='hand'&&api.wouldEnterCreature(s,p,c)&&cost(c)<=4)list.push({source:x.cardId,owner:1-p,to:'grave'});if(d.g38Ritsui&&api.wouldEnterCreature(s,p,c)&&(s.players[p].enteredThisTurn||0)>=2)list.push({source:x.cardId,owner:1-p,to:'mana'});
  if(d.g1147ThirdEntryToGrave&&api.wouldEnterCreature(s,p,c)&&(s.players[p].enteredThisTurn||0)>=2)
   list.push({source:x.cardId,owner:1-p,to:'grave',toOwnerGrave:true});
  if(d.g2290EntryMana&&api.wouldEnterCreature(s,p,c))list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.g38Bell&&origin!=='hand'&&api.wouldEnterCreature(s,p,c)&&(d.g898BellMax===undefined||cost(c)<=d.g898BellMax))list.push({source:x.cardId,owner:1-p,to:'hand'});if(d.g34Role==='quake'&&c.type==='creature'&&(!execution||c.g34FreeCast))list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.gaiaEntry&&c.type==='creature'&&gaiaEntryText(c))list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.noNonsummonEntry&&s.active===p&&c.type==='creature'&&execution===false)list.push({source:x.cardId,owner:1-p,to:'grave'});if(d.g1693TappedEntryGrave&&!x.sealed&&!x.faceDown&&!api.ignored(s,x)&&s.active===1-p&&x.tapped&&api.wouldEnterCreature(s,p,c))list.push({source:x.cardId,owner:1-p,to:'grave',toOwnerGrave:true});if(d.magnum&&s.active===1-p&&c.type==='creature')list.push({source:x.cardId,owner:1-p,to:'grave'});if(d.g2187Gaia&&c.type==='creature'&&s.players[1-p].mana.length>manaCount)list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.tokoshie&&origin!=='hand')list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.caddy&&s.active===p&&c.type==='creature'&&cost(c)>manaCount)list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.g26Queen&&c.type==='creature'&&cost(c)>manaCount)list.push({source:x.cardId,owner:1-p,to:'mana'});if(d.segare&&!(api.extremeProtected(s,1-p)&&api.effectActor(s)===p)&&c.type==='creature'&&cost(c)>manaCount)list.push({source:x.cardId,owner:1-p,to:'mana',segare:x.uid});}if(c.type==='creature'&&execution===false)for(const x of s.players[1-p].shields.flatMap(api.shieldCards))if(x.faceUp&&card(x).g26Hustle)list.push({source:x.cardId,owner:1-p,to:'mana'});if(c.type==='creature'&&execution===false&&api.wouldEnterCreature(s,p,c))for(const owner of[0,1])for(const x of s.players[owner].battle){
 const d=effective(x,s),rule=d.g1452NonSummonGrave;
 if(rule&&!x.sealed&&!x.faceDown&&!api.ignored(s,x)&&(rule==='both'||owner!==p))list.push({source:x.cardId,owner,to:'grave',toOwnerGrave:true});
 }return list;}
 // These are optional creature-entry replacements, before entry events are created.
 function entryText2603(c,options={}){
  // 44197: conditional ST bonuses exist before entry only when activated.
  let text=c.text||'';
  if(c.triggerPlus&&!options.plus)text=text.replace(/\{x\+\}[^\n]*/g,'');
  if(c.superTrigger&&!options.super)text=text.replace(/xB[^\n]*/g,'');
  // Includes equivalent legacy wording and keyword reminder entry abilities (46861).
  return gaiaEntryText({...c,text});
 }
 function optionalEntries2603(s,p,c,declined=[],options={}){
  if(!api.wouldEnterCreature(s,p,c))return [];
  return creatures(s,1-p).flatMap(x=>{
   const d=effective(x,s),r=d.g2603Entry,k='g2603Entry:'+key(x);
   if(!r||x.sealed||x.faceDown||api.ignored(s,x)||(s.once||{})[k]===s.turn||declined.includes(k)||
    r.ownTurn&&s.active!==1-p||r.handMax!==undefined&&s.players[1-p].hand.length>r.handMax||
    r.startText&&!entryText2603(c,options))return [];
   return [{source:x.cardId,owner:1-p,to:r.to,g2603Key:k,g2603Creature:true,...(r.to==='mana'?{toOwnerMana:true}:{toOwnerGrave:true})}];
  });
 }
 function priorEntries2603(s,p,c){
  if(c.type!=='creature')return [];
  const owner=1-p,rows=s.players[owner].battle,out=[];
  if(s.active===p&&(s.players[p].enteredThisTurn||0)>=2)for(const x of rows)if(!api.ignored(s,x)&&effective(x,s).g47Manhattan)out.push({source:x.cardId,owner,to:'mana',g2603Creature:true});
  if(s.active!==p)for(const x of rows)if(card(x).g49Red&&!api.ignored(s,x)&&creatures(s,owner).some(y=>y.uid!==x.uid&&colors(effective(y,s)).includes('火')&&String(effective(y,s).race).includes('コマンド')))out.push({source:x.cardId,owner,to:'grave',g2603Creature:true});
  return out;
 }
 function declineEntry2603(s,uid){
  const e=s.g22Entries?.find(e=>e.inst.uid===uid);if(!e)return;
  s.g22Entries=s.g22Entries.filter(x=>x!==e);if(!s.g22Entries.length)delete s.g22Entries;
  api.enter(s,e.p,e.inst,e.baseUid,{...e.options,g2603Declined:[...(e.options.g2603Declined||[]),...e.choices.map(x=>x.g2603Key)]});
 }
 function beginSwap2603(s,p,c,origin,resume){
  // A mandatory replacement already makes an exchange impossible. No optional use occurs.
  if(replacementOptions(s,p,c,origin,false).length||priorEntries2603(s,p,c).length)return false;
  const choices=optionalEntries2603(s,p,c,resume.g2603SwapDeclined);
  if(!choices.length)return false;
  put(s,task('g22Swap2603',1-p,c.id,{entryPlayer:p,choices,resume}));return true;
 }
 function applyReplacement(s,index,uid=null,immediate=null){
  const e=immediate||(uid?s.g22Entries?.find(e=>e.inst.uid===uid):s.g22Entry);if(!e)return;
  const r=e.choices[index],own=s.players[e.p],x=e.inst,origins=new Map([[x.uid,{zone:e.options.origin,...(e.options.originState1693||{serial:x.zoneSerial,tapped:x.tapped})}]]);
  if(r.g2603Key)(s.once??={})[r.g2603Key]=s.turn;
  if(r.to==='untap1619'){
   if(s.g22Entry===e)delete s.g22Entry;
   if(s.g22Entries){s.g22Entries=s.g22Entries.filter(v=>v!==e);if(!s.g22Entries.length)delete s.g22Entries;}
   api.enter(s,e.p,x,e.baseUid,{...e.options,replacement:true,g1619Untapped:true,tapped:false});
   return;
  }
  if(s.g22Entry===e)delete s.g22Entry;if(s.g22Entries){s.g22Entries=s.g22Entries.filter(v=>v!==e);if(!s.g22Entries.length)delete s.g22Entries;}
  if(r.to==='deckStay2421'){if(api.retainDeckCards2421(s,[x]).length)throw Error('山札にとどめる元の位置がありません');log(s,e.p,'entryReplace',card(r.source).name+'で山札にとどめる',{cardId:r.source});return;}
  // 409.2a: held cards returning to their original zone have not entered it anew.
  // Mugen materials retain their own origins, including nested battlefield layers.
  for(const ref of e.options.mugenBases||[]){const top=own[ref.origin]?.find(y=>y.uid===ref.uid);if(top)for(const y of api.layers(top))origins.set(y.uid,{zone:ref.origin,serial:y.zoneSerial,tapped:y.tapped});}
  if(e.options.mugenBases&&!card(r.source).tokoshie&&!card(r.source).g38Bell)api.attachMugenBases(s,e.p,x,e.options.mugenBases);
  // A creature replacement moves Mars together with its deck-evolution sources (official 47078); card replacements leave them in the library (47056).
  if(card(x).g213Mars&&!card(r.source).tokoshie&&!card(r.source).deckRedirect&&!card(r.source).g1365DeckShuffle&&r.to!=='deckBottom2430')api.attachMarsDeck(s,e.p,x);
  if(e.options.g831DeckBase){
   const uid=e.options.g831DeckBase;
   own.g34Protected=own.g34Protected.filter(ref=>ref!==uid);
   if(!card(r.source).tokoshie&&!card(r.source).deckRedirect&&!card(r.source).g1365DeckShuffle&&r.to!=='deckBottom2430'){
    const base=remove(own.deck,uid);
    if(base)x.under=[base];
   }
  }
  // Shield evolution chooses physical cards; creature-entry replacements move the stack, card-entry replacements leave unused materials (QA47078/47056).
  if(card(x).g31Evolution?.zone==='shields'&&!card(r.source).tokoshie&&!card(r.source).deckRedirect&&!card(r.source).g1365DeckShuffle&&r.to!=='deckBottom2430'){
   for(const y of own.shields.flatMap(api.shieldCards).filter(y=>e.baseUid?.includes(y.uid)))origins.set(y.uid,{zone:'shields',serial:y.zoneSerial,tapped:y.tapped});
   api.attachShieldEvolution2693(s,e.p,x,e.baseUid,e.options);
  }
  // Hand-evolution material moves with the creature under Gaia or Zoro (QA39125, QA48906).
  if(card(x).g827HandWaterEvolution&&(card(r.source).gaiaEntry||card(r.source).g2290Kent||card(r.source).g2227NoManaEntry||card(r.source).g2353Glassa||card(r.source).g2353Alice||r.g2603Creature||r.g35Role==='zoro'))
   api.attachHandEvolution(s,e.p,x,e.baseUid);
  // Creature replacements move the grave-evolution stack together (QA39123, QA48906).
  if((card(r.source).gaiaEntry||card(r.source).g2290Kent||card(r.source).g2227NoManaEntry||card(r.source).g2353Glassa||card(r.source).g2353Alice||r.g2603Creature||r.g35Role==='zoro')&&Array.isArray(e.baseUid)&&
   (card(x).g31Evolution?.zone==='grave'||card(x).graveEvolution)){
   const bases=e.baseUid.map(uid=>own.grave.find(y=>y.uid===uid));
   if(bases.some(y=>!y))throw Error('墓地進化元がありません');
   for(const base of bases){origins.set(base.uid,{zone:'grave',serial:base.zoneSerial,tapped:base.tapped});remove(own.grave,base.uid);}
   x.under=bases;
  }
  // Creature replacements include the mana evolution base (QA48906, QA49082).
  if(card(x).manaEvolution&&!card(r.source).tokoshie&&!card(r.source).deckRedirect&&!card(r.source).g1365DeckShuffle&&r.to!=='deckBottom2430'){
   const base=remove(own.mana,e.baseUid);
   if(base){
    origins.set(base.uid,{zone:'mana',serial:base.zoneSerial,tapped:base.tapped});
    x.under=[base];
   }
  }
  // QA43342: a card-entry replacement moves only M Romanov; its unused
  // selected M-deck material joins the other revealed cards in the grave.
  if(e.options.g45MDeckBase&&(card(r.source).tokoshie||card(r.source).deckRedirect||card(r.source).g1365DeckShuffle||r.to==='deckBottom2430')){
   const base=e.options.g45MDeckBase;delete x.under;
   clear(base,'grave');api.addDeckZone1365(s,e.p,'grave',base);
  }
  const all=api.layers(x),moved=[];for(const y of all){const old=origins.get(y.uid);clear(y,r.to);if(old?.zone===r.to&&(!(r.toOwnerGrave||r.toOwnerMana)||(y.cardOwner??e.p)===e.p)){if(old.serial===undefined)delete y.zoneSerial;else y.zoneSerial=old.serial;y.tapped=old.tapped;own[r.to].push(y);}else moved.push(y);}
  if(r.toOwnerHand||r.toOwnerExtra){
   for(const owner of[0,1])api.addAfterDeckReplacement1365(s,owner,r.to,...moved.filter(y=>(y.cardOwner??e.p)===owner));
  }else if(r.toOwnerMana){
   for(const owner of [0,1])api.addAfterDeckReplacement1365(s,owner,'mana',...moved.filter(y=>(y.cardOwner??e.p)===owner));
  }else if(r.toOwnerGrave){
   for(const owner of [0,1])api.addAfterDeckReplacement1365(s,owner,'grave',...moved.filter(y=>(y.cardOwner??e.p)===owner));
  }else if(moved.length)api.addAfterDeckReplacement1365(s,e.p,r.to,...moved);
  api.fifteen.replaced(s,e,r);
  log(s,e.p,'entryReplace',card(r.source).name+'でバトルゾーンのかわりに'+entryDestination(r.to),{cardId:x.cardId});
  if(e.options.g831DeckBase)api.deckCheck(s,e.p);
  if(r.segare&&s.players[1-e.p].battle.some(x=>x.uid===r.segare))move(s,[{player:1-e.p,uid:r.segare,to:'mana',by:e.options.effectController??api.effectActor(s)}]);
 }

 function variants(s,p,c){const list=reducers(s,p,c).map(key),subsets=list.reduce((all,x)=>[...all,...all.map(a=>[...a,x])],[[]]);return subsets.filter(x=>x.length!==list.length);}
 function playAllowed(s,p,c,origin){return api.canCast(s,p,c)&&api.canEnter(s,p,c,{origin,execution:true})&&(!c.evolution||api.evolutionBases(s,p,c).length);}
 return {run,chosen,beginSwap2603,hasOptional2603:(s,p,c,options)=>optionalEntries2603(s,p,c,options?.g2603Declined,options).length>0,reductionVariants:variants,manaPermits(s,p,x){return [...(x.g22ManaAllowed===s.turn?[null]:[]),...manaAuthorities(s,p).map(key)];},
  effect(s,p,c){switch(c.effect){case'destroy6000':put(s,task('destroyPower',p,c.id,{max:6000}));break;case'masterGGGLoot':put(s,task('g22Master',p,c.id));break;case'untapTwoMana':put(s,task('g22UntapMana',p,c.id,{selected:[]}));break;case'fairyDiscard6000':put(s,task('g22FairySpell',p,c.id));break;case'graveShuffle':put(s,task('g22Shuffle',p,c.id));break;case'permitManaSummon':put(s,task('g22ManaPermit',p,c.id));break;default:return false;}return true;},
  discount:(s,p,c)=>chosenReducers(s,p,c).length,
  played(s,p,c,inst,origin,permit){for(const x of chosenReducers(s,p,c))(s.g22UsedDiscount??={})[key(x)]=s.turn;if(origin==='mana'){delete inst.g22ManaAllowed;if(permit)(s.g22UsedMana??={})[permit]=s.turn;}},
  discarded(s,t,x,actual){if(t.galaxyKey&&actual)s.g22Discards[t.galaxyKey].push(x.cardId);},
  attack(s,p,x){const d=effective(x,s);if(api.selfStopped(s,p))return;if(d.giveSpeedOnAttack)effect(s,p,x.cardId,'g22Speed',{uid:x.uid});if(d.blazeLoot)effect(s,p,x.cardId,'g22Blaze');},
  end(s){return creatures(s,s.active).filter(x=>effective(x,s).bounceUntappedEnd&&!x.tapped).map(x=>({player:s.active,source:x.cardId,effect:'extended',task:task('g22BounceEnd',s.active,x.cardId,{uid:x.uid,incarnation:x.incarnation||0})}));},
  entryWouldReplace:(s,p,c,origin='hand',execution=true)=>replacementOptions(s,p,c,origin,execution).length>0||priorEntries2603(s,p,c).length>0,
  replaceEntry(s,p,inst,baseUid,options){
   const c=card(inst),mana=s.players[p].mana;
   const manaCount=mana.length-(c.manaEvolution&&mana.some(x=>x.uid===baseUid)?1:0);
   const all=api.withEffect(s,options.effectController??api.effectActor(s),()=>
    replacementOptions(s,p,{...c,g34FreeCast:options.costPaid===false},options.origin||'hand',options.execution,manaCount,!!options.paidMana,api.deckState2421(s,inst)?.p??p));
   const optional2603=optionalEntries2603(s,p,c,options.g2603Declined,options);
   all.push(...optional2603,...(optional2603.length?priorEntries2603(s,p,c):[]));
   const peach=options.g1619InitialTap&&api.wouldEnterCreature(s,p,c)&&api.peachCastle1619(s,p);
   if(peach)all.push({source:peach.cardId,owner:p,to:'untap1619'});
   if(!all.length)return false;
   const owner=all.some(x=>x.owner===s.active)?s.active:1-s.active,choices=all.filter(x=>x.owner===owner);
   const entry={p,inst,baseUid,options:optional2603.length?{...options,effectController:options.effectController??api.effectActor(s)}:options,choices};
   if(choices.length===1&&!choices[0].g2603Key)applyReplacement(s,0,null,entry);
   else{(s.g22Entries??=[]).push(entry);put(s,task('g22Replace',owner,inst.cardId,{entryUid:inst.uid}));}
   return true;
  },
  mainActions(s,p){const own=s.players[p],out=[];for(const inst of own.hand){for(const [face,c]of faces(card(inst)).entries())if(playAllowed(s,p,c,'hand')){for(const keys of variants(s,p,c)){const pay={...c,snowReducers:keys};if(api.canPay(s,p,pay))out.push({kind:'play',uid:inst.uid,cardId:inst.cardId,face,cost:api.summonCost(s,p,pay),snowReducers:keys,label:c.name+'を軽減の使用先を選んで使う'});}if(c.type==='creature'&&(c.masterGGG&&own.hand.length===1||c.gZeroFour&&creatures(s,p).length>=4&&!creatures(s,p).some(x=>x.cardId===c.id)||c.g2392Gabriela&&!own.shields.length&&!creatures(s,p).some(x=>effective(x,s).name===c.name)))out.push({kind:'play',uid:inst.uid,cardId:inst.cardId,cost:0,freeSummon:c.masterGGG?'マスターG・G・G':'G・ゼロ',label:c.name+'を'+(c.masterGGG?'マスターG・G・G':'G・ゼロ')+'で召喚'});}}
   const authorities=manaAuthorities(s,p);for(const x of own.mana)if(card(x).type==='creature'&&(x.g22ManaAllowed===s.turn||authorities.length)&&playAllowed(s,p,card(x),'mana')){for(const permit of[...(x.g22ManaAllowed===s.turn?[null]:[]),...authorities.map(key)]){if(card(x).gZeroFour&&creatures(s,p).length>=4&&!creatures(s,p).some(y=>y.cardId===x.cardId))out.push({kind:'play',origin:'mana',uid:x.uid,cardId:x.cardId,cost:0,manaPermit:permit,freeSummon:'G・ゼロ',label:'マナから'+card(x).name+'をG・ゼロで召喚'});for(const keys of[undefined,...variants(s,p,card(x))]){const c={...card(x),summonOrigin:'mana',...(keys?{snowReducers:keys}:{})};if(api.canPay(s,p,c))out.push({kind:'play',origin:'mana',uid:x.uid,cardId:x.cardId,cost:api.summonCost(s,p,c),manaPermit:permit,...(keys?{snowReducers:keys}:{}),label:'マナから'+c.name+'を召喚する'});}}}
   return out;
  },
 };
}
