// A single delayed instruction: return the selected creatures, order all cards
// actually put on the bottom, then draw for creatures actually moved (QA31598).
export function createMelaBeat2582(api,{start,host,move}){
 const {card,put,task}=api;
 function run(s,t){switch(t.op){
  case'g34_MelaBeatDeploy2582':{
   start(s,t,[{op:'Select',origin:'hand',n:2,deploy:true,optional:true,g2582Mela:true,
    filter:{creature:true,race:'ジョーカーズ',g2582Joe:true},
    after:[{op:'MelaBeatSchedule2582',refs:[]}]}]);break;
  }
  case'g34_MelaBeatSchedule2582':{
   const refs=t.refs.filter(r=>api.physicalCards(s).some(x=>x.uid===r.uid&&(x.incarnation||0)===r.incarnation));
   if(refs.length)(s.g501EndDelays??=[]).push({p:t.p,source:t.source,uid:t.uid,incarnation:t.incarnation||0,defs:[{op:'MelaBeatReturn2582',refs}]});
   break;
  }
  case'g34_MelaBeatReturn2582':{
   const rows=new Map();
   for(const ref of t.refs){const h=host(s,{...t,...ref});if(h)rows.set(h.x.uid,h);}
   const units=[...rows.values()].map(h=>({p:h.p,uid:h.x.uid,serial:h.x.zoneSerial||0}));
   const cards=[...rows.values()].flatMap(h=>[...api.allLayers(h.x),...api.attachedAuras1352(s,h.p,h.x)].map(x=>({owner:x.cardOwner??h.p,uid:x.uid,serial:(x.zoneSerial||0)+1})));
   put(s,{...t,op:'g34_MelaBeatDraw2582',units,cards});
   if(units.length)move(s,units.map(r=>({player:r.p,uid:r.uid,to:'deck',toOwnerDeck:true,destroy:false,controller:t.p})));
   break;
  }
  case'g34_MelaBeatDraw2582':{
   const moved=r=>s.players.some(own=>own.deck.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===(r.serial??0)&&!api.deckWasShuffled1365(s,x)));
   const n=t.units.filter(r=>moved({...r,serial:r.serial+1})).length;
   const orders=[0,1].flatMap(p=>{const rows=t.cards.filter(r=>r.owner===p&&moved(r)).map(r=>{const x=s.players[p].deck.find(x=>x.uid===r.uid);return{uid:x.uid,label:card(x).name,cardId:x.cardId};});return rows.length>1?[task('g78_BottomOrder',p,t.source,{rows,ordered:[],newCards:true,controller:t.p})]:[];});
   put(s,...orders,...(n?[task('draw',t.p,t.source,{n})]:[]));break;
  }
  default:return false;
 }return true;}
 return{run};
}
