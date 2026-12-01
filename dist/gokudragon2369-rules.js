// Physical summoned units remain identifiable through later evolution and replacement.
export function createGokudragon2369(api,h){
 const {card,cost,put,choice,opt,skip}=api,ops=new Set(['g34_Onsen2369','g34_OnsenReturn2369','g34_Gokudragon2369']);
 return{run(s,t){if(!ops.has(t.op))return false;switch(t.op){
 case'g34_Onsen2369':{const host=h.host(s,t.subject);if(host&&!host.x.sealed&&!host.x.faceDown&&(host.x.cardOwner??host.p)===t.p)choice(s,t,card(t.source).name+'：召喚したクリーチャーを表向きで山札の上に置いて出し直す？',[opt('出し直す',true,20,host.x.cardId),skip()]);break;}
 case'g34_OnsenReturn2369':{const x=s.players[t.p].deck.find(x=>x.uid===t.returning.uid&&(x.zoneSerial||0)===t.returning.serial);if(x?.faceUp){h.start(s,t,[{op:'Put',origin:'deck',target:x.uid,g2002Serial:x.zoneSerial||0}]);}break;}
 case'g34_Gokudragon2369':h.start(s,t,[{op:'Mill',opponent:true,n:Math.max(0,s.players[1-t.p].deck.length-2),g1042Together:true}]);break;
 }return true;},chosen(s,t,v){if(!ops.has(t.op))return false;if(t.op==='g34_Onsen2369'&&v){const host=h.host(s,t.subject);if(host&&!host.x.sealed&&!host.x.faceDown&&(host.x.cardOwner??host.p)===t.p){put(s,{...t,op:'g34_OnsenReturn2369',returning:{uid:host.x.uid,serial:(host.x.zoneSerial||0)+1}});api.move(s,[{player:host.p,uid:host.x.uid,to:'deckTop',g2369FaceUpDeck:true,orderDeckTop:true,destroy:false,toOwnerDeck:true,controller:t.p}]);}}return true;}};
}
