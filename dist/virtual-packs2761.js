import{VIRTUAL_PRODUCTS2761}from'./virtual-product-pools2761.js';
// User-approved casual rule: five independently and uniformly sampled printed names.
// No retail rarity/collation claim; packets never modify a saved deck.
export function virtualProducts2761(mode='any'){
 return VIRTUAL_PRODUCTS2761.filter(p=>mode==='victory'?/^(r(?:0[5-9]|1[0-2])|x(?:0[8]|1[1-6])[ab]?)$/.test(p.code):(mode==='legend'||mode==='packevolution')?/^(r(?:17|18|19|20)|x(?:19|20|21|22)[ab]?)$/.test(p.code):mode==='yappo'?/^rp(?:09|10|11|12)$/.test(p.code):true);
}
export function createVirtualPacks2761(api){
 const{choice,opt,put}=api,actors=s=>s.externalFactActors2742||[0,0];
 const consented=s=>s.virtualConsent2761?.every(x=>x===true);
 const pending=(s,t)=>(s.players[t.p].g34Holding||[]).filter(x=>t.uids?.includes(x.uid));
 const groups={old:'DM 基本〜覚醒',r:'DMR エピソード〜革命',rp:'DMRP 新章〜王来MAX',x:'DMX・DMEX',new:'2022年以降'};
 const group=p=>/^\d{2}(rp|ex)/.test(p.code)?'new':/^rp/.test(p.code)?'rp':/^r/.test(p.code)?'r':/^(x|ex)/.test(p.code)?'x':'old';
 function askConsent(s,t){
  if(consented(s)){if(t.resumeTask)put(s,t.resumeTask);else s.decision=t.resumeDecision||null;return;}
  const seat=s.virtualConsent2761?.[0]===true?1:0;
  choice(s,{...t,op:'g34_VirtualConsent2761',seat},'仮想パック・本の簡易ルールに同意しますか？\nパックは選んだ商品の対応済み収録名から、各名が同じ確率・重複ありで5枚を抽選します。実物の封入率とは異なります。全収録名が対応済みの商品だけ選べます。\n本は2002〜2021年の対応済みクリーチャーから候補8体を抽選し、選んだ1体へ全体が変身します。実物のページ配置は再現しません。\nパックシールドは離れる時に5枚へ展開し、ブレイク時は通常のS・トリガーを使えます。写真撮影・SNS投稿は省略します。',[opt('この対戦の簡易ルールに同意する',true,0),opt('同意せず、この対戦を中断する',false,0)],actors(s)[seat]);s.decision.externalFact2742=true;
 }
 function selectProduct(s,t){const rows=virtualProducts2761(t.mode),filtered=rows.filter(p=>!t.group||group(p)===t.group),page=t.page||0;
  if(!t.group&&rows.length>12){const present=[...new Set(rows.map(group))];choice(s,{...t,op:'g34_VirtualProductGroup2761'},'開封する仮想パックのシリーズを選ぶ',present.map(k=>opt(groups[k],k,0)),t.productChooser??t.p);return;}
  choice(s,{...t,op:'g34_VirtualProduct2761'},'開封する仮想パックを選ぶ（5枚・各収録名が同じ確率・重複あり）',filtered.slice(page*12,page*12+12).map(p=>opt(p.name,p.code,0)).concat(page?[opt('前のページ','prev',0)]:[],(page+1)*12<filtered.length?[opt('次のページ','next',0)]:[],t.group?[opt('シリーズ選択へ戻る','back',0)]:[]),t.productChooser??t.p);
 }
 function draw(s,t){const product=virtualProducts2761(t.mode).find(p=>p.code===t.product);if(!product)throw Error('仮想パックの商品を確認してください');if(t.mode==='packevolution'){put(s,{...t,op:'g34_VirtualEvolutionContinue2767'});return;}if(t.mode==='joy'){api.addVirtualShield2766(s,t.p,product.code);return;}if(t.mode==='newyeargift'){put(s,{...t,op:'g34_VirtualOpeningCommit2765'});return;}if(t.mode==='packseal'){api.sealVirtualPacket2764(s,t,product.code);return;}const ids=Array.from({length:5},()=>product.cards[Math.floor(api.random(s)*product.cards.length)]),rows=api.virtualInstances2761(s,t.p,ids,t.product);(s.players[t.p].g34Holding??=[]).push(...rows);const next={...t,uids:rows.map(x=>x.uid)};api.log(s,t.p,'virtualPackOpened',product.name+'の仮想パックを開封（5枚）',{cardId:t.source});
  if(t.mode==='yappo'){api.virtualGRBatch2761(s,next);return;}
  if(['decky','holy','dragon'].includes(t.mode)){put(s,{...next,op:'g34_VirtualExecute2763'});return;}
  if(t.mode==='thanks'){for(const x of rows){api.remove(s.players[t.p].g34Holding,x.uid);api.addZone(s,t.p,'hand',x);}api.start(s,t,[{op:'UntapMana',n:999}]);return;}
  if(t.mode==='mother')for(const x of rows)api.log(s,t.p,'reveal',api.card(x).name+'を仮想パックから公開',{cardId:x.cardId,uid:x.uid});
  put(s,{...next,op:'g34_VirtualPick2761',drafter:t.p});
 }
 function cleanup(s,t){for(const x of pending(s,t))api.remove(s.players[t.p].g34Holding,x.uid);}
 function pick(s,t){const rows=pending(s,t),owner=t.drafter??t.p;
  if(!rows.length)return;
  if(t.mode==='mother'){const eligible=rows.filter(x=>api.card(x).type==='creature'&&api.cost(api.card(x))<=s.players[t.p].mana.length&&api.canVirtualPut2761(s,t.p,x,false));if(!eligible.length){cleanup(s,t);return;}choice(s,t,'マナの枚数以下のコストを持つ、出すクリーチャーを1体選ぶ',eligible.map(x=>opt(api.card(x).name,x.uid,api.cost(api.card(x)),x.cardId)));return;}
  choice(s,t,t.mode==='legend'?'残り'+rows.length+'枚から、自分の手札に加える1枚を選ぶ':'仮想パックから手札に加える1枚を選ぶ',rows.map(x=>opt(api.card(x).name,x.uid,api.cost(api.card(x)),x.cardId)),owner);
 }
 function run(s,t){switch(t.op){
  case'g34_VirtualConsent2761':askConsent(s,t);return true;
  case'g34_VirtualPack2761':if(!consented(s)){askConsent(s,{...t,resumeTask:t});return true;}if(t.mode==='yappo'){put(s,{...t,op:'g34_VirtualAfterReset2761'});api.moveShields(s,t.p,s.players[t.p].shields.map(x=>x.uid),'deck',{toOwnerDeck:true});}else if(t.mode==='thanks'){put(s,{...t,op:'g34_VirtualAfterReset2761'});api.virtualHandGraveShuffle2761(s,t.p);}else selectProduct(s,t);return true;
  case'g34_VirtualAfterReset2761':if(t.mode==='yappo')api.shuffleLibrary(s,t.p);selectProduct(s,t);return true;
  case'g34_VirtualPick2761':pick(s,t);return true;
  case'g34_VirtualCleanup2761':cleanup(s,t);return true;
  case'g34_VirtualGRFinish2761':api.virtualGRFinish2761(s,t);return true;
 }return false;}
 function chosen(s,t,v){switch(t.op){
  case'g34_VirtualConsent2761':if(v!==true){api.endVirtual2761(s);return true;}s.virtualConsent2761??=[false,false];s.virtualConsent2761[t.seat]=true;if(actors(s)[0]===actors(s)[1])s.virtualConsent2761=[true,true];api.log(s,t.seat,'virtualRulesAccepted','仮想パック・本の簡易ルールに同意');askConsent(s,t);return true;
  case'g34_VirtualProductGroup2761':selectProduct(s,{...t,group:v,page:0});return true;
  case'g34_VirtualProduct2761':if(v==='prev'||v==='next')selectProduct(s,{...t,page:(t.page||0)+(v==='next'?1:-1)});else if(v==='back')selectProduct(s,{...t,group:null,page:0});else draw(s,{...t,product:v});return true;
  case'g34_VirtualPick2761':{const x=pending(s,t).find(x=>x.uid===v);if(!x)throw Error('仮想パックのカードを確認してください');
   if(t.mode==='mother'){put(s,{...t,op:'g34_Put',origin:'g34Holding',target:x.uid,g2505Held:true,g1651Serial:x.zoneSerial||0,execution:false},{...t,op:'g34_VirtualCleanup2761'});return true;}
   const who=t.drafter??t.p;api.remove(s.players[t.p].g34Holding,x.uid);x.cardOwner=who;api.addZone(s,who,'hand',x);api.log(s,who,'virtualPackHand','仮想パックから1枚を手札へ',{cardId:t.source});if(t.mode==='legend')put(s,{...t,drafter:1-who});else cleanup(s,t);return true;}
 }return false;}
 return{run,chosen,askConsent,consented};
}
