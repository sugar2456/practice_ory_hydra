# Ory Hydra ハンズオン

Hydraは認可サーバの役割を持つ
認証の役割は持たない

つまり既存のユーザテーブルや登録・ログイン処理はhydraは肩代わりせずにバックエンドの役割
OAuth2/OIDCのプロトコル層だけを代理してくれる

ちなみにOry Kratosで認証処理を実装することもできる

## 構成図

```mermaid
graph TD
    Browser([ブラウザ])

    subgraph Docker
        Frontend["Frontend: Next.js (Login/Consent UI)"]
        Backend["Backend: Go"]
        Hydra["IdP: Ory Hydra"]
        DB[(Postgres)]
    end

    Browser -->|"画面アクセス"| Frontend
    Frontend -->|"APIリクエスト"| Backend
    Frontend -->|"OAuth2 認可リクエスト"| Hydra
    Hydra -->|"ログイン・同意画面へリダイレクト"| Frontend
    Backend -->|"ログイン/同意 承認"| Hydra
    Hydra -->|"認可コード"| Frontend
    Backend -->|"トークン検証 (Introspect)"| Hydra
    Hydra --- DB
```

## 採用ライブラリ

| 対象 | ライブラリ | 用途 |
|------|-----------|------|
| Frontend | `next-auth` | セッション管理・OIDCフロー・コールバック処理 |
| Backend | `github.com/ory/hydra-client-go` | Hydra Admin API操作（ログイン/同意の承認） |
| Backend | `github.com/coreos/go-oidc/v3` | HydraのJWT署名検証 |
| Backend | `golang.org/x/oauth2` | OAuth2クライアント実装（go-oidcの依存） |

## 認証フロー

```mermaid
sequenceDiagram
    actor User as ユーザー
    participant FE as Frontend<br>(Next.js)
    participant Hydra as IdP<br>(Ory Hydra)
    participant BE as Backend<br>(Go)

    User->>FE: ログインボタン押下
    FE->>Hydra: 認可リクエスト<br>GET /oauth2/auth
    Hydra->>FE: ログイン画面へリダイレクト<br>(login_challenge付き)
    FE->>User: ログインフォーム表示
    User->>FE: ID/パスワード送信
    FE->>BE: 認証リクエスト<br>(login_challenge + 認証情報)
    BE->>Hydra: ログイン承認<br>PUT /admin/oauth2/auth/requests/login/accept
    Hydra->>BE: redirect_to URL
    BE->>FE: redirect_to URL返却
    FE->>Hydra: リダイレクト
    Hydra->>FE: 同意画面へリダイレクト<br>(consent_challenge付き)
    FE->>User: 同意画面表示
    User->>FE: 同意
    FE->>BE: 同意リクエスト<br>(consent_challenge)
    BE->>Hydra: 同意承認<br>PUT /admin/oauth2/auth/requests/consent/accept
    Hydra->>BE: redirect_to URL
    BE->>FE: redirect_to URL返却
    FE->>Hydra: リダイレクト
    Hydra->>FE: 認可コードをコールバックURLへリダイレクト
    FE->>Hydra: トークンリクエスト<br>POST /oauth2/token
    Hydra->>FE: アクセストークン / IDトークン
    FE->>BE: APIリクエスト<br>(Authorizationヘッダー)
    BE->>Hydra: トークン検証<br>POST /admin/oauth2/introspect
    Hydra->>BE: 検証結果
    BE->>FE: レスポンス
```

