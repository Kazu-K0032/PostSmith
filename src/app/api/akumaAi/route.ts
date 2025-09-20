import { NextRequest } from "next/server";
import { AkumaAiController } from "./controller";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

/**
 * AkumaAI API エントリーポイント
 * POST /api/akumaAi
 */
export async function POST(req: NextRequest) {
  return AkumaAiController.getJobInfo(req);
}
