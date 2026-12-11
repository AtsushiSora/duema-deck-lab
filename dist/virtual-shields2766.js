export function createVirtualShields2766(api){
 function run(s,t){if(t.op!=='g34_VirtualJoy2766')return false;if(!api.consented(s)){api.askConsent(s,{...t,resumeTask:t});return true;}api.log(s,t.p,'virtualPackGift','相手へ未開封の仮想パックを1つプレゼント（対戦外）',{cardId:t.source});api.put(s,...[s.active,1-s.active].map(p=>({...t,p,op:'g34_VirtualPack2761',mode:'joy'})));return true;}
 return{run};
}
