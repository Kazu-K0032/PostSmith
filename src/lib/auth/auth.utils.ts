import { NextRequest, NextResponse } from "next/server";
import { verifySessionFromCookies } from "@/lib/firebase/session";
import { verifyIdToken } from "@/lib/firebase/admin-auth";
import { prisma } from "@/lib/prisma";

export interface AuthResult {
  uid: string;
  email: string;
  name?: string;
  picture?: string;
}

/**
 * Firebase UIDからユーザーIDを取得
 * @param firebaseUid Firebase UID
 * @returns ユーザーID
 * @throws ユーザーが見つからない場合はエラーを投げる
 */
export async function getUserIdFromFirebaseUid(
  firebaseUid: string,
  email?: string,
): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { firebaseUid },
    select: { id: true },
  });

  if (!user) {
    // ユーザーが存在しない場合は作成を試行
    try {
      const newUser = await prisma.user.create({
        data: {
          firebaseUid,
          email: email || "",
        },
        select: { id: true },
      });
      return newUser.id;
    } catch (createError) {
      console.error("ユーザー作成エラー:", createError);
      throw new Error("ユーザーが見つかりません");
    }
  }

  return user.id;
}

/**
 * ユーザーが存在するかどうかを確認
 * @param firebaseUid Firebase UID
 * @returns ユーザーが存在するかどうか
 */
export async function userExists(firebaseUid: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { firebaseUid },
    select: { id: true },
  });

  return user !== null;
}

/**
 * IDトークンから認証情報を取得
 */
export async function getAuthFromIdToken(idToken: string): Promise<AuthResult> {
  const decodedToken = await verifyIdToken(idToken);

  return {
    uid: decodedToken.uid,
    email: decodedToken.email!,
    name: decodedToken.name,
    picture: decodedToken.picture,
  };
}

/**
 * リクエストから認証情報を取得
 */
export async function getAuthFromRequest(
  req: NextRequest,
): Promise<AuthResult | null> {
  try {
    // セッション認証を試行
    const session = await verifySessionFromCookies();
    if (session) {
      return {
        uid: session.uid,
        email: session.email!,
        name: session.name,
        picture: session.picture,
      };
    }

    // セッション認証に失敗した場合、Authorizationヘッダーからトークンを取得
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const idToken = authHeader.substring(7);
      const decodedToken = await verifyIdToken(idToken);

      return {
        uid: decodedToken.uid,
        email: decodedToken.email!,
        name: decodedToken.name,
        picture: decodedToken.picture,
      };
    }

    return null;
  } catch (error) {
    console.error("認証エラー:", error);
    return null;
  }
}

/**
 * 成功レスポンスを作成
 */
export function createSuccessResponse<T>(
  data: T,
  status: number = 200,
): NextResponse {
  return NextResponse.json({ data, success: true }, { status });
}

/**
 * エラーレスポンスを作成
 */
export function createErrorResponse(
  message: string,
  status: number = 500,
): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * 認証エラーレスポンスを作成
 */
export function createAuthErrorResponse(): NextResponse {
  return createErrorResponse("認証が必要です", 401);
}

/**
 * ユーザーが見つからないエラーレスポンスを作成
 */
export function createUserNotFoundResponse(): NextResponse {
  return createErrorResponse("ユーザーが見つかりません", 404);
}

/**
 * バリデーションエラーレスポンスを作成
 */
export function createValidationErrorResponse(message: string): NextResponse {
  return createErrorResponse(message, 400);
}
