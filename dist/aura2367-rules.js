// Fixed physical Aura hosts and select-before-deploy mana attachments.
export function createAura2367Rules(api,h){
 const {card,cost,put,choice,opt,skip,remove,clear,enter}=api,ref=x=>({uid:x.uid,serial:x.zoneSerial||0}),same=(x,r)=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial;
 const grCount=(s,p)=>api.creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&api.zoneCard(s,p,x,'battle').gr).length;
 const manaRows=(s,t)=>{const host=h.host(s,t);return host&&api.canMoveZone(s,t.p,'mana')?s.players[t.p].mana.filter(x=>!x.faceDown&&card(x).type==='aura'&&cost(card(x))<=7&&!(t.selected||[]).some(r=>same(x,r))&&api.canEnter(s,t.p,card(x),{origin:'mana',execution:false,auraHost:t.host})):[];};
 const ops=new Set(['g34_Fenrir2367','g34_Yamaion2367','g34_YamaionPick2367','g34_YamaionOrder2367']);
 function ordered(s,t,r){const own=s.players[t.p],a=own.mana.find(x=>same(x,r)),host=h.host(s,t);put(s,{...t,op:'g34_YamaionOrder2367',remaining:t.remaining.filter(x=>x.uid!==r.uid)});if(a&&host&&api.canMoveZone(s,t.p,'mana')&&api.canEnter(s,t.p,card(a),{origin:'mana',execution:false,auraHost:t.host})){remove(own.mana,a.uid);clear(a,'battle');enter(s,t.p,a,null,{origin:'mana',execution:false,g1811AuraHost:{uid:host.uid,incarnation:host.incarnation||0}});}}
 return {run(s,t){if(!ops.has(t.op))return false;const own=s.players[t.p];switch(t.op){
 case'g34_Fenrir2367':{const host=h.host(s,t),n=host?api.attachedAuras1352(s,t.p,host).reduce((n,a)=>n+cost(card(a)),0):t.g2367AuraCost==='∞'?Infinity:t.g2367AuraCost||0;const rows=api.canMoveZone(s,t.p,'grave')?own.grave.filter(x=>!x.faceDown&&h.matches(s,t.p,x,{any:[{creature:true,nonEvolution:true},{aura:true}]})):[];if(rows.length)choice(s,{...t,limit:n===Infinity?'∞':n},'墓地から進化ではないクリーチャーかオーラを1枚選ぶ（オーラ合計'+n+'未満なら出す）',rows.map(x=>opt(card(x).name,ref(x),cost(card(x))<n?20+cost(card(x)):-10,x.cardId)));break;}
 case'g34_Yamaion2367':h.start(s,t,[{op:'Ramp',n:grCount(s,t.p),tapped:true},{...t,op:'YamaionPick2367',selected:[]}]);break;
 case'g34_YamaionPick2367':{const n=t.n??grCount(s,t.p),selected=t.selected||[],rows=manaRows(s,{...t,selected});if(selected.length>=n||!rows.length){put(s,{...t,op:'g34_YamaionOrder2367',remaining:selected});break;}choice(s,{...t,n,selected},'同じクリーチャーに付けるコスト7以下のマナのオーラを選ぶ（'+selected.length+'/'+n+'）',[...rows.map(x=>opt(card(x).name,ref(x),20+cost(card(x)),x.cardId)),skip()]);break;}
 case'g34_YamaionOrder2367':{const remaining=(t.remaining||[]).filter(r=>own.mana.some(x=>same(x,r)));if(!remaining.length)break;if(remaining.length===1)ordered(s,{...t,remaining},remaining[0]);else choice(s,{...t,remaining},'選んだオーラを付ける順番を選ぶ',remaining.map(r=>{const x=own.mana.find(x=>same(x,r));return opt(card(x).name,r,10,x.cardId);}));break;}
 }return true;},chosen(s,t,v){if(!ops.has(t.op))return false;switch(t.op){
 case'g34_Fenrir2367':{const x=s.players[t.p].grave.find(x=>same(x,v)),n=t.limit==='∞'?Infinity:t.limit;if(x&&cost(card(x))<n)h.start(s,t,[{op:'Put',origin:'grave',target:x.uid,g2002Serial:x.zoneSerial||0}]);break;}
 case'g34_YamaionPick2367':if(v)put(s,{...t,selected:[...t.selected,v]});else put(s,{...t,op:'g34_YamaionOrder2367',remaining:t.selected});break;
 case'g34_YamaionOrder2367':ordered(s,t,v);break;
 }return true;}};
}
