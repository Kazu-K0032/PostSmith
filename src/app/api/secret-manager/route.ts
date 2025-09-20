import { NextRequest } from "next/server";
import { withAuth } from "@/lib/auth/withAuth";
import {
  getAuthFromRequest,
  createAuthErrorResponse,
  createErrorResponse,
} from "@/lib/auth/auth.utils";
import { getUserIdFromFirebaseUid } from "@/lib/auth/auth.utils";
import {
  getFromSecretManager,
  saveToSecretManager,
  generateValidSecretId,
  parseSecretValue,
} from "@/lib/secret-manager/shared";
import { SecretManagerSaveRequest } from "@/lib/secret-manager/types";
import type {
  SecretManagerBatchResponse,
  SecretManagerBatchRequest,
} from "@/types/settings.types";

export const dynamic = "force-dynamic";

export const OPTIONS = async () => {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
};

export const GET = withAuth(async ({ user, req }) => {
  const { searchParams } = new URL(req.url);
  const secretKey = searchParams.get("secretKey");

  if (!secretKey) {
    throw new Error("secretKey は必須です");
  }

  // Secret Managerの有効なシークレットIDを生成
  const validSecretId = generateValidSecretId(user.userId, secretKey);

  try {
    const secretValue = await getFromSecretManager(validSecretId);
    const result = parseSecretValue(secretValue);

    return Response.json({
      success: true,
      data: result.data,
      exists: result.exists,
    });
  } catch {
    // Secret Managerに存在しない場合は空文字を返す
    return Response.json({
      success: true,
      data: "",
      exists: false,
    });
  }
});

export const POST = async (req: NextRequest) => {
  try {
    // 認証情報を取得
    const authData = await getAuthFromRequest(req);
    if (!authData) {
      return createAuthErrorResponse();
    }

    // データベースのユーザーIDを取得
    let userId: string;
    try {
      userId = await getUserIdFromFirebaseUid(authData.uid, authData.email);
    } catch (error) {
      console.error("ユーザーID取得エラー:", error);
      return createErrorResponse("ユーザー情報の取得に失敗しました", 500);
    }

    const user = {
      firebaseUid: authData.uid,
      userId,
      email: authData.email,
      name: authData.name,
      picture: authData.picture,
    };
    const {
      secretKey,
      secretValue,
      secretKeys,
    }: SecretManagerSaveRequest & SecretManagerBatchRequest = await req.json();

    // 一括取得の場合
    if (secretKeys && Array.isArray(secretKeys)) {
      const results: SecretManagerBatchResponse["results"] = {};

      // 各シークレットキーを並行して取得
      await Promise.all(
        secretKeys.map(async (key: string) => {
          try {
            const validSecretId = generateValidSecretId(user.userId, key);
            const secretValue = await getFromSecretManager(validSecretId);
            const result = parseSecretValue(secretValue);

            results[key] = result;
          } catch {
            results[key] = {
              data: "",
              exists: false,
            };
          }
        }),
      );

      return new Response(
        JSON.stringify({
          success: true,
          results,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
            Expires: "0",
          },
        },
      );
    }

    // 単一保存の場合
    if (!secretKey || !secretValue) {
      throw new Error("secretKey、secretValue は必須です");
    }

    // Secret Managerの有効なシークレットIDを生成
    const secretId = generateValidSecretId(user.userId, secretKey);

    // 共通関数を使用してSecret Managerに保存
    const success = await saveToSecretManager(secretId, secretValue);

    if (!success) {
      throw new Error("認証情報の保存に失敗しました");
    }

    return Response.json({
      success: true,
      message: "認証情報が正常に保存されました",
      secretId,
    });
  } catch (error) {
    console.error("Secret Manager POST エラー:", error);
    return createErrorResponse("Secret Manager操作に失敗しました");
  }
};
