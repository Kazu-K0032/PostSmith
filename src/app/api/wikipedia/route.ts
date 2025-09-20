import { NextRequest, NextResponse } from "next/server";
import { WikipediaController } from "./controller";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

/**
 * Wikipedia API エントリーポイント
 * GET /api/wikipedia
 */
export async function GET() {
  return NextResponse.json({ message: "Wikipedia API is available" });
}

/**
 * Wikipedia API エントリーポイント
 * POST /api/wikipedia
 */
export async function POST(req: NextRequest) {
  return WikipediaController.getMangaInfo(req);
}
