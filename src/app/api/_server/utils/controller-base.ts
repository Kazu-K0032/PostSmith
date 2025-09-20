import { NextRequest, NextResponse } from "next/server";
import {
  getAuthFromRequest,
  createSuccessResponse,
  createErrorResponse,
  createAuthErrorResponse,
  type AuthResult,
} from "@/lib/auth/auth.utils";

export interface ControllerResponse<T = unknown> {
  data?: T;
  success: boolean;
  message?: string;
  error?: string;
}

export abstract class BaseController {
  /**
   * 認証が必要なリクエストを処理（インスタンスメソッド）
   */
  protected async handleAuthenticatedRequest<T>(
    req: NextRequest,
    handler: (authData: AuthResult) => Promise<T>,
  ): Promise<NextResponse> {
    try {
      const authData = await getAuthFromRequest(req);
      if (!authData) {
        return createAuthErrorResponse();
      }

      const result = await handler(authData);
      return createSuccessResponse(result);
    } catch (error) {
      console.error("コントローラーエラー:", error);
      return createErrorResponse("リクエストの処理に失敗しました");
    }
  }

  /**
   * 認証が必要なリクエストを処理（静的メソッド）
   */
  protected static async handleAuthenticatedRequestStatic<T>(
    req: NextRequest,
    handler: (authData: AuthResult) => Promise<T>,
  ): Promise<NextResponse> {
    try {
      const authData = await getAuthFromRequest(req);
      if (!authData) {
        return createAuthErrorResponse();
      }

      const result = await handler(authData);
      return createSuccessResponse(result);
    } catch (error) {
      console.error("コントローラーエラー:", error);
      return createErrorResponse("リクエストの処理に失敗しました");
    }
  }

  /**
   * 認証不要なリクエストを処理（インスタンスメソッド）
   */
  protected async handlePublicRequest<T>(
    req: NextRequest,
    handler: () => Promise<T>,
  ): Promise<NextResponse> {
    try {
      const result = await handler();
      return createSuccessResponse(result);
    } catch (error) {
      console.error("コントローラーエラー:", error);
      return createErrorResponse("リクエストの処理に失敗しました");
    }
  }

  /**
   * 認証不要なリクエストを処理（静的メソッド）
   */
  protected static async handlePublicRequestStatic<T>(
    req: NextRequest,
    handler: () => Promise<T>,
  ): Promise<NextResponse> {
    try {
      const result = await handler();
      return createSuccessResponse(result);
    } catch (error) {
      console.error("コントローラーエラー:", error);
      return createErrorResponse("リクエストの処理に失敗しました");
    }
  }

  /**
   * バリデーションエラーレスポンス
   */
  protected createValidationError(message: string): NextResponse {
    return NextResponse.json(
      { error: message, success: false },
      { status: 400 },
    );
  }

  /**
   * バリデーションエラーレスポンス（静的メソッド）
   */
  protected static createValidationErrorStatic(message: string): NextResponse {
    return NextResponse.json(
      { error: message, success: false },
      { status: 400 },
    );
  }
}
