import { NextRequest } from "next/server";
import { UserRepository } from "../../_server/repositories/userRepository";
import {
  getAuthFromRequest,
  getAuthFromIdToken,
  createSuccessResponse,
  createErrorResponse,
  createAuthErrorResponse,
  createUserNotFoundResponse,
  createValidationErrorResponse,
  validateIdToken,
  validateUpdateUserData,
} from "../../_server/utils/apiUtils";

// 動的レンダリングを強制（cookies()を使用するため）
export const dynamic = "force-dynamic";

const userRepository = new UserRepository();

export async function POST(req: NextRequest) {
  try {
    console.log("=== User Creation API Called ===");
    console.log("Request URL:", req.url);

    const body = await req.json();
    console.log("Request body keys:", Object.keys(body));

    if (!validateIdToken(body)) {
      console.error("Invalid idToken in request");
      return createValidationErrorResponse("idTokenが必要です");
    }

    const { idToken } = body;
    console.log("idToken length:", idToken.length);

    const authData = await getAuthFromIdToken(idToken);
    console.log("Auth data:", {
      uid: authData.uid,
      email: authData.email,
      name: authData.name,
      picture: authData.picture,
    });

    // 既存ユーザーの確認
    const existingUser = await userRepository.findByFirebaseUid(authData.uid);
    if (existingUser) {
      console.log("既存ユーザーが見つかりました:", existingUser.id);
      return createSuccessResponse({ user: existingUser });
    }

    // 新規ユーザー作成
    const user = await userRepository.createOrUpdateUser({
      firebaseUid: authData.uid,
      email: authData.email,
      displayName: authData.name || null,
      avatarUrl: authData.picture || null,
    });

    console.log("User created successfully:", user.id);
    return createSuccessResponse({ user });
  } catch (error) {
    console.error("ユーザー作成エラー:", error);

    // より詳細なエラー情報をログに出力
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
      });
    }

    return createErrorResponse("ユーザーの作成に失敗しました");
  }
}

export async function GET(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);

    if (!authData) {
      return createAuthErrorResponse();
    }

    const user = await userRepository.findByFirebaseUid(authData.uid);

    if (!user) {
      return createUserNotFoundResponse();
    }

    return createSuccessResponse({ user });
  } catch (error) {
    console.error("ユーザー取得エラー:", error);
    return createErrorResponse("ユーザーの取得に失敗しました");
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);

    if (!authData) {
      return createAuthErrorResponse();
    }

    const body = await req.json();

    if (!validateUpdateUserData(body)) {
      return createValidationErrorResponse("無効なデータ形式です");
    }

    const user = await userRepository.update(authData.uid, {
      displayName: body.displayName,
      avatarUrl: body.avatarUrl,
    });

    return createSuccessResponse({ user });
  } catch (error) {
    console.error("ユーザー更新エラー:", error);
    return createErrorResponse("ユーザーの更新に失敗しました");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authData = await getAuthFromRequest(req);

    if (!authData) {
      return createAuthErrorResponse();
    }

    await userRepository.delete(authData.uid);

    return createSuccessResponse({ success: true });
  } catch (error) {
    console.error("ユーザー削除エラー:", error);
    return createErrorResponse("ユーザーの削除に失敗しました");
  }
}
