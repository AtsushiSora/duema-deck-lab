// Pending abilities retain their physical source; awakening never counts as entry.
export function createPsychic2372(api,h){
 const ops=new Set(['g34_YamiMill2372','g34_YamiAwaken2372']);
 return{run(s,t){if(!ops.has(t.op))return false;if(t.op==='g34_YamiMill2372'){const n=s.players[t.p].grave.length;if(n)api.choice(s,{...t,n},'墓地と同じ枚数を山札から墓地に置く？',[api.opt('使う',true,10),api.skip()]);}else{const r=h.host(s,t);if(r?.p===t.p&&!r.x.sealed&&!r.x.g1085Awakened&&s.players[t.p].grave.length>=10)api.awakenPsychic(s,t.p,r.x);}return true;},chosen(s,t,v){if(!ops.has(t.op))return false;if(t.op==='g34_YamiMill2372'&&v)api.mill(s,t.p,t.n,{together:true});return true;}};
}
