// Explicit, versioned casual rules. These choices are not asserted as official rulings.
export const APP_RULES2770={
 wonder:'公式Q&Aで確認済み。ワンダブルで両方を使う時は上から順に唱え、呪文を2回唱えた扱いです。コストを支払わずに唱える時は片方だけです。\nアプリの暫定仕様では、両面分を合算して1回支払います。軽減・加重と「次の呪文」の軽減は合計に1回適用し、必要文明の重複は除きます。各面のコスト・文明・効果は別々で、両方が使用可能かつ呪文2回分の枠が必要です。上面が無効になっても下面は別に判定します。実行を置換した面は回数や誘発に数えません。実物は最後に処理した面の結果で1回だけ移動します。途中で下面が禁止されたら唱えずに終了し、支払いは戻しません。',
 soul:'通常の進化Vでは最上段だけが離れ、進化元の2体が別々に残ります。新たに出た時の能力は誘発しません。継続効果は引き継ぎ、召喚酔いは進化元が場に出た時点で判定します。クリーチャーとタマシードはタップ状態を引き継ぎ、フィールドなどは正位置に戻ります。\nアプリの暫定仕様では、後から加えたカードを含め直下の進化元を1枚ずつ別の束として再構築します。入れ子の進化元は同じ束に残し、両面カードは表出していた面を維持します。単独で残れないカードは墓地に置き、その下を確認します。進化条件は再確認しません。能力をコピーした場合も同様です。場を離れず進化元になる場合は分離しません。'
};
export function createAppRules2770(api){
 const actors=s=>s.externalFactActors2742||[0,0],consented=s=>s.appConsent2770?.every(v=>v===true);
 function present(s){return api.physicalCards(s).some(x=>api.appRulePhysical2770(x))||s.players.some(o=>o.battle.some(x=>x.g1357Copies?.length&&api.effective(x,s).g2770AppRule));}
 function ask(s,t){const seat=s.appConsent2770?.[0]===true?1:0;api.choice(s,{...t,op:'g34_AppConsent2770',seat,g585Peek:[{id:'dmex18-051',label:'ワンダブルの暫定仕様を見る'},{id:'dm12-005',label:'進化元の再構築の暫定仕様を見る'}]},'この2種類はアプリ用暫定仕様です。公式裁定と異なる場合があります。\nワンダブル：両面を合算して1回支払い、軽減・加重も合計に1回。上→下で別々に唱え、各面の制限・無効化を確認します。カードは最後まで保留します。\nソウル：最上段だけ離し、直下の進化元の束ごとに再構築。追加した束も対象とし、新たに出た時の能力は使いません。\n詳細ボタンで仕様全文を確認できます。この対戦で使いますか？',[api.opt('この対戦では暫定仕様を使う',true,0),api.opt('同意せず対戦を中断する',false,0)],actors(s)[seat]);s.decision.externalFact2742=true;}
 // Apply the already displayed virtual-consent answer before asking another question.
 // This also preserves pending consent choices in rooms saved before this fix.
 function ensure(s){if(consented(s)||s.winner!==null||s.outcome||['g34_AppConsent2770','g34_VirtualConsent2761'].includes(s.decision?.task?.op)||!present(s))return false;const t={op:'g34_AppConsent2770',p:s.active,source:null,resumeDecision:s.decision?structuredClone(s.decision):null};ask(s,t);return true;}
 function chosen(s,t,v){if(t.op!=='g34_AppConsent2770')return false;if(v!==true){api.endAppRules2770(s);return true;}s.appConsent2770??=[false,false];s.appConsent2770[t.seat]=true;if(actors(s)[0]===actors(s)[1])s.appConsent2770=[true,true];api.log(s,t.seat,'appRulesAccepted2770','ワンダブル・ソウルのアプリ用暫定仕様に同意');if(consented(s))s.decision=t.resumeDecision||null;else ask(s,t);return true;}
 return{ensure,consented,chosen,run(s,t){if(t.op!=='g34_AppConsent2770')return false;ask(s,t);return true;}};
}
