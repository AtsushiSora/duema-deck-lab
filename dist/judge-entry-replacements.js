// A revealed card replaces its own judge deck-bottom move, independently of
// the judge's reward. Replacement entry must not chain into another replacement.
export function createJudgeEntryReplacements2301(api){
 const source=(s,t)=>s.players[t.p].deck.find(x=>x.uid===t.target&&(x.zoneSerial||0)===t.serial);
 const allowed=(s,p,x)=>x&&api.canMoveZone(s,p,'deck')&&api.canEnter(s,p,api.card(x),{origin:'deck',execution:false});
 function schedule(s,p,uid,won,resume=[]){
  const x=s.players[p].deck.find(x=>x.uid===uid),rule=x&&api.card(x).g2301JudgeEntry;
  if(!rule||rule.winOnly&&!won||!allowed(s,p,x))return false;
  api.put(s,api.task('g34_JudgeEntry2301',p,x.cardId,{target:uid,serial:x.zoneSerial||0,optional:!!rule.optional,resume}));return true;
 }
 function finish(s,t,accept){
  const x=source(s,t);api.put(s,...t.resume);
  if(!accept||!allowed(s,t.p,x))return;
  api.remove(s.players[t.p].deck,x.uid);
  for(const key of ['g35Protected','g34Protected'])if(s.players[t.p][key])s.players[t.p][key]=s.players[t.p][key].filter(uid=>uid!==x.uid);
  api.clear(x,'battle');api.enter(s,t.p,x,null,{origin:'deck',execution:false,replacement:true});
  api.log(s,t.p,'judgeEntryReplacement',api.card(x).name+'をガチンコ・ジャッジの山札下への移動を置換して出す（召喚ではありません）',{cardId:x.cardId});api.deckCheck(s,t.p);
 }
 function run(s,t){
  if(t.op!=='g34_JudgeEntry2301')return false;
  if(!source(s,t)||!allowed(s,t.p,source(s,t))){api.put(s,...t.resume);return true;}
  if(t.optional)api.choice(s,t,'見せたクリーチャーを山札の下に置くかわりに出す？',[api.opt('バトルゾーンに出す',true,20,t.source),api.skip()]);
  else finish(s,t,true);return true;
 }
 function chosen(s,t,v){if(t.op!=='g34_JudgeEntry2301')return false;finish(s,t,v===true);return true;}
 return{schedule,run,chosen};
}
