import { getFromSecretManager, generateValidSecretId } from "./index";

/**
 * 複数のシークレットを一括取得
 * @param userId ユーザーID
 * @param secretKeys シークレットキーの配列
 * @returns シークレットキーと値のマップ
 */
export async function getMultipleFromSecretManager(
  userId: string,
  secretKeys: string[],
): Promise<Record<string, string | null>> {
  const results: Record<string, string | null> = {};

  // 並列で取得
  const promises = secretKeys.map(async (secretKey) => {
    const secretId = generateValidSecretId(userId, secretKey);
    const value = await getFromSecretManager(secretId);
    return { secretKey, value };
  });

  const resolvedResults = await Promise.all(promises);

  resolvedResults.forEach(({ secretKey, value }) => {
    results[secretKey] = value;
  });

  return results;
}
