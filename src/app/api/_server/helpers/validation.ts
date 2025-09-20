/**
 * 文字列の存在チェック
 * @param value チェックする値
 * @param fieldName フィールド名
 * @returns エラーメッセージまたはnull
 */
export const validateRequiredString = (
  value: unknown,
  fieldName: string,
): string | null => {
  if (!value || typeof value !== "string") {
    return `${fieldName}が必要です`;
  }
  if (value.trim().length === 0) {
    return `${fieldName}が空です`;
  }
  return null;
};

/**
 * URL形式のバリデーション
 * @param url URL文字列
 * @returns エラーメッセージまたはnull
 */
export const validateUrl = (url: string): string | null => {
  try {
    new URL(url);
    return null;
  } catch {
    return "有効なURLを入力してください";
  }
};

/**
 * 配列のバリデーション
 * @param value チェックする値
 * @param fieldName フィールド名
 * @returns エラーメッセージまたはnull
 */
export const validateArray = (
  value: unknown,
  fieldName: string,
): string | null => {
  if (!Array.isArray(value)) {
    return `${fieldName}は配列である必要があります`;
  }
  return null;
};

/**
 * オブジェクトのバリデーション
 * @param value チェックする値
 * @param fieldName フィールド名
 * @returns エラーメッセージまたはnull
 */
export const validateObject = (
  value: unknown,
  fieldName: string,
): string | null => {
  if (typeof value !== "object" || value === null) {
    return `${fieldName}はオブジェクトである必要があります`;
  }
  return null;
};
