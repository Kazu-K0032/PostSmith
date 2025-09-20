import { getTwitterOAuthToken } from "@/lib/twitterX";
import { createOAuth } from "@/lib/oAuth";
import { TWITTER_BASE_URL, TWITTER_UPLOAD_URL } from "./utils/constant";

/**
 * ツイートテキストを構築（タグ付き）
 * @param text ツイートするテキスト
 * @param tags ツイートするテキストに付与するタグ
 * @returns ツイートするテキスト
 */
export function buildTweetText(text: string, tags?: string[]): string {
  // 改行文字を正規化（\r\n → \n）
  let tweetText = text.trim().replace(/\r\n/g, "\n");
  if (tags && tags.length > 0) {
    // タグを付与（改行を保持）
    tweetText += "\n\n" + tags.map((t) => `#${t}`).join(" ");
  }
  return tweetText;
}

/**
 * リトライ機能付きfetch
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries: number = 3,
  delay: number = 1000,
): Promise<Response> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60秒タイムアウト

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      lastError = error as Error;
      console.log(`Twitter API リトライ ${attempt}/${maxRetries}:`, error);

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delay * attempt));
      }
    }
  }

  throw lastError!;
}

/**
 * Twitter API v2 へのPOSTリクエスト実行
 * @param body ツイートするテキスト
 * @returns ツイートしたテキストのID
 */
export async function postToTwitterV2(
  body: Record<string, unknown>,
  userId: string,
): Promise<{ data: { id: string } }> {
  const oauth = await createOAuth(userId);
  const authHeader = oauth.toHeader(
    oauth.authorize(
      { url: TWITTER_BASE_URL, method: "POST" },
      await getTwitterOAuthToken(userId),
    ),
  );

  const res = await fetchWithRetry(TWITTER_BASE_URL, {
    method: "POST",
    headers: {
      ...authHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    console.error("❌ Twitter v2 API Error:", err);

    // レート制限エラーの特別処理
    if (res.status === 429) {
      throw new Error(
        `Twitter APIのレート制限に達しました。しばらく待ってから再試行してください。`,
      );
    }

    // 重複コンテンツエラーの特別処理
    if (res.status === 403 && err.detail?.includes("duplicate content")) {
      throw new Error(
        `重複コンテンツエラー: 同じ内容のツイートは短時間で投稿できません`,
      );
    }

    throw new Error(
      `Twitter投稿エラー (${res.status}): ${JSON.stringify(err)}`,
    );
  }

  const result = await res.json();
  console.log("✅ ツイート投稿成功:", result.data?.id);
  return result;
}

/**
 * 画像アップロード処理
 * @param image アップロードする画像
 * @param index アップロードする画像のインデックス
 * @param userId ユーザーID
 * @returns アップロードした画像のID
 */
export async function uploadImage(
  image: File,
  index: number,
  userId: string,
): Promise<string> {
  console.log(`📤 画像${index + 1}アップロード開始...`);
  const uploadStart = Date.now();

  try {
    // File → ArrayBuffer変換
    console.log(`📤 画像${index + 1}: File → ArrayBuffer変換開始`);
    const arrayBufferStart = Date.now();
    const buf = await image.arrayBuffer();
    const arrayBufferEnd = Date.now();
    console.log(
      `📤 画像${index + 1}: File → ArrayBuffer変換完了 (${arrayBufferEnd - arrayBufferStart}ms, サイズ: ${buf.byteLength}bytes)`,
    );

    // Blob作成
    console.log(`📤 画像${index + 1}: Blob作成開始`);
    const blobStart = Date.now();
    const blob = new Blob([buf], { type: image.type });
    const blobEnd = Date.now();
    console.log(
      `📤 画像${index + 1}: Blob作成完了 (${blobEnd - blobStart}ms, サイズ: ${blob.size}bytes, タイプ: ${blob.type})`,
    );

    // FormData作成
    console.log(`📤 画像${index + 1}: FormData作成開始`);
    const formDataStart = Date.now();
    const upForm = new FormData();
    upForm.append("media", blob, image.name);
    const formDataEnd = Date.now();
    console.log(
      `📤 画像${index + 1}: FormData作成完了 (${formDataEnd - formDataStart}ms)`,
    );

    // OAuth認証ヘッダー作成
    console.log(`📤 画像${index + 1}: OAuth認証ヘッダー作成開始`);
    const oauthStart = Date.now();
    const oauth = await createOAuth(userId);
    const upAuth = oauth.toHeader(
      oauth.authorize(
        { url: TWITTER_UPLOAD_URL, method: "POST" },
        await getTwitterOAuthToken(userId),
      ),
    );
    const oauthEnd = Date.now();
    console.log(
      `📤 画像${index + 1}: OAuth認証ヘッダー作成完了 (${oauthEnd - oauthStart}ms)`,
    );

    // Twitter API呼び出し
    console.log(`📤 画像${index + 1}: Twitter API呼び出し開始`);
    const apiStart = Date.now();
    const upRes = await fetchWithRetry(
      TWITTER_UPLOAD_URL,
      {
        method: "POST",
        headers: {
          ...upAuth,
          // Content-TypeはFormDataが自動で付与
        },
        body: upForm,
      },
      3,
      3000,
    ); // 画像アップロードは3回までリトライ、3秒間隔
    const apiEnd = Date.now();
    console.log(
      `📤 画像${index + 1}: Twitter API呼び出し完了 (${apiEnd - apiStart}ms, ステータス: ${upRes.status})`,
    );

    if (!upRes.ok) {
      const err = await upRes.text();
      console.error(`❌ 画像${index + 1}アップロード失敗:`, err);
      throw new Error(`画像アップロードエラー (${upRes.status}): ${err}`);
    }

    // レスポンス解析
    console.log(`📤 画像${index + 1}: レスポンス解析開始`);
    const parseStart = Date.now();
    const { media_id_string } = await upRes.json();
    const parseEnd = Date.now();
    console.log(
      `📤 画像${index + 1}: レスポンス解析完了 (${parseEnd - parseStart}ms, media_id: ${media_id_string})`,
    );

    const uploadEnd = Date.now();
    const totalTime = uploadEnd - uploadStart;
    console.log(
      `✅ 画像${index + 1}アップロード成功: ${media_id_string} (総時間: ${totalTime}ms)`,
    );

    return media_id_string;
  } catch (error) {
    const uploadEnd = Date.now();
    const totalTime = uploadEnd - uploadStart;
    console.error(
      `❌ 画像${index + 1}アップロード失敗 (総時間: ${totalTime}ms):`,
      error,
    );
    throw error;
  }
}
