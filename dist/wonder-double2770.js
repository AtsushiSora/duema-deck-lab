// One additional payment; the two spell resolutions keep one physical pending card.
export function createWonderDouble2770(api){
 const {card,faces,put,task,choice,opt,cast}=api;
 const source=(s,t)=>s.players[t.p][t.args[5]]?.find(x=>x.uid===t.args[0]&&(x.zoneSerial||0)===t.serial);
 function payment(t,dual){const old=t.args[4],front=faces(card(t.source))[dual?0:t.args[3]||0],back=faces(card(t.source))[1],base={...front,...(typeof old==='object'?old:old!==null?{cost:old}:{})};return{...base,g2770Handled:true,...(dual?{g2770Dual:true,g2770ExtraCost:back.cost,g568PaymentColors:[...new Set([...(base.g568PaymentColors??api.colors(front)),...api.colors(back)])]}:{})};}
 function dualAllowed(s,t){const next={...s,players:s.players.map((o,p)=>p===t.p?{...o,spellsThisTurn:(o.spellsThisTurn||0)+1}:o),g37Spells:[...(s.g37Spells||[null,null])]};next.g37Spells[t.p]={turn:s.turn,n:(s.g37Spells?.[t.p]?.turn===s.turn?s.g37Spells[t.p].n:0)+1};return api.canCast(s,t.p,faces(card(t.source))[0],t.args[5],source(s,t)?.cardOwner??t.p)&&api.canCast(next,t.p,faces(card(t.source))[1],t.args[5],source(s,t)?.cardOwner??t.p)&&api.canPay(s,t.p,payment(t,true));}
 function begin(s,p,c,args){const x=s.players[p][args[5]]?.find(x=>x.uid===args[0]);if(!card(c.id)?.g2770Wonder||args[1]||args[4]?.g2770Handled||!x||api.handAbilityIgnored(s,x))return false;put(s,task('g34_Wonder2770',p,c.id,{args,serial:x.zoneSerial||0}));return true;}
 function run(s,t){if(t.op==='g34_WonderSecond2770'){api.resumeWonder2770(s,t);return true;}if(t.op!=='g34_Wonder2770')return false;if(!source(s,t))return true;const one=payment(t,false),dual=payment(t,true);choice(s,t,'片面だけ使うか、ワンダブルで両方使うか選ぶ',[
  ...(api.canPay(s,t.p,one)?[opt('選んだ片面だけ（'+api.summonCost(s,t.p,one)+'マナ）',false,5)]:[]),
  ...(dualAllowed(s,t)?[opt('ワンダブル：計略の手→陰謀の手（'+api.summonCost(s,t.p,dual)+'マナ）',true,15)]:[]),opt('使用をやめる',null,-1000)]);return true;}
 function chosen(s,t,v){if(t.op!=='g34_Wonder2770')return false;if(!source(s,t)||typeof v!=='boolean')return true;if(v&&!dualAllowed(s,t))return true;const args=[...t.args];args[3]=v?0:args[3];args[4]=payment(t,v);cast(s,t.p,...args);return true;}
 function finishFirst(s,f){if(!f.g2770Execution)return false;api.combatFinish2770(s,f);api.afterWonderSpell2770(s,f);const p=f.caster,prior=f.g2770Prior,execution=f.g2770Execution;delete f.g2770Execution;s.extSpells.splice(s.extSpells.indexOf(f),1);if(!f.g1647EarlyMoved&&!f.virtual){(s.players[p].g34Holding??=[]).push(f.inst);api.enqueue(s,p,{source:f.inst.cardId,effect:'extended',g1726Continue:true,g1726Prior:prior,task:task('g34_WonderSecond2770',p,f.inst.cardId,{uid:f.inst.uid,execution,firstSpell:f.spell,to:f.to,owner:f.owner,g2510ForceOwnerGrave:!!f.g2510ForceOwnerGrave})});}return true;}
 return{begin,run,chosen,finishFirst};
}
