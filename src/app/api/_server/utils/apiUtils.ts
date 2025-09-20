export {
  getAuthFromRequest,
  getAuthFromIdToken,
  createSuccessResponse,
  createErrorResponse,
  createAuthErrorResponse,
  createUserNotFoundResponse,
  createValidationErrorResponse,
  type AuthResult,
} from "@/lib/auth/auth.utils";

/**
 * リクエストボディのバリデーション
 */
export function validateIdToken(body: unknown): body is { idToken: string } {
  if (typeof body !== "object" || body === null) return false;
  const obj = body as Record<string, unknown>;
  return typeof obj.idToken === "string" && obj.idToken.length > 0;
}

/**
 * ユーザー更新データのバリデーション
 */
export function validateUpdateUserData(
  body: unknown,
): body is { displayName?: string; avatarUrl?: string } {
  if (typeof body !== "object" || body === null) return false;
  const obj = body as Record<string, unknown>;
  return (
    (obj.displayName === undefined || typeof obj.displayName === "string") &&
    (obj.avatarUrl === undefined || typeof obj.avatarUrl === "string")
  );
}
