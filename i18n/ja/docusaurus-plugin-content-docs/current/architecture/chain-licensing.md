---
slug: /architecture/chain-licensing
title: チェーンライセンス
sidebar_label: チェーンライセンス
sidebar_position: 9
---

# チェーンライセンス

`x/license` モジュールは、オンチェーンの**機能ライセンス**を提供します。QoreChain 上の特定のゲート付き機能 — 特にチェーンごとのブリッジ機能やバリデーター機能 — を利用するには、操作を行うアカウントがその機能に対する有効なライセンスを保有している必要があります。ライセンスとは、特定の保有者（**被付与者**）が特定のゲート付き**機能**を使用することを認可する、単なるオンチェーンの記録です。

ライセンスにより、これらの機能は検証可能かつ自己記述的に保たれます。あらゆるインテグレーター、エクスプローラー、またはウォレットは、オフチェーンの参照を必要とせずに、特定のアカウントが特定の機能について認可されているかどうかをチェーンに問い合わせることができます。

## ライセンスが表すもの

各ライセンスは `(grantee, feature_id)` のペアをキーとする記録です。

- **`grantee`** — ライセンスが認可する `qor` アカウント。
- **`feature_id`** — ライセンスが解除するゲート付き機能。機能 ID は安定した文字列識別子です。ブリッジ機能とバリデーター機能は対象チェーンごとに命名されており（例: `bridge_ethereum`、`validator_solana`）、ブリッジプロトコルやノード/バリデーターオペレーター機能などの包括的な機能と並んで存在します。
- **`granted_at`** / **`expires_at`** — ライセンスが付与されたブロック高さ、およびライセンスが失効するブロック高さ（`0` の値は失効しないことを意味します）。
- **`granted_by`** — ライセンスを発行した権限。

機能の背後にゲートが設けられている場合、その機能は実行時に、操作を行うアカウントがその機能に対する**アクティブ**なライセンスを保有しているかどうかを単純にチェックします。

## ライセンスのライフサイクル

ライセンスは少数の状態を遷移します。

| 状態 | 意味 |
| --- | --- |
| **付与済み / アクティブ** | ライセンスが存在し、被付与者を認可しています。停止されておらず失効していない間、アクティブとみなされます。 |
| **停止中** | 一時的に無効化されています。記録は依然として存在しますが、ライセンスが再開されるまでゲート付き機能は拒否されます。 |
| **取り消し済み** | 恒久的に削除されています。被付与者はライセンスをまったく保有しなくなります。 |

ライセンスはまた、停止または取り消しされたことがない場合でも、その `expires_at` の高さを過ぎるとアクティブでなくなります。

## ライセンスを変更できる者

ライセンスの付与、取り消し、停止、再開は**権限操作**です。これらは任意のユーザーではなく、モジュールのライセンス権限アカウントによって署名されます。v3.2.3 以降、ガバナンスは `MsgUpdateAuthority` でこのアカウントを置き換えることができ、その鍵が失われた場合の復旧手段となります。これらのトランザクションはモジュールのコマンド面の一部として存在しますが、通常のユーザーが直接呼び出すことはありません。ライフサイクルはオンチェーンで権限によって管理されます。

メインネットでライセンスを**取得**するには、ライトノードライセンスは **ダッシュボード**（Nodes & Validators → Light Node）で購入し、`validator_operator` 付与は **Validator Program**（Nodes & Validators → Validator Application：申請し、選考を通過し、$1,000 のプログラム手数料を支払う）を通じて受け取ります。その後、権限がオンチェーンに付与をバッチ単位で記録します。

テストネットでは、ライトノードライセンスは無料でセルフサービスです。ネットワークをテストネットに設定した状態で **Nodes & Validators → Light Node** を開き、`qor1…` アドレスを入力して **Request licence** を選択します。付与は自動的に署名され、通常は数分以内に完了し、タブにそのステータス（リクエスト済み、付与済み、または署名できなかった状態。その場合は再度リクエストできます）が表示されます。アカウントごと、アドレスごとに、リクエストは 1 件まで保持できます。

権限でゲートされたトランザクションは以下のとおりです。

```bash
# Grant a license for a feature to a grantee (authority signs)
qorechaind tx license grant qor1grantee... bridge_ethereum \
  --expires-at 0 --from qor1authority... --chain-id qorechain-vladi

# Suspend / resume a license
qorechaind tx license suspend qor1grantee... bridge_ethereum --from qor1authority...
qorechaind tx license resume  qor1grantee... bridge_ethereum --from qor1authority...

# Revoke a license permanently
qorechaind tx license revoke qor1grantee... bridge_ethereum --from qor1authority...
```

## ライセンスのチェックと検証

クエリコマンドは誰にでも公開されています。これらは、インテグレーターが日常的に使用するモジュールの一部です — ゲート付き機能に依存する前にアカウントが認可されていることを確認したり、ウォレットやエクスプローラーでライセンスのステータスを表示したりするために使用します。

### 単一ライセンスのチェック

`check` は、特定の被付与者が特定の機能を保有しているかどうか、そしてそのライセンスが現在**アクティブ**かどうかを報告します。これは「このアカウントは X を実行できるか」を確認する標準的な呼び出しです。

```bash
qorechaind query license check qor1grantee... bridge_ethereum
# -> returns the license record and an `active` flag (true / false)
```

レスポンスには、ライセンスの詳細と、停止および失効をすでに考慮したブール値の `active` フィールドが含まれます — したがって `true` は、被付与者が今すぐそのゲート付き機能を使用できることを意味します。

### 被付与者のライセンスを一覧表示

`list` は、すべての機能にわたって、あるアカウントが保有するすべてのライセンスを返します。

```bash
qorechaind query license list qor1grantee...
```

### 機能の保有者を一覧表示

`holders` は、特定の機能に対するライセンスを保有するすべてのアカウントを返します — 例えば、特定のブリッジ機能やバリデーター機能について誰が認可されているかを列挙するのに便利です。

```bash
qorechaind query license holders bridge_ethereum
```

## コマンドの概要

**トランザクション**（`qorechaind tx license …`）— 権限 / ガバナンスでゲート:

| コマンド | 目的 |
| --- | --- |
| `grant` | 被付与者に機能を認可する |
| `revoke` | ライセンスを恒久的に削除する |
| `suspend` | ライセンスを一時的に無効化する |
| `resume` | 停止中のライセンスを再有効化する |

**クエリ**（`qorechaind query license …`）— 誰にでも公開:

| コマンド | 目的 |
| --- | --- |
| `check` | 1 つの `(grantee, feature)` ライセンスとそのアクティブ状態をチェックする |
| `list` | 被付与者が保有するすべてのライセンスを一覧表示する |
| `holders` | 特定の機能を保有するすべての被付与者を一覧表示する |

## 関連項目

- ブリッジ機能とバリデーター機能のライセンスは、[ブリッジアーキテクチャ](/architecture/bridge-architecture) で説明されている機能を支えています。
- ライトノードライセンスは **ダッシュボード**（Nodes & Validators → Light Node）で購入し、バリデーター付与は Validator Program（Nodes & Validators → Validator Application）を通じて受け取ります。
- ライトノードは [登録とライセンス](/light-node/registration-and-licensing) の過程でライセンスを取得します。
- ライセンスの購入と管理は [Tools Hub](/dashboard/tools-hub) から行います。
