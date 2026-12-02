export function createDragheart2379(api,h){const op='g34_DiabolosDiscard2379',after='g34_DiabolosAfter2379';return{run(s,t){if(t.op!==op&&t.op!==after)return false;const host=s.players[t.p].battle.find(x=>x.uid===t.uid&&(x.incarnation||0)===(t.incarnation||0)),hand=s.players[t.p].hand;
 if(t.op===after){if(t.n===2&&host&&api.card(host).type==='weapon')api.dragonRelease1361(s,t.p,host,{fortress:true});return true;}
 if(!host||api.card(host).type!=='weapon')return true;
 const selected=t.selected||[],rows=hand.filter(x=>!selected.some(r=>r.uid===x.uid)&&h.matches(s,t.p,x,{creature:true}));
 if(selected.length===2){if(selected.every(r=>hand.some(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial)))api.discardSelected(s,t.p,selected.map(r=>r.uid),t.source,t.p,null,null,{...t,op:after,g1528AllowZero:true});return true;}
 if(rows.length<2-selected.length)return true;
 api.choice(s,{...t,selected},'龍解：捨てるクリーチャーを2枚選ぶ',[...rows.map(x=>api.opt(api.card(x).name,{uid:x.uid,serial:x.zoneSerial||0},5-Math.min(100,api.cost(api.card(x))),x.cardId)),api.skip()]);return true;
 },chosen(s,t,v){if(t.op!==op)return false;if(v)api.put(s,{...t,selected:[...t.selected,v]});return true;}};}
