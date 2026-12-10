// Paper DMD-34/35 tables, verified against the printed check cards.
// App randomness requires the opponent's explicit agreement for this game.
export const GACHA_TABLE2740={
 dogiragon:[
  ['加速','自分の山札の上から1枚目をマナゾーンに置く',{op:'Ramp',n:1}],
  ['補充','カードを1枚引く',{op:'Draw',n:1}],
  ['打撃','このターン、自分のクリーチャー1体はシールドをさらに1つブレイクする',{op:'Target',owner:'self',g455ExtraBreak:1}],
  ['破壊','相手のコスト7以下のクリーチャーを1体破壊する',{op:'Target',to:'grave',filter:{max:7}}],
  ['格闘','自分と相手のクリーチャーを1体ずつ選び、バトルさせる',{op:'Fight240',optional:false}],
  ['出撃','進化ではないクリーチャーを1体、自分のマナゾーンから出す',{op:'Select',origin:'mana',deploy:true,n:1,optional:false,filter:{creature:true,nonEvolution:true}}]
 ],
 dokindam:[
  ['墓地','自分の山札の上から3枚を墓地に置く',{op:'Mill',n:3}],
  ['補充','カードを1枚引く',{op:'Draw',n:1}],
  ['回収','クリーチャーを1体、自分の墓地から手札に戻す',{op:'Select',origin:'grave',to:'hand',n:1,optional:false,filter:{creature:true}}],
  ['忘却','相手は自身の手札を1枚選び、捨てる',{op:'Discard',n:1,random:false}],
  ['衰弱','相手のクリーチャー1体のパワーを、このターン－9000する',{op:'Target',power:-9000,g242PowerMinus:true}],
  ['復活','進化ではないクリーチャーを1体、自分の墓地から出す',{op:'Select',origin:'grave',deploy:true,n:1,optional:false,filter:{creature:true,nonEvolution:true}}]
 ]
};
const names={dogiragon:'ドギラゴン',dokindam:'ドキンダム'};
// Native last-known-information and source-identity tracking also sees suspended
// trigger entries; delaying resolution must not lose their physical references.
export function gachaPending2740(s){
 const entries=[];for(let f=s.g2740Gacha;f;f=f.parent)
  entries.push(...f.effects,...f.priorPending,...(f.priorTriggers?.entries||[]));
 return [...new Set(entries)];
}
export function createGacha2740(api){
 const{put,choice,opt}=api;
 const table=t=>GACHA_TABLE2740[t.machine];
 const valid=t=>!!table(t)&&[1,2,3].includes(t.n);
 const title=t=>names[t.machine]+'・ガチャ';
 const checkCard=t=>table(t).map(([name,text],i)=>(i+1)+' '+name+'：'+text).join('\n');
 function begin(s,t){
  // Keep earlier pending abilities out of the roll/battle window. Only newly
  // generated triggers enter effects; replacement procedures still run normally.
  s.g2740Gacha={effects:[],priorPending:s.pendingEffects||[],priorTriggers:s.triggers||null,
   ...(s.g2740Gacha?{parent:s.g2740Gacha}:{})};
  s.pendingEffects=[];s.triggers=null;
  put(s,{...t,op:'g34_GachaRoll2740',index:0,total:t.n});
 }
 function finish(s){
  const f=s.g2740Gacha;if(!f)return;
  const effects=[...f.effects,...(s.pendingEffects||[])];
  s.pendingEffects=f.priorPending;s.triggers=f.priorTriggers;
  if(f.parent){s.g2740Gacha=f.parent;f.parent.effects.push(...effects);}
  else{delete s.g2740Gacha;(s.triggers?s.triggers.entries:s.pendingEffects).push(...effects);}
 }
 function run(s,t){switch(t.op){
  case'g34_Gacha2740':{
   if(!valid(t))break;
   const accepted=s.g2740Consent?.[t.p];
   if(accepted===true)begin(s,t);
   else if(accepted===false)api.log(s,t.p,'gachaSkipped',title(t)+'のアプリ抽選は同意されていないため行わない',{cardId:t.source});
   else choice(s,{...t,op:'g34_GachaConsent2740'},'相手のガチャをアプリ内で抽選することに同意しますか？ この対戦中、各目は同じ確率で抽選します。\n'+title(t)+'の効果表\n'+checkCard(t),[
    opt('この対戦でアプリ抽選に同意する',true,20),opt('同意しない（ガチャの効果は使わない）',false,0)
   ],1-t.p);
   break;
  }
  case'g34_GachaRoll2740':{
   let total=t.total;
   if(t.index===1&&t.extraField){
    const field=s.players[t.p].battle.some(x=>!x.sealed&&!x.faceDown&&api.effective(x,s).type==='field');
    if(field)total++;
    t={...t,total,extraField:false};
   }
   if(t.index>=total){finish(s);break;}
   choice(s,t,title(t)+' '+(t.index+1)+'回目 / '+total+'回\n'+checkCard(t),[opt('ガチャを回す',true,10)]);
   break;
  }
  default:return false;
 }return true;}
 function chosen(s,t,v){switch(t.op){
  case'g34_GachaConsent2740':
   if(typeof v!=='boolean'||!valid(t))break;
   (s.g2740Consent??=[null,null])[t.p]=v;
   api.log(s,1-t.p,'gachaConsent',v?'相手のガチャのアプリ抽選に同意した':'相手のガチャのアプリ抽選に同意しなかった',{cardId:t.source});
   if(v)begin(s,t);break;
  case'g34_GachaRoll2740':{
   if(v!==true||!s.g2740Gacha||!valid(t))break;
   const face=Math.floor(api.random(s)*6),[name,text,def]=table(t)[face];
   api.log(s,t.p,'gacha',title(t)+' '+(t.index+1)+'回目：'+(face+1)+' '+name+'（'+text+'）',{cardId:t.source,machine:t.machine,face:face+1,roll:t.index+1});
   put(s,{...t,op:'g34_GachaRoll2740',index:t.index+1});
   api.start(s,t,[{...structuredClone(def),...(t.spell?{spell:true}:{})}]);
   break;
  }
  default:return false;
 }return true;}
 return{run,chosen};
}
