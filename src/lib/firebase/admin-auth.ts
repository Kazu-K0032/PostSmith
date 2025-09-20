/**
 * @see {@link https://firebase.google.com/docs/admin/setup?hl=ja#initialize-sdk|SDK初期化}
 * @see {@link https://x.gd/xTAGC|getApps}
 */
import {
  initializeApp,
  getApps,
  cert,
  App,
  ServiceAccount,
} from "firebase-admin/app";
/**
 * @see {@link https://firebase.google.com/docs/auth/web/custom-dependencies?hl=ja|getAuth}
 */
import { getAuth, Auth } from "firebase-admin/auth";
import { readFileSync } from "fs";
import { join } from "path";

let adminApp: App | undefined;
let adminAuth: Auth | undefined;

// Firebase Admin SDK認証情報取得
function getFirebaseAdminCredentials(): ServiceAccount {
  const serviceAccountPath = process.env.GOOGLE_CLOUD_SERVICE_ACCOUNT_PATH;

  if (!serviceAccountPath) {
    throw new Error("GOOGLE_CLOUD_SERVICE_ACCOUNT_PATHが設定されていません");
  }

  try {
    // プロジェクトルートからの相対パスを解決
    const fullPath = serviceAccountPath.startsWith("./")
      ? join(process.cwd(), serviceAccountPath.slice(2))
      : serviceAccountPath;

    const serviceAccountJson = readFileSync(fullPath, "utf8");
    const serviceAccount = JSON.parse(serviceAccountJson) as {
      project_id: string;
      private_key: string;
      client_email: string;
    };

    // 必要なフィールドの存在確認
    if (
      !serviceAccount.project_id ||
      !serviceAccount.private_key ||
      !serviceAccount.client_email
    ) {
      throw new Error(
        "サービスアカウントJSONファイルに必要なフィールドが不足しています",
      );
    }

    return {
      projectId: serviceAccount.project_id,
      privateKey: serviceAccount.private_key,
      clientEmail: serviceAccount.client_email,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(
        `サービスアカウントJSONファイルの読み込みに失敗しました: ${error.message}`,
      );
    }
    throw new Error("サービスアカウントJSONファイルの読み込みに失敗しました");
  }
}

// Firebase Admin SDK初期化
export async function initializeFirebaseAdmin(): Promise<Auth> {
  if (adminAuth) {
    return adminAuth;
  }

  const credentials = getFirebaseAdminCredentials();

  adminApp =
    getApps()[0] ??
    initializeApp({
      credential: cert(credentials),
      projectId: credentials.projectId,
    });

  adminAuth = getAuth(adminApp);
  return adminAuth;
}

// 認証インスタンス取得
export async function getFirebaseAdmin(): Promise<Auth> {
  return initializeFirebaseAdmin();
}

// IDトークン検証
export async function verifyIdToken(idToken: string) {
  const auth = await getFirebaseAdmin();
  return auth.verifyIdToken(idToken);
}

// カスタムエラークラス
export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = "AuthError";
  }
}
