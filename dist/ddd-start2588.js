// Reuse native DDD continuations, modal effects, shield breaks and per-turn untap history.
export function createDddStart2588(api,{start,host,neo}){
 const {put,task,choice,opt,card,remove,clear,creatures}=api;
 const graveRefs=(s,t)=>t.selected.map(r=>s.players[t.p].grave.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial));
 const untapped=(s,p)=>creatures(s,p).filter(x=>!x.sealed&&!x.faceDown&&!x.tapped);
 function run(s,t){const own=s.players[t.p];switch(t.op){
  case'g34_GraveDDD2588':{
   if(graveRefs(s,t).some(x=>!x)){put(s,{...t,selected:[]});break;}
   const rows=own.grave.filter(x=>!t.selected.some(r=>r.uid===x.uid));
   choice(s,t,'D・D・D：山札の下に戻す墓地のカードを13枚選ぶ（'+t.selected.length+'/13）',[
    ...(t.selected.length<13?rows.map(x=>opt(card(x).name,{uid:x.uid,serial:x.zoneSerial||0},10,x.cardId)):[]),
    ...(t.selected.length===13?[opt('選んだ13枚をシャッフルして戻す','finish',30)]:[]),
    ...(t.selected.length?[opt('選び直す','reset',-100)]:[])]);break;
  }
  case'g34_RussellModes2588':{
   const modes=[{label:'相手のマナ1枚をタップし、次の自分のターンまでアンタップさせない',defs:[{op:'RussellMana2588'}]},{label:'このクリーチャーで相手のシールドを1つブレイクする',defs:[{op:'Break497',n:1,g747CreatureBreak:true,g913DepartedBreaker:true}]}];
   if(neo(s,t))modes.push({label:'両方使う（マナをタップ→シールドをブレイク）',defs:modes.flatMap(m=>m.defs)});
   start(s,t,[{op:'Choose',g184Modes:true,modes}]);break;
  }
  case'g34_RussellMana2588':{
   const rows=s.players[1-t.p].mana;
   if(rows.length)choice(s,t,'タップしてアンタップを禁止する相手のマナを1枚選ぶ',rows.map((x,i)=>opt(x.faceDown?'裏向きのマナ'+(i+1):card(x).name,{uid:x.uid,serial:x.zoneSerial||0},x.tapped?5:15,x.faceDown?null:x.cardId)));break;
  }
  case'g34_ChaosStart2588':{
   const h=s.g472Untapped,current=own.battle.flatMap(api.allLayers).map(x=>x.uid+'@'+(x.incarnation||0));
   const n=h?.turn===s.turn?h.groups.filter(g=>g.some(k=>h.controllers?h.controllers[k]&(1<<t.p):current.includes(k))).length:0;
   put(s,{...t,op:'g34_ChaosTap2588',remaining:n});break;
  }
  case'g34_ChaosTap2588':
   if(t.remaining&&untapped(s,1-t.p).length){put(s,{...t,remaining:t.remaining-1});start(s,t,[{op:'OpponentSelect',n:1,tap:true,filter:{creature:true,untapped:true}}]);}
   else if(!untapped(s,1-t.p).length)start(s,t,[{op:'Offer',defs:[{op:'ShieldTop',n:2,g779Simultaneous:true}]}]);
   break;
  case'g34_OopartsFinal2588':
   if(!s.finalUsed?.[t.p]){(s.finalUsed??=[false,false])[t.p]=true;(s.finalHistory??=[false,false])[t.p]=true;put(s,{...t,op:'g9Number',family:'ooparts2588'});}break;
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_GraveDDD2588':
   if(v==='reset')put(s,{...t,selected:[]});
   else if(v==='finish'){
    const rows=graveRefs(s,t);if(rows.length!==13||rows.some(x=>!x))break;
    // QA47938: the thirteen cards must exist, but Apul need not allow their departure.
    const moved=api.canMoveZone(s,t.p,'grave')?rows.map(x=>remove(s.players[t.p].grave,x.uid)):[];
    for(const x of moved)clear(x,'deck');
    if(moved.length)api.addZone(s,t.p,'deck',...api.shuffled(moved,Math.floor(api.random(s)*4294967296)));
    api.log(s,t.p,'dddCost',card(t.source).name+'：墓地の13枚を選び、'+moved.length+'枚をシャッフルして山札の下へ',{cardId:t.source});
   }else if(v&&t.selected.length<13&&!t.selected.some(r=>r.uid===v.uid)&&s.players[t.p].grave.some(x=>x.uid===v.uid&&(x.zoneSerial||0)===v.serial))put(s,{...t,selected:[...t.selected,v]});
   break;
  case'g34_RussellMana2588':{
   const x=s.players[1-t.p].mana.find(x=>x.uid===v?.uid&&(x.zoneSerial||0)===v.serial);
   if(x){api.tapMana2685(s,1-t.p,x);(x.tapLocks??=[]).push(t.p);api.log(s,t.p,'tapMana',card(t.source).name+'で相手のマナをタップし、次の自分のターンのはじめまでアンタップを禁止',{cardId:x.cardId});}break;
  }
  case'g9Number':
   if(t.family!=='ooparts2588')return false;
   api.log(s,t.p,'declare',card(t.source).name+'：'+v+'を宣言',{cardId:t.source});
   start(s,t,[{op:'Sweep',to:'grave',filter:{element:true,exactCost:v}},{op:'Lock',limit:{kind:'g2588ExactExecution',cost:v}}]);break;
  default:return false;
 }return true;}
 return{run,chosen};
}
