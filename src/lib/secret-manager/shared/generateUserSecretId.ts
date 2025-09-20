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
