import{ACTUAL_PACK_POOLS2759}from'./actual-pack-pools2759.js';
// Only actual, physically opened contents are entered. No draw table or app RNG.
export function createActualPack2759(api){
 const actors=s=>s.externalFactActors2742||[0,0];
 function ask(s,t,title,options,p=actors(s)[t.p]){api.choice(s,t,title,options,p);s.decision.externalFact2742=true;}
 const pools=t=>ACTUAL_PACK_POOLS2759[t.product]||[];
 const selected=t=>(t.selected||[]).map(id=>api.card(id).name).join('\n');
 function menu(s,t){ask(s,{...t,op:'g34_PackMenu2759'},'実際に開けた'+t.product.toUpperCase()+'の中身をすべて入力してください（内容の抽選は行いません）。\n'+selected(t),[
  api.opt('実物のGRクリーチャーを入力','gr',0),api.opt('実物の他のクリーチャーを入力','creature',0),api.opt('実物の呪文・その他を入力','other',0),
  ...(t.selected.length?[api.opt('最後の入力を取り消す','undo',0),api.opt('実物パックの全'+t.selected.length+'枚を入力した','done',0)]:[])
 ]);}
 function candidates(t){return pools(t).filter(id=>{const c=api.card(id);return (t.category==='gr'?!!c.gr:t.category==='creature'?c.type==='creature'&&!c.gr:c.type!=='creature')&&(t.cost==='all'||String(c.cost)===t.cost);});}
 function costs(s,t){const values=[...new Set(pools(t).filter(id=>{const c=api.card(id);return t.category==='gr'?c.gr:t.category==='creature'?c.type==='creature'&&!c.gr:c.type!=='creature';}).map(id=>String(api.card(id).cost)))].sort((a,b)=>Number(a)-Number(b));ask(s,{...t,op:'g34_PackCost2759'},'実物カードのコストで絞り込む',[...values.map(v=>api.opt('コスト '+v,v,0)),api.opt('すべて','all',0),api.opt('入力一覧へ戻る','back',0)]);}
 function page(s,t){const rows=candidates(t),offset=t.offset||0;ask(s,{...t,op:'g34_PackCard2759'},'実際に出たカードを選ぶ（'+(offset+1)+'〜'+Math.min(offset+20,rows.length)+' / '+rows.length+'）',rows.slice(offset,offset+20).map(id=>api.opt(api.card(id).name,id,0,id)).concat(offset>0?[api.opt('前のページ','prev',0)]:[],offset+20<rows.length?[api.opt('次のページ','next',0)]:[],[api.opt('コストの選択へ戻る','back',0)]));}
 function apply(s,t){api.log(s,t.p,'actualPackConfirmed','実物の'+t.product.toUpperCase()+'を開封した結果：'+t.selected.length+'枚を確認',{cardId:t.source});api.importActualPack2759(s,t);}
 function run(s,t){switch(t.op){
  case'g34_ActualPack2759':api.put(s,{...t,op:'g34_PackShuffle2759'});api.moveShields(s,t.p,s.players[t.p].shields.map(x=>x.uid),'deck',{toOwnerDeck:true});return true;
  case'g34_PackShuffle2759':api.shuffleLibrary(s,t.p);ask(s,{...t,op:'g34_PackProduct2759',selected:[]},'実際に開ける未開封の超天篇拡張パックを選んでください。実物を開封してから中身を入力します。',Object.keys(ACTUAL_PACK_POOLS2759).map(k=>api.opt(k.toUpperCase(),k,0)));return true;
  case'g34_PackEnter2759':api.enterActualPack2759(s,t);return true;
 }return false;}
 function chosen(s,t,v){switch(t.op){
  case'g34_PackProduct2759':if(ACTUAL_PACK_POOLS2759[v])menu(s,{...t,product:v});return true;
  case'g34_PackMenu2759':if(v==='undo')menu(s,{...t,selected:t.selected.slice(0,-1)});else if(v==='done'&&t.selected.length){const a=actors(s);if(a[t.p]===a[1-t.p])apply(s,t);else ask(s,{...t,op:'g34_PackReview2759'},'相手が実物の未開封'+t.product.toUpperCase()+'を1つ開け、全'+t.selected.length+'枚を入力したことを確認してください。裏向きになるカードの内容を見せてもらう必要はありません。',[api.opt('実際の開封と枚数を確認した',true,0),api.opt('入力を確認し直す',false,0)],a[1-t.p]);}else if(['gr','creature','other'].includes(v))costs(s,{...t,category:v});return true;
  case'g34_PackCost2759':if(v==='back')menu(s,t);else page(s,{...t,cost:v,offset:0});return true;
  case'g34_PackCard2759':if(v==='back')costs(s,t);else if(v==='next'||v==='prev')page(s,{...t,offset:(t.offset||0)+(v==='next'?20:-20)});else if(candidates(t).includes(v))menu(s,{...t,selected:[...t.selected,v]});return true;
  case'g34_PackReview2759':if(v===true)apply(s,t);else menu(s,t);return true;
 }return false;}
 return{run,chosen};
}
