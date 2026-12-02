// Snapshot the whole untap event before notifications; already untapped cards never count.
export function createSaint2374(api,h){
 return{run(s,t){if(t.op!=='g34_SaintEnd2374')return false;const rows=s.players[t.p].battle.filter(x=>x.tapped&&!x.sealed&&!x.faceDown&&api.canUntap(x)&&String(api.effective(x,s).race||'').includes('ハンター')),n=rows.filter(x=>api.isCreature(s,x)&&api.colors(api.effective(x,s)).includes('光')).length;for(const x of rows)x.tapped=false;for(const x of rows)h.untapped(s,t.p,x);if(n)api.choice(s,t,'アンタップした光のハンターの数までシールドを増やす',Array.from({length:n+1},(_,i)=>api.opt(i+'枚',i,i<s.players[t.p].deck.length?i*5:-100)));return true;},chosen(s,t,v){if(t.op!=='g34_SaintEnd2374')return false;if(v)api.shieldTop(s,t.p,api.card(t.source),null,{count:v});return true;}};
}
