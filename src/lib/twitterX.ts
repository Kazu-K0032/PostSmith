import { getFromSecretManager } from "./secret-manager/shared";
import { generateUserSecretId } from "./secret-manager/secretManager.utils";
import { getUserIdFromFirebaseUid } from "./auth/auth.utils";
import { prisma } from "./prisma";

async function getTwitterCredential(firebaseUid: string) {
  // Firebase UID から内部ユーザーIDへ変換
  const userId = await getUserIdFromFirebaseUid(firebaseUid);
  console.log("Twitter認証取得開始:", { firebaseUid, userId });

  try {
    // 1) 固定IDをまず試す（user_<internalUserId>_twitter_credentials）
    const fixedId = generateUserSecretId(userId, "twitter_credentials");
    console.log("固定ID試行:", fixedId);
    const secretValue = await getFromSecretManager(fixedId);
    console.log("固定ID結果:", secretValue ? "見つかった" : "見つからない");

    // 2) 固定IDがJSONでなければ、DBの各フィールドから個別取得にフォールバック
    const isJsonSecret = !!secretValue && secretValue.trim().startsWith("{");
    if (!isJsonSecret) {
      console.log("DBフォールバック開始");

      // 全てのプロバイダーを確認
      const allSections = await prisma.apiSection.findMany({
        where: { userId },
        include: {
          tabs: { include: { credentialFields: true } },
        },
      });
      console.log(
        "全セクション:",
        allSections.map((s) => ({ provider: s.provider, id: s.id })),
      );

      // 複数のプロバイダー名を試す（X, x, twitter, TWITTER）
      const section = await prisma.apiSection.findFirst({
        where: { userId, provider: { in: ["X", "x", "twitter", "TWITTER"] } },
        include: {
          tabs: { include: { credentialFields: true } },
        },
      });
      console.log("DB section:", section ? "見つかった" : "見つからない");
      console.log("タブ数:", section?.tabs?.length || 0);
      section?.tabs?.forEach((tab, index) => {
        console.log(`タブ${index + 1}:`, {
          id: tab.id,
          label: tab.label,
          fieldsCount: tab.credentialFields.length,
        });
      });

      const fields = section?.tabs.flatMap((t) => t.credentialFields) || [];
      console.log(
        "DB fields:",
        fields.length,
        fields.map((f) => ({
          fieldKey: f.fieldKey,
          secretId: f.secretId,
          enabled: f.enabled,
        })),
      );

      // 個別フィールドをまとめて取得
      const secretIdByFieldKey: Record<string, string> = {};
      for (const f of fields) {
        if (f.isSecret && f.secretId) {
          secretIdByFieldKey[f.fieldKey] = f.secretId;
        }
      }

      const fetchIfExists = async (key: string): Promise<string> => {
        const sid = secretIdByFieldKey[key];
        return sid ? (await getFromSecretManager(sid)) || "" : "";
      };

      const [apiKeyVal, apiSecretVal, accessTokenVal, accessTokenSecretVal] =
        await Promise.all([
          fetchIfExists("APIキー"),
          fetchIfExists("APIシークレット"),
          fetchIfExists("アクセストークン"),
          fetchIfExists("アクセストークンシークレット"),
        ]);

      // 既定の正規キー名でも取得を試す（旧/dev系secretIdが残っていても読めるように）
      const canonicalFetch = async (key: string): Promise<string> => {
        const { generateValidSecretId } = await import(
          "@/lib/secret-manager/shared/generateValidSecretId"
        );
        const sid = generateValidSecretId(userId, key);
        console.log(`正規キー生成: ${key} → ${sid}`);
        const result = (await getFromSecretManager(sid)) || "";
        console.log(`正規キー取得結果: ${sid} → ${result.length}文字`);
        return result;
      };

      const [apiKeyCan, apiSecretCan, accessTokenCan, accessTokenSecretCan] =
        await Promise.all([
          canonicalFetch("twitter-api-key"),
          canonicalFetch("twitter-api-secret"),
          canonicalFetch("twitter-access-token"),
          canonicalFetch("twitter-access-token-secret"),
        ]);

      console.log("正規キーでの取得結果:", {
        apiKeyCanLength: apiKeyCan.length,
        apiSecretCanLength: apiSecretCan.length,
        accessTokenCanLength: accessTokenCan.length,
        accessTokenSecretCanLength: accessTokenSecretCan.length,
        apiKeyCanPrefix: apiKeyCan.substring(0, 3),
        accessTokenCanPrefix: accessTokenCan.substring(0, 3),
      });

      // 4つの値が全て取得できたらここで確定返却
      if (
        (apiKeyCan && apiSecretCan && accessTokenCan && accessTokenSecretCan) ||
        (apiKeyVal && apiSecretVal && accessTokenVal && accessTokenSecretVal)
      ) {
        const apiKeyFinal = apiKeyCan || apiKeyVal;
        const apiSecretFinal = apiSecretCan || apiSecretVal;
        const accessTokenFinal = accessTokenCan || accessTokenVal;
        const accessTokenSecretFinal =
          accessTokenSecretCan || accessTokenSecretVal;
        console.log("🔍 Secret Manager から取得した認証情報:");
        console.log("- APIキー長:", apiKeyFinal.length, "文字");
        console.log("- APIシークレット長:", apiSecretFinal.length, "文字");
        console.log("- アクセストークン長:", accessTokenFinal.length, "文字");
        console.log(
          "- アクセストークンシークレット長:",
          accessTokenSecretFinal.length,
          "文字",
        );
        console.log("- APIキー先頭3文字:", apiKeyFinal.substring(0, 3));
        console.log(
          "- アクセストークン先頭3文字:",
          accessTokenFinal.substring(0, 3),
        );

        return {
          apiKey: apiKeyFinal.trim(),
          apiSecret: apiSecretFinal.trim(),
          accessToken: accessTokenFinal.trim(),
          accessTokenSecret: accessTokenSecretFinal.trim(),
        };
      }

      console.log("フィールドからの復元に不足:", {
        hasApiKey: !!apiKeyVal,
        hasApiSecret: !!apiSecretVal,
        hasAccessToken: !!accessTokenVal,
        hasAccessTokenSecret: !!accessTokenSecretVal,
      });
    }

    if (!secretValue) {
      throw new Error("Twitter認証情報が見つかりません");
    }

    const credentials = JSON.parse(secretValue);

    if (
      !credentials.apiKey ||
      !credentials.apiSecret ||
      !credentials.accessToken ||
      !credentials.accessTokenSecret
    ) {
      throw new Error("Twitter認証情報が不完全です");
    }

    return {
      apiKey: credentials.apiKey,
      apiSecret: credentials.apiSecret,
      accessToken: credentials.accessToken,
      accessTokenSecret: credentials.accessTokenSecret,
    };
  } catch (error) {
    console.error("Twitter認証情報取得エラー:", error);
    console.error("Firebase UID:", firebaseUid);
    throw new Error("Twitter認証情報の取得に失敗しました");
  }
}

export const getTwitterXConfig = async (firebaseUid: string) => {
  // 毎回最新の認証情報を取得
  return await getTwitterCredential(firebaseUid);
};

// OAuth認証用のトークン設定
export const getTwitterOAuthToken = async (firebaseUid: string) => {
  const config = await getTwitterXConfig(firebaseUid);
  return {
    key: config.accessToken,
    secret: config.accessTokenSecret,
  };
};

// 認証情報の検証
export async function validateTwitterConfig(
  firebaseUid: string,
): Promise<void> {
  const config = await getTwitterXConfig(firebaseUid);
  if (
    !config.apiKey ||
    !config.apiSecret ||
    !config.accessToken ||
    !config.accessTokenSecret
  ) {
    throw new Error("Twitter認証情報が設定されていません");
  }
}
