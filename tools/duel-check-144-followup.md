# v0.722.144 対戦検証の追跡結果

[前回記録](duel-check-144.md)の未照合115件と不一致42件を、77戦・79種類の操作に分けて再検証した。対象は通常CPU 2.3.463、ラウンド3の固定した組み合わせ。対戦エンジン、AI、手札表示、保存形式、公開環境に変更はない。

## 検証結果

- 操作直前の盤面から157件を再実行し、操作後の保存状態と個別の検証条件を確認。155件は修正前に問題が再現し、残る2件（131097、先攻1、90・91手目）は前回の集計後に既に一致する状態だった。
- 266デッキを133組にして先攻と後攻を交代。全266戦を最初から実行し、追加の修正に関係する11組22戦は同じ条件で再実行した。同一のシードと先攻の結果は最新の1戦だけを採用。前回とデッキ、相手、先攻、AI、手数、勝敗、終了ターンが一致した。
- 266戦すべて決着・途中再開成功。25,943操作を自動照合し、未照合0件、不一致0件、状態監視の警告0件。全デッキ総当たりの結果ではない。
- 実戦での精度は未測定。独立に裁定を確認した人間同士の標本が0件のため、実戦95％の達成判定は保留する。保存状態の再現は再現性の検査であり、個別の条件で検査していないルール違反までは排除できない。

## 確認範囲

- `npm run check` が成功。連続処理のテスト18件を含む、操作照合・カード効果に絞った回帰テスト581件が成功した。
- 別途、旧デッキの大規模なCPU反復試験まで含めた追加実行は、時間上限を超える見込みのため途中で停止した。この追加実行の合否は未確認で、上記の成功件数には含めていない。
- 266戦の初回実行では新たに選択途中の未照合8件（131079、先攻1）と、パワー低下途中の不一致1件（131052、先攻1）を検出した。これらも条件を修正し、22戦の追加実行に含めた。

## 何を確認するようにしたか

