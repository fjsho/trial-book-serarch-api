## trial-book-search-api
パブリックな書籍情報取得APIを叩いてみてレスポンスを比較してみる。

- Google Books APIs: https://developers.google.com/books/docs/overview?hl=ja
- Open Library API: https://openlibrary.org/
- openBDAPI: https://openbd.jp/
- 楽天ブックス書籍検索API: https://webservice.rakuten.co.jp/documentation/books-book-search

## セットアップ

### 楽天アプリケーションIDの取得

楽天ブックスAPIを使用するには、楽天アプリケーションIDが必要です。

1. [楽天ウェブサービス](https://webservice.rakuten.co.jp/)にアクセス
2. 楽天会員IDでログイン（アカウントがない場合は新規登録）
3. [アプリID発行](https://webservice.rakuten.co.jp/app/create)ページからアプリケーションを登録
4. 発行されたアプリケーションIDをコピー

### 環境変数の設定

#### 方法1: .envファイルを使用（推奨）

プロジェクトルートに`.env`ファイルを作成し、以下の内容を記述してください：

```env
# 楽天ブックスAPI設定
RAKUTEN_APP_ID=your_application_id_here

# サーバー設定（オプション）
PORT=8000
HOST=localhost

# 開発環境設定（オプション）
NODE_ENV=development
```

#### 方法2: 環境変数を直接設定

```bash
export RAKUTEN_APP_ID=your_application_id_here
```

## 起動方法

```bash
# .envファイルを使用する場合
deno task start

# 環境変数を直接設定して起動する場合
RAKUTEN_APP_ID=your_application_id_here deno task start

# 開発モード（ファイル変更を監視）
deno task dev
```

ブラウザで `http://localhost:8000` にアクセスして利用できます。