import { message } from "antd";

export interface ErrorHandlerOptions {
  showMessage?: boolean;
  logError?: boolean;
  customMessage?: string;
}

/**
 * 共通エラーハンドリング関数
 * @param error エラーオブジェクト
 * @param context エラーコンテキスト（ログ用）
 * @param options オプション
 */
export function handleError(
  error: unknown,
  context: string,
  options: ErrorHandlerOptions = {},
) {
  const { showMessage = true, logError = true, customMessage } = options;

  if (logError) {
    console.error(`${context}:`, error);
  }

  if (showMessage) {
    const errorMessage = customMessage || `${context}に失敗しました`;
    message.error(errorMessage);
  }
}

/**
 * API エラーハンドリング関数
 * @param error エラーオブジェクト
 * @param operation 操作名
 * @param options オプション
 */
export function handleApiError(
  error: unknown,
  operation: string,
  options: ErrorHandlerOptions = {},
) {
  handleError(error, `${operation}エラー`, options);
}
