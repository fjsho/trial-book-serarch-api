import { Hono } from "hono";

const app = new Hono();

// エラーハンドリング用のユーティリティ関数
function handleApiError(error: unknown, apiName: string) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  return {
    error: `${apiName} error`,
    details: errorMessage,
  };
}

// Google Books API検索
async function searchGoogleBooks(query: string) {
  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=${
        encodeURIComponent(query)
      }&maxResults=5`,
    );
    return await response.json();
  } catch (error) {
    return handleApiError(error, "Google Books API");
  }   
}

// Open Library API検索
async function searchOpenLibrary(query: string) {
  try {
    const response = await fetch(
      `https://openlibrary.org/search.json?q=${
        encodeURIComponent(query)
      }&limit=5`,
    );
    return await response.json();
  } catch (error) {
    return handleApiError(error, "Open Library API");
  }
}

// openBD API検索（ISBN検索のみ対応）
async function searchOpenBD(isbn: string) {
  try {
    const response = await fetch(`https://api.openbd.jp/v1/get?isbn=${isbn}`);
    return await response.json();
  } catch (error) {
    return handleApiError(error, "openBD API");
  }
}

// 楽天ブックスAPI検索
async function searchRakutenBooks(query: string) {
  try {
    const appId = Deno.env.get("RAKUTEN_APP_ID");
    if (!appId) {
      return { error: "RAKUTEN_APP_ID環境変数が設定されていません" };
    }

    const url =
      `https://app.rakuten.co.jp/services/api/BooksBook/Search/20170404?applicationId=${appId}&keyword=${
        encodeURIComponent(query)
      }&format=json&hits=5`;
    const response = await fetch(url);
    return await response.json();
  } catch (error) {
    return handleApiError(error, "Rakuten Books API");
  }
}

