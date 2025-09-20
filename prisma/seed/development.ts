import { PrismaClient } from "@prisma/client";
import { SecretManagerServiceClient } from "@google-cloud/secret-manager";
import { config } from "dotenv";
import { getFirebaseAdmin } from "@/lib/firebase/admin-auth";

config({ path: ".env.development" });

const prisma = new PrismaClient();
const secretManager = new SecretManagerServiceClient();
const projectId = process.env.GOOGLE_CLOUD_PROJECT || "your-gcp-project-id";

async function createSecret(secretId: string, secretValue: string) {
  try {
    const name = `projects/${projectId}/secrets/${secretId}`;

    // シークレットが存在するかチェック
    try {
      await secretManager.getSecret({ name });
      console.log(`✅ シークレット ${secretId} は既に存在します`);
      return;
    } catch (error: unknown) {
      if ((error as { code?: number }).code !== 5) {
        // NOT_FOUND以外のエラー
        throw error;
      }
    }

    // シークレットを作成
    const [secret] = await secretManager.createSecret({
      parent: `projects/${projectId}`,
      secretId,
      secret: {
        replication: {
          automatic: {},
        },
      },
    });

    console.log(`✅ シークレット ${secretId} を作成しました`);

    // シークレットバージョンを作成
    const [version] = await secretManager.addSecretVersion({
      parent: secret.name,
      payload: {
        data: Buffer.from(secretValue, "utf8"),
      },
    });

    console.log(`✅ シークレットバージョン ${version.name} を作成しました`);
  } catch (error) {
    // 開発環境では権限エラーが発生する可能性があるため、エラーログを抑制
    if (process.env.NODE_ENV === "development") {
      console.log(
        `ℹ️ 開発環境: シークレット ${secretId} の作成をスキップ (権限なし) - 値: ${secretValue}`
      );
    } else {
      console.error(`❌ シークレット ${secretId} の作成に失敗:`, error);
    }
  }
}

