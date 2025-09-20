/**
 * エンドポイント(openAi/image-analysis)
 *
 * - 画像とタグ情報から、キャラクターの情景とセリフを分析して返す
 * - 分析に失敗した場合は、タグ情報からキャラクターの情景とセリフを分析して返す
 */

import { NextRequest, NextResponse } from "next/server";
import { getAuthFromRequest } from "../../_server/utils/apiUtils";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";
import {
  fetchImageAsBase64,
  analyzeImage,
  analyzeTagsOnly,
  isErrorMessage,
} from "./utils";

export async function POST(request: NextRequest) {
  try {
    // 認証情報からuserIdを取得
    const authData = await getAuthFromRequest(request);
    if (!authData) {
      return NextResponse.json(
        { success: false, error: "認証が必要です" },
        { status: 401 },
      );
    }

    // リクエストボディから引数を取得
    const body = await request.json();
    const { imageUrl, tags } = body;

    // 画像分析を試行（画像取得も含めてフォールバック対象にする）
    try {
      const dataUrl = await fetchImageAsBase64(imageUrl);
      const result = await analyzeImage(
        dataUrl,
        { imageUrl, tags },
        authData.uid,
      );

      // エラーメッセージが含まれている場合はフォールバックを実行
      if (result && isErrorMessage(result)) {
        const fallbackResult = await analyzeTagsOnly(tags, authData.uid);
        return NextResponse.json({ success: true, result: fallbackResult });
      }

      return NextResponse.json({ success: true, result });
    } catch (error) {
      console.error("画像分析エラー:", error);

      // 画像取得やOpenAI呼び出しに失敗したら、タグのみでフォールバック
      try {
        const fallbackResult = await analyzeTagsOnly(tags, authData.uid);
        return NextResponse.json({ success: true, result: fallbackResult });
      } catch (fallbackErr) {
        console.error("OpenAI fallback failed:", fallbackErr);

        // エラーの種類に応じて適切なメッセージを返す
        let errorMessage = "OpenAIの設定が見つからないか利用できません。";

        if (fallbackErr instanceof Error) {
          if (
            fallbackErr.message.includes("401") ||
            fallbackErr.message.includes("Incorrect API key")
          ) {
            errorMessage =
              "OpenAI APIキーが無効です。設定ページでAPIキーを確認・更新してください。";
          } else if (
            fallbackErr.message.includes("OpenAI APIキーが見つかりません")
          ) {
            errorMessage =
              "OpenAI APIキーが設定されていません。設定ページでAPIキーを設定してください。";
          }
        }

        return NextResponse.json(
          {
            success: false,
            error: errorMessage,
          },
          { status: 400 },
        );
      }
    }
  } catch (e) {
    console.error("image-analysis endpoint error:", e);
    return NextResponse.json(
      {
        success: false,
        error: "画像分析中にエラーが発生しました",
      },
      { status: 500 },
    );
  }
}
