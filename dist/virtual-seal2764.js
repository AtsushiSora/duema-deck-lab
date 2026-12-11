export function createVirtualSeal2764(api){
 function rows(s,t){return s.players[1-t.p].battle.filter(x=>api.canVirtualSeal2764(s,1-t.p,x)&&api.targetable(s,t.p,1-t.p,x));}
 function run(s,t){
  if(t.op==='g34_VirtualSeal2764'){
   if(!api.consented(s)){api.askConsent(s,{...t,resumeTask:t});return true;}
   const xs=rows(s,t);if(xs.length)api.choice(s,t,'未開封の仮想パックを封印として置く相手のクリーチャーを1体選ぶ',xs.map(x=>api.opt(api.card(x).name,{uid:x.uid,incarnation:x.incarnation||0},15,x.cardId)));return true;
  }
  if(t.op==='g34_VirtualCollection2764'){api.choice(s,{...t,g585Peek:t.ids.map(id=>({id,label:'コレクションへ（対戦の手札には入りません）'}))},'封印の仮想パックを開封しました。5枚すべてをコレクションへ加えます（対戦では使いません）。',[api.opt('確認',true,0)]);return true;}
  return false;
 }
 function chosen(s,t,v){if(t.op==='g34_VirtualCollection2764')return true;if(t.op!=='g34_VirtualSeal2764')return false;const x=rows(s,t).find(x=>x.uid===v.uid&&(x.incarnation||0)===v.incarnation);if(x)api.put(s,{...t,op:'g34_VirtualPack2761',mode:'packseal',target:x.uid,targetIncarnation:x.incarnation||0});return true;}
 return{run,chosen};
}
