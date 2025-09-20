import { NextRequest } from "next/server";
import { SettingsRepository } from "../_server/repositories/settingsRepository";
import {
  getAuthFromRequest,
  createSuccessResponse,
  createErrorResponse,
  createAuthErrorResponse,
} from "@/lib/auth/auth.utils";

export const dynamic = "force-dynamic";

const settingsRepository = new SettingsRepository();

export async function GET(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);
    if (!authData) {
      return createAuthErrorResponse();
    }

    // ユーザーの設定データを取得
    const apiSections = await settingsRepository.getUserSettings(authData.uid);

    return createSuccessResponse({ apiSections });
  } catch (error) {
    console.error("設定取得エラー:", error);
    return createErrorResponse("設定の取得に失敗しました");
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);
    if (!authData) {
      return createAuthErrorResponse();
    }

    const body = await req.json();
    const { tabId, credentialFields, credentialFiles } = body;

    // 認証フィールドを更新（存在しない場合は作成）
    if (credentialFields && Array.isArray(credentialFields)) {
      for (const field of credentialFields) {
        // Secret Managerへの保存機能を含む認証フィールドの更新
        await settingsRepository.upsertCredentialField(
          tabId,
          {
            fieldKey: field.fieldKey,
            secretId: field.secretId,
            isSecret: field.isSecret,
            enabled: field.enabled,
            value: field.value,
          },
          authData.uid,
        );
      }
    }

    // 認証ファイルを更新（1タブ1ファイル制限）
    if (credentialFiles && Array.isArray(credentialFiles)) {
      for (const file of credentialFiles) {
        // ファイルの内容が含まれている場合、Secret Managerにも保存
        await settingsRepository.upsertCredentialFile(
          tabId,
          file,
          authData.uid,
        );
      }
    }

    return createSuccessResponse({ success: true });
  } catch (error) {
    console.error("設定更新エラー:", error);
    return createErrorResponse("設定の更新に失敗しました");
  }
}
