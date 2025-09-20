import { NextRequest } from "next/server";
import { BaseController } from "@/app/api/_server/utils/controller-base";
import { AuthResult } from "@/app/api/_server/utils/apiUtils";
import { PatternSettingsRepository } from "@/app/api/_server/repositories/patternSettingsRepository";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

const repo = new PatternSettingsRepository();

class AiPatternSettingsController extends BaseController {
  static async get(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const setting = await repo.getAiPatternSetting(auth.uid);
        return { setting };
      },
    );
  }

  static async upsert(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const body = await req.json();
        const { requirementsSummary, requirementsDetail, tags } = body ?? {};
        if (!requirementsSummary || !requirementsDetail) {
          throw new Error(
            "requirementsSummary と requirementsDetail は必須です",
          );
        }
        const saved = await repo.upsertAiPatternSetting(auth.uid, {
          requirementsSummary,
          requirementsDetail,
          tags: Array.isArray(tags) ? tags : [],
        });
        return { setting: saved };
      },
    );
  }
}

export async function GET(request: NextRequest) {
  return AiPatternSettingsController.get(request);
}

export async function POST(request: NextRequest) {
  return AiPatternSettingsController.upsert(request);
}
