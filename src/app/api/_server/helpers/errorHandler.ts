import { NextResponse } from "next/server";
import {
  createErrorResponse,
  createValidationErrorResponse,
} from "../utils/apiUtils";

/**
 * バリデーションエラーを生成する
 * @param message エラーメッセージ
 * @returns NextResponse
 */
export const createValidationError = (message: string): NextResponse => {
  return createValidationErrorResponse(message);
};

/**
 * サーバーエラーを生成する
 * @param message エラーメッセージ
 * @returns NextResponse
 */
export const createServerError = (
  message: string = "取得に失敗しました",
): NextResponse => {
  return createErrorResponse(message, 500);
};

/**
 * 認証エラーを生成する
 * @returns NextResponse
 */
export const createAuthError = (): NextResponse => {
  return createErrorResponse("認証が必要です", 401);
};

/**
 * 権限エラーを生成する
 * @returns NextResponse
 */
export const createPermissionError = (): NextResponse => {
  return createErrorResponse("アクセス権限がありません", 403);
};

/**
 * リソース未発見エラーを生成する
 * @param message エラーメッセージ
 * @returns NextResponse
 */
export const createNotFoundError = (
  message: string = "リソースが見つかりません",
): NextResponse => {
  return createErrorResponse(message, 404);
};
