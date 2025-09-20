import { NextRequest } from "next/server";
import { BaseController } from "@/app/api/_server/utils/controller-base";
import { AuthResult } from "@/app/api/_server/utils/apiUtils";
import { PatternSettingsRepository } from "@/app/api/_server/repositories/patternSettingsRepository";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

const repo = new PatternSettingsRepository();

class SystemPatternSettingsController extends BaseController {
  static async get(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const setting = await repo.getSystemPatternSetting(auth.uid);
        return { setting };
      },
    );
  }

  static async upsert(req: NextRequest) {
    return BaseController.handleAuthenticatedRequestStatic(
      req,
      async (auth: AuthResult) => {
        const body = await req.json();
        const { patternType, words } = body ?? {};
        if (!patternType) {
          throw new Error("patternType は必須です");
        }
        const saved = await repo.upsertSystemPatternSetting(auth.uid, {
          patternType,
          words: Array.isArray(words) ? words : [],
        });
        return { setting: saved };
      },
    );
  }
}

export async function GET(request: NextRequest) {
  return SystemPatternSettingsController.get(request);
}

export async function POST(request: NextRequest) {
  return SystemPatternSettingsController.upsert(request);
}
