import{queueExtraTurn}from'./extra-turns.js?v=0.722.33-tabletop-20261130';
export function createPsychic2378(api,h){const norm=x=>String(x).normalize('NFKC').replace(/\s/g,''),ops=new Set(['g34_StormReveal2378','g34_RumbleName2378','g34_RumbleLook2378']);return{run(s,t){if(!ops.has(t.op))return false;
 if(t.op==='g34_StormReveal2378'){
  const ids=h.look(s,{...t,n:1,public:true,g1826PublicReveal:true}),x=s.players[t.p].deck.find(x=>ids.includes(x.uid));for(const uid of ids)h.release(s,t.p,uid);
  if(x&&api.faces(api.card(x)).some(c=>String(c.race||'').includes('ドラゴン'))){if(t.extraTurn2378){if(api.canAddTurn(s,t.p)){queueExtraTurn(s,t.p,{source:t.source});api.log(s,t.p,'extraTurn',api.card(t.source).name+'で追加ターンを得る',{cardId:t.source});}}else h.start(s,t,[{op:'Awaken1095',g1102DirectAwaken:true}]);}
 }else if(t.op==='g34_RumbleName2378'){
  const names=new Map();for(const c of api.allCards())for(const f of api.faces(c))if(!names.has(norm(f.name)))names.set(norm(f.name),{name:f.name,id:c.id});
  api.choice(s,t,'カード名を宣言してから山札の一番下を見る',[...names.values()].map(x=>api.opt(x.name,x.name,0,x.id)));
 }
 return true;
 },chosen(s,t,v){if(!ops.has(t.op))return false;
 if(t.op==='g34_RumbleName2378'){
  api.log(s,t.p,'declare',api.card(t.source).name+'でカード名を宣言：'+v,{cardId:t.source});const ids=h.look(s,{...t,n:1,fromBottom:true}),x=s.players[t.p].deck.find(x=>ids.includes(x.uid));if(!x)return true;
  const matched=api.faces(api.card(x)).some(c=>norm(c.name)===norm(v)),peek=ids.map(uid=>({id:s.players[t.p].deck.find(x=>x.uid===uid).cardId,label:'確認した山札'}));
  api.choice(s,{...t,op:'g34_RumbleLook2378',ids,matched,cardId2378:x.cardId,g585Peek:peek,...(api.lookPublic(s,t.p)?{g1660PublicPeek:peek}:{})},matched?'一致したカードを公開し、山札をシャッフルして覚醒する？':'宣言したカードと不一致',[...(matched?[api.opt('公開して覚醒',true,20)]:[]),api.opt(matched?'覚醒しない':'確認',null,0)]);
 }else if(t.op==='g34_RumbleLook2378'){
  for(const uid of t.ids)h.release(s,t.p,uid);
  if(v&&t.matched){api.log(s,t.p,'reveal',api.card(t.source).name+'で公開：'+api.card(t.cardId2378).name,{cardId:t.cardId2378});api.shuffleLibrary(s,t.p);h.start(s,t,[{op:'Awaken1095',g1102DirectAwaken:true}]);}
 }
 return true;
 }};}
