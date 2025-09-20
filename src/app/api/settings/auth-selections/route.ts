import { NextRequest } from "next/server";
import { BaseController } from "@/app/api/_server/utils/controller-base";
import { AuthResult } from "@/app/api/_server/utils/apiUtils";
import {
  AuthSelectionRepository,
  type AuthSelectionContext,
} from "@/app/api/_server/repositories/authSelectionRepository";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

const repo = new AuthSelectionRepository();

class AuthSelectionsController extends BaseController {
  // 現在の選択を取得（コンテキスト単位）
  static async getSelections(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const { searchParams } = new URL(req.url);
        const contextParam = searchParams.get("context");

        if (!contextParam) {
          throw new Error("context は必須です");
        }

        const allowedContexts: AuthSelectionContext[] = [
          "X_POSTS",
          "BOT_SYSTEM",
          "BOT_AI",
        ];
        if (!allowedContexts.includes(contextParam as AuthSelectionContext)) {
          throw new Error("context が不正です");
        }

        const selections = await repo.getSelectionsByContext(
          auth.uid,
          contextParam as AuthSelectionContext,
        );
        return { selections };
      },
    );
  }

  // 選択を保存（タブ指定がなければ未選択化）
  static async upsertSelection(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const body = await req.json();
        const { context, mode, apiTabId } = body ?? {};

        if (!context || !mode) {
          throw new Error("context と mode は必須です");
        }

        const saved = await repo.upsertSelection(auth.uid, {
          context,
          mode,
          apiTabId: apiTabId ?? null,
        });

        return { selection: saved };
      },
    );
  }
}

export async function GET(request: NextRequest) {
  return AuthSelectionsController.getSelections(request);
}

export async function POST(request: NextRequest) {
  return AuthSelectionsController.upsertSelection(request);
}
