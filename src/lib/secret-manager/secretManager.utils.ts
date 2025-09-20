import { SECRET_ID_PREFIXES } from "@/constants/secretManager.constants";

/**
 * ユーザー固有のシークレットIDを生成
 * @param userId ユーザーID
 * @param secretKey シークレットキー
 * @returns ユーザー固有のシークレットID
 */
export function generateUserSecretId(
  userId: string,
  secretKey: string,
): string {
  return `${SECRET_ID_PREFIXES.USER}${userId}_${secretKey}`;
}

/**
 * APIキー用のシークレットIDを生成
 * @param userId ユーザーID
 * @param provider プロバイダー名
 * @returns APIキー用のシークレットID
 */
export function generateApiKeySecretId(
  userId: string,
  provider: string,
): string {
  return `${SECRET_ID_PREFIXES.USER}${userId}_${provider}_${SECRET_ID_PREFIXES.API_KEY}`;
}

/**
 * アクセストークン用のシークレットIDを生成
 * @param userId ユーザーID
 * @param provider プロバイダー名
 * @returns アクセストークン用のシークレットID
 */
export function generateAccessTokenSecretId(
  userId: string,
  provider: string,
): string {
  return `${SECRET_ID_PREFIXES.USER}${userId}_${provider}_${SECRET_ID_PREFIXES.ACCESS_TOKEN}`;
}

/**
 * シークレットIDがユーザー固有かチェック
 * @param secretId シークレットID
 * @returns ユーザー固有かどうか
 */
export function isUserSecretId(secretId: string): boolean {
  return secretId.startsWith(SECRET_ID_PREFIXES.USER);
}

/**
 * シークレットIDからユーザーIDを抽出
 * @param secretId シークレットID
 * @returns ユーザーID（抽出できない場合はnull）
 */
export function extractUserIdFromSecretId(secretId: string): string | null {
  if (!isUserSecretId(secretId)) {
    return null;
  }

  const parts = secretId.split("_");
  if (parts.length < 3) {
    return null;
  }

  return parts[1];
}
