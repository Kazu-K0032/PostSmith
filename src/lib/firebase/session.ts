import { cookies } from "next/headers";
import { getFirebaseAdmin } from "./admin-auth";

export const SESSION_COOKIE_NAME = "session";
export const SESSION_EXPIRES_MS = 5 * 24 * 60 * 60 * 1000; // 5日

/**
 * セッションCookieを作成する
 * @see {@link https://x.gd/zxYAz|createSessionCookie}
 * @param idToken 認証トークン
 * @returns セッション Cookie
 */
export async function createSessionCookie(idToken: string): Promise<string> {
  try {
    const auth = await getFirebaseAdmin();
    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRES_MS,
    });
    return sessionCookie;
  } catch (error) {
    console.error("Failed to create session cookie:", error);
    throw error;
  }
}

/**
 * セッションCookieを設定する
 * @param sessionCookie - セッションCookieの値
 */
export async function setSessionCookie(sessionCookie: string): Promise<void> {
  const cookieStore = await cookies();

  // Secure属性はHTTPS環境のみ付与（ローカルhttpのnpm start等でCookieが落ちない問題を回避）
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  let isHttps = false;
  try {
    isHttps = new URL(baseUrl).protocol === "https:";
  } catch {
    isHttps = false;
  }

  // 本番環境では常にsecureをtrueにする
  const secureFlag =
    process.env.NODE_ENV === "production"
      ? true
      : process.env.COOKIE_SECURE
        ? process.env.COOKIE_SECURE === "true"
        : isHttps;

  // ドメイン設定（本番環境ではサブドメイン間でクッキーを共有）
  let domain = process.env.COOKIE_DOMAIN || undefined;

  // 本番環境でのドメイン設定処理
  if (process.env.NODE_ENV === "production") {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
    if (baseUrl) {
      try {
        const url = new URL(baseUrl);
        const hostname = url.hostname;

        // Cloud Runの動的ドメインの場合は、ドメイン設定を無効化
        if (hostname.includes(".run.app")) {
          domain = undefined;
        } else if (domain) {
          // カスタムドメインの場合は、ドメイン設定を検証
          if (hostname.endsWith(domain.replace(/^\./, ""))) {
          } else {
            domain = undefined;
          }
        }
      } catch {
        domain = undefined;
      }
    }
  }

  // SameSite設定の調整
  // 本番環境ではlax、開発環境では状況に応じて設定
  let sameSiteValue: "lax" | "none" | "strict" = "lax";

  if (process.env.NODE_ENV === "production") {
    sameSiteValue = "lax";
  } else {
    // 開発環境では、HTTPSの場合はnone、HTTPの場合はlax
    sameSiteValue = secureFlag ? "none" : "lax";
  }

  const cookieOptions = {
    httpOnly: true, // クッキーをHTTPリクエストに制限する
    secure: secureFlag, // HTTPS時のみSecure。ローカルhttpではfalse
    sameSite: sameSiteValue, // 本番環境ではlax、開発環境では状況に応じて
    domain: domain, // サブドメイン間でクッキーを共有
    path: "/", // クッキーを送信するパス
    maxAge: SESSION_EXPIRES_MS / 1000, // クッキーの有効期限(秒)
  };

  cookieStore.set(SESSION_COOKIE_NAME, sessionCookie, cookieOptions);
}

/**
 * セッションCookieを削除する（Server Actionでのみ使用）
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  // Cookieの有効期限を0秒に設定することで、ブラウザからセッションCookieを削除
  const deleteTime = 0;
  let domain = process.env.COOKIE_DOMAIN || undefined;

  // 本番環境でCOOKIE_DOMAINが設定されている場合の処理
  if (process.env.NODE_ENV === "production" && domain) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
    if (baseUrl) {
      try {
        const url = new URL(baseUrl);
        const hostname = url.hostname;

        if (!hostname.endsWith(domain.replace(/^\./, ""))) {
          domain = undefined;
        }
      } catch {
        domain = undefined;
      }
    }
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    path: "/",
    maxAge: deleteTime,
    domain: domain,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
  });
}

/**
 * Cookieからセッションを検証する
 * @returns 検証済みのデコードトークン情報、または`null`
 */
export async function verifySessionFromCookies() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!session) {
      return null;
    }

    // セッション検証をリトライ（最大2回）
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        // セッションCookieの検証
        const auth = await getFirebaseAdmin();
        const decoded = await auth.verifySessionCookie(session, false);
        return decoded;
      } catch (error) {
        console.error(
          `Session verification failed (attempt ${attempt}):`,
          error,
        );

        // エラーの詳細をログに出力
        if (error instanceof Error) {
          const errorCode = (error as { code?: string }).code;
          console.error("Session verification error details:", {
            message: error.message,
            name: error.name,
            code: errorCode,
          });

          // 特定のエラーコードに対する処理
          if (errorCode === "auth/session-cookie-expired") {
            console.error("Session cookie has expired");
            return null;
          } else if (errorCode === "auth/session-cookie-revoked") {
            console.error("Session cookie has been revoked");
            return null;
          } else if (errorCode === "auth/argument-error") {
            console.error("Invalid session cookie format");
            return null;
          }
        }

        if (attempt === 2) {
          console.error("Session verification failed after all attempts");
          return null;
        }

        // 次の試行前に少し待機
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
  } catch (error) {
    console.error("Unexpected error in verifySessionFromCookies:", error);
    return null;
  }

  return null;
}

/**
 * 指定したユーザーのすべてのセッションを失効させる
 * @see {@link https://firebase.google.com/docs/auth/admin/manage-sessions?utm_source=chatgpt.com&hl=ja#revoke_refresh_tokens|更新トークンを取り消す}
 * @param uid - Firebase AuthenticationのユーザーUID
 */
export async function revokeUserSessions(uid: string) {
  const auth = await getFirebaseAdmin();
  await auth.revokeRefreshTokens(uid);
}
