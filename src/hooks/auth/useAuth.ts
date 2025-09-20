import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  deleteUser as deleteFirebaseUser,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  linkWithPopup,
  linkWithCredential,
  unlink,
  fetchSignInMethodsForEmail,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase/client-auth";
import {
  deleteSession,
  createUser,
  getUser,
  updateUser,
  deleteUser as deleteUserApi,
} from "@/lib/firebase/api-client";
import type { ProviderType } from "@/types/auth.types";
import {
  handleAuthError,
  updateSession,
  getAccountTypeErrorMessage,
  getAuthErrorMessage,
} from "./auth.utils";
import { AUTH_PROVIDER_TYPE } from "@/constants/auth.constants";

/**
 * 複数のアカウントが存在する場合の統合対象を決定
 * @param email メールアドレス
 * @returns 統合対象のアカウント情報
 */
const determineAccountToMerge = async (email: string) => {
  if (!auth) throw new Error("Firebaseが初期化されていません");

  const methods = await fetchSignInMethodsForEmail(auth, email);

  // 統合優先順位: Google > メール/パスワード
  // 理由: Googleアカウントの方が通常、より多くの情報（プロフィール画像、名前など）を持っている
  if (methods.includes(AUTH_PROVIDER_TYPE.GOOGLE)) {
    return { method: AUTH_PROVIDER_TYPE.GOOGLE, priority: "high" };
  } else if (methods.includes(AUTH_PROVIDER_TYPE.EMAIL)) {
    return { method: AUTH_PROVIDER_TYPE.EMAIL, priority: "medium" };
  }

  return { method: "unknown", priority: "low" };
};

/**
 * 認証機能を提供するフック
 * @see {@link https://firebase.google.com/docs/auth/web/start|Firebase: 認証の開始}
 */
