// User-approved physical conditions are reported by people, never sampled by AI.
export const EXTERNAL_FACTS2742={
 palmReady2757:{question:'実際の手を手のひらを下にしてゲーム台に置き、このカードをその上に置く準備ができましたか？ 実物の配置ができてから進めてください。',yes:'実際の配置を確認してオレ進化する',requiredPreparation:true},
 music2755:{question:'いま、実際に音楽が鳴っていますか？',yes:'実際に音楽が鳴っている',no:'鳴っていない'},
 rainToday2755:{question:'今日、いま遊んでいるこの街で、実際に雨が降りましたか？',yes:'実際に雨が降った',no:'今日は雨が降っていない'},
 duen500:{question:'いま、実際の500万デュ円を相手にあげましたか？（マナやアプリ内ポイントでの代用ではありません）',yes:'実際に500万デュ円をあげた',no:'あげない'},
 duen100:{question:'いま、実際の100万デュ円をデュエマーランドを使う相手にあげましたか？（マナやアプリ内ポイントでの代用ではありません）',yes:'実際に100万デュ円をあげた',no:'あげない'},
 djWin:{question:'実際に相手とじゃんけんをし、あいこなら勝敗が決まるまで繰り返しましたか？その結果、このカードを使う側が勝ちましたか？',yes:'実際にじゃんけんをして勝った',no:'実際にじゃんけんをして負けた'},
 mitchyNight:{question:'相手のクリーチャーが出た実際の時刻は、あなたが遊んでいる場所で午後6時から午前8時の間でしたか？（確認入力をしている今ではなく、出た時の時刻）',yes:'出た時はその時間帯だった',no:'出た時はその時間帯ではなかった'},
 god:{question:'この会場にデュエ神さまはいますか？',yes:'いる',no:'いない'},
 karaoke:{question:'採点機能付きカラオケで実際に1曲歌った結果は80点以上ですか？',yes:'実際に歌い、80点以上だった',no:'80点未満・採点できなかった'},
 cat:{question:'このクリーチャーの攻撃の終わりに、この会場に猫はいますか？',yes:'いる',no:'いない'},
 gift:{question:'「メリー・クリスマス！」と叫び、実物の未開封デュエマ・ブースターパック2つを相手にプレゼントしましたか？',yes:'実際に行った',no:'行わない'},
 duelroad:{question:'いまデュエルロードでプレイしていますか？（アプリの大会モードという意味ではありません）',yes:'デュエルロードでプレイ中',no:'それ以外'},
 danger:{question:'カードの「でんぢゃらスイッチ」に書かれた、立ち上がる・掛け声・おヘソを押さえる・カードを乗せて一回転する一連の動作を実際に行いましたか？',yes:'一連の動作を実際に行った',no:'行わない'},
 nerfDistance:{question:'5メートル以上離れた場所から実際に射つ準備ができ、1回ずつ実際の結果を入力できますか？',yes:'実際の結果を1回ずつ入力する',no:'実施できない'},
 happyFlip:{question:'この幸せのフィールドを実際に上下逆さまにして、相手にプロポーズ（提案）しましたか？',yes:'実際に逆さまにして提案した',no:'行わない'},
 happyReply:{question:'その実際のプロポーズ（提案）に、相手はOKしましたか？',yes:'相手が実際にOKした',no:'OKしなかった'}
};
export const externalFactInput2742=s=>s.decision?.externalFact2742===true;
export function createExternalFacts2742(api){
 const{put,choice,opt}=api;
 const actors=s=>s.externalFactActors2742||[0,0],reporter=t=>t.reportOpponent2754?1-t.p:t.p;
 function ask(s,t){
  const f=EXTERNAL_FACTS2742[t.fact];if(!f)return;
  choice(s,t,'実際の状況を確認：'+f.question,[opt(f.yes,true,0),...(!f.requiredPreparation?[opt(f.no,false,0)]:[])],actors(s)[reporter(t)]);
  s.decision.externalFact2742=true;
 }
 function resolve(s,t,value,reviewer){
  api.log(s,reviewer,'externalFactConfirmed',EXTERNAL_FACTS2742[t.fact].question+' → '+(value?EXTERNAL_FACTS2742[t.fact].yes:EXTERNAL_FACTS2742[t.fact].no)+'（実際の結果を確認）',{...(t.privateCondition2755?{}:{cardId:t.source}),fact:t.fact,value});
  api.start(s,t,value?t.yes||[]:t.no||[]);
 }
 function run(s,t){if(t.op!=='g34_ExternalFact2742')return false;ask(s,t);return true;}
 function chosen(s,t,value){
  if(!['g34_ExternalFact2742','g34_ExternalFactReview2742'].includes(t.op))return false;
  if(!EXTERNAL_FACTS2742[t.fact]||typeof value!=='boolean')return true;
  if(t.op==='g34_ExternalFact2742'){
   const owner=actors(s)[reporter(t)],reviewer=actors(s)[1-reporter(t)];
   api.log(s,owner,'externalFactReported',EXTERNAL_FACTS2742[t.fact].question+' → '+(value?EXTERNAL_FACTS2742[t.fact].yes:EXTERNAL_FACTS2742[t.fact].no),{...(t.privateCondition2755?{}:{cardId:t.source}),fact:t.fact,value});
   if(owner===reviewer)resolve(s,t,value,owner);
   else{
    choice(s,{...t,op:'g34_ExternalFactReview2742',reported:value},'相手の申告を実際に確認してください：'+EXTERNAL_FACTS2742[t.fact].question+'\n申告：'+(value?EXTERNAL_FACTS2742[t.fact].yes:EXTERNAL_FACTS2742[t.fact].no),[
     opt('確認した',true,0),opt('違うので確認し直す',false,0)
    ],reviewer);
    s.decision.externalFact2742=true;
   }
  }else if(value)resolve(s,t,t.reported,actors(s)[1-reporter(t)]);
  else{api.log(s,actors(s)[1-reporter(t)],'externalFactDisputed','申告した実際の状況を確認し直す',{...(t.privateCondition2755?{}:{cardId:t.source}),fact:t.fact});put(s,{...t,op:'g34_ExternalFact2742'});}
  return true;
 }
 return{run,chosen};
}
