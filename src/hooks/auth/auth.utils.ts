import { AuthError, User } from "firebase/auth";
import { setSession, getSession } from "@/lib/firebase/api-client";
import type { ProviderType } from "@/types/auth.types";
import { AUTH_PROVIDER_TYPE } from "@/constants/auth.constants";

/**
 * 認証エラーメッセージを取得
 * @param errorCode エラーコード
 * @returns エラーメッセージ
 */
export const getAuthErrorMessage = (errorCode: string): string => {
  const errorMessages: { [key: string]: string } = {
    "auth/invalid-credential":
      "メールアドレスまたはパスワードが正しくありません",
    "auth/email-already-in-use": "このメールアドレスは既に登録されています",
    "auth/user-not-found": "メールアドレスまたはパスワードが正しくありません",
    "auth/wrong-password": "メールアドレスまたはパスワードが正しくありません",
    "auth/invalid-email": "有効なメールアドレスを入力してください",
    "auth/account-exists-with-different-credential":
      "このメールアドレスは別の認証方法で登録されています",
    "auth/requires-recent-login":
      "セキュリティのため、再度ログインしてください",
    "auth/weak-password": "パスワードが弱すぎます。6文字以上で入力してください",
    "auth/operation-not-allowed": "この認証方法は現在無効になっています",
    "auth/too-many-requests":
      "試行回数が多すぎます。しばらく待ってから再試行してください",
  };

  return errorMessages[errorCode] || `認証エラー: ${errorCode}`;
};

/**
 * アカウント種類別のエラーメッセージを取得
 * @param errorCode エラーコード
 * @param accountType アカウントの種類
 * @returns エラーメッセージ
 */
export const getAccountTypeErrorMessage = (
  errorCode: string,
  accountType: ProviderType,
): string => {
  if (errorCode === "auth/email-already-in-use") {
    if (accountType === AUTH_PROVIDER_TYPE.GOOGLE) {
      return "このメールアドレスはGoogleアカウントの方で既に登録されています。";
    } else if (accountType === AUTH_PROVIDER_TYPE.EMAIL) {
      return "このメールアドレスは既に登録されています。ログインしてください。";
    }
  }

  if (errorCode === "auth/account-exists-with-different-credential") {
    if (accountType === AUTH_PROVIDER_TYPE.GOOGLE) {
      return "このGoogleアカウントはメール/パスワードの方で既に登録されています。";
    }
  }

  return getAuthErrorMessage(errorCode);
};

/**
 * 認証エラーを処理
 * @param error エラー
 * @returns エラー
 */
export const handleAuthError = (error: unknown): void => {
  if (error instanceof Error) {
    // 既にErrorオブジェクトの場合はそのまま投げる
    throw error;
  }

  // Firebase AuthErrorの場合
  if (error && typeof error === "object" && "code" in error) {
    const errorMessage = getAuthErrorMessage((error as AuthError).code);
    throw new Error(errorMessage);
  }

  // その他のエラーの場合
  const errorMessage = error ? String(error) : "認証エラーが発生しました";
  throw new Error(errorMessage);
};

/**
 * セッションを更新
 * @param user ユーザー
 */
export const updateSession = async (user: User) => {
  try {
    const idToken = await user.getIdToken(true);
    // セッション設定を試行（最大3回）
    let lastError: Error | null = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await setSession(idToken);
        // セッションが確実に更新されるまで待機
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // セッションが正しく設定されたか確認（最大5回試行）
        let sessionVerified = false;
        for (let verifyAttempt = 1; verifyAttempt <= 5; verifyAttempt++) {
          try {
            const sessionResult = await getSession();

            if (sessionResult.authenticated) {
              sessionVerified = true;
              break;
            } else {
              if (verifyAttempt === 5) {
                throw new Error("セッション認証に失敗");
              }
              // 次の検証試行前に待機
              await new Promise((resolve) => setTimeout(resolve, 1000));
            }
          } catch (verifyError) {
            if (verifyAttempt === 5) {
              throw verifyError;
            }
            // 次の検証試行前に待機
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }

        if (sessionVerified) {
          return;
        }
      } catch (error) {
        lastError = error as Error;

        if (attempt === 3) {
          break;
        }

        // 次の試行前に待機
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }

    console.error("セッション更新エラー (全試行失敗):", lastError);
    throw new Error("セッションの更新に失敗しました");
  } catch (error) {
    console.error("セッション更新エラー:", error);
    throw new Error("セッションの更新に失敗しました");
  }
};