export default function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 認証状態を購読
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    /**
     * @see {@link https://firebase.google.com/docs/auth/web/manage-users?hl=ja|Firebase: onAuthStateChanged}
     */
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // リダイレクトサインイン復帰後の処理
  useEffect(() => {
    if (!auth) return;
    (async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result?.user) {
          // セッション更新
          await updateSession(result.user);

          // バックエンドでユーザー取得 or 作成
          const idToken = await result.user.getIdToken();
          try {
            await getUser(idToken);
          } catch (err) {
            if (
              err &&
              typeof err === "object" &&
              "status" in (err as { status?: number }) &&
              (err as { status: number }).status === 404
            ) {
              await createUser(idToken);
            } else {
              // それ以外は上位に伝搬させない（UXのため）
            }
          }
        }
      } catch {
        // 失敗時も無視（ユーザー操作続行のため）
      }
    })();
  }, []);

  /**
   * 再認証
   * @param currentPassword 現在のパスワード
   * @returns 成功かどうか
   * @see {@link https://firebase.google.com/docs/auth/web/manage-users?hl=ja#re-authenticate_a_user|Firebase: 再認証}
   */
  const reauthenticate = async (currentPassword: string) => {
    if (!user) throw new Error("ユーザーが認証されていません");
    const credential = EmailAuthProvider.credential(
      user.email!,
      currentPassword,
    );
    await reauthenticateWithCredential(user, credential);
    return { success: true };
  };

  /**
   * サインアップ
   * @param email メールアドレス
   * @param password パスワード
   * @returns ユーザー情報
   * @see {@link https://firebase.google.com/docs/auth/web/password-auth#create_a_password-based_account|Firebase: メール/パスワードでサインアップ}
   */
  const signup = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebaseが初期化されていません");

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // バックエンドでユーザー作成
      const idToken = await userCredential.user.getIdToken();
      try {
        await createUser(idToken);
      } catch (error: unknown) {
        // ユーザー作成に失敗した場合、Firebaseユーザーも削除
        await deleteFirebaseUser(userCredential.user);
        if (error && typeof error === "object" && "message" in error) {
          throw new Error((error as Error).message);
        }
        throw new Error("ユーザーの作成に失敗しました");
      }

      // セッションを更新してログイン状態を維持
      await updateSession(userCredential.user);
      return userCredential;
    } catch (error: unknown) {
      // Firebase Authの特定のエラーを処理
      if (error && typeof error === "object" && "code" in error) {
        const errorCode = (error as { code: string }).code;

        // 既存のアカウントがある場合
        if (errorCode === "auth/email-already-in-use") {
          // 既存のアカウントの種類を確認
          const accountInfo = await determineAccountToMerge(email);

          if (accountInfo.method === AUTH_PROVIDER_TYPE.GOOGLE) {
            throw new Error(
              getAccountTypeErrorMessage(errorCode, AUTH_PROVIDER_TYPE.GOOGLE),
            );
          } else if (accountInfo.method === AUTH_PROVIDER_TYPE.EMAIL) {
            throw new Error(
              getAccountTypeErrorMessage(errorCode, AUTH_PROVIDER_TYPE.EMAIL),
            );
          } else {
            throw new Error(getAuthErrorMessage(errorCode));
          }
        }
      }

      handleAuthError(error);
      throw error;
    }
  };

  /**
   * ログイン
   * @param email メールアドレス
   * @param password パスワード
   * @returns ユーザー情報
   * @see {@link https://firebase.google.com/docs/auth/web/password-auth#sign_in_a_user_with_an_email_address_and_password|Firebase: メール/パスワードでログイン}
   */
  const login = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebaseが初期化されていません");

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // セッションを確実に更新
      let sessionUpdated = false;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          await updateSession(userCredential.user);
          sessionUpdated = true;
          break;
        } catch (sessionError) {
          console.error(`セッション更新失敗 (試行 ${attempt}):`, sessionError);
          if (attempt === 3) {
            console.error("セッション更新が全試行で失敗しました");
          } else {
            // 次の試行前に待機
            await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          }
        }
      }

      if (!sessionUpdated) {
        console.warn(
          "セッション更新に失敗しましたが、ログイン処理は続行します",
        );
      }

      // セッション更新後に少し待機
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // バックエンドでユーザー情報取得/更新
      const idToken = await userCredential.user.getIdToken();

      try {
        await getUser(idToken);
      } catch (error: unknown) {
        // ユーザーが存在しない場合は作成
        if (
          error &&
          typeof error === "object" &&
          "status" in (error as { status?: number }) &&
          (error as { status: number }).status === 404
        ) {
          await createUser(idToken);
        } else {
          console.warn(
            "ユーザー情報取得に失敗しましたが、ログイン処理は続行します:",
            error,
          );
        }
      }

      return userCredential;
    } catch (error: unknown) {
      // Firebase Authの特定のエラーを処理
      if (error && typeof error === "object" && "code" in error) {
        const errorCode = (error as { code: string }).code;

        // エラーメッセージを取得
        const errorMessage = getAuthErrorMessage(errorCode);

        throw new Error(errorMessage);
      }

      // その他のエラー
      if (error && typeof error === "object" && "message" in error) {
        throw new Error((error as Error).message);
      }

      throw new Error("ログインに失敗しました");
    }
  };

  /**
   * ログアウト
   * @returns 成功かどうか
   * @see {@link https://firebase.google.com/docs/auth/web/password-auth#sign_out|Firebase: ログアウト}
   */
  const logout = async () => {
    if (!auth) throw new Error("Firebaseが初期化されていません");

    try {
      await signOut(auth);
      await deleteSession();
      setUser(null);
      return { success: true };
    } catch (error: unknown) {
      handleAuthError(error);
      throw error;
    }
  };

  /**
   * ログアウト（ルーティング付き）
   * @returns 成功かどうか
   */
  const logoutWithRedirect = async () => {
    if (!auth) throw new Error("Firebaseが初期化されていません");

    try {
      await signOut(auth);
      await deleteSession();
      setUser(null);
      return { success: true };
    } catch (error: unknown) {
      handleAuthError(error);
      throw error;
    }
  };

  /**
   * パスワード変更
   * @param currentPassword 現在のパスワード
   * @param newPassword 新しいパスワード
   * @returns 成功かどうか
   * @see {@link https://firebase.google.com/docs/auth/web/manage-users#set_a_users_password|Firebase: パスワード更新}
   */
  const changePassword = async (
    currentPassword: string,
    newPassword: string,
  ) => {
    if (!user) throw new Error("ユーザーが認証されていません");
    await reauthenticate(currentPassword);
    await updatePassword(user, newPassword);
    return { success: true };
  };

  /**
   * アカウント削除
   * @returns 成功かどうか
   * @see {@link https://firebase.google.com/docs/auth/web/manage-users?hl=ja#delete_a_user|Firebase: ユーザーアカウントの削除}
   */
  const deleteAccount = async () => {
    if (!user) throw new Error("ユーザーが認証されていません");

    try {
      // バックエンドでユーザー削除
      const idToken = await user.getIdToken();
      try {
        await deleteUserApi(idToken);
      } catch (error: unknown) {
        console.error("バックエンド削除エラー:", error);
        if (error && typeof error === "object" && "message" in error) {
          throw new Error((error as Error).message);
        }
        throw new Error("ユーザーの削除に失敗しました");
      }

      // Firebaseでユーザー削除
      try {
        await deleteFirebaseUser(user);
      } catch (error: unknown) {
        console.error("Firebase削除エラー:", error);
        throw new Error("Firebaseアカウントの削除に失敗しました");
      }
      setUser(null);
      return { success: true };
    } catch (error: unknown) {
      handleAuthError(error);
      throw error;
    }
  };

  /**
   * Google認証による登録
   * @returns ユーザー情報
   * @see {@link https://firebase.google.com/docs/auth/web/google-signin#handle_the_sign-in_flow_with_popup|Firebase: Google認証}
   */
  const signupWithGoogle = async () => {
    if (!auth || !googleProvider)
      throw new Error("Firebaseが初期化されていません");

    try {
      await signInWithRedirect(auth, googleProvider);
      // 復帰後は getRedirectResult で処理するためここでは null を返す
      return null;
    } catch (error: unknown) {
      // Firebase Authの特定のエラーを処理
      if (error && typeof error === "object" && "code" in error) {
        const errorCode = (error as { code: string }).code;

        // 既存のメール/パスワードアカウントがある場合
        if (errorCode === "auth/account-exists-with-different-credential") {
          throw new Error(
            getAccountTypeErrorMessage(errorCode, AUTH_PROVIDER_TYPE.GOOGLE),
          );
        }

        // 既存のGoogleアカウントがある場合
        if (errorCode === "auth/email-already-in-use") {
          throw new Error(
            getAccountTypeErrorMessage(errorCode, AUTH_PROVIDER_TYPE.GOOGLE),
          );
        }
      }

      handleAuthError(error);
      throw error;
    }
  };

  /**
   * Google認証によるログイン
   * @returns ユーザー情報
   * @see {@link https://firebase.google.com/docs/auth/web/google-signin#handle_the_sign-in_flow_with_popup|Firebase: Google認証}
   */
  const loginWithGoogle = async () => {
    if (!auth || !googleProvider)
      throw new Error("Firebaseが初期化されていません");

    try {
      await signInWithRedirect(auth, googleProvider);
      // 復帰後は getRedirectResult で処理するためここでは null を返す
      return null;
    } catch (error: unknown) {
      handleAuthError(error);
      throw error;
    }
  };

  /**
   * 既存ユーザーにGoogleをリンク
   * @see {@link https://firebase.google.com/docs/auth/web/account-linking#link_auth_provider_to_an_existing_user_account|Firebase: プロバイダをリンク}
   */
  const linkWithGoogle = async () => {
    if (!auth || !googleProvider)
      throw new Error("Firebaseが初期化されていません");
    if (!user) throw new Error("ユーザーが認証されていません");

    const result = await linkWithPopup(user, googleProvider);
    await updateSession(result.user);
    return result.user;
  };

  /**
   * 既存ユーザーにメール/パスワードをリンク
   * @see {@link https://firebase.google.com/docs/auth/web/account-linking#link_auth_provider_to_an_existing_user_account|Firebase: プロバイダをリンク}
   */
  const linkWithEmailPassword = async (email: string, password: string) => {
    if (!auth) throw new Error("Firebaseが初期化されていません");
    if (!user) throw new Error("ユーザーが認証されていません");

    try {
      const cred = EmailAuthProvider.credential(email, password);
      const result = await linkWithCredential(user, cred);
      await updateSession(result.user);
      return result.user;
    } catch (error: unknown) {
      // Firebase Authの特定のエラーを処理
      if (error && typeof error === "object" && "code" in error) {
        const errorCode = (error as { code: string }).code;

        // 既存のGoogleアカウントがある場合
        if (errorCode === "auth/email-already-in-use") {
          // 統合対象を決定
          const accountInfo = await determineAccountToMerge(email);

          if (accountInfo.method === AUTH_PROVIDER_TYPE.GOOGLE) {
            throw new Error(
              "このメールアドレスはGoogleアカウントの方で既に登録されています。アカウントを統合しますか？",
            );
          } else {
            throw new Error(
              getAccountTypeErrorMessage(errorCode, AUTH_PROVIDER_TYPE.EMAIL),
            );
          }
        }
      }

      handleAuthError(error);
      throw error;
    }
  };

  /**
   * 既存のメール/パスワードアカウントにGoogleアカウントを統合
   * @param email メールアドレス
   * @param password パスワード
   * @returns 統合されたユーザー情報
   */
  const linkExistingAccountWithGoogle = async (
    email: string,
    password: string,
  ) => {
    if (!auth || !googleProvider)
      throw new Error("Firebaseが初期化されていません");

    try {
      // まずメール/パスワードでログイン
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // 既存ユーザーにGoogleアカウントをリンク
      const result = await linkWithPopup(userCredential.user, googleProvider);

      // バックエンドでユーザー情報更新
      const idToken = await result.user.getIdToken();
      try {
        await updateUser(idToken, {
          displayName:
            result.user.displayName ||
            userCredential.user.displayName ||
            undefined,
          avatarUrl:
            result.user.photoURL || userCredential.user.photoURL || undefined,
        });
      } catch (error: unknown) {
        if (error && typeof error === "object" && "message" in error) {
          throw new Error((error as Error).message);
        }
        throw new Error("アカウントの統合に失敗しました");
      }

      await updateSession(result.user);
      return result.user;
    } catch (error: unknown) {
      // Firebase Authの特定のエラーを処理
      if (error && typeof error === "object" && "code" in error) {
        const errorCode = (error as { code: string }).code;

        // 複数のアカウントが存在する場合
        if (errorCode === "auth/account-exists-with-different-credential") {
          throw new Error(
            "このメールアドレスは複数のアカウントで使用されています。管理者にお問い合わせください。",
          );
        }
      }

      handleAuthError(error);
      throw error;
    }
  };

  /**
   * プロバイダ連携の解除
   * @param providerId 解除するプロバイダID
   * @returns 成功かどうか
   * @see {@link https://firebase.google.com/docs/auth/web/account-linking?hl=ja#unlink-an-auth-provider-from-a-user-account|Firebase: プロバイダ連携の解除}
   */
  const unlinkProvider = async (providerId: ProviderType) => {
    if (!user) throw new Error("ユーザーが認証されていません");

    try {
      // 連携数を確認（最後の1つは解除不可）
      const linkedProviders = user.providerData.filter((p) => p?.providerId);
      if (linkedProviders.length <= 1) {
        throw new Error("最後の連携は解除できません");
      }

      // 指定されたプロバイダが連携されているか確認
      const targetProvider = user.providerData.find(
        (p) => p?.providerId === providerId,
      );
      if (!targetProvider) {
        throw new Error("指定されたプロバイダは連携されていません");
      }

      // 連携解除
      const result = await unlink(user, providerId);
      await updateSession(result);

      return { success: true };
    } catch (error: unknown) {
      handleAuthError(error);
      throw error;
    }
  };

  /**
   * メールアドレスの認証方法を取得
   * @param email メールアドレス
   * @returns 認証方法の配列
   */
  const getSignInMethods = async (email: string) => {
    if (!auth) throw new Error("Firebaseが初期化されていません");
    return await fetchSignInMethodsForEmail(auth, email);
  };

  return {
    user,
    loading,
    signup,
    signupWithGoogle,
    login,
    loginWithGoogle,
    linkWithGoogle,
    linkWithEmailPassword,
    logout,
    logoutWithRedirect,
    deleteAccount,
    changePassword,
    reauthenticate,
    unlinkProvider,
    linkExistingAccountWithGoogle,
    getSignInMethods,
  };
}