- 同名の別カードを取り違えないよう、カードごとの識別子で進化元や墓地・マナ・手札への移動を追跡する。スター進化で一番上が離れた後の再構築も区別する。[公式ルール変更](https://dm.takaratomy.co.jp/rule/rulechange/31650/)
- 破壊がマナへの移動に置き換わる場合は、実際に移動したカードと移動先を検査する。[キャディ・ビートル](https://dm.takaratomy.co.jp/card/detail/?id=dm22rp1-049)
- EXライフでパワーが0以下のまま残る場合、対応するシールドが本体より先に墓地に置かれることを確認する。[公式Q&A](https://dm.takaratomy.co.jp/rule/qa/46568/)
- 複数回のパワー低下と攻撃後の処理、繰り返しの選択と山札切れによる終了を分けて検査する。選択途中の場への移動や敗北確定後の追加展開を検出する。

## ローカルでの再検証

リポジトリのルートで実行。下の集計は自動対戦のみ。後日のカードやAIの変更により、手順と結果は変わり得る。

```sh
out=$(mktemp -d)
export DUEL_FIELD=paired DUEL_ROUND=3 DUEL_CPU=normal DUEL_DIAGNOSTIC=1 DUEL_VERIFY_RESUME=1 DUEL_TRACE=1
DUEL_SCHEDULE=1 node tools/verify-environment-duels.mjs > "$out/plan"
node tools/verify-environment-duels.mjs 0 1 > "$out/results" 2>"$out/log"
node tools/duel-scorecard.mjs "$out/plan" "$out/results"
node --test tests/duel-chain-observations.test.mjs
```

## 前回の対象操作

先攻は0が左デッキ、1が対戦相手。表の各項目は手数と操作名。操作の識別にはシード、先攻、手数の組を使う。全行について再照合済み。

|シード|先攻|左デッキ|前回未照合|前回不一致|
|---|---|---|---|---|
|131001|0|`lab-cs1226-1-0`|108 `g159C_JBig`|127 `g35_Custom`、138 `g35_Custom`|
|131001|1|`lab-cs1226-1-0`|63 `g159C_JBig`|—|
|131003|0|`lab-cs1226-8-0`|65 `effect`|—|
|131005|0|`lab-cs1226-5-1`|73 `g1_KiinaryRevive`|—|
|131006|0|`lab-cs1226-8-2`|45 `g34_Choose`、111 `g47_ManhattanEnemy`|—|
|131007|0|`lab-cs1223-0-1`|92 `g34_Choose`、117 `g3_Fight`|—|
|131007|1|`lab-cs1223-0-1`|83 `g34_Choose`、103 `g3_Fight`、107 `g3_Fight`|—|
|131008|1|`lab-cs1223-1-1`|86 `g4_World`|—|
|131010|0|`lab-cs1223-1-2`|—|41 `elementBounce`|
|131010|1|`lab-cs1223-1-2`|48 `replaceMillStay1351`、70 `replaceMillStay1351`|—|
|131011|1|`lab-dahlia-1221-1`|—|94 `g7Terminal`、182 `g34_DrawUpTo`|
|131013|0|`lab-dahlia-1221-3`|71 `g9Bounce`、73 `g9Bounce`|—|
|131016|0|`lab-event-1`|159 `g12Loss`|—|
|131020|1|`lab-event-5`|49 `g16Deathmatch`|—|
|131021|0|`lab-event-6`|—|33 `replaceUltra`|
|131022|1|`lab-event-7`|46 `g18_Mekraid`、117 `g18_MusashiDraw`、122 `g18_MusashiDraw`|93 `g18_Musashi`|
|131023|0|`lab-event-8`|32 `g19Minus`|—|
|131023|1|`lab-event-8`|40 `g19Minus`|28 `g19SelectDeploy`、74 `g34_Target`|
|131024|0|`lab-event-9`|—|62 `g20ReturnMana`|
|131024|1|`lab-event-9`|—|46 `g20ReturnMana`|
|131025|0|`lab-event-10`|—|57 `g21KiyoUse`、83 `g21KiyoUse`、85 `g16NaturalGo`、90 `g16NaturalGo`|
|131025|1|`lab-event-10`|—|50 `g16NaturalGo`|
|131027|0|`lab-gp26b-1`|—|36 `s6OniBounce`|
|131027|1|`lab-gp26b-1`|—|33 `g23_BalPut`、97 `s6OniBounce`|
|131028|1|`lab-gp26b-2`|78 `evolve`、79 `g24_Bases`、80 `g24_Bases`、81 `g24_Bases`、82 `g24_Bases`、83 `g24_Bases`、84 `g24_Bases`、85 `g24_Bases`、86 `g24_Bases`、87 `g24_Bases`、88 `g24_Bases`、89 `g24_Bases`|—|
|131029|0|`lab-gp26b-4`|—|38 `g34_Ramp`|
|131037|0|`env-scs9-niigata-rose`|—|64 `g29_Arc`|
|131037|1|`env-scs9-niigata-rose`|50 `g29_ArcLeave`|42 `g29_Arc`|
|131041|0|`env-heavens-practice`|69 `g37Bounce`|—|
|131041|1|`env-heavens-practice`|55 `g37Bounce`|—|
|131042|0|`env-gospel-practice`|68 `g85_RomanoCast`、82 `g85_RomanoCast`|59 `g82_SearchPick`|
|131042|1|`env-gospel-practice`|72 `g85_RomanoCast`、82 `g85_RomanoCast`、128 `g37Bounce`|60 `g82_SearchPick`|
|131043|0|`env-magic-practice`|25 `g9FireModes`、27 `g9FireMode`|—|
|131046|1|`env-giant-practice`|128 `g17_BattleReplace`|55 `g17_Heavy`|
|131052|1|`env-barom-practice`|—|26 `g24_Minus`|
|131061|0|`lab-rp4-18`|110 `g19SheketAttack`|—|
|131061|1|`lab-rp4-18`|116 `g19SheketAttack`、164 `g19SheketAttack`|—|
|131064|0|`media-rush`|34 `modes`、133 `g9Bounce`|—|
|131064|1|`media-rush`|44 `g9Bounce`|—|
|131065|1|`media-geld`|107 `g29_ArcLeave`|—|
|131066|0|`media-cmxbgc6ex0003lb089v8s7nq1`|50 `g75_Destroy`|—|
|131066|1|`media-cmxbgc6ex0003lb089v8s7nq1`|68 `g75_Destroy`|—|
|131069|1|`media-aby`|—|77 `effect`|
|131070|1|`media-gem`|85 `g34_Target`|—|
|131077|0|`media-cmpjwnus50015jw04pd1lo9ui`|69 `g34_Break278`|—|
|131079|1|`media-cmxlfnvph000al0086ug7fju9`|—|126 `g34_Select`|
|131081|0|`media-cmxo6yfvs0015je08uzbsr9zy`|74 `g19Venerak`|—|
|131084|0|`media-cmwcumtnu0001kw08c1aq2w93`|—|66 `g28_ManaDeploy`|
|131084|1|`media-cmwcumtnu0001kw08c1aq2w93`|—|80 `g17_Scarlet`|
|131086|0|`media-cmxhjn1uy0003jy08n9vumqso`|49 `g34_Offer`|—|
|131087|0|`media-cmvemt11y0023le064yrbzi02`|63 `g34_GravePick598`|—|
|131087|1|`media-cmvemt11y0023le064yrbzi02`|50 `g34_GravePick598`|—|
|131088|0|`media-cmwk1ppju003hjt08xrxqjq4u`|67 `g34_Choose`|—|
|131088|1|`media-cmwk1ppju003hjt08xrxqjq4u`|39 `g38_Esmer`、40 `g38_Esmer`|—|
|131094|1|`media-cmvc9s93v002kl706x43g771b`|68 `g34_Choose`|—|
|131095|1|`media-cmpnplr97002fjr04id7jsrf1`|117 `g34_ShidenEntry2555`、119 `g34_ShidenEntry2555`、120 `g34_ShidenEntry2555`、142 `g18_MusashiDraw`、144 `g34_ShidenEntry2555`、145 `g34_ShidenEntry2555`|—|
|131096|0|`media-cmw3rxmxq0009jh082c4cgzg7`|104 `judgeAgain`|—|
|131096|1|`media-cmw3rxmxq0009jh082c4cgzg7`|—|53 `g34_EachPlayer459`|
|131097|1|`champion-dmscs09a-0-original`|50 `g39_Katsu`、51 `g39_KatsuTarget`、52 `g39_Katsu`、53 `g39_KatsuTarget`、91 `g28_ExecuteBase`|90 `g28_Execute`|
|131099|0|`champion-dmscs09a-1-original`|165 `evolve`、166 `g24_Bases`、173 `g24_Meteor`、175 `g24_DoomRevive`|—|
|131101|1|`champion-dmgp2025-2ndb-0-original`|44 `g3_Fight`|—|
|131102|1|`champion-dmgp2025-2ndb-2-original`|49 `g15_PeaceElement`、50 `g15_Peace`|—|
|131103|0|`champion-dmjuniorgp2025-0-original`|38 `g20Deploy`、39 `g20Deploy`|37 `g20Select`|
|131103|1|`champion-dmjuniorgp2025-0-original`|75 `evolve`|—|
|131104|0|`champion-dmnt25-0-original`|134 `evolve`、145 `g5Recover`|—|
|131105|1|`champion-dmscs08b-2-original`|133 `g37Bounce`|—|
|131107|0|`champion-dmscs08b-1-original`|—|101 `summonGaia`、146 `g38_PartySend`、150 `g25_Oni`、151 `g38_PartySend`|
|131109|1|`champion-dmgp2024b-2-original`|89 `g38_YabadanMill`|—|
|131113|0|`champion-dmjuniorgp2024-0-original`|94 `g43_Razel`、95 `g43_Razel`、96 `g43_OpponentMode`、97 `g43_Shields`、98 `g43_Shields`、111 `g43_Razel`、112 `g43_Razel`、113 `g43_OpponentMode`|—|
|131114|0|`champion-dmnt24-0-original`|—|24 `g34_Target`、42 `g13_Lord`|
|131114|1|`champion-dmnt24-0-original`|—|48 `g34_Target`|
|131124|0|`champion-dmscs05a-0-original`|76 `g34_Offer`|49 `g45_Meteor`|
|131124|1|`champion-dmscs05a-0-original`|—|69 `g45_Babylonia`|
|131128|0|`champion-dmscs04_03-0-original`|49 `g44_Bella`、50 `g44_BellaLook`、73 `g44_Bella`、74 `g44_BellaLook`、79 `g44_Bella`、80 `g44_BellaLook`|—|
|131128|1|`champion-dmscs04_03-0-original`|41 `g44_Bella`、42 `g44_BellaLook`、45 `g44_Bella`、46 `g44_BellaLook`、55 `g44_Bella`、56 `g44_BellaLook`|—|
|131132|0|`champion-dmnt19-0-original`|107 `g34_Choose`|—|
|131132|1|`champion-dmnt19-0-original`|55 `g34_KareilTop1959`、56 `g34_KareilFinish1959`|—|
