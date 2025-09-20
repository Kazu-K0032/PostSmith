import { secretManagerClient, projectId } from "../instance";

/**
 * Secret Managerから値を取得
 * @param secretId シークレットID
 * @returns 取得した値
 */
export async function getFromSecretManager(
  secretId: string,
): Promise<string | null> {
  try {
    const secretName = `projects/${projectId}/secrets/${secretId}/versions/latest`;
    const [version] = await secretManagerClient.accessSecretVersion({
      name: secretName,
    });
    if (version.payload?.data) {
      const result = version.payload.data.toString("utf8");
      return result;
    }
    return null;
  } catch (error) {
    console.error("getFromSecretManager エラー:", {
      secretId,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
