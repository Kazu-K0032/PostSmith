import { NextRequest, NextResponse } from "next/server";
import { postTextToTwitter, postImageToTwitter } from "@/lib/api/twitter";
import sharp from "sharp";
import crypto from "crypto";

export const dynamic = "force-dynamic";

// 重複投稿を防ぐためのキャッシュ（メモリ内）
const postedContentCache = new Map<string, number>();
const CACHE_CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24時間

// 定期的にキャッシュをクリーンアップ
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamp] of postedContentCache.entries()) {
    if (now - timestamp > CACHE_CLEANUP_INTERVAL) {
      postedContentCache.delete(key);
    }
  }
}, CACHE_CLEANUP_INTERVAL);

// コンテンツのハッシュを生成
function generateContentHash(
  text: string,
  tags: string[],
  images: string[],
): string {
  const content = JSON.stringify({ text, tags, images });
  return crypto.createHash("sha256").update(content).digest("hex");
}

// 重複チェック
function isDuplicateContent(
  text: string,
  tags: string[],
  images: string[],
): boolean {
  const hash = generateContentHash(text, tags, images);
  const now = Date.now();

  // 過去24時間以内に同じコンテンツが投稿されているかチェック
  if (postedContentCache.has(hash)) {
    const lastPosted = postedContentCache.get(hash)!;
    if (now - lastPosted < 24 * 60 * 60 * 1000) {
      // 24時間
      return true;
    }
  }

  // 新しい投稿として記録
  postedContentCache.set(hash, now);
  return false;
}

