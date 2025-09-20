import { OpenAI } from "openai";
import { getFromSecretManager } from "@/lib/secret-manager/shared";
import { generateUserSecretId } from "@/lib/secret-manager/secretManager.utils";
import { prisma } from "@/lib/prisma";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";

let client: OpenAI | null = null;

async function getOpenAICredential(firebaseUid: string) {
  // Firebase UID から内部ユーザーIDへ変換
  const userId = await getUserIdFromFirebaseUid(firebaseUid);

  // 1) 固定IDをまず試す（user_<internalUserId>_openai_api_key）
  const fixedId = generateUserSecretId(userId, "openai_api_key");
  let apiKey = await getFromSecretManager(fixedId);

  // 2) 固定IDで取れない場合、DBのOPENAIフィールドからsecretIdをフォールバック取得
  if (!apiKey) {
    const section = await prisma.apiSection.findFirst({
      where: { userId, provider: "OPENAI" },
      include: {
        tabs: { include: { credentialFields: true } },
      },
    });

    const fields = section?.tabs.flatMap((t) => t.credentialFields) || [];
    // enabled優先 → 見つからなければsecretIdが存在するものを使用
    const enabledSecret = fields.find(
      (f) => f.isSecret && f.enabled && f.secretId,
    )?.secretId;
    const anySecret = fields.find((f) => f.isSecret && f.secretId)?.secretId;
    const candidateSecretId = enabledSecret || anySecret;

    if (candidateSecretId) {
      apiKey = await getFromSecretManager(candidateSecretId);
    }
  }

  if (!apiKey) {
    throw new Error("OpenAI APIキーが見つかりません");
  }

  return { apiKey };
}

const getClient = async (firebaseUid: string): Promise<OpenAI> => {
  if (!client) {
    const { apiKey } = await getOpenAICredential(firebaseUid);
    client = new OpenAI({ apiKey });
  }
  return client;
};

export { getClient };
