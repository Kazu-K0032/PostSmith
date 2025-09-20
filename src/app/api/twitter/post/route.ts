import { NextRequest, NextResponse } from "next/server";
import { buildTweetText, postToTwitterV2, uploadImage } from "../tweetHelpers";
import { getAuthFromRequest } from "../../_server/utils/apiUtils";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

/** テキストのみのツイート投稿（v2） */
async function postTextV2(
  text: string,
  tags: string[] | undefined,
  userId: string,
) {
  const tweetText = buildTweetText(text, tags);
  console.log("📝 テキスト投稿:", { text: tweetText, tags });

  const body = { text: tweetText };
  return await postToTwitterV2(body, userId);
}

/** 画像付きツイート投稿（v2） */
async function postImageV2(
  text: string,
  images: File[],
  tags: string[] | undefined,
  userId: string,
) {
  console.log("🖼️ 画像付き投稿開始:", {
    text,
    imageCount: images.length,
    tags,
  });

  const totalStart = Date.now();

  // v1.1 でメディアアップロード
  console.log("🖼️ 画像アップロード処理開始");
  const mediaUploadStart = Date.now();
  const mediaIds: string[] = [];

  for (const [index, img] of images.entries()) {
    console.log(`🖼️ 画像${index + 1}/${images.length}アップロード開始`);
    const individualStart = Date.now();
    const mediaId = await uploadImage(img, index, userId);
    const individualEnd = Date.now();
    console.log(
      `🖼️ 画像${index + 1}/${images.length}アップロード完了 (${individualEnd - individualStart}ms)`,
    );
    mediaIds.push(mediaId);
  }

  const mediaUploadEnd = Date.now();
  console.log(
    `🖼️ 全画像アップロード完了 (${mediaUploadEnd - mediaUploadStart}ms, mediaIds: ${mediaIds.join(", ")})`,
  );

  // v2 でツイート投稿
  console.log("🖼️ ツイート投稿処理開始");
  const tweetStart = Date.now();
  const tweetText = buildTweetText(text, tags);
  const body = {
    text: tweetText,
    media: { media_ids: mediaIds },
  };

  const result = await postToTwitterV2(body, userId);
  const tweetEnd = Date.now();
  console.log(`🖼️ ツイート投稿完了 (${tweetEnd - tweetStart}ms)`);

  const totalEnd = Date.now();
  console.log(`🖼️ 画像付き投稿全体完了 (総時間: ${totalEnd - totalStart}ms)`);

  return result;
}

export async function POST(request: NextRequest) {
  // 認証情報からuserIdを取得
  const authData = await getAuthFromRequest(request);
  if (!authData) {
    return NextResponse.json(
      { success: false, error: "認証が必要です" },
      { status: 401 },
    );
  }

  // 全体のタイムアウト設定
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 180000); // 3分

  try {
    const ct = request.headers.get("content-type")!;

    // テキストのみのツイート
    if (ct.includes("application/json")) {
      const { type, text, tags } = await request.json();
      if (type !== "text") {
        clearTimeout(timeoutId);
        return NextResponse.json(
          { error: "Invalid request type" },
          { status: 400 },
        );
      }
      console.log("📝 受信したテキスト:", { text, textLength: text.length });
      console.log("📝 改行文字の確認:", {
        hasNewlines: text.includes("\n"),
        newlineCount: (text.match(/\n/g) || []).length,
      });

      try {
        const result = await postTextV2(text, tags, authData.uid);
        clearTimeout(timeoutId);
        return NextResponse.json({
          success: true,
          tweetId: result.data.id,
          message: "ツイート投稿成功",
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);

        // 重複コンテンツエラーの特別処理
        if (errorMessage.includes("duplicate content")) {
          clearTimeout(timeoutId);
          return NextResponse.json(
            {
              success: false,
              error: "重複コンテンツエラー",
              message: "同じ内容のツイートは短時間で投稿できません",
            },
            { status: 403 },
          );
        }

        // レート制限エラーの特別処理
        if (errorMessage.includes("レート制限")) {
          clearTimeout(timeoutId);
          return NextResponse.json(
            {
              success: false,
              error: "レート制限エラー",
              message:
                "Twitter APIのレート制限に達しました。しばらく待ってから再試行してください。",
            },
            { status: 429 },
          );
        }

        throw error;
      }
    }

    // 画像付きのツイート
    if (ct.includes("multipart/form-data")) {
      const form = await request.formData();
      const type = form.get("type") as string;
      if (type !== "image") {
        clearTimeout(timeoutId);
        return NextResponse.json(
          { error: "Invalid request type" },
          { status: 400 },
        );
      }
      const text = form.get("text") as string;
      console.log("📝 受信したテキスト:", { text, textLength: text.length });
      console.log("📝 改行文字の確認:", {
        hasNewlines: text.includes("\n"),
        newlineCount: (text.match(/\n/g) || []).length,
      });

      const tags = form.get("tags")
        ? JSON.parse(form.get("tags") as string)
        : undefined;
      const images = form.getAll("images") as File[];
      const validImages = images.filter(
        (i) => i && typeof i === "object" && "name" in i,
      );

      try {
        const result =
          validImages.length > 0
            ? await postImageV2(text, validImages, tags, authData.uid)
            : await postTextV2(text, tags, authData.uid);
        clearTimeout(timeoutId);
        return NextResponse.json({
          success: true,
          tweetId: result.data.id,
          message: "画像付きツイート投稿成功",
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);

        // 重複コンテンツエラーの特別処理
        if (errorMessage.includes("duplicate content")) {
          clearTimeout(timeoutId);
          return NextResponse.json(
            {
              success: false,
              error: "重複コンテンツエラー",
              message: "同じ内容のツイートは短時間で投稿できません",
            },
            { status: 403 },
          );
        }

        // レート制限エラーの特別処理
        if (errorMessage.includes("レート制限")) {
          clearTimeout(timeoutId);
          return NextResponse.json(
            {
              success: false,
              error: "レート制限エラー",
              message:
                "Twitter APIのレート制限に達しました。しばらく待ってから再試行してください。",
            },
            { status: 429 },
          );
        }

        throw error;
      }
    }

    clearTimeout(timeoutId);
    return NextResponse.json(
      { error: "Unsupported content type" },
      { status: 400 },
    );
  } catch (e) {
    clearTimeout(timeoutId);

    // タイムアウトエラーの特別処理
    if (e instanceof Error && e.name === "AbortError") {
      return NextResponse.json(
        {
          success: false,
          error: "リクエストタイムアウト",
          message: "リクエストがタイムアウトしました（2分）",
        },
        { status: 408 },
      );
    }

    console.error("Twitter投稿エラー:", e);
    return NextResponse.json(
      {
        success: false,
        error: "Twitter投稿に失敗",
        message: e instanceof Error ? e.message : String(e),
      },
      { status: 500 },
    );
  }
}
