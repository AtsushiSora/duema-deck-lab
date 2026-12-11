export function createRain2755(api,hooks){
 function set(s,t,key,value){s.externalConditions2750??=[{},{}];s.externalConditions2750[t.p][key]=value;}
 function run(s,t){
  if(t.op==='g34_RainMusicValue2755'){set(s,t,'music',t.value);return true;}
  if(t.op==='g34_RainWeatherValue2755'){set(s,t,'rainToday',t.value);hooks.start(s,t,[{op:'RainBottom2755'}]);return true;}
  if(t.op!=='g34_RainBottom2755')return false;
  const x=s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0));if(!x)return true;
  const rain=s.externalConditions2750?.[t.p]?.rainToday;
  if(typeof rain!=='boolean')hooks.start(s,t,[{op:'ExternalFact2742',fact:'rainToday2755',yes:[{op:'RainWeatherValue2755',value:true}],no:[{op:'RainWeatherValue2755',value:false}]}]);
  else if(!rain)api.move(s,[{player:t.p,uid:x.uid,to:'deck',toOwnerDeck:true,destroy:false,controller:t.p}]);
  return true;
 }
 return{run};
}
