// Extra-zone permission belongs to one physical incarnation of its provider.
// Execution still uses the engine's normal payment, evolution and entry paths.
export function createExtraExecutionPermissions2295(api){
 const {card,effective,faces}=api,key=x=>x.uid+'@'+(x.incarnation||0);
 const executable=new Set(['creature','spell','seed','gear','field','aura','castle','artifact','duelist','weapon']);
 function providers(s,p,c){return [...s.players[p].battle,...s.players[p].extra].flatMap(x=>{
  if(x.sealed||x.faceDown)return[];
  const rule=effective(x,s).g2295ExtraPermission;
  if(!rule||rule.sourceZone==='extra'&&!s.players[p].extra.includes(x)||rule.sourceZone!=='extra'&&!s.players[p].battle.includes(x)||rule.selfOnly&&card(x).id!==c.id||rule.manaRace&&!s.players[p].mana.some(y=>!y.faceDown&&faces(api.zoneCard(s,p,y,'mana')).some(f=>String(f.race||'').includes(rule.manaRace)))||rule.types&&!rule.types.includes(c.type)||rule.once&&x.g2295ExtraUsed?.turn===s.turn&&x.g2295ExtraUsed.incarnation===(x.incarnation||0))return[];
  return[{permit:'g2295:'+key(x),source:{uid:x.uid,incarnation:x.incarnation||0},rule}];
 });}
 function permits(s,p,x,c){return x&&!x.faceDown&&executable.has(c.type)&&api.canMoveZone(s,p,'extra')?providers(s,p,c).filter(r=>!r.rule.selfOnly||r.source.uid===x.uid).map(r=>r.permit):[];}
 function source(s,p,c,permit){return providers(s,p,c).find(r=>r.permit===permit);}
 function consume(s,p,c,permit){const row=source(s,p,c,permit);if(!row)return;const x=s.players[p].battle.find(x=>key(x)===row.source.uid+'@'+row.source.incarnation);if(row.rule.once&&x)x.g2295ExtraUsed={turn:s.turn,incarnation:x.incarnation||0};}
 function forms(x){const c=card(x.cardId);return[...api.extraFaces2387(x),...(c.g1085Back&&!c.g2658Faces?[{...x,g1085Awakened:true}]:[])].flatMap(form=>faces(card(form)).map((c,face)=>({c,face,psychicBack:!!form.g1085Awakened,psychicStage:form.g2658Stage,dragheartBack:!!form.dragheartFlipped,field:!!form.g2387Field})));}
 function allMana(s,p,c){return c?.summonOrigin==='extra'&&s.players[p].battle.some(x=>!x.sealed&&!x.faceDown&&effective(x,s).g2295ExtraManaAll);}
 function hosts(s,p,row,c){if(c.type!=='weapon')return[null];const own=api.creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&api.canEquip2358(s,p,x,c));return row.rule.weaponHost==='source'?own.filter(x=>key(x)===row.source.uid+'@'+row.source.incarnation):own;}
 function actions(s,p){
  const out=[];if(![...s.players[p].battle,...s.players[p].extra].some(x=>card(x).g2295ExtraPermission||effective(x,s).g2295ExtraPermission))return out;
  for(const x of s.players[p].extra)for(const form of forms(x)){const {c,face}=form;
   if(x.faceDown||!executable.has(c.type)||!api.canCast(s,p,c,'extra')||c.type!=='spell'&&!api.canEnter(s,p,c,{origin:'extra',execution:true}))continue;
   const rows=providers(s,p,c).filter(r=>!r.rule.selfOnly||r.source.uid===x.uid);if(c.gZeroFour&&api.creatures(s,p).length>=4&&!api.creatures(s,p).some(y=>y.cardId===c.id))for(const row of rows)out.push({kind:'play',alternative:'sixPhoto',role:'extraExecute2295',origin:'extra',uid:x.uid,cardId:x.cardId,face,manaPermit:row.permit,g2295PsychicBack:form.psychicBack,...(form.psychicStage!==undefined?{g2658Stage:form.psychicStage}:{}),g2295DragheartBack:form.dragheartBack,...(form.field?{g2387Field:true}:{}),freeSummon:'G・ゼロ',cost:0,label:c.name+'を超次元ゾーンからG・ゼロで召喚'});
   const complex=api.evolutionIsComplex(s,p,c)||c.ultraEvolution||c.graveEvolution;
   const bases=complex?[null]:c.evolution?api.evolutionBases(s,p,c).map(x=>x.uid):c.neoEvolution?[null,...api.evolutionBases(s,p,c).map(x=>x.uid)]:[null];
   for(const row of rows)for(const host of hosts(s,p,row,c))for(const baseUid of bases)for(let n=0;n<1000;n++){
    if(n&&(!c.g1411BuzzRenda||api.freeSpell(s,p,c)))break;const payment={...c,summonOrigin:'extra',executionUid:x.uid,g27BaseUid:baseUid,...(n?{g1411BuzzN:n}:{})};if(!api.canPay(s,p,payment)&&!(n===0&&api.hasManaTapCost2292(s,p,c)))break;
    out.push({kind:'play',alternative:'sixPhoto',role:'extraExecute2295',origin:'extra',uid:x.uid,cardId:x.cardId,face,baseUid,manaPermit:row.permit,g2295PsychicBack:form.psychicBack,...(form.psychicStage!==undefined?{g2658Stage:form.psychicStage}:{}),g2295DragheartBack:form.dragheartBack,...(form.field?{g2387Field:true}:{}),...(n?{g1411BuzzN:n}:{}),...(host?{g2295Host:{uid:host.uid,incarnation:host.incarnation||0}}:{}),cost:api.summonCost(s,p,payment),label:c.name+'を超次元ゾーンから実行'+(n?'・バズレンダ追加'+n+'回':'')+(host?'・'+card(host).name+'に装備':'')});
   }
  }return out;
 }
 function alternative(s,p,a){const x=s.players[p].extra.find(x=>x.uid===a.uid),form=x&&forms(x).find(f=>f.face===(a.face||0)&&f.psychicBack===!!a.g2295PsychicBack&&f.psychicStage===a.g2658Stage&&f.dragheartBack===!!a.g2295DragheartBack&&f.field===!!a.g2387Field),row=form&&source(s,p,form.c,a.manaPermit);if(!row||!hosts(s,p,row,form.c).some(h=>h?key(h)===a.g2295Host?.uid+'@'+a.g2295Host?.incarnation:!a.g2295Host))throw Error('超次元ゾーンから実行する許可を確認できません');
  const metadata={...(a.g2658Stage!==undefined?{g2658Stage:a.g2658Stage}:{}),...(a.g2387Field?{g2387Field:true}:{}),...(a.g1411BuzzN?{g1411BuzzN:a.g1411BuzzN}:{}),...(a.g2295PsychicBack?{g1321PsychicBack:true}:{}),...(a.g2295DragheartBack?{g2295DragheartBack:true}:{}),...(a.g2295Host?{g2295Host:a.g2295Host}:{})};
  api.cast(s,p,x.uid,!!a.freeSummon,a.baseUid??null,a.face||0,Object.keys(metadata).length?metadata:null,'extra',a.freeSummon||'超次元ゾーンから実行',false,a.manaPermit);
 }
 return{providers,permits,source,consume,forms,allMana,hosts,actions,alternative};
}
