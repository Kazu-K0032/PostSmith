import { NextRequest } from "next/server";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";
import {
  getAuthFromRequest,
  createSuccessResponse,
  createErrorResponse,
  createAuthErrorResponse,
} from "../../_server/utils/apiUtils";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);

    if (!authData) {
      return createAuthErrorResponse();
    }

    const userId = await getUserIdFromFirebaseUid(authData.uid);

    return createSuccessResponse({ userId });
  } catch (error) {
    console.error("ユーザーID取得エラー:", error);
    return createErrorResponse("ユーザーIDの取得に失敗しました");
  }
}