// メインページ
app.get("/", (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>書籍検索API比較ツール</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #333;
            text-align: center;
            margin-bottom: 30px;
        }
        .search-form {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 6px;
            margin-bottom: 30px;
        }
        .form-group {
            margin-bottom: 15px;
        }
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: 600;
            color: #555;
        }
        input[type="text"] {
            width: 100%;
            padding: 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
            box-sizing: border-box;
        }
        button {
            background: #007bff;
            color: white;
            padding: 12px 24px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
            margin-right: 10px;
            margin-bottom: 10px;
        }
        button:hover {
            background: #0056b3;
        }
        .results {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        .api-result {
            border: 1px solid #ddd;
            border-radius: 6px;
            padding: 20px;
            background: white;
        }
        .api-title {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 15px;
            color: #333;
            border-bottom: 2px solid #007bff;
            padding-bottom: 5px;
        }
        .response-time {
            font-size: 12px;
            color: #666;
            margin-bottom: 10px;
        }
        pre {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 4px;
            overflow-x: auto;
            font-size: 12px;
            line-height: 1.4;
            max-height: 400px;
            overflow-y: auto;
        }
        .loading {
            text-align: center;
            color: #666;
            font-style: italic;
        }
        .error {
            color: #dc3545;
            background: #f8d7da;
            padding: 10px;
            border-radius: 4px;
            border: 1px solid #f5c6cb;
        }
        .api-info {
            margin-bottom: 20px;
            padding: 15px;
            background: #e9f7ff;
            border-left: 4px solid #007bff;
            border-radius: 0 4px 4px 0;
        }
        .api-info h3 {
            margin: 0 0 10px 0;
            color: #007bff;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>書籍検索API比較ツール</h1>

        <div class="api-info">
            <h3>対応API</h3>
            <ul>
                <li><strong>Google Books API:</strong> Googleが提供。フルテキスト検索、豊富な書籍情報を取得可能</li>
                <li><strong>Open Library API:</strong> Internet Archiveのプロジェクト。無料で利用可能</li>
                <li><strong>openBD:</strong> 日本の出版業界提供。ISBN検索に対応（登録不要・無料）</li>
                <li><strong>Rakuten Books API:</strong> 楽天が提供。日本の書籍情報とアフィリエイト連携が可能</li>
            </ul>
        </div>

        <div class="search-form">
            <div class="form-group">
                <label for="query">書籍名・著者名で検索:</label>
                <input type="text" id="query" placeholder="例: プログラミング, 夏目漱石" />
            </div>
            <div class="form-group">
                <label for="isbn">ISBN検索 (openBD用):</label>
                <input type="text" id="isbn" placeholder="例: 9784797393064" />
            </div>
            <button onclick="searchBooks()">書籍名・著者名で検索</button>
            <button onclick="searchByISBN()">ISBN検索</button>
            <button onclick="clearResults()">結果をクリア</button>
        </div>

        <div id="results" class="results"></div>
    </div>

    <script>
        async function searchBooks() {
            const query = document.getElementById('query').value.trim();
            if (!query) {
                alert('検索キーワードを入力してください');
                return;
            }

            const resultsDiv = document.getElementById('results');
            resultsDiv.innerHTML = '<div class="loading">検索中...</div>';

            const apis = [
                { name: 'Google Books API', endpoint: '/api/google-books' },
                { name: 'Open Library API', endpoint: '/api/open-library' },
                { name: 'Rakuten Books API', endpoint: '/api/rakuten-books' }
            ];

            const results = [];

            for (const api of apis) {
                const startTime = performance.now();
                try {
                    const response = await fetch(\`\${api.endpoint}?q=\${encodeURIComponent(query)}\`);
                    const data = await response.json();
                    const endTime = performance.now();
                    const responseTime = Math.round(endTime - startTime);

                    results.push({
                        name: api.name,
                        data: data,
                        responseTime: responseTime,
                        error: false
                    });
                } catch (error) {
                    const endTime = performance.now();
                    const responseTime = Math.round(endTime - startTime);

                    results.push({
                        name: api.name,
                        data: { error: error.message },
                        responseTime: responseTime,
                        error: true
                    });
                }
            }

            displayResults(results);
        }

        async function searchByISBN() {
            const isbn = document.getElementById('isbn').value.trim();
            if (!isbn) {
                alert('ISBNを入力してください');
                return;
            }

            const resultsDiv = document.getElementById('results');
            resultsDiv.innerHTML = '<div class="loading">検索中...</div>';

            const startTime = performance.now();
            try {
                const response = await fetch(\`/api/openbd?isbn=\${encodeURIComponent(isbn)}\`);
                const data = await response.json();
                const endTime = performance.now();
                const responseTime = Math.round(endTime - startTime);

                displayResults([{
                    name: 'openBD API',
                    data: data,
                    responseTime: responseTime,
                    error: false
                }]);
            } catch (error) {
                const endTime = performance.now();
                const responseTime = Math.round(endTime - startTime);

                displayResults([{
                    name: 'openBD API',
                    data: { error: error.message },
                    responseTime: responseTime,
                    error: true
                }]);
            }
        }

        function displayResults(results) {
            const resultsDiv = document.getElementById('results');
            resultsDiv.innerHTML = '';

            results.forEach(result => {
                const div = document.createElement('div');
                div.className = 'api-result';

                const statusClass = result.error ? 'error' : '';
                const responseData = JSON.stringify(result.data, null, 2);

                div.innerHTML = \`
                    <div class="api-title">\${result.name}</div>
                    <div class="response-time">レスポンス時間: \${result.responseTime}ms</div>
                    <div class="\${statusClass}">
                        <pre>\${responseData}</pre>
                    </div>
                \`;

                resultsDiv.appendChild(div);
            });
        }

        function clearResults() {
            document.getElementById('results').innerHTML = '';
            document.getElementById('query').value = '';
            document.getElementById('isbn').value = '';
        }
    </script>
</body>
</html>
  `);
});

// Google Books API エンドポイント
app.get("/api/google-books", async (c) => {
  const query = c.req.query("q");
  if (!query) {
    return c.json({ error: "クエリパラメータが必要です" }, 400);
  }

  const result = await searchGoogleBooks(query);
  return c.json(result);
});

// Open Library API エンドポイント
app.get("/api/open-library", async (c) => {
  const query = c.req.query("q");
  if (!query) {
    return c.json({ error: "クエリパラメータが必要です" }, 400);
  }

  const result = await searchOpenLibrary(query);
  return c.json(result);
});

// openBD API エンドポイント
app.get("/api/openbd", async (c) => {
  const isbn = c.req.query("isbn");
  if (!isbn) {
    return c.json({ error: "ISBNパラメータが必要です" }, 400);
  }

  const result = await searchOpenBD(isbn);
  return c.json(result);
});

// 楽天ブックスAPI エンドポイント
app.get("/api/rakuten-books", async (c) => {
  const query = c.req.query("q");
  if (!query) {
    return c.json({ error: "クエリパラメータが必要です" }, 400);
  }

  const result = await searchRakutenBooks(query);
  return c.json(result);
});

Deno.serve(app.fetch);
