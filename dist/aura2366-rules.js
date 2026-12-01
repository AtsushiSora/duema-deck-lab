// Aura continuations retain exact physical visits; GR entry triggers wait until attachment completes.
export function createAura2366Rules(api,h){
 const {card,effective,put,task,choice,opt,skip,remove,clear,enter,move}=api,ref=x=>({uid:x.uid,incarnation:x.incarnation||0}),same=(x,r)=>x.uid===r?.uid&&(x.incarnation||0)===(r.incarnation||0);
 const hosts=(s,p)=>api.auraTargets1352(s,p);
 const naked=(s,p)=>hosts(s,p).filter(x=>!api.attachedAuras1352(s,p,x).length);
 function finishGiga(s,t,host){const a=s.aura1352;if(!a||a.inst.uid!==t.uid)return;delete s.aura1352;if(host){if(a.origin==='battle'&&a.inst.auraTo1352&&!s.players[t.p].battle.includes(a.inst))s.players[t.p].battle.push(a.inst);api.attachAura1352(s,t.p,a.inst,host,a.origin,{...a,g2366NoGR:true});}else s.players[t.p][a.origin].splice(a.originIndex??s.players[t.p][a.origin].length,0,a.inst);}
 function nextGR(s,t){const top=s.players[t.p].gr?.[0];if(!top||!t.left){if(t.mode==='grOnly')return;put(s,{...t,op:t.mode==='giga'?'g34_GigaHost2366':'g34_YulianAssign2366'});return;}const grRef={uid:top.uid,incarnation:(top.incarnation||0)+1};put(s,{...t,op:'g34_GrFollow2366',grRef,arrived:false,left:t.left-1});api.grSummon(s,t.p,{g1668Receipt:grRef});}
 function distribute(s,t){const live=hosts(s,t.p).filter(x=>(t.newHosts||[]).some(r=>same(x,r))),auras=(t.auras||[]).filter(r=>s.players[t.p].battle.some(x=>same(x,r)&&x.auraTo1352&&same({uid:x.auraTo1352.uid,incarnation:x.auraTo1352.incarnation},t.host)));if(!auras.length||!live.length)return;choice(s,{...t,auras},'新しくGR召喚したクリーチャーに付けるオーラを選ぶ',auras.map(r=>{const a=s.players[t.p].battle.find(x=>same(x,r));return opt(card(a).name,r,10,card(a).id);}));}
 const ops=new Set(['g34_GigaRun2366','g34_GrFollow2366','g34_GigaHost2366','g34_Yulian2366','g34_YulianAssign2366','g34_YulianHost2366','g34_Dango2366','g34_DangoPick2366','g34_DangoHost2366','g34_AuraSacrifice2366','g34_ElementHand2366']);
 return {run(s,t){if(!ops.has(t.op))return false;const own=s.players[t.p];switch(t.op){
 case'g34_GigaRun2366':nextGR(s,t);break;
 case'g34_GrFollow2366':put(s,{...t,op:'g34_GigaRun2366',newHosts:[...(t.newHosts||[]),...(t.arrived?[t.grRef]:[])]});break;
 case'g34_GigaHost2366':{const rows=hosts(s,t.p).filter(x=>t.forcedHost?same(x,t.forcedHost):(t.newHosts||[]).some(r=>same(x,r)));if(t.forcedHost||rows.length<=1)finishGiga(s,t,rows[0]);else choice(s,t,'2回のGR召喚で出たクリーチャーから装着先を選ぶ',rows.map(x=>opt(card(x).name,ref(x),10,x.cardId)));break;}
 case'g34_Yulian2366':{const host=h.auraHost(s,t),auras=host?api.attachedAuras1352(s,t.p,host).filter(x=>!same(x,t)).map(ref):t.g2366Auras||[];const n=host?auras.length:Math.max(0,(t.g1808AuraCount||0)-1);put(s,{...t,op:'g34_GigaRun2366',mode:'yulian',auras,left:n,newHosts:[]});break;}
 case'g34_YulianAssign2366':distribute(s,t);break;
 case'g34_YulianHost2366':{const rows=hosts(s,t.p).filter(x=>(t.newHosts||[]).some(r=>same(x,r)));if(rows.length)choice(s,t,'このオーラを付ける、新しくGR召喚したクリーチャーを選ぶ',rows.map(x=>opt(card(x).name,ref(x),10,x.cardId)));break;}
 case'g34_Dango2366':{const ids=h.look(s,{...t,n:2});put(s,{...t,op:'g34_DangoPick2366',ids});break;}
 case'g34_DangoPick2366':{const rows=naked(s,t.p).length?own.deck.filter(x=>t.ids.includes(x.uid)&&card(x).type==='aura'&&api.canEnter(s,t.p,card(x),{origin:'deck',execution:false})):[];choice(s,t,'上2枚から、オーラのないGRに付けるオーラを1枚まで選ぶ',[...rows.map(x=>opt(card(x).name,{uid:x.uid,serial:x.zoneSerial||0},20,x.cardId)),skip()]);break;}
 case'g34_DangoHost2366':choice(s,t,'オーラが付いていない自分のGRクリーチャーを選ぶ',naked(s,t.p).map(x=>opt(card(x).name,ref(x),10,x.cardId)));break;
 case'g34_AuraSacrifice2366':{const host=h.auraHost(s,t),n=host?api.attachedAuras1352(s,t.p,host).length:t.g1808AuraCount||0;put(s,task('g34_ElementHand2366',1-t.p,t.source,{controller:t.controller??t.p,left:n}));break;}
 case'g34_ElementHand2366':{if(!t.left)break;const rows=own.battle.filter(x=>!x.sealed&&!x.faceDown&&h.matches(s,t.p,x,{g1826Element:true})&&api.targetable(s,t.p,t.p,x));const opts=[...rows.map(x=>opt(card(x).name+'を墓地に置く',{zone:'battle',...ref(x)},-api.cost(card(x)),x.cardId)),...own.hand.map(x=>opt(card(x).name+'を捨てる',{zone:'hand',uid:x.uid,serial:x.zoneSerial||0},-api.cost(card(x)),x.cardId))];if(opts.length)choice(s,t,'自分のエレメント1つか手札1枚を墓地へ（残り'+t.left+'）',opts);break;}
 }return true;},chosen(s,t,v){if(!ops.has(t.op))return false;const own=s.players[t.p];switch(t.op){
 case'g34_GigaHost2366':finishGiga(s,t,hosts(s,t.p).find(x=>same(x,v)));break;
 case'g34_YulianAssign2366':if(v)put(s,{...t,op:'g34_YulianHost2366',selectedAura:v});break;
 case'g34_YulianHost2366':{const a=own.battle.find(x=>same(x,t.selectedAura)),host=hosts(s,t.p).find(x=>same(x,v));put(s,{...t,op:'g34_YulianAssign2366',auras:t.auras.filter(r=>!same(r,t.selectedAura)),newHosts:t.newHosts.filter(r=>!same(r,v))});if(a&&host){api.attachAura1352(s,t.p,a,host,'battle');}break;}
 case'g34_DangoPick2366':if(v)put(s,{...t,op:'g34_DangoHost2366',selectedAura:v});else put(s,{...t,op:'g34_Order',rest:'bottom',ordered:[]});break;
 case'g34_DangoHost2366':{const a=own.deck.find(x=>x.uid===t.selectedAura.uid&&(x.zoneSerial||0)===t.selectedAura.serial),host=naked(s,t.p).find(x=>same(x,v));put(s,{...t,op:'g34_Order',ids:t.ids.filter(uid=>uid!==a?.uid),rest:'bottom',ordered:[]});if(a&&host){h.release(s,t.p,a.uid);remove(own.deck,a.uid);clear(a,'battle');enter(s,t.p,a,null,{origin:'deck',execution:false,g1811AuraHost:ref(host)});}break;}
 case'g34_ElementHand2366':if(v){put(s,{...t,left:t.left-1});if(v.zone==='hand')api.discardSelected(s,t.p,[v.uid],t.source,t.controller);else move(s,[{player:t.p,uid:v.uid,to:'grave',destroy:true,controller:t.p}]);}break;
 }return true;}};
}
