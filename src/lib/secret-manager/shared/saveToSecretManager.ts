import { secretManagerClient, projectId } from "../instance";

/**
 * Secret Managerに値を保存
 * @param secretId シークレットID
 * @param content 保存する内容
 * @returns 保存結果
 */
export async function saveToSecretManager(
  secretId: string,
  content: string,
): Promise<boolean> {
  try {
    const secretName = `projects/${projectId}/secrets/${secretId}`;

    // シークレットが存在しない場合は作成
    try {
      await secretManagerClient.getSecret({ name: secretName });
    } catch {
      await secretManagerClient.createSecret({
        parent: `projects/${projectId}`,
        secretId,
        secret: { replication: { automatic: {} } },
      });
    }

    // 新しいバージョンを作成
    await secretManagerClient.addSecretVersion({
      parent: secretName,
      payload: { data: Buffer.from(content, "utf8") },
    });

    return true;
  } catch (error) {
    console.error("Secret Manager保存エラー:", error);
    return false;
  }
}