async function main() {
  console.log("🌱 開発環境用シードデータを開始します...");

  // 1. テストユーザー情報
  const testEmail = "test@example.com";
  const testPassword = process.env.TEST_USER_PASSWORD || "your-test-password";
  const testDisplayName = "テストユーザー";

  console.log("🔧 Firebase Authenticationでテストユーザーを作成中...");

  let testUser;

  try {
    // Firebase Admin SDKを初期化
    const auth = await getFirebaseAdmin();

    // Firebase Authenticationでユーザーが既に存在するかチェック
    let firebaseUser;
    try {
      firebaseUser = await auth.getUserByEmail(testEmail);
      console.log(
        "✅ Firebase Authenticationに既存のテストユーザーが存在します"
      );
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "auth/user-not-found"
      ) {
        // ユーザーが存在しない場合は作成
        firebaseUser = await auth.createUser({
          email: testEmail,
          password: testPassword,
          displayName: testDisplayName,
          emailVerified: true, // 開発環境ではメール認証をスキップ
        });
        console.log("✅ Firebase Authenticationでテストユーザーを作成しました");
      } else {
        throw error;
      }
    }

    console.log(
      "✅ Firebase Authenticationユーザー確認完了:",
      firebaseUser.email
    );

    // 2. データベースにユーザーを作成（Firebase UIDを使用）
    console.log("🔧 データベースにテストユーザーを作成中...");

    testUser = await prisma.user.findUnique({
      where: { email: testEmail },
    });

    if (!testUser) {
      // 新しいユーザーを作成
      testUser = await prisma.user.create({
        data: {
          email: testEmail,
          displayName: testDisplayName,
          firebaseUid: firebaseUser.uid, // FirebaseのUIDを使用
          isActive: true,
        },
      });
      console.log("✅ データベースでテストユーザー作成完了");
    } else {
      // 既存ユーザーのFirebase UIDを更新
      if (testUser.firebaseUid !== firebaseUser.uid) {
        testUser = await prisma.user.update({
          where: { id: testUser.id },
          data: { firebaseUid: firebaseUser.uid },
        });
        console.log("✅ 既存ユーザーのFirebase UIDを更新しました");
      } else {
        console.log("✅ 既存のデータベースユーザーを使用");
      }
    }

    console.log("✅ データベースユーザー確認完了:", testUser.email);
  } catch (error) {
    console.error("❌ Firebase Authenticationユーザー作成エラー:", error);
    throw error;
  }

  // 3. APIセクションとタブの作成
  const providers = [
    {
      provider: "twitter",
      label: "Twitter API",
      color: "#3B82F6", // ブルー
      credentialFields: [
        {
          fieldKey: "APIキー",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-twitter-api-key",
          enabled: true,
        },
        {
          fieldKey: "APIシークレット",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-twitter-api-secret",
          enabled: true,
        },
        {
          fieldKey: "アクセストークン",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-twitter-access-token",
          enabled: true,
        },
        {
          fieldKey: "アクセストークンシークレット",
          isSecret: true,
          secretId:
            "user_cmexluh780000vn4lkkwzbukb_dev-twitter-access-token-secret",
          enabled: true,
        },
      ],
    },
    {
      provider: "AKUMA_AI",
      label: "AKUMA AI",
      color: "#10B981", // グリーン
      credentialFields: [
        {
          fieldKey: "APIキー",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-akuma-api-key",
          enabled: true,
        },
      ],
    },
    {
      provider: "X",
      label: "X API",
      color: "#8B5CF6", // パープル
      credentialFields: [
        {
          fieldKey: "APIキー",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-x-api-key",
          enabled: true,
        },
        {
          fieldKey: "APIシークレット",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-x-api-secret",
          enabled: true,
        },
        {
          fieldKey: "アクセストークン",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-x-access-token",
          enabled: true,
        },
        {
          fieldKey: "アクセストークンシークレット",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-x-access-token-secret",
          enabled: true,
        },
      ],
    },
    {
      provider: "OPENAI",
      label: "OpenAI API",
      color: "#EC4899", // ピンク
      credentialFields: [
        {
          fieldKey: "APIキー",
          isSecret: true,
          secretId: "user_cmexluh780000vn4lkkwzbukb_dev-openai-api-key",
          enabled: true,
        },
      ],
    },
  ];

  const createdTabs: Array<{ id: string; label: string }> = [];

  for (const providerConfig of providers) {
    // セクション作成
    const section = await prisma.apiSection.upsert({
      where: {
        userId_provider: {
          userId: testUser.id,
          provider: providerConfig.provider,
        },
      },
      update: {},
      create: {
        userId: testUser.id,
        provider: providerConfig.provider,
      },
    });

    console.log(`✅ ${providerConfig.provider} APIセクション作成完了`);

    // タブ作成
    const tab = await prisma.apiTab.upsert({
      where: {
        sectionId_label: {
          sectionId: section.id,
          label: providerConfig.label,
        },
      },
      update: {},
      create: {
        sectionId: section.id,
        label: providerConfig.label,
        sortOrder: createdTabs.length + 1,
        isActive: true,
        color: providerConfig.color,
      },
    });

    console.log(`✅ ${providerConfig.provider} APIタブ作成完了`);

    // 認証フィールド作成
    for (const field of providerConfig.credentialFields) {
      await prisma.apiCredentialField.upsert({
        where: {
          tabId_fieldKey: {
            tabId: tab.id,
            fieldKey: field.fieldKey,
          },
        },
        update: {
          secretId: field.secretId,
          enabled: field.enabled,
        },
        create: {
          tabId: tab.id,
          fieldKey: field.fieldKey,
          isSecret: field.isSecret,
          secretId: field.secretId,
          enabled: field.enabled,
        },
      });

      // Secret Managerにシークレットを作成（開発環境でも作成を試行）
      if (field.enabled) {
        const secretValue = field.secretId.includes("access-token")
          ? "dev_access_token_1234567890"
          : field.secretId.includes("api-key")
            ? "dev_api_key_1234567890"
            : "dev_secret_abcdefghijklmnop";

        await createSecret(field.secretId, secretValue);

        // 開発環境用: モック値の情報をログ出力
        if (process.env.NODE_ENV === "development") {
          console.log(
            `✅ 開発環境用モック値: ${field.fieldKey} = ${secretValue}`
          );
        }
      }
    }

    console.log(`✅ ${providerConfig.provider} API認証フィールド作成完了`);
    createdTabs.push(tab);
  }

  // Twitterタブをデフォルトとして使用
  const twitterTab = createdTabs.find((tab) => tab.label === "Twitter API");
  if (!twitterTab) {
    throw new Error("Twitter APIタブが見つかりません");
  }

  console.log("✅ 全プロバイダーのAPI認証フィールド作成完了");

  // 6. 認証タブ選択の作成
  await prisma.authTabSelection.upsert({
    where: {
      userId_context_mode: {
        userId: testUser.id,
        context: "X_POSTS",
        mode: "X",
      },
    },
    update: {
      apiTabId: twitterTab.id,
    },
    create: {
      userId: testUser.id,
      context: "X_POSTS",
      mode: "X",
      apiTabId: twitterTab.id,
    },
  });

  console.log("✅ 認証タブ選択作成完了");

  console.log("\n🎉 開発環境用シードデータが完了しました！");
  console.log("\n=== テストユーザー情報 ===");
  console.log(`📧 メール: ${testEmail}`);
  console.log(`🔑 パスワード: ${testPassword}`);
  console.log(`👤 表示名: ${testDisplayName}`);
  console.log(`🆔 Firebase UID: ${testUser.firebaseUid}`);
  console.log("\n💡 このアカウントでログインしてテストできます");
}

main()
  .catch((e) => {
    console.error("❌ シードデータ作成エラー:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await secretManager.close();
  });
