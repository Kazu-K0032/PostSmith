import { SecretValueParseResult } from "../types";

/**
 * シークレット値を解析して適切な形式で返す
 * @param secretValue シークレット値
 * @returns 解析結果
 */
export function parseSecretValue(
  secretValue: string | null,
): SecretValueParseResult {
  // 値が空の場合は存在しないとみなす
  if (!secretValue || secretValue.trim() === "") {
    return {
      data: "",
      exists: false,
    };
  }

  // JSONとして解析を試行
  try {
    const parsedValue = JSON.parse(secretValue);
    return {
      data: parsedValue,
      exists: true,
    };
  } catch {
    // JSONでない場合は文字列として返す
    return {
      data: secretValue,
      exists: true,
    };
  }
}
