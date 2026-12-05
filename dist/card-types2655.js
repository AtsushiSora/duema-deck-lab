// CR203 card types; evolution, Psychic, GR and Dream are special types (CR204).
export function cardTypes2655(c){
 if(c.seedCreature||c.natureAce4||c.aceCivilization)return ['seed','creature'];
 return [c.forbiddenCore?'core':c.ritual?'nebula':c.startCard?.kind==='zeroryu'?'ritual':c.startCard?.kind==='dokindam'?'heartbeat':c.dragheart&&c.type==='field'?'fortress':c.type].filter(Boolean);
}
export function createCardTypes2655(api,{look,start,zoneMove}){
 const {card,faces,put,choice,opt}=api;
 const types=c=>[...new Set(faces(c).flatMap(cardTypes2655))];
 function manaTypes(s,p,c){return new Set(s.players[p].mana.filter(x=>!x.faceDown&&!(c.summonOrigin==='mana'&&c.executionUid===x.uid)).flatMap(x=>types(api.zoneCard(s,p,x,'mana')))).size;}
 const discount=(s,p,c)=>c.g2655Miroku?manaTypes(s,p,c)*7:0;
 const minimum=(s,p,c)=>c.g2655Miroku&&manaTypes(s,p,c)>0?5:0;
 const row=(s,t,r)=>s.players[t.p].deck.find(x=>x.uid===r.uid&&(x.zoneSerial||0)===r.serial);
 // Each selected card needs a different representative type. Reassigning a
 // previous hybrid/twin lets the player choose ordinary cards in either order.
 function distinct(rows){
  const assigned=new Map();
  function match(i,visited){for(const type of rows[i]){if(visited.has(type))continue;visited.add(type);if(!assigned.has(type)||match(assigned.get(type),visited)){assigned.set(type,i);return true;}}return false;}
  return rows.every((_,i)=>match(i,new Set()));
 }
 function run(s,t){
  if(t.op==='g34_MirokuReveal2655'){
   const ids=look(s,{...t,n:7,public:true}),refs=ids.map(uid=>{const x=s.players[t.p].deck.find(y=>y.uid===uid);return{uid,serial:x.zoneSerial||0};});
   put(s,{...t,op:'g34_MirokuPick2655',refs,selected:[],g585Peek:refs.map(r=>({id:card(row(s,t,r)).id,label:'公開した山札'}))});return true;
  }
  if(t.op!=='g34_MirokuPick2655')return false;
  const selected=t.selected.map(r=>row(s,t,r)).filter(Boolean),rows=t.refs.filter(r=>!t.selected.some(v=>v.uid===r.uid)&&row(s,t,r));
  const options=rows.filter(r=>distinct([...selected,row(s,t,r)].map(x=>types(api.zoneCard(s,t.p,x,'deck'))))).map(r=>{const x=row(s,t,r);return opt(card(x).name,r,10,x.cardId);});
  choice(s,t,'異なるカードタイプを持つカードを手札へ（'+selected.length+'枚選択済み）',[...options,opt('この枚数で確定',null,0)]);return true;
 }
 function chosen(s,t,v){
  if(t.op!=='g34_MirokuPick2655')return false;
  if(v){if(!t.selected.some(r=>r.uid===v.uid)&&row(s,t,v)&&distinct([...t.selected,v].map(r=>row(s,t,r)).filter(Boolean).map(x=>types(api.zoneCard(s,t.p,x,'deck')))))put(s,{...t,selected:[...t.selected,v]});}
  else{
   for(const r of t.selected)if(row(s,t,r))zoneMove(s,t.p,'deck',r.uid,'hand',t);
   start(s,t,[{op:'LookRest530',ids:t.refs.map(r=>r.uid),rest:'bottom'}]);
  }
  return true;
 }
 return{discount,minimum,run,chosen};
}
