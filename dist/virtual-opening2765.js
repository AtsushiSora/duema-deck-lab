// CR103.3: the optional starting creature is chosen before opening shields and hand.
export function createVirtualOpening2765(api){
 function next(s,t){const seats=t.seats||[s.first,1-s.first],p=seats[0];if(p===undefined){api.finishOpening2765(s);return;}const x=s.players[p].deck.find(x=>api.card(x).g2765Opening);if(!x){next(s,{...t,seats:seats.slice(1)});return;}api.choice(s,{...t,op:'g34_VirtualOpeningOffer2765',p,seats,uid:x.uid},'ゲーム開始時：相手に未開封の仮想パックを6つ贈り、Forbidden New Year を場に置きますか？',[api.opt('6パックを贈って場に置く',true,20),api.opt('置かずに山札へ残す',false,0)]);}
 function run(s,t){if(t.op==='g34_VirtualOpening2765'){next(s,t);return true;}if(t.op==='g34_VirtualOpeningCommit2765'){api.placeOpening2765(s,t.p,t.uid,t.product);next(s,{...t,op:'g34_VirtualOpening2765',seats:t.seats.slice(1)});return true;}return false;}
 function chosen(s,t,v){if(t.op!=='g34_VirtualOpeningOffer2765')return false;if(v===true)api.put(s,{...t,op:'g34_VirtualPack2761',mode:'newyeargift'});else next(s,{...t,op:'g34_VirtualOpening2765',seats:t.seats.slice(1)});return true;}
 return{run,chosen};
}
