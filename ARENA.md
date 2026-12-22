# 対戦広場

「対戦する」→「友達と対戦」→ Google ログイン →「広場へ」で開く。コードでの招待は従来の画面に残す。募集は時間帯を指定せず、今対戦できるユーザー同士で行う。

## 公開前の準備

- 既存の /api/duel を経由する。独自ドメインの中継先は引き続き Netlify。画面のみ更新した場合、旧サーバーでは広場を利用できない。
- 公開時に Netlify Functions 専用環境変数 DUEL_ARENA_SERVICE_ACCOUNT に専用サービスアカウント decklab-arena@duema-deck-lab.iam.gserviceaccount.com の鍵 JSON を設定する。サーバーではプロジェクト、メールアドレス、クライアント ID、鍵の形式を検査する。アカウントを再作成した場合は ID の再確認が必要。秘密鍵はブラウザ、リポジトリ、チャットに置かない。未設定時は広場が準備中と応答し、コード対戦は従来どおり利用できる。
- DUEL_STATE_KEY は対戦保存と広場内のプレイヤー識別に使う。既存値を維持する。変更する場合は保存済みの対戦と識別子の移行を計画する。
- Firestore は既存ルールの末尾で広場の全データをブラウザから直接読み書きできないようにしている。この制限を維持する。Spark プランでは課金を伴う TTL 削除を設定しない。対戦の有効期間は作成から6時間。期限を過ぎると進行中の対戦や前回の結果から外れ、再戦を開始できない。物理削除は下記の条件で少しずつ行う。
- リリース時は広場で利用するデータと保持期間をプライバシー案内に反映し、通報を確認する担当者を決める。arenaReports の payload に通報者と対象者の広場内ID、対象名、理由、時刻、対戦からの通報ならルームコードを記録する。通報だけで自動処罰しない。
- テスト環境で別の Google アカウントを使い、スマホとPCで募集、CPU待機、通知、再接続、投了後の戦績、フレンド、ブロック、旧コード対戦を確認する。Firestore の使用量と書き込み競合を監視する。

## Firebase と無料枠

- 広場専用のサービスアカウント decklab-arena は作成済み。サーバー SDK の権限は [Firestore の IAM](https://firebase.google.com/docs/firestore/security/iam?hl=ja) で決まる。権限付与の承認後、roles/datastore.user に[データベースの条件](https://firebase.google.com/docs/firestore/manage-databases#configure-database-access-conditions) `resource.name == "projects/duema-deck-lab/databases/(default)"` を指定する。既定データベース内では保存デッキや既存対戦にも権限が及ぶ。所有者や編集者の権限は不要。秘密鍵はサーバー環境変数を登録する段階まで発行しない。
- [Firestore の無料枠](https://firebase.google.com/docs/firestore/quotas?hl=ja) は1日あたり読み取り5万件、書き込み2万件、削除2万件。既存のアカウント同期やコード対戦も合算する。フレンド一覧の更新は人数に応じて読み取りが増える。公開初日はテスターの人数を絞り、管理画面の「Firestore → 使用状況」で確認する。
- ログイン済みで募集中・対戦中ではないユーザーの広場の状態確認時に、全サーバー共通の arenaMaintenance/expiry で整理を10分に1回までに制限する。対象は arenaRooms、arenaSessions、arenaMatches（作成から6時間）と arenaReports（90日）のみ。期限切れの expiresAt がある文書を各8件、合計32件まで同一トランザクションで読み取り、更新時刻が一致する場合だけ削除する。1日144回なら最大4,608件。利用がない間は整理せず、失敗時は広場の応答を維持して次回に持ち越す。期限直後の削除は保証しない。デッキ、プロフィール、戦績、既存コード対戦は対象外。

## 仕様

- 公開名は自動で用意し、文字・数字・「ー・_」の2〜12文字に変更できる。Google のアカウント名は広場に表示しない。スタンプは定型の5種類に限る。
- 同じフォーマットで、ランダム戦は「初心者」「誰でも」「ガチ対戦」を選ぶ。「誰でも」は他の条件とも組み合わせる。ランク戦、公開募集、指名招待は別枠。1人1件。待機は最後の更新から90秒で失効する。広場表示中は通常20秒、待機中は5秒ごとに照会する。画面が非表示の間は停止し、戻ると再確認する。通知はアプリ内のみ。CPU戦を離れるのは本人が対戦への移動を選んだときだけ。
- 公開デッキは確認操作で1人1件まで。公開取り消しは以後の取得を止める。取得済みの構成は相手の端末に残り得る。ブロックはフレンド、申請、招待を解除し、以降の募集、マッチ、公開デッキ、スタンプを制限する。対戦中の勝敗を変えない。
- 直近90秒に広場または広場の対戦画面で通信したフレンドをオンラインと表示。上限はフレンド60人、受信申請30件、ブロック100人。募集・待機は合計180件、公開デッキも180件。上限を増やす際は全体で共有するディレクトリを分割する。
- ランク戦は日本時間の対戦開始月に集計。初期1500、Elo係数32。勝敗または投了のみを同じトランザクションで1度だけ記録し、引き分けや再戦は対象外。未決着のままの切断は自動敗北にしない。初戦前は挑戦者、1500未満はブロンズ、1500以上はシルバー、1600以上はゴールド、1700以上はマスター。月間上位30件を表示する。
- arenaPlayers に公開名、接続時刻、関係と待機中のデッキ等を保持。arenaLists に募集と公開デッキの目録、arenaDecks に公開構成、arenaSeasons の月別 scores に戦績を保持する。公開取り消しは構成の文書ごと削除する。期限切れ待機のデッキは次の本人の広場アクセス時に破棄する。Firestore のこれらの文書と通報は運営者だけが管理する。

## ローカル検証

node --test tests/arena*.test.mjs tests/online-*.test.mjs tests/deck-lab-cache.test.mjs

広場のテストは実際の対戦処理とサーバーの保存アダプターを使い、Firestore の読み書き、Google 認証、HTTP 通信をローカルで模擬する。

### Firestore エミュレータでの結合確認

1. ルートの依存関係を準備する。ルール確認用 SDK は別フォルダに入れる。
2. [公式エミュレータ](https://firebase.google.com/docs/emulator-suite/connect_firestore?hl=ja) を空の状態で起動する。確認時は Firestore 1.23.0 と Java 25 を使用した。テスト専用プロジェクト demo-decklab-arena に限定する。

```sh
npm install --prefix firebase --ignore-scripts --no-save --package-lock=false @firebase/rules-unit-testing@5.0.2 firebase@12.19.0
java -jar /path/to/cloud-firestore-emulator-v1.23.0.jar --host 127.0.0.1 --port 18963 --project_id demo-decklab-arena --rules dist/firestore.rules --single_project_mode true
```

3. 別のターミナルでルートから次の2件を順番に実行する。テスト専用の仮データは1件目で作成する。実アカウントや本番用の鍵は使用しない。

```sh
FIRESTORE_EMULATOR_HOST=127.0.0.1:18963 node tools/verify-arena-firestore.mjs &&
FIRESTORE_EMULATOR_HOST=127.0.0.1:18963 node firebase/verify-arena-rules.mjs
```

4. 同時参加、対戦操作、レートの重複防止、既存ルームとの競合、期限、アクセス制御を確認する。整理テストでは期限切れ40件のうち32件を削除し、残りのうち更新したセッション1件を保護して次回に7件を削除する。終了時はエミュレータを停止する。再実行時は新しい空のインスタンスを使う。
