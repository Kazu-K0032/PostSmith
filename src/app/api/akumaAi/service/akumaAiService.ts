import fs from "fs";
import { getPlaywrightContext } from "../utils/playwrightContext";
import { scrapeJobInfo } from "../parser/scraper";
import { FetchJobInfoRequest, FetchJobInfoResponse } from "../types";
import {
  getFromSecretManager,
  saveToSecretManager,
} from "@/lib/secret-manager/shared";
import { generateUserSecretId } from "@/lib/secret-manager/secretManager.utils";
import { prisma } from "@/lib/prisma";
import { API_CREDENTIAL_FILE_KIND } from "@/constants/prisma.constants";

/**
 * AkumaAIからジョブ情報を取得する
 * @param request リクエストパラメータ
 * @returns ジョブ情報
 */
const fetchJobInfo = async (
  request: FetchJobInfoRequest,
): Promise<FetchJobInfoResponse> => {
  const { jobUrl, stateFilePath, userId } = request;

  console.log(`🔍 リクエスト情報:`, { jobUrl, stateFilePath, userId });

  // 環境変数の確認
  console.log(`🔧 環境変数確認:`, {
    GCP_PROJECT_ID: process.env.GCP_PROJECT_ID,
    GOOGLE_CLOUD_PROJECT: process.env.GOOGLE_CLOUD_PROJECT,
    NODE_ENV: process.env.NODE_ENV,
  });

  // 認証情報の取得
  let finalStatePath = stateFilePath;

  if (userId) {
    // ユーザー固有のSecret Managerから認証情報を取得
    try {
      const fixedSecretId = generateUserSecretId(userId, "akuma_state_json");
      console.log(`🔐 Secret Managerから認証情報を取得中: ${fixedSecretId}`);

      let stateData = await getFromSecretManager(fixedSecretId);

      // フォールバック: 旧IDで保存されている場合はDBからsecretIdを探す
      if (!stateData) {
        console.log(
          "ℹ️ 固定IDに認証ファイルが見つからないためフォールバックを試行します",
        );
        const fallbackFile = await prisma.apiCredentialFile.findFirst({
          where: {
            fileKind: API_CREDENTIAL_FILE_KIND.AKUMA_STATE_JSON,
            tab: { section: { userId } },
          },
        });
        if (fallbackFile?.secretId) {
          const fallbackData = await getFromSecretManager(
            fallbackFile.secretId,
          );
          if (fallbackData) {
            console.log(
              "✅ フォールバックで認証ファイルを取得。固定IDへ移行保存します",
            );
            // 将来のために固定IDへ移行保存
            await saveToSecretManager(fixedSecretId, fallbackData);
            stateData = fallbackData;
          }
        }
      }

      if (!stateData) {
        throw new Error("Secret Managerに保存された認証ファイルが空です");
      }

      console.log("✅ Secret Managerから認証情報取得成功");

      // 一時ファイルとして保存
      finalStatePath = `/tmp/user_${userId}_akuma_state.json`;
      fs.writeFileSync(finalStatePath, stateData);
      console.log(`📁 一時ファイルに保存: ${finalStatePath}`);
    } catch (error) {
      console.error("❌ Secret Manager認証情報取得エラー", error);

      // より詳細なエラーメッセージ
      if (error instanceof Error) {
        if (
          error.message.includes("AkumaAIの認証ファイルが設定されていません")
        ) {
          throw new Error(
            "AkumaAIの認証ファイルが設定されていません。設定画面からAkumaAIの認証ファイルをアップロードしてください。",
          );
        } else if (
          error.message.includes(
            "Secret Managerに保存された認証ファイルが空です",
          )
        ) {
          throw new Error(
            "Secret Managerに保存された認証ファイルが空です。設定画面からAkumaAIの認証ファイルを再アップロードしてください。",
          );
        } else {
          throw new Error(`認証情報の取得に失敗しました: ${error.message}`);
        }
      } else {
        throw new Error(
          "認証情報の取得に失敗しました。設定画面からAkumaAIの認証ファイルを確認してください。",
        );
      }
    }
  } else {
    console.error("❌ userIdが指定されていません");
    throw new Error(
      "ユーザーIDが指定されていません。ログインし直してください。",
    );
  }

  console.log("📁 最終的なstateファイルパス:", finalStatePath);

  let browser;
  let context;
  let page;

  try {
    const playwrightResult = await getPlaywrightContext(finalStatePath);
    browser = playwrightResult.browser;
    context = playwrightResult.context;
    page = await context.newPage();

    // URLをanirole.comドメインに変換（旧akuma.aiリンクの場合）
    let targetUrl = jobUrl;
    if (jobUrl.includes("akuma.ai")) {
      targetUrl = jobUrl.replace("akuma.ai", "anirole.com");
    }

    await page.goto(targetUrl, {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    const { imageUrl, description } = await scrapeJobInfo(page);

    return { imageUrl, description };
  } catch (error) {
    console.error("❌ fetchJobInfo エラー:", error);
    throw error;
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch {}
    }

    // 一時ファイルのクリーンアップ
    if (userId && finalStatePath && finalStatePath.startsWith("/tmp/")) {
      try {
        if (fs.existsSync(finalStatePath)) {
          fs.unlinkSync(finalStatePath);
          console.log(`🗑️ 一時ファイル削除: ${finalStatePath}`);
        }
      } catch {}
    }
  }
};

export { fetchJobInfo };