export async function POST(request: NextRequest) {
  // 全体のタイムアウト設定（画像処理を含むため長め）
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 180000); // 3分

  let text, tags, images, scheduledAt;
  try {
    const body = await request.json();
    text = body.text;
    tags = body.tags;
    images = body.images;
    scheduledAt = body.scheduledAt;

    console.log(`スケジュール投稿実行: ${new Date().toISOString()}`);
    console.log(`投稿内容: ${text}`);
    console.log(`タグ: ${tags.join(", ")}`);

    // 重複チェック
    if (isDuplicateContent(text, tags, images)) {
      console.log("重複コンテンツを検出しました。投稿をスキップします。");
      clearTimeout(timeoutId);
      return NextResponse.json({
        success: true,
        message: "重複コンテンツのため投稿をスキップしました",
        skipped: true,
      });
    }

    // 1回目: 通常送信
    if (images && images.length > 0) {
      console.log(`画像処理開始: ${images.length}枚`);

      // 画像処理のタイムアウト設定
      const imageProcessingController = new AbortController();
      const imageProcessingTimeoutId = setTimeout(
        () => imageProcessingController.abort(),
        60000,
      ); // 1分

      try {
        // 画像をリサイズしてBase64化（画質は維持、サイズだけ縮小）
        const processedImages = await Promise.all(
          images.map(async (img: string, index: number) => {
            console.log(`画像${index + 1}処理開始`);

            if (typeof img === "string" && img.startsWith("data:image")) {
              // Base64データの場合はデコードしてリサイズ
              const matches = img.match(/^data:(image\/\w+);base64,(.+)$/);
              if (!matches) {
                console.log(`画像${index + 1}: Base64形式でないためスキップ`);
                return img;
              }

              const mimeType = matches[1];
              const base64Data = matches[2];

              console.log(
                `画像${index + 1}: Base64データ確認 - 長さ: ${base64Data.length}文字, MIME: ${mimeType}`,
              );

              // 画像サイズの取得やリサイズが不要な場合はBuffer変換もスキップ
              if (img.length < 300000) {
                // 30万文字未満に調整
                console.log(
                  `画像${index + 1}: サイズが小さいためリサイズスキップ (${img.length}文字)`,
                );
                return img;
              }

              try {
                // Base64 → Buffer変換
                console.log(`画像${index + 1}: Base64 → Buffer変換開始`);
                const bufferStart = Date.now();
                const buffer = Buffer.from(base64Data, "base64");
                const bufferEnd = Date.now();
                console.log(
                  `画像${index + 1}: Base64 → Buffer変換完了 (${bufferEnd - bufferStart}ms, サイズ: ${buffer.length}bytes)`,
                );

                // Sharp処理開始
                console.log(`画像${index + 1}: Sharp処理開始`);
                const sharpStart = Date.now();
                const metadata = await sharp(buffer).metadata();
                const sharpEnd = Date.now();
                console.log(
                  `画像${index + 1}: Sharpメタデータ取得完了 (${sharpEnd - sharpStart}ms, ${metadata.width}x${metadata.height}, 形式: ${metadata.format})`,
                );

                if (metadata.width && metadata.width <= 800) {
                  // 800px以下に調整
                  console.log(
                    `画像${index + 1}: 既に小さいためリサイズスキップ (${metadata.width}x${metadata.height})`,
                  );
                  return img;
                }

                // リサイズ処理
                console.log(
                  `画像${index + 1}: リサイズ処理開始 (${metadata.width}x${metadata.height} → 800px以下)`,
                );
                const resizeStart = Date.now();
                const resizedBuffer = await sharp(buffer)
                  .resize({ width: 800, withoutEnlargement: true })
                  .jpeg({ quality: 80 }) // 画質を80%に調整
                  .toBuffer();
                const resizeEnd = Date.now();
                console.log(
                  `画像${index + 1}: リサイズ処理完了 (${resizeEnd - resizeStart}ms, サイズ: ${resizedBuffer.length}bytes)`,
                );

                // Buffer → Base64変換
                console.log(`画像${index + 1}: Buffer → Base64変換開始`);
                const base64Start = Date.now();
                const result = `data:${mimeType};base64,${resizedBuffer.toString("base64")}`;
                const base64End = Date.now();
                console.log(
                  `画像${index + 1}: Buffer → Base64変換完了 (${base64End - base64Start}ms, 長さ: ${result.length}文字)`,
                );

                console.log(
                  `画像${index + 1}: 処理完了 - 元: ${buffer.length}bytes → 変換後: ${resizedBuffer.length}bytes (圧縮率: ${((1 - resizedBuffer.length / buffer.length) * 100).toFixed(1)}%)`,
                );
                return result;
              } catch (error) {
                console.error(`画像${index + 1}処理エラー:`, error);
                return img; // エラーの場合は元の画像を使用
              }
            } else {
              console.log(`画像${index + 1}: 非Base64形式のためスキップ`);
              return img;
            }
          }),
        );

        clearTimeout(imageProcessingTimeoutId);
        console.log(`画像処理完了: ${processedImages.length}枚`);

        // 画像投稿のタイムアウト設定
        const uploadController = new AbortController();
        const uploadTimeoutId = setTimeout(
          () => uploadController.abort(),
          180000,
        ); // 3分

        try {
          const uploadStart = Date.now();
          await postImageToTwitter({
            text,
            images: processedImages,
            tags,
            scheduledAt,
          });
          clearTimeout(uploadTimeoutId);
          const uploadEnd = Date.now();
          console.log(
            `画像付き投稿のアップロード所要時間: ${(uploadEnd - uploadStart) / 1000}s`,
          );
        } catch (error) {
          clearTimeout(uploadTimeoutId);
          throw error;
        }
      } catch (error) {
        clearTimeout(imageProcessingTimeoutId);
        throw error;
      }
    } else {
      // テキスト投稿のタイムアウト設定
      const textController = new AbortController();
      const textTimeoutId = setTimeout(() => textController.abort(), 30000); // 30秒

      try {
        await postTextToTwitter({ text, tags, scheduledAt });
        clearTimeout(textTimeoutId);
      } catch (error) {
        clearTimeout(textTimeoutId);
        throw error;
      }
    }

    clearTimeout(timeoutId);
    return NextResponse.json({
      success: true,
      message: "スケジュール投稿が完了しました",
    });
  } catch (error1) {
    clearTimeout(timeoutId);
    console.error("1回目失敗:", error1);

    // エラーメッセージをチェック
    const errorMessage =
      error1 instanceof Error ? error1.message : String(error1);

    // 重複コンテンツエラーの場合は即座に失敗
    if (errorMessage.includes("duplicate content")) {
      return NextResponse.json(
        {
          success: false,
          error: "重複コンテンツのため投稿できませんでした",
          message: "同じ内容のツイートは短時間で投稿できません",
        },
        { status: 400 },
      );
    }

    // 2回目: 画像を除外してテキストのみ（タイムアウト短縮）
    try {
      console.log("2回目: 画像なしでテキストのみ投稿を試行");
      const controller2 = new AbortController();
      const timeoutId2 = setTimeout(() => controller2.abort(), 15000); // 15秒

      try {
        await postTextToTwitter({ text, tags, scheduledAt });
        clearTimeout(timeoutId2);
        return NextResponse.json({
          success: true,
          message: "画像なしで投稿成功",
        });
      } catch (error) {
        clearTimeout(timeoutId2);
        throw error;
      }
    } catch (error2) {
      console.error("2回目失敗:", error2);

      // 3回目: tagsを空配列にしてみる（タイムアウト短縮）
      try {
        console.log("3回目: tagsなしで投稿を試行");
        const controller3 = new AbortController();
        const timeoutId3 = setTimeout(() => controller3.abort(), 10000); // 10秒

        try {
          await postTextToTwitter({ text, tags: [], scheduledAt });
          clearTimeout(timeoutId3);
          return NextResponse.json({
            success: true,
            message: "tagsなしで投稿成功",
          });
        } catch (error) {
          clearTimeout(timeoutId3);
          throw error;
        }
      } catch (error3) {
        console.error("3回目失敗:", error3);

        // 4回目: imagesをBase64再変換してみる（タイムアウト短縮）
        try {
          if (images && images.length > 0) {
            console.log("4回目: 画像再変換で投稿を試行");
            const controller4 = new AbortController();
            const timeoutId4 = setTimeout(() => controller4.abort(), 30000); // 30秒

            try {
              // 画像がBase64でなければ変換
              const processedImages = await Promise.all(
                images.map(async (img: string | Buffer) => {
                  if (typeof img === "string" && img.startsWith("data:image")) {
                    return img; // 既にBase64
                  } else if (typeof img === "string") {
                    return img; // 文字列だがBase64でない場合もそのまま
                  } else if (img instanceof Buffer) {
                    return `data:image/png;base64,${img.toString("base64")}`;
                  } else {
                    // FileやBlobの場合は未対応
                    return img;
                  }
                }),
              );
              await postImageToTwitter({
                text,
                images: processedImages,
                tags: [],
                scheduledAt,
              });
              clearTimeout(timeoutId4);
              return NextResponse.json({
                success: true,
                message: "imagesをBase64変換して投稿成功",
              });
            } catch (error) {
              clearTimeout(timeoutId4);
              throw error;
            }
          }
        } catch (error4) {
          console.error("4回目失敗:", error4);
        }

        // すべて失敗
        return NextResponse.json(
          { error: "スケジュール投稿の実行に失敗しました" },
          { status: 500 },
        );
      }
    }
  }
}
