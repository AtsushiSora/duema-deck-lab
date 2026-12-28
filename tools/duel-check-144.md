# v0.722.144 対戦検証記録

## 対象と結果

- 通常CPU 2.3.463、266デッキを133組に割り当て、先攻・後攻を交代。全組み合わせの試験ではない。
- 266戦が決着し、全戦で途中保存から再開できた。状態監視の警告は0件。
- 最初の集計では25,943操作中25,754件が検証条件と一致、126件が未照合、63件が不一致。
- 修正後、下記の6組12戦を再実行。うち1組は蘇生の置換選択を追加確認した。対戦相手・先攻・シード・AI・手数・勝敗・終了ターンの一致を確認し、該当の試合結果だけを差し替えた。全戦を変更後に再実行した値ではない。
- 再集計は25,786件一致（99.39%）、115件未照合、42件不一致。31戦に不一致があり、検証の合格条件を満たしていない。実装の誤りか検証条件の不足かは個別に確認する。
- 実戦の裁定レビューは0件。実戦精度は未測定。実戦の標本は不具合報告だけに偏らないよう集め、公式Q&Aと照合済みの正誤、未確定件数、勝敗に影響する誤りを分けて記録する。
- 別枠の12月26日大会36戦はCPU変更前の2.3.462で3,435操作を照合。通常CPUの上記266戦には合算していない。

## 再現手順

リポジトリのルートで実行する。再検証した6組の例を示す。全件の場合はデッキIDをすべて省く。個別の不一致は表の左側のデッキIDだけを指定して再現できる。

```sh
export DUEL_FIELD=paired DUEL_ROUND=3 DUEL_DIAGNOSTIC=1 DUEL_VERIFY_RESUME=0 DUEL_CPU=normal
node tools/verify-environment-duels.mjs 0 1 lab-cs1226-8-2 lab-event-11 lab-cs1226-0-0 lab-event-4 env-bande-practice media-cmxfd73kr0003jq07tygtdpcf
```

## 検証条件と一致しなかった42操作

先攻は左または右で示す。操作番号は検証ログの n に対応する。

|左|右|先攻|シード|操作番号|処理|カードID|
|---|---|---|---|---|---|---|
|lab-event-7|starter25-18|右|131022|93|g18_Musashi|dm22rp1-049|
|lab-gp26b-1|starter25-23|左|131027|36|s6OniBounce|dm26rp2-DM001|
|lab-gp26b-1|starter25-23|右|131027|33|g23_BalPut|dmrp05-049|
|lab-gp26b-1|starter25-23|右|131027|97|s6OniBounce|dm26rp2-DM001|
|env-scs9-niigata-rose|rival-kaiza|左|131037|64|g29_Arc|dm22rp2-019|
|env-scs9-niigata-rose|rival-kaiza|右|131037|42|g29_Arc|dm23rp3-064|
|env-gospel-practice|character-zakira|左|131042|59|g82_SearchPick|dm01-027|
|env-gospel-practice|character-zakira|右|131042|60|g82_SearchPick|dm01-027|
|env-barom-practice|character-boltz|右|131052|26|g24_Minus|dmrp18-km2|
|champion-dmscs09a-0-original|character-lab-meteor-5|右|131097|90|g28_Execute|dm25rp3-S07|
|champion-dmscs08b-1-original|character-lab-abyssal-5|左|131107|101|summonGaia|dmex17-021|
|champion-dmscs08b-1-original|character-lab-abyssal-5|左|131107|146|g38_PartySend|dmrp22-2B|
|champion-dmscs08b-1-original|character-lab-abyssal-5|左|131107|150|g25_Oni|dmrp22-2B|
|champion-dmscs08b-1-original|character-lab-abyssal-5|左|131107|151|g38_PartySend|dmrp17-km2|
|lab-event-8|starter25-19|右|131023|28|g19SelectDeploy|dm24rp2-S02|
|lab-event-8|starter25-19|右|131023|74|g34_Target|dm24rp1-S01|
|champion-dmjuniorgp2025-0-original|character-lab-abyssal-1|左|131103|37|g20Select|dm25rp3-S06|
|lab-event-9|starter25-20|左|131024|62|g20ReturnMana|dm24rp4-S07|
|lab-event-9|starter25-20|右|131024|46|g20ReturnMana|dmbd09-010|
|lab-gp26b-4|starter25-25|左|131029|38|g34_Ramp|—|
|media-aby|character-lab-grove|右|131069|77|effect|—|
|media-cmxlfnvph000al0086ug7fju9|character-lab-eclipse|右|131079|126|g34_Select|dm24rp1-012|
|media-cmwcumtnu0001kw08c1aq2w93|character-lab-mirage-2|左|131084|66|g28_ManaDeploy|dm24ex1-051|
|media-cmwcumtnu0001kw08c1aq2w93|character-lab-mirage-2|右|131084|80|g17_Scarlet|dmrp17-025|
|champion-dmnt24-0-original|character-lab-lunar-4|左|131114|24|g34_Target|dm22rp1-049|
|champion-dmnt24-0-original|character-lab-lunar-4|左|131114|42|g13_Lord|dm26ex1-N004|
|champion-dmnt24-0-original|character-lab-lunar-4|右|131114|48|g34_Target|dm22rp1-049|
|champion-dmscs05a-0-original|character-lab-zenith-1|左|131124|49|g45_Meteor|dm23sp1-008|
|champion-dmscs05a-0-original|character-lab-zenith-1|右|131124|69|g45_Babylonia|dmbd16-011|
|lab-cs1226-1-0|champion-dmnt18-0-2block|左|131001|127|g35_Custom|dm25ex2-008|
|lab-cs1226-1-0|champion-dmnt18-0-2block|左|131001|138|g35_Custom|dm25ex2-008|
|lab-dahlia-1221-1|starter25-07|右|131011|94|g7Terminal|—|
|lab-dahlia-1221-1|starter25-07|右|131011|182|g34_DrawUpTo|—|
|lab-event-6|starter25-17|左|131021|33|replaceUltra|dm23rp4-030|
|env-giant-practice|character-butchake|右|131046|55|g17_Heavy|dm23rp3-007|
|media-cmw3rxmxq0009jh082c4cgzg7|character-lab-meteor-4|右|131096|53|g34_EachPlayer459|dm26rp1-014|
|lab-cs1223-1-2|starter25-06|左|131010|41|elementBounce|dm25rp1-S10|
|lab-event-10|starter25-21|左|131025|57|g21KiyoUse|dmrp05-m01|
|lab-event-10|starter25-21|左|131025|83|g21KiyoUse|dm23bd6-001|
|lab-event-10|starter25-21|左|131025|85|g16NaturalGo|—|
|lab-event-10|starter25-21|左|131025|90|g16NaturalGo|—|
|lab-event-10|starter25-21|右|131025|50|g16NaturalGo|—|
