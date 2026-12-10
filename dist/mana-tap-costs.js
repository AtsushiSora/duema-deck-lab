// Alternative execution costs assign each distinct mana card to one civilization slot.
export function createManaTapCosts2292(api){
 const {card,faces,effective,creatures,put,task,choice,opt,skip,cast}=api;
 const types=new Set(['creature','spell','seed','gear','field','aura','castle','artifact','duelist','weapon']);
 const ref=x=>({uid:x.uid,incarnation:x.incarnation||0});
 const same=(a,b)=>a?.uid===b?.uid&&(a.incarnation||0)===(b.incarnation||0);
 function methods(s,p,c){
  if(!c||!types.has(c.type)||c.crossing||c.type==='cell')return [];
  const self=c.g28DDD&&c.ddd?.faceDownManaTap===3&&s.players[p].hand.find(x=>x.uid===c.executionUid&&!api.handAbilityIgnored(s,x));
  return [...(self?[{source:ref(self),cardId:self.cardId,slots:Array(3).fill('裏向き'),ddd2737:true}]:[]),...creatures(s,p).filter(x=>!x.sealed&&!x.faceDown).flatMap(x=>{
   const rule=effective(x,s).g2292ManaTapCost;
   return rule&&(!rule.types||rule.types.includes(c.type))?[{source:ref(x),cardId:x.cardId,slots:rule.slots}]:[];
  })];
 }
 function pool(s,p){return s.players[p].mana.filter(x=>!x.tapped).map(x=>({x,colors:[...api.manaColors(card(x.faceDown?'face-down-mana':x),s,p),...(x.faceDown?['裏向き']:[])]}));}
 function canFill(rows,slots,used=new Set()){
  if(!slots.length)return true;
  const color=slots[0];
  return rows.some(({x,colors})=>!used.has(x.uid)&&colors.includes(color)&&canFill(rows,slots.slice(1),new Set([...used,x.uid])));
 }
 function available(s,p,c){const rows=pool(s,p);return methods(s,p,c).filter(m=>canFill(rows,m.slots));}
 function currentCard(s,t){const x=s.players[t.p][t.args[5]]?.find(x=>x.uid===t.args[0]);return x&&{...faces(api.zoneCard(s,t.p,x,t.args[5]))[t.args[3]||0],...t.c};}
 function currentMethod(s,t){const c=currentCard(s,t);return methods(s,t.p,c).find(m=>same(m.source,t.method.source)&&JSON.stringify(m.slots)===JSON.stringify(t.method.slots));}
 function valid(s,p,c,paid){
  const method=methods(s,p,c).find(m=>same(m.source,paid?.source)&&JSON.stringify(m.slots)===JSON.stringify(paid?.slots));
  if(!method||paid.selected?.length!==method.slots.length||new Set(paid.selected).size!==paid.selected.length)return false;
  const rows=pool(s,p);
  return paid.selected.every((uid,i)=>rows.some(r=>r.x.uid===uid&&r.colors.includes(method.slots[i])));
 }
 function begin(s,p,c,args){
  const old=args[4],forced=old?.g2737ManaDDD?{source:{uid:c.executionUid}}:old?.g2292Pick;
  if(args[1]||old?.g2292Handled||old?.g2292Paid||old&&!forced&&Object.keys(old).some(k=>!['g1411BuzzN','g1321PsychicBack','g2295DragheartBack','g2295Host'].includes(k)))return false;
  const options=available(s,p,c).filter(m=>!forced?.source||(old?.g2737ManaDDD?m.ddd2737&&m.source.uid===forced.source.uid:same(m.source,forced.source)));
  if(!options.length)return false;
  const base={args,c};
  if(forced&&options.length===1)put(s,task('g34_ManaTap2292',p,c.id,{...base,method:options[0],selected:[]}));
  else put(s,task('g34_ManaCost2292',p,c.id,base));
  return true;
 }
 function paidArgs(t,paid){const args=[...t.args];args[4]={...args[4],cost:0,g568PaymentColors:[],fixedPayment:true,g40PayNormally:true,g2292Paid:paid};return args;}
 function run(s,t){
  if(t.op==='g34_ManaExtra2292'){const c=currentCard(s,t);if(!c||!valid(s,t.p,c,t.paid))return true;const choices=[];for(let n=0;n<1000;n++){const args=paidArgs(t,t.paid),payment={...c,...args[4],g1411BuzzN:n};if(!api.canPay(s,t.p,payment))break;choices.push(opt('バズレンダ追加'+n+'回',n,n?10:0));}choice(s,t,'追加で支払うバズレンダの回数',[...choices,skip()]);return true;}
  if(t.op==='g34_ManaCost2292'){
   const c=currentCard(s,t);if(!c)return true;
   const normal={...c,summonOrigin:t.args[5],executionUid:t.args[0],g27BaseUid:t.args[2]};
   const options=available(s,t.p,c).filter(m=>!c.g28DDD||m.ddd2737);
   choice(s,t,'コストの支払い方を選ぶ',[
    ...(api.canPay(s,t.p,normal)?[opt('通常のコストを支払う','normal',0)]:[]),
    ...options.map(m=>opt(card(m.cardId).name+'：マナを'+m.slots.length+'枚タップ',m.source,Math.max(-10,(Number(c.cost)||0)-m.slots.length)*10,m.cardId)),skip()]);
   return true;
  }
  if(t.op!=='g34_ManaTap2292')return false;
  const method=currentMethod(s,t);if(!method)return true;
  const rows=pool(s,t.p),used=new Set(t.selected),i=t.selected.length;
  if(t.selected.some((uid,j)=>!rows.some(r=>r.x.uid===uid&&r.colors.includes(method.slots[j]))))return true;
  if(i===method.slots.length){
   const paid={source:method.source,slots:method.slots,selected:t.selected};if(!valid(s,t.p,currentCard(s,t),paid))return true;
   const c=currentCard(s,t);if(c.g1411BuzzRenda&&t.args[4]?.g1411BuzzN===undefined){put(s,{...t,op:'g34_ManaExtra2292',paid});return true;}
   cast(s,t.p,...paidArgs(t,paid));return true;
  }
  const color=method.slots[i],eligible=rows.filter(r=>!used.has(r.x.uid)&&r.colors.includes(color)&&canFill(rows,method.slots.slice(i+1),new Set([...used,r.x.uid])));
  choice(s,t,color+'としてタップするマナ（'+(i+1)+'/'+method.slots.length+'）',[
   ...eligible.map(({x})=>opt(x.faceDown?'裏向きのマナ '+(s.players[t.p].mana.indexOf(x)+1):card(x).name,x.uid,10,x.faceDown?undefined:x.cardId)),skip()]);return true;
 }
 function chosen(s,t,v){
  if(t.op==='g34_ManaExtra2292'){if(Number.isInteger(v)){const args=paidArgs(t,t.paid);args[4].g1411BuzzN=v;cast(s,t.p,...args);}return true;}
  if(t.op==='g34_ManaCost2292'){
   if(v==='normal'){const args=[...t.args];args[4]={...args[4],g2292Handled:true};cast(s,t.p,...args);}
   else if(v){const c=currentCard(s,t),m=available(s,t.p,c).find(m=>same(m.source,v));if(m)put(s,{...t,op:'g34_ManaTap2292',method:m,selected:[]});}
   return true;
  }
  if(t.op!=='g34_ManaTap2292')return false;
  if(v)put(s,{...t,selected:[...t.selected,v]});return true;
 }
 function permits(s,p,x,c,origin){return origin==='deck'?(api.visionUse2030(s,p,x,c)?[null]:[]):api.costAltPermits568(s,p,x,c,origin);}
 function actions(s,p){
  if(!creatures(s,p).some(x=>card(x).g2292ManaTapCost||effective(x,s).g2292ManaTapCost))return [];
  const out=[];
  for(const origin of['hand','mana','grave','deck'])for(const x of s.players[p][origin])for(const [face,c]of faces(api.zoneCard(s,p,x,origin)).entries()){
   if(x.faceDown||c.psychic||c.dragheart||!types.has(c.type)||!api.canMoveZone(s,p,origin)||!api.canCast(s,p,c,origin,x.cardOwner??p)||c.type==='creature'&&!api.canEnter(s,p,c,{origin,execution:true}))continue;
   const allowed=permits(s,p,x,c,origin);if(!allowed.length)continue;
   const modes=available(s,p,c);if(!modes.length)continue;
   const bases=c.evolution||c.neoEvolution?api.evolutionIsComplex(s,p,c)?[null]:[...(c.neoEvolution?[null]:[]),...api.evolutionBases(s,p,c).map(x=>x.uid)]:[null];
   for(const m of modes)for(const baseUid of bases)for(const permit of new Set(allowed))out.push({kind:'play',alternative:'sixPhoto',role:'manaTap2292',uid:x.uid,cardId:x.cardId,face,origin,baseUid,manaPermit:permit,g2292Method:m.source,cost:m.slots.length,label:c.name+'：'+card(m.cardId).name+'でマナを'+m.slots.length+'枚タップして使う'});
  }
  return out;
 }
 function alternative(s,p,a){
  const origin=a.origin||'hand',x=s.players[p][origin]?.find(x=>x.uid===a.uid),c=x&&faces(api.zoneCard(s,p,x,origin))[a.face||0];
  if(!c||!permits(s,p,x,c,origin).includes(a.manaPermit??null)||!available(s,p,c).some(m=>same(m.source,a.g2292Method)))throw Error('マナをタップする代替コストを使えません');
  cast(s,p,a.uid,false,a.baseUid??null,a.face||0,{g2292Pick:{source:a.g2292Method},g40PayNormally:true},origin,'マナをタップする代替コスト',false,a.manaPermit??null);
 }
 return {begin,run,chosen,actions,alternative,valid,available};
}
