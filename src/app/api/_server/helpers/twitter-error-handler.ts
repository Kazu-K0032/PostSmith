import { NextResponse } from "next/server";
import { createErrorResponse } from "../utils/apiUtils";

/**
 * Twitter重複コンテンツエラーを生成する
 * @returns NextResponse
 */
export const createDuplicateContentError = (): NextResponse => {
  return NextResponse.json(
    {
      success: false,
      error: "重複コンテンツエラー",
      message: "同じ内容のツイートは短時間で投稿できません",
    },
    { status: 403 },
  );
};

/**
 * Twitterレート制限エラーを生成する
 * @returns NextResponse
 */
export const createRateLimitError = (): NextResponse => {
  return NextResponse.json(
    {
      success: false,
      error: "レート制限エラー",
      message:
        "Twitter APIのレート制限に達しました。しばらく待ってから再試行してください。",
    },
    { status: 429 },
  );
};

/**
 * Twitterタイムアウトエラーを生成する
 * @returns NextResponse
 */
export const createTimeoutError = (): NextResponse => {
  return NextResponse.json(
    {
      success: false,
      error: "リクエストタイムアウト",
      message: "リクエストがタイムアウトしました（3分）",
    },
    { status: 408 },
  );
};

/**
 * Twitter投稿エラーを生成する
 * @param error エラーオブジェクト
 * @returns NextResponse
 */
export const createTwitterPostError = (error: unknown): NextResponse => {
  const errorMessage = error instanceof Error ? error.message : String(error);

  // 重複コンテンツエラーの特別処理
  if (errorMessage.includes("duplicate content")) {
    return createDuplicateContentError();
  }

  // レート制限エラーの特別処理
  if (errorMessage.includes("レート制限")) {
    return createRateLimitError();
  }

  // タイムアウトエラーの特別処理
  if (error instanceof Error && error.name === "AbortError") {
    return createTimeoutError();
  }

  // その他のエラー
  return createErrorResponse(
    error instanceof Error ? error.message : String(error),
    500,
  );
};
