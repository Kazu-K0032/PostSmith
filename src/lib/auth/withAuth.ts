import { NextRequest, NextResponse } from "next/server";
import {
  getAuthFromRequest,
  createAuthErrorResponse,
  createErrorResponse,
  getUserIdFromFirebaseUid,
} from "@/lib/auth/auth.utils";

export interface AuthenticatedUser {
  firebaseUid: string;
  userId: string;
  email: string;
  name?: string;
  picture?: string;
}

export interface AuthHandlerContext {
  user: AuthenticatedUser;
  req: NextRequest;
}

export type AuthHandler<T = unknown> = (
  context: AuthHandlerContext,
) => Promise<T>;

/**
 * 認証が必要なAPIハンドラーをラップする関数
 * @param handler 認証済みユーザー情報を受け取るハンドラー関数
 * @returns NextResponseを返すAPIハンドラー
 */
export function withAuth<T = unknown>(
  handler: AuthHandler<T>,
): (req: NextRequest) => Promise<NextResponse> {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      // 認証情報を取得
      const authData = await getAuthFromRequest(req);
      if (!authData) {
        return createAuthErrorResponse();
      }

      // データベースのユーザーIDを取得（存在しない場合は作成）
      let userId: string;
      try {
        userId = await getUserIdFromFirebaseUid(authData.uid, authData.email);
      } catch (error) {
        console.error("ユーザーID取得エラー:", error);
        return createErrorResponse("ユーザー情報の取得に失敗しました", 500);
      }

      // 認証済みユーザー情報を作成
      const user: AuthenticatedUser = {
        firebaseUid: authData.uid,
        userId,
        email: authData.email,
        name: authData.name,
        picture: authData.picture,
      };

      // ハンドラーを実行
      const result = await handler({ user, req });

      // 結果をNextResponseに変換
      if (result instanceof NextResponse) {
        return result;
      }

      // オブジェクトの場合は成功レスポンスとして返す
      return NextResponse.json({ data: result, success: true });
    } catch (error) {
      console.error("認証ハンドラーエラー:", error);

      // エラーの種類に応じてレスポンスを分岐
      if (error instanceof Error) {
        if (error.message.includes("認証") || error.message.includes("権限")) {
          return createAuthErrorResponse();
        }
        if (error.message.includes("見つかりません")) {
          return createErrorResponse(error.message, 404);
        }
        if (
          error.message.includes("バリデーション") ||
          error.message.includes("必須")
        ) {
          return createErrorResponse(error.message, 400);
        }
      }

      return createErrorResponse("サーバーエラーが発生しました");
    }
  };
}

/**
 * 認証とバリデーションを組み合わせたラッパー関数
 * @param handler 認証済みユーザー情報とバリデーション済みボディを受け取るハンドラー関数
 * @param validator リクエストボディのバリデーション関数
 * @returns NextResponseを返すAPIハンドラー
 */
export function withAuthAndValidation<TBody = unknown, TResult = unknown>(
  handler: (context: AuthHandlerContext & { body: TBody }) => Promise<TResult>,
  validator?: (body: unknown) => body is TBody,
): (req: NextRequest) => Promise<NextResponse> {
  return withAuth(async ({ user, req }) => {
    let body: TBody | undefined;

    if (["POST", "PUT", "PATCH"].includes(req.method)) {
      try {
        const rawBody = await req.json();
        if (validator && !validator(rawBody)) {
          throw new Error("リクエストボディの形式が正しくありません");
        }
        body = rawBody as TBody;
      } catch (error) {
        if (error instanceof Error && error.message.includes("JSON")) {
          throw new Error("リクエストボディの解析に失敗しました");
        }
        throw error;
      }
    }
    return await handler({ user, req, body: body! });
  });
}

/**
 * 特定の権限チェックを含む認証ラッパー
 * @param handler 認証済みユーザー情報を受け取るハンドラー関数
 * @param permissionChecker 権限チェック関数
 * @returns NextResponseを返すAPIハンドラー
 */
export function withAuthAndPermission<T = unknown>(
  handler: AuthHandler<T>,
  permissionChecker: (
    user: AuthenticatedUser,
    req: NextRequest,
  ) => Promise<boolean>,
): (req: NextRequest) => Promise<NextResponse> {
  return withAuth(async ({ user, req }) => {
    // 権限チェック
    const hasPermission = await permissionChecker(user, req);
    if (!hasPermission) {
      throw new Error("この操作を実行する権限がありません");
    }
    return await handler({ user, req });
  });
}

/**
 * エラーハンドリングを強化した認証ラッパー
 * @param handler 認証済みユーザー情報を受け取るハンドラー関数
 * @param errorHandler カスタムエラーハンドラー
 * @returns NextResponseを返すAPIハンドラー
 */
export function withAuthAndErrorHandling<T = unknown>(
  handler: AuthHandler<T>,
  errorHandler?: (
    error: unknown,
    user: AuthenticatedUser,
    req: NextRequest,
  ) => NextResponse,
): (req: NextRequest) => Promise<NextResponse> {
  return async (req: NextRequest): Promise<NextResponse> => {
    let authData: {
      uid: string;
      email: string;
      name?: string;
      picture?: string;
    } | null = null;

    try {
      authData = await getAuthFromRequest(req);
      if (!authData) {
        return createAuthErrorResponse();
      }
      const userId = await getUserIdFromFirebaseUid(authData.uid);
      const user: AuthenticatedUser = {
        firebaseUid: authData.uid,
        userId,
        email: authData.email,
        name: authData.name,
        picture: authData.picture,
      };
      const result = await handler({ user, req });
      if (result instanceof NextResponse) {
        return result;
      }

      return NextResponse.json({ data: result, success: true });
    } catch (error) {
      console.error("認証ハンドラーエラー:", error);

      // カスタムエラーハンドラーが提供されている場合、使用
      if (errorHandler && authData) {
        const user: AuthenticatedUser = {
          firebaseUid: authData.uid,
          userId: await getUserIdFromFirebaseUid(authData.uid),
          email: authData.email,
          name: authData.name,
          picture: authData.picture,
        };
        return errorHandler(error, user, req);
      }

      // デフォルトのエラーハンドリング
      if (error instanceof Error) {
        if (error.message.includes("認証") || error.message.includes("権限")) {
          return createAuthErrorResponse();
        }
        if (error.message.includes("見つかりません")) {
          return createErrorResponse(error.message, 404);
        }
        if (
          error.message.includes("バリデーション") ||
          error.message.includes("必須")
        ) {
          return createErrorResponse(error.message, 400);
        }
      }

      return createErrorResponse("サーバーエラーが発生しました");
    }
  };
}
