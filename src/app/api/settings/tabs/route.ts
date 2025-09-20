import { NextRequest } from "next/server";
import { TabRepository } from "@/app/api/_server/repositories/tabRepository";
import { BaseController } from "@/app/api/_server/utils/controller-base";
import { AuthResult } from "@/app/api/_server/utils/apiUtils";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

const tabRepository = new TabRepository();

class SettingsTabsController extends BaseController {
  // タブ一覧取得
  static async getTabs(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (authData: AuthResult) => {
        const { searchParams } = new URL(req.url);
        const provider = searchParams.get("provider");

        if (!provider) {
          throw new Error("プロバイダーが指定されていません");
        }

        // セクションを取得または作成
        const section = await tabRepository.getOrCreateSection(
          authData.uid,
          provider,
        );

        // タブ一覧を取得（Secret Managerから値を取得）
        const tabs = await tabRepository.getTabsBySectionId(
          section.id,
          authData.uid,
        );

        return { tabs, sectionId: section.id };
      },
    );
  }

  // タブ作成
  static async createTab(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (authData: AuthResult) => {
        const body = await req.json();
        const { provider, label, color } = body;

        if (!provider || !label) {
          throw new Error("プロバイダーとラベルが必要です");
        }

        // セクションを取得または作成
        const section = await tabRepository.getOrCreateSection(
          authData.uid,
          provider,
        );

        // タブを作成
        const newTab = await tabRepository.createTab(section.id, {
          sectionId: section.id,
          label,
          color,
        });

        return { tab: newTab };
      },
    );
  }

  // タブ更新
  static async updateTab(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (authData: AuthResult) => {
        const body = await req.json();
        const { tabId, label, color } = body;

        if (!tabId) {
          throw new Error("タブIDが必要です");
        }

        // タブの所有者確認
        const isOwner = await tabRepository.verifyTabOwnership(
          tabId,
          authData.uid,
        );
        if (!isOwner) {
          throw new Error("このタブへのアクセス権限がありません");
        }

        // タブを更新
        const updatedTab = await tabRepository.updateTab(tabId, {
          label,
          color,
        });

        return { tab: updatedTab };
      },
    );
  }

  // タブ削除
  static async deleteTab(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (authData: AuthResult) => {
        const { searchParams } = new URL(req.url);
        const tabId = searchParams.get("tabId");

        if (!tabId) {
          throw new Error("タブIDが必要です");
        }

        // タブの所有者確認
        const isOwner = await tabRepository.verifyTabOwnership(
          tabId,
          authData.uid,
        );
        if (!isOwner) {
          throw new Error("このタブへのアクセス権限がありません");
        }

        // タブを削除
        await tabRepository.deleteTab(tabId);

        return { success: true };
      },
    );
  }
}

// タブ一覧取得
export async function GET(request: NextRequest) {
  return SettingsTabsController.getTabs(request);
}

// タブ作成
export async function POST(request: NextRequest) {
  return SettingsTabsController.createTab(request);
}

// タブ更新
export async function PUT(request: NextRequest) {
  return SettingsTabsController.updateTab(request);
}

// タブ削除
export async function DELETE(request: NextRequest) {
  return SettingsTabsController.deleteTab(request);
}
