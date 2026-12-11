// Explicit, versioned casual rules. These choices are not asserted as official rulings.
export const APP_RULES2770={
 wonder:'ワンダブルは両面分を合算して1回支払います。軽減・加重と「次の呪文」の軽減は合計に1回だけ適用し、必要文明は重複を除いて支払います。各面のコスト・文明・効果は別々のままです。両面が使用可能で、呪文2回分の枠がある場合だけ選べます。上→下の順に唱え、誘発能力も各回処理します。上面の無効化だけでは下面は無効になりません。実行が置き換えられた面は唱えた回数や誘発に数えず、実物の移動は最後に処理した面の結果で確定します。実物カードは両面の処理が終わるまで保留し、最後に1回だけ移動します。途中で下面が禁止された場合は唱えず終了し、支払いは戻しません。無料で使う時は片面のみです。',
 soul:'最上段だけが離れ、直下の進化元を1枚ずつ別の束として再構築します。通常の進化Vでは元の2体が残ります。後から直下に加えたカードも別の束とし、入れ子の進化元はその束に残し、両面カードは保持している面を維持します。単独で場に存在できない表のカードは墓地に置いてその下を確認します。進化条件は再確認せず、タップ状態・継続効果を引き継ぎ、元の進化元の登場時点で召喚酔いを判定します。新たに出た時の能力は誘発しません。能力をコピーした場合も同じです。場を離れず進化元になる場合は分離しません。'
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
