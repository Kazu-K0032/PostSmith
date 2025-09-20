import { SECRET_ID_PREFIXES } from "@/constants/secretManager.constants";

/**
 * Secret Managerの有効なシークレットIDを生成
 * @param userId ユーザーID
 * @param originalSecretId 元のシークレットID
 * @returns 有効なシークレットID
 */
export function generateValidSecretId(
  userId: string,
  originalSecretId: string,
): string {
  // 既にuser_プレフィックスが付いている場合は、そのまま使用
  if (originalSecretId.startsWith(SECRET_ID_PREFIXES.USER)) {
    return originalSecretId;
  }

  // 無効な文字を除去または置換
  const sanitized = originalSecretId
    .replace(/[^a-zA-Z0-9_]/g, "_") // 英数字とアンダースコア以外をアンダースコアに置換
    .replace(/_+/g, "_") // 連続するアンダースコアを1つに
    .replace(/^_|_$/g, ""); // 先頭と末尾のアンダースコアを除去

  // userIdプレフィックスを追加して一意性を確保
  return `${SECRET_ID_PREFIXES.USER}${userId}_${sanitized}`;
}
