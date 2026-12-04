// Choose physical participants before resolving ordered effect battles.
export function createPairedEffects2368(api,h){
 const {card,cost,creatures,put,choice,opt,skip,targetOptions}=api,ref=x=>({uid:x.uid,incarnation:x.incarnation||0});
 const ops=new Set(['g34_Baromea2368','g34_BaromeaSeal2368','g34_Puppet2368','g34_PuppetOwn2368','g34_PuppetEnemy2368','g34_PuppetOrder2368']);
 const rows=(s,t,p)=>targetOptions(s,t.p,creatures(s,p).filter(x=>!x.sealed&&!x.faceDown)).map(o=>({...o,value:ref(s.players[p].battle.find(x=>x.uid===o.value))}));
 const ownRows=(s,t)=>rows(s,t,t.p).filter(o=>t.own.some(r=>r.uid===o.value.uid&&r.incarnation===o.value.incarnation)&&!t.used.includes(o.value.uid));
 function fight(s,t,i){const pair=t.pairs[i];put(s,{...t,op:'g34_PuppetOrder2368',pairs:t.pairs.filter((x,j)=>j!==i)});const a=h.unit(s,t.p,pair.own),b=h.unit(s,1-t.p,pair.enemy);if(a&&b)api.battle(s,t.p,a,1-t.p,b);}
 return{run(s,t){if(!ops.has(t.op))return false;switch(t.op){
 case'g34_Baromea2368':{const options=rows(s,t,1-t.p);if(options.length)choice(s,t,'墓地から出せるコストの基準と封印を付ける相手クリーチャーを選ぶ',options);break;}
 case'g34_BaromeaSeal2368':{const x=h.unit(s,1-t.p,t.enemy);if(x)api.seal(s,1-t.p,[x.uid],1);break;}
 case'g34_Puppet2368':put(s,{...t,op:'g34_PuppetOwn2368',own:creatures(s,t.p).filter(x=>!x.sealed&&!x.faceDown).map(ref),used:[],pairs:[]});break;
 case'g34_PuppetOwn2368':{const r=ownRows(s,t);if(!r.length||!rows(s,t,1-t.p).length){put(s,{...t,op:'g34_PuppetOrder2368'});break;}choice(s,t,'バトルを組む自分のクリーチャーを選ぶ（すべての組を先に決める）',[...r,skip()]);break;}
 case'g34_PuppetEnemy2368':{const r=rows(s,t,1-t.p);if(!r.length){put(s,{...t,op:'g34_PuppetOwn2368'});break;}choice(s,t,'このクリーチャーとバトルさせる相手を選ぶ（任意・同じ相手も選べる）',[...r,skip()]);break;}
 case'g34_PuppetOrder2368':{const pairs=t.pairs.filter(r=>h.unit(s,t.p,r.own)&&h.unit(s,1-t.p,r.enemy));if(!pairs.length)break;if(pairs.length===1){fight(s,{...t,pairs},0);break;}choice(s,{...t,pairs},'選んだバトルを行う順番を選ぶ',pairs.map((r,i)=>opt(card(h.unit(s,t.p,r.own)).name+' 対 '+card(h.unit(s,1-t.p,r.enemy)).name,i,10)));break;}
 }return true;},chosen(s,t,v){if(!ops.has(t.op))return false;switch(t.op){
 case'g34_Baromea2368':{const x=h.unit(s,1-t.p,v);if(x)h.start(s,t,[{op:'Select',origin:'grave',n:1,deploy:true,optional:true,filter:{creature:true,...(cost(api.effective(x,s))===Infinity?{}:{max:cost(api.effective(x,s))})}},{op:'BaromeaSeal2368',enemy:v}]);break;}
 case'g34_PuppetOwn2368':if(v)put(s,{...t,op:'g34_PuppetEnemy2368',first:v,used:[...t.used,v.uid]});else put(s,{...t,op:'g34_PuppetOrder2368'});break;
 case'g34_PuppetEnemy2368':put(s,{...t,op:'g34_PuppetOwn2368',pairs:v?[...t.pairs,{own:t.first,enemy:v}]:t.pairs});break;
 case'g34_PuppetOrder2368':fight(s,t,v);break;
 }return true;}};
}
