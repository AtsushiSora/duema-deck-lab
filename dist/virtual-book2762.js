import{VIRTUAL_BOOK_POOL2762}from'./virtual-book-pool2762.js';
// An explicitly approved app draw replaces the unavailable physical page index.
export function createVirtualBook2762(api){
 function run(s,t){if(t.op!=='g34_VirtualBook2762')return false;if(!api.virtualConsent2761(s)){api.askVirtualConsent2761(s,{...t,resumeTask:t});return true;}api.choice(s,{...t,op:'g34_VirtualBookOffer2762'},'仮想本の簡易抽選を使いますか？ 当時の対応済みクリーチャーから候補8体を抽選します。実物のページ配置・出現確率は再現しません。',[api.opt('候補を抽選する',true,20),api.opt('使わない',false,0)]);return true;}
 function chosen(s,t,v){
  if(t.op==='g34_VirtualBookOffer2762'){
   if(v!==true)return true;
   const pool=[...VIRTUAL_BOOK_POOL2762];for(let i=0;i<Math.min(8,pool.length);i++){const j=i+Math.floor(api.random(s)*(pool.length-i));[pool[i],pool[j]]=[pool[j],pool[i]];}
   const candidates=pool.slice(0,8);api.log(s,t.p,'virtualBookDraw','仮想本の簡易抽選：候補'+candidates.length+'体（実物の掲載ページは再現しません）',{cardId:t.source});
   api.choice(s,{...t,op:'g34_VirtualBookPick2762',candidates,g1660PublicPeek:candidates.map(id=>({id,label:'仮想本の候補'}))},'変身するクリーチャーを1体選ぶ。名前・文明・コスト・種族・パワー・能力ごと、場を離れるまで変わります。',candidates.map(id=>api.opt(api.card(id).name,id,api.cost(api.card(id)),id)));return true;
  }
  if(t.op==='g34_VirtualBookPick2762'){if(!t.candidates.includes(v))throw Error('仮想本の候補を確認してください');api.copyBook2762(s,t,v);return true;}
  return false;
 }
 return{run,chosen};
}
