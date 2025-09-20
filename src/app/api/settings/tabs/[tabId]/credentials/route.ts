import { NextRequest } from "next/server";
import { SettingsRepository } from "@/app/api/_server/repositories/settingsRepository";
import {
  getAuthFromRequest,
  createSuccessResponse,
  createErrorResponse,
  createAuthErrorResponse,
} from "@/app/api/_server/utils/apiUtils";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

const settingsRepository = new SettingsRepository();

export async function GET(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);
    if (!authData) {
      return createAuthErrorResponse();
    }

    const url = new URL(req.url);
    const segments = url.pathname.split("/").filter(Boolean);
    const tabsIndex = segments.findIndex((s) => s === "tabs");
    const tabId = tabsIndex >= 0 ? segments[tabsIndex + 1] : undefined;
    if (!tabId) {
      return createErrorResponse("タブIDが指定されていません");
    }

    // タブの認証情報を取得
    const tabCredentials = await settingsRepository.getTabCredentials(
      tabId,
      authData.uid,
    );

    return createSuccessResponse(tabCredentials);
  } catch (error) {
    console.error("タブ認証情報取得エラー:", error);
    return createErrorResponse("タブの認証情報の取得に失敗しました");
  }
}
