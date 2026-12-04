// A live Royal grants an additional paid method; it does not replace the
// summoned card's own methods or grant permission to use another zone.
export function createRoyalSummon2630(api,deckPermits){
 const colors=['光','水','闇','火','自然'];
 const sources=(s,p)=>api.creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&api.effective(x,s).g2630RoyalSummon);
 const metadata=(p,source)=>({cost:5,g40PayNormally:true,g568PaymentColors:colors,g1498Grant:{grant:{},delayed:'extra',extraPlayer:p,source:source.cardId,controller:p}});
 function forms(s,p,x,origin){return origin==='extra'?api.extra2295.forms(x):api.faces(api.zoneCard(s,p,x,origin)).map((c,face)=>({c,face}));}
 function permits(s,p,x,c,origin){return origin==='deck'?deckPermits(s,p,x,c):api.costAltPermits568(s,p,x,c,origin);}
 function actions(s,p,options={}){
  const source=sources(s,p)[0],out=[];if(!source)return out;
  for(const origin of options.effectOrigins||['hand','mana','grave','deck','extra'])for(const x of origin==='deck'?[api.peekTop(s,p)].filter(Boolean):s.players[p][origin]||[]){
   if(x.faceDown||!api.canMoveZone(s,p,origin))continue;
   for(const form of forms(s,p,x,origin)){const {c,face}=form;
    if(c.type!=='creature'||!api.canCast(s,p,c,origin)||!api.canEnter(s,p,c,{origin,execution:true}))continue;
    const permission=options.effectOrigins?[null]:[...new Set(permits(s,p,x,c,origin))];if(!permission.length)continue;
    const complex=api.evolutionIsComplex(s,p,c)||c.ultraEvolution||c.graveEvolution;
    const bases=complex?[null]:c.evolution?api.evolutionBases(s,p,c).map(x=>x.uid):c.neoEvolution?[null,...api.evolutionBases(s,p,c).map(x=>x.uid)]:[null];
    for(const baseUid of bases)for(let n=0;n<1000;n++){
     if(n&&!c.g1411BuzzRenda)break;
     const payment={...c,...metadata(p,source),printedCost:c.cost,summonOrigin:origin,executionUid:x.uid,g27BaseUid:baseUid,...(n?{g1411BuzzN:n}:{})};
     if(!api.canPay(s,p,payment))break;
     for(const permit of permission)out.push({kind:'play',alternative:'sixPhoto',role:'royalSummon2630',origin,uid:x.uid,cardId:x.cardId,face,baseUid,manaPermit:permit,...(n?{g1411BuzzN:n}:{}),...(form.psychicBack?{g2295PsychicBack:true}:{}),...(form.dragheartBack?{g2295DragheartBack:true}:{}),...(form.field?{g2387Field:true}:{}),cost:Math.max(colors.length,api.summonCost(s,p,payment)),label:c.name+'を王族の5文明5マナで召喚（ターンの終わりに超次元へ）'+(n?'・バズレンダ追加'+n+'回':'')});
    }
   }
  }return out;
 }
 function alternative(s,p,a,options={}){
  const x=s.players[p][a.origin]?.find(x=>x.uid===a.uid),source=sources(s,p)[0];
  const form=x&&forms(s,p,x,a.origin).find(f=>f.face===(a.face||0)&&!!f.psychicBack===!!a.g2295PsychicBack&&!!f.dragheartBack===!!a.g2295DragheartBack&&!!f.field===!!a.g2387Field);
  if(!source||!form||form.c.type!=='creature'||!(options.effectOrigins?.includes(a.origin)?a.manaPermit===null:permits(s,p,x,form.c,a.origin).includes(a.manaPermit)))throw Error('王族の別コスト召喚を使えません');
  api.cast(s,p,x.uid,false,a.baseUid??null,a.face||0,{...metadata(p,source),...(a.g1411BuzzN?{g1411BuzzN:a.g1411BuzzN}:{}),...(a.g2295PsychicBack?{g1321PsychicBack:true}:{}),...(a.g2295DragheartBack?{g2295DragheartBack:true}:{}),...(a.g2387Field?{g2387Field:true}:{})},a.origin,'王族の別コスト召喚',false,a.manaPermit);
 }
 return{actions,alternative};
}
